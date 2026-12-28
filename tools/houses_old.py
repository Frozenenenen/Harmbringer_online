"""Old and broken things: barrow, megaliths, witches' altar, ruins (kinds huegelgrab, grosssteingrab, steinkreis, hexenaltar, ruine, grabstein)."""
import cv2
import numpy as np
from church_parts import *


def rockskin(m, color=(136, 132, 122), w=6, h=4, moss=.5):
    p = new(m, w, h, color); p.rough(.07, .13); g = cv2.resize(p.rng.normal(0, 1, (6, 9)).astype(np.float32), (p.W, p.H), interpolation=cv2.INTER_CUBIC)[..., None]; a = np.clip(g - .4, 0, 1) * moss; p.a = p.a * (1 - a) + np.array([116, 122, 78], np.float32) * a; q = p.rng.normal(0, 1, (40, 60)).astype(np.float32); q = cv2.resize(q, (p.W, p.H), interpolation=cv2.INTER_CUBIC)[..., None]; p.a *= 1 - .20 * (np.abs(q) < .10); return p


def rock(m, x, y, z, rx, ry, rz, p, seed=1, turn=0., n=8, rings=4, sharp=.75):
    """Boulder; z is its middle. Uneven, faceted."""
    g = np.random.default_rng(seed); c, s = np.cos(np.radians(turn)), np.sin(np.radians(turn)); R = []
    for k in range(rings + 1):
        t = -np.pi / 2 + np.pi * k / rings; e = np.sign(np.cos(t)) * abs(np.cos(t)) ** sharp; row_ = []
        for i in range(n): a = 2 * np.pi * (i + .5 * (k % 2)) / n; j = g.uniform(.86, 1.12); u, v = np.cos(a) * rx * e * j, np.sin(a) * ry * e * j; row_.append((x + u * c - v * s, y + u * s + v * c, z + np.sign(np.sin(t)) * abs(np.sin(t)) ** sharp * rz * g.uniform(.94, 1.05)))
        R.append(row_)
    R[0] = [(a, b, min(c0, -m.bury)) for a, b, c0 in R[1]] if z - rz < .3 and m.bury else R[0]; o0 = g.uniform(0, .4); uv = lambda i, k: ((o0 + i / n * .6) * p.w, (.05 + .9 * k / rings) * p.h); C = np.array([x, y, z])
    for k in range(rings):
        for i in range(n):
            j = (i + 1) % n; q = [(R[k][i], uv(i, k)), (R[k][j], uv(i + 1, k)), (R[k + 1][j], uv(i + 1, k + 1)), (R[k + 1][i], uv(i, k + 1))]
            for T in ((0, 1, 2), (0, 2, 3)): P = [q[t][0] for t in T]; m.face(P, p, [q[t][1] for t in T], np.mean(P, 0) - C)


def heap(m, r, h, p, n=24, rings=7, seed=4, flare=1.35, down=5.):
    """Grassy mound: round top, running out flat and going on below the ground."""
    g = np.random.default_rng(seed); K = np.linspace(0, 1, rings + 1); prof = [(r * flare * k, h * (np.cos(np.pi * min(1, k * 1.0)) * .5 + .5)) for k in K[1:]] + [(r * flare * 1.12, -down)]; R = [[(np.cos(a) * d * g.uniform(.97, 1.03), np.sin(a) * d * g.uniform(.97, 1.03), z * g.uniform(.97, 1.03)) for a in np.linspace(0, 2 * np.pi, n, False)] for d, z in prof]; S = r * flare * 1.15
    uv = lambda q: ((q[0] / S * .5 + .5) * p.w, (q[1] / S * .5 + .5) * p.h); nor = lambda q: (lambda v: v / np.linalg.norm(v))(np.array([q[0], q[1], S * .9 + 0 * q[2]])); top = (0, 0, h)
    for i in range(n): P = [R[0][i], R[0][(i + 1) % n], top]; m.face(P, p, [uv(q) for q in P], (0, 0, 1), [nor(q) for q in P])
    for k in range(len(R) - 1):
        for i in range(n): P = [R[k][i], R[k][(i + 1) % n], R[k + 1][(i + 1) % n], R[k + 1][i]]; m.face(P, p, [uv(q) for q in P], (P[0][0] + P[1][0], P[0][1] + P[1][1], S), [nor(q) for q in P])
    return lambda x, y: h * (np.cos(np.pi * min(1, np.hypot(x, y) / (r * flare))) * .5 + .5)


