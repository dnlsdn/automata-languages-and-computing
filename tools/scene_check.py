#!/usr/bin/env python3
"""Test a scene in headless Chrome or Firefox, leaving no files in the repo.

  tools/scene_check.py pki play            play every act with real gestures, wrong moves included
  tools/scene_check.py pki play 3          play only act 3, for a quick check while writing it
  tools/scene_check.py pki play 4-9        play acts 4 to 9: a long scene in pieces, two or three at the same time
  tools/scene_check.py pki firefox [3]     the same in Firefox, in real time (about 7 minutes for a long scene)
  tools/scene_check.py pki shots 6 9,10,11 screenshots of act 6 after 9, 10 and 11 gestures, in one sheet
  tools/scene_check.py pki shots 6 30 400  the same with a longer wait, for steps that really generate RSA keys
  tools/scene_check.py pki serve           serve the repo on http://127.0.0.1:8766 without cache

The scene must use the stage engine: ?auto, ?stop=N, window.__want, __done, __err, __log.
"""
import functools, http.server, json, re, subprocess, sys, tempfile, threading, time, urllib.parse
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FIREFOX = "/Applications/Firefox.app/Contents/MacOS/firefox"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

SHEET = """<body style="margin:0;background:#000;overflow:hidden"><script>
const q = new URLSearchParams(location.search), s = q.get('s').split(','), c = +q.get('c'), w = 1440 / c;
s.forEach((k, i) => { const f = document.createElement('iframe'); f.src = `/scenes/${q.get('n')}/?auto&stop=${k}&x=${i}#${q.get('a')}`;
  f.style = `border:0;width:1440px;height:860px;position:absolute;transform-origin:0 0;transform:scale(${1 / c});left:${(i % c) * w}px;top:${Math.floor(i / c) * 860 / c}px`; document.body.append(f); });
(async () => { for (let i = 0; i < (q.get('t') || 40); i++) await fetch('/__tick'); })();
</script>"""

