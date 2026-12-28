"""Landmarks 3: castles, palaces, towers and the hill of Lueneburg."""
import numpy as np
from houses_minster import *
from houses_minster import LEADT, RED
from houses_halls import ground
from houses_old import bar, rockskin, shell

OAK = (92, 66, 46)


def hall(m, x0, x1, y0, y1, H, gh, kind, roof, rows_=((1.4, 1.2), (5, 1.8)), st=LIGHT, along=True, z=0.):
    """Palace wing with rows of windows."""
    L, D = (x1 - x0, y1 - y0) if along else (y1 - y0, x1 - x0); s = mass(m, L, H, kind, .6); [s.window(1.0 + i * 2.6, zz, .95, h, stone=st) for i in range(int((L - .8) / 2.6)) for zz, h in rows_ if zz + h < H - .4]; s.shade(H, .7, .5); s.dirt(); g = mass(m, D, H + gh, kind, .6); [g.window(D / 2 + d - .45, zz, .9, h, stone=st) for zz, h in rows_ if zz + h < H - .4 for d in (-D * .25, D * .25)]; g.window(D / 2 - .4, H + gh * .25, .8, 1.1, stone=st); g.dirt()
    if along: lift(m, lambda: across(m, x0, x1, y0, y1, H, gh, s, g, roof), z)
    else: lift(m, lambda: nave(m, x0, x1, y0, y1, H, gh, s, g, g, roof), z)


def keep(m, kind, w, H, slits=((3, 1.2), (8, 1.4))): p = mass(m, w, H, kind, .9); [p.rect(w * f - .15, z, .3, h, (32, 30, 30)) for z, h in slits for f in (.25, .5, .75) if z + h < H]; p.shade(H, .6, .4); p.dirt(1.8); return p


def crag(m, r, h, seed=5, tone=(134, 130, 120), n=16, flat=.55):
    """Steep rock for a hill castle, grass between the ledges."""
    m.deep = 0.; p = rockskin(m, tone, 9, 5, .9); y = np.arange(p.H)[:, None, None] / p.d; p.a *= 1 - .10 * (np.sin(y * 5.2 + np.sin(np.arange(p.W) / p.d * 1.7)[None, :, None] * 1.4) > .75); g = np.random.default_rng(seed); K = 5; prof = [(1.12, -6), (1.0, .0), (.93, .30), (.80, .55), (.70, .85), (flat, 1.0)]; R = [[(np.cos(a) * r * k * g.uniform(.93, 1.07), np.sin(a) * r * k * g.uniform(.93, 1.07), (z * h if z >= 0 else z) * (g.uniform(.92, 1.06) if 0 < z < 1 else 1)) for a in np.linspace(0, 2 * np.pi, n, False)] for k, z in prof]; L = lambda i, k: (9 * i / n, 5 * k / K)
    for k in range(K):
        for i in range(n): q = [(R[k][i], L(i, k)), (R[k][(i + 1) % n], L(i + 1, k)), (R[k + 1][(i + 1) % n], L(i + 1, k + 1)), (R[k + 1][i], L(i, k + 1))]; [m.face([q[t][0] for t in T], p, [q[t][1] for t in T], (*np.mean([q[t][0] for t in T], 0)[:2], r * .4)) for T in ((0, 1, 2), (0, 2, 3))]
    top = new(m, 4, 4, (116, 122, 84)); top.rough(.08, .14); [m.face([R[K][i], R[K][(i + 1) % n], (0, 0, h)], top, [(0, 0), (4, 0), (2, 4)], (0, 0, 1)) for i in range(n)]


