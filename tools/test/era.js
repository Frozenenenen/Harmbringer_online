// New Game+: Zeitsprung 1371 -> 1471 mit Vermächtnis, Orte, Forschung, Orden, Spielstände beider Epochen, Probekämpfe.
// Aufruf: node tools/test/era.js [Ausgabeordner für Bildschirmfotos]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const REPO = path.join(__dirname, '..', '..'), OUT = process.argv[2];
(async () => {
  const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 1600, height: 900 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  await pg.route('https://cdn.jsdelivr.net/**', r => { const u = r.request().url(); r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(path.join(__dirname, u.includes('CSS2D') ? 'css2d.js' : u.includes('GLTF') ? 'gltf.js' : 'three.js'), 'utf8') }); });
  await pg.route('**/index.html', r => { let h = fs.readFileSync(path.join(REPO, 'index.html'), 'utf8').replace(/,\s*"integrity": \{[^}]*\}/, ''); const i = h.lastIndexOf('</script>');
    h = h.slice(0, i) + '\nwindow.__T = { Era, Hunter, Battle, DATA, NODE_BY_ID, game, Figures, Narrator, UI, SaveGame, Sfx, Campaign, startGame, Upgrades, Skills, Base, Raids, Story, TrueName, Garrisons, Coop, Recruitment, Knowledge, Settlements, HMASK: null };\n' + h.slice(i);
    h = h.replace('tw.t += dt * (tw.fast && game.hurry ? 4 : 1);', 'tw.t += 99;').replace(/const AI_PAUSE = [\d.]+/, 'const AI_PAUSE = 0').replace("if (u.side === 'player' && !b.auto) {", "if (u.side === 'player' && !b.auto && !window.__auto) {");
    r.fulfill({ contentType: 'text/html', body: h }); });
  const ready = async () => { await pg.waitForFunction(() => window.__T && ['intro', 'world'].includes(window.__T.game.mode), null, { timeout: 60000 }); await pg.waitForTimeout(400); };
  const shot = async n => { if (OUT) await pg.screenshot({ path: path.join(OUT, n + '.png') }); };
  await pg.goto('file://' + REPO + '/index.html'); await ready();
  const a = await pg.evaluate(() => { const T = window.__T, c = T.Campaign.create(); T.startGame(c);
    c.upgrades = ['sharpBones', 'limePitch', 'roadLore']; c.skills = ['sh1', 'sh2', 'fl1']; c.resources.knowledge = 30; c.equipped = ['zwergenhammer']; c.inventory = ['zwergenhammer', 'jagdhorn'];
    c.buildings = { ...Object.fromEntries(Object.keys(T.DATA.baseBuildings).map(k => [k, 0])), phylactery: 3, boneWorkshop: 3, corpsePit: 2, deadHall: 2, knowledgeAltar: 1 }; c.owners.soltau = 'UNDEAD'; T.SaveGame.writeSlot(0);
    c.won = true; c.ending = 'silence'; T.UI.showEndModal();
    return { year: T.Era.year, units: Object.values(T.DATA.units).filter(u => u.era).length, nodes: T.DATA.nodes.length, end: document.getElementById('modalBody').innerText.slice(-160) }; });
  console.log('1371', a);
  await pg.evaluate(() => window.__T.UI.sleep()); await shot('schlafen');
  await Promise.all([pg.waitForNavigation(), pg.evaluate(() => window.__T.Era.nextRound(window.__T.game.campaign, 'normal'))]); await ready();
  const b = await pg.evaluate(() => { const T = window.__T, c = T.game.campaign, D = T.DATA, w = T.game.world;
    const water = D.nodes.filter(n => D.floorTypes[w.floorKeyAt(n.q, n.r)].water).map(n => n.id + ':' + w.floorKeyAt(n.q, n.r));
    const miss = []; for (const n of D.nodes) { for (const t in n.garrison) if (!D.units[t]) miss.push(n.id + ' ' + t); if (n.special && !D.specials[n.special]) miss.push(n.id + ' special'); if (!D.factions[n.faction]) miss.push(n.id + ' ' + n.faction); }
    return { year: T.Era.year, level: T.Era.level, date: T.Campaign.dateString(c.dayCount), nodes: D.nodes.length, upgrades: c.upgrades, skills: c.skills, free: T.Skills.free(), res: c.resources, build: c.buildings, eq: c.equipped, inv: c.inventory,
      threat: c.threat, factor: T.Era.threatFactor(), miss, water, noStory: D.nodes.filter(n => n.type !== 'PHYLACTERY' && !Object.values(D.story).some(S => S.on === 'battle' && S.at === n.id)).map(n => n.id),
      celle: D.nodes.find(n => n.id === 'celle').garrison, undeloh: D.nodes.find(n => n.id === 'undeloh').garrison, own: Math.round(T.Campaign.ownStrength()),
      danger: ['undeloh', 'grabwacht', 'landwehr', 'soltau', 'lueneburg', 'suepplingenburg', 'heide'].map(i => i + ' ' + Math.round(T.Campaign.foeStrength(D.nodes.find(n => n.id === i)))),
      block: ['arsenal', 'bonePress', 'ossuary'].map(k => T.Base.blocker(k)), up: D.upgrades.length }; });
  console.log('1471', JSON.stringify(b, null, 1));
  await shot('welt'); await pg.evaluate(() => { window.__T.UI.closeModal(); window.__T.Base.open('build'); }); await shot('gebaeude');
  await pg.evaluate(() => window.__T.Base.open('research')); await shot('forschung'); await pg.evaluate(() => window.__T.Base.open('lich')); await shot('pfade');
  // Veterans: the more the Lich brings along, the stronger the garrisons.
  const vet = await pg.evaluate(() => { const T = window.__T, c = T.game.campaign, n = T.NODE_BY_ID.celle, keep = c.legacyPower;
    const at = p => { c.legacyPower = p; return [T.Campaign.garrisonFor(n).length, Math.round(T.Campaign.foeStrength(n))]; };
    const none = at(0), full = at(25); c.legacyPower = keep; return { keep, none, full }; });
  console.log('Veteranen', JSON.stringify(vet)); if (!(vet.full[0] > vet.none[0] && vet.full[1] > vet.none[1])) errs.push('Veteranen ohne Wirkung');
  // Hunter: comes, catches up, can be evaded.
  const h = await pg.evaluate(async () => { const T = window.__T, c = T.game.campaign; T.UI.closeModal(); c.nodeId = 'undeloh'; c.owners.undeloh = 'UNDEAD'; c.army.push(...Array(60).fill(0).map(() => ({ type: 'ghul', hp: 18 })));
    let day = null; for (let i = 0; i < 60; i++) { T.Campaign.passDays(1); if (c.hunted) { day = c.dayCount; break; } }
    const p = T.Hunter.party(), n = c.army.length; await new Promise(r => setTimeout(r, 600)); T.Hunter.meet(); const txt = document.getElementById('modalBody').innerText.slice(0, 300);
    return { day, g: p && p.garrison, txt, n }; });
  console.log('Orden', h); await shot('orden');
  await pg.evaluate(() => { const b = [...document.querySelectorAll('#modal button')].find(x => x.textContent.startsWith('Ausweichen')); if (b) b.click(); });
  console.log('nach Ausweichen', await pg.evaluate(() => { const T = window.__T, c = T.game.campaign; const n = c.army.length; c.owners.suepplingenburg = 'UNDEAD'; T.Campaign.passDays(1); return { n, party: !!T.Hunter.party() }; }));
  // Automatic battles with powder and pikes.
  for (const [node, army] of [['landwehr', { ghul: 16, skelett: 16, totenpikenier: 8, knochenbuechser: 6 }], ['heide', { ghul: 30, skelett: 30, totenpikenier: 20, knochenbuechser: 12, leichenmoerser: 2 }], ['suepplingenburg', { todesritter: 16, fleischriese: 4, knochenbuechser: 14, ghul: 20 }], ['brandenburg', { ghul: 40, skelett: 40, knochenbuechser: 12, leichenmoerser: 2 }]]) {
    const r = await pg.evaluate(async ([node, army]) => { const T = window.__T, D = T.DATA, c = T.game.campaign; T.UI.closeModal(); T.game.mode = 'world'; for (const t of Object.keys(D.units)) T.Figures.templates[t] = null; T.Sfx.muted = true; window.__auto = true; T.UI.toast = () => {}; T.Narrator.say = T.Narrator.speak = T.Narrator.hint = () => {};
      T.Hunter.day = () => {}; c.army = [{ type: 'lich', hp: D.units.lich.hp }]; for (const [t, n] of Object.entries(army)) for (let i = 0; i < n; i++) c.army.push({ type: t, hp: D.units[t].hp }); c.owners[node] = T.NODE_BY_ID[node].faction; c.nodeId = node;
      const log = []; const L = T.Battle.log; T.Battle.log = function (m, k) { log.push(m); return L.call(this, m, k); };
      await T.Battle.start(T.NODE_BY_ID[node]); const b = T.game.battle; const t0 = Date.now(); while (T.game.battle === b && !b.over && Date.now() - t0 < 90000) await new Promise(r => setTimeout(r, 30));
      await new Promise(r => setTimeout(r, 900)); T.Battle.log = L; const won = c.owners[node] === 'UNDEAD', left = c.army.length; const out = { node, foe: Math.round(T.Campaign.foeStrength(T.NODE_BY_ID[node])), won, left, rounds: b.round, over: b.over, pike: log.filter(x => /sticht zuerst/.test(x)).length, load: log.filter(x => /laden nach/.test(x)).length, ex: log.filter(x => /Büchs|Feldschl|Mörser/.test(x)).slice(0, 2) };
      if (T.game.battle) T.Battle.exit(); T.UI.closeModal(); return out; }, [node, army]);
    console.log('Kampf', JSON.stringify(r));
  }
  // Loading the slot of 1371 switches the epoch back.
  const inf = await pg.evaluate(() => { const T = window.__T, s = T.SaveGame.readSlot(0); T.SaveGame.writeSlot(1); return [T.SaveGame.info(s.c), !!s.c.foreign, T.SaveGame.info(T.SaveGame.readSlot(1).c), !!T.SaveGame.readSlot(1).c.foreign]; }); console.log('Plätze', inf);
  await Promise.all([pg.waitForNavigation(), pg.evaluate(() => { const T = window.__T; T.startGame(T.SaveGame.readSlot(0).c); })]); await ready();
  console.log('zurück', await pg.evaluate(() => { const T = window.__T; return { year: T.Era.year, mode: T.game.mode, soltau: T.game.campaign.owners.soltau, nodes: T.DATA.nodes.length, slot2: T.SaveGame.readSlot(1).c.era }; }));
  console.log('errs', errs); await br.close();
})();
