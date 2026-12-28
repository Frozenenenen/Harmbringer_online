// =============================================================================
// Campaign
// World-map state: places, travel, time, threat, resources. Pure data plus a few
// helpers; the view functions further below read from it.
// =============================================================================
const Campaign = {
  create() {
    const threat = {};
    ENEMY_FACTIONS.forEach(f => threat[f] = Era.data ? Era.data.threatStart : 0);
    return {
      ...(Era.data ? { era: Era.year, ngLevel: Era.level } : {}),
      dayCount: 0,
      resources: { ...ECON.startResources },
      army: ECON.startArmy.map(type => ({ type, hp: DATA.units[type].hp })),
      nodeId: PHYLACTERY.id,
      prevNodeId: null,
      owners: Object.fromEntries(DATA.nodes.map(n => [n.id, n.faction])),
      threat,
      battles: 0,
      inventory: [],          // artifact ids found
      equipped: [],           // up to DATA.artifactSlots artifact ids that are active
      hour: 8,                // time of day on the map (0..23); battles start at this time
      conqueredDay: {},       // node id -> day of conquest (dead land grows from there)
      raids: [],              // enemy war parties on the map (Raids)
      won: false,
      econVersion: 3          // 2 = bone amounts scaled x60, 3 = command x5
    };
  },
  // Julian calendar (correct for 1371): every 4th year is a leap year.
  dateOf(dayCount, start = MAP.startDate.year) {
    let { month, day } = MAP.startDate, year = start;
    const len = (y, m) => [31, (y % 4 === 0) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
    for (let i = 0; i < dayCount; i++) {
      day++;
      if (day > len(year, month)) { day = 1; month++; if (month > 12) { month = 1; year++; } }
    }
    return { year, month, day };
  },
  dateString(dayCount, start) { const d = this.dateOf(dayCount, start); return `${d.day}. ${MONTHS[d.month - 1]} ${d.year}`; },
  // Time passes through advanceHours/advanceDays (actions). In a coop game an action is charged to its
  // player's own clock first (Coop.charge): only what goes beyond the current world time moves the world.
  advanceDays(n) { this.advanceHours(n * 24); },
  passDays(n) {
    const c = game.campaign;
    for (let i = 0; i < n; i++) {
      c.dayCount++;
      for (const f of ENEMY_FACTIONS) c.threat[f] -= c.threat[f] * THREAT.dailyDecay;
      for (const node of this.ownedSpecials()) this.addResources(DATA.specials[node.special].income || {});
      for (const l of Base.allBuilt()) if (l.income) this.addResources(l.income);
      Raids.day();
      Base.day(); Upgrades.day();
    }
  },
  owner(node) { return game.campaign.owners[node.id]; },
  isConquered(node) { return node.type !== 'PHYLACTERY' && this.owner(node) === 'UNDEAD'; },
  isEnemy(node) { return this.owner(node) !== 'UNDEAD'; },
  isLiving(faction) { return DATA.nodes.some(n => game.campaign.owners[n.id] === faction); },
  armyNode() { return NODE_BY_ID[game.campaign.nodeId]; },
  commandLimit() {
    const mythic = DATA.nodes.filter(n => n.type === 'MYTHIC' && this.isConquered(n)).length;
    return ECON.commandLimitBase + ECON.commandLimitPerMythicNode * mythic + (this.effects().commandLimit || 0) + Base.sum('command') + (game.campaign.debugCommand || 0) + this.leaderCommand();
  },
  // Sum of all active bonuses: equipped artifacts plus buffs of owned special places.
  effects() {
    const c = game.campaign, e = {};
    const add = eff => { for (const [k, v] of Object.entries(eff || {})) e[k] = (e[k] || 0) + v; };
    for (const id of c.equipped || []) if (DATA.artifacts[id]) add(DATA.artifacts[id].effect);
    for (const n of DATA.nodes) if (n.special && this.isConquered(n)) add(DATA.specials[n.special].buff);
    for (const s of Skills.all()) if (Skills.has(s.id)) add(s.fx);
    for (const u of DATA.upgrades) if (u.fx && Upgrades.has(u.id)) add(u.fx);
    for (const l of Base.allBuilt()) add(l.fx);
    return e;
  },
  // Unconquered places along the road from -> to (within passRadius of the line), with their danger.
  roadPlaces(from, to) {
    const E = DATA.encounters, a = hexToWorld(from.q, from.r), b = hexToWorld(to.q, to.r);
    const dx = b.x - a.x, dz = b.z - a.z, len2 = dx * dx + dz * dz || 1, rad = E.passRadius * COL_SPACING;
    const out = [];
    for (const n of DATA.nodes) {
      if (n === from || n === to || !this.isEnemy(n) || n.type === 'PHYLACTERY' || n.noPatrol) continue;
      const p = hexToWorld(n.q, n.r), t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.z - a.z) * dz) / len2));
      if (Math.hypot(a.x + dx * t - p.x, a.z + dz * t - p.z) > rad) continue;
      out.push({ node: n, t, danger: n.type === 'VILLAGE' ? E.danger.VILLAGE : E.danger[n.size] || 1 });
    }
    return out.sort((x, y) => x.t - y.t);
  },
  // Chance of at least one encounter on this journey (shown before travelling).
  travelRisk(from, to) {
    const E = DATA.encounters, days = this.travelDays(from, to), places = this.roadPlaces(from, to);
    let none = 1;
    for (let d = 1; d <= days; d++) {
      const danger = places.filter(p => p.t <= d / days).reduce((s, p) => s + p.danger, 0);
      none *= 1 - Math.min(E.maxChance, E.baseChance + E.chancePerDanger * danger);
    }
    return { chance: 1 - none, places };
  },
  // Rolls the journey day by day. Returns { at, node } for an encounter or null.
  rollEncounter(from, to, days) {
    const E = DATA.encounters, places = this.roadPlaces(from, to);
    for (let d = 1; d <= days; d++) {
      const at = d / days, passed = places.filter(p => p.t <= at);
      const danger = passed.reduce((s, p) => s + p.danger, 0);
      if (Math.random() >= Math.min(E.maxChance, E.baseChance + E.chancePerDanger * danger)) continue;
      const atk = Math.min(0.92, Math.max(0.08, at - 0.5 / days));          // somewhere on that day's stretch
      return { at: atk, node: this.encounterNode(from, to, atk, passed, danger) };
    }
    return null;
  },
  // A temporary place for the road battle. Enemies: unit types of the most dangerous place passed.
  encounterNode(from, to, at, passed, danger) {
    const E = DATA.encounters;
    // On the road, but never in the water (rivers, the Elbe estuary): the nearest land point along the way.
    const onLand = k => { const q = Math.round(from.q + (to.q - from.q) * k), r = Math.round(from.r + (to.r - from.r) * k), f = game.world.floorKeyAt(q, r);
      return inMap(q, r) && !DATA.floorTypes[f].water ? [q, r] : null; };
    let qr = onLand(at);
    for (let s = 0.02; !qr && s <= 0.6; s += 0.02) qr = onLand(Math.min(1, at + s)) || onLand(Math.max(0, at - s));
    const [q, r] = qr || [from.q, from.r];
    const src = passed.length ? passed.reduce((x, y) => (y.danger > x.danger ? y : x)).node : (this.isEnemy(to) ? to : null);
    const faction = src ? src.faction : 'GUELPHS';
    const types = Object.entries(src ? src.garrison : { bauer: 1 }).filter(([t]) => DATA.units[t].rank !== 'UNIQUE');
    const pool = types.length ? types : [['bauer', 1]];
    const total = Math.min(E.maxUnits, Math.round(E.unitsBase + E.unitsPerDanger * danger)), sum = pool.reduce((s, [, n]) => s + n, 0);
    const garrison = {};
    for (const [t, n] of pool) garrison[t] = Math.max(1, Math.round(total * n / sum));
    const name = src ? `Hinterhalt bei ${src.name}` : 'Überfall auf der Straße';
    return Arms.fitAmbush({ id: 'encounter', name, q, r, type: 'ENCOUNTER', faction, size: E.size, garrison, encounter: true,
      desc: `${passed.length} unbesiegte Orte passiert.` });
  },
  // Special places the undead own (for income, buffs and the inventory screen).
  ownedSpecials() { return DATA.nodes.filter(n => n.special && this.isConquered(n)); },
  // Command load: only units that cost command. Leaders (negative points) raise the limit instead,
  // so they never push the load below zero (which drained the Lich's army bonus).
  commandUsed() { return game.campaign.army.reduce((s, u) => s + Math.max(0, DATA.units[u.type].commandPoints || 0), 0); },
};