def w_goslar_a():
    """Imperial palace: long hall of stone with the great middle window, chapel of St. Ulric at its end."""
    m = start("stone", 26); m.size = 768; roof = roof_panel(m, 30, 7.4, SLATE); s = mass(m, 27, 10.4, "stone", .8, (4.8,)); [(s.arch(1.0 + i * 3.6, 5.7, 2.6, 3.6, LIGHT), s.arch(1.25 + i * 3.6, 5.8, .95, 3.0, (52, 60, 68)), s.arch(2.4 + i * 3.6, 5.8, .95, 3.0, (52, 60, 68))) for i in range(7) if i != 3]; [s.window(1.6 + i * 3.6, 2, 1, 1.5, stone=LIGHT) for i in range(7)]; s.shade(10.4, .7, .5); s.dirt(); g = mass(m, 9, 17, "stone"); [g.window(x, z, 1, 1.7, stone=LIGHT) for x in (1.8, 6.2) for z in (2, 6.4)]; g.dirt(); across(m, -13.5, 13.5, -4.5, 4.5, 10.4, 6.2, s, g, roof); f = west(m, "stone", 6.4, 17.4, LIGHT, (2.0, 3.6)); f.arch(1.0, 5.6, 4.4, 5.6, LIGHT); f.arch(1.35, 5.7, 3.7, 5.0, (52, 60, 68)); [f.rect(x, 5.7, .16, 4.4, LIGHT) for x in (2.5, 3.8)]; nave(m, -3.2, 3.2, -6, 4.6, 11.8, 5, mass(m, 10.6, 11.8, "stone"), f, f, roof)
    c = mass(m, 22, 8, "stone", .8); [c.arch(i * 22 / 8 + .9, 3.4, .9, 2.4, (52, 60, 68)) for i in range(8)]; cone(m, 17.4, 0, 3.7, 0, 8, c, 8, True, rtop=3.65, under=False, turn=np.pi / 8); cone(m, 17.4, 0, 4.1, 8, 4, roof, 8, True, turn=np.pi / 8); turret(m, 17.4, 0, 11.6, roof, .7, 1.4, 2.4); m.box((13.4, -1.3, 0), (14.6, 1.3, 5), m.pier, "u"); return m


def w_schwerin_a():
    """Island castle of the dukes: round towers, halls around a court, bridge gate."""
    m = start("brick", 24); roof = roof_panel(m, 20, 7, LEADT); ground(m, 15, .8, (110, 122, 78)); p = mass(m, 14, 7, "brick", .8); p.dirt(); t = keep(m, "brick", 19, 15, ((4, 1.2), (8.4, 1.3), (12, 1.3))); A = np.radians([-105, -75, -20, 35, 90, 145, 200]); C = [(np.cos(a) * 12.4, np.sin(a) * 12.4) for a in A]
    def inner():
        for i in range(1, 7): curtain(m, C[i], C[(i + 1) % 7], 5.4, p, 1.4)
        round_tower(m, *C[4], 3.0, 15, t, roof, 8); [round_tower(m, *C[i], 2.2, 9.6, t, roof, 5.4, 10) for i in (2, 3, 5, 6)]; g = west(m, "brick", 5.6, 11, LIGHT, (2.4, 4)); cy = C[0][1]; walls(m, -2.8, 2.8, cy - 2, cy + 2, 0, 8, g); pyramid(m, -2.8, 2.8, cy - 2, cy + 2, 8, 4, roof, .3); hall(m, -8.6, 4, 3.4, 9, 7.6, 4.8, "brick", roof); hall(m, 4.4, 9.6, -5.4, 6, 6.6, 4.4, "lime", roof, along=False); hall(m, -9.4, -4.4, -5, 2.6, 6, 4, "brick", roof, along=False); turret(m, -2, 6.2, 12, roof, .7, 1.6, 3.4)
    lift(m, inner, .8); return m


