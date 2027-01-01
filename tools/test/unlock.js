// Schritt für Schritt (Kevin, 02.01.2027): Pfade nach dem 1. Kampf, Gebäude nach dem 3., Forschung nach dem ersten
// mittelgroßen Ort; Wissens-Hinweis nach Klöstern; Heimsuchungen erst per Knopf; Ladepfeil beim Angreifen.
// Aufruf: NODE_PATH=$(npm root -g) node tools/test/unlock.js
const { open } = require('./harness');
(async () => {
  const { br, pg, errs, quiet } = await open({}); await quiet();
  const res = await pg.evaluate(() => {
    const T = window.__T, { game, Unlock, Base, UI, DATA, Knowledge, Glory } = T, fehler = [], out = {};
    T.startGame(T.Campaign.create()); const c = game.campaign; UI.closeModal();
    const tabs = () => ['lich', 'build', 'research'].filter(k => Unlock.has(k)).join(',');
    const todo = () => UI.todoList().map(t => t.key).join(',');
    out.start = tabs(); if (Unlock.any()) fehler.push('am Anfang ist schon etwas offen: ' + tabs());
    Base.open(); if (!document.getElementById('modal').classList.contains('hidden')) fehler.push('Hügelgrab öffnet sich am Anfang');
    if (todo()) fehler.push('Aufforderungen am Anfang: ' + todo());
    c.battles = 1; out.k1 = tabs(); if (out.k1 !== 'lich') fehler.push('nach Kampf 1: ' + out.k1);
    const note1 = Unlock.check(); if (!/Pfade des Lichs/.test(note1)) fehler.push('keine Meldung für die Pfade'); if (Unlock.check()) fehler.push('Meldung kommt zweimal');
    Base.open('build'); const on = document.querySelector('#modalBody .tabs .on'); out.offen = on && on.dataset.tab; if (out.offen !== 'lich') fehler.push('geschlossener Reiter öffnet sich: ' + out.offen);
    if (!document.querySelector('#modalBody [data-tab="build"]').disabled) fehler.push('Reiter Gebäude ist nicht gesperrt'); UI.closeModal();
    c.battles = 3; out.k3 = tabs(); if (out.k3 !== 'lich,build') fehler.push('nach Kampf 3: ' + out.k3);
    const mid = DATA.nodes.find(n => n.size === 32); c.owners[mid.id] = 'UNDEAD'; out.mittel = tabs(); if (out.mittel !== 'lich,build,research') fehler.push('nach mittelgroßem Ort: ' + out.mittel);
    // Knowledge note after a monastery.
    c.resources.knowledge = (c.resources.knowledge || 0) + 3; const kn = Knowledge.victoryHtml(3); if (!/Je mehr Wissen/.test(kn)) fehler.push('Wissens-Hinweis fehlt');
    // Afflictions hidden until the button.
    Glory.choose('Erwachen', 1371, 'Erwachen', () => {}); const box = document.getElementById('setupAff'), btn = document.querySelector('#modalBody [data-aff-toggle]');
    out.heimsuchung = [box.classList.contains('hidden'), !!btn];
    if (!box.classList.contains('hidden')) fehler.push('Heimsuchungen sofort sichtbar'); if (!btn) fehler.push('Knopf Heimsuchungen fehlt');
    btn.click(); if (box.classList.contains('hidden')) fehler.push('Knopf zeigt die Heimsuchungen nicht');
    const cb = box.querySelector('[data-aff]'); cb.checked = true; cb.onchange(); btn.click();
    if (!box.classList.contains('hidden') || Glory.setup.afflictions.length) fehler.push('aus: Heimsuchungen nicht verborgen oder noch gewählt'); UI.closeModal();
    UI.loading(true); const L = document.getElementById('battleLoading'); if (!L || L.classList.contains('hidden')) fehler.push('kein Ladehinweis'); UI.loading(false); if (!L.classList.contains('hidden')) fehler.push('Ladehinweis bleibt');
    return { out, fehler };
  });
  console.log(JSON.stringify(res.out)); for (const f of res.fehler) console.log('FEHL ' + f);
  console.log('errs', errs.slice(0, 5)); await br.close(); process.exit(res.fehler.length || errs.length ? 1 : 0);
})();
