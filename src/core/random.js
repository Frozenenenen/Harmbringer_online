// =============================================================================
// Deterministic noise (PROMPT section 5.1, exact functions)
// =============================================================================
function hash2(q, r, seed) {
  const h = Math.sin(q * 127.1 + r * 311.7 + seed * 74.7) * 43758.5453;
  return h - Math.floor(h);                         // 0..1
}
function smoothstep01(t) { return t * t * (3 - 2 * t); }
function valueNoise(q, r, cell, seed) {             // 0..1, smooth patches of about `cell` tiles
  const x = q / cell, y = r / cell, gx = Math.floor(x), gy = Math.floor(y);
  const fx = smoothstep01(x - gx), fy = smoothstep01(y - gy);
  const a = hash2(gx, gy, seed), b = hash2(gx + 1, gy, seed);
  const c = hash2(gx, gy + 1, seed), d = hash2(gx + 1, gy + 1, seed);
  return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy;
}
// Seed from a string (node id) for battlefield generation.
function stringSeed(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973;
  return h + 1;
}
// Deterministic pseudo-random sequence on top of hash2 (used for battlefield layout).
function makeRng(seed) {
  let i = 0;
  return () => { i++; return hash2(i * 1.37, seed * 0.71 + i * 0.13, seed); };
}

