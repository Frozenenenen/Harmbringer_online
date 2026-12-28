"""Things that stand around in the country (kinds heuhaufen, garben, karren, holzstapel, bienenkoerbe, vogelscheuche, zaun, wegkreuz, meiler, steine, moortuempel, kogge)."""
import cv2
import numpy as np
from houses_old import *


def small(den=60): m = basics(den); m.deep = 0.; m.bury = .8; return m


def straw(m, w, h, tone=(196, 170, 108)):
    p = new(m, w, h, tone); k = p.rng.normal(1, .13, (max(4, int(h * 5)), int(w * 26))).astype(np.float32); p.a *= cv2.resize(k, (p.W, p.H), interpolation=cv2.INTER_LINEAR)[..., None]; p.rough(.07, .10); p.dirt(h * .5, .3); return p


def lathe(m, x, y, prof, p, n=12, wob=0., seed=1):
    """Turned body from (radius, height) pairs, smooth shaded."""
    g = np.random.default_rng(seed); T = np.linspace(0, 2 * np.pi, n + 1); j = g.uniform(1 - wob, 1 + wob, (len(prof), n)); j = np.c_[j, j[:, 0]]; L = np.r_[0, np.cumsum([np.hypot(a[0] - b[0], a[1] - b[1]) for a, b in zip(prof, prof[1:])])]
    for k in range(len(prof) - 1):
        (r0, z0), (r1, z1) = prof[k], prof[k + 1]; s = np.array([z1 - z0, r0 - r1]); s = s / (np.linalg.norm(s) + 1e-9)
        for i in range(n):
            a, b = T[i], T[i + 1]; q = lambda t, r, z, w: (x + np.cos(t) * r * w, y + np.sin(t) * r * w, z); N = lambda t: (np.cos(t) * s[0], np.sin(t) * s[0], s[1]); u0, u1 = p.w * i / n, p.w * (i + 1) / n; v0, v1 = L[k] / L[-1] * p.h, L[k + 1] / L[-1] * p.h
            P = [q(a, r0, z0, j[k][i]), q(b, r0, z0, j[k][i + 1])] + ([q(b, r1, z1, j[k + 1][i + 1]), q(a, r1, z1, j[k + 1][i])] if r1 > .01 else [(x, y, z1)]); m.face(P, p, [(u0, v0), (u1, v0)] + ([(u1, v1), (u0, v1)] if r1 > .01 else [((u0 + u1) / 2, v1)]), N((a + b) / 2), [N(a), N(b)] + ([N(b), N(a)] if r1 > .01 else [N((a + b) / 2)]))


def heuhaufen_a():
    """Haystack around its pole."""
    m = small(); p = straw(m, 8, 4); lathe(m, 0, 0, [(1.5, -.8), (1.55, .1), (1.7, .8), (1.45, 1.7), (.85, 2.6), (0, 3.2)], p, 13, .06); bar(m, (0, 0, 3), (.05, 0, 3.7), .1); return m


def heuhaufen_b():
    """Low broad heap."""
    m = small(); p = straw(m, 8, 4, (186, 164, 106)); lathe(m, 0, 0, [(1.9, -.8), (2.0, .1), (1.8, .8), (1.1, 1.6), (0, 2.1)], p, 13, .09, 5); return m


def garben_a():
    """Shocks of sheaves in the stubble."""
    m = small(); p = straw(m, 3, 1.6, (206, 176, 104))
    for i, (x, y) in enumerate(((-.9, -.4), (.8, -.7), (.1, .8), (1.5, .9))): lathe(m, x, y, [(.42, -.5), (.40, .1), (.24, .72), (.20, .85), (.40, 1.45), (.12, 1.6), (0, 1.55)], p, 8, .08, i)
    return m


