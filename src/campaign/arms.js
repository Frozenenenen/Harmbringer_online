// The living arm themselves by their threat (Kevin, 28.12.2026): garrisons do not grow by themselves, but the more
// a faction fears the Lich, the more of its peasants give way to guards and its guards to knights (data: arms).
const Arms = {
  // Threat that counts for the weapons of a faction, 0..1.
  level(f) { const a = Affliction.on('levy'); return Math.min(1, ((game.campaign.threat[f] || 0) + (a ? a.threat : 0)) / 100); },
  // Share of a type that has moved up: "light" steps start at once, "heavy" ones only at a higher threat.
  share(kind, level) { const S = DATA.arms.steps[kind]; return Math.max(0, Math.min(1, (level - S.from) / (S.full - S.from))) * S.max; },
  step(f, type) { const A = DATA.arms; return ((A.factions || {})[f] || {})[type] || A.ladder[type] || null; },
  // Rearms a troop { type: number } of faction f; the number of men stays the same.
  counts(f, troop, level = this.level(f)) {
    const out = { ...troop };
    // In the order of the ladder, so that a peasant can become a guard and that guard a knight.
    for (const type of [...new Set([...Object.keys(DATA.arms.ladder), ...Object.keys((DATA.arms.factions || {})[f] || {})])]) {
      const S = out[type] && this.step(f, type); if (!S) continue;
      const k = Math.round(out[type] * this.share(S.kind, level)); if (!k) continue;
      out[type] -= k; if (!out[type]) delete out[type]; out[S.to] = (out[S.to] || 0) + k;
    }
    return out;
  },
  list(f, list) {
    const troop = {}; for (const t of list) troop[t] = (troop[t] || 0) + 1;
    return Object.entries(this.counts(f, troop)).flatMap(([t, n]) => Array(n).fill(t));
  },
  // Men sent as reinforcements are no peasants.
  reinforcement(f, type) { const S = this.step(f, type); return S && S.kind === 'light' ? S.to : type; },
  // Sizes an ambush so that its strength stays between two shares of the army on the road.
  fitAmbush(node) {
    const E = DATA.encounters, own = Campaign.ownStrength(), k = Campaign.foeStrength(node) / Math.max(1, own);
    const want = Math.min(E.maxShare, Math.max(E.minShare, k)); if (Math.abs(want - k) < 0.01) return node;
    for (const t of Object.keys(node.garrison)) node.garrison[t] = Math.max(1, Math.min(E.maxPerType, Math.round(node.garrison[t] * want / k)));
    // Many single fighters can still be too much for a tiny army: drop the rarest types.
    const types = Object.keys(node.garrison).sort((a, b) => node.garrison[b] - node.garrison[a]);
    while (types.length > 1 && Campaign.foeStrength(node) > own * want * 1.15) delete node.garrison[types.pop()];
    return node;
  },
  infoRow(node) {
    if (!Campaign.isEnemy(node) || node.encounter) return '';
    const v = Math.round(this.level(node.faction) * 100); if (v < 10) return '';
    const mood = v < 35 ? 'Die ersten Bauern tauschen die Mistgabel gegen Spieß und Harnisch.' : v < 70 ? 'Viele Bauern sind durch Bewaffnete ersetzt, die ersten schweren Kämpfer sind da.' : 'Fast nur noch schwer Bewaffnete stehen hier.';
    return `<tr><td>Rüstung</td><td>Bedrohung ${v} %: ${node.type === 'MYTHIC' ? 'Die Mächtigen dieser Region sind erwacht.' : mood} <span class="small">Sinkt die Bedrohung, rüsten sie wieder ab.</span></td></tr>`;
  },
};
