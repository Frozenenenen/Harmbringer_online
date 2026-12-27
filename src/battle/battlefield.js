// Groups individual units [{type, hp}] by type in order of first appearance -> [{type, hps: [...]}].
function groupByType(list) {
  const out = new Map();
  for (const a of list) { if (!out.has(a.type)) out.set(a.type, []); out.get(a.type).push(a.hp); }
  return [...out].map(([type, hps]) => ({ type, hps }));
}

const APPROACH = { small: 30, large: 40, margin: 2 };   // field size incl. approach zone; distance kept from the guards' sight
// Slowing ground: on the world map its patches are as large as a whole battlefield. In battle only
// small islands of it stay (value noise above `keep`, patches of about `cell` tiles), the rest becomes firm.
const SLOW_GROUND = { cell: 3.5, keep: 0.72,
  firm: { SAND: 'DRY_EARTH', WET_EARTH: 'GRASS_SHORT', MUD: 'GRASS_TALL', BOG: 'GRASS_TALL', SWAMP: 'GRASS_TALL', RAW_STONE: 'GRAVEL' },
  floor(key, q, r) { const f = this.firm[key]; return f && valueNoise(q, r, this.cell, 11) < this.keep ? f : key; } };
class Battlefield {
  constructor(node) {
    this.node = node;
    // The settlement is laid out for `core`; around it lies open land to sneak up through.
    this.core = node.size;
    this.size = node.encounter ? node.size : Math.max(node.size, node.size <= 16 ? APPROACH.small : APPROACH.large);
    this.cq = node.q; this.cr = node.r;
    this.q0 = node.q - this.size / 2;
    this.r0 = node.r - this.size / 2;
    this.seed = stringSeed(node.id);
    this.rng = makeRng(this.seed);
    this.tiles = new Array(this.size * this.size);
    this.buildings = [];
    const w = game.world;
    for (let j = 0; j < this.size; j++) for (let i = 0; i < this.size; i++) {
      const q = this.q0 + i, r = this.r0 + j;
      const y = w.heightAt(q, r);
      this.tiles[j * this.size + i] = inMap(q, r)
        ? { q, r, floor: SLOW_GROUND.floor(w.floorKeyAt(q, r), q, r), y, level: Math.round(y), edges: ['OPEN','OPEN','OPEN','OPEN','OPEN','OPEN'], unit: null, building: null }
        : null;   // field corner outside the map (does not happen with the given nodes)
    }
    this.drain();
    this.build();
  }
  get(q, r) {
    const i = q - this.q0, j = r - this.r0;
    if (i < 0 || j < 0 || i >= this.size || j >= this.size) return null;
    return this.tiles[j * this.size + i];
  }
  contains(q, r) { return !!this.get(q, r); }
  index(t) { return (t.r - this.r0) * this.size + (t.q - this.q0); }
  neighborTile(t, d) { const [nq, nr] = neighbor(t.q, t.r, d); return this.get(nq, nr); }
  isWater(t) { return !!DATA.floorTypes[t.floor].water; }
  walkable(t) { return !t.solid && DATA.floorTypes[t.floor].moveCost !== null; }
  tilesWithin(q, r, rad) {
    const out = [];
    for (const t of this.tiles) if (t && hexDistance(q, r, t.q, t.r) <= rad) out.push(t);
    return out;
  }
  edgeKey(t, d) { const n = this.neighborTile(t, d), a = this.index(t), b = n ? this.index(n) : -1 - d; return a < b ? `${a}|${b}` : `${b}|${a}`; }
  // Marks a wall edge as breakable (kind from SIEGE_EDGES); null removes the entry.
  setEdgeInfo(t, d, kind) {
    this.edgeInfo = this.edgeInfo || new Map();
    if (!kind) { this.edgeInfo.delete(this.edgeKey(t, d)); return; }
    this.edgeInfo.set(this.edgeKey(t, d), { kind, hp: SIEGE_EDGES[kind].hp, max: SIEGE_EDGES[kind].hp, t, d });
  }
  edgeInfoOf(t, d) { return this.edgeInfo ? this.edgeInfo.get(this.edgeKey(t, d)) : undefined; }
  // Sets an edge on both sides (the tile and its neighbor across edge d).
  setEdge(t, d, type) {
    t.edges[d] = type;
    const n = this.neighborTile(t, d);
    if (n) n.edges[opposite(d)] = type;
  }
  randomTileWithin(rad) {
    for (let k = 0; k < 50; k++) {
      const q = this.cq + Math.round((this.rng() * 2 - 1) * rad), r = this.cr + Math.round((this.rng() * 2 - 1) * rad);
      const t = this.get(q, r);
      if (t && hexDistance(q, r, this.cq, this.cr) <= rad) return t;
    }
    return this.get(this.cq, this.cr);
  }

