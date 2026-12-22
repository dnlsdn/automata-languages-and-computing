/* Every automaton the player draws, every grammar they write from an automaton and every automaton of the slides, against a predicate written by hand from the text of the exercise. */
const test = require('node:test');
const assert = require('node:assert');
const F = require('../scenes/core/fsa.js');
const { A, EX, GX } = require('../scenes/automata/model.js');
const words = (s, n) => { let W = [''], out = ['']; for (let i = 0; i < n; i++) { W = W.flatMap((w) => [...s].map((c) => w + c)); out.push(...W); } return out; };
const n = (w, c) => w.split(c).length - 1, runs = (w) => w.match(/(.)\1*/g) || [], odd = (k) => k % 2 === 1, start = (w, i) => w.slice(0, i), val = (w, b) => [...w].reduce((s, c) => s * b + +c, 0), re = (r) => (w) => r.test(w);
const P = {
  parD: (w) => !odd(n(w, 'a')) || !odd(n(w, 'b')), anbM: (w) => w.endsWith('b') && n(w, 'b') === 1, pariA: (w) => !odd(n(w, 'a')), dispari: (w) => odd(n(w, 'a')) && odd(n(w, 'b')), x6: (w) => odd(n(w, 'a')) && !odd(n(w, 'b')), x7: (w) => odd(n(w, 'a')) || !odd(n(w, 'b')), ident: (w) => 'ab'.includes(w[0] || '-'), iniA: (w) => w[0] === 'a', dueA: (w) => w.length > 1 && !odd(w.length),
  pariB: (w) => n(w, 'a') >= 2 && !odd(n(w, 'a')), lungD: (w) => odd(w.length), a14: re(/^a+b*$/), b14: re(/^a*b*c*$/), bbc: re(/^a(bb|c)a*$/), x3: (w) => val(w, 3) % 2 === 0, x3b: (w) => w !== '' && val(w, 3) % 2 === 0, b2: (w) => w !== '' && val(w, 2) % 2 === 0, b4: (w) => w !== '' && val(w, 2) % 4 === 0, b8: (w) => val(w, 2) >= 8,
  x5a: (w) => !w.includes('bbb'), x5b: (w) => w.includes('bbb'), x5c: (w) => n(w, 'b') >= 3, g03: (w) => [...w].every((c, i) => c === '1' || w[i + 1] === '1'), n03: (w) => !/bb+(?!a|b)/.test(w), n03b: (w) => !/bb+(?!a|b)/.test(w) && w.endsWith('a'),
  c1: (w) => w.includes('a'), c2: (w) => n(w, 'a') % 3 === 0, c3: (w) => n(w, 'a') % 3 === 0 && n(w, 'b') % 2 === 0, c4: (w) => n(w, 'a') >= 3 && n(w, 'b') >= 2, c5: (w) => n(w, 'a') >= 3 || n(w, 'b') >= 2, c7: (w) => n(w, 'a') % 2 === 0 && n(w, 'b') % 3 === 0,
  t3: (w) => n(w, '0') === 3, t3k: (w) => n(w, '0') % 3 === 0, m3: (w) => n(w, '1') <= 3, m4: (w) => n(w, '1') % 4 !== 0, d0: (w) => odd(n(w, '0')), z2: (w) => w !== '' && !odd(n(w, '0')), bp: (w) => runs(w).every((r) => !odd(r.length)), bd: (w) => runs(w).every((r) => odd(r.length)), d2: (w) => n(w, '0') === 2 && n(w, '1') === 2, zi: (w) => w !== '' && runs(w).every((r) => r[0] === '1' || r.length > 1),
  v1: (w) => runs(w).some((r) => r.length > 1), v2: (w) => w.includes('00') && w.includes('11'), v3: (w) => n(w, 'a') >= 2 && n(w, 'b') <= 1, r1: re(/^a+$/), r2: () => true, r3: re(/^a*$/), r4: (w) => w[0] === 'a', r5: re(/^b(ab)*$/), r6: re(/^a*b+$/), s1: () => false, s2: (w) => w === '', s3: (w) => w.endsWith('aa'), s4: (w) => w.endsWith('bb'), s5: (w) => w.endsWith('bb'),
  u2: re(/^a*b*$/), u3: re(/^a*b*a*$/), u4: re(/^a*b*(a*|c*)$/), r12: re(/^a*b*(aa|bb)$/), k1: (w) => !/^1*$/.test(w), k2: (w) => !/^0*1*$/.test(w), k3: (w) => !/^0*(0|1)1*$/.test(w), u01: (w) => (w.match(/01/g) || []).length === (w.match(/10/g) || []).length, fab: (w) => w.endsWith('ab'),
  d13: (w) => /(bb|ba|baa)$/.test(w), dab: (w) => w.endsWith('ab'), d8: re(/^(ab|aba)*$/), d10: re(/^(ab)*a(ab)*$/), d3a: re(/^(ab*a)*$/), d3b: re(/^(ab*a*b)*$/), d3c: re(/^a*b*(aa|bb)$/), d3d: re(/^a(bc)*a$/), d3e: re(/(baa|abb)$/), d3f: (w) => odd((w.match(/a*$/)[0]).length),
  g20: re(/^a(a|ba)*a$/), g24: (w) => { let s = 'S'; for (const [i, c] of [...w].entries()) { const end = i === w.length - 1; if (end && ((s === 'A' && c === 'a') || (s === 'B' && c === 'b'))) return true; s = { S: { a: 'A', b: 'B', c: 'S' }, A: { b: 'B', c: 'A' }, B: { a: 'A', c: 'B' } }[s][c]; if (!s) return false; } return false; }, g19: re(/^a*bc+$/), gx1: (w) => w[0] === 'a', uno: re(/^((aa*a|b)ba)*(b|bb|aa*(b|a|ab))$/),
};
const G = { w23: P.g20, w25: re(/^(ab(b*a|)a*b)*(a|)$/), w12: re(/^a*(b|ab*aa)$/), w18: P.x3, w07: P.c7,
  wfl: (w) => { let s = [1, 1]; for (const c of w) s = c === 'a' ? (s[0] ? [0, 1 - s[1]] : [1, s[1]]) : [s[0], 1 - s[1]]; return !s[0] && !s[1]; }, wlu: (w) => odd(n(w, '1')) && odd(n(w, '2')) };
