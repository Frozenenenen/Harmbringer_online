// =============================================================================
// TerrainRenderer (world map)
// Continuous landscape instead of hex prisms: one vertex per heightmap point in a
// window that follows the camera. Heights and floor types are read in the shaders
// from data textures; the fragment shader blends the ground textures of the 3x3
// neighbouring points with soft radial weights, so floor types fade into each other.
// Battles still use the hex TileRenderer.
// =============================================================================
const ZOOM_NEAR = 160;             // up to this camera distance the ground is drawn with every height point
const TERRAIN_HALF = 160;          // window = (2 * TERRAIN_HALF + 1)^2 vertices around the camera
const TERRAIN_UV_SCALE = 1 / 36;   // texture repeats every 36 world units (about 8 points)
// Floor type -> ground texture (index into HARMBRINGER_GROUND.textures). Borrowed textures are
// tinted towards the floor color so every floor type keeps its own look.
const GROUND_TEXTURE_FOR = {
  DEEP_WATER: 'Watt', SHALLOW_WATER: 'Watt', WATT: 'Watt', SAND: 'Sand', WET_EARTH: 'WetEarth', MUD: 'Mud', BOG: 'Bog', SWAMP: 'Swamp',
  GRASS_SHORT: 'GrassShort', GRASS_TALL: 'GrassTall', HEATHER: 'Heather', DRY_EARTH: 'DryEarth', GRAVEL: 'Gravel',
  RAW_STONE: 'RawStone', COBBLESTONE: 'RawStone', STONE_FLOOR: 'RawStone', WOOD_FLOOR: 'DryEarth',
  HOLY_GROUND: 'GrassShort', GRAVEYARD_GROUND: 'DryEarth', PAGAN_GROUND: 'GrassTall'
};
// Textures of their own that may be missing in older data files (then the one above is used).
const GROUND_EXTRA = { COBBLESTONE: 'Kopfstein', STONE_FLOOR: 'Steinboden', WOOD_FLOOR: 'Holzboden', GRAVEYARD_GROUND: 'Friedhof' };
const groundLayer = (key, ground) => { const i = ground.names.indexOf(GROUND_EXTRA[key]); return i >= 0 ? i : Math.max(0, ground.names.indexOf(GROUND_TEXTURE_FOR[key] || 'GrassShort')); };
const NATIVE_TEXTURE = new Set(['WATT', 'GRAVEL', 'SHALLOW_WATER', 'DEEP_WATER', 'SAND', 'WET_EARTH', 'MUD', 'BOG', 'SWAMP', 'GRASS_SHORT', 'GRASS_TALL', 'HEATHER', 'DRY_EARTH', 'RAW_STONE']);

// World position of heightmap point (q, r). Odd hex columns are shifted by half a row;
// the landscape uses the mean offset so the mesh stays a regular grid.
const terrainX = q => q * COL_SPACING;
const terrainZ = r => r * ROW_SPACING + INRADIUS / 2;

