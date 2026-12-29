"""Engines of war: ballistas of wood and of bone, mortar, field gun. The muzzle looks towards -y; wheels turn around x."""
import numpy as np
from kit import *
from gear import *
from things import pole
from flesh import hand_open, arm_low
from parts import skull_clay
BRONZE = (.50, .97, .07, (1, .97, .88))

def lathe(s, a, b, prof, k=.0):
    """Turned body along a -> b; prof = [(way in metres, radius), ...]."""
    a, b = V(*a), V(*b); L = np.linalg.norm(b - a); d = (b - a) / L; u, r = np.array(prof, float).T; m = r.max() + .02; e = a + d * u[-1]; o = a + d * u[0]
    def f(P): q = P - a; w = q @ d; R = np.linalg.norm(q - w[..., None] * d, axis=-1); return np.maximum((R - np.interp(w, u, r)) * .85, np.maximum(u[0] - w, w - u[-1]))
    s.fn(np.minimum(o, e) - m, np.maximum(o, e) + m, f, k)
def cloth_free(lo, hi, h, fn, *layers): s = Clay(lo, hi, h); far = fn(s); s.rough(*(layers or ((30, .0025, 2), (110, .0012, 3), (260, .0005, 4))), band=.01); s.far = tubes(far) if far else None; return s
def beam(s, T, a, b, w, d, rd=.006):
    """Squared timber a -> b, w wide (across), d thick."""
    a, b = V(*a), V(*b); z = b - a; L = np.linalg.norm(z); R = frame(z / L, (1, 0, 0)); s.box((a + b) / 2, (w / 2 - rd, d / 2 - rd, L / 2), rd, .002, False, R); T.append(([a, b], max(w, d) * .62, 4))
def long_bone_(s, T, a, b, r): s.bone(a, b, r, .006, 1.7); T.append(([a, b], r * 1.15, 4))
def wheel(R=.52, w=.045, n=10, hub=.085, h=.0042):
    """Spoked wheel around x, middle at 0."""
    s = Clay((-hub - .05, -R - .04, -R - .04), (hub + .05, R + .04, R + .04), h); T = []; r = lambda P: np.hypot(P[..., 1], P[..., 2])
    s.fn((-w, -R - .01, -R - .01), (w, R + .01, R + .01), lambda P: np.maximum(np.abs(r(P) - R + .042) - .042, np.abs(P[..., 0]) - w * .80) * .9); s.fn((-w - .01, -R - .02, -R - .02), (w + .01, R + .02, R + .02), lambda P: np.maximum(np.abs(r(P) - R) - .010, np.abs(P[..., 0]) - w) * .9, .001)
    for i in range(n): a = i * 6.283 / n; q = V(0, np.cos(a), np.sin(a)); s.chain([q * hub * .7, q * R * .5, q * (R - .06)], [.030, .023, .027], .010); T.append(([q * .03, q * (R - .03)], .030, 3)) if n < 7 or i % 2 == 0 else None; [s.ell(V(x * w, 0, 0) + V(0, np.cos(a + .31), np.sin(a + .31)) * R * .985, (.012,) * 3, .002) for x in S2]
    lathe(s, (-hub - .03, 0, 0), (hub + .03, 0, 0), [(0, .035), (.01, .052), (.03, .055), (.05, hub * .92), (hub + .03, hub), (2 * hub + .01, hub * .92), (2 * hub + .03, .055), (2 * hub + .05, .052), (2 * hub + .06, .035)], .012); s.rough((30, .003, 2), (110, .0014, 3), (240, .0006, 4), band=.012)
    A = np.linspace(0, 6.283, 15); s.far = tubes([([V(0, np.cos(a), np.sin(a)) * (R - .03) for a in A], .052, 4), ([V(-hub - .02, 0, 0), V(hub + .02, 0, 0)], hub, 5), *T]); return s
def skull_at(f, name, at, R, k=1., tris=1.8, seed=3):
    P = canon(f'schaedel_{seed}_10', lambda: skull_clay(.115, .1, seed)); f.put(name, P, 'bone', R, .0131 * k, at, tris, far=star(P[0], 9, 6))
