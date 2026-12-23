/* Automata on the stage, for every scene of the course: the drawing of an automaton, a train that runs on it, one letter at a time, and the gestures of this subject:
   guida() the player drives the train, disegna() the player draws an automaton and the machine judges it exactly, riempi() the transition table, sottoinsiemi() the subset construction.
   Visual code: a state is a circle, a final state has a double green circle, the initial one has an arrow that comes from nowhere; the letters keep the colours of the first scene; gold is where the automaton is now, violet when it is in several states at once.
   Loaded after kit.js, house.js, words.js, lang.js, grammar.js and fsa.js. Every answer is computed by core/fsa.js. */
const RAGGIO = 28, nomeQ = (q) => q.replace(/\bq([0-9A-Za-z]+'?)/g, 'q_{$1}').replace(/([A-Za-pr-z])([0-9]+'?)/g, '$1_{$2}'), insieme = (S) => (S.length ? `{${S.join(', ')}}` : '∅');
const larga = (q) => Math.max(RAGGIO, parts(nomeQ(q)).reduce((s, p) => s + p.t.length * 11 * p.sz, 0) / 2 + 11);
/* a layout computed from the automaton: one column for each distance from the initial state, the sink in the bottom corner. For the drawings that the course does not give */
function posti(A, [x0, y0, x1, y1] = [130, 200, 1150, 480]) {
  const sink = Fsa.sinks(A).filter((q) => q !== A.q0), dist = { [A.q0]: 0 }, order = [A.q0]; for (const q of order) for (const [f, , p] of Fsa.arrows(A)) if (f === q && !(p in dist) && !sink.includes(p)) { dist[p] = dist[q] + 1; order.push(p); }
  for (const q of A.K) if (!(q in dist) && !sink.includes(q)) { dist[q] = Math.max(...Object.values(dist)) + 1; order.push(q); }
  const cols = []; for (const q of order) (cols[dist[q]] ||= []).push(q); const n = cols.length, pos = {}, y2 = sink.length ? y1 - 95 : y1; const mid = (x0 + x1) / 2, half = Math.min((x1 - x0) / 2, 130 * (n - 1)); x0 = mid - half; x1 = mid + half;
  cols.forEach((C, i) => C.forEach((q, j) => { pos[q] = [n > 1 ? x0 + (x1 - x0) * i / (n - 1) : (x0 + x1) / 2, C.length > 1 ? y0 + (y2 - y0) * j / (C.length - 1) : (y0 + y2) / 2 + (n > 3 && i % 2 ? 26 : 0)]; }));
  sink.forEach((q, i) => { pos[q] = [(x0 + x1) / 2 + i * 120, y1]; }); return pos;
}
/* where every arrow runs: a list of points for each pair of states. Two opposite arrows bend away from each other, an arrow that would cross a state goes around it, a loop goes where there is room, inside o.area = [x0, y0, x1, y1] if it is given */
function binari(A, pos, o = {}) {
  const arcs = {}, dir = {}; for (const [a, c, b] of Fsa.arrows(A)) ((arcs[a + '>' + b] ||= { a, b, cs: [] }).cs.push(c));
  const inside = (q, x, y, e) => ((x - pos[q][0]) / (larga(q) + e)) ** 2 + ((y - pos[q][1]) / (RAGGIO + e)) ** 2 < 1, add = (q, t) => (dir[q] ||= []).push(t), far = (q, t) => Math.min(Math.PI, ...(dir[q] || []).map((u) => Math.abs(Math.atan2(Math.sin(t - u), Math.cos(t - u)))));
  for (const k in arcs) {
    const e = arcs[k], { a, b } = e; if (a === b) continue; const [x0, y0] = pos[a], [x, y] = pos[b], L = Math.hypot(x - x0, y - y0) || 1, nx = (y - y0) / L, ny = -(x - x0) / L; let h = o.bend?.[k] ?? (arcs[b + '>' + a] ? 24 : 0);
    if (o.bend?.[k] == null) for (const q in pos) if (q !== a && q !== b) { const u = ((pos[q][0] - x0) * (x - x0) + (pos[q][1] - y0) * (y - y0)) / L / L, d = (pos[q][0] - x0) * nx + (pos[q][1] - y0) * ny; if (u > .08 && u < .92 && Math.abs(d - h) < RAGGIO + 16) h = d > 0 ? Math.min(h, d - RAGGIO - 34) : Math.max(h, d + RAGGIO + 34); }
    const cx = (x0 + x) / 2 + nx * 2 * h, cy = (y0 + y) / 2 + ny * 2 * h, at = (t) => [(1 - t) ** 2 * x0 + 2 * t * (1 - t) * cx + t * t * x, (1 - t) ** 2 * y0 + 2 * t * (1 - t) * cy + t * t * y]; let P = Array.from({ length: 61 }, (_, i) => at(i / 60)); P = P.filter(([u, v], i) => (i > 30 || !inside(a, u, v, 1)) && (i < 30 || !inside(b, u, v, 5)));
    e.pts = P; e.n = [nx, ny]; add(a, Math.atan2(P[Math.min(6, P.length - 1)][1] - y0, P[Math.min(6, P.length - 1)][0] - x0)); add(b, Math.atan2(P.at(-7)?.[1] - y || y0 - y, P.at(-7)?.[0] - x || x0 - x));
  }
  const best = (q, L) => L.map((t, i) => [far(q, t) - i * .12 - ((p) => Object.keys(pos).some((r) => r !== q && Math.hypot(pos[r][0] - p[0], pos[r][1] - p[1]) < 62) || (o.area && (p[0] < o.area[0] || p[0] > o.area[2] || p[1] < o.area[1] || p[1] > o.area[3])) ? 2 : 0)([pos[q][0] + 88 * Math.cos(t), pos[q][1] + 88 * Math.sin(t)]), t]).sort((u, v) => v[0] - u[0])[0][1], G = Math.PI / 180;
  const ini = o.ini ?? (pos[A.q0] ? (far(A.q0, Math.PI) > .6 ? Math.PI : best(A.q0, [180, -135, 135, -90, 90, -45, 45].map((t) => t * G))) : 0); if (pos[A.q0]) add(A.q0, ini);
  for (const k in arcs) { const e = arcs[k]; if (e.a !== e.b) continue; const [x, y] = pos[e.a], t = o.loop?.[e.a] != null ? o.loop[e.a] * G : best(e.a, [-90, 90, -45, 45, 0, 180, -135, 135].map((q) => q * G)), rx = larga(e.a), S = (u) => [x + rx * Math.cos(u), y + RAGGIO * Math.sin(u)], s = .42 * Math.min(1, RAGGIO / rx + .3), [ax, ay] = S(t - s), [bx, by] = S(t + s), r = 92 + (rx - RAGGIO) * Math.abs(Math.cos(t)), C = (u) => [x + r * Math.cos(u), y + r * Math.sin(u)], [px, py] = C(t - .45), [qx, qy] = C(t + .45); add(e.a, t);
    e.pts = Array.from({ length: 41 }, (_, i) => { const u = i / 40, v = 1 - u; return [v ** 3 * ax + 3 * v * v * u * px + 3 * v * u * u * qx + u ** 3 * bx, v ** 3 * ay + 3 * v * v * u * py + 3 * v * u * u * qy + u ** 3 * by]; }).slice(0, -2); e.n = [Math.cos(t), Math.sin(t)]; e.loop = true; }
  const over = (e, [x, y], w) => Object.values(arcs).some((k) => k !== e && k.pts.some(([u, v]) => Math.abs(u - x) < w / 2 + 2 && Math.abs(v - y) < 11));
  const L = []; for (const e of Object.values(arcs)) { const w = e.cs.join(',').length * 12 + 6, m = [.5, .4, .6, .3, .7, .22], hit = ([x, y]) => L.some(([u, v, z]) => Math.abs(u - x) < (w + z) / 2 && Math.abs(v - y) < 24) || Object.keys(pos).some((q) => inside(q, x, y, 12)); let at; for (const strict of [true, false]) for (const t of m) for (const s of e.loop ? [1] : [1, -1]) { const p = e.pts[Math.floor((e.pts.length - 1) * t)], q = [p[0] + e.n[0] * s * ((e.loop ? 11 : 13) + (w / 2 - 9) * Math.abs(e.n[0])), p[1] + e.n[1] * s * 15]; if (!at && !hit(q) && !(strict && over(e, q, w))) at = q; } e.at = at || [e.pts[e.pts.length >> 1][0] + e.n[0] * 14, e.pts[e.pts.length >> 1][1] + e.n[1] * 14]; L.push([...e.at, w]); }
  return { arcs, ini };
}
const linea_ = (P) => 'M' + P.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L');
/* the letters of an arrow, each with its colour, on a dark halo that keeps them readable over the lines */
const lettere = (g, x, y, cs, z = 20) => { const t = T(g, x, y + z * .34, '', z, { class: 'm', 'font-weight': 700, 'paint-order': 'stroke', stroke: '#17203a', 'stroke-width': 6, 'stroke-linejoin': 'round' }); cs.forEach((c, i) => { if (i) el('tspan', { style: 'fill:#8b94ad' }, t, ','); el('tspan', { style: `fill:${INK[c] || '#f3eee2'}` }, t, c); }); return t; };
function punta_(g, P, c, w = 3) { const [x, y] = P.at(-1), [u, v] = P.at(-5) || P[0], a = Math.atan2(y - v, x - u), q = (d, e) => `${(x + d * Math.cos(a) - e * Math.sin(a)).toFixed(1)} ${(y + d * Math.sin(a) + e * Math.cos(a)).toFixed(1)}`; el('path', { d: linea_(P.slice(0, -2)), stroke: c, 'stroke-width': w, fill: 'none' }, g); el('path', { d: `M${q(0, 0)}L${q(-13, 7)}L${q(-13, -7)}Z`, fill: c }, g); }
/* ---- the drawing. automa('m', 'q0: a>q1 ...', {q0: [x, y]}, { hot: states lit up, c: their colour, off: true for a faded one, bend, loop, ini: angles by hand, sotto: {state: text under it}, lato: x, the texts go to the left of the states on the left of x and to the right of the others }) returns the machine that the gestures use ---- */
function automa(id, src, pos, o = {}) {
  const A = Fsa.parse(src, o.sigma), P = pos || posti(A, o.box), B = binari(A, P, o), M_ = { id, A, pos: P, arcs: B.arcs, o };
  obj(id, 0, 0, (g) => {
    if (o.off) g.setAttribute('opacity', .35);
    for (const [k, e] of Object.entries(B.arcs)) { const q = el('g', { id: `${id}-e-${k.replace('>', '-')}` }, g); punta_(q, e.pts, o.arc?.[k] || '#8b94ad', o.arc?.[k] ? 5 : 3); lettere(q, ...e.at, e.cs); }
    if (P[A.q0] && o.start !== false) { const [x, y] = P[A.q0], u = Math.cos(B.ini), v = Math.sin(B.ini), rx = larga(A.q0) + 5, ry = RAGGIO + 5; punta_(g, Array.from({ length: 12 }, (_, i) => [x + u * (rx + 44 * (1 - i / 11)), y + v * (ry + 44 * (1 - i / 11))]), '#f3eee2'); }
    for (const q of A.K) if (P[q]) { const n = el('g', { id: `${id}-n-${q}`, transform: `translate(${P[q][0]} ${P[q][1]})` }, g), hot = o.hot?.includes(q), fin = A.F.includes(q), rx = larga(q), c = hot ? o.c || '#f0c04a' : o.col?.[q] || (fin ? '#7bd88f' : '#c9d1e6'); el('ellipse', { rx, ry: RAGGIO, fill: hot ? (o.c === '#c792ea' ? '#46345c' : '#5a4a1c') : '#1d2740', stroke: o.col?.[q] || c, 'stroke-width': hot || o.col?.[q] ? 5 : 3 }, n); if (fin) el('ellipse', { rx: rx - 6, ry: RAGGIO - 6, fill: 'none', stroke: hot ? c : '#7bd88f', 'stroke-width': 2.5 }, n); rich(n, 0, 6, nomeQ(q), rx > RAGGIO ? 17 : 19, { 'font-weight': 700 }); if (o.sotto?.[q]) T(n, ...(o.lato ? [(P[q][0] < o.lato ? -1 : 1) * (rx + 14), 6] : [0, RAGGIO + 22]), o.sotto[q], 16, { ...(o.lato ? { 'text-anchor': P[q][0] < o.lato ? 'end' : 'start' } : {}), class: 'mu', 'paint-order': 'stroke', stroke: '#17203a', 'stroke-width': 6 }); }
  }, o.parent); return M_;
}
const ridisegna = (M_, o = {}) => automa(M_.id, M_.A, M_.pos, { ...M_.o, ...o }), nodo = (M_, q) => `${M_.id}-n-${q}`;
/* the tape: what was read is faded, the head is under the next letter */
const nastro = (id, x, y, w, i, s = .95, o = {}) => obj(id, x, y, (g) => { const W = 41 * s; if (o.testo) T(g, -(w.length * W) / 2 - 16, 7, o.testo, 17, { 'text-anchor': 'end', class: 'mu' }); if (!w) { tipi(g, '', s); return; } [...w].forEach((c, k) => { const q = el('g', { transform: `translate(${(k - (w.length - 1) / 2) * W} 0)` }, g); tipi(q, c, s, { off: k < i }); }); if (i < w.length) el('path', { d: `M${(i - (w.length - 1) / 2) * W} ${29 * s}l-9 15h18z`, fill: '#f0c04a' }, g); }, o.parent);
/* the train runs along the arrows that leave the states S with the letter c, all of them at the same time */
async function salto(M_, S, c, t = 620) {
  const L = S.flatMap((q) => (M_.A.d[q]?.[c] || []).map((p) => M_.arcs[q + '>' + p])).filter((e) => e?.pts), r = run; if (!ms(t) || !L.length) return wait(t / 2);
  L.forEach((e, i) => obj('tr-' + i, ...e.pts[0], (g) => { el('circle', { r: 12, fill: '#f0c04a', stroke: '#0f1424', 'stroke-width': 3 }, g); T(g, 0, 5, c, 15, { class: 'm ink', 'font-weight': 700 }); g.setAttribute('pointer-events', 'none'); }, top_)); const t0 = clock();
  await new Promise((ok) => { const f = (n) => { if (!alive(r)) return; const k = Math.min(1, (n - t0) / t); L.forEach((e, i) => O['tr-' + i] && put(O['tr-' + i], ...e.pts[Math.round(k * (e.pts.length - 1))])); k < 1 ? tick(f) : ok(); }; tick(f); }); kill(...L.map((_, i) => 'tr-' + i));
}
const tinta = (A, S) => (S.length > 1 || !Fsa.det(A) ? '#c792ea' : '#f0c04a');
/* a run that plays itself: the first complete example of every new thing. Resolves with the last set of states */
async function corri(M_, w, o = {}) {
  let S = [M_.A.q0]; const x = o.x ?? 640, y = o.y ?? 110; for (let i = 0; i <= w.length; i++) { nastro('ns', x, y, w, i); ridisegna(M_, { hot: S, c: tinta(M_.A, S) }); o.step?.(i, S); if (i === w.length) break; await wait(o.t || 520); await salto(M_, S, w[i], o.t || 620); S = Fsa.step(M_.A, S, w[i]); } await wait(300); return S;
}
/* the tree of a computation, down to the level n. A dead branch ends in ∅. In a deterministic automaton it is a path */
const rami = (id, A, w, n, [x, y, W, H]) => obj(id, 0, 0, (g) => {
  const t = Fsa.tree(A, w), dy = H / Math.max(1, w.length), wide = (k, d) => (d >= n || !k.kids.length ? 1 : k.kids.reduce((s, q) => s + wide(q, d + 1), 0)), u = W / wide(t, 0);
  [...w].forEach((c, i) => { if (i < n) lettere(g, x - W / 2 - 34, y + (i + .5) * dy, [c], 22); });
  (function go(k, d, a, b) { const X = (a + b) / 2, Y = y + d * dy; if (d < n) { let at = a; for (const q of k.kids) { const z = wide(q, d + 1) * u, X2 = at + z / 2; line(g, `M${X} ${Y}L${X2} ${Y + dy}`, '#8b94ad', 2.5); go(q, d + 1, at, at + z); at += z; } } const fin = A.F.includes(k.q), last = d === n; if (k.q === '∅') { T(g, X, Y + 7, '∅', 21, { style: 'fill:#ff9d97', 'paint-order': 'stroke', stroke: '#17203a', 'stroke-width': 8 }); return; } el('circle', { cx: X, cy: Y, r: 17, fill: last ? '#46345c' : '#1d2740', stroke: fin ? '#7bd88f' : last ? '#c792ea' : '#c9d1e6', 'stroke-width': fin ? 4 : 2.5 }, g); rich(g, X, Y + 5, nomeQ(k.q), 15, { 'font-weight': 700 }); })(t, 0, x - W / 2, x + W / 2);
});
/* ---- the player drives: after each letter they touch where the automaton goes. In a non deterministic one, all the states, then "sono tutti"; no state is the empty set.
   guida(M, 'abba', { x, y of the tape, tree: [x, y, w, h], vd: false to skip the final question, da: i letters already read }) resolves with the last set ---- */
