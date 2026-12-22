/* Grammars, really computed: type, steps, derivations, generated language. Shared by the scenes of the course, tested in tests/grammar.test.js.
   A grammar is a text, one row for each left side: "S→aSb|ab". Capital letters are non terminals, with ' or ₀ after them if needed; everything else is a terminal; ε is the empty string.
   The language of a context free grammar and of a non-contracting one is computed exactly up to a length k. Two grammars whose productions all look like A→aB, A→a, A→B, A→ε are compared exactly, as automata.
   For the others equality is checked only up to k, and the scene has to say so. */
(function (root) {
  const Lang = typeof module !== 'undefined' ? require('./lang.js') : root.Lang;
  const tok = (s) => (s === 'ε' ? [] : s.match(/[A-Z](?:₀|'+)?|[^\s]/gu) || []), isN = (x) => /^[A-Z]/.test(x), show = (f) => (f.length ? (Array.isArray(f) ? f : tok(f)).join('') : 'ε');
  /* rows of text into a grammar, or a sentence for the player. fissi: capital letters that count as terminals (I for "instruction") */
  function parse(src, o = {}) {
    const fail = (m) => { throw Error(m); }, P = [], N = (x) => isN(x) && !(o.fissi || '').includes(x), rows = (Array.isArray(src) ? src : src.split('\n')).map((r) => r.replace(/\s/g, '')).filter(Boolean); if (!rows.length) fail('Non c\'è ancora nessuna produzione.');
    for (const r of rows) {
      const [l, d, extra] = r.split('→'); if (d === undefined) fail(`Nella riga "${r}" manca la freccia. Si scrive con il tasto >.`); if (extra !== undefined) fail(`Due frecce nella riga "${r}": una produzione per riga, le alternative con la barra |.`);
      const L = tok(l); if (!L.length) fail('A sinistra della freccia non c\'è niente: che cosa si riscrive?'); if (!L.some(N)) fail(`"${l}" è fatta di soli terminali: a sinistra ci vuole almeno un non terminale.`);
      for (const b of d.split('|')) { if (!b) fail(`Nella riga "${r}" c'è un'alternativa vuota. La stringa vuota si scrive ε.`); if (b.includes('ε') && b !== 'ε') fail('ε sta da sola: accanto ad altri simboli non aggiunge niente.'); if (o.no?.test(b)) fail(o.perche); P.push([L, tok(b)]); }
    }
    return { S: o.S || 'S', P, N, o };
  }
  const G_ = (g, o) => (g.P ? g : parse(g, o));
  /* ---- the four types. '' or why the production p is not of type t. eps: with the patch on the ε-productions ---- */
  function why(p, t, G, eps = true) {
    const [l, r] = p, N = G.N, txt = `${show(l)}→${show(r)}`, one = l.length === 1; if (!l.some(N)) return `${txt}: a sinistra non c'è nessun non terminale.`; if (t === 0) return '';
    if (!r.length && t === 1) { if (!eps) return `${txt} accorcia: a sinistra ${l.length}, a destra 0.`; if (!one || l[0] !== G.S) return `${txt} accorcia, e nel tipo 1 è ammessa solo sull'assioma.`; return G.P.some((q) => q[1].includes(G.S)) ? `${txt} è sull'assioma, ma ${G.S} compare a destra di una produzione: nel tipo 1 non si può.` : ''; }
    if (t === 1) return l.length > r.length ? `${txt} accorcia: ${l.length} simboli a sinistra, ${r.length} a destra.` : '';
    if (!one) return `${txt}: a sinistra ci sono ${l.length} simboli, e ce ne vuole uno solo.`; if (!r.length) return eps ? '' : `${txt}: la destra è vuota, e la definizione di base la vuole di almeno un simbolo.`;
    if (t === 2 || (r.length === 1 && !N(r[0])) || (r.length === 2 && !N(r[0]) && N(r[1]))) return ''; const T = r.filter((x) => !N(x)).length;
    if (r.length === 1) return `${txt}: a destra c'è un non terminale da solo, e manca il terminale.`; if (r.length > 2) return `${txt}: a destra ci sono ${r.length} simboli, al massimo sono due.`; return T === 2 ? `${txt}: a destra ci sono due terminali.` : T ? `${txt}: il non terminale sta prima del terminale.` : `${txt}: a destra ci sono due non terminali.`;
  }
  const ok = (G, t, eps) => G.P.every((p) => !why(p, t, G, eps)), type = (g, eps = true) => { const G = G_(g); return [3, 2, 1, 0].find((t) => ok(G, t, eps)) ?? -1; };
  /* ---- one step ---- */
  const at = (f, l) => { const out = []; for (let i = 0; i + l.length <= f.length; i++) if (l.every((x, j) => f[i + j] === x)) out.push(i); return out; };
  const put = (f, i, [l, r]) => [...f.slice(0, i), ...r, ...f.slice(i + l.length)], steps = (G, f) => G.P.flatMap((p, n) => at(f, p[0]).map((i) => ({ n, i, f: put(f, i, p) })));
  const end = (G, f) => !f.some(G.N), dead = (G, f) => !end(G, f) && !steps(G, f).length;
  const cf = (G) => G.P.every((p) => p[0].length === 1);
  /* ---- all the strings of the language up to length k. {L, sure}: sure is false when a limit was reached, and then something may be missing ---- */
  function lang(g, k) {
    const G = G_(g); if (cf(G)) {
      const W = {}; for (const [[A], r] of G.P) { W[A] ||= new Set(); r.filter(G.N).forEach((x) => { W[x] ||= new Set(); }); } if (!W[G.S]) return { L: new Set(), sure: true };
      for (let grown = true; grown;) { grown = false; for (const [[A], r] of G.P) { let acc = ['']; for (const x of r) { const X = G.N(x) ? [...W[x]].sort((p, q) => p.length - q.length) : [x], next = new Set(); for (const a of acc) for (const b of X) { if (a.length + b.length > k) break; next.add(a + b); } acc = [...next]; if (!acc.length) break; } for (const w of acc) if (!W[A].has(w)) { W[A].add(w); grown = true; } } }
      return { L: W[G.S], sure: true };
    }
    const grow = G.P.every((p) => p[0].length <= p[1].length || (!p[1].length && p[0].length === 1 && p[0][0] === G.S)), max = grow ? k : k + 3, seen = new Set([G.S]), q = [[G.S]], L = new Set(); let sure = grow;
    for (const f of q) { if (end(G, f)) { if (f.length <= k) L.add(f.join('')); continue; } for (const s of steps(G, f)) { if (s.f.length > max) continue; const id = s.f.join(' '); if (seen.has(id)) continue; if (seen.size > 150000) { sure = false; break; } seen.add(id); q.push(s.f); } } return { L, sure };
  }
  /* ---- the shortest derivation of w, as [{n, i, f}], or null. Terminals already written must fit w when nothing can move them ---- */
  function derive(g, w, o = {}) {
    const G = G_(g), goal = tok(w || 'ε'), id = (f) => f.join(' '), free = cf(G), slack = o.slack ?? (G.P.some((p) => p[1].length < p[0].length) ? 4 : 0), fits = (f) => { if (f.length > goal.length + slack) return false; if (!free) return true; const T = f.filter((x) => !G.N(x)); let j = 0; for (const x of goal) if (x === T[j]) j++; if (j < T.length) return false; for (let i = 0; i < f.length && !G.N(f[i]); i++) if (f[i] !== goal[i]) return false; return true; };
    const from = o.from || [G.S], seen = new Map([[id(from), null]]), q = [from]; for (const f of q) { if (id(f) === id(goal)) { const out = []; for (let x = id(f); seen.get(x); x = seen.get(x).p) out.unshift(seen.get(x).s); return out; } for (const s of steps(G, f)) if (fits(s.f) && !seen.has(id(s.f)) && seen.size < (o.cap || 60000)) { seen.set(id(s.f), { p: id(f), s }); q.push(s.f); } } return null;
  }
  /* ---- right linear grammars as automata: compared exactly with an expression or with another one ---- */
  const lineare = (g) => { const G = G_(g); return G.P.every(([l, r]) => l.length === 1 && r.filter(G.N).length <= 1 && r.slice(0, -1).every((x) => !G.N(x))); };
  function automaton(g) {
    const G = G_(g), E = [], F = '#fine'; G.P.forEach(([[A], r], n) => { let at_ = A; const last = G.N(r.at(-1) || 'a') ? r.at(-1) : F, T = last === F ? r : r.slice(0, -1); T.forEach((c, j) => { const to = j === T.length - 1 ? last : `#${n}.${j}`; E.push([at_, c, to]); at_ = to; }); if (!T.length) E.push([A, '', last]); });
    const close = (S) => { const out = new Set(S); for (const p of out) for (const [a, c, b] of E) if (a === p && !c) out.add(b); return [...out].sort(); };
    return { start: close([G.S]), step: (S, c) => close(E.filter((e) => e[1] === c && S.includes(e[0])).map((e) => e[2])), ok: (S) => S.includes(F) };
  }
  const machine = (x) => (typeof x === 'string' && !x.includes('→') ? Lang.automaton(x) : automaton(x));
  function diffReg(target, mine, sigma) { const A = [machine(target), machine(mine)], key = (Q) => Q.map((S) => S.join()).join('|'), q = [{ w: '', Q: A.map((a) => a.start) }], seen = new Set([key(q[0].Q)]); for (const { w, Q } of q) { const [a, b] = A.map((m, i) => m.ok(Q[i])); if (a !== b) return { w, lack: a }; for (const c of sigma) { const N = A.map((m, i) => m.step(Q[i], c)), id = key(N); if (!seen.has(id)) { seen.add(id); q.push({ w: w + c, Q: N }); } } } return null; }
  /* what is wrong with an answer: null, or the shortest string that is missing (lack) or that should not be there. `exact` says whether the comparison was complete.
     target: an expression (no arrow in it) or a grammar */
  function diff(target, mine, sigma, k = 8) {
    const G = G_(mine), T = typeof target === 'string' && !target.includes('→') ? null : G_(target, G.o); if (lineare(G) && (!T || lineare(T))) return { bad: diffReg(T || target, G, sigma), exact: true };
    const a = T ? lang(T, k) : { L: new Set(Lang.list(target, sigma, k)), sure: true }, b = lang(G, k), sort = (L) => L.sort((x, y) => x.length - y.length || (x < y ? -1 : 1)), all = sort([...a.L].filter((w) => !b.L.has(w)).map((w) => w).concat([...b.L].filter((w) => !a.L.has(w))));
    return { bad: all.length ? { w: all[0], lack: a.L.has(all[0]) } : null, exact: false, sure: a.sure && b.sure, k };
  }
  /* the tree of a derivation of a context free grammar: {x, kids, n} */
  function tree(G, D) { const top = { x: G.S, kids: null }; let leaves = [top]; for (const { n, i } of D) { const r = G.P[n][1], kids = (r.length ? r : ['ε']).map((x) => ({ x, kids: null })); Object.assign(leaves[i], { kids, n }); leaves = [...leaves.slice(0, i), ...(r.length ? kids : []), ...leaves.slice(i + 1)]; } return top; }
  const API = { tok, isN, show, parse, why, type, ok, at, put, steps, end, dead, cf, lang, derive, lineare, automaton, diffReg, diff, tree };
  if (typeof module !== 'undefined') module.exports = API; else root.Gram = API;
})(typeof window === 'undefined' ? globalThis : window);
