// Einheitenbuch: alle Seiten, unbekannte Gegner bleiben verborgen, nach dem Kampf bekannt, Klick auf ein Bild.
const { open } = require('./harness');
(async () => {
  const { br, pg, errs, quiet } = await open({}); await quiet();
  const r = await pg.evaluate(async () => {
    const T = window.__T, { game, UI, DATA, Campaign, UnitBook } = T, out = [], body = () => document.getElementById('modalBody'), wait = ms => new Promise(r => setTimeout(r, ms));
    T.Story.on = T.Story.gain = T.Story.memory = T.Story.beforeBattle = async () => {}; T.SaveGame.save = () => {}; T.startGame(Campaign.create()); const c = game.campaign; c.nodeId = 'wilseder_berg';
    UnitBook.open(); const first = UnitBook.list(); if (first.foe.length || !first.hidden) out.push('fremde Gegner von Anfang an bekannt'); if (UnitBook.type !== 'lich') out.push('beginnt nicht mit dem Lich');
    UnitBook.open('wode'); if (UnitBook.type === 'wode') out.push('zeigt unbekannten Gegner');
    UnitBook.meet(Object.keys(DATA.units).filter(t => DATA.units[t].side === 'enemy').map(type => ({ type, side: 'enemy' }))); let n = 0;
    for (const [t, u] of Object.entries(DATA.units)) { if (u.era && u.era > T.Era.year) continue; UnitBook.open(t); await wait(5); const s = body().innerText; n++; if (!s.includes(u.name) || /undefined|NaN|\[object/.test(body().innerHTML)) out.push('Seite ' + t); if (!body().querySelector('canvas')) out.push('keine Bühne ' + t); }
    UI.closeModal(); await wait(60); if (UnitBook.now) out.push('Bühne läuft nach dem Schließen weiter');
    UI.recruitCat = 'all'; UI.openRecruit(); const p = body().querySelector('.recruitRow [data-unit]'); p.click(); if (!body().querySelector('.ubPage')) out.push('Klick auf das Bild öffnet keine Seite');
    [...body().querySelectorAll('.buttons button')].find(b => b.textContent === 'Zurück').click(); if (!body().querySelector('.recLayout')) out.push('Zurück führt nicht zum Rekrutieren');
    return { n, out };
  });
  console.log(r.n, 'Seiten', r.out); console.log('errs', errs); await br.close(); process.exit(r.out.length || errs.length ? 1 : 0);
})();
