{
const C = window.CURSO, D = C.dias, P = C.pron;
const START = new Date(2026, 11, 7);
const TOTAL = D.length;
const KEY = 'pt27';
let S = {};
try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
S.done ||= {}; S.fin ||= {}; S.listen ||= {}; S.dif ||= [];
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

const WEEKS = [
  { a: 0, b: 6, foco: 'Saludos, cortesía y reacciones', obj: 'Presentarte en 5 frases sin leer', escucha: 'Podcast "Carioca Connection": un episodio corto, aunque entiendas poco.' },
  { a: 7, b: 13, foco: 'Pedir y comprar', obj: 'Pedir comida y preguntar precios', escucha: 'Canción "Mas que nada" (Jorge Ben Jor): búscala con letra y canta el coro.' },
  { a: 14, b: 20, foco: 'Moverse y orientarse (+ fiestas)', obj: 'Preguntar cómo llegar a un lugar', escucha: 'Serie "Cidade Invisível" (Netflix) con audio y subtítulos en portugués.' },
  { a: 21, b: 27, foco: 'Charla social', obj: 'Mandar una nota de voz contando tus fiestas', escucha: 'Canción "Garota de Ipanema" (Tom Jobim): escúchala leyendo la letra.' },
  { a: 28, b: 34, foco: 'Opinar y contar', obj: 'Contar tu trabajo y tu ciudad', escucha: 'Canal de YouTube "Speaking Brazilian": un video de pronunciación.' },
  { a: 35, b: 41, foco: 'Problemas y ayuda', obj: 'Resolver un problema en una conversación', escucha: 'Serie "Sintonia" (Netflix): un episodio con subtítulos en portugués.' },
  { a: 42, b: 45, foco: 'Carnaval y fiesta', obj: 'Conversar 10 minutos con un brasileño', escucha: 'Playlist de marchinhas de carnaval y samba-enredo: aprende un coro.' },
  { a: 46, b: 50, foco: 'Simulaciones del viaje', obj: 'Hacer las simulaciones en voz alta sin leer', escucha: 'Escucha seguidas todas tus historias en la pestaña Historias.' }
];
const STEPS = [
  ['rep', 'Repaso espaciado', '5–10 min'], ['pal', 'Palabras nuevas', '10 min'], ['chu', 'Frases hechas', '5 min'],
  ['his', 'Mini-história', '10 min'], ['arm', 'Arma las frases', '5 min'], ['pro', 'Pronúncia', '5 min'], ['esc', 'Escucha libre', 'lo que quieras']
];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dayDate = i => new Date(START.getFullYear(), START.getMonth(), START.getDate() + i);
const fmt = (d, o) => d.toLocaleDateString('es-CO', o || { weekday: 'long', day: 'numeric', month: 'long' });
const todayIdx = () => { const n = new Date(); const t = new Date(n.getFullYear(), n.getMonth(), n.getDate()); return Math.round((t - START) / 864e5); };
const weekOf = i => WEEKS.findIndex(w => i >= w.a && i <= w.b);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const PLAY = '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 1.5v11l9-5.5z" fill="currentColor"/></svg>';

let view = 'hoy', cur = Math.min(Math.max(todayIdx(), 0), TOTAL - 1), rate = 1;

/* ---------- audio ---------- */
const au = new Audio(); let queue = [], qBtn = null, onEnd = null;
au.addEventListener('ended', () => { if (queue.length) { setTimeout(next, 450); } else stop(true); });
function next() { const id = queue.shift(); if (!id) return stop(true); au.src = 'a/' + id + '.mp3'; au.playbackRate = rate; au.play().catch(() => stop()); }
function stop(fin) { if (qBtn) qBtn.classList.remove('on'); qBtn = null; queue = []; const f = onEnd; onEnd = null; if (fin && f) f(); }
function playSeq(ids, btn, cb) {
  const same = qBtn && qBtn === btn; au.pause(); stop(); if (same) return;
  queue = ids.filter(Boolean); qBtn = btn || null; onEnd = cb || null; if (btn) btn.classList.add('on'); next();
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const li = b.dataset.l;
  playSeq(b.dataset.a.split(','), b, li == null ? null : () => { S.listen[li] = (S.listen[li] || 0) + 1; save(); const l = document.getElementById('lis'); if (l && +li === cur) l.textContent = S.listen[li]; });
});
const pb = (ids, sm, li) => `<button class="play${sm ? ' sm' : ''}"${li != null ? ` data-l="${li}"` : ''} data-a="${esc([].concat(ids).filter(Boolean).join(','))}" aria-label="Escuchar">${PLAY}</button>`;

