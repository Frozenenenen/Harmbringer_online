// Heldentaten: Schaden und Erschlagene je Truppe, Held der Schlacht im Ergebnisfenster, Zahlen im Einheitenbuch, neuer Beiname.
// Aufruf: node tools/test/deeds.js [Bild.png]
const { open } = require('./harness');
(async () => {
  const { br, pg, errs, quiet } = await open({}); await quiet();
  const r = await pg.evaluate(async () => {
    const T = window.__T, { game, UI, Battle, Deeds, DATA } = T, out = [], wait = ms => new Promise(r => setTimeout(r, ms)), body = document.getElementById('modalBody');
    T.Story.on = T.Story.gain = T.Story.memory = T.Story.beforeBattle = async () => {}; T.SaveGame.save = () => {}; T.startGame(T.Campaign.create()); const c = game.campaign, mk = (t, n) => Array.from({ length: n }, () => ({ type: t, hp: DATA.units[t].hp }));
    c.army = [{ type: 'lich', hp: 60 }, ...mk('ghul', 6), ...mk('skelett', 6)]; c.nodeId = 'celle'; c.deeds = { ghul: { battles: 3, slain: 24, dealt: 100 } }; await Battle.start(T.NODE_BY_ID.celle);
    const b = game.battle, of = t => b.units.find(u => u.type === t), foes = b.units.filter(u => u.side === 'enemy'); let life = 0, heads = 0; for (const e of foes) { life += e.hp + (e.shield || 0); heads += T.stackCount(e); }
    Battle.applyDamage(of('ghul'), 3, foes[0], 'SLASH'); foes.forEach((e, i) => { b.over = i < foes.length - 1; Battle.applyDamage(e, 9999, i ? of('ghul') : of('skelett'), 'SLASH'); }); await wait(1500);
    const L = Deeds.list(b), sum = k => L.reduce((s, x) => s + x[k], 0); if (Math.round(sum('dealt')) !== Math.round(life)) out.push(`Schaden ${sum('dealt')} statt ${life}`); if (sum('slain') !== heads) out.push(`Erschlagene ${sum('slain')} statt ${heads}`);
    const text = body.innerText; if (!/Heldentaten/i.test(text) || !/Held der Schlacht/i.test(text) || !text.includes(DATA.units.ghul.name)) out.push('Fenster ohne Held: ' + text.slice(0, 300)); if (!/Gefährlichster Gegner/.test(text)) out.push('gefährlichster Gegner fehlt'); if (!/ist im Land nun gefürchtet|ist im Land nun verhasst/.test(text)) out.push('Beiname fehlt');
    if (/undefined|NaN/.test(body.innerHTML)) out.push('undefined im Fenster'); if (c.deeds.ghul.battles !== 4 || !c.deeds.lich) out.push('Feldzug nicht gezählt: ' + JSON.stringify(c.deeds)); if (!Deeds.line('ghul').includes('4 Schlachten')) out.push('Einheitenbuch ohne Zeile'); return { out, L };
  });
  console.log(r.L.map(x => `${x.type}: ${Math.round(x.dealt)} Schaden, ${x.slain} erschlagen`).join(' · ')); if (process.argv[2]) await pg.screenshot({ path: process.argv[2] });
  console.log(r.out.length, 'Mängel', r.out); console.log('errs', errs); await br.close(); process.exit(r.out.length || errs.length ? 1 : 0);
})();
