"""Landmarks 1: cathedrals and great churches, close to their looks around 1371 (about half their real size)."""
import numpy as np
from church_parts import *

RED = [(168, 100, 80), (158, 92, 74), (178, 110, 88)]


def start(kind, den=22): m = basics(den); m.size = 1024; piers(m, kind); return m


def west(m, kind, w, H, st, door=(2.6, 5.0), win=None, ros=None, blind=()):
    p = mass(m, w, H, kind, 1.0); portal(p, w / 2, *door, st) if door else None
    if ros: rose(p, w / 2, *ros, st)
    if win: [p.lancet(w / 2 + d - win[0] / 2, win[1], win[0], win[2], st) for d in win[3]]
    for z, n, h in blind: frieze(p, z, w, kind); [p.arch(w * (i + .5) / n - .5, z - h, 1.0, h, tuple(c * .72 for c in (BRICK[1] if kind == "brick" else STONE[1]))) for i in range(n)]
    p.dirt(2.2, .35); return p


def minster(m, kind, w, y0, y1, H, gh, roof, st=LIGHT, n=6, aisles=None, choir=5, trans=None, rnd=False, front=None, butt=True, tall=None, choir_h=None):
    """Nave from y0 (west) to y1, with aisles (width, height, rise), transept (y, half length, width) and choir (sides)."""
    L = y1 - y0; ah = aisles[1] + aisles[2] if aisles else 0; win = (1.5, ah + 1.2, H - ah - 2.6) if aisles else (1.8, 2.8, H - 5.0)
    if tall: win = tall
    s = bays(m, L, H, n, kind, win, st, round_=rnd, blind=not rnd and kind == "brick" and not aisles, bars=1 if aisles else 2); nave(m, -w / 2, w / 2, y0, y1, H, gh, s, front or mass(m, w, H + gh, kind), None if choir else mass(m, w, H + gh, kind), roof); xo = w / 2
    if aisles:
        a, h, r = aisles; xo = w / 2 + a; q = bays(m, L, h, n, kind, (1.4, 1.8, h - 3.4), st, round_=rnd); e = mass(m, a + .2, h + r, kind)
        for o in (-1, 1): aisle(m, o * w / 2, o * xo, y0, y1, h, r, q, e, roof)
    if butt: [row(m, o * xo, o, y0, y1, n, (aisles[1] if aisles else H) * .78, d=1.2, w=.8) for o in (-1, 1)]
    if choir:
        k = 2 * (w / 2) * np.sin(np.pi / 2 / choir); ch = choir_h or H; p = bays(m, k, ch, 1, kind, (min(1.5, k * .5), 2.6, ch - 5), st, round_=rnd); apse(m, 0, y1, w / 2, ch, gh * ch / H if choir_h else gh, p, roof, choir)
    if trans:
        y, X, t = trans; g = mass(m, t, H + gh, kind); [g.lancet(t / 2 + d - .8, 3.4, 1.6, H - 5, st, bars=1) for d in (-t * .2, t * .2)] if not rnd else [(g.arch(t / 2 + d - .7, z, 1.4, 2.6, st), g.arch(t / 2 + d - .5, z + .15, 1.0, 2.3, (52, 60, 68))) for d in (-t * .22, t * .22) for z in (2.6, 7.2)]; g.dirt(2); across(m, -X, X, y - t / 2, y + t / 2, H, gh, mass(m, X - w / 2, H, kind), g, roof)
    return m


def twin(m, kind, x, y, a, H, top, h, roof, rows_, st=LIGHT, second=None, extra=0.):
    """Two west towers; second: (height, spire) of the other one."""
    p = bell(m, 2 * a, H, kind, rows_, st, extra=extra); tower(m, -x, y, a, H, p, top, h, roof)
    H2, h2 = second or (H, h); q = p if not second else bell(m, 2 * a, H2, kind, [r for r in rows_ if r[0] + r[3] < H2 - .5], st, extra=extra); tower(m, x, y, a, H2, q, top, h2, roof)


def between(m, x, y0, y1, H, p, roof=None, gh=0.):
    """Block that joins two towers."""
    walls(m, -x, x, y0, y1, 0, H, p, p)
    if roof: across(m, -x, x, y0, y1, H, gh, None, None, roof, over=0.)
    else: m.face([(-x, y0, H), (x, y0, H), (x, y1, H), (-x, y1, H)], m.cap, [(0, 0), (1, 0), (1, 1), (0, 1)], (0, 0, 1))


