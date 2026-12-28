// Aktionsleiste im Kampf: Zeigt sie richtig an, ob Angriff und Bewegung noch übrig sind? Hat jede Fähigkeit ein Icon? Wird der zweite Zug
// in Folge angezeigt? Aufruf: node tools/test/deck.js [Bild.png]
const { open } = require('./harness');
(async () => {
  let bad = 0;
  for (const era of [0, 1471]) {
    const { br, pg, errs, quiet } = await open({ before: era ? `localStorage.setItem('harmbringer_save_v1', JSON.stringify({ era: ${era}, ngLevel: 1 }))` : null }); await quiet();
    const r = await pg.evaluate(async () => {
      const T = window.__T, { DATA, Battle, Campaign, UI, startGame, game, ABILITY_ICONS, GLYPHS, NODE_BY_ID } = T, out = [], ok = (c, t) => { if (!c) out.push(t); }, wait = ms => new Promise(r => setTimeout(r, ms));
      for (const id of Object.keys(DATA.abilities)) ok(ABILITY_ICONS[id] && GLYPHS[ABILITY_ICONS[id][0]], 'kein Icon: ' + id);
      T.Story.on = T.Story.gain = T.Story.memory = T.Story.beforeBattle = async () => {}; T.SaveGame.save = () => {}; startGame(Campaign.create());
      const c = game.campaign; c.nodeId = 'celle'; for (const f of Object.keys(DATA.factions)) c.threat[f] = 60; await Battle.start(NODE_BY_ID.celle);
      for (let i = 0; i < 400 && !(game.battle.current && game.battle.current.side === 'player' && !game.battle.busy); i++) await wait(10);
      const b = game.battle, u = b.units.find(x => x.type === 'lich'), foe = b.units.find(x => x.side === 'enemy'); UI.closeModal();
      const slot = k => document.querySelector(`#abilityBar [data-slot="${k}"]`), text = k => slot(k).innerText.replace(/\s+/g, ' ');
      const t = b.field.tiles.find(t => !t.unit && b.field.walkable(t) && T.hexDistance(t.q, t.r, u.q, u.r) === 1); b.field.get(foe.q, foe.r).unit = null; foe.q = t.q; foe.r = t.r; t.unit = foe; foe.alert = 'alarmed';
      b.streak = 1; b.current = b.selected = u; b.busy = false; b.state = 'open'; u.hasMoved = u.hasAttacked = false; u.energy = 9; Battle.computeOptions();
      ok(slot('attack').classList.contains('ready') && /bereit/.test(text('attack')), 'Angriff nicht bereit: ' + text('attack')); ok(slot('move').classList.contains('ready'), 'Bewegung nicht bereit: ' + text('move'));
      ok(document.querySelectorAll('#abilityBar .ability svg').length >= 2, 'Fähigkeiten ohne Icon'); ok(!document.querySelector('[data-ab="LichSoulDrain"]').disabled, 'Seelenentzug gesperrt');
      u.hasAttacked = true; Battle.computeOptions();
      ok(slot('attack').classList.contains('used') && /verbraucht/.test(text('attack')), 'Angriff nicht verbraucht: ' + text('attack')); ok(/noch \d/.test(text('move')), 'Rest der Bewegung fehlt: ' + text('move'));
      ok(document.querySelector('[data-ab="LichSoulDrain"]').disabled, 'Fähigkeit trotz verbrauchtem Angriff frei');
      u.hasMoved = true; Battle.computeOptions(); ok(slot('move').classList.contains('used'), 'Bewegung nicht verbraucht: ' + text('move'));
      u.nextTick = -1e6; Battle.endTurn(); await wait(300);
      ok(b.current === u && b.streak === 2 && /2\. Zug in Folge/.test(document.querySelector('.deckHead').innerText), `Zweiter Zug nicht gezeigt (${b.streak})`); ok(slot('attack').classList.contains('ready'), 'Neuer Zug ohne Angriff');
      return out;
    });
    if (process.argv[2] && !era) { await pg.waitForTimeout(1800); await pg.evaluate(() => { document.querySelectorAll('#story').forEach(e => e.remove()); document.getElementById('labels').style.display = 'none'; }); await pg.screenshot({ path: process.argv[2] }); }
    console.log(era || 1371, r.length, 'Mängel'); r.forEach(x => console.log('  ', x)); console.log('errs', errs); bad += r.length + errs.length; await br.close();
  }
  process.exit(bad ? 1 : 0);
})();
