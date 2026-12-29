"""Clothes and armour on a skeleton: shirts and robes, sleeves, capes, plate armour, boots."""
import numpy as np
from kit import *
from gear import S2
UV = lambda n: np.meshgrid(np.arange(n[0]) / n[0], np.linspace(0, 1, n[1]), indexing='ij')

def garment(J, mat='cloth', length=.35, relief=None, wide=1., flare=1., seed=3, fold=1., belt=False, tear=.04, split=0., neck=1., n=(640, 520), thick=.005, fem=0., belly=0.):
    """Shirt, jerkin or robe: follows the chest above the waist and the hip below. length = below the hip joint; split = half width of an open front above the belt."""
    C, cc, H, hh = J['C'], J['chest'], J['H'], J['hip']; zh = lambda z: z + .43
    Z = np.array([.262, .243, .215, .160, .090, .0, -.13, -.23, -.31, -.43, -.43 - length * .5, -.43 - length]); RX = np.array([.082, .108, .172, .232, .220, .196, .170, .155, .180, .204, .218 + .035 * flare, .225 + .10 * flare]); RY = np.array([.086, .108, .138, .164, .168, .160, .138, .118, .138, .164, .186 + .035 * flare, .196 + .09 * flare]); s = np.concatenate([[0], np.cumsum(np.hypot(np.diff(Z), np.diff(RX)))]); s /= s[-1]
    def fn(U, W):
        a = U * 2 * np.pi; cs, sn = np.cos(a), np.sin(a); q = np.stack([np.interp(W, s, Z), np.interp(W, s, RX), np.interp(W, s, RY)], -1); q = np.concatenate([q[:, :1], soften(q, 10, True)[:, 1:]], 1); z, rx, ry = q[..., 0], q[..., 1] * np.where(z_ := q[..., 0] > .22, neck, 1) * (1 + (wide - 1) * smooth(.21, .1, q[..., 0])), q[..., 2] * (1 + (wide - 1) * smooth(.21, .1, q[..., 0]))
        low = smooth(-.22, -.60, z); up_ = smooth(.17, .02, z) * smooth(-.26, -.12, z); amp = (relief is None) * fold; f = low * amp * (.017 * np.sin(a * 9 + 1.3 * np.sin(z * 5) + seed) + .008 * np.sin(a * 17 + 2 * seed + z * 3)) + up_ * amp * (.009 * fbm(np.stack([cs * .2, sn * .2, z * 1.7], -1).astype(np.float32), 10, 2, seed) + .003 * np.sin(a * 13 + z * 21)) + smooth(-.16, -.23, z) * smooth(-.32, -.23, z) * amp * .005 * np.sin(a * 31)
        if fem: wst = np.exp(-((z + .22) / .09) ** 2); rx = rx * (1 - .07 * fem - .06 * fem * wst) + .022 * fem * np.exp(-((z + .42) / .10) ** 2); ry = ry * (1 - .05 * fem - .06 * fem * wst) + .034 * fem * np.exp(-((z - .04) / .07) ** 2) * np.clip(-sn, 0, 1) * (1 - .35 * np.exp(-(cs / .22) ** 2))
        if belly: bz = np.exp(-((z + .20) / .15) ** 2); rx = rx + .055 * belly * bz; ry = ry + .110 * belly * bz * np.clip(.25 - sn, 0, 1)
        x, y = cs * (rx + f), .006 + sn * (ry + f); A = np.stack([x, y + .016 * smooth(.2, .26, z), z], -1) @ np.asarray(C).T + cc; B = np.stack([x, y - .004, zh(z)], -1) @ np.asarray(H).T + hh; w = smooth(-.12, -.34, z)[..., None]; Q = A * (1 - w) + B * w; return Q[..., 0], Q[..., 1], Q[..., 2]
    F = soften(grid(fn, *n, closed=True), 3, True); U, W = UV(n); z = np.interp(W, s, Z); S, D = arclen(F, 0), arclen(F, 1); hem = D[:, -1:] - D; al = np.broadcast_to(S[:, -2][:, None], S.shape); tr = torn(al[:, 0], seed, tear)[:, None]; da = ((U - .75 + .5) % 1 - .5) * 2 * np.pi
    h = relief(U * 1.25 if getattr(relief, 'angle', False) else S, D) if relief is not None else weave(F) + np.where(D < .02, cord(D - .008, .0055), 0); keep = hem > tr
    if belt: d = np.abs(z + .235); h = np.where(d < .024, .0075 + .0025 * (d > .018), h)
    if split: e = np.abs(np.sin(da / 2) * 2) * .2; gap = split * smooth(-.235, -.12, z) * smooth(.17, .09, z); inside = (np.abs(da) < 1.4) & (z > -.225) & (z < .15); h = h + np.where(inside, cord(e - gap - .010, .006), 0); keep = keep & ~(inside & (e < gap))
    return dict(F=F, h=h, mat=mat, closed=True, thick=thick, cut=keep, side=-1, tone=relief is not None)