def w_luebeck_a():
    """St. Mary: brick basilica with flying buttresses and two towers under slender copper spires."""
    m = start("brick"); cu = sheet(m, 5, 22); roof = roof_panel(m, 34, 7.4, LEADT); minster(m, "brick", 8.4, -14, 18, 19, 5.2, cu_roof(m), aisles=(5.2, 9.5, 2.4), n=7); y = -18.4; g = west(m, "brick", 8, 21, LIGHT, (2.8, 5.6), (2.2, 7.4, 8.6, (0,)))
    twin(m, "brick", 6.2, y, 4.2, 30, "broach", 23, cu, [(4.4, 2, 1.5, 4.0), (10.8, 2, 1.5, 4.4), (17.4, 2, 1.5, 4.4), (23.8, 2, 1.8, 4.6)], extra=5.4); walls(m, -2.1, 2.1, y - 3.8, y + 4.2, 0, 21, g); saddle(m, -2.1, 2.1, y - 3.8, y + 4.2, 21, 3, cu, .0)
    for o in (-1, 1): [bar(m, (o * 9.2, yy, 9.2), (o * 4.3, yy, 15.4), .55, m.pier) for yy in np.linspace(-9.4, 13.4, 6)]
    turret(m, 0, 8, 23.8, cu, .7, 2, 6); return m


LEADT = [(122, 128, 134), (114, 120, 126), (130, 136, 142)]


def cu_roof(m): return sheet(m, 34, 7.4, (134, 160, 144))


def w_hamburg_a():
    """Brick hall church with one mighty west tower."""
    m = start("brick"); roof = roof_panel(m, 30, 10.4, TILE); cu = sheet(m, 5.4, 26); minster(m, "brick", 15, -10, 14, 13, 9.4, roof, n=6, choir=5); p = bell(m, 9, 27, "brick", [(7.4, 2, 1.4, 4.4), (14, 2, 1.5, 4.4), (20.4, 2, 1.9, 5.0)], door=(2.8, 5.6), extra=5.7); tower(m, 0, -14.2, 4.5, 27, p, "broach", 26, cu, side=bell(m, 9, 27, "brick", [(7.4, 2, 1.0, 3.4), (14, 2, 1.5, 4.4), (20.4, 2, 1.9, 5.0)], extra=5.7)); [m.box((min(o * 4.4, o * 7.4), -17.4, 0), (max(o * 4.4, o * 7.4), -10, 10), mass(m, 7.4, 10, "brick"), "u") for o in (-1, 1)]; turret(m, 0, 6, 22, cu, .7, 2, 5); return m


def w_bremen_a():
    """Cathedral of sandstone and brick, blunt towers of unequal height."""
    m = start("stone"); roof = roof_panel(m, 30, 7.4, SLATE); minster(m, "stone", 9, -11, 15, 14, 5.6, roof, aisles=(5, 7.4, 2.4), n=6, rnd=True, butt=False, choir=0, trans=(9, 9.6, 8)); f = west(m, "stone", 7, 20, LIGHT, (2.4, 4.8), None, (11.4, 1.8), ((17.5, 5, 2.6),))
    twin(m, "stone", 6.4, -14.6, 3.4, 26, "tent", 7, roof, [(4, 1, 1.2, 2.4), (9, 2, 1.0, 2.6), (14.4, 2, 1.2, 2.8), (20, 2, 1.5, 3.6)], second=(20.4, 5)); walls(m, -3, 3, -16.6, -11, 0, 14.6, f); saddle(m, -3, 3, -16.6, -11, 14.6, 4, roof, .1); m.face([(-3, -16.6, 14.6), (3, -16.6, 14.6), (0, -16.6, 18.6)], f, [(.5, 14.6), (6.5, 14.6), (3.5, 18.6)], (0, -1, 0)); return m


