"""Bodies of flesh: heads with faces, hair, beards, hands, limbs, trunk. person() poses them like skeleton() in body.py (same joints, same
part names), so that weapons, clothes and movements fit both."""
import numpy as np
from kit import *
from body import ik, frame
from gear import S2
HEAD = 1.17      # heads are a little large, like on pewter miniatures

def head(age=.4, gaunt=0., fat=0., mouth=0., nose=1., brow=1., jaw=1., fem=0., ears=1., seed=1, dead=0., neck=.19, h=.0017):
    """Head with neck, ears at height 0, front = -y; about 0.24 tall before HEAD."""
    s = Clay((-.105, -.125, -.20), (.105, .125, .135), h); m = mouth; J = 1 - .10 * fem; g = np.random.default_rng(seed)
    s.ell((0, .018, .036), (.075, .096, .086)); s.ell((0, -.018, -.004), (.064, .070, .080), .03); s.cap((-.022, -.022, .052), (.022, -.022, .052), .050, .050, .03)
    for x in S2:
        s.chain([V(x * .051, .004, -.040 - .010 * m), V(x * .040 * J, -.040, -.082 - .022 * m), V(x * .012 * jaw, -.066, -.098 - .030 * m)], [.014, .016 * J, .017], .024); s.ell((x * .047, -.050, -.014), (.021 + .008 * fat, .019, .016 + .008 * fat), .016)
        s.chain([V(x * .058, -.052, .024), V(x * .036, -.076, .034), V(x * .010, -.079, .028)], [.007, .0088 * brow, .0072 * brow], .010)
    s.ell((0, -.070, -.098 - .030 * m), (.019 * jaw * J, .015, .014), .014); s.ell((0, -.066, -.052 - .008 * m), (.030, .024, .026), .016)
    for x in S2:
        s.ell((x * .0305, -.089, .011), (.0175, .0150 + .006 * gaunt, .0120 + .003 * gaunt), .010, True); s.ell((x * .0300, -.0665, .0105), (.0128,) * 3, .001)
        s.chain([V(x * (.0300 + .0165 * np.cos(a)), -.0775 + .010 * np.cos(a) ** 2 * (x * np.cos(a) * x > 0), .0105 + .0098 * np.sin(a)) for a in np.linspace(-.1, np.pi + .1, 9)], .0032 + .0008 * age, .0015); s.chain([V(x * (.0300 + .0155 * np.cos(a)), -.0765 + .009 * np.cos(a) ** 2 * (np.cos(a) > 0), .0105 - .0092 * np.sin(a)) for a in np.linspace(0, np.pi, 9)], .0025 + .0012 * age, .0015)
        if dead < .5: s.ell((x * .0300, -.0800, .0108), (.0046, .0036, .0046), .0008, True)
        if fat: s.ell((x * .046, -.036, -.050), (.026 * fat, .030 * fat, .028 * fat), .02)
        if gaunt: s.ell((x * .066, -.044, -.046), (.018, .026, .026), .020 * gaunt + .004, True); s.ell((x * .075, -.030, .030), (.010, .020, .018), .014, True)
        s.ell((x * .078, .012, -.002), (.0085, .0185 * ears, .029 * ears), .004, False, rot(-10, 0, x * -22)); s.ell((x * .086, .006, .000), (.006, .010 * ears, .017 * ears), .003, True, rot(-10, 0, x * -22)); s.chain([V(x * (.083 + .003 * ears), .012 + .016 * ears * np.cos(a), .002 + .025 * ears * np.sin(a)) for a in np.linspace(-1.4, 2.6, 13)], .0033, .002)
    s.chain([V(0, -.078, .030), V(0, -.0875 - .004 * nose, .010), V(0, -.098 - .009 * nose, -.0185)], [.0066, .0078, .0100 * (.8 + .2 * nose)], .008)
    for x in S2: s.ell((x * .0100, -.0905, -.0215), (.0075, .0095, .0066), .005); s.ell((x * .0058, -.0960, -.0300), (.0026, .0050, .0028), .0010, True)
    lo = -.0545 - .014 * m; s.chain([V(x * .0235, -.0745, -.0505 - .004 * m) if x else None for x in ()] or [V(-.0235, -.0745, -.0505 - .004 * m), V(-.0085, -.0875, -.0452), V(0, -.0868, -.0468), V(.0085, -.0875, -.0452), V(.0235, -.0745, -.0505 - .004 * m)], [.0030, .0048 + .0010 * fem, .0040, .0048 + .0010 * fem, .0030], .003); s.chain([V(-.0215, -.0740, lo + .002), V(-.0080, -.0850, lo - .0045), V(.0080, -.0850, lo - .0045), V(.0215, -.0740, lo + .002)], [.0030, .0055 + .0012 * fem, .0055 + .0012 * fem, .0030], .003)
    if m > .15: s.ell((0, -.088, (-.0475 + lo) / 2 - .0015), (.0175, .026, .0045 + .0085 * m), .003, True); s.box((0, -.0735, -.0495), (.0125, .0035, .0022), .001, .001)
    else: s.chain([V(-.024, -.0785, -.0508), V(-.009, -.0935, -.0496), V(0, -.0935, -.0504), V(.009, -.0935, -.0496), V(.024, -.0785, -.0508)], .0014, .001, True)
    for x in S2:
        if age > .3: s.chain([V(x * .0150, -.0920, -.0190), V(x * .0290, -.0800, -.0400), V(x * .0320, -.0720, -.0600)], [.0010, .0012 + .0022 * age, .0008], .003, True)
        if age > .55: s.chain([V(x * .042, -.074, -.004), V(x * .030, -.083, -.0085), V(x * .017, -.084, -.004)], [.0006, .0016, .0006], .002, True); s.chain([V(x * .012, -.0905, .034), V(x * .010, -.0915, .046)], .0013, .002, True)
    if neck > .15: [s.chain([V(x * .046, .010, -.050), V(x * .030, -.012, -.12), V(x * .016, -.024, -.20)], .0065, .014) for x in S2]
    s.cap((0, .020, -.055), (0, .020 + .053 * neck, -neck), .045 - .006 * fem - .004 * gaunt, .053 - .008 * fem, .022)
    if dead: [s.ell(tuple(g.normal(size=3) * (.055, .06, .06) + (0, -.02, 0)), (.012 * dead, .012 * dead, .009 * dead), .005, True) for _ in range(9)]
    s.rough((28, .0016 * (.4 + age + dead), seed), (90, .0010 * (.3 + age + 2 * dead), 3), (260, .0004, 6), band=.006); return s

