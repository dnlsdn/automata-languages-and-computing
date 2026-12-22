/* What every house of the course has: the colours, small drawings on the stage, choosing several right things, and the last act of a part, played from afar.
   Loaded after kit.js. The world of the scene defines ROOMS, `let room` and casa(), and draws a text with id "titolo" and a group "sign" in every room. */
const GREEN = '#7bd88f', RED = '#ff5f56', GOLD = '#f0c04a', GRAY = '#8b94ad', VIO = '#c792ea', BLUE = '#72b6ec', ORA = '#f08d49';
const line = (g, d, c = GRAY, w = 2.5, at = {}) => el('path', { d, stroke: c, 'stroke-width': w, fill: 'none', ...at }, g);
const card = (id, x, y, s, o = {}) => panel(id, x, y, [].concat(s), { fill: '#f4ecd8', ink: true, c: '#b8a987', size: 18, pop: false, ...o });
const testo = (id, x, y, s, size = 17, at = {}) => obj(id, x, y, (g) => lines(g, 0, 0, [].concat(s), size, at));
const via = (...re) => kill(...Object.keys(O).filter((k) => re.some((r) => r.test(k))));
const casella = (id, x, y, w, h, t, c = '#56678f', o = {}) => obj(id, x, y, (g) => { R(g, -w / 2, -h / 2, w, h, o.fill || '#0f1424', { stroke: c, 'stroke-width': 3, rx: 10, ...(o.dash ? { 'stroke-dasharray': '8 6' } : {}) }); lines(g, 0, o.top ? -h / 2 + 28 : 0, [].concat(t), o.size || 18, { 'font-weight': 700, style: `fill:${c === '#56678f' ? '#f3eee2' : c}` }); });
function verdict(x, y, good, text) { obj('vd', x, y, (g) => { const w = text.length * 9.4 + 30; R(g, -w / 2, -20, w, 40, good ? '#1f6b3a' : '#a32d2d', { rx: 20 }); T(g, 0, 6, text, 17, { 'font-weight': 600 }); g.classList.add('pop'); }, top_); return flash('vd', good); }
/* several right things among wrong ones, one tap each */
async function tutti(right, why, f) { const left = [...right]; while (left.length) { const o = Object.keys(why), i = await tap(...(AUTO ? [...left, ...o] : [...o, ...left])); if (!left.includes(i)) { refuse(i, why[i], true); continue; } left.splice(left.indexOf(i), 1); await f?.(i, left.length); } }
const buio = (id = 'cop') => obj(id, 0, 0, (g) => R(g, -1280, -720, 3840, 2160, '#0f1424', { rx: 0 }));
const lontani = () => { $('titolo').remove(); document.querySelectorAll('.sign').forEach((n) => n.setAttribute('transform', 'translate(640 170) scale(.8)')); };
const pila_ = (to, c) => { const [x, y] = ROOMS[to.slice(2)], [a, b] = ROOMS[room]; return [x - a + (c % 2 ? 950 : 330), y - b + 400 + (c >> 1) * 105, 2.1]; };
const ricorda = (part, act, last) => recall({ items: SCENE.RECALL[part - 1], part: String(part), last, places: Object.keys(ROOMS).map((k) => 'r-' + k), start: () => [1980 - ROOMS[room][0], -210 - ROOMS[room][1]], act, stack: pila_ });
