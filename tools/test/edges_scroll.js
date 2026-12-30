// Bildlauf am Rand (Kevin, 30.12.2026): am Rand des sichtbaren Kartenbereichs, also links neben der Seitenleiste
// und über der unteren Leiste – nie über den Leisten selbst. Am Bildschirmrand ohne Leiste wie bisher.
// Aufruf: NODE_PATH=$(npm root -g) node tools/test/edges_scroll.js
const { open } = require('./harness');
(async () => {
  const { br, pg, errs, quiet } = await open({}); await quiet();
  const res = await pg.evaluate(() => {
    const T = window.__T, { game } = T, fehler = [];
    T.startGame(T.Campaign.create()); T.UI.closeModal(); document.getElementById('modal').classList.add('hidden');
    const side = document.querySelector('#sidebar').getBoundingClientRect(), bar = document.querySelector('#bottomBar').getBoundingClientRect();
    const keys = (x, y, overCanvas = true) => [...T.edgeKeys(Object.assign({}, game.input, { mx: x, my: y, overCanvas, rmb: false }), new Set())].sort().join(',');
    document.hasFocus = () => true; T.viewRect.at = 0;
    const out = { seite: Math.round(side.left), leiste: Math.round(bar.top), vorSeite: keys(side.left - 8, 300), aufSeite: keys(innerWidth - 3, 300, false), ueberLeiste: keys(400, bar.top - 8), aufLeiste: keys(400, innerHeight - 3, false), links: keys(3, 300), oben: keys(400, 3), mitte: keys(400, 300) };
    if (out.vorSeite !== 'KeyD') fehler.push('links neben der Seitenleiste läuft das Bild nicht nach rechts: ' + out.vorSeite);
    if (out.aufSeite) fehler.push('über der Seitenleiste läuft das Bild: ' + out.aufSeite);
    if (out.ueberLeiste !== 'KeyS') fehler.push('über der unteren Leiste läuft das Bild nicht nach unten: ' + out.ueberLeiste);
    if (out.aufLeiste) fehler.push('auf der unteren Leiste läuft das Bild: ' + out.aufLeiste);
    if (out.links !== 'KeyA' || out.oben !== 'KeyW') fehler.push('Bildschirmrand links/oben geht nicht');
    if (out.mitte) fehler.push('in der Mitte läuft das Bild');
    return { out, fehler };
  });
  console.log(JSON.stringify(res.out)); for (const f of res.fehler) console.log('FEHL ' + f);
  console.log('errs', errs.slice(0, 5)); await br.close(); process.exit(res.fehler.length || errs.length ? 1 : 0);
})();