def sleeve(J, s, mat='cloth', to=1., r=(.092, .078, .066, .060, .058), drop=0., relief=None, fold=1., puff=0, seed=2, tear=.02, n=(300, 420)):
    """Tube along the arm of side s; to = 1 up to the elbow, 2 up to the wrist; drop = wide mouth hanging down; puff = number of bulges."""
    a, b, c = J['shoulder' + s], J['elbow' + s], J['wrist' + s]; L = np.linalg.norm(b - a); top = -r[0] * .92 / L; T = np.array([top, 0, 1, 2]); P = np.stack([a + (b - a) * top, a, b, c]); t = np.linspace(top, to, n[1]); Q = np.stack([np.interp(t, T, P[:, k]) for k in range(3)], -1); Q = soften(np.repeat(Q[None], 3, 0), 60)[1] if to > 1 else Q
    d = np.gradient(Q, axis=0); d /= np.linalg.norm(d, axis=1, keepdims=True); side = V(0, -1, 0) if abs(d[:, 1]).mean() < .7 else V(0, 0, 1); X = side - d * (d @ side)[:, None]; X = soften(np.repeat(X[None], 3, 0), 40)[1]; X -= d * (X * d).sum(1, keepdims=True); X /= np.linalg.norm(X, axis=1, keepdims=True); Y = np.cross(d, X); k = np.linspace(0, 1, n[1]); R = np.interp(k, np.linspace(0, 1, len(r)), r)
    if puff: R = R + .020 * np.abs(np.sin(k * np.pi * puff)) ** .6
    x = np.clip((t - top) * L / (r[0] * .92), 0, 1); R = R * np.sqrt(np.clip(1 - (1 - x) ** 2, .02, 1))      # round cap over the shoulder
    U, W = UV(n); ang = U * 2 * np.pi; f = (relief is None) * fold * (.010 * fbm(np.stack([np.cos(ang) * .1, np.sin(ang) * .1, W * np.linalg.norm(np.diff(Q, axis=0), axis=1).sum() * 1.6], -1).astype(np.float32), 15, 2, seed) + .003 * np.sin(ang * 6 + k * 9 + seed)) * (not puff) + (puff > 0) * .0045 * np.sin(ang * 12); rr = R[None] + f * smooth(0, .6, x)[None]; F = Q[None] + X[None] * (np.cos(ang) * rr)[..., None] + Y[None] * (np.sin(ang) * rr)[..., None]
    if drop: w = smooth(.55, 1., k)[None] * np.clip(-(F - Q[None])[..., 2] / R[None], 0, 1); F = F + V(0, 0, -1) * (w * drop)[..., None]
    F = soften(F, 3, True); S, D = arclen(F, 0), arclen(F, 1); tr = torn(S[:, -2], seed + 5, tear)[:, None]; hem = D[:, -1:] - D
    if relief is not None: m = smooth(.05, .11, D); h = relief(U * .50 if getattr(relief, 'angle', False) else S, D) * m + .0016 * (1 - m)      # the rings would smear on the bend of the shoulder
    elif puff: h = weave(F) + .0045 * (np.sin(ang * 12) > .1)
    else: h = weave(F) + np.where(hem < .03 + tr, cord(hem - tr - .010, .005), 0)
    return dict(F=F, h=h, mat=mat, closed=True, thick=.004, cut=hem > tr, side=1, tone=relief is not None, pole=True)

