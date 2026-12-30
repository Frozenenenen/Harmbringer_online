// =============================================================================
// Fire on the battlefield (Kevin, 30.12.2026): whoever of the undead stands next to a flame – a torch at a door,
// a torch a guard dropped, something already burning – can set hay, wood piles, carts, beehives or a timber
// house beside him alight (ability "Anzünden", uses the attack). Fire hurts whoever stands in or next to it,
// jumps to burnable things next door (more readily with the wind), lights the night, its smoke blocks sight,
// guards who see it come to look, and the weak among the living flee from it. Burnt things fall to ash and
// free their tiles; a burnt house stays open (roof gone). Pictures in fire_view.js.
// =============================================================================
const FIRE = {
  things: { heuhaufen: { rounds: 2, catch: 0.6 }, holzstapel: { rounds: 3, catch: 0.45 }, karren: { rounds: 3, catch: 0.35 }, bienenkoerbe: { rounds: 2, catch: 0.5 } },
  house: { floor: 'WOOD_FLOOR', rounds: 4, catch: 0.3 },          // timber houses (hut, house, longhouse, barn, inn, granary)
  wind: { down: 1.6, side: 1, up: 0.5 },
  hurt: { inside: 8, beside: 3 },        // damage per creature and round (FIRE against the armour), at most half a creature's life
  lure: 6                                 // guards within this many tiles come to look
};
const IGNITE = { name: 'Anzünden', trigger: 'ACTIVE', target: 'GROUND', pattern: 'SINGLE_POINT', area: 0, range: 1, effect: 'IGNITE', power: 'FIRE', value: 0, status: 'NONE',
  duration: 0, energy: 0, cooldown: 0, corpse: false, floors: [], desc: 'Setzt Heu, Holz, Karren, Bienenkörbe oder ein Fachwerkhaus neben dir in Brand. Nur neben einer Flamme: Fackel, fallengelassene Fackel oder ein Brand.' };