class TerrainRenderer {
  // Decodes the embedded textures (data URIs, readable under file://) into one texture array.
  static async loadTextures() {
    const G = window.HARMBRINGER_GROUND, S = G.size, n = G.textures.length;
    const data = new Uint8Array(S * S * 4 * n), avg = [];
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = S;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    for (let i = 0; i < n; i++) {
      const img = new Image(); img.src = G.textures[i].src; await img.decode();
      ctx.drawImage(img, 0, 0, S, S);
      const px = ctx.getImageData(0, 0, S, S).data;
      data.set(px, i * S * S * 4);
      let r = 0, g = 0, b = 0;
      for (let k = 0; k < px.length; k += 4) { r += px[k]; g += px[k + 1]; b += px[k + 2]; }
      const c = S * S * 255; avg.push([r / c, g / c, b / c]);
    }
    const tex = new THREE.DataArrayTexture(data, S, S, n);
    tex.format = THREE.RGBAFormat; tex.type = THREE.UnsignedByteType;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.generateMipmaps = true; tex.anisotropy = 8; tex.needsUpdate = true;
    return { tex, avg, names: G.textures.map(t => t.name) };
  }
  constructor(scene, world, ground) {
    this.world = world;
    this.center = [-9999, -9999];
    // Height texture (smoothed heights) and floor type texture, one texel per heightmap point.
    const hTex = new THREE.DataTexture(world.smooth, WIDTH, HEIGHT, THREE.RedFormat, THREE.FloatType);
    hTex.magFilter = hTex.minFilter = THREE.NearestFilter; hTex.needsUpdate = true;
    const fTex = new THREE.DataTexture(world.floor, WIDTH, HEIGHT, THREE.RedFormat, THREE.UnsignedByteType);
    fTex.magFilter = fTex.minFilter = THREE.NearestFilter; fTex.needsUpdate = true;
    // Per floor type: texture layer and tint (linear color ratio floor color / texture average).
    const layer = [], tint = [];
    const lin = c => Math.pow(c, 2.2);
    FLOOR_KEYS.forEach(key => {
      const li = groundLayer(key, ground);
      layer.push(li);
      if (NATIVE_TEXTURE.has(key) || ground.names[li] === GROUND_EXTRA[key]) { tint.push(new THREE.Vector3(1, 1, 1)); return; }
      const fc = new THREE.Color(DATA.floorTypes[key].color), a = ground.avg[li];   // fc is linear already
      tint.push(new THREE.Vector3(fc.r / lin(a[0]), fc.g / lin(a[1]), fc.b / lin(a[2])));
    });
    // Grid: position.xz holds the integer offset from the window center.
    const N = 2 * TERRAIN_HALF + 1, pos = new Float32Array(N * N * 3);
    for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++, k += 3) { pos[k] = i - TERRAIN_HALF; pos[k + 2] = j - TERRAIN_HALF; }
    const index = new Uint32Array((N - 1) * (N - 1) * 6);
    for (let j = 0, k = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) {
      const a = j * N + i, b = a + 1, c = a + N, d = c + 1;
      index.set([a, c, b, b, c, d], k); k += 6;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setIndex(new THREE.BufferAttribute(index, 1));
    this.uniforms = {
      hTex: { value: hTex }, fTex: { value: fTex }, groundTex: { value: ground.tex }, bTex: { value: (Blight.init(), Blight.tex) },
      wTex: (Fow.init(), Fow.uniforms.fowTex), fowOn: Fow.uniforms.fowOn,
      deadLayer: { value: [ground.names.includes('Totland') ? 'Totland' : 'DryEarth', 'Swamp', 'Mud'].map(n => Math.max(0, ground.names.indexOf(n))) },
      // Dry earth is farmland: parcels of fallow land, ploughed field and corn. Tall grass gets patches of forest floor.
      fieldFloor: { value: FLOOR_KEYS.indexOf('DRY_EARTH') }, woodFloor: { value: FLOOR_KEYS.indexOf('GRASS_TALL') }, extra: { value: ['Acker', 'Kornfeld', 'Waldboden'].map(n => ground.names.indexOf(n)) },
      layer: { value: layer }, tint: { value: tint },
      center: { value: new THREE.Vector2() }, stride: { value: 1 }, morph: { value: 0 }, mapSize: { value: new THREE.Vector2(WIDTH, HEIGHT) },
      spacing: { value: new THREE.Vector3(COL_SPACING, ROW_SPACING, INRADIUS / 2) },
      uvScale: { value: TERRAIN_UV_SCALE },
      sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunColor: { value: new THREE.Color(0xfff0d8).multiplyScalar(1.3) },
      skyColor: { value: new THREE.Color(0xc3d6ea).multiplyScalar(0.6) }, groundColor: { value: new THREE.Color(0x4c4a38).multiplyScalar(0.6) },
      fogColor: { value: new THREE.Color(BG_COLOR) }, fogDensity: { value: 0.008 }
    };
    const mat = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3, uniforms: this.uniforms,
      vertexShader: `
        uniform sampler2D hTex; uniform vec2 center, mapSize; uniform vec3 spacing; uniform int stride; uniform float morph;
        out vec2 vTile; out vec3 vWorld; out vec3 vNormal; out float vDepth;
        float H(ivec2 t) { return texelFetch(hTex, clamp(t, ivec2(0), ivec2(mapSize) - 1), 0).r; }
        void main() {
          ivec2 t = ivec2(center) + ivec2(position.xz) * stride;
          float h = H(t);
          // Shortly before the grid gets coarser, the points about to vanish slide onto the coarser surface: no jump.
          if (morph > 0.0) {
            ivec2 g = t / stride, odd = g - (g / 2) * 2; ivec2 e = ivec2(abs(odd.x), abs(odd.y)) * stride;
            if (e.x + e.y > 0) { ivec2 o = e.x > 0 && e.y > 0 ? ivec2(e.x, -e.y) : e; h = mix(h, 0.5 * (H(t + o) + H(t - o)), morph); }
          }
          float hl = H(t + ivec2(-stride, 0)), hr = H(t + ivec2(stride, 0)), hd = H(t + ivec2(0, -stride)), hu = H(t + ivec2(0, stride)), st = float(stride);
          vec2 slope = vec2((hl - hr) / (2.0 * st * spacing.x), (hd - hu) / (2.0 * st * spacing.y));
          if (morph > 0.0) { int d = 2 * stride; slope = mix(slope, vec2(H(t - ivec2(d, 0)) - H(t + ivec2(d, 0)), H(t - ivec2(0, d)) - H(t + ivec2(0, d))) / (4.0 * st * spacing.xy), morph); }
          vNormal = normalize(vec3(slope.x, 1.0, slope.y));
          vTile = vec2(t);
          vWorld = vec3(vTile.x * spacing.x, h, vTile.y * spacing.y + spacing.z);
          vec4 mv = viewMatrix * vec4(vWorld, 1.0);
          vDepth = -mv.z;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        precision highp sampler2DArray;
        // GLSL3 ShaderMaterial: three.js does not declare the output, so the colorspace chunk needs this alias.
        layout(location = 0) out vec4 pc_fragColor;
        #define gl_FragColor pc_fragColor
        uniform sampler2D fTex, bTex, wTex; uniform float fowOn; uniform sampler2DArray groundTex; uniform int deadLayer[3];
        uniform int fieldFloor, woodFloor, extra[3]; uniform int layer[${FLOOR_KEYS.length}]; uniform vec3 tint[${FLOOR_KEYS.length}];
        uniform vec2 mapSize; uniform float uvScale;
        uniform vec3 sunDir, sunColor, skyColor, groundColor, fogColor; uniform float fogDensity;
        in vec2 vTile; in vec3 vWorld; in vec3 vNormal; in float vDepth;
        float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float vnoise(vec2 p) {
          vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
        }
        void main() {
          // Jitter the lookup position so borders between floor types become irregular.
          vec2 p = vTile + (vec2(vnoise(vTile * 0.9), vnoise(vTile * 0.9 + 17.3)) - 0.5) * 0.7;
          vec2 base = floor(p + 0.5), uv = vWorld.xz * uvScale;
          vec3 col = vec3(0.0); float wsum = 0.0;
          for (int dy = -1; dy <= 1; dy++) for (int dx = -1; dx <= 1; dx++) {
            vec2 n = base + vec2(dx, dy);
            vec2 c = n + (vec2(hash(n), hash(n + 7.7)) - 0.5) * 0.4;
            float w = 1.0 - smoothstep(0.3, 1.2, length(p - c));
            if (w <= 0.0) continue;
            int f = int(texelFetch(fTex, clamp(ivec2(n), ivec2(0), ivec2(mapSize) - 1), 0).r * 255.0 + 0.5);
            vec3 tc = pow(texture(groundTex, vec3(uv, float(layer[f]))).rgb, vec3(2.2)) * tint[f];
            if (f == fieldFloor && extra[1] >= 0) {
              vec2 lot = floor((vTile + vec2(vnoise(vTile * 0.12), vnoise(vTile * 0.12 + 5.0)) * 3.0) / vec2(9.0, 6.0)); float k = hash(lot + 3.3);
              if (k > 0.45) tc = pow(texture(groundTex, vec3(k > 0.72 ? uv * 2.3 : uv.yx * 1.4, float(k > 0.72 ? extra[1] : extra[0]))).rgb, vec3(2.2));
            } else if (f == woodFloor && extra[2] >= 0) tc = mix(tc, pow(texture(groundTex, vec3(uv, float(extra[2]))).rgb, vec3(2.2)), smoothstep(0.5, 0.75, vnoise(vTile * 0.16 + 21.0)));
            col += w * tc; wsum += w;
          }
          col /= max(wsum, 1e-4);
          // Large soft patches lighter and darker, warmer and cooler: hides the repeats of the textures.
          float m1 = vnoise(vTile * 0.13), m2 = vnoise(vTile * 0.035 + 11.0);
          col *= 0.8 + 0.22 * m1 + 0.2 * m2; col *= mix(vec3(1.05, 1.0, 0.9), vec3(0.95, 1.02, 1.0), vnoise(vTile * 0.06 + 5.0));
          // Blight: ragged front, then dry grey earth, black bog patches and faint unholy veins.
          float bl = texture(bTex, (vTile + 0.5) / mapSize).r;
          float glow = 0.0;
          if (bl > 0.0) {
            float edge = bl + (vnoise(vTile * 0.18) - 0.5) * 0.45 + (vnoise(vTile * 0.9 + 3.1) - 0.5) * 0.12;
            float e = smoothstep(0.18, 0.5, edge);
            vec3 dry = pow(texture(groundTex, vec3(uv, float(deadLayer[0]))).rgb, vec3(2.2));
            vec3 bog = pow(texture(groundTex, vec3(uv * 1.3, float(deadLayer[1]))).rgb, vec3(2.2));
            vec3 mud = pow(texture(groundTex, vec3(uv * 0.8, float(deadLayer[2]))).rgb, vec3(2.2));
            float nb = vnoise(vTile * 0.07 + 40.0) * 0.7 + vnoise(vTile * 0.3 + 9.0) * 0.3;
            vec3 dead = mix(dry * vec3(0.75, 0.72, 0.7), mud * 0.7, smoothstep(0.4, 0.55, nb));
            dead = mix(dead, bog * vec3(0.32, 0.36, 0.3), smoothstep(0.6, 0.7, nb));
            float lum = dot(dead, vec3(0.3, 0.55, 0.15));
            dead = mix(vec3(lum), dead, 0.35);
            // The old ground shows through a little at the front.
            col = mix(col, dead, e * mix(0.75, 1.0, smoothstep(0.5, 0.9, bl)));
            float vein = 1.0 - abs(vnoise(vTile * 0.45 + 70.0) * 2.0 - 1.0);
            glow = smoothstep(0.9, 0.98, vein) * smoothstep(0.65, 0.95, edge);
          }
          vec3 nrm = normalize(vNormal);
          vec3 light = sunColor * max(dot(nrm, sunDir), 0.0) + mix(groundColor, skyColor, nrm.y * 0.5 + 0.5);
          col *= light;
          col += glow * vec3(0.05, 0.16, 0.04);
          // Fog of war: remembered land is pale and dim, land never seen lies under a dark shroud.
          if (fowOn > 0.5) {
            float fw = texture(wTex, (vTile + 0.5) / mapSize).r;
            fw += (vnoise(vTile * 0.11) - 0.5) * 0.9 * fw * (1.0 - fw);        // ragged, misty borders
            float fex = smoothstep(0.08, 0.30, fw), fvis = smoothstep(0.62, 0.9, fw);
            float fl = dot(col, vec3(0.3, 0.55, 0.15));
            col = mix(mix(vec3(fl), col, 0.35) * 0.45, col, fvis);
            vec3 shroud = vec3(0.012, 0.014, 0.02) * (0.6 + 0.9 * vnoise(vTile * 0.045 + 3.0));
            col = mix(shroud, col, fex);
          }
          // Outside the heightmap: fade to the background.
          vec2 out2 = max(-vTile, vTile - (mapSize - 1.0));
          col = mix(col, fogColor, clamp(max(out2.x, out2.y) / 8.0, 0.0, 1.0));
          float fog = 1.0 - exp(-fogDensity * fogDensity * vDepth * vDepth);
          gl_FragColor = vec4(mix(col, fogColor, fog), 1.0);
          #include <colorspace_fragment>
        }`
    });
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.frustumCulled = false;
    scene.add(this.mesh);
  }
  set visible(on) { this.mesh.visible = on; }
  get visible() { return this.mesh.visible; }
  // Moves the window to the camera pivot (steps of the grid, so vertices never swim). Zoomed out the grid
  // takes every 2nd, 4th ... point: the window grows with the view while the number of vertices stays the same.
  update(pivot, sun, fog, distance) {
    const k = this.uniforms.stride.value = 2 ** Math.max(0, Math.ceil(Math.log2(distance / ZOOM_NEAR) - 1e-6));
    const f = Math.min(1, Math.max(0, (distance / (ZOOM_NEAR * k) - 0.62) / 0.36)); this.uniforms.morph.value = f * f * (3 - 2 * f);
    const q = Math.round(pivot.x / COL_SPACING / k) * k, r = Math.round((pivot.z - INRADIUS / 2) / ROW_SPACING / k) * k;
    this.uniforms.center.value.set(q, r);
    this.uniforms.sunDir.value.copy(sun.position).sub(sun.target.position).normalize();
    this.uniforms.fogDensity.value = fog.density;
  }
  // Ray march against the surface (CPU). Returns { q, r, point } of the hex tile below the hit.
  pick(raycaster) {
    const ray = raycaster.ray, o = ray.origin, d = ray.direction, w = this.world;
    const above = t => o.y + d.y * t - Math.max(w.surfaceAt(o.x + d.x * t, o.z + d.z * t), HEX.waterLevel);
    let t0 = 0, t1 = 0;
    const step = 1.5 * Math.max(1, game.view.cam.distance / ZOOM_NEAR);
    for (let t = step; t < 4000 * step / 1.5; t += step) { if (above(t) < 0) { t0 = t - step; t1 = t; break; } }
    if (!t1) return null;
    for (let i = 0; i < 12; i++) { const m = (t0 + t1) / 2; if (above(m) > 0) t0 = m; else t1 = m; }
    const point = new THREE.Vector3(o.x + d.x * t1, o.y + d.y * t1, o.z + d.z * t1);
    const [q, r] = worldToHex(point.x, point.z);
    return inMap(q, r) ? { q, r, point } : null;
  }
}

// Merges [geometry, color] parts into one non-indexed geometry with vertex colors.
function mergeColored(parts) {
  const pos = [], col = [];
  for (const [g0, hex] of parts) {
    const g = g0.index ? g0.toNonIndexed() : g0, p = g.attributes.position.array, c = new THREE.Color(hex);
    for (let i = 0; i < p.length; i += 3) { pos.push(p[i], p[i + 1], p[i + 2]); col.push(c.r, c.g, c.b); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