/* ---------- header ---------- */
function header() {
  const t = todayIdx(), d = dayDate(cur);
  const k = document.getElementById('kicker'), h = document.getElementById('htitle'), s = document.getElementById('hsub');
  const left = Math.round((new Date(2027, 0, 27) - new Date(new Date().toDateString())) / 864e5);
  if (view !== 'hoy') { k.textContent = 'Português para o Carnaval'; h.textContent = { plan: 'Tu plan', hist: 'Tus historias', ajustes: 'Aviso diario' }[view]; s.textContent = left > 0 ? `Faltan ${left} días para Brasil` : 'Boa viagem!'; }
  else { k.textContent = `Semana ${weekOf(cur) + 1} · Día ${cur + 1} de ${TOTAL}`; h.textContent = D[cur].title; s.textContent = (cur === t ? 'Hoy, ' : '') + fmt(d) + (left > 0 ? ` · faltan ${left} días` : ''); }
  const n = (S.done[cur] || []).length, r = document.getElementById('ringv');
  r.setAttribute('stroke-dashoffset', String(264 - 264 * n / STEPS.length));
  document.getElementById('ringt').textContent = S.fin[cur] ? '✓' : `${n}/${STEPS.length}`;
}

/* ---------- today ---------- */
function reviewItems(i) {
  const out = [];
  for (const back of [1, 3, 7, 14]) {
    const d = D[i - back]; if (!d) continue;
    d.w.forEach(w => out.push({ k: w[0], pt: w[0], es: w[2], a: w[5], from: back }));
    d.c.forEach(c => out.push({ k: c[0], pt: c[0], es: c[1], a: c[5], from: back }));
  }
  const all = {}; D.slice(0, i).forEach(d => { d.w.forEach(w => all[w[0]] = { pt: w[0], es: w[2], a: w[5] }); d.c.forEach(c => all[c[0]] = { pt: c[0], es: c[1], a: c[5] }); });
  S.dif.forEach(k => { if (all[k] && !out.some(o => o.k === k)) out.push({ k, ...all[k], from: 'dif' }); });
  return out;
}
function card(id, n, title, time, body) {
  const done = (S.done[cur] || []).includes(id);
  return `<section class="card${done ? ' done' : ''}" id="c-${id}"><h2><span class="n">${done ? '✓' : n}</span>${esc(title)}</h2><div class="hint">${esc(time)}</div>${body}<button class="check" data-step="${id}">${done ? 'Hecho ✓' : 'Marcar como hecho'}</button></section>`;
}
function hoy() {
  const t = todayIdx(); const d = D[cur]; const w = WEEKS[weekOf(cur)]; const dow = dayDate(cur).getDay();
  let h = '';
  if (t < 0) h += `<section class="card"><h2>Empiezas el lunes 7 de diciembre</h2><p class="hint">Este es tu día 1. Puedes mirarlo desde ya; el plan arranca mañana.</p></section>`;
  if (t > TOTAL - 1) h += `<section class="card"><h2>¡Terminaste el plan! Boa viagem 🇧🇷</h2><p class="hint">Repasa tus historias y frases en el avión.</p></section>`;
  if (cur !== Math.min(Math.max(t, 0), TOTAL - 1)) h += `<div class="btns"><button class="btn" data-go="today">← Volver a hoy</button></div>`;
  h += `<p class="hint" style="margin-top:14px">Foco de la semana: <b>${esc(w.foco)}</b>. Sesión de 35–40 min. Toca ▶ en todo y repite en voz alta.</p>`;
  // 1 repaso
  const rv = reviewItems(cur);
  h += card('rep', 1, STEPS[0][1], `${STEPS[0][2]} · lo de hace 1, 3, 7 y 14 días`, rv.length ? `<div id="fc"></div>` : `<p>Hoy no hay repaso todavía: empieza con las palabras nuevas.</p>`);
  // 2 palabras
  h += card('pal', 2, `${STEPS[1][1]} (${d.w.length})`, `${STEPS[1][2]} · en orden de frecuencia`,
    `<div class="btns" style="margin-top:0">${pb(d.w.flatMap(x => [x[5], x[5], x[6]]).filter(Boolean))}<span class="hint" style="margin:0;align-self:center">Escuchar todas (palabra dos veces + ejemplo)</span></div>` +
    d.w.map(x => { const warn = x[2].includes('⚠'); return `<div class="row">${pb(x[5])}<div><div class="pt">${esc(x[0])}${warn ? '<span class="tag w">falso amigo</span>' : ''}</div><div class="pr">${esc(x[1])}</div><div class="es">${esc(x[2].replace('⚠', '').trim())}</div><div class="ex">${pb(x[6], 1)}<span><b>${esc(x[3])}</b><br>${esc(x[4])}</span></div></div></div>`; }).join(''));
  // 3 chunks
  h += card('chu', 3, STEPS[2][1], `${STEPS[2][2]} · dilas en voz alta y úsalas hoy sin pensar`,
    d.c.map(c => `<div class="chunk"><div style="display:flex;gap:10px;align-items:center">${pb(c[5])}<div><div class="pt">${esc(c[0])}</div><div class="es">${esc(c[1])}</div></div></div><p class="hint">${esc(c[2])}</p><div class="ex">${pb(c[6], 1)}<span><b>${esc(c[3])}</b><br>${esc(c[4])}</span></div></div>`).join('') +
    `<p class="hint">Anótalas en tu cuaderno de frases (una nota en el celular).</p>`);
  // 4 historia
  const lis = S.listen[cur] || 0;
  h += card('his', 4, STEPS[3][1], `${STEPS[3][2]} · escúchala 3 veces: sin leer, leyendo y sin leer otra vez`,
    `<div class="btns" style="margin-top:0">${pb(d.s.map(s => s[2]), 0, cur)}<button class="btn" id="speed">Velocidad: ${rate === 1 ? 'normal' : 'lenta'}</button><button class="btn" id="trans">Ver traducción</button></div><p class="hint">Escuchada <b id="lis">${lis}</b> ${lis === 1 ? 'vez' : 'veces'} · meta: 3</p>` +
    `<div class="story hide" id="story">${d.s.map(s => `<p>${s[2] ? pb(s[2], 1) : '<span style="width:32px;flex:none"></span>'}<span>${esc(s[0])}<span class="tr">${esc(s[1])}</span></span></p>`).join('')}</div>`);
  // 5 armar
  h += card('arm', 5, STEPS[4][1], `${STEPS[4][2]} · reconstruye frases de la historia`, `<div id="arm"></div>`);
  // 6 pronuncia
  const p = P[cur % P.length];
  h += card('pro', 6, `${STEPS[5][1]}: ${p.t}`, STEPS[5][2], `<p>${esc(p.tip)}</p>` + p.w.map(x => `<div class="ex" style="font-size:17px;align-items:center">${pb([x[1], x[1]], 1)}<b>${esc(x[0])}</b></div>`).join('') + `<div class="chunk"><div class="ex" style="align-items:center">${pb(p.f[1], 1)}<b style="font-size:17px">${esc(p.f[0])}</b></div><p class="hint">Repítela tres veces, cada vez más rápido.</p></div>`);
  // 7 escucha
  h += card('esc', 7, STEPS[6][1], `${STEPS[6][2]} · el 80 % del aprendizaje es escuchar`, `<p>${esc(w.escucha)}</p><p class="hint">Si no tienes tiempo, vuelve a escuchar una historia de días anteriores en la pestaña Historias. No tienes que entender todo: lo importante es que te guste.</p>`);
  if (dow === 6) h += `<section class="card"><h2>Sábado: conversación real</h2><p class="hint">15–60 min por Tandem, HelloTalk o una nota de voz con alguien.</p><p>Objetivo de la semana: <b>${esc(w.obj)}</b>.</p><ul><li>Usa las frases hechas de la semana, aunque sea forzado.</li><li>Cuando no sepas algo, di "Como se diz…?" y sigue.</li><li>Anota las frases nuevas que te digan.</li></ul></section>`;
  if (dow === 0) h += `<section class="card"><h2>Domingo: grábate 5 minutos</h2><p>Grábate hablando del objetivo de la semana: <b>${esc(w.obj)}</b>. Después escúchate: ¿qué palabra te faltó? Anótala.</p></section>`;
  h += `<div class="btns" style="margin:18px 0"><button class="btn ${S.fin[cur] ? 'pri' : 'sun'}" id="fin" style="flex:1">${S.fin[cur] ? 'Día terminado ✓' : 'Terminé el día'}</button></div>`;
  document.getElementById('view').innerHTML = h;
  if (rv.length) flash(shuffle(rv));
  arm(d);
}
function flash(items) {
  const el = document.getElementById('fc'); let i = 0, ok = 0;
  const draw = () => {
    if (i >= items.length) { el.innerHTML = `<p class="ok">Repaso listo: ${ok} de ${items.length} sin ayuda.</p><p class="hint">Las que marcaste "otra vez" vuelven mañana.</p>`; return; }
    const it = items[i];
    el.innerHTML = `<p class="hint">${i + 1} de ${items.length} · ${it.from === 'dif' ? 'para reforzar' : 'de hace ' + it.from + (it.from === 1 ? ' día' : ' días')}</p><div class="fc"><div><div class="pt">${esc(it.pt)}</div><div class="es" id="fcb" style="visibility:hidden;margin-top:8px">${esc(it.es.replace('⚠', ''))}</div></div></div><div class="btns">${pb(it.a)}<button class="btn" id="fcr">Ver significado</button></div><div class="btns" id="fcg" style="display:none"><button class="btn pri" id="fy">La sabía</button><button class="btn" id="fn">Otra vez</button></div>`;
    el.querySelector('#fcr').onclick = () => { el.querySelector('#fcb').style.visibility = 'visible'; el.querySelector('#fcg').style.display = 'flex'; };
    el.querySelector('#fy').onclick = () => { ok++; S.dif = S.dif.filter(k => k !== it.k); save(); i++; draw(); };
    el.querySelector('#fn').onclick = () => { if (!S.dif.includes(it.k)) S.dif.push(it.k); save(); i++; draw(); };
  };
  draw();
}
function arm(d) {
  const el = document.getElementById('arm');
  const lines = d.s.map(s => s[0].replace(/^—\s*/, '')).filter(s => !s.startsWith('(') && s.split(' ').length >= 3 && s.split(' ').length <= 11);
  const pick = shuffle(lines).slice(0, 3); let k = 0;
  const draw = () => {
    if (k >= pick.length) { el.innerHTML = `<p class="ok">¡Listo! Armaste ${pick.length} frases.</p><button class="btn" id="armr">Otra ronda</button>`; el.querySelector('#armr').onclick = () => arm(d); return; }
    const target = pick[k], words = target.split(' '); let built = [], pool = shuffle(words.map((w, i) => ({ w, i })));
    const r = () => {
      el.innerHTML = `<p class="hint">Frase ${k + 1} de ${pick.length}: toca las palabras en orden.</p><div class="built">${built.map((x, j) => `<button class="chip" data-b="${j}">${esc(x.w)}</button>`).join('')}</div><div class="chips">${pool.map((x, j) => `<button class="chip" data-p="${j}">${esc(x.w)}</button>`).join('')}</div><div id="armm"></div>`;
      el.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { built.push(pool.splice(+b.dataset.p, 1)[0]); r(); if (!pool.length) check(); });
      el.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { pool.push(built.splice(+b.dataset.b, 1)[0]); r(); });
    };
    const check = () => {
      const okk = built.map(x => x.w).join(' ') === target, m = el.querySelector('#armm');
      m.innerHTML = okk ? `<p class="ok">¡Perfecto!</p><button class="btn pri" id="armn">Siguiente</button>` : `<p class="bad">Casi. Era: ${esc(target)}</p><button class="btn" id="armn">Siguiente</button>`;
      m.querySelector('#armn').onclick = () => { k++; draw(); };
    };
    r();
  };
  if (!pick.length) el.innerHTML = '<p class="hint">Hoy no hay frases para armar.</p>'; else draw();
}

