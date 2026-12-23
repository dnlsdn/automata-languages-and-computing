/* Stage engine shared by every scene: SVG objects you can drag, press, tap and slide, camera,
   notes, acts, final recall, real signatures and the common drawings.
   A scene provides SCENE (content.js: name, NOTES, RECALL), VIEW, street(act) and its acts, then calls play(). */
const $ = (id) => document.getElementById(id);
$('foot').insertAdjacentHTML('afterbegin', '<span id="bet" hidden></span>');
const svg = $('svg');
const NS = 'http://www.w3.org/2000/svg';
const Q = new URLSearchParams(location.search);
const AUTO = Q.has('auto');           // plays itself: used to test the whole scene
const ms = (t) => (AUTO ? 0 : t);
let step = 0;                          // ?auto&stop=12 plays twelve gestures, then waits: used for screenshots
const auto = () => AUTO && !(Q.has('stop') && ++step >= +Q.get('stop'));
const COLOR = { bet: '#c792ea', bob: '#4fc3a1', alice: '#72b6ec', cindy: '#ff5f56', gray: '#8b94ad', ok: '#7bd88f' };   // a scene adds its own characters
let run = 0;                          // changes when another act starts: pending steps of the old one die
const log = window.__log = [];

function el(tag, at, parent, text) {
  const n = document.createElementNS(NS, tag);
  for (const k in at) n.setAttribute(k, at[k]);
  if (text != null) n.textContent = text;
  if (parent) parent.appendChild(n);
  return n;
}
const T = (p, x, y, s, size = 16, at = {}) => el('text', { x, y, 'font-size': size, 'text-anchor': 'middle', ...at }, p, s);
const R = (p, x, y, w, h, fill, at = {}) => el('rect', { x, y, width: w, height: h, rx: 6, fill, ...at }, p);

/* formulas: "[R]_{Alice}", "g^{R_A R_B}". rich() draws them, $...$ inside say, hint and notes becomes HTML. */
function parts(s, off = 0, sz = 1) {
  const out = []; let buf = '';
  const flush = () => { if (buf) out.push({ t: buf, off, sz }); buf = ''; };
  for (let i = 0; i < s.length; i++) {
    if (s[i] !== '_' && s[i] !== '^') { buf += s[i]; continue; }
    flush(); const up = s[i] === '^'; let in_ = s[i + 1], end = i + 1;
    if (in_ === '{') { let d = 1; end = i + 2; while (d) { if (s[end] === '{') d++; if (s[end] === '}') d--; end++; } in_ = s.slice(i + 2, end - 1); end--; }
    out.push(...parts(in_, off + (up ? -.42 : .26) * sz, sz * (sz < 1 ? .86 : .74))); i = end;
  }
  flush(); return out;
}
const plain = (s) => parts(s).map((p) => p.t).join('');
function rich(p, x, y, s, size = 18, at = {}) {
  const t = el('text', { x, y, 'font-size': size, 'text-anchor': 'middle', class: 'm', 'xml:space': 'preserve', ...at }, p); let last = 0;
  for (const q of parts(s)) { el('tspan', { dy: ((q.off - last) * size).toFixed(2), 'font-size': (size * q.sz).toFixed(2) }, t, q.t); last = q.off; }
  return t;
}
const asHtml = (m) => `<span class="fx">${parts(m).map((q) => `<span style="font-size:${q.sz}em;position:relative;top:${(q.off / q.sz).toFixed(2)}em">${q.t}</span>`).join('')}</span>`;
/* SCENE.mono: names such as s1 or k3, written as formulas because in the serif font 1 looks like l */
const fx = (h) => h.split('$').map((t, i) => (i % 2 ? asHtml(t) : SCENE.mono ? t.replace(SCENE.mono, asHtml) : t)).join('');

const base = el('g', {}, svg), layer = el('g', {}, svg), top_ = el('g', {}, svg);
const O = {};
function obj(id, x, y, draw, parent = layer) {
  if (O[id]) O[id].remove();
  const g = el('g', { id }, parent);
  g.x = x; g.y = y; g.setAttribute('transform', `translate(${x} ${y})`);
  draw(g); O[id] = g; return g;
}
const kill = (...ids) => ids.forEach((i) => { if (O[i]) { O[i].remove(); delete O[i]; } });
function wipe() { layer.replaceChildren(); top_.replaceChildren(); for (const k in O) delete O[k]; $('cmd').textContent = ''; }

/* animation frame, with a timer behind it: a hidden window must not freeze the story */
/* the clock of the scene stops while the player rereads an earlier page (paused), and what was due waits in `held` */
let paused = null, lost = 0; const held = [];
const clock = () => (paused ?? performance.now()) - lost;
const later = (f) => { paused === null ? f() : held.push(f); };
const tick = (f) => { let done = false; const g = () => { if (!done) { done = true; later(() => f(clock())); } }; window.requestAnimationFrame(g); setTimeout(g, 60); };
const alive = (r) => r === run;
const dead = () => new Promise(() => {});
function put(g, x, y) { g.x = x; g.y = y; g.setAttribute('transform', `translate(${x} ${y})`); }
function move(id, x, y, t = 700) {
  const g = typeof id === 'string' ? O[id] : id, r = run, x0 = g.x, y0 = g.y, t0 = clock();
  if (!ms(t)) { put(g, x, y); return Promise.resolve(); }
  return new Promise((ok) => {
    const f = (now) => {
      if (!alive(r)) return;
      const k = Math.min(1, (now - t0) / t), e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      put(g, x0 + (x - x0) * e, y0 + (y - y0) * e - Math.sin(Math.PI * k) * Math.min(40, Math.abs(x - x0) / 8));
      k < 1 ? tick(f) : ok();
    };
    tick(f);
  });
}
const wait = (t) => { const r = run; return new Promise((ok) => setTimeout(() => later(() => alive(r) && ok()), ms(t))); };
const say = (h) => { $('say').innerHTML = fx(h); $('hint').textContent = ''; $('hint').className = ''; log.push(h); backOn(); };
const hint = (h, bad) => { $('hint').innerHTML = fx(h); $('hint').className = bad ? 'bad' : ''; };
const cmd = (s) => { $('cmd').textContent = '$ ' + s; };
const calc = (s) => { $('cmd').textContent = s; };
const noteHtml = (id) => { const N = SCENE.NOTES[id]; return `<h3>${fx(N.t)} <small>${[N.s && `slide ${N.s}`, N.x && `esercizio ${N.x}`].filter(Boolean).join(', ')}</small></h3>${N.e ? `<p class="ex">uscito agli esami: ${N.e}</p>` : ''}${N.p ? `<p class="ex">torna in: ${N.p}</p>` : ''}${fx(N.h)}`; };
function note(...ids) {
  document.querySelectorAll('.n.new').forEach((n) => n.classList.remove('new'));
  for (const id of ids) {
    const N = SCENE.NOTES[id]; if (!N) throw Error('note ' + id);
    document.querySelector(`[data-n="${id}"]`)?.remove();
    const d = document.createElement('div'); d.className = 'n new'; d.dataset.n = id;
    d.innerHTML = noteHtml(id) + (past ? '<button class="rv" type="button">rivedi dove l\'hai visto</button>' : ''); d.classList.toggle('back', pageOf(id) >= 0);
    $('notes').appendChild(d);
  }
  if (!here.mute) { const o = store('open') || {}; for (const id of ids) o[id] ??= here.n; store('open', o); }
  fresh.push(...ids); const f = document.querySelector(`[data-n="${ids[0]}"]`); $('notes').scrollTop = f.offsetTop - $('notes').offsetTop;
}
function go(label = 'Avanti') {
  const r = run, b = $('go'); b.textContent = label; b.hidden = false;
  return new Promise((ok) => { const f = () => { snap(true); b.hidden = true; b.onclick = null; if (alive(r)) { calc(''); ok(); } }; b.onclick = f; if (auto()) f(); });
}

/* ---- camera: the street stays put, the view moves. Each scene adds its views: [x, y, width] ---- */
const VIEW = { all: [0, 0, 1280] };
let cur = [0, 0, 1280];
function cam(name, t = 900) {
  const to = VIEW[name], from = cur, r = run, t0 = clock(), set = (v) => { cur = v; svg.setAttribute('viewBox', `${v[0]} ${v[1]} ${v[2]} ${v[2] * 9 / 16}`); };
  if (!ms(t)) { set(to); return Promise.resolve(); }
  return new Promise((ok) => { const f = (n) => { if (!alive(r)) return; const k = Math.min(1, (n - t0) / t), e = k * k * (3 - 2 * k); set(from.map((a, i) => a + (to[i] - a) * e)); k < 1 ? tick(f) : ok(); }; tick(f); });
}

/* ---- gestures ---- */
const grabTo = (g, e) => { try { g.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } };
const want = (o) => { snap(); window.__want = { ...o, n: (window.__want?.n || 0) + 1 }; };   // what the scene is waiting for, for the test driver
const box = (n) => n.getBoundingClientRect();
const pt = (e) => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
function center(n) {
  const b = box(n), p = new DOMPoint(b.x + b.width / 2, b.y + b.height / 2).matrixTransform(svg.getScreenCTM().inverse());
  return [p.x, p.y];
}
function bbox(n) {
  const b = box(n), m = svg.getScreenCTM().inverse(), a = new DOMPoint(b.x, b.y).matrixTransform(m), c = new DOMPoint(b.right, b.bottom).matrixTransform(m);
  return [a.x, a.y, c.x - a.x, c.y - a.y];
}
const node = (id) => O[id] || document.getElementById(id) || (() => { throw Error('missing ' + id); })();
function zone(n, pad = 8) { const [x, y, w, h] = bbox(n); return R(top_, x - pad, y - pad, w + 2 * pad, h + 2 * pad, '', { class: 'zone', rx: 10 }); }

