// =============================================================================
// EnemyAI (PROMPT 8.5)
// =============================================================================
// =============================================================================
// Abilities and status effects in battle (DATA.abilities from DT_Abilities).
// Every stack has energy (def.energy, +1 per own turn), cooldowns in own turns and statuses
// that last a number of the stack's own turns. Values scale with the stack size.
// =============================================================================
const STATUS_NAMES = { LEADERLESS: 'Führerlos', POISONED: 'Vergiftet', BURNING: 'Brennt', BLEEDING: 'Blutet', STUNNED: 'Betäubt', SLOWED: 'Verlangsamt', HASTED: 'Beschleunigt',
  SHIELDED: 'Geschützt', ENHANCED: 'Gestärkt', CURSED: 'Verflucht', REGENERATION: 'Regeneration', MARKED: 'Gezeichnet', CONFUSED: 'Verwirrt' };
const STATUS_TIPS = { LEADERLESS: 'ohne Anführer: −2 Initiative, kein Konter, verliert 2 LP je Kreatur pro Zug', POISONED: 'verliert LP zu Zugbeginn', BURNING: 'verliert LP zu Zugbeginn', BLEEDING: 'verliert LP zu Zugbeginn', STUNNED: 'setzt den nächsten Zug aus',
  SLOWED: '−2 Bewegung', HASTED: '+2 Bewegung', SHIELDED: 'Seelenschild erhöht', ENHANCED: '+25 % Schaden', CURSED: '−25 % Schaden',
  REGENERATION: 'heilt zu Zugbeginn', MARKED: 'erleidet +25 % Schaden', CONFUSED: '−50 % Schaden' };
const DOT = new Set(['POISONED', 'BURNING', 'BLEEDING', 'LEADERLESS']);
// Ground the terrain abilities leave behind (for `duration` rounds).
const TERRAIN_FLOOR = { SisterConsecrate: 'HOLY_GROUND', DruidessEarthBind: 'MUD', HeathQueenThorns: 'MUD' };
const POWER_COLORS = { PIERCE: 0xd8d8d0, BLUNT: 0x9a8a6a, REND: 0xb03020, SIEGE: 0x6a5a40, SHOT: 0xffc070, FIRE: 0xff7a20, POISON: 0x7ac030,
  ARCANE: 0xa060ff, SOUL: 0x7aff9a, HOLY: 0xffe080, CHAOS: 0xff3060, HEAL: 0x60ff80 };
const STATUS_ICONS = { POISONED: '☣', BURNING: '♨', BLEEDING: '✚', STUNNED: '✶', SLOWED: '⇣', HASTED: '⇡', SHIELDED: '⛨', ENHANCED: '▲',
  CURSED: '▼', REGENERATION: '♥', MARKED: '◎', CONFUSED: '?', LEADERLESS: '⚑' };
const SUMMON_TYPE = { NecroRaiseDead: 'zombie', WodeWildHunt: 'schwarzer_hund', WispFalseLight: 'irrlicht' };

function moveOf(u) {
  const s = u.status || {};
  return Math.max(1, u.def.move + (s.HASTED ? 2 : 0) - (s.SLOWED ? 2 : 0) + (game.battle && Abilities.drummed(u) ? TRAITS.drumMove : 0));
}

