// Heimsuchungen und Ruhm: Auswahl beim Start, Wirkung jeder Heimsuchung, Gefolge, Punkte nur einmal, kaputte Profile;
// dazu wachsende Besatzungen und Hinterhalte. Aufruf: node tools/test/glory.js [Ordner für Bilder]
const { open } = require('./harness'), DIR = process.argv[2];
(async () => {
  const { br, pg, errs, ready, quiet } = await open({ auto: false }); await quiet();
  const fail = []; const check = (n, ok, x = '') => { console.log(ok ? 'ok  ' : 'FEHL', n, ok ? '' : JSON.stringify(x)); if (!ok) fail.push(n); };
  const shot = n => DIR && pg.screenshot({ path: `${DIR}/${n}.png` });
  // New game through the real dialog, with a rank that unlocks a company.
  await pg.evaluate(() => { const T = window.__T; localStorage.setItem('harmbringer_meta', JSON.stringify({ runs: { alt1: { year: 1371, won: true, days: 90, difficulty: 'normal', got: { victory: 16 } }, '<b>x': { got: { a: 5 } }, kap1: { got: { victory: 'NaN' } } } }));
    T.UI.closeModal(); T.Difficulty.choose('Test', k => { T.newGame(k); T.Difficulty.set(k, true); }, null, 1371); });
  await pg.evaluate(() => { document.querySelector('details.setup').open = true; }); await shot('auswahl');
  const n = await pg.evaluate(() => { const T = window.__T, all = [...document.querySelectorAll('[data-aff]')]; all.forEach(x => x.click()); const s = document.getElementById('setupEscort'); s.value = 'bows'; s.onchange();
    const opts = s.options.length, txt = document.getElementById('setupGlory').textContent; document.querySelector('[data-diff="hard"]').click(); const c = T.game.campaign;
    return { boxes: all.length, opts, txt, aff: c.afflictions, army: c.army.map(u => u.type), easiest: c.easiest, run: c.runId, total: T.Glory.total() }; });
  check('acht Heimsuchungen in 1371', n.boxes === 8 && n.aff.length === 8, n); check('Gefolge nach Rang', n.opts === 3 && n.army.includes('knochenschuetze') && !n.army.includes('ghul'), n); check('Profil gesäubert', n.total === 16, n.total);
  // Effects.
  const e = await pg.evaluate(() => { const T = window.__T, c = T.game.campaign, { Campaign, Affliction, DATA, NODE_BY_ID } = T, all = c.afflictions, out = {}, w = (id, f) => { c.afflictions = []; const a = f(); c.afflictions = [id]; const b = f(); c.afflictions = all; return [a, b]; };
    for (const x of ['undeloh', 'egestorf', 'salzhausen', 'hanstedt', 'bispingen']) c.owners[x] = 'UNDEAD';
    out.levy = w('levy', () => Campaign.garrisonFor(NODE_BY_ID.soltau).length); out.nights = w('nights', () => Campaign.timeIndex(22)); out.vengeful = w('vengeful', () => Affliction.safeRadius());
    out.unhealed = w('unhealed', () => { c.army[0].hp = 1; Campaign.healAtPhylactery(); return c.army[0].hp; }); c.army[0].hp = DATA.units.lich.hp; out.bells = w('bells', () => T.DIFF().watch.shoutNow + T.DIFF().watch.bell);
    return out; });
  for (const [k, [a, b]] of Object.entries(e)) check('wirkt: ' + k, k === 'bells' ? b === 'alltrue' : k === 'unhealed' || k === 'vengeful' ? a > b : a !== b, [a, b]);
  // Holy ground and the brittle phylactery in a real battle.
  const fight = aff => pg.evaluate(async aff => { const T = window.__T, c = T.game.campaign; c.afflictions = aff; c.nodeId = 'ebstorf'; c.owners.ebstorf = T.NODE_BY_ID.ebstorf.faction; c.travel = null; c.plundered = {}; c.stranded = {};
    c.army = [{ type: 'lich', hp: 40 }, ...Array(20).fill(0).map(() => ({ type: 'ghul', hp: 18 }))]; T.game.mode = 'world'; await T.Battle.start(T.NODE_BY_ID.ebstorf); const b = T.game.battle, holy = b.field.tiles.filter(t => t && t.floor === 'HOLY_GROUND').length;
    const L = b.units.find(u => u.type === 'lich'); L.hp = 0; L.alive = false; b.leaderFallen = true; T.Battle.leaderDown(L); for (const u of b.units) if (u.side === 'enemy') { u.alive = false; u.hp = 0; b.kills.push({ quality: 1 }); }
    const corpses = c.resources.corpses, kills = b.kills.length; T.Battle.finish('victory'); await new Promise(r => setTimeout(r, 900)); T.Battle.exit(); const text = document.getElementById('modalBody').innerText; T.UI.closeModal();
    return { holy, kills, corpses: c.resources.corpses - corpses, army: c.army.length, lich: c.army.some(u => u.type === 'lich'), at: c.nodeId, left: ((c.stranded || {}).ebstorf || []).length, owner: c.owners.ebstorf, text: text.slice(0, 300) }; }, aff);
  const plain = await fight([]), hard = await fight(['hallowed', 'lean', 'brittle']);
  check('Lich steht sonst wieder auf', plain.lich && plain.army === 21 && plain.at === 'ebstorf', plain); check('Brüchiges Phylakterium', hard.at !== 'ebstorf' && hard.army === 1 && hard.left === 20 && hard.owner === 'UNDEAD', hard);
  check('Geweihte Erde', hard.holy > plain.holy, [plain.holy, hard.holy]); check('Magere Ernte', hard.corpses / hard.kills < plain.corpses / plain.kills, [plain, hard]);
  // Glory: once per campaign, counted by the easiest level, kept across saves.
  const g = await pg.evaluate(() => { const T = window.__T, c = T.game.campaign, G = T.Glory; c.afflictions = ['lean', 'nights']; T.Difficulty.set('normal', false); T.Difficulty.set('hard', false); const a = G.total(), n = G.victory(), b = G.total(); G.victory(); const again = G.total();
    const back = T.SaveGame.parse(JSON.stringify(c)); const m = G.read(); G.merge(m); G.open(); return { a, n, b, again, merged: G.total(), easiest: c.easiest, back: [back.afflictions, back.runId === c.runId], txt: document.getElementById('modalBody').innerText }; });
  check('Ruhm beim Sieg', g.n === 14 && g.b >= g.a + 14, g); check('nur einmal', g.again === g.b && g.merged === g.b, g); check('leichteste Stufe zählt', g.easiest === 'normal', g); check('Spielstand behält Heimsuchungen', g.back[0].length === 2 && g.back[1], g.back);
  await shot('ruhm'); await pg.evaluate(() => { window.__T.UI.closeModal(); window.__T.UI.showEndModal(); }); await shot('ende');
  // Garrisons grow with conquests, ambushes stay within their share of the army.
  const m = await pg.evaluate(() => { const T = window.__T, { Campaign, DATA, NODE_BY_ID } = T, c = Campaign.create(); T.game.campaign = c; const at = k => { let n = 0; for (const x of DATA.nodes) { if (x.type === 'VILLAGE' && x.id !== 'soltau' && n < k) { c.owners[x.id] = 'UNDEAD'; n++; } } return Campaign.garrisonFor(NODE_BY_ID.soltau).length; };
    const g0 = at(0), g20 = at(20), E = DATA.encounters, bad = [];
    for (const k of [0, 30, 120]) { c.army = [{ type: 'lich', hp: 80 }, ...Array(k).fill(0).map(() => ({ type: 'ghul', hp: 18 }))]; const own = Campaign.ownStrength();
      for (const src of ['soltau', 'lueneburg', 'hamburg', 'bardowick', 'celle']) for (const danger of [1, 6, 12]) { const s = NODE_BY_ID[src]; if (!s) continue; const f = Campaign.foeStrength(Campaign.encounterNode(NODE_BY_ID.undeloh, s, 0.5, [{ node: s, danger }], danger)) / own; if (f > E.maxShare * 1.3 || (k > 20 && f < E.minShare * 0.6)) bad.push([src, k, danger, +f.toFixed(2)]); } }
    return { g0, g20, bad }; });
  check('Besatzungen wachsen', m.g20 > m.g0 * 1.5, m); check('Hinterhalte passen zur Armee', !m.bad.length, m.bad);
  console.log('errs', errs); await br.close(); process.exit(fail.length || errs.length ? 1 : 0);
})();
