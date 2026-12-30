// =============================================================================
// Pictures of fire (rules in fire.js): flames over every burning tile, smoke rising and drifting with the wind,
// warm light (the fires join the torches in torch_light.js), ash where something burnt down. A house burns piece by
// piece (Kevin, 30.12.2026): the flames spread from where it was lit over its tiles round by round, grow, and the
// timber chars black; when it is burnt out the roof is gone and the walls stay charred.
// =============================================================================
const FireView = {
  items: new Map(),
  smokeTex() {
    if (this._smoke) return this._smoke; const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d');
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(70,66,62,0.9)'); g.addColorStop(0.6, 'rgba(60,58,56,0.35)'); g.addColorStop(1, 'rgba(60,58,56,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64); return (this._smoke = new THREE.CanvasTexture(cv));
  },
  // Where the flames stand: tile centres of a thing, for a house over its roof.
  spots(e) {
    const house = e.kind === 'house', y0 = house ? e.ref.y : null;
    return e.tiles.map(t => { const p = hexToWorld(t.q, t.r); return new THREE.Vector3(p.x, (house ? y0 + 6.2 : t.y + 0.4), p.z); });      // houses: on the roof
  },
  start(e) {
    const root = game.view.battleRoot; if (!root) return;
    const g = new THREE.Group(), house = e.kind === 'house', flames = [], smoke = [], from = hexToWorld(e.from.q, e.from.r);
    const spots = this.spots(e).sort((a, c) => Math.hypot(a.x - from.x, a.z - from.z) - Math.hypot(c.x - from.x, c.z - from.z));      // nearest to the spark first
    const fmat = new THREE.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
    for (const s of spots) for (let i = 0; i < (house ? 3 : 3); i++) {
      const f = new THREE.Mesh(new THREE.ConeGeometry(house ? 1.1 : 0.8, house ? 4 : 2.8, 7), fmat); f.userData.noShadow = true;
      f.position.set(s.x + (Math.random() - 0.5) * 1.4, s.y + (house ? 1.6 : 1), s.z + (Math.random() - 0.5) * 1.4); f.userData.base = f.position.clone(); f.userData.phase = Math.random() * 9; g.add(f); flames.push(f);
      const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: Torches.haloTex(), color: 0xff8a38, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false }));
      h.scale.setScalar(house ? 7 : 4.5); h.position.copy(f.position); h.userData.noShadow = true; g.add(h); flames.push(h);
    }
    for (let i = 0; i < (house ? 8 : 4); i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.smokeTex(), transparent: true, opacity: 0.5, depthWrite: false }));
      sp.userData = { from: spots[i % spots.length].clone(), age: i / (house ? 8 : 4), noShadow: true }; g.add(sp); smoke.push(sp);
    }
    root.add(g);
    const c = spots.reduce((a, s) => a.add(s), new THREE.Vector3()).multiplyScalar(1 / spots.length);
    this.items.set(e.key, { e, g, flames, smoke, s: 0, char: house ? this.charable(e.ref) : [], light: { at: c.add(new THREE.Vector3(0, 1.5, 0)), phase: Math.random() * 40, mul: house ? 2.6 : 1.6, fire: true } });
  },
  // Materials of a house (own copies, so its neighbours keep their colour) with their colour before the fire.
  // Looked up again every frame: the house model may arrive after the fire started.
  charable(B, out = []) {
    const blk = (BattleView.blocks || []).find(x => x.building === B); if (!blk) return out;
    for (const grp of [blk.whole, blk.low]) grp.traverse(o => { if (!o.isMesh || !o.material || !o.material.color || o.userData.fireBase) return; o.material = o.material.clone(); o.userData.fireBase = true; out.push({ m: o.material, c: o.material.color.clone() }); });
    return out;
  },
  stop(e) {
    const it = this.items.get(e.key); if (it) { it.g.removeFromParent(); this.items.delete(e.key); if (e.kind === 'house') this.charable(e.ref, it.char); for (const x of it.char) x.m.color.copy(x.c).lerp(this.black, 0.82); }      // burnt out: charred
    const ash = new THREE.MeshStandardMaterial({ color: 0x1c1a18, roughness: 1 }), y = t => e.kind === 'house' ? e.ref.y + 0.08 : t.y + 0.06;
    for (const t of e.tiles) { const p = hexToWorld(t.q, t.r), m = new THREE.Mesh(new THREE.CircleGeometry(R * 0.7, 10).rotateX(-Math.PI / 2), ash); m.position.set(p.x, y(t), p.z); m.receiveShadow = true; game.view.battleRoot.add(m); }
    if (e.kind !== 'prop') return;
    const v = e.ref.view; if (v) { v.whole.removeFromParent(); v.glass.removeFromParent(); if (BattleView.blocks) BattleView.blocks = BattleView.blocks.filter(B => B.whole !== v.whole); }
  },
  black: new THREE.Color(0x15110e),
  clear() { this.items.clear(); },
  // Light sources for torch_light.js.
  sources() { return [...this.items.values()].map(i => i.light); },
  update(now, dt) {
    const b = game.battle; if (!b || !this.items.size) return;
    const W = edgeDirection(b.wind ?? 0), wx = W.x, wz = W.z;      // smoke drifts with the wind
    for (const it of this.items.values()) {
      // How far it has burnt (0 just lit .. 1 about to go out), gliding from round to round.
      const target = Math.min(1, (it.e.total - it.e.left + 1) / it.e.total); it.s += (target - it.s) * Math.min(1, dt * 1.5); const s = it.s;
      const show = Math.max(2, Math.ceil(it.flames.length * (0.25 + 0.75 * s)));
      it.flames.forEach((f, i) => { f.visible = i < show; if (f.isMesh) { const k = (0.8 + 0.25 * Math.sin(now * 0.011 + f.userData.phase) * Math.sin(now * 0.0063 + f.userData.phase * 2)) * (0.6 + 0.6 * s); f.scale.set(0.7 + 0.5 * s, k, 0.7 + 0.5 * s); } });
      if (it.e.kind === 'house') this.charable(it.e.ref, it.char);
      for (const x of it.char) x.m.color.copy(x.c).lerp(this.black, 0.75 * s);
      it.light.mul = (it.e.kind === 'house' ? 2.6 : 1.6) * (0.5 + 0.7 * s);
      for (const s of it.smoke) {
        const d = s.userData; d.age = (d.age + dt * 0.12) % 1; const a = d.age;
        s.position.set(d.from.x + wx * a * 6, d.from.y + 1.5 + a * 9, d.from.z + wz * a * 6); s.scale.setScalar(2 + a * 6); s.material.opacity = 0.65 * Math.sin(Math.PI * a);
      }
    }
  }
};
