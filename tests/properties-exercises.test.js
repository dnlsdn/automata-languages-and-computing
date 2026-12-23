/* Every automaton the player completes, every expression they write, every system, every game of "La sartoria", against a predicate written by hand from the text of the exercise. */
const test = require('node:test');
const assert = require('node:assert');
const F = require('../scenes/core/fsa.js');
const L = require('../scenes/core/lang.js');
const R = require('../scenes/core/regular.js');
const U = require('../scenes/core/pumping.js');
const { A, EX, EO, SY, GI, MIN, prime } = require('../scenes/properties/model.js');
const words = (s, n) => { let W = [''], out = ['']; for (let i = 0; i < n; i++) { W = W.flatMap((w) => [...s].map((c) => w + c)); out.push(...W); } return out; };
const n = (w, c) => [...w].filter((k) => k === c).length, even = (k) => k % 2 === 0, re = (r) => (w) => r.test(w), rev = (w) => [...w].reverse().join(''), un = (a, b) => (w) => a(w) || b(w), W_ = { 1: 14, 2: 10, 3: 7, 4: 6, 5: 5 };
const u1 = re(/^a*b(a+b)*$/), u2 = re(/^(ba*a)*$/), A1 = re(/^(ab*a|b)a*$/), evA = (w) => even(n(w, 'a')), d1 = re(/^(ab|aba)*$/), d2 = re(/^(ab)*a(ab)*$/), s15 = re(/^b(ab)*(b(c|a(ab)*b)*)$/);
/* the walk on the four stations of a past automaton: two bits, moved by the two letters as its drawing says */
const walk = (d, q0, F_) => (w) => F_.includes([...w].reduce((q, c) => d[q]?.[c], q0));
const P = {
  un6: un(re(/^a*b(aa*b)*$/), re(/^(ba*a)*$/)), un1A: un(A1, evA), un6A: un(d1, d2), co7: (w) => !walk({ q0: { a: 'q0', c: 'q1', b: 'q3' }, q1: { b: 'q0', c: 'q2', a: 'q3' }, q2: { a: 'q1', c: 'q2', b: 'q3' }, q3: { a: 'q3', b: 'q3', c: 'q3' } }, 'q0', ['q1', 'q2'])(w), co3A: (w) => !/^ba*$/.test(w), in5A: (w) => !even(w.length) && evA(w), pr5A: (w) => !even(w.length) && evA(w), e7A: (w) => even(n(w, 'a') + n(w, 'b')),
  conc13: (w) => [...w, ''].some((_, i) => /^(ba*a)*$/.test(w.slice(0, i)) && /^a*b(aa*b)*$/.test(w.slice(i))), conc2A: (w) => [...w, ''].some((_, i) => /^ba*$/.test(w.slice(0, i)) && /^a(b*(aa)*)*$/.test(w.slice(i))), st15: re(/^(b(ab|bc*a)*bc*)*$/), st4A: re(/^(ba*a)*$/), fin5: (w) => w === 'abb', inv1: re(/^bc*a$/), inv2: re(/^(b*a)?$/), stab: re(/^a*b$/),
};
const E = {
  a1: un(A1, evA), a2: P.conc2A, a3: P.co3A, a4: P.st4A, a6: (w) => d1(w) && !d2(w), a7: P.e7A, ab: (w) => w.length > 1 && w[0] === 'a' && w.at(-1) === 'b', da: (w) => [...w].every((c, i) => (c === 'd' ? w[i + 1] === 'a' : w[i - 1] === 'd')), n3: (w) => w !== '' && !/bb+$/.test(w) && w.endsWith('a'), cb: (w) => w.includes('a'), c2a: (w) => n(w, 'a') < 2, cfa: (w) => !w.endsWith('a'), lin: re(/^(ab|c)*[de]$/),
  altre: re(/^b*(aD|c)$/), sos: re(/^(aS|bb*c|a)$/), ric: re(/^a*(bb*c|a)$/), dopp: re(/^(aS|ba*bS|ba*a|b)$/), chiude: (w) => !even(n(w, 'b')), rovescia: (w) => /^a(bc|c)*$/.test(rev(w)), finb: (w) => w.endsWith('b'), regA: (w) => w !== '', regD: (w) => w[0] === '0' && even(n(w, '1')), regE: (w) => [...w].every((c, i) => i % 2 || c === '1'), solac: (w) => w.endsWith('c') && n(w, 'c') === 1, solo2: (w) => w.endsWith('2') && n(w, '2') === 1, disp: (w) => !even(w.length), quad: (w) => w.startsWith('aaaa') || w.startsWith('bbbb'),
};
const flip = (w) => { let s = [1, 1]; for (const c of w) s = c === 'a' ? (s[0] ? [0, 1 - s[1]] : [1, s[1]]) : [s[0], 1 - s[1]]; return !s[0] && !s[1]; };
const S = {
  s18: re(/^a*bb*c$/), s22: (w) => !even(n(w, 'b')), s23: re(/^([ac]+|b+)$/), s03: (w) => w === '' || w.endsWith('a'), s04: re(/^(a(bb)*a|ac*c)$/), s07: re(/^(ac+|b+|c+)$/), s15a: (w) => n(w, 'b') === 1, s15b: () => false, s22e: (w) => w !== '', flip, luce: (w) => !even(n(w, '1')) && !even(n(w, '2')), z1: (w) => w === '', z2: () => false, z3: (w) => !/1/.test(w) && w.length % 3 === 1, z4: re(/^(0(1(00)*1)*0)*$/), z5: walk({ A: { 0: 'B' }, B: { 0: 'A', 1: 'C' }, C: { 0: 'A', 1: 'B' } }, 'A', ['B', 'C']),
};
const agree = (x, s, h, what) => { const m = F.machine(x, s); for (const w of words(s, W_[s.length])) { let Q = m.start; for (const c of w) Q = m.step(Q, c); assert.equal(m.ok(Q), !!h(w), `${what} on "${w}"`); } };

