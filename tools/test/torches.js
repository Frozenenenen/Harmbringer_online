// Wachen mit Fackeln (Kevin, 30.12.2026): nachts und abends tragen Posten und Streifen eine Fackel (Sicht +2),
// alarmiert oder tot lassen sie sie fallen; tagsüber keine Fackeln.
// Aufruf: NODE_PATH=$(npm root -g) node tools/test/torches.js
const { open } = require('./harness');
(async () => {
  const { br, pg, errs, quiet } = await open({}); await quiet(); await pg.evaluate(() => { const T = window.__T; T.Story.on = T.Story.gain = T.Story.beforeBattle = async () => {}; });
  const res = await pg.evaluate(async () => {
    const T = window.__T, { Battle, DATA, NODE_BY_ID, game, Alarm, Weather, TORCH } = T, D = DATA.units, fehler = [];
    for (const t of Object.keys(D)) T.Figures.templates[t] = null; T.Narrator.hint = T.Narrator.speak = () => {}; T.SaveGame.save = () => {}; T.Sfx.muted = true;
    T.startGame(T.Campaign.create()); const c = game.campaign, mk = o => [{ type: 'lich', hp: 60 }, ...Object.entries(o).flatMap(([t, n]) => Array(n).fill(0).map(() => ({ type: t, hp: D[t].hp })))];
    const fight = async hour => { window.__forceArrival = 'SURPRISE'; c.hour = hour; c.army = mk({ ghul: 6 }); c.nodeId = 'celle'; await Battle.start(NODE_BY_ID.celle); return game.battle; };
    const out = {};
    // Night: posts and patrols carry torches, sleepers and resters do not; sight +2.
    let b = await fight(1), es = b.units.filter(u => u.side === 'enemy');
    const bearers = es.filter(u => u.torch);
    out.nacht = { wachen: es.filter(u => u.role === 'post' || u.role === 'patrol').length, fackeln: bearers.length, zeit: b.time };
    if (!bearers.length) fehler.push('nachts trägt keine Wache eine Fackel');
    if (es.some(u => u.torch && (u.role === 'rest' || u.asleep))) fehler.push('Ruhende oder Schlafende tragen Fackeln');
    if (bearers.length) { const e = bearers[0], with_ = Weather.sightOf(b, e); e.torch = false; const without = Weather.sightOf(b, e); e.torch = true;
      out.sicht = [without, with_]; if (with_ - without !== TORCH.sight) fehler.push(`Fackel gibt Sicht ${with_ - without} statt ${TORCH.sight}`); }
    // Alarm: the torch falls.
    if (bearers.length) { const e = bearers[0]; Alarm.set(e, 'alarmed', 'Test'); if (e.torch) fehler.push('alarmiert trägt er die Fackel weiter');
      if ((b.torchesDown || []).length !== 1) fehler.push('keine Fackel am Boden nach Alarm'); }
    // Death: the torch falls.
    if (bearers.length > 1) { const e = bearers[1]; Battle.kill(e); if (e.torch || (b.torchesDown || []).length !== 2) fehler.push('Fackel fällt beim Tod nicht'); }
    T.Battle.exit(); delete window.__forceArrival;
    // Day: no torches.
    b = await fight(12); out.tag = b.units.filter(u => u.side === 'enemy' && u.torch).length; if (out.tag) fehler.push('tagsüber tragen Wachen Fackeln');
    T.Battle.exit();
    return { out, fehler };
  });
  console.log(JSON.stringify(res.out)); for (const f of res.fehler) console.log('FEHL ' + f);
  console.log('errs', errs.slice(0, 5)); await br.close(); process.exit(res.fehler.length || errs.length ? 1 : 0);
})();