/* what can be picked up glows: a circle, or a frame around wide objects */
function haloOf(g, o) {
  const at = { fill: 'none', stroke: '#f0c04a', 'stroke-width': 3, class: 'halo', 'pointer-events': 'none' }, b = g.getBBox();
  const ball = b.width < 90 && !o.frame && Math.abs(b.y + b.height / 2) < 7 && b.height > b.width * .7;   // a ring would cut through a label under the object
  return ball ? el('circle', { r: o.r || 34, ...at }, g) : el('rect', { x: b.x - 7, y: b.y - 7, width: b.width + 14, height: b.height + 14, rx: 12, ...at }, g);
}
/* wrong decisions of the story are kept, act by act: the final act turns them into flashcards. Only where the player really chose (quiet). */
const here = { act: '', part: '', n: 0, mute: false };
const store = (k, v) => { const id = `${SCENE.name}-${k}`; if (v === undefined) return JSON.parse(localStorage.getItem(id) || 'null'); v === null ? localStorage.removeItem(id) : localStorage.setItem(id, JSON.stringify(v)); };
function slip(why, question = $('say').textContent) { if (here.mute) return; const all = store('slips') || []; if (!all.some((x) => x.act === here.act && x.part === here.part && x.why === why)) store('slips', [...all, { part: here.part, act: here.act, q: question, why: strip(why) }]); }
const strip = (h) => { const d = document.createElement('div'); d.innerHTML = fx(h); return d.textContent; };
/* the smallest target under the pointer (the nearest one, among rows of the same size), and what happens on a wrong one */
const hitOf = (e, keys) => keys.filter((k) => { const b = box(node(k)); return e.clientX > b.x - 18 && e.clientX < b.right + 18 && e.clientY > b.y - 18 && e.clientY < b.bottom + 18; })
  .sort((a, b) => { const p = box(node(a)), q = box(node(b)), far = (r) => Math.hypot(e.clientX - r.x - r.width / 2, e.clientY - r.y - r.height / 2); return Math.abs(p.width - q.width) > 2 ? p.width - q.width : far(p) - far(q); })[0];
function refuse(k, why, decision) { hint(why, true); if (decision) slip(why); const n = node(k); n.classList.add('shake'); setTimeout(() => n.classList.remove('shake'), 450); }
/* drag('key', {safe: true, alice: 'why not'}) resolves with the id of the good target. */
function drag(id, targets, o = {}) {
  if (typeof targets === 'string') targets = { [targets]: true };
  const g = node(id), r = run, good = Object.keys(targets).filter((k) => targets[k] === true);
  const zones = o.quiet ? [] : good.map((k) => zone(node(k)));
  const home = [g.x, g.y]; g.classList.add('grab'); g.parentNode.appendChild(g);
  const halo = haloOf(g, o);
  return new Promise((ok) => {
    const end = async (k) => {
      g.onpointerdown = g.onpointermove = g.onpointerup = g.onpointercancel = null; g.classList.remove('grab'); halo.remove(); zones.forEach((z) => z.remove());
      if (o.snap !== false) { const [cx, cy] = center(node(k)); await move(g, cx + (o.dx || 0), cy + (o.dy || 0), 180); }
      log.push(`drag ${id} > ${k}`); if (alive(r)) ok(k);
    };
    if (auto()) { const b = box(g); if (!b.width) throw Error('invisible ' + id); end(o.auto || good[0]); return; }
    let off = null; want({ k: 'drag', id, good, bad: Object.keys(targets).filter((k) => targets[k] !== true) });
    g.onpointerdown = (e) => { const p = pt(e); off = [p.x - g.x, p.y - g.y]; grabTo(g, e); };
    g.onpointermove = (e) => { if (off) { const p = pt(e); put(g, p.x - off[0], p.y - off[1]); } };
    g.onpointercancel = () => { off = null; move(g, ...home, 250); };
    g.onpointerup = (e) => {
      if (!off) return; off = null;
      const hit = hitOf(e, Object.keys(targets));
      if (hit && targets[hit] === true) return end(hit);
      if (hit) refuse(hit, targets[hit], o.quiet);
      move(g, ...home, 300);
    };
  });
}
/* several objects on the table, one right move: pick({k1: {box: true}, k2: {box: 'why not'}}) resolves with [id, target] */
function pick(table, o = {}) {
  const r = run, ids = Object.keys(table), ok1 = (i) => Object.keys(table[i]).filter((k) => table[i][k] === true);
  const right = ids.filter((i) => ok1(i).length), wrong = ids.find((i) => !ok1(i).length);
  if (!right.length) throw Error('pick without a right move');
  const ps = ids.map((i) => { const g = node(i); return { i, g, home: [g.x, g.y] }; });
  const zones = o.quiet ? [] : [...new Set(right.flatMap(ok1))].map((k) => zone(node(k)));
  return new Promise((ok) => {
    const end = async (i, k) => {
      ps.forEach(({ g }) => { g.onpointerdown = g.onpointermove = g.onpointerup = g.onpointercancel = null; g.classList.remove('grab'); g.querySelector(':scope > .halo')?.remove(); }); zones.forEach((z) => z.remove());
      if (o.snap !== false) { const [cx, cy] = center(node(k)); await move(i, cx + (o.dx || 0), cy + (o.dy || 0), 180); }
      log.push(`pick ${i} > ${k}`); if (alive(r)) ok([i, k]);
    };
    if (auto()) return end(right[0], ok1(right[0])[0]);
    want({ k: 'drag', id: right[0], good: ok1(right[0]), bad: Object.keys(table[right[0]]).filter((k) => table[right[0]][k] !== true), decoy: wrong && [wrong, Object.keys(table[wrong])[0]] });
    ps.forEach(({ i, g, home }) => {
      let off = null; g.classList.add('grab');
      haloOf(g, o);
      g.onpointerdown = (e) => { g.parentNode.appendChild(g); const p = pt(e); off = [p.x - g.x, p.y - g.y]; grabTo(g, e); };
      g.onpointermove = (e) => { if (off) { const p = pt(e); put(g, p.x - off[0], p.y - off[1]); } };
      g.onpointercancel = () => { off = null; move(g, ...home, 250); };
      g.onpointerup = (e) => {
        if (!off) return; off = null; const t = table[i], k = hitOf(e, Object.keys(t));
        if (k && t[k] === true) return end(i, k);
        if (k) refuse(k, t[k], o.quiet);
        move(g, ...home, 300);
      };
    });
  });
}
/* press and hold until the ring closes */
function hold(id, t = 1100) {
  const g = node(id), r = run, z = zone(g), [cx, cy] = center(g), len = 2 * Math.PI * 40;
  const ring = el('circle', { cx, cy, r: 40, fill: 'none', stroke: '#f0c04a', 'stroke-width': 9, 'stroke-dasharray': len, 'stroke-dashoffset': len, transform: `rotate(-90 ${cx} ${cy})`, 'pointer-events': 'none' }, top_);
  g.classList.add('tap');
  return new Promise((ok) => {
    const end = () => { g.onpointerdown = null; g.classList.remove('tap'); z.remove(); ring.remove(); log.push('hold ' + id); if (alive(r)) ok(); };
    if (auto()) return end();
    want({ k: 'hold', id });
    g.onpointerdown = (e) => {
      e.preventDefault(); const t0 = clock(); let on = true;
      const up = () => { on = false; ring.setAttribute('stroke-dashoffset', len); window.removeEventListener('pointerup', up); };
      window.addEventListener('pointerup', up);
      const f = (n) => { if (!on || !alive(r)) return; const k = Math.min(1, (n - t0) / t); ring.setAttribute('stroke-dashoffset', len * (1 - k)); if (k < 1) tick(f); else { up(); end(); } };
      tick(f);
    };
  });
}
function tap(...ids) {                 // one of the ids
  const r = run, zs = ids.map((i) => zone(node(i), 5));
  return new Promise((ok) => {
    const end = (i) => { ids.forEach((k) => { const n = node(k); n.onclick = null; n.classList.remove('tap'); }); zs.forEach((z) => z.remove()); log.push('tap ' + i); if (alive(r)) ok(i); };
    if (auto()) return end(ids[0]);
    want({ k: 'tap', id: ids[ids.length - 1] });
    ids.forEach((i) => { const n = node(i); n.classList.add('tap'); n.onclick = () => end(i); });
  });
}
/* the player taps one of several things; a wrong one explains itself and the question stays */
async function ask(right, why) {
  for (;;) { const o = Object.keys(why), i = await tap(...(AUTO ? [right, ...o] : [...o, right])); if (i === right) return; refuse(i, why[i], true); }
}
/* a bet: the player commits to an answer, nothing says whether it is right, then the experiment shows it. settle() closes it.
   bet({a: 'weak', b: 'strong'}, 'b'): cards at the bottom of the view; the chosen one stays pinned in the corner until settle(). */
const sup = (s) => (/[_^]/.test(s) ? asHtml(s) : s);
async function bet(options, right, o = {}) {
  const ids = Object.keys(options), k = cur[2] / 1280, w = Math.max(...ids.map((i) => plain(options[i]).length)) * 10 + 44, y = cur[1] + cur[2] * 9 / 16 - (o.up || 60) * k, q = $('say').textContent;
  ids.forEach((i, j) => obj('bt-' + i, cur[0] + cur[2] / 2 + (j - (ids.length - 1) / 2) * (w + 22) * k, y, (g) => { const c = el('g', { transform: `scale(${k})` }, g); R(c, -w / 2, -27, w, 54, '#f4ecd8', { stroke: COLOR.bet, 'stroke-width': 4, rx: 27 }); rich(c, 0, 6, options[i], 18, { class: 'ink', 'font-weight': 600 }); }, top_));
  hint(o.hint || 'Scommetti, prima di vederlo: tocca una risposta.');
  const got = await tap(...(AUTO ? [right, ...ids.filter((i) => i !== right)] : ids).map((i) => 'bt-' + i)), a = got.slice(3); ids.forEach((i) => kill('bt-' + i));
  window.__bet = { ok: a === right, q, said: options[a], is: options[right] }; $('bet').innerHTML = `la tua scommessa: ${sup(options[a])}`; $('bet').className = ''; $('bet').hidden = false; return a === right;
}
function settle() { const b = window.__bet; if (!b) return true; window.__bet = null; $('bet').className = b.ok ? 'y' : 'x'; $('bet').innerHTML = b.ok ? `scommessa vinta: ${sup(b.is)}` : `scommessa persa: ${sup(b.said)}. Era: ${sup(b.is)}`; if (!b.ok) slip(`Avevi detto "${b.said}", era "${b.is}".`, b.q); return b.ok; }
const betOff = () => { window.__bet = null; $('bet').hidden = true; };
/* real randomness from the player: moving the mouse or hitting keys fills something; standing still stops it. f(progress, 'mouse' or 'tasti', raw event time) */
function stir(id, f, need = 90) {
  const r = run, z = zone(node(id)); let n = 0, last = null;
  return new Promise((ok) => {
    const end = () => { window.removeEventListener('pointermove', m); window.removeEventListener('keydown', d); z.remove(); log.push('stir ' + id); if (alive(r)) ok(); };
    const add = (src, w, t) => { if (!alive(r)) { window.removeEventListener('pointermove', m); window.removeEventListener('keydown', d); return; } n += w; f(Math.min(1, n / need), src, t); if (n >= need) end(); };
    const m = (e) => { if (last && Math.hypot(e.clientX - last[0], e.clientY - last[1]) < 14) return; last = [e.clientX, e.clientY]; add('mouse', 1, e.timeStamp); };
    const d = (e) => { if (!e.repeat) add('tasti', 3, e.timeStamp); };
    if (auto()) { for (let i = 1; i <= 10; i++) f(i / 10, i % 2 ? 'mouse' : 'tasti', i * 7.31); return end(); }
    want({ k: 'stir', id }); window.addEventListener('pointermove', m); window.addEventListener('keydown', d);
  });
}
/* an experiment on a configuration: a tap on a cell goes to its next value, the button switches everything on.
   A wrong configuration is not refused: it runs, the damage is seen, and the player fixes it.
   cells: {id: {values: [...], at: start, ok: index of a right one}}, draw(config) redraws them, run(config) plays it and returns '' or why it failed. */
