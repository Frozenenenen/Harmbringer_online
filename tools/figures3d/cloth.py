"""Cloth: simulated on a coarse grid by Blender, then refined to a fine sculpted surface with borders, weave and torn hems."""
import bpy, numpy as np
from lib import *
def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

def grid_obj(name, G, closed):
    """G (nu, nv, 3) -> object with nu*nv vertices in this order."""
    nu, nv = G.shape[:2]; m = nu if closed else nu - 1; i, j = np.meshgrid(np.arange(m), np.arange(nv - 1), indexing='ij'); k = (i + 1) % nu; f = np.stack([i * nv + j, k * nv + j, k * nv + j + 1, i * nv + j + 1], -1).reshape(-1, 4); return add(name, G.reshape(-1, 3), f)
def collider(ob, d=.007, fric=12):
    c = ob.modifiers.new('c', 'COLLISION'); ob.collision.thickness_outer = d; ob.collision.thickness_inner = .02; ob.collision.cloth_friction = fric; ob.collision.damping = .6; return ob
def simulate(name, G, closed, pin, frames=70, bend=.6, tension=18, mass=.35, selfd=.006, grav=(0, 0, -9.81), shrink=0., quality=9):
    sc = bpy.context.scene; ob = grid_obj(name, G, closed); g = ob.vertex_groups.new(name='pin'); w = pin.reshape(-1)
    for v in np.unique(w[w > 0]): g.add([int(i) for i in np.nonzero(w == v)[0]], float(v), 'REPLACE')
    m = ob.modifiers.new('cloth', 'CLOTH'); s = m.settings; s.vertex_group_mass = 'pin'; s.quality = quality; s.mass = mass; s.tension_stiffness = s.compression_stiffness = tension; s.shear_stiffness = 6; s.bending_stiffness = bend; s.air_damping = 1.2; s.tension_damping = s.compression_damping = 8; s.bending_damping = .6; s.shrink_min = shrink
    c = m.collision_settings; c.collision_quality = 4; c.distance_min = .006; c.use_self_collision = selfd > 0; c.self_distance_min = max(selfd, .001); c.self_friction = 5
    m.point_cache.frame_start = 1; m.point_cache.frame_end = frames; sc.gravity = grav; sc.frame_start = 1; sc.frame_end = frames
    for f in range(1, frames + 1): sc.frame_set(f)
    e = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()); a = np.empty(len(e.data.vertices) * 3, np.float32); e.data.vertices.foreach_get('co', a); bpy.data.objects.remove(ob); print(name, 'simuliert', a.reshape(-1, 3).min(0), a.reshape(-1, 3).max(0)); return a.reshape(G.shape)

def up(G, k, axis, closed=False):
    """Catmull-Rom refinement along one axis."""
    G = np.moveaxis(G, axis, 0); n = len(G); N = n * k if closed else (n - 1) * k + 1; x = np.arange(N) / k; i = np.floor(x).astype(int); t = (x - i)[:, None, None]
    at = (lambda j: G[j % n]) if closed else (lambda j: G[np.clip(j, 0, n - 1)]); a, b, c, d = at(i - 1), at(i), at(i + 1), at(i + 2)
    return np.moveaxis(b + .5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))), 0, axis)
def normals(F, closed):
    du = np.roll(F, -1, 0) - np.roll(F, 1, 0) if closed else np.gradient(F, axis=0); dv = np.gradient(F, axis=1); n = np.cross(du, dv); return n / (np.linalg.norm(n, axis=-1, keepdims=True) + 1e-12)
def soften(F, n, closed):
    for _ in range(n):
        A = (np.roll(F, 1, 0) + np.roll(F, -1, 0)) / 2 if closed else np.concatenate([F[:1], (F[:-2] + F[2:]) / 2, F[-1:]]); B = np.concatenate([F[:, :1], (F[:, :-2] + F[:, 2:]) / 2, F[:, -1:]], 1); F = F * .5 + A * .25 + B * .25
    return F