def w_celle_a():
    """Moated castle of the dukes: four wings, corner towers, chapel."""
    m = start("lime", 26); roof = roof_panel(m, 22, 6.6, RED); water = new(m, 4, 4, (70, 98, 102)); water.rough(.02, .1); K = stones(m, 8, 1); a, b = 14.6, 13.6; m.face([(-a, -b, .1), (a, -b, .1), (a, b, .1), (-a, b, .1)], water, [(0, 0), (4, 0), (4, 4), (0, 4)], (0, 0, 1)); [m.box(p, q, K, "u") for p, q in (((-a - .5, -b - .5, 0), (a + .5, -b, .5)), ((-a - .5, b, 0), (a + .5, b + .5, .5)), ((-a - .5, -b, 0), (-a, b, .5)), ((a, -b, 0), (a + .5, b, .5)))]; R = ((1.8, 1.3), (5.2, 1.5)); hall(m, -10.6, 10.6, -10, -4.8, 8.4, 4.8, "lime", roof, R); hall(m, -10.6, 10.6, 4.8, 10, 8.4, 4.8, "lime", roof, R); hall(m, -10.6, -5.4, -7, 7, 8.4, 4.8, "lime", roof, R, along=False); hall(m, 5.4, 10.6, -7, 7, 8.4, 4.8, "lime", roof, R, along=False)
    t = keep(m, "lime", 17, 12, ((3, 1.2), (7, 1.2), (9.6, 1.2))); [round_tower(m, x, y, 2.7, 12, t, roof, 6.4) for x in (-10.4, 10.4) for y in (-9.6, 9.6)]; g = west(m, "lime", 6, 14.4, LIGHT, (2.4, 4)); g.window(1.2, 6.4, 1, 1.4, stone=LIGHT); g.window(3.8, 6.4, 1, 1.4, stone=LIGHT); nave(m, -3, 3, -10.8, -6, 10, 4.4, mass(m, 4.8, 10, "lime"), g, None, roof); br = boards(m, 4, 3); m.box((-1.3, -b - 1, .5), (1.3, -10.6, .8), br); turret(m, 0, 7.4, 13, roof, .7, 1.8, 3.6); return m


def w_oldenburg_a():
    """Water castle of the counts: round ring wall with a keep in the middle."""
    m = start("brick", 24); roof = roof_panel(m, 16, 7, TILE); water = new(m, 4, 4, (66, 92, 96)); water.rough(.02, .1); n = 14; P = [(np.cos(2 * np.pi * (i + .5) / n) * 10.4, np.sin(2 * np.pi * (i + .5) / n) * 10.4) for i in range(n)]; Q = [(x * 1.28, y * 1.28) for x, y in P]; [m.face([(*Q[i], .1), (*Q[(i + 1) % n], .1), (*P[(i + 1) % n], .1), (*P[i], .1)], water, [(0, 0), (3, 0), (3, 1.5), (0, 1.5)], (0, 0, 1)) for i in range(n)]; lawn(m, P, .12, (122, 118, 84)); p = mass(m, 6, 7, "brick", .8); [p.rect(x, 3.2, .3, 1.3, (32, 30, 30)) for x in (1.2, 3.2)]; p.dirt(); g0 = min(range(n), key=lambda i: P[i][1] + P[(i + 1) % n][1])
    for i in range(n):
        if i != g0: curtain(m, P[i], P[(i + 1) % n], 6, p, 1.5)
    x, y = 0, P[g0][1]; g = west(m, "brick", 6, 12, LIGHT, (2.4, 4.2)); walls(m, -3, 3, y - 1.6, y + 2, 0, 9, g); pyramid(m, -3, 3, y - 1.6, y + 2, 9, 4.4, roof, .3); t = keep(m, "brick", 21, 18, ((4, 1.3), (9, 1.4), (14.6, 1.4))); round_tower(m, 1.4, 2, 3.4, 18, t, roof, 8); hall(m, -7.6, -2.8, -4, 6, 6, 4.2, "brick", roof, along=False); br = boards(m, 4, 3); m.box((-1.3, y - 4.6, .3), (1.3, y - 1.4, .6), br); return m