async function prova({ cells, btn, draw, run: play_, help = 'Tocca le caselle per cambiarle, poi accendi.' }) {
  const r = run, ids = Object.keys(cells), at = Object.fromEntries(ids.map((i) => [i, cells[i].at || 0])), val = () => Object.fromEntries(ids.map((i) => [i, cells[i].values[at[i]]]));
  if (AUTO) ids.forEach((i) => { at[i] = cells[i].ok; }); draw(val()); hint(help);
  for (let again = false; ; again = true) {
    let zs = [];
    await new Promise((ok) => {
      if (auto()) return ok();
      const mark = () => { zs.forEach((z) => z.remove()); zs = [...ids, btn].map((i) => { node(i).classList.add('tap'); return zone(node(i), 2); }); }; mark();
      want({ k: 'prova', id: btn, again, set: ids.flatMap((i) => Array((cells[i].ok - at[i] + cells[i].values.length) % cells[i].values.length).fill(i)) });
      svg.onclick = (e) => {
        if (!alive(r)) { svg.onclick = null; return; }
        const i = [btn, ...ids].find((k) => node(k).contains(e.target)); if (!i) return; if (i === btn) { svg.onclick = null; return ok(); }
        at[i] = (at[i] + 1) % cells[i].values.length; draw(val()); mark();
      };
    });
    zs.forEach((z) => z.remove()); ids.forEach((i) => node(i).classList.remove('tap')); hint(''); const why = await play_(val()); log.push('prova ' + btn); if (!why) return val();
    hint(why, true); slip(why);
  }
}
async function tapAll(ids, f) { const left = [...ids]; while (left.length) { const i = await tap(...left); left.splice(left.indexOf(i), 1); await f(i); } }
/* slider along a horizontal track; f(value) at every step, resolves when done(value) and released */
function slide(id, x0, x1, v0, v1, f, done) {
  const g = node(id), r = run; g.classList.add('grab');
  const halo = el('circle', { r: 30, fill: 'none', stroke: '#f0c04a', 'stroke-width': 3, class: 'halo', 'pointer-events': 'none' }, g);
  const set = (x) => { x = Math.max(x0, Math.min(x1, x)); put(g, x, g.y); const v = v0 + (v1 - v0) * (x - x0) / (x1 - x0); f(v); return v; };
  return new Promise((ok) => {
    const end = (v) => { g.onpointerdown = g.onpointermove = g.onpointerup = null; g.classList.remove('grab'); halo.remove(); log.push('slide ' + id); if (alive(r)) ok(v); };
    if (auto()) { for (let k = 0; k <= 20; k++) { const v = set(x0 + (x1 - x0) * k / 20); if (done(v)) return end(v); } for (let k = 20; k >= 0; k--) { const v = set(x0 + (x1 - x0) * k / 20); if (done(v)) return end(v); } throw Error('slide ' + id); }
    let on = false, v = null; want({ k: 'slide', id, x0, x1 });
    g.onpointerdown = (e) => { on = true; grabTo(g, e); };
    g.onpointermove = (e) => { if (on) v = set(pt(e).x); };
    g.onpointerup = () => { on = false; if (v != null && done(v)) end(v); };
  });
}

/* an arrow with its head, straight from one point to another */
function punta(g, x0, y0, x, y, c = '#f0c04a', w = 7, at = {}) { const a = Math.atan2(y - y0, x - x0), h = w * 2.6, p = (d, e) => `${(x + d * Math.cos(a) - e * Math.sin(a)).toFixed(1)} ${(y + d * Math.sin(a) + e * Math.cos(a)).toFixed(1)}`; const q = el('g', at, g); el('path', { d: `M${x0} ${y0}L${p(-h * .8, 0)}`, stroke: c, 'stroke-width': w, fill: 'none', 'stroke-linecap': 'round' }, q); el('path', { d: `M${p(0, 0)}L${p(-h, h * .62)}L${p(-h, -h * .62)}Z`, fill: c }, q); return q; }
/* drawing: the player pulls an arrow out of a point, and the direction and the length are the answer, as on paper.
   table: {id: {ok: (x, y) => '' or why the arrow is wrong, auto: [x, y], bad: [x, y]}}; an id with no `auto` is a point that must not be chosen, and its ok() always gives a reason (`also`: it is right too).
   Resolves with [id, x, y]. The point stays where it is. */
function tira(table, o = {}) {
  const r = run, ids = Object.keys(table), right = ids.find((i) => table[i].auto), halos = [];
  const show = (g, x, y, c) => obj('arrow', 0, 0, (q) => { if (Math.hypot(x - g.x, y - g.y) > 14) punta(q, g.x, g.y, x, y, c); q.setAttribute('pointer-events', 'none'); }, top_);
  return new Promise((ok) => {
    const end = (i, x, y) => { ids.forEach((k) => { const g = node(k); g.onpointerdown = g.onpointermove = g.onpointerup = g.onpointercancel = null; g.classList.remove('grab'); }); halos.forEach((h) => h.remove()); kill('arrow'); log.push('tira ' + i); if (alive(r)) ok([i, x, y]); };
    if (auto()) return end(right, ...table[right].auto);
    want({ k: 'draw', id: right, to: table[right].auto, bad: table[right].bad, decoy: ids.find((i) => !table[i].auto && !table[i].also) });
    ids.forEach((i) => {
      const g = node(i); let on = false; g.classList.add('grab'); halos.push(haloOf(g, o));
      g.onpointerdown = (e) => { on = true; grabTo(g, e); };
      g.onpointermove = (e) => { if (on) { const p = pt(e); show(g, p.x, p.y, o.c || '#f0c04a'); } };
      g.onpointercancel = () => { on = false; kill('arrow'); };
      g.onpointerup = (e) => {
        if (!on) return; on = false; const p = pt(e); if (Math.hypot(p.x - g.x, p.y - g.y) < 34) { kill('arrow'); hint('Tieni premuto sul punto e tira: la freccia segue il mouse.', true); return; }
        const why = table[i].ok(p.x, p.y); if (!why) return end(i, p.x, p.y); show(g, p.x, p.y, COLOR.cindy); hint(why, true); slip(why); setTimeout(() => { if (alive(r) && !on) kill('arrow'); }, 900);
      };
    });
  });
}

/* a cable: the player pulls it out of a socket and plugs it into another one. It stays there, and everything that runs later runs on what was plugged.
   cavo({from: {to: true or 'why not'}}, {c: colour, dash: for a copy, sag: how much it hangs}) resolves with [from, to] and leaves the object 'cv-from-to' under the sockets */
const cavoPath = (g, x0, y0, x, y, o = {}) => el('path', { d: `M${x0} ${y0}Q${(x0 + x) / 2} ${(y0 + y) / 2 + 2 * (o.sag ?? Math.min(34, Math.hypot(x - x0, y - y0) / 12))} ${x} ${y}`, stroke: o.c || '#f0c04a', 'stroke-width': o.w || 6, fill: 'none', 'stroke-linecap': 'round', ...(o.dash ? { 'stroke-dasharray': '10 9' } : {}) }, g);
function posa(from, to, o = {}) {      // the same cable, laid without a gesture
  const [x0, y0] = center(node(from)), [x, y] = center(node(to)), g = obj(`cv-${from}-${to}`, 0, 0, (q) => { cavoPath(q, x0, y0, x, y, o); q.setAttribute('pointer-events', 'none'); });
  if (o.under !== false) { let a = node(from); while (a && a.parentNode !== layer) a = a.parentNode; if (a) layer.insertBefore(g, a); } return g;
}
function cavo(table, o = {}) {
  const r = run, ids = Object.keys(table), ok1 = (i) => Object.keys(table[i]).filter((k) => table[i][k] === true), right = ids.filter((i) => ok1(i).length), wrong = ids.find((i) => !ok1(i).length), halos = [];
  return new Promise((ok) => {
    const end = (i, k) => { ids.forEach((a) => { const g = node(a); g.onpointerdown = g.onpointermove = g.onpointerup = g.onpointercancel = null; g.classList.remove('grab'); }); halos.forEach((h) => h.remove()); kill('cv-tmp'); posa(i, k, o); log.push(`cavo ${i} > ${k}`); if (alive(r)) ok([i, k]); };
    if (auto()) return end(right[0], ok1(right[0])[0]);
    want({ k: 'drag', id: right[0], good: ok1(right[0]), bad: Object.keys(table[right[0]]).filter((k) => table[right[0]][k] !== true), decoy: wrong && [wrong, Object.keys(table[wrong])[0]] });
    ids.forEach((i) => {
      const g = node(i), keys = Object.keys(table[i]); let on = false; g.classList.add('grab'); halos.push(haloOf(g, { frame: true }));
      g.onpointerdown = (e) => { on = true; grabTo(g, e); };
      g.onpointermove = (e) => { if (!on) return; const p = pt(e), [x0, y0] = center(g); obj('cv-tmp', 0, 0, (q) => { cavoPath(q, x0, y0, p.x, p.y, o); el('circle', { cx: p.x, cy: p.y, r: 9, fill: o.c || '#f0c04a', stroke: '#0f1424', 'stroke-width': 3 }, q); q.setAttribute('pointer-events', 'none'); }, top_); };
      g.onpointercancel = () => { on = false; kill('cv-tmp'); };
      g.onpointerup = (e) => { if (!on) return; on = false; kill('cv-tmp'); const k = hitOf(e, keys); if (k && table[i][k] === true) return end(i, k); if (k) refuse(k, table[i][k], true); else hint('Tieni premuto sulla presa, tira il cavo, e lascialo sull\'altra presa.', true); };
    });
  });
}