  build() {
    const type = this.node.type, size = this.core;
    const set = DATA.buildingSets[type];
    if (type === 'WORLDLY') {
      for (const t of this.tilesWithin(this.cq, this.cr, 3)) if (!this.isWater(t)) t.floor = 'COBBLESTONE';
      if (size >= set.cityWallMinSize) this.placeCityWall(set.cityWallRadius, set.gates);
      else if (set.palisadeRadius && size >= 16) this.placePalisade(set.palisadeRadius, set.palisadeGaps);
    }
    if (set) {
      const count = set.count ?? set.countPer16 * size / 16;
      const fences = set.fences ?? set.fencesPer16 * size / 16;
      this.placeBuildings(set, count, Math.floor(size / 3));
      if (type === 'CHRISTIAN') this.consecrate(set); else if (Affliction.on('hallowed')) this.hallow();
      this.placeFences(fences);
    }
    if (type === 'MYTHIC') {
      if (this.node.id === 'teufelsmoor')
        for (const t of this.tilesWithin(this.cq, this.cr, 4)) if (!this.isWater(t)) t.floor = 'BOG';
      for (const t of this.tilesWithin(this.cq, this.cr, 2)) if (!this.isWater(t)) t.floor = 'PAGAN_GROUND';
      // Hünensteine: 6-10 single cover edges near the center.
      const stones = 6 + Math.floor(this.rng() * 5);
      let placed = 0;
      for (let k = 0; k < 80 && placed < stones; k++) {
        const t = this.randomTileWithin(4), d = Math.floor(this.rng() * 6), n = this.neighborTile(t, d);
        if (!n || t.edges[d] !== 'OPEN' || this.isWater(t)) continue;
        this.setEdge(t, d, 'COVER');
        placed++;
      }
    }
    // Rungholt is fought at low tide: the sea becomes tidal flats and tideways (slow, but walkable).
    if (this.node.id === 'rungholt' || (this.node.type === 'MYTHIC' && this.node.faction === 'WATTENMEER' && this.node.id !== 'vineta'))
      for (const t of this.tiles) if (t && t.floor === 'DEEP_WATER') { const x = this.rng(); t.floor = x < 0.88 ? 'WATT' : x < 0.95 ? 'MUD' : 'SHALLOW_WATER'; }
    this.connectLand();
  }
  // Marsh towns lie just below sea level and would stand in shallow water: behind the dikes the land is dry.
  // Water stays along the open sea (next to deep water) and as small ponds; mythic places get tidal flats.
  drain() {
    const deep = t => t && t.floor === 'DEEP_WATER', out = [];
    for (const t of this.tiles) {
      if (!t || t.floor !== 'SHALLOW_WATER' || valueNoise(t.q, t.r, SLOW_GROUND.cell, 12) >= SLOW_GROUND.keep) continue;
      if (![0, 1, 2, 3, 4, 5].some(d => deep(this.neighborTile(t, d)))) out.push(t);
    }
    for (const t of out) { t.floor = this.node.type === 'MYTHIC' ? 'WATT' : 'GRASS_SHORT'; t.y = Math.max(t.y, HEX.waterLevel + 0.25); t.level = Math.round(t.y); }
  }
  // Every piece of walkable ground must be reachable: separate islands get fords (shallow water)
  // along the shortest way through deep water to the largest piece.
  connectLand() {
    const N = this.tiles.length, comp = new Int32Array(N).fill(-1), sizes = [];
    const ok = t => t && this.walkable(t);
    for (let i = 0; i < N; i++) {
      if (comp[i] >= 0 || !ok(this.tiles[i])) continue;
      const id = sizes.length, st = [i]; comp[i] = id; let n = 0;
      while (st.length) { const k = st.pop(); n++; const t = this.tiles[k];
        for (let d = 0; d < 6; d++) { const m = this.neighborTile(t, d); if (!ok(m)) continue; const j = this.index(m); if (comp[j] < 0) { comp[j] = id; st.push(j); } } }
      sizes.push(n);
    }
    if (sizes.length < 2) return;
    const main = sizes.indexOf(Math.max(...sizes)), joined = new Set([main]);
    for (let round = 0; round < 40 && joined.size < sizes.length; round++) {
      // Multi-source BFS from the joined land through deep water to the next unjoined piece.
      const prev = new Int32Array(N).fill(-2), q = [];
      for (let i = 0; i < N; i++) if (joined.has(comp[i])) { prev[i] = -1; q.push(i); }
      let hit = -1;
      for (let h = 0; h < q.length && hit < 0; h++) {
        const t = this.tiles[q[h]];
        for (let d = 0; d < 6; d++) {
          const m = this.neighborTile(t, d); if (!m) continue; const j = this.index(m);
          if (prev[j] !== -2) continue;
          if (ok(m) && !joined.has(comp[j])) { prev[j] = q[h]; hit = j; break; }
          if (!ok(m)) { prev[j] = q[h]; q.push(j); }
        }
      }
      if (hit < 0) break;
      for (let k = prev[hit]; k >= 0 && prev[k] !== -1; k = prev[k]) { this.tiles[k].floor = 'SHALLOW_WATER'; comp[k] = main; }
      const c = comp[hit];
      for (let i = 0; i < N; i++) if (comp[i] === c) comp[i] = main;
      joined.add(c);
    }
  }

