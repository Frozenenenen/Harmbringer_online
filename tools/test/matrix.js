// Reihenkämpfe: jede Fraktion gegen mehrere Armee-Typen, vom Spiel selbst gespielt (Automatik wie
// nach dem Tod des Lichs). Misst Siegquote und Verluste, mit und ohne Doktrin der Fraktion.
// Aufruf: node tools/test/matrix.js [Verhältnis 1.3] [Stunde 12] [Orte je Fraktion 3] [Teil k/n, z. B. 1/2] [Fraktionen, Komma oder -] [easy|normal|hard] [fair|-] [1371|1471]
// Ausgabe: eine JSON-Zeile je Kampf, am Ende eine Tabelle. Armee-Stärke = Verhältnis × Stärke der
// Besatzung ohne Doktrin (Campaign.strength), alle Verteidiger sind gewarnt (kein Schleichen).
const { open } = require('./harness');
const RATIO = +(process.argv[2] || 1.3), HOUR = +(process.argv[3] || 12), PER = +(process.argv[4] || 3), PART = (process.argv[5] || '1/1').split('/').map(Number), ONLY = process.argv[6] && process.argv[6] !== '-' ? process.argv[6].split(',') : null, LEVEL = process.argv[7] || 'normal', FAIR = process.argv[8] === 'fair', ERA = +(process.argv[9] || 1371);   // fair: army sized against the garrison with its doctrine (Campaign.foeStrength), only fights with doctrine
(async () => {
  const { br, pg, errs } = await open({ fast: true, order: ERA !== 1371 ? { action: 'new', era: ERA, ngLevel: 1, difficulty: LEVEL } : null });
  pg.on('console', m => { if (m.text().startsWith('ROW ')) console.log(m.text().slice(4)); });
  const res = await pg.evaluate(async ([RATIO, HOUR, PER, PART, ONLY, LEVEL, FAIR]) => {
    const { Battle, Campaign, game, newGame, DATA, Figures, Narrator, UI, Sfx, stackCount, SaveGame, Era, Story } = window.__T;
    Story.on = Story.gain = Story.memory = Story.beforeBattle = async () => {};
    const fresh = () => { if (!Era.data) return newGame(); UI.closeModal(); if (game.battle) Battle.exit(); game.campaign = Campaign.create(); game.mode = 'world'; }; fresh();
    for (const t of Object.keys(DATA.units)) Figures.templates[t] = null;
    Narrator.hint = () => {}; Narrator.speak = () => {}; Narrator.say = () => {}; UI.toast = () => {}; UI.news = () => {}; SaveGame.save = () => {}; Sfx.muted = true;
    const ARMIES = {
      start:     { ghul: 3, skelett: 2 },
      masse:     { skelett: 5, zombie: 3, ghul: 2, knochentrommler: 0.3, seuchenvogt: 0.4 },
      klasse:    { todesritter: 5, fleischriese: 3, knochenschuetze: 2 },
      schatten:  { nachzehrer: 5, geist: 3, leichenhund: 2, nachtvogt: 0.6 },
      eile:      { leichenhund: 3, knochenreiter: 5, totenjaeger: 2 },
      bollwerk:  { gruftwaechter: 5, todesritter: 3, zombie: 2, gruftfuerst: 0.6 },
      hexerei:   { knochenhexer: 4, grabdruidin: 2, gefallene_schwester: 2, bogner: 2, nekromant: 0.6 }
    };
    if (Era.data) ARMIES.pulver = { knochenbuechser: 5, totenpikenier: 4, leichenmoerser: 1.5 };
    const S = t => Campaign.strength([t]);
    const build = (W, target) => {
      const army = [{ type: 'lich', hp: DATA.units.lich.hp }], got = {}; let total = 0; const sum = Object.values(W).reduce((a, b) => a + b, 0);
      for (const [t, w] of Object.entries(W)) if (w < 1) { army.push({ type: t, hp: DATA.units[t].hp }); got[t] = S(t); total += S(t); }      // one commander / drummer
      for (let guard = 0; total < target && guard < 2000; guard++) {
        const t = Object.keys(W).filter(k => W[k] >= 1).sort((a, b) => (got[a] || 0) / W[a] - (got[b] || 0) / W[b])[0];
        army.push({ type: t, hp: DATA.units[t].hp }); got[t] = (got[t] || 0) + S(t); total += S(t);
      }
      return army;
    };
    const saved = {}; for (const [f, F] of Object.entries(DATA.factions)) saved[f] = F.doctrine;
    const setDoctrine = on => { for (const [f, F] of Object.entries(DATA.factions)) F.doctrine = on ? saved[f] : undefined; };
    const jobs = [];
    for (const f of Object.keys(DATA.factions)) {
      if (f === 'UNDEAD' || (ONLY && !ONLY.includes(f))) continue;
      const places = DATA.nodes.filter(n => n.faction === f && (n.size || 16) <= 32 && Object.keys(n.garrison || {}).length && !Object.keys(n.garrison).some(t => DATA.units[t].rank === 'UNIQUE'))
        .sort((a, b) => Object.values(a.garrison).reduce((x, y) => x + y, 0) - Object.values(b.garrison).reduce((x, y) => x + y, 0));
      const pick = []; for (let i = 0; i < PER; i++) { const p = places[Math.floor((i + 0.5) * places.length / PER)]; if (p && !pick.includes(p)) pick.push(p); }
      for (const node of pick) for (const a of Object.keys(ARMIES)) for (const doc of FAIR ? [true] : [true, false]) jobs.push({ f, node, a, doc });
    }
    const out = [];
    for (let j = 0; j < jobs.length; j++) {
      if (j % PART[1] !== PART[0] - 1) continue;
      const { f, node, a, doc } = jobs[j];
      fresh(); const c = game.campaign; c.hour = HOUR; c.nodeId = node.id; c.debugNoFog = true; c.difficulty = LEVEL;
      setDoctrine(false); const raw = Campaign.strength(Campaign.garrisonFor(node)); setDoctrine(doc);
      c.threat[f] = 60;                                                    // warned: a plain fight
      c.army = build(ARMIES[a], (FAIR ? Campaign.foeStrength(node) : raw) * RATIO);
      const rec = { f, node: node.id, army: a, doc, n: c.army.length, foe: Campaign.garrisonFor(node).length };
      const t0 = performance.now();
      try {
        window.__auto = true; await Battle.start(node); const b = game.battle;
        const P = () => b.units.filter(u => u.side === 'player');
        const st0 = P().reduce((s, u) => s + (u.startCount || stackCount(u)) * S(u.type), 0);
        let result = null; const fin = Battle.finish.bind(Battle); Battle.finish = r => { result = result || r; rec.rounds = b.round; rec.left = P().reduce((s, u) => s + (u.alive ? stackCount(u) : 0) * S(u.type), 0) / st0; Battle.finish = fin; fin(r); };
        for (let i = 0; i < 12000 && !b.over && b.round <= 40 && performance.now() - t0 < 90000; i++) await new Promise(r => setTimeout(r, 4));
        rec.result = result || (b.round > 40 ? 'timeout' : 'stuck r' + b.round); rec.lich = !!P().find(u => u.type === 'lich' && u.alive);
        if (!result) rec.left = P().reduce((s, u) => s + (u.alive ? stackCount(u) : 0) * S(u.type), 0) / st0;
        Battle.finish = fin; try { if (!b.over) b.over = true; Battle.exit(); } catch (e) { /* ignore */ }
      } catch (e) { rec.result = 'ERR ' + e.message; }
      UI.closeModal && UI.closeModal(); rec.ms = Math.round(performance.now() - t0); rec.left = rec.left === undefined ? null : +rec.left.toFixed(2);
      console.log('ROW ' + JSON.stringify(rec)); out.push(rec);
    }
    setDoctrine(true);
    return out; }, [RATIO, HOUR, PER, PART, ONLY, LEVEL, FAIR]);
  // Summary: per faction win rate and army left, with and without doctrine.
  const F = {}; for (const r of res) { const k = r.f; F[k] = F[k] || { on: [], off: [] }; F[k][r.doc ? 'on' : 'off'].push(r); }
  const avg = (l, f) => l.length ? l.reduce((s, r) => s + f(r), 0) / l.length : 0;
  console.error(`\nVerhältnis ${RATIO}, ${HOUR} Uhr. Siegquote / übrige Armee (Anteil der Stärke), mit und ohne Doktrin`);
  for (const [k, v] of Object.entries(F)) console.error(k.padEnd(13), 'mit', (avg(v.on, r => r.result === 'victory') * 100).toFixed(0).padStart(3) + '%', avg(v.on, r => r.left || 0).toFixed(2), ' ohne', (avg(v.off, r => r.result === 'victory') * 100).toFixed(0).padStart(3) + '%', avg(v.off, r => r.left || 0).toFixed(2), ' n=' + v.on.length);
  const A = {}; for (const r of res) if (r.doc) (A[r.army] = A[r.army] || []).push(r);
  for (const [k, l] of Object.entries(A)) console.error('Armee', k.padEnd(10), (avg(l, r => r.result === 'victory') * 100).toFixed(0).padStart(3) + '%', avg(l, r => r.left || 0).toFixed(2), 'Runden', avg(l, r => r.rounds || 40).toFixed(1), 'offen', l.filter(r => /timeout|stuck/.test(r.result)).length);
  if (errs.length) console.error('FEHLER:\n' + errs.slice(0, 5).join('\n'));
  await br.close(); })();
