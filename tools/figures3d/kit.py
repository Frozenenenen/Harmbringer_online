"""Figure kit: every part is a fine surface with a colour per point. Canonical parts (skull, ribs, hands, feet) are sculpted once and
kept in cache/. Units are front = -y, z up, metres; a human is 1.8 tall."""
import os, numpy as np
from lib import Clay, V, rot, noise, fbm, _rng
import lib, openvdb
CACHE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cache')

# material: base grey, polished edge, dark hollow, tint (the game multiplies with the colour of the side)
MAT = {'bone': (.80, .97, .16, (1, .985, .95)), 'iron': (.46, .92, .07, (.97, .99, 1)), 'dark': (.26, .80, .04, (.97, .98, 1)), 'cloth': (.31, .66, .06, (1, 1, 1)), 'light': (.62, .90, .16, (1, .99, .96)), 'leather': (.36, .66, .07, (1, .97, .93)),
       'wood': (.44, .72, .09, (1, .97, .92)), 'skin': (.68, .77, .13, (1, .97, .94)), 'gold': (.60, .98, .10, (1, .98, .90)), 'rope': (.55, .82, .12, (1, .98, .93)), 'fur': (.40, .74, .07, (1, .98, .95)), 'hair': (.42, .78, .08, (1, .98, .95))}
def paint(mat, ao, edge):
    b, s, d, t = MAT[mat] if isinstance(mat, str) else mat; ao = np.clip(ao, 0, 1); e = np.clip(edge, 0, 1); g = d + (b - d) * (1 - ao) ** 1.25; g = g + (s - g) * e; return np.clip(g[:, None] * np.array(t), 0, 1).astype(np.float32)

def sample(D, q):
    n = np.array(D.shape); q = np.clip(q, 0, n - 1.001); i = q.astype(np.int32); f = (q - i).astype(np.float32); x, y, z = i.T; a, b, c = f.T; g = lambda p, r, s: D[x + p, y + r, z + s]
    return ((g(0, 0, 0) * (1 - a) + g(1, 0, 0) * a) * (1 - b) + (g(0, 1, 0) * (1 - a) + g(1, 1, 0) * a) * b) * (1 - c) + ((g(0, 0, 1) * (1 - a) + g(1, 0, 1) * a) * (1 - b) + (g(0, 1, 1) * (1 - a) + g(1, 1, 1) * a) * b) * c
def cast(k, deep=1.):
    """Clay -> points, quads, hollow (0..1), edge (0..1) from the distance field itself."""
    g = openvdb.FloatGrid(.5); g.copyFromArray(np.ascontiguousarray(k.D), tolerance=0.); p, q = g.convertToQuads(isovalue=0.); p = p.astype(np.float32); q = q[:, ::-1].astype(np.int32)
    n = np.stack([sample(k.D, p + d) - sample(k.D, p - d) for d in np.eye(3, dtype=np.float32) * .8], -1); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9
    o = 0
    for m, w in ((3, .30), (7, .40), (15, .45)): o = o + w * np.clip((m * k.h - sample(k.D, p + n * m)) / (m * k.h), 0, 1)
    c = sample(k.D, p); lap = sum(sample(k.D, p + d) + sample(k.D, p - d) - 2 * c for d in np.eye(3, dtype=np.float32) * 2) / (2 * k.h) ** 2; e = np.clip((lap - 70) / 190, 0, 1) ** .8       # curvature: only real edges shine, thin sheets do not
    A, B, C_ = p[q[:, 0]], p[q[:, 1]], p[q[:, 2]]; fn = np.cross(B - A, C_ - A); q = q if (fn * n[q[:, 0]]).sum() > 0 else q[:, ::-1]      # faces look outwards, like the distance grows
    return p * k.h + k.lo, q, (o * deep).astype(np.float32), (np.clip(e, 0, 1) * np.clip(1.15 - 1.6 * o, 0, 1)).astype(np.float32)
_mem = {}
def canon(name, make):
    if name not in _mem:
        os.makedirs(CACHE, exist_ok=True); f = os.path.join(CACHE, name + '.npz')
        if not os.path.exists(f): p, q, o, e = cast(make()); t = f'{f}.{os.getpid()}.npz'; np.savez(t, p=p, q=q, o=o, e=e); os.replace(t, f)      # several builds may run at once
        z = np.load(f); _mem[name] = (z['p'], z['q'], z['o'], z['e'])
    return _mem[name]

