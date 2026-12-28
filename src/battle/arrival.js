// =============================================================================
// Time of day, weather and arrival (design: Tageszeit-System, Gebietseffekte, Schlachtfeld-Ankunft)
// Four times of day, each lasting 3 rounds. Night favours the undead, day the living, morning
// brings fog. The wind decides whether the undead are smelled. The arrival state follows from
// the encounter, the alarm of the defenders, time, fog and how quiet the army is.
// =============================================================================
const TIMES = [
  { key: 'NIGHT', name: 'Nacht', sight: -2, undead: 1.15, living: 0.95, sun: [0x7080c0, 0.35], hemi: [0x5a6488, 0.55], fog: 0x2c3040 },
  { key: 'MORNING', name: 'Morgen', sight: -3, undead: 1.0, living: 1.0, sun: [0xffd8b0, 1.1], hemi: [0xc8c4c0, 0.95], fog: 0x9a968e, foggy: true },
  { key: 'DAY', name: 'Tag', sight: 1, undead: 0.95, living: 1.15, sun: [0xfff0d8, 2.0], hemi: [0xc3d6ea, 1.1], fog: BG_COLOR },
  { key: 'EVENING', name: 'Abend', sight: -1, undead: 1.05, living: 1.0, sun: [0xffa070, 1.2], hemi: [0xb89880, 0.85], fog: 0x5a4a44 }
];
const ROUNDS_PER_TIME = 3;
const BATTLE_HOURS_PER_ROUND = 2;       // 3 rounds = 6 hours = one time of day
const DIR_NAMES = ['Norden', 'Nordosten', 'Südosten', 'Süden', 'Südwesten', 'Nordwesten'];   // vectorToDirection: 0 = north, clockwise
// How conspicuous is the marching army? Its noise, smell and size, the time of day, the place and the
// threat give the chance that a place is already in uproar when the dead arrive (percent points).
// Noise and smell grow with the crowd (Kevin, 28.12.2026): 3 % more for every creature, so x 1.3 with 10 and x 1.9 with 30.
const CROWD = { per: 0.03 }, crowdFactor = n => 1 + CROWD.per * n;
const ARRIVAL = { base: 0, perNoise: 7.5, perScent: 2.75, time: { NIGHT: -15, MORNING: -8, DAY: 12, EVENING: 0 },
  village: -5, town: 8, watchDoctrine: 10, threat: 0.4, max: 95 };