def heath(m, w=8, tone=(104, 96, 72), bloom=.35):
    p = new(m, w, w, tone); G = lambda k, s: cv2.resize(p.rng.normal(0, s, (k, k)).astype(np.float32), (p.W, p.H), interpolation=cv2.INTER_CUBIC)[..., None]; p.a *= 1 + G(9, .09) + G(60, .10) + G(150, .08)
    for c, t, s in (((112, 118, 72), .2, .8), ((122, 88, 112), .5, bloom * 2)): a = np.clip(G(14, 1) - t, 0, .6) * s; p.a = p.a * (1 - a) + np.array(c, np.float32) * a * (1 + G(120, .14))
    return p


def huegelgrab_a():
    """The lich's barrow: Bronze Age mound with a kerb of boulders and a stone passage, a faint light inside."""
    m = basics(40); m.deep = 0.; m.bury = 2.4; p = heath(m, 9, (100, 91, 74), .22); s = rockskin(m, (150, 145, 134)); yy, xx = np.mgrid[0:p.H, 0:p.W]; d = np.clip((np.hypot(xx / p.W - .5, yy / p.H - .5) - .33) / .09, 0, 1)[..., None]; p.a = p.a * (1 - d) + np.array([96, 90, 84], np.float32) * p.a / p.a.mean() * d; g = np.random.default_rng(8); z = heap(m, 9.4, 6.4, p)
    for k in range(26):
        a = 2 * np.pi * k / 26
        if abs((a - 1.5 * np.pi + np.pi) % (2 * np.pi) - np.pi) < .25: continue
        x, y = np.cos(a) * 9.6, np.sin(a) * 9.6; r = g.uniform(.65, 1.05); rock(m, x, y, z(x, y) + r * .15, r * 1.15, r * .8, r * 1.2, s, k, np.degrees(a) + 90, 7, 3)
    for x in (-1.5, 1.5):
        for y, h in ((-10.6, 1.5), (-8.8, 1.7), (-7.2, 1.8)): rock(m, x, y, h * .55, .55, .95, h * .95, s, int(y * -7 + x), 0, 7, 3, .5)
    rock(m, 0, -10.2, 3.0, 2.5, 1.0, .45, s, 71, 4, 9, 3, .5); rock(m, 0, -8.0, 3.2, 2.4, 1.3, .5, s, 72, -3, 9, 3, .5); dark = new(m, 2, 2, (18, 14, 24)); glow = dark.rng; yy, xx = np.mgrid[0:dark.H, 0:dark.W]; d = np.hypot(xx / dark.W - .5, yy / dark.H - .75); dark.a += np.array([112, 60, 150], np.float32) * np.clip(1 - d * 2.2, 0, 1)[..., None] ** 1.6
    m.face([(-1.4, -8.6, -1), (1.4, -8.6, -1), (1.4, -8.6, 2.9), (-1.4, -8.6, 2.9)], dark, [(0, 0), (2, 0), (2, 2), (0, 2)], (0, -1, 0)); path = new(m, 3, 3, (88, 82, 74)); path.rough(.08, .12); m.face([(-1.3, -12.4, -.5), (1.3, -12.4, -.5), (1.2, -8.6, .35), (-1.2, -8.6, .35)], path, [(0, 0), (3, 0), (3, 3), (0, 3)], (0, 0, 1)); [rock(m, x, y, z(x, y) + .2, .6, .5, .5, s, i + 40, i * 40, 6, 3) for i, (x, y) in enumerate(((3, 4), (-4.5, 2), (5, -3), (-2, 6.6)))]; return m


def grosssteingrab_a():
    """Megalithic grave: boulders carry four capstones, a frame of kerb stones around."""
    m = basics(40); m.deep = 0.; m.bury = 2.4; s = rockskin(m, moss=.7); g = np.random.default_rng(3)
    for x in (-1.5, 1.5): [rock(m, x + g.uniform(-.1, .1), y, .5, .62, .85, 1.5, s, int(y * 9 + x * 5 + 90), g.uniform(-12, 12), 7, 3, .6) for y in np.arange(-4.2, 4.4, 1.7)]
    [rock(m, 0, y, .4, .9, .5, 1.4, s, 7 + k, 0, 7, 3, .6) for k, y in enumerate((4.9,))]; [rock(m, g.uniform(-.2, .2), y, 2.35 + g.uniform(-.1, .15), 2.6, 1.15, .62, s, 20 + k, g.uniform(-8, 8), 9, 4, .7) for k, y in enumerate((-3.6, -1.1, 1.4, 3.9))]
    for x in (-3.9, 3.9): [rock(m, x + g.uniform(-.25, .25), y, -.1, .55, .7, g.uniform(.9, 1.5), s, int(y * 5 + x + 60), g.uniform(-30, 30), 6, 3) for y in np.arange(-6.6, 7, 1.9)]
    [rock(m, x, y, -.1, .7, .55, 1.3, s, int(x * 3 + y + 50), g.uniform(-20, 20), 6, 3) for y in (-7.4, 7.4) for x in (-2, 2)]; return m


