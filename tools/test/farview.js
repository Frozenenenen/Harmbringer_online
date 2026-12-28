// Prüft die Sichtweite beim Herauszoomen: Bei jeder Zoomstufe stehen die Orte im Bild vollständig da (alle Gebäude), und die Bepflanzung stößt nicht an ihre Obergrenze, und der Nebel des Krieges verdeckt zu Beginn nur einen kleinen Teil des Bilds.
// Aufruf: node tools/test/farview.js [-v]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const REPO = path.join(__dirname, '..', '..'), TD = process.env.THREE_DIR || '/home/claude/mrdoob/three.js', V = process.argv.includes('-v');
(async () => {
  const br = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), pg = await br.newPage({ viewport: { width: 640, height: 360 } });
  await pg.route(/^https:/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); if (!m) return r.abort(); r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(path.join(TD, m[1].split('?')[0]), 'utf8') }); });
  await pg.route('**/index.html', r => { let h = fs.readFileSync(path.join(REPO, 'index.html'), 'utf8').replace(/,\s*"integrity": \{[^}]*\}/, ''); const i = h.lastIndexOf('</script>'); h = h.slice(0, i) + '\nwindow.__T = { game, SaveGame, Sfx, Campaign, startGame, Settlements, WorldModels, CAM, THREE, Fow, worldToHex, DATA, hexToWorld };\n' + h.slice(i); h = h.replace(/function frame\(now\) \{\s*requestAnimationFrame\(frame\);/, 'window.__frame = n => frame(n); function frame(now) {'); r.fulfill({ contentType: 'text/html', body: h }); });
  await pg.goto('file://' + REPO + '/index.html'); await pg.waitForFunction(() => window.__T && window.__T.game.view && window.__T.game.view.terrain, null, { timeout: 90000 });
  const out = await pg.evaluate(async () => {
    const T = window.__T, { game, Settlements, WorldModels, THREE } = T; T.SaveGame.save = () => {}; T.Sfx.muted = true; T.startGame(T.Campaign.create()); Settlements.drawSprites(new Set()); const v = game.view, res = [];
    // Every model counts as loaded: only the choice of what is drawn matters here.
    WorldModels.request = () => {}; for (const l of Object.values(WorldModels.kinds)) for (const m of l) m.state = 2; const drawn = new Set(); WorldModels.add = (m, x, y, z) => drawn.add(x + '|' + z); WorldModels.end = () => {}; const n = T.DATA.nodes.find(x => x.id === 'lueneburg');
    for (const d of [60, 160, 320, 480, T.CAM.maxZoom]) {
      v.cam.lookAtTile(n.q, n.r); v.cam.distance = d; const p = v.cam.pivot; v.camera.position.set(p.x, p.y + d * 0.82, p.z + d * 0.57); v.camera.lookAt(p); v.camera.updateMatrixWorld();
      drawn.clear(); Settlements.select(true); drawn.clear(); Settlements.select(true); let all = 0, miss = 0; const q = new THREE.Vector3();
      for (const it of Settlements.items) for (const o of it.list) { q.set(o.x, o.y, o.z).project(v.camera); if (Math.abs(q.x) > 1 || Math.abs(q.y) > 1 || q.z > 1 || !o.model || o.loose) continue; all++; if (!drawn.has(o.x + '|' + o.z)) miss++; }
      window.__fillNow = true; for (let i = 0; i < 4; i++) { v.vegetation.sig = ''; v.vegetation.update(v.cam.pivot, d, v.camera); }
      // Fog of war, looking flatter (35 degrees) from the barrow at the start: share of the picture whose land is not black.
      const g = T.DATA.nodes.find(x => x.type === 'PHYLACTERY'); v.cam.lookAtTile(g.q, g.r); const o = v.cam.pivot; v.camera.position.set(o.x, o.y + d * 0.57, o.z + d * 0.82); v.camera.lookAt(o); v.camera.updateMatrixWorld(); T.Fow.refresh(); let seen = 0, pts = 0;
      for (let y = -0.95; y <= 0.96; y += 0.1) for (let x = -0.95; x <= 0.96; x += 0.1) { const r = new THREE.Vector3(x, y, 0.5).unproject(v.camera).sub(v.camera.position), t = -v.camera.position.y / r.y; if (t < 0 || t > d * 3 / r.length()) continue; const [hq, hr] = T.worldToHex(v.camera.position.x + r.x * t, v.camera.position.z + r.z * t); if (hq < 0 || hr < 0 || hq > 2016 || hr > 1582) continue; pts++; if (T.Fow.val(hq, hr) > 50) seen++; }
      res.push({ d, land: Math.round(seen / pts * 100), all, miss, plants: v.vegetation.drawn, cap: v.vegetation.field.capacity });
    } return res; });
  await br.close(); let bad = 0; for (const r of out) { const full = r.plants >= r.cap * 0.98; const dark = r.land < (r.d > 320 ? 85 : 99); if (r.miss || full || !r.all || dark) bad++; if (V || r.miss || full || dark) console.log(`Zoom ${r.d}: ${r.all} Gebäude im Bild, ${r.miss} fehlen; ${r.plants} Pflanzen (Grenze ${r.cap}); ${r.land} % des Lands zu Beginn sichtbar`); }
  console.log(bad ? `${bad} Zoomstufen mit Lücken` : 'Sichtweite wächst mit dem Zoom'); process.exitCode = bad ? 1 : 0;
})();