const Fire = {
  def() { if (!DATA.abilities.Ignite) DATA.abilities.Ignite = IGNITE; return DATA.abilities.Ignite; },
  state(b = game.battle) { if (!b.fire) { b.fire = new Map(); b.burnt = new Set(); } return b; },
  // What burns on tile t: { key, kind: 'prop'|'house', ref, tiles, rounds, catch } or null.
  thing(t) {
    const b = game.battle, f = b && b.field; if (!t || !f) return null;
    if (t.prop && FIRE.things[t.prop.kind]) { const F = FIRE.things[t.prop.kind]; return { key: 'p' + f.props.indexOf(t.prop), kind: 'prop', ref: t.prop, tiles: t.prop.tiles, rounds: F.rounds, catch: F.catch }; }
    if (t.building !== null && t.building !== undefined) {
      const B = f.buildings[t.building], K = B && DATA.buildings[B.key]; if (!B || !B.tiles || !K || K.floor !== FIRE.house.floor) return null;      // towers and walls have no entry
      return { key: 'h' + t.building, kind: 'house', ref: B, tiles: B.tiles, rounds: FIRE.house.rounds, catch: FIRE.house.catch };
    }
    return null;
  },
  burning(t) { const b = game.battle; if (!b || !b.fire || !t) return false; const x = this.thing(t); return !!x && b.fire.has(x.key); },
  smoky(t) { return this.burning(t); },
  // Within one tile of a fire (for damage, fleeing and keeping away).
  near(q, r) {
    const b = game.battle; if (!b || !b.fire || !b.fire.size) return false;
    for (const e of b.fire.values()) for (const t of e.tiles) if (hexDistance(q, r, t.q, t.r) <= 1) return true;
    return false;
  },
  // Flames one may light from: torches at doors and gates (while they burn), dropped torches, fires.
  sources(b) {
    const out = [], f = b.field;
    if (!b.torchHexes) b.torchHexes = Torches.places(f).map(p => { const [q, r] = worldToHex(p.x, p.z); return { q, r }; });
    if (b.time === 0 || b.time === 3) out.push(...b.torchHexes);
    for (const d of b.torchesDown || []) out.push(d);
    for (const e of (b.fire || new Map()).values()) out.push(...e.tiles);
    return out;
  },
  // Tiles u may set alight now (empty if he may not).
  targets(u) {
    const b = game.battle; if (!b || u.side !== 'player' || !u.alive || u.def.spectral || b.auto) return [];
    if (!this.sources(b).some(s => hexDistance(u.q, u.r, s.q, s.r) <= 1)) return [];
    this.state(b); const f = b.field, out = [];
    for (const t of f.tilesWithin(u.q, u.r, 1)) { const x = this.thing(t); if (x && !b.fire.has(x.key) && !b.burnt.has(x.key)) out.push(t); }
    return out;
  },
  canIgnite(u) { return this.targets(u).length > 0; },
  // Start a fire at tile t (by `who`, or spread from another fire).
  ignite(t, who) {
    const b = this.state(), x = this.thing(t); if (!x || b.fire.has(x.key) || b.burnt.has(x.key)) return false;
    b.fire.set(x.key, { key: x.key, kind: x.kind, ref: x.ref, tiles: x.tiles, left: x.rounds, total: x.rounds, catch: x.catch, from: { q: t.q, r: t.r } });
    const name = x.kind === 'house' ? DATA.buildings[x.ref.key].name : x.ref.name;
    Battle.log(who ? `${who.def.name} steckt ${name === 'Heuhaufen' ? 'einen Heuhaufen' : name} in Brand.` : `Das Feuer springt über: ${name} brennt.`, 'good');
    const k = Alarm.lure(t, FIRE.lure, 'Feuer');
    if (k) Battle.log(`${k} ${k === 1 ? 'Wache sieht' : 'Wachen sehen'} das Feuer und ${k === 1 ? 'kommt' : 'kommen'} nachsehen.`, 'good');
    FireView.start(b.fire.get(x.key)); Battle.refreshCones();
    return true;
  },
  // Once per round: burn, hurt, spread, go out.
  roundEnd() {
    const b = game.battle; if (!b || !b.fire || !b.fire.size) return;
    this.hurt(b); if (b.over) return;
    const spread = [];
    for (const e of b.fire.values()) for (const t of e.tiles) for (const n of b.field.tilesWithin(t.q, t.r, 1)) {
      const x = this.thing(n); if (!x || b.fire.has(x.key) || b.burnt.has(x.key) || spread.some(s => s.key === x.key)) continue;
      const a = hexToWorld(t.q, t.r), c = hexToWorld(n.q, n.r), dir = vectorToDirection(c.x - a.x, c.z - a.z);
      const diff = Math.min((dir - b.wind + 6) % 6, (b.wind - dir + 6) % 6), W = FIRE.wind, mul = diff <= 1 ? W.down : diff >= 3 ? W.up : W.side;
      if (Math.random() < x.catch * mul) spread.push({ key: x.key, t: n });
    }
    for (const e of [...b.fire.values()]) if (--e.left <= 0) this.burnOut(b, e);
    for (const s of spread) this.ignite(s.t, null);
    Battle.refreshCones();
  },
  hurt(b) {
    const H = FIRE.hurt;
    for (const u of b.units) {
      if (!u.alive || u.def.flying) continue;
      const t = b.field.get(u.q, u.r), inside = this.burning(t); if (!inside && !this.near(u.q, u.r)) continue;
      const per = Math.min(inside ? H.inside : H.beside, Math.ceil(u.def.hp / 2));
      const dmg = Math.round(Combat.damage({ power: 'FIRE', damage: per * Math.max(1, stackCount(u)) }, u.def, 0, 0, false));
      if (dmg <= 0) continue;
      Battle.log(`${u.def.name} ${inside ? 'stehen im Feuer' : 'versengen sich am Feuer'}: ${dmg} Schaden.`, u.side === 'player' ? 'hit' : 'good');
      Battle.applyDamage(u, dmg, null, 'FIRE');
      if (b.over) return;
    }
  },
  burnOut(b, e) {
    b.fire.delete(e.key); b.burnt.add(e.key);
    if (e.kind === 'prop') { for (const t of e.tiles) { t.solid = false; t.low = false; t.prop = null; } Battle.log(`${e.ref.name} ist verbrannt.`); }
    else { e.ref.broken = true; Battle.log(`${DATA.buildings[e.ref.key].name} ist ausgebrannt.`); }
    FireView.stop(e);
  },
  // The living keep away from fire; the weak (cannon fodder) next to it flee first. Returns true if u fled.
  async flee(u, reach) {
    if (u.side !== 'enemy' || u.def.rank !== 'CANNON_FODDER' || !this.near(u.q, u.r)) return false;
    const far = t => { let d = 99; for (const e of game.battle.fire.values()) for (const x of e.tiles) d = Math.min(d, hexDistance(t.q, t.r, x.q, x.r)); return d; };
    const best = reach.tiles.filter(t => !t.unit && far(t) >= 2).sort((a, c) => far(c) - far(a) || hexDistance(u.q, u.r, a.q, a.r) - hexDistance(u.q, u.r, c.q, c.r))[0];
    if (!best) return false;
    Battle.log(`${u.def.name} fliehen vor dem Feuer.`, 'good');
    await Battle.moveAlong(u, Pathfinding.path(game.battle.field, reach, best)); return true;
  }
};
