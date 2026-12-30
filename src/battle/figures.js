// Height at which figures and overlays sit on a battle tile: water tiles lie below the water
// plane, so everything there is shown on the water surface (otherwise reach and flyers vanish).
const surfaceY = t => Math.max(t.y, HEX.waterLevel + 0.02);
// Figures (tools/build_units.py) are built at real proportions: a human is FIGURE_HUMAN units tall.
const FIGURE_HUMAN = 1.8;
// All figures of both styles are a little larger (Kevin, 29.12.2026); giants already cover their neighbours and grow less. h: height, a human is 1.
const figureSize = h => 1.2 - 0.15 * Math.min(1, Math.max(0, (h - 1.3) / 0.9));
const FIGURE_SCALE = {};                       // per-unit correction if ever needed
// Leaders on the world map (Lich army, expeditions): the painted 3D figure if there is one, else the
// kit figure, on a hexagonal pedestal in the undead colour. Resolves null when there is no figure at all.
const WorldFigure = {
  async make(type, scale) {
    await Promise.all([Figures.load(type), FigureStyle.load(type, 'pewter')]);
    const tpl = FigureStyle.pewter[type] || Figures.templates[type]; if (!tpl) return null;
    const g = new THREE.Group(), body = tpl.clone(true), col = DATA.factions.UNDEAD.color;
    body.scale.setScalar(scale * figureSize(tpl.userData.height || 1) / 1.2); body.position.y = 0.6;
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(3, 3.3, 0.6, 6), new THREE.MeshStandardMaterial({ color: col })); ped.position.y = 0.3;
    g.add(ped, body); return g;
  }
};
// Unit figures (slimmed Godot models). Each lives in data/figures/<type>.js as base64 GLB and is
// loaded on demand with a <script> tag, which also works under file:// (fetch would not).
const Figures = {
  templates: {},          // type -> normalized THREE.Group (1 unit tall, feet at y = 0) or null
  pending: {},
  load(type) {
    if (type in this.templates) return Promise.resolve(this.templates[type]);
    if (!PORTRAITS[type]) { this.templates[type] = null; return Promise.resolve(null); }   // no figure for this unit
    if (this.pending[type]) return this.pending[type];
    const done = tpl => { this.templates[type] = tpl; delete this.pending[type]; return tpl; };
    const p = new Promise(resolve => {
      const timer = setTimeout(() => resolve(null), 15000);
      const finish = tpl => { clearTimeout(timer); resolve(tpl); };
      const el = document.createElement('script');
      el.src = `data/figures/${type}.js?v=4`;
      el.onerror = () => finish(null);
      el.onload = () => {
        const b64 = (window.HARMBRINGER_FIGURES || {})[type];
        if (!b64) return finish(null);
        this.parse(b64).then(finish);
      };
      document.head.appendChild(el);
    }).then(done);
    return this.pending[type] = p;
  },
  scene(b64) {
    const bin = atob(b64), buf = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
    return new Promise(res => new GLTFLoader().parse(buf.buffer, '', gltf => res(gltf.scene), () => res(null)));
  },
  // Base64 GLB -> group with its feet at y = 0 (same factor for all: sizes stay relative).
  // Detailed figures come as { lod: [near, middle, far], at: [camera distances] }: three.js shows the level that fits.
  async parse(data) {
    let { lod, at } = data.lod ? data : { lod: [data], at: [0] };
    const scenes = await Promise.all(lod.map(b => this.scene(b))); if (scenes.some(s => !s)) return null;
    const box = new THREE.Box3().setFromObject(scenes[0]), size = box.getSize(new THREE.Vector3());
    const k = 1 / FIGURE_HUMAN, c = box.getCenter(new THREE.Vector3());
    let root = scenes[0];
    if (scenes.length > 1) {
      root = new THREE.LOD(); scenes.forEach((s, i) => root.addLevel(s, at[i], 0.1));
    }
    root.scale.setScalar(k);
    root.position.set(-c.x * k, -box.min.y * k, -c.z * k);
    const g = new THREE.Group(); g.add(root);
    let J = null; scenes[0].traverse(o => { J = J || o.userData.gelenke; });
    if (J) root.position.x = root.position.z = 0; if (J && J.head && !J.vbeinR) size.y = Math.min(size.y, J.head[1] + 0.35);      // stands on its feet, not in the middle between body and weapon
    g.userData.height = size.y * k;
    return g;
  },
  ensure(types) { return Promise.all([...new Set(types)].map(t => Promise.all([this.load(t), FigureStyle.load(t)]))); }
};
// =============================================================================
// Figure styles on the battlefield (player's choice, key F or menu): 'card' = drawn cardboard figures
// (data/cards/<unit>.js), 'pewter' = generated 3D figures (data/pewter/<unit>.js, default). Units without a
// figure in the chosen style fall back to the low-poly kit figure from build_units.py.
// =============================================================================
const FigureStyle = {
  ORDER: ['card', 'pewter'], NAMES: { card: 'Pappe', pewter: 'Bemalt' },
  cards: {}, pewter: {},
  get() { if (!this.now) { try { this.now = localStorage.getItem('hb_figStyle'); } catch (e) { /* storage blocked */ } if (!this.NAMES[this.now]) this.now = 'pewter'; } return this.now; },
  script(src) { return new Promise(res => { const el = document.createElement('script'); el.src = src; el.onload = () => res(true); el.onerror = () => res(false); document.head.appendChild(el); }); },
  async load(type, st = this.get()) {
    if (st === 'card' && !(type in this.cards)) {
      this.cards[type] = null;
      if (!(window.HARMBRINGER_CARD_LIST || []).includes(type) || !await this.script(`data/cards/${type}.js?v=${BUILD.version}`)) return;
      const d = window.HARMBRINGER_CARDS[type];
      const tex = url => new Promise(res => { const im = new Image(); im.onload = () => res(this.sheet(im)); im.onerror = () => res(null); im.src = url; });
      const [front, back] = await Promise.all([tex(d.front), tex(d.back)]);
      if (front && back) this.cards[type] = { front, back, height: d.height || 1 };
    }
    if (st === 'pewter' && !(type in this.pewter)) {
      this.pewter[type] = null;
      if (!(window.HARMBRINGER_PEWTER_LIST || []).includes(type) || !await this.script(`data/pewter/${type}.js?v=${BUILD.version}`)) return;
      // The finest level is not published (space on GitHub Pages): only a copy on the computer may have it.
      let d = window.HARMBRINGER_PEWTER[type];
      if (d.lod && d.from && GFX.v.models && location.protocol === 'file:' && await this.script(`data/pewter_near/${type}.js`)) d = { lod: [window.HARMBRINGER_PEWTER_NEAR[type], ...d.lod], at: [0, d.from, d.at[1]] };
      this.pewter[type] = await Promise.race([Figures.parse(d), new Promise(res => setTimeout(() => res(null), 15000))]);
    }
  },
  // Drawing with room around it plus the matching outline: an even band just outside the silhouette (white, colored later).
  FAR: 90,                                     // camera distance from which cardboard figures grow
  RIM: 0.024,                                  // width of the outline, part of the figure's height
  sheet(im) {
    const r = Math.round(im.height * this.RIM), p = r + 2, W = im.width + 2 * p, H = im.height + 2 * p;
    const make = draw => {
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H; draw(cv.getContext('2d'));
      const t = new THREE.Texture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; return t;
    };
    const t = make(g => g.drawImage(im, p, p));
    const rim = make(g => {
      for (let k = 0; k < 32; k++) g.drawImage(im, p + Math.cos(k * Math.PI / 16) * r, p + Math.sin(k * Math.PI / 16) * r);
      g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = 'destination-out'; g.drawImage(im, p, p);
    });
    return { t, rim, w: W / im.height, h: H / im.height };
  },
  template(type) { return (this.get() === 'pewter' && this.pewter[type]) || Figures.templates[type]; },
  // Cardboard figure: always turned to the camera and leaning back a little; shows its back when it
  // walks away from the camera and is mirrored by its direction. The outline has the color of its side.
  cardBody(u) {
    const c = this.get() === 'card' && this.cards[u.type]; if (!c) return null;
    const h = 3.3 * figureSize(c.height) * c.height * (1 + 0.1 * (u.def.size - 1)), body = new THREE.Group(), pivot = new THREE.Group();
    pivot.rotation.order = 'YXZ'; pivot.rotation.x = -0.3;
    const mat = (t, color, extra) => new THREE.MeshLambertMaterial({ map: t, color, alphaTest: 0.5, side: THREE.DoubleSide, transparent: !!u.def.spectral, opacity: u.def.spectral ? 0.75 : 1, ...extra });
    const sheets = ['front', 'back'].map(k => {
      const g = new THREE.Group(), geo = new THREE.PlaneGeometry(h * c[k].w, h * c[k].h).translate(0, h * c[k].h / 2, 0);
      // Friend or foe: the outline lies in the plane of the drawing, so it fits from every angle.
      const face = new THREE.Mesh(geo, mat(c[k].t, 0xffffff)), rim = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: c[k].rim, color: this.sideColor(u), alphaTest: 0.5, side: THREE.DoubleSide }));
      g.add(rim, face); pivot.add(g); return g;
    });
    // The drawings are the same for all lords: soldiers of a faction carry its shield at their feet.
    if (Livery.has(u)) { const s = h * 0.34, sh = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ map: Heraldry.texture(Heraldry.key(u.faction), 'shield'), alphaTest: 0.5 })); sh.position.set(h * 0.2, s * 0.85, 0.06); pivot.add(sh); body.userData.shield = sh; }
    body.add(pivot); body.userData.card = { pivot, sheets, h };
    return body;
  },
  sideColor(u) { return u.side === 'player' ? DATA.factions.UNDEAD.color : DATA.factions[u.faction].color; },
  // Painted bodies (part "Koerper") carry their own shadows in the colour and need more light. Pewter: a light wash in the color of the side; soldiers of the lords wear their livery (Livery).
  tint(u, body) {
    if (this.get() !== 'pewter' || !this.pewter[u.type]) return;
    body.traverse(o => { if (o.isMesh && !(o.parent && o.parent.userData.glow)) { o.material = o.material.clone(); const dyed = Livery.dye(u, o); o.material.color.lerp(new THREE.Color(this.sideColor(u)), o.userData.farbig ? 0.04 : dyed ? 0.05 : 0.22).multiplyScalar(o.userData.farbig ? ((o.userData.teile || []).includes('Koerper') ? 2.0 : 1.35) : 1.7); } });
    Livery.flag(u, body);
  },
  turn(u, yaw) {
    const c = u.view.body.userData.card;
    if (!c) {      // pewter grows with the distance like cardboard
      if (!u.view.styled) return; const b = u.view.body, f = Math.min(2.6, Math.max(1, game.view.cam.distance / (this.FAR * 0.55)));
      if (b.userData.far !== f) { b.userData.top = b.userData.top || u.view.label.position.y - b.userData.y0; b.userData.far = f; b.scale.setScalar(b.userData.s0 * f); u.view.label.position.y = b.userData.y0 + b.userData.top * f; }
      return;
    }
    const a = u.view.body.rotation.y - yaw, side = Math.sin(a);
    c.pivot.rotation.y = -a;
    const back = Math.cos(a) < (c.away ? 0.05 : -0.15);      // small hysteresis against flicker
    c.away = back; c.sheets[0].visible = !back; c.sheets[1].visible = back;
    if (Math.abs(side) > 0.15) { const m = side < 0 ? -1 : 1; c.pivot.scale.x = m; const sh = u.view.body.userData.shield; if (sh) sh.scale.x = m; }      // the arms are never mirrored
    // Far out the figure grows a little so it stays readable.
    const far = Math.min(2.2, Math.max(1, game.view.cam.distance / this.FAR));
    if (far !== c.far) { c.far = far; c.sheets.forEach(g => g.scale.setScalar(far)); u.view.label.position.y = u.view.body.userData.y0 + c.h * far + 0.4; }
    if (u.view.arrow) u.view.arrow.rotation.y = u.view.body.rotation.y;
  },
  // Small arrow on the pedestal: the direction still matters for sight cones.
  arrow() {
    const s = new THREE.Shape(); s.moveTo(0, 2.05); s.lineTo(0.42, 1.45); s.lineTo(-0.42, 1.45);
    const g = new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2).rotateY(Math.PI);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x1a120a, side: THREE.DoubleSide })); m.position.y = 0.38;
    return m;
  },
  async cycle() {
    this.now = this.ORDER[(this.ORDER.indexOf(this.get()) + 1) % this.ORDER.length];
    try { localStorage.setItem('hb_figStyle', this.now); } catch (e) { /* storage blocked */ }
    if (this.onChange) this.onChange();
    UI.toast(`Figuren: ${this.NAMES[this.now]}`, 3);
    const b = game.battle; if (!b || b.busy) return;
    await Figures.ensure(b.units.map(u => u.type));
    if (game.battle !== b) return;
    for (const u of b.units) if (u.alive && u.view && !u.view.dying) { const y = u.view.body.rotation.y; removeWithLabels(u.view.group); BattleView.createUnit(u); u.view.body.rotation.y = y; }
    game.tokensShown = null;
  }
};
