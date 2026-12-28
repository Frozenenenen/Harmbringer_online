class VegetationRenderer {
  constructor(scene, world, light) {
    this.world = world; this.on = true; this.cache = new Map(); this.queue = []; this.sig = ''; this.drawn = 0;
    this.field = WorldSprites.field(scene, 320000, light); WorldModels.edge.value = this.field.edge;
    this.group = new THREE.Group(); scene.add(this.group); this.seen = new THREE.Vector3();
    this.rules = FLOOR_KEYS.map(k => Object.entries(OBJECT_RULES[k] || {}).filter(([kind]) => WorldSprites.layers[kind]));
    // No vegetation right on the places.
    this.blocked = new Set();
    for (const n of DATA.nodes) { const R = Math.ceil((Settlements.radius(n) + 4) / COL_SPACING); for (let dq = -R; dq <= R; dq++) for (let dr = -R; dr <= R; dr++) if (dq * dq + dr * dr <= R * R) this.blocked.add((n.r + dr) * WIDTH + n.q + dq); }
  }
  set visible(on) { this.on = on; this.field.mesh.visible = this.group.visible = on; this.field.shade.visible = on && GFX.v.shadows; }
  // Loads the models of the land in the background; as soon as all are there, near objects change from pictures to models.
  request() {
    if (this.asked || !GFX.v.models) return; this.asked = true; const keys = new Set(WorldSprites.info.map(c => c.model).filter(Boolean)); for (const [k] of Object.values(HERDS)) if (WorldModels.has(k)) keys.add(WorldModels.kinds[k][0].key);
    this.models = {}; for (const l of Object.values(WorldModels.kinds)) for (const m of l) if (keys.has(m.key)) { this.models[m.key] = m; if (!m.state) WorldModels.request(m); }
  }
  // Fills the models around the camera from the chunks on screen.
  models3d(L, camera) {
    this.request(); const M = this.models && Object.values(this.models); if (!M) return;
    if (!this.ready) { if (M.some(m => m.state === 1 || !m.state)) return; this.ready = true; }
    const swap = GFX.v.models && this.on ? 230 * GFX.v.view : 0, p = camera.position; if (WorldSprites.swap.value !== swap) { WorldSprites.swap.value = swap; this.fresh = true; }
    if (!this.fresh && p.distanceTo(this.seen) < 24) return; this.fresh = false; this.seen.copy(p);
    const out = new Map(M.map(m => [m, []])), R = swap * 1.1 + 26, span = 16 << L;
    for (const [, a, b, t] of p.y < R ? this.want : []) {
      const x0 = a * span * COL_SPACING, z0 = b * span * ROW_SPACING, dx = Math.max(x0 - p.x, 0, p.x - x0 - span * COL_SPACING), dz = Math.max(z0 - p.z, 0, p.z - z0 - span * ROW_SPACING); if (dx * dx + dz * dz > R * R) continue;
      const c = this.cache.get(`${L}|${t}|${a}|${b}`); if (!c) continue;
      for (let i = 0; i < c.length; i += 8) {
        const info = WorldSprites.info[c[i + 4]], herd = HERDS[info.kind]; if (!herd && !info.model || Math.hypot(c[i] - p.x, c[i + 1] - p.y, c[i + 2] - p.z) > R) continue;
        if (!herd) { const m = this.models[info.model]; if (m && m.state === 2) { const l = out.get(m); for (let k = 0; k < 8; k++) l.push(c[i + k]); if (SINK[info.kind]) l[l.length - 7] -= SINK[info.kind] * c[i + 3]; } continue; }
        const m = WorldModels.pick(herd[0], 0), l = out.get(m); if (!l || m.state !== 2) continue;
        for (const [u, v] of herd[2]) { const x = c[i] + u * c[i + 3], z = c[i + 2] + v * c[i + 3]; l.push(x, this.world.surfaceAt(x, z), z, herd[1] * c[i + 3] / OBJECT_KINDS[info.kind][0], c[i + 4], c[i + 5], c[i + 6], c[i + 7]); }
      }
    }
    for (const [m, l] of out) if (m.state === 2) WorldModels.field(m, l);
  }
  reset() { this.cache.clear(); this.sig = ''; }
  // Objects are computed in chunks and kept. Every tile has a fixed rank; far levels compute only the tiles whose rank still
  // counts at that distance, so all levels show the same objects and changing the level is invisible (see lodSize).
  update(pivot, distance, camera) {
    if (!this.on) return;
    this.field.shade.visible = GFX.v.shadows;
    const L = Math.max(0, Math.ceil(Math.log2(distance / ZOOM_NEAR) - 1e-6)), span = 16 << L;
    if (!GFX.v.density || (L && !GFX.v.far)) { if (this.field.count()) { this.field.show(0); this.sig = ''; this.drawn = 0; } this.group.visible = false; return; }
    this.group.visible = true;
    const q = pivot.x / COL_SPACING, r = (pivot.z - INRADIUS / 2) / ROW_SPACING, R = LOD_RADIUS * (1 << L) * GFX.v.view, cq = Math.floor(q / span), cr = Math.floor(r / span);
    this.field.edge.set(pivot.x, pivot.z, LOD_RADIUS * GFX.v.view * ROW_SPACING * Math.max(1, distance / ZOOM_NEAR) * 0.88, 1);
    const sig = `${L}|${cq}|${cr}`;
    if (sig !== this.sig) {
      this.sig = sig; this.want = [];
      const k = Math.ceil(R / span);
      for (let b = cr - k; b <= cr + k; b++) for (let a = cq - k; a <= cq + k; a++) {
        const d = Math.hypot((a + 0.5) * span - q, (b + 0.5) * span - r); if (d > R + span * 0.7 || (a + 1) * span < 0 || (b + 1) * span < 0 || a * span >= WIDTH || b * span >= HEIGHT) continue;
        // Far chunks hold only the ranks that can still be seen there (steps of a quarter octave; the camera is at most `distance` away from the pivot).
        const near = Math.max(LOD_NEAR, ZOOM_NEAR * (L ? 1 << (L - 1) : 0) * 0.75, (d - span * 1.5) * ROW_SPACING - ZOOM_NEAR * (1 << L) * 0.8);
        this.want.push([d, a, b, Math.min(16, Math.floor(4 * LOD_POWER * Math.log2(near / LOD_NEAR)))]);
      }
      this.want.sort((x, y) => x[0] - y[0]);
      this.queue = this.want.filter(([, a, b, t]) => !this.cache.has(`${L}|${t}|${a}|${b}`)); this.dirty = true;
      if (this.queue.length > this.want.length * 0.6) this.jump = true;      // camera jump or new zoom level: nothing useful is on screen
    }
    if (!this.dirty) { this.models3d(L, camera); return; }
    // At most a few milliseconds per frame; the first picture is filled at once, after a jump the land fills from the middle outwards.
    const t0 = performance.now(), budget = this.field.count() && !window.__fillNow ? (this.jump ? 16 : 6) : 400;
    while (this.queue.length && performance.now() - t0 < budget) { const [, a, b, t] = this.queue.shift(); this.cache.set(`${L}|${t}|${a}|${b}`, this.chunk(a, b, L, t)); }
    if (this.queue.length && !this.jump) return;
    if (!this.queue.length) this.dirty = this.jump = false;
    let n = 0; const D = this.field.data, cap = this.field.capacity * 8;
    for (const [, a, b, t] of this.want) { const c = this.cache.get(`${L}|${t}|${a}|${b}`); if (!c || n + c.length > cap) continue; D.set(c, n); n += c.length; }
    this.field.show(n / 8); this.drawn = n / 8; this.fresh = true; this.models3d(L, camera);
    if (this.cache.size > 1200) { const keep = new Set(this.want.map(([, a, b, t]) => `${L}|${t}|${a}|${b}`)); for (const k of this.cache.keys()) if (!keep.has(k)) this.cache.delete(k); }
  }
  chunk(a, b, L, t = 0) {
    const n16 = 16 << L, w = this.world, out = [], more = GFX.v.density, s = 1;
    const rankMax = Math.pow(2, -t / 4);
    for (let j = 0; j < n16; j++) for (let i = 0; i < n16; i++) {
      const q = a * n16 + i, r = b * n16 + j, rank = hash2(q, r, 5); if (rank > rankMax) continue;
      if (q < 0 || r < 0 || q >= WIDTH || r >= HEIGHT || this.blocked.has(r * WIDTH + q)) continue;
      let fi = w.floor[r * WIDTH + q];
      if (hash2(q, r, 11) < OBJECT_SPILL) { const nq = q + Math.round((hash2(q, r, 12) * 2 - 1) * OBJECT_SPILL_RADIUS * s), nr = r + Math.round((hash2(q, r, 13) * 2 - 1) * OBJECT_SPILL_RADIUS * s); if (inMap(nq, nr)) fi = w.floor[nr * WIDTH + nq]; }
      const rules = this.rules[fi]; if (!rules.length) continue;
      const bl = Blight.at(q, r), wood = valueNoise(q, r, 7, 31), con = valueNoise(q, r, 24, 32), key = FLOOR_KEYS[fi];
      let seed = 20;
      for (const [kind, d0] of rules) {
        const K = OBJECT_KINDS[kind]; seed += 7; if (L > 1 && !K[2]) continue;
        let d = d0;
        if (K[0] > 6) {      // trees: groves and clearings, conifers and broadleaf in different areas
          d *= key === 'GRASS_TALL' ? 0.35 + wood * 1.3 : 0.15 + (wood > 0.72 ? 6 : 0.9);
          if (CONIFER.has(kind)) d *= con > 0.5 ? 1.7 : 0.3; else if (BROADLEAF.has(kind)) d *= con > 0.5 ? 0.3 : 1.7;
        }
        d *= more; let n = Math.floor(d) + (hash2(q, r, seed) < d % 1 ? 1 : 0);
        for (let k = 0; k < n; k++, seed += 5) {
          let kd = kind;
          if (bl > 0 && bl > 0.12 + hash2(q, r, seed + 1) * 0.6) { kd = DEAD_OBJECT[kind] || kind; if (hash2(q, r, seed + 2) < (bl - 0.55) * 0.9) continue; if (kd === 'toteiche' && hash2(q, r, seed + 3) < 0.35) kd = 'totstamm'; }
          this.put(out, kd, q, r, s, seed, rank, bl);
        }
      }
      if (bl > 0.85 && hash2(q, r, 90) < (bl - 0.85) * 0.4) this.put(out, 'grabstein', q, r, s, 91, rank, bl);
    }
    return new Float32Array(out);
  }
  put(out, kind, q, r, s, seed, rank, bl) {
    const layer = WorldSprites.layer(kind, hash2(q, r, seed + 4)); if (layer < 0) return;
    const x = (q + (hash2(q, r, seed + 1.3) - 0.5) * 1.1 * s) * COL_SPACING, z = (r + (hash2(q, r, seed + 2.3) - 0.5) * 1.1 * s) * ROW_SPACING + INRADIUS / 2, ship = kind === 'kogge' || kind === 'fischerboot'; let y = this.world.surfaceAt(x, z);
    if (ship ? y > HEX.waterLevel - 0.25 : y < HEX.waterLevel + 0.12) return;      // boats on the water, everything else on land
    if (ship) y = HEX.waterLevel;
    const K = OBJECT_KINDS[kind];
    out.push(x, y, z, K[0] * (0.6 + hash2(q, r, seed + 3.3) * 0.75), layer, (0.86 + hash2(q, r, seed + 4.3) * 0.28) * (1 - bl * 0.25) + 4 * Math.floor(rank * 255.9), (hash2(q, r, seed + 5.3) < 0.5 ? 1 : 0) + (WorldSprites.info[layer].model || HERDS[kind] ? 2 : 0), K[2] ? K[1] : -Math.max(0.01, K[1]));
  }
}

// Procedural normal map for the water plane (generated in JS, no image reading).
function makeWaterNormalMap() {
  const N = 128, data = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = x / N * Math.PI * 2, v = y / N * Math.PI * 2;
    const dx = 0.35 * Math.cos(u * 3 + v) + 0.2 * Math.cos(u * 7 - v * 2) + 0.1 * Math.cos(u * 2 + v * 5);
    const dz = 0.35 * Math.cos(v * 3 - u) + 0.2 * Math.cos(v * 6 + u * 2) + 0.1 * Math.cos(v * 2 - u * 4);
    const len = Math.hypot(dx, 1, dz), i = (y * N + x) * 4;
    data[i] = (dx / len * 0.5 + 0.5) * 255; data[i+1] = (dz / len * 0.5 + 0.5) * 255; data[i+2] = (1 / len * 0.5 + 0.5) * 255; data[i+3] = 255;
  }
  const tex = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