DRIVE = r"""(async () => {
  const zz = (t) => new Promise((r) => setTimeout(r, t)), $ = (i) => document.getElementById(i), bad = []; let last = 0, idle = 0; const till = +new URLSearchParams(location.search).get('till');   // the last act to play, when it is not the whole scene
  const c = (n) => { const b = n.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; };
  const fire = (n, t, [x, y]) => n.dispatchEvent(new PointerEvent(t, { bubbles: true, pointerId: 7, clientX: x, clientY: y }));
  const inView = (id) => { const [x, y] = c($(id)), s = $('svg').getBoundingClientRect(); if (x < s.x || x > s.right || y < s.y || y > s.bottom) bad.push('out of view: ' + id + ' | ' + $('say').textContent.slice(0, 60));
    const n = $(id), b = n.getBoundingClientRect(), at = [.1, .3, .5, .7, .9], seen = at.some((i) => at.some((j) => n.contains(document.elementFromPoint(b.x + b.width * i, b.y + b.height * j))));
    if (!seen) bad.push('covered: ' + id + ' | ' + $('say').textContent.slice(0, 60)); };
  /* the pages already read, all of them, back to the first and forward again: every one has a drawing and a sentence, and the live scene does not move. The whole walk is done now and then, one step back every time. Then the flash recall, asked for by the player: one missed, one known */
  let walks = 0, flashes = 0; const live = () => $('svg').innerHTML + $('svg').getAttribute('viewBox') + $('say').innerHTML + $('hint').innerHTML;
  async function reread() {
    if (!$('back')) return;   // the page of the gaps has no acts and no way back
    const b = $('back'), P = $('past'), before = live(), q = (k) => P.querySelector(k); if (!$('lampo').hidden && flashes < 2) {
      $('lampo').click(); const f = () => $('flash'), hit = (k) => f().querySelector(k).click(); if (!f()) bad.push('no flash recall'); else { if (f().querySelector('.n')) bad.push('the flash recall shows the answer before the question'); hit('.pill'); if (!f().querySelector('.n')) bad.push('no answer in the flash recall'); hit(flashes++ ? '.y' : '.x'); if (f()) hit('.close'); if (f()) bad.push('the flash recall does not close'); }
    }
    if (b.disabled || getComputedStyle(b).display === 'none') { if (live() !== before) bad.push('the scene moved during a flash recall'); return; }
    const here_ = $('say').innerHTML, all = walks++ % 12 === 0; b.click(); if (P.hidden) { bad.push('the way back does not open'); return; }
    for (let i = 0; i < 400; i++) { const g = q('.frame').shadowRoot.querySelector('svg'); if (!q('.say').textContent || !g || g.querySelectorAll('*').length < 5 || !g.getBoundingClientRect().height) bad.push('empty page: ' + q('.chip').textContent); if (g.querySelector('.zone,.halo')) bad.push('a page still asks for a gesture: ' + q('.chip').textContent); if (!i && q('.say').innerHTML === here_ && q('.hint').innerHTML === $('hint').innerHTML) bad.push('one step back shows the same page: ' + here_.slice(0, 60)); if (!all || q('.prev').disabled) break; q('.prev').click(); }
    for (let i = 0; i < 400 && all && !P.hidden; i++) q('.next').click(); if (!P.hidden) q('.live').click(); if (!P.hidden) bad.push('the way back does not close'); if (live() !== before) bad.push('the scene moved while rereading: ' + here_.slice(0, 60));
  }
  for (const k of ['error', 'unhandledrejection']) window.addEventListener(k, (e) => { window.__err ||= e.reason?.stack || e.error?.stack || e.message; });   // an error in a gesture that nobody waits for would look like a scene that stands still
  while (!window.__done && !window.__err && idle < 120 && (!till || +location.hash.slice(1) <= till)) {
    await zz(130);
    const y = document.querySelector('.two .y'); if (y && y.parentNode.classList.contains('sure')) { y.click(); idle = 0; continue; }
    if (y && y.parentNode.classList.contains('pts')) { if (window.__x) y.parentNode.querySelectorAll('.pt:not(.on)').forEach((b) => b.click()); window.__x = true; y.click(); idle = 0; continue; }   // answers judged point by point: the first one is missed on purpose
    if (y) { const first = !window.__x && $('say').textContent && document.querySelector('.two .x'); window.__x = true; (first || y).click(); idle = 0; continue; }   // the first one is missed on purpose: it must come back in the second round
    if (!$('go').hidden || (window.__want && window.__want.n !== last)) await reread();
    if (!$('go').hidden) { $('go').click(); idle = 0; continue; }
    const w = window.__want; if (!w || w.n === last) { idle++; await fetch('/__tick'); continue; }
    last = w.n; idle = 0; const n = $(w.id); inView(w.id);
    if (w.k === 'tap') { fire(n, 'click', c(n)); if (n.onclick) n.onclick(); }
    if (w.k === 'prova') {   // the first run is wrong on purpose: it must show why, and come back
      if (!w.again && !w.set.length) bad.push('the starting configuration is already right: ' + w.id);
      if (w.again) { if (!$('hint').textContent) bad.push('no reason after a wrong run: ' + w.id); for (const i of w.set) { inView(i); fire($(i), 'click', c($(i))); await zz(30); } }
      fire($(w.id), 'click', c($(w.id)));
    }
    if (w.k === 'hold') { fire(n, 'pointerdown', c(n)); for (let i = 0; i < 40 && n.onpointerdown; i++) await zz(100); window.dispatchEvent(new PointerEvent('pointerup')); }
    if (w.k === 'drag') {
      const to = async (k) => { const a = c(n), b = c($(k)); fire(n, 'pointerdown', a); fire(n, 'pointermove', b); fire(n, 'pointerup', b); await zz(420); };
      w.good.forEach(inView);
      if (w.bad[0]) { await to(w.bad[0]); if (window.__want.n !== last || !$('hint').textContent) bad.push('wrong target accepted: ' + w.id); }
      if (w.decoy && $(w.decoy[0])) { const d = $(w.decoy[0]), a = c(d), b = c($(w.decoy[1])); $('hint').textContent = ''; inView(w.decoy[0]); fire(d, 'pointerdown', a); fire(d, 'pointermove', b); fire(d, 'pointerup', b); await zz(420); if (window.__want.n !== last || !$('hint').textContent) bad.push('decoy accepted: ' + w.decoy[0]); }
      if ($(w.id)) await to(w.good[0]);
    }
    if (w.k === 'draw') {   // an arrow: first a wrong one, then one from a point that must not be chosen, then the right one
      const m = $('svg').getScreenCTM(), to = async (g, [a, b]) => { const q = new DOMPoint(a, b).matrixTransform(m), p = [q.x, q.y]; fire(g, 'pointerdown', c(g)); fire(g, 'pointermove', p); fire(g, 'pointerup', p); await zz(150); };
      for (const [g, p, what] of [[n, w.bad, 'wrong arrow'], [w.decoy && $(w.decoy), w.to, 'arrow from ' + w.decoy]]) if (g && p) { $('hint').textContent = ''; await to(g, p); if (window.__want.n !== last || !$('hint').textContent) bad.push(what + ' accepted: ' + w.id); }
      await to(n, w.to);
    }
    if (w.k === 'compose') {   // a line of pieces: first one that fails, then everything out and the right one. The first piece is dragged, the others are tapped
      const press = (i) => { const g = $(i); fire(g, 'pointerdown', c(g)); fire(g, 'pointerup', c(g)); };
      if (w.again && !$('hint').textContent) bad.push('no reason after a wrong line: ' + $('say').textContent.slice(0, 60));
      for (let i = w.have - 1; i >= 0; i--) { inView('cp-' + i); press('cp-' + i); await zz(15); }
      const todo = w.again ? w.auto : w.bad; if ($('cp-0')) bad.push('the line is not empty');
      for (const [j, k] of todo.entries()) { const g = $('tr-' + k); inView('tr-' + k); if (j) press('tr-' + k); else { fire(g, 'pointerdown', c(g)); fire(g, 'pointermove', c($('cp-l'))); fire(g, 'pointerup', c($('cp-l'))); } await zz(15); }
      if (!$('cp-' + (todo.length - 1))) bad.push('pieces missing from the line: ' + todo); fire(n, 'click', c(n));
    }
    if (w.k === 'sketch') {   // an automaton drawn on a board: a wrong one first, then the board is cleaned and the right one is drawn. States are touched, arrows are dragged
      const m = $('svg').getScreenCTM(), b = $('dg-b'), p = ([x, y]) => { const q = new DOMPoint(x, y).matrixTransform(m); return [q.x, q.y]; }, go = (u, v) => { fire(b, 'pointerdown', p(u)); if (v) fire(b, 'pointermove', p(v)); fire(b, 'pointerup', p(v || u)); }, tool = (k) => { const g = $('dg-t-' + k); inView('dg-t-' + k); fire(g, 'click', c(g)); };
      if (w.again && !$('hint').textContent) bad.push('no reason after a wrong drawing: ' + $('say').textContent.slice(0, 60)); fire($('dg-x'), 'click', c($('dg-x')));
      if (w.K.length || w.arrows.length) tool(document.querySelector('[id^="dg-t-"]').id.slice(5)); for (const q of w.K) go(q); await zz(20);
      for (const [f, l, t] of w.arrows) { tool(l); f === t ? go(w.from[f]) : go(w.from[f], w.from[t]); } await zz(20); tool('F'); for (const q of w.F) go(w.from[q]); await zz(20); $('hint').textContent = ''; fire($('dg-ok'), 'click', c($('dg-ok')));
    }
    if (w.k === 'film') {   // the film is stopped at a wrong frame, then at the right one
      const m = $('svg').getScreenCTM(), p = ([x, y]) => { const q = new DOMPoint(x, y).matrixTransform(m); return [q.x, q.y]; }, stop = async (to) => { const g = $('mv'), b = $(w.btn); fire(g, 'pointerdown', c(g)); fire(g, 'pointermove', p(to)); await zz(60); fire(g, 'pointerup', p(to)); inView(w.btn); fire(b, 'click', c(b)); await zz(120); };
      $('hint').textContent = ''; await stop(w.bad); if (!$('hint').textContent || !$(w.btn)) bad.push('wrong instant accepted'); last = window.__want.n; await stop(w.to);
    }
    if (w.k === 'stir') { for (let i = 0; i < 400 && window.__want.n === last; i++) { window.dispatchEvent(new PointerEvent('pointermove', { clientX: 300 + (i % 2) * 60, clientY: 300 })); if (i % 40 === 0) await zz(20); } await zz(100); }
    if (w.k === 'type') {   // a refused text first, if there is one: it must say why and leave the field open
      const write = async (t) => { if (w.clear) window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete', cancelable: true })); for (const ch of t) window.dispatchEvent(new KeyboardEvent('keydown', { key: ch === '\n' ? 'Enter' : ch, cancelable: true })); window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', cancelable: true })); await zz(80); };
      if (w.bad) { $('hint').textContent = ''; await write(w.bad); for (let i = 0; i < 90 && !$('hint').textContent && window.__want.n === last; i++) { await zz(100); await fetch('/__tick'); } if (window.__want.n !== last || !$('hint').textContent) bad.push('text accepted: ' + w.bad); for (const _ of w.bad) window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', cancelable: true })); }
      await write(w.text);
    }
    if (w.k === 'watch') {   // things in motion: ring on the chosen ones when they are on screen, let the others go by
      const todo = new Set(w.ring), s = $('svg').getBoundingClientRect(); let spent = 0;
      while (!w.over && spent++ < 1500) { for (const i of todo) { const g = $(i); if (!g) continue; const [x] = c(g); if (x > s.x + 60 && x < s.right - 60) { todo.delete(i); const t = document.elementFromPoint(...c(g)); if (!g.contains(t)) bad.push('covered while moving: ' + i); fire(g, 'pointerdown', c(g)); } } await zz(100); }
      if (todo.size) bad.push('never on screen: ' + [...todo]);
    }
    if (w.k === 'slide') {
      const m = $('svg').getScreenCTM(), p = (x) => { const q = new DOMPoint(x, n.y).matrixTransform(m); return [q.x, q.y]; };
      for (const x of [w.x1, w.x0, ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((k) => w.x0 + (w.x1 - w.x0) * k / 12)]) { if (window.__want.n !== last) break; fire(n, 'pointerdown', c(n)); fire(n, 'pointermove', p(x)); await zz(150); fire(n, 'pointerup', p(x)); await zz(100); }
    }
  }
  document.title = 'RESULT' + JSON.stringify({ done: !!window.__done, act: location.hash, gestures: last, walks, flashes, lines: window.__log.length, problems: bad, error: window.__err && String(window.__err), say: $('say').textContent, report: window.__report });
  fetch('/__done?' + encodeURIComponent(document.title.slice(6)));
})();"""