def wheel(m, x, y, z, r, p, t=.12):
    """Cart wheel in the plane x = const."""
    n = 10
    for k in range(n):
        a, b = 2 * np.pi * k / n, 2 * np.pi * (k + 1) / n; q = lambda t0, R, X: (X, y + np.cos(t0) * R, z + np.sin(t0) * R)
        for X, o in ((x - t / 2, -1), (x + t / 2, 1)): m.face([q(a, r * .8, X), q(b, r * .8, X), q(b, r, X), q(a, r, X)], p, [(0, 0), (.6, 0), (.6, .2), (0, .2)], (o, 0, 0))
        m.face([q(a, r, x - t / 2), q(b, r, x - t / 2), q(b, r, x + t / 2), q(a, r, x + t / 2)], p, [(0, 0), (.6, 0), (.6, .12), (0, .12)], (0, np.cos(a), np.sin(a)))
    for k in range(4): a = np.pi * k / 4; d = np.array([0, np.cos(a), np.sin(a)]) * r * .82; bar(m, np.array([x, y, z]) - d, np.array([x, y, z]) + d, .07, p)


def cart(m, load):
    b = boards(m, 3, .8, (128, 104, 78)); light = new(m, 6, .3, (112, 88, 64)); light.rough(.08, .1); m.box((-.75, -1.4, .75), (.75, 1.4, .85), b); [m.box((x - .04, -1.4, .85), (x + .04, 1.4, 1.35), b, "u") for x in (-.75, .75)]; m.box((-.75, 1.36, .85), (.75, 1.44, 1.35), b, "u"); [wheel(m, x, .1, .62, .62, light) for x in (-.95, .95)]; bar(m, (-1.05, .1, .62), (1.05, .1, .62), .1, light, True); [bar(m, (x, -1.3, .8), (x * .8, -3.1, .25), .09, light, True) for x in (-.5, .5)]
    if load: p = straw(m, 5, 2); lathe(m, 0, .1, [(.72, .85), (.98, 1.4), (.85, 1.9), (.4, 2.25), (0, 2.35)], p, 11, .08)


def karren_a(): m = small(); cart(m, True); return m


def karren_b():
    """Cart with sacks and barrels."""
    m = small(); cart(m, False); s = new(m, 1.6, 1, (178, 160, 126)); s.rough(.05, .1); [rock(m, x, y, 1.12, .36, .30, .30, s, i, 30 * i, 7, 4, .7) for i, (x, y) in enumerate(((-.35, .7), (.3, .9), (0, .3)))]; t = boards(m, 1.8, .8, (134, 100, 68), 10); t.rect(0, .15, 1.8, .06, (60, 56, 52)); t.rect(0, .6, 1.8, .06, (60, 56, 52)); lathe(m, .3, -.6, [(.26, .85), (.33, 1.2), (.26, 1.6), (0, 1.6)], t, 9); lathe(m, -.35, -.75, [(.26, .85), (.33, 1.2), (.26, 1.6), (0, 1.6)], t, 9); return m


def holzstapel_a():
    """Stacked firewood between stakes."""
    m = small(); p = new(m, 3, 1.4, (52, 40, 32)); g = p.rng
    for r in range(7):
        for x in np.arange(.1, 3, .22): c = np.array((186, 150, 106)) * g.uniform(.78, 1.1); q = tuple(int(v) for v in p.px(x + .11 * (r % 2), .1 + r * .195)); cv2.circle(p.a, q, int(.105 * p.d), tuple((c * .55).tolist()), -1, cv2.LINE_AA); cv2.circle(p.a, q, int(.09 * p.d), tuple(c.tolist()), -1, cv2.LINE_AA)
    s = new(m, 1.2, 1.4, (106, 84, 64)); [s.rect(0, r * .2, 1.2, .05, (48, 38, 32)) for r in range(8)]; s.rough(.08, .1); m.box((-1.5, -.5, -.5), (1.5, .5, 1.4), p, "ulrt"); m.box((-1.5, -.5, -.5), (1.5, .5, 1.4), s, "ufb"); [bar(m, (x, y, -.5), (x, y, 1.7), .1) for x in (-1.58, 1.58) for y in (-.35, .35)]; return m


