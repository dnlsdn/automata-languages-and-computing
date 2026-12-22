/* A building site, in four places. The site: derivations, where strings are built. The office: what a grammar is made of. The tower: the four types, one floor each. The workshop: where the player writes grammars.
   Visual code, never broken: a terminal is a lead type, with the colours of the first scene, and it stays; a non terminal is a scaffold, violet and dashed, and it must be gone at the end; gold is what is being chosen; green is right, red is a dead end or a wrong string.
   Every result comes from core/grammar.js, on the data of model.js. */
const { G: GR, EX } = window.GrammarsModel;
Object.assign(COLOR, { blue: '#72b6ec', lang: NT });
const ROOMS = { can: [640, 0, 'Il cantiere', 'le derivazioni', ORA], tor: [1980, 0, 'La torre', 'i quattro tipi', GOLD], uff: [640, 780, 'L\'ufficio', 'che cos\'è una grammatica', BLUE], lab: [1980, 780, 'Il laboratorio', 'scrivere grammatiche', GREEN] };
let room = 'can';
const PARSED = {}, gr = (k, o) => (PARSED[k] ??= Gram.parse(GR[k], o)), genera = (k, n, o) => Gram.lang(gr(k, o), n).L;
/* a grammar on a sheet: one row for each left side, the alternatives with the bar */
const compatta = (src) => { const M_ = new Map(); src.split('\n').forEach((r) => { const [a, b] = r.split('→'); M_.set(a, [...(M_.get(a) || []), b]); }); return [...M_].map(([a, L]) => `${a} → ${L.join(' | ')}`); };
const foglio = (id, x, y, src, o = {}) => obj(id, x, y, (g) => { const L = compatta(src), z = o.size || 21, w = o.w || Math.max(...L.map((s) => s.length)) * z * .61 + 50, h = L.length * z * 1.55 + 22 + (o.title ? 26 : 0); R(g, -w / 2, -h / 2, w, h, '#13233f', { stroke: o.c || BLUE, 'stroke-width': 3, rx: 8 }); if (o.title) T(g, 0, -h / 2 + 26, o.title, 17, { style: `fill:${o.c || BLUE}`, 'font-weight': 700 }); L.forEach((s, i) => T(g, -w / 2 + 25, -h / 2 + (o.title ? 34 : 8) + z * 1.1 + i * z * 1.55, s, z, { 'text-anchor': 'start', class: 'm', 'xml:space': 'preserve' })); });
/* a derivation that builds itself, one production at a time: the first complete example of every new thing */
async function guarda_(src, w, o = {}) {
  const G = Gram.parse(src, o), D = o.D || Gram.derive(G, w, { cap: 200000 }), y = o.y || 300; let f = [G.S]; frase('dv-f', 640, y, f, G, 1.1); traccia('dv-t', 640, o.ty || 120, G.S, []);
  for (const [i, s] of D.entries()) { await wait(o.t || 950); f = s.f; frase('dv-f', 640, y, f, G, Math.min(1.1, 1120 / (Math.max(1, f.length) * 42)), { fresh: [s.i, G.P[s.n][1].length] }); traccia('dv-t', 640, o.ty || 120, G.S, D.slice(0, i + 1)); if (o.tree) albero('dv-a', ...o.tree, G, D.slice(0, i + 1)); o.step?.(i, s); }
  await wait(500); return D;
}
/* which type is this grammar? The answer, and the reason of every wrong one, are computed */
async function cheTipo(k, y = 470, o = {}) {
  const G = gr(k, o), t = Gram.type(G), nomi = ['tipo 0: non limitate', 'tipo 1: contestuali', 'tipo 2: non contestuali', 'tipo 3: regolari']; nomi.forEach((s, i) => btn('ti-' + i, 190 + i * 300, y, s, '#2b5c8a')); const why = {};
  for (let q = 0; q < 4; q++) if (q !== t) why['ti-' + q] = q > t ? G.P.map((p) => Gram.why(p, q, G)).find(Boolean) : `È vero, ma si può dire di più: tutte le produzioni hanno una forma più stretta.`;
  hint('Guarda le produzioni una per una: basta una fuori forma. Dai la risposta più precisa.'); await ask('ti-' + t, why); await flash('ti-' + t, true); via(/^ti-/); return t;
}
/* true or false about something: the player touches all the true sentences */
async function vere(L, y = 300, o = {}) {
  L.forEach(([t], i) => card('ve' + i, o.x || 640, y + i * (o.step || 58), t, { size: 19, w: o.w || 900 })); hint(`Tocca tutte le frasi vere. Sono ${L.filter((q) => q[1]).length}.`);
  await tutti(L.map((q, i) => (q[1] ? 've' + i : 0)).filter(Boolean), Object.fromEntries(L.map((q, i) => [i, q]).filter(([, q]) => !q[1]).map(([i, q]) => ['ve' + i, q[2]])), async (i) => { const [t, , w] = L[+i.slice(2)]; card(i, o.x || 640, y + +i.slice(2) * (o.step || 58), t, { size: 19, w: o.w || 900, fill: '#cfe9cf', c: GREEN }); hint(w); }); await wait(300);
}
/* the exercises: the text on top, the board under it */
const TASTI = 'Tasto > per la freccia, | fra le alternative, e per ε. Invio va a capo, Invio su una riga vuota prova. Vale qualunque grammatica giusta.', CHE = { 3: 'regolare: a destra a, aB oppure ε', 2: 'non contestuale: a sinistra un simbolo solo', 1: 'di tipo 1: non accorcia, ε solo sull\'assioma' };
const campo = async (k, o = {}) => { const E = EX[k]; grammaticaOff(); casella('gt', 640, 105, 1010, 74, [E.t, (E.senzaEps ? 'regolare, senza ε' : CHE[E.tipo] || 'di qualsiasi tipo') + (E.map ? '. Per ∅ scrivi 0, per ∘ scrivi un punto' : '')], GOLD, { size: 20 }); const q = await grammatica('gr', o.x || 640, 158, o.w || 800, E); await flash('gr', true); return q; };
const serie = async (K, first, last) => { for (const [i, k] of K.entries()) { via(/./); say(i ? `${i + 1} di ${K.length}. ${EX[k].start ? 'Parti dalle righe già scritte.' : 'Scrivi la grammatica.'}` : first); hint(TASTI); const q = await campo(k); say(EX[k].dopo); hint(q.esito); await go(i < K.length - 1 ? 'La prossima' : last); } grammaticaOff(); };
/* the tower: four floors, the ground floor is type 0 */
const PIANI = ['non limitate', 'contestuali', 'non contestuali', 'regolari'], piano = (t, extra = '') => casella('t' + t, 640, 600 - t * 92, 820 - t * 130, 82, [`tipo ${t}${extra ? '' : ': ' + PIANI[t]}`, ...(extra ? [extra] : [])], [ORA, GOLD, BLUE, GREEN][t], { size: 20 });

