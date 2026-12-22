/* Pieces shared by the scenes made of rooms: buttons, panels, sheets, running numbers, sorting cards, and moving through the house.
   Loaded between stage.js and the world, which must define ROOMS {id: [x, y, name, what, colour]}, `let room` and casa(), which draws the house around the room on screen. */
const colorOf = (k) => COLOR[k] || COLOR.gray;
const btn = (id, x, y, s, c = '#8a2f3c') => obj(id, x, y, (g) => { const w = s.length * 9.6 + 36; R(g, -w / 2, -26, w, 52, c, { rx: 10 }); T(g, 0, 6, s, 17, { 'font-weight': 600 }); });
/* lines of text in a box: the first one can be a title */
const panel = (id, x, y, lines, o = {}) => obj(id, x, y, (g) => { const L = [].concat(lines), z = o.size || 16, w = o.w || Math.max(...L.map((s) => plain(s).length)) * z * (o.mono ? .62 : .54) + 34, h = L.length * z * 1.5 + 18; R(g, -w / 2, -h / 2, w, h, o.fill || '#0f1424f0', { stroke: o.c || '#56678f', 'stroke-width': 2.5, rx: 8 }); L.forEach((s, i) => rich(g, 0, -h / 2 + 9 + z * 1.08 + i * z * 1.5, s, z, { class: (o.mono ? 'm ' : '') + (o.ink ? 'ink' : ''), 'font-weight': o.title && !i ? 700 : o.ink ? 600 : 400, ...(o.title && !i && o.c ? { style: `fill:${o.c}` } : {}) })); if (o.pop !== false) g.classList.add('pop'); }, o.parent);
/* a sheet of paper, with the colour of who wrote it on the side */
const doc = (id, x, y, lines, who = 'gray', o = {}) => obj(id, x, y, (g) => { const L = [].concat(lines), z = o.size || 16, w = o.w || Math.max(...L.map((s) => s.length)) * z * .57 + 40, h = L.length * z * 1.45 + 20; for (let i = o.thick || 0; i > 0; i--) R(g, -w / 2 + i * 4, -h / 2 + i * 4, w, h, '#d9cba6', { stroke: '#0f142466' }); R(g, -w / 2 + 4, -h / 2 + 5, w, h, '#0005'); R(g, -w / 2, -h / 2, w, h, '#f4ecd8'); R(g, -w / 2, -h / 2, 8, h, colorOf(who), { rx: 2 }); L.forEach((s, i) => T(g, 3, -h / 2 + 10 + z * 1.03 + i * z * 1.45, s, z, { class: 'ink' + (o.mono ? ' m' : ''), 'font-weight': 600 })); });
/* a number that runs up to n: the time of a real computation, made visible */
async function conta(id, x, y, n, unit, t = 1500, c = COLOR.ok) {
  const show = (v) => obj(id, x, y, (g) => { const s = v.toLocaleString('it-IT') + unit, w = s.length * 11 + 30; R(g, -w / 2, -22, w, 44, '#0f1424', { stroke: c, 'stroke-width': 2.5 }); T(g, 0, 7, s, 18, { class: 'm', style: `fill:${c}` }); });
  for (let i = 1; i <= 14 && ms(t); i++) { show(Math.round(n * (i / 14) ** 2)); await wait(t / 14); } show(n);
}
/* several cards, several homes: each card goes to its place, wrong places explain themselves. cards: [id, text, home, {otherHome: why}] */
async function smista(cards, o = {}) {
  let left = [...cards]; while (left.length) {
    const t = {}; for (const [id, , home, why = {}] of left) { t[id] = { [home]: true }; for (const h of new Set([...cards.map((c) => c[2]), ...Object.keys(why)])) if (h !== home) t[id][h] = why[h] || o.why || 'Non qui. Riguarda cosa fa.'; }
    const [id, to] = await pick(t, { quiet: true, snap: false, ...o }), c = left.find((q) => q[0] === id); left = left.filter((q) => q !== c); await (o.place ? o.place(c, to) : Promise.resolve());
  }
}
/* the belt: one card at a time, several homes. A wrong card is explained, then comes back after a few others, until it goes home at the first try.
   cards: [text, home, why]. Coming back later, and not at once, is what separates two things that look alike. o: x, y of the card, text (the question, shown again after a mistake) */