/* the watch: things go by in real time, closer and closer, and the player rings on the suspicious ones. Nothing is refused and nothing waits: what was rung on and what went by is the result, errors included.
   veglia(items, { on: id of the belt, y: [the lanes], draw(g, item, rang), t: [seconds on screen, the first and the last], gap: distance between two of them, auto: ids the tests ring on }) resolves with the items, each with `rang`. A second tap takes the alarm back. */
function veglia(items, o = {}) {
  const r = run, x0 = cur[0] - 190, x1 = cur[0] + cur[2] + 190, n = items.length, [ta, tb] = o.t || [9, 5]; let at = 0;
  const L = items.map((q, i) => { const d = (ta + (tb - ta) * i / (n - 1)) * 1000, a = at; at += d * (o.gap || .3); return { ...q, gid: 'gd-' + q.id, y: o.y[i % o.y.length], a, d, rang: false }; });
  return new Promise((ok) => {
    const end = () => { L.forEach((q) => kill(q.gid)); if (window.__want) window.__want.over = true; log.push('veglia ' + o.on); if (alive(r)) ok(L); };
    if (auto()) { L.forEach((q) => { q.rang = o.auto.includes(q.id); }); return end(); }
    const t0 = clock(), paint = (q) => { const x = O[q.gid]?.x ?? x0, g = obj(q.gid, x, q.y, (k) => o.draw(k, q, q.rang)); g.classList.add('tap'); g.onpointerdown = (e) => { e.preventDefault(); q.rang = !q.rang; paint(q); }; };
    want({ k: 'watch', id: o.on, ring: o.auto.map((i) => 'gd-' + i) });
    const f = (now) => { if (!alive(r)) return; let left = false; for (const q of L) { const k = (now - t0 - q.a) / q.d; if (k >= 1) { kill(q.gid); continue; } left = true; if (k < 0) continue; if (!O[q.gid]) paint(q); put(O[q.gid], x0 + (x1 - x0) * k, q.y); } left ? tick(f) : end(); };
    tick(f);
  });
}

/* ---- real signatures (ECDSA P-256) ---- */
const KEYS = {};
const enc = (s) => new TextEncoder().encode(s);
const alg = { name: 'ECDSA', hash: 'SHA-256' };
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
async function keygen(who) { return (KEYS[who] ??= await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify'])); }
async function sign(who, text) { return crypto.subtle.sign(alg, (await keygen(who)).privateKey, enc(text)); }
async function verify(who, text, sig) { return crypto.subtle.verify(alg, (await keygen(who)).publicKey, sig, enc(text)); }
const pubHex = async (who) => hex(await crypto.subtle.exportKey('raw', (await keygen(who)).publicKey)).slice(2, 8);

/* ---- drawings ---- */
function key(g, who, solid, s = 1) {   // solid = private, hollow = public
  const c = COLOR[who], k = el('g', { transform: `scale(${s})` }, g);
  R(k, -34, -20, 68, 40, 'transparent');
  el('circle', { cx: -16, cy: 0, r: 12, fill: solid ? c : 'none', stroke: c, 'stroke-width': 5 }, k);
  el('path', { d: 'M-3 0H28M18 0v10M27 0v12', stroke: c, 'stroke-width': solid ? 7 : 5, fill: 'none' }, k);
  if (solid) el('circle', { cx: -16, cy: 0, r: 4, fill: '#0f1424' }, k);
  return k;
}
function seal(g, who, x = 0, y = 0, r = 19) {
  const s = el('g', { transform: `translate(${x} ${y})`, class: 'seal' }, g);
  let d = ''; for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, q = i % 2 ? r : r * .86; d += `${i ? 'L' : 'M'}${(q * Math.cos(a)).toFixed(1)} ${(q * Math.sin(a)).toFixed(1)}`; }
  el('path', { d: d + 'Z', fill: COLOR[who], stroke: '#0003', 'stroke-width': 1 }, s);
  el('circle', { r: r * .58, fill: 'none', stroke: '#0004', 'stroke-width': 2 }, s); return s;
}
function breakSeal(g) { const s = g.querySelector('.seal'); if (s) { el('path', { d: 'M-22 -14L-4 -2L-10 6L20 18', stroke: '#0f1424', 'stroke-width': 5, fill: 'none' }, s); s.setAttribute('opacity', .75); } }
function paper(g, w, h, at = {}) { R(g, -w / 2 + 4, -h / 2 + 5, w, h, '#0005'); return R(g, -w / 2, -h / 2, w, h, '#f4ecd8', at); }
function person(g, c, label, y = 0) { el('circle', { cx: 0, cy: y - 34, r: 15, fill: c }, g); el('path', { d: `M-24 ${y + 12}q0-30 24-30t24 30z`, fill: c }, g); if (label) T(g, 0, y + 32, label, 15); }
const tag = (g, s, c, w) => { w = w || s.length * 9.4 + 22; R(g, -w / 2, -17, w, 34, '#0f1424', { stroke: c, 'stroke-width': 2 }); T(g, 0, 6, s, 16, { class: 'm', fill: c, style: `fill:${c}` }); };
function flash(id, ok) { const z = zone(node(id), 4); z.setAttribute('class', ''); z.setAttribute('fill', 'none'); z.setAttribute('stroke', ok ? COLOR.ok : COLOR.cindy); z.setAttribute('stroke-width', 5); setTimeout(() => z.remove(), ms(1100)); return wait(900); }

const big = (draw) => obj('big', cur[0] + cur[2] / 2, cur[1] + cur[2] * 9 / 32, (g) => { R(g, -cur[2], -cur[2], cur[2] * 2, cur[2] * 2, '#0f1424d8'); const i = el('g', { transform: `scale(${cur[2] / 1280})` }, g); draw(i); }, top_);
const sub = (id, p, x, y, f) => { const g = el('g', { id, transform: `translate(${x} ${y})` }, p); f(g); return g; };

/* ---- a form: the player puts every card in its place. In the story and from memory. ---- */
async function compila(name, o = {}) {
  const P = SCENE.FORMS[name], cards = [...P.slots.map(([, c], j) => ({ c, j })), ...Object.entries(P.no).map(([c, why]) => ({ c, why }))];
  const cx = cur[0] + 640, cy = cur[1] + 360, sw = 440, top = cy - 250;
  obj('form', cx, cy, (g) => { R(g, -1280, -720, 2560, 1440, '#0f1424e6'); const lx = Math.max(330, 160 + Math.max(...P.slots.map(([l]) => l.length)) * 8.6); R(g, -lx, -300, lx + 330, 66 + P.slots.length * 56, '#1d2740', { stroke: '#56678f', 'stroke-width': 3, rx: 12 }); (/_/.test(P.title) ? rich : T)(g, 0, -266, P.title, 21, { 'font-weight': 600 }); P.slots.forEach(([l], j) => (/[_^]/.test(l) ? rich : T)(...(/[_^]/.test(l) ? [g, -(sw / 2) + 78 - plain(l).length * 4.6, -218 + j * 56, l, 16, { class: 'mu' }] : [g, -(sw / 2) + 78, -218 + j * 56, l, 16, { 'text-anchor': 'end', class: 'mu' }]))); }, top_);
  P.slots.forEach((_, j) => obj('sl' + j, cx + 92, top + 26 + j * 56, (g) => R(g, -sw / 2, -23, sw, 46, '#0f1424', { stroke: '#56678f', 'stroke-width': 2, 'stroke-dasharray': '6 5' }), top_));
  const order = cards.map((t, i) => [(i * 5 + 3) % 7 + i / 50, t]).sort((a, b) => a[0] - b[0]).map((q) => q[1]), rows = [[]]; let x = 0;
  order.forEach((t, i) => { t.id = 'cd' + i; t.w = Math.max(112, plain(t.c).length * 9.4 + 34); if (x + t.w > 1120) { rows.push([]); x = 0; } rows.at(-1).push(t); x += t.w + 16; });
  const y0 = cy - 300 + 66 + P.slots.length * 56 + 56;
  rows.forEach((r, j) => { let px = cx - (r.reduce((s, t) => s + t.w + 16, -16)) / 2; for (const t of r) { t.y = y0 + j * 62; t.x = px + t.w / 2; obj(t.id, t.x, t.y, (g) => { R(g, -t.w / 2, -22, t.w, 44, '#f4ecd8'); rich(g, 0, 6, t.c, 16, { class: 'ink', 'font-weight': 600 }); }, top_); px += t.w + 16; } });
  let left = P.slots.map((_, j) => j);
  while (left.length) {
    hint(left.length === P.slots.length ? 'Trascina ogni cartellino al suo posto. Alcuni non servono.' : 'Continua.'); const t = {};
    for (const c of cards) if (!c.done) { t[c.id] = {}; for (const j of left) t[c.id]['sl' + j] = c.j === j || P.slots[j][1] === c.c ? true : c.why || P.mix; }
    const [id, sl] = await pick(t, { quiet: true, r: 60 }); cards.find((c) => c.id === id).done = true; left = left.filter((j) => 'sl' + j !== sl);
  }
  cards.forEach((c) => { if (!c.done) kill(c.id); }); await wait(500); if (!o.keep) kill('form', ...P.slots.map((_, j) => 'sl' + j), ...cards.map((c) => c.id));
}
const formOff = () => kill(...Object.keys(O).filter((k) => /^(form|sl\d|cd\d+)$/.test(k)));

/* ---- typing: a field in the picture, where the player really writes. Nothing leaves the page.
   digita('id', x, y, w, { label, ok: (text) => '' or why it is refused, live: (text) => {}, dots, max, auto: 'what the tests write', bad: 'a text that is refused' }) resolves with the text. On a touch screen a tap opens the keyboard. ---- */
function digita(id, x, y, w, o = {}) {
  const r = run; let s = '';
  const draw = (on) => obj(id, x, y, (g) => { if (o.label) T(g, -w / 2 + 4, -38, o.label, 16, { 'text-anchor': 'start', class: 'mu' }); R(g, -w / 2, -27, w, 54, '#0f1424', { stroke: on ? '#f0c04a' : '#56678f', 'stroke-width': on ? 4 : 3 }); const t = T(g, -w / 2 + 18, 8, '', 22, { 'text-anchor': 'start', class: 'm', 'xml:space': 'preserve' }); el('tspan', {}, t, o.dots ? '•'.repeat(s.length) : s); if (on) el('tspan', { class: 'caret' }, t, '▏'); if (on && !s) T(g, w / 2 - 16, 6, 'scrivi, poi Invio', 15, { 'text-anchor': 'end', class: 'mu' }); });
  return new Promise((ok) => {
    const set = (v) => { s = v.slice(0, o.max || 24); draw(true); o.live?.(s); };
    const done = () => { const why = o.ok ? o.ok(s) : s ? '' : 'Scrivi qualcosa, poi premi Invio.'; if (why) { hint(why, true); node(id).classList.add('shake'); setTimeout(() => O[id]?.classList.remove('shake'), 450); return false; } window.removeEventListener('keydown', d); svg.removeEventListener('click', touch); draw(false); log.push('digita ' + id); if (alive(r)) ok(s); return true; };
    const d = (e) => {
      if (!alive(r)) { window.removeEventListener('keydown', d); return; } if (e.metaKey || (e.ctrlKey && !e.altKey)) return;
      if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) done(); } else if (e.key === 'Backspace') { e.preventDefault(); set(s.slice(0, -1)); } else if (e.key.length === 1) { e.preventDefault(); set(s + e.key); }
    };
    const touch = (e) => { if (alive(r) && matchMedia('(pointer: coarse)').matches && O[id]?.contains(e.target)) { const v = window.prompt(o.label || '', s); if (v != null) { set(v); done(); } } };
    draw(true); if (auto()) { set(o.auto || 'prova'); if (!done()) throw Error('digita ' + id); return; }
    document.activeElement?.blur?.(); want({ k: 'type', id, text: o.auto || 'prova', bad: o.bad }); window.addEventListener('keydown', d); svg.addEventListener('click', touch);
  });
}

