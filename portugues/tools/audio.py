import json, hashlib, re, os, wave, subprocess, sys, warnings
warnings.filterwarnings('ignore')
from piper import PiperVoice, SynthesisConfig
days=json.load(open('data/dias.json',encoding='utf-8'))
pron=json.load(open('tools/pron.json',encoding='utf-8'))
def speak(t):
    t=t.replace('—','').replace('/', ',').replace('…','...')
    t=re.sub(r'\(([^)]*)\)',r', \1',t) if not t.strip().startswith('(') else ''
    t=re.sub(r'\s+',' ',t).strip(' ,')
    return t
def aid(t): return hashlib.md5(t.encode()).hexdigest()[:10]
items={}
def reg(t):
    s=speak(t)
    if not s: return None
    i=aid(s); items[i]=s; return i
out=[]
for d in days:
    o={'date':d['date'],'title':d['title'],
       'w':[w+[reg(w[0]),reg(w[3])] for w in d['w']],
       'c':[c+[reg(c[0].split(' / ')[0].replace('…','')),reg(c[3])] for c in d['c']],
       's':[s+[reg(s[0])] for s in d['s']]}
    out.append(o)
P=[]
for p in pron:
    P.append({'t':p['t'],'tip':p['tip'],'w':[[x,reg(x)] for x in p['w']],'f':[p['f'],reg(p['f'])]})
os.makedirs('a',exist_ok=True)
with open('data/curso.js','w',encoding='utf-8') as f:
    f.write('window.CURSO='+json.dumps({'dias':out,'pron':P},ensure_ascii=False,separators=(',',':'))+';\n')
todo=[(i,s) for i,s in items.items() if not os.path.exists(f'a/{i}.mp3')]
print('items',len(items),'todo',len(todo),flush=True)
if '--gen' not in sys.argv: sys.exit()
V='/tmp/vits-piper-pt_BR-faber-medium/pt_BR-faber-medium'
v=PiperVoice.load(V+'.onnx',config_path=V+'.onnx.json')
cfg=SynthesisConfig(length_scale=1.1)
procs=[]
for n,(i,s) in enumerate(todo):
    w=f'/tmp/aw/{i}.wav'; os.makedirs('/tmp/aw',exist_ok=True)
    with wave.open(w,'wb') as wf: v.synthesize_wav(s,wf,syn_config=cfg)
    procs.append(subprocess.Popen(['ffmpeg','-y','-loglevel','error','-i',w,'-af','apad=pad_dur=0.25','-ac','1','-ar','22050','-b:a','40k',f'a/{i}.mp3']))
    if len(procs)>8:
        procs.pop(0).wait()
    if n%200==0: print(n,flush=True)
for p in procs: p.wait()
print('done',flush=True)
