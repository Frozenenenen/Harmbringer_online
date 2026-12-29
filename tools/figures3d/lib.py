"""Sculpting with signed distance fields (numpy) and meshing with OpenVDB, run inside Blender. Units: metres, z up, front = -y."""
import numpy as np, openvdb, bpy, time
V = lambda *a: np.array(a, np.float32)

_rng = np.random.default_rng(7)
_LAT = _rng.random((64, 64, 64)).astype(np.float32)
def noise(P, f, seed=0):
    """Value noise -1..1 at frequency f (per metre)."""
    q = P * f + seed * 17.31; i = np.floor(q).astype(np.int32); t = (q - i).astype(np.float32); t = t * t * (3 - 2 * t); i &= 63; j = (i + 1) & 63
    x0, y0, z0 = i[..., 0], i[..., 1], i[..., 2]; x1, y1, z1 = j[..., 0], j[..., 1], j[..., 2]; tx, ty, tz = t[..., 0], t[..., 1], t[..., 2]; L = _LAT
    a = (L[x0, y0, z0] * (1 - tx) + L[x1, y0, z0] * tx) * (1 - ty) + (L[x0, y1, z0] * (1 - tx) + L[x1, y1, z0] * tx) * ty
    b = (L[x0, y0, z1] * (1 - tx) + L[x1, y0, z1] * tx) * (1 - ty) + (L[x0, y1, z1] * (1 - tx) + L[x1, y1, z1] * tx) * ty
    return (a * (1 - tz) + b * tz) * 2 - 1
def fbm(P, f, n=3, seed=0): return sum(noise(P, f * 2 ** k, seed + k) * .5 ** k for k in range(n)) / 1.75

def rot(ax, ay=0, az=0):
    """Rotation matrix from degrees about x, then y, then z."""
    a, b, c = np.radians([ax, ay, az]); X = np.array([[1, 0, 0], [0, np.cos(a), -np.sin(a)], [0, np.sin(a), np.cos(a)]]); Y = np.array([[np.cos(b), 0, np.sin(b)], [0, 1, 0], [-np.sin(b), 0, np.cos(b)]])
    Z = np.array([[np.cos(c), -np.sin(c), 0], [np.sin(c), np.cos(c), 0], [0, 0, 1]]); return (Z @ Y @ X).astype(np.float32)

