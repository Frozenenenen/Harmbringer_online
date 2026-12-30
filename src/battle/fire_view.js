// =============================================================================
// Pictures of fire (rules in fire.js): soft flickering flames (sprites from a drawn tongue of flame, several per spot,
// each breathing on its own), smoke rising and drifting with the wind, warm light (the fires join the torches in
// torch_light.js), ash where something burnt down. A house burns piece by piece (Kevin, 30.12.2026): the flames
// spread from where it was lit over its tiles round by round and grow, the timber chars black; when it is burnt
// out the roof is gone and the walls stay charred. Torches use the same flames (FireView.flame).
// =============================================================================
const FireView = {
  items: new Map(), black: new THREE.Color(0x15110e),
  // A tongue of flame on a 64 x 128 canvas: white-yellow core, orange body, dark-red fringe, soft edges.
  flameTex() {
    if (this._flame) return this._flame; const cv = document.createElement('canvas'); cv.width = 64; cv.height = 128; const x = cv.getContext('2d');
    const tongue = (w, top, col) => { x.beginPath(); x.moveTo(32, top); x.bezierCurveTo(32 + w * 0.2, top + 30, 32 + w, 70, 32 + w * 0.8, 100); x.bezierCurveTo(32 + w * 0.6, 122, 32 - w * 0.6, 122, 32 - w * 0.8, 100);
      x.bezierCurveTo(32 - w, 70, 32 - w * 0.2, top + 30, 32, top); x.fillStyle = col; x.fill(); };
    x.filter = 'blur(5px)'; tongue(28, 6, 'rgba(200,50,10,0.55)'); x.filter = 'blur(3px)'; tongue(20, 22, 'rgba(255,130,30,0.85)'); tongue(11, 50, 'rgba(255,190,80,0.9)'); tongue(5, 80, 'rgba(255,235,170,0.9)');
    return (this._flame = new THREE.CanvasTexture(cv));
  },
  smokeTex() {
    if (this._smoke) return this._smoke; const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d');
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(70,66,62,0.9)'); g.addColorStop(0.6, 'rgba(60,58,56,0.35)'); g.addColorStop(1, 'rgba(60,58,56,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64); return (this._smoke = new THREE.CanvasTexture(cv));
  },
  // A flame of `size` (height in units): three sprites that flicker separately. Animated by FireView.flicker.
  flame(size) {
    const g = new THREE.Group(); g.userData.flame = true;
    for (let i = 0; i < 3; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.flameTex(), transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false }));
      s.center.set(0.5, 0.1); s.userData = { w: size * (0.55 - i * 0.1), h: size * (1 - i * 0.15), phase: Math.random() * 9, dx: (i - 1) * size * 0.12, noShadow: true }; s.position.x = s.userData.dx; g.add(s);
    }
    this.flicker(g, 0); return g;
  },
  flicker(g, now, k = 1) {
    for (const s of g.children) { const d = s.userData, f = 0.82 + 0.2 * Math.sin(now * 0.013 + d.phase) * Math.sin(now * 0.0071 + d.phase * 2.3);
      s.scale.set(d.w * k * (1.05 - 0.1 * f), d.h * k * f, 1); s.position.x = d.dx + Math.sin(now * 0.004 + d.phase) * d.w * 0.08; }
  },
  // Where the flames stand: tile centres of a thing, over the roof of a house, the middle of a burning edge.
  spots(e) {
    if (e.kind === 'edge' || e.kind === 'palisade') { const [a, b] = e.tiles, p = hexToWorld(a.q, a.r), q = hexToWorld(b.q, b.r); return [new THREE.Vector3((p.x + q.x) / 2, Math.max(a.y, b.y) + (e.kind === 'palisade' ? 1.2 : 0.2), (p.z + q.z) / 2)]; }
    const house = e.kind === 'house';
    return e.tiles.map(t => { const p = hexToWorld(t.q, t.r); return new THREE.Vector3(p.x, (house ? e.ref.y + 7.4 : t.y + 0.4), p.z); });      // houses: on the roof
  },
  start(e) {
    const root = game.view.battleRoot; if (!root) return;
    const g = new THREE.Group(), house = e.kind === 'house', flames = [], smoke = [], from = hexToWorld(e.from.q, e.from.r);
    const spots = this.spots(e).sort((a, c) => Math.hypot(a.x - from.x, a.z - from.z) - Math.hypot(c.x - from.x, c.z - from.z));      // nearest to the spark first
    for (const s of spots) for (let i = 0; i < (house ? 3 : 2); i++) {
      const f = this.flame(house ? 5 : e.kind === 'prop' ? 3.6 : 2.6); f.position.set(s.x + (Math.random() - 0.5) * (house ? 2 : 1.2), s.y, s.z + (Math.random() - 0.5) * (house ? 2 : 1.2)); g.add(f); flames.push(f);
    }
    for (let i = 0; i < (house ? 8 : 4); i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.smokeTex(), transparent: true, opacity: 0.5, depthWrite: false }));
      sp.userData = { from: spots[i % spots.length].clone(), age: i / (house ? 8 : 4), noShadow: true }; g.add(sp); smoke.push(sp);
    }
    const c = spots.reduce((a, s) => a.add(s), new THREE.Vector3()).multiplyScalar(1 / spots.length);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: Torches.haloTex(), color: 0xff8a38, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false }));
    halo.position.copy(c).add(new THREE.Vector3(0, 1.5, 0)); halo.scale.setScalar(house ? 14 : 7); halo.userData.noShadow = true; g.add(halo);
    root.add(g);
    this.items.set(e.key, { e, g, flames, smoke, halo, s: 0, char: [], light: { at: c.clone().add(new THREE.Vector3(0, 1.5, 0)), phase: Math.random() * 40, mul: house ? 2.6 : 1.6, fire: true } });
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
    if (e.kind === 'edge' || e.kind === 'palisade') return;      // the gap is enough
    const ash = new THREE.MeshStandardMaterial({ color: 0x1c1a18, roughness: 1 }), y = t => e.kind === 'house' ? e.ref.y + 0.08 : t.y + 0.06;
    for (const t of e.tiles) { const p = hexToWorld(t.q, t.r), m = new THREE.Mesh(new THREE.CircleGeometry(R * 0.7, 10).rotateX(-Math.PI / 2), ash); m.position.set(p.x, y(t), p.z); m.receiveShadow = true; game.view.battleRoot.add(m); }
    if (e.kind !== 'prop') return;
    const v = e.ref.view; if (v) { v.whole.removeFromParent(); v.glass.removeFromParent(); if (BattleView.blocks) BattleView.blocks = BattleView.blocks.filter(B => B.whole !== v.whole); }
  },
  clear() { this.items.clear(); },
  // Light sources for torch_light.js.
  sources() { return [...this.items.values()].map(i => i.light); },
  update(now, dt) {
    const b = game.battle; if (!b || !this.items.size) return;
    const W = edgeDirection(b.wind ?? 0), wx = W.x, wz = W.z;      // smoke drifts with the wind
    for (const it of this.items.values()) {
      // How far it has burnt (0 just lit .. 1 about to go out), gliding from round to round.
      const target = Math.min(1, (it.e.total - it.e.left + 1) / it.e.total); it.s += (target - it.s) * Math.min(1, dt * 1.5); const s = it.s;
      const show = Math.max(1, Math.ceil(it.flames.length * (0.25 + 0.75 * s)));
      it.flames.forEach((f, i) => { f.visible = i < show; if (f.visible) this.flicker(f, now, 0.6 + 0.6 * s); });
      it.halo.material.opacity = 0.35 + 0.25 * s;
      if (it.e.kind === 'house') this.charable(it.e.ref, it.char);
      for (const x of it.char) x.m.color.copy(x.c).lerp(this.black, 0.75 * s);
      it.light.mul = (it.e.kind === 'house' ? 2.6 : 1.6) * (0.5 + 0.7 * s);
      for (const sm of it.smoke) {
        const d = sm.userData; d.age = (d.age + dt * 0.12) % 1; const a = d.age;
        sm.position.set(d.from.x + wx * a * 6, d.from.y + 1.5 + a * 9, d.from.z + wz * a * 6); sm.scale.setScalar(2 + a * 6); sm.material.opacity = 0.65 * Math.sin(Math.PI * a);
      }
    }
  }
};
