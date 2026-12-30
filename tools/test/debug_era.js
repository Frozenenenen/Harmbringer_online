// Debug-Zeitsprung: in jede Epoche mit jedem Erbe, gesicherter Feldzug kommt unverändert zurück, kein Ruhm, Ende auslösen führt in die nächste Epoche.
// Aufruf: node tools/test/debug_era.js [Bild.png]
const { open } = require('./harness');
(async () => {
  const { br, pg, errs, ready, quiet } = await open({}); await quiet(); const out = [], fail = (x, t) => x || out.push(t);
  const go = async (f, a) => { await Promise.all([pg.waitForNavigation(), pg.evaluate(f, a)]); await ready(); await pg.waitForFunction(() => window.__T.game.view.army && window.__T.game.campaign, null, { timeout: 60000 }); await pg.waitForTimeout(300); await quiet(); };
  await pg.evaluate(() => { const T = window.__T; T.Story.on = async () => {}; T.startGame(T.Campaign.create()); const c = T.game.campaign; c.dayCount = 12; c.resources.bones = 1234; T.SaveGame.save(); });
  const state = () => pg.evaluate(() => { const T = window.__T, c = T.game.campaign; return { year: T.Era.year, mode: T.game.mode, up: (c.upgrades || []).length, sk: (c.skills || []).length, used: T.Campaign.commandUsed(), limit: T.Campaign.commandLimit(), own: T.DATA.nodes.filter(n => n.type !== 'PHYLACTERY' && T.Campaign.isConquered(n)).length, at: c.nodeId, jump: !!c.debugJump,
    young: (c.upgrades || []).filter(u => T.Era.data && T.Era.data.upgrades.some(x => x.id === u)).length, slots: new Set((c.upgrades || []).map(id => T.DATA.upgrades.find(u => u.id === id).slot)).size, story: !!document.getElementById('story'), day: c.dayCount, bones: c.resources.bones, types: new Set(c.army.map(u => u.type)).size }; });
  let last = { up: 0 };
  for (const [era, legacy, army, place] of [[1471, '1', 'full', 'end'], [1571, '0.5', 'start', 'mid'], [1671, '1', 'full', 'start'], [1371, '1', 'start', 'start'], [1671, '0', 'start', 'start']]) {
    await go(o => { const D = window.__T.DebugEra; Object.assign(D.pick, o); D.jump(); }, { era, legacy, army, place }); const s = await state(), n = `${era}/${legacy}/${army}/${place}`; console.log(n, JSON.stringify(s));
    fail(s.year === era && s.mode === 'world' && s.jump, n + ': falsche Epoche oder nicht auf der Karte'); fail(!s.story, n + ': Vorspann läuft'); fail(!s.young && s.slots === s.up, n + ': Forschung der neuen Epoche oder doppelte Antwort');
    fail(era === 1371 || legacy === '0' ? !s.up && !s.sk : s.up > 5 && s.sk > 5, `${n}: Erbe ${s.up}/${s.sk}`); if (army === 'full') fail(s.used > s.limit - 30 && s.used <= s.limit && s.types > 4, `${n}: Heer ${s.used}/${s.limit}`);
    fail(s.own === { start: 0, mid: 40, end: 90 }[place], `${n}: ${s.own} Orte`); if (place === 'end') fail(await pg.evaluate(() => { const T = window.__T, a = T.Campaign.armyNode(), b = T.NODE_BY_ID.brocken; return T.Campaign.isEnemy(b) && Math.hypot(a.q - b.q, a.r - b.r) < 150; }), n + ': nicht vor dem Brocken'); last = s;
  }
  const window_ = await pg.evaluate(() => { const T = window.__T; T.DebugEra.open(); const h = document.getElementById('modalBody').innerText, ok = T.Glory.earn('test', 5, 'x') === 0; return { h, ok }; }); fail(/gesicherten Feldzug \(1371, Tag 13\)/.test(window_.h), 'Sicherung fehlt im Fenster: ' + window_.h.slice(-160)); fail(window_.ok, 'Testfeldzug bringt Ruhm');
  if (process.argv[2]) await pg.screenshot({ path: process.argv[2] });
  await go(() => window.__T.DebugEra.restore()); let s = await state(); fail(s.year === 1371 && s.day === 12 && s.bones === 1234 && !s.jump, 'Feldzug nicht zurück: ' + JSON.stringify(s)); fail(await pg.evaluate(() => !window.__T.DebugEra.backup()), 'Sicherung bleibt liegen');
  await pg.evaluate(async () => { const T = window.__T; T.UI.closeModal(); T.Story.on = T.Story.gain = async () => {}; T.DebugEra.finish(); await new Promise(r => setTimeout(r, 300)); }); fail(/Der Brocken ist gefallen/.test(await pg.evaluate(() => document.getElementById('modalBody').innerText)), 'Ende erscheint nicht');
  await go(() => window.__T.Era.nextRound(window.__T.game.campaign)); s = await state(); fail(s.year === 1471 && s.jump, 'nach dem Ende nicht 1471 als Testfeldzug: ' + JSON.stringify(s)); fail(await pg.evaluate(() => !!window.__T.DebugEra.backup()), 'nach dem Ende keine Sicherung');
  console.log(out.length, 'Mängel', out); console.log('errs', errs); await br.close(); process.exit(out.length || errs.length ? 1 : 0);
})();