def cape(J, mat='cloth', length=1.15, wide=.30, seed=4, tear=.14, back=.12, n=(420, 560)):
    """Torn cape hanging from the shoulders."""
    C, cc = J['C'], J['chest']; up_ = lambda x: x @ np.asarray(C).T + cc
    def fn(U, W):
        u = U * 2 - 1; w = W * length; a = u * (1.25 + .15 * W); rx = .235 + (wide - .235) * smooth(0, .8, W); ry = .158 + back * smooth(.1, 1, W); f = smooth(.05, .5, W) * (.026 * np.sin(u * 11 + 1.5 * np.sin(W * 3 + seed)) + .011 * np.sin(u * 23 + seed)); over = np.exp(-W * 14)
        x = np.sin(a) * (rx + f); y = .02 + np.cos(a) * (ry + f) + .012 * smooth(0, .1, W); z = .232 - .055 * np.abs(u) ** 2 * over - w; Q = up_(np.stack([x, y, z], -1)); down = np.stack([x, y + cc[1], cc[2] + z], -1); m = smooth(.1, .5, W)[..., None]; Q = Q * (1 - m) + down * m; return Q[..., 0], Q[..., 1], np.maximum(Q[..., 2], .012)
    F = soften(grid(fn, *n), 3); S, D = arclen(F, 0), arclen(F, 1); hem = D[:, -1:] - D; tr = torn(S[:, -2], seed, tear)[:, None]; edge = np.minimum(S, S[-1:] - S); ts = torn(D[0], seed + 3, .02)[None] * smooth(.3, .8, np.linspace(0, 1, n[1]))[None]; h = weave(F) + cord(edge - ts - .010, .005) + cord(D - .010, .006); return dict(F=F, h=h, mat=mat, thick=.005, cut=(hem > tr) & (edge > ts), side=1)

# ---- plate armour (solid shapes; local frames: chest like ribs(), limbs along -z from the upper joint) ------------------------------------
def cuirass(h=.0027, fauld=3, dents=0, straps=False, seed=1):
    s = Clay((-.25, -.23, -.36), (.25, .22, .28), h); s.ell((0, .000, .055), (.200, .160, .190), .02); s.ell((0, .008, -.115), (.158, .128, .130), .05); s.ell((0, -.055, .06), (.150, .110, .150), .03); s.cap((-.12, .0, .19), (.12, .0, .19), .052, .052, .04)
    s.ell((0, .010, .285), (.092, .092, .090), .012, True); [s.ell((x * .245, .0, .10), (.075, .095, .125), .012, True) for x in S2]
    s.ring((0, .010, .212), .094, .092, .0085, .003); [s.ring((0, .010, z), .150 + i * .012, .124 + i * .012, .0095 if i else .013, .004, squash=1.6) for i, z in enumerate((-.215,))]
    for x in S2: s.chain([V(x * .172, -.09, .19), V(x * .176, -.06, .0)], .006, .003)
    g = np.random.default_rng(seed); [s.ell((g.uniform(-.13, .13), -.178, g.uniform(-.1, .14)), (.028, .014, .028), .012, True) for _ in range(dents)]
    for i in range(fauld):
        r = .150 + i * .017; z = -.225 - i * .040; f = lambda P, r=r, z=z: np.maximum(np.abs(np.hypot(P[..., 0] / 1.06, (P[..., 1] - .008) / .86) - r - (z - P[..., 2]) * .42) - .0065, np.abs(P[..., 2] - z) - .024); s.fn((-r - .05, -r - .05, z - .03), (r + .05, r + .05, z + .03), f, .002)
    s.fn((-.17, -.14, -.25), (.17, .15, -.16), lambda P: np.maximum(np.hypot(P[..., 0] / .150, (P[..., 1] - .008) / .120) * .12 - .12, np.abs(P[..., 2] + .205) - .04), .01)
    s.rough((40, .0018, 2), (180, .0007, 5), band=.008); return s
