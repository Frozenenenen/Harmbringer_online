// Armee-Vergleich: viele Zusammenstellungen mit passender Forschung und passenden Pfaden gegen dieselben Orte.
// Jede Armee füllt 35, 60 und 100 % des Kommandolimits, das ihr das Spiel gibt (Gebäude, Pfade, Anführer eingerechnet; ganz voll
// gewinnt mit Forschung fast alles). Die Automatik kämpft auf beiden Seiten, die Orte sind gewarnt (kein Schleichen).
// Aufruf: node tools/test/combos.js [Teil k/n] [Stand mitte,spaet] [Armeen, Komma oder -] [Anteile 0.35,0.6,1]
// Ausgabe: eine JSON-Zeile je Kampf. Auswertung: python tools/combo_report.py <Dateien>
const { open } = require('./harness'), { ARMIES } = require('./combo_armies');
const [PART = '1/1', STAGES = 'mitte,spaet', ONLY = '-', SHARES = '0.35,0.6,1'] = process.argv.slice(2);
(async () => {
  const { br, pg, errs } = await open({ fast: true });
  pg.on('console', m => { if (m.text().startsWith('ROW ')) console.log(m.text().slice(4)); });
  await pg.evaluate(async ([ARMIES, PART, STAGES, ONLY, SHARES]) => {
    const { Battle, Campaign, game, newGame, DATA, Figures, Narrator, UI, Sfx, stackCount, SaveGame, Story, Upgrades, Skills } = window.__T;
    Story.on = Story.gain = Story.memory = Story.beforeBattle = async () => {}; newGame();
    for (const t of Object.keys(DATA.units)) Figures.templates[t] = null;
    Narrator.hint = Narrator.speak = Narrator.say = () => {}; UI.toast = UI.news = () => {}; SaveGame.save = () => {}; Sfx.muted = true; window.__auto = true;
    // How far the campaign is: places won (weakest first), mythic places among them, level of the research, foes to meet (share of the strength list).
    const STAGE = { mitte: { won: 12, mythic: 0, level: 2, off: 1, from: 0.25, to: 0.8 }, spaet: { won: 32, mythic: 2, level: 3, off: 0, from: 0.5, to: 1 } };
    const S = t => Campaign.strength([t]), enemies = DATA.nodes.filter(n => Object.keys(n.garrison || {}).length && n.type !== 'PHYLACTERY');
    const unique = n => Object.keys(n.garrison).some(t => DATA.units[t].rank === 'UNIQUE');
    const power = new Map(enemies.map(n => [n, Campaign.foeStrength(n)])), weak = [...enemies].sort((a, b) => power.get(a) - power.get(b));
    const setup = (st, paths, research) => {
      newGame(); const c = game.campaign, G = STAGE[st];
      const mine = [...weak.filter(n => n.type === 'MYTHIC' && !unique(n)).slice(0, G.mythic), ...weak.filter(n => n.type !== 'MYTHIC' && !unique(n)).slice(0, G.won - G.mythic)];
      for (const n of mine) c.owners[n.id] = 'UNDEAD';
      for (const [k, B] of Object.entries(DATA.baseBuildings)) c.buildings[k] = Math.max(c.buildings[k] || 0, B.levels.length - 1 - G.off);
      c.upgrades = research.filter(id => DATA.upgrades.find(u => u.id === id).level <= G.level);
      c.skills = paths.flatMap(p => DATA.skills[p].steps.map(x => x.id)).slice(0, Skills.points());
      return { c, mine };
    };
    const fill = (c, W, share) => {                                            // fills the command limit by weights (share of command), leaders first
      c.army = [{ type: 'lich', hp: DATA.units.lich.hp }]; const got = {}, cp = t => DATA.units[t].commandPoints;
      for (const t of Object.keys(W)) if (cp(t) < 0) c.army.push({ type: t, hp: DATA.units[t].hp });
      const kinds = Object.keys(W).filter(t => cp(t) > 0);
      for (;;) {
        const room = Campaign.commandLimit() * share - Campaign.commandUsed(), can = kinds.filter(t => cp(t) <= room && !(W[t] < 1 && got[t])); if (!can.length) break;
        const t = can.sort((a, b) => (got[a] || 0) / W[a] - (got[b] || 0) / W[b])[0]; c.army.push({ type: t, hp: DATA.units[t].hp }); got[t] = (got[t] || 0) + cp(t);
      }
    };
    // Foes: evenly over the strength list and over the kinds of places.
    const places = st => {
      const taken = new Set(setup(st, ['bollwerk'], []).mine), G = STAGE[st], free = weak.filter(n => !taken.has(n) && !unique(n)), out = [];
      const town = n => n.type === 'WORLDLY', kinds = [[free.filter(n => town(n) && (n.size || 16) >= 32), 4], [free.filter(n => town(n) && (n.size || 16) < 32), 2], [free.filter(n => n.type === 'CHRISTIAN'), 3],
        [weak.filter(n => n.type === 'MYTHIC' && !taken.has(n) && n.id !== 'brocken'), 3]];
      for (const [l, per] of kinds) for (let i = 0; i < per; i++) { const n = l[Math.min(l.length - 1, Math.floor(l.length * (G.from + (G.to - G.from) * (i + 0.5) / per)))]; if (n && !out.includes(n)) out.push(n); }
      return out;
    };
    const jobs = [];
    for (const st of STAGES.split(',')) for (const node of places(st)) for (const [a, A] of Object.entries(ARMIES)) if (ONLY === '-' || ONLY.split(',').includes(a)) A.paths.forEach((p, v) => { for (const share of SHARES) jobs.push({ st, node, a, v, p, A, share }); });
    const [k, m] = PART.split('/').map(Number);
    for (let j = k - 1; j < jobs.length; j += m) {
      const { st, node, a, v, p, A, share } = jobs[j], { c } = setup(st, p, A.research), t0 = performance.now();
      c.hour = 12; c.nodeId = node.id; c.debugNoFog = true; for (const f of Object.keys(DATA.factions)) c.threat[f] = 60;      // warned: a plain fight
      fill(c, A.units, share); const cost = {}; for (const x of c.army) for (const [r, n] of Object.entries(DATA.units[x.type].cost || {})) cost[r] = (cost[r] || 0) + n;
      const rec = { st, node: node.id, kind: node.type, size: node.size || 16, a, v, paths: p.join('+'), share, n: c.army.length - 1, cp: Math.round(Campaign.commandLimit() * share), cost, foe: Math.round(Campaign.foeStrength(node)) };
      window.__seed(101);
      try {
        await Battle.start(node); const b = game.battle, P = () => b.units.filter(u => u.side === 'player' && u.type !== 'lich');
        const left = () => P().reduce((s, u) => s + (u.alive ? stackCount(u) : 0) * S(u.type), 0), all = left() || 1;
        let result = null; const fin = Battle.finish.bind(Battle), note = () => { rec.rounds = b.round; rec.left = +(left() / all).toFixed(2); rec.lich = b.units.some(u => u.type === 'lich' && u.alive); };
        Battle.finish = r => { result = result || r; note(); Battle.finish = fin; fin(r); };
        for (let i = 0; i < 12000 && !b.over && b.round <= 40 && performance.now() - t0 < 60000; i++) await new Promise(r => setTimeout(r, 4));
        rec.res = result || 'offen'; if (!result) note();
        Battle.finish = fin; if (!b.over) b.over = true; try { Battle.exit(); } catch (e) { /* ignore */ }
      } catch (e) { rec.res = 'ERR ' + e.message; }
      UI.closeModal(); rec.ms = Math.round(performance.now() - t0); console.log('ROW ' + JSON.stringify(rec));
    }
  }, [ARMIES, PART, STAGES, ONLY, SHARES.split(',').map(Number)]);
  if (errs.length) console.error('FEHLER:\n' + errs.slice(0, 5).join('\n'));
  await br.close();
})();