def bienenkoerbe_a():
    """Straw bee hives on a bench below a small roof, as on the heath."""
    m = small(); p = straw(m, 2.2, 1, (190, 158, 102)); [p.rect(0, z, 2.2, .025, (120, 92, 58)) for z in np.arange(.1, 1, .12)]; b = boards(m, 3.4, .8, (124, 106, 86)); m.box((-1.7, -.35, .45), (1.7, .35, .55), b); [m.box((x - .06, y - .06, -.8), (x + .06, y + .06, 1.75), m.wood, "ut") for x in (-1.6, 1.6) for y in (-.45, .5)]
    for x in (-1.15, -.38, .38, 1.15): lathe(m, x, 0, [(.30, .55), (.32, .75), (.24, 1.0), (0, 1.14)], p, 9); m.face([(x - .06, -.33, .6), (x + .06, -.33, .6), (x + .06, -.33, .72), (x - .06, -.33, .72)], m.dark, [(0, 0), (.1, 0), (.1, .1), (0, .1)], (0, -1, 0))
    roof = thatch(m, 4.2, 1.4, OLDREED); m.thick = .14; slab(m, [(-2, -.85, 1.62), (2, -.85, 1.62), (2, .7, 2.1), (-2, .7, 2.1)], roof, [(0, 0), (4, 0), (4, 1.4), (0, 1.4)], (0, -.3, 1), edges=[(0, (0, -1, 0), .02), (1, (1, 0, 0), .02), (3, (-1, 0, 0), .02)]); return m


def vogelscheuche_a():
    """Scarecrow in an old smock."""
    m = small(); c = new(m, 1.6, 1.4, (122, 96, 78)); c.rough(.06, .15); [c.rect(x, z, .25, .25, (142, 66, 54) if k % 2 else (92, 104, 112)) for k, (x, z) in enumerate(((.2, .3), (.9, .7), (.6, .1)))]; p = straw(m, 1.6, .8); bar(m, (0, 0, -.8), (0, 0, 2.0), .1); bar(m, (-1.0, 0, 1.45), (1.0, .05, 1.5), .08, ends=True); lathe(m, 0, 0, [(.48, .5), (.36, 1.1), (.26, 1.6), (.08, 1.7)], c, 8, .08); [m.box((min(x, x + .62 * s), -.13, 1.34), (max(x, x + .62 * s), .13, 1.6), c) for x, s in ((.2, 1), (-.2, -1))]; lathe(m, 0, 0, [(.08, 1.68), (.2, 1.82), (.2, 2.0), (0, 2.12)], p, 8); lathe(m, 0, 0, [(.42, 1.98), (.2, 2.06), (.14, 2.35), (0, 2.38)], m.dark, 9); [lathe(m, x, .02, [(.1, 1.42), (.16, 1.5), (0, 1.62)], p, 5) for x in (-.95, .95)]; return m


def zaun_a():
    """Woven hurdle fence, one length."""
    m = small(); p = new(m, 3, 1.1, (112, 90, 68)); [p.rect(0, z, 3, .03, (58, 46, 38)) for z in np.arange(.05, 1.1, .10)]; x = np.arange(p.W) / p.d; z = (p.H - np.arange(p.H)) / p.d; p.a *= (1 + .22 * np.sin(x[None] * 10.5 + np.pi * np.floor(z[:, None] / .10)))[..., None]; p.rough(.08, .1); m.box((-1.5, -.06, -.5), (1.5, .06, 1.0), p, "u"); [bar(m, (a, 0, -.7), (a + .03, 0, 1.25), .1, ends=True) for a in (-1.48, -.75, 0, .75, 1.48)]; return m


