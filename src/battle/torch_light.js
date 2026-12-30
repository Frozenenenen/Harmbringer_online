// =============================================================================
// Torches and shadows in battle (Kevin, 30.12.2026: "Licht und Schatten mit Fackeln").
// Three layers, from cheap to dear:
// 1. Sun and moon cast shadows over the whole field (one shadow pass, GFX "Schatten").
// 2. Every lit torch warms the ground around it: a glow summed in the tile shader, like baked light, no shadow.
// 3. The torches nearest the camera become real point lights with shadow cube maps, so a figure walking past
//    one throws a moving shadow (GFX "Fackellicht": how many). Their glow then leaves layer 2.
// Torches stand beside doors and in gates, and burn where a figure carries one (part "FackelFlamme").
// They are lit at night and in the evening (TIMES 0 and 3).
// Guards with torches (Kevin, 30.12.2026): at night and in the evening posts and patrols of the living carry a torch;
// it lengthens their sight (TORCH.sight) and they drop it when the fight begins for them (alarmed or dead) – it
// burns on where it fell.
// =============================================================================
const TORCH = {
  max: 24,                 // torches in the ground glow (shader array size)
  statics: 18,             // fixed torches on a field at most
  glow: 9,                 // reach of the ground glow (units)
  color: 0xff9a48,
  power: { 0: 26, 3: 14 }, // candela of a real torch light by time of day (night, evening)
  reach: 22,               // range of a real torch light
  map: 512,                // shadow cube size
  sunMap: 2048,
  sight: 2                 // a guard's torch: + sight (makes up for the night's -2)
};