def limb(L, r0, r1, h=.0022, ridge=True, rim=True, seed=1):
    """Plate around a limb, z 0..-L."""
    m = max(r0, r1) + .025; s = Clay((-m, -m, -L - .02), (m, m, .02), h); s.cap((0, 0, -.012), (0, 0, -L * .45), r0, (r0 + r1) / 2 + .004, .01); s.cap((0, 0, -L * .45), (0, 0, -L + .012), (r0 + r1) / 2 + .004, r1, .01); s.box((0, 0, .0 + .05), (1, 1, .05), 0, .002, True); s.box((0, 0, -L - .05), (1, 1, .05), 0, .002, True)
    if ridge: s.chain([V(0, -r0, -.01), V(0, -(r0 + r1) / 2 - .008, -L * .5), V(0, -r1, -L + .01)], [.004, .008, .004], .010)
    if rim: s.ring((0, 0, -.007), r0, r0, .0065, .002); s.ring((0, 0, -L + .007), r1, r1, .0065, .002)
    [s.ell((x * (r0 + r1) / 2, 0, -L * q), (.0055,) * 3, .001) for x in S2 for q in (.25, .75)]; s.rough((50, .0014, seed), (200, .0006, seed + 3), band=.007); return s
def cop(r=.052, h=.0020):
    """Knee or elbow cap, looks towards -y."""
    s = Clay((-r * 2, -r * 1.8, -r * 1.7), (r * 2, r * 1.3, r * 1.7), h); s.ell((0, 0, 0), (r, r * 1.05, r * 1.15), .004); s.chain([V(0, -r * .9, r * .8), V(0, -r * 1.12, 0), V(0, -r * .9, -r * .8)], [.004, .009, .004], .008); [s.ell((x * r * 1.05, r * .1, 0), (.007, r * .75, r * .85), .008) for x in S2]; [s.ring((0, 0, z), r * .92, r * .96, .0055, .002) for z in (-r * .72, r * .72)]; s.rough((60, .0012, 2), (200, .0006, 4), band=.006); return s
def pauldron(h=.0024, lames=3, size=1.):
    """Shoulder plate around the shoulder joint, upper arm along -z, outside +x."""
    k = size; s = Clay((-.13 * k, -.14 * k, -.19 * k), (.15 * k, .14 * k, .13 * k), h)
    for i in range(lames, 0, -1): q = i / lames; s.fn((-.12 * k, -.13 * k, -.18 * k), (.14 * k, .13 * k, .05), lambda P, i=i: np.maximum(np.maximum(np.linalg.norm((P - V(.010, 0, -.012 - .042 * i * k)) / V(.092, .100, .062) / (k * (1.02 - .07 * i)), axis=-1) - 1, -np.inf) * .07 * k, P[..., 2] - (.02 - .040 * i * k)), .002)
    s.ell((.004, 0, .004), (.098 * k, .108 * k, .080 * k), .003); s.box((-.13 * k, 0, 0), (.05 * k, .2, .2), 0, .01, True); s.chain([V(np.cos(a) * .099 * k, np.sin(a) * .108 * k, -.012) for a in np.linspace(-1.9, 1.9, 25)], .0062, .002); s.chain([V(-.055 * k, 0, .072 * k), V(.05 * k, 0, .075 * k), V(.108 * k, 0, .0)], [.004, .011, .006], .010)
    [s.ell((np.cos(a) * .102 * k, np.sin(a) * .110 * k, .010), (.006,) * 3, .001) for a in (-1.2, -.6, 0, .6, 1.2)]; s.rough((45, .0016, 2), (190, .0007, 5), band=.008); return s