const Arrival = {
  // Mean noise and smell per creature (times `crowd`, which counts everybody but ghosts) incl. research, skills, artifacts and auras.
  army(list) {
    const fx = Campaign.effects(); let noise = 0, scent = 0, n = 0, bodies = 0; const auras = new Set();
    let fn = fx.noise || 0, fs = fx.scentPct || 0;
    for (const a of list) { const d = DATA.units[a.type]; if (d && d.aura && AURAS[d.aura] && !auras.has(d.aura)) { auras.add(d.aura); fn += AURAS[d.aura].fx.noise || 0; fs += AURAS[d.aura].fx.scentPct || 0; } }
    for (const a of list) { const d = DATA.units[a.type]; if (!d) continue; const m = Upgrades.mods(a.type); n++;
      if (!d.spectral) { bodies++; noise += Math.max(0, (d.noise || 0) + m.noise + fn); scent += Math.max(0, (d.scent || 0) + m.scent) * Math.max(0, 1 + fs); } }
    return { noise: n ? noise / n : 0, scent: n ? scent / n : 0, n, bodies, crowd: crowdFactor(bodies) };
  },
  warned(node) { const c = game.campaign; return (c.threat[node.faction] || 0) >= 50 || Raids.list().some(r => r.faction === node.faction); },
  odds(node, list, hour = Campaign.hour()) {
    if (this.warned(node)) return { pct: 100, warned: true, parts: [] };
    const a = this.army(list), A = ARRIVAL, T = TIMES[Campaign.timeIndex(hour)], D = Doctrine.of(node.faction), parts = [];
    const add = (t, v) => { v = Math.round(v); if (v) parts.push([t, v]); };
    add('Lärm der Armee', A.perNoise * a.noise); add('Geruch der Armee', A.perScent * a.scent);
    add(`Größe (${a.bodies} Untote, Lärm und Geruch × ${a.crowd.toFixed(1).replace('.', ',')})`, (A.perNoise * a.noise + A.perScent * a.scent) * (a.crowd - 1));
    add(T.name, A.time[T.key]); add(node.type === 'VILLAGE' ? 'Dorf ohne Wachen' : 'Stadt mit Wachen', node.type === 'VILLAGE' ? A.village : (node.size || 16) >= 32 ? A.town : 0);
    add('Wachsame Fraktion', D && D.watch && (D.watch.posts || D.watch.awake) ? A.watchDoctrine : 0); add('Bedrohung', A.threat * (game.campaign.threat[node.faction] || 0));
    return { pct: Math.max(0, Math.min(A.max, A.base + parts.reduce((x, p) => x + p[1], 0))), parts, army: a };
  },
  // SURPRISE | UPROAR | WARNED. The same place at the same hour always answers the same (no reloading for luck).
  // The very first attack always finds the living unaware.
  state(node, list) {
    if (!node || node.encounter) return null;
    if (window.__forceArrival) return window.__forceArrival;
    if (this.warned(node)) return 'WARNED';
    const c = game.campaign; if (!DATA.nodes.some(n => n.type !== 'PHYLACTERY' && Campaign.isConquered(n))) return 'SURPRISE';
    return makeRng(stringSeed(node.id) + c.dayCount * 31 + Campaign.hour())() * 100 < this.odds(node, list).pct ? 'UPROAR' : 'SURPRISE';
  },
  text(node, list, hour) {
    const o = this.odds(node, list, hour);
    if (o.warned) return '<b class="bad">Gewarnt: alle in Stellung</b>';
    const tip = o.parts.map(([t, v]) => `${t}: ${v > 0 ? '+' : ''}${v}`).join('\n');
    return `<span title="${esc(tip)}" style="cursor:help;border-bottom:1px dotted">Überraschung <b>${100 - o.pct} %</b>, in Aufruhr ${o.pct} %</span>`;
  }
};
const Weather = {
  time(b) { return TIMES[b.time]; },
  sightOf(b, u) { return Math.max(1, u.def.sight + (u.side === 'enemy' ? TIMES[b.time].sight : 0)); },
  damageMul(b, u) { const t = TIMES[b.time]; return u.side === 'player' ? t.undead : t.living; },
  // Smell is carried by the wind: downwind of the undead the radius grows, upwind it shrinks.
  smellOf(b, enemy, u) {
    const a = hexToWorld(u.q, u.r), e = hexToWorld(enemy.q, enemy.r);
    const dir = vectorToDirection(e.x - a.x, e.z - a.z);                       // from the undead to the enemy
    const diff = Math.min((dir - b.wind + 6) % 6, (b.wind - dir + 6) % 6);
    return enemy.def.smell * (diff <= 1 ? 1.5 : diff >= 2 ? 0.5 : 1);
  },
  apply(b) {
    const v = game.view, t = TIMES[b.time];
    v.sun.color.setHex(t.sun[0]); v.sun.intensity = t.sun[1];
    if (v.hemi) { v.hemi.color.setHex(t.hemi[0]); v.hemi.intensity = t.hemi[1]; }
    v.scene.fog.color.setHex(t.fog);
    if (v.scene.background && v.scene.background.setHex) v.scene.background.setHex(t.fog);
  },
  reset() {
    const v = game.view; v.sun.color.setHex(0xffe2b8); v.sun.intensity = 1.9;
    if (v.hemi) { v.hemi.color.setHex(0xe8dcc0); v.hemi.intensity = 1.1; }
    v.scene.fog.color.setHex(BG_COLOR); if (v.scene.background && v.scene.background.setHex) v.scene.background.setHex(BG_COLOR);
  },
  // Start time: rolls with the day and the place; the Wild Hunt only rides at night.
  startTime(node) {
    const c = game.campaign;
    if (Object.keys(node.garrison || {}).some(t => t === 'wode' || t === 'hackelberg' || t === 'wilder_jaeger')) return 0;
    return Campaign.timeIndex(Campaign.hour());
  },
  // How quiet is the army? 0 (ghosts) .. 4 (giants, machines).
  noise(b) {
    const pl = b.units.filter(u => u.side === 'player' && u.type !== 'lich');
    if (!pl.length) return 1;
    return Math.max(...pl.map(u => u.def.size + (u.def.spectral ? -2 : 0)));
  }
};

