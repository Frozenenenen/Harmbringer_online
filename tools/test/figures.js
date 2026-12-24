// Figurenstile auf dem Kampffeld (Pappe, Zinn): Laden, Umschalten im Kampf, Drehen, Fallen.
// Aufruf: node tools/test/figures.js
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const REPO = path.join(__dirname, '..', '..'), SP = __dirname;
(async () => {
  const br = await chromium.launch(); const pg = await br.newPage({ viewport: { width: 1300, height: 800 } }); const errs = [];
  pg.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')));
  await pg.route('https://cdn.jsdelivr.net/**', r => { const u = r.request().url(); r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(path.join(SP, u.includes('CSS2D') ? 'css2d.js' : u.includes('GLTFLoader') ? 'gltf.js' : 'three.js'), 'utf8') }); });
  await pg.route('**/index.html', r => { let h = fs.readFileSync(path.join(REPO, 'index.html'), 'utf8').replace(/,\s*"integrity": \{[^}]*\}/, ''); const i = h.lastIndexOf('</script>');
    r.fulfill({ contentType: 'text/html', body: h.slice(0, i) + '\nwindow.__T = { FigureStyle, Figures, Battle, BattleView, Campaign, game, DATA, NODE_BY_ID, startGame };\n' + h.slice(i) }); });
  await pg.goto('file://' + REPO + '/index.html'); await pg.waitForTimeout(5000);
  console.log(JSON.stringify(await pg.evaluate(async () => {
    const { FigureStyle: F, Figures, Battle, BattleView, Campaign, game, DATA, NODE_BY_ID, startGame } = window.__T, out = [];
    Figures.parse = async () => { const g = new (class { constructor() { this.userData = { height: 1 }; this.scale = { y: 1, setScalar() {} }; this.position = {}; this.rotation = { y: 0 }; } clone() { return new this.constructor(); } traverse() {} })(); return g; };
    startGame(Campaign.create()); const c = game.campaign; c.army = [{ type: 'lich', hp: 60 }, ...Array(6).fill(0).map(() => ({ type: 'skelett', hp: DATA.units.skelett.hp }))]; c.nodeId = 'undeloh';
    await Battle.start(NODE_BY_ID.undeloh); const b = game.battle; b.busy = false;
    for (let i = 0; i < 3; i++) {
      out.push({ stil: F.get(), pappe: b.units.filter(u => u.view.body.userData.card).map(u => u.type), geladen: [Object.keys(F.cards).filter(k => F.cards[k]), Object.keys(F.pewter).filter(k => F.pewter[k])], knopf: document.getElementById('btnFigures').textContent });
      if (F.get() === 'card') { const u = b.units.find(x => x.type === 'lich'), k = u.view.body.userData.card, r = []; for (const [h, y] of [[0, 0], [Math.PI, 0], [Math.PI / 2, 0], [-Math.PI / 2, 0], [0, Math.PI]]) { u.view.body.rotation.y = h; F.turn(u, y); r.push([k.away ? 'hinten' : 'vorne', k.pivot.scale.x]); } out.push(r); }
      await F.cycle();
    }
    // Zoom: Pappe bleibt weit draußen stehen (nur K „an“ zeigt Scheiben), Zinn wechselt automatisch.
    while (F.get() !== 'card') await F.cycle();
    const w = ms => new Promise(r => setTimeout(r, ms)), cam = game.view.cam, u = b.units.find(x => x.type === 'lich'), zoom = [];
    for (const [style, d, mode] of [['card', 40, 'auto'], ['card', 160, 'auto'], ['card', 160, 'on'], ['card', 160, 'auto'], ['pewter', 160, 'auto'], ['pewter', 40, 'auto']]) {
      while (F.get() !== style) await F.cycle(); cam.distance = d; game.tokenMode = mode; await w(300);
      zoom.push([style, d, mode, u.view.body.visible !== false ? 'Figur' : 'fehlt', u.view.token.visible ? 'Scheibe' : '-', u.view.body.userData.card ? +u.view.body.userData.card.far.toFixed(2) : null].join(' ')); }
    out.push(zoom);
    BattleView.removeUnit(b.units.find(u => u.type === 'skelett')); return out;
  }), null, 1)); await pg.waitForTimeout(800); console.log('errs', errs.slice(0, 5)); await br.close();
})();
