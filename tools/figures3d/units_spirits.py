"""Floating and shapeless beings: ghosts, wisps, spirits of bog and sea, angels. They have no feet; their joints say what sways."""
import numpy as np
from kit import *
from gear import *
from wear import *
from relics import *
from things import *
from flesh import *
from units_living import cowl, belt
from units_beasts import wing, blade, wing_far
D = lambda *a: np.array(a, float) / np.linalg.norm(a)
WATER = (.46, .97, .10, (.95, .98, 1)); FOAM = (.80, 1., .30, (.98, .99, 1)); MUD = (.33, .66, .05, (1, .97, .91)); FIRE = (.78, 1., .22, (1, .97, .88))
STANDING = ((-.10, .02, -8), (.10, -.04, 8))

def flames(pts, L=.22, r=.030, seed=3, lean=(0, .25, 1), h=.0030, k=.02, n=1):
    """Tongues of fire rising from the points."""
    g = np.random.default_rng(seed); W = []
    for p in pts:
        for _ in range(n):
            l = L * g.uniform(.6, 1.25); d = V(*lean) + V(*(g.normal(size=3) * .22)); d /= np.linalg.norm(d); sd = np.cross(d, V(*g.normal(size=3))); sd /= np.linalg.norm(sd); t = np.linspace(0, 1, 9); P = V(*p) + d * (t * l)[:, None] + sd * (np.sin(t * 5.2) * l * .13)[:, None]; W.append((P, r * g.uniform(.7, 1.15) * np.interp(t, [0, .25, .6, 1], [.9, 1, .46, .03])))
    A = np.concatenate([P for P, _ in W]); s = Clay(A.min(0) - r * 1.6, A.max(0) + r * 1.6, h); [s.chain(P, q, k) for P, q in W]; s.far = tubes([(P[[0, 3, 8]], q[[0, 2, 8]] * 1.2, 3) for P, q in W[::max(1, len(W) // 22)]]); return s
def wisps(c, r, z0, z1, n=9, seed=4, w=.022, h=.0032):
    """Torn threads of mist hanging down from a circle."""
    g = np.random.default_rng(seed); W = []
    for i in range(n):
        a = i * 6.283 / n + g.uniform(-.2, .2); q = r * g.uniform(.6, 1.1); t = np.linspace(0, 1, 10); l = (z0 - z1) * g.uniform(.6, 1.); tw = a + t * g.uniform(-1.4, 1.4); W.append((np.stack([c[0] + np.cos(tw) * q * (1 - .55 * t), c[1] + np.sin(tw) * q * (1 - .55 * t) + .10 * t * t, z0 - t * l], -1), w * g.uniform(.7, 1.3) * np.interp(t, [0, .3, 1], [.9, 1, .08])))
    A = np.concatenate([P for P, _ in W]); s = Clay(A.min(0) - w * 2, A.max(0) + w * 2, h); [s.chain(P, q, .015) for P, q in W]; s.far = tubes([(P[[0, 4, 9]], q[[0, 3, 9]] * 1.2, 3) for P, q in W]); return s

def geist():
    f = Fig('geist'); J = person(f, (dict(open=.35, at=(-.24, -.52, 1.36), dir=(.0, -1, .15), palm=(.2, 0, -1)), dict(open=.35, at=(.26, -.48, 1.27), dir=(.05, -1, -.05), palm=(-.2, 0, -1))), STANDING, chest=(0, -.02, 1.235), chest_r=(10, 0, 0), head_at=(0, -.08, 1.555), head_r=(-10, 0, 5), elbows=((-1, .2, -.6), (1, .2, -.6)), face=dict(age=.7, gaunt=1.1, mouth=1.5, nose=.7, dead=.5, seed=81), skin='light', bare='a', k=.72, body=dict(lean=1.), claw=.015)
    f.sheet('Gugel', **hood(J, 'light', seed=81, wide=1.12, opening=1.15), tris=5.); f.sheet('Robe', **garment(J, 'light', .66, None, 1., .8, seed=81, tear=.42, fold=1.5, n=(760, 760)), tris=8.); [f.sheet('Aermel' + s, **sleeve(J, s, 'light', 1.75, (.082, .078, .078, .086, .100), drop=.24, seed=81 + i, tear=.14), tris=3.) for i, s in enumerate('RL')]
    f.clay('Nebelfaden', wisps((0, .02), .17, .50, .0, 15, 81, .034), 'light', 2.6); return f.scale(1.05)

def imp_face(s, c, r, k=1.):
    """Sly face in a ball, looks towards -y."""
    q = lambda x, y, z: V(*c) + V(x, y, z) * r
    for x in S2: s.ell(q(x * .36, -.88, .20), (r * .20, r * .22, r * .13), r * .03, True, rot(0, x * 24, 0)); s.ell(q(x * .34, -.78, .19), (r * .085,) * 3, r * .01); s.chain([q(x * .10, -.99, .24), q(x * .36, -.95, .46), q(x * .66, -.78, .54)], r * .070, r * .05)
    s.chain([q(-.50, -.80, -.16), q(-.25, -.93, -.36), q(.08, -.96, -.42), q(.36, -.87, -.34), q(.60, -.74, -.04)], [r * .03, r * .085, r * .10, r * .085, r * .03], r * .02, True); [s.cap(q(x, -.97, -.29 - .1 * (1 - abs(x))), q(x + .01, -.93, -.45), r * .035, r * .008) for x in (-.24, -.06, .12, .30)]; s.chain([q(0, -.95, .20), q(0, -1.10, -.02)], [r * .06, r * .09], r * .06)
def irrlicht():
    f = Fig('irrlicht'); c = V(0, 0, .86); r = .215; s = Clay((-.34, -.34, .50), (.34, .34, 1.22), .0032); s.ell(c, (r, r * .96, r * 1.04)); s.rough((9, .018, 3), band=.05); imp_face(s, c, r); g = np.random.default_rng(82); s.far = star(np.array([c + V(np.sin(a) * np.cos(b), np.sin(a) * np.sin(b), np.cos(a)) * r for a in np.linspace(.1, 3.1, 20) for b in np.linspace(0, 6.2, 24)])); f.clay('Leib', s, FIRE, 6.)
    P = [c + V(np.cos(a) * r * .80, .05 + np.sin(a) * r * .75, r * (.35 + .4 * ((i * 7) % 3) / 2)) for i, a in enumerate(np.linspace(-.5, 3.64, 15))] + [c + V(x, y, r * .72) for x in (-.10, 0, .10) for y in (-.06, .04, .13)]; f.clay('Flammen', flames(P, .42, .056, 82, (0, .30, 1), .0034, .03, 2), FIRE, 5.); t = np.linspace(0, 1, 26); T = np.stack([.10 * np.sin(t * 7) * t, .06 + .42 * t + .05 * np.sin(t * 9), .80 - .64 * t + .10 * np.sin(t * 6) * t], -1); k = Clay(T.min(0) - .15, T.max(0) + .15, .0036); R = np.interp(t, [0, .3, 1], [.150, .092, .004]); k.chain(T, R, .03)
    for i in range(3, 24, 2): x = -1 if i % 4 == 1 else 1; e = T[i] + V(x * R[i] * 1.5, .10, -.02 + .05 * (i % 3)); k.chain([T[i], (T[i] + e) / 2 + V(x * R[i] * .4, 0, -.02), e], [R[i] * .7, R[i] * .40, .003], .03)
    k.far = tubes([(T[::4], R[::4] * 1.1, 5)]); f.clay('Schweif', k, FIRE, 4.); f.J = dict(leib=c, schweif=V(0, .10, .80)); return f

def totenlicht():
    f = Fig('totenlicht'); c = V(0, -.01, .72); K = 1.75; from parts import skull_clay; P = canon('schaedel_3_70', lambda: skull_clay(.115, .7, 3)); f.put('Haupt', P, 'bone', rot(-6), .0131 * K, c, 8., far=star(P[0])); w = Clay((-.20, -.21, .70), (.20, .27, 1.10), .0026); top = c[2] + .062 * K + .115; g = np.random.default_rng(83)
    z = c[2] + .11 * K; w.cap((0, .02, z - .05), (0, .02, z + .10), .050, .044, .004); w.ell((0, .02, z + .105), (.034, .034, .014), .006, True); w.ell((0, .02, z - .015), (.085, .095, .030), .03); w.cap((0, .02, z + .09), (.003, .02, z + .13), .0045)
    m = V(0, .03, .765); Q = (P[0] * .0131 * K) @ rot(-6).T + c - m; N = np.linalg.norm(Q, axis=1); U = Q / N[:, None]
    def on(th, a): u = V(np.sin(th) * np.cos(a), np.sin(th) * np.sin(a), np.cos(th)); return m + u * (N[U @ u > .992].max() + .004)
    for i in range(13): a = i * .483 + g.uniform(-.1, .1); l = g.uniform(.04, .15); q = V(np.cos(a), np.sin(a), 0); w.chain([on(th, a) for th in np.linspace(.15, .45 + l * 5.5, 9)], [.016, .016, .015, .014, .013, .012, .012, .014, .020], .010)
    w.far = tubes([([V(0, .02, z - .05), V(0, .02, z), V(0, .02, z + .10)], [.10, .07, .045], 6)]); f.clay('Kerze', w, 'light', 3.); f.clay('Flammen', flames([V(0, .02, z + .13)], .17, .030, 5, (0, .05, 1), .0022), FIRE, 1.4)
    e = Clay((-.10, -.20, .66), (.10, .02, .84), .0024); [e.ell((x * .0305 * K, -.052 * K, c[2] + .012 * K), (.030, .030, .028)) for x in S2]; f.clay('Augen', e, (.98, 1., .9, (1, .98, .9)), 1.); f.clay('Nebelfaden', wisps((0, .02), .085, .66, .06, 12, 83, .026), 'light', 4.); f.J = dict(leib=c, haupt=c); return f.scale(1.35)

def reeds(pts, L=.34, seed=4, h=.0026):
    g = np.random.default_rng(seed); W = []
    for p in pts:
        for _ in range(3): d = V(g.normal() * .30, g.normal() * .25 + .1, 1); d /= np.linalg.norm(d); l = L * g.uniform(.5, 1.2); p = V(*p); W.append((np.array([p - d * .03, p + d * l * .5, p + d * l + V(g.normal() * .06, .05, -.03)]), np.array([.0085, .0075, .0015]), g.random() < .35))
    A = np.concatenate([P for P, _, _ in W]); s = Clay(A.min(0) - .04, A.max(0) + .04, h); [s.chain(P, r, .002) for P, r, _ in W]; [s.cap(P[1] * .5 + P[2] * .5, P[2], .017, .015, .003) for P, _, c in W if c]; s.far = tubes([(P, r * 1.3, 3) for P, r, _ in W[::2]]); return s
def moorgeist():
    f = Fig('moorgeist'); g = np.random.default_rng(84); J = dict(hip=V(0, .02, .62), chest=V(0, 0, 1.18), C=np.eye(3), H=np.eye(3), HR=rot(4), head=V(0, -.17, 1.62)); A = dict(R=[(-.36, .0, 1.42), (-.62, -.10, 1.05), (-.66, -.42, .78)], L=[(.36, .0, 1.42), (.60, -.02, 1.02), (.56, -.24, .66)])
    s = Clay((-.72, -.62, -.01), (.72, .66, 1.70), .0062); s.ell((0, .04, .02), (.60, .52, .26)); s.ell((0, .03, .28), (.40, .34, .36), .16); s.ell((0, .02, .78), (.29, .23, .34), .16); s.ell((0, .02, 1.22), (.39, .27, .32), .14); s.ell((0, .06, 1.44), (.30, .22, .18), .10); s.box((0, 0, -.2), (2, 2, .2), 0, 0, True)
    for i in range(26): a = g.random() * 6.28; z = g.uniform(.35, 1.45); r = np.interp(z, [.3, .8, 1.2, 1.5], [.40, .28, .37, .28]); p = V(np.cos(a) * r, .02 + np.sin(a) * r * .72, z); s.chain([p, p + V(np.cos(a) * .03, np.sin(a) * .03, -.10), p + V(np.cos(a) * .035, np.sin(a) * .03, -g.uniform(.16, .30))], [.045, .036, .012], .04)
    for i in range(16): a = i * .4 + 3.4; P = [V(np.cos(a + t * 1.6) * np.interp(t, [0, 1], [.40, .62]), .03 + np.sin(a + t * 1.6) * np.interp(t, [0, 1], [.34, .54]), .34 - .30 * t + .05 * np.sin(t * 7 + i)) for t in np.linspace(0, 1, 9)]; s.chain(P, np.linspace(.026, .010, 9), .010)
    for i in range(9): P = [V(np.sin(b := -1.1 + i * .28 + t * .5) * .39, -.27 * np.cos(b) + .01, 1.42 - .75 * t) * V(1 - .2 * t, 1 - .15 * t, 1) for t in np.linspace(0, 1, 8)]; s.chain(P, np.linspace(.020, .010, 8), .008)
    s.rough((14, .016, 3), (60, .006, 4), (190, .002, 5), band=.05); s.far = tubes([([V(0, .03, 0), V(0, .03, .22), V(0, .02, .7), V(0, .02, 1.2), V(0, .05, 1.55)], [.60, .46, .28, .37, .18], 8)]); f.clay('Rumpf', s, MUD, 11.)
    k = Clay((-.24, -.46, 1.36), (.24, .12, 1.92), .0040); k.ell((0, -.15, 1.63), (.150, .165, .175)); k.ell((0, -.20, 1.50), (.115, .12, .09), .05); k.chain([V(0, .02, 1.48), V(0, -.10, 1.56)], .13, .06); [k.ell((x * .066, -.300, 1.655), (.044, .060, .040), .012, True) for x in S2]; k.ell((0, -.315, 1.515), (.062, .070, .048), .012, True); k.chain([V(-.13, -.27, 1.70), V(0, -.31, 1.715), V(.13, -.27, 1.70)], .030, .03); [k.chain([V(x, -.31, 1.545), V(x * 1.05, -.315, 1.50), V(x, -.30, 1.455)], [.009, .010, .006], .008) for x in (-.03, .005, .038)]; [k.chain([V(x * .5, -.27, 1.46), V(x * .6, -.28, 1.40), V(x * .6, -.27, 1.35 + abs(x))], [.030, .022, .005], .02) for x in (-.12, -.04, .05, .13)]; k.rough((20, .010, 3), (80, .004, 4), band=.03); k.far = tubes([([V(0, -.02, 1.45), V(0, -.15, 1.55), V(0, -.15, 1.70), V(0, -.14, 1.80)], [.12, .16, .165, .07], 7)]); f.clay('Kopf', k, MUD, 5.)
    for n, x in (('R', -1), ('L', 1)):
        a, b, c = (V(*p) for p in A[n]); J['shoulder' + n], J['elbow' + n], J['wrist' + n], J['hand' + n] = a, b, c, c + D(*(c - b)) * .10; J['leg' + n], J['knee' + n], J['ankle' + n] = V(x * .1, .02, .60), V(x * .1, 0, .35), V(x * .1, .02, .07)
        for nm, p, q, r0, r1 in (('Oberarm', a, b, .145, .095), ('Unterarm', b, c, .105, .080)):
            m = np.minimum(p, q) - .30, np.maximum(p, q) + .20; u = Clay(*m, .0048); u.chain([p, (p + q) / 2 + V(x * .02, 0, .01), q], [r0, (r0 + r1) / 2, r1], .04); [u.chain([(z := p + (q - p) * t + V(0, 0, -r1 * .6)), z + V(0, 0, -.07), z + V(0, 0, -g.uniform(.12, .22))], [.040, .028, .005], .04) for t in (.15, .4, .65, .9)]; [u.chain([p + (q - p) * t + np.cross(D(*(q - p)), D(np.sin(t * 7 + i), np.cos(t * 7 + i), .2)) * np.interp(t, [0, 1], [r0, r1]) for t in np.linspace(.05, .95, 10)], .013, .008) for i in range(4)]; u.rough((18, .012, 3), (70, .004, 4), band=.03); u.far = tubes([([p, q], [r0, r1], 5)]); f.clay(nm + n, u, MUD, 2.4)
        d = D(*(c - b)); sd = D(*np.cross(d, (0, 0, 1))); up = np.cross(sd, d); h_ = Clay(c - .34, c + .30, .0044); h_.ell(c + d * .06, (.095, .095, .070), .02); T = []
        for i, o in enumerate((-.075, -.028, .028, .075)): p = c + d * .10 + sd * o; P = [p, p + d * .10 + sd * o * .4 + up * .02, p + d * .17 + sd * o * .6 - up * .05, p + d * .19 + sd * o * .6 - up * .13]; h_.chain(P, [.034, .028, .022, .005], .015); T.append((P, [.034, .028, .022, .005], 3))
        h_.chain([c + d * .02 - sd * x * .07, c + d * .09 - sd * x * .15 - up * .03, c + d * .14 - sd * x * .16 - up * .09], [.032, .026, .005], .02); h_.rough((25, .008, 3), (90, .003, 4), band=.02); h_.far = tubes([([c, c + d * .12], [.085, .075], 4), *T]); f.clay('Hand' + n, h_, MUD, 2.4)
    f.clay('Schilf', reeds([(x, y, z) for x, y, z in ((-.26, .10, 1.50), (-.14, .20, 1.56), (.02, .22, 1.56), (.18, .18, 1.54), (.28, .06, 1.48), (-.06, -.10, 1.78), (.06, -.12, 1.78))], .30, 84), 'fur', 3.); f.clay('Schilfgras', reeds([(np.cos(a) * .50, .03 + np.sin(a) * .42, .13) for a in np.arange(9) * .7], .34, 85), 'fur', 2.6); f.J = J; return f.scale(1.22)

def wave(seed=86, h=.0072):
    """Breaking wave as lower body, crest curls to the front."""
    s = Clay((-.80, -.86, -.01), (.80, .74, 1.12), h); g = np.random.default_rng(seed); s.ell((0, .06, .0), (.66, .58, .34)); s.ell((0, .08, .42), (.40, .36, .46), .16); s.ell((0, .03, .86), (.27, .22, .26), .12); s.box((0, 0, -.2), (2, 2, .2), 0, 0, True)
    for i in range(20): a = i * 6.283 / 20; P = [V(np.cos(a + t * .9) * r, .06 + np.sin(a + t * .9) * r * .88, z) for t, r, z in ((0, .62, .06), (.4, .50, .28), (.8, .40, .55), (1.2, .30, .82), (1.5, .24, 1.02))]; s.chain(P, [.055, .048, .040, .032, .012], .035)
    for i, a in enumerate(np.linspace(-2.75, -.39, 9)): r = .60 + .05 * np.sin(i * 2.); q = V(np.cos(a), np.sin(a) * .9, 0); s.chain([q * .42 + V(0, .06, .24), q * r * .96 + V(0, .06, .38), q * (r + .14) + V(0, .06, .40), q * (r + .20) + V(0, .06, .31), q * (r + .15) + V(0, .06, .23)], [.12, .095, .070, .045, .012], .05)
    s.rough((10, .018, 3), (40, .007, 4), band=.05); s.far = tubes([([V(0, .05, 0), V(0, .04, .30), V(0, .07, .42), V(0, .06, .72), V(0, .03, 1.0)], [.64, .66, .46, .33, .24], 9)]); return s
def foam(pts, r=.035, n=5, seed=4, h=.0038):
    g = np.random.default_rng(seed); W = [(V(*p) + g.normal(size=3) * r * .9, r * g.uniform(.45, 1.15)) for p in pts for _ in range(n)]; A = np.array([p for p, _ in W]); s = Clay(A.min(0) - r * 2, A.max(0) + r * 2, h); [s.ell(p, (q,) * 3, r * .25) for p, q in W]; s.far = tubes([([V(*p) - V(0, 0, r), V(*p) + V(0, 0, r)], r * 1.2, 4) for p in pts[::2]]); return s
def blanker_hans():
    f = Fig('blanker_hans'); J = person(f, (dict(at=(-.40, -.20, 1.98), axis=D(.1, -.3, 1), back=(.2, .5, -1)), dict(open=.5, at=(.46, -.34, 1.10), dir=(.2, -.9, -.2), palm=(-.3, -.1, -1))), STANDING, chest=(0, 0, 1.235), chest_r=(6, 0, -8), head_at=(0, -.06, 1.60), head_r=(4, 0, 6), elbows=((-1, .2, -.2), (1, .4, -.5)), face=dict(age=.9, gaunt=.3, mouth=1.1, brow=1.7, nose=1.2, seed=86), body=dict(neck=0), k=1.32, skin=WATER, bare='at', hand_k=1.45)
    f.clay('Welle', wave(), WATER, 11.); C, c = J['C'], J['chest']; f.clay('Gischt', foam([(np.cos(a) * r, .06 + np.sin(a) * r * .9, z) for a in np.linspace(-2.8, -.34, 17) for r, z in ((.74, .40), (.80, .32))] + [(np.cos(a) * .62, .06 + np.sin(a) * .54, .10) for a in np.linspace(0, 3.1, 10)], .040, 4, 86), FOAM, 5.); on_head(f, J, 'Haar', scalp('lang', .34, seed=86), FOAM, 5., 1.03); on_head(f, J, 'Bart', beard(.36, 1.7, True, seed=86), FOAM, 5.); on_head(f, J, 'Krone', driftwood(), 'wood', 3.)
    f.sheet('Tang', **strap_of_weed(J), tris=2.); return f.scale(1.52)
def strap_of_weed(J, n=(130, 420)):
    C, c = J['C'], J['chest']
    def fn(U, W): t = -.4 + W * 3.5; u = (U * 2 - 1) * .055; z = .20 - .15 * t - .0; a = -np.pi / 2 - .9 + t; x = np.cos(a) * .262; y = np.sin(a) * .215 + .01; return x, y, .12 - .20 * np.cos(t * .9) + u + .012 * np.sin(t * 9)
    F = soften(grid(fn, *n), 5) @ np.asarray(C).T + c; S, D_ = arclen(F, 0), arclen(F, 1); e = np.minimum(S, S[-1:] - S); return dict(F=F, h=weave(F) + moss(S, D_), mat='fur', thick=.006, side=-1, cut=e > torn(D_[5], 86, .035)[None])
def driftwood(h=.0024):
    s = Clay((-.19, -.20, .02), (.19, .24, .34), h); g = np.random.default_rng(87); T = []; s.chain([V(np.cos(a) * .104, .018 + np.sin(a) * .124, .078 + .008 * np.sin(a * 3)) for a in np.linspace(0, 6.283, 33)], .017, .006); s.chain([V(np.cos(a) * .108, .018 + np.sin(a) * .128, .095 + .012 * np.sin(a * 4 + 1)) for a in np.linspace(0, 6.283, 33)], .010, .004)
    for i, a in enumerate(np.arange(9) * .698 - .3): q = V(np.cos(a), np.sin(a), 0); p = q * V(.106, .126, 0) + V(0, .018, .08); l = g.uniform(.10, .20); m = p + q * .02 + V(0, 0, l * .55) + g.normal(size=3) * .010; e = p + q * .045 + V(0, 0, l); s.chain([p, m, e], [.016, .012, .004], .006); T.append(([p, e], [.017, .004], 3)); s.chain([m, m + V(*(g.normal(size=3) * .03)) + V(0, 0, .03)], [.009, .003], .004)
    s.rough((70, .003, 3), (200, .001, 4), band=.008); s.far = tubes([([V(0, .018, .06), V(0, .018, .11)], [.118, .122], 8), *T]); return s

# ---- angels ----------------------------------------------------------------------------------------------------------------------------
def wing_put(f, name, at, X, Y, span=.92, mat='light', tris=4.5):
    """Feathered wing: X from the shoulder to the tip, Y where the feathers point; for the left side, the right one is mirrored."""
    X = V(*X) / np.linalg.norm(X); Y = V(*Y); Y = Y - X * (X @ Y); Y /= np.linalg.norm(Y); R = np.stack([X, Y, np.cross(X, Y)], 1)
    for x, s in ((-1, 'R'), (1, 'L')): M = np.diag([x, 1, 1]).astype(np.float32); f.put(name + s, canon('rabenfluegel', lambda: wing(.92, 3)), mat, M @ R, span / .92, V(*at) * V(x, 1, 1), tris, far=wing_far('raven'), mid=wing_far('raven_mitte')); f.J[('fluegel' if name == 'Fluegel' else name.lower()) + s] = V(*at) * V(x, 1, 1)
def beast_face(kind, h=.0026):
    """Head of lion, ox or eagle, looks towards -y; middle at 0."""
    s = Clay((-.17, -.21, -.17), (.17, .13, .19), h)
    if kind == 'loewe':
        g = np.random.default_rng(3); s.ell((0, 0, .0), (.080, .090, .085)); s.ell((0, -.085, -.022), (.044, .055, .040), .03); s.ell((0, -.140, -.005), (.018, .010, .012), .006); s.chain([V(-.03, -.13, -.045), V(0, -.142, -.038), V(.03, -.13, -.045)], .005, .003, True); [s.ell((x * .036, -.082, .026), (.012, .012, .009), .003, True) for x in S2]; [s.ell((x * .062, .0, .080), (.020, .012, .022), .01) for x in S2]
        for a in np.arange(30) * .2094: q = V(np.sin(a), 0, np.cos(a)); s.chain([q * .075 + V(0, -.02, 0), q * .115 + V(0, .015, 0), q * g.uniform(.13, .155) + V(0, .055, -.02)], [.024, .020, .004], .012)
    elif kind == 'ochse':
        s.ell((0, .01, .02), (.078, .085, .080)); s.chain([V(0, -.03, .0), V(0, -.13, -.055)], [.066, .048], .03); s.ell((0, -.155, -.065), (.050, .030, .036), .015); [s.ell((x * .024, -.180, -.058), (.011, .010, .009), .003, True) for x in S2]; [s.ell((x * .062, -.060, .030), (.012, .014, .011), .003, True) for x in S2]; [s.chain([V(x * .055, .01, .080), V(x * .115, -.01, .095), V(x * .145, -.03, .150), V(x * .130, -.045, .180)], [.024, .020, .013, .003], .008) for x in S2]; [s.ell((x * .110, .02, .035), (.040, .012, .020), .01, False, rot(0, x * 15, 0)) for x in S2]
    else:
        s.ell((0, .0, .015), (.066, .085, .070)); s.chain([V(0, -.06, .020), V(0, -.125, .012), V(0, -.158, -.040)], [.036, .028, .003], .015); s.chain([V(0, -.06, -.015), V(0, -.115, -.028)], [.024, .005], .01); [s.ell((x * .046, -.055, .032), (.012, .013, .011), .003, True) for x in S2]; [s.chain([V(x * .018, -.095, .050), V(x * .052, -.050, .056)], .010, .008) for x in S2]; g = np.random.default_rng(4); [s.chain([V(np.sin(a) * .058, .02, .015 + np.cos(a) * .060), V(np.sin(a) * .095, .075, np.cos(a) * .085 - .01)], [.018, .004], .008) for a in np.arange(16) * .3927]
    s.rough((90, .002, 3), (220, .0008, 4), band=.006); s.far = tubes([([V(0, .08, 0), V(0, .0, .01), V(0, -.09, -.01), V(0, -.15, -.03)], [.09, .10, .06, .015], 5)]); return s
def halo_fire(r=.20, seed=3, n=22): return flames([(np.cos(a) * r, .06, np.sin(a) * r) for a in np.arange(n) * 6.283 / n], .15, .022, seed, (0, .1, .7), .0026)
def cherub():
    f = Fig('cherub'); ax = D(-.20, -.10, 1); J = person(f, (dict(at=(-.36, -.30, 1.30), axis=ax, back=(.3, 1, .1)), dict(open=.3, at=(.30, -.42, 1.30), dir=(.2, -.7, .8), palm=(-.2, -.8, .5))), STANDING, head_at=(0, -.02, 1.565), elbows=((-1, .5, -.4), (1, .3, -.6)), face=dict(age=.15, brow=.9, seed=88), bare='')
    f.clay('Schwert', sword(.72, .026, .11, .10, 0, seed=88), 'iron', 2.4, R=(R := frame(ax, (0, 1, 0))), t=J['handR']); f.clay('SchwertFlamme', flames([J['handR'] + R @ V(x * .02, 0, z) for z in np.linspace(.12, .66, 9) for x in S2], .16, .020, 88, (-.1, .1, 1), .0024), FIRE, 3.); on_head(f, J, 'Haar', scalp('locken', .05, seed=88) if False else scalp('kurz', .05, seed=88), 'hair', 2.6); hd = J['head']
    f.clay('Loewe', beast_face('loewe'), 'fur', 3.2, R=rot(0, 0, -98), t=hd + V(-.155, .075, .0)); f.clay('Ochse', beast_face('ochse'), 'fur', 3.2, R=rot(0, 0, 98), t=hd + V(.155, .075, .0)); f.clay('Adler', beast_face('adler'), 'light', 2.6, R=rot(0, 0, 180), t=hd + V(0, .175, .02))
    f.sheet('Robe', **garment(J, 'light', .77, None, 1.05, 1.25, seed=88, tear=.02, n=(760, 700)), tris=7.); [f.sheet('Aermel' + s, **sleeve(J, s, 'light', 1.85, (.086, .084, .086, .098, .112), drop=.18, seed=88 + i), tris=2.8) for i, s in enumerate('RL')]; belt(f, J, 'gold', .040); f.sheet('Kragen', **cowl(J, 'gold', seed=88), tris=2.); wing_put(f, 'Fluegel', (.10, .13, 1.44), (.80, .30, .62), (.35, .20, -1)); wing_put(f, 'Unterfluegel', (.09, .13, 1.30), (.90, .30, -.25), (-.2, .15, -1), .80); return f.scale(1.2)
def seraph():
    f = Fig('seraph'); J = person(f, (dict(open=.25, at=(-.40, -.30, 1.16), dir=(-.4, -.7, .1), palm=(.1, -.5, 1)), dict(open=.25, at=(.40, -.30, 1.16), dir=(.4, -.7, .1), palm=(-.1, -.5, 1))), STANDING, elbows=((-1, .3, -.6), (1, .3, -.6)), head_at=(0, -.01, 1.565), face=dict(age=.1, brow=.6, seed=89), bare='')
    on_head(f, J, 'Haar', scalp('lang', .24, seed=89), 'hair', 4.); f.sheet('Robe', **garment(J, 'light', .77, None, 1., 1.15, seed=89, tear=.02, fold=1.2, n=(760, 700)), tris=7.); [f.sheet('Aermel' + s, **sleeve(J, s, 'light', 1.8, (.084, .080, .080, .092, .108), drop=.22, seed=89 + i), tris=2.8) for i, s in enumerate('RL')]; belt(f, J, 'gold', .036)
    wing_put(f, 'Fluegel', (.09, .13, 1.40), (.84, .22, .52), (.30, .15, -1), 1.12, tris=5.); wing_put(f, 'Kopffluegel', (.20, -.13, 1.36), (-.18, -.10, 1), (-1, -.12, .1), .56, tris=3.); wing_put(f, 'Fussfluegel', (.17, -.21, .96), (.05, -.17, -1), (-1, -.16, .02), .84, tris=3.6); f.clay('Strahlenkranz', halo_fire(.21, 89), FIRE, 3., t=J['head'] + V(0, .08, .02)); f.clay('Flammen', flames([(np.cos(a) * .30, .02 + np.sin(a) * .28, .02) for a in np.arange(14) * .449], .30, .036, 89, (0, .0, 1), .0032), FIRE, 4.); return f.scale(1.45)

def wheel_eyes(R=.62, h=.0042, n=16):
    """Rim lying flat, eyes on the top, the bottom and the outside."""
    s = Clay((-R - .11, -R - .11, -.10), (R + .11, R + .11, .10), h); a = lambda P: np.hypot(P[..., 0], P[..., 1]); s.fn((-R - .08, -R - .08, -.06), (R + .08, R + .08, .06), lambda P: np.maximum(np.abs(a(P) - R) - .060, np.abs(P[..., 2]) - .040) * .9); [s.ring((0, 0, z), R + d, R + d, .012, .004) for z in (-.040, .040) for d in (-.060, .060)]
    for i in range(n):
        t = i * 6.283 / n; q = V(np.cos(t), np.sin(t), 0); T = rot(0, 0, np.degrees(t))
        for c, B in ((q * R + V(0, 0, .040), T), (q * R - V(0, 0, .040), T @ rot(180)), (q * (R + .058), T @ rot(0, 90, 0))):
            if c[2] == 0: c = V(*(R + .058) * np.array([np.cos(t + 3.1416 / n), np.sin(t + 3.1416 / n)]), 0); B = rot(0, 0, np.degrees(t + 3.1416 / n)) @ rot(0, 90, 0)
            s.ell(c, (.034, .052, .022), .006, False, B); s.ell(c + B @ V(0, 0, .012), (.021, .037, .016), .003, True, B); s.ell(c + B @ V(0, 0, .006), (.018, .018, .017), .001, False, B); s.ell(c + B @ V(0, 0, .024), (.007, .007, .008), .001, True, B)
    s.rough((70, .0012, 3), band=.006); A = np.linspace(0, 6.283, 17); s.far = tubes([([V(np.cos(t) * R, np.sin(t) * R, 0) for t in A], .062, 4)]); return s
def ophan():
    f = Fig('ophan'); c = V(0, 0, .98); P1 = cast(w1 := wheel_eyes(.66)); P2 = cast(w2 := wheel_eyes(.50, n=13)); f.put('Rad1', P1, 'gold', rot(78, 0, 28), 1., c, 9., far=w1.far); f.put('Rad2', P2, 'gold', rot(84, 0, -52), 1., c, 7., far=w2.far); e = Clay((-.19, -.19, -.17), (.19, .19, .17), .0036); e.ell((0, 0, 0), (.150, .140, .125)); e.ell((0, -.115, 0), (.105, .055, .062), .012, True); e.ell((0, -.055, 0), (.070,) * 3, .002); e.ell((0, -.125, 0), (.028, .020, .036), .003, True); [e.chain([V(-.120, -.090, 0), V(0, -.140, z * .072), V(.120, -.090, 0)], [.010, .016, .010], .008) for z in S2]; e.rough((40, .004, 3), band=.01); f.clay('Leib', e, 'light', 3.2, t=c)
    f.clay('Flammen', flames([c + V(np.cos(a) * r, np.sin(a) * r, z) for a, r, z in [(i * .7, .11, .05) for i in range(9)]], .26, .036, 90, (0, .1, 1), .0034), FIRE, 4.); f.J = dict(leib=c, rad1=c, rad2=c); return f.scale(1.33)
UNITS = dict(geist=geist, irrlicht=irrlicht, totenlicht=totenlicht, moorgeist=moorgeist, blanker_hans=blanker_hans, cherub=cherub, seraph=seraph, ophan=ophan)
