// Ankunft: Wie oft ist ein Ort überrascht, in Aufruhr oder gewarnt? Armeen, Tageszeiten, Kampfbeginn in jedem Zustand.
// Aufruf: NODE_PATH=$(npm root -g) node tools/test/arrival.js
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'); const REPO = path.join(__dirname, '..', '..');
(async () => {
  const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 1400, height: 800 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.route('https://cdn.jsdelivr.net/**', r => { const u = r.request().url(); r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(path.join(__dirname, u.includes('CSS2D') ? 'css2d.js' : u.includes('GLTFLoader') ? 'gltf.js' : 'three.js'), 'utf8') }); });
  await pg.route('**/index.html', r => { let h = fs.readFileSync(path.join(REPO, 'index.html'), 'utf8').replace(/,\s*"integrity": \{[^}]*\}/, ''); const i = h.lastIndexOf('</script>');
    r.fulfill({ contentType: 'text/html', body: h.slice(0, i) + '\nwindow.__T = { Story, Arrival, Battle, DATA, NODE_BY_ID, game, Figures, Narrator, UI, SaveGame, Sfx, Campaign, startGame, Base };\n' + h.slice(i) }); });
  await pg.goto('file://' + REPO + '/index.html'); await pg.waitForTimeout(4500);
  console.log(JSON.stringify(await pg.evaluate(async () => {
    const T = window.__T, { Arrival, Battle, DATA, NODE_BY_ID, game } = T, D = DATA.units, out = { chance: {}, kampf: [] };
    for (const t of Object.keys(D)) T.Figures.templates[t] = null; T.Narrator.hint = () => {}; T.Narrator.speak = () => {}; T.SaveGame.save = () => {}; T.Sfx.muted = true;
    T.startGame(T.Campaign.create()); const c = game.campaign, mk = o => [{ type: 'lich', hp: 60 }, ...Object.entries(o).flatMap(([t, n]) => Array(n).fill(0).map(() => ({ type: t, hp: D[t].hp })))];
    const A = { start: [{ ghul: 12, skelett: 8 }], schatten: [{ geist: 8, nachzehrer: 6, nachtvogt: 1 }], schattenPfad: [{ ghul: 12, skelett: 8 }, ['wrappedBones', 'embalmed'], ['sh1', 'sh2']], laut: [{ ghul: 20, skelett: 20, zombie: 10 }, ['sharpBones', 'bracedJoints', 'limePitch', 'rotBite', 'forcedMarch']], gross: [{ ghul: 60, skelett: 60, fleischriese: 4 }] };
    for (const [k, [a, up, sk]] of Object.entries(A)) { c.upgrades = up || []; c.skills = sk || []; const l = mk(a), o = {}; for (const [n, h] of [['nacht', 0], ['morgen', 6], ['tag', 12], ['abend', 18]]) o[n] = ['undeloh', 'celle'].map(x => Arrival.odds(NODE_BY_ID[x], l, h).pct).join('/'); o.lärm = +Arrival.army(l).noise.toFixed(1); o.geruch = +Arrival.army(l).scent.toFixed(1); out.chance[k] = o; }
    c.upgrades = []; c.skills = [];
    for (const s of ['SURPRISE', 'UPROAR', 'WARNED']) { window.__forceArrival = s; c.army = mk({ ghul: 12, skelett: 8 }); c.nodeId = 'undeloh'; await Battle.start(NODE_BY_ID.undeloh); const b = game.battle, e = b.units.filter(u => u.side === 'enemy'); out.kampf.push([s, b.arrival, b.state, 'alarmiert ' + e.filter(u => u.alert === 'alarmed').length + '/' + e.length, document.getElementById('toast').textContent]); Battle.exit(); }
    delete window.__forceArrival; out.bilder = ['kassel', 'hameln', 'undeloh'].map(n => [['SURPRISE', 12], ['SURPRISE', 0], ['UPROAR', 12], ['UPROAR', 20]].map(([a, h]) => T.Story.variant(DATA.story['ort_' + n], a, h).slides[0].img).join(' ')); T.UI.selectNode('undeloh'); await new Promise(r => setTimeout(r, 200)); out.info = [...document.querySelectorAll('#info tr')].map(x => x.innerText).filter(x => /bemerkt/.test(x));
    T.Base.open('research'); out.forschung = document.getElementById('modalBody').innerText.match(/Eure Armee zurzeit.*/)[0]; out.preis = (document.getElementById('modalBody').innerText.match(/Dafür: [^\n]*/g) || []).length; return out; }), null, 1)); console.log('errs', errs); await br.close();
})();