def zaun_b():
    """Rail fence of split oak."""
    m = small(); w = new(m, 6, .3, (128, 114, 96)); w.rough(.08, .12); [bar(m, (a, 0, -.7), (a, .02, 1.2), .15, w, True) for a in (-1.5, 0, 1.5)]; [bar(m, (-1.6, .06 * s, z), (1.6, -.05 * s, z + .05 * s), .09, w, True, .14) for z, s in ((.35, 1), (.70, -1), (1.02, 1))]; return m


def wegkreuz_a():
    """Wooden wayside cross with a little roof."""
    m = small(); w = new(m, 6, .3, (112, 90, 70)); w.rough(.07, .1); bar(m, (0, 0, -.8), (0, 0, 2.7), .2, w, True); bar(m, (-.75, 0, 1.95), (.75, 0, 1.95), .18, w, True); f = new(m, .5, 1, (196, 172, 140)); f.rough(.03, .08); m.box((-.09, -.2, 1.35), (.09, -.1, 2.15), f); bar(m, (0, -.14, 1.95), (-.5, -.14, 2.05), .07, f); bar(m, (0, -.14, 1.95), (.5, -.14, 2.05), .07, f); s = boards(m, 1, .4)
    [slab(m, [(o * .62, -.35, 2.35), (o * .62, .25, 2.35), (0, .25, 2.85), (0, -.35, 2.85)], s, [(0, 0), (.6, 0), (.6, .4), (0, .4)], (o, 0, 1), .05) for o in (-1, 1)]; k = rockskin(m, w=2, h=1); [rock(m, np.cos(a) * .38, np.sin(a) * .38, .02, .26, .22, .22, k, i, i * 40, 6, 3) for i, a in enumerate(np.arange(0, 6.2, 1.25))]; return m


def wegkreuz_b():
    """Old stone cross of atonement."""
    m = small(); s = rockskin(m, (150, 146, 134), 2, 2, .7); bar(m, (0, 0, -.8), (.06, 0, 1.75), .42, s, True, .22); bar(m, (-.55, 0, 1.22), (.62, 0, 1.18), .40, s, True, .22); return m