def rope_coil(s, T, a, b, r, turn=26, w=.012): a, b = V(*a), V(*b); s.cap(a, b, r * .82); t = np.linspace(0, 1, turn * 12); d = (b - a) / np.linalg.norm(b - a); F = frame(d); s.chain([a + (b - a) * q + F @ V(np.cos(q * turn * 6.283), np.sin(q * turn * 6.283), 0) * r * .86 for q in t], w * .62, .002); T.append(([a, b], r, 6))

def ballista(name, bone):
    f = Fig(name); mat = 'bone' if bone else 'wood'; B = (lambda s, T, a, b, w, d=0: long_bone_(s, T, V(*a), V(*b), w * .40)) if bone else (lambda s, T, a, b, w, d=.08: beam(s, T, a, b, w, d)); P0 = V(0, 0, .92)
    def base(s):
        T = []
        for x in S2: B(s, T, (x * .42, -.62, .07), (x * .42, .72, .07), .12, .13); B(s, T, (x * .42, -.52, .10), (x * .06, -.04, .80), .10, .10); B(s, T, (x * .42, .56, .10), (x * .06, .06, .80), .10, .10)
        for y in (-.48, .54): B(s, T, (-.50, y, .10), (.50, y, .10), .11, .11)
        B(s, T, (0, 0, .10), (0, 0, .86), .15, .15); B(s, T, (-.44, 0, .08), (.44, 0, .08), .11, .10); [B(s, T, (x * .25, -.30, .42), (x * .25, .32, .42), .07, .07) for x in S2]; [s.ell((x * .42, y, .145), (.026, .026, .014), .002) for x in S2 for y in (-.48, .54, 0)]; return T
    f.clay('Gestell', cloth_free((-.62, -.76, -.01), (.62, .86, 1.0), .0060, base, (22, .005, 2), (90, .002, 3), (230, .0008, 4)), mat, 6.)
    def stock(s):
        T = []; beam(s, T, (0, -.86, 1.0), (0, .92, 1.0), .15, .11) if not bone else [long_bone_(s, T, V(x * .05, -.86, 1.0), V(x * .05, .92, 1.0), .042) for x in S2]; s.fn((-.1, -.9, 1.03), (.1, .7, 1.08), lambda P: np.maximum(np.abs(np.abs(P[..., 0]) - .045) - .014, np.maximum(np.abs(P[..., 2] - 1.055) - .022, np.abs(P[..., 1] + .1) - .76)) * .9, .004); s.box((0, .02, .92), (.07, .10, .05), .01, .01)
        for z in (.80, 1.24): B(s, T, (-.46, -.62, z), (.46, -.62, z), .13, .085)
        for x in S2: [B(s, T, (x * q, -.62, .78), (x * q, -.62, 1.26), .085, .075) for q in (.17, .43)]; [s.ring((x * .30, -.62, z), .066, .066, .016, .003) for z in (.745, 1.295)]
        s.cap((-.20, .74, 1.0), (.20, .74, 1.0), .042, .042, .004); [s.chain([V(x * .21, .74, 1.0) - V(0, np.cos(a), np.sin(a)) * .16, V(x * .21, .74, 1.0) + V(0, np.cos(a), np.sin(a)) * .16], .014, .004) for x in S2 for a in (.4, 1.97)]; return T
    f.clay('Schaft', cloth_free((-.54, -.94, .68), (.54, 1.0, 1.36), .0056, stock, (24, .004, 2), (100, .0018, 3), (240, .0007, 4)), mat, 6.)
    def coils(s): T = []; [rope_coil(s, T, (x * .30, -.62, .76), (x * .30, -.62, 1.28), .058) for x in S2]; return T
    f.clay('Seilbuendel', cloth_free((-.39, -.72, .72), (.39, -.52, 1.32), .0034, coils, (120, .001, 3)), 'rope', 3.); tip = {}
    for n, x in (('R', -1), ('L', 1)):
        a, m, e = V(x * .30, -.62, 1.075), V(x * .62, -.52, 1.085), V(x * .90, -.34, 1.085); tip[n] = e
        def arm(s): return [s.bone(a - V(x * .05, .02, 0), e, .034, .008, 1.5), ([a, e], .042, 4)][1:] if bone else [s.chain([a, m, e], [.046, .038, .022], .006), s.ring(e - (e - m) * .1, .02, .02, .008, .002), ([a, m, e], [.05, .042, .024], 4)][2:]
        f.clay('Bogenarm' + n, cloth_free(np.minimum(a, e) - .09, np.maximum(a, e) + .09, .0036, arm), mat, 1.6)
    nock = V(0, .40, 1.085); f.clay('Strang', wire([tip['R'], nock - V(.03, .01, 0), nock + V(.03, -.01, 0), tip['L']], .0115, .0032), 'rope', 1.2)
    def bolt(s): b, t = nock - V(0, .01, 0), V(0, -.96, 1.09); s.cap(b, t, .024, .022, .002) if not bone else s.bone(b, t, .026, .004, 1.5); s.fn((-.08, -1.24, 1.02), (.08, -.92, 1.16), lambda P: np.maximum((np.abs(P[..., 0]) / .062 + np.abs(P[..., 2] - 1.09) / .026 - np.clip((P[..., 1] + 1.22) / .20, 0, 1) * np.clip((-.92 - P[..., 1]) / .05, .3, 1)) * .024, -1), .004); [s.box((np.cos(q) * .045, .22, 1.09 + np.sin(q) * .045), (.030, .09, .003), .001, .002, False, rot(0, -np.degrees(q), 0)) for q in (.52, 2.62, 4.71)]; return [([b, t, V(0, -1.20, 1.09)], [.026, .04, .004], 4)]
    f.clay('Bolzen', cloth_free((-.10, -1.26, .99), (.10, .44, 1.19), .0032, bolt, (90, .001, 3)), 'bone' if bone else 'iron', 2.2)
    if bone: [skull_at(f, 'Schaedel' + n, V(x * .46, -.70, 1.36), rot(-10, 0, x * 14), 1.05) for n, x in (('R', -1), ('L', 1))]; skull_at(f, 'Schaedel0', V(0, -.70, .80), rot(-4), 1.15); skull_at(f, 'Schaedel1', V(.42, -.70, .16), rot(-8, 0, 20), .9); skull_at(f, 'Schaedel2', V(-.42, -.70, .16), rot(-8, 0, -20), .9)
    f.J = dict(leib=P0, bogenarmR=V(-.30, -.62, 1.075), bogenarmL=V(.30, -.62, 1.075), strang=nock, bolzen=nock); return f.scale(1.25)
