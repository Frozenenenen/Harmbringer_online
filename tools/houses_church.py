"""Churches and monasteries of the ordinary places (kinds kapelle, dorfkirche, stadtkirche, kloster)."""
import numpy as np
from church_parts import *

OAK = (92, 66, 46)


def kapelle_a():
    """Brick chapel with a bell cote."""
    m = basics(40); w, L, H, gh = 6, 9, 4.4, 4.6; roof = roof_panel(m, 9.8, 6, SLATE); piers(m, "brick"); f = mass(m, w, H + gh, "brick"); portal(f, 3, 1.6, 3.0, LIGHT); f.arch(2.4, 5.4, 1.2, 1.9, (112, 62, 48)); f.window(2.75, 5.7, .5, .9, stone=SAND); f.dirt(); s = bays(m, L, H, 3, "brick", (.9, 1.2, 2.4)); y0 = -L / 2
    nave(m, -w / 2, w / 2, y0, L / 2, H, gh, s, f, None, roof); apse(m, 0, L / 2, w / 2, H, gh, bays(m, 1.86, H, 1, "brick", (.7, 1.2, 2.4)), roof, 5)
    for x in (-3, 3): row(m, x, np.sign(x), y0, L / 2, 3, 3.2, d=.7, w=.5)
    g = mass(m, 1.6, 2.6, "brick", 0); g.arch(.4, .4, .8, 1.4, (34, 30, 30)); m.box((-.8, y0 + .1, H + gh - .7), (.8, y0 + .8, H + gh + 1.5), g, "u"); pyramid(m, -.8, .8, y0 + .1, y0 + .8, H + gh + 1.5, 1.5, roof, .15); cross(m, 0, y0 + .45, H + gh + 3, 1.0); return m


def dorfkirche_b():
    """Fieldstone church with transept and a boarded tower."""
    m = basics(40); w, L, H, gh = 7.4, 13, 4.2, 5.0; roof = roof_panel(m, 13.6, 6.8, SHINGLE); piers(m, "field"); f = mass(m, w, H + gh, "field", .4); portal(f, w / 2, 1.5, 2.8, LIGHT); f.lancet(w / 2 - .3, 4.9, .6, 1.5, LIGHT); f.dirt(); s = bays(m, L, H, 4, "field", (.8, 1.4, 2.0), LIGHT, fr=False, round_=True); nave(m, -w / 2, w / 2, -6.5, 6.5, H, gh, s, f, f, roof)
    g = mass(m, 5.6, 8, "field", .4); g.lancet(2.3, 1.4, 1.0, 2.6, LIGHT); g.dirt(); t = bays(m, 4, 3.8, 1, "field", (.6, 1.4, 1.6), LIGHT, fr=False, round_=True); across(m, -6.6, 6.6, .4, 6.0, 3.8, 4.0, t, g, roof); b = boards(m, 4.6, 6.0, (128, 108, 88)); [(b.arch(x, 3.6, .8, 1.5, (28, 26, 25))) for x in (1.0, 2.8)]; b.beam(0, 3.2, 4.6, 3.2, .16); b.shade(6, .7, .5); tower(m, 0, -3.2, 2.3, 12.6, b, "tent", 4.6, roof, z0=6.6); return m


def dorfkirche_c():
    """Brick church, west tower with a tall shingled spire."""
    m = basics(40); w, L, H, gh = 7.6, 11, 5.6, 5.0; roof = roof_panel(m, 11.6, 9.8, SLATE); piers(m, "brick"); s = bays(m, L, H, 4, "brick", (1.1, 1.6, 3.0), blind=True); nave(m, -w / 2, w / 2, -2.5, 8.5, H, gh, s, mass(m, w, H + gh, "brick"), None, roof); apse(m, 0, 8.5, w / 2, H, gh, bays(m, 2.35, H, 1, "brick", (.9, 1.6, 3.0)), roof); t = bell(m, 5.4, 11.5, "brick", [(4.6, 1, 1.0, 2.2), (8.2, 2, 1.1, 2.4)], door=(1.7, 3.2), extra=3.4); q = bell(m, 5.4, 11.5, "brick", [(4.6, 1, .8, 1.8), (8.2, 2, 1.1, 2.4)], extra=3.4)
    tower(m, 0, -5.0, 2.7, 11.5, t, "broach", 10.5, roof, side=q)
    for x in (-w / 2, w / 2): row(m, x, np.sign(x), -2.5, 8.5, 4, 4.2, d=.8, w=.55)
    e = mass(m, 3.4, 5, "brick", .5); e.window(1.2, 1.2, .8, 1.0, stone=SAND); m.box((3.8, 3.4, 0), (6.2, 6.6, 2.9), e, "ulr"); m.face([(6.2, 3.4, 0), (6.2, 6.6, 0), (6.2, 6.6, 2.9), (6.2, 3.4, 2.9)], e, [(0, 0), (3.2, 0), (3.2, 2.9), (0, 2.9)], (1, 0, 0)); slab(m, [(6.5, 3.1, 2.8), (6.5, 6.9, 2.8), (3.8, 6.9, 4.6), (3.8, 3.1, 4.6)], roof, [(0, 0), (3.8, 0), (3.8, 3.2), (0, 3.2)], (.6, 0, 1)); return m


