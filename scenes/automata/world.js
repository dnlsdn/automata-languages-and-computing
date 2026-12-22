/* A railway, in four places. The network: trains that run, automata that are read. The rulebook: definitions and formulas. The drawing table: where the player draws automata. The junction: non determinism.
   A string is a train, a letter is one stretch of track, a state is a station. Visual code, never broken: a double green circle is a final state, gold is where the train is now, violet is several stations at once, the letters have the colours of the first scene.
   Every result comes from core/fsa.js, on the data of model.js. */
const { A: AU, EX, GX } = window.AutomataModel;
Object.assign(COLOR, { blue: '#72b6ec', lang: NT });
const ROOMS = { rete: [640, 0, 'La rete', 'i treni e le stazioni', ORA], reg: [1980, 0, 'Il regolamento', 'le definizioni', BLUE], dis: [640, 780, 'Il tavolo da disegno', 'disegnare automi', GREEN], sdo: [1980, 780, 'Il bivio', 'il non determinismo', VIO] };
let room = 'rete';
/* an automaton of the model on the stage */
const rete = (id, k, o = {}) => automa(id, AU[k][0], o.pos || AU[k][1], { ...AU[k][2], ...o });
/* the same positions, moved and scaled */
const sposta = (P, dx, dy, s = 1) => Object.fromEntries(Object.entries(P).map(([q, [x, y]]) => [q, [x * s + dx, y * s + dy]]));
const compatta = (src) => { const M_ = new Map(); src.split('\n').forEach((r) => { const [a, b] = r.split('→'); M_.set(a, [...(M_.get(a) || []), b]); }); return [...M_].map(([a, L]) => `${a} → ${L.join(' | ')}`); };
const foglio = (id, x, y, src, o = {}) => obj(id, x, y, (g) => { const L = compatta(src), z = o.size || 21, w = o.w || Math.max(Math.max(...L.map((s) => s.length)) * z * .61, (o.title || '').length * 9) + 50, h = L.length * z * 1.55 + 22 + (o.title ? 26 : 0); R(g, -w / 2, -h / 2, w, h, '#13233f', { stroke: o.c || BLUE, 'stroke-width': 3, rx: 8 }); if (o.title) T(g, 0, -h / 2 + 26, o.title, 17, { style: `fill:${o.c || BLUE}`, 'font-weight': 700 }); L.forEach((s, i) => T(g, -w / 2 + 25, -h / 2 + (o.title ? 34 : 8) + z * 1.1 + i * z * 1.55, s, z, { 'text-anchor': 'start', class: 'm', 'xml:space': 'preserve' })); });
/* true or false about something: the player touches all the true sentences */
async function vere(L, y = 300, o = {}) {
  L.forEach(([t], i) => card('ve' + i, o.x || 640, y + i * (o.step || 58), t, { size: 19, w: o.w || 900 })); hint(`Tocca tutte le frasi vere. Sono ${L.filter((q) => q[1]).length}.`);
  await tutti(L.map((q, i) => (q[1] ? 've' + i : 0)).filter(Boolean), Object.fromEntries(L.map((q, i) => [i, q]).filter(([, q]) => !q[1]).map(([i, q]) => ['ve' + i, q[2]])), async (i) => { const [t, , w] = L[+i.slice(2)]; card(i, o.x || 640, y + +i.slice(2) * (o.step || 58), t, { size: 19, w: o.w || 900, fill: '#cfe9cf', c: GREEN }); hint(w); }); await wait(300);
}
/* the exercises: the text on top, the board under it. A row of past papers, slides or exercises, one after the other */
const traccia_ = (E) => casella('gt', 640, 100, 1130, 74, [E.t, [E.det ? 'deterministico: da ogni stato, una freccia per ogni lettera' : 'il bivio è permesso', `alfabeto {${[...E.sigma].join(', ')}}`, E.e && `esame ${E.e}`].filter(Boolean).join('  |  ')], GOLD, { size: 19 });
const campoD = async (k) => { const E = EX[k]; disegnaOff(); kill('fg'); traccia_(E); if (E.gr) foglio('fg', 190, 300, E.gr, { size: 18, w: 290 }); if (E.tab) { const A = Fsa.parse(E.auto); tavola('fg', 60, 220, [...A.sigma], righe(A)); } const q = await disegna(E, E.gr || E.tab ? { box: [360, 150, 1240, 528] } : {}); return q; };
const serie = async (K, first, last) => { for (const [i, k] of K.entries()) { via(/./); say(i ? `${i + 1} di ${K.length}. ${EX[k].solo ? 'Le frecce ci sono già: scegli gli <b>stati finali</b>.' : EX[k].start ? 'Una parte è già disegnata: completala.' : 'Disegna l\'automa.'}` : first); await campoD(k); say(EX[k].dopo); hint('Confronto esatto, su tutte le stringhe.'); await go(i < K.length - 1 ? 'Il prossimo' : last); } disegnaOff(); };
/* a regular grammar written from an automaton: the drawing on the left, the editor of the second scene on the right */
const TASTI = 'Tasto > per la freccia, | fra le alternative, e per ε. Invio va a capo, Invio su una riga vuota prova.';
const campoG = async (k, o = {}) => { const E = GX[k]; grammaticaOff(); casella('gt', 640, 105, 1130, 64, [E.t, 'regolare: a destra a, aB oppure ε'], GOLD, { size: 19 }); hint(TASTI); const q = await grammatica('gr', o.x || 900, o.y || 180, o.w || 480, { cx: [640, 590], ...E }); await flash('gr', true); return q; };

