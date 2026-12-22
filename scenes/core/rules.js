/* Grammars on the stage, for every scene of the course: a terminal is a lead type, a brick that stays; a non terminal is a scaffold, violet and dashed, that must be gone at the end.
   Two gestures. deriva(): the player builds a derivation, one production and one place at a time, with real dead ends. grammatica(): the player writes a grammar, any one that is right, and a wrong one is answered with the shortest string that proves it.
   Everything is judged by core/grammar.js. Loaded after house.js and grammar.js. */
const NT = '#c792ea', TEST = AUTO || location.pathname.includes('__drive');
/* a sentential form, centred: bricks and scaffolds. fresh: [from, how many] are the symbols just written; range: [from, how many] is framed */
function forma(g, f, N, s = 1, o = {}) {
  if (!f.length) { tipi(g, '', s); return 38 * s; } const W = 42 * s, H = 52 * s, X = (i) => (i - (f.length - 1) / 2) * W;
  f.forEach((c, i) => {
    const x = X(i); if (!N(c)) { R(g, x - 19 * s, -H / 2, 38 * s, H, '#f4ecd8', { stroke: INK[c] || '#8b94ad', 'stroke-width': 3, rx: 5 }); T(g, x, 9 * s, c, 26 * s, { class: 'm', 'font-weight': 700, style: 'fill:#2b2418' }); }
    else { R(g, x - 19 * s, -H / 2, 38 * s, H, '#2a2146', { stroke: NT, 'stroke-width': 3, 'stroke-dasharray': '6 4', rx: 3 }); line_(g, `M${x - 17 * s} ${H / 2 - 3}L${x + 17 * s} ${-H / 2 + 3}`, '#c792ea38', 3); T(g, x, 9 * s, c, (c.length > 2 ? 17 : c.length > 1 ? 21 : 26) * s, { class: 'm', 'font-weight': 700, style: `fill:${NT}` }); }
    if (o.fresh && i >= o.fresh[0] && i < o.fresh[0] + o.fresh[1]) R(g, x - 17 * s, H / 2 + 6, 34 * s, 5, '#f0c04a', { rx: 2 });
  });
  return f.length * W;
}
const frase = (id, x, y, f, G, s = 1, o = {}) => obj(id, x, y, (g) => { forma(g, typeof f === 'string' ? Gram.tok(f) : f, G?.N || Gram.isN, s, o); if (o.under) T(g, 0, 26 * s + 26, o.under, 17, { class: 'mu' }); if (o.pop) g.classList.add('pop'); });
/* S ⇒ aSb ⇒ ab, with the number of the production over every arrow; as many rows as it takes, the last ones if they are too many */
function traccia(id, x, y, S, H, o = {}) {
  const P = [Gram.show([S]), ...H.map((h) => `⇒^{${h.n + 1}} ${Gram.show(h.f)}`)], L = [[]]; let n = 0; for (const p of P) { const w = plain(p).length + 1; if (n + w > (o.cols || 76)) { L.push([]); n = 0; } L.at(-1).push(p); n += w; } const V = L.slice(-(o.rows || 3)), z = o.size || 19;
  return obj(id, x, y, (g) => V.forEach((q, i) => rich(g, 0, i * z * 1.75, (i === 0 && L.length > V.length ? '... ' : '') + q.join(' '), z, { style: `fill:${o.c || '#f3eee2'}` })));
}
/* the tree of a derivation, inside the box x, y, w, h (top left corner) */
function albero(id, x, y, w, h, G, H, o = {}) {
  const top = Gram.tree(G, H), deep = (t) => 1 + Math.max(0, ...(t.kids || []).map(deep)), count = (t) => (t.kids ? t.kids.reduce((s, k) => s + count(k), 0) : 1), D = Math.max(deep(top), o.deep || 1), n = Math.max(count(top), o.leaves || 1), dy = Math.min(62, h / D), dx = Math.min(64, w / n), r = Math.min(18, dx * .44, dy * .36);
  return obj(id, x + w / 2, y, (g) => { let leaf = -(count(top) - 1) / 2; const E = el('g', {}, g), draw = (t, d) => { const K = (t.kids || []).map((k) => draw(k, d + 1)), px = K.length ? (K[0] + K.at(-1)) / 2 : leaf++ * dx, py = 20 + d * dy; K.forEach((q) => line_(E, `M${px} ${py}L${q} ${py + dy}`, '#8b94ad', 2.5)); const nt = G.N(t.x), c = nt ? NT : INK[t.x] || '#a5aec6'; el('circle', { cx: px, cy: py, r, fill: nt ? '#2a2146' : '#f4ecd8', stroke: c, 'stroke-width': 2.5, ...(nt && !t.kids ? { 'stroke-dasharray': '4 3' } : {}) }, g); T(g, px, py + r * .38, t.x, r * 1.15, { class: 'm', 'font-weight': 700, style: `fill:${nt ? NT : '#2b2418'}` }); return px; }; draw(top, 0); });
}
/* one of several things, without a frame around each: they are many, and the choice is the exercise. right is what the tests take */
function scegli(ids, right) {
  const r = run; return new Promise((ok) => {
    const end = (i) => { ids.forEach((k) => { if (!O[k]) return; O[k].onclick = null; O[k].classList.remove('tap'); }); log.push('scegli ' + i); if (alive(r)) ok(i); };
    if (auto()) return end(right || ids[0]); ids.forEach((i) => { const n = node(i); n.classList.add('tap'); n.onclick = () => end(i); }); want({ k: 'tap', id: right || ids[0] });
  });
}
/* the productions as cards, numbered, in rows centred on x */
function carte(P, x, y, o = {}) {
  const z = o.size || 20, C = P.map((p, n) => { const t = `${Gram.show(p[0])}→${Gram.show(p[1])}`; return { n, t, w: t.length * z * .61 + 62 }; }), rows = [[]]; let u = 0; for (const c of C) { if (u + c.w > (o.w || 1190)) { rows.push([]); u = 0; } rows.at(-1).push(c); u += c.w + 12; }
  rows.forEach((r, j) => { let q = x - r.reduce((s, c) => s + c.w + 12, -12) / 2; for (const c of r) { const cx = q + c.w / 2; q += c.w + 12; obj((o.pre || 'pr-') + c.n, cx, y + j * (o.step || 58), (g) => { R(g, -c.w / 2, -23, c.w, 46, '#1d2740', { stroke: o.c || '#56678f', 'stroke-width': 2.5, rx: 8 }); el('circle', { cx: -c.w / 2 + 21, cy: 0, r: 13, fill: '#f0c04a' }, g); T(g, -c.w / 2 + 21, 5, String(c.n + 1), 14, { 'font-weight': 700, style: 'fill:#2b2418' }); T(g, 14, z * .36, c.t, z, { class: 'm', 'font-weight': 600 }); }); } });
  return rows.length;
}
/* ---- the building site: a derivation made by hand. The player touches a production, then the place, when there is more than one. Nothing that the grammar allows is forbidden: a wrong road is walked, and one goes back.
   deriva({ g: the grammar, S, fissi, goal: the string to reach, or (form, history) => true, start: form, y, cy: where the form and the cards are, tree: [x, y, w, h, leaves, deep], morta: true when the goal is a dead end, route: [[production, place], ...] for the tests, free: true to skip the deliberate mistake of the tests })
   resolves with { f, H, G }. ---- */