def w_magdeburg_a():
    """Gothic cathedral of grey stone: long nave, transept, two towers with a gable between."""
    m = start("grey"); roof = roof_panel(m, 36, 8, SLATE); minster(m, "grey", 9.6, -13, 17, 18, 6.6, roof, aisles=(5, 8.6, 3), n=7, trans=(10, 10.4, 9)); f = west(m, "grey", 6.6, 26, LIGHT, (3, 6.4), (2.6, 9, 8, (0,)), None, ((21.6, 4, 2.6),)); twin(m, "grey", 6.6, -16.8, 3.9, 28, "spire", 11, roof, [(5, 1, 1.6, 4), (11.4, 2, 1.3, 4), (17.4, 2, 1.3, 4), (23, 2, 1.6, 4.2)]); between(m, 2.8, -19.4, -13, 22, f, roof, 3.6); m.face([(-2.8, -19.5, 22), (2.8, -19.5, 22), (0, -19.5, 26)], f, [(.5, 22), (6.1, 22), (3.3, 26)], (0, -1, 0)); turret(m, 0, 10, 24.4, roof, .8, 2, 5); return m


def w_braunschweig_a():
    """St. Blaise: two octagonal towers with the Gothic bell house between them."""
    m = start("stone"); roof = roof_panel(m, 26, 8.4, TILE); minster(m, "stone", 9, -8, 11, 12, 6, roof, aisles=(4.6, 6.8, 2.6), n=5, rnd=True, butt=False, trans=(6, 9, 8), choir=5); b = west(m, "stone", 17, 15, LIGHT, (2.6, 5), None, None, ((14, 12, 2),)); walls(m, -8.5, 8.5, -13.4, -8, 0, 15, b, mass(m, 5.4, 15, "stone")); g = mass(m, 7.6, 14, "stone", 0); [g.lancet(3.8 + d - .9, 2, 1.8, 7, LIGHT) for d in (-1.9, 1.9)]; walls(m, -3.8, 3.8, -13.2, -8.2, 15, 24, g, mass(m, 5, 9, "stone", 0)); saddle(m, -3.8, 3.8, -13.2, -8.2, 24, 4.6, roof, .2); [m.face([(-3.8, y, 24), (3.8, y, 24), (0, y, 28.6)], g, [(0, 9), (7.6, 9), (3.8, 13.6)], (0, o, 0)) for y, o in ((-13.2, -1), (-8.2, 1))]
    t = mass(m, 17, 15, "stone", 0, (4.6, 9.4)); [t.arch(i * 17 / 8 + .55, z, 1.0, 2.6, (36, 34, 34)) for i in range(8) for z in (1.2, 5.8, 10.8)]; t.shade(15, .6, .4)
    for o in (-1, 1): cone(m, o * 6.1, -10.7, 2.75, 15, 13, t, 8, True, rtop=2.7, under=False, turn=np.pi / 8); cone(m, o * 6.1, -10.7, 3.0, 28, 3.6, roof, 8, True, turn=np.pi / 8)
    return m


def w_hildesheim_a():
    """St. Michael: two choirs, two crossing towers, four slim stair towers, white walls under red roofs."""
    m = start("lime", 26); roof = roof_panel(m, 22, 7, RED); st = (172, 112, 92); minster(m, "lime", 8, -11, 11, 12, 5, roof, st, aisles=(4.6, 6, 2.2), n=5, rnd=True, butt=False, choir=0); t = mass(m, 7, 17, "lime", .8, (6, 12), st); [(t.arch(3.5 + d - .6, z, 1.2, 2.4, st), t.arch(3.5 + d - .4, z + .1, .8, 2.1, (52, 58, 64))) for d in (-1.6, 1.6) for z in (2.2, 7.4)]; t.dirt()
    for y in (-9.5, 9.5): across(m, -11, 11, y - 3.5, y + 3.5, 12, 4.4, bays(m, 22, 12, 7, "lime", (.9, 6.4, 2.2), st, round_=True), t, roof); c = bell(m, 7, 23, "lime", [(16.6, 3, 1.0, 1.9), (19.8, 3, 1.0, 1.9)], st); tower(m, 0, y, 3.4, 23, c, "tent", 4.6, roof, z0=12)
    s = bell(m, 3.2, 17.5, "lime", [(4, 1, .6, 1.4), (9, 1, .6, 1.4), (14, 1, 1.0, 2.0)], st); [tower(m, x, y, 1.6, 17.5, s, "tent", 3.4, roof, cr=False) for x in (-12.2, 12.2) for y in (-9.5, 9.5)]; a = bays(m, 2.5, 8.4, 1, "lime", (1.0, 3, 3), st, round_=True); apse(m, 0, 13, 4, 8.4, 3.4, a, roof); apse(m, 0, -13, 4, 8.4, 3.4, a, roof, o=-1); return m


