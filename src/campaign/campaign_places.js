// Campaign: garrisons, recovery, attacks on places.
Object.assign(Campaign, {
  // Garrison incl. threat reinforcements: +1 of the most common unit per full reinforcementPer %.
  garrisonFor(node) {
    const list = [];
    const more = 1 + Era.veterans('units');
    for (const [type, n] of Object.entries(node.garrison)) for (let i = 0, k = DATA.units[type].rank === 'UNIQUE' ? n : Math.round(n * more); i < k; i++) list.push(type);
    if (!list.length) return list;
    list.splice(0, list.length, ...Doctrine.garrison(node.faction, list));
    const threat = game.campaign.threat[node.faction] || 0;
    const extra = Math.floor(threat / THREAT.reinforcementPer);
    let best = null, bestN = -1;
    for (const [type, n] of Object.entries(node.garrison)) if (n > bestN) { best = type; bestN = n; }
    for (let i = 0; i < extra * (THREAT.reinforcementUnits || 1); i++) list.push(best);
    // Ley-Bund: the pantheon seat grows with every living member.
    const pid = Pantheons.memberOf(node);
    if (pid && DATA.pantheons[pid].seat === node.id) for (let i = 0; i < (Pantheons.living(pid).length - 1) * LEY.seatBonusPerMember; i++) list.push(best);
    // Leaders who fell to the Lich never come back (bosses do not respawn).
    const c = game.campaign, once = (c.plundered || {})[node.id];
    let keep = once ? [] : list.filter(t => DATA.units[t].rank === 'UNIQUE');
    let rest = list.filter(t => DATA.units[t].rank !== 'UNIQUE');
    // A fallen pantheon leaves its factions weakened.
    if (Pantheons.fallenFaction(node.faction)) rest = rest.filter((t, i) => (i % 10) < LEY.fallenGarrison * 10);
    if (!node.encounter) rest = Muster.grow(rest, Muster.factor(node));
    // Fear (1471): some of them would rather go home.
    const flee = node.type === 'MYTHIC' ? 0 : Era.desertion();
    if (flee) rest = rest.filter((t, i) => (i % 20) >= flee * 20);
    // A retaken place grows back to full strength over weeks or months.
    const share = this.recovery(node);
    if (share < 1) {
      const counts = {}; for (const t of rest) counts[t] = (counts[t] || 0) + 1;
      rest = Object.entries(counts).flatMap(([t, n]) => Array(Math.max(1, Math.ceil(n * share))).fill(t));
    }
    return [...keep, ...rest];
  },
  // Strength share of a retaken place: starts low and grows linearly until full (DATA.recovery).
  recoveryDays(node) { const R = DATA.recovery; return Math.round(R.baseDays + R.daysPerSize * (node.size || 16)); },
  recovery(node) {
    const c = game.campaign, day = (c.retaken || {})[node.id];
    if (!this.isEnemy(node)) return 1;
    let share = day === undefined ? 1 : Math.min(1, DATA.recovery.startShare + (1 - DATA.recovery.startShare) * (c.dayCount - day) / this.recoveryDays(node));
    // A place that sent out a war party is weaker until it has refilled its ranks.
    const w = (c.weakened || {})[node.id];
    if (w) share = Math.min(share, Math.min(1, w.share + (1 - w.share) * (c.dayCount - w.day) / (this.recoveryDays(node) * DATA.recovery.refillFactor)));
    return share;
  },
  // Threat rises when a node is attacked.
  registerAttack(node) {
    const c = game.campaign, press = Era.threatFactor();
    for (const f of ENEMY_FACTIONS) {
      if (!this.isLiving(f)) continue;
      c.threat[f] = Math.min(100, c.threat[f] + (f !== node.faction ? THREAT.attackOtherFaction : node.type === 'VILLAGE' ? THREAT.attackOwnVillage : THREAT.attackOwnNode) * (DIFF().threat || 1) * press);
    }
  },
  healAtPhylactery() {
    if (game.campaign.nodeId !== PHYLACTERY.id || Affliction.on('unhealed')) return;
    for (const u of game.campaign.army) u.hp = DATA.units[u.type].hp;
  },
  addResources(res) {
    for (const [k, v] of Object.entries(res)) game.campaign.resources[k] = (game.campaign.resources[k] || 0) + v;
    if (res.knowledge) Knowledge.discover();
  },
});
