// Battle, part 4: moving, attacking, damage, death, abilities.
Object.assign(Battle, {
  // Animated movement along a path of tiles.
  async moveAlong(u, path) {
    const b = game.battle;
    if (!path || path.length < 2) return;
    b.field.get(u.q, u.r).unit = null;
    const dest = path[path.length - 1];
    dest.unit = u;
    const rig = u.view.rig; if (rig) rig.moving = true;
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1], c = path[i], pa = hexToWorld(a.q, a.r), pc = hexToWorld(c.q, c.r);
      BattleView.face(u, pc.x, pc.z); Sfx.step(u);
      await tween(rig ? RUN_SECONDS : STEP_SECONDS, k => {
        if (rig) rig.phase = (i + k) * Math.PI;
        const ya = surfaceY(a), yc = surfaceY(c);
        u.view.group.position.set(pa.x + (pc.x - pa.x) * k, ya + (yc - ya) * k + (rig ? 0 : Math.sin(k * Math.PI) * 0.4), pa.z + (pc.z - pa.z) * k);
      });
      if (game.battle !== b) return;            // battle was closed meanwhile
    }
    if (rig) rig.moving = false;
    u.q = dest.q; u.r = dest.r;
    u.movedThisTurn = true; u.steps = (u.steps || 0) + path.length - 1;
    BattleView.placeUnit(u);
  },
  // Player clicks a reachable tile.
  // Breakable edges the unit could hit standing on `tile`: its own edges (melee, everybody who can
  // damage that kind) and, for siege units with range, any breakable edge in range and in sight.
  edgeTargetsFrom(u, tile, meleeOnly = false) {
    const f = game.battle.field, out = [];
    if (!f.edgeInfo) return out;
    const factor = info => isSiege(u) ? 1 : SIEGE_EDGES[info.kind].other;
    for (let d = 0; d < 6; d++) {
      const info = f.edgeInfoOf(tile, d);
      if (info && factor(info) > 0) out.push({ key: f.edgeKey(tile, d), t: tile, d, info, factor: factor(info) });
    }
    if (meleeOnly || u.def.range < 2 || !isSiege(u)) return out;
    for (const [key, info] of f.edgeInfo) {
      if (out.some(x => x.key === key)) continue;
      const n = f.neighborTile(info.t, info.d);
      const near = !n || hexDistance(tile.q, tile.r, info.t.q, info.t.r) <= hexDistance(tile.q, tile.r, n.q, n.r) ? info.t : n;
      if (hexDistance(tile.q, tile.r, near.q, near.r) > u.def.range) continue;
      if (near !== tile && !Combat.lineOfSight(f, tile, near).clear) continue;
      out.push({ key, t: info.t, d: info.d, info, factor: 1 });
    }
    return out;
  },
  edgeDamage(u, x) { return Math.max(1, Math.round(u.def.damage * stackCount(u) * x.factor)); },
  // One blow against a wall, gate or palisade; when it falls, the field changes (breach, ramp) and the noise wakes the town.
  async hitEdge(u, x) {
    const b = game.battle, f = b.field;
    const m = BattleView.edgeMeshes.find(mm => { const e = mm.userData.edge, t = f.get(e.q, e.r); return t && f.edgeKey(t, e.d) === x.key; });
    const fake = { view: { group: new THREE.Object3D(), body: new THREE.Object3D() } };
    if (m) fake.view.group.position.copy(m.position);
    await BattleView.attackAnim(u, fake, hexDistance(u.q, u.r, x.t.q, x.t.r) > 1);
    const dmg = this.edgeDamage(u, x), S = SIEGE_EDGES[x.info.kind];
    x.info.hp -= dmg; Sfx.hit && Sfx.hit('BLUNT');
    this.log(`${u.def.name} trifft ${S.name}: −${dmg} (${Math.max(0, x.info.hp)} / ${x.info.max}).`, 'good');
    Alarm.crash(x.t, 8, 'Krachen');
    if (x.info.hp <= 0) {
      f.breach(x.t, x.d);
      game.view.tiles.rebuild(); BattleView.rebuildEdges(f);
      for (const v of b.units) if (v.alive && v.view) v.view.group.position.y = surfaceY(f.get(v.q, v.r));
      this.log(x.info.kind === 'gate' ? 'Das Tor bricht!' : x.info.kind === 'city' ? 'Bresche in der Stadtmauer!' : `${S.name} bricht ein.`, 'good');
      UI.toast(x.info.kind === 'gate' ? 'Das Tor bricht!' : x.info.kind === 'city' ? 'Bresche!' : `${S.name} bricht ein.`, 3, false);
    }
  },
  // The player's order: walk up if necessary, strike, end the turn.
  async attackEdge(x) {
    const b = game.battle, u = b.current, f = b.field;
    if (x.via && x.via !== f.get(u.q, u.r)) {
      const path = Pathfinding.path(f, b.reach, x.via);
      b.busy = true; this.clearOptions();
      await this.moveAlong(u, path); u.hasMoved = true; b.busy = false; Alarm.check(u, path);
    }
    b.busy = true; this.clearOptions();
    await this.hitEdge(u, x);
    u.hasAttacked = true; b.busy = false;
    if (b.over) return;
    if (u.alive && !u.hasMoved && b.current === u) { this.computeOptions(); if (b.reach && b.reach.tiles.some(t => !t.unit)) return; }
    this.endTurn();
  },
  // Walk to the chosen tile next to (or in range of) the target and strike in one action.
  async moveAndAttack(target) {
    const b = game.battle, u = b.current, t = b.approach && b.approach.get(target);
    if (!t) return;
    const path = Pathfinding.path(b.field, b.reach, t);
    b.busy = true;
    this.clearOptions();
    await this.moveAlong(u, path);
    u.hasMoved = true;
    b.busy = false;
    Alarm.check(u, path);
    this.computeOptions();
    if (target.alive && b.targets.includes(target)) await this.playerAttack(target);
    else if (!b.targets.length) { await wait(0.25); this.endTurn(); }
  },
  async playerMove(t) {
    const b = game.battle, u = b.current;
    const path = Pathfinding.path(b.field, b.reach, t);
    b.busy = true;
    this.clearOptions();
    await this.moveAlong(u, path);
    u.hasMoved = true;
    b.busy = false;
    Alarm.check(u, path);
    this.computeOptions();
    if (!b.targets.length) { await wait(0.25); this.endTurn(); }
  },
  // Stealth ends: enemies get a fresh initiative start relative to now, then the bonus.
  revealed(msg, bonus, who) {
    const b = game.battle;
    b.state = 'fight';
    for (const u of this.alive('enemy')) u.nextTick = b.lastTick + turnTicks(u.def);
    for (const u of this.alive(who === 'enemy' ? 'enemy' : 'player')) u.nextTick += roundFrac(bonus);
    UI.toast(msg);
    this.log(msg, who === 'enemy' ? 'hit' : 'good');
    this.refreshCones();
    UI.updateBattle();
  },
  async playerAttack(target) {
    const b = game.battle, u = b.current;
    b.busy = true;
    this.clearOptions();
    const surprise = target.side === 'enemy' && target.alert !== 'alarmed';
    await this.performAttack(u, target, surprise);
    u.hasAttacked = true;
    b.busy = false;
    if (b.over) return;
    if (target.alive) Alarm.set(target, 'alarmed', surprise ? `${target.def.name} schreckt auf!` : '');
    else if (surprise && !hasTrait(u, 'GUNPOWDER')) this.log('Lautlos – niemand hat etwas gehört.', 'good');
    // Hit and run: after moving and striking, half the movement once more.
    if (u.alive && hasTrait(u, 'HITRUN') && u.hasMoved && !u.hitrun && b.current === u) { u.hasMoved = false; u.hitrun = true; }
    // Attack first, move afterwards: the unit keeps its turn while it still has its move.
    if (u.alive && !u.hasMoved && b.current === u) {
      this.computeOptions();
      if (b.reach && b.reach.tiles.some(t => !t.unit)) return;
    }
    this.endTurn();
  },
  applyDamage(target, dmg, killer, power) {
    if (game.battle) game.battle.contact = true;
    if (isLeaderUnit(target) && dmg > 0 && dmg < 99999) dmg = Math.max(1, Math.round(dmg * (1 - Math.min(0.75, LEADER_GUARD + ((game.battle && game.battle.fx && game.battle.fx.leaderGuard) || 0)))));
    // Soul shield pool absorbs any damage first and does not regenerate during the battle.
    const absorbed = Math.min(target.shield || 0, dmg);
    target.shield = (target.shield || 0) - absorbed;
    const before = stackCount(target), real = absorbed + Math.min(Math.max(0, target.hp), dmg - absorbed);
    target.hp -= dmg - absorbed;
    Song.hit(target, dmg);
    let deaths = before - stackCount(target);
    if (deaths) { const i = game.battle.field.index(game.battle.field.get(target.q, target.r)); game.battle.corpses.set(i, (game.battle.corpses.get(i) || 0) + deaths); if (target.side === 'enemy' && game.battle.bodies) game.battle.bodies.add(i); }
    if (target.hp <= 0 && Abilities.beforeDeath(target, power)) deaths = Math.max(0, before - stackCount(target));      // more may stand up than fell
    Deeds.hit(target, killer, real, deaths);
    BattleView.updateHp(target);
    if (dmg > 0 && power) { BattleView.burst(target, power); Sfx.hit(power); if (target.hp > 0) BattleView.recoil(target); }
    BattleView.syncCorpses();
    BattleView.floatText(target, dmg === 0 ? 'immun' : (absorbed ? `−${dmg - absorbed} (Schild ${absorbed})` : '−' + dmg) + (deaths && target.hp > 0 ? ` · ${deaths} †` : ''));
    // Every fallen creature leaves loot (corpse quality depends on the killing blow).
    if (target.side === 'enemy' && killer && killer.side === 'player')
      for (let i = 0; i < deaths; i++) game.battle.kills.push({ quality: DATA.corpseQuality[power] ?? 0, soul: power === 'SOUL' });
    if (deaths && target.hp > 0) this.log(`${deaths}× ${target.def.name} ${deaths > 1 ? 'fallen' : 'fällt'}, ${stackCount(target)} übrig.`, target.side === 'player' ? 'hit' : 'good');
    if (target.hp <= 0) this.kill(target, killer, power);
  },
  async performAttack(att, target, surprise = false) {
    const b = game.battle, f = b.field;
    const from = f.get(att.q, att.r), tt = f.get(target.q, target.r);
    const chk = Combat.canAttack(f, att, from, target);
    if (!chk.ok) return;
    const prof = Combat.profile(att, target), shot = chk.dist > 1 && hasTrait(att, 'GUNPOWDER');
    // A pike strikes first at whoever comes close (no counter afterwards).
    let piked = false;
    if (chk.dist === 1 && !chk.window && !surprise && prof.power !== 'HEAL' && hasTrait(target, 'PIKE') && !hasTrait(att, 'PIKE') && !target.status.STUNNED && Combat.canAttack(f, target, tt, att).ok) {
      piked = true;
      const pp = Combat.profile(target, att), full = Combat.damage(pp, att.def, tt.level, from.level, false), pd = full === 0 ? 0 : Math.max(1, Math.round(full * 0.5 * Abilities.damageMul(target, att)));
      await BattleView.attackAnim(target, att, false);
      if (game.battle !== b || b.over) return;
      this.log(`${target.def.name} sticht zuerst: ${pd} Schaden.`, target.side === 'player' ? 'good' : 'hit');
      this.applyDamage(att, pd, target, pp.power);
      if (b.over || !att.alive) return;
    }
    await BattleView.attackAnim(att, target, chk.dist > 1);
    if (game.battle !== b || b.over) return;
    if (shot) {
      const gfx = (att.side === 'player' && b.fx) || {};
      att.reload = Math.random() < (gfx.gunReload || 0) ? 0 : 2; BattleView.updateHp(att);
    }
    if (prof.power === 'HEAL') {
      const h = Math.min(prof.damage, target.def.hp - topHp(target));
      target.hp += h; BattleView.updateHp(target); BattleView.floatText(target, '+' + h, true);
      this.log(`${att.def.name} heilt ${target.def.name} (+${h}).`);
      return;
    }
    const dmg = Math.round(Combat.damage(prof, target.def, from.level, tt.level, chk.cover) * Abilities.damageMul(att, target) * (surprise ? this.surpriseMul(att) : 1));
    if (dmg === 0) this.log(`${target.def.name} ist immun gegen ${POWER_NAMES[prof.power]}-Schaden.`, 'hit');
    else this.log(`${att.def.name} trifft ${target.def.name}: ${dmg} Schaden${chk.cover ? ' (Deckung)' : ''}${surprise ? ' – Überraschung!' : ''}.`, att.side === 'player' ? 'good' : 'hit');
    this.applyDamage(target, dmg, att, prof.power);
    if (b.over) return;
    // A stack that falls in one surprise blow dies without a sound; everything else is heard.
    if (shot || !(surprise && !target.alive)) Alarm.noise(tt);
    if (shot && target.alive && att.side === 'player') {
      const gfx = b.fx || {};
      if (gfx.gunSlow) Abilities.addStatus(target, 'SLOWED', 1);
      if (gfx.gunPoison) Abilities.addStatus(target, 'POISONED', 3, gfx.gunPoison);
    }
    Abilities.afterHit(att, target, dmg);
    // Counter: surviving melee targets with counter strike back once at 50 %.
    if (target.alive && chk.dist === 1 && !chk.window && !piked && target.def.counter && !surprise && !(target.status && target.status.LEADERLESS)) {
      const back = Combat.canAttack(f, target, tt, att);
      if (back.ok) {
        await wait(0.15);
        const cprof = Combat.profile(target, att);
        const full = Combat.damage(cprof, att.def, tt.level, from.level, back.cover);
        const cd = full === 0 ? 0 : Math.max(1, Math.round(full * 0.5 * Abilities.damageMul(target, att)));
        await BattleView.attackAnim(target, att, false);
        this.log(`${target.def.name} kontert: ${cd} Schaden.`, target.side === 'player' ? 'good' : 'hit');
        this.applyDamage(att, cd, target, cprof.power);
      }
    }
  },
  kill(u, killer, power) {
    const b = game.battle;
    if (!u.alive) return;
    Sfx.death();
    // A fallen leader alarms the living.
    if (u.side === 'enemy' && u.def.rank === 'UNIQUE' && u.type !== 'erbin') {      // the heiresses live hidden: nobody hears of it
      const c = game.campaign;
      for (const f of ENEMY_FACTIONS) if (Campaign.isLiving(f)) c.threat[f] = Math.min(100, c.threat[f] + (f === u.faction ? 15 : 5));
      this.log(`Der Tod von ${u.def.name} erschüttert die Lebenden (Bedrohung steigt).`, 'hit');
      if (BOSS_LINES[u.type]) Narrator.speak('lich', LICH_LINES.bossDown, 'bossDown');
    }
    Torches.drop(u);      // a torch bearer's torch falls where he dies
    u.alive = false;
    b.field.get(u.q, u.r).unit = null;
    BattleView.removeUnit(u);
    this.log(u.startCount > 1 ? `Die letzten ${u.def.name} fallen.` : `${u.def.name} fällt.`, u.side === 'player' ? 'hit' : 'good');
    if (u.side === 'player' && !this.alive('player').length) { this.finish('defeat'); return; }
    if (u.side === 'player' && isLeaderUnit(u)) this.leaderDown(u);
    if (u.side === 'player' && u.type === b.leader) {
      // The leader is gone; the player keeps command of the rest. If any of them survive, he rises
      // again when the battle is over (Battle.risen).
      b.leaderFallen = true;
      const who = u.type === 'lich' ? 'Der Lich' : u.def.name;
      this.log(`${who} ist gefallen! Überlebt auch nur ein Untoter den Kampf, steht ${u.type === 'lich' ? 'er' : 'er'} danach wieder auf.`, 'hit');
      UI.toast(`${who} ist gefallen – überlebt ein Untoter, steht er nach dem Kampf wieder auf.`, 5, false);
      this.clearOptions(); UI.updateBattle();
      // Fell while it was his own turn and nothing else is running: hand on to the next unit.
      if (b.current === u && !b.busy && !b.opening) setTimeout(() => { if (game.battle === b && !b.over && b.current === u) this.endTurn(); }, 300);
    }
    Song.fallen(u);
    Abilities.afterDeath(u);
    if (u.side === 'player' && (u.def.commandPoints || 0) < 0) this.checkLeaderless(u);
    if (!this.alive('enemy').length) this.finish('victory');
  },
  // Player picks an ability: immediate ones fire at once, others wait for a target tile.
  async chooseAbility(id) {
    const b = game.battle, u = b && b.current;
    if (!u || u.side !== 'player' || b.busy || b.over || Abilities.blocker(u, id)) return;
    if (b.abilityMode === id) { b.abilityMode = null; this.computeOptions(); return; }
    const a = DATA.abilities[id];
    if (['SELF', 'ALL_ALLIES', 'ALL_ENEMIES'].includes(a.target)) { await this.castAbility(id, b.field.get(u.q, u.r)); return; }
    b.abilityMode = id;
    BattleView.setOverlay(BattleView.overlay, Abilities.validTiles(u, id).map(t => ({ t, color: '#a050e0', lift: 0.02 })));
    UI.updateBattle();
  },
  async castAbility(id, tile) {
    const b = game.battle, u = b.current;
    b.busy = true; b.abilityMode = null; this.clearOptions();
    await Abilities.use(u, id, tile);
    b.busy = false;
    if (b.over || game.battle !== b) return;
    const ab = DATA.abilities[id];
    if (!(['LURE', 'FOG', 'HEAL'].includes(ab.effect) || ab.target === 'SELF' || id === 'GhoulCorpseEater')) { Alarm.crash(tile, 2, 'Zauber'); Alarm.noise(tile); }
    if (u.alive && !u.hasMoved && b.current === u) {
      this.computeOptions();
      if (b.reach && b.reach.tiles.some(t => !t.unit)) return;
    }
    this.endTurn();
  },
});
