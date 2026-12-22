/* A printing house, in four rooms. The entrance: which words may come in, and the street outside. The room of the threads: sets, relations, functions.
   The bench: lead types, and the machine of the expressions. The warehouse: boxes of words, that is languages.
   Visual code, never broken: a letter has always the same colour; gold is a thread, a pair of a relation; green is inside, red is outside; violet is a language as a whole, a box.
   Every result comes from model.js and core/lang.js. */
const WM = window.WordsModel;
Object.assign(COLOR, { blue: '#72b6ec', lang: '#c792ea', filo: '#f0c04a' });
const GREEN = '#7bd88f', RED = '#ff5f56', GOLD = '#f0c04a', GRAY = '#8b94ad', VIO = '#c792ea', BLUE = '#72b6ec', ORA = '#f08d49';
const ROOMS = { ing: [640, 0, 'L\'ingresso', 'chi entra e chi no', BLUE], sal: [1980, 0, 'La sala dei fili', 'insiemi, relazioni, funzioni', GOLD],
  ban: [640, 780, 'Il banco dei caratteri', 'stringhe ed espressioni', ORA], mag: [1980, 780, 'Il magazzino', 'scatole di parole: i linguaggi', VIO] };
let room = 'ing';
const line = (g, d, c = GRAY, w = 2.5, at = {}) => el('path', { d, stroke: c, 'stroke-width': w, fill: 'none', ...at }, g);
const card = (id, x, y, s, o = {}) => panel(id, x, y, [].concat(s), { fill: '#f4ecd8', ink: true, c: '#b8a987', size: 18, pop: false, ...o });
const testo = (id, x, y, s, size = 17, at = {}) => obj(id, x, y, (g) => lines(g, 0, 0, [].concat(s), size, at));
const via = (...re) => kill(...Object.keys(O).filter((k) => re.some((r) => r.test(k))));
const casella = (id, x, y, w, h, t, c = '#56678f', o = {}) => obj(id, x, y, (g) => { R(g, -w / 2, -h / 2, w, h, o.fill || '#0f1424', { stroke: c, 'stroke-width': 3, rx: 10, ...(o.dash ? { 'stroke-dasharray': '8 6' } : {}) }); lines(g, 0, o.top ? -h / 2 + 28 : 0, [].concat(t), o.size || 18, { 'font-weight': 700, style: `fill:${c === '#56678f' ? '#f3eee2' : c}` }); });
function verdict(x, y, good, text) { obj('vd', x, y, (g) => { const w = text.length * 9.4 + 30; R(g, -w / 2, -20, w, 40, good ? '#1f6b3a' : '#a32d2d', { rx: 20 }); T(g, 0, 6, text, 17, { 'font-weight': 600 }); g.classList.add('pop'); }, top_); return flash('vd', good); }
/* several right things among wrong ones, one tap each */
async function tutti(right, why, f) { const left = [...right]; while (left.length) { const o = Object.keys(why), i = await tap(...(AUTO ? [...left, ...o] : [...o, ...left])); if (!left.includes(i)) { refuse(i, why[i], true); continue; } left.splice(left.indexOf(i), 1); await f?.(i, left.length); } }
const buio = (id = 'cop') => obj(id, 0, 0, (g) => R(g, -1280, -720, 3840, 2160, '#0f1424', { rx: 0 }));

/* ---- threads ---- */
/* a node of a relation or of a function */
const nodo = (id, x, y, t, c = '#8b94ad', r = 32) => obj(id, x, y, (g) => { el('circle', { r, fill: '#0f1424', stroke: c, 'stroke-width': 4 }, g); T(g, 0, 8, t, 23, { class: 'm', 'font-weight': 700 }); });
/* a thread from a to b, with its head; from a to itself it is a loop. bend moves it aside */
function filo(a, b, c = GOLD, o = {}) {
  const A = node(a), B = node(b), r = 36; return obj(`f-${a}-${b}`, 0, 0, (g) => {
    g.setAttribute('pointer-events', 'none'); if (a === b) { const { x, y } = A; line(g, `M${x - 17} ${y - 29}c-34 -62 68 -62 38 -4`, c, 5); el('path', { d: `M${x + 13} ${y - 25}l2 -21l16 11z`, fill: c }, g); return; }
    const d = Math.hypot(B.x - A.x, B.y - A.y), ux = (B.x - A.x) / d, uy = (B.y - A.y) / d, k = o.bend || 0, mx = (A.x + B.x) / 2 - uy * k * 2, my = (A.y + B.y) / 2 + ux * k * 2;
    const p = (P, Q, s) => { const e = Math.hypot(Q[0] - P[0], Q[1] - P[1]); return [P[0] + (Q[0] - P[0]) / e * s, P[1] + (Q[1] - P[1]) / e * s]; }, S = p([A.x, A.y], [mx, my], r), E = p([B.x, B.y], [mx, my], r), H = p(E, [mx, my], 17);
    line(g, `M${S}Q${mx} ${my} ${H}`, c, 5, { 'stroke-linecap': 'round' }); punta(g, ...p(E, [mx, my], 18), ...E, c, 7);
  });
}
/* the player pulls one thread. f(from, to) is '' or why not */
async function tira1(ids, f, c = GOLD, bend = () => 0) {
  const t = {}; for (const a of ids.from) { t[a] = {}; for (const b of ids.to) if (a !== b) t[a][b] = f(a, b) || true; } const [a, b] = await cavo(t, { c }); kill(`cv-${a}-${b}`); filo(a, b, c, { bend: bend(a, b) }); return [a, b];
}