class Handler(http.server.SimpleHTTPRequestHandler):
    result, done = None, threading.Event()

    def do_GET(self):
        path = self.path.split("?")[0]
        m = re.fullmatch(r"/scenes/([\w-]+)/__drive\.html", path)
        if path == "/__done":
            Handler.result = urllib.parse.unquote(self.path.split("?", 1)[1])
            Handler.done.set()
            body = ""
        elif path == "/__tick":   # Chrome's virtual clock waits for the network, not for WebCrypto: this gives it real time
            time.sleep(.06)
            body = ""
        elif path == "/__sheet.html":
            body = SHEET
        elif m:
            page = (ROOT / "scenes" / m[1] / "index.html").read_text()
            body = page.replace("</body>", f"<script>{DRIVE}</script></body>")
            assert body != page, "index.html needs a closing </body>"
        else:
            return super().do_GET()
        data = body.encode()
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, *a):
        pass


def chrome(url, *flags, budget):
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
        cmd = [CHROME, "--headless=new", f"--user-data-dir={tmp}", "--hide-scrollbars", "--window-size=1440,860",
               f"--virtual-time-budget={budget}", *flags, url]
        return subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True, timeout=1500).stdout   # the updater of Chrome outlives it and keeps its stderr: waiting for that pipe would block


