/* The pumping lemma for regular languages, really computed.
   works(x, sigma, n): is n a constant for which the lemma holds? Exact, for any description of a regular language: what follows the first n letters matters only for the set of states from which it is accepted, and those sets are finitely many.
   A string that depends on n is written the way it is said: a^n b^n, (ab)^n(cd)^n, a^(n+1)b^n, a^2n. For languages that are not regular the cuts are tried one by one, for several n: it is a check, the proof is the player's.
   Shared by the scenes of the course, tested in tests/pumping.test.js. */
(function (root) {
  const Fsa = typeof module !== 'undefined' ? require('./fsa.js') : root.Fsa, words = (s, n) => { let L = ['']; for (let i = 0; i < n; i++) L = L.flatMap((w) => [...s].map((c) => w + c)); return L; };
  /* the first string that cannot be pumped with the constant n, or null when n works */
  function stuck(x, sigma, n) {
    const M = Fsa.smallest(x, sigma), go = (q, w) => { for (const c of w) q = M.d[q][c][0]; return q; }, T = [[M.F, '']], seen = new Set([M.F.join()]);
    for (const [S, y] of T) for (const c of sigma) { const P = M.K.filter((q) => S.includes(M.d[q][c][0])), k = P.join(); if (!seen.has(k)) { seen.add(k); T.push([P, c + y]); } }
    for (const p of words(sigma, n)) for (const [S, y] of T) { if (!S.includes(go(M.q0, p))) continue; if (!cuts(p, n).some(([u, v, w]) => { let q = go(M.q0, u); for (let i = 0; i <= M.K.length; i++, q = go(q, v)) if (!S.includes(go(q, w))) return false; return true; })) return p + y; } return null;
  }
  const works = (x, sigma, n) => stuck(x, sigma, n) === null;
  function least(x, sigma, max = 12) { for (let n = 0; n <= max; n++) if (works(x, sigma, n)) return n; throw Error('no constant up to ' + max); }
  /* every way to cut z that the lemma allows: v not empty, u and v together within n letters */
  const cuts = (z, n) => { const L = []; for (let j = 1; j <= Math.min(n, z.length); j++) for (let i = 0; i < j; i++) L.push([z.slice(0, i), z.slice(i, j), z.slice(j)]); return L; };
  const pump = ([u, v, w], i) => u + v.repeat(i) + w;
  /* a string that depends on n: a list of pieces [text, f(n)] */
  function template(src) {
    const s = src.replace(/[\s{}]/g, (c) => (c === '{' ? '(' : c === '}' ? ')' : '')), P = []; let i = 0; if (!s) throw Error('Scrivi una stringa. Per esempio a^n b^n.');
    while (i < s.length) {
      let t; if (s[i] === '(') { const j = s.indexOf(')', i); if (j < 0) throw Error('C\'è una parentesi aperta e mai chiusa.'); t = s.slice(i + 1, j); i = j + 1; } else if (/[a-z0-9#]/.test(s[i]) && s[i] !== 'n') t = s[i++]; else throw Error(s[i] === 'n' ? 'n è un numero, non una lettera: va negli esponenti, come in a^n.' : `Qui "${s[i]}" non ci sta. Si scrive come a^n b^(n+1).`);
      if (!t || /[^a-z0-9#]/.test(t) || t.includes('n')) throw Error('Fra parentesi vanno lettere, come in (ab)^n.');
      if (s[i] !== '^') { P.push([t, () => 1, '']); continue; } const m = s.slice(i + 1).match(/^(?:\((\d*)(n?)(?:\/(\d+))?([+-]\d+)?\)|(\d*)(n?)(?:\/(\d+))?([+-]\d+)?)/), [k, n, d, c] = m[0][0] === '(' ? m.slice(1, 5) : m.slice(5, 9); if (!k && !n) throw Error('Dopo ^ va un numero, oppure n, 2n, (n+1).');
      i += m[0].length + 1; const K = k ? +k : 1, D = d ? +d : 1, C = c ? +c : 0; P.push([t, (x) => (n ? K * x / D : K) + C, `${k || ''}${n || ''}${d ? '/' + d : ''}${c || ''}`]);
    }
    const f = (n) => { const e = P.map(([t, g]) => [t, g(n)]); return e.some(([, k]) => k < 0 || !Number.isInteger(k)) ? null : e.map(([t, k]) => t.repeat(k)).join(''); };
    f.nome = P.map(([t, , e]) => (e ? (t.length > 1 ? `(${t})` : t) + `^{${e}}` : t)).join(''); return f;
  }
  /* what is wrong with a string chosen to refute the lemma for the language L, a predicate: '' or { n, z, why, cut }. The cuts are all of them, for n up to N; I is how far the copies are counted, a function of z */
  function refute(f, L, N = 6, I = () => 4) {
    let some = 0; const all = []; for (let n = 1; n <= N; n++) { const z = f(n); if (z === null) continue; some++; all.push([n, z]); } if (!some) return { why: 'esponente' };
    const out = all.find(([, z]) => !L(z)); if (out) return { n: out[0], z: out[1], why: 'fuori' }; const short = all.find(([n, z]) => z.length < n); if (short) return { n: short[0], z: short[1], why: 'corta' };
    for (const [n, z] of all.filter(([n]) => n > 1).concat(all.filter(([n]) => n === 1))) { const cut = cuts(z, n).find((c) => { for (let i = 0; i <= Math.max(3, I(z)); i++) if (!L(pump(c, i))) return false; return true; }); if (cut) return { n, z, why: 'regge', cut }; } return '';
  }
  /* what v can be made of: one letter only, or a mix. For every allowed cut of f(n), n up to N */
  const kind = (v) => (new Set(v).size === 1 ? v[0] : 'mix'), kinds = (f, N = 6) => { const S = new Set(); for (let n = 1; n <= N; n++) { const z = f(n); if (z !== null) for (const [, v] of cuts(z, n)) S.add(kind(v)); } return [...S].sort(); };
  /* a cut of the kind k that survives the number of copies i, or null: i does the job */
  const survives = (f, L, k, i, N = 6) => { for (let n = 1; n <= N; n++) { const z = f(n); if (z !== null) for (const c of cuts(z, n)) if (kind(c[1]) === k && L(pump(c, i))) return { n, z, cut: c }; } return null; };
  const API = { stuck, works, least, cuts, pump, template, refute, kind, kinds, survives };
  if (typeof module !== 'undefined') module.exports = API; else root.Pump = API;
})(typeof window === 'undefined' ? globalThis : window);
