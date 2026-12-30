// Rückblick: Karte des Feldzugs aus c.trail und (ältere Stände) c.conqueredDay, Regler, Verlust, Fenster von Chronik und Ende, leerer Feldzug.
// Aufruf: node tools/test/retrospect.js [Bild.png]
const { open } = require('./harness');
(async () => {
  const { br, pg, errs, quiet } = await open({}); await quiet();
  const out = await pg.evaluate(async shot => {
    const T = window.__T, { game, UI, Retrospect, Campaign, DATA } = T, out = [], wait = ms => new Promise(r => setTimeout(r, ms)), $ = id => document.getElementById(id), fail = (x, t) => x || out.push(t);
    T.Story.on = T.Story.gain = async () => {}; T.SaveGame.save = () => {}; T.startGame(Campaign.create()); const c = game.campaign, button = t => [...document.querySelectorAll('#modalBody button')].find(b => b.textContent === t);
    UI.openNews(); button('Der Zug des Lichs').click(); fail(/Noch ist kein Ort gefallen/.test($('modalBody').innerText), 'leerer Feldzug ohne Hinweis'); button('Zurück').click(); fail(/Chronik/.test($('modalBody').innerText), 'Zurück führt nicht zur Chronik');
    const P = T.PHYLACTERY, near = DATA.nodes.filter(n => n !== P).sort((a, b) => Math.hypot(a.q - P.q, a.r - P.r) - Math.hypot(b.q - P.q, b.r - P.r)).filter((n, i) => i % 3 === 0).slice(0, 26);
    near.forEach((n, i) => { c.dayCount = 1 + i * 3; c.owners[n.id] = 'UNDEAD'; (c.conqueredDay = c.conqueredDay || {})[n.id] = c.dayCount; if (i > 1) Retrospect.note(n.id); });      // the first two as in an older save
    c.dayCount += 2; Retrospect.note(near[4].id, true); delete c.conqueredDay[near[4].id]; c.dayCount += 2; c.deeds = { ghul: { battles: 9, slain: 81, dealt: 900 }, skelett: { battles: 9, slain: 40, dealt: 400 } };
    const E = Retrospect.events(); fail(E.length === 27, `Ereignisse ${E.length}`); fail(E.every((e, i) => !i || e.d >= E[i - 1].d), 'nicht nach Tagen geordnet');
    Retrospect.open(); for (let i = 0; i < 40 && !(Retrospect.day > 0); i++) await wait(100); fail(Retrospect.day > 0, 'läuft nicht von allein'); $('rtPlay').click(); const d = Retrospect.day; await wait(200); fail(d === Retrospect.day, 'hält nicht an');
    $('rtDay').value = 10; $('rtDay').oninput(); fail(/Tag 11/.test($('rtText').innerText) && /4 Orte/.test($('rtText').innerText), 'Tag 11: ' + $('rtText').innerText);
    $('rtDay').value = c.dayCount; $('rtDay').oninput(); fail(/25 Orte/.test($('rtText').innerText) && /verloren/.test($('rtText').innerText), 'Ende: ' + $('rtText').innerText);
    for (const n of near) { const [x, y] = Retrospect.at(n); fail(x > 0 && y > 0 && x < 1200 && y < 640, n.id + ' liegt außerhalb'); } fail(/gefürchtet/.test($('modalBody').innerText), 'Beiname fehlt'); fail(!/undefined|NaN/.test($('modalBody').innerHTML), 'undefined im Fenster');
    c.ending = 'silence'; UI.showEndModal(); button('Rückblick').click(); fail(!!$('rtMap'), 'nicht vom Ende erreichbar'); button('Zurück').click(); fail(/Brocken ist gefallen/.test($('modalBody').innerText), 'Zurück führt nicht zum Ende');
    Retrospect.open(); Retrospect.stop(); Retrospect.show(c.dayCount); return out;
  });
  if (process.argv[2]) await pg.screenshot({ path: process.argv[2] });
  console.log(out.length, 'Mängel', out); console.log('errs', errs); await br.close(); process.exit(out.length || errs.length ? 1 : 0);
})();
