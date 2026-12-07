import re, json, sys, glob, datetime, unicodedata
days=[]; cur=None
for f in sorted(glob.glob('src/s*.txt')):
    for ln in open(f, encoding='utf-8'):
        ln=ln.rstrip('\n')
        if not ln.strip(): continue
        if ln.startswith('=='):
            d,t=[x.strip() for x in ln[2:].split('|',1)]
            cur={'date':d,'title':t,'w':[],'c':[],'s':[]}; days.append(cur); continue
        k,rest=ln[0],ln[2:]
        parts=[p.strip() for p in rest.split('|')]
        if k=='W': assert len(parts)==5,(f,ln); cur['w'].append(parts)
        elif k=='C': assert len(parts)==5,(f,ln); cur['c'].append(parts)
        elif k=='S': assert len(parts)==2,(f,ln); cur['s'].append(parts)
        else: raise SystemExit('bad line '+ln)
bad=[]
for d in days:
    for row in d['w']+d['c']+d['s']:
        for x in row:
            for ch in x:
                if 'CYRILLIC' in unicodedata.name(ch,''): bad.append((d['date'],x))
print('cyrillic:',bad)
seen={}
for d in days:
    for w in d['w']:
        key=w[0].lower()
        if key in seen: print('DUP',key,seen[key],d['date'])
        seen[key]=d['date']
start=datetime.date(2026,12,7)
for i,d in enumerate(days):
    exp=(start+datetime.timedelta(i)).isoformat()
    if d['date']!=exp: print('DATE',i,d['date'],exp)
    n=len(d['w']); 
    if n not in (8,15): print('COUNT',d['date'],n)
    if len(d['c'])!=2: print('CHUNKS',d['date'],len(d['c']))
print('days',len(days),'words',sum(len(d['w']) for d in days),'chunks',sum(len(d['c']) for d in days),'lines',sum(len(d['s']) for d in days))
json.dump(days,open('data/dias.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':')) if '--out' in sys.argv else None