const Abilities = {
  init(u) { u.energy = u.def.energy || 0; u.cd = {}; u.status = {}; u.reassembled = false; },
  list(u, trigger) { return (u.def.abilities || []).map(id => [id, DATA.abilities[id]]).filter(([, a]) => a && (!trigger || a.trigger === trigger)); },
  addStatus(u, st, duration, value = 0, quiet = false) {
    if (!u.alive || st === 'NONE') return;
    if (st === 'SHIELDED') { u.shield = (u.shield || 0) + value; if (!quiet) BattleView.floatText(u, `Schild +${value}`, true); BattleView.updateHp(u); return; }
    const old = u.status[st];
    u.status[st] = { turns: Math.max(duration || 1, old ? old.turns : 0), value: Math.max(value, old ? old.value : 0) };
    BattleView.updateHp(u);
    if (!quiet) BattleView.floatText(u, STATUS_NAMES[st], !['POISONED', 'BURNING', 'BLEEDING', 'STUNNED', 'SLOWED', 'CURSED', 'MARKED', 'CONFUSED'].includes(st));
  },
  // Damage multiplier from statuses (attacker deals, target takes).
  damageMul(att, tgt) {
    let m = att && game.battle ? Weather.damageMul(game.battle, att) * Song.damageMul(game.battle, att) : 1; const a = att && att.status || {}, t = tgt && tgt.status || {};
    if (a.ENHANCED) m *= 1.25; if (a.CURSED) m *= 0.75; if (a.CONFUSED) m *= 0.5; if (t.MARKED) m *= 1.25;
    const b = game.battle, fx = (b && b.fx) || {};
    if (att && b) {
      if (hasTrait(att, 'SWARM')) m *= 1 + Math.min(TRAITS.swarmMax, TRAITS.swarmPer * Math.max(0, stackCount(att) - TRAITS.swarmFrom));
      if (hasTrait(att, 'GUNPOWDER') && tgt && tgt.q !== undefined && hexDistance(att.q, att.r, tgt.q, tgt.r) === 1) m *= 0.5;
      if (att.side === 'enemy' && fx.dreadPct && (b.round <= 3 || fx.dreadLong)) m *= 1 - fx.dreadPct;
      if (tgt && hasTrait(tgt, 'PIKE')) { /* no charge against pikes */ }
      else if (hasTrait(att, 'CHARGE')) m *= 1 + Math.min(TRAITS.chargeMax, TRAITS.chargePer * (att.steps || 0));
      else if (att.side === 'player' && fx.chargePct) m *= 1 + Math.min(TRAITS.skillChargeMax, fx.chargePct * (att.steps || 0));
      if (this.drummed(att)) m *= 1 + TRAITS.drumDamage;
    }
    const efx = (b && b.efx) || {};
    if (att && b && att.side === 'enemy' && efx.nightPct && TIMES[b.time].key === 'NIGHT') m *= 1 + efx.nightPct;
    // Leader auras that work only while their leader stands (removed again when he falls).
    if (att && b && att.side === 'player') {
      if (fx.auraDamagePct) m *= 1 + fx.auraDamagePct;
      if (fx.auraEliteDamagePct && isElite(att.def)) m *= 1 + fx.auraEliteDamagePct;
    }
    if (tgt && b) {
      if (tgt.side === 'player' && fx.damageTakenPct) m *= Math.max(0.25, 1 + fx.damageTakenPct);
      if (tgt.side === 'enemy' && efx.damageTakenPct) m *= Math.max(0.25, 1 + efx.damageTakenPct);
      if (b.units.some(o => o.alive && o !== tgt && o.side === tgt.side && hasTrait(o, 'GUARD') && hexDistance(o.q, o.r, tgt.q, tgt.r) === 1)) m *= 1 - TRAITS.guard;
      if (att && b.fog && b.fog.size && hexDistance(att.q, att.r, tgt.q, tgt.r) > 1 && b.fog.has(b.field.index(b.field.get(tgt.q, tgt.r)))) m *= TRAITS.fogRanged;
    }
    return m;
  },
  // Cheap undead near a drummer of their own side.
  drummed(u) {
    const b = game.battle;
    return !!(b && u.alive && isFodder(u.def) && b.units.some(o => o.alive && o !== u && o.side === u.side && hasTrait(o, 'DRUM') && hexDistance(o.q, o.r, u.q, u.r) <= TRAITS.drumRange));
  },
  floorOk(u, a) { return !a.floors.length || a.floors.includes(game.battle.field.get(u.q, u.r).floor); },
  // Start of a stack's turn. Returns true when the turn is lost (stunned or died).
  turnStart(u) {
    const b = game.battle, n = () => Math.max(1, stackCount(u));
    const bfx = (u.side === 'player' && b.fx) || {};
    u.energy = Math.min(u.def.energy || 0, (u.energy || 0) + 1 + (bfx.energyRegen || 0));
    for (const k in u.cd) if (u.cd[k] > 0) u.cd[k]--;
    if (u.reload > 0 && --u.reload > 0 && u.side === 'player') Battle.log(`${u.def.name} laden nach: in diesem Zug kein Schuss.`);
    if (!u.reload && u.view) BattleView.updateHp(u);
    const regen = (hasTrait(u, 'REGEN') ? TRAITS.regen : 0) + (bfx.regenPct || 0);
    if (regen && u.hp < stackCount(u) * u.def.hp) this.heal(u, Math.ceil(u.def.hp * n() * regen), 'zäh');
    // Damage and healing over time.
    for (const st of DOT) if (u.status[st]) {
      const v = u.status[st].value;
      Battle.log(`${u.def.name}: ${STATUS_NAMES[st].toLowerCase()} (−${v}).`, u.side === 'player' ? 'hit' : 'good');
      Battle.applyDamage(u, st === 'LEADERLESS' ? 2 * Math.max(1, stackCount(u)) : v, null, st === 'POISONED' ? 'POISON' : st === 'BURNING' ? 'FIRE' : 'REND');
      if (!u.alive || b.over) return true;
    }
    if (u.status.REGENERATION) this.heal(u, u.status.REGENERATION.value, 'Regeneration');
    // Auras of adjacent enemies (will-o'-wisps confuse).
    for (const e of Battle.alive(u.side === 'player' ? 'enemy' : 'player'))
      for (const [, a] of this.list(e, 'PASSIVE'))
        if (a.status === 'CONFUSED' && hexDistance(e.q, e.r, u.q, u.r) <= Math.max(1, a.area)) this.addStatus(u, 'CONFUSED', 1);
    // Own triggers at turn start.
    for (const [id, a] of this.list(u, 'ON_TURN_START')) {
      if (!this.floorOk(u, a)) continue;
      if (id === 'PeasantMob' || id === 'HoundPack') {
        if (Battle.alive(u.side).some(o => o !== u && hexDistance(o.q, o.r, u.q, u.r) === 1)) this.addStatus(u, 'ENHANCED', 1, 0, true);
        continue;
      }
      if (a.effect === 'HEAL') { this.heal(u, a.value * n(), a.name); continue; }
      if (a.effect === 'APPLY_STATUS') this.addStatus(u, a.status, a.duration, a.value * n(), true);
    }
    if (u.status.STUNNED) { Battle.log(`${u.def.name} ist betäubt und setzt aus.`, u.side === 'player' ? 'hit' : 'good'); BattleView.floatText(u, 'betäubt'); return true; }
    return false;
  },
  turnEnd(u) {
    for (const st of Object.keys(u.status || {})) if (--u.status[st].turns <= 0) delete u.status[st];
    if (u.view && u.alive) BattleView.updateHp(u);
  },
  heal(u, amount, why) {
    const efx = (game.battle && game.battle.efx) || {};
    if (u.side === 'enemy' && efx.healPct) amount *= 1 + efx.healPct;
    const cap = stackCount(u) * u.def.hp;
    const h = Math.max(0, Math.min(Math.round(amount), cap - u.hp));
    if (!h) return 0;
    u.hp += h; BattleView.updateHp(u); BattleView.floatText(u, '+' + h, true);
    Battle.log(`${u.def.name} heilt (+${h}${why ? ', ' + why : ''}).`, u.side === 'player' ? 'good' : 'hit');
    return h;
  },
  // After a hit: poison bites and treasure curses.
  afterHit(att, tgt, dmg) {
    if (!dmg) return;
    if (tgt.alive && att.def.curseOnHit && Math.random() < att.def.curseOnHit) { this.addStatus(tgt, 'CURSED', 2); Battle.log(`${tgt.def.name} ist verflucht (${att.def.name}).`, 'hit'); }
    if (tgt.alive) for (const [, a] of this.list(att, 'ON_DAMAGE_DEALT'))
      if (a.effect === 'APPLY_STATUS') { this.addStatus(tgt, a.status, a.duration, Math.max(1, Math.round(a.value * stackCount(att) * 0.5))); Battle.log(`${tgt.def.name} ist ${STATUS_NAMES[a.status].toLowerCase()} (${a.name}).`); }
    if (att.alive) for (const [, a] of this.list(tgt, 'ON_DAMAGE_TAKEN'))
      if (a.effect === 'APPLY_STATUS') { this.addStatus(att, a.status, a.duration); Battle.log(`${att.def.name} ist ${STATUS_NAMES[a.status].toLowerCase()} (${a.name}).`); }
  },
  // A stack would die: skeletons reassemble once (not after a blunt or holy death).
  beforeDeath(u, power) {
    if (u.reassembled || !this.list(u, 'ON_DEATH').some(([id]) => id === 'SkeletonReassemble') || power === 'BLUNT' || power === 'HOLY') return false;
    u.reassembled = true;
    const k = Math.max(1, Math.ceil(u.startCount / 4));
    u.hp = (k - 1) * u.def.hp + DATA.abilities.SkeletonReassemble.value;
    BattleView.updateHp(u); BattleView.floatText(u, 'setzt sich neu zusammen', true);
    Battle.log(`${k}× ${u.def.name} setzen sich wieder zusammen.`, u.side === 'player' ? 'good' : 'hit');
    return true;
  },
  afterDeath(u) {
    // Summoned creatures never summon again on death (a false light would otherwise rise forever).
    if (u.summoned) return;
    for (const [id] of this.list(u, 'ON_DEATH')) if (id === 'WispFalseLight') this.summon(u, id, game.battle.field.get(u.q, u.r), Math.max(1, Math.ceil(u.startCount / 4)));
  },
  // ---- active abilities ---------------------------------------------------
  blocker(u, id) {
    const a = DATA.abilities[id];
    if (u.hasAttacked) return 'Schon gehandelt';
    if (id === 'LichTrueName' && (u.cd[id] || 0) > 0) return 'In diesem Kampf schon gesprochen';
    if ((u.cd[id] || 0) > 0) return `Abklingzeit ${u.cd[id]}`;
    if ((u.energy || 0) < a.energy) return `Energie ${u.energy}/${a.energy}`;
    if (a.corpse && !this.corpseTiles(u, a).length) return 'Keine Leiche in Reichweite';
    if (a.target !== 'SELF' && a.target !== 'ALL_ALLIES' && a.target !== 'ALL_ENEMIES' && !this.validTiles(u, id).length) return 'Kein Ziel';
    return null;
  },
  actives(u) { return this.list(u, 'ACTIVE').filter(([id]) => id !== 'LichRetreat' && (id !== 'LichTrueName' || TrueName.complete())).concat(Fire.canIgnite(u) ? [['Ignite', Fire.def()]] : []); },      // fire.js: next to a flame anyone may set things alight
  corpseTiles(u, a) {
    const b = game.battle, f = b.field;
    return [...(b.corpses || new Map()).entries()].filter(([, c]) => c > 0).map(([i]) => f.tiles[i]).filter(t => t && hexDistance(u.q, u.r, t.q, t.r) <= Math.max(1, a.range));
  },
  validTiles(u, id) {
    const a = DATA.abilities[id], b = game.battle, f = b.field, from = f.get(u.q, u.r);
    if (a.corpse) return this.corpseTiles(u, a);
    if (a.effect === 'IGNITE') return Fire.targets(u);
    const inRange = t => { const d = hexDistance(from.q, from.r, t.q, t.r); return d >= (a.target === 'ALLY' ? 0 : 1) && d <= Math.max(1, a.range) && (d <= 1 || Combat.lineOfSight(f, from, t).clear); };
    if (a.target === 'ENEMY') return Battle.alive(u.side === 'player' ? 'enemy' : 'player').map(e => f.get(e.q, e.r)).filter(inRange);
    if (a.target === 'ALLY') return Battle.alive(u.side).map(e => f.get(e.q, e.r)).filter(inRange);
    if (a.target === 'GROUND') return f.tiles.filter(t => t && inRange(t) && (a.effect !== 'SUMMON' || (!t.unit && f.walkable(t))));
    return [from];
  },
  // Units hit by ability a cast by u at tile t.
  affected(u, a, t) {
    const b = game.battle, f = b.field;
    const foes = Battle.alive(u.side === 'player' ? 'enemy' : 'player'), friends = Battle.alive(u.side);
    const pool = ['ENEMY', 'ALL_ENEMIES'].includes(a.target) || (a.target === 'GROUND' && a.effect !== 'HEAL') ? foes : friends;
    if (a.target === 'SELF' && a.pattern === 'SINGLE_POINT') return [u];
    const c = ['SELF', 'ALL_ALLIES', 'ALL_ENEMIES'].includes(a.target) ? f.get(u.q, u.r) : t;
    if (a.pattern === 'SINGLE_POINT') return pool.filter(x => x.q === c.q && x.r === c.r);
    if (a.pattern === 'LINE') {
      const line = hexLine(u.q, u.r, c.q, c.r).slice(1, 1 + Math.max(1, a.area) + hexDistance(u.q, u.r, c.q, c.r));
      return pool.filter(x => line.some(([q, r]) => q === x.q && r === x.r));
    }
    if (a.pattern === 'CONE') return pool.filter(x => hexDistance(x.q, x.r, c.q, c.r) <= a.area && hexDistance(x.q, x.r, u.q, u.r) <= Math.max(1, a.range) + 1);
    return pool.filter(x => hexDistance(x.q, x.r, c.q, c.r) <= Math.max(1, a.area));   // RADIUS / RING
  },
  async use(u, id, t) {
    const b = game.battle, f = b.field, a = DATA.abilities[id], n = Math.max(1, stackCount(u));
    if (this.blocker(u, id)) return false;
    const bfx = (u.side === 'player' && b.fx) || {}, pw = 1 + (bfx.abilityPct || 0);
    u.energy -= a.energy; u.cd[id] = Math.max(1, a.cooldown + 1 - (a.cooldown > 0 ? bfx.cooldown || 0 : 0));      // +1: the cooldown counts from the next own turn
    u.hasAttacked = true;
    Battle.log(`${u.def.name}: ${a.name}.`, u.side === 'player' ? 'good' : 'hit');
    BattleView.floatText(u, a.name, true); Sfx.ability(); BattleView.castFlash(u, a.power);
    if (t && t !== f.get(u.q, u.r)) { const p = hexToWorld(t.q, t.r); BattleView.face(u, p.x, p.z); }
    await wait(0.25);
    if (id === 'LichTrueName') TrueName.spoken(b);
    if (a.effect === 'SUMMON') { this.summon(u, id, t, Math.max(1, a.value * (id === 'WodeWildHunt' ? 4 : 1) * (id === 'NecroRaiseDead' ? Math.min(4 * n, b.corpses.get(f.index(t)) || 1) : 1))); return true; }
    if (id === 'GhoulCorpseEater') { this.heal(u, a.value * n, a.name); b.corpses.set(f.index(t), Math.max(0, (b.corpses.get(f.index(t)) || 1) - n)); BattleView.syncCorpses(); return true; }
    if (a.effect === 'LURE') {
      const k = Alarm.lure(t || f.get(u.q, u.r), Math.max(1, a.area), a.name);
      Battle.log(k ? `${k} ${k === 1 ? 'Gruppe geht' : 'Gruppen gehen'} nachsehen.` : 'Niemand achtet darauf.', k ? 'good' : ''); return true;
    }
    if (a.effect === 'IGNITE') { Fire.ignite(Fire.pick(t, u), u); return true; }
    if (a.effect === 'FOG') { this.fog(t || f.get(u.q, u.r), Math.max(1, a.area), Math.max(1, a.duration)); return true; }
    if (a.effect === 'MODIFY_TERRAIN' && TERRAIN_FLOOR[id]) this.changeGround(t || f.get(u.q, u.r), Math.max(1, a.area), TERRAIN_FLOOR[id], Math.max(1, a.duration));
    const targets = this.affected(u, a, t);
    for (const x of targets) {
      if (!x.alive || b.over) continue;
      if (a.effect === 'DAMAGE' || (a.effect === 'MODIFY_TERRAIN' && a.value > 0 && a.power !== 'HEAL')) {
        const tt = f.get(x.q, x.r), from = f.get(u.q, u.r);
        const base = (id === 'LichSoulDrain' ? Math.max(a.value, Math.round(u.def.damage * 1.5)) : a.value * n) * pw;   // the drain grows with the Lich
        const dmg = Math.round(Combat.damage({ power: a.power, damage: base }, x.def, from.level, tt.level, false) * this.damageMul(u, x));
        Battle.log(`${a.name} trifft ${x.def.name}: ${dmg} Schaden.`, u.side === 'player' ? 'good' : 'hit');
        Battle.applyDamage(x, dmg, u, a.power);
        if (id === 'LichSoulDrain') this.heal(u, dmg, a.name);
        if (x.alive && a.status !== 'NONE') this.addStatus(x, a.status, a.duration);
      } else if (a.effect === 'HEAL') this.heal(x, a.value * n * pw, a.name);
      else if (a.effect === 'APPLY_STATUS' || a.effect === 'STUN') this.addStatus(x, a.effect === 'STUN' ? 'STUNNED' : a.status, a.duration, a.status === 'SHIELDED' ? a.value * n : Math.max(1, Math.round(a.value * n * 0.5)));
      else if (a.effect === 'MODIFY_TERRAIN' && x.def.flying) Battle.log(`${x.def.name} fliegt darüber hinweg.`);
      else if (a.effect === 'MODIFY_TERRAIN') this.addStatus(x, a.status !== 'NONE' ? a.status : (a.power === 'HOLY' ? 'BURNING' : 'SLOWED'), Math.max(1, a.duration), Math.max(1, a.value * n));
      else if (a.effect === 'TELEPORT') Battle.retreat();
    }
    if (!targets.length) Battle.log('… ohne Wirkung.');
    return true;
  },
  // Grave fog: whoever stands in it is seen only from the next tile; shots into it are halved.
  fog(center, radius, rounds) {
    const b = game.battle, f = b.field;
    for (const t of f.tilesWithin(center.q, center.r, radius)) b.fog.set(f.index(t), Math.max(rounds, b.fog.get(f.index(t)) || 0));
    Battle.log(`Grabesnebel legt sich über ${b.fog.size} Felder (${rounds} Runden).`, 'good');
    Battle.refreshCones();
  },
  changeGround(center, radius, floor, rounds) {
    const b = game.battle, f = b.field, tiles = [];
    for (const t of f.tilesWithin(center.q, center.r, radius)) {
      if (f.isWater(t) || t.building !== null || DATA.floorTypes[t.floor].moveCost === null) continue;
      tiles.push({ t, old: t.floor }); t.floor = floor;
    }
    if (!tiles.length) return;
    (b.terrainMods = b.terrainMods || []).push({ tiles, rounds });
    game.view.tiles.rebuild();
    Battle.log(`Der Boden wird zu ${DATA.floorTypes[floor].name} (${rounds} ${rounds === 1 ? 'Runde' : 'Runden'}).`);
  },
  // Called every round: terrain changes wear off.
  roundEnd() {
    const b = game.battle;
    if (b.fog && b.fog.size) { for (const [k, v] of [...b.fog]) if (v <= 1) b.fog.delete(k); else b.fog.set(k, v - 1); if (!b.fog.size) Battle.log('Der Grabesnebel verzieht sich.'); Battle.refreshCones(); }
    if (!b.terrainMods || !b.terrainMods.length) return;
    let changed = false;
    for (const m of b.terrainMods) if (--m.rounds <= 0) { for (const { t, old } of m.tiles) t.floor = old; changed = true; }
    b.terrainMods = b.terrainMods.filter(m => m.rounds > 0);
    if (changed) { game.view.tiles.rebuild(); Battle.log('Der Boden wird wieder, wie er war.'); }
  },
  summon(u, id, t, count) {
    const b = game.battle, f = b.field, type = SUMMON_TYPE[id];
    if (!type || !DATA.units[type]) return;
    let tile = t && !t.unit && f.walkable(t) ? t : null;
    if (!tile) tile = f.tilesWithin(t ? t.q : u.q, t ? t.r : u.r, 2).find(x => !x.unit && f.walkable(x) && !f.isWater(x));
    if (!tile) { Battle.log('Kein Platz für die Gerufenen.'); return; }
    const s = Battle.makeStack(type, u.side, u.faction, Array(count).fill(DATA.units[type].hp));
    Abilities.init(s);
    s.summoned = true;
    s.nextTick = (b.lastTick || 0) + turnTicks(s.def);
    b.units.push(s); Battle.putUnit(s, tile);
    BattleView.createUnit(s); game.tokensShown = null;
    if (t && b.corpses) b.corpses.delete(f.index(t));
    BattleView.syncCorpses();
    Battle.log(`${count}× ${s.def.name} ${count > 1 ? 'erheben sich' : 'erhebt sich'}.`, u.side === 'player' ? 'good' : 'hit');
    UI.updateBattle();
  },
  // ---- enemy use ------------------------------------------------------------
  async aiUse(u) {
    const b = game.battle;
    let best = null;
    const foes = Battle.alive(u.side === 'player' ? 'enemy' : 'player');
    const near = foes.some(e => hexDistance(e.q, e.r, u.q, u.r) <= 5);
    for (const [id, a] of this.actives(u)) {
      if (this.blocker(u, id) || a.effect === 'LURE' || a.effect === 'FOG') continue;
      for (const t of this.validTiles(u, id)) {
        const hit = a.effect === 'SUMMON' ? [] : this.affected(u, a, t);
        let score = 0;
        if (a.effect === 'DAMAGE') score = hit.reduce((s, x) => s + a.value * stackCount(u) + (x.type === 'lich' ? 10 : 0), 0) * 0.8;
        else if (a.effect === 'HEAL') score = hit.reduce((s, x) => s + Math.min(a.value * stackCount(u), stackCount(x) * x.def.hp - x.hp), 0);
        else if (a.effect === 'SUMMON') score = near ? 25 : 0;
        else if (['ALLY', 'ALL_ALLIES', 'SELF'].includes(a.target)) score = near ? hit.filter(x => !(x.status || {})[a.status]).length * 12 : 0;
        else score = hit.filter(x => !(x.status || {})[a.status]).length * 14;
        if (score > (best ? best.score : 10)) best = { id, t, score };
        if (['SELF', 'ALL_ALLIES', 'ALL_ENEMIES'].includes(a.target)) break;
      }
    }
    if (!best) return false;
    // Compare with a normal attack from here.
    const f = b.field, here = f.get(u.q, u.r);
    const normal = Math.max(0, ...foes.filter(p => Combat.canAttack(f, u, here, p).ok).map(p => Combat.expected(f, u, here, p, false)));
    if (DATA.abilities[best.id].effect === 'DAMAGE' && best.score < normal) return false;
    await this.use(u, best.id, best.t);
    return true;
  },
  statusHtml(u) {
    if (u.view) BattleView.updateHp(u);
    const s = Object.entries(u.status || {});
    return s.length ? s.map(([k, v]) => `<span title="${STATUS_TIPS[k]}">${STATUS_NAMES[k]} (${v.turns})</span>`).join(', ') : '';
  }
};

