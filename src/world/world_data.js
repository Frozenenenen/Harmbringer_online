// =============================================================================
// WorldData
// Decodes the heightmap once and precomputes height (Float32Array) and floor type
// (Uint8Array) for all tiles. Access is always via tileIndex = r * width + q.
// =============================================================================
class WorldData {
  constructor() {
    this.meters = null;
    this.height = new Float32Array(WIDTH * HEIGHT);
    this.floor = new Uint8Array(WIDTH * HEIGHT);
  }
  // Battle tile height: compressed (square root of the height in steps of metersPerStep).
  static heightFromMeters(m) {
    const s = m / MAP.metersPerStep;
    return Math.sign(s) * Math.sqrt(Math.abs(s)) * HEX.heightPerStep;   // top surface of the tile
  }
  // Floor rule for one tile (PROMPT section 5.1). bandIdx is precomputed per gray value.
  static computeFloor(q, r, band) {
    if (band.floor) return FLOOR_INDEX[band.floor];
    let mix = band.mix;
    if (band.heathMix) {
      // Lueneburger Heide: soft region with a noisy edge. Euclidean tile distance
      // (verified to reproduce reference/floor_preview.png exactly).
      const hr = DATA.floorRules.heathRegion;
      const d = Math.hypot(q - hr.q, r - hr.r) / hr.radius;
      const t = Math.min(1, Math.max(0, (hr.fadeOut - d) / (hr.fadeOut - hr.fullUntil)));
      const weight = smoothstep01(t);
      if (valueNoise(q, r, hr.edgeNoiseCellSize, 4) < weight) mix = band.heathMix;
    }
    const n = valueNoise(q, r, DATA.floorRules.noiseCellSize, 1);
    let sum = 0;
    for (const e of mix) sum += e[1];
    const x = n * sum;
    let acc = 0;
    for (const e of mix) { acc += e[1]; if (x < acc) return FLOOR_INDEX[e[0]]; }
    return FLOOR_INDEX[mix[mix.length - 1][0]];
  }
  // Runs the precomputation in chunks so the loading bar can update.
  async build(onProgress) {
    // 16-bit little-endian heights: meters = value * scale + offset.
    const raw = atob(HM.data), n = WIDTH * HEIGHT;
    const meters = this.meters = new Float32Array(n);
    for (let i = 0; i < n; i++) meters[i] = (raw.charCodeAt(2 * i) | (raw.charCodeAt(2 * i + 1) << 8)) * HM.scale + HM.offset;
    const bands = DATA.floorRules.bands;
    const rowsPerChunk = 60;
    for (let r0 = 0; r0 < HEIGHT; r0 += rowsPerChunk) {
      const r1 = Math.min(HEIGHT, r0 + rowsPerChunk);
      for (let r = r0; r < r1; r++) {
        for (let q = 0; q < WIDTH; q++) {
          const i = r * WIDTH + q, m = meters[i];
          this.height[i] = WorldData.heightFromMeters(m);
          let band = bands[0];
          for (const b of bands) { band = b; if (b.maxMeters >= m) break; }
          this.floor[i] = WorldData.computeFloor(q, r, band);
        }
      }
      onProgress(r1 / HEIGHT);
      await new Promise(res => setTimeout(res, 0));
    }
    // Landscape relief for the world map: linear in meters, exaggerated (map.reliefExaggeration).
    // Battles keep the compressed hex heights in this.height.
    const unitsPerMeter = COL_SPACING / HM.utm.colMeters * (MAP.reliefExaggeration || 1);
    const relief = new Float32Array(n);
    for (let i = 0; i < n; i++) relief[i] = meters[i] * unitsPerMeter;
    this.smooth = WorldData.blur(WorldData.blur(relief));
  }
  // Separable [1 2 1] blur: removes the 8-bit terraces for the landscape mesh.
  static blur(src) {
    const tmp = new Float32Array(src.length), out = new Float32Array(src.length);
    for (let r = 0; r < HEIGHT; r++) for (let q = 0; q < WIDTH; q++) {
      const i = r * WIDTH + q, l = q > 0 ? i - 1 : i, rr = q < WIDTH - 1 ? i + 1 : i;
      tmp[i] = (src[l] + 2 * src[i] + src[rr]) / 4;
    }
    for (let r = 0; r < HEIGHT; r++) for (let q = 0; q < WIDTH; q++) {
      const i = r * WIDTH + q, u = r > 0 ? i - WIDTH : i, d = r < HEIGHT - 1 ? i + WIDTH : i;
      out[i] = (tmp[u] + 2 * tmp[i] + tmp[d]) / 4;
    }
    return out;
  }
  // Height of the landscape mesh at a world position (bilinear, matches the terrain shader).
  surfaceAt(x, z) {
    const fq = Math.min(WIDTH - 1, Math.max(0, x / COL_SPACING)), fr = Math.min(HEIGHT - 1, Math.max(0, (z - INRADIUS / 2) / ROW_SPACING));
    const q0 = Math.min(WIDTH - 2, Math.floor(fq)), r0 = Math.min(HEIGHT - 2, Math.floor(fr)), a = fq - q0, b = fr - r0;
    const h = this.smooth, i = r0 * WIDTH + q0;
    return (h[i] * (1 - a) + h[i + 1] * a) * (1 - b) + (h[i + WIDTH] * (1 - a) + h[i + WIDTH + 1] * a) * b;
  }
  // Ground height for figures: landscape on the world map, hex tiles in battle.
  groundAt(x, z) {
    if (game.battle) { const [q, r] = worldToHex(x, z); return Math.max(this.heightAt(q, r), HEX.waterLevel); }
    return Math.max(this.surfaceAt(x, z), HEX.waterLevel);
  }
  idx(q, r) { return r * WIDTH + q; }
  heightAt(q, r) { return inMap(q, r) ? this.height[r * WIDTH + q] : HEX.waterLevel; }
  metersAt(q, r) { return inMap(q, r) ? this.meters[r * WIDTH + q] : -60; }
  levelAt(q, r) { return Math.round(this.heightAt(q, r)); }
  floorKeyAt(q, r) { return inMap(q, r) ? FLOOR_KEYS[this.floor[r * WIDTH + q]] : 'DEEP_WATER'; }
}

