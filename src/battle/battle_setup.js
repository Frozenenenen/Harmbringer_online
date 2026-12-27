// Battle, part 2: building the armies and putting them on the field.
Object.assign(Battle, {
  // Damage factor of a hit on a target that does not expect it.
  surpriseMul(att) { const fx = (game.battle && game.battle.fx) || {}; return ALARM.surpriseBonus + (fx.surprisePct || 0) + (att && att.def.traits && att.def.traits.includes('ASSASSIN') ? TRAITS.assassin : 0); },
  // A stack of `hps.length` creatures. Wounds are pooled so only the top creature is wounded
  // (never fewer creatures than came in).
  makeStack(type, side, faction, hps) {
    const def = DATA.units[type], n = hps.length;
    const total = Math.max((n - 1) * def.hp + 1, hps.reduce((a, h) => a + h, 0));
    const u = this.makeUnit(type, side, faction, total);
    u.maxHp = n * def.hp; u.startCount = n; u.shield = (def.soulShield || 0) * n;
    return u;
  },
  // The Lich grows with his army (economy.lichArmyBonus per command point in use). His def is
  // copied so the bonus stays in this battle; wounds keep their share of the boosted HP.
  applyLichBonus(b) {
    const lich = b.units.find(u => u.type === 'lich'), B = ECON.lichArmyBonus;
    if (!lich || !B) return;
    const cp = Campaign.commandUsed(), base = lich.def;
    const fx = Campaign.effects(), won = DATA.nodes.filter(n => Campaign.isConquered(n)).length, um = Upgrades.mods('lich');
    const add = { hp: Math.round(cp * B.hpPerCommand + won * (B.hpPerConquest || 0)) + (fx.lichHp || 0) + um.lichHp,
      damage: Math.round(cp * B.damagePerCommand + won * (B.damagePerConquest || 0)) + (fx.lichDamage || 0) + um.lichDamage,
      soulShield: Math.round(cp * B.shieldPerCommand + won * (B.shieldPerConquest || 0)) + (fx.lichShield || 0) + um.lichShield };
    const bfx = b.fx || fx;
    lich.def = { ...base, hp: base.hp + add.hp, damage: base.damage + add.damage, soulShield: base.soulShield + add.soulShield,
      move: base.move + (bfx.move || 0), energy: (base.energy || 0) + (bfx.energy || 0), initiative: base.initiative + (bfx.undeadIni || 0) };
    lich.energy = lich.def.energy; lich.nextTick = turnTicks(lich.def);
    lich.hp = Math.max(1, Math.round(lich.hp / base.hp * lich.def.hp));
    lich.maxHp = lich.def.hp; lich.shield = lich.def.soulShield;
    if (cp > 0 || add.hp) this.log(`Der Lich zieht Kraft aus Armee (${cp} Kommando), ${won} eroberten Orten und Artefakten: +${add.hp} LP, +${add.damage} Schaden, +${add.soulShield} Seelenschild.`, 'good');
  },
  // Commanders (necromancer, death knight, ancestors) are leaders too: much tougher than their kind.
  applyCommanderBonus(b) {
    const won = DATA.nodes.filter(n => Campaign.isConquered(n)).length;
    for (const u of b.units) {
      if (u.side !== 'player' || !COMMANDER_TYPES.includes(u.type)) continue;
      const base = u.def, n = stackCount(u), hp = commanderHp(u.type, won, base.hp);
      u.def = { ...base, hp, soulShield: (base.soulShield || 0) + COMMANDER_BONUS.shield };
      u.hp = Math.max(1, Math.round(u.hp / base.hp * hp)); u.maxHp = n * hp; u.shield = (u.shield || 0) + COMMANDER_BONUS.shield * n;
    }
  },
  // Commanders in the army add their aura to the battle effects (each aura once).
  applyAuras(b) {
    const seen = new Set();
    for (const u of b.units) {
      const A = u.side === 'player' && u.def.aura && AURAS[u.def.aura];
      if (!A || seen.has(u.def.aura)) continue;
      seen.add(u.def.aura);
      for (const [k, v] of Object.entries(A.fx)) b.fx[k] = (b.fx[k] || 0) + v;
      this.log(`Aura ${A.name} (${u.def.name}): ${A.text}`, 'good');
    }
    b.auras = [...seen];
  },
  // Artifacts and owned special places strengthen every undead stack (copied defs, battle only).
  applyArmyEffects(b) {
    // Bone forge: death knights carry extra soul shield.
    const dk = Base.sum('deathKnightShield');
    if (dk) for (const u of b.units) if (u.side === 'player' && u.type === 'todesritter') u.shield += dk * stackCount(u);
    const fx = b.fx || Campaign.effects();
    for (const u of b.units) {
      if (u.side !== 'player' || u.type === 'lich') continue;
      const m = Upgrades.mods(u.type), base = u.def, n = stackCount(u), fod = isFodder(base), eli = isElite(base);
      const hpPct = (fx.undeadHpPct || 0) + m.hpPct + (fod ? fx.fodderHpPct || 0 : 0) + (eli ? fx.eliteHpPct || 0 : 0);
      const dmgPct = (fx.undeadDamagePct || 0) + m.damagePct + (fod ? fx.fodderDamagePct || 0 : 0) + (eli ? fx.eliteDamagePct || 0 : 0) + ((base.traits || []).includes('GUNPOWDER') ? fx.gunDamagePct || 0 : 0);
      const rg = m.range + (base.range > 1 ? fx.rangedRange || 0 : 0), sh = m.shield + (eli ? fx.eliteShield || 0 : 0), mv = (fx.move || 0) + m.move, en = base.energy ? fx.energy || 0 : 0;
      const tr = m.traits.filter(t => !(base.traits || []).includes(t));
      if (!hpPct && !dmgPct && !sh && !mv && !en && !fx.undeadMr && !fx.undeadIni && !m.mr && !m.ini && !rg && !m.noise && !m.scent && !tr.length) continue;
      u.def = { ...base, hp: Math.round(base.hp * (1 + hpPct)), damage: Math.round(base.damage * (1 + dmgPct)),
        magicResist: base.magicResist + (fx.undeadMr || 0) + m.mr, initiative: base.initiative + (fx.undeadIni || 0) + m.ini, soulShield: (base.soulShield || 0) + sh,
        move: base.move + mv, energy: (base.energy || 0) + en, range: base.range + (base.range > 1 ? rg : 0),
        noise: Math.max(0, (base.noise || 0) + m.noise), scent: Math.max(0, (base.scent || 0) + m.scent), traits: [...(base.traits || []), ...tr] };
      u.hp = Math.round(u.hp / base.hp * u.def.hp); u.maxHp = n * u.def.hp; u.shield += sh * n; u.energy = u.def.energy || 0;
      u.nextTick = turnTicks(u.def);
    }
  },
  // Battle HP of the Lich back to his campaign HP (without the army bonus).
  lichCampaignHp(u) { return Math.max(1, Math.round(u.hp / u.def.hp * DATA.units.lich.hp)); },
  makeUnit(type, side, faction, hp) {
    const def = DATA.units[type];
    const u = { id: unitIdCounter++, type, def, side, faction, hp: hp ?? def.hp, maxHp: def.hp, startCount: 1, q: 0, r: 0,
      shield: def.soulShield || 0, nextTick: turnTicks(def), alive: true, facing: 0, movedThisTurn: false, idleTurns: 0, view: null,
      alert: 'alarmed', aw: 100, shouted: true };          // the battle start decides who is unaware
    Abilities.init(u);
    return u;
  },
  // Deployment: player at the side facing the origin, enemies around the center.
  deploy(b) {
    const f = b.field, size = f.size, cpos = hexToWorld(f.cq, f.cr);
    // Nobody starts in the water except flyers (a ballista in a pond helps no one).
    // Closed blocks (keep, stone tower: no door) are obstacles, nobody starts inside.
    const closed = t => t.building !== null && f.buildings[t.building] && !f.buildings[t.building].doors.length && f.buildings[t.building].key !== 'walltower';
    const canStand = (u, t) => t && !t.unit && !closed(t) && (u.def.flying || (SWIMMERS.has(u.type) && f.walkable(t)) || (f.walkable(t) && !f.isWater(t)));
    // Enemies within min(core/4, 8) of the center, preferably in buildings (max 2 per building).
    const Re = Math.min(f.core / 4, 8);
    const area = f.tilesWithin(f.cq, f.cr, Re).sort((a, c) => hash2(a.q, a.r, f.seed) - hash2(c.q, c.r, f.seed));
    const ordered = [...area.filter(t => t.building !== null), ...area.filter(t => t.building === null)];
    const perBuilding = {};
    const enemies = b.units.filter(u => u.side === 'enemy').sort((a, c) => (c.def.rank === 'UNIQUE') - (a.def.rank === 'UNIQUE'));
    for (const u of enemies) {
      let t = null;
      if (u.def.rank === 'UNIQUE') t = area.filter(x => canStand(u, x)).sort((a, c) => hexDistance(a.q, a.r, f.cq, f.cr) - hexDistance(c.q, c.r, f.cq, f.cr))[0];
      // Machines: on a watch tower if there is one, otherwise in the open (never inside houses).
      if (!t && u.def.rank === 'MACHINE') t = ordered.find(x => canStand(u, x) && x.building !== null && ['tower', 'walltower'].includes(f.buildings[x.building].key) && !perBuilding[x.building]);
      // Archers and machines man the city wall, facing the attackers.
      if (!t && u.def.range > 1 && f.cityWall) {
        const towardsPlayer = x => { const p = hexToWorld(x.q, x.r), c = hexToWorld(f.cq, f.cr); return (p.x - c.x) * b.dir.x + (p.z - c.z) * b.dir.z; };
        t = f.tiles.filter(x => x && (x.walkway || x.tower) && canStand(u, x) && !(x.building !== null && perBuilding[x.building])).sort((x, y) => towardsPlayer(y) - towardsPlayer(x) + (hash2(x.q, x.r, f.seed) - hash2(y.q, y.r, f.seed)) * 20)[0] || null;
      }
      if (!t) t = ordered.find(x => canStand(u, x) && (x.building === null || (u.def.rank !== 'MACHINE' && (perBuilding[x.building] || 0) < 2)));
      if (!t) t = f.tiles.filter(x => canStand(u, x)).sort((a, c) => hexDistance(a.q, a.r, f.cq, f.cr) - hexDistance(c.q, c.r, f.cq, f.cr))[0];
      if (t && t.building !== null) perBuilding[t.building] = (perBuilding[t.building] || 0) + 1;
      this.putUnit(u, t);
    }
    const players = b.units.filter(u => u.side === 'player');
    // Surprise arrival: roles, posts and patrols first; the undead start outside everyone's sight.
    let D = Math.min(f.core / 2 - 2, 12);
    if (b.arrival === 'SURPRISE') {
      Alarm.assign(b);
      const far = Math.max(0, ...b.units.filter(u => u.side === 'enemy').map(e => hexDistance(e.q, e.r, f.cq, f.cr) + (e.asleep ? 2 : Weather.sightOf(b, e) + 1)));
      D = Math.max(Math.min(D, size / 2 - 2), Math.min(size / 2 - 2, far + APPROACH.margin));
    }
    const free = f.tiles.filter(t => t && t.building === null && f.walkable(t) && !f.isWater(t));
    const scored = free.map(t => {
      const p = hexToWorld(t.q, t.r), vx = p.x - cpos.x, vz = p.z - cpos.z;
      return { t, proj: (vx * b.dir.x + vz * b.dir.z) / ROW_SPACING, perp: Math.abs(vx * b.dir.z - vz * b.dir.x) / ROW_SPACING,
        dist: hexDistance(t.q, t.r, f.cq, f.cr) };
    });
    let slack = 0, cands = [];
    while (cands.length < players.length && slack < size) {
      cands = scored.filter(s => s.dist <= D + slack && s.proj >= D - 2 - slack).sort((a, c) => a.perp - c.perp || c.proj - a.proj);
      slack++;
    }
    for (const u of players) {
      const s = cands.find(s => canStand(u, s.t));
      const t = s ? s.t : free.find(t => canStand(u, t));
      this.putUnit(u, t);
    }
  },
  putUnit(u, t) {
    if (!t) {
      // No free land left (a field almost all water): raise a sandbank next to the center.
      const f = game.battle.field;
      t = f.tiles.filter(x => x && !x.unit).sort((a, c) => hexDistance(a.q, a.r, f.cq, f.cr) - hexDistance(c.q, c.r, f.cq, f.cr))[0];
      t.floor = 'SAND';
    }
    u.q = t.q; u.r = t.r; t.unit = u;
  },
});