def scalp(kind='kurz', L=.0, seed=2, h=.0021):
    """Hair in the frame of the head: 'kurz', 'lang' (falls to L below the ears), 'tonsur', 'kranz' (bald on top), 'wild', 'dutt', 'unterhelm' (long, nothing above the ears)."""
    g = np.random.default_rng(seed); s = Clay((-.21, -.19, -.10 - L), (.21, .24, .19), h)
    def cap_(P):
        x, y, z = P[..., 0], P[..., 1] - .020, P[..., 2] - .036; a = np.arctan2(x, y); b = np.arctan2(z, np.hypot(x, y)); d = (np.sqrt((x / .083) ** 2 + (y / .104) ** 2 + (z / .096) ** 2) - 1) * .085; return d + .0042 * np.sin(a * 21 + 2.2 * np.sin(b * 3 + a * 2) + 1.7 * np.sin(a * 5)) * np.clip(1.35 - b, .2, 1)
    s.fn((-.10, -.10, -.075), (.10, .14, .145), cap_)
    edge = lambda P: P[..., 1] + .052 + .9 * (P[..., 2] - .072) * (P[..., 2] < .072) - .004 * np.sin(P[..., 0] * 210); s.fn((-.11, -.13, -.12), (.11, .16, .15), lambda P: np.minimum(edge(P), np.maximum(P[..., 1] + .010 - .35 * np.maximum(P[..., 2] + .02, 0), P[..., 2] - .060) * 1.0) if False else edge(P), .004, True) if False else None
    s.fn((-.12, -.15, -.12), (.12, .02, .16), lambda P: np.maximum(np.maximum(P[..., 1] + .050 - .30 * np.abs(P[..., 0]), P[..., 2] - .082 + 3.0 * P[..., 0] ** 2 * 4), -1), .006, True); s.fn((-.12, -.15, -.12), (.12, .06, .06), lambda P: np.maximum(P[..., 1] + .012, P[..., 2] - .030), .006, True)
    if kind in ('tonsur', 'kranz'): s.ell((0, .010, .135), (.072, .092, .062) if kind == 'tonsur' else (.082, .110, .085), .004, True)
    if kind in ('tonsur', 'kranz'): s.box((0, -.12, .05), (.2, .105, .3), 0, .004, True)
    if kind == 'kurz' or kind in ('tonsur', 'kranz'): s.box((0, 0, -.13), (.2, .2, .075), 0, .004, True)
    if kind == 'unterhelm': s.box((0, 0, .16), (.2, .2, .135), 0, .002, True)
    n = {'lang': 58, 'wild': 74, 'dutt': 0, 'unterhelm': 40}.get(kind, 0)
    for i in range(n):
        a = g.uniform(-2.15, 2.15); r0 = V(np.sin(a) * .078, .020 + np.cos(a) * .098, g.uniform(-.02, .07 if kind != 'unterhelm' else .0)); l = (L + .05) * g.uniform(.75, 1.05); w = g.uniform(-1, 1); out = .022 if kind in ('lang', 'unterhelm') else .060; bx = np.sin(a) * out * .8; by = max(np.cos(a), -.2) * out
        P = [r0 + V(bx * np.sin(t * 1.5) * 1.1 + .012 * w * np.sin(t * 7 + w * 3), by * np.sin(t * 1.5) + .012 * np.cos(t * 6 + 9 * w) * t, -l * t) + V(np.sin(a) * .075, np.cos(a) * (.075 if np.cos(a) > 0 else .16), 0) * smooth(.11, .27, l * t - r0[2]) for t in np.linspace(0, 1, 11)]; s.chain(P, .0105 * (1 - .75 * np.linspace(0, 1, 11) ** 2) * g.uniform(.7, 1.1), .004)
    if kind == 'dutt': s.ell((0, .125, .055), (.038, .032, .036), .008); [s.chain([V(np.cos(a + t) * .037, .125 + .012 * np.sin(t * 3), .055 + np.sin(a + t) * .035) for t in np.linspace(0, 2.5, 12)], .0045, .002) for a in np.arange(5) * 1.26]
    s.rough((140, .0016, seed), (320, .0007, 5), band=.006); return s
