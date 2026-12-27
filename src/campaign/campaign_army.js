// Campaign: army, strength, travel times, the clock.
Object.assign(Campaign, {
  leaderCommand(army = game.campaign.army) { return army.reduce((s, u) => s + Math.max(0, -(DATA.units[u.type].commandPoints || 0)), 0); },
  // A place is known once its land has been seen (fog of war); what happens there is only known while it is in sight.
  isRevealed(node) { return Fow.explored(node.q, node.r); },
  inSight(node) { return Fow.visible(node.q, node.r); },
  // The Lich's battle values (army bonus, conquests, artifacts) and his level (1 + conquered places).
  lichStats() {
    const B = ECON.lichArmyBonus, base = DATA.units.lich, cp = this.commandUsed(), fx = this.effects();
    const won = DATA.nodes.filter(n => this.isConquered(n)).length, um = Upgrades.mods('lich');
    return { level: 1 + won, hp: base.hp + Math.round(cp * B.hpPerCommand + won * (B.hpPerConquest || 0)) + (fx.lichHp || 0) + um.lichHp,
      damage: base.damage + Math.round(cp * B.damagePerCommand + won * (B.damagePerConquest || 0)) + (fx.lichDamage || 0) + um.lichDamage,
      shield: base.soulShield + Math.round(cp * B.shieldPerCommand + won * (B.shieldPerConquest || 0)) + (fx.lichShield || 0) + um.lichShield };
  },
  // Scouts in the army: hounds smell further, ghosts and death lights see through monastery veils.
  scoutRange() { const t = new Set(game.campaign.army.map(u => u.type)); return (t.has('leichenhund') ? 40 : 0) + (t.has('geist') || t.has('totenlicht') ? 60 : 0); },
  seesThroughVeil() { const t = new Set(game.campaign.army.map(u => u.type)); return t.has('geist') || t.has('totenlicht'); },
  // Strength of one creature for the danger color, raids and the test tools. Fitted to 420 automatic
  // battles (16.11.2026): toughness = (HP + soul shield) x armour, tripled for spectral beings;
  // punch = damage x 3 (ranged x 1.2) x initiative / 5. Healers count for what they keep alive.
  STRENGTH_ARMOUR: { UNARMORED: 1, LIGHT: 1.05, MEDIUM: 1.15, HEAVY: 1.3, FORTIFIED: 1.5 },
  unitStrength(u) {
    if (u.power === 'HEAL') return (u.hp + (u.soulShield || 0)) * 1.5 + 20;
    return (u.hp + (u.soulShield || 0)) * (u.spectral ? 3 : 1) * (this.STRENGTH_ARMOUR[u.defense] || 1) + u.damage * 3 * (u.range > 1 ? 1.2 : u.power === 'HOLY' ? 2 : 1) * (u.initiative || 5) / 5;
  },
  strength(types) { return types.reduce((s, t) => s + this.unitStrength(DATA.units[t]), 0); },
  // The army of the Lich as it fights: the Lich with all he has grown by.
  ownStrength() {
    const L = this.lichStats(), base = DATA.units.lich;
    return game.campaign.army.reduce((s, a) => s + this.unitStrength(a.type === 'lich' ? { ...base, hp: L.hp, damage: L.damage, soulShield: L.shield } : DATA.units[a.type]), 0);
  },
  // The garrison of a place as it fights: with the values of its doctrine and of the difficulty.
  // A swarm fights as one stack and hits harder the bigger it is.
  foeStrength(node) {
    const list = this.garrisonFor(node), D = Doctrine.of(node.faction), counts = {}; for (const t of list) counts[t] = (counts[t] || 0) + 1;
    const taken = 1 + (((D && D.fx) || {}).damageTakenPct || 0) * DIFF().doctrine;
    return Object.entries(counts).reduce((sum, [t, n]) => {
      const u = DATA.units[t], m = Doctrine.mods(D, t), swarm = m.traits.includes('SWARM') || (u.traits || []).includes('SWARM');
      const mod = { ...u, hp: u.hp * (1 + m.hpPct) / Math.max(0.5, taken), damage: u.damage * (1 + m.damagePct) * (swarm ? 1 + Math.min(TRAITS.swarmMax, TRAITS.swarmPer * Math.max(0, n - TRAITS.swarmFrom)) : 1),
        initiative: u.initiative + m.ini, soulShield: (u.soulShield || 0) + m.shield };
      return sum + n * this.unitStrength(mod);
    }, 0);
  },
  // Danger of a place: measured, an army 1.3 times as strong wins nearly always, at equal strength
  // about five times in six, below that every second time.
  danger(node) {
    if (!this.isEnemy(node) || !this.inSight(node)) return null;
    if (node.type === 'CHRISTIAN' && !this.seesThroughVeil() && this.armyNode() !== node) return null;
    const k = this.ownStrength() / Math.max(1, this.foeStrength(node));
    return k >= 1.3 ? 'low' : k >= 1 ? 'mid' : 'high';
  },
  revealedAt(q, r) { return Fow.visible(q, r); },
  // Travel speed follows the slowest marching unit (the Lich and commanders ride ahead and do not count):
  // factor (2 + move) / 5, so move 3 = normal speed, a ballista (1) = 60 %, a raven host (6) = 160 %.
  slowestMove() {
    const moves = game.campaign.army.map(a => DATA.units[a.type]).filter(u => u.type !== 'lich' && u.rank !== 'COMMANDER' && u.rank !== 'UNIQUE' && u.name !== DATA.units.lich.name).map(u => u.move);
    return moves.length ? Math.min(...moves) : 3;
  },
  tilesPerDay() { return ECON.travelTilesPerDay * (2 + this.slowestMove()) / 5 * (1 + (this.effects().travelPct || 0)); },
  travelDays(from, to) { return Math.max(1, Math.ceil(this.travelHours(from, to) / 24)); },
  // Travel in hours (marching around the clock); at least 2 hours.
  travelHours(from, to) { return Math.max(2, Math.round(hexDistance(from.q, from.r, to.q, to.r) / this.tilesPerDay() * 24)); },
  hour() { const c = game.campaign; return c.hour === undefined ? (c.hour = 8) : c.hour; },
  // Advance the clock; every midnight runs the daily world (raids, buildings, threat).
  advanceHours(h) {
    const c = game.campaign; this.hour();
    h = Coop.charge(h);
    c.hour += h;
    while (c.hour >= 24) { c.hour -= 24; this.passDays(1); }
  },
  // Time of day index into TIMES for an hour: night 22-4, morning 4-10, day 10-16, evening 16-22.
  timeIndex(hour) { const N = Affliction.night(); return hour >= N.from || hour < N.to ? 0 : hour < 10 ? 1 : hour < 16 ? 2 : 3; },
  clockString(dayCount, hour) { return `${this.dateString(dayCount)}, ${hour} Uhr (${TIMES[this.timeIndex(hour)].name})`; },
  // When and at what time of day the army would arrive.
  arrivalText(hours) {
    const c = game.campaign, total = this.hour() + hours, d = Math.floor(total / 24), h = total % 24;
    const dur = hours >= 24 ? `${Math.floor(hours / 24)} ${Math.floor(hours / 24) === 1 ? 'Tag' : 'Tage'}${hours % 24 ? ' ' + (hours % 24) + ' Std.' : ''}` : `${hours} Std.`;
    return `${dur} · Ankunft ${this.clockString(c.dayCount + d, h)}`;
  },
});