async function rullo(cards, o = {}) {
  const homes = [...new Set(cards.map((c) => c[1]))], q = cards.map(([t, home, why]) => ({ t, home, why, miss: 0 })), x = o.x || 640, y = o.y || 280; let right = 0, first = true;
  while (q.length) {
    const c = q.shift(), others = homes.filter((h) => h !== c.home), order = first ? [...others, c.home] : [c.home, ...others]; first = false; say(o.text || $('say').innerHTML); hint(`${c.miss ? 'Questo torna. ' : ''}Giusti al primo colpo: ${right} di ${cards.length}. Chi sbaglia casa torna fra poco.`);
    obj('nt', x, y, (g) => { const w = c.t.length * 11.4 + 60; R(g, -w / 2 + 5, -33, w, 76, '#0006'); R(g, -w / 2, -38, w, 76, '#f4ecd8', { stroke: '#f0c04a', 'stroke-width': c.miss ? 5 : 3 }); T(g, 0, 7, c.t, 21, { class: 'ink', 'font-weight': 600 }); g.classList.add('pop'); });
    const to = await drag('nt', Object.fromEntries(order.map((h) => [h, true])), { quiet: true, snap: false, frame: true, auto: c.home });
    if (to === c.home) { kill('nt'); right++; hint(c.why); await flash(to, true); continue; }
    slip(c.why, `"${c.t}"`); say(c.why); hint('Il posto giusto è quello verde.', true); flash(to, false); move('nt', x, y, 300); await flash(c.home, true); await go('Ho capito'); kill('nt'); q.splice(Math.min(3, q.length), 0, { ...c, miss: c.miss + 1 });
  }
}
/* from afar into the room where the act takes place */
async function entra() { await cam('all', 1300); svg.classList.remove('far'); }
async function lontano(t = 1100) { VIEW.far = farOf(room); svg.classList.add('far'); await cam('far', t); }
/* through the house to another room: the house is drawn again around the new corner, so nothing jumps */
async function vaiIn(k) {
  wipe(); await lontano(); const a = ROOMS[room], b = ROOMS[k]; room = k; casa(); cur = [cur[0] + a[0] - b[0], cur[1] + a[1] - b[1], cur[2]]; svg.setAttribute('viewBox', `${cur[0]} ${cur[1]} ${cur[2]} ${cur[2] * 9 / 16}`); await wait(350); await entra();
}
/* something played close up in the middle of a recall, then back to the view from afar */
const guarda = (v, far) => { cur = v; svg.classList.toggle('far', far); svg.setAttribute('viewBox', `${v[0]} ${v[1]} ${v[2]} ${v[2] * 9 / 16}`); };
async function vicino(f) { const back = cur; guarda([0, 0, 1280], false); await f(); guarda(back, true); }
const farOf = (k) => [-20 - ROOMS[k][0], -375 - ROOMS[k][1], 4000];

/* ---- one thing is changed, another one moves: a lever with notches, and the bars that show what it does to the rest ---- */
/* a bar: label on top, value v from 0 to 1, and the number beside it */
const barra = (id, x, y, label, v, text, c = '#f0c04a', w = 300) => obj(id, x, y, (g) => { T(g, -w / 2, -18, label, 16, { 'text-anchor': 'start', class: 'mu' }); R(g, -w / 2, -8, w, 22, '#0f1424', { stroke: '#56678f', 'stroke-width': 2, rx: 11 }); if (v > 0) R(g, -w / 2 + 3, -5, Math.max(16, (w - 6) * Math.min(1, v)), 16, c, { rx: 8 }); if (text != null) T(g, w / 2, -18, text, 17, { 'text-anchor': 'end', class: 'm', 'font-weight': 600 }); });
/* the lever: f(i) at every notch from 0 to n, resolves with the notch where done(i) is true and the player let go */
async function leva(x, y, w, names, f, done, label = '') {
  const n = names.length - 1; let at = -1;
  obj('lv-t', x, y, (g) => { R(g, -w / 2 - 14, -7, w + 28, 14, '#0f1424', { stroke: '#56678f', 'stroke-width': 2, rx: 7 }); names.forEach((s, i) => { const a = -w / 2 + i * w / n; line_(g, `M${a} 10v12`); T(g, a, 44, s, 15, { class: 'mu' }); }); if (label) T(g, 0, -34, label, 17, { 'font-weight': 600 }); });
  obj('lv', x - w / 2, y, (g) => { el('circle', { r: 20, fill: '#f0c04a', stroke: '#0f1424', 'stroke-width': 4 }, g); line_(g, 'M-5 -7v14M5 -7v14', '#2b2418', 3); });
  const set = (v) => { const i = Math.round(v); if (i !== at) { at = i; f(i); } }; set(0); await slide('lv', x - w / 2, x + w / 2, 0, n, set, (v) => done(Math.round(v))); put(O.lv, x - w / 2 + at * w / n, y); return at;
}
const line_ = (g, d, c = '#8b94ad', w = 2.5) => el('path', { d, stroke: c, 'stroke-width': w, fill: 'none' }, g);
const levaOff = () => kill('lv', 'lv-t');