def boot(plate=False, h=.0022):
    """Shoe, ankle at (0, 0, .07), toes towards -y."""
    s = Clay((-.08, -.23, -.01), (.08, .09, .17), h); s.ell((0, .025, .040), (.044, .055, .045), .01); s.chain([V(0, .0, .055), V(0, -.09, .038), V(.0, -.155, .030)], [.046, .042, .034], .015); s.cap((0, .008, .07), (0, .012, .15), .046, .050, .015); s.box((0, 0, -.05), (.3, .3, .052), 0, 0, True); s.box((0, 0, .21), (.2, .2, .062), 0, .002, True)
    s.fn((-.07, -.22, 0), (.07, .09, .02), lambda P: np.maximum(np.maximum(np.hypot(P[..., 0] / 1.02, np.maximum(np.abs(P[..., 1] + .055) - .095, 0)) - .046, np.abs(P[..., 2] - .007) - .006), -1), .002)
    if plate: [s.chain([V(np.cos(a) * (.047 - .002 * i), -.035 - i * .032, .040 + np.sin(a) * (.043 - .0035 * i) - .006 * i) for a in np.linspace(-.1, np.pi + .1, 15)], .0052, .002) for i in range(4)]
    else: [s.chain([V(np.cos(a) * .050, .010 + np.sin(a) * .050, .112 + .004 * np.sin(a * 3)) for a in np.linspace(0, 6.28, 25)], .006, .002)]; s.box((0, -.044, .112), (.014, .006, .011), .002, .001)
    s.rough((60, .0018, 3), (200, .0007, 4), band=.007); return s

def on_limb(f, name, clay, a, b, mat, face=(0, -1, 0), tris=1.2, shift=0.):
    """Puts a limb plate on the line a -> b, its ridge towards face."""
    a, b = np.asarray(a, float), np.asarray(b, float); z = (a - b) / np.linalg.norm(a - b); y = -np.asarray(face, float); x = np.cross(y, z); f.clay(name, clay, mat, tris, R=frame(z, x), t=a - z * shift)
def plate_arms(f, J, mat, sides='RL', big=1.):
    for s in sides:
        S, E, W = (J[k + s] for k in ('shoulder', 'elbow', 'wrist')); x = -1 if s == 'R' else 1; out = V(x, -.3, 0); up_ = (S - E) / np.linalg.norm(S - E)
        f.clay('Oberarmplatte' + s, limb(.20, .050, .046), mat, 1.1, R=frame(up_, np.cross((0, 1, 0), up_)), t=S - up_ * .045); on_limb(f, 'Unterarmplatte' + s, limb(.205, .047, .040), E, W, mat, out, 1.3, .030); d = (W - E) / np.linalg.norm(W - E) - up_ * -1; tip = E - (S + W) / 2; tip /= np.linalg.norm(tip); f.clay('Ellenbogen' + s, cop(.046), mat, 1., R=np.stack([np.cross(-tip, up_) / np.linalg.norm(np.cross(-tip, up_)), -tip, np.cross(np.cross(-tip, up_) / np.linalg.norm(np.cross(-tip, up_)), -tip)], 1), t=E)
        zf = (up_ * .5 + V(0, 0, .7) + V(x * -.1, 0, 0)); zf /= np.linalg.norm(zf); f.clay('Schulter' + s, pauldron(size=big), mat, 2.6, R=frame(zf, (x, 0, 0)), t=S + V(x * .012, 0, .012))