def meiler_a():
    """Charcoal kiln, smoking slightly, with its ladder."""
    m = small(); p = new(m, 9, 3.4, (78, 68, 58)); p.rough(.08, .2); g = np.clip(cv2.resize(p.rng.normal(0, 1, (6, 16)).astype(np.float32), (p.W, p.H), interpolation=cv2.INTER_CUBIC) - .3, 0, .7)[..., None]; p.a = p.a * (1 - g) + np.array([86, 92, 58], np.float32) * g; [p.rect(x, .5, .16, .16, (24, 20, 18)) for x in np.arange(.3, 9, .8)]; lathe(m, 0, 0, [(2.3, -.8), (2.25, .1), (1.95, 1.0), (1.3, 1.9), (.45, 2.35), (.3, 2.3)], p, 14, .04); lathe(m, 0, 0, [(.34, 2.28), (0, 2.25)], m.dark, 8)
    [bar(m, (x, -2.9, -.1), (x, -1.0, 2.3), .09) for x in (-.22, .22)]; [bar(m, (-.22, -2.9 + 1.9 * k, 2.4 * k - .05), (.22, -2.9 + 1.9 * k, 2.4 * k - .05), .06) for k in np.linspace(.1, .9, 7)]; w = new(m, 6, .3, (132, 104, 76)); w.rough(.08, .1); [bar(m, (2.6 + .24 * (i % 4), -.9, .12 + .22 * (i // 4)), (2.6 + .24 * (i % 4), .9, .12 + .22 * (i // 4)), .2, w, True) for i in range(8)]; return m


def steine_a(): m = small(); s = rockskin(m, (140, 137, 128), 3, 2); [rock(m, x, y, r * .15, r * 1.1, r * .85, r * .8, s, i, i * 50, 7, 3) for i, (x, y, r) in enumerate(((0, 0, .62), (.85, .3, .4), (-.75, .35, .45), (.2, -.7, .34), (-.5, -.6, .25), (1.1, -.5, .22)))]; return m
def steine_b(): m = small(); s = rockskin(m, (150, 142, 128), 3, 2, .3); [rock(m, x, y, r * .1, r * 1.2, r * .8, r * .6, s, i + 9, i * 70, 7, 3) for i, (x, y, r) in enumerate(((-.3, .1, .55), (.6, -.3, .5), (.3, .65, .3), (-.9, -.4, .25)))]; return m


def granite(seed, color, r):
    """Boulder left by the ice: rounded granite with lichen, half in the ground."""
    m = small(); s = rockskin(m, color, 5, 3, .6); g = s.rng; dots = g.random((s.H // 3, s.W // 3)).astype(np.float32); dots = cv2.resize(dots, (s.W, s.H), interpolation=cv2.INTER_NEAREST)[..., None]; s.a *= 1 + .16 * (dots > .85) - .16 * (dots < .12); i = len(m.f); rock(m, 0, 0, r[2] * .35, *r, s, seed, 0, 11, 6, .92)
    q = np.random.default_rng(seed); C = np.array([0, 0, r[2] * .35]); R = np.array(r); m.f[i:] = [(P, p, uv, np.array([(lambda v: v / np.linalg.norm(v))((x - C) / R ** 1.6) for x in P])) for P, p, uv, _ in m.f[i:]]; return m


def findling_a(): return granite(3, (142, 136, 126), (1.6, 1.25, 1.05))
def findling_b(): return granite(6, (142, 134, 126), (1.4, 1.3, 1.2))
def findling_c(): return granite(9, (126, 126, 122), (1.8, 1.1, .85))


def moortuempel_a():
    """Dark pool in the bog with a mossy rim."""
    m = small(40); w = new(m, 4, 4, (38, 46, 44)); w.rough(.03, .12); rim = new(m, 8, 1, (92, 96, 54)); rim.rough(.1, .15); g = np.random.default_rng(2); n = 13; R = [1.6 * g.uniform(.8, 1.15) for _ in range(n)]; q = lambda i, k, z: (np.cos(2 * np.pi * i / n) * R[i % n] * k * 1.25, np.sin(2 * np.pi * i / n) * R[i % n] * k * .9, z)
    for i in range(n): m.face([q(i, 1, .05), q(i + 1, 1, .05), (0, 0, .05)], w, [(2 + 2 * np.cos(2 * np.pi * i / n), 2 + 2 * np.sin(2 * np.pi * i / n)), (2 + 2 * np.cos(2 * np.pi * (i + 1) / n), 2 + 2 * np.sin(2 * np.pi * (i + 1) / n)), (2, 2)], (0, 0, 1)); u = 8 * i / n; m.face([q(i, .96, .02), q(i + 1, .96, .02), q(i + 1, 1.12, .16), q(i, 1.12, .16)], rim, [(u, 0), (u + .6, 0), (u + .6, .4), (u, .4)], (0, 0, 1)); m.face([q(i, 1.12, .16), q(i + 1, 1.12, .16), q(i + 1, 1.3, -.4), q(i, 1.3, -.4)], rim, [(u, .4), (u + .6, .4), (u + .6, 1), (u, 1)], (0, 0, 1))
    return m


def kogge_a():
    """Hanseatic cog under sail."""
    m = basics(30); m.deep = 0.; hull = boards(m, 16, 3.4, (112, 82, 56), 60); hull.a[:] = np.array([112, 82, 56]); [hull.rect(0, z, 16, .07, (62, 46, 34)) for z in np.arange(.1, 3.4, .36)]; hull.rough(.06, .1); deck = boards(m, 6, 4, (156, 130, 98)); L = 7.0; n = 12; X = np.linspace(-L, L, n + 1); W = lambda x: 2.5 * (1 - abs(x / L) ** 2.6) + .12; Z = lambda x: 1.5 + 1.5 * (x / L) ** 2; K = lambda x: -.9 + 1.0 * abs(x / L) ** 3
    for i in range(n):
        a, b = X[i], X[i + 1]; u, v = (a + L) * 16 / (2 * L), (b + L) * 16 / (2 * L)
        for o in (-1, 1): m.face([(o * W(a) * .45, a, K(a)), (o * W(b) * .45, b, K(b)), (o * W(b), b, Z(b)), (o * W(a), a, Z(a))], hull, [(u, 0), (v, 0), (v, 3.3), (u, 3.3)], (o, 0, 0)); m.face([(o * W(a) * .93, a, Z(a)), (o * W(b) * .93, b, Z(b)), (o * W(b) * .9, b, Z(b) - .7), (o * W(a) * .9, a, Z(a) - .7)], hull, [(u, 3), (v, 3), (v, 2.4), (u, 2.4)], (-o, 0, 0)); m.face([(o * W(a) * .93, a, Z(a)), (o * W(b) * .93, b, Z(b)), (o * W(b), b, Z(b)), (o * W(a), a, Z(a))], m.wood, [(0, 0), (1, 0), (1, .1), (0, .1)], (0, 0, 1))
        m.face([(-W(a) * .9, a, Z(a) - .7), (-W(b) * .9, b, Z(b) - .7), (W(b) * .9, b, Z(b) - .7), (W(a) * .9, a, Z(a) - .7)], deck, [(0, 0), (0, 1.2), (4, 1.2), (4, 0)], (0, 0, 1))
    c = boards(m, 4, 1.2, (134, 100, 70)); [c.rect(x, .5, .3, .5, (34, 28, 24)) for x in np.arange(.3, 4, .7)]; m.box((-1.7, 4.0, 2.2), (1.7, 7.4, 3.5), c, "u"); [m.box((x, y, 3.5), (x + .5, y + .15, 3.95), c, "u") for x in (-1.7, -.6, .5, 1.2) for y in (4.0, 7.25)]; bar(m, (0, -.4, .5), (0, -.4, 12), .34); bar(m, (-4.2, -.8, 10.2), (4.2, -.8, 10.2), .22, ends=True); lathe(m, 0, -.4, [(.5, 11.2), (.7, 12.1), (.6, 12.1), (0, 11.4)], c, 8); bar(m, (0, -6.6, 2.6), (0, -9.2, 4.0), .2)
    s = new(m, 8, 7, (206, 196, 172)); [s.rect(x, 0, 1.33, 7, (158, 62, 50)) for x in (1.33, 4.0, 6.65)]; s.rough(.03, .06); s.beam(0, 5, 8, 5, .06, (150, 136, 112)); s.beam(0, 3, 8, 3, .06, (150, 136, 112)); cols, rows_ = 6, 5; f = lambda i, j: (-4 + 8 * i / cols, -.9 - 1.5 * np.sin(np.pi * j / rows_ * .9) * (1 - .35 * abs(i / cols * 2 - 1) ** 2), 10.1 - 7.0 * j / rows_)
    for i in range(cols):
        for j in range(rows_): m.face([f(i, j + 1), f(i + 1, j + 1), f(i + 1, j), f(i, j)], s, [(8 * i / cols, 7 - 7 * (j + 1) / rows_), (8 * (i + 1) / cols, 7 - 7 * (j + 1) / rows_), (8 * (i + 1) / cols, 7 - 7 * j / rows_), (8 * i / cols, 7 - 7 * j / rows_)], (0, -1, .1))
    [bar(m, (o * 2.3, y, 1.6), (0, -.4, 11.4), .05) for o in (-1, 1) for y in (-.4, 1.4)]; flag = new(m, 1.6, .8, (176, 48, 42)); flag.rect(0, .4, 1.6, .4, (222, 214, 196)); m.face([(0, -.4, 12.1), (0, 1.4, 12.0), (0, 1.4, 12.7), (0, -.4, 12.9)], flag, [(0, 0), (1.6, 0), (1.6, .8), (0, .8)], (1, 0, 0)); bar(m, (0, -.4, 12), (0, -.4, 13), .08); return m