def w_corvey_a():
    """Abbey of the Weser: Carolingian westwork with two towers."""
    m = start("stone", 26); roof = roof_panel(m, 24, 6.4, LEADT); minster(m, "stone", 11, -7, 13, 9.6, 5.4, roof, n=6, rnd=True, butt=False, tall=(1.4, 3, 4.4), choir=5); f = west(m, "stone", 9, 21, LIGHT, (2, 3.8), None, None, ((9.6, 5, 2.2), (14.4, 5, 2.6), (19, 5, 2.6))); twin(m, "stone", 6.6, -10, 2.9, 25, "tent", 5.6, roof, [(4, 1, .8, 1.8), (9, 1, .8, 2), (15, 2, .9, 2.2), (20, 2, 1.1, 2.8)]); walls(m, -3.8, 3.8, -12.8, -7, 0, 19.4, f); across(m, -3.8, 3.8, -12.8, -7, 19.4, 3.2, None, None, roof, over=0.); return m


def w_ratzeburg_a():
    """Romanesque brick cathedral above the lake: heavy square west tower, south porch."""
    m = start("brick", 26); roof = roof_panel(m, 26, 7, TILE); minster(m, "brick", 8.4, -8, 11, 11.4, 5.4, roof, aisles=(4.2, 5.8, 2.4), n=5, rnd=True, butt=False, trans=(8, 8.6, 7.6), choir=5); p = bell(m, 10.4, 19, "brick", [(5.6, 1, 1.2, 2.6), (10, 3, 1.1, 2.4), (14.4, 3, 1.3, 2.8)], door=(2.4, 4.2), extra=5); tower(m, 0, -11.6, 5.2, 19, p, "saddle", 5, roof, b=3.8, side=bell(m, 7.6, 19, "brick", [(10, 2, 1.1, 2.4), (14.4, 2, 1.3, 2.8)])); g = west(m, "brick", 6, 10.6, LIGHT, (1.8, 3.4), None, None, ((6.6, 5, 1.8), (9.4, 3, 1.8))); m.turned(90); nave(m, -8 - 3, -8 + 3, 5 - 14.4, 0, 6.2, 4.2, mass(m, 9.4, 6.2, "brick"), g, None, roof); m.pop(); return m


def w_halberstadt_a():
    """Gothic cathedral with two pointed towers and flying buttresses."""
    m = start("stone"); roof = roof_panel(m, 32, 7.6, SLATE); minster(m, "stone", 8.6, -12, 15, 17, 6.4, roof, aisles=(4.6, 7.4, 2.6), n=7, trans=(5, 9.4, 8)); f = west(m, "stone", 7, 23, LIGHT, (2.8, 5.4), None, (11.4, 2.4), ((19.4, 4, 2.4),)); twin(m, "stone", 6.4, -15.6, 3.5, 23, "broach", 16, roof, [(5, 1, 1.4, 3.4), (11, 2, 1.1, 3.2), (17, 2, 1.4, 4)], extra=4.4); between(m, 3, -18, -12, 17, f, roof, 4); m.face([(-3, -18.1, 17), (3, -18.1, 17), (0, -18.1, 21)], f, [(.5, 17), (6.5, 17), (3.5, 21)], (0, -1, 0))
    for o in (-1, 1): [bar(m, (o * 8.8, y, 7.4), (o * 4.4, y, 13.4), .5, m.pier) for y in np.linspace(-8, 11, 6)]
    return m


