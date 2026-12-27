// The living arm themselves: garrisons grow with every place the Lich takes (and slowly with time),
// so a growing army keeps meeting resistance. Ambushes are sized to the army instead of growing without limit.
const Muster = {
  // Garrison size as a multiple of the hand-written values.
  factor(node) {
    const c = game.campaign, M = DATA.muster; if (!c || !M) return 1;
    const won = DATA.nodes.filter(n => Campaign.isConquered(n)).length;
    const levy = Affliction.on('levy');
    return 1 + (Math.min(M.max, M.base + M.perConquest * won + M.perDay * c.dayCount) - 1) * (DIFF().muster ?? 1) * (levy ? levy.muster : 1) * this.calm() * Era.levyShare() * ((node && M.bySize[node.size]) || 1);
  },
  // Share of the levy still under arms: weeks without a conquest send men home, so a beaten army can recover.
  quietDays() { const c = game.campaign; return c.dayCount - Math.max(0, ...Object.values(c.conqueredDay || {})); },
  calm() { const M = DATA.muster; return Math.max(M.calmMin, 1 - M.calmPerDay * Math.max(0, this.quietDays() - M.calmAfter)); },
  // Applies the factor to a list of unit types (leaders excluded by the caller).
  grow(list, f) {
    if (f <= 1) return list;
    const counts = {}; for (const t of list) counts[t] = (counts[t] || 0) + 1;
    return Object.entries(counts).flatMap(([t, n]) => Array(Math.round(n * f)).fill(t));
  },
  // War parties grow half as fast, or no place far from the army could ever be held.
  raidFactor() { return 1 + (this.factor(NODE_BY_ID.lueneburg) - 1) * DATA.muster.raidShare; },
  // Sizes an ambush so that its strength stays between two shares of the army on the road.
  fitAmbush(node) {
    const E = DATA.encounters, own = Campaign.ownStrength(), k = Campaign.foeStrength(node) / Math.max(1, own), d = DIFF().ambushSize || 1;
    const want = Math.min(E.maxShare * d, Math.max(E.minShare * d, k)); if (Math.abs(want - k) < 0.01) return node;
    for (const t of Object.keys(node.garrison)) node.garrison[t] = Math.max(1, Math.min(E.maxPerType, Math.round(node.garrison[t] * want / k)));
    // Many single fighters can still be too much for a tiny army: drop the rarest types.
    const types = Object.keys(node.garrison).sort((a, b) => node.garrison[b] - node.garrison[a]);
    while (types.length > 1 && Campaign.foeStrength(node) > own * want * 1.15) delete node.garrison[types.pop()];
    return node;
  },
  infoRow(node) {
    const f = this.factor(node); if (!Campaign.isEnemy(node) || node.encounter || f < 1.05) return '';
    return `<tr><td>Gerüstet</td><td>Besatzung ${Math.round((f - 1) * 100)} % größer. Mit jedem Ort, den der Lich nimmt, stellen die Lebenden mehr Männer auf.${this.calm() < 1 ? ` Seit ${this.quietDays()} Tagen fiel kein Ort mehr, die ersten gehen wieder heim.` : ' Bleibt es länger ruhig, gehen viele wieder heim.'}</td></tr>`;
  },
};
