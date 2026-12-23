/* The exact smallest constant of the pumping lemma, against a search by hand on short strings, and the strings that depend on n. */
const test = require('node:test');
const assert = require('node:assert');
const F = require('../scenes/core/fsa.js');
const L = require('../scenes/core/lang.js');
const P = require('../scenes/core/pumping.js');
const words = (s, n) => { let W = [''], out = ['']; for (let i = 0; i < n; i++) { W = W.flatMap((w) => [...s].map((c) => w + c)); out.push(...W); } return out; };
const LEAST = [['ab*a', 'ab', 3], ['a(bc)*ba', 'abc', 4], ['a(bc)*ba+babab', 'abc', 6], ['b*c', 'bc', 2], ['(ab)*', 'ab', 2], ['b+aab+ababab', 'ab', 7], ['a+bab+abba', 'ab', 5], ['ab+aabb+aaabbb', 'ab', 7], ['∅', 'ab', 0], ['aa(bb)*', 'ab', 4], ['abc+accb', 'abc', 5], ['abc+accb+a(cc)*ba', 'abc', 5], ['01*001*0+111', '01', 5], ['(aa)*+(aaa)*+(aaaaa)*', 'a', 5]];

test('the smallest constant: right below it a string is stuck, from there on none is', () => {
  for (const [x, s, n] of LEAST) {
    assert.equal(P.least(x, s), n, x); const N = s.length > 2 ? 8 : 11, ok = (w) => L.has(x, w), good = (z, m) => P.cuts(z, m).some((c) => [0, 1, 2, 3, 4, 5].every((i) => ok(P.pump(c, i))));
    for (const z of words(s, N)) if (ok(z) && z.length >= n) assert.ok(good(z, n), `${x}: ${z} with n = ${n}`);
    if (n) { const z = P.stuck(x, s, n - 1); assert.ok(ok(z) && z.length >= n - 1 && !good(z, n - 1), `${x}: ${z} with n = ${n - 1}`); } assert.ok(P.works(x, s, n + 1));
  }
});
test('the constant is never larger than the states of the smallest automaton', () => { for (const [x, s, n] of LEAST) assert.ok(n <= F.smallest(x, s).K.length, x); });
test('a string that depends on n is read as it is said', () => {
  for (const [t, n, w] of [['a^n b^n', 3, 'aaabbb'], ['a^nb^(n+1)', 2, 'aabbb'], ['(ab)^n(cd)^n', 2, 'ababcdcd'], ['a^2n b', 2, 'aaaab'], ['a^(2n)b^n', 1, 'aab'], ['a^{n-1}b^n', 3, 'aabbb'], ['a^n b a^n', 2, 'aabaa'], ['a^(n/2)b^(n/2)', 4, 'aabb'], ['0^n#0^2n', 1, '0#00'], ['a^3', 9, 'aaa'], ['b^(9n+1)', 1, 'b'.repeat(10)]]) assert.equal(P.template(t)(n), w, t);
  assert.equal(P.template('a^(n/2)')(3), null); assert.equal(P.template('a^(n+1) b^n').nome, 'a^{n+1}b^{n}'); for (const t of ['', 'n', 'a^', '(ab^n', 'a^x', '()^n']) assert.throws(() => P.template(t), t);
});
test('a chosen string is refused for the right reason, with the cut that survives', () => {
  const eq = (w) => /^a*b*$/.test(w) && w.split('a').length === w.split('b').length, r = (t) => P.refute(P.template(t), eq); assert.equal(r('a^n b^n'), ''); assert.equal(r('a^2n b^2n'), ''); assert.equal(r('a^n b').why, 'fuori'); assert.equal(r('aabb').why, 'corta');
  const ss = (w) => w.length % 2 === 0 && w.slice(0, w.length / 2) === w.slice(w.length / 2), q = P.refute(P.template('a^n a^n'), ss); assert.equal(q.why, 'regge'); for (let i = 0; i < 9; i++) assert.ok(ss(P.pump(q.cut, i))); assert.equal(P.refute(P.template('a^n b a^n b'), ss), '');
  assert.deepEqual(P.kinds(P.template('a^n b^n')), ['a']); assert.equal(P.survives(P.template('a^n b^n'), eq, 'a', 2), null); assert.ok(P.survives(P.template('a^n b^n'), eq, 'a', 1));
});
