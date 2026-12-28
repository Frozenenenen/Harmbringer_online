"""Town walls, wall towers and gates (kinds stadtmauer, mauerturm, stadttor)."""
import numpy as np
from house_parts import *

L = 26.       # length of a wall piece in metres; the game puts it between two corners of the ring


def brick(m, w, h, base=1.4, kind="brick"):
    p = infill(new(m, w, h), kind); p.rows(0, base, .34, .62, GREY, (84, 82, 76), .10, .35, .04); return p


def mauer(m, hut):
    H, T = 8.3, 3.6; y0, y1 = -T / 2, T / 2; F = brick(m, L, H + .9)
    for i in range(8): x = .9 + i * L / 8; F.arch(x, 3.0, 1.9, 3.8, (118, 64, 49)); F.rect(x + .85, 4.0, .2, 1.4, (30, 27, 26))
    F.rect(0, H - .35, L, .22, (112, 62, 48)); F.shade(H - .35, .4, .4); F.dirt(1.6, .35)
    B = brick(m, L, H)
    for i in range(6): B.arch(1.2 + i * L / 6, 0, 2.5, 5.4, (108, 60, 47)); B.arch(1.45 + i * L / 6, 0, 2.0, 5.0, (92, 52, 42))
    B.dirt(1.6, .35); W = new(m, L, T - .9); W.planks(0, 0, L, T - .9, (138, 118, 92), 78); W.rough(.03, .08); C = infill(new(m, 2.2, 1.6), "brick"); lo = -6      # goes down into the slope
    for y, p, o, h in ((y0, F, -1, H + .9), (y1, B, 1, H)):
        m.face([(-L / 2, y, 0), (L / 2, y, 0), (L / 2, y, h), (-L / 2, y, h)], p, [(0, 0), (L, 0), (L, h), (0, h)], (0, o, 0)); m.face([(-L / 2, y, lo), (L / 2, y, lo), (L / 2, y, 0), (-L / 2, y, 0)], p, [(0, 0), (L, 0), (L, 1.2), (0, 1.2)], (0, o, 0))
    m.face([(-L / 2, y0 + .9, H), (L / 2, y0 + .9, H), (L / 2, y1, H), (-L / 2, y1, H)], W, [(0, 0), (L, 0), (L, W.h), (0, W.h)], (0, 0, 1)); m.box((-L / 2, y0, H + .85), (L / 2, y0 + .9, H + .95), C, "ulr"); m.face([(-L / 2, y0 + .9, H), (L / 2, y0 + .9, H), (L / 2, y0 + .9, H + .9), (-L / 2, y0 + .9, H + .9)], F, [(0, 3), (L, 3), (L, 3.9), (0, 3.9)], (0, 1, 0))
    for x, o in ((-L / 2, -1), (L / 2, 1)): m.face([(x, y0, lo), (x, y1, lo), (x, y1, H), (x, y0, H)], C, [(0, 0), (2.2, 0), (2.2, 1.6), (0, 1.6)], (o, 0, 0))
    merlons(m, -L / 2, L / 2, y0, y0 + .9, H + .9, 9, C, 1.25); m.box((-L / 2, y1 - .15, H + .9), (L / 2, y1 - .02, H + 1.05), m.wood, "u")
    for i in range(7): x = -L / 2 + (i + .5) * L / 7; m.box((x - .08, y1 - .16, H), (x + .08, y1 - .02, H + .95), m.wood, "ut")
    if hut:      # small guard house astride the wall
        roof = roof_panel(m, 6.6, 3.9, TILE); g = infill(new(m, 4.2, 5.6), "lime"); frame(g, [0, 2.7], 4.2, 3, [(0, 2)]); gable(g, 2.7, 4.2, 2.9, 3, win=()); finish(g, [0, 2.7]); s = infill(new(m, 4.6, 2.7), "lime"); frame(s, [0, 2.7], 4.6, 3, [(1,)])
        lift(m, lambda: gabled(m, -2.1, 2.1, y0 - .5, y1 + .3, [0, 2.7], 2.9, g, g, s, s, roof, jet=0, over=.35), H - .1); m.box((-2.1, y0 - .5, H - .5), (2.1, y1 + .3, H - .08), m.wood, "t")
    return m


def stadtmauer_a(): return mauer(basics(), False)


def stadtmauer_b(): return mauer(basics(), True)


def mauerturm_a():
    """Round tower of brick with a tiled cone."""
    m = basics(); r, H = 3.6, 12.; c = 2 * np.pi * r; w = brick(m, c, H)
    for x, z in ((2, 3), (8, 6.4), (14, 3.6), (19, 6.8), (4.6, 7.2), (11.2, 2.8), (16.6, 8)): w.rect(x, z, .28, 1.5, (28, 26, 25)); w.rect(x - .1, z - .12, .48, .12, (150, 138, 118))
    for z in (4.9, 9.0): w.rect(0, z, c, .24, (110, 62, 48)); w.shade(z, .3, .35)
    for i in range(14): w.window(i * c / 14 + .45, 10.0, .6, .8, stone=(140, 128, 110)) if i % 2 == 0 else None
    w.shade(H, .6, .5); w.dirt(1.8, .4); roof = roof_panel(m, 2 * np.pi * 4.3, 8.6, TILE); drum(m, 0, 0, r + .25, -.0, .9, w, 16, r); drum(m, 0, 0, r, 0, H, w, 16); cone(m, 0, 0, 4.3, H - .25, 7.4, roof, 16); ball(m, 0, 0, 19, m.cap); return m


