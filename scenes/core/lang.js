/* Languages and regular expressions, really computed: nothing in a scene is right because a text says so.
   A regular expression in the short form (a+b)*a is parsed and turned into its position automaton; two expressions are compared on the product of their automata,
   and the answer is the shortest string that tells them apart. Shared by every scene of the course, tested in tests/lang.test.js. */
(function (root) {
  const OPS = '+*()∘';
  /* ---- the short form: ab is a∘b, * before ∘ before +. Returns a tree, or throws a sentence for the player ---- */
  function parse(src) {
    const s = src.replace(/[\s∘]/g, ''); let i = 0; const fail = (m) => { throw Error(m); };
    if (!s) fail('Non c\'è scritto niente.');
    const alt = () => { let a = cat(); while (s[i] === '+') { i++; a = { t: '+', a, b: cat() }; } return a; };
    const cat = () => { let a = null; while (i < s.length && s[i] !== '+' && s[i] !== ')') { const b = star(); a = a ? { t: '.', a, b } : b; } return a || fail(s[i] === ')' ? 'Prima della parentesi chiusa manca un pezzo.' : 'Il + vuole un pezzo a sinistra e uno a destra.'); };
    const star = () => { let a = atom(); while (s[i] === '*') { i++; a = { t: '*', a }; } return a; };
    const atom = () => {
      const c = s[i++]; if (c === '*') fail('La stella va dopo il pezzo che si ripete, non prima.');
      if (c === '(') { const a = alt(); if (s[i++] !== ')') fail('C\'è una parentesi aperta e mai chiusa.'); return a; }
      return c === '∅' || c === 'Λ' ? { t: '0' } : c === 'ε' ? { t: 'e' } : { t: 'c', c };
    };
    const a = alt(); if (i < s.length) fail('C\'è una parentesi chiusa di troppo.'); return a;
  }
  /* ---- the position automaton: state 0 is the start, one state per letter written in the expression ---- */
  function automaton(src) {
    const tree = typeof src === 'string' ? parse(src) : src, sym = [null], next = [new Set()], add = (from, to) => from.forEach((p) => to.forEach((q) => next[p].add(q)));
    const go = (n) => {
      if (n.t === '0') return { nil: false, first: [], last: [] }; if (n.t === 'e') return { nil: true, first: [], last: [] };
      if (n.t === 'c') { sym.push(n.c); next.push(new Set()); const p = [sym.length - 1]; return { nil: false, first: p, last: p }; }
      const a = go(n.a); if (n.t === '*') { add(a.last, a.first); return { nil: true, first: a.first, last: a.last }; }
      const b = go(n.b); if (n.t === '+') return { nil: a.nil || b.nil, first: [...a.first, ...b.first], last: [...a.last, ...b.last] };
      add(a.last, b.first); const none = (x) => tree0(x); if (none(n.a) || none(n.b)) return { nil: false, first: [], last: [] };
      return { nil: a.nil && b.nil, first: a.nil ? [...a.first, ...b.first] : a.first, last: b.nil ? [...a.last, ...b.last] : b.last };
    };
    const r = go(tree), end = new Set(r.last); add([0], r.first); if (r.nil) end.add(0);
    return { sym, start: [0], step: (S, c) => [...new Set(S.flatMap((p) => [...next[p]].filter((q) => sym[q] === c)))].sort((x, y) => x - y), ok: (S) => S.some((p) => end.has(p)) };
  }
  const tree0 = (n) => n.t === '0' || (n.t === '.' && (tree0(n.a) || tree0(n.b))) || (n.t === '+' && tree0(n.a) && tree0(n.b));   // denotes the empty language
  const letters = (...R) => [...new Set(R.join('').replace(/[+*()∘∅Λε\s]/g, ''))].sort().join('');
  const has = (r, w) => { const A = automaton(r); let S = A.start; for (const c of w) S = A.step(S, c); return A.ok(S); };
  /* the shortest string whose memberships in the languages of R satisfy f, or null when there is none */
  function find(R, sigma, f) {
    const A = R.map(automaton), key = (Q) => Q.map((S) => S.join()).join('|'), q = [{ w: '', Q: A.map((a) => a.start) }], seen = new Set([key(q[0].Q)]);
    for (const { w, Q } of q) { if (f(...A.map((a, i) => a.ok(Q[i])))) return w; for (const c of sigma) { const N = A.map((a, i) => a.step(Q[i], c)), k = key(N); if (!seen.has(k)) { seen.add(k); q.push({ w: w + c, Q: N }); } } }
    return null;
  }
  /* what is wrong with an answer: null, or the shortest string that is missing (`lack`: it should be there) or that should not be there */
  function diff(target, mine, sigma = letters(target, mine)) { const w = find([target, mine], sigma, (a, b) => a !== b); return w === null ? null : { w, lack: has(target, w) }; }
  const same = (a, b, sigma) => diff(a, b, sigma) === null;
  const isComplement = (r, mine, sigma) => { const w = find([r, mine], sigma, (a, b) => a === b); return w === null ? null : { w, lack: !has(r, w) }; };
  /* every string up to length k, shortest first; and those of a language */
  const words = (sigma, k) => { let L = [''], out = ['']; for (let i = 0; i < k; i++) { L = L.flatMap((w) => [...sigma].map((c) => w + c)); out = out.concat(L); } return out; };
  const list = (r, sigma, k) => { const A = automaton(r); return words(sigma, k).filter((w) => { let S = A.start; for (const c of w) S = A.step(S, c); return A.ok(S); }); };
  const show = (w) => w === '' ? 'ε' : w;
  /* ---- the strict syntax: only what the three rules build. '' or why no rule gives it ---- */
  function strict(s) {
    let i = 0; const fail = (m) => { throw Error(m); };
    const E = () => {
      const c = s[i]; if (c === undefined) fail('Manca un pezzo: qui la regola vuole un\'espressione regolare.');
      if (c === '*') fail('La stella segue un\'espressione: s*. Qui prima non c\'è niente.'); if (c === '+' || c === '∘') fail(`Il ${c} sta fra due espressioni. Qui a sinistra non c'è niente.`); if (c === ')') fail('Qui la regola vuole un\'espressione, non una parentesi chiusa.');
      i++; if (c === '(') {
        E(); const o = s[i]; if (o === ')') fail('Parentesi attorno a una sola espressione: nessuna regola le mette. Arrivano solo in coppia con + o ∘.'); if (o === undefined) fail('Una parentesi aperta non è mai chiusa.');
        if (o !== '+' && o !== '∘') fail('Due espressioni vicine, senza niente in mezzo: la regola vuole ∘.'); i++; E();
        if (s[i] === '+' || s[i] === '∘') fail('Tre pezzi in una sola coppia di parentesi: ogni coppia ne unisce due.'); if (s[i] !== ')') fail(s[i] === undefined ? 'Una parentesi aperta non è mai chiusa.' : 'Due espressioni vicine, senza niente in mezzo: la regola vuole ∘.'); i++;
      }
      while (s[i] === '*') i++;
    };
    try { if (!s) fail('Una stringa vuota non è un\'espressione regolare: serve almeno un simbolo.'); E(); if (i < s.length) fail(s[i] === ')' ? 'Una parentesi chiusa di troppo.' : s[i] === '+' || s[i] === '∘' ? `Un ${s[i]} senza le sue parentesi: la regola 3 scrive (s ${s[i]} t).` : 'Due espressioni vicine, senza niente in mezzo: la regola vuole (s∘t).'); return ''; } catch (e) { return e.message; }
  }
  /* ---- finite languages as lists without repetitions ---- */
  const uniq = (L) => [...new Set(L)].sort((a, b) => a.length - b.length || (a < b ? -1 : 1)), concat = (A, B) => uniq(A.flatMap((a) => B.map((b) => a + b))), power = (L, h) => (h ? concat(L, power(L, h - 1)) : ['']);
  const cuts = (w) => [...Array(w.length + 1).keys()].map((i) => [w.slice(0, i), w.slice(i)]);
  const API = { OPS, parse, automaton, letters, has, find, diff, same, isComplement, words, list, show, strict, uniq, concat, power, cuts };
  if (typeof module !== 'undefined') module.exports = API; else root.Lang = API;
})(typeof window === 'undefined' ? globalThis : window);