def frame(z, x=None):
    """Rotation whose third column looks along z and whose first column lies near x."""
    z = np.asarray(z, float); z = z / np.linalg.norm(z); x = np.array([1., 0, 0]) if x is None else np.asarray(x, float); x = x - z * (x @ z)
    if np.linalg.norm(x) < 1e-4: x = np.array([0, 1., 0]); x = x - z * (x @ z)
    x /= np.linalg.norm(x); return np.stack([x, np.cross(z, x), z], 1).astype(np.float32)
MIRROR = np.diag([-1., 1, 1]).astype(np.float32)

def tubes(L):
    """Simple stand-in for the far level: list of (points, radii, sides) -> points, triangles. Thin or holey parts fall apart when they are reduced."""
    W, T = [], []; o = 0
    for P, r, n in L:
        P = np.array(P, float); r = np.broadcast_to(np.asarray(r, float), len(P)) * (1.25 if n == 3 else 1.1); d = np.gradient(P, axis=0); x = None
        for p, q, e in zip(P, r, d): F = frame(e, x); x = F[:, 0]; a = np.arange(n) * 2 * np.pi / n; W.append(p + (np.cos(a)[:, None] * F[:, 0] + np.sin(a)[:, None] * F[:, 1]) * q)
        m = len(P)
        for i in range(m - 1):
            for j in range(n): a, b = o + i * n + j, o + i * n + (j + 1) % n; T += [(a, b, b + n), (a, b + n, a + n)]
        T += [(o, o + j + 1, o + j) for j in range(1, n - 1)] + [(o + (m - 1) * n, o + (m - 1) * n + j, o + (m - 1) * n + j + 1) for j in range(1, n - 1)]; o += m * n
    return np.concatenate(W).astype(np.float32), np.array(T, np.int32)

def cards(L, t=.0035):
    """Flat feathers for the middle and far level: list of (root, bend, tip, width) -> points, triangles, both sides."""
    W, T = [], []
    for a, m, e, w in L:
        a, m, e = (np.asarray(x, float) for x in (a, m, e)); ax = (e - a) / np.linalg.norm(e - a); n = np.cross(ax, np.cross((0, 0, 1), ax)); n /= np.linalg.norm(n); sd = np.cross(n, ax) * w / 2; q = m * .45 + e * .55; P = np.array([a, m * .55 + a * .45 - sd * .9, q - sd, e, q + sd, m * .55 + a * .45 + sd * .9])
        for s in (1, -1): o = len(W) * 6; W.append(P + n * t * s); F = [(0, 1, 5), (1, 2, 4), (1, 4, 5), (2, 3, 4)]; T += [tuple(o + i for i in (f if s > 0 else f[::-1])) for f in F]
    P, T = np.concatenate(W).astype(np.float32), np.array(T, np.int32); f = T[0]; c = np.cross(P[f[1]] - P[f[0]], P[f[2]] - P[f[0]]); return P, (T if c @ (P[0] - P[6]) > 0 else T[:, ::-1])