def border(d, s, w=.045, o=.006):
    """Embroidered band beside an edge: d = distance from the edge, s = way along it (metres). Returns the relief height."""
    cord = lambda c, r: np.sqrt(np.maximum(0, 1 - ((d - c) / r) ** 2)) * (1 + .22 * np.sin(s * 2 * np.pi / .0085 + (d - c) * 500)); h = .0048 * cord(o, .0052) + .0040 * cord(o + w, .0042)
    m = o + w / 2; inside = smooth(o + .004, o + .007, d) * (1 - smooth(o + w - .007, o + w - .004, d)); p = .046; t = s / p; y = (d - m) / (w / 2)
    wave = lambda ph: np.exp(-((y - .62 * np.sin(2 * np.pi * t + ph)) / .17) ** 2); knot = np.maximum(wave(0) * (1 + .3 * (np.cos(2 * np.pi * t) > 0)), wave(np.pi) * (1 + .3 * (np.cos(2 * np.pi * t) <= 0)))
    stud = np.exp(-(((t * 2 + .5) % 1 - .5) / .20 * .55) ** 2 * 6 - (y / .30) ** 2); return h + inside * (.0012 + .0036 * np.minimum(knot, 1.25) + .0030 * stud)

def shell(name, F, h, mat, closed, thick=.006, cut=None, side=1):
    """Thick cloth from the fine grid F, relief h outwards; cut (nu, nv) = keep mask of faces."""
    n = normals(F, closed) * side; A = F + n * h[..., None]; B = F - n * thick; nu, nv = F.shape[:2]; m = nu if closed else nu - 1; i, j = np.meshgrid(np.arange(m), np.arange(nv - 1), indexing='ij'); k = (i + 1) % nu; keep = np.ones((m, nv - 1), bool) if cut is None else cut[:m, :nv - 1]
    # every corner keeps its place on the cloth (column without wrap-around, row, side) for the texture layout
    wide = np.linalg.norm(np.diff(F, axis=0), axis=-1).sum(0).mean(); high = np.linalg.norm(np.diff(F, axis=1), axis=-1).sum(1).mean(); C = lambda a, b, s_: np.stack([a, b, np.full_like(a, s_)], -1); K = keep
    f = [np.stack([C(i[K], j[K], 0), C(i[K] + 1, j[K], 0), C(i[K] + 1, j[K] + 1, 0), C(i[K], j[K] + 1, 0)], 1)]; f.append(np.stack([C(i[K], j[K] + 1, 1), C(i[K] + 1, j[K] + 1, 1), C(i[K] + 1, j[K], 1), C(i[K], j[K], 1)], 1))
    P = np.pad(keep, ((0, 0), (1, 1))); up_, dn = keep & ~P[:, :-2], keep & ~P[:, 2:]; L = np.roll(keep, 1, 0) if closed else np.concatenate([np.zeros((1, nv - 1), bool), keep[:-1]]); R = np.roll(keep, -1, 0) if closed else np.concatenate([keep[1:], np.zeros((1, nv - 1), bool)])
    for mask, a, b in ((up_, (i, j), (i + 1, j)), (dn, (i + 1, j + 1), (i, j + 1)), (keep & ~L, (i, j + 1), (i, j)), (keep & ~R, (i + 1, j), (i + 1, j + 1))): x, y = (a[0][mask], a[1][mask]), (b[0][mask], b[1][mask]); f.append(np.stack([C(*y, 0), C(*x, 0), C(*x, 1), C(*y, 1)], 1))
    f = np.concatenate(f); vi = (f[..., 0] % nu) * nv + f[..., 1] + f[..., 2] * nu * nv; v = np.concatenate([A.reshape(-1, 3), B.reshape(-1, 3)]); used = np.unique(vi); r = np.full(len(v), -1); r[used] = np.arange(len(used))
    rim = np.arange(len(f)) >= 2 * K.sum(); side_ = np.where(rim[:, None], 0, f[..., 2]); uv = np.stack([f[..., 0] / nu * wide + side_ * (wide + .05), f[..., 1] / nv * high + (rim[:, None] & (f[..., 2] == 1)) * .004], -1); 
    # bright metal where the relief stands up and on the backs of the folds, as if polished by hands
    c = 6; S = F[::c, ::c]; T = soften(S, 14, closed); rd = ((S - T) * normals(S, closed) * side).sum(-1); xi, yi = np.arange(nu) / c, np.arange(nv) / c; x0 = np.minimum(xi.astype(int), S.shape[0] - 1); x1 = (x0 + 1) % S.shape[0] if closed else np.minimum(x0 + 1, S.shape[0] - 1); y0 = np.minimum(yi.astype(int), S.shape[1] - 1); y1 = np.minimum(y0 + 1, S.shape[1] - 1); tx, ty = (xi - x0)[:, None], np.clip(yi - y0, 0, 1)[None]
    rd = (rd[x0][:, y0] * (1 - tx) + rd[x1][:, y0] * tx) * (1 - ty) + (rd[x0][:, y1] * (1 - tx) + rd[x1][:, y1] * tx) * ty; hell = np.clip(np.clip((h - .0022) / .0045, 0, 1) * .85 + np.clip(rd / .011, 0, 1) ** 1.3 * .55, 0, 1); dunkel = np.clip(-rd / .010, 0, 1); hell = np.concatenate([(hell - dunkel).ravel(), np.zeros(nu * nv)])
    return add(name, v[used], r[vi], mat, uv=uv, hell=hell[used])