/* ---- free composition: the player builds a line of pieces, as many as they want and in the order they want, then launches it. Nothing is refused: what was built runs, and a wrong one shows where it breaks.
   componi({ x, y, step, n, dir: 'right', 'up' or 'down', size: [w, h] of a slot, tray: {kind: [x, y]}, draw(g, kind, i) (i is -1 in the tray), btn: [x, y, text], run: async (list) => '' or why it failed, start: [], help, auto: [kinds], bad: [kinds that fail] }) resolves with the list.
   A tap on a piece of the tray adds it at the end, dragging it puts it where it is dropped; a tap on a placed piece takes it away. */
async function componi(o) {
  const r = run, L = [...(o.start || [])], up = o.dir === 'up', down = o.dir === 'down', [w, h] = o.size, at = (i) => (up ? [o.x, o.y - i * o.step] : down ? [o.x, o.y + i * o.step] : [o.x + i * o.step, o.y]), kinds = Object.keys(o.tray);
  const line = () => { const len = (o.n - 1) * o.step; obj('cp-l', ...at(0), (g) => { R(g, -w / 2 - 8, (up ? -len : 0) - h / 2 - 8, (up || down ? 0 : len) + w + 16, (up || down ? len : 0) + h + 16, '#0f1424', { stroke: '#56678f', 'stroke-width': 2.5, 'stroke-dasharray': '8 6', rx: 10 }); }); };
  const show = () => { for (const k of Object.keys(O)) if (/^cp-\d/.test(k)) kill(k); L.forEach((k, i) => { obj('cp-' + i, ...at(i), (g) => o.draw(g, k, i)); }); o.live?.([...L]); };
  line(); kinds.forEach((k) => { obj('tr-' + k, ...o.tray[k], (g) => o.draw(g, k, -1)); }); show(); btn('cp-b', ...o.btn);
  if (AUTO) { L.splice(0, L.length, ...o.auto); show(); }
  for (let again = false; ; again = true) {
    if (!again) hint(o.help || 'Tocca un pezzo per aggiungerlo in fondo, o trascinalo dove vuoi. Tocca un pezzo già messo per toglierlo.'); const halos = [];
    await new Promise((ok) => {
      if (auto()) return ok();
      const full = () => hint(o.full || 'Non c\'è più posto. Togli un pezzo, toccandolo.', true);
      const grip = (id, kind, from) => {
        const g = O[id]; let p0 = null, far = false; g.classList.add('grab');
        g.onpointerdown = (e) => { p0 = pt(e); far = false; grabTo(g, e); };
        g.onpointermove = (e) => { if (!p0) return; const p = pt(e); if (!far && Math.hypot(p.x - p0.x, p.y - p0.y) < 12) return; if (!far) { far = true; obj('cp-g', p.x, p.y, (q) => { o.draw(q, kind, -1); q.setAttribute('pointer-events', 'none'); q.setAttribute('opacity', .85); }, top_); if (from >= 0) g.setAttribute('opacity', .25); } put(O['cp-g'], p.x, p.y); };
        g.onpointercancel = () => { p0 = null; kill('cp-g'); g.setAttribute('opacity', 1); };
        g.onpointerup = (e) => {
          if (!p0) return; p0 = null; const p = pt(e); kill('cp-g'); let i = -1;
          if (far) { const b = box(node('cp-l')), m = 30; if (e.clientX > b.x - m && e.clientX < b.right + m && e.clientY > b.y - m && e.clientY < b.bottom + m) i = Math.max(0, Math.round((up ? o.y - p.y : down ? p.y - o.y : p.x - o.x) / o.step)); } else if (from < 0) i = L.length;
          if (from >= 0) L.splice(from, 1); if (i >= 0) { if (L.length >= o.n) full(); else L.splice(Math.min(i, L.length), 0, kind); } wire();
        };
      };
      const wire = () => { show(); L.forEach((k, i) => grip('cp-' + i, k, i)); };
      kinds.forEach((k) => { grip('tr-' + k, k, -1); halos.push(haloOf(O['tr-' + k], { frame: true })); }); wire(); halos.push(zone(node('cp-b'), 3)); O['cp-b'].classList.add('tap');
      O['cp-b'].onclick = () => { if (alive(r)) ok(); }; want({ k: 'compose', id: 'cp-b', again, have: L.length, auto: o.auto, bad: o.bad });
    });
    halos.forEach((q) => q.remove()); for (const k of Object.keys(O)) if (/^(cp-\d|tr-|cp-b)/.test(k)) { const g = O[k]; g.onpointerdown = g.onpointermove = g.onpointerup = g.onpointercancel = g.onclick = null; g.classList.remove('grab', 'tap'); }
    hint(''); const why = await o.run([...L]); log.push('componi ' + L.join(' ')); if (!why) { kill('cp-b', 'cp-l', ...kinds.map((k) => 'tr-' + k)); return L; }
    if (AUTO) throw Error('componi: ' + why); hint(why, true); slip(why);
  }
}
const componiOff = () => kill(...Object.keys(O).filter((k) => /^(cp-|tr-)/.test(k)));

