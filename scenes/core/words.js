/* Words on the stage, for every scene of the course: a string is a row of lead types, the same colour for the same letter everywhere.
   Also the two gestures that make this course different: writing an expression that is really compared with the target, and cutting a word in two.
   Loaded after kit.js and lang.js. */
const INK = { a: '#72b6ec', b: '#f08d49', c: '#7bd88f', d: '#e58fb8', 0: '#72b6ec', 1: '#f08d49', 2: '#7bd88f', e: '#5fd0d0', f: '#c792ea', g: '#f0c04a' };
/* a row of types, centred. ε is an empty slot: something is there, and it has no letters */
function tipi(g, w, s = 1, o = {}) {
  const W = 38 * s, H = 50 * s; if (w === '') { R(g, -W / 2, -H / 2, W, H, 'transparent', { stroke: '#8b94ad', 'stroke-width': 2.5, 'stroke-dasharray': '5 5', rx: 5 }); T(g, 0, 8 * s, 'ε', 24 * s, { class: 'm mu' }); return W; }
  [...w].forEach((c, i) => { const x = (i - (w.length - 1) / 2) * (W + 3 * s); R(g, x - W / 2, -H / 2, W, H, o.off ? '#26324f' : '#f4ecd8', { stroke: INK[c] || '#8b94ad', 'stroke-width': 3, rx: 5 }); T(g, x, 9 * s, c, 26 * s, { class: 'm', 'font-weight': 700, style: `fill:${o.off ? '#8b94ad' : '#2b2418'}` }); }); return w.length * (W + 3 * s);
}
const parola = (id, x, y, w, s = 1, o = {}) => obj(id, x, y, (g) => { tipi(g, w, s, o); if (o.under) T(g, 0, 25 * s + 24, o.under, 16, { class: 'mu' }); if (o.pop) g.classList.add('pop'); }, o.parent);
/* ---- the workshop: the player writes a regular expression, any one that is right. The machine answers with the shortest string that proves it wrong ----
   officina('id', x, y, w, { target, anche: other languages accepted when the text of the exercise is loose, sigma, label, auto, bad, corta: only shorter than this, aiuti: [...] }) resolves with what was written.
   One more help every two different misses, and the last one is an answer: nobody stays locked out. Where the alphabet has no e, the key e writes ε */