def beard(L=.10, width=1., mustache=True, braid=0, seed=3, h=.0020):
    """Beard in the frame of the head, L = length below the chin."""
    g = np.random.default_rng(seed); s = Clay((-.13, -.27, -.15 - L), (.13, .05, .0), h); n = int(60 + 70 * width)
    for x in S2: s.chain([V(x * .069, -.004, -.020), V(x * .060, -.030, -.062), V(x * .040, -.062, -.092), V(0, -.078, -.100)], [.009, .014, .017, .019], .010)
    for i in range(n):
        a = g.uniform(-1.25, 1.25); r0 = V(np.sin(a) * .060, -.010 - np.cos(a) * .068, -.070 - .026 * np.cos(a) + g.uniform(-.015, .02)); l = (L + .02) * g.uniform(.55, 1.05) * (.35 + .65 * np.cos(a) ** 2); w = g.uniform(-1, 1)
        P = [r0 + V(-np.sin(a) * .030 * t * (1.6 - width) + .008 * w * np.sin(t * 6 + 5 * w), -.030 * np.sin(t * 2.2) - .010 * t - .075 * smooth(.05, .19, l * t), -l * t) for t in np.linspace(0, 1, 9)]; s.chain(P, .0088 * (1 - .8 * np.linspace(0, 1, 9) ** 2) * g.uniform(.7, 1.15), .004)
    if mustache: [s.chain([V(x * .003, -.099, -.036), V(x * .020, -.094, -.042), V(x * .036, -.080, -.060 - .012 * (L > .05)), V(x * .042, -.074, -.074 - .15 * L)], [.0052, .0068, .0058, .0015], .003) for x in S2 for _ in (0,)]
    for b in range(braid):
        x = (b - (braid - 1) / 2) * .036; [s.chain([V(x + .009 * np.sin(z * 95 + q), -.100 - .075 * smooth(.05, .19, z) + .006 * np.cos(z * 95 + q), -.10 - z) for z in np.linspace(0, L * 1.15, 40)], .0085, .003) for q in (0, 2.1, 4.2)]; [s.ring((x, -.100 - .075 * smooth(.05, .19, L * k), -.10 - L * k), .014, .013, .0045, .002) for k in (.45, .98)]
    s.ell((0, -.070, -.0545), (.021, .040, .0055), .003, True); s.rough((150, .0014, seed), (320, .0006, 5), band=.006); return s