def both(a, b): return np.concatenate([a[0], b[0]]), np.concatenate([a[1], b[1] + len(a[0])]).astype(np.int32)
def star(p, n=13, m=9, spread=.965):
    """Closed far shape for heads and other lumps: how far the points reach in every direction from the middle -> points, triangles."""
    p = p[::max(1, len(p) // 9000)]; c = (p.min(0) + p.max(0)) / 2; q = p - c; l = np.linalg.norm(q, axis=1); u = q / (l[:, None] + 1e-9); W = []
    for i in range(m + 1):
        b = np.pi * i / m; W += [(np.sin(b) * np.cos(a), np.sin(b) * np.sin(a), np.cos(b)) for a in (np.arange(n) + .5 * (i % 2)) * 2 * np.pi / n] if 0 < i < m else [(0, 0, np.cos(b))]
    W = np.array(W); R = np.array([np.percentile(l[k], 80) if (k := u @ w > spread).any() else 0 for w in W]); R[R == 0] = np.median(l); P = c + W * R[:, None]; T = []; row = lambda i, j: 0 if i == 0 else (len(W) - 1 if i == m else 1 + (i - 1) * n + j % n)
    for i in range(m):
        for j in range(n):
            a, b, d, e = row(i, j), row(i, j + 1), row(i + 1, j), row(i + 1, j + 1); T += ([(a, d, e)] if i == 0 else [(a, d, b)] if i == m - 1 else [(a, d, e), (a, e, b)] if i % 2 == 0 else [(a, d, b), (b, d, e)])
    return P.astype(np.float32), np.array(T, np.int32)

class Fig:
    """A figure: list of parts (name, points, quads, colours, texture layout or None, share of triangles)."""
    def __init__(s, name): s.name = name; s.parts = []; s.far = {}; s.mid = {}; s.J = {}; s.mehr = 1.; s.skip = set()      # mehr: riders and dragons get more triangles; skip: names of parts nobody can see, for example bones inside armour
    def put(s, name, part, mat, R=None, k=1., t=(0, 0, 0), tris=1., hell=1., far=None, mid=None):
        if name in s.skip: return s
        p, q, o, e = part; R = np.eye(3, dtype=np.float32) if R is None else np.asarray(R, np.float32); p = (p * k) @ R.T + V(*t); q = q[:, ::-1] if np.linalg.det(R) < 0 else q
        if mid is not None: s.mid[len(s.parts)] = ((mid[0] * k) @ R.T + V(*t), mid[1][:, ::-1] if np.linalg.det(R) < 0 else mid[1])
        if far is not None: s.far[len(s.parts)] = ((far[0] * k) @ R.T + V(*t), far[1][:, ::-1] if np.linalg.det(R) < 0 else far[1])
        s.parts.append((name, p.astype(np.float32), q, paint(mat, o, e * hell), None, tris)); return s
    def clay(s, name, c, mat, tris=1., **kw): return s.put(name, cast(c), mat, tris=tris, far=getattr(c, 'far', None), **kw)
    def drop(s):
        keep = [i for i, P in enumerate(s.parts) if P[0] not in s.skip]; s.far = {n: s.far[i] for n, i in enumerate(keep) if i in s.far}; s.mid = {n: s.mid[i] for n, i in enumerate(keep) if i in s.mid}; s.parts = [s.parts[i] for i in keep]; return s
    def scale_all(s, k):      # with the body and things from pictures
        s.scale(k); X = getattr(s, 'leib', None)
        if X: X['p'] = X['p'] * k; X['T'] = {n: (R, a * k, b * k) for n, (R, a, b) in X['T'].items()}
        for Z in getattr(s, 'beilagen', []): Z['p'] = Z['p'] * k
        return s
    def scale(s, k):
        s.parts = [(P[0], P[1] * np.float32(k), *P[2:]) for P in s.parts]; s.far = {i: (v * np.float32(k), t) for i, (v, t) in s.far.items()}; s.mid = {i: (v * np.float32(k), t) for i, (v, t) in s.mid.items()}; s.J = {n: v * k if np.shape(v) == (3,) else v for n, v in s.J.items()}; return s
    def sheet(s, name, F, h, mat, closed=False, thick=.006, cut=None, tris=1., side=1, tone=0., pole=False):
        s.far[len(s.parts)] = coarse(F, closed, cut, side, thick, pole); s.parts.append((name, *sheet(F, h, mat, closed, thick, cut, side, tone, pole), tris)); return s

def coarse(F, closed, keep, side, thick, pole=False):
    """Cloth for the far level: a loose net over the fine one; open cloth gets a back."""
    nu, nv = F.shape[:2]; wide = np.linalg.norm(np.diff(F, axis=0), axis=-1).sum(0).max(); high = np.linalg.norm(np.diff(F, axis=1), axis=-1).sum(1).max(); a = int(np.clip(round(wide / .085), 7 if closed else 4, 16)); b = int(np.clip(round(high / .085), 1, 12))
    if not closed and wide > high * 6: a = int(np.clip(round(wide / .10), 5, 16))
    I = np.round(np.arange(a) * nu / a).astype(int) if closed else np.round(np.linspace(0, nu - 1, a + 1)).astype(int); K = np.round(np.linspace(0, nv - 1, b + 1)).astype(int); F = soften(F, 24, closed) + (normals(F, closed) * side * .017 if min(wide, high) > .1 else 0); G = F[I][:, K]; m = len(I)
    if pole: G[:, 0] = F[:, 3].mean(0) + (F[:, 3].mean(0) - F[:, nv // 6].mean(0)) * .12
    P = G.reshape(-1, 3).astype(np.float32); T = []; back = []
    for i in range(a):
        for j in range(b):
            i0, i1 = I[i], (I[i + 1] if i + 1 < m else nu); c = keep is None or keep[i0:i1, K[j]:max(K[j + 1], K[j] + 1)].mean() > .45
            if not c: continue
            q = lambda x, y: (x % m) * (b + 1) + y; T += [(q(i, j), q(i + 1, j), q(i + 1, j + 1)), (q(i, j), q(i + 1, j + 1), q(i, j + 1))]
    T = np.array(T, np.int32).reshape(-1, 3)
    if side < 0: T = T[:, ::-1]
    if not closed: P = np.concatenate([P, P - (normals(F, closed) * side)[I][:, K].reshape(-1, 3).astype(np.float32) * (thick + .002)]); T = np.concatenate([T, T[:, ::-1] + len(P) // 2])
    used = np.unique(T); r = np.zeros(len(P), int); r[used] = np.arange(len(used)); return P[used], r[T].astype(np.int32)

# ---- cloth ------------------------------------------------------------------------------------------------------------------------
def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def normals(F, closed):
    du = np.roll(F, -1, 0) - np.roll(F, 1, 0) if closed else np.gradient(F, axis=0); n = np.cross(du, np.gradient(F, axis=1)); return n / (np.linalg.norm(n, axis=-1, keepdims=True) + 1e-12)
def soften(F, n, closed=False):
    for _ in range(n):
        A = (np.roll(F, 1, 0) + np.roll(F, -1, 0)) / 2 if closed else np.concatenate([F[:1], (F[:-2] + F[2:]) / 2, F[-1:]]); B = np.concatenate([F[:, :1], (F[:, :-2] + F[:, 2:]) / 2, F[:, -1:]], 1); F = F * .5 + A * .25 + B * .25
    return F
def arclen(F, axis): d = np.linalg.norm(np.diff(F, axis=axis), axis=-1); return np.cumsum(np.concatenate([np.zeros_like(np.take(d, [0], axis)), d], axis), axis)
def weave(F, a=.0007): f = F.astype(np.float32); return a * noise(f, 480, 3) + .0008 * fbm(f, 50, 3, 8)
def border(d, s, w=.026, o=.005):
    """Embroidered band beside an edge: d = distance from the edge, s = way along it."""
    cord = lambda c, r: np.sqrt(np.maximum(0, 1 - ((d - c) / r) ** 2)) * (1 + .22 * np.sin(s * 740 + (d - c) * 500)); m = o + w / 2; ins = smooth(o + .003, o + .006, d) * (1 - smooth(o + w - .006, o + w - .003, d)); t = s / (w * 1.15); y = (d - m) / (w / 2)
    wave = lambda p: np.exp(-((y - .62 * np.sin(2 * np.pi * t + p)) / .2) ** 2); return .0050 * cord(o, .0048) + .0042 * cord(o + w, .0040) + ins * (.0010 + .0036 * np.minimum(np.maximum(wave(0), wave(np.pi)), 1.2))
def cord(d, r=.005): return r * np.sqrt(np.maximum(0, 1 - (d / r) ** 2))
def mail(a, b, p=.0165):
    """Relief of a mail shirt: rows of rings that lean left and right by turns (a, b = place in metres)."""
    row = np.floor(b / (p * .62)); y = (b / (p * .62) - row - .5); x = (a / p + .5 * (row % 2)) % 1 - .5; lean = np.where(row % 2 == 0, 1, -1); r = np.hypot((x + lean * y * .22) / .46, y / .80); r2 = np.hypot((np.abs(x) - .5) / .30, y / .55)
    return .0050 * np.exp(-((r - .78) / .24) ** 2) * (1 + .5 * lean * x) + .0022 * np.exp(-(r2 / .6) ** 2)
def torn(x, seed, depth=.04, f=(9, 23, 61)):
    g = np.random.default_rng(seed); r = sum(np.abs(np.interp(x * k % 40, np.arange(41), g.random(41))) ** 2 * w for k, w in zip(f, (.55, .30, .15))); m = np.max(x); s = sum(np.clip(1 - np.abs(x - c) / w, 0, 1) ** .8 * d for c, w, d in zip(g.random(8) * m, .006 + .014 * g.random(8), .4 + .9 * g.random(8))); return depth * (r + s)
def sheet(F, h, mat, closed, thick, keep, side, tone, pole=False):
    """Thick cloth from a fine grid F (nu, nv, 3) with relief h; backs of folds are bright, valleys dark."""
    n = normals(F, closed) * side; A, B = F + n * h[..., None], F - n * thick; nu, nv = F.shape[:2]
    if pole: A[:, 0], B[:, 0] = A[:, 1].mean(0), B[:, 1].mean(0)
    m = nu if closed else nu - 1; keep = np.ones((m, nv - 1), bool) if keep is None else keep[:m, :nv - 1]; i, j = np.nonzero(keep); C = lambda a, b, s_: np.stack([a, b, np.full_like(a, s_)], -1)
    f = [np.stack([C(i, j, 0), C(i + 1, j, 0), C(i + 1, j + 1, 0), C(i, j + 1, 0)], 1), np.stack([C(i, j + 1, 1), C(i + 1, j + 1, 1), C(i + 1, j, 1), C(i, j, 1)], 1)]
    P = np.pad(keep, ((0, 0), (1, 1))); L = np.roll(keep, 1, 0) if closed else np.concatenate([np.zeros((1, nv - 1), bool), keep[:-1]]); R = np.roll(keep, -1, 0) if closed else np.concatenate([keep[1:], np.zeros((1, nv - 1), bool)])
    up_ = keep & ~P[:, :-2]
    if pole: up_[:, 0] = False
    for mask, a, b in ((up_, (0, 0), (1, 0)), (keep & ~P[:, 2:], (1, 1), (0, 1)), (keep & ~L, (0, 1), (0, 0)), (keep & ~R, (1, 0), (1, 1))): x, y = np.nonzero(mask); u, w = (x + a[0], y + a[1]), (x + b[0], y + b[1]); f.append(np.stack([C(*w, 0), C(*u, 0), C(*u, 1), C(*w, 1)], 1))
    k2 = 2 * len(i); f = np.concatenate(f); vi = (f[..., 0] % nu) * nv + f[..., 1] + f[..., 2] * nu * nv; wide = np.linalg.norm(np.diff(F, axis=0), axis=-1).sum(0).mean(); high = np.linalg.norm(np.diff(F, axis=1), axis=-1).sum(1).mean(); rim = np.arange(len(f)) >= k2
    uv = np.stack([f[..., 0] / nu * wide + np.where(rim[:, None], 0, f[..., 2]) * (wide + .05), f[..., 1] / nv * high + (rim[:, None] & (f[..., 2] == 1)) * .004], -1)
    c = 4; S = F[::c, ::c]; rd = ((S - soften(S, 14, closed)) * normals(S, closed) * side).sum(-1); xi, yi = np.arange(nu) / c, np.arange(nv) / c; x0 = np.minimum(xi.astype(int), S.shape[0] - 1); x1 = (x0 + 1) % S.shape[0] if closed else np.minimum(x0 + 1, S.shape[0] - 1); y0 = np.minimum(yi.astype(int), S.shape[1] - 1); y1 = np.minimum(y0 + 1, S.shape[1] - 1); tx, ty = (xi - x0)[:, None], np.clip(yi - y0, 0, 1)[None]
    rd = (rd[x0][:, y0] * (1 - tx) + rd[x1][:, y0] * tx) * (1 - ty) + (rd[x0][:, y1] * (1 - tx) + rd[x1][:, y1] * tx) * ty; e = np.clip(np.clip((h - .0016) / .0045, 0, 1) * .85 + np.clip(rd / .009, 0, 1) ** 1.3 * (.2 if tone > 0 else .6), 0, 1); o = np.clip(-rd / .009, 0, 1) * .8 + np.clip((.0008 - h) / .003, 0, .5) * (tone > 0)
    if pole: e = e * np.clip((np.arange(nv) / nv - .02) / .04, 0, 1)[None]
    v = np.concatenate([A.reshape(-1, 3), B.reshape(-1, 3)]); col = np.concatenate([paint(mat, o.ravel(), e.ravel()), paint(mat, np.full(nu * nv, .35), np.zeros(nu * nv))]); used = np.unique(vi); r = np.full(len(v), -1); r[used] = np.arange(len(used)); return v[used].astype(np.float32), r[vi].astype(np.int32)[:, ::1 if side > 0 else -1], col[used], (uv if side > 0 else uv[:, ::-1]).astype(np.float32)
def grid(fn, nu, nv, closed=False):
    """fn(U, W) -> points; U 0..1 round or across, W 0..1 downwards."""
    u = np.arange(nu) / nu if closed else np.linspace(0, 1, nu); U, W = np.meshgrid(u, np.linspace(0, 1, nv), indexing='ij'); return np.stack(fn(U, W), -1)
def ip(W, *xy): return np.interp(W, xy[0::2], xy[1::2])