def w_doberan_a():
    """Cistercian minster: brick, no tower, one roof ridge with a turret, wreath of chapels."""
    m = start("brick", 24); roof = roof_panel(m, 34, 7.6, LEADT); f = west(m, "brick", 9.4, 24, LIGHT, (2, 4), (3.2, 5.6, 9.6, (0,)), None, ((20.4, 3, 3),)); minster(m, "brick", 9.4, -16, 13, 16, 7, roof, aisles=(4.4, 7, 2.4), n=8, front=f, trans=(4, 9.2, 8.4)); p = bays(m, 5.0, 7, 1, "brick", (1.5, 1.8, 3.8), LIGHT); T = np.radians(np.linspace(-72, 72, 5))
    for t in T: m.turned(np.degrees(-t), 0, 13); apse(m, 0, 5.6, 2.6, 7, 2.4, bays(m, 1.6, 7, 1, "brick", (.8, 1.8, 3.8), LIGHT), roof, 5); m.pop()
    turret(m, 0, 3, 22.6, roof, 1.0, 2.6, 6.4); [turret(m, x, -15.6, 16, roof, .5, 1.6, 2.4, cr=False) for x in (-4.6, 4.6)]; return m


def w_chorin_a():
    """Chorin abbey: famous brick west front with stepped gables and pinnacles, cloister beside it."""
    m = start("brick", 26); roof = roof_panel(m, 26, 6.8, TILE); f = west(m, "brick", 9, 25, LIGHT, None, (1.7, 4, 9.4, (-2.6, 0, 2.6)), None, ((20, 6, 3),)); rose(f, 4.5, 17, 1.1, LIGHT); minster(m, "brick", 9, -11, 11, 15, 6.6, roof, aisles=(4, 6.4, 2.2), n=6, front=mass(m, 9, 22, "brick")); walls(m, -4.5, 4.5, -11.8, -10.9, 0, 17, f, m.pier); stepped(m, -4.5, 4.5, -11.8, -1, 17, 8, 5, f, .7)
    for x, h in ((-4.6, 21), (4.6, 21), (-8.4, 11), (8.4, 11), (-1.6, 25), (1.6, 25)): m.box((x - .5, -12.2, 0 if abs(x) > 2 else 15), (x + .5, -11.2, h), m.pier, "u"); cone(m, x, -11.7, .75, h, 2.4, roof, 4, True, turn=np.pi / 4)
    turret(m, 0, 4, 21, roof, .7, 2, 4); W = mass(m, 15, 6, "brick"); [W.window(1.5 + i * 2.8, z, .9, 1.2, stone=LIGHT) for i in range(5) for z in (1.4, 3.9)]; G = mass(m, 6, 10, "brick"); m.turned(0, 14, 0); nave(m, -3, 3, -9, 6, 6, 4, W, G, G, roof); m.pop(); return m


def w_havelberg_a():
    """Cathedral on the hill above the Havel: west block like a fortress, cloister to the south."""
    m = start("grey", 24); roof = roof_panel(m, 30, 6.8, TILE); minster(m, "brick", 9, -8, 16, 14, 5.6, roof, aisles=(4.6, 6.6, 2.4), n=6); b = west(m, "grey", 19, 20, LIGHT, None, None, None, ((19, 12, 1.6),)); [b.rect(x, z, .5, 2, (34, 32, 32)) for x in (3, 9.2, 15.6) for z in (4, 10)]; walls(m, -9.5, 9.5, -14, -8, 0, 20, b, mass(m, 6, 20, "grey")); u = bell(m, 19, 6, "brick", [(1.6, 9, 1.1, 3)], bands=[]); walls(m, -9.5, 9.5, -14, -8, 20, 26, u); across(m, -9.5, 9.5, -14, -8, 26, 4, None, mass(m, 6, 4.5, "brick", 0), roof); [m.face([(x, -14, 26), (x, -8, 26), (x, -11, 30)], u, [(0, 0), (6, 0), (3, 4)], (o, 0, 0)) for x, o in ((-9.5, -1), (9.5, 1))]; turret(m, 0, -11, 29.8, roof, 1.0, 2.4, 5)
    W = mass(m, 18, 6, "brick"); [W.window(1.4 + i * 2.7, z, .9, 1.2, stone=LIGHT) for i in range(6) for z in (1.4, 3.9)]; G = mass(m, 5, 9.4, "brick"); m.turned(0, 20.4, 3); nave(m, -2.5, 2.5, -9, 9, 6, 3.4, W, G, G, roof); m.pop(); across(m, 9, 20.4, -6, -1, 6, 3.4, mass(m, 11.4, 6, "brick"), G, roof); across(m, 9, 20.4, 7, 12, 6, 3.4, mass(m, 11.4, 6, "brick"), G, roof); lawn(m, [(9, -1), (18, -1), (18, 7), (9, 7)]); return m
