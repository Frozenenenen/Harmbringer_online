// =============================================================================
// Houses and scenery on the battlefield as 3D models. A house stands there complete; its roof and walls go (only a low
// wall and the floor stay) while somebody is inside, it hides a unit or the pointer aims through it. Trees turn to glass.
// =============================================================================
const HOUSE_VIEW = { unit: 0.75, step: 90, lowWall: 2 / 0.75 };      // metres per unit, milliseconds between checks, length of a wall piece in units
Object.assign(BattleView, {
  buildScenery(field) {
    const root = this.scenery = new THREE.Group(); game.view.battleRoot.add(root); this.blocks = []; this.nextCheck = 0;
    for (const b of field.buildings) if (b.plan) this.buildHouse(b, root);
    for (const p of field.props) this.buildThing(p, root);
    this.buildPlants(field, root); this.buildFlags(field, root);
  },
  // Flags of the owner: on towers, beside doors and gates, some free in the place. Spirits raise none. They block nothing.
  buildFlags(field, root) {
    const node = field.node, f = node && !node.encounter && Campaign.owner(node), H = f && Heraldry.of(f); if (!H || H.wild) return;
    const put = (x, y, z, o) => { const g = Heraldry.flag(f, o); g.position.set(x, y, z); root.add(g); };
    for (const b of field.buildings) {
      const h = hash2(b.tiles[0].q, b.tiles[0].r, 790); if (b.key === 'walltower') { const p = hexToWorld(b.tiles[0].q, b.tiles[0].r); if (h < 0.7) put(p.x, b.tiles[0].y + 0.2, p.z, { pole: 6.6, w: 2.6, h: 2.3 }); continue; }
      if (!b.plan) continue; const P = b.plan, d = (P.doors || [])[0];
      if (!d) { put(P.x + P.hx + 0.3, b.y, P.z + P.hz + 0.3, { pole: 10, w: 3.2, h: 2.9 }); continue; }
      if (h > 0.6 && !['hall', 'manor', 'church'].includes(b.key)) continue; const ew = d.wall === 'E' || d.wall === 'W', s = d.wall === 'E' || d.wall === 'S' ? 0.35 : -0.35;
      put(d.x + (ew ? s : 1.5), b.y, d.z + (ew ? 1.5 : s), { pole: 6, w: 2.2, h: 2 });
    }
    let n = 0; for (const t of field.tiles) {      // free ones stand on the corner between tiles
      if (!t || t.solid || t.building !== null || t.walkway || field.isWater(t) || n >= 5) continue; const D = hexDistance(t.q, t.r, field.cq, field.cr); if (D < 2 || D > field.core / 2 || hash2(t.q, t.r, 795) > 0.05) continue;
      const p = hexToWorld(t.q, t.r); put(p.x + R * 0.92, t.y, p.z, { pole: 5.6, w: 2.1, h: 1.9 }); n++;
    }
  },
  // scale: metres of the model -> units; m.size comes from the file.
  model(kind, look, parent, set) {
    const m = WorldModels.pick(kind, look); if (!m) return;
    WorldModels.prop(kind, look, o => { set(o, m); parent.add(o); });
  },
  buildHouse(b, root) {
    const P = b.plan, tpl = DATA.buildings[b.key], solid = !b.doors.length, kind = solid || tpl.open ? 'b_' + b.key : `b_${b.key}_${P.turned ? 'd' : 'g'}`, whole = new THREE.Group(), low = new THREE.Group();
    root.add(whole, low); low.visible = !!tpl.open;
    if (!tpl.open) this.model(kind, b.look, whole, (o, m) => { o.scale.setScalar(m.size / HOUSE_VIEW.unit); o.position.set(P.x, b.y, P.z); o.rotation.y = P.flip ? Math.PI : 0; });
    const box = new THREE.Box3(new THREE.Vector3(P.x - P.hx, b.y, P.z - P.hz), new THREE.Vector3(P.x + P.hx, b.y + (b.key === 'church' ? 14 : solid ? 13 : 9), P.z + P.hz));
    if (!solid) {
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(P.hx * 2, P.hz * 2).rotateX(-Math.PI / 2), this.floorMat(b)); floor.position.set(P.x, b.y + 0.05, P.z); floor.receiveShadow = true; low.add(floor, this.hexLines(b)); this.furnish(b, low);
      b.low = low; this.buildLowWalls(b, tpl.low);
    }
    this.blocks.push({ box, whole, low, building: b, solid, always: !!tpl.open });
  },
  // Outlines of the tiles inside, so distances stay readable on the wooden floor.
  hexLines(b) {
    const v = []; for (const t of b.tiles) { const p = hexToWorld(t.q, t.r); for (let i = 0; i < 6; i++) for (const k of [i, i + 1]) { const a = k * Math.PI / 3; v.push(p.x + Math.cos(a) * R * 0.95, b.y + 0.075, p.z + Math.sin(a) * R * 0.95); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); return new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0x2a2018, transparent: true, opacity: 0.55 }));
  },
  // A few things in the corners; they stand in nobody's way.
  furnish(b, low) {
    const P = b.plan, set = { barn: ['heuhaufen', 'heuhaufen', 'k_karren2'], church: ['k_sarkophag', 'k_heiligenbild'], chapel: ['k_heiligenbild'], cloister: ['k_kisten', 'k_faesser'], granary: ['k_kisten', 'k_faesser', 'k_kisten'], smithy: ['holzstapel', 'k_kisten'], inn: ['k_faesser', 'k_faesser', 'k_kisten'] }[b.key] || ['k_kisten', 'k_faesser'], corner = [[-1, -1], [1, 1], [1, -1], [-1, 1]];
    set.forEach((k, i) => { const [u, v] = corner[(i + Math.floor(b.look * 4)) % 4], s = { heuhaufen: 2.2, k_karren2: 2.4, k_sarkophag: 2, k_heiligenbild: 2.6, holzstapel: 2 }[k] || 1.4, x = P.x + u * (P.hx - 0.9), z = P.z + v * (P.hz - 0.9); if ((P.doors || []).some(d => Math.hypot(d.x - x, d.z - z) < 2.4)) return; this.model(k, 0.3, low, o => { o.scale.setScalar(s); o.position.set(x, b.y + 0.05, z); o.rotation.y = i * 1.3; }); });
  },
  floorMat(b) {
    this.floors = this.floors || {}; const wood = DATA.buildings[b.key].floor === 'WOOD_FLOOR', key = wood ? 'w' : 's';
    if (!this.floors[key]) {
      const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext && c.getContext('2d');
      if (x && x.fillRect) x.fillStyle = wood ? '#6b4f34' : '#77726a', x.fillRect(0, 0, 128, 128);
      if (x && x.fillRect) for (let i = 0; i < 8; i++) for (let j = 0; j < (wood ? 3 : 8); j++) { const k = 0.82 + 0.3 * hash2(i, j, 77), rgb = wood ? [142, 108, 74] : [140, 134, 122]; x.fillStyle = `rgb(${rgb.map(v => Math.round(v * k))})`; wood ? x.fillRect(i * 16, j * 64 - (i % 2) * 32, 15, 63) : x.fillRect(i * 16, j * 16, 15, 15); }
      const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; this.floors[key] = t;
    }
    const t = this.floors[key].clone(); t.needsUpdate = true; t.repeat.set(b.plan.hx / 2, b.plan.hz / 2); return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 });
  },
  // Low walls round the plan, with gaps for doors and where a wall was broken down.
  buildLowWalls(b, kind) {
    const P = b.plan, f = game.battle ? game.battle.field : null, gaps = (P.doors || []).map(d => ({ wall: d.wall, at: d.wall === 'E' || d.wall === 'W' ? d.z : d.x, half: 1.35 }));
    for (const o of b.outward) if (o.t.edges[o.e] === 'COVER') { const p = hexToWorld(o.t.q, o.t.r); gaps.push({ wall: o.wall, at: o.wall === 'E' || o.wall === 'W' ? p.z : p.x, half: 2 }); }
    const group = new THREE.Group(); b.low.add(group); b.lowWalls = group;
    for (const [wall, c, h, fix, yaw] of [['N', P.x, P.hx, P.z - P.hz, Math.PI], ['S', P.x, P.hx, P.z + P.hz, 0], ['W', P.z, P.hz, P.x - P.hx, -Math.PI / 2], ['E', P.z, P.hz, P.x + P.hx, Math.PI / 2]]) {
      let runs = [[c - h, c + h]];
      for (const g of gaps) if (g.wall === wall) runs = runs.flatMap(([a, z]) => g.at + g.half <= a || g.at - g.half >= z ? [[a, z]] : [[a, g.at - g.half], [g.at + g.half, z]].filter(([s, e]) => e - s > 0.15));
      for (const [a, z] of runs) { const n = Math.max(1, Math.round((z - a) / HOUSE_VIEW.lowWall)), len = (z - a) / n;
        for (let i = 0; i < n; i++) { const at = a + (i + 0.5) * len; this.model('bw_' + kind, 0, group, (o, m) => { const s = m.size / HOUSE_VIEW.unit; o.scale.set(s * len / HOUSE_VIEW.lowWall, s, s); o.position.set(wall === 'N' || wall === 'S' ? at : fix, b.y, wall === 'N' || wall === 'S' ? fix : at); o.rotation.y = yaw; }); } }
    }
  },
  buildThing(p, root) {
    const whole = new THREE.Group(), glass = new THREE.Group(); glass.visible = false; root.add(whole, glass); p.view = { whole, glass };      // fire.js removes burnt things
    this.model(p.kind, p.look, whole, o => { o.scale.setScalar(p.size); o.position.set(p.x, p.y - 0.04 * p.size, p.z); o.rotation.y = p.yaw; });
    if (p.low) return;
    this.model(p.kind, p.look, glass, o => { const m = o.material = o.material.clone(); m.transparent = true; m.opacity = 0.22; m.depthWrite = false; o.castShadow = false; o.scale.setScalar(p.size); o.position.set(p.x, p.y - 0.04 * p.size, p.z); o.rotation.y = p.yaw; });
    const w = Math.min(3.2, p.size * 0.32) * (p.tiles.length > 2 ? 1.3 : 1); this.blocks.push({ box: new THREE.Box3(new THREE.Vector3(p.x - w, p.y + p.size * 0.12, p.z - w), new THREE.Vector3(p.x + w, p.y + p.size * 0.8, p.z + w)), whole, low: glass, prop: p });
  },
  // Small plants, things along the walls of houses and the land around the field: many copies, one draw call per model.
  buildPlants(field, root) {
    const lists = new Map(), add = (kind, look, x, y, z, size, yaw) => { const m = WorldModels.pick(kind, look); if (!m) return; if (!lists.has(m)) lists.set(m, { kind, look, at: [] }); lists.get(m).at.push([x, y, z, size, yaw]); };
    const pickOf = (R0, q, r, s, f) => { for (const [k, c] of Object.entries(R0 || {})) if (hash2(q, r, s++) < c) f(k, hash2(q, r, s + 50), hash2(q, r, s + 60) * Math.PI * 2); };
    for (const t of field.tiles) {
      if (!t || t.building !== null || t.solid || t.walkway || t.gate) continue; const p = hexToWorld(t.q, t.r);
      pickOf(SCENERY.plants[t.floor], t.q, t.r, 700, (k, h, a) => { const d = R * (0.5 + 0.3 * h), G = k === 'grabstein'; add(k, h, p.x + (G ? 0 : Math.cos(a) * d), t.y - 0.05, p.z + (G ? -R * 0.5 : Math.sin(a) * d), (OBJECT_KINDS[k] || [2])[0] * (0.85 + 0.4 * h), G ? 0 : a); });
    }
    for (const b of field.buildings) if (b.plan && b.doors.length) b.outward.forEach((o, i) => {
      if (!o.n || o.n.solid || o.t.edges[o.e] !== 'WALL' || hash2(o.t.q, o.t.r, 730 + o.e) > 0.22) return; const p = hexToWorld(o.t.q, o.t.r), P = b.plan, ew = o.wall === 'E' || o.wall === 'W', k = SCENERY.beside[Math.floor(hash2(o.t.q, o.t.r, 740 + i) * SCENERY.beside.length)], s = { holzstapel: 2.4, k_faesser: 1.5, k_kisten: 1.4, busch: 2.0, heuhaufen: 2.0 }[k];
      const at = ew ? [o.wall === 'E' ? P.x + P.hx + 0.75 : P.x - P.hx - 0.75, p.z] : [p.x, o.wall === 'S' ? P.z + P.hz + 0.75 : P.z - P.hz - 0.75]; if ((P.doors || []).some(d => Math.hypot(d.x - at[0], d.z - at[1]) < 2.6)) return; add(k, 0.4, at[0], o.n.y, at[1], s, ew ? Math.PI / 2 : 0); });
    // Land around the field: the trees of the world map, thinner.
    const w = game.world, O = 34; for (let r = field.r0 - O; r < field.r0 + field.size + O; r++) for (let q = field.q0 - O; q < field.q0 + field.size + O; q++) {
      if (field.contains(q, r) || !inMap(q, r)) continue; const fk = w.floorKeyAt(q, r), share = SCENERY.share[fk]; const p = hexToWorld(q, r), y = w.heightAt(q, r);
      if (share && hash2(q, r, 760) < share * 1.3) { const E = Object.entries(SCENERY.kinds[fk]).filter(([k]) => SCENERY.things[k][3] === undefined); let x = hash2(q, r, 761) * E.reduce((s, e) => s + e[1], 0); for (const [k, c] of E) if ((x -= c) < 0) { add(k, hash2(q, r, 762), p.x, y - 0.1, p.z, SCENERY.things[k][2], hash2(q, r, 763) * 6.28); break; } }
      else pickOf(SCENERY.plants[fk], q, r, 700, (k, h, a) => { if (h < 0.4 && k !== 'grabstein') add(k, h * 2.5, p.x, y - 0.05, p.z, (OBJECT_KINDS[k] || [2])[0], a); });
    }
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
    for (const { kind, look, at } of lists.values()) WorldModels.prop(kind, look, o => {
      const I = new THREE.InstancedMesh(o.geometry, o.material, at.length); at.forEach(([x, y, z, s, a], i) => I.setMatrixAt(i, M.compose(new THREE.Vector3(x, y, z), Q.setFromAxisAngle(Y, a), new THREE.Vector3(s, s, s)))); I.frustumCulled = false; I.castShadow = true; I.receiveShadow = true; root.add(I); });
  },
  // Opens houses and turns trees to glass where they hide something; called every frame.
  updateScenery(now) {
    const b = game.battle; if (!this.blocks || !b || !b.field || now < this.nextCheck) return; this.nextCheck = now + HOUSE_VIEW.step;
    const cam = game.view.camera.position, ray = this.sray = this.sray || new THREE.Ray(), hit = new THREE.Vector3(), units = b.units.filter(u => u.alive && u.view), heads = units.map(u => u.view.group.position.clone().add(new THREE.Vector3(0, 1.2, 0)));
    const mouse = game.input && game.input.mouse ? game.view.raycaster.ray : null, reach = b.current && b.current.side === 'player' && b.reach ? new Set(b.reach.tiles) : null, inside = new Set(units.map(u => { const t = b.field.get(u.q, u.r); return t ? t.building : null; }));
    for (const B of this.blocks) {
      let open = !!B.always; const bld = B.building;
      if (!open && bld && !B.solid) open = bld.broken || inside.has(bld.id) || !!(reach && bld.tiles.some(t => reach.has(t)));
      if (!open) open = heads.some(h => { const x = h.x - cam.x, y = h.y - cam.y, z = h.z - cam.z, L = Math.hypot(x, y, z); ray.set(cam, new THREE.Vector3(x / L, y / L, z / L)); const p = ray.intersectBox(B.box, hit); return p && p.distanceTo(cam) < L - 1.5; });
      if (!open && mouse) open = !!mouse.intersectBox(B.box, hit);
      if (B.solid) { B.whole.traverse(o => { if (!o.isMesh) return; if (!o.userData.own) { o.userData.own = o.material; o.userData.glass = o.material.clone(); Object.assign(o.userData.glass, { transparent: true, opacity: 0.35, depthWrite: false }); } o.material = open ? o.userData.glass : o.userData.own; }); continue; }
      if (B.whole.visible === !open) continue;
      B.whole.visible = !open; B.low.visible = open;
    }
  }
});
