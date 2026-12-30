// Battle, part 3: turn order, rounds, what the acting unit can do.
Object.assign(Battle, {
  alive(side) { return game.battle.units.filter(u => u.alive && (!side || u.side === side)); },
  log(text, cls) {
    const b = game.battle;
    b.log.push({ text, cls });
    UI.appendLog(text, cls);
  },
  // Orders units by (nextTick, higher initiative, player first, id).
  order(a, c) {
    return a.nextTick - c.nextTick || c.def.initiative - a.def.initiative || (a.side === 'player' ? -1 : 1) - (c.side === 'player' ? -1 : 1) || a.id - c.id;
  },
  candidates() {
    const b = game.battle;
    return this.alive().filter(u => u.side === 'player' || u.alert !== 'unaware' || u.role === 'patrol' || u.away);
  },
  // Predicts the next n turns for the initiative bar.
  forecast(n) { return this.forecastRounds(n).map(x => x.u); },
  // Next n turns with the round each one falls into.
  forecastRounds(n) {
    const b = game.battle, sim = this.candidates().map(u => ({ u, nextTick: u.nextTick, def: u.def, side: u.side, id: u.id }));
    const out = [], base = b.lastTick === null ? 0 : Math.floor(b.lastTick / RULES.roundTicks);
    for (let i = 0; i < n && sim.length; i++) {
      sim.sort((a, c) => this.order(a, c));
      out.push({ u: sim[0].u, round: b.round + Math.max(0, Math.floor(sim[0].nextTick / RULES.roundTicks) - base) });
      sim[0].nextTick += turnTicks(sim[0].def);
    }
    return out;
  },
  async nextTurn() {
    const b = game.battle;
    if (!b || b.over) return;
    const list = this.candidates().sort((a, c) => this.order(a, c));
    if (!list.length) return;
    const u = list[0];
    // Round boundaries: each time the tick passes a multiple of roundTicks.
    if (b.lastTick !== null) {
      const rounds = Math.floor(u.nextTick / RULES.roundTicks) - Math.floor(b.lastTick / RULES.roundTicks);
      for (let i = 0; i < rounds && !b.over; i++) this.endRound();
      if (b.over) return;
    }
    b.lastTick = u.nextTick;
    b.streak = b.current === u ? (b.streak || 1) + 1 : 1;             // the same unit twice in a row
    b.current = u;
    b.selected = u;
    u.hasMoved = false; u.hasAttacked = false; u.movedThisTurn = false; u.steps = 0; u.hitrun = false;
    b.abilityMode = null;
    if (u.side === 'player' && (u.type === b.leader || b.leaderFallen) && b.retreatPending) { this.finish('retreat'); return; }
    b.opening = true; const lost = Abilities.turnStart(u); b.opening = false;      // whoever dies here loses only this turn, see kill()
    if (lost) { if (b.over) return; UI.updateBattle(); await wait(0.5); if (game.battle === b && !b.over) this.endTurn(); return; }
    UI.updateBattle();
    if (u.side === 'player' && !b.auto) {
      this.computeOptions();
      if (b.streak > 1) BattleView.floatText(u, 'Noch einmal am Zug', true);
    } else {
      b.busy = true;
      this.clearOptions();
      await EnemyAI.takeTurn(u);
      if (game.battle !== b) return;
      b.busy = false;
      if (!b.over) this.endTurn();
    }
  },
  endRound() {
    const b = game.battle;
    b.round++;
    this.log(`— Runde ${b.round} —`);
    UI.roundBanner(b.round);
    Doctrine.ambush(b); Relief.check(b);
    Alarm.roundEnd();
    Abilities.roundEnd();
    Fire.roundEnd();
    Song.roundEnd();
    if ((b.round - 1) % ROUNDS_PER_TIME === 0) {
      b.time = (b.time + 1) % 4; Weather.apply(b);
      const T = TIMES[b.time];
      this.log(`Die Zeit vergeht: ${T.name}${T.foggy ? ', Nebel zieht auf' : ''}.`, b.time === 0 ? 'good' : '');
      UI.toast(`${T.name}${T.foggy ? ' – Nebel' : ''}`);
      if (b.arrival === 'SURPRISE') Alarm.timeChanged();
      this.refreshCones();
    }
    const heath = Base.sum('heathHeal');
    for (const u of this.alive('player')) {
      const t = b.field.get(u.q, u.r), eff = DATA.floorTypes[t.floor].effect;
      if (heath && t.floor === 'HEATHER' && topHp(u) < u.def.hp) {
        const h = Math.min(heath, u.def.hp - topHp(u));
        u.hp += h; BattleView.updateHp(u); BattleView.floatText(u, '+' + h, true);
        this.log(`${u.def.name} heilt auf der Heide (+${h}, Heidealtar).`, 'good');
      }
      if (!eff || u.def.flying) continue;           // flyers do not touch the ground
      if (eff.damageUndeadPerRound) {
        this.applyDamage(u, eff.damageUndeadPerRound, null, null);
        this.log(`${u.def.name} brennt auf geweihtem Boden (−${eff.damageUndeadPerRound}).`, 'hit');
      }
      if (eff.healUndeadPerRound && topHp(u) < u.def.hp) {
        const h = Math.min(eff.healUndeadPerRound, u.def.hp - topHp(u));
        u.hp += h; BattleView.updateHp(u); BattleView.floatText(u, '+' + h, true);
        this.log(`${u.def.name} zieht Kraft aus der Friedhofserde (+${h}).`, 'good');
      }
    }
  },
  endTurn() {
    const b = game.battle;
    if (!b || b.over || b.busy) return;
    const u = b.current;
    u.nextTick += (u.status && u.status.LEADERLESS) ? turnTicks({ initiative: Math.max(1, u.def.initiative - 2) }) : turnTicks(u.def);
    Abilities.turnEnd(u);
    b.abilityMode = null;
    this.clearOptions();
    setTimeout(() => this.nextTurn(), 30);
  },
  // Reach and attack targets for the active player unit.
  computeOptions() {
    const b = game.battle, u = b.current;
    const from = b.field.get(u.q, u.r);
    // After an attack only MOVE_AFTER_ATTACK of the movement is left (at least 1).
    b.reach = u.hasMoved ? null : Pathfinding.reachable(b.field, u, u.hasAttacked ? (u.hitrun ? Math.ceil(moveOf(u) / 2) : Math.max(1, Math.floor(moveOf(u) * MOVE_AFTER_ATTACK))) : moveOf(u));
    b.targets = u.hasAttacked ? [] : b.units.filter(t => Combat.canAttack(b.field, u, from, t).ok);
    // Enemies that can be reached by moving first: one click walks there and strikes.
    b.approach = new Map();
    if (b.reach && !u.hasAttacked) for (const e of b.units) {
      if (!e.alive || e.side === u.side || b.targets.includes(e)) continue;
      let best = null;
      for (const t of b.reach.tiles) {
        if (t.unit && t.unit !== u) continue;
        const chk = Combat.canAttack(b.field, u, t, e); if (!chk.ok) continue;
        // Cheapest way; then no counter (window/range), cover not relevant for the attacker, higher ground.
        const score = b.reach.cost.get(b.field.index(t)) * 10 - (e.def.counter && chk.dist === 1 && !chk.window ? 0 : 3) - t.level;
        if (!best || score < best.score) best = { t, score };
      }
      if (best) b.approach.set(e, best.t);
    }
    // Breakable walls and gates in reach (from here, or after a move for melee).
    b.edgeTargets = u.hasAttacked ? [] : this.edgeTargetsFrom(u, from);
    b.edgeApproach = new Map();
    if (b.reach && !u.hasAttacked) for (const t of b.reach.tiles) {
      if (t.unit && t.unit !== u) continue;
      for (const x of this.edgeTargetsFrom(u, t, true)) {
        if (b.edgeTargets.some(y => y.key === x.key)) continue;
        const c = b.reach.cost.get(b.field.index(t)), old = b.edgeApproach.get(x.key);
        if (!old || c < old.cost) b.edgeApproach.set(x.key, { ...x, via: t, cost: c });
      }
    }
    this.drawOptions();
    UI.updateBattle();
  },
  clearOptions() {
    const b = game.battle;
    b.reach = null; b.targets = []; b.edgeTargets = []; b.edgeApproach = new Map();
    BattleView.markEdges([]);
    BattleView.setOverlay(BattleView.overlay, []);
    BattleView.setOverlay(BattleView.pathOverlay, []);
  },
  drawOptions() {
    const b = game.battle, list = [];
    const u0 = b.current, hush = b.reach && b.state === 'stealth' && u0.side === 'player' && Stealth.loudness(u0, 99) > 0 ? Stealth.sneakSteps(u0) : 0;
    if (b.reach) for (const t of b.reach.tiles) if (t.unit !== b.current) {
      const quiet = hush && (Pathfinding.path(b.field, b.reach, t) || []).length - 1 <= hush;
      list.push({ t, color: quiet ? '#2fae7a' : '#3b6fd8' });
    }
    for (const u of b.targets) list.push({ t: b.field.get(u.q, u.r), color: u.side === b.current.side ? '#3fae4a' : '#d03030', lift: 0.02 });
    for (const u of (b.approach || new Map()).keys()) list.push({ t: b.field.get(u.q, u.r), color: '#e07a5a', lift: 0.02 });
    BattleView.markEdges([...(b.edgeTargets || []), ...(b.edgeApproach || new Map()).values()]);
    BattleView.setOverlay(BattleView.overlay, list);
  },
  refreshCones() {
    const b = game.battle;
    BattleView.setOverlay(BattleView.coneOverlay, [...Stealth.coneTiles(b).map(t => ({ t, color: t._near ? '#ff8a2a' : '#ffd23a' })), ...[...(b.fog || new Map()).keys()].map(i => ({ t: b.field.tiles[i], color: '#dfe8f0', lift: 0.05 })).filter(x => x.t)]);
  },
});
