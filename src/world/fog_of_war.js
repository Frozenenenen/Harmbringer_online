// =============================================================================
// Fog of war (world map). Every tile is never seen (shroud), seen before (dim memory: the land
// and its places are known, but nothing that moves and no garrisons) or in sight. Sight comes
// from the Lich's army (scouts see further), expeditions, the barrow and conquered places,
// REVEAL_DISTANCE tiles each; twice as far the bare land shows as a dim horizon. What was seen stays known: the explored land is the union of
// "stamps" [q, r, R] kept in the save (c.explored). One data texture at 1/4 resolution drives
// terrain, water, vegetation, settlements and the minimap.
// =============================================================================
// far, horizon: up to `far` times the sight the bare land shows dimly (level `horizon`, below knownAt: its places stay unknown).
const FOW = { far: 2, horizon: 56, K: 4, soft: 16, explored: 140, seen: 255, knownAt: 60, seenAt: 200, stampStep: 24, every: 0.15 };
const Fow = {
  data: null, ex: null, tex: null, overlay: null, sig: '', version: 0, forC: null, exN: 0, W: 0, H: 0,
  // Shared by all patched materials and the terrain shader.
  uniforms: { fowTex: { value: null }, fowOn: { value: 1 }, fowMap: { value: null }, fowSize: { value: null } },
  init() {
    if (this.data) return;
    const K = FOW.K; this.W = Math.ceil(WIDTH / K); this.H = Math.ceil(HEIGHT / K);
    this.data = new Uint8Array(this.W * this.H); this.ex = new Uint8Array(this.W * this.H);
    this.tex = new THREE.DataTexture(this.data, this.W, this.H, THREE.RedFormat, THREE.UnsignedByteType);
    this.tex.magFilter = this.tex.minFilter = THREE.LinearFilter; this.tex.needsUpdate = true;
    this.overlay = document.createElement('canvas'); this.overlay.width = this.W; this.overlay.height = this.H;
    this.uniforms.fowTex.value = this.tex;
    this.uniforms.fowMap.value = new THREE.Vector4(1 / COL_SPACING, 1 / ROW_SPACING, INRADIUS / 2, 0);
    this.uniforms.fowSize.value = new THREE.Vector2(this.W * K, this.H * K);
  },
  get off() { const c = game.campaign; return !!(c && c.debugNoFog); },
  val(q, r) {
    if (!this.data || this.off) return 255;
    const x = Math.max(0, Math.min(this.W - 1, Math.floor(q / FOW.K))), y = Math.max(0, Math.min(this.H - 1, Math.floor(r / FOW.K)));
    return this.data[y * this.W + x];
  },
  explored(q, r) { return this.val(q, r) >= FOW.knownAt; },
  visible(q, r) { return this.val(q, r) >= FOW.seenAt; },
  // Who sees right now: [{ q, r, R }].
  sources() {
    const c = game.campaign, out = [], lich = Campaign.armyNode();
    let aq = lich.q, ar = lich.r;
    if (game.mode === 'travel' && game.view && game.view.army) [aq, ar] = worldToHex(game.view.army.position.x, game.view.army.position.z);   // on the road
    out.push({ q: aq, r: ar, R: REVEAL_DISTANCE + Campaign.scoutRange() });
    for (const a of Expeditions.armyNodes()) if (a !== lich) out.push({ q: a.q, r: a.r, R: REVEAL_DISTANCE });
    out.push({ q: PHYLACTERY.q, r: PHYLACTERY.r, R: REVEAL_DISTANCE });
    for (const n of DATA.nodes) if (n !== PHYLACTERY && Campaign.isConquered(n)) out.push({ q: n.q, r: n.r, R: REVEAL_DISTANCE });
    return out;
  },
  // Remember the land around (q, r). A stamp close to an existing one of the same reach is skipped.
  note(q, r, R) {
    const L = game.campaign.explored = game.campaign.explored || [];
    for (const s of L) if (s[2] >= R && Math.abs(s[0] - q) <= FOW.stampStep && Math.abs(s[1] - r) <= FOW.stampStep) return false;
    L.push([Math.round(q), Math.round(r), Math.round(R)]);
    return true;
  },
  // Soft disc of `level` into `d` (kept if something brighter is there already).
  stamp(d, q, r, R, level) {
    const K = FOW.K, ry = ROW_SPACING / COL_SPACING, Rr = R / ry, W = this.W, H = this.H, soft = FOW.soft;
    for (let y = Math.max(0, Math.floor((r - Rr) / K)); y <= Math.min(H - 1, Math.ceil((r + Rr) / K)); y++) {
      const dy = ((y + 0.5) * K - r) * ry, half = Math.sqrt(Math.max(0, R * R - dy * dy)), core = Math.sqrt(Math.max(0, (R - soft) ** 2 - dy * dy)) - K;      // inside the core no distance is needed
      for (let x = Math.max(0, Math.floor((q - half) / K)), end = Math.min(W - 1, Math.ceil((q + half) / K)); x <= end; x++) {
        const i = y * W + x; if (d[i] >= level) continue;
        const dx = (x + 0.5) * K - q; let v = level;
        if (Math.abs(dx) > core) { const dist = Math.hypot(dx, dy); if (dist >= R) continue; v = Math.round(level * smoothstep01(Math.min(1, (R - dist) / soft))); }
        if (v > d[i]) d[i] = v;
      }
    }
  },
  // Recomputes when a source moved a few tiles or new land was seen. Returns true on change.
  refresh() {
    const c = game.campaign; if (!c) return false;
    this.init();
    const src = this.sources();
    for (const s of src) this.note(s.q, s.r, s.R);
    for (const n of Campaign.ownedSpecials()) if (DATA.specials[n.special].reveal) this.note(n.q, n.r, DATA.specials[n.special].reveal);      // a map found there
    const L = c.explored, sig = (this.off ? 'off|' : '') + src.map(s => `${s.q >> 2},${s.r >> 2},${s.R}`).join(';') + '|' + L.length;
    if (sig === this.sig && this.forC === c) return false;
    // Explored layer: only new stamps are added (rebuilt for another campaign or a loaded game).
    if (this.forC !== c || this.exN > L.length) { this.ex.fill(0); this.exN = 0; this.forC = c; }
    for (; this.exN < L.length; this.exN++) { const [q, r, R] = L[this.exN]; this.stamp(this.ex, q, r, R, FOW.explored); this.stamp(this.ex, q, r, R * FOW.far, FOW.horizon); }
    this.sig = sig; this.version++;
    const d = this.data;
    if (this.off) d.fill(255);
    else { d.set(this.ex); for (const s of src) this.stamp(d, s.q, s.r, s.R, FOW.seen); }
    this.tex.needsUpdate = true;
    // Minimap overlay: black where never seen, a dark veil over remembered land.
    const ov = this.overlay, ctx = ov.getContext('2d'), img = ctx.createImageData(ov.width, ov.height), px = img.data;
    for (let i = 0, o = 0; i < d.length; i++, o += 4) {
      const f = d[i] / 255, exd = Math.min(1, Math.max(0, (f - 0.08) / 0.22)), vis = Math.min(1, Math.max(0, (f - 0.62) / 0.28));
      px[o] = 10; px[o + 1] = 12; px[o + 2] = 16; px[o + 3] = Math.round(255 * (1 - exd * (0.55 + 0.45 * vis)));
    }
    ctx.putImageData(img, 0, 0);
    return true;
  },
  // Adds the fog to a built-in three.js material (water, vegetation, settlements, flags).
  // hide: objects on land never seen are not drawn at all.
  patch(mat, hide) {
    this.init();
    mat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, this.uniforms);
      sh.vertexShader = 'varying vec3 vFowPos;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
        { vec4 fowP = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          fowP = instanceMatrix * fowP;
        #endif
        vFowPos = (modelMatrix * fowP).xyz; }`);
      sh.fragmentShader = 'uniform sampler2D fowTex; uniform float fowOn; uniform vec4 fowMap; uniform vec2 fowSize; varying vec3 vFowPos;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `#include <opaque_fragment>
        if (fowOn > 0.5) {
          vec2 fowT = vec2(vFowPos.x * fowMap.x, (vFowPos.z - fowMap.z) * fowMap.y);
          float fw = texture2D(fowTex, (fowT + 0.5) / fowSize).r;
          float fex = smoothstep(0.08, 0.30, fw), fvis = smoothstep(0.62, 0.9, fw);
          ${hide ? 'if (fw < 0.23) discard;' : ''}
          vec3 fc = gl_FragColor.rgb; float fl = dot(fc, vec3(0.3, 0.55, 0.15));
          fc = mix(mix(vec3(fl), fc, 0.35) * 0.45, fc, fvis);
          gl_FragColor = vec4(mix(vec3(0.012, 0.014, 0.02), fc, fex), mix(1.0, gl_FragColor.a, fex));
        }`);
    };
    mat.customProgramCacheKey = () => 'fow' + (hide ? 1 : 0);
    mat.needsUpdate = true;
    return mat;
  }
};

