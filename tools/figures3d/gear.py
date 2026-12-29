"""Weapons, helmets, hoods and other gear. Local frames: a weapon points along +z with the hand at 0; a shield looks towards -y; things
for the head sit in the frame of the head."""
import numpy as np
from kit import *
S2 = (-1, 1)
def sword(L=.55, w=.024, grip_=.11, guard=.075, notch=3, h=.0016, seed=2, fuller=True):
    s = Clay((-guard - .03, -.035, -grip_ - .06), (guard + .03, .035, L + .02), h); g = np.random.default_rng(seed); nz = [(g.choice(S2), .15 * L + g.random() * L * .7, .004 + .006 * g.random()) for _ in range(notch)]
    def f(P):
        x, y, z = np.abs(P[..., 0]), np.abs(P[..., 1]), P[..., 2]; t = np.clip(z / L, 0, 1); W = w * (1 - .22 * t) * np.sqrt(np.clip((1 - t) / .16, 0, 1)); d = (x / np.maximum(W, 1e-4) + y / .0062 - 1) * .0055; d = np.maximum(d, np.maximum(-z, z - L))
        if fuller: d = np.maximum(d, .0034 - np.hypot(x, y - .0075) * .9 - .2 * smooth(.62, .7, t))
        for sg, zz, r in nz: d = np.maximum(d, r - np.hypot(P[..., 0] - sg * W, z - zz))
        return d
    s.fn((-w, -.01, 0), (w, .01, L), f); s.chain([V(-guard, 0, .012), V(-guard * .5, 0, .002), V(0, 0, 0), V(guard * .5, 0, .002), V(guard, 0, .012)], [.0085, .0075, .0095, .0075, .0085], .004); [s.ell((x * guard, 0, .012), (.0115, .0105, .0115), .003) for x in S2]
    s.cap((0, 0, 0), (0, 0, -grip_), .0105, .0095); s.chain([V(np.cos(a) * .0105, np.sin(a) * .0105, -.012 - a * .0021) for a in np.arange(0, (grip_ - .02) / .0021, .5)], .0024, .001); s.ell((0, 0, -grip_ - .014), (.021, .012, .019), .003); s.ring((0, 0, -grip_ - .002), .009, .009, .003, .001); s.rough((180, .0006, 3), band=.004); return s
def round_shield(r=.235, seed=4, h=.0021, cracks=True):
    s = Clay((-r - .02, -.09, -r - .02), (r + .02, .06, r + .02), h); g = np.random.default_rng(seed)
    def f(P):
        x, y, z = P[..., 0], P[..., 1], P[..., 2]; q = np.hypot(x, z); Y = y + .035 - .055 * (q / r) ** 2; pl = np.abs(((x + r) / .062) % 1 - .5) * .062; groove = .0035 * np.clip(1 - (.031 - pl) / .0035, 0, 1); grain = .0008 * np.sin(z * 90 + 3 * np.sin(x * 60) + np.floor((x + r) / .062) * 2); return np.maximum(np.abs(Y) - .0075 + groove + grain, q - r) * .85
    s.fn((-r, -.06, -r), (r, .04, r), f); yy = lambda q: -.035 + .055 * (q / r) ** 2; T = np.linspace(0, 2 * np.pi, 73); s.chain([V(np.cos(a) * r, yy(r), np.sin(a) * r) for a in T], .0105, .003)
    for i in range(24): a = i / 24 * 2 * np.pi; s.ell((np.cos(a) * r * .985, yy(r) - .010, np.sin(a) * r * .985), (.0046,) * 3, .001)
    for a in (.4, .4 + np.pi / 2, .4 + np.pi, .4 - np.pi / 2):
        for q in np.linspace(.09, r * .93, 12): s.box((np.cos(a) * q, yy(q) - .0085, np.sin(a) * q), (.0125, .0022, .0095), .001, .003, False, rot(0, -np.degrees(a), 0)); 
        for q in (.105, .155, .205): s.ell((np.cos(a) * q, yy(q) - .0125, np.sin(a) * q), (.0048,) * 3, .001)
    s.ell((0, -.040, 0), (.068, .046, .068), .004); s.chain([V(np.cos(a) * .070, -.044, np.sin(a) * .070) for a in T], .0052, .002); s.ell((0, -.088, 0), (.012, .012, .012), .005)
    if cracks: s.chain([V(.10, -.06, .10), V(.135, -.055, .13), V(.15, -.05, .19), V(.18, -.04, .235)], [.002, .005, .006, .013], .002, True); s.chain([V(-.16, -.06, -.02), V(-.12, -.06, .02), V(-.13, -.06, .07)], [.002, .0055, .002], .002, True)
    s.rough((120, .0010, 3), band=.006); return s
