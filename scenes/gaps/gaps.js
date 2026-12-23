/* The gaps of every scene in one place: only what was missed, mixed across scenes, most dangerous first.
   It reads what each scene leaves in this browser (`recall` and `lampo` in core/stage.js) and writes only its own key, `gaps-ok`. */
const TITLES = { words: ['La tipografia', 'i mattoni', 'le espressioni'], grammars: ['Il cantiere', 'le regole', 'la gerarchia'], automata: ['La ferrovia', 'la macchina', 'il bivio'], properties: ['La sartoria', 'le cuciture', 'le forbici'] };
/* ?auto plays on an invented past, and touches nothing */
const DEMO = AUTO && { 'words-miss1': [plain(ALL[0].RECALL[0][0].label), plain(ALL[0].RECALL[0][9].label)], 'words-sure1': [plain(ALL[0].RECALL[0][9].label)], 'words-miss2': [plain(ALL[0].RECALL[1][8].label)], 'words-slips': [{ act: 'La stella', q: 'Se prendi zero volte, che cosa ottieni?', why: 'La stringa vuota: L alla 0 è {ε}.' }] };
const read = (k) => (DEMO ? DEMO[k] ?? null : JSON.parse(localStorage.getItem(k) || 'null'));
const years = (S, r) => new Set(r.notes.flatMap((k) => (S.NOTES[k].e || '').split(', ')).filter(Boolean)).size;

/* parts of a scene: {title, done, gaps: [{S, r, kind, id, n}]}. `gaps-ok` keeps [when, how many times] a gap was closed.
   Closed once, it is asked again after a night; closed twice, it comes back only if the scene is played again and misses it again. */
const NIGHT = 6 * 3600e3;
function partsOf(S) {
  const two = Array.isArray(S.RECALL[0]), ok = read('gaps-ok') || {}, flash = read(`${S.name}-lampomiss`) || [];
  return (two ? S.RECALL : [S.RECALL]).map((R_, p) => {
    const key = S.name === 'pki' ? '' : p + 1, miss = read(`${S.name}-miss${key}`), sure = read(`${S.name}-sure${key}`) || [], at = read(`${S.name}-at${key}`) || 0, gaps = [];
    for (const r of R_) {
      const name = plain(r.label), id = `${S.name}/${name}`, f = flash.find((x) => x.name === name), kind = sure.includes(name) ? 0 : miss?.includes(name) ? 1 : f ? 2 : -1;
      const [when, times] = ok[id] || [0, 0], closed = when > (kind === 2 ? f?.at || 0 : at);
      if (kind >= 0 && (!closed || (times < 2 && Date.now() - when > NIGHT))) gaps.push({ S, r, kind: closed ? 3 : kind, id, n: years(S, r), times: closed ? times : 0 });
    }
    return { title: TITLES[S.name][p + 1] || '', done: !!miss, gaps };
  });
}
/* sure and wrong first, then what past papers ask most; inside each group one scene after the other, never two of the same in a row if it can be helped */
function queue(all) {
  const group = (g) => (g.kind === 0 ? 0 : g.n ? 1 : 2), out = [];
  for (const k of [0, 1, 2]) { const by = ALL.map((S) => all.filter((g) => g.S === S && group(g) === k).sort((a, b) => b.n - a.n)); while (by.some((L) => L.length)) for (const L of by) if (L.length) out.push(L.shift()); }
  return out;
}

function board() {
  wipe(); ALL.forEach((S, i) => {
    const P = partsOf(S), x = 325 + (i % 2) * 630, H_ = 716 / Math.max(3, Math.ceil(ALL.length / 2)), y = 2 + H_ / 2 + (i >> 1) * H_, n = P.reduce((s, p) => s + p.gaps.length, 0), all = P.every((p) => p.done);
    const g = obj('s-' + S.name, x, y, (g) => {
      R(g, -300, -H_ / 2 + 5, 600, H_ - 10, '#1d2740', { stroke: n ? '#f0c04a' : all ? '#7bd88f' : '#3b4a70', 'stroke-width': n || all ? 4 : 2, rx: 10 }); T(g, -276, -20, TITLES[S.name][0], 25, { 'text-anchor': 'start', class: 'se' });
      P.forEach((p, j) => { const t = `${p.title ? p.title + ': ' : ''}${p.gaps.length ? (p.gaps.length === 1 ? '1 buco' : `${p.gaps.length} buchi`) : p.done ? 'tutto preso' : 'da finire'}`; T(g, -276, 12 + j * 28, t, 17, { 'text-anchor': 'start', style: `fill:${p.gaps.length ? '#f0c04a' : p.done ? '#7bd88f' : '#a5aec6'}` }); });
    });
    g.classList.add('tap'); g.onclick = () => { location.href = `../${S.name}/`; };
  });
  return ALL.flatMap((S) => partsOf(S).flatMap((p) => p.gaps));
}

