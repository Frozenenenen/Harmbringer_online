// Spielstände: jeder neue Feldzug bekommt einen leeren Platz, der alte bleibt; bei fünf vollen fragt das Spiel. Ältere Stände, Laden, Löschen, Datei, Epochen, Testfeldzug.
// Aufruf: node tools/test/slots.js [Bild.png]
const { open } = require('./harness');
(async () => {
  const { br, pg, errs, ready, quiet } = await open({}); const out = [], fail = (x, t) => x || out.push(t), KEY = 'harmbringer_save_v1';
  const reload = async f => { await Promise.all([pg.waitForNavigation(), pg.evaluate(f)]); await ready(); await pg.waitForFunction(() => window.__T.game.view.army, null, { timeout: 60000 }); await pg.waitForTimeout(300); await quiet(); await still(); };
  const still = () => pg.evaluate(() => { const T = window.__T; T.Story.on = T.Story.gain = async () => {}; });
  const slots = () => pg.evaluate(K => [0, 1, 2, 3, 4].map(i => { const w = JSON.parse(localStorage.getItem(K + '_slot' + i) || 'null'); return w ? w.c.resources.bones : 0; }), KEY);
  const click = t => pg.evaluate(t => { const b = [...document.querySelectorAll('#modalBody button')].find(b => b.textContent === t); if (!b) throw new Error('Knopf fehlt: ' + t + ' in ' + document.getElementById('modalBody').innerText.slice(0, 200)); b.click(); }, t);
  const bones = n => pg.evaluate(n => { const T = window.__T; T.game.campaign.resources.bones = n; T.SaveGame.save(); return T.game.campaign.slot; }, n);
  await quiet(); await still();
  // A save from before (without a slot) keeps its content and gets a place.
  await pg.evaluate(K => { const T = window.__T, c = T.Campaign.create(); c.resources.bones = 111; delete c.slot; localStorage.setItem(K, JSON.stringify(c)); T.showIntro(); }, KEY); await click('Fortsetzen'); fail(await bones(111) === 0, 'alter Stand ohne Platz');
  // Four new campaigns from the start window and the menu.
  for (let i = 1; i < 5; i++) {
    if (i % 2) { await pg.evaluate(() => window.__T.showIntro()); await click('Erwachen'); } else await pg.evaluate(() => document.getElementById('btnNewGame').click());
    await click('Erwachen'); await pg.waitForTimeout(100); fail(await bones(1000 + i) === i, `Feldzug ${i + 1} nicht auf Platz ${i + 1}`);
  }
  fail((await slots()).join() === '111,1001,1002,1003,1004', 'Plätze: ' + await slots());
  // All full: the game asks; going back changes nothing, choosing overwrites only that one.
  const full = async () => { await pg.evaluate(() => window.__T.showIntro()); await click('Erwachen'); await click('Erwachen'); return pg.evaluate(() => document.getElementById('modalBody').innerText); };
  fail(/Welcher Spielstand soll weg/.test(await full()), 'keine Frage bei fünf vollen Plätzen'); if (process.argv[2]) await pg.screenshot({ path: process.argv[2] });
  await click('Zurück'); fail((await slots()).join() === '111,1001,1002,1003,1004', 'Zurück ändert die Plätze'); await full(); await pg.evaluate(() => document.querySelector('[data-over="2"]').click()); await pg.waitForTimeout(100);
  fail(await bones(2222) === 2 && (await slots()).join() === '111,1001,2222,1003,1004', 'Überschreiben: ' + await slots());
  // Loading plays on in that slot; deleting asks first; a file takes the free place.
  await pg.evaluate(() => { const T = window.__T; T.startGame(T.SaveGame.readSlot(1).c); }); fail(await bones(1500) === 1 && (await slots()).join() === '111,1500,2222,1003,1004', 'Laden: ' + await slots());
  await pg.evaluate(() => { const T = window.__T; T.SaveGame.open(); document.querySelector('[data-sv="del"][data-i="3"]').click(); }); fail((await slots())[3] === 1003, 'löscht ohne Nachfrage'); await click('Löschen'); fail((await slots())[3] === 0, 'löscht nicht');
  await pg.evaluate(() => { const T = window.__T; T.SaveGame.importText(JSON.stringify({ c: { ...T.game.campaign, slot: 0, runId: 'fremd1', resources: { ...T.game.campaign.resources, bones: 77 } } })); }); fail(await bones(78) === 3 && (await slots()).join() === '111,1500,2222,78,1004', 'Datei: ' + await slots());
  // The next epoch stays in the slot of its campaign, a test campaign takes none and gives the real one back.
  await reload(() => window.__T.Era.nextRound(window.__T.game.campaign)); let y = await pg.evaluate(() => [window.__T.Era.year, window.__T.game.campaign.slot]); fail(y.join() === '1471,3', 'nächste Epoche: ' + y); await bones(88);
  await reload(() => window.__T.DebugEra.jump()); await bones(5); fail((await slots()).join() === '111,1500,2222,88,1004', 'Testfeldzug schreibt in einen Platz: ' + await slots());
  await reload(() => window.__T.DebugEra.restore()); fail(await bones(89) === 3 && (await slots()).join() === '111,1500,2222,89,1004', 'zurück vom Test: ' + await slots());
  await reload(() => { const T = window.__T; T.startGame(T.SaveGame.readSlot(0).c); }); y = await pg.evaluate(() => [window.__T.Era.year, window.__T.game.campaign.slot, window.__T.game.campaign.resources.bones]); fail(y.join() === '1371,0,111', 'Laden über Epochen: ' + y);
  const size = await pg.evaluate(() => { const T = window.__T, c = T.game.campaign; c.explored = Array.from({ length: 6000 }, (_, i) => [i % 2000, i % 1500, 330]); c.news = Array.from({ length: 400 }, () => ({ d: 100, h: 12, t: 'x'.repeat(120), k: 'world' })); return JSON.stringify(c).length; }); console.log('sehr großer Stand', size); fail(size * 7 < 5e6, 'sieben Stände passen nicht in den Browser-Speicher');
  console.log(out.length, 'Mängel', out); console.log('errs', errs); await br.close(); process.exit(out.length || errs.length ? 1 : 0);
})();