def w_tangermuende_a():
    """Castle of the emperor on the Elbe: chapter tower of brick, gate, great hall."""
    m = start("brick", 26); roof = roof_panel(m, 18, 7, TILE); p = mass(m, 14, 7, "brick", .8); [p.arch(1 + i * 2.6, 2.6, 1.6, 2.8, (112, 62, 48)) for i in range(5)]; p.dirt(); a, b = 12, 8.6; Q = [(-a, -b), (a, -b), (a, b), (-a, b)]; lawn(m, Q, .06, (126, 116, 88)); curtain(m, Q[0], (-1, -b), 5.6, p); curtain(m, (5, -b), Q[1], 5.6, p); [curtain(m, Q[i], Q[(i + 1) % 4], 5.6, p) for i in (1, 2, 3)]
    k = mass(m, 7.4, 22, "brick", 1, (6, 11, 16)); [(k.arch(x, z, 1.7, 3.2, (206, 194, 168)), k.window(x + .5, z + .5, .7, 1.2, stone=LIGHT)) for x in (1.2, 4.5) for z in (7.2, 12.2, 17.2)]; k.dirt(); tower(m, -6.6, 3.4, 3.7, 22, k, "flat", 0, roof); pyramid(m, -9.2, -4, .8, 6, 21.9, 2.6, roof, .1); g = west(m, "brick", 6, 12, LIGHT, (2.4, 4.2), None, None, ((7, 4, 1.8),)); walls(m, -1, 5, -b - 1.8, -b + 1.8, 0, 9.4, g); pyramid(m, -1, 5, -b - 1.8, -b + 1.8, 9.4, 4, roof, .3); s = mass(m, 12, 8.4, "brick", .6); [(s.arch(.8 + i * 2.8, 3.6, 1.9, 3.6, LIGHT), s.lancet(1.1 + i * 2.8, 3.8, 1.3, 3, LIGHT)) for i in range(4)]; h = mass(m, 6.4, 15, "brick"); [h.window(x, z, .9, 1.4, stone=LIGHT) for x in (1.2, 4.2) for z in (2, 5.4)]; m.turned(90, 5.4, 4); walls(m, -3.2, 3.2, -6, 6, 0, 8.4, h, s, h, s); [stepped(m, -3.2, 3.2, y, o, 8.4, 5.4, 4, h, .4) for y, o in ((-6, -1), (6, 1))]; saddle(m, -3.2, 3.2, -5.6, 5.6, 8.4, 4.6, roof, .3); m.pop(); t = keep(m, "brick", 13, 9, ((4, 1.2),)); [round_tower(m, *Q[i], 2, 9, t, roof, 4.6, 10) for i in (0, 1, 2)]; return m


def w_kassel_a():
    """Druselturm: slim round tower of the town wall with a pointed cap and little turrets."""
    m = basics(30); piers(m, "grey"); roof = roof_panel(m, 18, 9, SLATE); c = 2 * np.pi * 2.7; p = mass(m, c, 19, "grey", 1.0, (6, 12)); [p.rect(x, z, .3, 1.3, (32, 30, 30)) for x in (2, 6, 10.4, 14.6) for z in (3.4, 8.6, 14)]; [p.window(i * c / 8 + .6, 16.6, .7, 1.1, stone=LIGHT) for i in range(8)]; p.dirt(2); drum(m, 0, 0, 2.7, 0, 19, p, 16); cone(m, 0, 0, 3.2, 18.8, 8.6, roof, 16)
    for a in range(4): t = a * np.pi / 2 + np.pi / 4; x, y = np.sin(t) * 2.75, np.cos(t) * 2.75; drum(m, x, y, .7, 16.4, 20.2, m.pier, 8); cone(m, x, y, .9, 20.1, 2.6, roof, 8)
    ball(m, 0, 0, 27.2, m.cap, .4); q = mass(m, 9, 6, "grey", .8); [m.box((min(o * 2.2, o * 5.4), -.7, 0), (max(o * 2.2, o * 5.4), .7, 5), q, "u") for o in (-1, 1)]; [merlons(m, o * 2.4 if o > 0 else -5.4, 5.4 if o > 0 else -2.4, -.7, -.3, 5, 3, m.pier, 1) for o in (-1, 1)]; return m