  // Weighted pick from a [key, weight] list.
  pickWeighted(mix) {
    const sum = mix.reduce((s, e) => s + e[1], 0);
    let x = this.rng() * sum;
    for (const [k, w] of mix) { x -= w; if (x < 0) return k; }
    return mix[mix.length - 1][0];
  }

  // Tiles of a building template at an anchor, rotated by rot * 60 degrees (null if off the field).
  shapeTiles(tpl, anchor, rot) {
    const out = [];
    for (const path of tpl.tiles) {
      let q = anchor.q, r = anchor.r;
      for (const d of path) [q, r] = neighbor(q, r, (d + rot) % 6);
      const t = this.get(q, r);
      if (!t || out.includes(t)) return null;
      out.push(t);
    }
    return out;
  }

  // Tries to place one building of the given template. Returns true on success.
  tryBuilding(key, radius) {
    const tpl = DATA.buildings[key];
    const anchor = this.randomTileWithin(radius), rot = Math.floor(this.rng() * 6);
    const parts = this.shapeTiles(tpl, anchor, rot);
    if (!parts) return false;
    if (parts.some(t => t.building !== null || this.isWater(t) || t.walkway || t.stair)) return false;
    const levels = parts.map(t => t.level);
    if (Math.max(...levels) - Math.min(...levels) >= 2) return false;
    // Must not touch another building, and no wall (e.g. the city wall) may run through it.
    for (const t of parts) for (let e = 0; e < 6; e++) {
      const n = this.neighborTile(t, e);
      if (n && n.building !== null) return false;
      if (n && parts.includes(n) && t.edges[e] !== 'OPEN') return false;
    }
    // Outward edges and door candidates (a walkable tile outside the building).
    const outward = [];
    for (const t of parts) for (let e = 0; e < 6; e++) {
      const n = this.neighborTile(t, e);
      if (n && parts.includes(n)) continue;
      outward.push({ t, e, n });
    }
    const candidates = outward.filter(o => o.n && o.t.edges[o.e] === 'OPEN' && this.walkable(o.n) && !this.isWater(o.n) && Math.abs(o.n.level - o.t.level) < 2);
    if (candidates.length < tpl.doors) return false;
    // Doors: spread over different tiles where possible.
    const doors = [];
    for (let i = 0; i < tpl.doors; i++) {
      const pool = candidates.filter(c => !doors.includes(c) && !doors.some(d => d.t === c.t));
      const from = pool.length ? pool : candidates.filter(c => !doors.includes(c));
      doors.push(from[Math.floor(this.rng() * from.length)]);
    }
    const id = this.buildings.length;
    for (const t of parts) { t.building = id; t.floor = tpl.floor; }
    const wall = tpl.wall || 'WALL';
    for (const o of outward) if (!doors.includes(o)) { this.setEdge(o.t, o.e, wall); this.setEdgeInfo(o.t, o.e, 'house'); }
    for (const d of doors) { this.setEdge(d.t, d.e, 'OPEN'); this.setEdgeInfo(d.t, d.e, null); }
    // Windows: some outer walls become transparent.
    const walls = outward.filter(o => !doors.includes(o) && o.n && o.t.edges[o.e] === 'WALL');
    for (let i = 0; i < (tpl.windows || 0) && walls.length; i++) {
      const w = walls.splice(Math.floor(this.rng() * walls.length), 1)[0];
      this.setEdge(w.t, w.e, 'WALL_TRANSPARENT');
    }
    this.buildings.push({ id, key, name: tpl.name, tiles: parts, doors });
    // Closed blocks (no door) are solid: nobody can enter, nobody can see through.
    if (!doors.length) for (const t of parts) { t.solid = true; for (let e = 0; e < 6; e++) this.setEdgeInfo(t, e, null); }
    return true;
  }

