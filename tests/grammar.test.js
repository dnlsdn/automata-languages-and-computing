/* The engine of the grammars: reading, steps, derivations, and the comparison of two languages. */
const test = require('node:test');
const assert = require('node:assert');
const Gr = require('../scenes/core/grammar.js');
const L = require('../scenes/core/lang.js');
test('reading a grammar, and the reasons when it cannot be read', () => {
  assert.deepEqual(Gr.parse("S→aX''|A₀b|ε").P, [[['S'], ['a', "X''"]], [['S'], ['A₀', 'b']], [['S'], []]]); for (const s of ['', 'S', 'S→a|', '→a', 'a→S', 'S→a→b', 'S→aε']) assert.throws(() => Gr.parse(s), (e) => e.message.length > 20, s); assert.ok(!Gr.parse('Q→I;', { S: 'Q', fissi: 'I' }).N('I'));
});
test('one step replaces one occurrence, and nothing else', () => { const G = Gr.parse('S→aBCa\nBC→BCCa'); assert.deepEqual(Gr.steps(G, ['a', 'B', 'C', 'a']), [{ n: 1, i: 1, f: ['a', 'B', 'C', 'C', 'a', 'a'] }]); assert.deepEqual(Gr.at(['A', 'A', 'A'], ['A', 'A']), [0, 1]); });
test('a derivation found is a real derivation', () => {
  for (const [g, w] of [['S→aSBC\nCB→BC\nSB→bF\nFB→bF\nFC→cG\nGC→cG\nG→ε', 'aabbcc'], ['S→()\nS→SS\nS→(S)', '()((()()))'], ['S→AA\nA→AAA\nA→a\nA→bA\nA→Ab', 'babbab'], ['S→Ab\nA→Sa\nS→ε', 'abab']]) { const G = Gr.parse(g), D = Gr.derive(G, w); assert.ok(D, w); let f = ['S']; for (const s of D) { const [l, r] = G.P[s.n]; assert.deepEqual(f.slice(s.i, s.i + l.length), l); f = [...f.slice(0, s.i), ...r, ...f.slice(s.i + l.length)]; assert.deepEqual(f, s.f); } assert.equal(f.join(''), w); }
  assert.equal(Gr.derive('S→AA\nA→AAA\nA→a', 'aaaaa'), null); assert.equal(Gr.derive('S→a\nS→aA\nA→a\nA→aA\nA→b\nA→bA', 'baab'), null);
});
test('dead ends', () => { const G = Gr.parse('S→a\nAB₀→B₀a\nAa→aA'); assert.ok(Gr.dead(G, ['a', 'b', 'A'])); assert.ok(!Gr.dead(G, ['a', 'A', 'a'])); assert.ok(!Gr.dead(G, ['a', 'b'])); });
test('right linear grammars are compared exactly', () => { assert.deepEqual(Gr.diff('a*b', 'S→aS|ab', 'ab'), { bad: { w: 'b', lack: true }, exact: true }); assert.equal(Gr.diff('(ab)*', 'S→aB|ε\nB→bS', 'ab').bad, null); assert.equal(Gr.diff('∅', 'S→aS', 'ab').bad, null); assert.deepEqual(Gr.diff('(a+b)*', 'S→aS|bS', 'ab').bad, { w: '', lack: true });
  for (const [g, r] of [['S→aX\nX→bX|aY|a\nY→aX', 'a(b+aa)*a'], ['S→abS|A\nA→bA|ε', '(ab)*b*']]) { const A = Gr.automaton(g), X = Gr.lang(g, 8).L; for (const w of L.words('ab', 8)) { let S = A.start; for (const c of w) S = A.step(S, c); assert.equal(A.ok(S), X.has(w), w); assert.equal(X.has(w), L.has(r, w), w); } } });
test('the others are compared up to a length, and it says so', () => { const d = Gr.diff('S→aSb|ab', 'S→aSb|ε', 'ab', 8); assert.deepEqual(d.bad, { w: '', lack: false }); assert.equal(d.exact, false); assert.equal(d.k, 8); });
test('the tree of a derivation has the string on its leaves', () => { const G = Gr.parse('S→X\nX→aXa\nX→bXb\nX→c'), t = Gr.tree(G, Gr.derive(G, 'abcba')), leaves = (q) => (q.kids ? q.kids.map(leaves).join('') : q.x); assert.equal(leaves(t), 'abcba'); });