def arclen(F, axis):
    d = np.linalg.norm(np.diff(F, axis=axis), axis=-1); z = np.zeros_like(np.take(d, [0], axis)); return np.cumsum(np.concatenate([z, d], axis), axis)
def weave(F, a=.0009): return a * noise(F.astype(np.float32), 520, 3) * .7 + .0005 * fbm(F.astype(np.float32), 60, 3, 8)
def torn(x, seed, depth=.055, f=(9, 23, 61)):
    """Ragged hem: how much is missing at place x (metres along the hem)."""
    g = np.random.default_rng(seed); r = sum(np.abs(np.interp(x * k % 40, np.arange(41), g.random(41))) ** 2 * w for k, w in zip(f, (.55, .30, .15))); s = sum(np.clip(1 - np.abs(x - c) / w, 0, 1) ** .8 * d for c, w, d in zip(g.random(9) * x.max(), .006 + .012 * g.random(9), .4 + .9 * g.random(9))); return depth * (r + s)

ARM_R = [V(-.20, .02, 1.555), V(-.375, .06, 1.355), V(-.36, -.205, 1.39)]; ARM_L = [V(.20, .02, 1.555), V(.365, .06, 1.30), V(.215, -.205, 1.215)]
def body(h=.020):
    s = Clay((-.6, -.5, -.05), (.6, .5, 1.85), h); s.ell((0, .01, 1.40), (.185, .125, .25)); s.ell((0, .02, 1.08), (.145, .115, .16), .06); s.cap((-.17, .02, 1.565), (.17, .02, 1.565), .062, .062, .04); s.cap((0, .01, 1.5), (0, 0, 1.75), .062, .05, .03)
    s.chain([V(-.07, .02, 1.0), V(-.085, .03, .55), V(-.085, .06, .10)], [.10, .085, .07], .04); s.chain([V(.07, .0, 1.0), V(.10, -.085, .58), V(.11, -.03, .10)], [.10, .09, .07], .04); s.cap((.11, -.03, .10), (.12, -.17, .09), .055, .045, .02)
    for A in (ARM_R, ARM_L): s.chain(A, [.066, .054, .034], .03)
    return collider(s.mesh('Koerper'))
def floor():
    b = add('Boden', [(-2, -2, .058), (2, -2, .058), (2, 2, .058), (-2, 2, .058)], [(0, 1, 2, 3)]); return collider(b, .006, 30)

def robe():
    nu, nv = 176, 96; u = np.arange(nu) / nu * 2 * np.pi; v = np.linspace(0, 1, nv); U, W = np.meshgrid(u, v, indexing='ij'); r = np.interp(W, [0, .12, .5, 1], [0, .055, .17, .30]); pl = np.interp(W, [0, .1, 1], [.0, .008, .030]) * (np.sin(U * 15) + .5 * np.sin(U * 26 + 1))
    G = np.stack([np.cos(U) * (.143 + r + pl), .012 + np.sin(U) * (.113 + r * .92 + pl), 1.125 - W * 1.045 + .018 * np.sin(U * 4)], -1); return simulate('Rock', G, True, (W < .02) * 1., 75, bend=.9, grav=(.12, .25, -9.81))