  placeBuildings(set, count, innerRadius) {
    // The "first" building (the church) is tried close to the center first.
    if (set.first) {
      let ok = false;
      for (let a = 0; a < 120 && !ok; a++) ok = this.tryBuilding(set.first, a < 60 ? 3 : innerRadius);
    }
    let fails = 0;
    while (this.buildings.length < count && fails < 30) {
      const key = this.pickWeighted(set.mix);
      let ok = false;
      for (let a = 0; a < 25 && !ok; a++) ok = this.tryBuilding(key, innerRadius);
      if (!ok) fails++;
    }
  }

  // Affliction: a circle of holy ground around the church of every other place.
  hallow() {
    for (const h of this.buildings.filter(b => b.key === 'church' || b.key === 'chapel'))
      for (const t of this.tilesWithin(h.tiles[0].q, h.tiles[0].r, DATA.afflictions.hallowed.radius)) if (!this.isWater(t) && (t.building === null || t.building === h.id)) t.floor = 'HOLY_GROUND';
  }

  // Christian places: holy ground around the church, graveyard next to it.
  consecrate(set) {
    const church = this.buildings.find(b => b.key === set.first);
    if (!church) return;
    const c0 = church.tiles[0], holy = new Set(), wide = Affliction.on('hallowed');
    for (const t of this.tilesWithin(c0.q, c0.r, set.holyRadius + (wide ? wide.radius : 0))) {
      if (this.isWater(t) || (t.building !== null && t.building !== church.id)) continue;
      t.floor = 'HOLY_GROUND'; holy.add(t);
    }
    let best = null, bestScore = -1;
    for (const c of this.tilesWithin(c0.q, c0.r, set.holyRadius + set.graveyardRadius + 2)) {
      if (hexDistance(c.q, c.r, c0.q, c0.r) < set.holyRadius + set.graveyardRadius) continue;
      const area = this.tilesWithin(c.q, c.r, set.graveyardRadius);
      const score = area.filter(t => !this.isWater(t) && t.building === null && !holy.has(t)).length + this.rng() * 0.5;
      if (score > bestScore) { bestScore = score; best = c; }
    }
    if (best) for (const t of this.tilesWithin(best.q, best.r, set.graveyardRadius))
      if (!this.isWater(t) && t.building === null && !holy.has(t)) t.floor = 'GRAVEYARD_GROUND';
  }

