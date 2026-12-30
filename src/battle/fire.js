// =============================================================================
// Fire on the battlefield (Kevin, 30.12.2026): whoever of the undead stands next to a flame – a torch at a door,
// a torch a guard dropped, something already burning – can set things beside him alight (ability "Anzünden",
// uses the attack): hay, wood piles, carts, beehives, timber houses, and on the edges between tiles wattle fences,
// barrels, crates, carts, pyres and palisades. Fire hurts whoever stands in or next to it, jumps to burnable
// things next door (more readily with the wind), lights the night, its smoke blocks sight, guards who see it come
// to look. The living never stay in the fire: whoever can strike from outside it does so, the others flee.
// Burnt things fall to ash and free their tiles; a burnt house stays open (roof gone); a burnt fence or palisade
// leaves a gap. Pictures in fire_view.js.
// =============================================================================
const FIRE = {
  things: { heuhaufen: { rounds: 2, catch: 0.6 }, holzstapel: { rounds: 3, catch: 0.45 }, karren: { rounds: 3, catch: 0.35 }, bienenkoerbe: { rounds: 2, catch: 0.5 } },
  house: { floor: 'WOOD_FLOOR', rounds: 4, catch: 0.3 },          // timber houses (hut, house, longhouse, barn, inn, granary)
  covers: { k_flechtzaun: { rounds: 2, catch: 0.5 }, k_faesser: { rounds: 2, catch: 0.4 }, k_kisten: { rounds: 2, catch: 0.45 }, k_karren2: { rounds: 3, catch: 0.35 }, k_scheiterhaufen: { rounds: 3, catch: 0.6 } },
  palisade: { rounds: 3, catch: 0.35 },
  wind: { down: 1.6, side: 1, up: 0.5 },
  hurt: { inside: 8, beside: 3 },        // damage per creature and round (FIRE against the armour), at most half a creature's life
  lure: 6                                 // guards within this many tiles come to look
};
const IGNITE = { name: 'Anzünden', trigger: 'ACTIVE', target: 'GROUND', pattern: 'SINGLE_POINT', area: 0, range: 1, effect: 'IGNITE', power: 'FIRE', value: 0, status: 'NONE',
  duration: 0, energy: 0, cooldown: 0, corpse: false, floors: [], desc: 'Setzt Heu, Holz, Karren, Bienenkörbe, ein Fachwerkhaus, einen Zaun, Fässer oder eine Palisade neben dir in Brand. Nur neben einer Flamme: Fackel, fallengelassene Fackel oder ein Brand.' };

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
  // What burns on edge d of tile t: a wooden cover (fence, barrels, crates, cart, pyre) or a palisade.
  edge(t, d) {
    const f = game.battle && game.battle.field, n = f && f.neighborTile(t, d); if (!n) return null;
    const info = f.edgeInfoOf(t, d), key = 'e' + f.edgeKey(t, d);
    if (t.edges[d] === 'COVER' && t.building === null && n.building === null) {
      const [a, da] = f.index(t) < f.index(n) ? [t, d] : [n, opposite(d)], F = FIRE.covers[BattleView.coverKind(a, da)];
      return F ? { key, kind: 'edge', ref: { t, d, name: 'die Deckung' }, tiles: [t, n], rounds: F.rounds, catch: F.catch } : null;
    }
    if (info && info.kind === 'palisade') return { key, kind: 'palisade', ref: { t, d, name: 'die Palisade' }, tiles: [t, n], rounds: FIRE.palisade.rounds, catch: FIRE.palisade.catch };
    return null;
  },
  // Everything burnable on tile t and on its six edges.
  around(t) { const out = [], x = this.thing(t); if (x) out.push(x); for (let d = 0; d < 6; d++) { const e = this.edge(t, d); if (e) out.push(e); } return out; },
  fresh(x) { const b = this.state(); return !!x && !b.fire.has(x.key) && !b.burnt.has(x.key); },
  burning(t) { const b = game.battle; if (!b || !b.fire || !t) return false; const x = this.thing(t); return !!x && b.fire.has(x.key); },
  smoky(t) { return this.burning(t); },
  // Tiles where the heat hurts: a thing's tiles and the ring around them; the two tiles beside a burning edge.
  zone(e) { const f = game.battle.field, s = new Set(); for (const t of e.tiles) { s.add(f.index(t)); if (e.kind === 'prop' || e.kind === 'house') for (const n of f.tilesWithin(t.q, t.r, 1)) s.add(f.index(n)); } return s; },
  near(q, r) {
    const b = game.battle; if (!b || !b.fire || !b.fire.size) return false; const t = b.field.get(q, r); if (!t) return false;
    const i = b.field.index(t); for (const e of b.fire.values()) if (e.zone.has(i)) return true;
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
  // Tiles u may click to set something alight (empty if he may not): burnable things beside him, and across his own edges.
  targets(u) {
    const b = game.battle; if (!b || u.side !== 'player' || !u.alive || u.def.spectral || b.auto) return [];
    if (!this.sources(b).some(s => hexDistance(u.q, u.r, s.q, s.r) <= 1)) return [];
    const f = b.field, here = f.get(u.q, u.r), out = new Set();
    for (const t of f.tilesWithin(u.q, u.r, 1)) if (this.fresh(this.thing(t))) out.add(t);
    for (let d = 0; d < 6; d++) { const n = f.neighborTile(here, d); if (n && this.fresh(this.edge(here, d))) out.add(n); }
    return [...out];
  },
  canIgnite(u) { return this.targets(u).length > 0; },
  // What clicking tile t sets alight for u: the thing on it, else the edge between u and t.
  pick(t, u) {
    const x = this.thing(t); if (this.fresh(x)) return x;
    const f = game.battle.field, here = u && f.get(u.q, u.r); if (!here) return null;
    for (let d = 0; d < 6; d++) if (f.neighborTile(here, d) === t) { const e = this.edge(here, d); return this.fresh(e) ? e : null; }
    return null;
  },
  // Start a fire: x from pick/thing/edge, by `who` (null: it spread).
  ignite(x, who) {
    const b = this.state(); if (!this.fresh(x)) return false;
    const e = { key: x.key, kind: x.kind, ref: x.ref, tiles: x.tiles, left: x.rounds, total: x.rounds, catch: x.catch, from: who ? { q: who.q, r: who.r } : { q: x.tiles[0].q, r: x.tiles[0].r } };
    e.zone = this.zone(e); b.fire.set(x.key, e);
    const name = x.kind === 'house' ? DATA.buildings[x.ref.key].name : x.ref.name;
    Battle.log(who ? `${who.def.name} steckt ${name === 'Heuhaufen' ? 'einen Heuhaufen' : name} in Brand.` : `Das Feuer springt über: ${name} brennt.`, 'good');
    const k = Alarm.lure(x.tiles[0], FIRE.lure, 'Feuer');
    if (k) Battle.log(`${k} ${k === 1 ? 'Wache sieht' : 'Wachen sehen'} das Feuer und ${k === 1 ? 'kommt' : 'kommen'} nachsehen.`, 'good');
    FireView.start(e); Battle.refreshCones();
    return true;
  },
  // Once per round: burn, hurt, spread, go out.
  roundEnd() {
    const b = game.battle; if (!b || !b.fire || !b.fire.size) return;
    this.hurt(b); if (b.over) return;
    const spread = new Map(), f = b.field;
    for (const e of b.fire.values()) for (const t of e.tiles) for (const n of f.tilesWithin(t.q, t.r, 1)) for (const x of this.around(n)) {
      if (!this.fresh(x) || spread.has(x.key)) continue;
      const a = hexToWorld(t.q, t.r), c = hexToWorld(x.tiles[0].q, x.tiles[0].r), dir = vectorToDirection(c.x - a.x, c.z - a.z);
      const diff = Math.min((dir - b.wind + 6) % 6, (b.wind - dir + 6) % 6), W = FIRE.wind, mul = diff <= 1 ? W.down : diff >= 3 ? W.up : W.side;
      spread.set(x.key, Math.random() < x.catch * mul ? x : null);
    }
    for (const e of [...b.fire.values()]) if (--e.left <= 0) this.burnOut(b, e);
    for (const x of spread.values()) if (x) this.ignite(x, null);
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
    b.fire.delete(e.key); b.burnt.add(e.key); const f = b.field;
    if (e.kind === 'prop') { for (const t of e.tiles) { t.solid = false; t.low = false; t.prop = null; } Battle.log(`${e.ref.name} ist verbrannt.`); }
    else if (e.kind === 'house') { e.ref.broken = true; Battle.log(`${DATA.buildings[e.ref.key].name} ist ausgebrannt.`); }
    else {      // a fence or palisade: a gap
      if (e.kind === 'palisade') f.breach(e.ref.t, e.ref.d); else f.setEdge(e.ref.t, e.ref.d, 'OPEN');
      game.view.tiles.rebuild(); BattleView.rebuildEdges(f);
      Battle.log(e.kind === 'palisade' ? 'Die Palisade ist durchgebrannt – eine Lücke!' : 'Die Deckung ist verbrannt.');
    }
    FireView.stop(e);
  },
  // The living never stay in the fire (Kevin, 30.12.2026): whoever can strike from a tile outside it stays in the
  // fight (EnemyAI then only chooses such tiles), the others flee out of it. Returns true if u fled.
  async flee(u, reach) {
    const b = game.battle; if (u.side !== 'enemy' || u.def.flying || !b.fire || !b.fire.size || !this.near(u.q, u.r)) return false;
    const f = b.field, cool = reach.tiles.filter(t => !t.unit && !this.near(t.q, t.r));
    if (cool.some(t => Battle.alive('player').some(p => Combat.canAttack(f, u, t, p).ok))) return false;
    const far = t => { let d = 99; for (const e of b.fire.values()) for (const x of e.tiles) d = Math.min(d, hexDistance(t.q, t.r, x.q, x.r)); return d; };
    const best = cool.sort((a, c) => far(c) - far(a) || hexDistance(u.q, u.r, a.q, a.r) - hexDistance(u.q, u.r, c.q, c.r))[0];
    if (!best) return false;
    Battle.log(`${u.def.name} fliehen vor dem Feuer.`, 'good');
    await Battle.moveAlong(u, Pathfinding.path(f, reach, best)); return true;
  }
};