def sleeve(A, name, drop):
    nu, nv = 72, 56; path = np.concatenate([np.linspace(A[0], A[1], 20)[:-1], np.linspace(A[1], A[2] + (A[2] - A[1]) * .02, 37)]); path = soften(path[:, None], 12, False)[:, 0]; T = np.gradient(path, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True); Z = V(0, 0, 1) - T * T[:, 2:]; Z /= np.linalg.norm(Z, axis=1, keepdims=True); X = np.cross(T, Z); a = np.arange(nu) / nu * 2 * np.pi; t = np.linspace(0, 1, nv)
    wd = np.interp(t, [0, .35, 1], [.080, .075, .080]); hu = np.interp(t, [0, .35, 1], [.080, .070, .055]); hd = np.interp(t, [0, .35, .7, 1], [.085, .11, .20, drop]); G = np.empty((nu, nv, 3))
    for i, b in enumerate(a): c, s = np.cos(b), np.sin(b); pl = 1 + .10 * np.sin(b * 9) * t; G[i] = path + X * (c * wd * pl)[:, None] + (Z * (s * hu)[:, None] if s > 0 else np.array([0, 0, 1.]) * (s * hd * pl)[:, None])
    pin = np.zeros((nu, nv)); pin[:, 0] = 1; top = np.sin(a) > .75; pin[top, 1:] = .08; pin[top, -1] = .9; return simulate(name, G, True, pin, 55, bend=.35, mass=.25)
def cloak():
    nu, nv = 184, 120; w = np.linspace(-1, 1, nu); v = np.linspace(0, 1, nv); U, W = np.meshgrid(w, v, indexing='ij'); edge = np.interp(W, [0, .10, .25, 1], [28, 44, 66, 58]); ph = np.radians((180 - edge) * U)       # angle from the back
    R = np.interp(W, [0, .06, .14, .24, .36, 1], [.105, .19, .29, .40, .475, .52]); z = np.interp(W, [0, .06, .14, .24, .36, 1], [1.665, 1.675, 1.665, 1.60, 1.44, .02]); pl = np.interp(W, [0, .12, .4, 1], [0, .004, .022, .036]) * (np.sin(U * 31) + .5 * np.sin(U * 57 + 2))
    G = np.stack([np.sin(ph) * (R * 1.08 + pl), .045 + np.cos(ph) * (R * .80 + pl), z - .05 * (1 - np.cos(ph)) * .5 * (1 - W)], -1); pin = 1 - smooth(.09, .17, W); return simulate('Mantel', G, False, pin.round(1), 62, bend=.7, grav=(.05, .35, -9.81), selfd=.007)

def sleeve_form(A, drop, side):
    """Bell sleeve modelled directly: the mouth hangs down in deep folds that start at the elbow."""
    nu, nv = 144, 90; path = np.concatenate([np.linspace(A[0] + V(-.03 * side, 0, .01), A[1], 32)[:-1], np.linspace(A[1], A[2] + (A[2] - A[1]) * .04, 59)]); path = soften(path[:, None], 30, False)[:, 0]; T = np.gradient(path, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True); Z = V(0, 0, 1) - T * T[:, 2:]; Z /= np.linalg.norm(Z, axis=1, keepdims=True); X = np.cross(T, Z); a = np.arange(nu) / nu * 2 * np.pi; t = np.linspace(0, 1, nv)
    wd = np.interp(t, [0, .3, .45, .8, 1], [.088, .070, .072, .066, .074]); hu = np.interp(t, [0, .3, .45, 1], [.080, .066, .064, .050]); hd = soften(np.interp(t, [0, .3, .5, .75, 1], [.085, .080, .13, .27, drop])[:, None, None], 20, False)[:, 0, 0]; low = smooth(.25, .9, t); G = np.empty((nu, nv, 3))
    for i, b in enumerate(a):
        c, sn = np.cos(b), np.sin(b); dn = max(0., -sn); wr = .0085 * np.sin(t * 34 + 2.5 * np.sin(b * 2)) * np.exp(-((t - .42) / .16) ** 2) + .005 * np.sin(t * 48 + b * 3 + 1.5 * np.sin(b * 5)) * (1 - low)     # creases in the bend
        side_ = c * wd * (1 - .45 * dn * low) + .026 * low * dn ** .5 * np.sin(dn ** 1.4 * 13 + t * 4 + (c > 0) * 1.7) * (1 if c > 0 else -1) * min(1, abs(c) * 6)
        G[i] = path + X * (side_ + np.tanh(c * 3) * wr)[:, None] + (Z * (sn * (hu + wr))[:, None] if sn > 0 else V(0, 0, 1) * (sn * hd * (1 + .03 * np.sin(b * 5)))[:, None] - T * (dn ** 1.5 * .07 * low)[:, None])
    return G