const LEN = { 1: 12, 2: 11, 3: 8, 4: 6 };

for (const [name, T, H, of] of [['drawing', EX, P, (E) => F.parse(E.auto, E.sigma)], ['grammar', GX, G, (E) => F.fromGrammar(E.auto, E.sigma)]])
  test(`every ${name} is right: the target and the answer agree with the predicate`, () => {
    assert.deepEqual(Object.keys(T).sort(), Object.keys(H).sort());
    for (const k in T) { const E = T[k], a = of(E), W = words(E.sigma, LEN[E.sigma.length]), m = F.machine(E.target || a, E.sigma), t = (w) => m.ok([...w].reduce((S, c) => m.step(S, c), m.start)); for (const w of W) { assert.equal(F.has(a, w), H[k](w), `${k}: the answer on "${w}"`); assert.equal(t(w), H[k](w), `${k}: the target on "${w}"`); } assert.equal(F.diff(E.target || a, a, E.sigma), null, k); if (E.gr) assert.equal(F.diff(E.gr, a, E.sigma), null, k); }
  });
test('where a deterministic automaton is asked, the answer is deterministic and total, and the wrong one of the tests is refused for its language', () => {
  for (const k in EX) { const E = EX[k], a = F.parse(E.auto, E.sigma), b = E.bad ? F.parse(E.bad, E.sigma) : { ...a, F: a.K.filter((q) => !a.F.includes(q)) }; if (E.det) { assert.ok(F.det(a) && F.total(a), k); assert.ok(F.det(b) && F.total(b), k); } for (const t of [E.target || a, ...(E.anche || [])]) assert.ok(F.diff(t, b, E.sigma), `${k}: the wrong one is right`); }
});
test('what is already on the board is part of the answer, and the other languages accepted are really others', () => {
  for (const k in EX) { const E = EX[k], a = F.parse(E.auto, E.sigma); if (E.start) { const s = F.parse(E.start, E.sigma); assert.equal(s.q0, a.q0, k); assert.ok(!F.has(s, '') || a.F.length, k); assert.equal(s.F.length, 0, k); for (const [q, c, p] of F.arrows(s)) assert.ok(a.d[q][c].includes(p), `${k} ${q} ${c}`); } if (E.solo) assert.equal(F.arrows(F.parse(E.start, E.sigma)).length, F.arrows(a).length, k); for (const x of E.anche || []) assert.ok(F.diff(x, a, E.sigma), k); if (E.pos) for (const q of a.K) assert.ok(E.pos[q], `${k} ${q}`); }
});
test('the examples printed in the past papers', () => {
  const has = (k, w) => F.has(F.parse(EX[k].auto, EX[k].sigma), w), yes = { m3: ['', '0', '010', '01010', '01110'], m4: ['1', '111', '01101', '10010', '01110111'], bp: ['', '11', '001111', '11001100', '001111001111'], d0: ['0', '110', '0010111', '110100', '001110111'], bd: ['', '0', '1', '10', '00010111', '11101000', '01110111'], v1: ['baa', 'bbba', 'aabbba', 'bbaaaabbbb'], v3: ['aaaa', 'baa', 'aaaabaa'], n03: ['', 'b', 'aaa', 'bbba', 'bbaab', 'bbabbbaa'] }, no = { m3: ['1010101'], m4: ['', '0', '1111', '011011'] };
  for (const k in yes) for (const w of yes[k]) assert.ok(has(k, w), `${k} ${w}`); for (const k in no) for (const w of no[k]) assert.ok(!has(k, w), `${k} ${w}`);
  const D = F.parse(A.due2[0]); assert.ok(F.det(D) && F.total(D)); assert.equal(D.K.length, 15); for (const w of ['abab', 'aabbbaa', 'bbaaaaabb']) assert.ok(F.has(D, w), w); for (const w of words('ab', 11)) assert.equal(F.has(D, w), w.length >= 4 && w.slice(0, 2) === w.slice(-2), w);
});
test('the automata of the slides and of the exercises recognise what is written next to them', () => {
  const T = { anb: P.anbM, par: (w) => !odd(n(w, 'a')) || !odd(n(w, 'b')), e1: re(/^ab*a$/), e2: re(/^(a(ab)*b)*$/), e3: P.x3, fine: P.d13, lung: P.uno, aba: P.g20, abc3: P.g24, dop: G.w25, term: (w) => w.endsWith('b'), e8: P.d8, e10: P.d10, e12: G.w12, n1: re(/^a{1,2}$/), n2: re(/^a+$/), n3: re(/^a*$|^a+b+$/), n4: re(/^a*$/), n5: re(/^(aa|aba)*$/), n04: re(/^(ab)+$/), n04u: re(/^(1(01)*[01]|(10)*)$/), p04: re(/^1(01)*[01]$/), r04: re(/^(10)*$/), flip: G.wfl, luce: G.wlu };
  for (const k in T) { const a = F.parse(A[k][0]); for (const w of words(a.sigma, a.sigma.length > 2 ? 8 : 11)) assert.equal(F.has(a, w), T[k](w), `${k} on "${w}"`); }
  const eps = (w) => { let S = new Set(['1', '3']); for (const c of w) { const N = new Set(); for (const q of S) for (const p of { 1: { b: ['2'] }, 2: { a: ['2', '3'], b: ['3'] }, 3: { a: ['1'] } }[q][c] || []) { N.add(p); if (p === '1') N.add('3'); } S = N; } return S.has('1'); }; for (const w of words('ab', 11)) assert.equal(F.has(F.parse(A.n03[0]), w), eps(w), w);   // 31/01/03, with its ε-move simulated on its own
  assert.deepEqual(F.subsets(F.parse(A.cinque[0])).map((r) => r.name).sort(), ['[]', '[q0]', '[q1]', '[q1,q3]', '[q1,q3,q4]', '[q1,q4]', '[q2]', '[q3]'].sort());
  for (const [k, m] of [['term', 2], ['cinque', 8], ['e12', 9], ['fine', 5], ['n02', 4], ['n03', 6], ['n04', 4], ['n04u', 5]]) assert.equal(F.subsets(F.parse(A[k][0])).length, m, k);
});
test('the sentences said about the languages are true', () => {
  const same = (a, b, s) => assert.equal(F.diff(a, b, s), null, `${a} = ${b}`); same('a*aa*+ε', 'a*', 'ab'); same('a*b*(a*+b*)', 'a*b*a*', 'ab'); same('(aa+ab)(a+b)*+a', 'a(a+b)*', 'ab'); same('aa*b+aa*bbb*+bb*', 'a*bb*', 'ab'); same('(ba)*b+bab(ab)*+b(ab)*abab', 'b(ab)*', 'ab'); same('(a+b)*bb+(aa+bb)*bb', '(a+b)*bb', 'ab'); same('(a*b*)*', '(a+b)*', 'ab'); same('(ab)*ab', 'ab(ab)*', 'ab'); same('a*(aa+a)', 'aa*', 'a');
  assert.equal(F.smallest(EX.r12.auto, 'ab').K.length, 8); assert.equal(F.parse(EX.d3c.auto).K.length, 5);
});
