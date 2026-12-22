/* The engine of the finite automata against independent, slower ways to get the same answer. */
const test = require('node:test');
const assert = require('node:assert');
const F = require('../scenes/core/fsa.js');
const L = require('../scenes/core/lang.js');
const words = (s, n) => { let W = [''], out = ['']; for (let i = 0; i < n; i++) { W = W.flatMap((w) => [...s].map((c) => w + c)); out.push(...W); } return out; };
const slow = (A, w, q = A.q0) => (w ? (A.d[q]?.[w[0]] || []).some((p) => slow(A, w.slice(1), p)) : A.F.includes(q));   // tries every path, one at a time
let seed = 7; const rnd = (n) => (seed = (seed * 1103515245 + 12345) % 2147483648) % n;
const any = (n, s, det) => { const K = Array.from({ length: n }, (_, i) => 'q' + i); return { K, q0: 'q0', sigma: s, F: K.filter(() => rnd(3) === 0), d: Object.fromEntries(K.map((q) => [q, Object.fromEntries([...s].map((c) => [c, det ? [K[rnd(n)]] : K.filter(() => rnd(4) === 0)]).filter((e) => e[1].length))])) }; };

test('the text of an automaton', () => {
  const A = F.parse('q0: a>q0 b>q0,q1\nq1*: a,b>q2'); assert.deepEqual(A.K, ['q0', 'q1', 'q2']); assert.deepEqual(A.F, ['q1']); assert.equal(A.q0, 'q0'); assert.equal(A.sigma, 'ab');
  assert.deepEqual(F.twins(A), [['q0', 'b']]); assert.deepEqual(F.holes(A), [['q2', 'a'], ['q2', 'b']]); assert.ok(!F.det(A) && !F.total(A)); assert.equal(F.arrows(A).length, 5);
});
test('a run by sets is the same as trying every path', () => { for (let i = 0; i < 120; i++) { const A = any(2 + rnd(4), 'ab'); for (const w of words('ab', 6)) assert.equal(F.has(A, w), slow(A, w), JSON.stringify(A) + w); } });
test('the leaves of the tree are the set of states', () => { for (let i = 0; i < 40; i++) { const A = any(3, 'ab'); for (const w of words('ab', 5)) { const leaf = (t, n) => (n ? t.kids.flatMap((k) => leaf(k, n - 1)) : [t.q]); assert.deepEqual([...new Set(leaf(F.tree(A, w), w.length))].filter((q) => q !== '∅').sort(), [...F.sets(A, w).at(-1)].sort()); } } });
test('the subset construction gives a deterministic, total automaton of the same language', () => {
  for (let i = 0; i < 120; i++) { const A = any(2 + rnd(4), 'ab'), B = F.determinize(A); assert.ok(F.det(B) && F.total(B)); assert.ok(B.K.length <= 2 ** A.K.length); for (const w of words('ab', 7)) assert.equal(F.has(B, w), slow(A, w), w); assert.equal(F.diff(A, B, 'ab'), null); }
});
test('the exact comparison finds the shortest difference, and only when there is one', () => {
  let same = 0; for (let i = 0; i < 300; i++) { const A = any(2 + rnd(3), 'ab'), B = any(2 + rnd(2), 'ab', rnd(2)), d = F.diff(A, B, 'ab'), slowly = words('ab', 8).find((w) => slow(A, w) !== slow(B, w)); if (!d) { same++; assert.equal(slowly, undefined); } else { assert.equal(slow(A, d.w), d.lack); assert.equal(slow(B, d.w), !d.lack); if (slowly !== undefined) assert.equal(d.w.length, slowly.length); } } assert.ok(same < 300);
});
test('automata, expressions and regular grammars are compared with each other', () => {
  assert.equal(F.diff('a(a+ba)*a', 'S→aB\nB→aB|bS|a', 'ab'), null); assert.equal(F.diff('S→aB\nB→aB|bS|a', 'qS: a>qB\nqB: a>qB,qF b>qS\nqF*:', 'ab'), null); assert.deepEqual(F.diff('a*b', 'a*bb*', 'ab'), { w: 'bb', lack: false }); assert.deepEqual(F.diff('a*', 'aa*', 'a'), { w: '', lack: true });
});
test('a regular grammar becomes an automaton and comes back', () => {
  for (const g of ['S→aB\nB→aB|bS|a', 'S→aA|bB|cS\nA→bB|cA|a\nB→aA|cB|b', 'S→aA|bC\nA→aA|bC\nC→cC|c', 'S→aS|ε']) { const A = F.fromGrammar(g), back = F.toGrammar(A).join('\n'); assert.equal(F.diff(g, A, A.sigma), null); assert.equal(F.diff(g, back, A.sigma), null); assert.equal(F.toGrammar(A).length, F.arrows(A).length + A.F.length); }
  assert.throws(() => F.fromGrammar('S→aSb|ab')); assert.equal(F.fromGrammar('S→a|aA\nA→a').F.length, 1);
});
test('the smallest automaton', () => {
  assert.equal(F.smallest('(a+b)*(bb+ba+baa)', 'ab').K.length, 5); assert.equal(F.smallest('(a*b*)*', 'ab').K.length, 1); assert.equal(F.smallest('a(bb+c)a*', 'abc').K.length, 5); assert.equal(F.smallest('ε+a+aa', 'a').F.length, 3); assert.equal(F.smallest('a*', 'a').F.length, 1);
  for (let i = 0; i < 60; i++) { const A = any(2 + rnd(4), 'ab'), B = F.smallest(A, 'ab'); assert.equal(F.diff(A, B, 'ab'), null); const sig = (w) => words('ab', 6).map((x) => +slow(A, w + x)).join(''); assert.equal(B.K.length, new Set(words('ab', 6).map(sig)).size); }
});
test('sinks and unreachable states', () => { const A = F.parse('q0: a>q1 b>p\nq1*: a,b>p\np: a,b>p\nz: a,b>q1'); assert.deepEqual(F.sinks(A), ['p']); assert.ok(!F.reach(A).includes('z')); assert.equal(F.complete('q0: a>q1\nq1*: b>q1').K.length, 3); assert.equal(L.has('a', 'a'), true); });