/* ---- a shell: the player types real commands, as many as they like, and something answers for real. Nothing is refused: a wrong command runs, and its output says what it did.
   terminale('id', x, y, w, h, { title, prompt: () => 'anna$ ', past: [] kept between calls, run: async (line) => ({ out: ['lines'], bad: true when it is an error, done: true when the goal is reached, why: 'what to try next' }), auto: 'what the tests type', bad: 'a command that does not reach the goal' })
   resolves with the last result. x, y is the top left corner. Arrow up brings back the last commands. ---- */
function terminale(id, x, y, w, h, o = {}) {
  const r = run, past = o.past || [], rows = Math.floor((h - 46) / 25), cols = Math.floor((w - 32) / 10.1), mine = []; let s = '', at = 0, busy = false;
  const draw = (on) => obj(id, x, y, (g) => {
    R(g, 0, 0, w, h, '#0b101d', { stroke: on && !busy ? '#f0c04a' : '#56678f', 'stroke-width': on && !busy ? 4 : 3, rx: 10 }); R(g, 3, 3, w - 6, 27, '#26324f', { rx: 8 }); ['#ff5f56', '#f0c04a', '#7bd88f'].forEach((c, i) => el('circle', { cx: 18 + i * 18, cy: 16, r: 5, fill: c }, g)); T(g, w / 2, 22, o.title || 'terminale', 15, { class: 'mu' });
    const L = past.slice(-(on && !busy ? rows - 1 : rows)), row = (i) => 54 + i * 25; L.forEach((q, i) => T(g, 16, row(i), q.t.slice(0, cols), 17, { 'text-anchor': 'start', class: 'm sh', style: `fill:${q.c || '#c9d1e6'}` }));
    if (on && !busy) { const t = T(g, 16, row(L.length), '', 17, { 'text-anchor': 'start', class: 'm sh' }); el('tspan', { style: 'fill:#7bd88f' }, t, o.prompt?.() || '$ '); el('tspan', {}, t, s); el('tspan', { class: 'caret' }, t, '▏'); if (!s && !past.length) T(g, w - 16, row(0), 'scrivi, poi Invio', 15, { 'text-anchor': 'end', class: 'mu' }); }
  });
  return new Promise((ok) => {
    const off = () => { window.removeEventListener('keydown', d); svg.removeEventListener('click', touch); };
    const enter = async () => {
      const line = s.trim(); if (!line) return; mine.push(line); at = mine.length; past.push({ t: (o.prompt?.() || '$ ') + line, c: '#f3eee2' }); s = ''; busy = true; hint(''); draw(true);
      const q = await o.run(line); if (!alive(r)) return; (q.out || []).forEach((t) => past.push({ t, c: q.bad ? '#ff9d97' : '#c9d1e6' })); busy = false; log.push('terminale ' + line);
      if (q.done) { off(); draw(false); return ok(q); } if (mine.auto) window.__err = `terminale ${id}: "${line}" does not reach the goal: ${q.out} ${q.why}`; draw(true); hint(q.why || 'Eseguito. Ma non è ancora quello che serve.', true);
    };
    const d = (e) => {
      if (!alive(r)) return off(); if (e.metaKey || (e.ctrlKey && !e.altKey)) return; const k = e.key; if (k !== 'Enter' && k !== 'Backspace' && k !== 'ArrowUp' && k !== 'ArrowDown' && k.length !== 1) return; e.preventDefault(); if (busy) return;
      if (k === 'Enter') { if (!e.repeat) enter(); return; } if (k === 'Backspace') s = s.slice(0, -1); else if (k === 'ArrowUp') s = mine[at = Math.max(0, at - 1)] || ''; else if (k === 'ArrowDown') s = mine[at = Math.min(mine.length, at + 1)] || ''; else if (s.length < 46) s += k; draw(true);
    };
    const touch = (e) => { if (alive(r) && !busy && matchMedia('(pointer: coarse)').matches && O[id]?.contains(e.target)) { const v = window.prompt(o.title || '', s); if (v) { s = v; enter(); } } };
    draw(true); if (auto()) { s = o.auto; mine.auto = true; enter(); return; }
    document.activeElement?.blur?.(); want({ k: 'type', id, text: o.auto, bad: o.bad }); window.addEventListener('keydown', d); svg.addEventListener('click', touch);
  });
}

/* ---- the red pen: an answer written by somebody else, where some lines are wrong. The player finds them, and reads the right version over the wrong one.
   Best just before the final act, with the mistakes the player has really made: meeting one's own mistake on somebody else's sheet is what removes it.
   SCENE.SHEETS[name] = { title, lines: [[text, 'the right version', why], [text, null, 'why this one is right'], '- a heading'] } ---- */
async function correggi(name) {
  const P = SCENE.SHEETS[name], X = cur[0], Y = cur[1], H = 640 / P.lines.length, wrong = P.lines.map((l, i) => i).filter((i) => Array.isArray(P.lines[i]) && P.lines[i][1]), seen = new Set();
  obj('sh', X, Y, (g) => { R(g, -1280, -720, 3840, 2160, '#0f1424f2'); R(g, 48, 14, 1192, 700, '#0006'); R(g, 40, 6, 1200, 702, '#f4ecd8'); T(g, 70, 42, P.title, 20, { 'text-anchor': 'start', class: 'ink', 'font-weight': 700 }); }, top_);
  const riga = (i) => { const l = P.lines[i], y = Y + 60 + i * H; obj('sh' + i, X + 640, y + H / 2, (g) => {
    if (!Array.isArray(l)) { R(g, -580, H / 2 - 4, 1160, 2, '#b8a987', { rx: 0 }); T(g, -570, H / 2 - 12, l.slice(2), 17, { 'text-anchor': 'start', style: 'fill:#6b5a35', 'font-weight': 700 }); return; }
    const on = seen.has(i); R(g, -580, -H / 2 + 3, 1160, H - 6, on ? '#f7dcd5' : '#fbf6e9', { stroke: on ? '#a32d2d' : '#d9cba6', 'stroke-width': on ? 2.5 : 1.5 }); T(g, -562, on ? -4 : 6, l[0], on ? 15 : 18, { 'text-anchor': 'start', class: 'ink', ...(on ? { 'text-decoration': 'line-through', opacity: .62 } : {}) }); if (on) T(g, -562, 14, l[1], 17, { 'text-anchor': 'start', 'font-weight': 700, style: 'fill:#a32d2d' });
  }, top_); };
  P.lines.forEach((_, i) => riga(i)); const left = [...wrong];
  while (left.length) {
    hint(left.length === wrong.length ? `Gli errori sono ${wrong.length}. Tocca le righe sbagliate.` : left.length === 1 ? 'Ne manca uno.' : `Ne mancano ${left.length}.`); const open = P.lines.map((l, i) => i).filter((i) => Array.isArray(P.lines[i]) && !seen.has(i)), ids = open.filter((i) => !left.includes(i)).concat(left).map((i) => 'sh' + i);
    let i; for (;;) { i = +(await tap(...(AUTO ? ids.reverse() : ids))).slice(2); if (left.includes(i)) break; refuse('sh' + i, P.lines[i][2], true); }
    left.splice(left.indexOf(i), 1); seen.add(i); riga(i); O['sh' + i].classList.add('pop'); if (P.lines[i][2]) { say(P.lines[i][2]); } await wait(300);
  }
  hint('');
}
const correggiOff = () => kill(...Object.keys(O).filter((k) => /^sh\d*$/.test(k)));

/* ---- a table of an exam paper. The cards come one at a time: each goes into its cell, or into the basket if it does not belong. In the story and from memory.
   SCENE.TABLES[name] = { title, cols: [[title, what, colour], ...], rows: [...], cards: [[text, row, column or [columns], why], ...], no: {text: why}, col: [why it is not in column 0, ...], row: [why it is not in row 0, ...], stay: 'why it does not go in the basket', off: 'why neither the row nor the column' } ---- */
