// Spätere Epochen (1571, 1671): Schichten übereinander, Orte, Gebäude, Forschung, Jagdzug, Probekämpfe.
// Aufruf: node tools/test/later_eras.js [1571|1671]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const REPO = path.join(__dirname, '..', '..');
const YEAR = +(process.argv[2] || 1571), LAST = 1671;
const CASE = {
  1571: { hunter: 'hexenjaeger', word: 'Hexenjäger', danger: ['undeloh', 'grabwacht', 'soltauer_schlacht', 'altona', 'soltau', 'brandstaette', 'lueneburg', 'suepplingenburg', 'brocken'],
    fights: [['brandstaette', { ghul: 20, skelett: 20, aschenhexe: 6, galgenmann: 8 }], ['altona', { ghul: 16, skelett: 16 }], ['kohlhasenbrueck', { ghul: 20, skelett: 20, galgenmann: 8 }], ['suepplingenburg', { ghul: 60, skelett: 60, aschenhexe: 16, galgenmann: 24, totenpikenier: 24, knochenbuechser: 14, leichenmoerser: 3 }]] },
  1671: { hunter: 'grenadier', word: 'Seuchenkommission', danger: ['undeloh', 'grabwacht', 'soltauer_schlacht', 'soltau', 'zollenspieker', 'lutter', 'lueneburg', 'glueckstadt', 'suepplingenburg', 'brocken'],
    fights: [['zollenspieker', { ghul: 24, skelett: 24, marodeur: 8 }], ['lutter', { ghul: 20, skelett: 20, marodeur: 6 }], ['stade', { ghul: 40, skelett: 40, marodeur: 16, mineur: 8, knochenbuechser: 10 }], ['suepplingenburg', { ghul: 70, skelett: 70, marodeur: 30, mineur: 12, aschenhexe: 16, totenpikenier: 24, knochenbuechser: 14, leichenmoerser: 3 }]] }
}[YEAR];
(async () => {
  const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 1600, height: 900 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  await pg.route('https://cdn.jsdelivr.net/**', r => { const u = r.request().url(); r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(path.join(__dirname, u.includes('CSS2D') ? 'css2d.js' : u.includes('GLTF') ? 'gltf.js' : 'three.js'), 'utf8') }); });
  await pg.route('**/index.html', r => { let h = fs.readFileSync(path.join(REPO, 'index.html'), 'utf8').replace(/,\s*"integrity": \{[^}]*\}/, ''); const i = h.lastIndexOf('</script>');
    h = h.slice(0, i) + '\nwindow.__T = { Era, Hunter, Battle, DATA, NODE_BY_ID, game, Figures, Narrator, UI, SaveGame, Sfx, Campaign, startGame, Upgrades, Skills, Base, Raids, Story, TrueName, Garrisons, Coop, Recruitment, Knowledge, Settlements, HMASK: null };\n' + h.slice(i);
    h = h.replace('tw.t += dt * (tw.fast && game.hurry ? 4 : 1);', 'tw.t += 99;').replace(/const AI_PAUSE = [\d.]+/, 'const AI_PAUSE = 0').replace("if (u.side === 'player' && !b.auto) {", "if (u.side === 'player' && !b.auto && !window.__auto) {");
    r.fulfill({ contentType: 'text/html', body: h }); });
  const ready = async () => { await pg.waitForFunction(() => window.__T && ['intro', 'world'].includes(window.__T.game.mode), null, { timeout: 60000 }); await pg.waitForTimeout(400); };
  const shot = async n => { if (OUT) await pg.screenshot({ path: path.join(OUT, n + '.png') }); };
  await pg.addInitScript(YEAR => { if (!localStorage.getItem('hb_test')) { localStorage.setItem('hb_test', '1'); localStorage.setItem('harmbringer_save_v1', JSON.stringify({ era: YEAR, ngLevel: 1 })); } }, YEAR);
  await pg.goto('file://' + REPO + '/index.html'); await ready();
  const r = await pg.evaluate(([YEAR, LAST, danger]) => { const T = window.__T, D = T.DATA, c = T.Campaign.create(), out = []; T.startGame(c); const w = T.game.world;
    if (T.Era.year !== YEAR) out.push('falsches Jahr ' + T.Era.year); if (YEAR === LAST ? T.Era.later() : !T.Era.later()) out.push('spätere Epoche falsch');
    for (const n of D.nodes) { for (const [t, k] of Object.entries(n.garrison || {})) if (!D.units[t] || !(k > 0)) out.push(n.id + ' ' + t + ' ' + k); if (n.special && !D.specials[n.special]) out.push(n.id + ' special ' + n.special); if (!D.factions[n.faction]) out.push(n.id + ' Fraktion');
      if (D.floorTypes[w.floorKeyAt(n.q, n.r)].water && !['schleswig', 'rungholt', 'otterndorf', 'meldorf', 'middeldorp', 'marienhafe', 'torum', 'alt_nordstrand', 'zollenspieker'].includes(n.id)) out.push(n.id + ' im Wasser'); if (n.type !== 'PHYLACTERY' && !Object.values(D.story).some(S => S.on === 'battle' && S.at === n.id)) out.push(n.id + ' ohne Text'); }
    for (const s of Object.values(D.specials)) if (s.artifact && !D.artifacts[s.artifact]) out.push('Artefakt ' + s.artifact);
    for (const [k, b] of Object.entries(D.baseBuildings)) { for (const id of b.requiresAny || []) if (!T.NODE_BY_ID[id]) out.push(k + ' braucht ' + id); for (const l of b.levels) for (const t of l.produces || []) if (!D.units[t]) out.push(k + ' erzeugt ' + t); }
    for (const u of D.upgrades) { if (!D.researchSlots[u.slot]) out.push('Frage ' + u.slot); if (!D.unitGroups[u.group] && !['all', 'lich'].includes(u.group)) out.push('Gruppe ' + u.group + ' ' + u.id); if (!D.baseBuildings[u.building] || D.baseBuildings[u.building].levels.length < u.level) out.push('Gebäudestufe ' + u.id); }
    const twice = D.nodes.map(n => n.id).filter((x, i, a) => a.indexOf(x) !== i); if (twice.length) out.push('doppelt ' + twice);
    return { nodes: D.nodes.length, out, brocken: T.NODE_BY_ID.brocken.garrison, celle: T.NODE_BY_ID.celle.garrison, orden: T.NODE_BY_ID.suepplingenburg.garrison, danger: danger.map(i => i + ' ' + Math.round(T.Campaign.foeStrength(T.NODE_BY_ID[i]))), own: Math.round(T.Campaign.ownStrength()) }; }, [YEAR, LAST, CASE.danger]);
  console.log(JSON.stringify(r, null, 1)); let bad = r.out.length;
  // The witch hunters come, with their own words.
  const h = await pg.evaluate(async () => { const T = window.__T, c = T.game.campaign; T.UI.closeModal(); T.Story.on = async () => {}; c.nodeId = 'undeloh'; c.owners.undeloh = 'UNDEAD'; c.army.push(...Array(60).fill(0).map(() => ({ type: 'ghul', hp: 10 })));
    for (let i = 0; i < 60 && !c.hunted; i++) T.Campaign.passDays(1); const p = T.Hunter.party(); await new Promise(r => setTimeout(r, 300)); T.Hunter.meet(); return { g: p && p.garrison, txt: document.getElementById('modalBody').innerText.slice(0, 160) }; });
  console.log('Jagd', JSON.stringify(h)); if (!h.g || !h.g[CASE.hunter] || !h.txt.includes(CASE.word)) bad++;
  for (const [node, army] of CASE.fights) {
    const q = await pg.evaluate(async ([node, army]) => { const T = window.__T, D = T.DATA, c = T.game.campaign; T.UI.closeModal(); T.game.mode = 'world'; for (const t of Object.keys(D.units)) T.Figures.templates[t] = null; window.__auto = true; T.Story.on = T.Story.gain = T.Story.memory = T.Story.beforeBattle = async () => {}; T.SaveGame.save = () => {};
      T.Hunter.day = () => {}; c.hunted = null; c.army = [{ type: 'lich', hp: D.units.lich.hp }]; for (const [t, n] of Object.entries(army)) for (let i = 0; i < n; i++) c.army.push({ type: t, hp: D.units[t].hp }); c.owners[node] = T.NODE_BY_ID[node].faction; const n0 = c.army.length, own = Math.round(T.Campaign.ownStrength()), foe = Math.round(T.Campaign.foeStrength(T.NODE_BY_ID[node]));
      await T.Battle.start(T.NODE_BY_ID[node]); const b = T.game.battle, t0 = Date.now(); while (T.game.battle === b && !b.over && Date.now() - t0 < 90000) await new Promise(r => setTimeout(r, 30)); await new Promise(r => setTimeout(r, 900));
      const out = { node, own, foe, over: !!b.over, won: c.owners[node] === 'UNDEAD', von: n0, bleiben: c.army.length, runden: b.round }; if (T.game.battle) T.Battle.exit(); T.UI.closeModal(); return out; }, [node, army]);
    console.log('Kampf', JSON.stringify(q)); if (!q.over) bad++;
  }
  console.log('errs', errs); await br.close(); process.exit(bad || errs.length ? 1 : 0);
})();
