// =============================================================================
// Pathfinding
// Dijkstra over the battlefield with the movement rules of PROMPT 8.4.
// =============================================================================
class MinHeap {
  constructor() { this.a = []; }
  push(cost, item) {
    const a = this.a; a.push([cost, item]);
    let i = a.length - 1;
    while (i > 0) { const p = (i - 1) >> 1; if (a[p][0] <= a[i][0]) break; [a[p], a[i]] = [a[i], a[p]]; i = p; }
  }
  pop() {
    const a = this.a, top = a[0], last = a.pop();
    if (a.length) {
      a[0] = last; let i = 0;
      for (;;) {
        const l = 2 * i + 1, r = l + 1; let m = i;
        if (l < a.length && a[l][0] < a[m][0]) m = l;
        if (r < a.length && a[r][0] < a[m][0]) m = r;
        if (m === i) break; [a[m], a[i]] = [a[i], a[m]]; i = m;
      }
    }
    return top;
  }
  get size() { return this.a.length; }
}

// Creatures of the sea and the drowned: water (also deep) costs them 1.
const SWIMMERS = new Set(['wasserleiche', 'wassermann', 'ertrunkener', 'wattjungfrau', 'klabautermann', 'blanker_hans']);
const Pathfinding = {
  // Cost to step from A to B in direction d, or null if not allowed.
  stepCost(field, unit, A, d, B, ignoreUnits = false) {
    if (!B || B.solid) return null;
    const def = unit.def;
    if (!def.spectral && (A.edges[d] !== 'OPEN' || B.edges[opposite(d)] !== 'OPEN')) {
      // Flyers cross city walls, gates and palisades (not house walls: roofs).
      const info = def.flying && field.edgeInfoOf(A, d);
      if (!(info && info.kind !== 'house') && !(field.passBreakable && field.edgeInfoOf(A, d) && field.passBreakable(field.edgeInfoOf(A, d)))) return null;
    }
    if (!def.flying && Math.abs(A.level - B.level) >= 2) return null;
    if (B.unit && B.unit !== unit && !def.flying && !ignoreUnits) return null;     // flyers may pass over units
    if (def.flying) return 1;
    if (SWIMMERS.has(unit.type) && DATA.floorTypes[B.floor].water) return 1;   // creatures of the sea swim fast, even in deep water
    const base = DATA.floorTypes[B.floor].moveCost;                  // null = impassable
    if (base === null || base === undefined) return base;
    // Mass: tiles next to an enemy giant (size 4) cost one more movement point.
    for (let k = 0; k < 6; k++) { const n = field.neighborTile(B, k); if (n && n.unit && n.unit !== unit && n.unit.side !== unit.side && n.unit.def.size >= 4) return base + 1; }
    return base;
  },
  // Returns { cost: Map(index -> cost), prev: Map(index -> index) } up to maxCost.
  // ignoreUnits: plan through occupied tiles (used by the AI to queue behind allies).
  search(field, unit, maxCost, ignoreUnits = false) {
    const start = field.get(unit.q, unit.r);
    const cost = new Map(), prev = new Map(), heap = new MinHeap();
    const si = field.index(start);
    cost.set(si, 0); heap.push(0, start);
    while (heap.size) {
      const [c, t] = heap.pop();
      if (c > cost.get(field.index(t))) continue;
      for (let d = 0; d < 6; d++) {
        const n = field.neighborTile(t, d);
        const sc = this.stepCost(field, unit, t, d, n, ignoreUnits);
        if (sc === null || sc === undefined) continue;
        // One step is always possible: the first step from the start costs at most the whole budget
        // (a ballista with 1 movement can still cross mud).
        const nc = t === start && maxCost >= 1 ? Math.min(c + sc, maxCost) : c + sc;
        if (nc > maxCost) continue;
        const ni = field.index(n);
        if (!cost.has(ni) || nc < cost.get(ni)) { cost.set(ni, nc); prev.set(ni, field.index(t)); heap.push(nc, n); }
      }
    }
    return { cost, prev, start: si };
  },
  // Tiles the unit may end its move on (free tiles within its move points), incl. its own.
  reachable(field, unit, budget = moveOf(unit)) {
    const s = this.search(field, unit, budget);
    const tiles = [];
    for (const [i] of s.cost) { const t = field.tiles[i]; if (!t.unit || t.unit === unit) tiles.push(t); }
    return { ...s, tiles };
  },
  path(field, search, target) {
    const out = [];
    let i = field.index(target);
    if (!search.cost.has(i)) return null;
    while (i !== undefined) { out.push(field.tiles[i]); if (i === search.start) break; i = search.prev.get(i); }
    return out.reverse();
  }
};