def cloak_form(nu=560, nv=400):
    """Cloak modelled directly: smooth over the shoulders, then heavy folds that fan out from the shoulder points and rest on the ground."""
    w = np.linspace(-1, 1, nu); v = np.linspace(0, 1, nv); U, W = np.meshgrid(w, v, indexing='ij'); ip = lambda a, b: soften(np.interp(v, a, b)[:, None, None], 30, False)[:, 0, 0][None]
    edge = ip([0, .10, .20, .34, .7, 1], [24, 44, 76, 97, 90, 74]); R = ip([0, .06, .13, .19, .26, .34, .9, .96, 1], [.110, .19, .285, .36, .405, .415, .455, .485, .535]); z = ip([0, .06, .13, .19, .26, .34, .93, .97, 1], [1.665, 1.690, 1.665, 1.595, 1.48, 1.34, .115, .078, .070])
    amp = ip([0, .16, .30, .6, 1], [0, .003, .026, .052, .070]); ph = np.radians((180 - edge) * U); sh = 1.25; fan = ph + .10 * np.sin(2 * ph) * (1 - W)                                    # folds lean towards the shoulders
    rid = lambda x, q: 2 * (np.abs(np.cos(x / 2)) ** (.9 * q)) - 1.25; warp = .5 * np.sin(W * 5 + ph * 1.7) + .35 * np.sin(W * 11 + ph * 3.1)
    f = rid(fan * 9 + warp, .85) * .62 + rid(fan * 17 + 1.4 * warp + 1.1, .9) * .26 * smooth(.15, .5, W) + rid(fan * 31 - 2 * warp + .4, 1.0) * .12 * smooth(.5, 1, W) ; f = f * amp
    shw = np.exp(-((np.abs(ph) - sh) / .5) ** 2) * np.exp(-((W - .24) / .10) ** 2); f = f + .0 * shw           # stretched creases below the shoulder
    e = (1 - np.abs(U)) * (180 - 82) / 57.3 * .45; roll = .028 * np.exp(-(e / .045) ** 2) * smooth(.12, .3, W); r = R + f + roll
    x = np.sin(ph) * r * 1.06; y = .045 + np.cos(ph) * r * np.interp(np.cos(ph), [-1, 0, 1], [.86, .84, .86]); back = np.clip(np.cos(ph), 0, 1)
    return np.stack([x, y + .05 * back * W ** 3, z + .012 * f / .070 * smooth(.9, 1, W) + .02 * back * np.exp(-(W / .06) ** 2) - .07 * (1 - np.cos(ph)) * .5 * np.exp(-(W / .09) ** 2)], -1)

def sun(a, b, r):
    """Embroidered sun wheel for the back of the cloak: a, b = place on the cloth from its middle, r = radius. Relief height."""
    q = np.hypot(a, b) / r; t = np.arctan2(b, a); c = lambda q0, w: np.sqrt(np.maximum(0, 1 - ((q - q0) / w) ** 2)); h = .0045 * (c(1, .035) * (1 + .25 * np.sin(t * 90)) + c(.88, .02) + c(.55, .03) * (1 + .25 * np.sin(t * 50)) + c(.20, .03))
    k = ((t / (2 * np.pi) * 8) % 1 - .5) * 2 * np.pi / 8 * q; sp = np.hypot(k, q - .715); ang = np.arctan2(k, q - .715); h += .0036 * (sp < .125) * np.clip(np.cos(sp / .125 * 2 * np.pi * 2.4 - ang) * 1.6, 0, 1)
    ray = np.abs(((t / (2 * np.pi) * 16) % 1 - .5)) * (1.25 - q); h += .0040 * smooth(.30, .22, ray) * (q > .24) * (q < .51); h += .004 * (q < .16) * np.sqrt(np.maximum(0, 1 - (q / .16) ** 2)); return h * (q < 1.05)