def shell_head(s, c, r, t=.007): s.ell(c, r); s.ell(c, tuple(np.array(r) - t), 0, True)
def helm(kind='nacken', h=.0019):
    """Helmets around the skull: 'nacken' skull cap with neck guard and crest, 'hut' kettle hat, 'becken' open bascinet, 'topf' great helm."""
    s = Clay((-.23, -.26, -.17), (.23, .27, .22), h); c, r = (0, .016, .030), (.110, .134, .128)
    if kind == 'hut':
        def f(P): q = np.hypot(P[..., 0] / .92, P[..., 1] - .016); z = P[..., 2] - .052; brim = np.maximum(np.abs(z + (q - .12) * .42) - .0045, np.maximum(q - .205, .108 - q)); return brim * .85
        s.ell(c, (.112, .134, .132)); s.box((0, 0, -.10), (.3, .3, .150), 0, 0, True); s.ell(c, (.104, .126, .124), 0, True); s.fn((-.21, -.21, -.02), (.21, .23, .08), f, .004); s.chain([V(np.cos(a) * .189, .016 + np.sin(a) * .205, .016) for a in np.linspace(0, 2 * np.pi, 61)], .0062, .002); s.cap((0, -.12, .06), (0, -.10, .10), .001)
        for a in np.arange(16) / 16 * 2 * np.pi: s.ell((np.cos(a) * .1105, .016 + np.sin(a) * .1315, .066), (.0050,) * 3, .001)
        s.chain([V(0, .016 - np.cos(a) * .134, .030 + np.sin(a) * .132) for a in np.linspace(.25, np.pi - .25, 21)], .0060, .004)
    else:
        shell_head(s, c, r); face = {'nacken': ((0, -.13, -.075), (.092, .15, .112)), 'becken': ((0, -.14, -.055), (.080, .13, .108))}.get(kind)
        if face: s.ell(*face, .004, True)
        s.box((0, 0, -.19), (.3, .3, .115), 0, 0, True)
        if kind == 'nacken':
            def f(P): x, y, z = P[..., 0], P[..., 1] - .016, P[..., 2]; a = np.arctan2(y / 1.18, x); q = np.hypot(x, y / 1.18); w = np.clip((-.028 - z) / .075, 0, 1); return np.maximum(np.abs(q - .104 - .050 * w ** 1.4 * np.clip(np.sin(a) + .35, 0, 1)) - .0042, np.maximum(np.maximum(z + .020, -.030 - .072 * np.clip(np.sin(a) * 1.2 + .5, 0, 1) - z), -np.sin(a) - .42)) * .8
            s.fn((-.17, -.08, -.115), (.17, .20, -.01), f, .003)
        s.chain([V(0, .016 - np.cos(a) * .135, .030 + np.sin(a) * .131) for a in np.linspace(.42, np.pi + .05, 27)], np.interp(np.arange(27), [0, 10, 26], [.007, .0125, .006]), .004)
        P = [V(x, -.108 * np.sqrt(max(0, 1 - (x / .112) ** 2)) - .006, .030 + .010 * np.cos(x * 28)) for x in np.linspace(-.098, .098, 23)]; s.chain(P, .0066, .002); [s.ell(p + V(0, -.004, .016), (.0045,) * 3, .001) for p in P[1::3]]
    s.chain([V(.045, -.09, .115), V(.055, -.065, .135), V(.05, -.03, .155)], [.001, .004, .001], .002, True); s.rough((45, .0014, 3), (230, .0007, 5), band=.006); return s
