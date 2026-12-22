/* Coverage of "Il cantiere": slides 44-67 of the first PDF, every exercise of the second one, what was only said aloud, the questions asked in class, the exam papers, and the mistakes really made while studying. */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { NOTES, RECALL, FORMS, CHAINS, SHEETS } = require('../scenes/grammars/content.js');
const M = require('../scenes/grammars/model.js');
const Gr = require('../scenes/core/grammar.js');
const dir = path.join(__dirname, '../scenes/grammars'), read = (f) => fs.readFileSync(path.join(dir, f), 'utf8'), src = ['part1.js', 'part2.js'].map(read), text = src.join('\n');
const all = Object.values(NOTES).map((n) => n.t + ' ' + n.h).join(' ').replace(/<[^>]+>|\$/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').toLowerCase(), lang = (k, n, o) => Gr.lang(Gr.parse(M.G[k], o), n).L;
const played = (s) => assert.ok(text.includes(s), `not played: ${s}`);

test('every slide from 44 to 67 is covered', () => { const seen = new Set(Object.values(NOTES).flatMap((n) => (n.s || '').split(', ').map(Number))); for (let s = 44; s <= 67; s++) assert.ok(seen.has(s), `slide ${s}`); });
test('every exercise from 1a to 13b is explained in a note and played', () => {
  const seen = new Set(Object.values(NOTES).flatMap((n) => (n.x || '').split(', '))), written = new Set(Object.values(M.EX).flatMap((E) => (E.x || '').split(', ')));
  for (const x of ['1a', '1b', '1c', '2a', '2b', '2c', '2d', '3a', '3b', '3c', '4a', '4b', '4c', '5a', '5b', '5c', '6a', '6b', '7a', '7b', '8', '9', '10', '11', '12a', '12b', '13a', '13b']) assert.ok(seen.has(x), `${x} in no note`);
  for (const x of ['2d', '7a', '7b', '8', '10', '12a', '12b', '13a', '13b']) assert.ok(written.has(x), `${x} is not written by the player`);
  for (const k of ['x1', 'x2', 'x3', 'x4', 'x6']) played(`cheTipo('${k}'`); for (const [k, w] of [['x1', 'abba'], ['x2', 'aaaa'], ['x3', 'abcba'], ['x5', 'babbab'], ['x6', 'baa'], ['x9', 'a+b∘a'], ['x11', '11']]) { played(`g: GR.${k}, goal: '${w}'`); assert.ok(lang(k, w.length).has(w), w); } played("['abba', 'baab']"); played('(a+b)*∘(a*+b)');
});
test('the examples of the slides are derived by hand, and the derivations exist', () => {
  for (const [k, w, S] of [['abc', 'aabbc'], ['tre', 'aabbcc'], ['somma', 'aabccc'], ['giroE', 'abab'], ['zero', 'aabb'], ['uno', 'aabbcc'], ['due', 'aaabbb'], ['par', '()((()()))'], ['expr', 'i+i', 'E'], ['tris', 'aaab'], ['sin', 'aab'], ['ww', 'aabaab'], ['perm1', 'bca#'], ['perm3', 'cab#']]) { assert.ok(new RegExp(`g: GR\\.${k},[^}]*goal: '${w.replace(/[()+*]/g, '\\$&')}'`).test(text), `${k} ${w}`); assert.ok(Gr.derive(Gr.parse(M.G[k], { S }), w), w); }
  for (const r of RECALL.flat().filter((q) => q.deriva)) assert.ok(Gr.derive(Gr.parse(M.G[r.deriva], { S: r.S }), r.w), r.label);
});
test('every key term of the slides appears in a note', () => {
  const terms = [
    /* 44-50 */ 'generativo', 'riscrittura', 'post e markov', 'chomsky', 'linguaggio naturale', 'backus-naur', 'algol', 'v_t, v_n, p, s', 'categorie sintattiche', 'v_n ∩ σ = ∅', 'relazione binaria finita', 'v^*∘v_n∘v^* × v^*', 'assioma', 'n ≥ 0, m, h ≥ 1', 'a^*bb^*cc^*', 'la barra', 'φ = γαδ', 'forme di frase', 'chiusura riflessiva e transitiva', 'zero passi', 'x ∈ v_t^* ∧ s ⇒^* x', 'equivalenti', 's→asbc', 'cb→bc', 'g→ε', 'tutte', 'sole', 'a^nb^mc^{n+m}', 'l(g) = λ', '(ab)^*',
    /* 51-57 */ 'non limitate', 'context sensitive', 'context free', 'lineari destre', 'accorciare', 'aaa→aa', 'non è sbagliata', '|α| ≤ |β|', 'sei scambi', 'γ ∈ v^+', 'e→e+t|t', 'bilanciate', 'induttiva', 'elle, ereggere', 'δ ∈ (v_t∘v_n) ∪ v_t', 'lineari sinistre', 'teorema',
    /* 58-67 */ 'strettamente di tipo n', 'non esiste', 'nessuna grammatica', 'tipo 3 ⊆ tipo 2 ⊆ tipo 1 ⊆ tipo 0', 'ε-produzioni', 'non compare mai a destra', 's→t|ε', 't→aat|bbt', 'marcatore', '3! = 6', 'fa da muro', 'ricorda', 'graffe', 'quadre', 'opzionale', 'automi a stati finiti', 'automi a pila non deterministici', 'linear bounded', 'macchine di turing', 'nessun algoritmo', 'semidecisionale',
    /* exercises */ 'a(a+b)^*', 'aa(aa)^*', 'una sola c al centro', '(a+b)(a+b)^*', 'b^*ab^*a(b^*ab^*a)^*b^*', 'induzione', 'più a che b', 'termine', 'fattore', 'atomo', 'raddoppia', 'base 3', 'un non terminale per tratto',
    /* said aloud, and past papers */ 'regole di inferenza', 'non ha funzionato', 'zero è pari', 'più corta', 'rimescola', 'lingua'.slice(0, 5), 'linguaggio finito è sempre regolare', 'soprainsieme proprio', '(a+ε)cc^*+bb^*',
  ];
  for (const t of terms) assert.ok(all.includes(t), t);
});
test('the questions asked in class are played, and their answers are computed', () => {
  played("'A→a': 'A destra può stare anche un solo terminale.'"); played("['cba', 'Soli terminali, ma da S"); assert.ok(!lang('abc', 6).has('cba')); played("text: '$A→γ$, con $γ$ <b>non vuota</b>. Quali sono di tipo 2?'");
  const q = lang('x3q', 9); for (const [w, yes] of [['acb', 0], ['bca', 0], ['aca', 1]]) assert.equal(q.has(w), !!yes, w); assert.ok(q.size > 20); for (const t of ['non contiene acb', 'contiene bca', 'è infinito', 'è vuoto', 'contiene aca']) played(`['${t}', ${/non|inf|aca/.test(t) ? 1 : 0}`);
  const f = lang('x5', 6); for (const [w, yes] of [['baaaa', 1], ['baa', 1], ['abba', 1], ['a', 0]]) assert.equal(f.has(w), !!yes, w); assert.equal(Gr.type(Gr.parse(M.G.x5)), 2); for (const t of ["genera baaaa', 1", "G è regolare', 0", "genera baa', 1", "L(G) è finito', 0", "L(G) è regolare', 1", "contiene la stringa a', 0", "genera abba', 1"]) played(t); played("'a(ba)*'");
});
test('the mistakes made while studying are on the sheet, or refused in the story', () => {
  const sheet = SHEETS.compito.lines.filter(Array.isArray).map((l) => l[0]).join(' '); for (const t of ['strettamente', '{ε}', 'A→ab', 'A→ε', 'S→aSb|ε genera (ab)*', 'S ⇒ aA ⇒ aaA', '(aa)*', 'A→b', '(E)*', 'non regolare può generare']) assert.ok(sheet.includes(t), t); assert.equal(SHEETS.compito.lines.filter((l) => Array.isArray(l) && l[1]).length, 9);
  played("A→B S→aBS S→bS'"); played('Quale dei tre <b>non ha un tipo</b>'); played('catena(\'diverge\')'); played("['è infinito', 1"); assert.ok(M.EX.perm.bad && !M.EX.perm.bad.includes('#')); assert.ok(FORMS.passi && CHAINS.diverge);
});
test('every past paper on grammars is in a note and in an exercise', () => {
  const inNotes = new Set(Object.values(NOTES).flatMap((n) => (n.e || '').split(', ')).filter(Boolean)); for (const E of Object.values(M.EX)) for (const d of (E.e || '').split(', ').filter(Boolean)) assert.ok(inNotes.has(d), d);
  for (const d of ['02/11/22', '05/11/14', '26/10/12', '05/07/05', '26/09/06', '15/09/05', '02/02/09', '17/02/14', '03/07/13', '21/06/10', '28/01/04', '27/09/04', '28/11/05', '03/07/06', '19/07/07', '13/09/13', '20/11/02', '31/01/03', '07/02/08', '27/11/15']) assert.ok(inNotes.has(d), d);
});
test('every note is unlocked in its part, and recalled once at the end of that part', () => {
  RECALL.forEach((R, p) => { for (const r of R) for (const id of r.notes) { assert.ok(NOTES[id], id); assert.ok(new RegExp(`note\\([^)]*'${id}'`).test(src[p]), `note ${id} never shown in part ${p + 1}`); } });
  const asked = RECALL.flat().flatMap((r) => r.notes); assert.equal(new Set(asked).size, asked.length, 'a note is asked twice'); assert.deepEqual([...asked].sort(), Object.keys(NOTES).sort());
});
test('forms, chains and sheets are played, and the forms come back from memory', () => {
  const items = RECALL.flat(); for (const [id, f] of Object.entries(FORMS)) { played(`compila('${id}'`); assert.ok(items.some((r) => r.form === id), id); for (const [, c] of f.slots) assert.ok(!(c in f.no), c); } for (const id in CHAINS) played(`catena('${id}'`); for (const id in SHEETS) played(`correggi('${id}'`);
  for (const r of items) { assert.ok(r.points.length > 1, r.label); assert.ok(r.to || r.form || r.deriva || r.scrivi, r.label); if (r.scrivi) assert.ok(M.EX[r.scrivi], r.scrivi); }
});
test('every grammar and every exercise of the model is played', () => { for (const k in M.EX) played(`'${k}'`); for (const k in M.G) assert.ok(new RegExp(`GR\\.${k}\\b|gr\\('${k}'|genera\\('${k}'|cheTipo\\('${k}'`).test(text + read('world.js')), k); });
test('the scene has no leftovers', () => assert.ok(!/TODO|FIXME/.test(text + ['content.js', 'world.js', 'index.html', 'model.js'].map(read).join(''))));
