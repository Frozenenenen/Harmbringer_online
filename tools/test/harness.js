// Gemeinsamer Unterbau für Tests: lädt eine index.html mit Attrappen statt Three.js, gibt Spielobjekte frei und
// macht Animationen sofort fertig. Neue Tests bitte hiermit schreiben (Beispiele: compare.js, save.js, windows.js).
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const REPO = path.join(__dirname, '..', '..');
// Every top-level name of the game is available as T.<name>; T.<name> is read live (also for `let`).
const names = html => [...new Set([...html.slice(html.indexOf('<script type="module">')).matchAll(/^(?:const|let|class|function|async function) (\$|\w+)/gm)].map(m => m[1]))];

async function open({ index = path.join(REPO, 'index.html'), auto = true, seed = 7, viewport = { width: 1600, height: 900 }, before = null, fast = false, order = null } = {}) {
  const br = await chromium.launch(), pg = await br.newPage({ viewport }), errs = [];
  pg.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')));
  pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_/.test(m.text())) errs.push(m.text().slice(0, 300)); });
  await pg.addInitScript(s => { let x = s; window.__seed = n => { x = n; }; Math.random = () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; }; window.__auto = false; }, seed);
  // fast: frames as quick as the CPU allows instead of 60 per second, no pauses for the eye. For balance runs.
  if (fast) await pg.addInitScript(() => {
    const ch = new MessageChannel(); let q = []; ch.port1.onmessage = () => { const l = q; q = []; const t = performance.now(); for (const f of l) f(t); };
    window.requestAnimationFrame = f => { q.push(f); if (q.length === 1) ch.port2.postMessage(0); return 0; };
    const st = window.setTimeout; window.setTimeout = (f, ms, ...a) => st(f, ms <= 400 ? 0 : ms, ...a);
  });
  if (order) await pg.addInitScript(o => localStorage.setItem('hb_next', JSON.stringify(o)), order);          // what Era.go leaves for the next start
  if (before) await pg.addInitScript(before);
  await pg.route(/^https:/, r => { const u = r.request().url(); if (!u.includes('cdn.jsdelivr.net')) return r.abort();
    r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(path.join(__dirname, u.includes('CSS2D') ? 'css2d.js' : u.includes('GLTF') ? 'gltf.js' : 'three.js'), 'utf8') }); });
  await pg.route('**/index.html', r => { let h = fs.readFileSync(index, 'utf8').replace(/,\s*"integrity": \{[^}]*\}/, ''); const i = h.lastIndexOf('</script>');
    h = h.slice(0, i) + '\nwindow.__T = {' + names(h).map(n => `get ${n}() { return ${n}; }`).join(', ') + '};\n' + h.slice(i);
    if (auto) {
      const swap = (a, b) => { const x = h.replace(a, b); if (x === h) throw new Error('hook not found: ' + a); h = x; };
      swap('tw.t += dt * (tw.fast && game.hurry ? 4 : 1);', 'tw.t += 99;'); swap(/const AI_PAUSE = [\d.]+/, 'const AI_PAUSE = 0');
      swap("if (u.side === 'player' && !b.auto) {", "if (u.side === 'player' && !b.auto && !window.__auto) {");
    }
    r.fulfill({ contentType: 'text/html', body: h }); });
  const ready = () => pg.waitForFunction(() => window.__T && ['intro', 'world'].includes(window.__T.game.mode), null, { timeout: 60000 });
  await pg.goto('file://' + REPO + '/index.html'); await ready();
  return { br, pg, errs, ready, quiet: () => pg.evaluate(() => { const T = window.__T; T.Narrator.hint = T.Narrator.speak = T.Narrator.say = () => {}; T.Sfx.muted = true; for (const t of Object.keys(T.DATA.units)) T.Figures.templates[t] = null; }) };
}
module.exports = { open, REPO };
