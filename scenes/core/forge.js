/* Three gestures on regular languages, on top of the engine.
   sistema() the player solves a system of equations: touches a row, then touches it again to remove its recursion, or touches the row in which to put it.
   tretagli() the player cuts a string in u, v, w, and sees the copies of v judged one by one.
   partita() the game of the pumping lemma: the opponent has n and the cut, the player writes z as a function of n, says what v can be made of, and picks the number of copies that breaks every cut.
   Loaded after machine.js, regular.js and pumping.js, which compute every answer. */
const equa = (g, x, y, s, z, at = {}) => { const t = T(g, x, y, '', z, { 'text-anchor': 'start', class: 'm', 'xml:space': 'preserve', 'font-weight': 600, ...at }); for (const c of s) el('tspan', { style: `fill:${/[A-Z]/.test(c) ? NT : INK[c] || '#f3eee2'}` }, t, c); return t; };
const slim = (s, z, w) => Math.min(z, w / (s.length * .61));
/* sistema('sy', 'S→aS|bA|b\nA→aA|bS|a', { y: top, goal: 'S', da: moves already done }) resolves with the expression of the goal */
async function sistema(id, src, o = {}) {
  const goal = o.goal || 'S'; let E = typeof src === 'string' ? Reg.system(src) : src, first = true; const V = Object.keys(E), y0 = o.y || 190, H = Math.min(74, 330 / V.length), row = (v) => id + '-' + v, x = 640, W = 1060;
  const show = (on, neu) => V.forEach((v, i) => obj(row(v), x, y0 + i * H, (g) => { const s = `${v} = ${Reg.air(Reg.right(E[v]))}`, h = H - 12; R(g, -W / 2, -h / 2, W, h, on === v ? '#5a4a1c' : neu === v ? '#1f3b2c' : '#13233f', { stroke: on === v ? '#f0c04a' : v === goal ? NT : '#56678f', 'stroke-width': on === v || v === goal ? 4 : 2.5, rx: 9 }); const z = slim(s, 23, W - 50); equa(g, -W / 2 + 24, z * .34, s, z); }));
  const rule = (L) => panel(id + '-r', x, y0 + V.length * H + 26, L, { mono: true, size: Math.min(...L.map((t) => slim(t, 18, W - 40))), c: '#f0c04a', w: W }); show();
  const why = (a, b) => { if (a === b) return Reg.uses(E, a, a) ? (a === goal && !Reg.closed(E[a]) && Object.keys(E[a].t).length > 1 ? `Si potrebbe, ma ${a} contiene ancora altre variabili: sistema prima quelle, e tieni l'assioma per ultimo.` : '') : `${a} non compare nella sua stessa equazione: qui non c'è ricorsione da eliminare.`; if (a === goal) return `${a} è quella che cerchi: tienila per ultima, e metti le altre dentro di lei.`; if (!Reg.uses(E, b, a)) return `Nell'equazione di ${b} non compare nessuna ${a}: non c'è niente da sostituire.`; return Reg.uses(E, a, a) ? `${a} contiene ancora se stessa: sostituendo adesso, ${a} resterebbe anche in ${b}. Prima elimina la ricorsione di ${a}.` : ''; };
  while (!Reg.closed(E[goal])) {
    const m = Reg.next(E, goal), a = m[0] === '*' ? m[1] : m[0], b = m[1], put_ = (r) => (AUTO ? [r, ...V.filter((v) => v !== r)] : [...V.filter((v) => v !== r), r]).map(row); hint('Tocca una riga. Poi: ancora la stessa, per eliminarne la ricorsione; oppure un\'altra, per metterla lì dentro.');
    const u = (await tap(...put_(a))).slice(id.length + 1); show(u); const bad = first && !AUTO && V.find((v) => why(u, v)); first = false; hint(`Hai preso ${u}. ${Reg.uses(E, u, u) ? 'Contiene se stessa.' : 'Non contiene se stessa.'} Adesso tocca dove va.`);
    const v = (await tap(...put_(bad || (u === a ? b : u)))).slice(id.length + 1), no = why(u, v); if (no) { show(); refuse(row(v), no, true); await wait(1200); continue; }
    if (u === v) { const p = Reg.alfaBeta(E, u); rule([`${u} = α${u} + β,  quindi ${u} = α*β`, `α = ${Reg.air(p.a)}`, `β = ${Reg.air(p.b)}`]); } else rule([`dentro ${v}, al posto di ${u}, la sua espressione fra parentesi`, `${u} = ${Reg.air(Reg.right(E[u]))}`]);
    E = Reg.act(E, u === v ? ['*', u] : [u, v]); show(null, v); await wait(700);
  }
  hint(''); log.push('sistema ' + id); return Reg.right(E[goal]);
}
/* letters in a row, with a frame around the first n and the three pieces in three colours. cut: [i, j], v goes from i to j */
const UVW = { u: '#72b6ec', v: '#f0c04a', w: '#7bd88f' };
function fila(id, x, y, z, n, cut, o = {}) {
  const W = Math.min(o.w || 54, 1120 / Math.max(1, z.length)), h = Math.min(58, W * 1.25), X = (i) => x + (i - z.length / 2) * W;
  [...z].forEach((c, i) => obj(id + '-' + i, X(i) + W / 2, y, (g) => { const k = cut && (i < cut[0] ? 'u' : i < cut[1] ? 'v' : 'w'); R(g, -W / 2 + 2, -h / 2, W - 4, h, '#f4ecd8', { stroke: k ? UVW[k] : '#56678f', 'stroke-width': k ? 5 : 2, rx: 6 }); T(g, 0, h * .18, c, h * .55, { class: 'm', 'font-weight': 700, style: `fill:${c === 'c' ? '#2e7d44' : c === 'a' ? '#a3491f' : c === 'b' ? '#1f5f99' : '#2b2418'}` }); }));
  obj(id + '-n', 0, 0, (g) => { if (n) { const a = X(0), b = X(Math.min(n, z.length)); el('path', { d: `M${a + 2} ${y + h / 2 + 8}v10H${b - 2}v-10`, stroke: '#c792ea', 'stroke-width': 3, fill: 'none' }, g); T(g, (a + b) / 2, y + h / 2 + 38, o.nome || `i primi n = ${n}: qui stanno u e v`, 16, { style: 'fill:#c792ea', 'font-weight': 600, 'text-anchor': b - a < 300 ? 'start' : 'middle', ...(b - a < 300 ? { x: a + 2 } : {}) }); } if (cut) for (const [k, a, b] of [['u', 0, cut[0]], ['v', cut[0], cut[1]], ['w', cut[1], z.length]]) T(g, (X(a) + X(b)) / 2 + (a < b ? 0 : k === 'u' ? -12 : 12), y - h / 2 - 12, a === b ? `${k} = ε` : k, 19, { class: 'm', 'text-anchor': a < b ? 'middle' : k === 'u' ? 'end' : 'start', style: `fill:${UVW[k]}`, 'font-weight': 700 }); });
}
const filaOff = (id) => kill(...Object.keys(O).filter((k) => k === id + '-n' || (k.startsWith(id + '-') && /^\d+$/.test(k.slice(id.length + 1)))));
/* the copies of v: one row for each i, with its verdict */
const copie = (id, x, y, c, L, I = [0, 1, 2, 3]) => obj(id, x, y, (g) => I.forEach((i, r) => { const s = Pump.pump(c, i), ok = L(s), z = slim(s + '          ', 21, 760), yy = r * 42; R(g, -520, yy - 19, 1040, 38, ok ? '#1f3b2c' : '#3a1a20', { stroke: ok ? COLOR.ok : COLOR.cindy, 'stroke-width': 2, rx: 7 }); T(g, -505, yy + 6, `i = ${i}`, 17, { 'text-anchor': 'start', class: 'mu' }); const t = T(g, -410, yy + 7, '', z, { 'text-anchor': 'start', class: 'm', 'xml:space': 'preserve', 'font-weight': 700 }); if (!s) el('tspan', {}, t, 'ε'); for (const [p, k] of [[c[0], 'u'], [c[1].repeat(i), 'v'], [c[2], 'w']]) if (p) el('tspan', { style: `fill:${UVW[k]}` }, t, p); T(g, 505, yy + 6, ok ? 'sta in L' : 'non sta in L', 16, { 'text-anchor': 'end', 'font-weight': 700, style: `fill:${ok ? COLOR.ok : COLOR.cindy}` }); }));
/* tretagli('tt', { z, n, L, auto: [i, j], bad: [i, j] }): one good cut is enough. Resolves with [u, v, w] */
async function tretagli(id, o) {
  const { z, n, L } = o, x = o.x || 640, y = o.y || 190, good = (c) => { for (let i = 0; i <= z.length + 3; i++) if (!L(Pump.pump(c, i))) return i; return -1; }; let miss = 0, first = !!o.bad;
  for (;;) {
    kill(id + '-c'); fila(id, x, y, z, n); const N = Math.min(n, z.length), [a, b] = first && !AUTO ? o.bad : o.auto, ord = (L_, r) => (AUTO ? [r, ...L_.filter((q) => q !== r)] : [...L_.filter((q) => q !== r), r]).map((q) => id + '-' + q); first = false;
    hint(`Tocca la lettera in cui comincia v.${o.aiuto && miss ? ' ' + o.aiuto : ''}`); const i = +(await tap(...ord([...Array(N).keys()], a))).slice(id.length + 1); fila(id, x, y, z, n, [i, i + 1]); hint('Adesso la lettera in cui finisce v: può essere la stessa.');
    const j = +(await tap(...ord([...Array(N).keys()].filter((q) => q >= i), i === a ? b - 1 : i))).slice(id.length + 1) + 1, c = [z.slice(0, i), z.slice(i, j), z.slice(j)], bad = good(c); fila(id, x, y, z, n, [i, j]); copie(id + '-c', Math.max(540, Math.min(740, x)), o.cy || y + 130, c, L); if (bad < 0) { hint(''); log.push('taglio ' + c.join('|')); return c; }
    miss++; refuse(id + '-c', `Con i = ${bad} viene ${Pump.pump(c, bad).slice(0, 40) || 'ε'}, che non sta in L. Questo taglio non prova niente: cercane un altro.`, true); await go('Un altro taglio');
  }
}
/* the reason why a chosen z does not win */
function perche(f, G) {
  const I = (z) => z.length + 1, r = Pump.refute(f, G.L, 5, I); if (r) { const s = (w) => (w.length > 34 ? w.slice(0, 32) + '...' : w || 'ε'); return { esponente: 'Quell\'esponente non è mai un numero naturale.', fuori: `Con n = ${r.n} viene ${s(r.z || '')}, che non sta in L. z deve stare nel linguaggio.`, corta: `Con n = ${r.n} è lunga ${r.z?.length}: troppo corta. n lo sceglie l'avversario, quindi z deve crescere con n.`, regge: r.cut && `L'avversario si salva: con n = ${r.n} taglia u = ${r.cut[0] || 'ε'}, v = ${r.cut[1]}, w = ${s(r.cut[2])}. Con qualunque i resta in L.` }[r.why]; }
  return Pump.kinds(f, 5).some((k) => !scelte.some((i) => !Pump.survives(f, G.L, k, i, 5))) ? 'Con questa z non basta un numero piccolo di copie: cercane una al limite, che si rompa subito.' : '';
}
const scelte = [0, 1, 2, 3];
/* partita('pa', G, { y }) with G = { L, z, bad }. Resolves with the string chosen */
async function partita(id, G, o = {}) {
  const y = o.y || 190; let f; casella(id + '-n', 640, y, 1080, 54, 'L\'avversario ha scelto n. Tu non sai quanto vale. Scrivi z: può dipendere da n.', '#c792ea', { size: 19 });
  await digita(id + '-z', 640, y + 92, 620, { label: 'z =', max: 30, auto: G.z, bad: G.bad, live: (s) => { try { const t = Pump.template(s), a = t(3); obj(id + '-l', 640, y + 152, (g) => rich(g, 0, 6, a === null ? t.nome : `${t.nome}${a.length < 40 ? '     con n = 3:  ' + a : ''}`, 19)); } catch { kill(id + '-l'); } }, ok: (s) => { try { f = Pump.template(s); } catch (e) { return e.message; } const w = perche(f, G); if (w) slip(w, `${o.t || ''} Avevo scritto z = ${s}.`); return w; } });
  let m = 4; while (m > 1 && (f(m) === null || f(m).length > 30)) m--; const z = f(m), K = Pump.kinds(f, 5), c = z[0]; kill(id + '-n', id + '-l', id + '-z'); fila(id + '-f', 640, y + 20, z, m); obj(id + '-t', 640, y - 40, (g) => rich(g, 0, 0, `z = ${f.nome}`, 24, { 'font-weight': 700 }));
  const Q = [['p1', `v è fatta di sole ${c}`], ['p2', 'v può contenere lettere diverse'], ['p3', 'v può stare ovunque in z']], right = K.length === 1 ? 'p1' : 'p2'; Q.forEach(([k, t], i) => btn(id + '-' + k, 240 + i * 400, y + 150, t, '#2b5c8a')); hint('L\'avversario taglia dove vuole, ma uv non può superare n. Che cosa sai di v?');
  await ask(id + '-' + right, Object.fromEntries(Q.filter(([k]) => k !== right).map(([k]) => [id + '-' + k, k === 'p3' ? 'No: u e v insieme stanno nei primi n caratteri. È la condizione |uv| ≤ n.' : k === 'p1' ? 'Guarda i primi n caratteri: non sono tutti uguali. v può prenderne più d\'uno.' : `Guarda i primi n caratteri: sono tutti ${c}, e v sta lì dentro.`]))); kill(...Q.map(([k]) => id + '-' + k)); await tapDone(id, K, c, y);
  let left = [...K]; const kills = (i) => left.filter((k) => !Pump.survives(f, G.L, k, i, 5)), S = scelte.map((i) => [String(i), i]); while (left.length) {
    const best = S.map(([, i]) => i).sort((a, b) => kills(b).length - kills(a).length || a - b)[0], bi = (i) => `${id}-i${i}`; S.forEach(([t, i], j) => btn(bi(i), 430 + j * 140, y + 200, `i = ${t}`, '#1f6b3a')); hint(left.length < K.length ? `Resta il caso in cui v ${left.map(diche).join(' oppure ')}. Quante copie?` : 'Adesso tocca a te: quante copie di v, per uscire da L?');
    const wrong = S.map(([, i]) => i).filter((i) => !kills(i).length), got = +(await askAny(S.map(([, i]) => bi(i)), bi(best), Object.fromEntries(wrong.map((i) => { if (i === 1) return [bi(1), 'Con i = 1 è z stessa: sta in L per forza.']; const s = Pump.survives(f, G.L, left[0], i, 5), p = Pump.pump(s.cut, i); return [bi(i), `Con n = ${s.n} e v = ${s.cut[1]}, i = ${i} dà ${p.length > 36 ? p.slice(0, 34) + '...' : p || 'ε'}: sta ancora in L.`]; })))).slice(id.length + 2);
    const k = kills(got), e = Pump.cuts(z, m).filter((q) => k.includes(Pump.kind(q[1]))).at(-1) || Pump.cuts(z, m).at(-1); left = left.filter((q) => !k.includes(q)); copie(id + '-c', 640, y + 262, e, G.L, [1, got]); obj(id + '-t', 640, y - 40, (g) => rich(g, 0, 0, `z = ${f.nome},   i = ${got}`, 24, { 'font-weight': 700 })); await wait(700);
  }
  kill(...S.map(([, i]) => `${id}-i${i}`)); hint(`Tutti i tagli sono battuti: controllati uno per uno, con n da 1 a 5. La ragione vale per ogni n.`); log.push('partita ' + G.t); return f;
}
const diche = (k) => (k === 'mix' ? 'contiene lettere diverse' : `è di sole ${k}`);
const tapDone = async (id, K, c, y) => { panel(id + '-v', 640, y + 140, K.length === 1 ? `|uv| ≤ n  ⇒  v = ${c}...${c}, almeno una` : `|uv| ≤ n  ⇒  v ${K.map(diche).join(', oppure ')}`, { size: 18, c: '#f0c04a' }); await wait(300); };
/* one of several answers can be right: the wrong ones explain themselves */
async function askAny(ids, best, why) { for (;;) { const L = ids.filter((i) => i !== best), i = await tap(...(AUTO ? [best, ...L] : [...L, best])); if (!(i in why)) return i; refuse(i, why[i], true); } }
const partitaOff = (id) => { filaOff(id + '-f'); kill(...Object.keys(O).filter((k) => k.startsWith(id + '-'))); };