def steinkreis_a():
    """Stone circle with an altar slab."""
    m = basics(40); m.deep = 0.; m.bury = 4.2; s = rockskin(m, moss=.6); g = np.random.default_rng(5); n = 12
    for k in range(n): a = 2 * np.pi * k / n; h = g.uniform(1.7, 2.9); rock(m, np.cos(a) * 8.6, np.sin(a) * 8.6, h * .2, .85, .55, h * 1.05, s, 30 + k, np.degrees(a) + 90 + g.uniform(-14, 14), 7, 4, .5)
    for a in (75, 105): b = np.radians(a); rock(m, np.cos(b) * 8.7, np.sin(b) * 8.7, 1.1, .8, .7, 3.2, s, a, a + 90, 7, 4, .5)
    rock(m, 0, 8.6, 4.4, 3.3, .85, .55, s, 77, 0, 9, 3, .5); rock(m, 0, 0, 1.15, 2.0, 1.2, .32, s, 78, 12, 9, 3, .5); [rock(m, x, y, .1, .45, .5, .95, s, 80 + i, 20 * i, 6, 3) for i, (x, y) in enumerate(((-1.2, -.4), (1.2, .5), (.9, -.6), (-1, .6)))]; rock(m, 5, -3.8, .0, 1.5, .6, .6, s, 91, 40, 7, 3); return m


def hexenaltar_a():
    """Altar of the witches: slab on boulders, a fire bowl between leaning stones."""
    m = basics(50); m.deep = 0.; m.bury = 2.4; s = rockskin(m, (112, 108, 106), moss=.4); g = np.random.default_rng(9); [rock(m, x, y, .2, .6, .6, 1.2, s, 5 + i, 30 * i, 7, 3) for i, (x, y) in enumerate(((-1.3, -.5), (1.3, -.5), (-1.2, .8), (1.2, .8)))]; rock(m, 0, 0, 1.5, 2.3, 1.5, .4, s, 12, 5, 10, 3, .5)
    for k, a in enumerate((25, 62, 118, 155, 200, 340)): b = np.radians(a); rock(m, np.cos(b) * 4.2, np.sin(b) * 4.0, .8, .7, .5, 2.6 + .5 * (k % 3), s, 20 + k, a + 90, 7, 4, .5)
    iron = new(m, 1, .4, (60, 56, 56)); fire = new(m, 1, 1, (240, 140, 48)); fire.rough(.1, .3); drum(m, 0, 0, .35, 1.8, 2.2, iron, 8, .7); cone(m, 0, 0, .68, 2.18, .01, fire, 8, True, under=False)
    for k in range(5): a = k * 1.26; m.face([(np.cos(a) * .45, np.sin(a) * .45, 2.2), (-np.cos(a) * .45, -np.sin(a) * .45, 2.2), (np.cos(a + 2) * .1, np.sin(a + 2) * .1, 3.3)], fire, [(0, 0), (1, 0), (.5, 1)], (np.sin(a), -np.cos(a), .2))
    skull = new(m, .4, .4, (206, 196, 170)); [rock(m, x, y, 2.0, .22, .26, .22, skull, 60 + i, 0, 6, 3) for i, (x, y) in enumerate(((-1.4, -.6), (1.3, -.7)))]; return m


def shell(m, w, d, H, p, broken, seed, t=.5):
    """Four walls without a roof; their tops are broken away in steps."""
    g = np.random.default_rng(seed); n = 6; c = [(-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2)]
    for k in range(4):
        a, b = np.array(c[k]), np.array(c[(k + 1) % 4]); L = np.hypot(*(b - a)); u = (b - a) / L; o = np.array([u[1], -u[0]]); z = [H * v for v in np.clip(g.uniform(broken[k] - .28, broken[k] + .22, n), .1, 1)]
        for i in range(n):
            P, Q = a + u * L * i / n, a + u * L * (i + 1) / n; z0, z1 = z[i], z[(i + 1)] if i < n - 1 else z[i]; f = lambda s: min(s, p.w)
            for off, s in ((0, 1), (-t, -1)): A, B = P + o * off, Q + o * off; m.face([(*A, 0), (*B, 0), (*B, z1), (*A, z0)], p, [(f(L * i / n), 0), (f(L * (i + 1) / n), 0), (f(L * (i + 1) / n), z1), (f(L * i / n), z0)], (*(o * s), 0))
            A, B, C, D = P, Q, Q - o * t, P - o * t; m.face([(*A, z0), (*B, z1), (*C, z1), (*D, z0)], m.dark, [(0, 0), (1, 0), (1, .5), (0, .5)], (0, 0, 1))


