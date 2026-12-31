// Zwei Fehler, die der Regelvergleich der Unreal-Fassung gefunden hat (31.12.2026):
// 1. Raids.remove ersetzte die Liste, während Raids.day noch die alte hielt: ein Trupp, der am selben Tag auszog,
//    an dem ein anderer endete, ging verloren.
// 2. Garrisons.defend: powerDefense hat keine Zeile HEAL – ein Trupp mit Priestern ließ den Tageswechsel abstürzen.
// Aufruf: NODE_PATH=$(npm root -g) node tools/test/raid_bugs.js
const { open } = require('./harness');
(async () => {
  const { br, pg, errs, quiet } = await open({}); await quiet();
  const res = await pg.evaluate(() => {
    const T = window.__T, { game, Raids, Garrisons, DATA } = T, fehler = [], out = {};
    T.startGame(T.Campaign.create()); const c = game.campaign;
    // 1. Remove one party while day() holds the list, then a new one sets out into that same list.
    c.raids = [{ id: 'a', q: 0, r: 0, garrison: {} }, { id: 'b', q: 0, r: 0, garrison: {} }];
    const held = Raids.list(); Raids.remove('a'); held.push({ id: 'neu', q: 0, r: 0, garrison: {} });
    out.trupps = Raids.list().map(p => p.id).join(',');
    if (!Raids.list().some(p => p.id === 'neu')) fehler.push('neuer Trupp am Tag eines endenden Trupps geht verloren');
    if (Raids.list().some(p => p.id === 'a')) fehler.push('entfernter Trupp ist noch da');
    // 2. Priests attack an undead garrison.
    const node = DATA.nodes.find(n => n.type !== 'BARROW'); Garrisons.all()[node.id] = [{ type: 'skelett', hp: DATA.units.skelett.hp }, { type: 'ghul', hp: DATA.units.ghul.hp }];
    try { Garrisons.defend(node, { originId: node.id, garrison: { priester: 3, bauer: 4 } }); out.priester = 'ok'; }
    catch (e) { out.priester = e.message; fehler.push('Trupp mit Priestern: ' + e.message); }
    c.raids = []; delete Garrisons.all()[node.id];      // leave no half-made parties for the map to draw
    return { out, fehler };
  });
  await pg.waitForTimeout(500);
  console.log(JSON.stringify(res.out)); for (const f of res.fehler) console.log('FEHL ' + f);
  console.log('errs', errs.slice(0, 5)); await br.close(); process.exit(res.fehler.length || errs.length ? 1 : 0);
})();