def chrome_play(url, limit=600):
    """The result comes from the page itself: Chrome is closed as soon as it is there, without waiting for its output, which a leftover process can keep open for ever."""
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
        p = subprocess.Popen([CHROME, "--headless=new", f"--user-data-dir={tmp}", "--window-size=1440,860", "--virtual-time-budget=1500000", f"--screenshot={tmp}/end.png", url],
                             stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        end = time.monotonic() + limit
        while not Handler.done.wait(.5) and p.poll() is None and time.monotonic() < end:
            pass
        p.terminate()
        p.wait()


def firefox(url, limit=1500):
    """In real time, with real pointer events: slower than a virtual clock, but it is the other engine."""
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
        p = subprocess.Popen([FIREFOX, "--headless", "--no-remote", "--profile", tmp, "--window-size", "1440,860", url],
                             stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        Handler.done.wait(limit)
        p.terminate()
        p.wait()


def main():
    if len(sys.argv) < 3 or sys.argv[2] not in ("play", "firefox", "shots", "serve"):
        sys.exit(__doc__)
    name, mode = sys.argv[1:3]
    handler = functools.partial(Handler, directory=str(ROOT))
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 8766 if mode == "serve" else 0), handler)
    if mode == "serve":
        return server.serve_forever()
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{server.server_port}"
    if mode in ("play", "firefox"):
        one = sys.argv[3] if len(sys.argv) > 3 else None
        first, _, till = (one or "1").partition("-")
        url = f"{base}/scenes/{name}/__drive.html{f'?till={till or first}' if one else ''}#{first}"
        if mode == "firefox":
            firefox(url)
        else:
            chrome_play(url)
        if not Handler.result:
            sys.exit("no result: the page crashed or ran out of time")
        result = json.loads(Handler.result)
        report = (result.pop("report", None) or "").split("\n")
        print(json.dumps(result, ensure_ascii=False, indent=1))
        print(f"report: {len(report)} lines, {' | '.join(report[:3])}")
        sys.exit(0 if (result["done"] or one and result["act"] != f"#{till or first}") and not result["problems"] and not result.get("error") else 1)
    act, steps = sys.argv[3:5]
    ticks = int(sys.argv[5]) if len(sys.argv) > 5 else 40   # real waiting time, for steps that generate RSA keys
    cols = 3 if steps.count(",") > 3 else 2
    out = Path(tempfile.gettempdir()) / f"scene-{name}-{act}.png"
    chrome(f"{base}/__sheet.html?n={name}&a={act}&s={steps}&c={cols}&t={ticks}", "--force-device-scale-factor=1.2", f"--screenshot={out}", budget=ticks * 225)
    print(out)


main()