/* ---- the site ---- */
function casa() {
  base.replaceChildren(); const [X, Y] = ROOMS[room], W = el('g', { id: 'world', transform: `translate(${-X} ${-Y})` }, base), out = el('g', { id: 'outside' }, W);
  R(out, -3000, -3000, 12000, 12000, '#171b33', { rx: 0 }); R(out, -3000, 1540, 12000, 5000, '#2a2320', { rx: 0 }); R(out, 590, -30, 2720, 1570, '#26324f', { rx: 0 });
  for (let x = 560; x <= 3340; x += 463) line(out, `M${x} -60V1540`, NT, 12, { 'stroke-dasharray': '46 14' }); for (let y = -60; y <= 1540; y += 400) line(out, `M560 ${y}H3340`, NT, 12, { 'stroke-dasharray': '46 14' });
  line(out, 'M3560 1540V-330M3500 1540V-330M2300 -330H3760M3530 -470L2300 -330M3530 -470L3760 -330', GOLD, 14); line(out, 'M2500 -330V-190', GRAY, 7); R(out, 2440, -190, 120, 70, '#f4ecd8', { stroke: BLUE, 'stroke-width': 8 }); T(out, 1450, -110, 'Il cantiere', 130, { class: 'se', id: 'titolo' });
  for (const k in ROOMS) {
    const [x, y, name, what, c] = ROOMS[k], g = el('g', { id: 'r-' + k, class: 'room' + (k === room ? ' here' : ''), transform: `translate(${x} ${y})` }, W);
    R(g, 0, 0, 1280, 720, '#151c31', { rx: 14 }); T(g, 30, 38, name, 19, { 'text-anchor': 'start', style: `fill:${c}`, 'font-weight': 700 }); R(g, 16, 56, 1248, 652, '#17203a', { stroke: '#3b4a70', 'stroke-width': 2.5, rx: 8 });
    const s = el('g', { class: 'sign', transform: 'translate(640 360)' }, g); R(s, -610, -175, 1220, 350, '#0f1424ee', { stroke: c, 'stroke-width': 8, rx: 30 }); T(s, 0, 10, name, 96, { class: 'se', style: `fill:${c}` }); T(s, 0, 110, what, 60, { class: 'mu' });
  }
}
const ACT_ROOM = ['can', 'uff', 'can', 'can', 'can', 'tor', 'can', 'can', 'lab', 'lab', 'tor', 'uff', 'can', 'lab', 'uff', 'lab', 'lab', 'lab', 'can', 'lab', 'lab', 'lab', 'lab', 'uff', 'uff', 'tor'];
function street(act = 0) { room = ACT_ROOM[act]; VIEW.far = farOf(room); casa(); svg.classList.add('far'); cam('far', 0); }