async function deriva(o) {
  const G = Gram.parse(o.g, o), S = o.start ? Gram.tok(o.start) : [G.S], y = o.y || 330, cy = o.cy || 520, x = o.x || 640, H = [], back = 'dv-u', cards = G.P.map((_, n) => 'pr-' + n), grows = G.P.every(([l, r]) => l.length <= r.length), str = typeof o.goal === 'string' ? Gram.tok(o.goal || 'ε') : null; let f = S, sel = -1, fresh = null, miss = 0, probe = o.free ? 2 : 0;
  const bloccata = () => { const seen = new Set(), q = [{ f: S, w: [] }]; for (const { f, w } of q) { if (Gram.dead(G, f)) return w; for (const s of Gram.steps(G, f)) { const k = s.f.join(' '); if (!seen.has(k)) { seen.add(k); q.push({ f: s.f, w: [...w, [s.n, s.i]] }); } } } };
  const route = !TEST ? [] : o.route || (o.morta ? bloccata() : 0) || Gram.derive(G, o.goal, { from: S, slack: o.slack, cap: 200000 })?.map((s) => [s.n, s.i]); if (!route) throw Error('deriva: no way to ' + o.goal);
  const win = () => (str ? f.join(' ') === str.join(' ') && Gram.end(G, f) : o.morta ? Gram.dead(G, f) : o.goal(f, H)), rows = carte(G.P, 640, cy);
  const draw = () => {
    via(/^(pl-|dv-)/); const s = Math.min(1.1, 1120 / (f.length * 42)); frase('dv-f', x, y, f, G, s, { fresh }); traccia("dv-t", x, o.ty || 96, S.length > 1 ? Gram.show(S) : S[0], H, { rows: o.rows || 3, cols: o.cols, size: o.size }); if (o.tree) albero('dv-a', ...o.tree.slice(0, 4), G, H, { leaves: o.tree[4], deep: o.tree[5] });
    if (sel >= 0) { const n = G.P[sel][0].length; Gram.at(f, G.P[sel][0]).forEach((i) => obj('pl-' + i, x + (i + (n - 1) / 2 - (f.length - 1) / 2) * 42 * s, y, (g) => { R(g, -n * 21 * s, -34 * s, n * 42 * s, 68 * s, '#f0c04a30', { stroke: '#f0c04a', 'stroke-width': 4, rx: 8, class: 'halo' }); })); }
    const by = cy + rows * 58 + 10; if (H.length) btn(back, o.bx || 640 - (miss > 1 ? 120 : 0), o.by || by, 'indietro di un passo', '#3b4a70'); if (miss > 1 && str) btn('dv-h', (o.bx || 640 - 120) + 240, o.by || by, 'un indizio', '#6b5317');
  };
  draw(); if (!$('hint').textContent) hint(o.help || 'Tocca una produzione. Se la sua sinistra compare in più punti, tocca anche il punto.');
  const slipped = (why) => { miss++; draw(); hint(why, true); slip(why); };
  for (;;) {
    const [rn, ri] = route[H.length] || [0, 0], spots = sel < 0 ? [] : Gram.at(f, G.P[sel][0]).map((i) => 'pl-' + i), none = G.P.findIndex(([l]) => !Gram.at(f, l).length); let right = sel === rn ? 'pl-' + ri : 'pr-' + rn;
    if (TEST && !AUTO && probe === 0 && none >= 0) { right = 'pr-' + none; probe = 1; } else if (TEST && !AUTO && probe === 1 && H.length === 2 && route.length > 2 && sel < 0) { right = back; probe = 2; }   // the tests also touch a production that cannot be used, and go back once
    const i = await scegli([...cards, ...spots, ...[back, 'dv-h'].filter((k) => O[k])], right);
    if (i === back) { H.pop(); f = H.at(-1)?.f || S; sel = -1; fresh = null; draw(); hint('Un passo indietro. In una derivazione si può sempre cambiare strada.'); continue; }
    if (i === 'dv-h') { const D = Gram.derive(G, o.goal, { from: f, cap: 25000 }); hint(D ? `Da qui: la ${D[0].n + 1}, su ${Gram.show(G.P[D[0].n][0])}${Gram.at(f, G.P[D[0].n][0]).length > 1 ? `, nel punto numero ${Gram.at(f, G.P[D[0].n][0]).indexOf(D[0].i) + 1} da sinistra` : ''}.` : `Da ${Gram.show(f)} non si arriva più a ${o.goal}: torna indietro.`); continue; }
    let k = i.startsWith('pl-') ? +i.slice(3) : -1; if (k < 0) {
      sel = +i.slice(3); const l = G.P[sel][0], P = Gram.at(f, l); if (!P.length) { const near = l.length > 1 && l.some((c) => G.N(c) && f.includes(c)); sel = -1; draw(); refuse(i, near ? `Nella forma di frase non c'è ${Gram.show(l)}, tutta di seguito: manca il contesto.` : `Nella forma di frase non c'è ${Gram.show(l)}: si riscrive solo ciò che c'è.`, true); continue; }
      if (P.length > 1) { draw(); hint(`${Gram.show(l)} compare ${P.length} volte. Tocca quella da riscrivere: una sola per passo.`); continue; } k = P[0];
    }
    const n = sel; f = Gram.put(f, k, G.P[n]); H.push({ n, i: k, f }); fresh = [k, G.P[n][1].length]; sel = -1; draw(); o.step?.(f, H); await wait(260); if (win()) break; hint(`Passo ${H.length}: ${Gram.show(G.P[n][0])} riscritta con la ${n + 1}.`);
    if (Gram.end(G, f)) slipped(`È uscita ${Gram.show(f)}: soli terminali, quindi finita. ${str ? `Non è ${o.goal}: torna indietro.` : 'Torna indietro, e cambia strada.'}`);
    else if (Gram.dead(G, f)) slipped(`Strada morta: in ${Gram.show(f)} restano non terminali, e nessuna produzione si può usare. Torna indietro.`);
    else if (str && grows && f.length > str.length) slipped(`${Gram.show(f)} ha ${f.length} simboli, ${o.goal} ne ha ${str.length}. E qui non ci si accorcia mai: torna indietro.`);
    else if (f.length > 22) slipped('Così cresce e basta. Torna indietro, e chiudi qualcosa.');
  }
  via(/^(dv-[uh]|pl-)/); cards.forEach((c) => O[c].setAttribute('opacity', .45)); hint(''); return { f, H, G };
}
const derivaOff = () => via(/^(dv-|pr-|pl-)/);

