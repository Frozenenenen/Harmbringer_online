// Echte Grafik: Bildschirmfotos von Weltkarte und Kampf mit echtem three.js r160 (Software-Rendering, langsam).
// Braucht eine Kopie von three.js r160: THREE_DIR=<Ordner> (git clone --branch r160 https://github.com/mrdoob/three.js).
// Aufruf: THREE_DIR=... node tools/test/real.js <Ausgabeordner> welt|kampf [Ort] [Entfernung,…] [card|pewter]   HOUR=<0–23>: Uhrzeit (Licht, src/world/light.js)   FACKEL=<n>: Kamera auf Fackel n (Kampf)   FEUER=1: erstes brennbares Ding anzünden
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const REPO = path.join(__dirname, '..', '..'), TD = process.env.THREE_DIR || '/home/claude/mrdoob/three.js', OUT = process.argv[2] || '.', MODE = process.argv[3] || 'welt', AT = process.argv[4] || 'undeloh', DS = (process.argv[5] || '60,160,400').split(',').map(Number), STYLE = process.argv[6] || 'card';
(async () => {
  const br = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), pg = await br.newPage({ viewport: { width: 1280, height: 720 } }); const errs = [];
  pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 600)); });
  await pg.addInitScript(s => { localStorage.setItem('hb_figStyle', s); }, STYLE); if (process.env.TOT) await pg.addInitScript(() => { window.__dead = true; });      // TOT=1: the place belongs to the undead
  await pg.route(/^https:/, r => { const u = r.request().url(), m = u.match(/three@0\.160\.0\/(.*)$/); if (!m) return r.abort(); r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(path.join(TD, m[1].split('?')[0]), 'utf8') }); });
  await pg.route('**/index.html', r => { let h = fs.readFileSync(path.join(REPO, 'index.html'), 'utf8').replace(/,\s*"integrity": \{[^}]*\}/, ''); const i = h.lastIndexOf('</script>');
    h = h.slice(0, i) + '\nwindow.__T = { Battle, DATA, NODE_BY_ID, game, Narrator, UI, SaveGame, Sfx, Campaign, startGame, Fow, Settlements, WorldModels, OBJECT_KINDS, Light, Torches, Fire, hexToWorld };\n' + h.slice(i);
    // Draw only on demand: the software renderer is far too slow for a running loop.
    h = h.replace(/function frame\(now\) \{\s*requestAnimationFrame\(frame\);/, 'window.__frame = n => frame(n); function frame(now) {'); r.fulfill({ contentType: 'text/html', body: h }); });
  await pg.goto('file://' + REPO + '/index.html'); await pg.waitForFunction(() => window.__T && window.__T.game.view && window.__T.game.view.terrain, null, { timeout: 90000 }); await pg.waitForTimeout(1500);
  await pg.evaluate(async ([MODE, AT, OFF, HOUR]) => { const T = window.__T, { game, DATA } = T; T.Narrator.hint = T.Narrator.say = T.Narrator.speak = () => {}; T.SaveGame.save = () => {}; T.Sfx.muted = true; window.__forceArrival = 'SURPRISE'; window.__fillNow = true; window.__off = OFF;
    T.startGame(T.Campaign.create()); T.UI.closeModal(); T.Fow.off = true; const c = game.campaign; c.debugNoFog = true; if (HOUR != null) c.hour = HOUR; document.getElementById('modal').classList.add('hidden');
    if (MODE === 'kampf') { const mk = (t, n) => Array(n).fill(0).map(() => ({ type: t, hp: DATA.units[t].hp })); c.army = [{ type: 'lich', hp: 60 }, ...mk('ghul', 12), ...mk('skelett', 8), ...mk('bogner', 6), ...mk('leichenhund', 4)]; c.nodeId = AT; await T.Battle.start(T.NODE_BY_ID[AT]); }
    else { const n = T.NODE_BY_ID[AT]; if (window.__dead) { c.owners[AT] = 'UNDEAD'; T.Settlements.sync(); } game.view.cam.lookAtTile(n.q + (window.__off || [6, 3])[0], n.r + (window.__off || [6, 3])[1]); }
  }, [MODE, AT, process.env.OFF ? process.env.OFF.split(',').map(Number) : null, process.env.HOUR != null ? +process.env.HOUR : null]);
  if (process.env.NUR) await pg.addStyleTag({ content: 'body * { visibility: hidden !important; } canvas { visibility: visible !important; }' });      // NUR=1: only the world, no windows
  for (const d of DS) {
    const ms = await pg.evaluate(async ([d, YAW, FACKEL, FEUER]) => { const T = window.__T; T.Light.cur = null;      // light snaps to its target instead of gliding
      if (FEUER && T.game.battle) { const f = T.game.battle.field, p = f.props.find(p => T.Fire.thing(p.tiles[0])); if (p && !T.Fire.burning(p.tiles[0])) { T.Fire.ignite(T.Fire.thing(p.tiles[0]), null); const w = T.hexToWorld(p.tiles[0].q, p.tiles[0].r); T.game.view.cam.pivot.set(w.x, p.tiles[0].y, w.z); } }      // FEUER=1: set the first burnable thing alight and look at it
      const tl = T.Torches.list[FACKEL == null ? -1 : FACKEL]; if (tl) T.game.view.cam.pivot.set(tl.at.x, tl.at.y - 3.6, tl.at.z);      // FACKEL=<n>: look at torch n
      T.game.view.cam.distance = d; if (YAW != null) T.game.view.cam.yaw = YAW; let t = 0; for (let k = 0; k < 6; k++) { t = performance.now(); window.__frame(performance.now()); if (k === 1) await new Promise(r => setTimeout(r, 2500)); } const g = T.game.view.renderer.info.render; return { d, calls: g.calls, tris: g.triangles, torches: T.Torches.list.length, carried: T.Torches.carried().length, lights: T.Torches.pool.length }; }, [d, process.env.YAW ? +process.env.YAW : null, process.env.FACKEL != null ? +process.env.FACKEL : null, !!process.env.FEUER]);
    console.log(JSON.stringify(ms)); await pg.screenshot({ path: path.join(OUT, `${MODE}_${AT}_${d}.png`), timeout: 90000 });
  }
  console.log('errs', errs.slice(0, 6)); await br.close();
})();