/* ---------- plan ---------- */
function plan() {
  const t = todayIdx(); let words = 0, chunks = 0, nd = 0;
  D.forEach((d, i) => { if (S.fin[i]) { nd++; words += d.w.length; chunks += d.c.length; } });
  let streak = 0; for (let i = Math.min(t, TOTAL - 1); i >= 0 && S.fin[i]; i--) streak++;
  let cum = 0; const metas = WEEKS.map(w => { for (let i = w.a; i <= w.b; i++) cum += D[i].w.length; return cum; });
  document.getElementById('view').innerHTML = `
  <section class="card"><h2>Tu avance</h2><p style="font-size:18px"><b>${nd}</b> de ${TOTAL} días · <b>${words}</b> palabras · <b>${chunks}</b> frases hechas · racha de <b>${streak}</b> ${streak === 1 ? 'día' : 'días'}</p>
  <div class="grid" style="margin-top:12px">${D.map((d, i) => `<button class="day${S.fin[i] ? ' d' : ''}${i === t ? ' t' : ''}${i > t ? ' f' : ''}" data-day="${i}" aria-label="Día ${i + 1}">${dayDate(i).getDate()}</button>`).join('')}</div>
  <p class="hint">Lunes a domingo, del 7 de diciembre al 26 de enero. Toca un día para abrirlo y ponerte al día.</p></section>
  <section class="card"><h2>El método</h2>
  <p><b>Regla 80/20 de Zoe.languages:</b> unas pocas palabras y frases hacen la mayor parte de cualquier conversación. Por eso aprendes las palabras en orden de frecuencia (no por temas), 2 frases hechas al día que usas sin pensar en la gramática, 5 minutos de pronunciación y repaso a 1, 3, 7 y 14 días.</p>
  <p><b>Steve Kaufmann:</b> las palabras frecuentes vuelven solas; lo que más te hace avanzar es escuchar mucho. Pasa el 80 % del tiempo escuchando y leyendo contenido que disfrutes, y el 20 % en las piezas (formas de verbos, frases). Las mini-historias se escuchan muchas veces, en días distintos, y armar frases de la historia fija la estructura.</p>
  <p class="hint">Cada día: repaso → palabras → frases hechas → mini-história → armar frases → pronúncia → escucha libre. Sábado: conversación real. Domingo: grábate 5 min.</p></section>
  <section class="card"><h2>Semana a semana</h2><table class="stack"><thead><tr><th>Semana</th><th>Foco de las frases</th><th>Meta de conversación</th><th>Palabras</th></tr></thead><tbody>
  ${WEEKS.map((w, i) => `<tr><td data-l="Semana">${i + 1} · ${dayDate(w.a).getDate()}/${dayDate(w.a).getMonth() + 1}–${dayDate(w.b).getDate()}/${dayDate(w.b).getMonth() + 1}</td><td data-l="Foco">${esc(w.foco)}</td><td data-l="Meta">${esc(w.obj)}</td><td data-l="Palabras">${metas[i]}</td></tr>`).join('')}
  </tbody></table><p class="hint">Del 24 de diciembre al 1 de enero son 8 palabras diarias; los demás días, 15.</p></section>`;
}