/* ---- the film of an execution: it runs once, then the player moves it back and forth and stops it at the right instant. For everything that is not about what happens, but about when.
   moviola({ x, y, w, n: how many frames, draw(i), ok: [right frames], why: {i: reason}, no: 'reason for the others', play: false to skip the first run, t: ms per frame, label }) resolves with the frame. Arrow keys work too. ---- */
async function moviola(o) {
  const r = run, X = (i) => o.x - o.w / 2 + i * o.w / (o.n - 1); let at = -1;
  const set = (i) => { i = Math.max(0, Math.min(o.n - 1, i)); if (O.mv) put(O.mv, X(i), o.y); if (i !== at) { at = i; o.draw(i); } };
  obj('mv-t', o.x, o.y, (g) => { R(g, -o.w / 2 - 22, -20, o.w + 44, 40, '#0f1424', { stroke: '#56678f', 'stroke-width': 2.5, rx: 6 }); for (let i = 0; i < o.n * 2; i++) for (const y of [-15, 9]) R(g, -o.w / 2 - 12 + i * (o.w + 18) / (o.n * 2 - 1), y, 8, 6, '#3b4a70', { rx: 1 }); for (let i = 0; i < o.n; i++) line_(g, `M${X(i) - o.x} -5v10`, '#8b94ad', 3); });
  obj('mv', X(0), o.y, (g) => { R(g, -11, -28, 22, 56, '#f0c04a', { stroke: '#0f1424', 'stroke-width': 3, rx: 6 }); line_(g, 'M0 -12v24', '#2b2418', 3); }); set(0);
  if (o.play !== false) { hint('Guarda il film una volta. Poi lo comandi tu.'); for (let i = 0; i < o.n; i++) { set(i); await wait(o.t || 1100); } }
  btn('mv-b', o.x, o.y + 62, o.label || 'è questo l\'istante'); hint(o.help || 'Trascina il cursore giallo avanti e indietro, o usa le frecce della tastiera. Poi conferma.');
  for (;;) {
    const got = await new Promise((ok) => {
      if (auto()) { set(o.ok[0]); return ok(at); }
      const g = O.mv, halo = haloOf(g, { frame: true }), z = zone(node('mv-b'), 3); let on = false; g.classList.add('grab'); O['mv-b'].classList.add('tap'); const to = (e) => set(Math.round((pt(e).x - X(0)) / (o.w / (o.n - 1))));
      const off = () => { window.removeEventListener('keydown', d); g.onpointerdown = g.onpointermove = g.onpointerup = O['mv-t'].onclick = O['mv-b'].onclick = null; halo.remove(); z.remove(); g.classList.remove('grab'); };
      const d = (e) => { if (!alive(r)) return window.removeEventListener('keydown', d); if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); set(at + (e.key === 'ArrowLeft' ? -1 : 1)); } };
      g.onpointerdown = (e) => { on = true; grabTo(g, e); }; g.onpointermove = (e) => { if (on) to(e); }; g.onpointerup = () => { on = false; }; O['mv-t'].onclick = to; window.addEventListener('keydown', d); O['mv-b'].onclick = () => { if (!alive(r)) return; off(); ok(at); };
      const no = [...Array(o.n).keys()].find((i) => !o.ok.includes(i) && i !== at) ?? 0; want({ k: 'film', id: 'mv', btn: 'mv-b', to: [X(o.ok[0]), o.y], bad: [X(no), o.y] });
    });
    log.push('moviola ' + got); if (o.ok.includes(got)) { kill('mv-b'); return got; } const why = o.why?.[got] || o.no; hint(why, true); slip(why);
  }
}
const moviolaOff = () => kill('mv', 'mv-t', 'mv-b');