def cap_pointed(h=.0021):
    s = Clay((-.19, -.24, -.02), (.19, .26, .36), h); s.chain([V(0, .008, .05), V(.004, .018, .16), V(.014, .042, .25), V(.030, .085, .315)], [.137, .098, .046, .012], .05); s.box((0, 0, -.06), (.3, .3, .105), 0, 0, True); s.ell((0, .010, .03), (.100, .120, .108), 0, True)
    def f(P): x, y, z = P[..., 0], P[..., 1] - .018, P[..., 2]; a = np.arctan2(y, x); q = np.hypot(x, y / 1.12); up_ = .048 + .040 * np.clip(np.sin(a), 0, 1) - .012 * np.clip(-np.sin(a), 0, 1); t = np.clip((z - .038) / up_, 0, 1); return np.maximum(np.abs(q - .130 - .036 * t ** .8 - .004 * np.sin(a * 7)) - .0055, np.maximum(.038 - z, z - .038 - up_)) * .8
    s.fn((-.17, -.17, .03), (.17, .21, .14), f, .006); [s.chain([V(np.cos(a) * .12, .018 + np.sin(a) * .13, .06), V(np.cos(a) * .07, .024 + np.sin(a) * .07, .17)], [.001, .004], .008, True) for a in np.arange(9) / 9 * 6.28]
    s.chain([V(.10, .03, .09), V(.15, .08, .16), V(.17, .16, .22), V(.15, .235, .25)], [.004, .013, .012, .003], .003); s.rough((30, .004, 2), (150, .0012, 4), band=.012); s.far = tubes([([V(0, .01, .03), V(.004, .018, .16), V(.014, .042, .25), V(.030, .085, .315)], [.128, .088, .042, .010], 8), ([V(0, .01, .028), V(0, .01, .052)], [.150, .160], 10)]); return s

def hood(J, mat='cloth', relief=None, mantle=1., seed=3, wide=1., opening=1., tip=0., n=(520, 420), drop=1.):
    """Hood or mail coif with a shoulder cape; follows head and chest. Returns arguments for Fig.sheet."""
    H, hr, C, cc = J['head'], J['HR'], J['C'], J['chest']
    def fn(U, W):
        a = U * 2 * np.pi; cs, sn = np.cos(a), np.sin(a); r = ip(W, 0, 0, .06, .040, .16, .087, .30, .120, .44, .119, .56, .098, .64, .100, .74, .17, .86, .255, 1, .285); z = ip(W, 0, .166, .06, .162, .16, .130, .30, .055, .44, -.030, .56, -.105, .64, -.145, .74, -.172, .86, -.215, 1, -.215 - .11 * mantle)
        r = soften(np.stack([r, z], -1), 8, True); r, z = r[..., 0] * (1 + (wide - 1) * smooth(.80, .62, W)), r[..., 1]; m = smooth(.58, .76, W); fold = m * (.010 * np.sin(a * 7 + 2 * W) + .006 * np.sin(a * 13 + 1.7)) * (relief is None) + (1 - m) * (.0055 * (2 * np.abs(np.cos(a * 3.5 + W * 9 + 1.5 * np.sin(W * 14))) - 1) * smooth(.03, .2, W) + .004 * np.sin(W * 34 + 2 * cs)) * (relief is None)
        g_ = smooth(0, .22, W); hx = cs * (r * .95 + fold); hy = .020 + sn * (r * 1.12 + fold) + tip * ((1 - g_) * .6 + g_ * np.clip(sn, 0, 1)) * smooth(.4, .1, W); P = np.stack([hx, hy, z + tip * .5 * ((1 - g_) * .6 + g_ * np.clip(sn, 0, 1)) * smooth(.3, .1, W)], -1); A = P @ np.asarray(hr).T + H; B = np.stack([cs * (r * 1.06 + fold), .022 + sn * (r * .79 + fold), z * drop + .390], -1) @ np.asarray(C).T + cc; m2 = smooth(.50, .72, W)[..., None]; Q = A * (1 - m2) + B * m2; return Q[..., 0], Q[..., 1], Q[..., 2]
    F = soften(grid(fn, *n, closed=True), 4, True); U, W = np.meshgrid(np.arange(n[0]) / n[0], np.linspace(0, 1, n[1]), indexing='ij'); da = ((U - .75 + .5) % 1 - .5) * 2 * np.pi; e = np.hypot(da / (.92 * opening), (W - .405) / (.205 * opening)); S = arclen(F, 0); V_ = arclen(F, 1); hem = V_[:, -1:] - V_; al = S[:, -1:] * 0 + S[:, -40][:, None]
    tr = torn(al[:, 0], seed, .035 if relief is None else .012)[:, None]; h = relief(S, V_) if relief is not None else weave(F); rim = cord((e - 1.10) * .10, .0062); h = np.where(e < 1.17, rim, h) if relief is None else h + rim * .8; return dict(F=F, h=h, mat=mat, closed=True, thick=.005, cut=(e > 1) & (hem > tr), side=-1, tone=relief is not None, pole=True)
