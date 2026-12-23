/* A tailor's shop, in four places. The sewing table: automata are sewn together. The pattern: definitions, expressions, equations. The scissors: strings cut in three. The fitting room: proofs and algorithms.
   A language is a piece of cloth: two pieces sewn together must still be the same kind of cloth, which is what "closed" means. Visual code of the course, never broken: a double green circle is a final state, violet is several states at once, the letters have their colours; u is blue, v is gold, w is green.
   Every result comes from core/fsa.js, core/regular.js and core/pumping.js, on the data of model.js. */
const { A: AU, EX, EO, SY, GI, MIN, prime } = window.PropModel;
Object.assign(COLOR, { blue: '#72b6ec', lang: NT });
const ROOMS = { cuc: [640, 0, 'Il banco da cucito', 'unire, chiudere, ripetere', ORA], mod: [1980, 0, 'Il cartamodello', 'espressioni ed equazioni', BLUE], for: [640, 780, 'Le forbici', 'tagliare in tre', GREEN], col: [1980, 780, 'Il collaudo', 'dimostrare e decidere', VIO] };
let room = 'cuc';
/* an automaton of the model on the stage */
const capo = (id, k, o = {}) => automa(id, AU[k][0], o.pos || AU[k][1], { ...AU[k][2], ...o });
const sposta = (P, dx, dy, s = 1) => Object.fromEntries(Object.entries(P).map(([q, [x, y]]) => [q, [x * s + dx, y * s + dy]]));
const etichetta = (id, x, y, s, c = '#f3eee2', z = 20) => obj(id, x, y, (g) => rich(g, 0, 0, s, z, { 'font-weight': 700, style: `fill:${c}` }));
const compatta = (src) => src.split('\n').map((r) => r.replace('→', ' → ').replaceAll('|', ' | '));
const foglio = (id, x, y, src, o = {}) => obj(id, x, y, (g) => { const L = compatta(src), z = o.size || 21, w = o.w || Math.max(...L.map((s) => s.length)) * z * .61 + 50, h = L.length * z * 1.55 + 22; R(g, -w / 2, -h / 2, w, h, '#13233f', { stroke: o.c || BLUE, 'stroke-width': 3, rx: 8 }); L.forEach((s, i) => equa(g, -w / 2 + 25, -h / 2 + 8 + z * 1.1 + i * z * 1.55, s, z)); });
/* true or false about something: the player touches all the true sentences */
async function vere(L, y = 300, o = {}) {
  L.forEach(([t], i) => card('ve' + i, 640, y + i * (o.step || 58), t, { size: 19, w: o.w || 960 })); hint(`Tocca tutte le frasi vere. Sono ${L.filter((q) => q[1]).length}.`);
  await tutti(L.map((q, i) => (q[1] ? 've' + i : 0)).filter(Boolean), Object.fromEntries(L.map((q, i) => [i, q]).filter(([, q]) => !q[1]).map(([i, q]) => ['ve' + i, q[2]])), async (i) => { const [t, , w] = L[+i.slice(2)]; card(i, 640, y + +i.slice(2) * (o.step || 58), t, { size: 19, w: o.w || 960, fill: '#cfe9cf', c: GREEN }); hint(w); }); await wait(300);
}
/* an exercise on the board: the text on top, the drawing under it */
const traccia_ = (E) => casella('gt', 640, 100, 1130, 74, [E.t, [E.solo ? 'le frecce ci sono già: scegli i finali' : E.det ? 'deterministico: da ogni stato, una freccia per ogni lettera' : 'può essere non deterministico', E.x && `esercizio ${E.x}`, E.e && `esame ${E.e}`].filter(Boolean).join('  |  ')], GOLD, { size: 19 });
const campoD = async (k) => { const E = EX[k]; disegnaOff(); traccia_(E); return disegna(E); };
/* an expression to write: the question in a frame, the field, room for the counterexample and for the help */
async function espr(k, y = 250, o = {}) {
  const E = EO[k], w = o.w || 640; casella('gt', 640, y, 1130, 74, [E.t, [`alfabeto {${[...E.sigma].join(', ')}}`, E.s && `slide ${E.s}`, E.x && `esercizio ${E.x}`, E.e && `esame ${E.e}`].filter(Boolean).join('  |  ')], GOLD, { size: E.t.length > 100 ? 17 : 19 }); hint('Scrivi l\'espressione, poi Invio. Confronto esatto: vale qualunque scrittura equivalente.');
  await officina('of', 640, y + 96, w, { target: E.auto, ...E, cx: [640, y + 182], ai: [640, y + 262] }); await flash('of', true); hint('');
}
/* a grammar solved as a system */
const righe_ = (E) => (E.g ? E.g : Fsa.toGrammar(AU[E.a][0], Object.fromEntries(Fsa.parse(AU[E.a][0]).K.map((q) => [q, q]))).join('\n'));
async function sis(k, o = {}) { const E = SY[k]; casella('gt', 640, 100, 1130, 64, [E.t, [E.s && `slide ${E.s}`, E.e && `esame ${E.e}`].filter(Boolean).join('  |  ')], GOLD, { size: 19 }); return sistema('sy', righe_(E), { goal: E.goal || 'S', y: 190, ...o }); }
/* a game of the pumping lemma, from the text to the conclusion */
async function gioco(k) { const G = GI[k]; casella('gt', 640, 88, 1130, 58, [`L = ${G.t}`, [G.s && `slide ${G.s}`, G.x && `esercizio ${G.x}`, G.e && `esame ${G.e}`].filter(Boolean).join('  |  ')], GOLD, { size: 18 }); await partita('pa', G, { t: G.t, y: 210 }); say(`Assurdo: <b>L non è regolare</b>. ${G.dopo}`); }
const partite = async (K, first, last) => { for (const [i, k] of K.entries()) { via(/./); say(i ? `${i + 1} di ${K.length}. Un altro linguaggio, un'altra partita: supponiamo per assurdo che sia <b>regolare</b>.` : first); await gioco(k); await go(i < K.length - 1 ? 'La prossima' : last); } };