async function tabella(name, o = {}) {
  const P = SCENE.TABLES[name], X = cur[0], Y = cur[1], rw = 190, cw = (1240 - rw) / P.cols.length, top = 78, rh = 450 / P.rows.length, in_ = P.rows.map(() => P.cols.map(() => []));
  const draw = (last) => obj('tb', X, Y, (g) => {
    R(g, -1280, -720, 3840, 2160, '#0f1424f6'); P.cols.forEach(([t, what, c], j) => { const x = 20 + rw + j * cw; R(g, x + 4, 10, cw - 8, 62, c + '33', { stroke: c, 'stroke-width': 2.5 }); T(g, x + cw / 2, 36, t, 20, { 'font-weight': 700, style: `fill:${c}` }); T(g, x + cw / 2, 60, what, 15, { class: 'mu' }); });
    P.rows.forEach((t, i) => { const y = top + i * rh; lines(g, 20 + rw / 2, y + rh / 2, wrap(t, 19), 17, { 'font-weight': 600 }); P.cols.forEach(([, , c], j) => sub(`tc-${i}-${j}`, g, 20 + rw + j * cw, y, (q) => { R(q, 4, 4, cw - 8, rh - 8, '#17203a', { stroke: '#56678f', 'stroke-width': 2 }); in_[i][j].forEach((s, n) => { const k = n - (in_[i][j].length - 1) / 2; el('circle', { cx: 22, cy: rh / 2 + k * 30, r: 4, fill: c }, q); T(q, 36, rh / 2 + 6 + k * 30, s, 17, { 'text-anchor': 'start', 'font-weight': s === last ? 700 : 400, ...(s === last ? { style: 'fill:#f0c04a' } : {}) }); }); })); });
    sub('tc-no', g, 1120, 622, (q) => { R(q, -140, -50, 280, 100, '#0f1424', { stroke: '#8b94ad', 'stroke-width': 2.5, 'stroke-dasharray': '8 6' }); T(q, 0, 6, 'non va da nessuna parte', 17, { class: 'mu' }); });
  }, top_);
  const all = [...P.cards.map(([t, r, c, why]) => ({ t, at: [].concat(c).map((j) => [r, j]), why })), ...Object.entries(P.no).map(([t, why]) => ({ t, at: null, why }))], k = o.seed || 5, N = all.length;
  const order = all.map((c, i) => [((i + 1) * k * 37) % 101, c]).sort((a, b) => a[0] - b[0]).map((q) => q[1]); draw();
  for (const [n, c] of order.entries()) {
    obj('tk', X + 480, Y + 622, (g) => { const w = c.t.length * 10.4 + 50; R(g, -w / 2 + 4, -27, w, 62, '#0006'); R(g, -w / 2, -32, w, 62, '#f4ecd8', { stroke: '#f0c04a', 'stroke-width': 3 }); T(g, 0, 6, c.t, 19, { class: 'ink', 'font-weight': 600 }); g.classList.add('pop'); }, top_);
    hint(`Cartellino ${n + 1} di ${N}. ${n ? '' : 'Portalo nella sua casella. Qualcuno non va da nessuna parte.'}`); const t = { 'tc-no': c.at ? P.stay || 'Questo ci va, eccome. Di quale attacco parla?' : true };
    P.rows.forEach((_, i) => P.cols.forEach((_, j) => { t[`tc-${i}-${j}`] = !c.at ? c.why : c.at.some(([a, b]) => a === i && b === j) ? true : c.why || (c.at.some(([a]) => a === i) ? P.col[j] : c.at.some(([, b]) => b === j) ? P.row[i] : P.off || 'Né la riga né la colonna. Di quale attacco parla, e chi se ne lamenta?'); }));
    await drag('tk', t, { quiet: true, snap: false, frame: true }); kill('tk'); if (c.at) for (const [a, b] of c.at) in_[a][b].push(c.t); draw(c.t); if (c.at?.length > 1) { hint('Vale in tutte e due le colonne.'); await wait(900); }
  }
  draw(); if (!o.keep) { await go(o.go || 'Fatto'); kill('tb'); }
}

/* ---- a chain of causes: from a cause to its far effect, link by link. The player hangs the links in order, with true but useless sentences mixed in.
   SCENE.CHAINS[name] = { a: [colour, title, sentence], b: [colour, title], end: 'what happens to b', good: true or false, links: [...], no: {sentence: why it is not a link} } ---- */
const wrap = (s, n) => s.split(' ').reduce((L, w) => { const l = L.at(-1); if (l && plain(l + ' ' + w).length <= n) L[L.length - 1] = l + ' ' + w; else L.push(w); return L; }, []);
const lines = (g, x, y, L, size, at = {}) => [].concat(L).forEach((s, i, a) => T(g, x, y + size * .35 + (i - (a.length - 1) / 2) * size * 1.28, s, size, at));
async function catena(name) {
  const C = SCENE.CHAINS[name], n = C.links.length, k = cur[2] / 1280, cx = cur[0] + cur[2] / 2, cy = cur[1] + cur[2] * 9 / 32, X = -290, H = 72, gap = 30, full = 2 * 66 + n * H + (n + 1) * gap, y0 = -full / 2 + 14, sy = (j) => y0 + 66 + gap + j * (H + gap) + H / 2, yb = y0 + full - 33, at = (x, y) => [cx + x * k, cy + y * k];
  const put_ = (id, x, y, f) => obj(id, ...at(x, y), (g) => f(k === 1 ? g : el('g', { transform: `scale(${k})` }, g)), top_), end = (known) => put_('ch-b', X, yb, (g) => { const c = known ? (C.good ? COLOR.ok : COLOR.cindy) : '#56678f'; R(g, -270, -33, 540, 66, '#1d2740', { stroke: c, 'stroke-width': known ? 5 : 3, rx: 33 }); T(g, 0, known ? -6 : 7, C.b[1] + (known ? '' : ': che cosa succede qui?'), 18, { 'font-weight': 700, style: `fill:${COLOR[C.b[0]]}` }); if (known) T(g, 0, 18, C.end, 17, { 'font-weight': 600 }); });
  put_('ch-bg', 0, 0, (g) => { R(g, -1280, -720, 2560, 1440, '#0f1424f2'); for (let j = 0; j <= n; j++) { const y = sy(j) - H / 2 - gap; el('path', { d: `M${X} ${y + 2}v${gap - 8}m-7 -8l7 8l7 -8`, stroke: '#8b94ad', 'stroke-width': 3, fill: 'none' }, g); T(g, X + 46, y + gap / 2 + 5, 'quindi', 14, { class: 'mu' }); } });
  put_('ch-a', X, y0 + 33, (g) => { R(g, -270, -33, 540, 66, '#1d2740', { stroke: COLOR[C.a[0]], 'stroke-width': 3, rx: 33 }); T(g, 0, -6, C.a[1], 18, { 'font-weight': 700, style: `fill:${COLOR[C.a[0]]}` }); T(g, 0, 18, C.a[2], 16); }); end(false);
  C.links.forEach((_, j) => put_('ls' + j, X, sy(j), (g) => R(g, -270, -H / 2, 540, H, '#0f1424', { stroke: '#56678f', 'stroke-width': 2, 'stroke-dasharray': '6 5' })));
  const cards = [...C.links.map((t, j) => ({ t, j })), ...Object.entries(C.no).map(([t, why]) => ({ t, why }))].map((c, i, a) => ({ ...c, o: (i * 3 + 2) % (a.length % 3 ? a.length : a.length + 1) })).sort((a, b) => a.o - b.o);
  cards.forEach((c, i) => { c.id = 'lk' + i; put_(c.id, 310, (i - (cards.length - 1) / 2) * (H + 18), (g) => { R(g, -266, -H / 2 + 4, 532, H - 8, '#f4ecd8'); lines(g, 0, 0, wrap(c.t, 56), 17, { class: 'ink', 'font-weight': 600 }); }); });
  let left = C.links.map((_, j) => j);
  while (left.length) {
    hint(left.length === n ? 'Aggancia le cause in ordine, dall\'alto in basso. Alcune frasi sono vere, ma non c\'entrano.' : 'Continua la catena.'); const t = {};
    for (const c of cards) if (!c.done) t[c.id] = Object.fromEntries(left.map((j) => ['ls' + j, c.j === j ? true : c.why || (c.j > j ? 'È una causa giusta, ma arriva dopo: prima deve succedere altro.' : 'È una causa giusta, ma arriva prima.')]));
    const [id, sl] = await pick(t, { quiet: true, r: 60 }); cards.find((c) => c.id === id).done = true; left = left.filter((j) => 'ls' + j !== sl);
  }
  cards.forEach((c) => { if (!c.done) kill(c.id); }); hint('');
  put_('ch-p', X, y0 + 33, (g) => el('circle', { r: 11, fill: '#f0c04a', stroke: '#0f1424', 'stroke-width': 3 }, g)); for (const y of [...C.links.map((_, j) => sy(j)), yb]) await move('ch-p', at(X - 256, 0)[0], at(0, y)[1], 420); kill('ch-p'); end(true); O['ch-b'].classList.add('pop');
}
const catenaOff = () => kill(...Object.keys(O).filter((k) => /^(ch-|ls\d|lk\d)/.test(k)));

/* ---- last act: the street is empty, every object goes back by hand and its story is told aloud ----
   o: items, places (ids that can be wrong, or a function of the item), start(item) where the object waits, also(item) other right places,
   stack(place, n) where the n-th object of a place is kept: [x, y, scale],
   act(item, count) replaces "put it back" for items without a place, last: true at the end of the scene.
   open(item) and close(item) run when the answer is uncovered and when it has been judged.
   An item with points: [...] (or with several notes) is judged point by point. What was missed comes back for a second round, and the place reached is kept if the page is closed halfway. */