def strap(P, up_, w=.022, mat='leather', studs=0):
    """Band along the points P; up_ = direction across the band for every point."""
    P = np.asarray(P, float); t = np.linspace(0, len(P) - 1, 160); I = np.arange(len(P)); Q = soften(np.stack([np.interp(t, I, P[:, k]) for k in range(3)], -1)[:, None], 40)[:, 0]; N = np.stack([np.interp(t, I, np.asarray(up_, float)[:, k]) for k in range(3)], -1); N /= np.linalg.norm(N, axis=1, keepdims=True); v = np.linspace(-.5, .5, 26); F = Q[:, None] + N[:, None] * (v * w)[None, :, None]; d = (.5 - np.abs(v)) * w; al = arclen(F, 0)
    h = np.broadcast_to(cord(d - .003, .0022)[None], F.shape[:2]) * .6 + (np.sqrt(np.maximum(0, 1 - ((((al / .03) % 1 - .5) * .03) ** 2 + (v[None] * w) ** 2) / .0042 ** 2)) * .0035 if studs else 0); return dict(F=F, h=h, mat=mat, thick=.004)

def bow(H=1.30, draw=.36, h=.0021):
    y = lambda t: .02 + .20 * np.abs(t) ** 1.7 - .10 * smooth(.80, 1.0, np.abs(t)); T = np.linspace(-1, 1, 61); s = Clay((-.035, -.06, -H / 2 - .03), (.035, .20, H / 2 + .03), h); s.chain([V(0, y(t), t * H / 2 * (1 - .03 * t * t)) for t in T], [.0145 - .0075 * abs(t) ** 1.3 for t in T], .003)
    [s.chain([V(np.cos(a) * .0155, .02 + np.sin(a) * .0155, z + a * .0008) for a in np.arange(0, 38, .5)], .0024, .001) for z in (-.05, .035)]; [s.ell((0, y(t) - .002, t * H / 2 * (1 - .03 * t * t)), (.011,) * 3, .003) for t in (-.99, -.55, .55, .99)]; s.rough((60, .0015, 4), (220, .0006, 5), band=.005); t = np.linspace(-1, 1, 9); s.far = tubes([([V(0, y(q), q * H / 2 * (1 - .03 * q * q)) for q in t], [.018 - .008 * abs(q) for q in t], 3)]); return s, V(0, y(1), H / 2 * .97), V(0, y(1), -H / 2 * .97)
def wire(pts, r=.0036, h=.0018): P = np.array(pts); s = Clay(P.min(0) - .02, P.max(0) + .02, h); s.chain([V(*p) for p in P], r); return s
def arrow(L=.72, h=.0016, head='spitz'):
    s = Clay((-.03, -.03, -.03), (.03, .03, L + .06), h); s.cap((0, 0, 0), (0, 0, L), .0052, .0050)
    def tip(P): z = P[..., 2] - L; t = np.clip(z / .055, 0, 1); return np.maximum((np.abs(P[..., 0]) / (.017 * (1 - t) + 1e-3) + np.abs(P[..., 1]) / .006 - 1) * .005, np.maximum(-z, z - .055))
    s.fn((-.02, -.01, L), (.02, .01, L + .055), tip); [s.box((np.cos(a) * .010, np.sin(a) * .010, .055), (.010, .0010, .040), .0008, 0, False, rot(0, 0, np.degrees(a))) for a in (.5, 2.6, 4.7)]; return s
def quiver(n=7, h=.0022, seed=3):
    s = Clay((-.085, -.085, -.30), (.085, .085, .26), h); s.cap((0, 0, -.25), (0, 0, .10), .042, .056); s.box((0, 0, .17), (.1, .1, .055), 0, 0, True); s.cap((0, 0, 0), (0, 0, .2), .046, .046, 0, True); [s.ring((0, 0, z), r, r, .0062, .002) for z, r in ((.112, .055), (.02, .054), (-.20, .046))]; g = np.random.default_rng(seed)
    for i in range(n):
        a = i * 2.4; q = .034 * np.sqrt((i + .5) / n); x, y = np.cos(a) * q, np.sin(a) * q; z = .175 + g.random() * .05; s.cap((x, y, .0), (x * 1.3, y * 1.3, z), .0048); [s.box((x * 1.25 + np.cos(b) * .009, y * 1.25 + np.sin(b) * .009, z - .032), (.0095, .0012, .027), .001, 0, False, rot(0, 0, np.degrees(b))) for b in (a, a + 2.1, a + 4.2)]
    s.rough((60, .0018, 3), (220, .0007, 4), band=.006); return s