def hand_grip(rs=.017, k=1., h=.0014):
    """Right hand closed around the z axis; wrist at (.082, 0, 0) like grip() in body.py."""
    s = Clay((-.075, -.085, -.085), (.125, .085, .09), h); at = lambda a, z, q: V(np.cos(a) * q, np.sin(a) * q, z); s.ell((.048, -.004, 0), (.034, .0165 * k, .041), .008); s.cap((.045, 0, 0), (.115, 0, 0), .024 * k, .0255 * k, .014)
    for i in range(4):
        z = .034 - i * .0225; r = (.0112, .0116, .0112, .0100)[i] * k; q = rs + r * .85; s.chain([at(-.62, z, rs + .034), at(-1.35, z, q + .012), at(-2.45, z - .001, q + .003), at(-3.45, z - .002, q + .001), at(-4.15, z - .003, q)], [r * 1.05, r * 1.02, r * .96, r * .90, r * .82], .0022)
    s.chain([V(.052, .012, .026), at(.75, .030, rs + .020), at(1.75, .036, rs + .013), at(2.6, .034, rs + .011)], [.0145 * k, .0128 * k, .0115 * k, .0098 * k], .004); [s.ell(at(-.70, .034 - i * .0225, rs + .037), (.0085 * k,) * 3, .006) for i in range(4)]; s.rough((60, .0010, 2), (220, .0005, 4), band=.005); return s
def hand_open(curl=.35, spread=.16, claw=0., k=1., h=.0014):
    """Right hand, wrist at 0, fingers towards -z, palm looks to -y, thumb towards +x."""
    s = Clay((-.085, -.10, -.235 - claw * .4), (.10, .05, .05), h); s.ell((0, .0, -.046), (.037 * k, .0155 * k, .042), .008); s.cap((0, 0, .045), (0, 0, -.020), .0255 * k, .024 * k, .012)
    def finger(b, a, l, r):
        P = [V(*b)]; ang = 0.
        for q in (.44, .31, .25): ang += curl * (1.05 if q < .4 else .7); P.append(P[-1] + V(np.sin(a) * l * q, -np.sin(ang) * l * q, -np.cos(ang) * np.cos(a) * l * q))
        s.chain(P, [r * 1.08, r, r * .92, r * .8], .002)
        if claw: d = P[-1] - P[-2]; d /= np.linalg.norm(d); s.chain([P[-1] - d * .004, P[-1] + d * claw * .5 + V(0, -claw * .12, 0), P[-1] + d * claw * .9 + V(0, -claw * .35, 0)], [r * .72, r * .5, .0012], .001)
    for i in range(4): finger((-.028 + i * .0188, -.002, -.082 + abs(i - 1.6) * .004), (-1.35 + i * .95) * spread, (.066, .080, .086, .078)[i], (.0092, .0102, .0106, .0104)[i] * k)
    finger((.032, -.006, -.030), .85, .076, .0122 * k); s.rough((60, .0011, 2), (220, .0005, 4), band=.005); return s

def arm_up(L=.272, k=1., lean=0., h=.0024):
    m = .075 * k + .01; s = Clay((-m, -m, -L - .06), (m, m, m), h); s.ell((0, 0, -.012), (.056 * k, .056 * k, .062 * k), .01); s.cap((0, 0, -.03), (0, 0, -L), .043 * k, .036 * k, .02)
    if not lean: s.ell((0, -.016, -L * .52), (.036 * k, .034 * k, .082), .018); s.ell((0, .018, -L * .45), (.034 * k, .032 * k, .085), .018)
    s.rough((25, .0018 + .003 * lean, 2), (160, .0006, 4), band=.006); return s