/* ---- the railway from above ---- */
function casa() {
  base.replaceChildren(); const [X, Y] = ROOMS[room], W = el('g', { id: 'world', transform: `translate(${-X} ${-Y})` }, base), out = el('g', { id: 'outside' }, W);
  R(out, -3000, -3000, 12000, 12000, '#15203a', { rx: 0 }); R(out, -3000, 1620, 12000, 5000, '#1d2b2a', { rx: 0 });
  const rail = (d) => { line(out, d, '#3b4a70', 58, { 'stroke-dasharray': '16 26' }); line(out, d, '#8b94ad', 40); line(out, d, '#15203a', 26); }; rail('M-400 750H4200'); rail('M590 -900V2400'); rail('M1950 -900V2400'); rail('M3320 -900V2400'); rail('M-400 1600H4200');
  R(out, 560, -40, 2780, 1590, '#22304f', { rx: 26, stroke: '#3b4a70', 'stroke-width': 6 }); T(out, 1950, -130, 'La ferrovia', 130, { class: 'se', id: 'titolo' });
  const loco = el('g', { transform: 'translate(3560 -40)' }, out); R(loco, -110, -170, 220, 260, ORA, { rx: 24 }); R(loco, -80, -135, 160, 90, '#0f1424', { rx: 12 }); [-60, 60].forEach((x) => el('circle', { cx: x, cy: 30, r: 20, fill: '#f4ecd8' }, loco)); R(loco, -120, 90, 240, 26, '#0f1424', { rx: 8 });
  for (const k in ROOMS) {
    const [x, y, name, what, c] = ROOMS[k], g = el('g', { id: 'r-' + k, class: 'room' + (k === room ? ' here' : ''), transform: `translate(${x} ${y})` }, W);
    R(g, 0, 0, 1280, 720, '#151c31', { rx: 14 }); T(g, 30, 38, name, 19, { 'text-anchor': 'start', style: `fill:${c}`, 'font-weight': 700 }); R(g, 16, 56, 1248, 652, '#17203a', { stroke: '#3b4a70', 'stroke-width': 2.5, rx: 8 });
    const s = el('g', { class: 'sign', transform: 'translate(640 360)' }, g); R(s, -610, -175, 1220, 350, '#0f1424ee', { stroke: c, 'stroke-width': 8, rx: 30 }); T(s, 0, 10, name, 96, { class: 'se', style: `fill:${c}` }); T(s, 0, 110, what, 60, { class: 'mu' });
  }
}
const ACT_ROOM = ['rete', 'reg', 'reg', 'rete', 'dis', 'rete', 'dis', 'dis', 'dis', 'dis', 'dis', 'dis', 'rete', 'reg', 'rete', 'sdo', 'sdo', 'rete', 'sdo', 'reg', 'reg', 'sdo', 'sdo', 'sdo', 'reg', 'reg', 'rete'];
function street(act = 0) { room = ACT_ROOM[act]; VIEW.far = farOf(room); casa(); svg.classList.add('far'); cam('far', 0); }
