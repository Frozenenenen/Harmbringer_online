// =============================================================================
// Light mood (Kevin, 30.12.2026): sun or moon, sky and fog follow the hour of the day on the world
// map and the time of day in battle; dead land is pale and greenish. Every frame the light glides
// towards its target, so a new hour or round never jumps. Feeds the three.js lights (houses,
// figures, battle tiles) and the shared uniforms of terrain, plants and sprites (v.light).
// =============================================================================
// Key frames over the day. az: direction the light comes from, degrees, 0 = south, 90 = west, -90 = east;
// el: height above the horizon. sun/sky/ground: colours, si/hi: intensity of sun and sky light.
// 13 o'clock is the old fixed daylight (sun from the south-west), so the day looks as before.
const LIGHT_KEYS = [
  { h: 0,    az: -40, el: 40, sun: 0x8a9ad0, si: 0.55, sky: 0x4c5a86, ground: 0x1a1c24, hi: 0.6,  fog: 0x1e2432 },   // moon
  { h: 4.5,  az: -50, el: 32, sun: 0x8a9ad0, si: 0.5,  sky: 0x4c5a86, ground: 0x1a1c24, hi: 0.6,  fog: 0x1e2432 },
  { h: 6,    az: -90, el: 3,  sun: 0xe0a080, si: 0.7,  sky: 0x8088a8, ground: 0x2c2a2c, hi: 0.7,  fog: 0x6e6a78 },   // dawn
  { h: 7.5,  az: -70, el: 14, sun: 0xffcf9c, si: 1.3,  sky: 0xc8c4c0, ground: 0x4a4436, hi: 0.95, fog: 0xa29a90 },   // morning
  { h: 10,   az: 0,   el: 40, sun: 0xfff0d8, si: 1.9,  sky: 0xc3d6ea, ground: 0x4c4a38, hi: 1.1,  fog: BG_COLOR },
  { h: 13,   az: 45,  el: 47, sun: 0xfff0d8, si: 2.0,  sky: 0xc3d6ea, ground: 0x4c4a38, hi: 1.1,  fog: BG_COLOR },   // the old daylight
  { h: 15.5, az: 60,  el: 38, sun: 0xffecd0, si: 1.9,  sky: 0xc3d0e0, ground: 0x4c4a38, hi: 1.05, fog: BG_COLOR },
  { h: 17.5, az: 85,  el: 12, sun: 0xffbc84, si: 1.55, sky: 0xb4aaa4, ground: 0x48403a, hi: 0.9,  fog: 0x8c8078 },   // evening
  { h: 19.5, az: 100, el: 2,  sun: 0xd88468, si: 0.75, sky: 0x6c6680, ground: 0x26262c, hi: 0.7,  fog: 0x444258 },   // dusk
  { h: 21.5, az: -30, el: 40, sun: 0x8a9ad0, si: 0.55, sky: 0x4c5a86, ground: 0x1a1c24, hi: 0.6,  fog: 0x1e2432 },   // moon again
  { h: 24,   az: -40, el: 40, sun: 0x8a9ad0, si: 0.55, sky: 0x4c5a86, ground: 0x1a1c24, hi: 0.6,  fog: 0x1e2432 }
];
// Hour shown for each battle time of day (TIMES: night, morning, day, evening); morning fog is denser.
const LIGHT_BATTLE_HOURS = [1, 7.5, 13, 17.5];
// Dead land (Blight): colours drift towards a pale, sickly green, the sun loses a fifth of its strength.
const LIGHT_BLIGHT = { sun: 0xc8d0b0, sky: 0x8a9480, ground: 0x2a2e24, fog: 0x5e6858, tint: 0.65, dim: 0.8 };
// Old light strength -> uniforms of the hand-written world shaders (sun 2.0 gave 1.3, sky 1.1 gave 0.6).
const LIGHT_SHADER = { sun: 0.65, sky: 0.545 };