/* ---- the drawing board: the player writes a grammar, one row for each left side. Any right one is accepted; a wrong one gets the shortest string that is missing or that is too much, and in the second case its derivation in that very grammar.
   grammatica('id', x, y, w, E): x is the middle, y the top. E is an exercise of the model: sigma, S, fissi, tipo, target, anche, k, start, map, senzaEps, auto, bad, aiuti. One more help every two different misses, the last one is an answer.
   Resolves with { src, esito }: esito says how far the comparison went. ---- */
function grammatica(id, x, y, w, E) {
  const r = run, conE = !E.sigma.includes('e'), S = E.S || 'S', opts = { S, fissi: E.fissi, ...(E.senzaEps ? { no: /ε/, perche: 'Qui niente ε-produzioni: è la richiesta.' } : {}) }, helps = [...(E.aiuti || []), `Una risposta è: ${E.auto.replace(/\n/g, ',  ')}. Scrivila, e di' a voce che cosa fa ogni pezzo.`]; let L = E.start ? E.start.split('\n') : [''], at = L.length - 1, miss = 0, last = null;
  if (E.start) { L.push(''); at++; }
  const draw = (on) => { const RH = Math.min(40, 340 / Math.max(3, L.length)); obj(id, x, y, (g) => {
    const h = Math.max(L.length, 3) * RH + 16; R(g, -w / 2, 0, w, h, '#0f1424', { stroke: on ? '#f0c04a' : COLOR.ok, 'stroke-width': 4, rx: 10 });
    L.forEach((s, i) => { const q = el('g', { 'data-row': i }, g), yy = 8 + i * RH; R(q, -w / 2 + 6, yy, w - 12, RH - 2, on && i === at ? '#1d2740' : 'transparent', { rx: 6 }); T(q, -w / 2 + 28, yy + RH * .5 + 6, String(i + 1), 14, { class: 'mu' }); const t = T(q, -w / 2 + 50, yy + RH * .5 + 7, '', s.length > w / 15 ? 17 : 22, { 'text-anchor': 'start', class: 'm', 'xml:space': 'preserve' }); for (const c of s.match(/[A-Z][₀']*|→|\||[^A-Z→|]+/gu) || []) el('tspan', { style: `fill:${/^[A-Z]/.test(c) && !(E.fissi || '').includes(c[0]) ? NT : /[→|]/.test(c) ? '#8b94ad' : '#f3eee2'}` }, t, c); if (on && i === at) el('tspan', { class: 'caret' }, t, '▏'); });
    if (on && L.length === 1 && !L[0]) T(g, w / 2 - 18, 35, `si parte da ${S}`, 16, { 'text-anchor': 'end', class: 'mu' });
  }); if (on) btn(id + '-b', x + w / 2 + 76, y + 34, 'prova', '#2b5c8a').classList.add('tap'); };
  const box_ = (d, G) => obj('cx', E.cx?.[0] ?? x, E.cx?.[1] ?? 585, (g) => {
    const D = !d.lack && Gram.derive(G, d.w, { cap: 20000 }), t = d.lack ? 'non esce, e dovrebbe:' : 'esce, e non deve:', n = Math.max(1, d.w.length) * 33, tr = D ? plain(`${S}${D.map((q) => ` ⇒ ${Gram.show(q.f)}`).join('')}`) : '', W = Math.min(1210, Math.max(t.length * 9 + n + 70, tr.length * 9.7 + 40)), h = D ? 92 : 64, y0 = D ? -14 : 0; R(g, -W / 2, -h / 2, W, h, '#3a1a20', { stroke: '#ff5f56', 'stroke-width': 3, rx: 10 });
    const u = t.length * 9 + 20 + n; T(g, -u / 2, y0 + 6, t, 17, { 'text-anchor': 'start', 'font-weight': 600 }); tipi(el('g', { transform: `translate(${u / 2 - n / 2} ${y0})` }, g), d.w, .78); if (D) T(g, 0, 34, tr, tr.length > 120 ? 13 : 16, { class: 'm' }); g.classList.add('pop');
  });
  const aiuto = () => { const L_ = wrap(helps[miss / 2 - 1], 96); obj('ai', E.ai?.[0] ?? x, E.ai?.[1] ?? 668, (g) => { const W = Math.max(...L_.map((q) => q.length)) * 8.9 + 50, h = L_.length * 24 + 20; R(g, -W / 2, -h / 2, W, h, '#2b2a18', { stroke: '#f0c04a', 'stroke-width': 2.5, rx: 10 }); L_.forEach((q, i) => T(g, 0, (i - (L_.length - 1) / 2) * 24 + 6, q, 17)); }); };
  const judge = () => {
    const src = L.filter(Boolean).join('\n'); kill('cx'); const no = (why) => { if (src !== last) { last = src; if (++miss % 2 === 0 && miss / 2 <= helps.length) aiuto(); slip(why, `${E.t}. Avevo scritto: ${src.replace(/\n/g, ', ')}.`); } return { why }; }; let G; try { G = Gram.parse(src, opts); } catch (e) { return { why: e.message }; }
    const odd = G.P.flat(2).find((c) => !G.N(c) && !E.sigma.includes(c)); if (odd) return { why: `"${odd}" non è nell'alfabeto: i terminali qui sono ${[...E.sigma].join('  ')}` }; if (!G.P.some(([l]) => l.includes(S))) return { why: `L'assioma è ${S}: serve almeno una produzione che lo riscriva.` };
    if (E.tipo) for (const p of G.P) { const t = Gram.why(p, E.tipo, G); if (t) return no(`${t} Qui serve il tipo ${E.tipo}.`); }
    let d; for (const t of [E.target, ...(E.anche || [])]) { d = Gram.diff(t, G, E.sigma, E.k); if (!d.bad) break; } if (d.bad) d = Gram.diff(E.target, G, E.sigma, E.k);
    if (d.bad) { box_(d.bad, G); const orfano = Gram.cf(G) && [...new Set(G.P.flatMap((p) => p[1]).filter(G.N))].find((A) => !G.P.some(([l]) => l[0] === A)); return no((d.bad.lack ? `Ne manca una: "${d.bad.w || 'ε'}" sta nel linguaggio, e la tua grammatica non la genera.` : `Ce n'è una di troppo: la tua genera "${d.bad.w || 'ε'}", che nel linguaggio non sta.`) + (orfano ? ` E ${orfano} non ha nessuna produzione: chi ci arriva resta bloccato.` : '')); }
    kill('ai'); return { src, esito: d.exact ? 'Confronto esatto, su tutte le stringhe: le due descrizioni sono diventate due automi.' : `Controllata su tutte le stringhe lunghe fino a ${d.k}. Oltre, il gioco non lo dimostra: per due grammatiche così, un confronto completo in generale non esiste.` };
  };
  return new Promise((ok) => {
    const off = () => { window.removeEventListener('keydown', d); svg.removeEventListener('click', touch); };
    const launch = () => { if (L.length > 1 && !L[at]) { L.splice(at, 1); at = Math.max(0, at - 1); } const q = judge(); if (q.why) { draw(true); hint(q.why, true); const n = node(id); n.classList.add('shake'); setTimeout(() => n.classList.remove('shake'), 450); return false; } off(); L = L.filter(Boolean); draw(false); kill(id + '-b'); hint(''); log.push('grammatica ' + q.src.replace(/\n/g, ' ; ')); if (alive(r)) ok(q); return true; };
    const d = (e) => {
      if (!alive(r)) return off(); if (e.metaKey || (e.ctrlKey && !e.altKey)) return; const k = e.key; if (!['Enter', 'Backspace', 'ArrowUp', 'ArrowDown', 'Delete'].includes(k) && k.length !== 1) return; e.preventDefault(); if (k === ' ') return;
      if (k === 'Enter') { if (e.repeat) return; if (!L[at] && L.some(Boolean)) { launch(); return; } if (L[at] && L.length < 12) L.splice(++at, 0, ''); }
      else if (k === 'Backspace') { if (L[at]) L[at] = [...L[at]].slice(0, -1).join(''); else if (L.length > 1) { L.splice(at, 1); at = Math.max(0, at - 1); } }
      else if (k === 'ArrowUp') at = Math.max(0, at - 1); else if (k === 'ArrowDown') at = Math.min(L.length - 1, at + 1); else if (k === 'Delete') { L = ['']; at = 0; }
      else if (k === '-' && !E.sigma.includes('-')) return; else if (L[at].length < 72) L[at] += k === '>' ? '→' : E.map?.[k] || (k === 'e' && conE ? 'ε' : k); draw(true);
    };
    const touch = (e) => { if (!alive(r)) return off(); if (O[id + '-b']?.contains(e.target)) { launch(); return; } const row = e.target.closest?.('[data-row]'); if (!row || !O[id]?.contains(row)) return; at = Math.min(L.length - 1, +row.dataset.row); draw(true); if (matchMedia('(pointer: coarse)').matches) { const v = window.prompt('Le righe, separate da /', L.filter(Boolean).join(' / ')); if (v != null) { L = v.split('/').map((s) => s.replace(/\s/g, '').replace(/-?>/g, '→').replace(/e/g, conE ? 'ε' : 'e')).filter(Boolean); if (!L.length) L = ['']; at = L.length - 1; launch(); } } };
    draw(true); if (auto()) { L = E.auto.split('\n'); at = 0; if (!launch()) throw Error('grammatica ' + E.t + ': ' + $('hint').textContent); return; }
    document.activeElement?.blur?.(); want({ k: 'type', id, text: E.auto + '\n', bad: E.bad && E.bad + '\n', clear: true }); window.addEventListener('keydown', d); svg.addEventListener('click', touch);
  });
}
const grammaticaOff = () => via(/^(gr|gr-b|cx|ai|gt)$/);
/* ---- the sieve: each production goes to the highest type whose form it has. The reason comes from the engine ---- */
const tipoDi = (p, G, eps) => [3, 2, 1, 0].find((t) => !Gram.why(p, t, G, eps)), setaccio = (src, eps = false) => src.split(' ').map((s) => { const G = Gram.parse(s, { S: 'S' }), p = G.P[0], t = tipoDi(p, G, eps); return [s, 't' + t, t === 3 ? `${s}: un terminale${p[1].length > 1 ? ' seguito da un non terminale' : ' da solo'}. È la forma del tipo 3.` : `${Gram.why(p, t + 1, G, eps)} ${t === 0 ? 'Resta il tipo 0.' : `Per il tipo ${t} va bene.`}`]; });