def pouch(h=.0019):
    s = Clay((-.10, -.075, -.13), (.10, .075, .08), h); s.ell((0, 0, -.035), (.072, .044, .070), .01); s.ell((0, 0, .02), (.050, .030, .030), .03); s.box((0, -.036, .004), (.050, .010, .034), .008, .006, False, rot(-14)); s.ell((0, -.052, -.028), (.009,) * 3, .002); s.chain([V(np.cos(a) * .062, np.sin(a) * .036, .028) for a in np.linspace(0, 6.28, 31)], .0045, .002)
    [s.chain([V(x, -.040, .0), V(x * 1.5, -.046, -.06), V(x * 1.1, -.03, -.095)], [.001, .0035, .001], .01, True) for x in (-.03, .032)]; s.rough((40, .003, 2), (220, .0007, 4), band=.01); return s
def crossbow(h=.0021):
    """Points along +z (bolt), hand at the trigger; up = -y."""
    s = Clay((-.34, -.075, -.24), (.34, .10, .50), h); s.box((0, 0, .08), (.016, .020, .30), .006); s.box((0, .012, -.17), (.018, .030, .055), .008, .02); s.bone((0, .030, -.05), (0, .033, .36), .0125, knob=1.5); [s.ring((0, 0, 0), .001, .001, .0002) for _ in ()]
    for z in (.10, .20, .30, .36): s.chain([V(np.cos(a) * .026, .010 + np.sin(a) * .036, z + a * .0016) for a in np.linspace(0, 12.6, 50)], .0034, .001)
    for x in S2: P = [V(x * t * .30, -.004 + .010 * t, .37 - .16 * t ** 1.8) for t in np.linspace(0, 1, 15)]; s.chain(P, np.interp(np.arange(15), [0, 3, 14], [.018, .0165, .0075]), .004); s.ell(P[-1], (.0125,) * 3, .003); s.chain([P[-1], V(0, -.024, -.01)], .0034); [s.cap(P[i], P[i] + V(0, -.012, -.004), .004, .002, .003) for i in (4, 7, 10)]
    s.chain([V(np.cos(a) * .034, 0, .425 + np.sin(a) * .036) for a in np.linspace(0, 6.28, 33)], .0058, .002); s.cap((0, -.030, -.01), (0, -.030, .40), .0052, .0050); s.box((0, -.030, .41), (.007, .004, .018), .001); s.ell((0, -.022, -.018), (.014, .012, .014), .003); s.chain([V(0, .02, -.02), V(0, .055, -.05), V(0, .065, -.13)], .0050, .002); s.rough((70, .0012, 3), (240, .0006, 5), band=.005)
    s.far = tubes([([V(0, .004, -.22), V(0, 0, .38)], [.034, .024], 4)] + [([V(x * t * .30, -.004 + .010 * t, .37 - .16 * t ** 1.8) for t in (0, .5, 1)], [.022, .018, .012], 3) for x in S2] + [([V(x * .30, .006, .21), V(0, -.024, -.01)], .005, 3) for x in S2] + [([V(np.cos(a) * .034, 0, .425 + np.sin(a) * .036) for a in np.linspace(0, 6.28, 6)], .008, 3)]); return s
def drum(r=.115, H=.17, h=.0021):
    s = Clay((-r - .03, -r - .03, -H / 2 - .02), (r + .03, r + .03, H / 2 + .02), h); f = lambda P: np.maximum(np.hypot(P[..., 0], P[..., 1]) - r, np.abs(P[..., 2]) - H / 2); s.fn((-r, -r, -H / 2), (r, r, H / 2), f); s.fn((-r, -r, H / 2 - .004), (r, r, H / 2 + .02), lambda P: np.maximum(np.hypot(P[..., 0], P[..., 1]) - r * .95, H / 2 - .004 - P[..., 2]), 0, True)
    for z in (H / 2 - .008, -H / 2 + .008): s.ring((0, 0, z), r + .002, r + .002, .0085, .002, squash=1.3)
    n = 10; P = [V(np.cos(i / n * np.pi) * (r + .007), np.sin(i / n * np.pi) * (r + .007), (H / 2 - .012) * (-1) ** i) for i in range(2 * n + 1)]; [s.chain([P[i] + (P[i + 1] - P[i]) * t + V(P[i][0] + P[i + 1][0], P[i][1] + P[i + 1][1], 0) * .030 * t * (1 - t) * 2 for t in np.linspace(0, 1, 6)], .0042, .001) for i in range(2 * n)]
    s.rough((60, .0012, 3), (240, .0006, 4), band=.005); return s
