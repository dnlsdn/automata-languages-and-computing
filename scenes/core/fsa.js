/* Finite automata, really computed: runs, sets of states, trees, the subset construction, the two conversions with regular grammars. Shared by the scenes of the course, tested in tests/fsa.test.js.
   An automaton is a text, one row for each state: "q0*: a>q1 b>q2,q3". The star marks a final state, the first row is the initial one.
   A missing arrow is the empty set. The same object describes a deterministic automaton and a non deterministic one: det() and total() tell them apart.
   Two descriptions of a regular language (automaton, expression, regular grammar) are compared exactly, on the product of their sets of states: the answer is the shortest string that tells them apart. */
(function (root) {
  const node_ = typeof module !== 'undefined', Lang = node_ ? require('./lang.js') : root.Lang, Gram = node_ ? require('./grammar.js') : root.Gram;
  const uniq = (L) => [...new Set(L)];
  /* rows "q0*: a>q1 b>q2,q3": * marks a final state. The first row is the initial state. "0,1>q1" gives the same arrow to several letters */
  function parse(src, sigma) {
    if (typeof src !== 'string') return src; const K = [], F = [], d = {};
    for (const row of src.split('\n').map((r) => r.trim()).filter(Boolean)) {
      const m = row.match(/^([^:*\s]+)(\*?):?\s*(.*)$/), q = m[1]; if (!K.includes(q)) K.push(q); if (m[2]) F.push(q); d[q] ||= {};
      for (const part of m[3].split(/\s+/).filter(Boolean)) { const [cs, to] = part.split('>'); for (const c of cs.split(',')) d[q][c] = uniq([...(d[q][c] || []), ...to.split(',')]); }
    }
    for (const q of [...K]) for (const c in d[q]) for (const p of d[q][c]) if (!K.includes(p)) { K.push(p); d[p] ||= {}; }
    return { K, F, d, q0: K[0], sigma: sigma || uniq(K.flatMap((q) => Object.keys(d[q]))).sort().join('') };
  }
  const A_ = (a, s) => (typeof a === 'string' ? parse(a, s) : a);
  const to = (A, q, c) => A.d[q]?.[c] || [], sort = (A, S) => uniq(S).sort((a, b) => A.K.indexOf(a) - A.K.indexOf(b));
  const step = (A, S, c) => sort(A, S.flatMap((q) => to(A, q, c)));
  const sets = (a, w) => { const A = A_(a), out = [[A.q0]]; for (const c of w) out.push(step(A, out.at(-1), c)); return out; };
  const good = (A, S) => S.some((q) => A.F.includes(q)), has = (a, w) => { const A = A_(a); return good(A, sets(A, w).at(-1)); };
  /* the arrows, one for each letter: [from, letter, to] */
  const arrows = (a) => { const A = A_(a); return A.K.flatMap((q) => [...A.sigma].flatMap((c) => to(A, q, c).map((p) => [q, c, p]))); };
  /* where an automaton is not deterministic, and which boxes of its table are empty */
  const twins = (a) => { const A = A_(a); return A.K.flatMap((q) => [...A.sigma].filter((c) => to(A, q, c).length > 1).map((c) => [q, c])); }, holes = (a) => { const A = A_(a); return A.K.flatMap((q) => [...A.sigma].filter((c) => !to(A, q, c).length).map((c) => [q, c])); };
  const det = (a) => !twins(a).length, total = (a) => !holes(a).length;
  /* states from which nothing but themselves can be reached and that are not final */
  const reach = (a, from) => { const A = A_(a), out = [from ?? A.q0]; for (const q of out) for (const c of A.sigma) for (const p of to(A, q, c)) if (!out.includes(p)) out.push(p); return out; }, sinks = (a) => { const A = A_(a); return A.K.filter((q) => !reach(A, q).some((p) => A.F.includes(p))); };
  /* the tree of a computation: {q, kids}; a branch that goes nowhere ends in ∅ */
  function tree(a, w) { const A = A_(a), go = (q, i) => (i === w.length ? { q, kids: [] } : { q, kids: to(A, q, w[i]).length ? to(A, q, w[i]).map((p) => go(p, i + 1)) : [{ q: '∅', kids: [] }] }); return go(A.q0, 0); }
  /* the subset construction, visiting only what is reached from [q0]. Rows in the order in which the states are discovered: {S, name, final, to: {letter: S}}. The empty set is the sink */
  const name = (S) => `[${S.join(',')}]`;
  function subsets(a) { const A = A_(a), rows = [], seen = new Set(), q = [[A.q0]]; seen.add(name(q[0])); for (const S of q) { const r = { S, name: name(S), final: good(A, S), to: {} }; for (const c of A.sigma) { const N = step(A, S, c); r.to[c] = N; if (!seen.has(name(N))) { seen.add(name(N)); q.push(N); } } rows.push(r); } return rows; }
  const determinize = (a) => { const A = A_(a), R = subsets(A); return { K: R.map((r) => r.name), q0: R[0].name, F: R.filter((r) => r.final).map((r) => r.name), sigma: A.sigma, d: Object.fromEntries(R.map((r) => [r.name, Object.fromEntries(Object.entries(r.to).map(([c, S]) => [c, [name(S)]]))])) }; };
  /* add the sink that a drawing leaves out */
  function complete(a, sink = 'qp') { const A = A_(a); if (total(A)) return A; const K = [...A.K, sink]; return { ...A, K, d: Object.fromEntries(K.map((q) => [q, Object.fromEntries([...A.sigma].map((c) => [c, to(A, q, c).length ? to(A, q, c) : [sink]]))])) }; }
  /* a regular grammar into an automaton: one state for each non terminal; A→a becomes A→aF, F→ε with one new F for all. And back: one production for each arrow, plus one for each final state */
  function fromGrammar(g, sigma) {
    const G = typeof g === 'string' ? Gram.parse(g) : g, N = uniq(G.P.flat(2).filter(G.N)), elem = G.P.some(([, r]) => r.length === 1 && !G.N(r[0])), last = ['F', "F'", 'Z'].find((x) => !N.includes(x)), K = uniq([G.S, ...N, ...(elem ? [last] : [])]), d = Object.fromEntries(K.map((q) => [q, {}])), F = elem ? [last] : [];
    for (const [[l], r] of G.P) { if (!r.length) { if (!F.includes(l)) F.push(l); continue; } if (r.length > 2 || G.N(r[0]) || (r.length === 2 && !G.N(r[1]))) throw Error('not regular: ' + l + '→' + r.join('')); d[l][r[0]] = uniq([...(d[l][r[0]] || []), r[1] || last]); }
    return { K, q0: G.S, F, d, sigma: sigma || uniq(G.P.flat(2).filter((c) => !G.N(c))).sort().join('') };
  }
  function toGrammar(a, names) { const A = A_(a), L = names || Object.fromEntries(A.K.map((q, i) => [q, q === A.q0 ? 'S' : 'ABCDEGHILMNOPQRTUVZ'[i - 1]])), P = []; for (const q of A.K) { for (const [f, c, p] of arrows(A)) if (f === q) P.push(`${L[q]}→${c}${L[p]}`); if (A.F.includes(q)) P.push(`${L[q]}→ε`); } return P; }
  /* any description of a regular language as something that reads letters: {start, step, ok} */
  function machine(x, sigma) { if (typeof x === 'object' && x.K) return { start: [x.q0], step: (S, c) => step(x, S, c), ok: (S) => good(x, S) }; if (x.includes('→')) return Gram.automaton(x); if (/>|^\S+\*?:/.test(x)) return machine(parse(x, sigma)); return Lang.automaton(x); }
  /* the shortest string on which f(member of the first, of the second...) holds, or null */
  function find(X, sigma, f) { const M = X.map((x) => machine(x, sigma)), key = (Q) => Q.map((S) => S.join(' ')).join('|'), q = [{ w: '', Q: M.map((m) => m.start) }], seen = new Set([key(q[0].Q)]); for (const { w, Q } of q) { if (f(...M.map((m, i) => m.ok(Q[i])))) return w; for (const c of sigma) { const N = M.map((m, i) => m.step(Q[i], c)), k = key(N); if (!seen.has(k)) { seen.add(k); q.push({ w: w + c, Q: N }); } } } return null; }
  function diff(target, mine, sigma) { const w = find([target, mine], sigma, (a, b) => a !== b); if (w === null) return null; const M = machine(target, sigma); let S = M.start; for (const c of w) S = M.step(S, c); return { w, lack: M.ok(S) }; }
  /* the smallest deterministic automaton: states of the subset construction that no continuation can tell apart become one. How many of its states are final is the least that any deterministic automaton of the language can have */
  function smallest(x, sigma) {
    const M = machine(x, sigma), key = (S) => S.join(' '), K = [M.start], id = new Map([[key(M.start), 0]]), T = []; for (const S of K) T.push([...sigma].map((c) => { const N = M.step(S, c), k = key(N); if (!id.has(k)) { id.set(k, K.length); K.push(N); } return id.get(k); }));
    let cl = K.map((S) => +M.ok(S)), n = 0; for (;;) { const m = new Map(), next = K.map((_, i) => { const k = [cl[i], ...T[i].map((j) => cl[j])].join(); if (!m.has(k)) m.set(k, m.size); return m.get(k); }); cl = next; if (m.size === n) break; n = m.size; }
    const q = (i) => 'q' + cl[i], d = {}; K.forEach((_, i) => { d[q(i)] = Object.fromEntries([...sigma].map((c, j) => [c, [q(T[i][j])]])); }); return { K: uniq(K.map((_, i) => q(i))), q0: q(0), F: uniq(K.map((_, i) => i).filter((i) => M.ok(K[i])).map(q)), d, sigma };
  }
  const API = { parse, step, sets, has, good, arrows, twins, holes, det, total, reach, sinks, tree, name, subsets, determinize, complete, fromGrammar, toGrammar, machine, find, diff, smallest };
  if (node_) module.exports = API; else root.Fsa = API;
})(typeof window === 'undefined' ? globalThis : window);