def w_stade_a():
    """Old harbour of Stade: brick storehouse with hoist gable and a treadwheel crane."""
    m = basics(34); m.size = 768; roof = roof_panel(m, 18, 6.6, RED); s = timber_front(m, 16, [0, 3.2, 6], 0, 10, "brick", [(1, 4, 8), (0, 2, 5, 7, 9)], (6, 1.8, 2.6, OAK)); g = timber_front(m, 8, [0, 3.2, 6], 5.6, 5, "brick", [(0, 4), (0, 1, 3, 4)], (2, 1.8, 2.6, OAK), ((-1, .14), (1, .14), (0, .44))); long_house(m, 16, 8, 6, 5.6, s, g, roof, over=.5, ov=.45); b = boards(m, 3.4, 4.6, (128, 98, 72)); b.beam(0, .15, 3.4, .15, .2); b.beam(0, 4.4, 3.4, 4.4, .2); b.beam(.2, .3, 3.2, 4.3, .15); X = 11.4; walls(m, X - 1.7, X + 1.7, -5.4, -2, 0, 4.6, b); pyramid(m, X - 1.7, X + 1.7, -5.4, -2, 4.6, 2.4, roof, .4); bar(m, (X, -4.6, 5.4), (X, -9.4, 8.6), .36, ends=True); bar(m, (X, -9.2, 8.4), (X, -9.2, 3), .07); m.box((X - .5, -9.7, 2.1), (X + .5, -8.7, 3), b); q = stones(m, 8, 1); m.box((-9, -6.6, 0), (14, -6.1, .7), q, "u"); return m


def w_quedlinburg_a():
    """Castle hill with the collegiate church of the abbesses."""
    m = start("stone", 24); crag(m, 15.5, 9, 5, (150, 136, 112), flat=.74); roof = roof_panel(m, 22, 6, TILE)
    def inner():
        minster(m, "stone", 7, -4, 8, 8.6, 4, roof, aisles=(3, 4.8, 1.6), n=4, rnd=True, butt=False, choir=5); twin(m, "stone", 3.9, -6, 2.0, 14, "tent", 5, roof, [(3, 1, .7, 1.6), (7, 2, .6, 1.6), (10.6, 2, .8, 2)]); f = west(m, "stone", 4, 11, LIGHT, (1.6, 3.2)); walls(m, -2, 2, -7.6, -4, 0, 8.6, f); saddle(m, -2, 2, -7.6, -4, 8.6, 2, roof, 0.); W = mass(m, 6, 3, "stone", .3); n = 12; P = [(np.cos(2 * np.pi * i / n) * 11.0, np.sin(2 * np.pi * i / n) * 11.0) for i in range(n)]; [curtain(m, P[i], P[(i + 1) % n], 1.6, W, .8) for i in range(n)]; hall(m, -9.6, -6.4, -4.6, 4.4, 5, 3.2, "lime", roof, along=False); hall(m, 6.6, 9.8, -3, 5, 5, 3.2, "stone", roof, along=False)
    lift(m, inner, 8.7); return m


def w_meissen_a():
    """Cathedral and margrave's castle on the rock above the Elbe."""
    m = start("stone", 24); crag(m, 16.5, 8.4, 11, flat=.76); roof = roof_panel(m, 24, 8.4, SLATE)
    def inner():
        minster(m, "stone", 8.4, -5, 8.6, 11.4, 7, roof, n=5, choir=5); twin(m, "stone", 2.9, -7, 2.4, 15, "spire", 8, roof, [(4, 1, 1, 2.6), (9.6, 2, .9, 3)]); hall(m, -10.8, -5.8, -6, 6, 7.6, 5, "lime", roof, along=False); hall(m, 6.2, 10.6, -4, 6.6, 6.6, 4.4, "stone", roof, along=False); t = keep(m, "grey", 14, 13, ((4, 1.2), (9, 1.2))); round_tower(m, 10.4, -6, 2.2, 13, t, roof, 5.6); round_tower(m, -9.6, 7.4, 2, 10, t, roof, 5); W = mass(m, 6, 3, "grey", .3); n = 12; P = [(np.cos(2 * np.pi * (i + .5) / n) * 12.2, np.sin(2 * np.pi * (i + .5) / n) * 12.2) for i in range(n)]; [curtain(m, P[i], P[(i + 1) % n], 1.6, W, .8) for i in range(n)]; turret(m, 0, 4, 17.8, roof, .6, 1.6, 4)
    lift(m, inner, 8.1); return m