/* ---------- historias ---------- */
function hist() {
  const t = Math.min(Math.max(todayIdx(), 0), TOTAL - 1);
  document.getElementById('view').innerHTML = `<p class="hint" style="margin-top:14px">Volver a escuchar historias viejas es la parte "80 %" del método: hazlo en el bus, cocinando o antes de dormir.</p>` +
    D.slice(0, t + 1).map((d, i) => `<section class="card"><div style="display:flex;gap:12px;align-items:center">${pb(d.s.map(s => s[2]), 0, i)}<div><h2 style="font-size:16px">Día ${i + 1} · ${esc(d.title)}</h2><div class="hint" style="margin:2px 0 0">${S.listen[i] || 0} veces escuchada</div></div></div><details><summary class="hint">Ver texto</summary><div class="story">${d.s.map(s => `<p><span>${esc(s[0])}<span class="tr">${esc(s[1])}</span></span></p>`).join('')}</div></details></section>`).reverse().join('');
}

/* ---------- aviso ---------- */
function ajustes() {
  const times = [['0630', '6:30 a. m.'], ['0700', '7:00 a. m.'], ['1230', '12:30 p. m.'], ['2000', '8:00 p. m.']];
  document.getElementById('view').innerHTML = `
  <section class="card"><h2>Recordatorio diario</h2><p>Elige la hora y se agrega a tu calendario un evento diario, del 7 de diciembre al 26 de enero, con alarma y el enlace a esta app.</p>
  <div class="btns">${times.map(([k, l]) => `<a class="btn sun" style="display:inline-flex;align-items:center;text-decoration:none" href="recordatorio-${k}.ics">${l}</a>`).join('')}</div>
  <p class="hint">En iPhone: toca una hora → "Añadir todo" → elige tu calendario. La alarma suena cada día a esa hora.</p></section>
  <section class="card"><h2>Instalar en el iPhone</h2><ol><li>Abre esta página en Safari.</li><li>Toca Compartir → "Agregar a inicio".</li><li>Ábrela desde el ícono: se ve como una app y guarda tu avance.</li></ol></section>
  <section class="card"><h2>Audio sin internet</h2><p>Descarga todos los audios del plan (unos 20 MB) para usar la app en el avión o sin datos.</p><button class="btn pri" id="dl">Descargar audios</button><p class="hint" id="dlm"></p></section>
  <section class="card"><h2>Reiniciar avance</h2><p class="hint">Borra los días marcados y el repaso. No se puede deshacer.</p><button class="btn" id="reset">Borrar mi avance</button><p class="hint" id="rm"></p></section>`;
  document.getElementById('dl').onclick = async () => {
    const m = document.getElementById('dlm'); if (!('caches' in window)) { m.textContent = 'Tu navegador no permite guardar audios.'; return; }
    const ids = new Set(); D.forEach(d => { d.w.forEach(w => { ids.add(w[5]); ids.add(w[6]); }); d.c.forEach(c => { ids.add(c[5]); ids.add(c[6]); }); d.s.forEach(s => ids.add(s[2])); }); P.forEach(p => { p.w.forEach(x => ids.add(x[1])); ids.add(p.f[1]); });
    const list = [...ids].filter(Boolean), cache = await caches.open('pt27-audio'); let n = 0;
    for (let i = 0; i < list.length; i += 12) { await Promise.all(list.slice(i, i + 12).map(id => cache.add('a/' + id + '.mp3').catch(() => {}))); n = Math.min(i + 12, list.length); m.textContent = `Descargando… ${n} de ${list.length}`; }
    m.textContent = `Listo: ${list.length} audios guardados.`;
  };
  let armed = false;
  document.getElementById('reset').onclick = () => { const m = document.getElementById('rm'); if (!armed) { armed = true; m.textContent = 'Toca otra vez para confirmar.'; return; } S = { done: {}, fin: {}, listen: {}, dif: [] }; save(); m.textContent = 'Avance borrado.'; armed = false; };
}