const twoButtons = (y, x, cls = '') => new Promise((ok) => { if (AUTO) return ok('y'); const c = document.createElement('div'); c.className = 'two ' + cls; for (const [k, t] of [['y', y], ['x', x]]) { const b = document.createElement('button'); b.className = k; b.textContent = t; b.onclick = () => { c.remove(); ok(k); }; c.appendChild(b); } $('foot').appendChild(c); });
/* an answer is judged point by point: the player touches what was really said. Resolves with the indexes of what was missing. */
const punti = (P) => new Promise((ok) => {
  if (AUTO) return ok([]); const c = document.createElement('div'), b = document.createElement('button'), on = new Set(); c.className = 'two pts'; b.className = 'y';
  const show = () => { b.textContent = on.size === P.length ? 'Tutto detto' : `Fatto: ${on.size} su ${P.length}`; };
  P.forEach((t, i) => { const q = document.createElement('button'); q.className = 'pt'; q.innerHTML = fx(t); q.setAttribute('aria-pressed', 'false'); q.onclick = () => { on.has(i) ? on.delete(i) : on.add(i); q.classList.toggle('on', on.has(i)); q.setAttribute('aria-pressed', on.has(i)); show(); }; c.appendChild(q); });
  b.onclick = () => { c.remove(); ok(P.map((_, i) => i).filter((i) => !on.has(i))); }; show(); c.appendChild(b); $('foot').appendChild(c);
});
const pointsOf = (r) => r.points || (r.notes.length > 1 ? r.notes.map((k) => SCENE.NOTES[k].t) : null);
async function recall(o) {
  const side = document.querySelector('aside h2'), kept = {}, me = run, n = o.items.length, key = 'mem' + (o.part || ''), name = (r) => (/[_^]/.test(r.label) ? `$${r.label}$` : r.label);
  here.mute = true; backOn(); lampoOn(); let miss = [], sure = [], gaps = {}, from = 0; const saved = store(key);
  if (saved && saved.i < n && !AUTO) { say(`Ti eri fermato al <b>${saved.i + 1} di ${n}</b>.`); if (await twoButtons('Riprendi da lì', 'Da capo') === 'y') { from = saved.i; miss = saved.miss; sure = saved.sure || []; gaps = saved.gaps || {}; } if (me !== run) return dead(); }
  side.textContent = 'Nascosto: ora tocca a te'; $('notes').replaceChildren();
  async function one(r, i, pre) {
    if (o.act && !r.to) await o.act(r, pre);
    else {
      const [sx, sy] = o.start(r), k = cur[2] / 1280;
      obj('it', sx, sy, (f) => { const g = k === 1 ? f : el('g', { transform: `scale(${k})` }, f); const w = Math.max(150, plain(r.label).length * 10.5 + 30); R(g, -w / 2, -26, w, 52, '#f4ecd8', { stroke: '#f0c04a', 'stroke-width': 3 }); rich(g, 0, 7, r.label, 19, { class: 'ink', 'font-weight': 600 }); });
      say(`${pre}<b>${name(r)}</b>: dove stava?`); hint('Trascinalo al suo posto.');
      const t = {}; (o.places.call ? o.places(r) : o.places).forEach((k) => { t[k] = r.no?.[k] || 'Non qui. Ripensa alla scena.'; }); [r.to, ...(o.also?.(r) || [])].forEach((k) => { t[k] = true; });
      const at = await drag('it', t, { quiet: true, r: 60 }); await flash(at, true);
    }
    say(r.ask); const ex = [...new Set(r.notes.flatMap((k) => (SCENE.NOTES[k].e || '').split(', ')).filter(Boolean))].sort(); const P = pointsOf(r), short_ = P && gaps[i]; hint(`${ex.length ? `Già chiesto agli esami: ${ex.join(', ')}. ` : ''}${short_ ? `Prima ne avevi detti ${P.length - short_.length} su ${P.length}. ` : ''}Dillo ad alta voce, tutto. Poi scopri.`);
    const conf = await twoButtons('Sono sicuro: scopri', 'Non sono sicuro: scopri', 'sure'); if (me !== run) return dead();
    note(...r.notes); o.open?.(r); hint(P ? 'Confronta con la colonna a destra, e tocca solo i punti che avevi detto davvero.' : 'Confronta con la colonna a destra.');
    let a; if (P) { const lack = await punti(P); a = lack.length ? 'x' : 'y'; if (lack.length) gaps[i] = lack.map((j) => strip(P[j])); } else a = await twoButtons('Ce l\'avevo', 'Mi mancava'); if (me !== run) return dead(); o.close?.(r); $('notes').replaceChildren(); kill('it');
    if (r.to) { const [kx, ky] = center(node(r.to)), z = cur[2] / 1280, c = kept[r.to] = (kept[r.to] ?? -1) + 1, [ax, ay, az] = o.stack ? o.stack(r.to, c) : [kx, ky + c * 34 * z, z]; obj('kept' + i, ax, ay, (f) => { const g = az === 1 ? f : el('g', { transform: `scale(${az})` }, f); const w = plain(r.label).length * 8 + 18; R(g, -w / 2, -16, w, 32, '#f4ecd8'); rich(g, 0, 5, r.label, 14, { class: 'ink', 'font-weight': 600 }); }); }
    if (a !== 'y' && conf === 'y' && !sure.includes(i)) sure.push(i); return a === 'y';
  }
  for (let i = from; i < n; i++) { if (!await one(o.items[i], i, `${i + 1} di ${n}. `)) miss.push(i); store(key, { i: i + 1, miss, sure, gaps }); }
  const again = [];
  if (miss.length) {
    miss = [...sure, ...miss.filter((i) => !sure.includes(i))];
    say(`Te ne mancavano <b>${miss.length}</b>. Secondo giro: ${sure.length ? `prima ${sure.length === 1 ? 'quello di cui eri sicuro' : `i ${sure.length} di cui eri sicuro`}, che ${sure.length === 1 ? 'è il più pericoloso' : 'sono i più pericolosi'}.` : 'solo quelli, adesso che li hai appena letti.'}`); await go('Secondo giro');
    for (const [j, i] of miss.entries()) { for (const k of Object.keys(O)) if (k.startsWith('kept')) kill(k); if (!await one(o.items[i], i, `Di nuovo, ${j + 1} di ${miss.length}. `)) again.push(i); }
  }
  store(key, null); store('at' + (o.part || ''), Date.now()); store('miss' + (o.part || ''), miss.map((i) => plain(o.items[i].label))); store('sure' + (o.part || ''), sure.map((i) => plain(o.items[i].label)));
  const slips = (store('slips') || []).filter((x) => x.part === here.part), L = (a) => a.map((i) => plain(o.items[i].label)).join('; '), G = (a) => a.map((i) => { const P = pointsOf(o.items[i]); return plain(o.items[i].label) + (gaps[i] && gaps[i].length < P.length ? ` (solo: ${gaps[i].join(', ')})` : ''); }).join('; '), fl = (store('lampomiss') || []).filter((x) => x.part === here.part).map((x) => x.name);
  say(miss.length ? (again.length ? `Finito. Ancora da riprendere: <b>${L(again)}</b>.` : 'Finito. Al secondo giro <b>li avevi tutti</b>.') : 'Finito. <b>Li avevi tutti.</b>');
  side.textContent = 'Da dire all\'esame'; o.items.flatMap((r) => r.notes).forEach((k) => note(k));
  if (miss.length || slips.length || fl.length) {
    const text = [`Scena "${document.title}"${here.part ? `, ${here.part}` : ''}`, sure.length ? `Ero sicuro, e mi mancavano: ${L(sure)}` : '', miss.length ? `Mi mancavano: ${G(miss)}` : 'A memoria: nessuno mancante', again.length ? `Mancati anche al secondo giro: ${L(again)}` : '', fl.length ? `Mancati al richiamo lampo: ${fl.join('; ')}` : '', ...slips.map((x) => `Sbagliato nella storia (${x.act}): ${x.q} ${x.why}`)].filter(Boolean).join('\n');
    window.__report = text; hint(`${slips.length ? `Nella storia ${slips.length === 1 ? 'hai sbagliato una decisione' : `hai sbagliato ${slips.length} decisioni`}. ` : ''}Copia il riassunto e incollalo in chat a Claude: si riparte da lì.`);
    const b = document.createElement('button'); b.className = 'pill two copy'; b.textContent = 'Copia il riassunto'; b.onclick = async () => { try { await navigator.clipboard.writeText(text); } catch { const a = document.createElement('textarea'); a.value = text; document.body.appendChild(a); a.select(); document.execCommand('copy'); a.remove(); } b.textContent = 'Copiato'; }; $('foot').appendChild(b);
  } else hint('Niente da riprendere: né a memoria né nella storia.');
  here.mute = false; if (o.last !== false) window.__done = true; else if (miss.length || slips.length || fl.length) await go('Alla prossima parte');
}

/* ---- pages already read. Every page is kept as a picture when the player leaves it, and can be opened again without touching the scene:
   the drawing lives in a shadow root, so its ids never meet the live ones, and the clock of the scene stops.
   A page is what was on the stage under one sentence: several gestures under the same sentence are one page, at the last of them. The final recall keeps none, or it would give the answers away. ---- */
