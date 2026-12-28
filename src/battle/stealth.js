// =============================================================================
// Stealth 2.0: awareness instead of a switch.
// Every defender has an awareness value 0..100 (`aw`). Stimuli raise it: seeing an undead
// (cone, range, line of sight, cover of the ground, size), hearing a move (unit noise, size
// of the stack, sneaking = half movement), smelling the dead (unit scent, size of the stack, wind, once per round),
// finding a body, fighting nearby. 50 = suspicious (walks to the stimulus), 100 = alarmed.
// Quiet rounds let it sink again. Guards have a role: post (awake, looks outward), patrol
// (walks a ring), rest (asleep at night: blind, hears and smells half as far).
// =============================================================================
const STEALTH = {
  suspicious: 50, alarmed: 100, decay: 20,
  sightNear: 100, sightFar: 60, linger: 30, hear: 40, smell: 30, corpse: 60, fight: 40, lure: 60,
  cover: { GRASS_TALL: 2, SWAMP: 2, BOG: 2, HEATHER: 1, MUD: 1, GRAVEYARD_GROUND: 1 },
  sneakNoise: -2, sleepSense: 0.5, noiseDiv: 2, scentDiv: 3, fogSight: 1,
  fightRadius: 3, shoutMin: 3, bellReach: 10, silentLoot: 0.25, bellThreat: 10, flankHours: 1
};
// Unit vector of a hex direction (0 = north, clockwise), matching vectorToDirection.
function dirVec(d) {
  const a = hexToWorld(0, 0);
  for (let k = 0; k < 6; k++) {
    const [q, r] = neighbor(0, 0, k), c = hexToWorld(q, r), l = Math.hypot(c.x - a.x, c.z - a.z);
    if (vectorToDirection(c.x - a.x, c.z - a.z) === d) return { x: (c.x - a.x) / l, z: (c.z - a.z) / l };
  }
  return { x: 0, z: 1 };
}
const Stealth = {
  fx() { return (game.battle && game.battle.fx) || {}; },
  inCone(enemy, tq, tr) {
    const a = hexToWorld(enemy.q, enemy.r), b = hexToWorld(tq, tr);
    const dir = vectorToDirection(b.x - a.x, b.z - a.z);
    const diff = Math.min((dir - enemy.facing + 6) % 6, (enemy.facing - dir + 6) % 6);
    return diff <= 1;
  },
  // How far guard `e` can make out unit `u` standing on tile `t` (cover, size, fog).
  sightRange(e, u, t) {
    const b = game.battle, s = u.def.size;
    let r = Weather.sightOf(b, e) - (STEALTH.cover[t.floor] || 0) + (s >= 4 ? 2 : s === 3 ? 1 : s <= 1 ? -1 : 0) - (u.def.spectral ? 1 : 0) - (this.fx().sightCut || 0);
    if (b.fog && b.fog.has(b.field.index(t))) r = Math.min(r, STEALTH.fogSight);
    return Math.max(1, r);
  },
  sees(field, enemy, tq, tr, range) {
    const dist = hexDistance(enemy.q, enemy.r, tq, tr);
    if (enemy.asleep || dist === 0 || dist > (range ?? Weather.sightOf(game.battle, enemy)) || !this.inCone(enemy, tq, tr)) return false;
    return Combat.lineOfSight(field, field.get(enemy.q, enemy.r), field.get(tq, tr)).clear;
  },
  // Sneaking: at most half the movement (rounded up).
  sneakSteps(u) { return Math.ceil(moveOf(u) / 2) + (this.fx().sneakMove || 0); },
  loudness(u, steps) {
    if (!steps) return 0;
    const v = (u.def.noise || 0) * crowdFactor(stackCount(u)) + (steps <= this.sneakSteps(u) ? STEALTH.sneakNoise : 0) + (this.fx().noise || 0);
    return Math.max(0, Math.round(v * 10) / 10);
  },
  hearRange(e, u, steps) { return e.def.hear * Alarm.sense(e) * (e.asleep ? STEALTH.sleepSense : 1) * this.loudness(u, steps) / STEALTH.noiseDiv; },
  smellRange(e, u) {
    if (u.def.spectral || !u.def.scent) return 0;
    return Weather.smellOf(game.battle, e, u) * Alarm.sense(e) * (e.asleep ? STEALTH.sleepSense : 1) * u.def.scent * crowdFactor(stackCount(u)) / STEALTH.scentDiv * (1 + (this.fx().scentPct || 0));
  },
  // What guard `e` gains from unit `u` walking `path` (tiles, last one = where it ends). A path of
  // one tile is "stands there". Sight counts on every step, hearing where the move ends.
  exposure(e, u, path) {
    const f = game.battle.field, dest = path[path.length - 1], steps = path.length - 1;
    let gain = 0, sense = null;
    for (let i = steps ? 1 : 0; i < path.length; i++) {
      const t = path[i], r = this.sightRange(e, u, t);
      if (!this.sees(f, e, t.q, t.r, r)) continue;
      const g = hexDistance(e.q, e.r, t.q, t.r) <= Math.ceil(r / 2) ? STEALTH.sightNear : STEALTH.sightFar;
      if (g > gain) { gain = g; sense = 'Sicht'; }
    }
    if (gain < STEALTH.hear && steps && hexDistance(e.q, e.r, dest.q, dest.r) <= this.hearRange(e, u, steps)) { gain = STEALTH.hear; sense = 'Gehör'; }
    return { gain, sense };
  },
  // Worst outcome of a planned move over all guards who are not alarmed yet: { level 0|1|2, text }.
  preview(u, path) {
    let level = 0, text = '';
    for (const e of Alarm.enemies()) {
      if (e.alert === 'alarmed') continue;
      const x = this.exposure(e, u, path); if (!x.gain) continue;
      const aw = (e.aw || 0) + x.gain, l = aw >= STEALTH.alarmed ? 2 : aw >= STEALTH.suspicious ? 1 : 0;
      if (l > level || !text) { level = Math.max(level, l); text = `${e.def.name}: ${x.sense} → ${l === 2 ? 'Alarm' : l === 1 ? 'misstrauisch' : 'horcht auf'}`; }
    }
    return { level, text };
  },
  // Cone tiles of all awake guards who are not alarmed; _near marks the half where a look is enough.
  coneTiles(battle) {
    const set = new Map();
    for (const e of battle.units) {
      if (e.side !== 'enemy' || !e.alive || e.alert === 'alarmed' || e.asleep) continue;
      const R = Weather.sightOf(battle, e);
      for (const t of battle.field.tilesWithin(e.q, e.r, R)) {
        if (!this.sees(battle.field, e, t.q, t.r)) continue;
        const k = battle.field.index(t), near = hexDistance(e.q, e.r, t.q, t.r) <= Math.ceil(R / 2);
        if (!set.has(k) || near) set.set(k, Object.assign(t, { _near: near || (set.has(k) && t._near) }));
      }
    }
    return [...set.values()];
  }
};