/* ---------- router ---------- */
function render() {
  au.pause(); stop();
  document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('on', b.dataset.v === view));
  ({ hoy, plan, hist, ajustes })[view](); header(); window.scrollTo(0, 0);
}
document.getElementById('nav').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; view = b.dataset.v; if (view === 'hoy') cur = Math.min(Math.max(todayIdx(), 0), TOTAL - 1); render(); });
document.getElementById('view').addEventListener('click', e => {
  const st = e.target.closest('[data-step]');
  if (st) { const id = st.dataset.step, a = S.done[cur] || []; S.done[cur] = a.includes(id) ? a.filter(x => x !== id) : a.concat(id); save(); const c = document.getElementById('c-' + id); const done = S.done[cur].includes(id); c.classList.toggle('done', done); c.querySelector('.n').textContent = done ? '✓' : (STEPS.findIndex(s => s[0] === id) + 1); st.textContent = done ? 'Hecho ✓' : 'Marcar como hecho'; header(); return; }
  const dy = e.target.closest('[data-day]'); if (dy) { cur = +dy.dataset.day; view = 'hoy'; render(); return; }
  if (e.target.closest('[data-go]')) { cur = Math.min(Math.max(todayIdx(), 0), TOTAL - 1); render(); return; }
  if (e.target.id === 'fin') { S.fin[cur] = !S.fin[cur]; if (S.fin[cur]) S.done[cur] = STEPS.map(s => s[0]); save(); render(); return; }
  if (e.target.id === 'trans') { const s = document.getElementById('story'); s.classList.toggle('hide'); e.target.textContent = s.classList.contains('hide') ? 'Ver traducción' : 'Ocultar traducción'; return; }
  if (e.target.id === 'speed') { rate = rate === 1 ? 0.75 : 1; au.playbackRate = rate; e.target.textContent = 'Velocidad: ' + (rate === 1 ? 'normal' : 'lenta'); return; }
}, true);
render();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js', { scope: './' }).catch(() => {});
}