async function guida(M_, w, o = {}) {
  const { A } = M_, nd = o.nd ?? !Fsa.det(A), all = Fsa.total(A), x = o.x ?? 640, y = o.y ?? 110, W = Fsa.sets(A, w); let S = [A.q0]; const show = (i) => { nastro('ns', x, y, w, i, .95); ridisegna(M_, { hot: S, c: nd ? '#c792ea' : '#f0c04a' }); if (o.tree) rami('rm', A, w, i, o.tree); }; show(0);
  for (let i = o.da || 0; i < w.length; i++) {
    if (i === o.da) S = W[i]; show(i); const c = w[i], N = W[i + 1], got = [], nome = S.length ? S.join(', ') : '∅', dove = (q) => { const f = S.filter((s) => (A.d[s]?.[c] || []).includes(q)); return f; };
    const why = (q) => { const L = S.flatMap((s) => (A.d[s]?.[c] || []).length ? [`da ${s} con ${c} si va in ${A.d[s][c].join(' e in ')}`] : [`da ${s} con ${c} non parte nessuna freccia`]); return `In ${q} non ci arrivi: ${L.join('; ')}.`; };
    if (!nd) { hint(`Sei in ${nome}, leggi ${c}. Tocca lo stato in cui arrivi.`); await ask(nodo(M_, N[0]), Object.fromEntries(A.K.filter((q) => q !== N[0]).map((q) => [nodo(M_, q), why(q)]))); }
    else {
      btn('gu-ok', o.bx ?? 1110, o.by ?? y, 'sono tutti', '#2b5c8a'); hint(`Sei in ${insieme(S)}, leggi ${c}. Tocca tutti gli stati in cui arrivi, poi "sono tutti". Se non arrivi da nessuna parte, premilo subito.`);
      for (;;) {
        const left = N.filter((q) => !got.includes(q)), rest = A.K.filter((q) => !got.includes(q) && !left.includes(q)), ids = [...rest.map((q) => nodo(M_, q)), ...(left.length ? ['gu-ok', ...left.map((q) => nodo(M_, q))] : ['gu-ok'])], k = await tap(...(AUTO ? ids.reverse() : ids));
        if (k === 'gu-ok') { if (!left.length) break; const q = left[0], s = dove(q)[0]; refuse(k, `Ne manca ancora: da ${s} con ${c} si va anche in ${q}.`, true); continue; }
        const q = k.slice(nodo(M_, '').length); if (!left.includes(q)) { refuse(k, why(q), true); continue; } got.push(q); ridisegna(M_, { hot: S, c: '#c792ea', col: Object.fromEntries(got.map((p) => [p, '#f0c04a'])) });
      }
      kill('gu-ok');
    }
    await salto(M_, S, c); S = N; show(i + 1);
  }
  if (o.vd === false) { hint(''); return S; }
  const yes = Fsa.good(A, S), bx = o.vx ?? 640, by = o.vy ?? 660; btn('gu-y', bx - 110, by, 'accettata', '#1f6b3a'); btn('gu-n', bx + 110, by, 'rifiutata', '#a32d2d'); hint('La stringa è finita: conta solo dove ti trovi adesso.');
  const F = A.F.join(', ') || 'nessuno'; await ask(yes ? 'gu-y' : 'gu-n', { [yes ? 'gu-n' : 'gu-y']: nd ? `Sei in ${insieme(S)}. Gli stati finali: ${F}. ${yes ? 'Ce n\'è almeno uno, e basta.' : 'Non ce n\'è nemmeno uno.'}` : `Ti sei fermato in ${S[0]}, che ${yes ? '' : 'non '}è finale. Il resto del percorso non conta.` }); kill('gu-y', 'gu-n'); hint(''); return S;
}
/* ---- a transition table. rows: [{ name, start, final, cells: { a: text } }], hot: [row, letter] ---- */
function tavola(id, x, y, cs, rows, o = {}) {
  const rh = o.rh || 40, w0 = o.w0 || Math.max(90, ...rows.map((r) => larga(r.name) * 2 + 50)), cw = o.cw || Math.max(84, ...rows.flatMap((r) => Object.values(r.cells).map((s) => (s ? larga(s) * 2 + 18 : 0)))), W = w0 + cw * cs.length; return obj(id, x, y, (g) => {
    R(g, 0, 0, W, rh * (rows.length + 1), '#0f1424', { stroke: '#56678f', 'stroke-width': 2.5, rx: 8 }); T(g, w0 / 2, rh * .66, o.name || 'δ', 19, { class: 'm mu' }); cs.forEach((c, j) => lettere(g, w0 + (j + .5) * cw, rh / 2, [c], 20));
    rows.forEach((r, i) => { const Y = rh * (i + 1); line(g, `M0 ${Y}H${W}`, '#3b4a70', 2); sub(`${id}-r-${i}`, g, 0, Y, (q) => { R(q, 2, 2, w0 - 4, rh - 4, r.final ? '#1f3b2c' : '#17203a', { rx: 4 }); if (r.start) T(q, 14, rh * .64, '→', 17, { class: 'mu' }); rich(q, w0 / 2 + (r.start ? 8 : 0), rh * .64, nomeQ(r.name), 18, { 'font-weight': 700, ...(r.final ? { style: 'fill:#7bd88f' } : {}) }); }); cs.forEach((c, j) => sub(`${id}-c-${i}-${c}`, g, w0 + j * cw, Y, (q) => { const h = o.hot?.[0] === i && o.hot[1] === c; R(q, 3, 3, cw - 6, rh - 6, h ? '#5a4a1c' : 'transparent', { rx: 4, ...(h ? { stroke: '#f0c04a', 'stroke-width': 3 } : {}) }); const s = r.cells[c]; if (s) rich(q, cw / 2, rh * .64, nomeQ(s), 18); })); });
  });
}
const righe = (A, known) => A.K.map((q) => ({ name: q, start: q === A.q0, final: A.F.includes(q), cells: Object.fromEntries([...A.sigma].map((c) => [c, !known || known.has(q + c) ? (A.d[q]?.[c] || []).join(',') || (known ? '∅' : '') : ''])) }));
/* the player fills the table, one cell at a time, by touching the arrival on the drawing (or on the chips `sc-` + state when there is no drawing). da: the cells left to the player, the others are written alone. perche(q, c): the reason of a wrong one */
async function riempi(id, x, y, A, on, o = {}) {
  const known = new Set(), mine = o.da || A.K.flatMap((q) => [...A.sigma].map((c) => q + c)); for (const [i, q] of A.K.entries()) for (const c of A.sigma) {
    tavola(id, x, y, [...A.sigma], righe(A, known), { ...o, hot: [i, c] }); if (mine.includes(q + c)) { o.at?.(q, c); hint(o.dico ? o.dico(q, c) : `Sei in ${q} e leggi ${c}: dove vai?`); const p = A.d[q][c][0]; await ask(on(p), Object.fromEntries(A.K.filter((k) => k !== p).map((k) => [on(k), o.perche ? o.perche(q, c, k) : `Da ${q} con ${c} la freccia arriva in ${p}, non in ${k}.`]))); } else await wait(200); known.add(q + c);
  } tavola(id, x, y, [...A.sigma], righe(A), o); hint('');
}
/* ---- the subset construction, built by the player. M is the non deterministic automaton on the stage; the table grows under their hands, a new set is a new row, and the deterministic automaton appears state by state.
   sottoinsiemi(M, { x, y of the table, rh, da: how many cells are left to the player (default all), pos: positions of the new states, bend, loop, fin: false to skip the final states }) resolves with the deterministic automaton ---- */
