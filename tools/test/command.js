// Kommando: Stimmen Zahl und Text überall überein (Forschung, Pfade, Gebäude, Artefakte, Orte), passt das Startheer ins Limit, und werden alte
// Spielstände (vor der Umstellung ×5) richtig übernommen? Aufruf: node tools/test/command.js
const { open } = require('./harness');
(async () => {
  let bad = 0;
  for (const era of [0, 1471]) {
    const { br, pg, errs, quiet } = await open({ before: era ? `localStorage.setItem('harmbringer_save_v1', JSON.stringify({ era: ${era}, ngLevel: 1 }))` : null }); await quiet();
    const r = await pg.evaluate(() => {
      const { DATA, Campaign, game, ECON, SaveGame, startGame } = window.__T, out = []; let n = 0;
      const check = (name, text, value) => { if (!value) return; n++; if (!(text || '').includes(`+${value} Kommando`)) out.push(`${name}: Text „${text}“, Wert ${value}`); };
      for (const u of DATA.upgrades) check(u.id, u.text, (u.fx || {}).commandLimit);
      for (const p of Object.values(DATA.skills)) for (const s of p.steps) check(s.id, s.text, (s.fx || {}).commandLimit);
      for (const [k, b] of Object.entries(DATA.baseBuildings)) b.levels.forEach((l, i) => check(k + ' ' + i, l.text, l.command));
      for (const [k, a] of Object.entries(DATA.artifacts)) check(k, a.text, (a.effect || {}).commandLimit);
      for (const [k, s] of Object.entries(DATA.specials)) check(k, s.text, (s.buff || {}).commandLimit);
      startGame(Campaign.create()); const c = game.campaign, used = Campaign.commandUsed(), limit = Campaign.commandLimit();
      if (!(used > 0 && used <= limit)) out.push(`Startheer ${used} von ${limit}`);
      const old = JSON.parse(JSON.stringify(c)); old.econVersion = 2; old.debugCommand = 10; old.resources.bones = 700;
      localStorage.setItem('harmbringer_save_v1', JSON.stringify(old)); const l = SaveGame.load();
      if (!l || l.debugCommand !== 50 || l.econVersion !== 3 || l.resources.bones !== 700) out.push('alter Spielstand: ' + JSON.stringify(l && [l.debugCommand, l.econVersion, l.resources.bones]));
      localStorage.setItem('harmbringer_save_v1', JSON.stringify(l)); if (SaveGame.load().debugCommand !== 50) out.push('Umrechnung zweimal angewandt');
      return { n, used, limit, out };
    });
    console.log(era || 1371, r.n, 'Texte geprüft, Startheer', r.used, '/', r.limit, r.out.length, 'Mängel'); r.out.forEach(x => console.log('  ', x)); console.log('errs', errs); bad += r.out.length + errs.length; await br.close();
  }
  process.exit(bad ? 1 : 0);
})();
