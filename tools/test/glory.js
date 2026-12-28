// Heimsuchungen und Ruhm: Auswahl beim Start, Wirkung jeder Heimsuchung, Gefolge, Punkte nur einmal, kaputte Profile;
// dazu wachsende Besatzungen und Hinterhalte. Aufruf: node tools/test/glory.js [Ordner für Bilder]
const { open } = require('./harness'), DIR = process.argv[2];
(async () => {
  const { br, pg, errs, ready, quiet } = await open({ auto: false }); await quiet();
  const fail = []; const check = (n, ok, x = '') => { console.log(ok ? 'ok  ' : 'FEHL', n, ok ? '' : JSON.stringify(x)); if (!ok) fail.push(n); };
  const shot = n => DIR && pg.screenshot({ path: `${DIR}/${n}.png` });
  // New game through the real dialog, with a rank that unlocks a company.
  await pg.evaluate(() => { const T = window.__T; localStorage.setItem('harmbringer_meta', JSON.stringify({ runs: { alt1: { year: 1371, won: true, days: 90, difficulty: 'normal', got: { victory: 16 } }, '<b>x': { got: { a: 5 } }, kap1: { got: { victory: 'NaN' } } } }));
    T.UI.closeModal(); T.Glory.choose('Neues Spiel', 1371, 'Erwachen', T.newGame); });
  await shot('auswahl');
  const n = await pg.evaluate(() => { const T = window.__T, all = [...document.querySelectorAll('[data-aff]')]; all.forEach(x => x.click()); const s = document.getElementById('setupEscort'); s.value = 'bows'; s.onchange();
    const opts = s.options.length, txt = document.getElementById('setupGlory').textContent; [...document.querySelectorAll('#modal button')].find(x => x.textContent === 'Erwachen').click(); const c = T.game.campaign;
    return { boxes: all.length, opts, txt, aff: c.afflictions, army: c.army.map(u => u.type), run: c.runId, total: T.Glory.total() }; });
  check('acht Heimsuchungen in 1371', n.boxes === 8 && n.aff.length === 8, n); check('Gefolge nach Rang', n.opts === 3 && n.army.includes('knochenschuetze') && !n.army.includes('ghul'), n); check('Profil gesäubert', n.total === 16, n.total);
  // Effects.
  const e = await pg.evaluate(() => { const T = window.__T, c = T.game.campaign, { Campaign, Affliction, DATA, NODE_BY_ID } = T, all = c.afflictions, out = {}, w = (id, f) => { c.afflictions = []; const a = f(); c.afflictions = [id]; const b = f(); c.afflictions = all; return [a, b]; };
    for (const x of ['undeloh', 'egestorf', 'salzhausen', 'hanstedt', 'bispingen']) c.owners[x] = 'UNDEAD';
    out.levy = w('levy', () => Math.round(Campaign.foeStrength(NODE_BY_ID.soltau))); out.nights = w('nights', () => Campaign.timeIndex(22)); out.vengeful = w('vengeful', () => Affliction.safeRadius());
    out.unhealed = w('unhealed', () => { c.army[0].hp = 1; Campaign.healAtPhylactery(); return c.army[0].hp; }); c.army[0].hp = DATA.units.lich.hp; out.bells = w('bells', () => T.LIVING().watch.relief);
    return out; });
  for (const [k, [a, b]] of Object.entries(e)) check('wirkt: ' + k, k === 'bells' || k === 'unhealed' || k === 'vengeful' ? a > b : a !== b, [a, b]);
  // Holy ground and the brittle phylactery in a real battle.
  const fight = aff => pg.evaluate(async aff => { const T = window.__T, c = T.game.campaign; c.afflictions = aff; c.nodeId = 'ebstorf'; c.owners.ebstorf = T.NODE_BY_ID.ebstorf.faction; c.travel = null; c.plundered = {}; c.stranded = {};
    c.army = [{ type: 'lich', hp: 40 }, ...Array(20).fill(0).map(() => ({ type: 'ghul', hp: 18 }))]; T.game.mode = 'world'; await T.Battle.start(T.NODE_BY_ID.ebstorf); const b = T.game.battle, holy = b.field.tiles.filter(t => t && t.floor === 'HOLY_GROUND').length;
    const L = b.units.find(u => u.type === 'lich'); L.hp = 0; L.alive = false; b.leaderFallen = true; T.Battle.leaderDown(L); for (const u of b.units) if (u.side === 'enemy') { u.alive = false; u.hp = 0; b.kills.push({ quality: 1 }); }
    const corpses = c.resources.corpses, kills = b.kills.length; T.Battle.finish('victory'); await new Promise(r => setTimeout(r, 900)); T.Battle.exit(); const text = document.getElementById('modalBody').innerText; T.UI.closeModal();
    return { holy, kills, corpses: c.resources.corpses - corpses, army: c.army.length, lich: c.army.some(u => u.type === 'lich'), at: c.nodeId, left: ((c.stranded || {}).ebstorf || []).length, owner: c.owners.ebstorf, text: text.slice(0, 300) }; }, aff);
  const plain = await fight([]), hard = await fight(['hallowed', 'lean', 'brittle']);
  check('Lich steht sonst wieder auf', plain.lich && plain.army === 21 && plain.at === 'ebstorf', plain); check('Brüchiges Phylakterium', hard.at !== 'ebstorf' && hard.army === 1 && hard.left === 20 && hard.owner === 'UNDEAD', hard);
  check('Geweihte Erde', hard.holy > plain.holy, [plain.holy, hard.holy]); check('Magere Ernte', hard.corpses / hard.kills < plain.corpses / plain.kills, [plain, hard]);
  // Glory: once per campaign, kept across saves.
  const g = await pg.evaluate(() => { const T = window.__T, c = T.game.campaign, G = T.Glory; c.afflictions = ['lean', 'nights']; c.difficulty = 'easy'; const a = G.total(), n = G.victory(), b = G.total(); G.victory(); const again = G.total();
    const back = T.SaveGame.parse(JSON.stringify(c)); const m = G.read(); G.merge(m); G.open(); return { a, n, b, again, merged: G.total(), back: [back.afflictions, back.runId === c.runId, 'difficulty' in back], txt: document.getElementById('modalBody').innerText }; });
  check('Ruhm beim Sieg', g.n === 19 && g.b >= g.a + 19, g); check('nur einmal', g.again === g.b && g.merged === g.b, g); check('Spielstand behält Heimsuchungen', g.back[0].length === 2 && g.back[1], g.back); check('alte Stufe fällt weg', !g.back[2], g.back);
  await shot('ruhm'); await pg.evaluate(() => { window.__T.UI.closeModal(); window.__T.UI.showEndModal(); }); await shot('ende');
  // Conquests alone change nothing; threat brings better armed men, not more peasants. Ambushes stay within their share of the army.
  const m = await pg.evaluate(() => { const T = window.__T, { Campaign, DATA, NODE_BY_ID } = T, c = Campaign.create(); T.game.campaign = c;
    const at = v => { c.threat[NODE_BY_ID.soltau.faction] = v; const l = Campaign.garrisonFor(NODE_BY_ID.soltau); return { n: l.length, bauer: l.filter(t => t === 'bauer').length, ritter: l.filter(t => t === 'ritter').length, s: Math.round(Campaign.foeStrength(NODE_BY_ID.soltau)) }; };
    const t0 = at(0); let n = 0; for (const x of DATA.nodes) if (x.type === 'VILLAGE' && n < 20) { c.owners[x.id] = 'UNDEAD'; n++; } const won = at(0), t50 = at(50), t100 = at(100); at(0); const E = DATA.encounters, bad = [];
    for (const k of [0, 30, 120]) { c.army = [{ type: 'lich', hp: 80 }, ...Array(k).fill(0).map(() => ({ type: 'ghul', hp: 18 }))]; const own = Campaign.ownStrength();
      for (const src of ['soltau', 'lueneburg', 'hamburg', 'bardowick', 'celle']) for (const danger of [1, 6, 12]) { const s = NODE_BY_ID[src]; if (!s) continue; const f = Campaign.foeStrength(Campaign.encounterNode(NODE_BY_ID.undeloh, s, 0.5, [{ node: s, danger }], danger)) / own; if (f > E.maxShare * 1.3 || (k > 20 && f < E.minShare * 0.6)) bad.push([src, k, danger, +f.toFixed(2)]); } }
    return { t0, won, t50, t100, bad }; });
  console.log(JSON.stringify([m.t0, m.t50, m.t100])); check('Eroberungen allein ändern nichts', m.won.s === m.t0.s, m); check('Bedrohung bringt bessere Truppen statt Bauern', m.t100.bauer === 0 && m.t50.bauer < m.t0.bauer && m.t100.ritter > m.t0.ritter && m.t100.s > m.t50.s && m.t50.s > m.t0.s, m); check('Hinterhalte passen zur Armee', !m.bad.length, m.bad);
  console.log('errs', errs); await br.close(); process.exit(fail.length || errs.length ? 1 : 0);
})();