const spiega = (d) => (d.lack ? `Ne manca una: "${Lang.show(d.w)}" sta nel linguaggio, e la tua espressione non la genera.` : `Ce n'è una di troppo: la tua genera "${Lang.show(d.w)}", che nel linguaggio non sta.`);
function officina(id, x, y, w, o) {
  let miss = 0, last = null; const T_ = [o.target, ...(o.anche || [])], conE = !o.sigma.includes('e'), aiuti = [...(o.aiuti || []), `Una risposta è ${o.auto}. Scrivila, e di' a voce che cosa fa ogni pezzo.`];
  const no = (why, s) => { if (s === last) return why; last = s; if (++miss % 2 === 0 && miss / 2 <= aiuti.length) obj('ai', o.ai?.[0] ?? x, o.ai?.[1] ?? y + 200, (g) => { const L = wrap(aiuti[miss / 2 - 1], 58), W = Math.max(...L.map((q) => q.length)) * 9 + 60; R(g, -W / 2, -L.length * 13 - 14, W, L.length * 26 + 28, '#2b2a18', { stroke: '#f0c04a', 'stroke-width': 2.5, rx: 10 }); L.forEach((q, i) => T(g, 0, (i - (L.length - 1) / 2) * 26 + 6, q, 17)); }); return why; };
  return digita(id, x, y, w, { max: 72, ...o, ok: (raw) => {
    const s = (conE ? raw.replace(/e/g, 'ε') : raw).replace(/\s/g, ''); let d; const extra = [...Lang.letters(s)].find((c) => !o.sigma.includes(c)); if (extra) return `"${extra}" non è nell'alfabeto: qui ci sono solo ${[...o.sigma].join(', ')}, e i simboli + * ( ).`;
    try { for (const t of T_) { d = Lang.diff(t, s, o.sigma); if (!d) break; } if (d) d = Lang.diff(o.target, s, o.sigma); } catch (e) { return e.message; }
    if (!d && o.corta && s.length >= o.corta) return no(`Il linguaggio è giusto, ma si può scrivere più corta: meno di ${o.corta} simboli.`, s);
    if (!d) { kill('cx', 'ai'); return ''; } const why = spiega(d); slip(why, `${strip($('say').innerHTML)} Avevo scritto ${s}.`);
    obj('cx', o.cx?.[0] ?? x, o.cx?.[1] ?? y + 96, (g) => { const n = Math.max(1, d.w.length) * 33, W = Math.max(330, n + 250); R(g, -W / 2, -34, W, 68, '#3a1a20', { stroke: '#ff5f56', 'stroke-width': 3, rx: 10 }); T(g, -W / 2 + 18, 6, d.lack ? 'non esce:' : 'esce, e non deve:', 17, { 'text-anchor': 'start', 'font-weight': 600 }); const q = el('g', { transform: `translate(${W / 2 - n / 2 - 22} 0)` }, g); tipi(q, d.w, .78); g.classList.add('pop'); }); return no(why, s);
  } });
}
/* ---- a string that settles a question, written by the player. prova_(w) is '' or why this one does not work. Enter on an empty line is ε ---- */
const stringa = (id, x, y, w, sigma, prova_, o = {}) => digita(id, x, y, w, { max: 14, ...o, ok: (s) => { s = s.replace(/[ε\s]/g, ''); const c = [...s].find((q) => !sigma.includes(q)); return c ? `"${c}" non è nell'alfabeto: qui si usano solo ${[...sigma].join(', ')}.` : prova_(s); } });
/* ---- the scissors: the player cuts a word in two, everywhere until one cut works. left(w), right(w) say whether a piece is in its language.
   For a word that is in, one good cut is enough; for a word that is out, all of them have to fail. Resolves with the good cut, or null ---- */
async function taglia(w, x, y, left, right, names) {
  const n = w.length, W = 74, X = (i) => x + (i - n / 2) * W; [...w].forEach((c, i) => parola('tg-' + i, X(i) + W / 2, y, c, 1.25));
  const todo = [...Array(n + 1).keys()]; for (const i of todo) obj('fb-' + i, X(i), y + 66, (g) => { el('circle', { r: 17, fill: '#26324f', stroke: '#f0c04a', 'stroke-width': 2.5 }, g); T(g, 0, 6, '✂', 19); });
  while (todo.length) {
    const i = +(await tap(...todo.map((k) => 'fb-' + k))).slice(3); todo.splice(todo.indexOf(i), 1); const [a, b] = Lang.cuts(w)[i], p = left(a), q = right(b); kill('fb-' + i); obj('fc-' + i, X(i), y, (g) => line_(g, 'M0 -44v88', p && q ? COLOR.ok : COLOR.cindy, 5));
    obj('rs', x, y + 142, (g) => [[a, p, names[0], -190], [b, q, names[1], 190]].forEach(([s, ok, nm, dx]) => { const k = el('g', { transform: `translate(${dx} 0)` }, g); R(k, -178, -30, 356, 60, ok ? '#1f3b2c' : '#3a1a20', { stroke: ok ? COLOR.ok : COLOR.cindy, 'stroke-width': 2.5, rx: 8 }); T(k, 0, 6, `${Lang.show(s)} ${ok ? 'sta' : 'non sta'} in ${nm}`, 18, { 'font-weight': 600 }); }));
    if (p && q) { await wait(500); kill(...todo.map((k) => 'fb-' + k)); return [a, b]; } hint(todo.length ? `Questo taglio no. Ne restano ${todo.length}.` : 'Nessun taglio funziona.');
  }
  return null;
}
const tagliaOff = () => kill(...Object.keys(O).filter((k) => /^(tg-|fb-|fc-|rs$)/.test(k)));
