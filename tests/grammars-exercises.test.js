/* Every grammar the player writes, compared with its own definition written as a predicate, on every string up to a length. Then the wrong answers must be wrong, and the played grammars must generate what the notes say. */
const test = require('node:test');
const assert = require('node:assert');
const L = require('../scenes/core/lang.js');
const Gr = require('../scenes/core/grammar.js');
const M = require('../scenes/grammars/model.js');
const n = (w, c) => [...w].filter((x) => x === c).length, rev = (w) => [...w].reverse().join(''), G = (k, S) => Gr.parse(M.G[k], { S }), alt = (w) => !/(.)\1/.test(w);
/* a^i b^j c^k with a condition on the three numbers */
const abc = (f) => (w) => /^a*b*c*$/.test(w) && f(n(w, 'a'), n(w, 'b'), n(w, 'c')), ab = (f) => (w) => /^a*b*$/.test(w) && f(n(w, 'a'), n(w, 'b')), perms = ['abc', 'acb', 'bac', 'bca', 'cab', 'cba'], blocks = (w) => w === '' || (w.endsWith('#') && w.slice(0, -1).split('#').every((q) => perms.includes(q)));
const bal = (w) => { let d = 0; for (const c of w) { d += c === '(' ? 1 : -1; if (d < 0) return false; } return d === 0 && w !== ''; };
/* regular expressions over {a, b} with parentheses anywhere: a small recogniser, with no grammar in it */
const isExpr = (w) => { let s = w; for (let old = ''; old !== s;) { old = s; s = s.replace(/[ab∅]/g, 'x').replace(/x\*/g, 'x').replace(/x[+∘]x/g, 'x').replace(/\(x\)/g, 'x'); } return s === 'x'; };
const P = {
  anbn: ab((i, j) => i === j && i >= 1), pal: (w) => w !== '' && w === rev(w), anb: (w) => /^a*b$/.test(w), abpiu: (w) => /^(ab)+$/.test(w), abcpiu: (w) => /^(abc)+$/.test(w), treE: abc((i, j, k) => i === j && j === k), abstella: (w) => /^(ab)*$/.test(w), perm: blocks,
  bnfQ: (w) => /^(I;)+$/.test(w), bnfL: (w) => /^E(,E)*$/.test(w), x2d: (w) => /^a+$/.test(w) && w.length % 2 === 0, x7a: (w) => /^a.*b$/.test(w), x7b: (w) => /^a.*b$/.test(w), x8: isExpr, x10: ab((i, j) => i > 0 && j === 2 * i), x12a: (w) => /^a(b|aa)*a$/.test(w), x12b: (w) => /^(ba)*b*(ab)*$/.test(w),
  x13: (w) => w === '0' || (/^[12]/.test(w) && parseInt(w, 3) % 2 === 0),
  e22a: ab((i, j) => i > 1 && j > i), e22b: ab((i, j) => j > 1 && i > j), e14a: ab((i, j) => i > j && j > 0), e14b: ab((i, j) => i !== j), e09: abc((i, j, k) => k === i + j), e12: (w) => n(w, 'a') === 2 * n(w, 'b'), e05c: (w) => n(w, 'a') > n(w, 'b') && n(w, 'b') > n(w, 'c') && n(w, 'c') > 0,
  e06: (w) => [1, 2, 4, 8].includes(w.length), e05s: (w) => n(w, 'a') % 2 === 0 || n(w, 'b') % 2 === 0, e02: abc((i, j) => i !== j), e02b: abc((i, j, k) => i !== j || j !== k), e03: (w) => { const m = w.match(/^(a*)(b*)(a*)(b*)$/); if (!m) return false; for (let i = 0; i <= w.length / 2; i++) { const j = w.length / 2 - i; if (w === 'a'.repeat(i) + 'b'.repeat(j) + 'a'.repeat(j) + 'b'.repeat(i)) return true; } return false; },
  e08: ab((i, j) => i <= j && j <= 2 * i), e15: (w) => { const q = w.split('#'); return q.length === 2 && q[0].length !== q[1].length; },
  vuoto: () => false, pari: (w) => w.length % 2 === 0, pariA: (w) => w.length % 2 === 0 && n(w, 'a') % 2 === 0, alt, pal3: (w) => w.length <= 3 && w === rev(w), g04: (w) => /^a(bc)*d(ef)*g$/.test(w), f04: (w) => ['', 'ab', 'aabb'].includes(w), s04: (w) => /^d[ab]*[cb]*[cd]*$/.test(w), n05: (w) => /^a*(ab)*b*$/.test(w), l06: (w) => /^a[bc]*[dc]*$/.test(w),
  l07: (w) => /^(ac+|c+|b+)$/.test(w),
};
const LEN = { x8: 5, e06: 4, e05c: 7, perm: 8, treE: 9, g04: 6, e02b: 6, e15: 6, s04: 6, l06: 6 };
/* long alphabets: the strings that are in one of the two, and all the strings up to a length that is still small */
const setOf = (t, E, k) => (t.includes('→') ? Gr.lang(Gr.parse(t, E), k).L : new Set(L.list(t, E.sigma, k)));
test('every exercise has a predicate, and its target agrees with it', () => {
  assert.deepEqual(Object.keys(P).sort(), Object.keys(M.EX).sort());
  for (const [q, E] of Object.entries(M.EX)) { const k = LEN[q] || (E.sigma.length > 2 ? 7 : 10), T = setOf(E.target, E, k); for (const w of T) assert.ok(P[q](w), `${q} generates "${w}"`); for (const w of L.words(E.sigma, Math.min(k, E.sigma.length > 6 ? 5 : E.sigma.length > 3 ? 6 : k))) if (P[q](w)) assert.ok(T.has(w), `${q} lacks "${w}"`); }
  assert.ok(P.perm('abc#cab#') && setOf(M.EX.perm.target, M.EX.perm, 8).size === 1 + 6 + 36); assert.equal(Gr.lang(M.EX.g04.auto, 9).L.size, [...Array(10).keys()].reduce((s, k) => s + (k >= 3 && k % 2 ? (k - 3) / 2 + 1 : 0), 0));
});
test('the right answers are right, of the type that is asked, and the wrong ones are wrong', () => {
  for (const [q, E] of Object.entries(M.EX)) {
    const a = Gr.parse(E.auto, E), b = Gr.parse(E.bad, E), d = Gr.diff(E.target, a, E.sigma, E.k); assert.equal(d.bad, null, `${q}: ${JSON.stringify(d.bad)}`); if (E.tipo) assert.ok(Gr.type(a) >= E.tipo, `${q}: type ${Gr.type(a)}`); if (E.tipo === 3) assert.ok(d.exact, q);
    const wrong = Gr.diff(E.target, b, E.sigma, E.k).bad || (E.tipo && Gr.type(b) < E.tipo) || (E.senzaEps && b.P.some((p) => !p[1].length)); assert.ok(wrong, `${q}: the wrong answer is right`); assert.ok(E.aiuti.length && E.dopo, q); if (E.senzaEps) assert.ok(a.P.every((p) => p[1].length), q);
  }
});
test('the languages of the grammars that are played', () => {
  const same = (k, f, sigma, len, S) => { const { L: X } = Gr.lang(G(k, S), len); for (const w of L.words(sigma, len)) assert.equal(X.has(w), f(w), `${k} on "${w}"`); };
  same('abc', abc((i, j, k) => j >= 1 && k >= 1), 'abc', 7); same('tre', abc((i, j, k) => i === j && j === k && i > 0), 'abc', 7); same('somma', P.e09, 'abc', 7); assert.equal(Gr.lang(G('giro'), 9).L.size, 0); same('giroE', P.abstella, 'ab', 9);
  for (const k of ['zero', 'zero2', 'due']) same(k, P.anbn, 'ab', 7); same('dueE', ab((i, j) => i === j), 'ab', 8); same('uno', abc((i, j, k) => i === j && j === k && i > 0), 'abc', 9); assert.ok(Gr.lang(G('unoB'), 6).L.has('aabcbc'));
  same('par', bal, '()', 10); same('palP', (w) => P.pal(w) && w.length % 2 === 0, 'ab', 8); same('tris', P.anb, 'ab', 8); same('sin', P.anb, 'ab', 8); same('coppie', P.abpiu, 'ab', 9);
  same('ww', (w) => w.length % 2 === 0 && w.slice(0, w.length / 2) === w.slice(w.length / 2), 'ab', 6); for (const k of ['perm1', 'perm2', 'perm3']) { const X = Gr.lang(G(k), 8).L; assert.equal(X.size, 43, k); for (const w of X) assert.ok(blocks(w), w); }
  same('x1', (w) => w.startsWith('a'), 'ab', 8); same('x2', P.x2d, 'a', 12); same('x3', (w) => w === '' || (w === rev(w) && n(w, 'c') === 1 && w[(w.length - 1) / 2] === 'c'), 'abc', 7); same('x4', (w) => w !== '', 'ab', 8); same('x5', (w) => n(w, 'a') % 2 === 0 && n(w, 'a') >= 2, 'ab', 9); same('x6', (w) => n(w, 'a') > n(w, 'b'), 'ab', 5);
  same('luglio', P.l07, 'abc', 7); assert.equal(Gr.diffReg(G('set1'), 'a*b', 'ab'), null); same('set2', P.anb, 'ab', 8); { const X = Gr.lang(G('expr', 'E'), 5).L; for (const w of X) assert.doesNotThrow(() => new Function('i', `return ${w}`), w); assert.ok(X.has('i*i+i') && !X.has('i+') && !X.has('ii')); }
  { const X = Gr.lang(G('x9'), 6).L; for (const w of X) assert.ok(isExpr(w), w); assert.ok(X.has('a+b∘a') && X.has('(a+b)*') && !X.has('a+b+a') && !X.has('∅*') && X.has('(∅)*')); } assert.deepEqual([...Gr.lang(G('x11'), 4).L].sort(), ['1', '11', '1111']);
});
test('the types of the grammars that are played, with the definition of the slides and with the patch', () => {
  const T = { abc: [2, 2], tre: [0, 0], somma: [0, 2], giro: [2, 2], zero: [0, 0], zero2: [0, 0], uno: [1, 1], due: [2, 2], dueE: [0, 2], par: [2, 2], pal: [2, 2], tris: [3, 3], sin: [2, 2], coppie: [3, 3], ww: [0, 1], perm1: [0, 1], perm2: [0, 2], perm3: [0, 3], x1: [3, 3], x2: [2, 2], x2d: [3, 3], x3: [0, 2], x4: [2, 2], x5: [2, 2], x6: [0, 0], x9: [2, 2], x11: [0, 0], luglio: [2, 2], set1: [3, 3], set2: [2, 2], lin: [2, 2] };
  for (const [k, [a, b]] of Object.entries(T)) { assert.equal(Gr.type(G(k), false), a, k); assert.equal(Gr.type(G(k)), b, k + ' with the patch'); }
  const one = (p, t, eps) => Gr.why(Gr.parse(p).P[0], t, Gr.parse(p), eps) === ''; for (const [p, ok] of [['S→SS', 1], ['AB→BA', 0], ['A→b', 1], ['A→ε', 0], ['aA→ab', 0]]) assert.equal(one(p, 2, false), !!ok, p); for (const [p, ok] of [['A→aB', 1], ['A→Ba', 0], ['A→ab', 0], ['A→B', 0], ['A→b', 1], ['S→aBS', 0]]) assert.equal(one(p, 3), !!ok, p);
});