def arm_low(L=.240, k=1., lean=0., h=.0022):
    m = .062 * k + .01; s = Clay((-m, -m, -L - .03), (m, m, m), h); s.ell((0, 0, 0), (.036 * k,) * 3, .01); s.cap((0, 0, 0), (0, 0, -L), .036 * k, .025 * k, .02)
    if not lean: s.ell((.006, 0, -L * .30), (.042 * k, .036 * k, .075), .02)
    else: s.chain([V(.016 * k, -.012, -.03), V(.012 * k, -.014, -L)], .008, .01)
    s.rough((25, .0016 + .003 * lean, 3), (160, .0006, 4), band=.006); return s
def leg_up(L=.385, k=1., lean=0., h=.0028):
    m = .10 * k + .01; s = Clay((-m, -m, -L - .06), (m, m, m), h); s.cap((0, 0, .02), (0, 0, -L), .080 * k, .049 * k, .02); s.ell((0, -.018, -L * .45), (.062 * k, .056 * k, .14), .03) if not lean else s.chain([V(0, -.03, -.06), V(0, -.022, -L)], [.03, .018], .03); s.ell((0, -.020, -L), (.036 * k, .034 * k, .040), .02); s.rough((22, .002 + .004 * lean, 2), (150, .0007, 4), band=.007); return s
def leg_low(L=.375, k=1., lean=0., h=.0026):
    m = .075 * k + .01; s = Clay((-m, -m, -L - .03), (m, m, m), h); s.ell((0, -.010, 0), (.046 * k, .044 * k, .048), .012); s.cap((0, 0, 0), (0, 0, -L), .044 * k, .031 * k, .02)
    if not lean: s.ell((0, .020, -L * .30), (.046 * k, .044 * k, .105), .025)
    s.chain([V(0, -.030 * k, -.05), V(0, -.022 * k, -L * .9)], .010, .014); s.rough((22, .002 + .003 * lean, 3), (150, .0007, 4), band=.007); return s
def foot_bare(k=1., claw=0., h=.0020):
    """Ankle at (0, 0, .07), toes towards -y, big toe at -x."""
    s = Clay((-.075, -.22 - claw, -.01), (.075, .085, .125), h); s.ell((0, .024, .032), (.031 * k, .036, .031), .02); s.chain([V(0, .004, .072), V(-.004, -.055, .046), V(-.004, -.105, .026)], [.036 * k, .031 * k, .025 * k], .015); s.ell((0, -.088, .020), (.042 * k, .034, .020), .012); s.cap((0, 0, .07), (0, 0, .12), .034 * k, .032 * k, .01)
    for i in range(5): x = -.030 + i * .0165; l = (.050, .044, .040, .035, .029)[i]; r = (.0135, .0095, .0090, .0085, .0080)[i]; s.chain([V(x * .95, -.108 + i * .005, .017), V(x * 1.05, -.108 + i * .005 - l * .6, .016), V(x * 1.08, -.108 + i * .005 - l, .010)], [r, r * .95, r * .85], .002); claw and s.chain([V(x * 1.08, -.108 + i * .005 - l, .012), V(x * 1.1, -.108 + i * .005 - l - claw, .003)], [r * .7, .001], .001)
    s.box((0, 0, -.05), (.3, .3, .0515), 0, .001, True); s.rough((60, .0011, 2), band=.006); return s

