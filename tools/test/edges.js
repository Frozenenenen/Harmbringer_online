// Kamera per Maus am Bildschirmrand: alle vier Seiten, Weltkarte und Kampf, auch über den Leisten.
// Aufruf: NODE_PATH=$(npm root -g) node tools/test/edges.js
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const REPO = path.join(__dirname, '..', '..');
(async () => {
  const br = await chromium.launch(); const W = 1500, H = 850, pg = await br.newPage({ viewport: { width: W, height: H } }); const errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  await pg.route('https://cdn.jsdelivr.net/**', r => { const u = r.request().url(); r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(path.join(__dirname, u.includes('CSS2D') ? 'css2d.js' : u.includes('GLTFLoader') ? 'gltf.js' : 'three.js'), 'utf8') }); });
  await pg.route('**/index.html', r => { let h = fs.readFileSync(path.join(REPO, 'index.html'), 'utf8').replace(/,\s*"integrity": \{[^}]*\}/, ''); const i = h.lastIndexOf('</script>');
    h = h.slice(0, i) + '\nwindow.__T = { Battle, game, newGame, DATA, Figures, NODE_BY_ID, Narrator, UI, Sfx, SaveGame, Story };\n' + h.slice(i); r.fulfill({ contentType: 'text/html', body: h }); });
  await pg.goto('file://' + REPO + '/index.html'); await pg.waitForTimeout(6000);
  await pg.evaluate(() => { const T = window.__T; T.newGame(); for (const t of Object.keys(T.DATA.units)) T.Figures.templates[t] = null; T.Narrator.hint = () => {}; T.Narrator.say = () => {}; T.SaveGame.save = () => {}; T.Sfx.muted = true; const cv = T.game.view.renderer.domElement; cv.style.cssText = 'position:absolute;left:0;top:0;width:100vw;height:100vh;display:block'; if (!cv.isConnected) document.getElementById('app').prepend(cv); });
  await pg.waitForTimeout(500);
  const clear = () => pg.evaluate(() => { document.querySelectorAll('#story').forEach(e => e.remove()); window.__T.UI.closeModal && window.__T.UI.closeModal(); });
  const pts = { links: [2, 420], rechts: [W - 3, 420], oben: [600, 2], unten: [600, H - 3], unten_rechts: [W - 3, H - 3], mitte: [600, 420], leiste_innen: [W - 80, 420] };
  const run = async label => {
    for (const [n, [x, y]] of Object.entries(pts)) {
      await pg.mouse.move(600, 420); await clear();
      const a = await pg.evaluate(() => { const c = window.__T.game.view.cam; c.follow = null; c.yaw = 0; const b = c.bounds; c.pivot.x = (b.minX + b.maxX) / 2; c.pivot.z = (b.minZ + b.maxZ) / 2; return [c.pivot.x, c.pivot.z]; });
      await pg.mouse.move(x, y); await pg.waitForTimeout(700);
      const r = await pg.evaluate(([x, y]) => { const c = window.__T.game.view.cam, e = document.elementFromPoint(x, y), up = []; for (let k = e; k && k !== document.body; k = k.parentElement) if (k.id) up.push(k.id); return { p: [c.pivot.x, c.pivot.z], el: e && e.tagName + ' ' + up.join('<') }; }, [x, y]);
      console.log(label.padEnd(6), n.padEnd(13), 'dx', (r.p[0] - a[0]).toFixed(1).padStart(8), 'dz', (r.p[1] - a[1]).toFixed(1).padStart(8), r.el);
    }
  };
  await run('Karte');
  await pg.evaluate(() => { const T = window.__T, c = T.game.campaign; c.army = [{ type: 'lich', hp: 60 }, { type: 'ghul', hp: T.DATA.units.ghul.hp }]; const n = Object.values(T.NODE_BY_ID).find(x => x.type === 'village') || Object.values(T.NODE_BY_ID)[3]; c.nodeId = n.id; T.Battle.start(n); });
  await pg.waitForTimeout(2500); await clear();
  console.log('Modus', await pg.evaluate(() => window.__T.game.mode)); await run('Kampf');
  console.log('errs', JSON.stringify(errs)); await br.close();
})();
