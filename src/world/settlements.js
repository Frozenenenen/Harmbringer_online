// =============================================================================
// Settlements on the world map: small low-poly houses instead of light pillars, so the size
// of a place can be judged at a glance (village: a few houses, big city: walls, towers, church).
// Mythic places are stone circles and dolmens, monasteries a church with a cloister, the barrow a
// mound. A flag shows the owner; conquered places turn grey and dead.
// =============================================================================
// Plants and small things take no floor space in a place.
const LOOSE = new Set(['kiefer', 'fichte', 'eiche', 'buche', 'birke', 'erle', 'weide', 'kopfweide', 'apfelbaum', 'wacholder', 'busch', 'ginster', 'toteiche', 'totbusch', 'heuhaufen', 'karren', 'holzstapel', 'bienenkoerbe', 'zaun', 'wegkreuz', 'grabstein', 'steine']);
const Settlements = {
  geo: {},
  // One merged, vertex-colored mesh per place (built lazily, cached by node id).
  build(node) {
    const T = (g, x, y, z) => g.translate(x, y, z), parts = [], w = game.world, c0 = hexToWorld(node.q, node.r);
    const gy = (x, z) => Math.max(w.groundAt(c0.x + x, c0.z + z), HEX.waterLevel) - Math.max(w.groundAt(c0.x, c0.z), HEX.waterLevel);
    // Only town walls are geometry; houses, churches and stones are pictures (see sprites).
    // The plain towers stay below the roofs of the tower models that stand over them; far away and on low settings they are the towers.
    const gates = this.layout(node).filter(o => o.kind === 'stadttor');      // no wall tower inside a gate
    // A wall piece follows the slope: its ends stand at the height of the two corners, so pieces meet without gaps.
    const slope = (g, len, d) => { const p = g.attributes && g.attributes.position; if (p && p.getX && p.setY) for (let k = 0; k < p.count; k++) p.setY(k, p.getY(k) + p.getX(k) / len * d); return g; };
    const wallRing = (r, n) => {
      for (let i = 0; i < n; i++) {
        const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2, x0 = Math.cos(a0) * r, z0 = Math.sin(a0) * r, x1 = Math.cos(a1) * r, z1 = Math.sin(a1) * r;
        const len = Math.hypot(x1 - x0, z1 - z0), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, rot = -Math.atan2(z1 - z0, x1 - x0), y0 = gy(x0, z0), y1 = gy(x1, z1), y = (y0 + y1) / 2, d = y1 - y0;
        parts.push([T(slope(new THREE.BoxGeometry(len, 3.1, 0.5), len, d).rotateY(rot), mx, y, mz), '#9a6a50'], [T(slope(new THREE.BoxGeometry(len, 0.16, 0.66), len, d).rotateY(rot), mx, y + 1.6, mz), '#b08a70']);
        if (i % 3 === 0 && !gates.some(o => Math.hypot(o.x - x0, o.z - z0) < 3.9)) { const ty = gy(x0, z0); parts.push([T(new THREE.CylinderGeometry(0.75, 0.8, 2.6, 10), x0, ty + 0.9, z0), '#a37258'], [T(new THREE.ConeGeometry(0.98, 1.1, 10), x0, ty + 2.7, z0), '#8a3f2c']); }
      }
    };
    const ring = this.wall(node); if (ring) wallRing(ring.r, ring.n);
    const g = parts.length ? mergeColored(parts) : new THREE.BufferGeometry(); if (!parts.length) for (const k of ['position', 'normal', 'color']) g.setAttribute(k, new THREE.Float32BufferAttribute([], 3));
    const base = hexToWorld(node.q, node.r), by = Math.max(w.groundAt(base.x, base.z), HEX.waterLevel);
    g.translate(base.x, by, base.z);
    return g;
  },
  // Pictures of a place: [kind, x, z, size]; conquered places burn down in part and lose their trees.
  sizeOf(kind) { if (!this.marks) { this.marks = { ...ANIMALS }; for (const l of Object.values(LANDMARKS)) for (const m of l) this.marks[m[0]] = m[1]; } return this.SPRITE_SIZE[kind] || this.marks[kind] || (OBJECT_KINDS[kind] || [3])[0]; },
  MODEL_SCALE: { hof: 0.82, kate: 0.85, stadthaus: 0.68, dorfkirche: 0.95, hallenhaus: 0.82, scheune: 0.8, rathaus: 0.9 },      // models show their full depth and need more room than pictures
  SPRITE_SIZE: { hof: 6, kate: 4.8, dorfkirche: 8.4, stadthaus: 7, stadtkirche: 14, burg: 14, kloster: 13, windmuehle: 7, grosssteingrab: 6.5, steinkreis: 10, huegelgrab: 15, ruine: 4.2 },
  sprites(node) {
    const out = [], rnd = k => hash2(node.q, node.r, 300 + k), size = node.size || 16, add = (kind, x, z, k = 1, yaw = null) => out.push([kind, x, z, k, yaw]);
    // Houses spread evenly on rings with some disorder, leaving the middle free.
    const spread = (n, r0, r1, kinds, k0) => { for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, rr = Math.sqrt(r0 * r0 + (r1 * r1 - r0 * r0) * t), a = i * 2.39996 + rnd(k0) * 6.28 + (rnd(k0 + i * 3 + 1) - 0.5) * 0.5; add(kinds[Math.floor(rnd(k0 + i * 3 + 2) * kinds.length)], Math.cos(a) * rr, Math.sin(a) * rr, 0.88 + rnd(k0 + i * 3 + 3) * 0.24); } };
    const trees = (n, r) => { for (let i = 0; i < n; i++) { const a = rnd(700 + i) * 6.28; add(['eiche', 'buche', 'birke', 'busch', 'heuhaufen'][Math.floor(rnd(730 + i) * 5)], Math.cos(a) * r * (0.9 + rnd(760 + i) * 0.35), Math.sin(a) * r * (0.9 + rnd(760 + i) * 0.35), 0.7); } };
    // Things standing around a place: carts, wood, bee hives, fences.
    const yard = (n, r) => { for (let i = 0; i < n; i++) { const a = rnd(800 + i) * 6.28; add(['karren', 'holzstapel', 'bienenkoerbe', 'zaun', 'heuhaufen'][Math.floor(rnd(830 + i) * 5)], Math.cos(a) * r, Math.sin(a) * r, 0.9); } };
    // Animals: farm animals around the living, game around the old places.
    const herd = (n, r) => { for (let i = 0; i < n; i++) { const a = rnd(860 + (i >> 1)) * 6.28 + (i & 1) * 0.22; add(['kuh', 'schaf', 'schaf', 'pferd', 'ochsenkarren'][Math.floor(rnd(880 + (i >> 1)) * 5)], Math.cos(a) * r, Math.sin(a) * r, 0.92 + rnd(890 + i) * 0.16); } };
    const wild = (n, r) => { for (let i = 0; i < n; i++) { const a = rnd(860 + i) * 6.28; add(['hirsch', 'wolf', 'wildschwein'][Math.floor(rnd(880 + i) * 3)], Math.cos(a) * r, Math.sin(a) * r); } };
    // Nearest water around the place (offset), if there is any within reach.
    const shore = () => { const w = game.world, c = hexToWorld(node.q, node.r); for (const d of [12, 16, 21, 27, 33]) for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, x = Math.cos(a) * d, z = Math.sin(a) * d; if (w.groundAt(c.x + x, c.z + z) < HEX.waterLevel - 0.2) return [x, z]; } return null; };
    if (node.type === 'PHYLACTERY') { add('huegelgrab', 0, 0, 1.15, 0); add('findling', -7, 3); add('findling', 7, 2); add('wacholder', -6, -4); add('wacholder', 6, -5); }
    else if (node.type === 'MYTHIC') { add('steinkreis', 0, 0, 0.8 + size / 80); add('grosssteingrab', 6 + size / 16, 2); if (size >= 32) add('grosssteingrab', -6 - size / 16, -2, 0.8); add('findling', -4, 6); add('findling', 5, -6); if (['brocken', 'hexentanzplatz'].includes(node.id)) add('hexenaltar', 0, -9); trees(4, 9 + size / 10); add('fels', -9 - size / 12, 4, 0.8 + rnd(9) * 0.5); add(rnd(10) < 0.4 ? 'klippe' : 'fels', 8 + size / 12, -7, 0.7 + rnd(10) * 0.5); wild(3, 13 + size / 10); if (node.faction === 'WODAN') { add('k_lagerfeuer', 3, 9 + size / 12); add('k_zelt', 0, 12 + size / 12); add('k_zelt', 6.5, 11 + size / 12); } }
    else if (node.type === 'CHRISTIAN') { add('kloster', 0, 0, size >= 64 ? 1.25 : size >= 32 ? 0.8 : 1); if (size >= 32) add('stadttor', 0, this.wall(node).r, 0.9, 0); const n = size >= 64 ? 26 : size >= 32 ? 12 : 4; spread(n, 6, size >= 64 ? 15.5 : size >= 32 ? 11 : 7.5, size >= 32 ? ['stadthaus', 'hof', 'stadthaus'] : ['hof', 'kate'], 20); trees(5, size >= 64 ? 20 : size >= 32 ? 16 : 9); }
    else if (node.type === 'VILLAGE') { if (rnd(1) < 0.75) add('dorfkirche', 0, -1); const slav = (node.faction === 'SPREEWALD' || ['luebben', 'luckau', 'cottbus'].includes(node.id)), coast = shore();
      spread(9, 5, 9, slav ? ['blockhaus', 'blockhaus', 'kate'] : coast ? ['hof', 'kate', 'fischerhuette'] : ['hof', 'kate', 'hallenhaus', 'hof', 'scheune'], 20);
      if (rnd(1) >= 0.75) add('kapelle', 0, -1); if (rnd(2) < 0.35) add('windmuehle', -9.5, -4.5); else if (rnd(2) > 0.75) add('wassermuehle', 9.5, -4); if (rnd(5) < 0.3) add('wachturm', -8.5, 7);
      if (coast) { add('fischerhuette', coast[0] * 0.75, coast[1] * 0.75); add('fischerboot', coast[0] * 1.15, coast[1] * 1.15); } trees(4, 9.5); add('brunnen', 2.6, 3.4); yard(3, 10.5); herd(4, 12.5); if (rnd(6) < 0.4) add('k_heiligenbild', 11.5, 5); if (rnd(7) < 0.55) add('schmiede', 5.5, -6.5); if (rnd(8) < 0.6) add('backhaus', -5, 6); if (rnd(11) < 0.3) add('taubenturm', 7, 6); if (slav) add('k_saeule', -3, -11); }
    else { const n = size >= 64 ? 34 : size >= 32 ? 16 : 7;
      if (size >= 32) { add('stadtkirche', 0, 0, size >= 64 ? 1.25 : 1); spread(Math.round(n * 2.2), 5, size >= 64 ? 18 : 11.2, ['stadthaus', 'stadthaus', 'hof', 'kate'], 20); if (size >= 64) { add('dorfkirche', 9, 5, 1.2); add('burg', -11, -5, 0.8); }
        const R = size >= 64 ? 19.5 : 12.5; add('rathaus', 1, size >= 64 ? 9.8 : 7.4, 0.9, 0.35); add('stadttor', 0, R, 1, 0); add('stadttor', Math.sin(2.3) * R, Math.cos(2.3) * R, 0.9, 2.3); add('badehaus', -7, 4); add('schmiede', 6, -5); if (node.faction === 'HANSE' || shore()) { add('speicher', -5, 8); if (size >= 64) add('speicher', -9, 7); } }
      else { add('burg', 0, -2, 0.85); spread(n, 5.6, 9, ['hof', 'kate', 'stadthaus'], 20); }
      const rim = (size >= 64 ? 23 : size >= 32 ? 16 : 11), coast = shore();
      if (['lueneburg', 'halle', 'oldesloe', 'salzwedel', 'greifswald'].includes(node.id)) { add('salzhaus', -rim, 4); add('salzhaus', -rim - 1, -3.5, 0.9); }
      if (coast) { add('hafenkran', coast[0] * 0.92, coast[1] * 0.92); add('fischerhuette', coast[0] * 0.8 + 4, coast[1] * 0.8 + 3); add('fischerboot', coast[0] * 1.2, coast[1] * 1.2); }
      herd(3, size >= 64 ? 25 : size >= 32 ? 18 : 13); yard(4, size >= 64 ? 22.5 : size >= 32 ? 15.5 : 11);
      add('windmuehle', size >= 64 ? 23 : size >= 32 ? 16 : 10.5, -4); trees(6, size >= 64 ? 23 : size >= 32 ? 16 : 10); }
    if (['goslar', 'mansfeld', 'eisleben', 'harzburg', 'iberg'].includes(node.id)) add('bergwerk', size >= 32 ? -17 : -12, 7);      // ore and copper country
    if (node.id === 'arkona') add('k_saeule', 0, 11, 1.4);
    // Towers at every third corner of the town wall, none beside a gate.
    const ring = this.wall(node); if (ring) for (let i = 0; i < ring.n; i += 3) { const a = i / ring.n * Math.PI * 2, x = Math.cos(a) * ring.r, z = Math.sin(a) * ring.r; if (!out.some(o => o[0] === 'stadttor' && Math.hypot(o[1] - x, o[2] - z) < 4.6)) add('mauerturm', x, z, hash2(node.q, node.r, 45) < 0.5 ? 1 : 1.04, Math.atan2(x, z)); }
    for (const [kind, , old, x, z] of LANDMARKS[node.id] || []) {
      if (!WorldModels.has(kind)) continue; const i = old ? out.findIndex(o => o[0] === old) : -1;
      if (i >= 0) out[i] = [kind, out[i][1], out[i][2], 1, out[i][4], old]; else if (old) out.unshift([kind, 0, 0, 1, null, old]); else add(kind, x, z);
    }
    return out;
  },
  // Radius and number of sides of the town wall, or null.
  wall(node) { const s = node.size || 16, c = node.type === 'CHRISTIAN'; return s >= 32 && (c || node.type === 'WORLDLY') ? { r: c ? (s >= 64 ? 17 : 12.5) : s >= 64 ? 19.5 : 12.5, n: s >= 64 ? 20 : 14 } : null; },
  // Final position of everything in a place, worked out once: buildings are rectangles with the real size of their model. They stand
  // neither in each other nor in the town wall; large ones choose first, one that finds no room is left out.
  layout(node) {
    this.plans = this.plans || {}; if (this.plans[node.id]) return this.plans[node.id];
    const ring = this.wall(node), done = [], list = this.sprites(node).map(([kind, x, z, k, turn, far], i) => {
      const h = hash2(node.q + i, node.r, 41), look = kind === 'mauerturm' ? hash2(node.q, node.r, 45) : hash2(node.q, node.r + i, 42), model = WorldModels.pick(kind, look), size = this.sizeOf(kind) * k, f = size * (this.MODEL_SCALE[kind] || 1);
      // Houses face the middle of the place, large buildings stand roughly east to west.
      const yawAt = (x, z) => turn != null ? turn : Math.abs(x) + Math.abs(z) < 3 ? 0.35 + (h - 0.5) * 0.3 : Math.atan2(x, z) + Math.floor(h * 4) * Math.PI / 2 + (hash2(node.q, node.r + i, 43) - 0.5) * 0.5;
      return { i, kind, far, x, z, k, size, h, look, yaw: yawAt(x, z), yawAt, box: model && kind !== 'findling' && !LOOSE.has(kind) ? [model.hx * f, model.hz * f] : null };
    });
    const corners = (o, x, z, yaw, gap) => { const c = Math.cos(yaw), s = Math.sin(yaw), a = o.box[0] + gap, b = o.box[1] + gap; return [[a, b], [-a, b], [-a, -b], [a, -b]].map(([u, v]) => [x + c * u + s * v, z - s * u + c * v]); };
    const apart = (A, B) => { for (const [P, Q] of [[A, B], [B, A]]) for (let i = 0; i < 2; i++) { const nx = P[i + 1][0] - P[i][0], nz = P[i + 1][1] - P[i][1], p = P.map(v => v[0] * nx + v[1] * nz), q = Q.map(v => v[0] * nx + v[1] * nz); if (Math.max(...p) <= Math.min(...q) || Math.max(...q) <= Math.min(...p)) return true; } return false; };
    const fits = (o, x, z, yaw) => {
      const K = corners(o, x, z, yaw, 0.12);
      if (ring && o.kind !== 'stadttor' && o.kind !== 'mauerturm') {
        const inside = Math.hypot(o.x, o.z) < ring.r;
        if (inside) { if (K.some(v => Math.hypot(v[0], v[1]) > ring.r - 0.95)) return null; }
        else for (let i = 0; i < 4; i++) { const a = K[i], b = K[(i + 1) % 4], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, -(a[0] * dx + a[1] * dz) / (dx * dx + dz * dz))); if (Math.hypot(a[0] + dx * t, a[1] + dz * t) < ring.r + 1) return null; }
      }
      return done.every(d => apart(d, K)) ? K : null;
    };
    const rank = o => o.kind === 'stadttor' || o.kind === 'mauerturm' ? 0 : Math.hypot(o.x, o.z) < 1 ? 1 : o.kind.startsWith('w_') ? 1.5 : ['stadthaus', 'hof', 'kate'].includes(o.kind) ? 3 : 2;      // gates and towers, middle, landmarks, large buildings, houses
    const order = list.filter(o => o.box).sort((a, b) => rank(a) - rank(b) || b.box[0] * b.box[1] - a.box[0] * a.box[1]), gone = new Set();
    const settle = o => {
      const r0 = Math.hypot(o.x, o.z), a0 = Math.atan2(o.z, o.x), big = o.box[0] * o.box[1] > 9; let ok = null;
      for (let t = 0; t < (big ? 160 : 60) && !ok; t++) {      // look around the wanted spot, large buildings all the way round
        const turn = (t % 2 ? 1 : -1) * Math.ceil(t / 2), a = a0 + (r0 < 1 ? 0 : (turn % 20) * (big ? 0.16 : 0.05)), r = r0 + (r0 < 1 ? 0 : (Math.floor(t / 20) % 2 ? -1 : 1) * Math.ceil(Math.floor(t / 20) / 2) * 0.7), x = t ? Math.cos(a) * r : o.x, z = t ? Math.sin(a) * r : o.z, yaw = o.yawAt(x, z) + (t % 3 === 2 ? Math.PI / 2 : 0);
        ok = fits(o, x, z, yaw); if (ok) { o.x = x; o.z = z; o.yaw = yaw; done.push(ok); }
      }
      if (!ok) gone.add(o);
    };
    order.filter(o => o.kind === 'stadttor').forEach(o => { settle(o); const d = Math.hypot(o.x, o.z); done.push(corners({ box: [1.1, 2] }, o.x * (1 - 3 / d), o.z * (1 - 3 / d), o.yaw, 0)); });      // keep the way through the gate free
    order.filter(o => o.kind === 'mauerturm').forEach(o => done.push(corners(o, o.x, o.z, o.yaw, 0.05)));
    order.filter(o => rank(o) > 0 && rank(o) < 3).forEach(settle);
    // Walled towns: rows of houses along the wall, then further in; scattered houses take what is left.
    if (ring) for (let row = 0, i = 500; row < 6; row++) for (let a = 0; a < 6.28; a += 0.06) {
      const h = hash2(node.q + i, node.r, 41), look = hash2(node.q, node.r + i, 42), kind = h < 0.6 ? 'stadthaus' : h < 0.8 ? 'hof' : 'kate', model = WorldModels.pick(kind, look); i++; if (!model) continue;
      const k = 0.78 + look * 0.2, size = this.SPRITE_SIZE[kind] * k, f = size * this.MODEL_SCALE[kind], box = [model.hx * f, model.hz * f], along = box[0] >= box[1] ? 0 : Math.PI / 2;
      for (const t of [along, along + Math.PI / 2]) {
        const deep = t === along ? Math.min(...box) : Math.max(...box), wide = t === along ? Math.max(...box) : Math.min(...box), rim = ring.r - 1.1, d = Math.sqrt(Math.max(0, rim * rim - wide * wide)) - deep - 0.1 - row * 1.5; if (d < 4) continue;
        const x = Math.sin(a) * d, z = Math.cos(a) * d, yaw = a + t + (look - 0.5) * 0.08, o = { i, kind, x, z, k, size, h: hash2(node.q + i, node.r + 7, 44), look, yaw, box };
        const ok = fits(o, x, z, yaw); if (ok) { done.push(ok); list.push(o); break; }
      }
    }
    order.filter(o => rank(o) === 3).forEach(settle);
    // Trees and small things keep clear of the walls of houses (distance to the edges of the rectangle; > 0 = outside).
    const off = (K, x, z) => { let m = -Infinity, turn = 0; for (let i = 0; i < 4; i++) { const a = K[i], b = K[(i + 1) % 4], c = K[(i + 2) % 4]; turn = Math.sign((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])); m = Math.max(m, -turn * ((b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0])) / Math.hypot(b[0] - a[0], b[1] - a[1])); } return m; };
    for (const o of list) if (LOOSE.has(o.kind) && (done.some(K => off(K, o.x, o.z) < 1.1) || ring && Math.abs(Math.hypot(o.x, o.z) - ring.r) < 1.6)) gone.add(o);
    return this.plans[node.id] = list.filter(o => !gone.has(o));
  },
  // Slope of the ground under a thing along its own x axis (tilt) and z axis (roll).
  lean(kind, x, z, yaw) {
    const d = LEANING[kind] || (ANIMALS[kind] ? 0.8 : 0); if (!d) return { tilt: 0, roll: 0 };
    const w = game.world, c = Math.cos(yaw), s = Math.sin(yaw), at = (u, v) => Math.max(w.groundAt(x + c * u + s * v, z - s * u + c * v), HEX.waterLevel), lim = v => Math.max(-0.6, Math.min(0.6, v / (2 * d)));
    return { tilt: lim(at(d, 0) - at(-d, 0)), roll: lim(at(0, d) - at(0, -d)) };
  },
  // Town wall as models between the corners of the ring; from afar the plain ring of build() stands inside them.
  wallPieces(node, c, gone, list) {
    const ring = this.wall(node), w = game.world; if (!ring || !WorldModels.has('stadtmauer')) return;
    const at = i => { const a = i / ring.n * Math.PI * 2, x = c.x + Math.cos(a) * ring.r, z = c.z + Math.sin(a) * ring.r; return [x, Math.max(w.groundAt(x, z), HEX.waterLevel), z]; };
    for (let i = 0; i < ring.n; i++) {
      const A = at(i + 1), B = at(i), dx = B[0] - A[0], dz = B[2] - A[2], len = Math.hypot(dx, dz), x = (A[0] + B[0]) / 2, z = (A[2] + B[2]) / 2;      // seen from outside A is left, B right
      list.push({ model: WorldModels.pick('stadtmauer', i % 4 === 2 ? 0.99 : 0), layer: -1, sink: 0, fit: 1, x, y: (A[1] + B[1]) / 2, z, size: len, yaw: Math.atan2(x - c.x, z - c.z), tilt: (B[1] - A[1]) / len, shade: gone ? 0.6 : 1, flip: 0 });
    }
  },
  // List of everything that stands in the places; select() then shows near places as models and far ones as pictures.
  drawSprites(dead) {
    const v = game.view, w = game.world; if (!v.houses) { v.houses = WorldSprites.field(v.worldRoot, 6000, v.light, true); v.houses.shade.visible = false; v.houseShade = WorldSprites.field(v.worldRoot, 6000, v.light, true); v.houseShade.mesh.visible = false; }
    const S = v.houseShade.data; let n = 0;
    this.items = DATA.nodes.map(node => {
      const c = hexToWorld(node.q, node.r), gone = dead.has(node.id), list = [];
      this.layout(node).forEach(o => {
        const { x, z, h } = o; let kind = o.kind, yaw = o.yaw; const und = gone && UNDEAD_OBJECT[kind];
        if (gone && ANIMALS[kind] && !(und && WorldModels.has(und[0]))) return;
        // A new object on the ground of an old building must fit its floor plan.
        const swap = (kind2, max) => {
          const m = WorldModels.pick(kind2, o.look), [a, b] = o.box, room = a * b < 2 ? 1.5 : 1, fit = (u, w) => Math.min(u / m.hx, w / m.hz) * room, f0 = fit(a, b), f1 = kind === 'stadttor' ? 0 : fit(b, a);
          return { m, s: Math.min(max, Math.max(f0, f1)), turn: f1 > f0 ? Math.PI / 2 : 0 };
        };
        const free = () => this.layout(node).every(p => !p.box || Math.hypot(p.x - x, p.z - z) > Math.hypot(p.box[0], p.box[1]) + 2.8);
        if (und && WorldModels.has(und[0]) && (o.box || (h < 0.5 && free()))) {
          const n2 = o.box ? swap(und[0], und[1]) : { m: WorldModels.pick(und[0], o.look), s: und[1], turn: 0 };
          list.push({ model: n2.m, layer: -1, sink: 0, fit: 1, x: c.x + x, y: Math.max(w.groundAt(c.x + x, c.z + z), HEX.waterLevel), z: c.z + z, size: n2.s, yaw: yaw + n2.turn, shade: 0.8, flip: 0 }); return;
        }
        if (gone && ['hof', 'kate', 'stadthaus', 'windmuehle', 'hallenhaus', 'scheune', 'wassermuehle', 'blockhaus', 'fischerhuette'].includes(kind) && h < 0.45) kind = 'ruine'; else if (gone) kind = DEAD_OBJECT[kind] || kind;
        const layer = WorldSprites.layer(o.far || kind, o.look), model = WorldModels.pick(kind, o.look); if (layer < 0 && !model) return;
        const y = Math.max(w.groundAt(c.x + x, c.z + z), HEX.waterLevel), K = OBJECT_KINDS[kind]; let size = kind === o.kind ? o.size : this.sizeOf(kind) * o.k;
        if (kind !== o.kind && o.box && model) { const n2 = swap(kind, size * 1.3); size = n2.s; yaw += n2.turn; }
        list.push({ loose: LOOSE.has(kind), model, layer, sink: SINK[kind] || 0, ...this.lean(kind, c.x + x, c.z + z, yaw), fit: this.MODEL_SCALE[kind] || 1, x: c.x + x, y, z: c.z + z, size, yaw, shade: gone ? 0.6 : 1, flip: h < 0.5 && !['stadtkirche', 'dorfkirche'].includes(kind) ? 1 : 0 });
        if (n < v.houseShade.capacity) S.set([c.x + x, y, c.z + z, size, 0, 1, 0, K ? K[1] : 1], n++ * 8);
      });
      this.wallPieces(node, c, gone, list);
      return { x: c.x, z: c.z, list, near: false };
    });
    v.houseShade.show(n); this.select(true);
  },
  select(force) {
    if (!this.items) return; const v = game.view, p = v.camera.position, on = GFX.v.models, reach = WorldModels.reach(); let change = force; const small = v.cam.distance > WorldModels.FAR; if (small !== this.small) { this.small = small; change = true; } v.houseShade.shade.visible = GFX.v.shadows;
    for (const it of this.items) { const near = on && Math.hypot(it.x - p.x, it.z - p.z, p.y) < reach * (it.near ? 1.06 : 1); if (near !== it.near) { it.near = near; change = true; } }
    if (WorldModels.fresh) { WorldModels.fresh = false; change = true; }
    if (!change) return;
    const D = v.houses.data; let n = 0; WorldModels.begin();
    for (const it of this.items) for (const o of it.list) {
      // Far out trees and small things are pictures; buildings stay models because most of them have no picture.
      if (small && o.loose && o.layer >= 0) { if (n < v.houses.capacity) D.set([o.x, o.y, o.z, o.size, o.layer, o.shade, o.flip, 0], n++ * 8); continue; }
      if (it.near && o.model && !o.model.state) WorldModels.request(o.model);
      if (it.near && o.model && o.model.state === 2) WorldModels.add(o.model, o.x, o.y - o.sink * o.size, o.z, o.size * o.fit, o.yaw, o.shade, o.tilt, o.roll);
      else if (o.layer >= 0 && n < v.houses.capacity) D.set([o.x, o.y, o.z, o.size, o.layer, o.shade, o.flip, 0], n++ * 8);
    }
    v.houses.show(n); WorldModels.end();
  },
  // All places in two meshes (alive / dead), rebuilt only when ownership changes.
  sync() {
    const v = game.view, c = game.campaign; if (!v || !c) return;
    this.cache = this.cache || {};
    const dead = DATA.nodes.filter(n => n.type !== 'PHYLACTERY' && c.owners[n.id] === 'UNDEAD').map(n => n.id);
    const sig = dead.join(',');
    if (sig === this.sig && this.meshes) return;
    this.sig = sig;
    const merge = list => {
      const geos = list.map(n => this.cache[n.id] || (this.cache[n.id] = this.build(n)));
      let len = 0; for (const g of geos) len += g.attributes.position.count;
      const pos = new Float32Array(len * 3), nor = new Float32Array(len * 3), col = new Float32Array(len * 3); let o = 0;
      for (const g of geos) { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); col.set(g.attributes.color.array, o * 3); o += g.attributes.position.count; }
      const out = new THREE.BufferGeometry();
      out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); out.setAttribute('color', new THREE.BufferAttribute(col, 3));
      out.computeBoundingSphere();
      return out;
    };
    const set = new Set(dead);
    this.drawSprites(set);
    if (!this.meshes) {
      this.mat = Fow.patch(new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.85 }), true);
      this.dmat = Fow.patch(new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.95, color: 0x6a6268 }), true);
      this.meshes = [new THREE.Mesh(new THREE.BufferGeometry(), this.mat), new THREE.Mesh(new THREE.BufferGeometry(), this.dmat)];
      for (const m of this.meshes) { m.frustumCulled = false; v.worldRoot.add(m); }
    }
    const old = this.meshes.map(m => m.geometry);
    this.meshes[0].geometry = merge(DATA.nodes.filter(n => !set.has(n.id)));
    this.meshes[1].geometry = merge(DATA.nodes.filter(n => set.has(n.id)));
    old.forEach(g => g.dispose());
  },
  // Flags with the arms of the owner: one large beside the place, in towns also at the gates, the castle and the town hall.
  flagSpots(node) {
    const S = this.spots = this.spots || {}; if (S[node.id]) return S[node.id];
    const w = game.world, c = hexToWorld(node.q, node.r), fr = this.radius(node), out = [], put = (x, z, k) => out.push([c.x + x, Math.max(w.groundAt(c.x + x, c.z + z), HEX.waterLevel), c.z + z, k]);
    put(fr * 0.55, -fr * 0.55, node.type === 'VILLAGE' ? 1 : 1.25);
    if (['WORLDLY', 'CHRISTIAN'].includes(node.type)) for (const o of this.layout(node)) {
      if (o.kind === 'stadttor') { const d = Math.hypot(o.x, o.z) || 1, u = o.x / d, v = o.z / d; for (const s of [-1, 1]) put(o.x + u * 1.6 - v * s * 2.6, o.z + v * 1.6 + u * s * 2.6, 0.8); }
      else if (['burg', 'rathaus'].includes(o.kind) && o.box) put(o.x + Math.sin(o.yaw) * (Math.hypot(...o.box) + 0.5), o.z + Math.cos(o.yaw) * (Math.hypot(...o.box) + 0.5), o.kind === 'burg' ? 1.1 : 0.75);
    }
    return S[node.id] = out;
  },
  // Owner to show (null = unknown place, grey flag); flushFlags() builds the flags anew when one has changed.
  setFlag(node, faction) { const F = this.flagOf = this.flagOf || {}; if (F[node.id] !== faction) { F[node.id] = faction; this.flagsNew = true; } },
  flushFlags() {
    const v = game.view; if (!this.flagsNew || !this.meshes) return; this.flagsNew = false;
    for (const m of this.flags || []) { m.removeFromParent(); m.dispose(); } this.flags = [];
    const lists = {}, all = [], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), add = (geo, mat, list) => { const I = new THREE.InstancedMesh(geo, mat, list.length); list.forEach(([x, y, z, k], i) => I.setMatrixAt(i, M.compose(new THREE.Vector3(x, y, z), Q, new THREE.Vector3(k, k, k)))); I.frustumCulled = false; v.worldRoot.add(I); this.flags.push(I); };
    for (const n of DATA.nodes) { const f = this.flagOf[n.id], key = (f && Heraldry.key(f)) || 'fremd', S = f ? this.flagSpots(n) : this.flagSpots(n).slice(0, 1); (lists[key] = lists[key] || []).push(...S); all.push(...S); }
    this.poleGeo = this.poleGeo || new THREE.CylinderGeometry(0.1, 0.13, 8.4, 5).translate(0, 4.2, 0); this.clothGeo = this.clothGeo || Heraldry.cloth(2.9, 2.6).translate(0, 7, 0);
    this.poleMat = this.poleMat || Fow.patch(new THREE.MeshStandardMaterial({ color: 0x3a2a1a }), true); add(this.poleGeo, this.poleMat, all);
    for (const key in lists) add(this.clothGeo, Heraldry.material(key, true), lists[key]);
  },
  // Footprint radius (clicking, label height).
  radius(node) { const s = node.size || 16; return node.type === 'VILLAGE' ? 6 : node.type === 'PHYLACTERY' ? 8 : s >= 64 ? 20 : s >= 32 ? 13 : 8; }
};