def balliste(): return ballista('balliste', 0)
def knochenballiste(): return ballista('knochenballiste', 1)

def feldschlange():
    f = Fig('feldschlange'); a, b = V(0, .55, .80), V(0, -1.55, .98); L = float(np.linalg.norm(b - a)); d = (b - a) / L; F = frame(d, (1, 0, 0))
    def tube(s):
        p = [(-.05, .055), (-.02, .085), (0, .122), (.05, .126), (.06, .116), (.30, .112), (.31, .124), (.35, .124), (.36, .108), (.86, .096), (.87, .108), (.91, .108), (.92, .092), (L - .16, .074), (L - .10, .078), (L - .06, .098), (L - .02, .102), (L, .090)]; lathe(s, a, b, p); s.ell(a - d * .10, (.044,) * 3, .012); s.cap(b - d * .30, b + d * .05, .046, .046, 0, True); s.cap(a + d * .66 - V(.20, 0, .02), a + d * .66 + V(.20, 0, -.02), .036, .036, .006); up = F[:, 1] if F[2, 1] > 0 else -F[:, 1]; s.ell(a + d * .10 + up * .116, (.022, .030, .016), .006)
        for q in (.55, .72): s.chain([a + d * (q - .07) + up * .10, a + d * (q - .05) + up * .155, a + d * (q + .05) + up * .155, a + d * (q + .07) + up * .10], [.014, .013, .013, .014], .006)
        for q in np.linspace(1.0, L - .24, 5): s.chain([a + d * (q + .012 * np.sin(t * 6)) + F @ V(np.cos(t), np.sin(t), 0) * np.interp(q, [.9, L], [.093, .073]) for t in np.linspace(0, 6.283, 41)], .0058, .002)
        return [([a - d * .12, a, a + d * .9, b - d * .08, b], [.05, .122, .098, .078, .095], 7)]
    f.clay('Rohr', cloth_free((-.24, -1.66, .60), (.24, .74, 1.20), .0050, tube, (60, .0014, 3), (200, .0006, 4)), BRONZE, 7.)
    def carriage(s):
        T = []
        for x in S2:
            Q = [V(x * .145, -.52, .72), V(x * .145, .10, .70), V(x * .125, .85, .42), V(x * .09, 1.65, .09)]; W = (.20, .21, .17, .12)
            for i in range(3): p, q = Q[i], Q[i + 1]; R = frame((q - p) / np.linalg.norm(q - p), (1, 0, 0)); s.box((p + q) / 2, (.030, (W[i] + W[i + 1]) / 4, np.linalg.norm(q - p) / 2 + .02), .006, .012, False, R)
            T.append((Q, [.10, .10, .085, .06], 4)); [s.chain([Q[i] + V(x * .038, 0, .09), Q[i] + V(x * .038, 0, -.09)], .012, .003) for i in (1, 2)]; [s.ell(Q[0] * (1 - t) + Q[1] * t + V(x * .038, 0, z), (.012,) * 3, .002) for t in (.1, .4, .7) for z in (-.06, .06)]
        for y, z in ((-.40, .68), (.42, .56), (1.10, .30), (1.58, .10)): s.box((0, y, z), (.14, .045, .040), .006, .006)
        s.cap((-.58, 0, .56), (.58, 0, .56), .046, .046, .004); s.box((0, 0, .60), (.40, .065, .055), .008, .006); T += [([V(-.58, 0, .56), V(.58, 0, .56)], .06, 4)]; s.chain([V(np.cos(t) * .06, 1.74 + np.sin(t) * .06, .09) for t in np.linspace(0, 6.283, 25)], .014, .003); return T
    f.clay('Lafette', cloth_free((-.66, -.66, -.01), (.66, 1.86, .92), .0066, carriage, (22, .004, 2), (90, .002, 3), (220, .0008, 4)), 'wood', 6.); W = wheel(.56, .045, 12)
    for n, x in (('R', -1), ('L', 1)): f.clay('Rad' + n, W, 'wood', 5., R=np.diag([x, 1, 1]).astype(np.float32), t=V(x * .47, 0, .56)); f.J['rad' + n] = V(x * .47, 0, .56)
    f.J.update(leib=V(0, 0, .60), rohr=a + d * .66); return f.scale(1.08)