def trunk(k=1., belly=0., lean=0., fem=0., hunch=0., neck=1, butt=1., h=.0032, seed=1):
    """Chest and belly in the frame of ribs(): shoulders at (+-.215, .01, .19), hips .43 below; neck stump on top."""
    b = max(belly, 0) * .12; s = Clay((-.32 * k, -.26 - b, -.60), (.32 * k, .26 + hunch * .1, .34), h); w = 1 - .10 * fem
    s.ell((0, .004, .060), (.180 * k * w, .118 * k, .165), .02); s.cap((-.150, .010, .165), (.150, .010, .165), .066 * k, .066 * k, .05); s.ell((0, .010, -.13), (.146 * k * (1 - .06 * fem), .104 * k, .15), .05); s.cap((0, .008, -.02), (0, .010, -.34), .118 * k * w, .122 * k, .04); s.ell((0, .010, -.36), (.158 * k * (1 + .08 * fem), .120 * k, .125), .05); neck and s.cap((0, .010, .17), (0, .012, .32), .066, .058, .035)
    if butt: [s.ell((x * .095 * butt, .070 * butt, -.42), (.080 * k * butt, .070 * k * butt, .080 * butt), .03) for x in S2]
    if fem: [s.ell((x * .078, -.098, .045), (.062, .055, .060), .02) for x in S2]
    elif not lean: [s.ell((x * .078, -.082, .085), (.085 * k, .046 * k, .062), .02) for x in S2]; [s.ell((x * .10, .088, .08), (.085 * k, .045 * k, .10), .02) for x in S2]
    if belly: s.ell((0, -.045 - b * .4, -.20), (.150 * k + b * .6, .105 + b, .165 + b * .4), .05)
    if hunch: s.ell((0, .10, .14), (.13, .09, .12), .05)
    if lean:
        s.cap((-.05, 0, .10), (-.05, .0, -.12), .112 * k, .100 * k, .03); s.cap((.05, 0, .10), (.05, .0, -.12), .112 * k, .100 * k, .03); s.ell((0, -.150, -.25), (.105, .070, .09), .05, True)
        for i in range(8):
            z = .125 - i * .036; [s.chain([V(x * np.cos(t) * .172 * k, .004 - np.sin(t) * .118 * k, z - .030 * (t + 1.2) / 2.6) for t in np.linspace(-1.2, 1.35, 11)], .0085, .010) for x in S2]
        for x in S2: s.chain([V(x * .02, -.105, .170), V(x * .10, -.090, .192), V(x * .20, -.02, .198)], .0125, .010); s.ell((x * .115, .105, .06), (.060, .018, .085), .02)
        [s.ell((0, .112 + .03 * hunch * np.exp(-((z - .1) / .12) ** 2), z), (.012, .016, .013), .010) for z in np.arange(-.36, .24, .036)]
    s.rough((20, .003 + .004 * lean, seed), (120, .0009, 4), band=.009); return s

def nape(a, b, c, r, lean=0., h=.0030):
    """Neck between a bent back and the head."""
    a, b, c = (np.asarray(p, float) for p in (a, b, c)); m = (b + c) / 2 + V(0, 0, .02); P = [a, b, m, c]; s = Clay(np.min(P, 0) - r * 1.8, np.max(P, 0) + r * 1.8, h); s.chain(P, [r * 1.25, r * 1.02, r * .90, r * .80], r * .5); [s.chain([b + V(x * r * .7, -r * .5, 0), m + V(x * r * .75, -r * .45, 0), c + V(x * r * .55, -r * .5, 0)], r * .18, r * .25) for x in S2]
    if lean: [s.ell(P[i] + (P[i + 1] - P[i]) * t + V(0, r * .62, r * .55), (r * .22,) * 3, r * .2) for i in (1, 2) for t in (0, .5)]
    s.rough((40, .0022, 3), (120, .0010, 4), band=.008); s.far = tubes([(P, [r * 1.25, r, r * .9, r * .8], 5)]); return s