async function sottoinsiemi(M_, o = {}) {
  const { A } = M_, R_ = Fsa.subsets(A), D = Fsa.determinize(A), cs = [...A.sigma], seen = [R_[0].name], done = {}; let n = 0; const bx = o.bx ?? 1110, by = o.by ?? 110;
  const rows = () => seen.map((s, i) => ({ name: s, start: !i, final: o.fin === false && R_.find((r) => r.name === s).final, cells: Object.fromEntries(cs.map((c) => [c, done[s + c] || ''])) })), wide = { w0: Math.max(...R_.map((r) => larga(r.name) * 2 + 44)), cw: Math.max(...R_.map((r) => larga(r.name) * 2 + 16)) };
  const tab = (hot) => tavola('sb', o.x ?? 60, o.y ?? 330, cs, rows(), { rh: o.rh || 38, name: "δ'", ...wide, hot }), cresce = (fin) => { if (o.pos) automa('dd', { ...D, K: seen, F: fin ? D.F : [], d: Object.fromEntries(seen.map((s) => [s, Object.fromEntries(cs.filter((c) => done[s + c]).map((c) => [c, [done[s + c]]]))])) }, o.pos, { bend: o.bend, loop: o.loop, ini: o.ini }); };
  for (let i = 0; i < seen.length; i++) for (const c of cs) {
    const r = R_.find((q) => q.name === seen[i]), N = r.to[c], got = []; tab([i, c]); ridisegna(M_, { hot: r.S, c: '#c792ea' }); cresce();
    if (n++ < (o.da ?? 1e9)) {
      btn('gu-ok', bx, by, 'scrivi lo stato', '#2b5c8a');
      for (;;) {
        hint(`${r.name}, lettera ${c}. Tocca gli stati in cui si arriva${r.S.length > 1 ? ', da ciascuno: è un\'unione' : ''}. Poi scrivi lo stato. Finora: [${sortQ(A, got).join(',')}]`);
        const left = N.filter((q) => !got.includes(q)), rest = A.K.filter((q) => !N.includes(q)), ids = [...rest.map((q) => nodo(M_, q)), ...(left.length ? ['gu-ok', ...left.map((q) => nodo(M_, q))] : ['gu-ok'])], k = await tap(...(AUTO ? ids.reverse() : ids));
        if (k === 'gu-ok') { if (!left.length) break; const s = r.S.find((p) => (A.d[p]?.[c] || []).includes(left[0])); refuse(k, `Non è tutta l'unione: da ${s} con ${c} si arriva anche in ${left[0]}.`, true); continue; }
        const q = k.slice(nodo(M_, '').length); if (!N.includes(q)) { refuse(k, `In ${q} non ci si arriva: ${r.S.length ? r.S.map((s) => `da ${s} con ${c} ${(A.d[s]?.[c] || []).length ? `si va in ${A.d[s][c].join(' e ')}` : 'da nessuna parte'}`).join('; ') : 'dall\'insieme vuoto non parte niente'}.`, true); await wait(900); continue; } got.push(q); ridisegna(M_, { hot: r.S, c: '#c792ea', col: Object.fromEntries(got.map((p) => [p, '#f0c04a'])) });
      }
      kill('gu-ok');
    } else await wait(220);
    const s = Fsa.name(N); done[r.name + c] = s; const nuovo = !seen.includes(s); if (nuovo) { seen.push(s); hint(`${s} non c'era ancora: è uno stato nuovo, e gli serve una riga.`); } tab(); cresce(); if (nuovo) await wait(700);
  }
  ridisegna(M_, { hot: [] }); tab(); if (o.fin === false) { cresce(true); return D; }
  hint(`Gli stati finali del nuovo automa: quelli che contengono almeno uno fra ${A.F.join(', ')}. Sono ${D.F.length}. Tocca le righe.`); await tutti(D.F.map((s) => 'sb-r-' + seen.indexOf(s)), Object.fromEntries(seen.filter((s) => !D.F.includes(s)).map((s) => ['sb-r-' + seen.indexOf(s), s === '[]' ? 'L\'insieme vuoto non contiene niente, quindi nessuno stato finale: è il pozzo.' : `${s} non contiene ${A.F.join(' né ')}.`])), (i) => flash(i, true));
  o.fin = false; tavola('sb', o.x ?? 60, o.y ?? 330, cs, rows(), { rh: o.rh || 38, name: "δ'", ...wide }); cresce(true); hint(''); return D;
}
const sortQ = (A, L) => [...L].sort((a, b) => A.K.indexOf(a) - A.K.indexOf(b));
/* ---- the player draws an automaton, any right one, and the machine compares it exactly with the target: the two are run together on all their pairs of states. A wrong one is answered with the shortest string that proves it, running on the player's own drawing.
   E: { t: text, sigma, target: expression, grammar or automaton (default: auto), auto: a right answer, det: true when it must be deterministic and total, start: an automaton already on the board, solo: true when only the final states are missing, nomi: names of the new states, pos: positions of auto, bad: a wrong one (default: auto with the final states swapped), aiuti: [...], check: (A) => '' or why it does not do }
   Tools: a letter (drag from a state to another one, touch a state for a loop, drop on the empty board for a new state), final, move, rubber. Resolves with the drawing. ---- */
