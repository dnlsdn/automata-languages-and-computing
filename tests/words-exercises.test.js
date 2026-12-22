/* Every answer the player is judged against, compared with its own definition written as a predicate, on every string up to length 9.
   Then the wrong answers of the tests must be wrong, and the notes must not promise an expression that is not equal. */
const test = require('node:test');
const assert = require('node:assert');
const L = require('../scenes/core/lang.js');
const M = require('../scenes/words/model.js');
const n = (w, c) => [...w].filter((x) => x === c).length, alt = (w) => !/(.)\1/.test(w), blocks = (w, c) => w.match(new RegExp(c + '+', 'g')) || [];
/* the roads of the maps: road -> [from, to] */
const ROADS = { a: 'AP', d: 'PQ', f: 'AQ', e: 'QR', b: 'RP', c: 'RB', g: 'QB' };
const path = (w) => { let at = 'A'; for (const r of w) { if (ROADS[r][0] !== at) return false; at = ROADS[r][1]; } return at === 'B'; };
const P = {
  fineA: (w) => w.endsWith('a'), inizioB: (w) => w.startsWith('b'), unaA: (w) => w.includes('a'), aInizioBFine: (w) => /^a.*b$/.test(w),
  primo1: (w) => n(w, '1') >= 1, due1: (w) => n(w, '1') >= 2, alternate: (w) => w !== '' && alt(w) && w[0] === w.at(-1), alternateA: (w) => w === '' || (alt(w) && w[0] === 'a'), pari0: (w) => n(w, '0') % 2 === 0,
  sempl1: (w) => L.has('(a*b+b*cb)*', w), sempl2: (w) => L.has('((a*b*)*(b*a*)*)*', w), binari: (w) => w === '0' || w[0] === '1', bit4: (w) => w.length === 4,
  tre: (w) => w.length >= 3, cinque: (w) => w.length === 5, quattro: (w) => w.length % 4 === 0, dispari: (w) => w.length % 2 === 1, treAlt: (w) => w.length % 3 === 0 && alt(w), un1: (w) => n(w, '1') === 1, stesso: (w) => w !== '' && w[0] === w.at(-1),
  dueOdue: (w) => n(w, 'a') >= 2 || n(w, 'b') >= 2, altTutte: alt, altAA: (w) => alt(w) && w[0] === 'a' && w.at(-1) === 'a', pariA: (w) => blocks(w, 'a').every((q) => q.length % 2 === 0), pariAnoBB: (w) => blocks(w, 'a').every((q) => q.length % 2 === 0) && !w.includes('bb'),
  unaAA: (w) => (w.match(/(?=aa)/g) || []).length === 1 && !w.includes('bb'), terzine: (w) => blocks(w, 'a').every((q) => q.length === 1) && blocks(w, 'b').every((q) => q.length === 1 || q.length === 3),
  dopoD: (w) => !/d(?!a)/.test(w), primaA: (w) => !/(?<!d)a/.test(w), tutteE2: (w) => !/d(?!a)/.test(w) && !/(?<!d)a/.test(w), elenco: (w) => ['adda', 'dada', 'dadda'].includes(w),
  no1: (w) => !L.has('1(0+1)*', w), no2: (w) => !L.has('0*+1*', w), noB: (w) => !L.has('b*', w), noDueA: (w) => n(w, 'a') < 2, noOrd: (w) => !L.has('0*1*', w), noPari: (w) => !L.has('(aa)*', w), noAB: (w) => !L.has('(ab)*', w), noTre0: (w) => n(w, '0') !== 3,
};
for (const k of ['m38', 'm39', 'm40', 'm41', 'm42', 'm43']) P[k] = path;
test('every exercise has a predicate, and its answer agrees with it', () => {
  assert.deepEqual(Object.keys(P).sort(), Object.keys(M.EX).sort());
  for (const [k, E] of Object.entries(M.EX)) for (const w of L.words(E.sigma, E.sigma.length > 4 ? 6 : E.sigma.length > 2 ? 7 : 9)) for (const t of [E.target]) assert.equal(L.has(t, w), P[k](w), `${k} on "${w}"`);
});
test('the maps go deep enough to see two turns', () => { for (const k of ['m40', 'm43']) assert.ok(L.has(M.EX[k].target, 'adebdebdec') && path('adebdebdec')); assert.equal(L.diff('a(deb)*dec', 'ade(bde)*c'), null); for (const r of ['f(ebd)*g+f(ebd)*ec+a(deb)*dec+a(deb)*dg', 'f(ebd)*(g+ec)+a(deb)*d(g+ec)', '(f(ebd)*+a(deb)*d)(g+ec)']) assert.equal(L.diff(M.EX.m43.target, r), null); for (const r of ['adec+adg+fec+fg', 'ad(ec+g)+f(ec+g)']) assert.equal(L.diff(M.EX.m38.target, r), null); });
test('the wrong answers are wrong, and the short ones are short', () => { for (const [k, E] of Object.entries(M.EX)) { const d = L.diff(E.target, E.bad || E.sigma[0], E.sigma); assert.ok(d, k); if (E.corta) assert.ok(E.target.length < E.corta, k); assert.ok(E.aiuti.length, k); assert.ok(E.dopo || E.s, k); } });
test('the numbers, on every string up to length 3 (base 10) and 7 (base 3)', () => {
  const build = (E, K) => K.map((k) => E.tray[k][1]).join(''), N = (w) => w === '0' || /^[1-9]\d*$/.test(w), Q = { decimali: N, pari: (w) => N(w) && Number(w) % 2 === 0, pari3: (w) => N(w) && parseInt(w, 3) % 2 === 0 };
  for (const [k, E] of Object.entries(M.PEZZI)) { assert.equal(L.diff(E.target, build(E, E.auto), E.sigma), null, k); assert.ok(L.diff(E.target, build(E, E.bad), E.sigma), k); for (const w of L.words(E.sigma, k === 'pari3' ? 7 : 3)) assert.equal(L.has(E.target, w), Q[k](w), `${k} on "${w}"`); }
});
test('the equalities said in the comments are true', () => {
  for (const [a, b] of [['(0+1)*10*', M.EX.primo1.target], ['aa+bb+(a+b)(a+b)(a+b)(a+b)*', M.EX.dueOdue.target], ['(b+ε)(ab)*(a+ε)', M.EX.altTutte.target], ['a(ba)*', '(ab)*a'], ['a(ba)*+(ab)*', M.EX.alternateA.target], ['(0+1)*0(0+1)*1(0+1)*+(0+1)*1(0+1)*0(0+1)*', M.EX.no2.target], ['∅*+0(0+1)*', M.EX.no1.target]]) assert.equal(L.diff(a, b), null, `${a} = ${b}`);
});
