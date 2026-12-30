// Stirbt der Lich zu Beginn seines eigenen Zugs (Gift), darf nur dieser Zug enden: Die nächste Einheit muss ihren Zug behalten.
// Und wer sich wieder zusammensetzt, zählt nicht als negative Verluste.
const { open } = require('./harness');
(async () => {
  const { br, pg, errs, quiet } = await open({ auto: false }); await quiet();
  const r = await pg.evaluate(async () => {
    const T = window.__T, { game, DATA, Battle, Campaign, NODE_BY_ID } = T, wait = ms => new Promise(f => setTimeout(f, ms));
    T.Story.on = T.Story.gain = T.Story.memory = T.Story.beforeBattle = async () => {}; T.SaveGame.save = () => {}; Battle.offerWithdraw = () => {}; window.__forceArrival = 'UPROAR';
    T.startGame(Campaign.create()); const c = game.campaign; c.army = [{ type: 'lich', hp: 5 }]; for (const [t, n] of [['skelett', 12], ['ghul', 10]]) for (let i = 0; i < n; i++) c.army.push({ type: t, hp: DATA.units[t].hp });
    await Battle.start(NODE_BY_ID.undeloh); const b = game.battle, out = {};
    for (let i = 0; i < 200 && !(b.current && b.current.side === 'player' && !b.busy); i++) await wait(20);
    // Everybody else waits, then the Lich is next with deadly poison, after him the ghouls.
    const lich = b.units.find(u => u.type === 'lich'), ghul = b.units.find(u => u.type === 'ghul'), sk = b.units.find(u => u.type === 'skelett');
    Battle.endTurn();      // the next turn starts a moment later
    for (const u of b.units) u.nextTick = 90000; lich.nextTick = b.lastTick + 1; ghul.nextTick = b.lastTick + 2; lich.shield = 0; lich.hp = 1; T.Abilities.addStatus(lich, 'POISONED', 5, 500);
    await wait(2500);
    out.lich = lich.alive; out.current = b.current.type; out.streak = b.streak; out.tick = ghul.nextTick;
    // 3 skeletons left of 12 die: a quarter of the 12 stands up again.
    sk.hp = 1; sk.reassembled = false; const n = b.log.length; Battle.applyDamage(sk, 999, ghul, 'PIERCE'); out.log = b.log.slice(n).map(l => l.text).filter(t => /-\d+×/.test(t)); return out;
  });
  await br.close(); const ok = !r.lich && r.current === 'ghul' && r.streak === 1 && !r.log.length && !errs.length;
  console.log(ok ? 'ok   Zug nach dem Fall des Lichs bleibt erhalten, keine negativen Verluste' : 'FEHLER', ok ? '' : JSON.stringify(r), errs); process.exit(ok ? 0 : 1);
})();