def ruin(w, d, H, kind, broken, seed, beams=5):
    m = basics(46); m.bury = 0; p = mass(m, 9, H, kind, .4); [p.rect(x, 1.0, .9, 1.2, (30, 28, 27)) for x in (1.6, 6.2)]; p.arch(3.6, 0, 1.4, 2.2, (28, 25, 24)); p.dirt(H, .55); yy = np.linspace(1, 0, p.H)[:, None, None]; p.a *= 1 - .45 * yy ** 2; shell(m, w, d, H, p, broken, seed); g = np.random.default_rng(seed + 1); ash = lawn(m, [(-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2)], .12, (74, 68, 62)); char = new(m, 4, .3, (40, 34, 31)); char.rough(.12, .1)
    for i in range(beams): x, y = g.uniform(-w / 2.6, w / 2.6), g.uniform(-d / 2.6, d / 2.6); a = g.uniform(0, 6.28); bar(m, (x, y, .1), (x + np.cos(a) * w * .38, y + np.sin(a) * d * .38, H * g.uniform(.5, 1.05)), .24, char, True)
    s = rockskin(m, (112, 106, 98), 3, 2, .2); [rock(m, g.uniform(-w / 2, w / 2), g.uniform(-d / 2, d / 2), .1, g.uniform(.4, .8), g.uniform(.3, .6), g.uniform(.3, .6), s, i + 3, g.uniform(0, 90), 6, 3) for i in range(6)]; return m


def ruine_a():
    """Burnt house of brick, one gable wall still up."""
    return ruin(8, 9, 4.6, "brick", (.45, .3, .95, .5), 4)


def ruine_b():
    """Fieldstone walls, long abandoned."""
    return ruin(9, 6.5, 3.4, "field", (.5, .8, .35, .6), 9, 3)


def ruine_c():
    """Clay and oak, burnt down to the stumps of its posts."""
    m = ruin(7.4, 8.4, 3.2, "lime", (.35, .5, .7, .3), 15, 4); char = m.dark; [bar(m, (x, y, 0), (x + .1, y, h), .26, char) for x, y, h in ((-3.7, -4.2, 3.4), (3.7, -4.2, 2.2), (3.7, 4.2, 4.4), (-3.7, 4.2, 3.9), (0, 4.2, 4.8), (3.7, 0, 3))]; return m


def ruine_d():
    """Stone house with a chimney that stands alone."""
    m = ruin(8, 7.2, 3.6, "stone", (.3, .55, .6, .8), 21, 5); chimney(m, 1.8, 1.4, 0, 6.2, .7); return m


def grabstein_a():
    """Two leaning grave stones and a wooden cross."""
    m = basics(60); m.deep = 0.; m.bury = 2.4; s = rockskin(m, (148, 142, 130), 2, 2, .7); [rock(m, x, y, z, .55, .16, h, s, i, t, 8, 4, .42) for i, (x, y, z, h, t) in enumerate(((-.8, 0, .3, 1.35, 6), (.9, .5, .15, 1.1, -14)))]; bar(m, (.2, -1.0, -1), (.32, -1.0, 1.5), .13); bar(m, (-.25, -1.0, .95), (.8, -1.0, 1.05), .12, ends=True); return m


def k_heiligenbild_a():
    """Wayside shrine: brick pillar with a niche and a small saddle roof."""
    m = basics(60); p = mass(m, 1.0, 3.0, "brick", .3); p.arch(.22, 1.75, .56, .95, SAND); p.arch(.28, 1.8, .44, .82, (58, 74, 104)); p.arch(.40, 1.82, .20, .55, (178, 142, 92)); cv2.circle(p.a, tuple(int(v) for v in p.px(.5, 2.36)), int(.07 * p.d), (226., 198., 160.), -1, cv2.LINE_AA); q = mass(m, 1.0, 3.0, "brick", .3); walls(m, -.5, .5, -.4, .4, 0, 2.8, p, q, q, q); roof = roof_panel(m, 1.6, 1.2, TILE, .2, .16); m.thick = .08; m.rw = .07
    [m.face([(-.5, y, 2.8), (.5, y, 2.8), (0, y, 3.4)], q, [(0, 2.4), (1, 2.4), (.5, 3)], (0, o, 0)) for y, o in ((-.4, -1), (.4, 1))]; saddle(m, -.5, .5, -.55, .55, 2.8, .6, roof, .14); cross(m, 0, 0, 3.4, .7); b = stones(m, 1.7, .4); m.box((-.85, -.75, 0), (.85, .7, .25), b, "u"); return m