def mauerturm_b():
    """Square tower with stepped battlements and a tent roof."""
    m = basics(); a, H = 3.5, 13.; w = brick(m, 2 * a, H + 1)
    w.arch(2.2, 3.4, 2.6, 4.6, (112, 62, 48)); w.arch(2.2, 8.4, 1.1, 2.2, (112, 62, 48)); w.arch(3.7, 8.4, 1.1, 2.2, (112, 62, 48)); w.window(2.45, 8.7, .6, 1.1, stone=(148, 136, 116)); w.window(3.95, 8.7, .6, 1.1, stone=(148, 136, 116)); w.rect(3.35, 4.4, .3, 1.7, (28, 26, 25)); w.rect(0, 7.6, 7, .24, (108, 60, 47)); w.rect(0, 11.6, 7, .24, (108, 60, 47)); w.shade(H + 1, .6, .4); w.dirt(1.8, .4)
    walls(m, -a, a, -a, a, 0, H + 1, w); C = infill(new(m, 2, 1.6), "brick"); roof = roof_panel(m, 6.8, 7.6, TILE); t = H + 1
    for turn in (0, 90, 180, 270): m.turned(turn); merlons(m, -a, a, -a - .12, -a + .6, t, 5, C, 1.2); m.pop()
    m.face([(-a, -a, t - .4), (a, -a, t - .4), (a, a, t - .4), (-a, a, t - .4)], m.cap, [(0, 0), (1, 0), (1, 1), (0, 1)], (0, 0, 1)); pyramid(m, -a + .75, a - .75, -a + .75, a - .75, t - .1, 6.4, roof, .3); ball(m, 0, 0, t + 6.3, m.cap); return m


def stadttor_a():
    """Double-towered gate of brick, stepped gable above the archway."""
    m = basics(); st = (150, 138, 118); r, X, H = 3.0, 5.4, 12.5; c = 2 * np.pi * r; w = brick(m, c, H)
    for z in (5.2, 9.4): w.rect(0, z, c, .26, (110, 62, 48)); w.shade(z, .3, .35)
    for i in range(9): x = i * c / 9 + .5; w.arch(x, 6.0, 1.1, 2.6, (112, 62, 48)); w.rect(x + .42, 6.5, .26, 1.3, (28, 26, 25)); w.window(x + .2, 10.2, .6, .9, stone=st) if i % 2 else None
    w.shade(H, .6, .5); w.dirt(1.8, .4); roof = roof_panel(m, 2 * np.pi * 3.6, 9.2, SLATE)
    for s in (-1, 1): drum(m, s * X, 0, r + .25, 0, .9, w, 14, r); drum(m, s * X, 0, r, 0, H, w, 14); cone(m, s * X, 0, 3.6, H - .2, 8.4, roof, 14); ball(m, s * X, 0, H + 8, m.cap)
    g, D = 7.0, 2.3; f = brick(m, g, 14.5); f.arch(1.55, 0, 3.9, 5.2, tuple(v * .75 for v in st)); f.arch(1.85, 0, 3.3, 4.85, (26, 23, 22)); f.planks(1.95, 0, 1.0, 3.2, (92, 66, 46)); f.planks(4.05, 0, 1.0, 3.2, (92, 66, 46)); f.rect(0, 5.9, g, .26, (110, 62, 48))
    for i in range(4): f.arch(.75 + i * 1.45, 6.6, 1.1, 2.4, (112, 62, 48)); f.window(.98 + i * 1.45, 6.9, .62, 1.0, stone=st)
    f.rect(0, 9.6, g, .24, (110, 62, 48)); f.arch(2.2, 10.2, 1.1, 2.0, (112, 62, 48)); f.arch(3.7, 10.2, 1.1, 2.0, (112, 62, 48)); f.arch(2.95, 12.4, 1.1, 1.5, (112, 62, 48)); f.dirt(1.4, .4); T = 9.8; q = g / 2; tile = roof_panel(m, 6, 4.8, TILE)
    for y, o in ((-D, -1), (D, 1)):
        U = lambda x: x + q if o < 0 else q - x; m.face([(-q, y, 0), (q, y, 0), (q, y, T), (-q, y, T)], f, [(U(-q), 0), (U(q), 0), (U(q), T), (U(-q), T)], (0, o, 0))
        for k in range(4):
            a, z = q - .1 - k * .85, T + k * 1.1; yi = y - o * .45; m.face([(-a, y, z), (a, y, z), (a, y, z + 1.1), (-a, y, z + 1.1)], f, [(U(-a), z), (U(a), z), (U(a), z + 1.1), (U(-a), z + 1.1)], (0, o, 0)); m.box((-a - .06, min(y, yi) - .05, z + 1.1), (a + .06, max(y, yi) + .05, z + 1.2), m.chim, "u"); m.face([(-a, yi, z), (a, yi, z), (a, yi, z + 1.1), (-a, yi, z + 1.1)], f, [(0, 0), (5, 0), (5, 1.1), (0, 1.1)], (0, -o, 0))
            for s in (-1, 1): m.face([(s * a, y, z), (s * a, yi, z), (s * a, yi, z + 1.1), (s * a, y, z + 1.1)], m.chim, [(0, 0), (.45, 0), (.45, 1.1), (0, 1.1)], (s, 0, 0))
    saddle(m, -q, q, -D + .4, D - .4, T, 3.9, tile, .0); return m