def dorfkirche_d():
    """Heath church: fieldstone, no tower, the bells hang in a wooden frame beside it."""
    m = basics(40); w, L, H, gh = 8.4, 14, 4.2, 5.4; roof = roof_panel(m, 14.6, 7.4, SHINGLE); piers(m, "field"); f = mass(m, w, H + gh, "field", .4); portal(f, w / 2, 1.6, 2.8, LIGHT); f.window(w / 2 - .4, 5.2, .8, 1.0, stone=LIGHT); f.dirt(); s = bays(m, L, H, 4, "field", (.9, 1.3, 2.2), LIGHT, fr=False, round_=True); nave(m, -w / 2, w / 2, -7, 7, H, gh, s, f, f, roof)
    for x in (-w / 2, w / 2): [buttress(m, x, y, np.sign(x), 3.4, d=1.1, w=.9) for y in (-6.4, 0, 6.4)]
    X, Y, b = 7.4, -5.0, boards(m, 4.6, 5.5, (124, 104, 84)); b.arch(.9, 3.3, 1.0, 1.4, (28, 26, 25)); b.arch(2.7, 3.3, 1.0, 1.4, (28, 26, 25)); b.beam(0, 3.0, 4.6, 3.0, .16); b.shade(5.5, .7, .5); c, d = 2.2, 1.6
    P = [(-1, -1), (1, -1), (1, 1), (-1, 1)]
    for i in range(4): (ax, ay), (bx, by) = P[i], P[(i + 1) % 4]; m.face([(X + ax * c, Y + ay * c, 0), (X + bx * c, Y + by * c, 0), (X + bx * d, Y + by * d, 3.6), (X + ax * d, Y + ay * d, 3.6)], b, [(0, 0), (4.4, 0), (3.9, 2.9), (.5, 2.9)], (ax + bx, ay + by, .3))
    tower(m, X, Y, 1.7, 6.0, b, "tent", 3.4, roof, z0=3.5); return m


def stadtkirche_b():
    """Brick basilica of a town: aisles, buttresses, choir, west tower with a copper spire."""
    m = basics(26); w, H, gh, y0, y1 = 8.4, 13.5, 6.0, -8, 13; roof = roof_panel(m, 22, 7.8, TILE); cu = sheet(m, 8, 15.5); piers(m, "brick"); st = LIGHT; s = bays(m, y1 - y0, H, 6, "brick", (1.5, 8.6, 3.2), st); n = 5; nave(m, -w / 2, w / 2, y0, y1, H, gh, s, mass(m, w, H + gh, "brick"), None, roof)
    apse(m, 0, y1, w / 2, H, gh, bays(m, 2.6, H, 1, "brick", (1.4, 3.0, 8.6), st), roof); a = bays(m, y1 - y0, 6.6, 6, "brick", (1.7, 1.8, 3.6), st, blind=True); e = mass(m, 4.4, 9.6, "brick")
    for o in (-1, 1): aisle(m, o * w / 2, o * (w / 2 + 4.2), y0, y1, 6.6, 2.4, a, e, roof); row(m, o * (w / 2 + 4.2), o, y0, y1, 6, 5.4, d=1.1, w=.7)
    t = bell(m, 8, 21, "brick", [(5.6, 1, 1.6, 3.4), (10.6, 2, 1.3, 3.0), (15.6, 2, 1.7, 3.6)], st, (2.4, 4.6), extra=5); q = bell(m, 8, 21, "brick", [(5.6, 1, 1.0, 2.4), (10.6, 2, 1.3, 3.0), (15.6, 2, 1.7, 3.6)], st, extra=5); tower(m, 0, y0 - 4, 4, 21, t, "broach", 17, cu, side=q); turret(m, 0, 8, H + gh - .3, cu, .7, 1.8, 4); [buttress(m, x, y0 - 8, -1, 13, d=1.0, w=.9, along="y") for x in (-3.5, 3.5)]; return m


