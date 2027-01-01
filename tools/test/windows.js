// Öffnet alle Fenster in beiden Epochen und sucht nach „undefined“, „NaN“, leeren Fenstern und Fehlern.
// Aufruf: node tools/test/windows.js
const { open } = require('./harness');
(async () => {
  let bad = 0;
  for (const era of [0, 1471, 1571, 1671]) {
    const { br, pg, errs, quiet } = await open({ before: era ? `localStorage.setItem('harmbringer_save_v1', JSON.stringify({ era: ${era}, ngLevel: 1 }))` : null }); await quiet();
    const r = await pg.evaluate(async () => {
      const T = window.__T, { game, UI, DATA, Campaign, NODE_BY_ID } = T, out = [], body = () => document.getElementById('modalBody'), wait = ms => new Promise(r => setTimeout(r, ms));
      T.Story.on = T.Story.gain = T.Story.memory = T.Story.beforeBattle = async () => {}; T.SaveGame.save = () => {};
      T.startGame(Campaign.create()); const c = game.campaign; c.debugNoFog = true; c.nodeId = 'wilseder_berg'; c.resources = { corpses: 500, bones: 9000, souls: 200, knowledge: 60 };
      for (const k of Object.keys(DATA.baseBuildings)) c.buildings[k] = DATA.baseBuildings[k].levels.length - 1;
      const look = (n, el = body()) => { const t = el.innerText, h = el.innerHTML; const m = t.match(/.{0,40}(undefined|NaN|\[object).{0,40}/) || (h.match(/.{0,60}(undefined|\[object).{0,40}/)); if (m || t.trim().length < 5) out.push(`${n}: ${m ? m[0] : 'leer'}`); n0++; }; let n0 = 0;
      const win = async (n, f) => { UI.closeModal(); try { await f(); await wait(30); look(n); } catch (e) { out.push(`${n}: ${e.message}`); } };
      { const c = T.game.campaign; c.battles = 3; c.owners[T.DATA.nodes.find(n => n.size === 32).id] = 'UNDEAD'; }      // all parts of the barrow open (unlock.js)
      for (const t of ['build', 'research', 'lich']) await win('Hügelgrab ' + t, () => T.Base.open(t));
      for (const k of ['all', 'melee', 'ranged', 'siege', 'caster', 'st_stealth', 'st_mass', 'st_elite', 'st_tank', 'st_mobile', 'st_magic']) await win('Rekrutieren ' + k, () => { UI.recruitCat = k; UI.openRecruit(); });
      await win('Inventar', () => { c.inventory = Object.keys(DATA.artifacts); UI.openInventory(); }); const fxKeys = new Set(), walk = x => { for (const [k, v] of Object.entries(x || {})) if (v && typeof v === 'object') { if (['effect', 'fx', 'buff'].includes(k)) Object.keys(v).forEach(j => fxKeys.add(j)); else walk(v); } }; ['artifacts', 'specials', 'upgrades', 'skills', 'baseBuildings'].forEach(k => walk(DATA[k]));
      for (const k of fxKeys) if (!T.EFFECT_NAMES[k]) out.push('Wirkung ohne Namen im Inventar: ' + k); await win('Hilfe', () => UI.openHelp()); await win('Rasten', () => UI.openRest()); await win('Chronik', () => UI.openNews());
      await win('Spielstände', () => T.SaveGame.open()); await win('Koop', () => T.Coop.open()); await win('Expedition', () => T.Expeditions.openCreate()); await win('Schlaf', () => UI.sleep()); await win('Ende', () => UI.showEndModal());
      for (const learned of [false, true]) { UI.closeModal(); c.skills = learned ? ['sh1'] : []; UI.recruitCat = 'all'; UI.openRecruit(); const t = body().innerText;   // noise and smell need Windkunde or Windlesen
        if (/Lautstärke \d/.test(t) !== learned || /Geruch \d/.test(t) !== learned || t.includes('zeigt erst die Forschung') === learned) out.push('Rekrutieren: Lautstärke und Geruch ' + (learned ? 'fehlen' : 'ohne Windkunde sichtbar'));
        if (learned) for (const k of ['noise', 'scent']) { UI.recruitSort = k; UI.openRecruit(); look('Rekrutieren sortiert ' + k); } } c.skills = []; UI.recruitSort = 'name';
      await win('Startfenster', () => T.showIntro()); if (!body().innerText.includes('Version ' + T.BUILD.version)) out.push('Startfenster: keine Versionsnummer');
      UI.closeModal(); game.mode = 'world'; for (const n of DATA.nodes) { UI.selectNode(n.id); look('Ort ' + n.id, document.getElementById('info')); }
      const enemy = DATA.nodes.find(n => n.type === 'WORLDLY'); await win('Angriffsplan', () => { c.nodeId = enemy.id; c.skills = ['sh1']; UI.attackPlan(enemy); });
      return { year: T.Era.year, n: n0, out };
    });
    console.log(r.year, r.n, 'Fenster,', r.out.length, 'Mängel'); r.out.slice(0, 12).forEach(x => console.log('  ', x)); console.log('errs', errs); bad += r.out.length + errs.length + (era && r.year !== era ? 1 : 0); await br.close();
  }
  process.exit(bad ? 1 : 0);
})();