async function ask(g, left) {
  SCENE = g.S; wipe(); $('notes').replaceChildren(); document.querySelector('aside h2').textContent = 'Nascosto: ora tocca a te';
  obj('it', 640, 330, (q) => { R(q, -430, -150, 860, 300, '#1d2740', { stroke: g.kind ? '#f0c04a' : '#ff5f56', 'stroke-width': 4, rx: 14 }); T(q, 0, -92, TITLES[g.S.name][0], 20, { class: 'mu' }); rich(q, 0, 10, g.r.label, 34, { class: '', 'font-weight': 600 }); T(q, 0, 98, ['eri sicuro, e ti mancava', 'ti mancava', 'ti mancava al richiamo lampo', 'l\'avevi chiuso: lo sai ancora?'][g.kind], 18, { style: `fill:${g.kind ? '#f0c04a' : '#ff9d97'}` }); });
  for (let i = 0; i < left; i++) R(layer, 640 - left * 13 + i * 26, 560, 18, 18, i ? '#3b4a70' : '#f0c04a');
  say(g.r.ask); hint(`${g.n ? `Uscito in ${g.n === 1 ? 'un esame' : g.n + ' esami'}. ` : ''}Prima rivedi il posto nella scena, poi dillo ad alta voce. Poi scopri.`);
  await go('Scopri'); document.querySelector('aside h2').textContent = 'Da dire all\'esame'; note(...g.r.notes); log.push('gap ' + g.id);
  const P = pointsOf(g.r); hint(P ? 'Confronta con la colonna a destra, e tocca solo i punti che avevi detto davvero.' : 'Confronta con la colonna a destra.');
  return P ? !(await punti(P)).length : await twoButtons('Ce l\'avevo', 'Mi mancava') === 'y';
}

(async () => {
  here.mute = true; SCENE = ALL[0]; const Q_ = queue(board()), open_ = ALL.flatMap((S) => partsOf(S)).filter((p) => !p.done).length;
  const tail = open_ ? ` Da finire ${open_ === 1 ? 'resta una parte' : `restano ${open_} parti`}: per giocare, tocca la scena.` : '';
  if (!Q_.length) say(open_ === ALL.flatMap((S) => partsOf(S)).length ? 'Qui arrivano i <b>punti che ti mancano</b>, da tutte le scene. Per ora non ne hai finita nessuna, in questo browser.' : 'Nessun <b>buco</b> aperto.');
  else say(Q_.length === 1 ? 'Ti resta <b>un buco</b>.' : `Ti restano <b>${Q_.length} buchi</b>. Tornano mescolati, prima quelli su cui eri sicuro.`);
  hint((Q_.length ? 'Uno sbagliato torna dopo altri tre, finché non lo dici tutto.' : 'I punti mancati all\'ultimo atto di una scena compaiono qui da soli.') + tail);
  if (Q_.length) {
    await go('Comincia');
    while (Q_.length) {
      const g = Q_.shift(); if (await ask(g, Q_.length + 1)) { if (!DEMO) localStorage.setItem('gaps-ok', JSON.stringify({ ...read('gaps-ok'), [g.id]: [Date.now(), g.times + 1] })); else (DEMO['gaps-ok'] ||= {})[g.id] = [Date.now(), 1]; }
      else { g.times = 0; Q_.splice(Math.min(3, Q_.length), 0, g); }
    }
    board(); say('Chiusi <b>tutti</b>.'); hint('Domani te li richiedo una volta sola, per vedere se sono rimasti.');
  }
  /* the wrong decisions of the stories, to read once */
  const L = ALL.flatMap((S) => (read(`${S.name}-slips`) || []).map((x) => ({ ...x, S }))); $('notes').replaceChildren(); document.querySelector('aside h2').textContent = L.length ? 'Decisioni sbagliate nelle storie' : 'Da dire all\'esame';
  for (const x of L) { const d = document.createElement('div'); d.className = 'n'; for (const [tag, t] of [['h3', `${TITLES[x.S.name][0]}, ${x.act}`], ['p', x.q], ['b', x.why]]) { const e = document.createElement(tag); e.textContent = t; d.append(e); } $('notes').append(d); }
  window.__done = true;
})();