  // Angle of a tile around the field center (for rings).
  angleOf(t) { const c = hexToWorld(this.cq, this.cr), p = hexToWorld(t.q, t.r); return Math.atan2(p.x - c.x, p.z - c.z); }
  // Tiles of the ring at `radius` sorted by angle, and which of them lie in one of `gates` gaps.
  ring(radius, gates, halfWidth) {
    const offset = this.rng() * Math.PI * 2;
    const tiles = this.tiles.filter(t => t && hexDistance(t.q, t.r, this.cq, this.cr) === radius).sort((x, y) => this.angleOf(x) - this.angleOf(y));
    const inGap = t => { for (let g = 0; g < gates; g++) { const ga = offset + g * Math.PI * 2 / gates, a = this.angleOf(t);
      if (Math.abs(Math.atan2(Math.sin(a - ga), Math.cos(a - ga))) < halfWidth) return true; } return false; };
    return { tiles, inGap };
  }
  // City wall: a stone ring with a raised walkway (+2 levels) behind the battlements, towers (+3) every few
  // tiles and beside the gates, stairs up from the inside, and closed gates that can be rammed.
  // Defenders on the walkway see and shoot over the wall (with cover); everybody else's sight is blocked.
  placeCityWall(radius, gates) {
    const { tiles, inGap } = this.ring(radius, gates, 1.6 / radius);
    const out = (t, d) => { const n = this.neighborTile(t, d); return n && hexDistance(n.q, n.r, this.cq, this.cr) === radius + 1 ? n : null; };
    let k = 0;
    const walk = [];
    for (const t of tiles) {
      if (this.isWater(t)) continue;
      const gap = inGap(t);
      for (let d = 0; d < 6; d++) {
        const n = out(t, d); if (!n || this.isWater(n)) continue;
        this.setEdge(t, d, gap ? 'GATE' : 'WALL'); this.setEdgeInfo(t, d, gap ? 'gate' : 'city');
      }
      if (gap) { t.floor = 'COBBLESTONE'; t.gate = true; continue; }
      t.ground = t.y; t.y += 2; t.level = Math.round(t.y); t.floor = 'STONE_FLOOR'; t.walkway = true; walk.push(t);
    }
    // Towers: every 6th walkway tile and the ones beside a gate.
    walk.forEach((t, i) => {
      const nextToGate = [0, 1, 2, 3, 4, 5].some(d => { const n = this.neighborTile(t, d); return n && n.gate; });
      if (i % 6 !== 0 && !nextToGate) return;
      t.y += 1; t.level = Math.round(t.y); t.tower = true;
      const id = this.buildings.length; t.building = id;
      this.buildings.push({ id, key: 'walltower', name: 'Mauerturm', tiles: [t], doors: [] });
    });
    // Stairs: an inner tile one level below the walkway, every 5th walkway tile (not at towers).
    walk.forEach((t, i) => {
      if (t.tower || i % 5 !== 2) return;
      for (let d = 0; d < 6; d++) {
        const n = this.neighborTile(t, d);
        if (!n || n.walkway || n.gate || n.building !== null || this.isWater(n) || hexDistance(n.q, n.r, this.cq, this.cr) !== radius - 1) continue;
        n.y = t.y - 1; n.level = Math.round(n.y); n.floor = 'STONE_FLOOR'; n.stair = true; break;
      }
    });
    this.cityWall = radius;
  }
  // Palisade: a wooden ring with a few open gaps; any unit can hack it down.
  placePalisade(radius, gaps) {
    const { tiles, inGap } = this.ring(radius, gaps, 1.3 / radius);
    for (const t of tiles) {
      if (this.isWater(t) || inGap(t) || t.building !== null) continue;
      for (let d = 0; d < 6; d++) {
        const n = this.neighborTile(t, d);
        if (!n || this.isWater(n) || n.building !== null || hexDistance(n.q, n.r, this.cq, this.cr) !== radius + 1 || t.edges[d] !== 'OPEN') continue;
        this.setEdge(t, d, 'WALL_DESTRUCTIBLE'); this.setEdgeInfo(t, d, 'palisade');
      }
    }
  }
  // A breakable edge falls: it opens (rubble gives cover); a walkway behind a breached city wall
  // collapses into a ramp so the breach can be climbed.
  breach(t, d) {
    const info = this.edgeInfoOf(t, d), n = this.neighborTile(t, d);
    this.setEdgeInfo(t, d, null);
    this.setEdge(t, d, info && (info.kind === 'city' || info.kind === 'house') ? 'COVER' : 'OPEN');
    if (info && info.kind === 'city') for (const x of [t, n]) {
      if (!x || !(x.walkway || x.tower)) continue;
      // The wall section (or tower) collapses into a ramp of rubble.
      x.y = (x.ground ?? x.y - 2) + 1; x.level = Math.round(x.y); x.walkway = false; x.tower = false; x.floor = 'GRAVEL'; x.rubble = true;
    }
  }

  // Fences: lines of 4-6 tiles in direction d; edge (d+1)%6 becomes cover on both sides.
  placeFences(count) {
    for (let f = 0; f < count; f++) {
      let t = this.randomTileWithin(this.core / 2 - 2);
      const d = Math.floor(this.rng() * 6), len = 4 + Math.floor(this.rng() * 3), e = (d + 1) % 6;
      for (let i = 0; i < len && t; i++) {
        if (t.building !== null) break;
        const n = this.neighborTile(t, e);
        if (n && n.building === null && t.edges[e] === 'OPEN' && !this.isWater(t)) this.setEdge(t, e, 'COVER');
        t = this.neighborTile(t, d);
      }
    }
  }
}

