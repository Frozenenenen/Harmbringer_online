const EnemyAI = {
  async takeTurn(u) {
    const b = game.battle, f = b.field;
    const here = f.get(u.q, u.r);
    const isBallista = u.type === 'balliste' || u.type === 'feldschlange';
    const canMove = (!isBallista || u.idleTurns >= 2) && !(u.reload > 0);      // whoever is loading stands still
    const reach = Pathfinding.reachable(f, u);
    let spots = canMove ? reach.tiles : [here];
    await wait(0.2);
    if (game.battle !== b) return;
    // Suspicious defenders only investigate; alarmed ones shout on their first turn.
    if (u.alert === 'unaware') { if (u.away) await Alarm.goHome(u); else if (u.role === 'patrol') await Alarm.patrol(u); return; }
    if (u.alert === 'suspicious') { await Alarm.investigate(u); return; }
    if (u.alert === 'alarmed' && !u.shouted) Alarm.shout(u);
    if (b.bellRunner === u && !b.bell && await Alarm.runToBell(u)) return;
    // How well this side fights: see the data (living, automatic).
    const A = u.side === 'enemy' ? LIVING().ai : DATA.automatic;
    // Fire (fire.js): the weak flee from it; nobody chooses to stand next to it.
    if (await Fire.flee(u, reach)) return;
    if (u.side === 'enemy' && game.battle.fire && game.battle.fire.size) { const cool = spots.filter(t => !Fire.near(t.q, t.r)); spots = cool.length ? cool : [here]; }      // never stay in the heat
    // 0. Abilities (spells, buffs, summons) from where the unit stands.
    if (Math.random() < A.ability && await Abilities.aiUse(u)) return;

    // 1. Priests heal the wounded ally with the largest deficit.
    if (u.def.power === 'HEAL') {
      let best = null;
      for (const t of spots) for (const a of this.allies(u)) {
        if (a === u || topHp(a) >= a.def.hp) continue;
        if (!Combat.canAttack(f, u, t, a).ok) continue;
        const score = (a.def.hp - topHp(a)) * 10 - hexDistance(t.q, t.r, here.q, here.r) * 0.5;
        if (!best || score > best.score) best = { t, a, score };
      }
      if (best) { await this.execute(u, reach, best.t, best.a); return; }
    }
    // 2. Score every reachable tile by its best attack.
    let best = null;
    for (const t of spots) {
      for (const p of Battle.alive(u.side === 'player' ? 'enemy' : 'player')) {
        const chk = Combat.canAttack(f, u, t, p);
        if (!chk.ok) continue;
        const dmg = Combat.expected(f, u, t, p, chk.cover);
        // Easy: they hit whoever is near, without looking for the kill or the leader.
        // A leader is worth hunting only if the blow means something to him: full bonus from a tenth of
        // what he has left, less below (an unkillable Lich must not soak up the whole battle).
        const hurt = Math.min(1, dmg * 10 / Math.max(1, p.hp + (p.shield || 0)));
        let score = dmg * A.aim + (dmg >= p.hp ? A.kill : 0) + (p.type === 'lich' || p.def.rank === 'UNIQUE' ? A.leader * hurt : 0) - 0.5 * hexDistance(t.q, t.r, here.q, here.r);
        const focus = u.side === 'enemy' && A.doctrine && b.doctrine && b.doctrine.ai;
        if (focus === 'leader' && isLeaderUnit(p)) score += 25 * hurt;
        if (focus === 'weak') score += (p.def.range > 1 ? 12 : 0) + 15 * (1 - p.hp / Math.max(1, p.maxHp));
        if (A.focus) score += A.focus * (1 - p.hp / Math.max(1, p.maxHp));                 // hard: finish what is already hurt
        if (u.def.range > 1) {
          if (A.cover) {
            if (chk.dist >= chk.range) score += 3;                       // stay at maximum range
            if (Combat.lineOfSight(f, f.get(p.q, p.r), t).cover) score += 3;  // in cover against the target
            if (chk.dist === 1) score -= 4;
          }
          // Hard: archers do not stand still next to a blade – they step away first, then shoot.
          if (A.kite) score -= 6 * Battle.alive(u.side === 'player' ? 'enemy' : 'player').filter(x => hexDistance(x.q, x.r, t.q, t.r) === 1).length;
        }
        if (!best || score > best.score) best = { t, p, score };
      }
    }
    if (best) { u.idleTurns = 0; await this.execute(u, reach, best.t, best.p); return; }
    // 3. No attack: the undead break down the gate in their way, everybody else walks toward the nearest foe.
    u.idleTurns++;
    if (canMove && u.side === 'player' && await this.siege(u, reach)) return;
    if (!canMove && !(isBallista && u.idleTurns >= 2)) return;
    const dest = this.approach(u, reach);
    if (dest && dest !== here) await Battle.moveAlong(u, Pathfinding.path(f, reach, dest));
  },
  allies(u) { return Battle.alive(u.side); },
  // No open way to any foe: take the shortest one through gates and palisades (siege units: also walls) and strike
  // the first of them. Returns false if there is an open way or nothing to break.
  async siege(u, reach) {
    const b = game.battle, f = b.field, here = f.get(u.q, u.r), foes = Battle.alive(u.side === 'player' ? 'enemy' : 'player');
    const goalOf = search => { let best = null, c0 = Infinity; for (const [i, c] of search.cost) if (c < c0 && foes.some(p => Combat.canAttack(f, u, f.tiles[i], p).ok)) { best = f.tiles[i]; c0 = c; } return best; };
    if (goalOf(Pathfinding.search(f, u, 9999, true))) return false;
    f.passBreakable = info => info.kind === 'gate' || info.kind === 'palisade' || (info.kind === 'city' && isSiege(u));
    let path = null; try { const full = Pathfinding.search(f, u, 9999, true), goal = goalOf(full); if (goal) path = Pathfinding.path(f, full, goal); } finally { f.passBreakable = null; }
    if (!path) return false;
    // Stand as close to the obstacle as possible and hit whatever breakable edge is in reach there.
    let k = 0; const dirOf = i => directionTo(path[i].q, path[i].r, path[i + 1].q, path[i + 1].r);
    while (k < path.length - 1 && !f.edgeInfoOf(path[k], dirOf(k))) k++;
    const at = path[k], spot = reach.tiles.filter(t => !t.unit || t.unit === u).map(t => ({ t, d: hexDistance(t.q, t.r, at.q, at.r), x: Battle.edgeTargetsFrom(u, t).filter(x => x.info.kind !== 'house').sort((p, q) => p.info.hp / p.factor - q.info.hp / q.factor)[0] }))
      .sort((p, q) => (q.x ? 1 : 0) - (p.x ? 1 : 0) || p.d - q.d)[0];
    if (!spot) return false;
    if (spot.t !== here) await Battle.moveAlong(u, Pathfinding.path(f, reach, spot.t));
    if (spot.x && game.battle === b && !b.over && u.alive) await Battle.hitEdge(u, spot.x);
    return true;
  },
  async execute(u, reach, tile, target) {
    const b = game.battle, f = b.field;
    if (tile !== f.get(u.q, u.r)) {
      await Battle.moveAlong(u, Pathfinding.path(f, reach, tile));
      await wait(AI_PAUSE);
    }
    if (game.battle === b && !b.over) await Battle.performAttack(u, target);
    // Hit and run: after striking, fall back half the movement, away from the nearest foe.
    if (game.battle === b && !b.over && u.alive && hasTrait(u, 'HITRUN') && u.def.range <= 1) {
      const foes = Battle.alive(u.side === 'player' ? 'enemy' : 'player'); if (!foes.length) return;
      const near = t => Math.min(...foes.map(p => hexDistance(t.q, t.r, p.q, p.r)));
      const back = Pathfinding.reachable(f, u, Math.ceil(moveOf(u) / 2)), now = f.get(u.q, u.r);
      const dest = back.tiles.filter(t => !t.unit || t.unit === u).sort((x, y) => near(y) - near(x))[0];
      if (dest && dest !== now && near(dest) > near(now)) { await wait(AI_PAUSE); if (game.battle === b && !b.over) await Battle.moveAlong(u, Pathfinding.path(f, back, dest)); }
    }
  },
  // Furthest tile along the shortest path to the nearest undead that the unit can reach this turn.
  approach(u, reach) {
    const f = game.battle.field;
    const targets = Battle.alive(u.side === 'player' ? 'enemy' : 'player');
    // Goals: free tiles from which an attack is actually possible (not merely adjacent,
    // which would include tiles behind a wall, e.g. inside a house next to the target).
    const goalsOf = search => {
      let best = null, bestCost = Infinity;
      for (const [i, c] of search.cost) {
        const t = f.tiles[i];
        if ((t.unit && t.unit !== u) || c >= bestCost) continue;
        if (targets.some(p => Combat.canAttack(f, u, t, p).ok)) { best = t; bestCost = c; }
      }
      return best;
    };
    // First try with units blocking; if allies block the only way out (a door), plan through
    // them and walk up to the first occupied tile, so the unit queues behind its ally.
    for (const ignoreUnits of [false, true]) {
      const full = Pathfinding.search(f, u, 9999, ignoreUnits);
      const goal = goalsOf(full);
      if (!goal) continue;
      const path = Pathfinding.path(f, full, goal);
      let dest = null, cost = 0;
      for (let i = 0; i < path.length; i++) {
        const t = path[i];
        if (i > 0) {
          const d = directionTo(path[i - 1].q, path[i - 1].r, t.q, t.r);
          cost += Pathfinding.stepCost(f, u, path[i - 1], d, t, true);
        }
        if (cost > moveOf(u)) break;
        if (t.unit && t.unit !== u) { if (u.def.flying) continue; break; }
        dest = t;
      }
      if (dest && dest !== f.get(u.q, u.r)) return dest;
    }
    // Fallback: the reachable tile closest to any undead.
    let best = null, bd = Infinity;
    for (const t of reach.tiles) for (const p of Battle.alive(u.side === 'player' ? 'enemy' : 'player')) {
      const d = hexDistance(t.q, t.r, p.q, p.r);
      if (d < bd) { bd = d; best = t; }
    }
    return best;
  }
};

