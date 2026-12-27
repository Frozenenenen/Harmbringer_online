// =============================================================================
// HexMath
// Tested reference code from PROMPT.md section 4, taken over unchanged.
// Flat-top hexes, odd-q offset layout: odd columns are shifted half a row south (+Z).
// =============================================================================
const R = HEX.circumradius;                   // center to corner
const INRADIUS = R * Math.sqrt(3) / 2;        // center to edge midpoint
const COL_SPACING = 1.5 * R;
const ROW_SPACING = 2 * INRADIUS;

// Direction order: 0=N, 1=NE, 2=SE, 3=S, 4=SW, 5=NW (N = -Z, clockwise seen from above)
const OFFSETS_EVEN_Q = [[0,-1],[1,-1],[1,0],[0,1],[-1,0],[-1,-1]];
const OFFSETS_ODD_Q  = [[0,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]];
const opposite = d => (d + 3) % 6;

function neighbor(q, r, d) {
  const o = (q & 1) ? OFFSETS_ODD_Q[d] : OFFSETS_EVEN_Q[d];
  return [q + o[0], r + o[1]];
}
// Tile center on the XZ plane (y comes from the heightmap).
function hexToWorld(q, r) {
  return { x: COL_SPACING * q, z: ROW_SPACING * r + ((q & 1) ? INRADIUS : 0) };
}
function offsetToCube(q, r) { const x = q, z = r - (q - (q & 1)) / 2; return [x, -x - z, z]; }
function cubeToOffset(x, y, z) { return [x, z + (x - (x & 1)) / 2]; }
function cubeRound(fx, fy, fz) {
  let rx = Math.round(fx), ry = Math.round(fy), rz = Math.round(fz);
  const dx = Math.abs(rx - fx), dy = Math.abs(ry - fy), dz = Math.abs(rz - fz);
  if (dx > dy && dx > dz) rx = -ry - rz; else if (dy > dz) ry = -rx - rz; else rz = -rx - ry;
  return [rx, ry, rz];
}
function worldToHex(x, z) {
  const fq = (2 / 3 * x) / R;
  const fr = (-1 / 3 * x + Math.sqrt(3) / 3 * z) / R;   // axial r
  const [cx, cy, cz] = cubeRound(fq, -fq - fr, fr);
  return cubeToOffset(cx, cy, cz);
}
function hexDistance(q1, r1, q2, r2) {
  const a = offsetToCube(q1, r1), b = offsetToCube(q2, r2);
  return Math.max(Math.abs(a[0]-b[0]), Math.abs(a[1]-b[1]), Math.abs(a[2]-b[2]));
}
// Tiles on the straight line between two tiles, both ends included.
function hexLine(q1, r1, q2, r2) {
  const n = hexDistance(q1, r1, q2, r2);
  const a = offsetToCube(q1, r1), b = offsetToCube(q2, r2), out = [];
  for (let i = 0; i <= n; i++) {
    const t = n === 0 ? 0 : i / n;
    const c = cubeRound(a[0] + (b[0]-a[0])*t + 1e-6, a[1] + (b[1]-a[1])*t + 1e-6, a[2] + (b[2]-a[2])*t - 2e-6);
    out.push(cubeToOffset(c[0], c[1], c[2]));
  }
  return out;
}
// Direction index from tile A to an adjacent tile B, or -1.
function directionTo(q1, r1, q2, r2) {
  for (let d = 0; d < 6; d++) { const [nq, nr] = neighbor(q1, r1, d); if (nq === q2 && nr === r2) return d; }
  return -1;
}
// Unit vector on XZ from a tile center toward edge d.
function edgeDirection(d) { const a = d * Math.PI / 3; return { x: Math.sin(a), z: -Math.cos(a) }; }

// Small helpers built on top of the reference code.
const inMap = (q, r) => q >= 0 && r >= 0 && q < WIDTH && r < HEIGHT;
// Nearest hex direction (0..5) for an XZ vector (N = -Z, clockwise).
function vectorToDirection(x, z) {
  const a = Math.atan2(x, -z);                      // 0 = north, clockwise positive
  return ((Math.round(a / (Math.PI / 3)) % 6) + 6) % 6;
}