const pages = [], fresh = []; let past = null;   // pages[act] = [...]; fresh: notes written since the last page; past: the reading panel, built by play()
let baseSeen = '';                                // the house is the same string for many pages: kept once
const allPages = () => pages.slice(0, here.n + 1).flatMap((p) => p || []);
const pageOf = (id) => allPages().findIndex((p) => p.notes.includes(id));
function snap(done = false) {
  if (AUTO || !past || here.mute) return;
  const P = pages[here.n] ||= [], last = P.at(-1), text = $('say').innerHTML, same = last && !last.done && last.say === text, bad = $('hint').classList.contains('bad');
  const draw = (g) => { const c = g.cloneNode(true); c.querySelectorAll('.zone,.halo').forEach((n) => n.remove()); return c.innerHTML.replaceAll(' xml:space="preserve"', ''); }, b = base.innerHTML.replaceAll(' xml:space="preserve"', ''); if (b !== baseSeen) baseSeen = b;
  const page = { act: here.act, say: text, hint: bad ? (same ? last.hint : '') : $('hint').innerHTML, cmd: $('cmd').textContent, box: svg.getAttribute('viewBox'), cls: svg.getAttribute('class') || '', base: baseSeen, over: [draw(layer), draw(top_)], notes: [...(same ? last.notes : []), ...fresh.splice(0)], done };
  if (same) P[P.length - 1] = page; else P.push(page);
  page.notes.forEach((id) => document.querySelector(`[data-n="${id}"]`)?.classList.add('back')); backOn();
}
/* the pages behind the one on the stage now */
function behind() { const L = allPages(), now_ = (p) => p && p.act === here.act && p.say === $('say').innerHTML && (!p.done || p.hint === $('hint').innerHTML); while (now_(L.at(-1))) L.pop(); return L; }
const backOn = () => { if (!past) return; const off = here.mute || !behind().length; $('back').disabled = off; $('back').title = here.mute ? 'A memoria non si torna indietro' : off ? 'Le pagine si contano da quando hai aperto la scena: per quelle di prima, tocca un atto in alto' : 'Rileggi la pagina di prima. La scena ti aspetta qui'; };
const stopTime = () => { if (paused === null) paused = performance.now(); };
function goTime() { if (paused === null) return; lost += performance.now() - paused; paused = null; document.activeElement?.blur?.(); held.splice(0).forEach((f) => f()); }
function buildPast() {
  $('foot').insertAdjacentHTML('afterbegin', '<button id="back" class="quiet" type="button" disabled>Indietro</button>');
  $('left').insertAdjacentHTML('beforeend', `<section id="past" aria-label="Pagina già letta" hidden><div class="talk"><p class="chip"></p><p class="say"></p><p class="hint"></p></div><div class="frame"></div><div class="foot"><button class="quiet prev" type="button">Indietro</button><code></code><button class="quiet next" type="button">Avanti</button><button class="pill live" type="button">Torna dove eri</button></div></section>`);
  const box = $('past'), q = (c) => box.querySelector(c), root = q('.frame').attachShadow({ mode: 'open' }), stage_ = document.createElement('div'); let L = [], at = 0;
  document.querySelectorAll('link[rel=stylesheet][href*="core/"],style').forEach((n) => root.append(n.cloneNode(true)));
  root.append(Object.assign(document.createElement('style'), { textContent: ':host,div{display:block;height:100%} *{animation:none!important;cursor:default!important}' }), stage_);
  const show = (i) => {
    at = i; const p = L[i], mine = L.filter((x) => x.act === p.act); q('.chip').textContent = `Stai rileggendo: ${p.act}, pagina ${mine.indexOf(p) + 1} di ${mine.length}`; q('.say').innerHTML = p.say; q('.hint').innerHTML = p.hint; q('code').textContent = p.cmd;
    stage_.innerHTML = `<svg id="svg" class="${p.cls}" viewBox="${p.box}"><g>${p.base}</g><g>${p.over[0]}</g><g>${p.over[1]}</g></svg>`; q('.prev').disabled = !i;
  };
  past = {
    open(i) { L = behind(); if (i === undefined) i = L.length - 1; if (!L[i]) { L = allPages(); if (!L[i]) return; } stopTime(); box.hidden = false; show(i); q('.live').focus({ preventScroll: true }); },
    close() { if (box.hidden) return; box.hidden = true; stage_.replaceChildren(); goTime(); },
    prev() { if (at) show(at - 1); }, next() { at + 1 < L.length ? show(at + 1) : past.close(); }, get on() { return !box.hidden; },
  };
  $('back').onclick = () => past.open(); q('.prev').onclick = past.prev; q('.next').onclick = past.next; q('.live').onclick = past.close;
  $('notes').addEventListener('click', (e) => { const n = e.target.closest('.rv')?.closest('.n'); if (n) { const i = pageOf(n.dataset.n); if (i >= 0) { past.close(); past.open(i); } } });
  /* while time is stopped the keyboard and the mouse belong to the panel. Otherwise the arrows turn the pages only where the scene waits for "Avanti", never while the player writes or draws */
  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (paused !== null) { e.stopImmediatePropagation(); if (past.on) { if (e.key === 'ArrowLeft') past.prev(); else if (e.key === 'ArrowRight') past.next(); else if (e.key === 'Escape') past.close(); } else if (e.key === 'Escape') $('flash')?.querySelector('.close').click(); return; }
    if ($('go').hidden || e.repeat) return;
    if (e.key === 'ArrowLeft' && !$('back').disabled) past.open(); else if (e.key === 'ArrowRight' || (e.key === 'Enter' && document.activeElement?.tagName !== 'BUTTON')) { e.preventDefault(); e.stopImmediatePropagation(); $('go').click(); }
  }, true);
  window.addEventListener('pointermove', (e) => { if (paused !== null) e.stopImmediatePropagation(); }, true);
}

/* flash recall: something seen at least two acts before, question first. Finding it again after a while is what makes it stay, but it never comes on its own:
   it would break the thread of who is reasoning on something else. A button under the notes says how many are ready; the scene waits, and starts again from the same point.
   What was missed goes into the final report. */
let part_ = 0;
function lampi() {
  if (here.mute || AUTO) return []; const flat = Array.isArray(SCENE.RECALL[0]) ? SCENE.RECALL[part_] : SCENE.RECALL, open = store('open') || {}, had = store('lampi') || [], old = (r) => Math.max(...r.notes.map((k) => open[k] ?? 1e9));
  return flat.filter((q) => !had.includes(plain(q.label)) && old(q) <= here.n - 2).sort((a, b) => old(a) - old(b));
}
function lampoOn() { const b = $('lampo'), n = lampi().length; if (!b) return; b.hidden = !n; b.textContent = `Ripasso lampo: ${n === 1 ? 'una domanda pronta' : `${n} domande pronte`}`; }
function lampo() {
  const r = lampi()[0]; $('flash')?.remove(); if (!r) { goTime(); lampoOn(); return; } past.close(); stopTime();
  const d = document.createElement('section'); d.id = 'flash'; d.setAttribute('aria-label', 'Ripasso lampo'); document.querySelector('main').append(d);
  const page = (h, ...bs) => { d.innerHTML = `<div class="box"><p class="chip">Ripasso lampo</p><p class="say">${/[_^]/.test(r.label) ? asHtml(r.label) : r.label}</p><p class="hint">${fx(r.ask)}</p>${h}<div class="row"></div></div>`; for (const [t, c, f] of bs) { const b = document.createElement('button'); b.type = 'button'; b.className = c; b.textContent = t; b.onclick = f; d.querySelector('.row').append(b); } d.querySelector('.pill,.y')?.focus({ preventScroll: true }); };
  const close = () => { d.remove(); goTime(); lampoOn(); };
  const judged = (good) => { store('lampi', [...(store('lampi') || []), plain(r.label)]); if (!good) store('lampomiss', [...(store('lampomiss') || []), { part: here.part, name: plain(r.label), at: Date.now() }]); const n = lampi().length; if (!n) return close(); page(`<p class="hint">${good ? 'Bene.' : 'Segnata: la ritrovi nel riassunto finale e nei buchi.'}</p>`, ['Torna alla scena', 'pill close', close], [n === 1 ? 'Ancora una' : `Un'altra, ne restano ${n}`, 'quiet', lampo]); };
  page('<p class="hint">Dillo ad alta voce. Poi scopri.</p>', ['Scopri', 'pill', () => page(`<div class="notes">${r.notes.map((k) => `<div class="n new">${noteHtml(k)}</div>`).join('')}</div>`, ['Ce l\'avevo', 'y', () => judged(true)], ['Mi mancava', 'x', () => judged(false)], ['Torna alla scena', 'quiet close', close])], ['Torna alla scena', 'quiet close', close]);
}

/* ---- acts: play([['title', fn, 'optional part'], ...]) builds the menu and starts from the one in the URL ---- */
function play(ACTS) {
  const seen = new Set(JSON.parse(localStorage.getItem(`${SCENE.name}-done`) || '[]')), titles = [...new Set(ACTS.map((a) => a[2]))];
  const firstOf = (p) => ACTS.findIndex((a) => a[2] === p);
  function menu(i) {
    $('acts').replaceChildren();
    const add = (label, cls, f) => { const b = document.createElement('button'); b.textContent = label; b.className = cls; b.onclick = f; $('acts').appendChild(b); };
    for (const p of titles) {
      if (titles.length > 1) add(p, 'part' + (p === ACTS[i][2] ? ' here' : ''), () => start(firstOf(p)));
      ACTS.forEach(([n, , q], k) => { if (q === p && p === ACTS[i][2]) add(`${k - firstOf(p) + 1}. ${n}`, (k === i ? 'on ' : '') + (seen.has(k) ? 'done' : ''), () => start(k)); });
    }
  }
  async function start(i) {
    const me = ++run; past.close(); $('flash')?.remove(); goTime(); here.act = ACTS[i][0]; here.part = ACTS[i][2] || ''; here.n = i; here.mute = false; $('notes').hidden = false; svg.onclick = null; store('slips', (store('slips') || []).filter((x) => x.act !== here.act || x.part !== here.part)); betOff(); wipe(); $('go').hidden = true; document.querySelectorAll('.two').forEach((n) => n.remove()); document.querySelector('aside h2').textContent = 'Da dire all\'esame'; street(i); history.replaceState(null, '', location.pathname + location.search + '#' + (i + 1)); menu(i);
    const part = titles.indexOf(ACTS[i][2]);
    if (i === firstOf(ACTS[i][2])) { const R_ = Array.isArray(SCENE.RECALL[0]) ? SCENE.RECALL[part] : SCENE.RECALL; store('lampi', (store('lampi') || []).filter((k) => !R_.some((r) => plain(r.label) === k))); store('lampomiss', (store('lampomiss') || []).filter((x) => x.part !== here.part)); }
    pages[i] = []; fresh.length = 0; part_ = Math.max(0, part); backOn(); lampoOn();
    try { await ACTS[i][1](); } catch (e) { window.__err = (window.__err || '') + ` act ${i + 1}: ${e.stack}`; console.error(e); return; }
    if (me !== run) return; seen.add(i); localStorage.setItem(`${SCENE.name}-done`, JSON.stringify([...seen]));
    if (i + 1 < ACTS.length) start(i + 1); else menu(i);
  }
  buildPast(); document.querySelector('aside').insertAdjacentHTML('beforeend', '<button id="lampo" class="quiet" type="button" hidden></button>'); $('lampo').onclick = lampo;
  start(Math.max(0, Math.min(ACTS.length - 1, (+location.hash.slice(1) || 1) - 1)));
}