def cloister(m, x0, x1, y0, y1, H, gh, kind, st, roof, w=5.6):
    """Three wings and a covered walk around a garden; the church closes the back at y1."""
    L = x1 - x0; o = mass(m, L, H, kind, .5); [o.window(1.6 + i * 2.9, z, .8, 1.1, stone=st) for i in range(int((L - 1) / 2.9)) for z in (1.3, 4.4)]; o.shade(H, .7, .5); o.dirt(); g = mass(m, w, H + gh, kind, .5); [g.window(w / 2 - .4 + d, z, .8, 1.1, stone=st) for d, z in ((-1.4, 1.3), (1.4, 1.3), (-1.4, 4.4), (1.4, 4.4), (0, 7.2))]; g.dirt(); across(m, x0, x1, y0, y0 + w, H, gh, o, g, roof)
    for a, b in ((x0, x0 + w), (x1 - w, x1)): nave(m, a, b, y0 + w * .5, y1, H, gh, o, None, None, roof)
    c = mass(m, 14, 2.7, kind, .3); [c.arch(.4 + i * 1.4, .7, 1.0, 1.6, (38, 34, 32)) for i in range(10)]; X0, X1, Y0, Y1 = x0 + w, x1 - w, y0 + w, y1; d = 2.0; lawn(m, [(X0, Y0), (X1, Y0), (X1, Y1), (X0, Y1)]); I = [(X0 + d, Y0 + d), (X1 - d, Y0 + d), (X1 - d, Y1 - d), (X0 + d, Y1 - d)]; O = [(X0, Y0), (X1, Y0), (X1, Y1), (X0, Y1)]
    for i in range(4): p, q, r, s = I[i], I[(i + 1) % 4], O[(i + 1) % 4], O[i]; l = min(14, np.hypot(q[0] - p[0], q[1] - p[1])); out = (sum(p[0] + q[0] - r[0] - s[0] for _ in (0,)), p[1] + q[1] - r[1] - s[1], 0); m.face([(*p, 0), (*q, 0), (*q, 2.7), (*p, 2.7)], c, [(0, 0), (l, 0), (l, 2.7), (0, 2.7)], out); m.face([(*p, 2.7), (*q, 2.7), (*r, 4.0), (*s, 4.0)], roof, [(2.3, 0), (2.3 + l, 0), (4.6 + l, 2.4), (0, 2.4)], (*out[:2], 8))
    cx, cy = (X0 + X1) / 2, (Y0 + Y1) / 2; b = mass(m, 4, .8, "grey", 0); drum(m, cx, cy, .8, 0, .8, b, 8); cone(m, cx, cy, .7, .6, .01, new(m, 1, 1, (70, 98, 106)), 8, True, under=False)


def kloster_a():
    """Romanesque abbey of light stone with two unequal towers."""
    m = basics(24); roof = roof_panel(m, 31, 6.4, SLATE); st = LIGHT; piers(m, "stone"); H, gh, y0, y1 = 9.5, 4.6, 5, 13.4; s = bays(m, 30, H, 9, "stone", (1.0, 5.4, 2.2), st, round_=True); g = mass(m, y1 - y0, H + gh, "stone"); portal(g, 4.2, 2.0, 3.8, st); rose(g, 4.2, 8.2, 1.2, st); across(m, -15, 15, y0, y1, H, gh, s, g, roof); cloister(m, -15, 13, -13, 5, 6.4, 3.4, "stone", st, roof)
    t = bell(m, 5.6, 17, "stone", [(5, 1, .8, 1.6), (9, 2, .9, 1.8), (13, 2, 1.1, 2.4)], st); tower(m, -12.6, 14.6, 2.8, 17, t, "tent", 6, roof); u = bell(m, 4.6, 14, "stone", [(5, 1, .8, 1.6), (10, 2, .9, 2.0)], st); tower(m, 9, 14.6, 2.3, 14, u, "tent", 5, roof); m.turned(-90, 15, 9.2); apse(m, 0, 0, 3.4, 7.4, 3, bays(m, 2.1, 7.4, 1, "stone", (.8, 2.6, 2.4), st, round_=True), roof); m.pop(); return m


def kloster_c():
    """Cistercian abbey of brick: long church, only a ridge turret, cloister."""
    m = basics(24); roof = roof_panel(m, 31, 6.8, TILE); piers(m, "brick"); H, gh, y0, y1 = 10.5, 5.2, 4.4, 13.2; s = bays(m, 30, H, 9, "brick", (1.2, 4.6, 4.2), LIGHT, blind=True); g = mass(m, y1 - y0, H + gh, "brick"); portal(g, 4.4, 2.0, 3.8, LIGHT); [g.lancet(4.4 + d - .55, 5.6, 1.1, 4.4, LIGHT) for d in (-1.7, 0, 1.7)]; frieze(g, H - .4, y1 - y0); across(m, -15, 15, y0, y1, H, gh, s, g, roof)
    t = mass(m, 7.6, 14.4, "brick"); [t.lancet(3.8 + d - .5, 5.4, 1.0, 4.0, LIGHT) for d in (-1.3, 1.3)]; m.turned(0, 7.5, 0); nave(m, -3.8, 3.8, 3.4, 16.6, 9.8, 4.6, bays(m, 13.2, 9.8, 3, "brick", (1.0, 4.4, 3.8), LIGHT), None, t, roof); m.pop(); cloister(m, -15, 11, -13, 4.4, 6.6, 3.8, "brick", LIGHT, roof); turret(m, 7.5, 8.8, H + gh - .4, roof, .9, 2.2, 4.6); return m