def person(f, hands, feet, chest=(0, 0, 1.235), chest_r=(0, 0, 0), hip=(0, .01, .805), hip_r=(0, 0, 0), head_at=(0, -.010, 1.565), head_r=(-4, 0, 0), elbows=((-.6, .5, -.4), (.6, .5, -.4)), knees=((-.25, -1, 0), (.25, -1, 0)), face={}, body={}, k=1., skin='skin', bare='', claw=0., lift=.05, hand_k=1.):
    """hands like skeleton(); an open hand has dict(open=curl, at=wrist, dir=fingers, palm=direction). bare: letters of what is seen: a(rms) l(egs) t(runk) f(eet)."""
    C, H = rot(*chest_r), rot(*hip_r); chest, hip = V(*chest), V(*hip); hd = np.asarray(head_at, float) + (0, 0, lift); lean = body.get('lean', 0.); key = lambda n, d: n + '_' + '_'.join(f'{a}{d[a]}' for a in sorted(d)).replace('.', '')
    if 't' in bare: f.put('Rumpf', canon(key('rumpf', body), lambda: trunk(**body)), skin, C, t=chest, tris=6.); f.far[len(f.parts) - 1] = (lambda P: ((P[0] @ C.T + chest).astype(np.float32), P[1]))(star(canon(key('rumpf', body), None)[0], 12, 8))
    if not body.get('neck', 1): f.clay('Nacken', nape(chest + C @ V(0, .012, .150), chest + C @ V(0, .012, .215), hd + rot(*head_r) @ V(0, .022, -.075) * HEAD, .070 * min(k, 1.35), lean), skin, 1.6)
    fc = canon(key('kopf', face), lambda: head(**face)); f.put('Kopf', fc, skin, rot(*head_r), HEAD, hd, tris=6.5, far=star(fc[0]))
    J = {}
    for i, x in enumerate(S2):
        n = 'RL'[i]; a = chest + C @ V(x * .217, .008, .180); q = hands[i]; mir = np.diag([1, 1 if i == 0 else -1, 1]).astype(np.float32)
        if q is None: q = dict(open=.45, at=a + V(x * .06, -.04, -.50), dir=(0, -.15, -1), palm=(-x, 0, 0))
        if 'open' in q:
            m, w = ik(a, V(*q['at']), .272, .240, elbows[i]); z = -np.asarray(q['dir'], float); z /= np.linalg.norm(z); y = -np.asarray(q['palm'], float); y = y - z * (y @ z); y /= np.linalg.norm(y); R = np.stack([np.cross(y, z), y, z], 1) @ np.diag([1. if i == 0 else -1., 1, 1]); hc = q['open']; cl = claw
            f.put('Hand' + n, canon(f'handoffen_{int(hc*100)}_{int(cl*1000)}_{int(hand_k*100)}', lambda: hand_open(hc, claw=cl, k=hand_k)), skin, R, t=w, tris=2.6); J['hand' + n] = w - z * .08
        else:
            at_ = np.asarray(q['at'], float); R = frame(np.asarray(q['axis'], float), q['back']); w0 = at_ + R @ V(.082, 0, 0); m, w = ik(a, w0, .272, .240, elbows[i]); at_ = at_ + (w - w0); f.put('Hand' + n, canon(f'faust_{int(hand_k*100)}', lambda: hand_grip(k=hand_k)), skin, R @ mir, t=at_, tris=2.4); J['hand' + n] = at_
        if 'a' in bare:
            for nm, p, r, fn, kk in (('Oberarm', a, m, arm_up, .272), ('Unterarm', m, w, arm_low, .240)): L = np.linalg.norm(np.asarray(r) - p); z = (np.asarray(p) - r) / L; P = canon(f'{nm}_{int(k*100)}_{int(lean*10)}', lambda: fn(kk, k, lean)); f.put(nm + n, (P[0] * V(1, 1, L / kk), *P[1:]), skin, frame(z, np.cross((0, 1, 0), z)), t=p, tris=1.6)
        J['shoulder' + n], J['elbow' + n], J['wrist' + n] = a, m, w; a = hip + H @ V(x * .100, -.004, 0); fx, fy, ang, fz = (*feet[i], .072)[:4]; kn, b = ik(a, (fx, fy, fz), .385, .375, knees[i])
        if 'l' in bare:
            for nm, p, r, fn, kk in (('Oberschenkel', a, kn, leg_up, .385), ('Schienbein', kn, b, leg_low, .375)): L = np.linalg.norm(np.asarray(r) - p); z = (np.asarray(p) - r) / L; P = canon(f'{nm}_{int(k*100)}_{int(lean*10)}', lambda: fn(kk, k, lean)); f.put(nm + n, (P[0] * V(1, 1, L / kk), *P[1:]), skin, frame(z, np.cross(-np.asarray(knees[i], float), z)), t=p, tris=1.8)
        if 'f' in bare: f.put('Fuss' + n, canon(f'fussnackt_{int(k*100)}_{int(claw*1000)}', lambda: foot_bare(min(k, 1.15), claw * .5)), skin, rot(0, 0, ang) @ np.diag([-x, 1, 1]), t=(b[0], b[1], b[2] - .072), tris=1.7)
        J['leg' + n], J['knee' + n], J['ankle' + n] = a, kn, b
    J.update(chest=chest, C=C, hip=hip, H=H, head=V(*hd), HR=rot(*head_r)); f.J = J; return J
def on_head(f, J, name, clay, mat='hair', tris=2.5, k=1.): f.clay(name, clay, mat, tris, R=J['HR'], k=k * (1.04 if name == 'Helm' else HEAD), t=J['head'] + J['HR'] @ V(0, 0, .010 if name == 'Helm' else 0)); return f      # helmets are made for the skull
