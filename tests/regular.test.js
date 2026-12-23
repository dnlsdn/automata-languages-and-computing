/* The operations on automata and the systems of equations, against predicates and against the same operation done string by string. */
const test = require('node:test');
const assert = require('node:assert');
const F = require('../scenes/core/fsa.js');
const L = require('../scenes/core/lang.js');
const R = require('../scenes/core/regular.js');
const words = (s, n) => { let W = [''], out = ['']; for (let i = 0; i < n; i++) { W = W.flatMap((w) => [...s].map((c) => w + c)); out.push(...W); } return out; };
const rename = (A, k) => { const f = (q) => k + q; return { ...A, K: A.K.map(f), q0: f(A.q0), F: A.F.map(f), d: Object.fromEntries(A.K.map((q) => [f(q), Object.fromEntries(Object.entries(A.d[q] || {}).map(([c, S]) => [c, S.map(f)]))])) }; };
const X = ['a*', 'ab*', '(ab)*', 'ε', '∅', '(a+b)*b', 'aa+b', 'b(aa)*+a'], M = X.map((x) => F.smallest(x, 'ab')), W = words('ab', 7);

test('union, concatenation, star, complement, product and reversal agree with their definitions', () => {
  M.forEach((a, i) => {
    const A = rename(a, 'p'), h = (w) => L.has(X[i], w), st = (w) => w === '' || [...w].some((_, k) => h(w.slice(0, k + 1)) && st(w.slice(k + 1)));
    const S = R.star(A), C = R.complement(A, 'ab'), V = R.mirror(A); for (const w of W) { assert.equal(F.has(S, w), st(w), `(${X[i]})* on ${w}`); assert.equal(F.has(C, w), !h(w)); assert.equal(F.has(V, w), h([...w].reverse().join('')), `reversal of ${X[i]} on ${w}`); }
    M.forEach((b, j) => { const B = rename(b, 'r'), k = (w) => L.has(X[j], w), U = R.union(A, B), J = R.join(A, B), P = R.product(A, B), D = R.product(A, B, (x, y) => x && !y); for (const w of W) { assert.equal(F.has(U, w), h(w) || k(w)); assert.equal(F.has(J, w), [...w, ''].some((_, c) => h(w.slice(0, c)) && k(w.slice(c))), `${X[i]} · ${X[j]} on ${w}`); assert.equal(F.has(P, w), h(w) && k(w)); assert.equal(F.has(D, w), h(w) && !k(w)); } });
  });
  assert.throws(() => R.complement('q0: a>q0,q1\nq1*:', 'ab'));
});
test('a reversal with several final states, and the empty string in the language', () => {
  const A = F.parse('q0*: a>q1\nq1*: b>q1', 'ab'), V = R.mirror(A); assert.equal(V.q0, 's'); for (const w of W) assert.equal(F.has(V, w), F.has(A, [...w].reverse().join('')), w);
});
test('every system closes on an expression that describes the language of the grammar', () => {
  const G = [['S→aS\nS→bA\nS→b\nA→aA\nA→bS\nA→a', 'ab'], ['S→aS\nS→bA\nS→a\nA→bA\nA→c', 'abc'], ['S→aB\nS→bC\nB→aC\nB→bD\nB→ε\nC→aD\nC→bS\nD→aS\nD→bB', 'ab'], ['S→1F\nS→2D\nF→1S\nF→2G\nD→1G\nD→2S\nG→1D\nG→2F\nG→ε', '12'], ['S→aS\nS→bS\nS→c', 'abc']];
  for (const [g, s] of G) { const r = R.solve(g); assert.equal(F.diff(g, r.s, s), null, r.s); }
  assert.equal(R.solve('S→aB\nS→aS\nB→aS\nB→cB').s, '∅'); assert.equal(R.solve('S→aB\nS→b').s, 'b');
});
test('one step at a time the system keeps its solution', () => {
  const E = R.system('A→aA\nA→bB\nB→bB\nB→c'); assert.equal(R.right(E.A), 'aA+bB'); const U = R.unroll(E, 'B'); assert.equal(R.right(U.B), 'b*c'); const S = R.substitute(U, 'B', 'A'); assert.equal(R.right(S.A), 'aA+bb*c'); assert.equal(R.right(R.unroll(S, 'A').A), 'a*bb*c');
  assert.equal(R.right(R.unroll({ X: { t: { X: 'ab', C: 'c' }, b: 'd+e' } }, 'X').X), '(ab)*cC+(ab)*(d+e)');
});
