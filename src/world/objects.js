// =============================================================================
// World objects (world map): trees, shrubs, stones, houses as upright pictures that turn to the camera
// (data/world_objects.js, built by tools/build_world_art.py). Two triangles each, one draw call for all.
// =============================================================================
// kind: [size in world units (one tile is 4.5 wide), shadow 0..1, big = still drawn when zoomed far out]
const OBJECT_KINDS = {
  kiefer: [7.4, 1, 1], fichte: [7.4, 1, 1], eiche: [7.6, 1, 1], buche: [8, 1, 1], birke: [6.6, 0.8, 1], erle: [6.8, 0.9, 1], weide: [5, 0.8, 1], wacholder: [3.8, 0.6, 1],
  busch: [3, 0.7, 1], ginster: [2.3, 0.5, 1], heidekraut: [2.0, 0.3, 0], farn: [1.9, 0.3, 0], gras: [1.7, 0.15, 0], blumen: [1.7, 0.15, 0], schilf: [2.1, 0.3, 1],
  findling: [2.6, 0.7, 1], steine: [1.9, 0.5, 0], stumpf: [1.7, 0.5, 0], stamm: [3.6, 0.5, 0], heuhaufen: [2.9, 0.7, 1], garben: [2.4, 0.5, 1],
  toteiche: [6.6, 0.7, 1], totbusch: [2.4, 0.4, 0], totgras: [1.7, 0.1, 0], grabstein: [2.2, 0.5, 1], totstamm: [3.4, 0.5, 0],
  schafe: [3, 0.6, 1], kuehe: [3.6, 0.6, 1], hirsche: [3.2, 0.5, 1], pferde: [3.6, 0.6, 1], hecke: [3.4, 0.7, 1], apfelbaum: [4.6, 0.8, 1], kopfweide: [4.6, 0.8, 1], moortuempel: [3.6, 0, 0],
  karren: [2.8, 0.6, 1], holzstapel: [2.6, 0.6, 1], bienenkoerbe: [2.4, 0.5, 1], vogelscheuche: [2.6, 0.4, 1], meiler: [3.4, 0.7, 1], zaun: [3, 0.4, 1], kogge: [8, 0, 1], fischerboot: [3.2, 0, 1], wegkreuz: [2.8, 0.4, 1], galgen: [3.6, 0.5, 1], brunnen: [2.4, 0.6, 1],
  // 3D only (no picture for far away)
  hallenhaus: [6.4, 0.7, 1], scheune: [6.4, 0.7, 1], wassermuehle: [6, 0.7, 1], rathaus: [8.6, 0.8, 1], stadttor: [7.4, 0.8, 1], hafenkran: [6.4, 0.6, 1], salzhaus: [6.8, 0.7, 1], wachturm: [5.6, 0.5, 1], blockhaus: [5, 0.7, 1], fischerhuette: [4.4, 0.7, 1], kapelle: [5.4, 0.7, 1], hexenaltar: [6, 0.8, 1],
  k_heiligenbild: [2.4, 0.5, 1], k_zelt: [3.6, 0.6, 1], k_lagerfeuer: [1.9, 0.5, 1], fels: [4, 0.7, 1], klippe: [6.5, 0.8, 1],
  mauerturm: [5.3, 0.6, 1], speicher: [7.2, 0.6, 1], badehaus: [3.6, 0.6, 1], taubenturm: [4, 0.6, 1], bergwerk: [6.5, 0.7, 1], k_saeule: [4.5, 0.4, 1], schmiede: [4.4, 0.7, 1], backhaus: [3.6, 0.7, 1]
};
// Landmarks: place -> [model, size, what it replaces (null = stands additionally), x, z]. A missing model leaves the ordinary building.
const LANDMARKS = {
  luebeck: [['w_luebeck', 18, 'stadtkirche']], hamburg: [['w_hamburg', 17, 'stadtkirche']], bremen: [['w_bremen', 13, 'stadtkirche'], ['w_roland', 3.6, null, 5, 6]], magdeburg: [['w_magdeburg', 17, 'kloster']],
  braunschweig: [['w_braunschweig', 14, 'stadtkirche'], ['w_loewe', 3.2, null, 6, 7]], goslar: [['w_goslar', 7.5, 'rathaus']], hildesheim: [['w_hildesheim', 12, 'kloster']], lueneburg: [['w_lueneburg', 14, null, -15, -17]],
  schwerin: [['w_schwerin', 10, 'burg']], quedlinburg: [['w_quedlinburg', 12, 'kloster']], corvey: [['w_corvey', 11, 'kloster']], ratzeburg: [['w_ratzeburg', 10.5, 'kloster']], halberstadt: [['w_halberstadt', 13, 'kloster']],
  doberan: [['w_doberan', 12, 'kloster']], chorin: [['w_chorin', 11, 'kloster']], meissen: [['w_meissen', 13, 'stadtkirche']], wernigerode: [['w_wernigerode', 13, null, -14, -9]], tangermuende: [['w_tangermuende', 9, 'dorfkirche']],
  havelberg: [['w_havelberg', 11, 'kloster']], brandenburg: [['w_brandenburg', 13, 'stadtkirche']], hannover: [['w_hannover', 13.5, 'stadtkirche']], celle: [['w_celle', 11, 'stadtkirche']], berlin: [['w_berlin', 15, 'stadtkirche']],
  wismar: [['w_wismar', 13, 'stadtkirche']], rostock: [['w_rostock', 13, 'stadtkirche']], halle: [['w_halle', 13, 'stadtkirche']], leipzig: [['w_leipzig', 15, 'stadtkirche']], goettingen: [['w_goettingen', 12.5, 'stadtkirche']],
  kassel: [['w_kassel', 9, 'rathaus']], minden: [['w_minden', 12.5, 'kloster']], osnabrueck: [['w_osnabrueck', 13, 'kloster']], paderborn: [['w_paderborn', 13, 'kloster']], muenster: [['w_muenster', 13, 'kloster']],
  oldenburg: [['w_oldenburg', 13, 'stadtkirche']], schleswig: [['w_schleswig', 13, 'kloster']], stade: [['w_stade', 7, null, 7, 5]], verden: [['w_verden', 11, 'kloster']]
};
// What the undead put up where they rule: ordinary object -> [model, largest size].
const UNDEAD_OBJECT = { dorfkirche: ['u_gruft', 6.5], kapelle: ['u_opferstein', 4], rathaus: ['u_knochenturm', 9.5], wachturm: ['u_knochenturm', 8], burg: ['u_nekropole', 13], stadttor: ['u_schaedeltor', 7], brunnen: ['u_seelenbrunnen', 3], scheune: ['u_beinhaus', 6], eiche: ['u_galgenbaum', 6], buche: ['u_galgenbaum', 6], ochsenkarren: ['k_belagerungsturm', 6] };
// Herds of the open land: kind -> [model, size of one animal, places (share of the size of the group)].
const HERDS = { schafe: ['schaf', 1.5, [[-0.3, -0.1], [0.25, 0.2], [0.05, -0.35], [0.4, -0.2]]], kuehe: ['kuh', 2.3, [[-0.35, 0], [0.3, 0.25], [0.2, -0.4]]], pferde: ['pferd', 2.5, [[-0.35, 0.1], [0.35, -0.15]]], hirsche: ['hirsch', 2.2, [[-0.3, 0], [0.35, 0.3]]] };
const SINK = { findling: 0.04, fels: 0.28, klippe: 0.3 };      // share of the size that boulders and rocks stand in the ground
const LEANING = { steinkreis: 9, grosssteingrab: 4, bergwerk: 3.5, k_zelt: 1.5, k_lagerfeuer: 0.8, karren: 1, holzstapel: 1, zaun: 1.2, ochsenkarren: 1.4 };      // things without walls follow the slope of the ground (measured over this distance)
const ANIMALS = { kuh: 2.3, schaf: 1.5, pferd: 2.5, ochsenkarren: 3.8, hirsch: 2.2, wolf: 1.8, wildschwein: 1.7 };
// Objects per tile (expected value) by floor type; `!wood` marks trees that follow the wood pattern (groves and clearings).
const OBJECT_RULES = {
  GRASS_TALL:   { kiefer: 0.9, fichte: 0.7, eiche: 0.7, buche: 0.9, birke: 0.25, busch: 0.35, farn: 0.8, gras: 0.6, stumpf: 0.05, stamm: 0.05, blumen: 0.1, hirsche: 0.012, holzstapel: 0.015, meiler: 0.004 },
  GRASS_SHORT:  { gras: 1.5, blumen: 0.45, busch: 0.14, eiche: 0.05, birke: 0.05, buche: 0.03, weide: 0.02, heuhaufen: 0.03, steine: 0.03, apfelbaum: 0.03, kuehe: 0.018, pferde: 0.008, wegkreuz: 0.003 },
  HEATHER:      { heidekraut: 2.4, wacholder: 0.3, gras: 0.35, ginster: 0.04, birke: 0.07, kiefer: 0.07, findling: 0.04, steine: 0.04, schafe: 0.022, bienenkoerbe: 0.008 },
  BOG:          { gras: 0.9, schilf: 0.45, birke: 0.1, busch: 0.1, toteiche: 0.02, stamm: 0.03, moortuempel: 0.12 },
  SWAMP:        { schilf: 1.0, gras: 0.6, erle: 0.4, weide: 0.08, busch: 0.1, stamm: 0.04 },
  WET_EARTH:    { gras: 1.4, schilf: 0.2, blumen: 0.25, busch: 0.12, erle: 0.07, weide: 0.07, kopfweide: 0.07, kuehe: 0.02 },
  MUD:          { schilf: 0.45, gras: 0.5 },
  SAND:         { gras: 0.5, heidekraut: 0.2, ginster: 0.07, kiefer: 0.06, steine: 0.05 },
  DRY_EARTH:    { gras: 0.8, garben: 0.16, blumen: 0.2, busch: 0.08, heuhaufen: 0.04, eiche: 0.04, steine: 0.05, vogelscheuche: 0.015, karren: 0.008 },
  GRAVEL:       { gras: 0.5, steine: 0.3, fichte: 0.35, kiefer: 0.2, findling: 0.09, busch: 0.1 },
  RAW_STONE:    { fichte: 0.55, findling: 0.3, steine: 0.35, gras: 0.3, farn: 0.1, toteiche: 0.02 },
  DEEP_WATER: { kogge: 0.0016, fischerboot: 0.002 }, SHALLOW_WATER: { fischerboot: 0.004, schilf: 0.02 },
  PAGAN_GROUND: { findling: 0.2, wacholder: 0.2, heidekraut: 0.6 }, GRAVEYARD_GROUND: { busch: 0.1, grabstein: 0.3 }
};
const CONIFER = new Set(['kiefer', 'fichte']), BROADLEAF = new Set(['eiche', 'buche']);
// Blighted land: trees die first, small plants wither.
const DEAD_OBJECT = { kiefer: 'toteiche', fichte: 'toteiche', eiche: 'toteiche', buche: 'toteiche', birke: 'toteiche', erle: 'toteiche', weide: 'toteiche', wacholder: 'totbusch', busch: 'totbusch', ginster: 'totbusch', heidekraut: 'totbusch', farn: 'totgras', gras: 'totgras', blumen: 'totgras', schilf: 'totgras', heuhaufen: 'totgras', garben: 'totgras', stamm: 'totstamm', stumpf: 'totstamm', apfelbaum: 'toteiche', kopfweide: 'toteiche', hecke: 'totbusch', schafe: 'totgras', kuehe: 'totgras', hirsche: 'totgras', pferde: 'totgras', bienenkoerbe: 'totstamm', holzstapel: 'totstamm', karren: 'totstamm', meiler: 'totstamm', vogelscheuche: 'totbusch' };
// Level of detail: up to LOD_NEAR every object is drawn, beyond that their share falls with (LOD_NEAR / distance) ^ LOD_POWER.
const LOD_NEAR = 190, LOD_POWER = 1.15, LOD_RADIUS = 88;      // radius of the overgrown land in tiles (up to ZOOM_NEAR, then growing with the distance)
const OBJECT_SPILL = 0.08, OBJECT_SPILL_RADIUS = 2;      // share of tiles that borrow a neighbour's floor type, so borders are ragged

