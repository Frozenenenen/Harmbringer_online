// =============================================================================
// Battlefield
// Builds the size x size battle area from the real world tiles around a node
// and adds buildings, fences, special grounds and edge types. Deterministic:
// all randomness comes from hash2 with a seed derived from the node id.
// =============================================================================
const POWER_NAMES = { PIERCE: 'Stich', BLUNT: 'Wucht', SIEGE: 'Belagerung', SHOT: 'Kugel', FIRE: 'Feuer', POISON: 'Gift', ARCANE: 'Arkan',
  REND: 'Reißen', SOUL: 'Seele', HOLY: 'Heilig', CHAOS: 'Chaos', HEAL: 'Heilung' };
const DEFENSE_NAMES = { UNARMORED: 'Ungerüstet', LIGHT: 'Leicht', MEDIUM: 'Mittel', HEAVY: 'Schwer', FORTIFIED: 'Befestigt', DIVINE: 'Göttlich' };
const BLOCKS_MELEE = new Set(['WALL', 'WALL_DESTRUCTIBLE', 'WALL_TRANSPARENT', 'GATE']);
const BLOCKS_SIGHT = new Set(['WALL', 'WALL_DESTRUCTIBLE', 'GATE']);
// Breakable edges (field.edgeInfo): hit points and who can break them. Siege units (ballistas, giants)
// break everything; others only ram gates (slowly) and hack palisades. Walls of houses and the city wall
// fall only to siege.
const SIEGE_EDGES = {
  city:     { name: 'Stadtmauer', hp: 120, other: 0 },
  gate:     { name: 'Stadttor',   hp: 90,  other: 0.25 },
  palisade: { name: 'Palisade',   hp: 40,  other: 0.5 },
  house:    { name: 'Hauswand',   hp: 50,  other: 0 }
};
const RETREAT_LOSS = 0.25;      // reference (normal); the difficulty sets the real share: retreatLoss()
const retreatLoss = () => DIFF().retreatLoss ?? RETREAT_LOSS;
// Servants who survived their fallen Lich (c.stranded: { nodeId: [{type, hp}] }); the Lich picks them up there.
const Stranded = {
  all() { const c = game.campaign; return c ? (c.stranded = c.stranded || {}) : {}; },
  of(node) { return this.all()[node.id] || []; },
  add(node, army) { const s = this.all(); s[node.id] = [...(s[node.id] || []), ...army]; },
  pickUp(node) {
    const c = game.campaign, list = this.of(node); if (!list.length) return;
    c.army.push(...list); delete this.all()[node.id];
    UI.toast(`${list.length} verwaiste Untote schließen sich dem Lich wieder an.`, 4, 'world');
    SaveGame.save(); UI.updateHeader(); UI.renderInfo(); UI.renderArmies(); WorldView.refresh();
  }
};   // share of every stack lost in a retreat (Lich and commanders always escape)
const isSiege = u => u.def.role === 'SIEGE' || u.def.size >= 4 || u.type === 'huenenkoenig';
// PROMPT 8.5: a priest without wounded allies attacks with 3 HOLY damage.
const PRIEST_ATTACK = { power: 'HOLY', damage: 3 };
const RULES = DATA.rules;
// Ticks a unit waits after its turn: linear in initiative (2520 / ini).
const turnTicks = def => Math.round(RULES.tickBase / def.initiative);
// Old bonus values were in units of 1/10 round; scale them to ticks.
const roundFrac = x => Math.round(x * RULES.roundTicks / 10);
// Stacks (Heroes of Might and Magic style): one battle figure per unit type and side.
// u.hp is the stack's total; only the top creature can be wounded.
const stackCount = u => u.hp > 0 ? Math.ceil(u.hp / u.def.hp - 1e-9) : 0;
const topHp = u => u.hp - (stackCount(u) - 1) * u.def.hp;
// Splits enemy groups into several stacks (rules in DATA.stacks): the type with the largest
// stacks gets another one while the limits allow it and every part keeps minStackSize units.
function splitStacks(groups, whole = null) {      // whole(type): this type stays in one stack (swarms)
  const S = DATA.stacks, types = groups.length;
  const limit = types >= S.fullStacksFromTypes ? S.maxStacks : Math.min(S.maxStacks, types * S.stacksPerTypeFew);
  const parts = groups.map(() => 1);
  let total = types;
  while (total < limit) {
    let best = -1, bestSize = 0;
    groups.forEach((g, i) => {
      const size = g.hps.length / parts[i];
      if (parts[i] < S.maxPerType && g.hps.length / (parts[i] + 1) >= S.minStackSize && size > bestSize && !(whole && whole(g.type))) { best = i; bestSize = size; }
    });
    if (best < 0) break;
    parts[best]++; total++;
  }
  const out = [];
  groups.forEach((g, i) => {
    const k = parts[i], n = g.hps.length;
    for (let j = 0, start = 0; j < k; j++) {
      const len = Math.floor(n / k) + (j < n % k ? 1 : 0);
      out.push({ type: g.type, hps: g.hps.slice(start, start + len) }); start += len;
    }
  });
  return out;
}
