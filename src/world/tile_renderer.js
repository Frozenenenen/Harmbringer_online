// =============================================================================
// TileRenderer
// One InstancedMesh per floor type, all sharing one hex prism geometry. Only a
// window of (2*radius+1)^2 tiles around the camera pivot is filled. A slot table
// maps (mesh, instanceId) back to the tile index for picking.
// =============================================================================
class TileRenderer {
  constructor(scene, world, ground) {
    this.world = world;
    this.radius = DATA.streaming.radius;
    this.capacity = (2 * this.radius + 1) ** 2;
    this.center = [-9999, -9999];
    this.locked = false;          // battle: window fixed on the node
    this.floorOverride = null;    // battle: function (q, r) -> floor index or -1
    this.dimOutside = null;       // battle: function (q, r) -> true when tile is outside the field
    this.drawn = 0;
    const geo = new THREE.CylinderGeometry(R * 0.98, R * 0.98, HEX.tileDepth, 6);
    geo.rotateY(Math.PI / 6);     // corners on +-X (flat-top)
    this.meshes = [];
    this.slots = [];
    const white = new THREE.Color(1, 1, 1);
    FLOOR_KEYS.forEach((key, fi) => {
      const mat = new THREE.MeshStandardMaterial({ color: DATA.floorTypes[key].color, roughness: 0.95, metalness: 0, flatShading: true });
      if (ground) this.texture(mat, key, ground);
      const mesh = new THREE.InstancedMesh(geo, mat, this.capacity);
      mesh.setColorAt(0, white);                     // allocates instanceColor
      mesh.count = 0;
      mesh.frustumCulled = false;                    // the window is always around the camera
      mesh.userData.floorIndex = fi;
      scene.add(mesh);
      this.meshes.push(mesh);
      this.slots.push(new Int32Array(this.capacity));
    });
  }
  // Same ground textures as the world map, laid over the tiles by world position (borrowed ones tinted to the floor colour).
  texture(mat, key, ground) {
    const li = groundLayer(key, ground), a = ground.avg[li], c = new THREE.Color(DATA.floorTypes[key].color), lin = v => Math.pow(v, 2.2);
    const tint = NATIVE_TEXTURE.has(key) || ground.names[li] === GROUND_EXTRA[key] ? new THREE.Vector3(1, 1, 1) : new THREE.Vector3(c.r / lin(a[0]), c.g / lin(a[1]), c.b / lin(a[2]));
    mat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, { groundTex: { value: ground.tex }, groundLayer: { value: li }, groundTint: { value: tint } });
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGround;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGround = (modelMatrix * instanceMatrix * vec4(position, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGround; uniform highp sampler2DArray groundTex; uniform float groundLayer; uniform vec3 groundTint;')
        .replace('#include <color_fragment>', `#include <color_fragment>
          vec3 gt = pow(texture(groundTex, vec3((vGround.xz + vGround.y * vec2(0.6, 0.3)) / 20.0, groundLayer)).rgb, vec3(2.2)) * groundTint * 1.3;
          diffuseColor.rgb = gt * diffuseColor.rgb / max(diffuse, vec3(1e-3));`);      // keeps brightness per tile
      Torches.patchTiles(sh);      // glow of distant torches at night (src/battle/torch_light.js)
    };
    mat.customProgramCacheKey = () => 'ground';
  }
  // Called each frame with the pivot tile; rebuilds when it changed.
  update(q, r, force = false) {
    if (this.locked && !force) return;
    if (!force && q === this.center[0] && r === this.center[1]) return;
    this.center = [q, r];
    this.rebuild();
  }
  rebuild() {
    const [cq, cr] = this.center, rad = this.radius, world = this.world;
    const counts = new Int32Array(this.meshes.length);
    let drawn = 0;
    for (let r = cr - rad; r <= cr + rad; r++) {
      if (r < 0 || r >= HEIGHT) continue;            // never draw outside the map
      for (let q = cq - rad; q <= cq + rad; q++) {
        if (q < 0 || q >= WIDTH) continue;
        const ti = r * WIDTH + q;
        let fi = world.floor[ti];
        if (this.floorOverride) { const o = this.floorOverride(q, r); if (o >= 0) fi = o; }
        const mesh = this.meshes[fi], slot = counts[fi]++;
        this.slots[fi][slot] = ti;
        // Matrix = translation * rotationY(k * 60deg), written directly (column-major).
        let hy = world.height[ti];
        if (this.heightOverride) { const o = this.heightOverride(q, r); if (o !== null) hy = o; }
        const p = hexToWorld(q, r), y = hy - HEX.tileDepth / 2;
        const a = Math.floor(hash2(q, r, 2) * 6) * Math.PI / 3, c = Math.cos(a), s = Math.sin(a);
        const m = mesh.instanceMatrix.array, o = slot * 16;
        m[o] = c;  m[o+1] = 0; m[o+2] = -s; m[o+3] = 0;
        m[o+4] = 0; m[o+5] = 1; m[o+6] = 0; m[o+7] = 0;
        m[o+8] = s; m[o+9] = 0; m[o+10] = c; m[o+11] = 0;
        m[o+12] = p.x; m[o+13] = y; m[o+14] = p.z; m[o+15] = 1;
        // +-6 % brightness variation per tile, 50 % outside a battlefield.
        let b = 1 + (hash2(q, r, 3) * 2 - 1) * 0.06;
        if (this.dimOutside && this.dimOutside(q, r)) b *= 0.5;
        const col = mesh.instanceColor.array, oc = slot * 3;
        col[oc] = b; col[oc+1] = b; col[oc+2] = b;
        drawn++;
      }
    }
    this.meshes.forEach((mesh, fi) => {
      mesh.count = counts[fi];
      mesh.instanceMatrix.needsUpdate = true;
      mesh.instanceColor.needsUpdate = true;
      mesh.boundingSphere = null;                    // recomputed lazily for raycasting
    });
    this.drawn = drawn;
  }
  // Raycast against the tile meshes. Returns { q, r, point } or null.
  pick(raycaster) {
    const hits = raycaster.intersectObjects(this.meshes.filter(m => m.count > 0), false);
    if (!hits.length) return null;
    const h = hits[0], fi = h.object.userData.floorIndex;
    const ti = this.slots[fi][h.instanceId];
    return { q: ti % WIDTH, r: Math.floor(ti / WIDTH), point: h.point };
  }
}