const WorldSprites = {
  layers: {},                 // kind -> [layer, ...]
  info: [],                   // layer -> { kind, model: key of the 3D model or null }
  swap: { value: 0 },         // camera distance up to which vegetation is drawn as models (0 until they are loaded)
  // aLook.y holds shade + 4 * rank step (0..255): the higher the rank, the earlier an object vanishes with distance, by
  // shrinking. Those that stay grow a little in return. aLook.w < 0 marks small plants, seen only from near.
  LOD_GLSL: `uniform vec4 edge; uniform float swap;
        float lodSize(vec4 p, vec4 look) {
          if (edge.w < 0.5) return p.w;
          float dist = distance(cameraPosition, p.xyz), rank = floor(look.y / 4.0) / 256.0, keep = min(1.0, pow(${LOD_NEAR.toFixed(1)} / dist, ${LOD_POWER.toFixed(2)}));
          float s = keep >= 1.0 ? 1.0 : clamp((keep - rank) / (keep * 0.35), 0.0, 1.0);
          if (look.w < 0.0) s *= 1.0 - smoothstep(170.0, 460.0, dist);
          s *= 1.0 - smoothstep(0.86, 1.0, distance(p.xz, edge.xy) / edge.z);
          return p.w * s * min(2.2, pow(keep, -0.42));
        }
      // Objects nearer than swap.x stand there as models; every one changes at a slightly different distance.
        float swapAt(vec4 look) { return swap * (0.9 + 0.2 * fract(look.y * 7.31 + look.x * 0.37)); }`,
  async load() {
    const O = window.HARMBRINGER_OBJECTS; if (!O) return;
    const S = O.size, n = O.cells.length, data = new Uint8Array(S * S * 4 * n), cv = document.createElement('canvas'); cv.width = cv.height = S;
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    for (let i = 0; i < n; i++) {
      const im = new Image(); im.src = O.cells[i].src; await im.decode();
      ctx.clearRect(0, 0, S, S); ctx.drawImage(im, 0, 0, S, S);
      const px = ctx.getImageData(0, 0, S, S).data, o = i * S * S * 4;
      // Premultiplied and upside down (v = 0 at the foot): the small mip levels get no dark fringes.
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const a = (y * S + x) * 4, b = o + ((S - 1 - y) * S + x) * 4, f = px[a + 3] / 255; data[b] = px[a] * f; data[b + 1] = px[a + 1] * f; data[b + 2] = px[a + 2] * f; data[b + 3] = px[a + 3]; }
      this.info[i] = { kind: O.cells[i].kind, model: O.cells[i].model || null };
      (this.layers[O.cells[i].kind] = this.layers[O.cells[i].kind] || []).push(i);
    }
    const t = this.tex = new THREE.DataArrayTexture(data, S, S, n);
    t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  },
  layer(kind, r) { const l = this.layers[kind]; return l ? l[Math.min(l.length - 1, Math.floor(r * l.length))] : -1; },
  // A field of pictures: `capacity` instances, eight numbers each (x, y, z, size | layer, shade, mirrored, shadow).
  field(scene, capacity, light, places = false) {
    this.quad = this.quad || new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0);
    const buf = new THREE.InstancedInterleavedBuffer(new Float32Array(capacity * 8), 8); buf.setUsage(THREE.DynamicDrawUsage);
    const geo = new THREE.InstancedBufferGeometry(); geo.index = this.quad.index; geo.setAttribute('position', this.quad.attributes.position); geo.setAttribute('uv', this.quad.attributes.uv);
    geo.setAttribute('aPos', new THREE.InterleavedBufferAttribute(buf, 4, 0)); geo.setAttribute('aLook', new THREE.InterleavedBufferAttribute(buf, 4, 4)); geo.instanceCount = 0;
    const lod = { edge: { value: new THREE.Vector4(0, 0, 0, 0) } };      // pivot x, z, radius of the overgrown land, 1 = thin out with distance
    const uniforms = { ...lod, swap: this.swap, atlas: { value: this.tex }, wTex: Fow.uniforms.fowTex, fowOn: Fow.uniforms.fowOn, fowMap: Fow.uniforms.fowMap, fowSize: Fow.uniforms.fowSize, cell: { value: window.HARMBRINGER_OBJECTS.size }, ...light };
    const head = 'in vec4 aPos, aLook; out vec2 vUv; out float vLayer, vShade, vDepth; out vec2 vWorld;';
    const mat = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms, side: THREE.DoubleSide,
      vertexShader: `${head}
        ${this.LOD_GLSL}
        void main() {
          // Upright, turned to the camera and leaning a little towards it, so steep views do not see a thin line.
          vec3 right = normalize(vec3(viewMatrix[0][0], 0.0, viewMatrix[2][0])), camUp = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
          vec3 up = normalize(mix(vec3(0.0, 1.0, 0.0), camUp, 0.55));
          vec3 w = aPos.xyz + (right * position.x + up * (position.y - 0.03)) * lodSize(aPos, aLook) * (aLook.z > 1.5 && distance(cameraPosition, aPos.xyz) < swapAt(aLook) ? 0.0 : 1.0);
          vec4 mv = viewMatrix * vec4(w, 1.0); vDepth = -mv.z; vWorld = aPos.xz;
          vUv = vec2(mod(aLook.z, 2.0) > 0.5 ? 1.0 - uv.x : uv.x, uv.y); vLayer = aLook.x; vShade = mod(aLook.y, 4.0);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `precision highp sampler2DArray;
        layout(location = 0) out vec4 pc_fragColor;
        #define gl_FragColor pc_fragColor
        uniform sampler2DArray atlas; uniform sampler2D wTex; uniform float fowOn, cell, fogDensity; uniform vec4 fowMap; uniform vec2 fowSize;
        uniform vec3 sunDir, sunColor, skyColor, groundColor, fogColor;
        in vec2 vUv, vWorld; in float vLayer, vShade, vDepth;
        void main() {
          vec4 t = texture(atlas, vec3(vUv, vLayer));
          // Small pictures lose coverage in the mip levels: raise alpha with the level.
          vec2 dx = dFdx(vUv * cell), dy = dFdy(vUv * cell); float mip = max(0.0, 0.5 * log2(max(dot(dx, dx), dot(dy, dy))));
          if (t.a * (1.0 + mip * 0.28) < 0.5) discard;
          vec3 col = pow(t.rgb / t.a, vec3(2.2)) * vShade;
          col *= sunColor * max(sunDir.y, 0.0) * mix(0.62, 1.05, vUv.y) + mix(groundColor, skyColor, 0.35 + 0.65 * vUv.y);
          if (fowOn > 0.5) {
            float fw = texture(wTex, (vec2(vWorld.x * fowMap.x, (vWorld.y - fowMap.z) * fowMap.y) + 0.5) / fowSize).r;
            float fex = smoothstep(0.08, 0.30, fw), fvis = smoothstep(0.62, 0.9, fw);
            if (fex < 0.5) discard;
            float fl = dot(col, vec3(0.3, 0.55, 0.15)); col = mix(mix(vec3(fl), col, 0.35) * 0.45, col, fvis) * mix(0.4, 1.0, fex);
          }
          gl_FragColor = vec4(mix(col, fogColor, 1.0 - exp(-fogDensity * fogDensity * vDepth * vDepth)), 1.0);
          #include <colorspace_fragment>
        }` });
    const smat = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8,
      vertexShader: `in vec4 aPos, aLook; uniform vec3 sunDir; out vec2 vP; out float vS, vDepth; out vec2 vWorld;
        ${this.LOD_GLSL}
        void main() {
          vec2 away = -normalize(sunDir.xz + vec2(1e-4)); vec2 side = vec2(-away.y, away.x); float s = abs(aLook.w) > 0.25 ? lodSize(aPos, aLook) : 0.0;
          vec2 p = vec2(position.x * 0.72, position.y * 1.05 - 0.3) * s;
          vec4 mv = viewMatrix * vec4(aPos.x + side.x * p.x + away.x * p.y, aPos.y + 0.18, aPos.z + side.y * p.x + away.y * p.y, 1.0);
          vP = vec2(position.x * 2.0, position.y * 2.0 - 1.0); vS = abs(aLook.w); vDepth = -mv.z; vWorld = aPos.xz; gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `layout(location = 0) out vec4 pc_fragColor;
        uniform sampler2D wTex; uniform float fowOn, fogDensity; uniform vec4 fowMap; uniform vec2 fowSize;
        in vec2 vP, vWorld; in float vS, vDepth;
        void main() {
          float d = dot(vP, vP); if (d > 1.0) discard; float a = 0.42 * vS * smoothstep(1.0, 0.1, d) * exp(-fogDensity * fogDensity * vDepth * vDepth);
          if (fowOn > 0.5) a *= smoothstep(0.62, 0.9, texture(wTex, (vec2(vWorld.x * fowMap.x, (vWorld.y - fowMap.z) * fowMap.y) + 0.5) / fowSize).r);
          pc_fragColor = vec4(0.02, 0.03, 0.02, a);
        }` });
    const mesh = new THREE.Mesh(geo, mat), shade = new THREE.Mesh(geo, smat); mesh.frustumCulled = shade.frustumCulled = false; shade.renderOrder = 1; mesh.renderOrder = 2;
    scene.add(shade, mesh);
    return { mesh, shade, capacity, edge: lod.edge.value, data: buf.array, show(n) { geo.instanceCount = n; buf.clearUpdateRanges && buf.clearUpdateRanges(); buf.needsUpdate = true; }, count: () => geo.instanceCount };
  }
};

