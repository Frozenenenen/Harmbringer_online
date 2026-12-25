// Zoom: bleibt nach dem Kampf erhalten, Grenzen, Aufwand je Zoomstufe, Gelände-Shader übersetzt.
// Aufruf: NODE_PATH=$(npm root -g) node tools/test/zoom.js [altedaten = Datendatei ohne die neue Kampfgrenze]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const REPO = path.join(__dirname, '..', '..');
(async () => {
  const br = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), pg = await br.newPage({ viewport: { width: 1500, height: 850 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message + (e.stack || '').split('\n').slice(1, 3)));
  await pg.route('https://cdn.jsdelivr.net/**', r => { const u = r.request().url(); r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(path.join(__dirname, u.includes('CSS2D') ? 'css2d.js' : u.includes('GLTFLoader') ? 'gltf.js' : 'three.js'), 'utf8') }); });
  await pg.route('**/index.html', r => { let h = fs.readFileSync(path.join(REPO, 'index.html'), 'utf8').replace(/,\s*"integrity": \{[^}]*\}/, ''); const i = h.lastIndexOf('</script>');
    r.fulfill({ contentType: 'text/html', body: h.slice(0, i) + '\nwindow.__T = { Battle, DATA, NODE_BY_ID, game, newGame, Figures, Narrator, UI, SaveGame, Sfx, Campaign, startGame, CAM };\n' + h.slice(i) }); });
  if (process.argv[2] === 'altedaten') await pg.route('**/world_data.js*', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(path.join(REPO, 'data/world_data.js'), 'utf8').replace(/maxZoomBattle: \d+,/, '') }));
  await pg.goto('file://' + REPO + '/index.html'); await pg.waitForTimeout(5000);
  console.log(JSON.stringify(await pg.evaluate(async () => {
    const T = window.__T, { game, Battle, NODE_BY_ID, DATA } = T, out = {}, w = ms => new Promise(r => setTimeout(r, ms));
    for (const t of Object.keys(DATA.units)) T.Figures.templates[t] = null; T.Narrator.hint = () => {}; T.SaveGame.save = () => {}; T.Sfx.muted = true;
    T.startGame(T.Campaign.create()); const cam = game.view.cam; out.start = cam.distance; await w(300);
    for (let i = 0; i < 60; i++) cam.zoom(120); out.karteMax = cam.distance; await w(200);
    cam.distance = 300; cam.yaw = 0.7; cam.zoom(0); await w(600);
    const c = game.campaign; c.army = [{ type: 'lich', hp: 60 }]; c.nodeId = 'undeloh'; await Battle.start(NODE_BY_ID.undeloh); out.kampfStart = cam.distance;
    for (let i = 0; i < 60; i++) cam.zoom(120); out.kampfMax = cam.distance; await w(600);
    Battle.exit(); out.nachKampf = [cam.distance, cam.yaw]; out.gemerkt = localStorage.getItem('hb_zoom');
    c.nodeId = 'undeloh'; await Battle.start(NODE_BY_ID.undeloh); out.zweiterKampf = cam.distance; Battle.exit();
    out.stufen = []; const v = game.view.vegetation;
    for (const d of [60, 160, 240, 320, 480, 640]) { cam.distance = d; await w(150); const t = performance.now(); v.center = [-9999, -9999]; v.update(cam.pivot, d); out.stufen.push({ d, gitterschritt: game.view.terrain.uniforms.stride.value, pflanzenRadius: v.radius, pflanzen: v.drawn, aufbauMs: +(performance.now() - t).toFixed(1) }); }
    return out; }), null, 1));
  const h = fs.readFileSync(path.join(REPO, 'index.html'), 'utf8'), a = h.indexOf('vertexShader: `', h.indexOf('class TerrainRenderer')) + 15, vs = h.slice(a, h.indexOf('`', a));
  console.log('Shader:', await pg.evaluate(vs => { const g = document.createElement('canvas').getContext('webgl2'); if (!g) return 'kein WebGL2'; const s = g.createShader(g.VERTEX_SHADER); g.shaderSource(s, '#version 300 es\nprecision highp float; precision highp int; uniform mat4 viewMatrix, projectionMatrix; in vec3 position;\n' + vs); g.compileShader(s); return g.getShaderParameter(s, g.COMPILE_STATUS) ? 'ok' : g.getShaderInfoLog(s); }, vs));
  console.log('errs', errs.slice(0, 4)); await br.close();
})();