function disegna(E, o = {}) {
  const r = run, box_ = o.box || [40, 150, 1240, 528], [x0, y0, x1, y1] = box_, sg = [...E.sigma], S0 = E.start ? Fsa.parse(E.start, E.sigma) : null, sol = Fsa.parse(E.auto, E.sigma), solP = E.pos || posti(sol, [x0 + 90, y0 + 75, x1 - 90, y1 - 50]), target = E.target || sol, ty = y1 + 36, area = [x0 + 12, y0 + 12, x1 - 12, y1 - 12];
  let D, P, tool = E.solo ? 'F' : sg[0], from = null, p0 = null, moved = false, busy = false, miss = 0, last = null, again = false, premi; const helps = E.aiuti || [];
  const reset = () => { D = S0 ? { ...S0, K: [...S0.K], F: [...S0.F], d: structuredClone(S0.d) } : { K: [], F: [], d: {}, q0: null, sigma: E.sigma }; P = S0 ? Object.fromEntries(S0.K.map((q) => [q, [...solP[q]]])) : {}; }; reset();
  const nome = () => (E.nomi || []).find((q) => !D.K.includes(q)) || Array.from({ length: 40 }, (_, i) => 'q' + i).find((q) => !D.K.includes(q)), stato = (x, y, q = nome()) => { D.K.push(q); D.d[q] = {}; P[q] = [Math.max(x0 + 45, Math.min(x1 - 45, x)), Math.max(y0 + 34, Math.min(y1 - 34, y))]; D.q0 ||= q; return q; };
  const lega = (a, b, c) => { for (const k of c === '*' ? sg : [c]) D.d[a][k] = sortQ(D, [...new Set([...(D.d[a][k] || []), b])]); }, togli = (q) => { D.K = D.K.filter((k) => k !== q); D.F = D.F.filter((k) => k !== q); delete D.d[q]; delete P[q]; for (const k of D.K) for (const c in D.d[k]) { D.d[k][c] = D.d[k][c].filter((p) => p !== q); if (!D.d[k][c].length) delete D.d[k][c]; } if (D.q0 === q) D.q0 = D.K[0] || null; };
  const TOOLS = [...(E.solo ? [] : [...sg.map((c) => [c, c, INK[c]]), ...(sg.length > 1 ? [['*', sg.join(','), '#c9d1e6']] : [])]), ['F', 'finale', '#7bd88f'], ...(E.solo ? [] : [['M', 'sposta', '#c9d1e6'], ['X', 'gomma', '#ff9d97']])], fine = [['dg-x', 'da capo', '#4a5573'], ...(E.det && !E.solo && E.pozzo ? [['dg-p', 'il resto al pozzo', '#6b4a1c']] : []), ['dg-ok', 'prova', '#2b5c8a']];
  const bottoni = () => { const all = [...TOOLS.map(([k, s, c]) => ['dg-t-' + k, s, c, k]), ...fine], W = all.map(([, s]) => Math.max(52, s.length * 9.4 + 28)), tot = W.reduce((a, b) => a + b + 12, -12); let x = 640 - tot / 2; all.forEach(([id, s, c, k], i) => { const w = W[i]; obj(id, x + w / 2, ty, (g) => { const on = k && k === tool; if (k) { R(g, -w / 2, -22, w, 44, on ? '#f0c04a' : '#0f1424', { stroke: on ? '#f3eee2' : c, 'stroke-width': 3, rx: 9 }); T(g, 0, 7, s, k.length === 1 && sg.includes(k) ? 22 : 17, { class: k === '*' || sg.includes(k) ? 'm' : '', 'font-weight': 700, style: `fill:${on ? '#2b2418' : c}` }); } else { R(g, -w / 2, -22, w, 44, c, { rx: 9 }); T(g, 0, 6, s, 17, { 'font-weight': 600 }); } g.classList.add('tap'); g.onclick = () => premi(id); }); x += w + 12; }); };
  const vuoto = () => !D.K.length && obj('dg-v', 640, (y0 + y1) / 2, (g) => T(g, 0, 6, 'Tocca qui per mettere il primo stato: sarà quello iniziale.', 19, { class: 'mu' }));
  const paint = (hot = [], c) => { kill('dg-v'); automa('dg', { ...D, q0: D.q0 }, P, { hot, c, area }); vuoto(); O['dg-b'].parentNode.appendChild(O['dg-b']); };
  obj('dg-f', 0, 0, (g) => R(g, x0, y0, x1 - x0, y1 - y0, '#131b30', { stroke: '#56678f', 'stroke-width': 2.5, 'stroke-dasharray': '8 6', rx: 12 })); obj('dg-b', 0, 0, (g) => R(g, x0, y0, x1 - x0, y1 - y0, 'transparent', { rx: 12 })); bottoni(); paint();
  const sotto = (x, y, e = 9) => D.K.filter((q) => ((x - P[q][0]) / (larga(q) + e)) ** 2 + ((y - P[q][1]) / (RAGGIO + e)) ** 2 < 1).sort((a, b) => Math.hypot(x - P[a][0], y - P[a][1]) - Math.hypot(x - P[b][0], y - P[b][1]))[0];
  const freccia = (x, y) => Object.entries(binari(D, P, { area }).arcs).map(([k, e]) => [k, Math.min(Math.hypot(x - e.at[0], y - e.at[1]) - 10, ...e.pts.map(([u, v]) => Math.hypot(x - u, y - v)))]).filter((q) => q[1] < 16).sort((a, b) => a[1] - b[1])[0]?.[0];
  const AIUTO = E.solo ? 'Tocca gli stati che devono essere finali, poi prova.' : `Scegli una lettera, poi trascina da uno stato all'altro. Tocca uno stato: cappio. Lascia la freccia sul vuoto: stato nuovo. Tasti: ${sg.join(' ')}, F finale, M sposta, X gomma, Invio prova.`;
  const pulisci = () => { kill('cx', 'ns'); if (O.dg) paint(); };
  return new Promise((ok) => {
    const off = () => { window.removeEventListener('keydown', tasti); const b = O['dg-b']; if (b) b.onpointerdown = b.onpointermove = b.onpointerup = b.onpointercancel = null; };
    const aspetta = () => { if (auto()) return ops(sol, solP, true); const flip = E.bad ? Fsa.parse(E.bad, E.sigma) : { ...sol, F: sol.K.filter((q) => !sol.F.includes(q)) }, w = again ? sol : flip, inS = (a, c, b) => S0 && (S0.d[a]?.[c] || []).includes(b), pw = { ...(E.bad ? posti(w, [x0 + 90, y0 + 75, x1 - 90, y1 - 50]) : solP), ...(S0 ? solP : {}) }; want({ k: 'sketch', id: 'dg-ok', again, K: w.K.filter((q) => !S0?.K.includes(q)).map((q) => pw[q]), from: Object.fromEntries(w.K.map((q) => [q, pw[q]])), arrows: Fsa.arrows(w).filter(([a, c, b]) => !inS(a, c, b)), F: S0 ? [...w.F.filter((q) => !S0.F.includes(q)), ...S0.F.filter((q) => !w.F.includes(q))] : w.F }); };
    const ops = (A, Q_, go_) => { reset(); for (const q of A.K) if (!D.K.includes(q)) { D.K.push(q); D.d[q] = {}; P[q] = Q_[q]; } D.q0 = A.q0; D.d = structuredClone(A.d); D.F = [...A.F]; paint(); if (go_) prova_(); };
    const no = (why) => { const k = JSON.stringify([D.K, D.d, D.F]); if (k !== last) { last = k; slip(why, `${E.t}.`); if (++miss % 2 === 0) { const n = miss / 2 - 1; if (n < helps.length) aiuto(helps[n]); else if (n === helps.length) soluzione(); } } if (AUTO) throw Error(`disegna ${E.t}: ${why}`); hint(why, true); };
    const aiuto = (s) => obj('ai', 640, ty + 106, (g) => { const L = wrap(s, 118), W = Math.max(...L.map((q) => q.length)) * 8.7 + 50, h = L.length * 23 + 16; R(g, -W / 2, -h / 2, W, h, '#2b2a18', { stroke: '#f0c04a', 'stroke-width': 2.5, rx: 10 }); L.forEach((q, i) => T(g, 0, (i - (L.length - 1) / 2) * 23 + 6, q, 17)); });
    const soluzione = () => { obj('sol', 0, 0, (g) => { R(g, x0, y0, x1 - x0, y1 - y0, '#1d2318', { stroke: '#f0c04a', 'stroke-width': 4, rx: 12 }); T(g, 640, y0 + 30, 'Un automa che va bene. Guardalo, di\' che cosa ricorda ogni stato, poi tocca e rifallo.', 18, { 'font-weight': 600 }); g.classList.add('tap'); g.onclick = () => kill('sol', 'so-m'); }, top_); automa('so-m', sol, solP, { parent: top_, area: [area[0], y0 + 50, area[2], area[3]] }); O['so-m'].setAttribute('pointer-events', 'none'); };
    const prova_ = async () => {
      if (busy) return; kill('cx', 'ns', 'sol', 'so-m'); from = null; let why = ''; const A = { ...D, sigma: E.sigma };
      if (!A.K.length) why = 'Il piano è vuoto: tocca per mettere il primo stato.'; else if (E.det && Fsa.twins(A).length) { const [q, c] = Fsa.twins(A)[0]; why = `Non è deterministico: da ${q} escono due frecce con ${c}. Con la stessa lettera si deve andare in un posto solo.`; } else if (E.det && Fsa.holes(A).length) { const [q, c] = Fsa.holes(A)[0]; why = `δ è una funzione totale: manca la freccia di ${q} con ${c}. Se da lì non si può più rimediare, serve un pozzo.`; } else why = E.check?.(A) || '';
      if (why) { no(why); again = true; aspetta(); return; }
      const d = Fsa.diff(target, A, E.sigma); if (!d || (E.anche || []).some((t) => !Fsa.diff(t, A, E.sigma))) { off(); kill('ai', 'cx', 'ns', 'dg-b', 'dg-f', ...TOOLS.map(([k]) => 'dg-t-' + k), ...fine.map((q) => q[0])); paint_(A); hint(''); log.push('disegna ' + E.t); if (alive(r)) ok({ A, P }); return; }
      const w = Lang.show(d.w), S = Fsa.sets(A, d.w).at(-1); no(d.lack ? `Ne manca una: "${w}" sta nel linguaggio, e il tuo automa la rifiuta. ${S.length ? `Finisce in ${S.join(', ')}.` : 'Resta senza nessuno stato.'}` : `Ce n'è una di troppo: il tuo automa accetta "${w}", che nel linguaggio non sta. Finisce in ${S.filter((q) => A.F.includes(q)).join(', ')}.`);
      const M_ = { id: 'dg', A, pos: P, arcs: binari(A, P, { area }).arcs, o: {} }; obj('cx', 640, ty + 52, (g) => { const n = Math.max(1, d.w.length) * 33, t = d.lack ? 'rifiutata, e non deve:' : 'accettata, e non deve:', W = t.length * 9 + n + 60; R(g, -W / 2, -25, W, 50, '#3a1a20', { stroke: '#ff5f56', 'stroke-width': 3, rx: 10 }); T(g, -W / 2 + 18, 6, t, 17, { 'text-anchor': 'start', 'font-weight': 600 }); tipi(el('g', { transform: `translate(${W / 2 - n / 2 - 20} 0)` }, g), d.w, .74); });
      busy = true; let Q_ = [A.q0]; for (const c of d.w) { paint(Q_, tinta(A, Q_)); await wait(260); await salto(M_, Q_, c, d.w.length > 5 ? 300 : 480); Q_ = Fsa.step(A, Q_, c); } paint(Q_, tinta(A, Q_)); await wait(250); busy = false; again = true; aspetta();
    };
    const paint_ = (A) => { kill('dg-v'); automa('dg', A, P, { area }); };
    premi = (id) => { if (!alive(r) || busy) return; const k = id.slice(5); if (id === 'dg-ok') return prova_(); pulisci(); if (id === 'dg-x') { reset(); paint(); return; } if (id === 'dg-p') { const h = Fsa.holes(D); if (!D.K.length || !h.length) { hint('Non manca nessuna freccia: il pozzo non serve.', true); return; } let q = Fsa.sinks(D).find((s) => !D.F.includes(s) && s !== D.q0 && Object.values(D.d[s]).flat().every((p) => p === s)); if (!q) { const C = []; for (let x = x0 + 70; x < x1 - 50; x += 60) for (let y = y0 + 60; y < y1 - 40; y += 50) C.push([x, y, Math.min(...D.K.map((s) => Math.hypot(P[s][0] - x, P[s][1] - y)), 170) + y / 50]); const [x, y] = C.sort((a, b) => b[2] - a[2])[0]; q = stato(x, y, D.K.includes('qp') ? nome() : 'qp'); } for (const [s, c] of Fsa.holes(D)) lega(s, q, c); paint(); return; } tool = k; bottoni(); };
    const tasti = (e) => { if (!alive(r)) return off(); if (e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key, t = sg.includes(k) ? k : { f: 'F', m: 'M', x: 'X' }[k]; if (k === 'Enter') { e.preventDefault(); if (!e.repeat) prova_(); } else if (t && TOOLS.some((q) => q[0] === t)) { e.preventDefault(); premi('dg-t-' + t); } };
    const b = O['dg-b']; b.onpointerdown = (e) => { if (busy || O.sol) return; const p = pt(e); grabTo(b, e); pulisci(); p0 = [p.x, p.y]; moved = false; from = sotto(p.x, p.y) || null; };
    b.onpointermove = (e) => { if (!p0) return; const p = pt(e); if (!moved && Math.hypot(p.x - p0[0], p.y - p0[1]) < 14) return; moved = true; if (from && tool === 'M') { P[from] = [Math.max(x0 + 45, Math.min(x1 - 45, p.x)), Math.max(y0 + 34, Math.min(y1 - 34, p.y))]; paint(); } else if (from && !'FX'.includes(tool)) obj('arrow', 0, 0, (g) => { punta(g, ...P[from], p.x, p.y, '#f0c04a', 5); g.setAttribute('pointer-events', 'none'); }, top_); };
    b.onpointercancel = () => { p0 = from = null; kill('arrow'); };
    b.onpointerup = (e) => {
      if (!p0) return; const p = pt(e), a = from, z = sotto(p.x, p.y); p0 = from = null; kill('arrow'); hint(AIUTO);
      if (tool === 'M') return; if (tool === 'F') { if (z) { D.F = D.F.includes(z) ? D.F.filter((q) => q !== z) : [...D.F, z]; paint(); } else if (!E.solo && !moved) { stato(p.x, p.y); paint(); } return; }
      if (tool === 'X') { if (z) togli(z); else { const k = freccia(p.x, p.y); if (k) { const [u, v] = k.split('>'); for (const c in D.d[u]) { D.d[u][c] = D.d[u][c].filter((q) => q !== v); if (!D.d[u][c].length) delete D.d[u][c]; } } } paint(); return; }
      if (!a) { if (moved) return; if (D.K.some((q) => Math.hypot(P[q][0] - p.x, P[q][1] - p.y) < 72)) { hint('Troppo vicino a un altro stato: lascia un po\' di spazio per le frecce.', true); return; } stato(p.x, p.y); paint(); return; }
      if (z) lega(a, z, tool); else { if (D.K.some((q) => Math.hypot(P[q][0] - p.x, P[q][1] - p.y) < 72)) return; lega(a, stato(p.x, p.y), tool); } paint();
    };
    hint(AIUTO); document.activeElement?.blur?.(); window.addEventListener('keydown', tasti); aspetta();
  });
}
const disegnaOff = () => via(/^(dg|dg-.*|cx|ai|ns|sol|so-m|gt)$/);