// Buildings as real 3D models (data/world_models.js, built by tools/build_world_models.py), one instanced draw call per model.
// Used near the camera; places far away stay pictures (Settlements.select).
const WorldModels = {
  FAR: 330,                   // camera distance up to which a place is shown in 3D; grows when zoomed out (reach)
  reach() { return Math.max(this.FAR, game.view.cam.distance * 3.6); },
  kinds: {},                  // kind -> [model, ...]
  // Only the list is loaded at the start; a model comes in the first time a place with it is near (until then its picture stands there).
  load() {
    window.HARMBRINGER_MODEL_IN = m => this.arrive(m);
    for (const [kind, looks] of Object.entries(window.HARMBRINGER_MODELS || {})) this.kinds[kind] = looks.map(([v, hash, hx, hz]) => ({ key: `${kind}_${v}`, hash, hx, hz, state: 0, mesh: null, n: 0 }));
  },
  request(m) { m.state = 1; const el = document.createElement('script'); el.src = `data/models/${m.key}.js?v=${m.hash}`; el.onerror = () => { m.state = 3; }; document.head.appendChild(el); },
  async arrive(d) {
    const m = (this.kinds[d.kind] || []).find(x => x.key === `${d.kind}_${d.v}`); if (!m) return;
    const bytes = t => { const b = atob(t), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; };
    const im = new Image(); im.src = d.tex; await im.decode();
    const tex = new THREE.Texture(im); tex.flipY = false; tex.colorSpace = THREE.NoColorSpace; tex.anisotropy = 8; tex.needsUpdate = true;
    Object.assign(m, { tex, leaf: !!d.leaf, size: d.m || 1, pos: new THREE.BufferAttribute(new Int16Array(bytes(d.pos)), 3, true), nor: new THREE.BufferAttribute(new Int8Array(bytes(d.nor)), 3, true),
      uv: new THREE.BufferAttribute(new Uint16Array(bytes(d.uv)), 2, true), idx: new THREE.BufferAttribute(new Uint16Array(bytes(d.idx)), 1), state: 2 });
    this.fresh = true; for (const f of m.wait || []) f(); m.wait = null;
  },
  // One model as an ordinary mesh (battlefield); cb gets it as soon as the file is there.
  prop(kind, r, cb) {
    const m = this.pick(kind, r); if (!m) return;
    const go = () => {
      if (!m.solo) {
        const g = new THREE.BufferGeometry(); g.setIndex(m.idx); g.setAttribute('position', m.pos); g.setAttribute('normal', m.nor); g.setAttribute('uv', m.uv);
        const t = m.tex.clone(); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; m.solo = [g, new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, alphaTest: m.leaf ? 0.4 : 0, side: m.leaf ? THREE.DoubleSide : THREE.FrontSide })];
        // Leaves: both sides are lit like the outside of the crown; the length of the normal is the shade inside it.
        if (m.leaf) { m.solo[1].onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n        normal = normalize(vNormal); nonPerturbedNormal = normal; { float in1 = clamp(length(vNormal), 0.0, 1.0); diffuseColor.rgb *= in1 * in1 * 1.15; }'); }; m.solo[1].customProgramCacheKey = () => 'leaf'; }
      }
      const o = new THREE.Mesh(m.solo[0], m.solo[1]); o.castShadow = o.receiveShadow = true; cb(o);
    };
    if (m.state === 2) go(); else if (m.state !== 3) { (m.wait = m.wait || []).push(go); if (!m.state) this.request(m); }
  },
  has(kind) { return !!this.kinds[kind]; },
  pick(kind, r) { const l = this.kinds[kind]; return l ? l[Math.min(l.length - 1, Math.floor(r * l.length))] : null; },
  begin() { for (const l of Object.values(this.kinds)) for (const m of l) m.n = 0; },
  // tilt, roll: rise per length along the model's own x and z axis (town walls, stone circles and animals follow the slope).
  add(m, x, y, z, size, yaw, shade, tilt = 0, roll = 0) {
    if (!m.mesh) this.mesh(m);
    if ((m.n + 1) * 8 > m.data.length) return; const o = m.n++ * 8; m.data[o] = x; m.data[o + 1] = y; m.data[o + 2] = z; m.data[o + 3] = size; m.data[o + 4] = yaw; m.data[o + 5] = shade; m.data[o + 6] = tilt; m.data[o + 7] = roll;
  },
  end() { for (const l of Object.values(this.kinds)) for (const m of l) if (m.mesh) { m.geo.instanceCount = m.n; m.mesh.visible = m.n > 0; m.buf.needsUpdate = true; } },
  edge: { value: null },
  // field: instances of the vegetation (thinned out and shrinking with distance), otherwise single buildings and things.
  material(m, field = false) {
    return new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: m.leaf ? THREE.DoubleSide : THREE.FrontSide, uniforms: { edge: this.edge, swap: WorldSprites.swap, map: { value: m.tex }, wTex: Fow.uniforms.fowTex, fowOn: Fow.uniforms.fowOn, fowMap: Fow.uniforms.fowMap, fowSize: Fow.uniforms.fowSize, ...game.view.light },
      vertexShader: `in vec4 aPos, aTurn; out vec2 vUv, vWorld; out vec3 vN; out float vShade, vDepth, vY;
        ${field ? WorldSprites.LOD_GLSL : ''}
        void main() {
          ${field ? `// The land around: same numbers as the pictures (WorldSprites.field), turned by chance.
          float yaw = aTurn.x, size = distance(cameraPosition, aPos.xyz) < swapAt(aTurn) ? lodSize(aPos, aTurn) : 0.0, tilt = 0.0, roll = 0.0; yaw = fract(sin(dot(aPos.xz, vec2(12.9898, 78.233))) * 43758.5453) * 6.2832; vShade = mod(aTurn.y, 4.0);`
    : 'float yaw = aTurn.x, size = aPos.w, tilt = aTurn.z, roll = aTurn.w; vShade = aTurn.y;'}
          float c = cos(yaw), s = sin(yaw); mat2 R = mat2(c, -s, s, c);
          vec3 p = position; p.y += p.x * tilt + p.z * roll; p.xz = R * p.xz; vN = normal; vN.xz = R * vN.xz;
          vec3 w = aPos.xyz + (p - vec3(0.0, 0.015, 0.0)) * size; vec4 mv = viewMatrix * vec4(w, 1.0);
          vUv = uv; vWorld = aPos.xz; vY = position.y; vDepth = -mv.z; gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `layout(location = 0) out vec4 pc_fragColor;
        #define gl_FragColor pc_fragColor
        uniform sampler2D map, wTex; uniform float fowOn, fogDensity; uniform vec4 fowMap; uniform vec2 fowSize;
        uniform vec3 sunDir, sunColor, skyColor, groundColor, fogColor;
        in vec2 vUv, vWorld; in vec3 vN; in float vShade, vDepth, vY;
        void main() {
          vec4 t = texture(map, vUv); vec3 n = normalize(vN), col = pow(t.rgb, vec3(2.2)) * vShade;
          ${m.leaf ? `// Leaves: small mip levels lose coverage, so alpha is raised with the level; light wraps around, the crown is darker inside (length of the normal).
          vec2 dx = dFdx(vUv * 512.0), dy = dFdy(vUv * 512.0); float mip = max(0.0, 0.5 * log2(max(dot(dx, dx), dot(dy, dy)))); if (t.a * (1.0 + mip * 0.30) < 0.5) discard;
          float in1 = clamp(length(vN), 0.0, 1.0); col *= (sunColor * (0.30 + 0.70 * max(dot(n, sunDir), 0.0)) + mix(groundColor, skyColor, n.y * 0.5 + 0.5) * 1.05) * in1 * in1 * 1.12;`
    : 'col *= sunColor * max(dot(n, sunDir), 0.0) + mix(groundColor, skyColor, n.y * 0.5 + 0.5) * mix(0.7, 1.15, smoothstep(0.0, 0.25, vY));'}
          if (fowOn > 0.5) {
            float fw = texture(wTex, (vec2(vWorld.x * fowMap.x, (vWorld.y - fowMap.z) * fowMap.y) + 0.5) / fowSize).r;
            float fex = smoothstep(0.08, 0.30, fw), fvis = smoothstep(0.62, 0.9, fw);
            if (${field ? 'fex < 0.02' : 'fw < 0.23'}) discard;
            float fl = dot(col, vec3(0.3, 0.55, 0.15));
            col = mix(vec3(0.012, 0.014, 0.02), mix(mix(vec3(fl), col, 0.35) * 0.45, col, fvis), fex);
          }
          gl_FragColor = vec4(mix(col, fogColor, 1.0 - exp(-fogDensity * fogDensity * vDepth * vDepth)), 1.0);
          #include <colorspace_fragment>
        }` });
  },
  // Vegetation near the camera: `list` holds eight numbers per instance as in WorldSprites.field.
  field(m, list) {
    const n = list.length / 8; if (!n && !m.near) return;
    if (!m.near || m.near.cap < n) {
      if (m.near) { m.near.mesh.removeFromParent(); m.near.geo.dispose(); }
      const cap = Math.ceil(n * 1.5) + 64, geo = new THREE.InstancedBufferGeometry(), buf = new THREE.InstancedInterleavedBuffer(new Float32Array(cap * 8), 8); buf.setUsage(THREE.DynamicDrawUsage);
      geo.index = m.idx; geo.setAttribute('position', m.pos); geo.setAttribute('normal', m.nor); geo.setAttribute('uv', m.uv); geo.setAttribute('aPos', new THREE.InterleavedBufferAttribute(buf, 4, 0)); geo.setAttribute('aTurn', new THREE.InterleavedBufferAttribute(buf, 4, 4));
      m.fieldMat = m.fieldMat || this.material(m, true); const mesh = new THREE.Mesh(geo, m.fieldMat); mesh.frustumCulled = false; game.view.vegetation.group.add(mesh); m.near = { cap, geo, buf, mesh };
    }
    m.near.buf.array.set(list); m.near.buf.needsUpdate = true; m.near.geo.instanceCount = n; m.near.mesh.visible = n > 0;
  },
  mesh(m) {
    const v = game.view, g = m.geo = new THREE.InstancedBufferGeometry(); g.index = m.idx; g.setAttribute('position', m.pos); g.setAttribute('normal', m.nor); g.setAttribute('uv', m.uv);
    m.data = new Float32Array(1500 * 8); m.buf = new THREE.InstancedInterleavedBuffer(m.data, 8); m.buf.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('aPos', new THREE.InterleavedBufferAttribute(m.buf, 4, 0)); g.setAttribute('aTurn', new THREE.InterleavedBufferAttribute(m.buf, 4, 4));
    const mat = this.material(m);
    m.mesh = new THREE.Mesh(g, mat); m.mesh.frustumCulled = false; v.worldRoot.add(m.mesh);
  }
};

