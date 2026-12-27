// Doctrines: how a faction tends to fight (data: factions[*].doctrine). Garrisons, the watch,
// unit values and traits, war parties and the choice of targets follow it, so every faction
// asks for a different answer – as the undead choose between mass, speed or stealth.
const Doctrine = {
  of(f) { return (DATA.factions[f] && DATA.factions[f].doctrine) || null; },
  // Summed changes for one unit type. The difficulty scales the bonuses (easy: half) and adds its own.
  mods(D, type) {
    const m = { hpPct: 0, damagePct: 0, ini: 0, move: 0, mr: 0, range: 0, shield: 0, sight: 0, hear: 0, energy: 0, curseOnHit: 0, traits: [] }, G = DIFF(), k = G.doctrine;
    if (D) for (const src of [D.all, (D.units || {})[type]]) if (src) for (const [key, v] of Object.entries(src)) {
      if (key === 'traits') { if (k >= 1) m.traits.push(...v); }
      else if (key === 'hpPct' || key === 'damagePct' || key === 'curseOnHit') m[key] += v * k;
      else m[key] = (m[key] || 0) + (k >= 1 ? v : Math.trunc(v * k));
    }
    m.hpPct += (G.enemyHpPct || 0) + Era.veterans('stats'); m.damagePct += (G.enemyDamagePct || 0) + Era.veterans('stats');
    return m;
  },
  // Garrison (list of unit types) in the faction's composition; leaders are never multiplied.
  // Easy: the faction keeps its shape, but nobody gets more men than the place has by itself.
  garrison(f, list) {
    const D = this.of(f); if (!D || !D.garrison) return list;
    const cap = DIFF().doctrineGarrison ? Infinity : 1;
    const counts = {}; for (const t of list) counts[t] = (counts[t] || 0) + 1;
    return Object.entries(counts).flatMap(([t, n]) => Array(Math.max(1, Math.round(n * Math.min(cap, DATA.units[t].rank === 'UNIQUE' ? 1 : D.garrison[t] ?? D.garrison['*'] ?? 1)))).fill(t));
  },
  raid(f, key) { const D = this.of(f), G = DIFF().raid || {}; return ((D && D.raid && D.raid[key]) || 1) * (G[key] || 1); },
  // Battle start: the defenders get the values and traits of their doctrine.
  apply(b) {
    const D = this.of(b.node.faction), k = DIFF().doctrine; b.doctrine = D;
    b.efx = Object.fromEntries(Object.entries((D && D.fx) || {}).map(([key, v]) => [key, v * k]));
    for (const u of b.units) if (u.side === 'enemy') this.applyTo(u, D);
    if (!D) return;
    Battle.log(`${DATA.factions[b.node.faction].name} – ${D.name} (${D.style}): ${D.text}`, 'hit');
  },
  applyTo(u, D) {
    const m = this.mods(D, u.type), base = u.def, n = stackCount(u), tr = m.traits.filter(t => !(base.traits || []).includes(t));   // D may be null (difficulty only)
    if (!tr.length && !Object.entries(m).some(([k, v]) => k !== 'traits' && v)) return;
    u.def = { ...base, hp: Math.round(base.hp * (1 + m.hpPct)), damage: Math.round(base.damage * (1 + m.damagePct)), initiative: base.initiative + m.ini, move: base.move + m.move,
      magicResist: base.magicResist + m.mr, range: base.range + (base.range > 1 ? m.range : 0), soulShield: (base.soulShield || 0) + m.shield, sight: base.sight + m.sight, hear: base.hear + m.hear,
      energy: (base.energy || 0) + (base.energy ? m.energy : 0), traits: [...(base.traits || []), ...tr], curseOnHit: m.curseOnHit || base.curseOnHit || 0 };
    u.hp = Math.round(u.hp / base.hp * u.def.hp); u.maxHp = n * u.def.hp; u.shield += m.shield * n; u.energy = u.def.energy || 0; u.nextTick = turnTicks(u.def);
  },
  // Ambush (heath spirits): once the undead are noticed, but not before round 2, more of them
  // appear behind the undead army.
  ambush(b) {
    const D = b.doctrine, A = D && D.ambush;
    if (!A || !DIFF().ambush || b.ambushed || b.round < 2 || (b.arrival === 'SURPRISE' && !b.firstAlarm)) return;
    b.ambushed = true;
    const f = b.field, pl = Battle.alive('player'); if (!pl.length) return;
    const cd = t => hexDistance(t.q, t.r, f.cq, f.cr);
    const rear = pl.slice().sort((x, y) => cd(y) - cd(x))[0];
    const spots = f.tilesWithin(rear.q, rear.r, 5).filter(t => !t.unit && t.building === null && f.walkable(t) && !f.isWater(t) && hexDistance(t.q, t.r, rear.q, rear.r) >= 2)
      .sort((x, y) => (cd(y) >= cd(rear) ? 1 : 0) - (cd(x) >= cd(rear) ? 1 : 0) || hexDistance(x.q, x.r, rear.q, rear.r) - hexDistance(y.q, y.r, rear.q, rear.r));
    const counts = {}; for (const t of Campaign.garrisonFor(b.node)) if (A.types.includes(t)) counts[t] = (counts[t] || 0) + 1;
    const names = [];
    for (const [type, n0] of Object.entries(counts)) {
      const tile = spots.shift(); if (!tile) break;
      const k = Math.max(1, Math.round(n0 * A.share));
      const s = Battle.makeStack(type, 'enemy', b.node.faction, Array(k).fill(DATA.units[type].hp));
      this.applyTo(s, D); Abilities.init(s); s.summoned = true; s.nextTick = (b.lastTick || 0) + turnTicks(s.def);
      b.units.push(s); Battle.putUnit(s, tile); BattleView.createUnit(s); names.push(`${k}× ${s.def.name}`);
    }
    if (!names.length) return;
    game.tokensShown = null;
    Battle.log(`Hinterhalt! ${names.join(', ')} tauchen im Rücken der Toten auf.`, 'hit'); UI.toast('Hinterhalt – sie sind hinter euch!', 4, false);
    Sfx.horn(); UI.updateBattle();
  }
};