/* ---- the shop from above ---- */
function casa() {
  base.replaceChildren(); const [X, Y] = ROOMS[room], W = el('g', { id: 'world', transform: `translate(${-X} ${-Y})` }, base), out = el('g', { id: 'outside' }, W);
  R(out, -3000, -3000, 12000, 12000, '#241b2b', { rx: 0 }); R(out, -3000, 1620, 12000, 5000, '#33262b', { rx: 0 });
  R(out, 520, -80, 2860, 1690, '#4a3a44', { rx: 30, stroke: '#7a5f6c', 'stroke-width': 8 }); T(out, 1950, -150, 'La sartoria', 130, { class: 'se', id: 'titolo' });
  const spool = (x, c) => { const g = el('g', { transform: `translate(${x} 1770)` }, out); R(g, -70, -100, 140, 30, '#b8a987'); R(g, -50, -70, 100, 110, c, { rx: 4 }); for (let i = 0; i < 6; i++) line(g, `M-50 ${-60 + i * 18}h100`, '#0f142455', 4); R(g, -70, 40, 140, 30, '#b8a987'); }; [ORA, BLUE, GREEN, VIO, GOLD].forEach((c, i) => spool(900 + i * 520, c)); line(out, 'M-400 1880C400 1700 1200 2000 2000 1860S3600 1700 4600 1900', GOLD, 7, { 'stroke-dasharray': '46 26' });
  const sc = el('g', { transform: 'translate(3640 500)' }, out); el('circle', { cx: -60, cy: 170, r: 62, fill: 'none', stroke: '#c9d1e6', 'stroke-width': 24 }, sc); el('circle', { cx: 60, cy: 170, r: 62, fill: 'none', stroke: '#c9d1e6', 'stroke-width': 24 }, sc); line(sc, 'M-36 114L70 -230M36 114L-70 -230', '#c9d1e6', 30);
  for (const k in ROOMS) {
    const [x, y, name, what, c] = ROOMS[k], g = el('g', { id: 'r-' + k, class: 'room' + (k === room ? ' here' : ''), transform: `translate(${x} ${y})` }, W);
    R(g, 0, 0, 1280, 720, '#151c31', { rx: 14 }); T(g, 30, 38, name, 19, { 'text-anchor': 'start', style: `fill:${c}`, 'font-weight': 700 }); R(g, 16, 56, 1248, 652, '#17203a', { stroke: '#3b4a70', 'stroke-width': 2.5, rx: 8, 'stroke-dasharray': '18 8' });
    const s = el('g', { class: 'sign', transform: 'translate(640 360)' }, g); R(s, -610, -175, 1220, 350, '#0f1424ee', { stroke: c, 'stroke-width': 8, rx: 30 }); T(s, 0, 10, name, 96, { class: 'se', style: `fill:${c}` }); T(s, 0, 110, what, 60, { class: 'mu' });
  }
}
const ACT_ROOM = ['cuc', 'cuc', 'cuc', 'cuc', 'cuc', 'cuc', 'cuc', 'cuc', 'col', 'mod', 'mod', 'mod', 'mod', 'mod', 'col', 'mod', 'cuc', 'for', 'for', 'for', 'for', 'for', 'col', 'for', 'for', 'for', 'for', 'for', 'col', 'col', 'col', 'mod', 'for'];
function street(act = 0) { room = ACT_ROOM[act]; VIEW.far = farOf(room); casa(); svg.classList.add('far'); cam('far', 0); }
