// =============================================================================
// Blight (world map): the land around the barrow and around every conquered place dies.
// One byte per tile (0 = alive, 255 = dead). Each source grows with the days since its
// conquest; the barrow also grows with every conquered place. The terrain shader turns
// the ground into dry, grey earth, black bog and faint unholy veins; the vegetation
// turns grey, dies and finally falls over.
// =============================================================================
const BLIGHT = {
  barrow: { r0: 8, perPlace: 1.6, perDay: 0.12, max: 70, oldDays: 15 },   // oldDays: the barrow's own land is dead for ages
  place: { r0: 2, perDay: 0.35, maxBase: 4, maxPerSqrtSize: 2.6 },   // max radius = maxBase + sqrt(size) * maxPerSqrtSize
  barrowRate: 0.3,         // tiles per day used to estimate how long the barrow's land is dead already
  instantDays: 8,          // a conquered place starts as if dead for this many days already (the battle)
  fullDays: 30             // days after the front passed until a tile is fully dead (trees fall from about day 17)
};
const Blight = {
  data: null, tex: null, overlay: null, sig: '', version: 0,
  init() {
    if (this.data) return;
    this.data = new Uint8Array(WIDTH * HEIGHT);
    this.tex = new THREE.DataTexture(this.data, WIDTH, HEIGHT, THREE.RedFormat, THREE.UnsignedByteType);
    this.tex.magFilter = this.tex.minFilter = THREE.LinearFilter; this.tex.needsUpdate = true;
    const K = 4; this.overlay = document.createElement('canvas');
    this.overlay.width = Math.ceil(WIDTH / K); this.overlay.height = Math.ceil(HEIGHT / K);
  },
  at(q, r) { return this.data ? this.data[r * WIDTH + q] / 255 : 0; },
  sources() {
    const c = game.campaign, out = [];
    if (!c) return out;
    c.conqueredDay = c.conqueredDay || {};
    const owned = DATA.nodes.filter(n => Campaign.isConquered(n));
    for (const n of owned) if (c.conqueredDay[n.id] === undefined) c.conqueredDay[n.id] = 0;   // older saves
    const B = BLIGHT.barrow, P = BLIGHT.place;
    // R: current radius; rate: tiles per day the front moved; extra: days since the front stopped.
    out.push({ q: PHYLACTERY.q, r: PHYLACTERY.r, R: Math.min(B.max, B.r0 + B.perPlace * owned.length + B.perDay * c.dayCount), rate: BLIGHT.barrowRate, extra: B.oldDays });
    for (const n of owned) {
      const days = Math.max(0, c.dayCount - c.conqueredDay[n.id]);
      const max = P.maxBase + Math.sqrt(n.size || 4) * P.maxPerSqrtSize, R = Math.min(max, P.r0 + P.perDay * days);
      out.push({ q: n.q, r: n.r, R, rate: P.perDay, extra: BLIGHT.instantDays + Math.max(0, days - (max - P.r0) / P.perDay) });
    }
    return out;
  },
  // Recomputes when the day or the set of conquered places changed. Returns true on change.
  refresh() {
    const c = game.campaign; if (!c) return false;
    this.init();
    const src = this.sources(), sig = src.map(s => `${s.q},${s.r},${s.R.toFixed(1)}`).join(';');
    if (sig === this.sig) return false;
    this.sig = sig; this.version++;
    const d = this.data; d.fill(0);
    const ry = ROW_SPACING / COL_SPACING;                    // rows are a bit taller than columns
    for (const { q, r, R, rate, extra } of src) {
      const Rr = Math.ceil(R / ry) + 1;
      for (let y = Math.max(0, r - Rr); y <= Math.min(HEIGHT - 1, r + Rr); y++) {
        const dy = (y - r) * ry;
        for (let x = Math.max(0, Math.floor(q - R - 1)); x <= Math.min(WIDTH - 1, Math.ceil(q + R + 1)); x++) {
          const dist = Math.hypot(x - q, dy);
          if (dist >= R) continue;
          // Age of the blight on this tile in days -> 0..1 (the front itself is young and faint).
          const age = (R - dist) / rate + extra;
          const v = Math.round(255 * smoothstep01(Math.min(1, age / BLIGHT.fullDays)));
          const i = y * WIDTH + x; if (v > d[i]) d[i] = v;
        }
      }
    }
    this.tex.needsUpdate = true;
    // Minimap overlay at 1/4 resolution.
    const ov = this.overlay, ctx = ov.getContext('2d'), img = ctx.createImageData(ov.width, ov.height);
    for (let my = 0; my < ov.height; my++) for (let mx = 0; mx < ov.width; mx++) {
      const v = d[Math.min(HEIGHT - 1, my * 4 + 2) * WIDTH + Math.min(WIDTH - 1, mx * 4 + 2)];
      if (!v) continue;
      const o = (my * ov.width + mx) * 4; img.data[o] = 58; img.data[o + 1] = 52; img.data[o + 2] = 50; img.data[o + 3] = v * 0.8;
    }
    ctx.putImageData(img, 0, 0);
    return true;
  }
};

