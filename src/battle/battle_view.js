// =============================================================================
// Battle view helpers (three.js objects for units, overlays and edges)
// =============================================================================
const BattleView = {
  shapeGeometry(shape) {
    let g;
    switch (shape) {
      case 'cone': g = new THREE.ConeGeometry(0.9, 2.4, 8); break;
      case 'capsule': g = new THREE.CapsuleGeometry(0.7, 1.2, 4, 8); break;
      case 'box': g = new THREE.BoxGeometry(1.5, 1.9, 1.5); break;
      case 'sphere': g = new THREE.SphereGeometry(0.9, 14, 10); break;
      case 'cylinder': g = new THREE.CylinderGeometry(0.7, 0.7, 2.2, 10); break;
      default: g = new THREE.OctahedronGeometry(1.1); g.scale(1, 1.6, 1);
    }
    g.computeBoundingBox();
    g.translate(0, -g.boundingBox.min.y, 0);      // stand on y = 0
    return g;
  },
  init(field) {
    const root = game.view.battleRoot;
    // Overlays: flat hexagons (reach / targets / path / sight cones).
    const geo = new THREE.CylinderGeometry(R * 0.86, R * 0.86, 0.1, 6);
    geo.rotateY(Math.PI / 6);
    const cap = field.size * field.size;
    const mk = (opacity) => {
      const m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity, depthWrite: false }), cap);
      m.setColorAt(0, new THREE.Color(1, 1, 1)); m.count = 0; m.frustumCulled = false; m.renderOrder = 2;
      root.add(m); return m;
    };
    this.overlay = mk(0.5);
    this.pathOverlay = mk(0.75);
    this.coneOverlay = mk(0.22);
    // Active unit ring.
    this.ring = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.16, 6, 24), new THREE.MeshBasicMaterial({ color: 0xd8b030 }));
    this.ring.rotation.x = Math.PI / 2; this.ring.visible = false;
    root.add(this.ring);
    this.buildEdges(field);
    this.buildScenery(field);
  },
  setOverlay(mesh, list) {
    const m = mesh.instanceMatrix.array, c = mesh.instanceColor.array, col = new THREE.Color();
    list.forEach((it, i) => {
      const p = hexToWorld(it.t.q, it.t.r), o = i * 16;
      m.fill(0, o, o + 16); m[o] = 1; m[o + 5] = 1; m[o + 10] = 1; m[o + 15] = 1;
      m[o + 12] = p.x; m[o + 13] = surfaceY(it.t) + 0.08 + (it.lift || 0); m[o + 14] = p.z;
      col.set(it.color); c[i * 3] = col.r; c[i * 3 + 1] = col.g; c[i * 3 + 2] = col.b;
    });
    mesh.count = list.length;
    mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true;
  },
  buildEdges(field) {
    const root = game.view.battleRoot;
    this.edgeMeshes = [];
    this.optionalEdges = new THREE.Group();
    const props = this.coverProps = new THREE.Group();      // fences and stones as real things: field walls, barrels, crates, carts
    root.add(this.optionalEdges, props);
    const wallGeo = new THREE.BoxGeometry(R, 1.5, 0.3); wallGeo.translate(0, 0.75, 0);
    const tri = new THREE.Shape([new THREE.Vector2(-0.35, 0), new THREE.Vector2(0.35, 0), new THREE.Vector2(0, 0.8)]);
    const coverGeo = new THREE.ExtrudeGeometry(tri, { depth: R * 0.9, bevelEnabled: false });
    coverGeo.translate(0, 0, -R * 0.45); coverGeo.rotateY(Math.PI / 2);
    const mats = {
      WALL: new THREE.MeshStandardMaterial({ color: 0x9a2a22, roughness: 0.8 }),
      COVER: new THREE.MeshStandardMaterial({ color: 0xd8b830, roughness: 0.8 }),
      WALL_DESTRUCTIBLE: new THREE.MeshStandardMaterial({ color: 0xd8742a, roughness: 0.8 }),
      WALL_TRANSPARENT: new THREE.MeshStandardMaterial({ color: 0x4a7ad0, transparent: true, opacity: 0.45 }),
      GATE: new THREE.MeshStandardMaterial({ color: 0x6a4424, roughness: 0.9 }),
      city: new THREE.MeshStandardMaterial({ color: 0x8c877c, roughness: 0.95, flatShading: true }),
      palisade: new THREE.MeshStandardMaterial({ color: 0x7a5a32, roughness: 0.95 })
    };
    for (const t of field.tiles) {
      if (!t) continue;
      for (let d = 0; d < 6; d++) {
        const type = t.edges[d];
        if (type === 'OPEN') continue;
        const n = field.neighborTile(t, d);
        if (n && n.edges[opposite(d)] === type && field.index(n) < field.index(t)) continue;   // draw shared edges once
        const info = field.edgeInfoOf(t, d), kind = info && info.kind;
        const mat = kind === 'city' ? mats.city : kind === 'palisade' ? mats.palisade : mats[type];
        // Per-mesh material so breakable targets can glow; walls span from the lower to the higher tile.
        const mesh = new THREE.Mesh(type === 'COVER' ? coverGeo : wallGeo, info ? mat.clone() : mat);
        const ed = edgeDirection(d), p = hexToWorld(t.q, t.r);
        const lo = Math.min(t.y, n ? n.y : t.y), hi = Math.max(t.y, n ? n.y : t.y);
        mesh.position.set(p.x + ed.x * INRADIUS, type === 'COVER' ? hi : lo, p.z + ed.z * INRADIUS);
        if (type !== 'COVER') mesh.scale.y = (hi - lo + (kind === 'city' ? 1.3 : kind === 'gate' ? 2.2 : 1.5)) / 1.5;
        if (kind === 'city' || kind === 'gate') mesh.scale.z = 2.2;
        mesh.rotation.y = -d * Math.PI / 3;
        mesh.userData.edge = { type, q: t.q, r: t.r, d, kind };
        // Walls (buildings, city wall) are always shown; fences and stones only with the edge display.
        const alwaysShown = type !== 'COVER' || t.building !== null || (n && n.building !== null);
        // The boxes only serve picking and the red glow of breakable walls; what one sees are models.
        const piece = kind === 'city' ? 'bw_city' : kind === 'gate' ? 'bw_gate' : kind === 'palisade' ? 'bw_palisade' : null, house = t.building !== null || (n && n.building !== null);
        mesh.userData.shown = type === 'COVER' ? !house : !(piece || house); mesh.visible = mesh.userData.shown;
        if (piece && WorldModels.has(piece)) this.model(piece, 0, props, (o, m) => {
          const s = m.size / HOUSE_VIEW.unit, out = hexDistance(t.q, t.r, field.cq, field.cr) > hexDistance((n || t).q, (n || t).r, field.cq, field.cr);
          o.scale.set(s, kind === 'city' ? s * (hi - lo + 1.3) / 4.4 : s, s); o.position.set(p.x + ed.x * INRADIUS, lo - 0.02, p.z + ed.z * INRADIUS); o.rotation.y = Math.atan2(ed.x, ed.z) + (out ? Math.PI : 0); });
        if (type === 'COVER' && house) this.model('steine', hash2(t.q, t.r, d), props, o => { o.scale.setScalar(2.6); o.position.set(p.x + ed.x * INRADIUS, lo - 0.1, p.z + ed.z * INRADIUS); });
        (alwaysShown ? game.view.battleRoot : this.optionalEdges).add(mesh);
        this.edgeMeshes.push(mesh);
        if (type === 'COVER' && !alwaysShown) {
          const h = hash2(t.q, t.r, 910 + d), kind = this.coverKind(t, d), size = { k_sarkophag: R * 0.6, k_scheiterhaufen: R * 0.62, k_steinmauer: R * 1.02, k_flechtzaun: R * 1.02, k_faesser: R * 0.5, k_kisten: R * 0.42, k_karren2: R * 0.8 }[kind];
          WorldModels.prop(kind, h, o => { o.scale.setScalar(size); if (kind === 'k_steinmauer') o.scale.y *= 1.6; o.position.set(p.x + ed.x * INRADIUS, lo - 0.05, p.z + ed.z * INRADIUS); o.rotation.y = -d * Math.PI / 3 + (kind === 'k_steinmauer' ? Math.PI / 2 : 0); props.add(o); });
        }
      }
    }
    this.optionalEdges.visible = game.showEdges;
  },
  // What stands on a cover edge drawn from tile t (the one with the smaller index): field wall, wattle fence, barrels, ... (fire.js asks too).
  coverKind(t, d) { const h = hash2(t.q, t.r, 910 + d); return h < 0.34 ? 'k_steinmauer' : h < 0.62 ? 'k_flechtzaun' : h < 0.72 ? 'k_faesser' : h < 0.82 ? 'k_kisten' : h < 0.9 ? 'k_karren2' : ((game.battle || {}).node || {}).type === 'CHRISTIAN' ? 'k_sarkophag' : 'k_scheiterhaufen'; },
  rebuildEdges(field) {
    for (const m of this.edgeMeshes) if (m.parent) m.parent.remove(m);
    for (const g of [this.optionalEdges, this.coverProps]) if (g && g.parent) g.parent.remove(g);
    this.buildEdges(field);
    // A house with a hole in its wall stays open.
    for (const b of field.buildings) if (b.plan && b.low && b.outward.some(o => o.t.edges[o.e] === 'COVER')) { b.broken = true; b.low.remove(b.lowWalls); this.buildLowWalls(b, DATA.buildings[b.key].low); }
  },
  // Breakable edges the current unit can hit glow red.
  markEdges(list) {
    const keys = new Set((list || []).map(x => x.key));
    for (const m of this.edgeMeshes) {
      if (!m.material.emissive || !m.userData.edge.kind) continue;
      const f = game.battle.field, t = f.get(m.userData.edge.q, m.userData.edge.r);
      const on = !!(t && keys.has(f.edgeKey(t, m.userData.edge.d))); m.material.emissive.setHex(on ? 0x7a1010 : 0x000000); if (m.userData.shown === false) { m.visible = on; m.material.transparent = true; m.material.opacity = 0.55; }
    }
  },
  hoverRing(u) {
    if (!this.hring) {
      this.hring = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.12, 6, 24), new THREE.MeshBasicMaterial({ color: 0x7ad0ff, depthTest: false, transparent: true, opacity: 0.9 }));
      this.hring.rotation.x = Math.PI / 2; this.hring.renderOrder = 10;
    }
    if (!u || !u.alive) { if (this.hring.parent) this.hring.parent.remove(this.hring); return; }
    game.view.battleRoot.add(this.hring);
    this.hring.position.copy(u.view.group.position).add(new THREE.Vector3(0, 0.5, 0));
  },
  starGeometry() {
    if (this._star) return this._star;
    const sh = new THREE.Shape(), n = 12;
    for (let i = 0; i <= 2 * n; i++) { const a = i / (2 * n) * Math.PI * 2, r = i % 2 ? 1.55 : 2.0; i ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(r, 0); }
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.35, bevelEnabled: false });
    g.rotateX(-Math.PI / 2); g.translate(0, -0.17, 0);
    return (this._star = g);
  },
  // Hit effect: a short burst in the color of the power type.
  burst(u, power) {
    if (!u.view) return;
    const col = POWER_COLORS[power] || 0xffffff, g = new THREE.Group(), p = u.view.group.position;
    const mat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.9, depthWrite: false });
    const geo = new THREE.SphereGeometry(0.22, 6, 4), parts = [];
    for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(geo, mat); const a = i / 9 * Math.PI * 2; m.userData.v = new THREE.Vector3(Math.cos(a) * 3, 2 + (i % 3), Math.sin(a) * 3); parts.push(m); g.add(m); }
    g.position.set(p.x, p.y + 2.2, p.z); game.view.battleRoot.add(g);
    tween(0.45, k => { for (const m of parts) m.position.copy(m.userData.v).multiplyScalar(k * 0.6); mat.opacity = 0.9 * (1 - k); }).then(() => { game.view.battleRoot.remove(g); mat.dispose(); });
  },
  // Corpses on the field: a small heap of bones per tile with fallen creatures.
  syncCorpses() {
    const b = game.battle; if (!b || !b.corpses) return;
    b.corpseViews = b.corpseViews || new Map();
    for (const [i, n] of b.corpses) {
      let v = b.corpseViews.get(i);
      if (n > 0 && !v) {
        const t = b.field.tiles[i], w = hexToWorld(t.q, t.r);
        v = new THREE.Group();
        const mat = new THREE.MeshStandardMaterial({ color: 0xb8ae94, roughness: 0.9, flatShading: true });
        for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.1, 4), mat); m.rotation.z = Math.PI / 2; m.rotation.y = k * 0.9; m.position.set((k - 1.5) * 0.25, 0.12 + k * 0.03, (k % 2) * 0.3 - 0.15); v.add(m); }
        const sk = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), mat); sk.position.set(0.5, 0.25, 0.3); v.add(sk);
        v.position.set(w.x + 1.1, surfaceY(t), w.z - 0.8);
        game.view.battleRoot.add(v); b.corpseViews.set(i, v);
      } else if (n <= 0 && v) { game.view.battleRoot.remove(v); b.corpseViews.delete(i); }
    }
  },
  createUnit(u) {
    const def = u.def, s = 1.0 + 0.35 * def.size;
    const group = new THREE.Group();
    const tpl = FigureStyle.template(u.type);
    let body = FigureStyle.cardBody(u), rig = null;
    if (body) { /* cardboard */ } else if (tpl) {
      // Figure: a human is 2.8 * 1.2 units tall; the model already carries its size, so `size` only adds a little.
      body = tpl.clone(true);
      body.scale.setScalar(2.8 * figureSize(tpl.userData.height) * (1 + 0.1 * (def.size - 1)) * (FIGURE_SCALE[u.type] || 1));
      rig = Rig.attach(u, body);
      body.traverse(o => { if (o.isLOD) o.levels.slice(0, -1).forEach(l => l.object.traverse(m => { if (m.isMesh) m.raycast = () => {}; })); });      // the mouse only meets the simplest level
      FigureStyle.tint(u, body);
      if (def.spectral) body.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.7; } });
    } else {
      body = new THREE.Mesh(this.shapeGeometry(def.shape),
        new THREE.MeshStandardMaterial({ color: def.color, roughness: 0.6, flatShading: true, transparent: def.spectral, opacity: def.spectral ? 0.75 : 1 }));
      body.scale.setScalar(s);
    }
    body.position.y = 0.35 + (def.flying ? 1.2 : 0);
    body.rotation.order = 'YXZ';                       // turn first, then lean forward/back (animations)
    body.userData.y0 = body.position.y; body.userData.s0 = body.scale.y;
    body.traverse(o => { if (o.isMesh) o.userData.unitId = u.id; });
    const pedColor = u.side === 'player' ? DATA.factions.UNDEAD.color : DATA.factions[u.faction].color;
    // Friend or foe is readable from the shape, not only the color: smooth hexagon vs. jagged star.
    const ped = new THREE.Mesh(u.side === 'player' ? new THREE.CylinderGeometry(1.7, 1.9, 0.35, 6) : BattleView.starGeometry(), new THREE.MeshStandardMaterial({ color: pedColor, roughness: 0.7 }));
    ped.rotation.y = Math.PI / 6; ped.position.y = 0.17;
    body.userData.unitId = ped.userData.unitId = u.id;
    // Token mode: a flat disc in the unit color instead of the figure.
    const token = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.3, 16), new THREE.MeshStandardMaterial({ color: def.color, roughness: 0.6 }));
    token.position.y = 0.5; token.visible = false; token.userData.unitId = u.id;
    group.add(ped, body, token);
    const el = document.createElement('div');
    el.className = 'unitLabel';
    el.innerHTML = `<span class="alertMark"></span><div class="awbar"><div></div></div><span class="tokName">${esc(def.name)}</span><span class="stIcons"></span><span class="stackCount"></span><div class="hpbar ${u.side === 'player' ? 'player' : ''}"><div></div></div>`;
    const label = new CSS2DObject(el);
    label.position.y = body.position.y + (body.userData.card ? body.userData.card.h + 0.4 : tpl ? tpl.userData.height * body.scale.y + 0.5 : 3.2 * s);
    group.add(label);
    game.view.battleRoot.add(group);
    u.view = { group, body, el, label, token, rig };
    u.view.styled = !!(body.userData.card || (FigureStyle.get() === 'pewter' && FigureStyle.pewter[u.type]));
    if (body.userData.card) group.add(u.view.arrow = FigureStyle.arrow());
    this.placeUnit(u);
    // Initial facing: enemies look where their sight cone points, the undead towards the field center.
    if (u.side === 'enemy') { const d = edgeDirection(u.facing); this.face(u, group.position.x + d.x, group.position.z + d.z); }
    else { const c = hexToWorld(game.battle.field.cq, game.battle.field.cr); this.face(u, c.x, c.z); }
    this.updateHp(u);
  },
  placeUnit(u) {
    const t = game.battle.field.get(u.q, u.r), p = hexToWorld(u.q, u.r);
    u.view.group.position.set(p.x, surfaceY(t), p.z);
  },
  updateHp(u) {
    // Bar = health of the top creature; the badge shows how many creatures are left.
    const n = stackCount(u);
    u.view.el.querySelector('.hpbar > div').style.width = (n ? 100 * topHp(u) / u.def.hp : 0) + '%';
    u.view.el.querySelector('.stackCount').textContent = n > 1 ? '×' + n : '';
    const st = u.view.el.querySelector('.stIcons');
    if (st) st.textContent = (u.reload > 0 ? '⟳' : '') + Object.keys(u.status || {}).map(k => STATUS_ICONS[k] || '').join('');
    const al = u.view.el.querySelector('.alertMark');
    if (al) {
      const b = game.battle, st = b && b.arrival === 'SURPRISE' && b.state === 'stealth';
      const bell = b && b.bellRunner === u;
      al.textContent = u.side !== 'enemy' ? '' : bell ? '🔔' : u.alert === 'suspicious' ? '?' : u.alert === 'alarmed' ? '!' : u.asleep ? 'z' : u.role === 'patrol' ? '↻' : '•';
      al.className = 'alertMark ' + (u.alert || '') + (u.asleep ? ' asleep' : '');
      const bar = u.view.el.querySelector('.awbar');
      if (bar) { const show = u.side === 'enemy' && st && u.alert !== 'alarmed' && (u.aw || 0) > 0; bar.style.display = show ? 'block' : 'none'; bar.firstChild.style.width = Math.min(100, u.aw || 0) + '%'; bar.firstChild.style.background = (u.aw || 0) >= STEALTH.suspicious ? '#ff8a2a' : '#f0d040'; }
    }
  },
  floatText(u, text, heal) {
    const el = document.createElement('div');
    el.className = 'dmgText' + (heal ? ' heal' : '');
    el.textContent = text;
    const obj = new CSS2DObject(el);
    const base = u.view.group.position.clone();
    obj.position.copy(base).add(new THREE.Vector3(0, 4, 0));
    game.view.battleRoot.add(obj);
    tween(1.0, k => { obj.position.y = base.y + 4 + k * 3; el.style.opacity = String(1 - k * k); })
      .then(() => removeWithLabels(obj));
  },
  // Turns the figure towards a world position (figures look along +Z).
  face(u, x, z) {
    const p = u.view.group.position, dx = x - p.x, dz = z - p.z;
    if (dx * dx + dz * dz > 1e-6) u.view.body.rotation.y = Math.atan2(dx, dz);
  },
  // Melee lunge or projectile.
  async attackAnim(att, tgt, ranged) {
    if (att.view.rig) return this.rigAttack(att, tgt);
    const a = att.view.group.position.clone(), b = tgt.view.group.position.clone();
    this.face(att, b.x, b.z); this.face(tgt, a.x, a.z);
    const body = att.view.body;
    // Anticipation: lean back, then strike.
    await tween(0.16, k => { body.rotation.x = -0.28 * k; });
    if (!ranged) {
      await tween(0.22, k => { const f = Math.sin(k * Math.PI) * 0.45; att.view.group.position.lerpVectors(a, b, f); body.rotation.x = -0.28 + 0.6 * Math.sin(k * Math.PI); });
      att.view.group.position.copy(a); body.rotation.x = 0;
      return;
    }
    tween(0.18, k => { body.rotation.x = -0.28 * (1 - k); });
    const proj = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 6), new THREE.MeshBasicMaterial({ color: att.def.color }));
    game.view.battleRoot.add(proj);
    const dist = a.distanceTo(b);
    await tween(Math.min(0.5, 0.15 + dist / 120), k => {
      proj.position.lerpVectors(a, b, k);
      proj.position.y += 2.5 + Math.sin(k * Math.PI) * dist * 0.15;
    });
    game.view.battleRoot.remove(proj);
  },
  // Figures with limbs: the blow lands or the shot leaves at the decisive moment of the movement, the rest runs on by itself.
  async rigAttack(att, tgt) {
    const a = att.view.group.position.clone(), b = tgt.view.group.position.clone(), { cfg } = att.view.rig;
    this.face(att, b.x, b.z); this.face(tgt, a.x, a.z);
    const hit = Rig.play(att, cfg.attack);
    if (!cfg.shoots) {
      const T = RIG_CLIPS[cfg.attack].hit;
      tween(T, k => { att.view.group.position.lerpVectors(a, b, 0.42 * k * k * k); }).then(() => tween(0.4, k => { if (!att.view.rig.moving) att.view.group.position.lerpVectors(a, b, 0.42 * (1 - k) * (1 - k)); }));
      return hit;
    }
    await hit; if (cfg.smoke) Rig.smoke(att);
    const proj = Rig.missile(att), dist = a.distanceTo(b), at = k => new THREE.Vector3().lerpVectors(a, b, k).add(new THREE.Vector3(0, 2.9 + Math.sin(k * Math.PI) * dist * 0.08 - k * 0.7, 0));
    game.view.battleRoot.add(proj);
    await tween(Math.min(0.5, 0.12 + dist / 120), k => { proj.position.copy(at(k)); if (proj.userData.points) proj.lookAt(at(k + 0.02)); });
    game.view.battleRoot.remove(proj); proj.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
  },
  removeUnit(u) {
    const g = u.view.group, body = u.view.body;
    u.view.label.visible = false; u.view.dying = true;
    if (u.view.rig) Rig.play(u, 'collapse');
    // Fall over, sink into the ground, then vanish.
    tween(0.7, k => {
      if (u.view.rig) Rig.update(u, 0, 0);
      body.rotation.x = Math.min(1, k * 1.6) * 1.45;
      body.position.y = body.userData.y0 - k * k * 1.2;
      if (k > 0.6) g.scale.setScalar(1 - (k - 0.6) / 0.4 * 0.95);
    }).then(() => removeWithLabels(g));
  },
  // Ability: an expanding ring in the power color at the caster's feet.
  castFlash(u, power) {
    if (!u.view) return;
    if (u.view.rig && u.view.rig.cfg.cast) Rig.play(u, u.view.rig.cfg.cast);
    const mat = new THREE.MeshBasicMaterial({ color: POWER_COLORS[power] || 0xffffff, transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide });
    const m = new THREE.Mesh(new THREE.RingGeometry(0.6, 0.9, 24), mat); m.rotation.x = -Math.PI / 2;
    m.position.copy(u.view.group.position).add(new THREE.Vector3(0, 0.4, 0)); game.view.battleRoot.add(m);
    tween(0.6, k => { m.scale.setScalar(1 + k * 3); mat.opacity = 0.8 * (1 - k); }).then(() => { game.view.battleRoot.remove(m); mat.dispose(); });
  },
  // Flinch when hit.
  recoil(u) {
    if (!u.view || u.view.dying) return;
    const body = u.view.body, x0 = body.position.x;
    if (u.view.rig && !u.view.rig.clip) Rig.play(u, 'flinch');
    tween(0.24, k => { body.rotation.x = -0.32 * Math.sin(k * Math.PI); body.position.x = x0 + Math.sin(k * Math.PI * 5) * 0.08 * (1 - k); }).then(() => { body.position.x = x0; });
  },
  // Every frame: breathing / hovering idle; badly wounded stacks sway and slump.
  animate(now) {
    const b = game.battle; if (!b) return;
    const t = now / 1000, dt = Math.min(0.1, Math.max(0, t - (this.lastT || t))); this.lastT = t;
    for (const u of b.units) {
      if (!u.alive || !u.view || u.view.dying) continue;
      const body = u.view.body, ph = u.id * 1.7, wounded = topHp(u) / u.def.hp < 0.35 || stackCount(u) <= u.startCount * 0.3;
      const speed = wounded ? 0.8 : 1.6, amp = u.def.flying ? 0.18 : 0.035;
      body.position.y = body.userData.y0 + Math.sin(t * speed + ph) * amp - (wounded ? 0.08 : 0);
      body.scale.y = body.userData.s0 * (body.userData.card ? 1 : body.userData.far || 1) * (1 + 0.012 * Math.sin(t * speed * 1.3 + ph));
      if (u.view.rig) Rig.update(u, t, dt);
      FigureStyle.turn(u, game.view.cam.yaw);
      body.rotation.z = wounded ? 0.1 * Math.sin(t * 0.7 + ph) : 0;
      // Stench: rising, drifting puffs over strongly smelling units (scent 3+), blown by the wind.
      if ((u.def.scent || 0) >= 3) {
        if (!u.view.stink) {
          const mat = new THREE.MeshBasicMaterial({ color: 0x8a9a4a, transparent: true, opacity: 0.35, depthWrite: false });
          u.view.stink = Array.from({ length: 6 }, (_, i) => { const m = new THREE.Mesh(this.puffGeo || (this.puffGeo = new THREE.SphereGeometry(0.45, 6, 4)), mat.clone()); m.userData.ph = i / 6; u.view.group.add(m); return m; });
        }
        const wd = edgeDirection(b.wind), len = 1 + (u.def.scent - 2) * 0.8;
        for (const m of u.view.stink) {
          const k = (t * 0.35 + m.userData.ph) % 1;
          m.position.set(wd.x * k * 3 * len + Math.sin(t + m.userData.ph * 9) * 0.3, 1.6 + k * 3.2, wd.z * k * 3 * len);
          m.scale.setScalar(0.5 + k * 1.4); m.material.opacity = 0.32 * (1 - k) * Math.min(1, k * 5);
        }
      }
    }
  }
};

// Removes an object and makes sure CSS2D label elements inside it leave the DOM too.
function removeWithLabels(obj) {
  const labels = [];
  obj.traverse(o => { if (o.isCSS2DObject) labels.push(o); });
  obj.traverse(o => { if (o.isSkinnedMesh) o.skeleton.dispose(); });
  for (const l of labels) { if (l.element.parentNode) l.element.parentNode.removeChild(l.element); }
  if (obj.parent) obj.parent.remove(obj);
}