def plate_legs(f, J, mat, thigh=True, shin=True):
    for s in 'RL':
        a, b, c = J['leg' + s], J['knee' + s], J['ankle' + s]; fc = V(-.2 if s == 'R' else .2, -1, 0)
        if thigh: on_limb(f, 'Beinplatte' + s, limb(.285, .080, .062), a, b, mat, fc, 1.5, .060)
        if shin: on_limb(f, 'Schienbeinplatte' + s, limb(.290, .060, .046), b, c, mat, fc, 1.5, .045)
        z = (a - c) / np.linalg.norm(a - c); f.clay('Kniekappe' + s, cop(.056), mat, 1.2, R=frame(z, np.cross(-fc, z)), t=b + V(0, -.004, 0))
def boots(f, J, mat, ang, plate=False):
    for s, a in zip('RL', ang): x = -1 if s == 'R' else 1; c = J['ankle' + s]; f.clay('Schuh' + s, boot(plate), mat, 1.6, R=rot(0, 0, a) @ np.diag([x, 1, 1]).astype(np.float32), t=(c[0], c[1], c[2] - .072))
def limb_tube(a, b, r, face, n, wob=None):
    """Tube around the line a -> b; r = radii downwards. Returns points and the angle grid."""
    a, b = np.asarray(a, float), np.asarray(b, float); d = (b - a) / np.linalg.norm(b - a); X = np.asarray(face, float); X = X - d * (X @ d); X /= np.linalg.norm(X); Y = np.cross(d, X); U, W = UV(n); g = U * 2 * np.pi; R = np.interp(W, np.linspace(0, 1, len(r)), r); R = R + (wob(g, W) if wob else 0); return a + (b - a) * W[..., None] + X * (np.cos(g) * R)[..., None] + Y * (np.sin(g) * R)[..., None], g, W
def forearm(J, s, mat, r, seed=4, n=(220, 200)):
    F, g, W = limb_tube(J['elbow' + s], J['elbow' + s] * .12 + J['wrist' + s] * .88, r, (0, -1, 0), n, lambda g, W: .003 * np.sin(W * 40 + 2 * np.sin(g + seed))); D = arclen(F, 1); hem = D[:, -1:] - D; return dict(F=F, h=weave(F) + cord(hem - .008, .005), mat=mat, closed=True, thick=.004, side=1)
def hose(J, s, mat, mat2, seed=4, n=(340, 420), slashed=True, to=.97, r=(.095, .118, .122, .118, .108, .092, .068)):
    """Puffed, slashed breeches down to the knee."""
    a, b = J['leg' + s] + V(0, 0, .11), J['knee' + s]; b = a + (b - a) * to; F, g, W = limb_tube(a, b, r, (0, -1, 0), n, lambda g, W: .010 * np.abs(np.sin(g * 5)) + .010 * np.abs(np.sin(W * 9.4)) * (1 - W)); F = soften(F, 6, True); D, S = arclen(F, 1), arclen(F, 0); hem = D[:, -1:] - D; slash = np.sin(g * 10) > .15; return dict(F=F, h=weave(F) + .005 * slash * slashed + cord(hem - .010, .0065), mat=mat, closed=True, thick=.004, side=1, cut=hem > torn(S[:, -2], seed, .02)[:, None])
def tabard(J, mat, w=.085, L=.62, seed=6, n=(150, 420)):
    """Torn strip of cloth hanging from the belt in front."""
    h0 = J['hip'] + V(0, 0, .19)
    def fn(U, W): u = U * 2 - 1; x = u * w * (1 + .15 * W); y = -.158 - .05 * smooth(0, .3, W) + .016 * np.sin(u * 5 + W * 6) * W + .02 * u * u; return h0[0] + x, h0[1] + y, h0[2] - W * L
    F = grid(fn, *n); S, D = arclen(F, 0), arclen(F, 1); hem = D[:, -1:] - D; edge = np.minimum(S, S[-1:] - S); tr = torn(S[:, -2], seed, .13)[:, None]; return dict(F=F, h=weave(F) + cord(edge - .009, .005), mat=mat, thick=.004, side=-1, cut=hem > tr)