def w_wernigerode_a():
    """Castle of the counts above the town: keep, timbered halls, ring wall on a wooded crag."""
    m = start("grey", 24); crag(m, 14.5, 9.6, 17, (122, 118, 108), flat=.74); roof = roof_panel(m, 16, 6.6, SLATE)
    def inner():
        t = keep(m, "grey", 6, 17, ((4, 1.3), (9, 1.3), (13.4, 1.3))); tower(m, 3.4, 3.4, 3, 17, t, "tent", 6, roof, cr=False); s = timber_front(m, 11, [0, 3.6, 6.4], 0, 7, "lime", [(1, 3, 5), (0, 1, 3, 5, 6)]); s.rows(0, 3.4, .3, .6, LIAS, (112, 106, 96), .08); s.window(3, 1.4, .8, 1.1, stone=LIGHT); g = timber_front(m, 5.6, [0, 3.6, 6.4], 4.4, 4, "lime", [(1,), (0, 3)], None, ((0, .2),)); m.turned(0, -4.6, 0); gabled(m, -2.8, 2.8, -5.5, 5.5, [0, 3.6, 6.4], 4.4, g, g, s, s, roof, jet=.25); m.pop(); m.turned(90, 2.6, -4.4); gabled(m, -2.4, 2.4, -4, 4, [0, 3.0, 5.6], 3.8, g, g, s, s, roof, jet=0); m.pop(); q = keep(m, "grey", 12, 8, ((3, 1.2),)); W = mass(m, 6, 4, "grey", .3); n = 10; P = [(np.cos(2 * np.pi * i / n) * 9.8, np.sin(2 * np.pi * i / n) * 9.8) for i in range(n)]; [curtain(m, P[i], P[(i + 1) % n], 2.4, W, .9) for i in range(n)]; [round_tower(m, *P[i], 1.5, 6, q, roof, 3.4, 10) for i in (1, 4, 6, 9)]
    lift(m, inner, 9.3); return m


def w_lueneburg_a():
    """Kalkberg: gypsum rock with the castle that the citizens stormed in February 1371 - broken walls, burnt keep."""
    m = start("grey", 26); m.size = 768; crag(m, 15, 12.5, 23, (188, 184, 174), 18, .56); p = mass(m, 6, 6, "grey", .3); p.a *= .8; p.dirt(5, .5); g = np.random.default_rng(4)
    def inner():
        n = 9; P = [(np.cos(2 * np.pi * i / n) * 7.6, np.sin(2 * np.pi * i / n) * 7.6) for i in range(n)]; [curtain(m, P[i], P[(i + 1) % n], float(g.uniform(1.0, 3.6)), p, .9) for i in range(n) if i not in (3, 7)]; t = mass(m, 7, 9, "grey", .5); t.a *= np.linspace(.5, 1, t.H)[:, None, None]; [t.rect(x, z, .4, 1.3, (26, 24, 24)) for x in (1.6, 4.8) for z in (2.4, 5.4)]; m.turned(12, 1.6, 1.4); shell(m, 5, 5, 8.6, t, (.95, .8, .55, .75), 6, .7); m.pop(); m.turned(-20, -3.4, -1); shell(m, 5.6, 4, 4, p, (.4, .7, .5, .8), 9, .5); m.pop(); char = new(m, 4, .3, (40, 34, 31)); [bar(m, (g.uniform(-5, 4), g.uniform(-4, 4), .1), (g.uniform(-4, 4), g.uniform(-3, 3), 3), .26, char, True) for _ in range(6)]
    lift(m, inner, 12.2); return m