const Torches = {
  list: [], pool: [], next: 0, markAt: 0,
  uniforms: { hbTorch: { value: Array.from({ length: TORCH.max }, () => new THREE.Vector4()) }, hbTorchCol: { value: new THREE.Color(TORCH.color) } },
  lit() { const b = game.battle; return !!b && (b.time === 0 || b.time === 3); },
  // Rules: who carries a torch (after Alarm.assign and at each new time of day). Unalarmed posts and patrols of the
  // living, not spirits or machines; when the torches go out at dawn they are put away, not dropped.
  arm(b) {
    const lit = b.time === 0 || b.time === 3;
    for (const e of b.units) {
      if (e.side !== 'enemy' || !e.alive) continue;
      const may = lit && e.alert !== 'alarmed' && (e.role === 'post' || e.role === 'patrol') && !e.asleep && !e.def.spectral && e.def.rank !== 'MACHINE' && e.def.rank !== 'UNIQUE';
      if (may && !e.torch) e.torch = true; else if (!lit && e.torch) e.torch = false;
    }
  },
  // The fight begins for a torch bearer: the torch falls to the ground on his tile and burns on.
  drop(e) {
    const b = game.battle; if (!e.torch || !b) return; e.torch = false;
    (b.torchesDown = b.torchesDown || []).push({ q: e.q, r: e.r, h: hash2(e.q, e.r, 35) });
    Battle.log(`${e.def.name} lässt die Fackel fallen.`);
  },
  // Tile shader: add the glow of all torches without a real light (TileRenderer.texture calls this).
  patchTiles(sh) {
    sh.uniforms.hbTorch = this.uniforms.hbTorch; sh.uniforms.hbTorchCol = this.uniforms.hbTorchCol;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nuniform vec4 hbTorch[${TORCH.max}]; uniform vec3 hbTorchCol;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        for (int i = 0; i < ${TORCH.max}; i++) { vec4 t = hbTorch[i]; if (t.w <= 0.0) continue;
          float k = max(0.0, 1.0 - distance(vGround, t.xyz) / ${TORCH.glow.toFixed(1)}); totalEmissiveRadiance += hbTorchCol * diffuseColor.rgb * t.w * k * k; }`);
  },
  // Battle start: shadows on, torches placed, light pool made.
  setup(field) {
    const v = game.view, root = v.battleRoot, c = hexToWorld(field.cq, field.cr);
    let rad = 0; for (const t of field.tiles) if (t) { const p = hexToWorld(t.q, t.r); rad = Math.max(rad, Math.hypot(p.x - c.x, p.z - c.z)); }
    Light.anchor = new THREE.Vector3(c.x, field.tiles.find(t => t) ? field.tiles.find(t => t).y : 0, c.z); Light.reach = rad + 6;
    v.renderer.shadowMap.enabled = true; v.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    const sun = v.sun, S = sun.shadow.camera; sun.castShadow = !!GFX.v.shadows;
    sun.shadow.mapSize.set(TORCH.sunMap, TORCH.sunMap); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04;
    S.left = S.bottom = -(rad + 6); S.right = S.top = rad + 6; S.near = 1; S.far = Math.max(124, rad * 2) * 2.5; S.updateProjectionMatrix();
    this.list = this.places(field).map(p => this.post(p, root));
    this.pool = [];
    for (let i = 0; i < (GFX.v.torches ?? 4); i++) {
      const L = new THREE.PointLight(TORCH.color, 0, TORCH.reach, 2); L.castShadow = !!GFX.v.shadows;
      L.shadow.mapSize.set(TORCH.map, TORCH.map); L.shadow.camera.near = 0.3; L.shadow.camera.far = TORCH.reach; L.shadow.bias = -0.003;
      L.position.set(c.x, -500, c.z); root.add(L); this.pool.push(L);
    }
    this.markAt = 0; this.down = 0;
  },
  // Battle end: the field and its lights are gone with battleRoot; the sun stops casting.
  leave() { FireView.clear(); const v = game.view; if (v.sun) v.sun.castShadow = false; Light.anchor = null; this.list = []; this.pool = []; this.down = 0; this.uniforms.hbTorch.value.forEach(t => t.set(0, 0, 0, 0)); },
  // Fixed torches: beside each door (on the side away from the flag), at the corner of every other house without a door, in gates; at most TORCH.statics.
  places(field) {
    const out = [];
    for (const b of field.buildings) {
      const P = b.plan, d = P && (P.doors || [])[0];
      if (!d) { if (P && hash2(Math.round(P.x), Math.round(P.z), 33) < 0.5) out.push({ x: P.x + P.hx + 0.4, y: b.y, z: P.z + P.hz + 0.4, h: hash2(Math.round(P.x), Math.round(P.z), 34) }); continue; }
      const ew = d.wall === 'E' || d.wall === 'W', s = d.wall === 'E' || d.wall === 'S' ? 0.35 : -0.35;
      out.push({ x: d.x + (ew ? s : -1.4), y: b.y, z: d.z + (ew ? -1.4 : s), h: hash2(Math.round(d.x), Math.round(d.z), 31) });
    }
    for (const t of field.tiles) if (t && t.gate) { const p = hexToWorld(t.q, t.r); out.push({ x: p.x + R * 0.7, y: t.y, z: p.z, h: hash2(t.q, t.r, 32) }); }
    return out.sort((a, b) => a.h - b.h).slice(0, TORCH.statics);
  },
  // A torch on a pole: iron basket, flame and a soft halo. The flame only shows while torches burn.
  post(p, root, kind = 'pole') {
    const g = new THREE.Group(); g.position.set(p.x, p.y, p.z);
    if (kind !== 'pole') return this.small(g, root, kind, p);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 3.2, 5), new THREE.MeshStandardMaterial({ color: 0x3a2a1a, roughness: 0.9 })); pole.position.y = 1.6;
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.7, 6), new THREE.MeshBasicMaterial({ color: 0xffb050, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }));
    flame.position.y = 3.55; flame.userData.noShadow = true;
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.haloTex(), color: 0xff9a48, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
    halo.scale.setScalar(2.6); halo.position.y = 3.5; halo.userData.noShadow = true;
    g.add(pole, flame, halo); root.add(g);
    return { g, flame, halo, at: new THREE.Vector3(p.x, p.y + 3.6, p.z), phase: p.h * 50 };
  },
  // Hand torch (child of a guard's figure, in his left hand) or a torch lying on the ground.
  small(g, root, kind, p) {
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.1, 5), new THREE.MeshStandardMaterial({ color: 0x3a2a1a, roughness: 0.9 }));
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.5, 6), new THREE.MeshBasicMaterial({ color: 0xffb050, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }));
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.haloTex(), color: 0xff9a48, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
    flame.userData.noShadow = halo.userData.noShadow = true; halo.scale.setScalar(2);
    if (kind === 'hand') { g.position.set(0.55, 1.5, 0.3); g.rotation.z = -0.25; stick.position.y = 0; flame.position.y = 0.75; halo.position.y = 0.75; }
    else { g.rotation.y = p.h * Math.PI * 2; stick.rotation.z = Math.PI / 2 - 0.12; stick.position.set(0, 0.12, 0); flame.rotation.z = -Math.PI / 2 + 0.5; flame.position.set(0.68, 0.22, 0); halo.position.set(0.7, 0.3, 0); }
    g.add(stick, flame, halo); root.add(g);
    return { g, flame, halo, at: new THREE.Vector3(), phase: (p.h || 0) * 50, moving: true };
  },
  haloTex() {
    if (this._halo) return this._halo; const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d');
    const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,220,160,1)'); gr.addColorStop(0.35, 'rgba(255,150,60,0.45)'); gr.addColorStop(1, 'rgba(255,120,40,0)');
    x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return (this._halo = new THREE.CanvasTexture(cv));
  },
  // Torches carried by figures: the part "FackelFlamme" of a unit model, looked up once per unit.
  carried() {
    const out = [], b = game.battle; if (!b) return out;
    for (const u of b.units) {
      if (!u.view) continue;
      if (u.view.torch && (!u.torch || !u.alive)) { u.view.torch.g.removeFromParent(); u.view.torch = null; }
      if (u.torch && u.alive && !u.view.torch) u.view.torch = this.post({ x: 0, y: 0, z: 0, h: (u.id || 0) * 0.37 % 1 }, u.view.group, 'hand');
      if (u.view.torch) { const t = u.view.torch; t.flame.getWorldPosition(t.at); t.flame.visible = t.halo.visible = true; out.push(t); }
      if (!u.alive) continue;
      if (u.view.flame === undefined) { let f = null; u.view.group.traverse(o => { if (!f && /FackelFlamme/.test(o.name)) f = o; }); u.view.flame = f; }
      if (u.view.flame && u.view.flame.visible !== false) out.push({ at: u.view.flame.getWorldPosition(new THREE.Vector3()), phase: u.id * 7.3 || 0, carried: true });
    }
    return out;
  },
  // Shadows: every solid mesh of the field casts and receives; leaf cards get depth materials that respect their cut-outs.
  mark() {
    const on = !!GFX.v.shadows; if (!on) return;
    const one = o => {
      if (!(o.isMesh || o.isInstancedMesh) || o.userData.noShadow || o.userData.shadowSet) return; o.userData.shadowSet = true;
      const m = Array.isArray(o.material) ? o.material[0] : o.material; if (!m || m.isMeshBasicMaterial || m.isSpriteMaterial || m.isShaderMaterial) return;
      if (m.transparent && m.opacity < 0.95) { o.receiveShadow = true; return; }
      o.castShadow = o.receiveShadow = true;
      if (m.alphaTest > 0 && m.map) {
        o.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: m.map, alphaTest: m.alphaTest });
        o.customDistanceMaterial = new THREE.MeshDistanceMaterial({ map: m.map, alphaTest: m.alphaTest });
      }
    };
    game.view.battleRoot.traverse(one);
    for (const m of game.view.tiles.meshes) { m.receiveShadow = true; m.castShadow = true; }
  },
  // Every frame in battle: flicker, pick the nearest torches for the real lights, the rest goes to the ground glow.
  update(now) {
    if (!game.battle || !game.view.sun) return;
    if (now > this.markAt) { this.markAt = now + 700; this.mark(); }
    const down = game.battle.torchesDown || [];
    while ((this.down || 0) < down.length) {      // newly dropped torches lie where they fell
      const d = down[this.down || 0]; this.down = (this.down || 0) + 1; const t = game.battle.field.get(d.q, d.r), p = hexToWorld(d.q, d.r);
      const lying = this.post({ x: p.x, y: t ? t.y : 0, z: p.z, h: d.h }, game.view.battleRoot, 'ground'); lying.flame.getWorldPosition(lying.at); lying.ground = true; this.list.push(lying);
    }
    const lit = this.lit(), b = game.battle, power = TORCH.power[b.time] || 0;
    for (const t of this.list) { const on = lit || t.ground; t.flame.visible = t.halo.visible = on; if (on) { const f = 0.85 + 0.15 * Math.sin(now * 0.013 + t.phase) * Math.sin(now * 0.0071 + t.phase * 2); t.flame.scale.set(1, f, 1); t.halo.material.opacity = 0.45 * f; } }
    const all = (lit ? this.list : this.list.filter(t => t.ground)).concat(this.carried(), FireView.sources()), piv = game.view.cam.pivot;
    all.sort((a, c) => a.at.distanceToSquared(piv) - c.at.distanceToSquared(piv));
    this.pool.forEach((L, i) => {
      const t = all[i]; if (!t) { L.intensity = 0; L.position.y = -500; L.shadow.autoUpdate = false; return; }      // unused: no shadow passes
      const f = 0.82 + 0.18 * Math.sin(now * 0.017 + t.phase) * Math.sin(now * 0.0053 + t.phase * 3);
      L.position.copy(t.at); L.intensity = (t.fire ? Math.max(power, 14) * t.mul : power) * f; L.distance = TORCH.reach * (t.mul || 1); L.shadow.autoUpdate = true;
    });
    const U = this.uniforms.hbTorch.value;
    for (let i = 0; i < TORCH.max; i++) { const t = all[i + this.pool.length]; if (t) U[i].set(t.at.x, t.at.y - 3, t.at.z, 0.9 * (t.fire ? Math.max(power, 14) * t.mul : power) / 16); else U[i].w = 0; }
  }
};