/* ---- boxes ---- */
/* a language as a box: name above, words inside */
const scatola = (id, x, y, w, h, name, L = [], o = {}) => obj(id, x, y, (g) => {
  R(g, -w / 2, -h / 2, w, h, '#1d2740', { stroke: o.c || VIO, 'stroke-width': 4, rx: 10 }); rich(g, 0, -h / 2 - 14, name, 21, { 'font-weight': 700, style: `fill:${o.c || VIO}` });
  const s = o.s || .72, per = o.per || 4, gap = o.gap || (w - 20) / Math.min(per, Math.max(1, L.length)); L.forEach((q, i) => { const r = Math.floor(i / per), n = Math.min(per, L.length - r * per), k = el('g', { transform: `translate(${(i % per - (n - 1) / 2) * gap} ${(r - (Math.ceil(L.length / per) - 1) / 2) * 50 * s * 1.3})` }, g); if (q === '…') T(k, 0, 4, '…', 28, { class: 'mu' }); else tipi(k, q, s); });
});

/* ---- the map: every road is a letter, and has one direction. roads: the ones that exist on this slide ---- */
const PAESI = { A: [170, 400], P: [410, 170], Q: [640, 400], R: [870, 170], B: [1110, 400] }, STRADE = { a: 'AP', d: 'PQ', f: 'AQ', e: 'QR', b: 'RP', c: 'RB', g: 'QB' };
function mappa(roads) {
  for (const r of roads) { const [p, q] = STRADE[r], [x1, y1] = PAESI[p], [x2, y2] = PAESI[q], d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d; obj('r-' + r, (x1 + x2) / 2, (y1 + y2) / 2, (g) => { const L = d / 2 - 46; line(g, `M${-ux * L} ${-uy * L}L${ux * (L - 14)} ${uy * (L - 14)}`, '#56678f', 14, { 'stroke-linecap': 'round' }); punta(g, -ux * L, -uy * L, ux * L, uy * L, '#8b94ad', 15); tipi(g, r, .95); }); }
  for (const p in PAESI) if ([...roads].some((r) => STRADE[r].includes(p))) obj('pa-' + p, ...PAESI[p], (g) => { const end = p === 'A' || p === 'B'; el('circle', { r: 38, fill: end ? '#3C3489' : '#1d2740', stroke: end ? VIO : GRAY, 'stroke-width': 4 }, g); if (end) T(g, 0, 10, p, 30, { 'font-weight': 700 }); else el('path', { d: 'M-16 12v-14l16 -13l16 13v14z', fill: '#8b94ad' }, g); });
}
/* the player drives along a route, road by road. why(road) explains a road that starts from here but is not the one wanted */
async function guida(roads, route, why) {
  let at = 'A', w = ''; obj('auto', PAESI.A[0], PAESI.A[1] - 52, (g) => { R(g, -26, -8, 52, 20, GOLD, { rx: 6 }); R(g, -14, -20, 28, 14, GOLD, { rx: 5 }); [-14, 14].forEach((x) => el('circle', { cx: x, cy: 13, r: 7, fill: '#0f1424', stroke: '#f3eee2', 'stroke-width': 2 }, g)); }, top_);
  for (const r of route) { const o = [...roads].filter((k) => k !== r).map((k) => 'r-' + k); for (;;) { const i = await tap(...(AUTO ? ['r-' + r, ...o] : [...o, 'r-' + r])); if (i === 'r-' + r) break; refuse(i, STRADE[i[2]][0] === at ? why(i[2]) : `La strada ${i[2]} non parte da qui. Guarda la freccia.`, true); } at = STRADE[r][1]; w += r; await move('auto', PAESI[at][0], PAESI[at][1] - 52, 450); parola('viaggio', 640, 520, w, .95); }
  return w;
}

/* ---- the house ---- */
function casa() {
  base.replaceChildren(); const [X, Y] = ROOMS[room], W = el('g', { id: 'world', transform: `translate(${-X} ${-Y})` }, base), out = el('g', { id: 'outside' }, W);
  R(out, -3000, -3000, 12000, 12000, '#171b33', { rx: 0 }); R(out, -3000, 1540, 12000, 5000, '#141b2c', { rx: 0 }); R(out, 590, -30, 2720, 1570, '#26324f', { rx: 0 }); el('path', { d: 'M540 -30L1950 -330L3360 -30Z', fill: '#1d2740' }, out); T(out, 1950, -90, 'La tipografia', 130, { class: 'se', id: 'titolo' });
  for (const k in ROOMS) {
    const [x, y, name, what, c] = ROOMS[k], g = el('g', { id: 'r-' + k, class: 'room' + (k === room ? ' here' : ''), transform: `translate(${x} ${y})` }, W);
    R(g, 0, 0, 1280, 720, '#151c31', { rx: 14 }); T(g, 30, 38, name, 19, { 'text-anchor': 'start', style: `fill:${c}`, 'font-weight': 700 }); R(g, 16, 56, 1248, 652, '#17203a', { stroke: '#3b4a70', 'stroke-width': 2.5, rx: 8 });
    const s = el('g', { class: 'sign', transform: 'translate(640 360)' }, g); R(s, -610, -175, 1220, 350, '#0f1424ee', { stroke: c, 'stroke-width': 8, rx: 30 }); T(s, 0, 10, name, 96, { class: 'se', style: `fill:${c}` }); T(s, 0, 110, what, 60, { class: 'mu' });
  }
}
const ACT_ROOM = ['ing', 'sal', 'sal', 'sal', 'ban', 'mag', 'mag', 'mag', 'sal', 'ban', 'ban', 'ing', 'ban', 'ban', 'ban', 'ban', 'ban', 'mag', 'ban', 'ban'];
function street(act = 0) { room = ACT_ROOM[act]; VIEW.far = farOf(room); casa(); svg.classList.add('far'); cam('far', 0); }
