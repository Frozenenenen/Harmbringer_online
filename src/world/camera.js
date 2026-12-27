// =============================================================================
// CameraController
// Orbit camera around an invisible pivot on the terrain. WASD/arrows move the
// pivot relative to the view direction, Q/E and RMB rotate, the wheel zooms.
// =============================================================================
class CameraController {
  constructor(camera) {
    this.camera = camera;
    this.pivot = new THREE.Vector3();
    this.yaw = 0;                              // 0 = camera south of the pivot, looking north
    this.distance = this.wish('world') || CAM.startZoom;
    this.pitch = CAM.pitchDegrees * Math.PI / 180;
    this.bounds = null;                        // {minX, maxX, minZ, maxZ}
    this.follow = null;                        // optional THREE.Object3D to follow (travel)
    this.setMapBounds();
  }
  setMapBounds() {
    this.bounds = { minX: 0, maxX: (WIDTH - 1) * COL_SPACING, minZ: 0, maxZ: (HEIGHT - 1) * ROW_SPACING + INRADIUS };
  }
  setFieldBounds(q0, r0, size) {
    const a = hexToWorld(q0, r0), b = hexToWorld(q0 + size - 1, r0 + size - 1);
    this.bounds = { minX: a.x, maxX: b.x, minZ: a.z, maxZ: b.z + INRADIUS };
  }
  lookAtTile(q, r, snap = true) {
    const p = hexToWorld(q, r);
    this.pivot.x = p.x; this.pivot.z = p.z;
    if (snap) this.pivot.y = game.world.groundAt(p.x, p.z);
  }
  pivotTile() { return worldToHex(this.pivot.x, this.pivot.z); }
  update(dt, keys) {
    if (!Number.isFinite(this.distance)) this.distance = CAM.startZoom;      // an invalid value would leave the whole picture grey
    // Movement relative to the view direction, XZ only.
    let mx = 0, mz = 0;
    if (keys.has('KeyW') || keys.has('ArrowUp')) mz += 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) mz -= 1;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) mx -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) mx += 1;
    if (keys.has('KeyQ')) this.yaw += CAM.rotateSpeed * dt;
    if (keys.has('KeyE')) this.yaw -= CAM.rotateSpeed * dt;
    if (this.follow) {
      this.pivot.x = this.follow.position.x; this.pivot.z = this.follow.position.z;
    } else if (mx || mz) {
      const speed = CAM.moveSpeed * (this.distance / CAM.minZoom) * dt;
      const fx = -Math.sin(this.yaw), fz = -Math.cos(this.yaw);   // forward
      const rx = Math.cos(this.yaw), rz = -Math.sin(this.yaw);    // right
      const len = Math.hypot(mx, mz);
      this.pivot.x += (fx * mz + rx * mx) / len * speed;
      this.pivot.z += (fz * mz + rz * mx) / len * speed;
    }
    // Keep the pivot inside the map (or the battlefield).
    const b = this.bounds;
    this.pivot.x = Math.min(b.maxX, Math.max(b.minX, this.pivot.x));
    this.pivot.z = Math.min(b.maxZ, Math.max(b.minZ, this.pivot.z));
    // Pivot height follows the terrain, damped; water level is the minimum.
    const targetY = game.world.groundAt(this.pivot.x, this.pivot.z);
    this.pivot.y += (targetY - this.pivot.y) * Math.min(1, CAM.heightSmoothing * dt);
    // Place the camera.
    const h = Math.cos(this.pitch) * this.distance;
    this.camera.position.set(
      this.pivot.x + Math.sin(this.yaw) * h,
      this.pivot.y + Math.sin(this.pitch) * this.distance,
      this.pivot.z + Math.cos(this.yaw) * h);
    // Do not dive into mountains with flat views.
    if (!game.battle) this.camera.position.y = Math.max(this.camera.position.y, game.world.groundAt(this.camera.position.x, this.camera.position.z) + 3);
    this.camera.lookAt(this.pivot);
    // Depth precision: the near plane moves out with the zoom (no flickering coasts far out).
    const near = Math.max(0.5, this.distance * 0.02);
    if (Math.abs(near - this.camera.near) > 0.1 * near) { this.camera.near = near; this.camera.updateProjectionMatrix(); }
  }
  // Zoom level the player chose last, separately for map and battle (kept across battles and visits).
  wish(where) { try { return +(JSON.parse(localStorage.getItem('hb_zoom')) || {})[where] || 0; } catch (e) { return 0; } }
  remember() {
    const where = game.battle ? 'battle' : 'world';
    try { localStorage.setItem('hb_zoom', JSON.stringify({ ...JSON.parse(localStorage.getItem('hb_zoom') || '{}'), [where]: Math.round(this.distance) })); } catch (e) { /* storage blocked */ }
  }
  get limit() { return (game.battle ? CAM.maxZoomBattle : CAM.maxZoom) || 160; }
  zoom(deltaY) {
    this.distance *= Math.exp(deltaY * 0.0012);
    this.distance = Math.min(this.limit, Math.max(CAM.minZoom, this.distance));
    clearTimeout(this.saveTimer); this.saveTimer = setTimeout(() => this.remember(), 400);
  }
}