test('every completed automaton is the right one, starts from what is on the board, and a wrong one is wrong', () => {
  assert.deepEqual(Object.keys(EX).sort(), Object.keys(P).sort());
  for (const k in EX) {
    const e = EX[k], a = F.parse(e.auto, e.sigma); agree(a, e.sigma, P[k], k); if (e.bad) assert.ok(F.diff(a, F.parse(e.bad, e.sigma), e.sigma), k); if (e.det) assert.ok(F.det(a) && F.total(a), k);
    if (e.start) { const s = F.parse(e.start, e.sigma), on = new Set(F.arrows(a).map(String)); assert.equal(s.q0, a.q0); assert.deepEqual([...s.K].sort(), k === 'co3A' ? ['q0', 'q1'] : [...a.K].sort()); for (const r of F.arrows(s)) assert.ok(on.has(String(r)), `${k}: ${r}`); assert.ok(F.diff(a, s, e.sigma), `${k} is already solved`); }
  }
});
test('the constructions of the proofs give the automata of the slides and of the exercises', () => {
  const a = (k) => F.parse(A[k][0]), same = (x, y, s) => assert.equal(F.diff(x, y, s), null); same(R.union(a('u1'), a('u2')), a_('un6'), 'ab'); same(R.join(a('k1'), a('k2')), a_('conc13'), 'ab'); same(R.star(a('s15')), a_('st15'), 'abc'); same(R.complement(a('c8'), 'abc'), a_('co7'), 'abc'); same(R.product(a('disp'), a('pari')), a_('pr5A'), 'ab'); same(R.swap(F.determinize(a('uni5'))), a_('in5A'), 'ab'); same(R.mirror(a('i1')), a_('inv1'), 'abc'); same(R.mirror(a('i2')), a_('inv2'), 'ab'); same(R.union(a('d1'), a('d2')), a_('un6A'), 'ab');
  same(a('uni5'), R.union(R.complement(a('disp'), 'ab'), R.complement(a('pari'), 'ab')), 'ab'); assert.equal(F.subsets(a('uni5')).length, 5); assert.equal(F.subsets(a('d1')).length, 5); assert.equal(F.arrows(a_('st15')).length, 7); same(a('fb'), a('fbd'), 'ab');
  function a_(k) { return F.parse(EX[k].auto, EX[k].sigma); }
});
test('every expression to write: the answer is right, the example of a wrong one is wrong', () => { assert.deepEqual(Object.keys(EO).sort(), Object.keys(E).sort()); for (const k in EO) { const e = EO[k]; agree(e.auto, e.sigma, E[k], k); assert.ok(F.diff(e.auto, e.bad, e.sigma), k); for (const x of e.anche || []) assert.equal(F.diff(e.auto, x, e.sigma), null, k); } });
test('the statements judged in the text hold on short strings', () => {
  const P_ = evA, Q_ = (w) => even(n(w, 'b')); for (const w of words('abc', 7)) assert.equal(even(n(w, 'a') + n(w, 'b')), (P_(w) && Q_(w)) || (!P_(w) && !Q_(w)), w);
  assert.ok(!(P_('ab') && Q_('ab')) && P_('aab') && !even(3)); /* the two wrong cards of exercise 7A */
  const pow = (k) => k > 0 && (k & (k - 1)) === 0; for (let h = 1; h < 9; h++) for (let v = 1; v <= 2 ** h; v++) assert.ok(!pow(2 ** h + ((v % 2 ? 2 : 2 ** h + 1) - 1) * v), `${h} ${v}`); assert.ok(pow(1 + 1)); /* exercise 8B: two cases, and why z cannot be a alone */
  const isSs = (w) => w.length % 2 === 0 && w.slice(0, w.length / 2) === w.slice(w.length / 2); for (const i of [0, 2, 3]) assert.ok(isSs('aa'.repeat(i) + 'a'.repeat(6)));
  for (const w of words('abc', 9)) if (/^a(bc)*ba$/.test(w)) assert.equal(w.length % 2, 1);
  for (const v of [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]]) { const z = 'aba', g = [0, 2].map((i) => z.slice(0, v[0]) + z.slice(...v).repeat(i) + z.slice(v[1])); assert.ok(g.some((w) => !(evA(w) && !even(n(w, 'b')))), String(v)); }
});
test('every system closes on the right language', () => {
  assert.deepEqual(Object.keys(SY).sort(), Object.keys(S).sort());
  for (const k in SY) { const e = SY[k], g = e.g || F.toGrammar(A[e.a][0], Object.fromEntries(F.parse(A[e.a][0]).K.map((q) => [q, q]))).join('\n'), r = R.solve(g, e.goal || 'S'); agree(r.s, e.sigma, S[k], k); if (e.out) agree(e.out, e.sigma, S[k], k); }
});
const G = {
  anbn: (w) => { const k = w.length / 2; return w === 'a'.repeat(k | 0) + 'b'.repeat(k | 0); }, x3b: (w) => { const m = w.match(/^(a+)(b+)(c+)$/); return !!m && m[3].length === m[1].length + m[2].length; }, x4b: (w) => { const k = w.length / 4; return k >= 1 && Number.isInteger(k) && w === 'ab'.repeat(k) + 'cd'.repeat(k); }, x5b: (w) => { for (let i = 0; i <= w.length; i++) if (w.slice(0, i) === w.slice(i)) return true; return false; }, x6b: (w) => { for (let i = 0; i <= w.length; i++) if (rev(w.slice(0, i)) === w.slice(i)) return true; return false; },
  x11a: (w) => { const k = (w.length - 1) / 2; return k >= 1 && Number.isInteger(k) && w === 'a'.repeat(k) + 'b' + 'a'.repeat(k); }, x11b: (w) => /^a+b+$/.test(w) && n(w, 'b') > n(w, 'a'), x11c: (w) => /^a+b+$/.test(w) && n(w, 'a') > n(w, 'b'), x11d: (w) => n(w, 'a') > n(w, 'b'), x13b: (w) => w !== '' && n(w, 'a') === n(w, 'b'), f04: (w) => { for (let k = 0; 2 * k + 3 <= w.length; k++) if (w === `0${'1'.repeat(k)}0${'1'.repeat(k)}0`) return true; return false; }, f13: (w) => !even(w.length) && rev(w) === w, f14: (w) => w !== '' && n(w, 'a') / w.length < .1 - 1e-12 && n(w, 'b') / w.length > .9 + 1e-12,
  f15: (w) => { const m = w.match(/^a+(b+)(c+)$/); return !!m && m[1].length === m[2].length; }, f01: (w) => { let x = 0; for (let i = 1; i < w.length; i++) x += w[i - 1] + w[i] === '01' ? 1 : w[i - 1] + w[i] === '10' ? -1 : 0; return x === 0; }, ra2: (w) => { const k = n(w, '#'); return k === 2 || (k === 1 && w.length - 1 - w.indexOf('#') === 2 * w.indexOf('#')); }, quadr: (w) => n(w, 'a') ** 2 + n(w, 'b') ** 2 === n(w, 'c') ** 2,
};
const AL = { x3b: 'abc', x4b: 'abcd', f04: '01', f15: 'abc', f01: '012', ra2: '0#', quadr: 'abc' };
test('the language of every game is the one of the text', () => { assert.deepEqual(Object.keys(GI).sort(), Object.keys(G).sort()); for (const k in GI) { const s = AL[k] || 'ab'; for (const w of words(s, k === 'x4b' ? 8 : s.length === 3 ? 8 : 13)) assert.equal(!!GI[k].L(w), !!G[k](w), `${k} on "${w}"`); } });
test('the winning string beats every cut, for every n up to 7, with copies among 0, 2 and 3; the losing one does not', () => {
  for (const k in GI) { const f = U.template(GI[k].z); for (let m = 1; m <= 7; m++) { const z = f(m); assert.ok(G[k](z) && z.length >= m, `${k}: ${z}`); for (let i = 0; i < m; i++) for (let j = i + 1; j <= m; j++) assert.ok([0, 2, 3].some((c) => !G[k](z.slice(0, i) + z.slice(i, j).repeat(c) + z.slice(j))), `${k}: n = ${m}, cut ${i},${j}`); } assert.ok(U.refute(U.template(GI[k].bad), GI[k].L, 5, (z) => z.length + 1), k); assert.ok(U.kinds(f, 5).every((q) => [0, 1, 2, 3].some((i) => !U.survives(f, GI[k].L, q, i, 5))), `${k}: one i for every kind of cut`); }
});
test('the number of copies that the scene explains is the one that works', () => {
  const only = (k, L_) => { const f = U.template(GI[k].z); assert.deepEqual([0, 2, 3].filter((i) => U.kinds(f, 5).every((q) => !U.survives(f, GI[k].L, q, i, 5))), L_, k); }; only('x11b', [2, 3]); only('x11c', [0]); only('x11d', [0]); only('f14', [2, 3]); only('f15', [0]); only('f01', [0]); only('x3b', [0, 2, 3]); only('f04', [0, 2, 3]);
});
test('the smallest constants, and the ones the player types', () => { const want = { m1: 3, m2: 4, m3: 6, m4: 3, m5: 0, m6: 4, m7: 5, m8: 5, m9: 5, m10: 5, m11: 5, m12: 2 }; assert.deepEqual(Object.keys(MIN).sort(), Object.keys(want).sort()); for (const k in MIN) assert.equal(U.least(MIN[k][0], MIN[k][1]), want[k], k); agree(MIN.m4[0], 'ab', (w) => w !== '' && evA(w), 'm4'); assert.equal(F.smallest(MIN.m3[0], 'abc').K.length, 9); });
test('the lemma holds with the constant and the cut that the scene shows', () => {
  const all = (L_, s, m, len, cut) => { for (const z of words(s, len)) if (z.length >= m && L_(z)) { const [i, j] = cut(z); assert.ok(j <= m && j > i); for (let c = 0; c < 6; c++) assert.ok(L_(z.slice(0, i) + z.slice(i, j).repeat(c) + z.slice(j)), `${z} with ${c} copies`); } };
  const bi = (w) => !w.startsWith('bi') || n(w, 'b') === n(w, 'i'), ends = (w) => w.length >= 4 && w.slice(0, 2) === w.slice(-2), mul = (w) => [2, 3, 5].some((k) => w.length % k === 0);
  all(bi, 'bi', 3, 11, (z) => (z.startsWith('bi') ? [0, 1] : z[0] === 'i' ? [1, 2] : [2, 3])); all(ends, 'ab', 5, 11, () => [2, 3]); all((w) => /^(aaaa|bbbb)/.test(w), 'ab', 5, 11, () => [4, 5]); all((w) => !even(w.length), 'ab', 2, 11, () => [0, 2]); all(evA, 'ab', 2, 11, (z) => (z[0] === 'b' ? [0, 1] : z[1] === 'b' ? [1, 2] : [0, 2])); all(mul, 'a', 5, 40, (z) => [0, [2, 3, 5].find((k) => z.length % k === 0)]);
  all(re(/^01*001*0$|^111$/), '01', 5, 12, (z) => (z[1] === '1' ? [1, 2] : [3, 4]));
});
test('lengths: primes and powers of two', () => {
  for (let p = 2; p < 60; p++) if (prime(p)) for (let v = 1; v <= p; v++) assert.ok(!prime(p + p * v)); assert.ok(prime(11) && !prime(8) && !prime(9) && !prime(10)); const pow = (k) => Number.isInteger(Math.log2(k)); for (let m = 1; m < 12; m++) for (let v = 1; v <= m; v++) assert.ok(!pow(2 ** m + v)); assert.ok(pow(16) && !pow(24));
  const made = new Set([0]); for (let i = 0; i < 60; i++) for (const x of [...made]) for (let p = 2; p < 60; p++) if (prime(p) && x + p < 60) made.add(x + p); assert.deepEqual([...Array(60).keys()].filter((k) => !made.has(k)), [1]);   // the star of the primes: everything but one letter
});
