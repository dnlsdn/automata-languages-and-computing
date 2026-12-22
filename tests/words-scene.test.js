/* Coverage of "La tipografia": slides 2-43 of the first PDF, every exercise of the second one, the exam papers, and the mistakes really made while studying. */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { NOTES, RECALL, FORMS, CHAINS, SHEETS } = require('../scenes/words/content.js');
const M = require('../scenes/words/model.js');
const L = require('../scenes/core/lang.js');
const dir = path.join(__dirname, '../scenes/words'), read = (f) => fs.readFileSync(path.join(dir, f), 'utf8'), src = ['part1.js', 'part2.js'].map(read);
const all = Object.values(NOTES).map((n) => n.t + ' ' + n.h).join(' ').replace(/<[^>]+>|\$/g, '').replace(/&lt;/g, '<').toLowerCase();

test('every slide from 2 to 43 is covered', () => { const seen = new Set(Object.values(NOTES).flatMap((n) => (n.s || '').split(', ').map(Number))); for (let s = 2; s <= 43; s++) assert.ok(seen.has(s), `slide ${s}`); });
test('every exercise from 1a to 6e is explained in a note and played', () => {
  const seen = new Set(Object.values(NOTES).flatMap((n) => (n.x || '').split(', '))), written = new Set([...Object.values(M.EX), ...Object.values(M.PEZZI)].map((E) => E.x)), text = src[1];
  for (const x of ['1a', '1b', '1c', '1d', '1e', '1f', '1g', '2a', '2b', '3a', '3b', '4a', '4b', '5a', '5b', '6a', '6b', '6c', '6d', '6e']) { assert.ok(seen.has(x), `${x} in no note`); assert.ok(written.has(x) || text.includes(`'${x}'`), `${x} not played`); }
});
test('every key term of the slides appears in a note', () => {
  const terms = [
    /* 2-7 */ 'compilatori', 'interfacce', 'protocolli', 'large language model', 'paradigmatici', 'appartenenza', 'insiemistico', 'generativo', 'riconoscitivo', 'statistico', 'probabilità di errore', 'syntax error', 'grammatica', 'automa',
    /* 8-14 */ 'contiene lo zero', 'razionali', 'reali', 'cardinalità', 'proprio', 'tutti i sottoinsiemi', '2^n', 'unione', 'intersezione', 'distributiva', 'differenza simmetrica', 'complemento di b rispetto ad a', 'coprono tutto', 'coppie ordinate', 'qualunque sottoinsieme',
    /* 15-21 */ 'riflessiva', 'antisimmetrica', 'transitiva', 'poset', 'totale', 'simmetrica', 'classi di equivalenza', 'insieme quoziente', 'indice', 'classi resto', 'massimali', 'chiusura transitiva', 'zero o più',
    /* 22-29 */ 'funzionale', 'tipo', 'dominio', 'codominio', 'fibra', 'controimmagine', 'suriettiva', 'iniettiva', 'biiettiva',
    /* 30-35 */ 'finito non vuoto', 'associativa ma non commutativa', 'stringa vuota', 'linguaggio universale', 'λ ≠ {ε}', 'l ∪ λ = l', 'rispetto a σ^*', 'l ∘ {ε} = l', 'l ∘ λ = λ', 'l^0 = {ε}', 'a^{2n}', 'l^+ ∪ {ε}',
    /* 36-43 */ 'induttiva', '(s+t)', '(s∘t)', 'denota', 'l(s) ∪ l(t)', 'precedenze', 'a+bcd', 'sottoclasse', '(ad+f)(ec+g)', 'f(ebd)^*g', 'a(deb)^*dec', 'a(deb)^*dg', 'f(ebd)^*ec', '(f+ad)(ebd)^*(g+ec)', 'tutti e soli',
    /* exercises, said by voice, past papers */ 'pezzi vuoti', '(αβ)^*α = α(βα)^*', 'controesempio', 'coppia si inverte', 'un ramo per finale', '1^*(01^*01^*)^*', '(0(0+1)^*)^*', '(0+1)^*(01+10)(0+1)^*', 'αα^*β^*+α^*ββ^*+0', 'esiste sempre', 'esattamente', 'almeno', 'multiplo', '(aa+b)^*',
  ];
  for (const t of terms) assert.ok(all.includes(t), t);
});
test('every note is unlocked in its part, and recalled once at the end of that part', () => {
  RECALL.forEach((R, p) => { for (const r of R) for (const id of r.notes) { assert.ok(NOTES[id], id); assert.ok(new RegExp(`note\\([^)]*'${id}'`).test(src[p]), `note ${id} never shown in part ${p + 1}`); } });
  const asked = RECALL.flat().flatMap((r) => r.notes); assert.equal(new Set(asked).size, asked.length, 'a note is asked twice'); assert.deepEqual([...asked].sort(), Object.keys(NOTES).sort());
});
test('forms, chains and sheets are played, and the forms come back from memory', () => {
  const text = src.join('\n'), items = RECALL.flat();
  for (const [id, f] of Object.entries(FORMS)) { assert.ok(text.includes(`compila('${id}'`), id); assert.ok(items.some((r) => r.form === id), id); for (const [, c] of f.slots) assert.ok(!(c in f.no), c); }
  for (const id in CHAINS) assert.ok(text.includes(`catena('${id}'`), id); for (const id in SHEETS) assert.ok(text.includes(`correggi('${id}'`), id);
  for (const r of items) { assert.ok(r.points.length > 1, r.label); assert.ok(r.to || r.form || r.chiusura || r.regole || r.scrivi, r.label); if (r.scrivi) assert.ok(M.EX[r.scrivi], r.scrivi); }
});
test('every exercise of the model is played', () => { for (const k in M.EX) assert.ok(src[1].includes(`'${k}'`), k); for (const k in M.PEZZI) assert.ok(src[1].includes(`pezzi('${k}'`), k); });
test('the facts of part 1: closures, properties, functions, the parrot', () => {
  const P = M.plus(M.R0), S = M.star(M.R0, M.A0), lt = [[1, 2], [1, 3], [2, 3]], le = M.star(lt, [1, 2, 3]);
  assert.equal(P.length, 8); assert.equal(S.length, 13); assert.deepEqual(M.props(lt, [1, 2, 3]), { rif: false, sim: false, anti: true, tra: true }); assert.deepEqual(M.props(le, [1, 2, 3]), { rif: true, sim: false, anti: true, tra: true });
  const say = M.parrot(['ab', 'aabb', 'aaabbb']); assert.equal(say('aab'), 100); assert.ok(!M.anbn('aab') && M.anbn('aaabbb')); assert.ok(say('ba') < 50);
  const f = M.fun([[1, 'a'], [2, 'a']], [1, 2, 3], ['a', 'b', 'c']); assert.ok(f.ok && !f.tot && !f.sur && !f.ini); const g = M.fun([[1, 'a'], [2, 'b'], [3, 'c']], [1, 2, 3], ['a', 'b', 'c']); assert.ok(g.ok && g.tot && g.sur && g.ini); assert.ok(!M.fun([[2, 1], [2, 3]], [2], [1, 3]).ok);
});
test('the true and false of exercise 1', () => {
  assert.deepEqual(L.list('∅*', 'ab', 4), ['']); assert.ok(L.has('a*b*a*b*', 'baa')); assert.ok(!L.has('(a(cd)*b)*', 'abcd')); assert.ok(L.has('(a(cd)*b)*', 'acdb'));
  for (const w of L.words('ab', 8)) assert.equal(L.has('a*b*', w) && L.has('b*a*', w), L.has('a*+b*', w), w); assert.deepEqual(L.words('abcd', 5).filter((w) => L.has('(ab)*', w) && L.has('(cd)*', w)), ['']);
  assert.equal(L.diff('(abb+a)*a', 'a(bba+a)*'), null); assert.equal(L.diff('(a+b)*', '(a*b*)*'), null); for (const [a, b, ok] of [['(ba)*b', 'b(ab)*', true], ['(01)*0', '0(01)*', false], ['(abc)*a', 'a(bca)*', true], ['(ab)*a', 'a(ab)*', false], ['(10)*1', '1(01)*', true]]) assert.equal(!L.diff(a, b), ok, a); assert.equal(L.list('a(a+b)+(a+b)a', 'ab', 4).length, 3);
});
test('the red pen: wrong lines are wrong, right lines are right', () => { assert.ok(L.has('0(01)*', '001') && !L.has('(01)*0', '001')); assert.equal(L.diff('a(ba)*', '(ab)*a'), null); assert.deepEqual(L.diff(M.EX.due1.target, '0*11(0+1)*'), { w: '101', lack: true }); assert.equal(SHEETS.compito.lines.filter((l) => Array.isArray(l) && l[1]).length, 7); });
test('the scene has no leftovers', () => assert.ok(!/TODO|FIXME/.test(src.join('') + ['content.js', 'world.js', 'index.html', 'model.js'].map(read).join(''))));
