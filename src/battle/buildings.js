// =============================================================================
// Buildings of a battlefield: real houses with a rectangular floor plan of w x l tiles, straight (g, ridge
// north to south) or turned (d). A tile belongs to the house when at least half of it is covered; walls are
// edges of tiles, doors open edges. The straight wall runs through the middle of the zigzag of the edges.
// =============================================================================
Object.assign(Battlefield.prototype, {
  // Tiles and geometry of a building with its corner tile at (q, r); null if off the field.
  floorPlan(tpl, q, r, turned, flip) {
    const [w, l] = tpl.size, cols = turned ? l : w, rows = turned ? w : l, tiles = [];
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const t = this.get(q + i, r + j); if (!t) return null; tiles.push(t); }
    const a = hexToWorld(q, r), b = hexToWorld(q + 1, r), lo = cols > 1 ? Math.min(a.z, b.z) : a.z, x = a.x + (cols - 1) * COL_SPACING / 2, z = lo + (rows - 1) * ROW_SPACING / 2 + (cols > 1 ? INRADIUS / 2 : 0);
    // Local axes: u across the ridge, v along it, v = -1 at the front gable (points south in a straight house).
    const s = flip ? -1 : 1, U = turned ? { x: 0, z: s } : { x: s, z: 0 }, V = turned ? { x: -s, z: 0 } : { x: 0, z: -s };
    return { tiles, x, z, hx: cols * COL_SPACING / 2, hz: rows * ROW_SPACING / 2, U, V, turned, flip, half: turned ? [w * ROW_SPACING / 2, l * COL_SPACING / 2] : [w * COL_SPACING / 2, l * ROW_SPACING / 2] };
  },
  // Wall (north, south, west or east) an outer edge of the plan belongs to.
  wallOf(plan, t, d) {
    const p = hexToWorld(t.q, t.r), e = edgeDirection(d), dx = p.x - plan.x, dz = p.z - plan.z;
    if (Math.abs(e.x) > 0.3 && Math.abs(Math.abs(dx) - (plan.hx - COL_SPACING / 2)) < 0.1 && e.x * dx >= -1e-6) return e.x > 0 ? 'E' : 'W';
    return dz > 0 || (Math.abs(dz) < 1.4 && e.z > 0) ? 'S' : 'N';
  },
  // Edges that open for the doors of the template, or null if one of them is blocked.
  doorEdges(tpl, plan, outward) {
    const doors = [];
    for (const [side, at] of tpl.doors) {
      const u = side === 'l' ? -1 : side === 'r' ? 1 : (at * 2 - 1), v = side === 'f' ? -1 : side === 'b' ? 1 : (at * 2 - 1), [hu, hv] = plan.half;
      const x = plan.x + plan.U.x * u * hu + plan.V.x * v * hv, z = plan.z + plan.U.z * u * hu + plan.V.z * v * hv, n = side === 'l' ? { x: -plan.U.x, z: -plan.U.z } : side === 'r' ? plan.U : side === 'f' ? { x: -plan.V.x, z: -plan.V.z } : plan.V;
      const wall = Math.abs(n.x) > 0.5 ? (n.x > 0 ? 'E' : 'W') : n.z > 0 ? 'S' : 'N', off = o => { const p = hexToWorld(o.t.q, o.t.r); return wall === 'E' || wall === 'W' ? Math.abs(p.z - z) : Math.abs(p.x - x); };
      const near = outward.filter(o => o.wall === wall && (wall === 'E' || wall === 'W' || Math.abs(edgeDirection(o.e).x) < 0.3)), min = Math.min(...near.map(off)), own = near.filter(o => off(o) < min + 0.2);
      const free = own.filter(o => o.n && o.t.edges[o.e] === 'OPEN' && this.walkable(o.n) && !this.isWater(o.n) && Math.abs(o.n.level - plan.level) < 2);
      if (!free.length) return null;
      doors.push(...free);
      (plan.doors = plan.doors || []).push({ x, z, wall });
    }
    return doors;
  },
  tryBuilding(key, radius) {
    const tpl = DATA.buildings[key], anchor = this.randomTileWithin(radius), [w, l] = tpl.size, turned = w !== l && this.rng() < 0.5, flip = this.rng() < 0.5;
    const plan = this.floorPlan(tpl, anchor.q - Math.floor((turned ? l : w) / 2), anchor.r - Math.floor((turned ? w : l) / 2), turned, flip);
    if (!plan) return false;
    const parts = plan.tiles, inside = new Set(parts);
    if (parts.some(t => t.building !== null || this.isWater(t) || t.walkway || t.stair || t.gate)) return false;
    const levels = parts.map(t => t.level); if (Math.max(...levels) - Math.min(...levels) >= 2) return false;
    const y = parts.reduce((s, t) => s + t.y, 0) / parts.length; plan.level = Math.round(y);
    // Free ground all round: no other building, no wall through the plan, room at the town wall and its gates.
    const outward = [];
    for (const t of parts) for (let e = 0; e < 6; e++) {
      const n = this.neighborTile(t, e); if (n && inside.has(n)) { if (t.edges[e] !== 'OPEN') return false; continue; }
      if (n && (n.building !== null || n.walkway || n.stair || n.gate || t.edges[e] !== 'OPEN')) return false;
      outward.push({ t, e, n, wall: this.wallOf(plan, t, e) });
    }
    const ring = this.cityWall || this.palisade;
    if (ring) { const d = parts.map(t => hexDistance(t.q, t.r, this.cq, this.cr)); if (Math.max(...d) > ring - 2 && (this.cityWall || Math.min(...d) < ring + 2)) return false; }
    const doors = this.doorEdges(tpl, plan, outward); if (!doors) return false;
    const id = this.buildings.length, wall = tpl.wall || 'WALL', open = new Set(doors);
    for (const t of parts) { t.skin = t.floor; t.building = id; t.floor = tpl.floor; t.y = y; t.level = plan.level; }
    for (const o of outward) if (!open.has(o)) { this.setEdge(o.t, o.e, wall); this.setEdgeInfo(o.t, o.e, 'house'); }
    const walls = outward.filter(o => !open.has(o) && o.n && o.t.edges[o.e] === 'WALL');
    for (let i = 0; i < (tpl.windows || 0) && walls.length; i++) { const o = walls.splice(Math.floor(this.rng() * walls.length), 1)[0]; this.setEdge(o.t, o.e, 'WALL_TRANSPARENT'); }
    this.buildings.push({ id, key, name: tpl.name, tiles: parts, doors, plan, y, outward, look: this.rng() });
    // Closed blocks (no door) are solid: nobody can enter, nobody can see through.
    if (!doors.length) for (const t of parts) { t.solid = true; for (let e = 0; e < 6; e++) this.setEdgeInfo(t, e, null); }
    return true;
  },
  placeBuildings(set, count, innerRadius) {
    const houses = () => this.buildings.filter(b => b.key !== 'walltower').length;      // towers of the town wall are no houses
    // The "first" building (the church) is tried close to the center first.
    if (set.first) { let ok = false; for (let a = 0; a < 160 && !ok; a++) ok = this.tryBuilding(set.first, a < 80 ? 3 : innerRadius); }
    let fails = 0;
    while (houses() < count && fails < 30) {
      const key = this.pickWeighted(set.mix); let ok = false;
      if (['keep', 'stonetower'].includes(key) && this.buildings.filter(b => b.key === key).length >= (key === 'keep' ? 1 : 2)) { fails += 0.5; continue; }
      for (let a = 0; a < 25 && !ok; a++) ok = this.tryBuilding(key, innerRadius);
      if (!ok) fails++;
    }
  }
});
