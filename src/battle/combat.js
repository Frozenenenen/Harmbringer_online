// =============================================================================
// Combat rules (pure functions on data objects)
// =============================================================================
const Combat = {
  // Damage formula, PROMPT 8.4 (exact order of operations).
  damage(att, tgt, attLevel, tgtLevel, targetInCover) {
    const pd = DATA.powerDefense;
    let dmg = att.damage * pd[att.power][tgt.defense] / 100;
    if (attLevel > tgtLevel) dmg *= 1.25;      // high ground
    if (attLevel < tgtLevel) dmg *= 0.85;
    if (targetInCover) dmg *= 0.5;
    // Magic resist reduces magic power types by a percentage (rules block in world_data.js).
    // soulShield is no longer subtracted here: it is a pool consumed in Battle.applyDamage.
    if (RULES.magicPowers.includes(att.power)) dmg *= 1 - Math.min(RULES.mrCap, tgt.magicResist * RULES.mrPerPoint);
    dmg = Math.round(dmg);
    dmg = (pd[att.power][tgt.defense] === 0) ? 0 : Math.max(1, dmg);
    return dmg;
  },
  // Attack profile: what a unit does against a given target.
  profile(unit, target) {
    const def = unit.def;
    // A stack hits with the damage of all its creatures.
    const n = Math.max(1, stackCount(unit));
    if (def.power === 'HEAL') return target.side === unit.side ? { power: 'HEAL', damage: def.damage * n } : { power: PRIEST_ATTACK.power, damage: PRIEST_ATTACK.damage * n };
    return { power: def.power, damage: def.damage * n };
  },
  edgeBetween(field, a, b) {
    const d = directionTo(a.q, a.r, b.q, b.r);
    if (d < 0) return null;
    return [a.edges[d], b.edges[opposite(d)]];
  },
  // Line of sight from tile A to tile B (walls block, high ground in between blocks).
  lineOfSight(field, A, B) {
    const line = hexLine(A.q, A.r, B.q, B.r);
    const maxLevel = Math.max(A.level, B.level) + 1;
    let cover = false;
    for (let i = 1; i < line.length; i++) {
      const p = field.get(line[i - 1][0], line[i - 1][1]), c = field.get(line[i][0], line[i][1]);
      if (!p || !c) continue;
      const e = this.edgeBetween(field, p, c);
      if (e && (BLOCKS_SIGHT.has(e[0]) || BLOCKS_SIGHT.has(e[1]))) {
        // Battlements: whoever stands on the walkway (or a wall tower) right behind the city wall sees over it.
        const info = e[0] === 'WALL' && field.edgeInfoOf(p, directionTo(p.q, p.r, c.q, c.r));
        const high = x => x.walkway || x.tower;
        if (info && info.kind === 'city' && ((i === 1 && high(A)) || (i === line.length - 1 && high(B)))) { if (i === line.length - 1) cover = true; continue; }
        return { clear: false };
      }
      if (i < line.length - 1 && (c.level > maxLevel || (c.solid && !c.low) || Fire.smoky(c))) return { clear: false };      // smoke of a fire hides what is behind
      if (i === line.length - 1 && e && (e[0] === 'COVER' || e[1] === 'COVER')) cover = true;
    }
    return { clear: true, cover };
  },
  // Can `unit`, standing on tile `from`, attack (or heal) `target`? Returns { ok, cover, dist }.
  canAttack(field, unit, from, target) {
    const tt = field.get(target.q, target.r);
    if (!target.alive || target === unit) return { ok: false };
    const healing = unit.def.power === 'HEAL' && target.side === unit.side;
    if (target.side === unit.side && !healing) return { ok: false };
    if (healing && topHp(target) >= target.def.hp) return { ok: false };     // healing only mends the top creature
    const dist = hexDistance(from.q, from.r, tt.q, tt.r);
    let range = unit.def.range;
    if (range > 1 && from.level - tt.level >= 2) range += 1;        // ranged high ground bonus
    if (range > 2 && game.battle && TIMES[game.battle.time].foggy) range -= 1;   // fog
    if (dist > range || dist < 1) return { ok: false };
    if (dist > 1 && unit.reload > 0) return { ok: false, reload: true };      // gunpowder: loading
    if (game.battle && game.battle.debugNoLos && unit.side === 'player') return { ok: true, cover: false, dist, range, window: true };   // debug: through walls
    if (dist === 1) {
      const e = this.edgeBetween(field, from, tt);
      if (e && (BLOCKS_MELEE.has(e[0]) || BLOCKS_MELEE.has(e[1]))) {
        // A window blocks melee, but archers can still shoot through it (with cover, no counter).
        if (unit.def.range > 1 && !BLOCKS_SIGHT.has(e[0]) && !BLOCKS_SIGHT.has(e[1])) return { ok: true, cover: true, dist, range, window: true };
        return { ok: false };
      }
      return { ok: true, cover: !!e && (e[0] === 'COVER' || e[1] === 'COVER'), dist, range };
    }
    const los = this.lineOfSight(field, from, tt);
    if (!los.clear) return { ok: false };
    return { ok: true, cover: los.cover, dist, range };
  },
  expected(field, unit, from, target, cover) {
    const prof = this.profile(unit, target);
    if (prof.power === 'HEAL') return Math.min(prof.damage, target.def.hp - topHp(target));
    return this.damage(prof, target.def, from.level, field.get(target.q, target.r).level, cover);
  }
};