const Light = {
  cur: null, battleHour: null, fogMul: 1,
  anchor: null, reach: 0,      // battle: the sun circles the field centre (shadow box of Torches.setup), else the camera pivot
  _c: new THREE.Color(), _d: new THREE.Color(),
  // Target light for an hour (0..24), as plain numbers so it can be blended.
  at(hour) {
    const h = ((hour % 24) + 24) % 24; let i = 0;
    while (i < LIGHT_KEYS.length - 2 && LIGHT_KEYS[i + 1].h <= h) i++;
    const a = LIGHT_KEYS[i], b = LIGHT_KEYS[i + 1], f = (h - a.h) / (b.h - a.h || 1);
    const col = k => this._c.setHex(a[k]).lerp(this._d.setHex(b[k]), f).toArray();
    return { dir: this.dir(a).lerp(this.dir(b), f).normalize().toArray(), sun: col('sun'), sky: col('sky'), ground: col('ground'), fog: col('fog'),
      si: a.si + (b.si - a.si) * f, hi: a.hi + (b.hi - a.hi) * f };
  },
  dir(k) {
    const az = k.az * Math.PI / 180, el = k.el * Math.PI / 180;
    return new THREE.Vector3(-Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
  },
  blight(t, amount) {
    if (amount <= 0) return t; const B = LIGHT_BLIGHT, m = amount * B.tint;
    for (const k of ['sun', 'sky', 'ground', 'fog']) { const c = this._c.setHex(B[k]).toArray(); t[k] = t[k].map((x, i) => x + (c[i] - x) * m); }
    t.si *= 1 - (1 - B.dim) * amount; return t;
  },
  target() {
    const v = game.view, inBattle = game.mode === 'battle' && game.battle;
    const t = this.at(inBattle ? this.battleHour ?? 13 : game.campaign ? Campaign.hour() : 13);
    if (!inBattle && v.cam) { const [q, r] = worldToHex(v.cam.pivot.x, v.cam.pivot.z); if (inMap(q, r)) this.blight(t, Blight.at(q, r)); }
    return t;
  },
  // Battle: light of its time of day (Weather.apply on start and each new time of day); reset on leaving.
  battle(b) { this.battleHour = LIGHT_BATTLE_HOURS[b.time] ?? 13; this.fogMul = TIMES[b.time] && TIMES[b.time].foggy ? 1.5 : 1; },
  leave() { this.battleHour = null; this.fogMul = 1; },
  // Every frame: glide towards the target and hand the result to lights, fog and shaders.
  update(dt) {
    const t = this.target(), k = this.cur ? 1 - Math.exp(-dt * 1.2) : 1;
    if (!this.cur) this.cur = t;
    else for (const key of Object.keys(t)) this.cur[key] = Array.isArray(t[key]) ? this.cur[key].map((x, i) => x + (t[key][i] - x) * k) : this.cur[key] + (t[key] - this.cur[key]) * k;
    this.write(this.cur);
  },
  write(L) {
    const v = game.view, p = this.anchor || v.cam.pivot, d = L.dir, S = LIGHT_SHADER, far = Math.max(124, this.reach * 2);
    v.sun.position.set(p.x + d[0] * far, p.y + d[1] * far, p.z + d[2] * far); v.sun.target.position.copy(p);
    v.sun.color.fromArray(L.sun); v.sun.intensity = L.si;
    if (v.hemi) { v.hemi.color.fromArray(L.sky); v.hemi.groundColor.fromArray(L.ground); v.hemi.intensity = L.hi; }
    v.scene.fog.color.fromArray(L.fog); if (v.scene.background && v.scene.background.isColor) v.scene.background.fromArray(L.fog);
    v.renderer.setClearColor(v.scene.fog.color);
    const u = v.terrain && v.terrain.uniforms; if (!u) return;
    u.sunColor.value.fromArray(L.sun).multiplyScalar(L.si * S.sun);
    u.skyColor.value.fromArray(L.sky).multiplyScalar(L.hi * S.sky); u.groundColor.value.fromArray(L.ground).multiplyScalar(L.hi * S.sky);
    if (u.fogColor) u.fogColor.value.copy(v.scene.fog.color);
  }
};