def leichenmoerser():
    f = Fig('leichenmoerser'); a, b = V(0, .34, .50), V(0, -.42, 1.26); L = float(np.linalg.norm(b - a)); d = (b - a) / L; F = frame(d, (1, 0, 0))
    def tube(s):
        lathe(s, a, b, [(-.10, .10), (-.04, .22), (.04, .28), (.10, .285), (.11, .30), (.18, .30), (.19, .275), (.52, .295), (.53, .32), (.61, .32), (.62, .30), (L - .20, .325), (L - .12, .375), (L - .04, .395), (L, .375)]); s.cap(b - d * .55, b + d * .10, .215, .300, 0, True); s.cap(a + d * .22 - V(.46, 0, 0), a + d * .22 + V(.46, 0, 0), .070, .070, .01)
        for q, n in ((.36, 13), (.80, 15)): [s.ell(a + d * q + F @ V(np.cos(t), np.sin(t), 0) * (.29 + .02 * (q > .5)), (.030, .030, .030), .010) for t in np.arange(n) * 6.283 / n]
        for t in np.arange(8) * .785 + .2: s.chain([a + d * (.20 + .28 * q) + F @ V(np.cos(t + .3 * np.sin(q * 6)), np.sin(t + .3 * np.sin(q * 6)), 0) * .288 for q in np.linspace(0, 1, 9)], .011, .005)
        return [([a - d * .08, a, a + d * .5, b - d * .1, b], [.16, .28, .29, .35, .38], 9)]
    f.clay('Rohr', cloth_free((-.56, -.86, .04), (.56, .78, 1.62), .0072, tube, (40, .003, 3), (150, .001, 4)), BRONZE, 8.); lo = Clay((-.36, -.80, .80), (.36, .0, 1.50), .0052); lo.cap(b - d * .22, b - d * .16, .262, .262); lo.rough((24, .03, 3), (90, .006, 4), band=.05); lo.far = tubes([([b - d * .22, b - d * .15], .26, 7)]); f.clay('Fuellung', lo, 'dark', 1.4)
    def carriage(s):
        T = []
        for x in S2: beam(s, T, (x * .42, -.56, .34), (x * .42, .72, .34), .13, .20); s.box((x * .42, .20, .50), (.060, .22, .13), .01, .02); s.ell((x * .42, .19, .665), (.10, .080, .080), .0, True); s.chain([V(x * .42, .19 + np.cos(t) * .088, .655 + np.sin(t) * .088) for t in np.linspace(-.1, 3.24, 17)], .018, .004)
        for y in (-.42, .10, .60): beam(s, T, (-.44, y, .32), (.44, y, .32), .13, .13)
        for y in (-.36, .52): s.cap((-.66, y, .22), (.66, y, .22), .040, .040, .004); T.append(([V(-.64, y, .22), V(.64, y, .22)], .045, 3))
        for x in S2: [s.ell((x * .487, y, .34 + z), (.016,) * 3, .003) for y in (-.45, -.1, .3, .6) for z in (-.05, .05)]
        return T
    f.clay('Lafette', cloth_free((-.72, -.66, .10), (.72, .82, .82), .0066, carriage, (22, .004, 2), (90, .002, 3), (220, .0008, 4)), 'wood', 5.); W = wheel(.22, .040, 6, .055, .0036)
    for y, i in ((-.36, 1), (.52, 2)):
        for n, x in (('R', -1), ('L', 1)): f.clay(f'Rad{n}{i}', W, 'wood', 2.2, R=np.diag([x, 1, 1]).astype(np.float32), t=V(x * .585, y, .22)); f.J[f'rad{n}{i}'] = V(x * .585, y, .22)
    skull_at(f, 'Schaedel0', V(0, -.60, .42), rot(-6), 1.25, 2.2); [skull_at(f, 'Schaedel' + n, V(x * .30, -.60, .40), rot(-6, 0, x * 16), 1.05) for n, x in (('R', -1), ('L', 1))]; [skull_at(f, f'Schaedel{i}', V(x * .50, .20, .78), rot(-6, 0, x * 55), .95) for i, x in ((1, -1), (2, 1))]
    q = b - d * .03 + V(.12, .0, 0); dr = D_(-.10, -.30, 1); w = q + dr * .272; z = -dr; f.put('Totenarm', canon('Unterarm_100_10', lambda: arm_low(.240, 1., 1.)), 'skin', frame(z), 1.15, q, 1.6); dr = D_(-.45, -.85, .25); y_ = -D_(-.2, .1, -1); zz = -dr; y_ = y_ - zz * (y_ @ zz); y_ /= np.linalg.norm(y_); f.put('Totenhand', canon('handoffen_50_0_100', lambda: hand_open(.5, claw=0., k=1.)), 'skin', np.stack([np.cross(y_, zz), y_, zz], 1), 1.15, w, 1.8)
    f.J.update(leib=V(0, .1, .40), rohr=a + d * .22); return f.scale(.98)
def D_(*a): return np.array(a, float) / np.linalg.norm(a)
UNITS = dict(balliste=balliste, knochenballiste=knochenballiste, feldschlange=feldschlange, leichenmoerser=leichenmoerser)
