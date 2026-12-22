/* Coverage of "La ferrovia": slides 1-34 of the deck on finite automata, the nineteen exercises of the second deck, what was only said aloud, the questions asked in class, the exam papers, and the mistakes really made while studying. */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { NOTES, RECALL, FORMS, CHAINS, SHEETS } = require('../scenes/automata/content.js');
const { A, EX, GX } = require('../scenes/automata/model.js');
const F = require('../scenes/core/fsa.js');
const dir = path.join(__dirname, '../scenes/automata'), read = (f) => fs.readFileSync(path.join(dir, f), 'utf8'), src = ['part1.js', 'part2.js'].map(read), text = src.join('\n');
const all = Object.values(NOTES).map((n) => n.t + ' ' + n.h).join(' ').replace(/<[^>]+>|\$/g, '').toLowerCase();
const played = (s) => assert.ok(text.includes(s), `not played: ${s}`), aut = (k) => F.parse(A[k][0]), ends = (k, w) => F.sets(aut(k), w).at(-1).slice().sort().join();
const plain = Object.values({ ...EX, ...GX });

test('every slide from 1 to 34 is covered', () => { const seen = new Set(Object.values(NOTES).flatMap((n) => (n.s || '').split(', ').map(Number))); for (let s = 1; s <= 34; s++) assert.ok(seen.has(s), `slide ${s}`); });
test('every exercise from 1 to 19 is explained in a note and done by the player', () => {
  const list = ['1', '2', '3', '4', '5a', '5b', '5c', '6', '7', '8', '9', '10', '11', '12', '13a', '13b', '13c', '13d', '13e', '13f', '14', '15', '16', '17', '18', '19'], notes = new Set(Object.values(NOTES).flatMap((n) => (n.x || '').split(', '))), done = new Set(plain.flatMap((E) => (E.x || '').split(', ')));
  for (const x of list) assert.ok(notes.has(x), `${x} in no note`);
  for (const x of ['3', '5a', '5b', '5c', '6', '7', '8', '10', '13a', '13b', '13c', '13d', '13e', '13f', '14', '17', '18', '19']) assert.ok(done.has(x), `${x} is not done by the player`);
  /* the others are not drawings: they are runs, tables, expressions and subset constructions */
  for (const s of ["guida(M, 'abba')", "target: 'ab*a'", "guida(M, 'aaab')", "guida(M, 'abaabb')", "target: '(a(ab)*b)*'", "rete('m', 'e3'", "guida(M, 'ababa'", "guida(M, 'ababaab'", "['aabb', 'ab', 'abbaa', 'aabbaa']", "target: 'a*(b+ab*aa)'", "['e8', 'Esercizio 9", "['e12', 'Esercizio 15", "['e10', 'Esercizio 16"]) played(s);
});
test('the runs of the slides end where the slides say', () => {
  for (const [k, w, S, yes] of [['anb', 'aab', 'q1', 1], ['anb', 'b', 'q1', 1], ['anb', 'aba', 'q2', 0], ['par', 'aab', 'q2', 1], ['par', 'ab', 'q3', 0], ['e2', 'aaab', 'q3', 0], ['e2', 'abaabb', 'q0', 1], ['fine', 'baa', 'q0,q3', 1], ['fine', 'baaa', 'q0', 0], ['fine', 'abaa', 'q0,q3', 1], ['fine', 'aaab', 'q0,q1', 0], ['fine', 'abbaa', 'q0,q3', 1], ['fine', 'ab', 'q0,q1', 0], ['lung', 'bba', 'q0', 0], ['e8', 'ababa', 'q0,q1', 1], ['e8', 'abaab', 'q0,q2', 1], ['e10', 'ababaab', 'q1', 1], ['aba', 'aabaa', 'qB,qF', 1], ['flip', 'aaaaa', 'B', 1], ['luce', '11121212', 'G', 1], ['due2', 'abab', 'ab2', 1]]) { assert.equal(ends(k, w), S, `${k} ${w}`); assert.equal(F.has(aut(k), w), !!yes, `${k} ${w}`); assert.ok(new RegExp(`(guida|corri)\\(M, '${w}'`).test(text), `${w} is not driven`); }
  assert.deepEqual(F.sets(aut('fine'), 'abbaa').map((S) => [...S].sort().join()), ['q0', 'q0', 'q0,q1', 'q0,q1,q3', 'q0,q2,q3', 'q0,q3']);
});
test('every key term of the slides appears in a note', () => {
  const terms = [
    /* 1-10 */ 'tipo 3', 'identificatori', 'pumping lemma', 'chiusura', 'espressioni regolari', 'decidibilità', 'caratterizza', 'se e solo se', 'unidirezionale', 'sola lettura', 'memoria limitata', 'aggiorna lo stato', 'tempo lineare', 'scrivere software', '⟨σ, k, δ, q_0, f⟩', 'finito e non vuoto', 'k × σ → k', 'totale', 'f ⊆ k', 'q_0 ∈ k', 'tabella di transizione', 'diagramma di stato', 'pozzo', 'k × σ^* → k', '(q, ε) = q', '(q, xa) = δ(', '(δ(q, a), w)', 'x ∈ σ^*', 'q_0 ∈ f', 'denotano', 'riconoscono', 'generano', 'che cosa so della stringa', 'a..z',
    /* 11-16 */ 'k × σ → p(k)', 'insieme delle parti', '∅', '2^4 = 16', 'unione', '∩ f ≠ ∅', 'almeno uno', 'probabilità', 'albero', 'cammino', 'mondi paralleli', '((aa^*a+b)ba)^*', '(b+bb+aa^*(b+a+ab))',
    /* 17-25 */ 'e viceversa', 'tutti e soli', 'elementare', 'una sola f', 'a→af', 'f→ε', 'iniziale q_s', 'un solo non terminale, in fondo', 'a_i→aa_j', 'a_j→ε', 'frecce più finali', '7+2',
    /* 26-34 */ 'è lo stesso automa', 'caso particolare', 'finito', '2^k', '[q_0]', 'almeno un finale', 'forza bruta', 'incrementale', '32 sottoinsiemi', 'otto', 'può, non deve', 'non si raggiungono', 'gli stessi linguaggi',
    /* exercises, said aloud, past papers */ 'per la base, più c', 'decide il futuro', 'finali e non finali scambiati', 'si ferma in uno stato finale', 'debito', 'anello', 'coppia', '(00+11)^*', 'l\'ultima cifra', '15', 'contiene 10', 'prima cifra è uguale all\'ultima', 'configurazione', 'prima lettera della fine cercata', 'si ricrede', 'senza leggere', 'gemella', 'induzione sulla lunghezza', 'q_0 = {q_0}', 'infiniti',
  ];
  for (const t of terms) assert.ok(all.includes(t), t);
});
test('the questions asked in class are played, and the answers are the computed ones', () => {
  for (const s of ["['ha S→aB e B→aS', 0", "['ha S→aB e S→aA', 1", "a: '4', b: '8', c: '16' }, 'c'", "a: '7', b: '8', c: '9' }, 'c'", "['ε sta in S0', 1", "['S1 e S2 non hanno stringhe in comune', 1", "['S0, S1, S2, S3 insieme fanno Σ*', 1", "['nessun Si può essere vuoto', 0", "['L(A) non è non contestuale', 0", "['per ogni grammatica regolare c\\'è un solo ASF', 0", "['ogni grammatica formale genera un linguaggio finito', 0", "['c\\'è un ASF equivalente con meno di 70 stati', 1", "['ha per forza 5 stati finali', 0", "['ha esattamente uno stato iniziale', 1", "['il suo linguaggio è non contestuale', 1", "['c\\'è un ASF che riconosce lo stesso linguaggio', 1", "['c\\'è una grammatica che genera il suo linguaggio', 1"]) played(s);
  played('"L\'automa può non avere tutte le transizioni"'.replaceAll("'", "\\'")); assert.equal(F.arrows(aut('dop')).length + aut('dop').F.length, 9); assert.equal(EX.lungD.auto && F.parse(EX.lungD.auto, 'ab').K.length, 2); assert.equal(F.twins(aut('fine')).length, 2); assert.equal(F.twins(aut('abc3')).length, 0); assert.ok(2 ** 5 < 70);
});
test('the mistakes made while studying are on the sheets', () => {
  const sheet = (k) => SHEETS[k].lines.map((l) => l[0]).join(' '); for (const [k, L] of [['uno', ['insieme vuoto', 'la risposta su ε', 'non passa mai dal pozzo', 'il contatore conta', 'non azzera', 'la stringa è riconosciuta', 'più linguaggi']], ['due', ['S→aB e B→aS', '7 produzioni', 'qF→ε', 'termina con ab', '[q1,q4]', '{q0,q1}', '2^k', 'solo ε', 'un solo ASF', 'linguaggio finito']]]) for (const t of L) assert.ok(sheet(k).includes(t), t);
  const D = F.parse(A.cinque[0]); assert.deepEqual([...F.step(D, ['q1', 'q4'], 'b')].sort(), ['q1', 'q3', 'q4']);   // the union that was forgotten
});
test('every past paper on automata is in a note and is done in the scene', () => {
  const inNotes = new Set(Object.values(NOTES).flatMap((n) => (n.e || '').split(', ')).filter(Boolean)), done = new Set(plain.flatMap((E) => (E.e || '').split(', ')).filter(Boolean)); for (const d of done) assert.ok(inNotes.has(d), d);
  for (const d of ['02/11/22', '11/11/22', '26/10/12', '30/10/15', '30/10/13', '05/11/14', '15/09/09', '28/01/04', '15/09/05', '28/11/05', '03/07/06', '02/02/09', '19/07/07', '31/01/03', '13/11/03', '03/07/13']) assert.ok(done.has(d), `${d} has no exercise`);
  for (const d of ['27/11/07', '20/11/02', '22/11/04', '05/07/05']) assert.ok(inNotes.has(d), d);
  for (const k of ['n1', 'n2', 'n3', 'n4', 'n5']) played(`['${k}', '`); for (const k of ['n02', 'n04', 'n04u', 'n03']) played(`sotto_('${k}'`); for (const s of ["b: '{ε, a}'", 'Fsa.smallest(s', '[Q0]', "catena('prova')", "goal: '11121212'", 'ε>3']) played(s);
  for (const [k, l] of [['n1', 'a+aa'], ['n2', 'aa*'], ['n3', 'a*+a*abb*'], ['n4', 'a*'], ['n5', '(aa+aba)*'], ['n04', '(ab)*ab'], ['n04', 'ab(ab)*'], ['n04u', '1(01)*(0+1)+(10)*'], ['e12', 'a*(b+ab*aa)'], ['lung', '((aa*a+b)ba)*(b+bb+aa*(b+a+ab))'], ['e2', '(a(ab)*b)*']]) assert.equal(F.diff(l, aut(k), aut(k).sigma), null, `${k} = ${l}`);
});
test('every note is unlocked in its part, and recalled once at the end of that part', () => {
  RECALL.forEach((R, p) => { for (const r of R) for (const id of r.notes) { assert.ok(NOTES[id], id); assert.ok(new RegExp(`note\\([^)]*'${id}'`).test(src[p]), `note ${id} never shown in part ${p + 1}`); } });
  const asked = RECALL.flat().flatMap((r) => r.notes); assert.equal(new Set(asked).size, asked.length, 'a note is asked twice'); assert.deepEqual([...asked].sort(), Object.keys(NOTES).sort());
});
test('forms, chains and sheets are played, and the forms come back from memory', () => {
  const items = RECALL.flat(); for (const [id, f] of Object.entries(FORMS)) { played(`compila('${id}'`); assert.ok(items.some((r) => r.form === id), id); for (const [, c] of f.slots) assert.ok(!(c in f.no), c); } for (const id in CHAINS) played(`catena('${id}'`); for (const id in SHEETS) played(`correggi('${id}'`);
  for (const r of items) { assert.ok(r.points.length > 1, r.label); assert.ok(r.to || r.form || r.disegna || r.guida || r.grammatica || r.sotto, r.label); if (r.disegna) assert.ok(EX[r.disegna], r.disegna); if (r.grammatica) assert.ok(GX[r.grammatica] && A[r.k], r.grammatica); if (r.guida) assert.ok(A[r.guida[0]], r.guida[0]); if (r.sotto) assert.ok(A[r.sotto], r.sotto); }
  assert.ok(RECALL.every((R) => R.filter((r) => r.disegna).length >= 2), 'something is drawn again in both parts');
});
test('every automaton, every drawing and every grammar of the model is played', () => { for (const k in EX) played(`'${k}'`); for (const k in GX) played(`'${k}'`); for (const k in A) assert.ok(new RegExp(`'${k}'|AU\\.${k}\\b`).test(text) || Object.values(EX).some((E) => E.auto === A[k][0]), k); });
test('the options of every bet fit in one row', () => {   // the widths are those of `bet` in core/stage.js, on a view 1280 wide
  let n = 0; for (const m of text.matchAll(/await bet\((\{(?:'(?:[^'\\]|\\.)*'|"[^"]*"|`[^`]*`|[^}'"`])*\})/g)) { const L = [...m[1].matchAll(/: (['"`])((?:(?!\1)[^\\]|\\.)*)\1/g)].map((x) => x[2].replace(/\\|<[^>]*>/g, '')), w = Math.max(...L.map((x) => x.length)) * 10 + 44; n++; assert.ok(L.length * w + (L.length - 1) * 22 <= 1250 && L.length > 1, m[1]); } assert.ok(n > 20, String(n));
});
test('the scene has no leftovers', () => assert.ok(!/TODO|FIXME/.test(text + ['content.js', 'world.js', 'index.html', 'model.js'].map(read).join(''))));
