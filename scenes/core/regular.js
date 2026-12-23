/* The operations on regular languages, really computed on their automata, and the systems of equations that turn a regular grammar into an expression.
   Union, concatenation and star copy the two drawings and add arrows, exactly as the proofs do; the complement asks for a deterministic and total automaton; the product runs two of them together.
   Shared by the scenes of the course, tested in tests/regular.test.js. An automaton is the object of core/fsa.js. */
(function (root) {
  const node_ = typeof module !== 'undefined', Fsa = node_ ? require('./fsa.js') : root.Fsa, Gram = node_ ? require('./grammar.js') : root.Gram;
  const uniq = (L) => [...new Set(L)], A_ = (a, s) => (typeof a === 'string' ? Fsa.parse(a, s) : a), both = (A, B) => uniq([...A.sigma, ...B.sigma]).sort().join('');
  const copy = (A) => Object.fromEntries(A.K.map((q) => [q, Object.fromEntries(Object.entries(A.d[q] || {}).map(([c, S]) => [c, [...S]]))]));
  const add = (d, q, more) => { for (const c in more) d[q][c] = uniq([...(d[q][c] || []), ...more[c]]); };
  /* a new initial state with the exits of both. It is final when one of the two languages has the empty string */
  function union(a, b, s = 's') { const A = A_(a), B = A_(b), d = { [s]: {}, ...copy(A), ...copy(B) }; add(d, s, A.d[A.q0]); add(d, s, B.d[B.q0]); return { K: [s, ...A.K, ...B.K], q0: s, F: [...(A.F.includes(A.q0) || B.F.includes(B.q0) ? [s] : []), ...A.F, ...B.F], d, sigma: both(A, B) }; }
  /* the final states of the first get the exits of the initial state of the second */
  function join(a, b) { const A = A_(a), B = A_(b), d = { ...copy(A), ...copy(B) }; for (const f of A.F) add(d, f, B.d[B.q0]); return { K: [...A.K, ...B.K], q0: A.q0, F: [...(B.F.includes(B.q0) ? A.F : []), ...B.F], d, sigma: both(A, B) }; }
  /* a new initial state, final, with the exits of the old one; so do all the final states */
  function star(a, s = 's') { const A = A_(a), d = { [s]: {}, ...copy(A) }; add(d, s, A.d[A.q0]); for (const f of A.F) add(d, f, A.d[A.q0]); return { K: [s, ...A.K], q0: s, F: [s, ...A.F], d, sigma: A.sigma }; }
  const swap = (a) => { const A = A_(a); return { ...A, F: A.K.filter((q) => !A.F.includes(q)) }; };
  const complement = (a, sigma, sink) => { const A = A_(a, sigma); if (!Fsa.det(A)) throw Error('the complement needs a deterministic automaton'); return swap(Fsa.complete({ ...A, sigma: sigma || A.sigma }, sink)); };
  /* two deterministic automata at the same time: f(first is final, second is final) says which pairs are final */
  function product(a, b, f = (x, y) => x && y, name = (p, q) => p + q) {
    const sigma = both(A_(a), A_(b)), A = Fsa.complete({ ...A_(a), sigma }), B = Fsa.complete({ ...A_(b), sigma }), K = [[A.q0, B.q0]], id = ([p, q]) => name(p, q), seen = new Set([id(K[0])]), d = {}; if (!Fsa.det(A) || !Fsa.det(B)) throw Error('the product needs two deterministic automata');
    for (const [p, q] of K) { const r = d[name(p, q)] = {}; for (const c of sigma) { const N = [A.d[p][c][0], B.d[q][c][0]]; r[c] = [id(N)]; if (!seen.has(id(N))) { seen.add(id(N)); K.push(N); } } } return { K: K.map(id), q0: id(K[0]), F: K.filter(([p, q]) => f(A.F.includes(p), B.F.includes(q))).map(id), d, sigma };
  }
  /* every arrow turned round. One final state becomes the initial one; with several, a new state copies what they would do, and it is final when the empty string is in the language */
  function mirror(a, s = 's') {
    const A = A_(a), one = A.F.length === 1, d = Object.fromEntries(A.K.map((q) => [q, {}])); for (const [p, c, q] of Fsa.arrows(A)) add(d, q, { [c]: [p] }); if (one) return { K: [A.F[0], ...A.K.filter((q) => q !== A.F[0])], q0: A.F[0], F: [A.q0], d, sigma: A.sigma };
    d[s] = {}; for (const f of A.F) add(d, s, d[f]); return { K: [s, ...A.K], q0: s, F: [A.q0, ...(A.F.includes(A.q0) ? [s] : [])], d, sigma: A.sigma };
  }

  /* ---- a right linear system: one row for each variable, { S: { t: { A: 'a', S: 'b' }, b: 'c' } } means S = aA + bS + c. The coefficients and the last term are expressions; b is null when nothing is left alone ---- */
  const top = (s) => { let n = 0; for (const c of s) { if (c === '(') n++; if (c === ')') n--; if (c === '+' && !n) return true; } return false; }, atom = (s) => s.length === 1 || (/^\(.*\)$/.test(s) && (() => { let n = 0; for (let i = 0; i < s.length; i++) { if (s[i] === '(') n++; if (s[i] === ')') n--; if (!n && i < s.length - 1) return false; } return true; })());
  const par = (s) => (top(s) ? `(${s})` : s), cat = (a, b) => (a === 'ε' ? b : b === 'ε' ? a : par(a) + par(b)), alt = (a, b) => (a == null ? b : b == null ? a : uniq([...split(a), ...split(b)]).join('+')), kle = (s) => (s === 'ε' ? 'ε' : atom(s) ? s + '*' : `(${s})*`);
  function split(s) { const L = ['']; let n = 0; for (const c of s) { if (c === '(') n++; if (c === ')') n--; if (c === '+' && !n) L.push(''); else L[L.length - 1] += c; } return L; }
  function system(g) { const G = typeof g === 'string' ? Gram.parse(g) : g, E = {}; for (const [[l], r] of G.P) { const e = E[l] ||= { t: {}, b: null }; if (!r.length) e.b = alt(e.b, 'ε'); else if (r.length === 1 && !G.N(r[0])) e.b = alt(e.b, r[0]); else if (r.length === 2 && !G.N(r[0]) && G.N(r[1])) e.t[r[1]] = alt(e.t[r[1]], r[0]); else throw Error('not right linear: ' + l + '→' + r.join('')); } for (const x of Object.values(E)) for (const v in x.t) E[v] ||= { t: {}, b: null }; return E; }   // a variable without a row can never end
  const uses = (E, y, x) => x in E[y].t;
  /* put the row of x inside the row of y */
  function substitute(E, x, y) { const k = E[y].t[x], X = E[x], t = { ...E[y].t }; delete t[x]; for (const v in X.t) t[v] = alt(t[v] ?? null, cat(k, X.t[v])); return { ...E, [y]: { t, b: X.b == null ? E[y].b : alt(E[y].b, cat(k, X.b)) } }; }
  /* X = αX + β becomes X = α*β. Without a β nothing ever ends: the empty language */
  function unroll(E, x) { const s = kle(E[x].t[x]), t = {}; for (const v in E[x].t) if (v !== x) t[v] = cat(s, E[x].t[v]); return { ...E, [x]: { t, b: E[x].b == null ? null : cat(s, E[x].b) } }; }
  const right = (e) => [...Object.entries(e.t).map(([v, k]) => (k === 'ε' ? '' : par(k)) + v), ...(e.b == null ? [] : [e.b])].join('+') || '∅', closed = (e) => !Object.keys(e.t).length;
  /* the order in which it is always possible to finish: one variable at a time, the axiom last. A move is ['*', x] or [x, y] */
  function next(E, goal = 'S') {
    if (closed(E[goal])) return null; const seen = [goal], V = Object.keys(E); for (const q of seen) for (const v in E[q].t) if (!seen.includes(v) && V.includes(v)) seen.push(v);
    for (const x of seen.slice(1).reverse()) { if (uses(E, x, x)) return ['*', x]; const y = V.find((q) => q !== x && uses(E, q, x) && seen.includes(q)); if (y) return [x, y]; } return ['*', goal];
  }
  const act = (E, [x, y]) => (x === '*' ? unroll(E, y) : substitute(E, x, y));
  function solve(g, goal = 'S') { let E = system(g), n = 0; const moves = []; for (let m; (m = next(E, goal)); E = act(E, m)) { moves.push(m); if (++n > 60) throw Error('the system does not close'); } return { s: right(E[goal]), moves }; }
  /* the two parts of X = αX + β, the way they are said */
  const parts_ = (E, x) => ({ a: E[x].t[x] ?? null, b: right({ t: Object.fromEntries(Object.entries(E[x].t).filter(([v]) => v !== x)), b: E[x].b }) }), air = (s) => split(s).join(' + ');
  const API = { alfaBeta: parts_, air, union, join, star, swap, complement, product, mirror, system, uses, substitute, unroll, right, closed, next, act, solve };
  if (node_) module.exports = API; else root.Reg = API;
})(typeof window === 'undefined' ? globalThis : window);
