// Spielstände: ein weit gespielter Feldzug muss nach Speichern und Laden, im Speicherplatz und als alter Stand gleich bleiben.
// Aufruf: node tools/test/save.js
const { open } = require('./harness');
(async () => {
  const { br, pg, errs, ready, quiet } = await open({ auto: false }); await quiet();
  const fail = []; const check = (n, ok, x = '') => { console.log(ok ? 'ok  ' : 'FEHL', n, ok ? '' : x); if (!ok) fail.push(n); };
  const before = await pg.evaluate(() => { const T = window.__T, { game, Campaign, DATA } = T; T.startGame(Campaign.create()); const c = game.campaign;
    for (const id of ['undeloh', 'soltau', 'ebstorf']) c.owners[id] = 'UNDEAD'; c.nodeId = 'soltau'; Campaign.passDays(20);
    c.army = [{ type: 'lich', hp: 50 }, ...Array(9).fill(0).map(() => ({ type: 'ghul', hp: 11 }))]; c.expeditions = [{ id: 'exp1', leader: 'nekromant', nodeId: 'undeloh', army: [{ type: 'nekromant', hp: 30 }, { type: 'skelett', hp: 8 }] }];
    c.upgrades = ['sharpBones']; c.skills = ['sh1']; c.inventory = ['jagdhorn']; c.equipped = ['jagdhorn']; c.resources = { corpses: 11, bones: 222, souls: 33, knowledge: 4 }; T.Fow.refresh && T.Fow.refresh();
    T.SaveGame.save(); T.SaveGame.writeSlot(1); window.__sig = undefined; return sig(c); function sig(c) { return { day: c.dayCount, node: c.nodeId, owners: c.owners, army: c.army, exp: c.expeditions.map(e => [e.leader, e.nodeId, e.army.length]), up: c.upgrades, sk: c.skills, inv: c.inventory, eq: c.equipped, res: c.resources, threat: c.threat, seen: Campaign.isRevealed(T.NODE_BY_ID.soltau) }; } });
  const sig = `(c => { const T = window.__T; return { day: c.dayCount, node: c.nodeId, owners: c.owners, army: c.army, exp: c.expeditions.map(e => [e.leader, e.nodeId, e.army.length]), up: c.upgrades, sk: c.skills, inv: c.inventory, eq: c.equipped, res: c.resources, threat: c.threat, seen: T.Campaign.isRevealed(T.NODE_BY_ID.soltau) }; })`;
  const same = (n, x) => { for (const k of Object.keys(before)) check(`${n}: ${k}`, JSON.stringify(before[k]) === JSON.stringify(x[k]), `${JSON.stringify(before[k]).slice(0, 200)} -> ${JSON.stringify(x[k]).slice(0, 200)}`); };
  await pg.reload(); await ready(); await quiet();
  same('nach Neuladen', await pg.evaluate(`(async () => { const T = window.__T, c = T.SaveGame.load(); T.startGame(c); return ${sig}(T.game.campaign); })()`));
  same('Speicherplatz', await pg.evaluate(`(async () => { const T = window.__T; T.startGame(T.Campaign.create()); const c = T.SaveGame.readSlot(1); T.startGame(c.c); return ${sig}(T.game.campaign); })()`));
  check('Ort gleich nach dem Laden bekannt', !(await pg.evaluate(() => document.getElementById('info').innerText)).includes('Unbekanntes Land'));
  // Damaged and foreign saves must not break the start.
  const bad = await pg.evaluate(() => { const T = window.__T, out = {}; for (const [n, s] of Object.entries({ leer: '', unsinn: '{"a":', fremd: '{"x":1}', zahl: '5' })) { try { const c = T.SaveGame.parse(s); out[n] = c ? 'geladen' : 'abgelehnt'; } catch (e) { out[n] = 'Absturz ' + e.message; } } return out; });
  for (const [n, r] of Object.entries(bad)) check(`kaputter Stand „${n}“`, r === 'abgelehnt', r);
  console.log('errs', errs); await br.close(); process.exit(fail.length || errs.length ? 1 : 0);
})();