class Clay:
    """A block of clay: add and carve shapes, then mesh() it."""
    def __init__(s, lo, hi, h):
        s.h = h; s.lo = V(*lo); s.n = (np.ceil((V(*hi) - s.lo) / h).astype(int) + 1); s.D = np.full(s.n, max(.5, 60 * h), np.float32); s.X = [(s.lo[i] + np.arange(s.n[i]) * h).astype(np.float32) for i in range(3)]
    def _do(s, a, b, fn, k, cut):
        m = k * 1.5 + 4 * s.h; i0 = np.clip(((a - m - s.lo) / s.h).astype(int), 0, s.n - 1); i1 = np.clip(((b + m - s.lo) / s.h).astype(int) + 2, 1, s.n)
        if (i1 <= i0).any(): return
        S = tuple(slice(p, q) for p, q in zip(i0, i1)); P = np.stack(np.meshgrid(*[s.X[i][S[i]] for i in range(3)], indexing='ij'), -1); d = fn(P).astype(np.float32); D = s.D[S]
        if cut: d = -d; s.D[S] = np.maximum(D, d) if not k else D + (d - D) * (t := np.clip(.5 + .5 * (d - D) / k, 0, 1)) + k * t * (1 - t)
        else: s.D[S] = np.minimum(D, d) if not k else D + (d - D) * (t := np.clip(.5 + .5 * (D - d) / k, 0, 1)) - k * t * (1 - t)
    def ell(s, c, r, k=.0, cut=False, R=None):
        c, r = V(*c), V(*r); m = np.full(3, r.max()) if R is not None else r
        def f(P):
            q = P - c; q = q @ R if R is not None else q; a = np.linalg.norm(q / r, axis=-1); b = np.linalg.norm(q / r ** 2, axis=-1) + 1e-6; return a * (a - 1) / b
        s._do(c - m, c + m, f, k, cut)
    def cap(s, a, b, ra, rb=None, k=.0, cut=False):
        a, b = V(*a), V(*b); rb = ra if rb is None else rb; u = b - a; L = u @ u + 1e-12; r = max(ra, rb)
        def f(P): t = np.clip(((P - a) @ u) / L, 0, 1); return np.linalg.norm(P - a - t[..., None] * u, axis=-1) - (ra + (rb - ra) * t)
        s._do(np.minimum(a, b) - r, np.maximum(a, b) + r, f, k, cut)
    def chain(s, pts, r, k=.0, cut=False, kk=None):
        r = np.broadcast_to(r, len(pts)); [s.cap(pts[i], pts[i + 1], r[i], r[i + 1], k, cut) for i in range(len(pts) - 1)]
    def box(s, c, r, rd=.0, k=.0, cut=False, R=None):
        c, r = V(*c), V(*r); m = np.full(3, np.linalg.norm(r) + rd)
        def f(P): q = P - c; q = np.abs(q @ R if R is not None else q) - r; return np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0) - rd
        s._do(c - m, c + m, f, k, cut)
    def fn(s, lo, hi, f, k=.0, cut=False): s._do(V(*lo), V(*hi), f, k, cut)
    def ring(s, c, rx, ry, r, k=.0, cut=False, squash=1.):
        """Elliptic ring lying flat."""
        c = V(*c)
        def f(P): q = P - c; a = np.arctan2(q[..., 1] / ry, q[..., 0] / rx); return np.sqrt((q[..., 0] - rx * np.cos(a)) ** 2 + (q[..., 1] - ry * np.sin(a)) ** 2 + (q[..., 2] / squash) ** 2) - r
        s._do(c - V(rx + r, ry + r, r * squash), c + V(rx + r, ry + r, r * squash), f, k, cut)
    def bone(s, a, b, r, k=.0, knob=1.55, bk=None):
        """Long bone: thin shaft, thick double ends."""
        a, b = V(*a), V(*b); m = (a + b) / 2; bk = r * .8 if bk is None else bk
        s.cap(a, m, r * 1.05, r * .82, k or bk); s.cap(m, b, r * .82, r * 1.05, bk); s.ell(a, (r * knob,) * 3, bk); s.ell(b, (r * knob,) * 3, bk)
    def rough(s, *layers, band=.03):
        """Surface roughness: (frequency, height, seed) near the surface only."""
        idx = np.argwhere(np.abs(s.D) < band)
        P = (idx * s.h + s.lo).astype(np.float32); d = np.zeros(len(P), np.float32)
        for f, a, sd in layers: d += a * fbm(P, f, 3, sd)
        s.D[tuple(idx.T)] += d
    def mesh(s, name, mat=None, M=None, smooth=True):
        g = openvdb.FloatGrid(.5); g.copyFromArray(np.ascontiguousarray(s.D), tolerance=0.); p, q = g.convertToQuads(isovalue=0.)
        p = p * s.h + s.lo; return add(name, p, q[:, ::-1], mat, M)

def add(name, p, q, mat=None, M=None, uv=None, hell=None):
    p = np.asarray(p, np.float64)
    if M is not None: p = p @ np.asarray(M[0]).T * M[1] + np.asarray(M[2])
    q = np.asarray(q, np.int32); a, b, c = p[q[:, 0]], p[q[:, 1]], p[q[:, 2]]
    if np.einsum('ij,ij->i', a - p.mean(0), np.cross(b - a, c - a)).sum() < 0: q = q[:, ::-1]; uv = uv[:, ::-1] if uv is not None else None
    me = bpy.data.meshes.new(name); me.vertices.add(len(p)); me.vertices.foreach_set('co', p.astype(np.float32).ravel()); k = q.shape[1]
    me.loops.add(q.size); me.loops.foreach_set('vertex_index', q.ravel()); me.polygons.add(len(q)); me.polygons.foreach_set('loop_start', np.arange(len(q)) * k); me.update(calc_edges=True)
    if uv is not None: me.uv_layers.new(name='UV').data.foreach_set('uv', np.ascontiguousarray(uv, np.float32).ravel())
    if hell is not None: me.attributes.new('hell', 'FLOAT', 'POINT').data.foreach_set('value', hell.astype(np.float32))
    me.polygons.foreach_set('use_smooth', np.ones(len(q), bool)); ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
    if mat: me.materials.append(mat)
    print(f'{name}: {len(p)} Punkte'); return ob
