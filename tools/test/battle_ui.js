// Bildschirmfoto der Kampf-Oberfläche und ihr Flächenanteil. Aufruf: node tools/test/battle_ui.js <Ausgabe.png> [Breite] [Höhe]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const REPO = path.join(__dirname, '..', '..'), W = +(process.argv[3] || 1600), H = +(process.argv[4] || 900);
(async () => {
  const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: W, height: H } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.route('https://cdn.jsdelivr.net/**', r => { const u = r.request().url(); r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(path.join(__dirname, u.includes('CSS2D') ? 'css2d.js' : u.includes('GLTFLoader') ? 'gltf.js' : 'three.js'), 'utf8') }); });
  await pg.route('**/index.html', r => { let h = fs.readFileSync(path.join(REPO, 'index.html'), 'utf8').replace(/,\s*"integrity": \{[^}]*\}/, ''); const i = h.lastIndexOf('</script>');
    r.fulfill({ contentType: 'text/html', body: h.slice(0, i) + '\nwindow.__T = { Battle, DATA, NODE_BY_ID, game, Figures, Narrator, UI, SaveGame, Sfx, Campaign, startGame };\n' + h.slice(i) }); });
  await pg.goto('file://' + REPO + '/index.html'); await pg.waitForTimeout(4500);
  await pg.evaluate(async () => { const T = window.__T, D = T.DATA.units; for (const t of Object.keys(D)) T.Figures.templates[t] = null; T.Narrator.hint = () => {}; T.Narrator.say = () => {}; T.Narrator.speak = () => {}; T.SaveGame.save = () => {}; T.Sfx.muted = true;
    T.startGame(T.Campaign.create()); const c = T.game.campaign; c.army = [{ type: 'lich', hp: D.lich.hp }]; for (const [t, n] of [['ghul', 12], ['skelett', 8], ['bogner', 6], ['nekromant', 1], ['leichenhund', 4]]) for (let i = 0; i < n; i++) c.army.push({ type: t, hp: D[t].hp });
    c.nodeId = 'celle'; await T.Battle.start(T.NODE_BY_ID.celle); document.querySelectorAll('#story').forEach(e => e.remove()); });
  await pg.waitForTimeout(2500);
  await pg.evaluate(() => { const T = window.__T; document.querySelectorAll('#story').forEach(e => e.remove()); document.getElementById('labels').style.display = 'none'; T.UI.closeModal(); T.game.battle.busy = false; T.UI.updateBattle(); T.UI.renderHoverCard(T.game.battle.units.find(u => u.side === 'enemy')); });
  await pg.waitForTimeout(300); await pg.screenshot({ path: process.argv[2] || 'kampf_ui.png' });
  console.log(await pg.evaluate(() => { const out = []; for (const e of document.querySelectorAll('body *')) { const r = e.getBoundingClientRect(), s = getComputedStyle(e); if (e.id && r.width * r.height > 2500 && s.visibility !== 'hidden' && e.id !== 'app' && !['labels'].includes(e.id) && ['absolute', 'fixed'].includes(s.position)) out.push(`${e.id}: ${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}x${Math.round(r.height)} = ${(100 * r.width * r.height / innerWidth / innerHeight).toFixed(1)} %`); } return out.join('\n'); }));
  console.log('errs', errs); await br.close();
})();
