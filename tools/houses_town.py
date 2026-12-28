"""Town houses (kind stadthaus)."""
import numpy as np
from house_parts import *


def stadthaus_b():
    """Three merchants' houses side by side, gables to the street."""
    m = basics(); zs = [0, 3.2, 6.3, 9.0]; roof = roof_panel(m, 17.4, 7.4, TILE)
    A = timber_front(m, 5.8, zs, 6.0, 4, "ochre", [(0, 3), (0, 1, 2, 3), (0, 1, 2, 3)], (1.5, 1.7, 2.5, (84, 58, 38)), ((-.6, .13), (.6, .13), (0, .45)))
    B = timber_front(m, 6.8, zs, 6.4, 5, "brick", [(0, 4), (0, 1, 3, 4), (0, 2, 4)], (2, 1.9, 2.6, (72, 78, 58)), ((-.8, .12), (.8, .12), (0, .42)))
    C = timber_front(m, 7.0, zs, 6.6, 5, "lime", [(0, 1, 4), (0, 1, 2, 3, 4), (1, 2, 3)], (2.5, 1.6, 2.4, (96, 62, 42)), ((0, .14), (0, .45)))
    S = timber_front(m, 16.2, zs, 0, 11, "ochre", [(1, 4, 8), (2, 3, 6, 9), (1, 5, 8)], None, braces=(0, 5, -1)); T = timber_front(m, 16.2, zs, 0, 11, "lime", [(2, 7), (1, 4, 5, 8), (3, 7, 9)], None, braces=(0, 6, -1))
    gabled(m, -11, -5.2, -3.8, 8, zs, 6.0, A, A, S, S, roof, ends=(True, False)); gabled(m, -5.1, 1.7, -8, 7.8, zs, 6.4, B, B, S, S, roof, ends=(False, True)); gabled(m, 4.0, 11.0, -8, 8, zs, 6.6, C, C, T, T, roof)
    chimney(m, -8.1, 4, 13.5, 16.2); chimney(m, -1.7, 1.5, 13.6, 16.6); chimney(m, 7.5, 3.5, 13.8, 16.8)
    f = infill(new(m, 1.5, 1.2), "brick"); f.beam(0, .08, 1.5, .08, .14); f.beam(0, 1.12, 1.5, 1.12, .14); f.beam(.08, 0, .08, 1.2, .14); f.beam(1.42, 0, 1.42, 1.2, .14); f.window(.45, .3, .6, .6); dormer(m, -1.7, 3.4, 9, 6.4, -1, 1.0, -5.6, 1.5, 1.2, f, roof, m.chim)
    m.box((-8.2, -5.9, 13.2), (-8.0, -4.2, 13.4), m.wood, "b"); return m


def stadthaus_a():
    """Corner block with a tent roof and two gabled houses along each street."""
    m = basics(); zs = [0, 3.2, 6.2, 8.9]; roof = roof_panel(m, 12.4, 7.0, TILE)
    F = timber_front(m, 6.8, zs, 0, 5, "lime", [(0, 1, 4), (0, 1, 3, 4), (0, 2, 4)], (2.5, 1.8, 2.5, (62, 78, 76))); G = timber_front(m, 6.8, zs, 0, 5, "brick", [(0, 3, 4), (0, 1, 3, 4), (1, 2, 3)], (1.5, 1.4, 2.4, (92, 62, 42)))
    gA = timber_front(m, 5.2, [0, 3.0, 5.8], 5.2, 4, "dark", [(0, 3), (0, 1, 2, 3)], (1.5, 1.5, 2.3, (86, 58, 40)), ((-.6, .12), (.6, .12), (0, .44))); gB = timber_front(m, 5.2, [0, 3.0, 5.8], 5.4, 4, "ochre", [(1, 3), (0, 1, 3)], (.5, 1.5, 2.3, (70, 74, 58)), ((0, .14), (0, .46)))
    S = timber_front(m, 11, [0, 3.0, 5.8], 0, 8, "ochre", [(1, 5), (2, 4, 6)], None)
    x = -9.6; c = x + 3.4; e = zs[-1]; h = 4.8
    for k in range(3):
        a, b = zs[k], zs[k + 1]; j = .18 * k
        for turn, p in ((0, F), (-90, G), (90, G), (180, F)):
            m.turned(turn, c, c); q = 3.4 + j; m.face([(-q, -q, a), (q, -q, a), (q, -q, b), (-q, -q, b)], p, [(0, a), (6.8, a), (6.8, b), (0, b)], (0, -1, 0))
            if k: m.face([(-q, -q, a), (q, -q, a), (q - .18, -q + .18, a), (-q + .18, -q + .18, a)], m.dark, [(0, 0), (1, 0), (1, .2), (0, .2)], (0, 0, -1)); m.box((-q - .05, -q - .06, a), (q + .05, -q + .02, a + .22), m.wood, "b")
            if k == 2: r = q + .45; z = e - .45 * h / q; slab(m, [(-r, -r, z), (r, -r, z), (0, 0, e + h)], roof, [(0, 0), (2 * r, 0), (r, np.hypot(r, e + h - z))], (0, -1, .8), edges=[(0, (0, -1, 0), .02)])
            m.pop()
    chimney(m, c + 1.7, c + 1.4, 11, 14.6); z2 = [0, 3.0, 5.8]
    for turn, dx, dy, ga, gb in ((0, 0, 0, gA, gB), (-90, 0, 0, gB, gA)):      # the second row is the first one mirrored to the other street
        if turn: m.turned(-90, 0, 0)
        s = 1 if not turn else -1; X = (lambda a, b: (a, b)) if not turn else (lambda a, b: (-b, -a)); y0 = -9.5
        for (a, b), p, gh, dep in ((X(-2.7, 2.5), ga, 5.2, 10.4), (X(2.6, 7.8), gb, 5.4, 9.6)):
            gabled(m, a, b, y0, y0 + dep - (3 if turn else 0), z2, gh, p, p, S, S, roof, ends=(b in (7.8, 2.5) and b == 7.8, a == -7.8) if turn else (False, b == 7.8))
        if turn: m.pop()
    chimney(m, 0, -3, 9.6, 12.4); return m


def stadthaus_c():
    """Merchant's house of brick with a stepped gable."""
    m = basics(); w, H, dep = 7.4, 10.2, 9.4; n, sx, sz = 6, .55, 1.05; roof = roof_panel(m, 9.4, 7.4, TILE); st = (176, 166, 148)
    p = infill(new(m, w, H + n * sz + .3), "brick"); plinth(p, .5)
    for z in (3.3, 6.0, 8.7): p.rect(0, z, w, .14, (120, 66, 50)); p.rect(0, z + .14, w, .05, (90, 52, 42))
    for x in (1.0, 3.05, 5.1):
        for z, hh in ((3.9, 1.7), (6.6, 1.7)): p.arch(x - .1, z - .15, 1.5, hh + .45, (108, 56, 43)); p.window(x + .28, z + .1, .74, 1.05, stone=st)
    for x, z in ((2.0, 9.2), (4.1, 9.2), (2.0, 11.0), (4.1, 11.0), (3.05, 12.9)): p.arch(x - .1, z - .1, 1.5, 1.45, (108, 56, 43)); p.window(x + .35, z + .1, .6, .72, stone=st)
    p.door(2.85, 1.7, 2.7, (82, 56, 38)); p.window(.75, 1.2, .8, 1.0, shutters=(122, 48, 38), stone=st); p.window(5.75, 1.2, .8, 1.0, stone=st); p.shade(H + n * sz + .3, .3, .2); p.dirt()
    s = infill(new(m, dep, H), "brick"); plinth(s, .5)
    for x, z in ((1.6, 1.3), (6.6, 1.3), (1.6, 4.3), (4.2, 4.3), (6.9, 4.3), (3, 7.1), (6.2, 7.1)): s.window(x, z, .62, .9, stone=st)
    s.shade(H, .6, .5); s.dirt(); x0, x1, y0, y1 = -w / 2, w / 2, -dep / 2, dep / 2
    for x, o in ((x0, -1), (x1, 1)): m.face([(x, y0, 0), (x, y1, 0), (x, y1, H), (x, y0, H)], s, [(0, 0), (dep, 0), (dep, H), (0, H)], (o, 0, 0))
    for y, o in ((y0, -1), (y1, 1)):
        yi = y - o * .4; f = lambda x: x - x0 if o < 0 else x1 - x; m.face([(x0, y, 0), (x1, y, 0), (x1, y, H), (x0, y, H)], p, [(f(x0), 0), (f(x1), 0), (f(x1), H), (f(x0), H)], (0, o, 0))
        for k in range(n):
            a, b = x0 + k * sx, x1 - k * sx; z, t = H + k * sz, H + (k + 1) * sz + (.3 if k == n - 1 else 0)
            m.face([(a, y, z), (b, y, z), (b, y, t), (a, y, t)], p, [(f(a), z), (f(b), z), (f(b), t), (f(a), t)], (0, o, 0)); m.face([(a, yi, z), (b, yi, z), (b, yi, t), (a, yi, t)], p, [(0, 3.4), (.8, 3.4), (.8, 3.9), (0, 3.9)], (0, -o, 0))
            for x, d in ((a, -1), (b, 1)): m.face([(x, y, z), (x, yi, z), (x, yi, t), (x, y, t)], m.chim, [(0, 0), (.4, 0), (.4, 1), (0, 1)], (d, 0, 0))
            for q, u in (((a, a + sx), 0), ((b - sx, b), 1)) if k < n - 1 else (((a, b), 0),): m.box((q[0] - .04, min(y, yi) - .05, t), (q[1] + .04, max(y, yi) + .05, t + .09), m.chim, "u")
    saddle(m, x0, x1, y0 + .38, y1 - .38, H, 6.0, roof, .3); chimney(m, 1.2, 1.5, 13, 17.4); return m


def stadthaus_d():
    """Whitewashed half-timbered houses under shingles: one big, two small ones."""
    m = basics(); zs = [0, 3.0, 5.8]; roof = roof_panel(m, 11.6, 7.4, SHINGLE); W = (70, 48, 34)
    A = timber_front(m, 8.2, zs, 6.4, 6, "lime", [(0, 1, 4, 5), (0, 1, 2, 3, 4, 5)], (2.5, 1.7, 2.4, (80, 54, 36)), ((-.75, .12), (.75, .12), (0, .46)), W); B = timber_front(m, 5.4, zs, 4.9, 4, "lime", [(0, 1, 3), (0, 1, 2, 3)], (2, 1.3, 2.2, (92, 64, 44)), ((0, .16),), W)
    S = timber_front(m, 10.6, zs, 0, 8, "lime", [(1, 3, 6), (0, 2, 4, 6)], None, wood=W)
    gabled(m, -10.2, -2.0, -5, 5, zs, 6.4, A, A, S, S, roof, ends=(True, True)); gabled(m, -1.4, 4.0, -4, 5.2, zs, 4.9, B, B, S, S, roof, ends=(False, False)); gabled(m, 4.1, 9.5, -4, 5.2, zs, 4.9, B, B, S, S, roof, ends=(False, True))
    f = infill(new(m, 1.2, 1.0), "lime"); f.beam(.07, 0, .07, 1, .13, W); f.beam(1.13, 0, 1.13, 1, .13, W); f.beam(0, .93, 1.2, .93, .13, W); f.window(.36, .2, .48, .55)
    for y in (-3.2, -.6, 2.0): dormer(m, -6.1, 4.1, 5.8, 6.4, -1, 1.1, y, 1.2, 1.0, f, roof, f)
    chimney(m, -6.1, 1.5, 11, 13.4); chimney(m, 6.8, 2.0, 9.6, 11.9); return m


def stadthaus_e():
    """Patrician's house: three storeys of oak frame, half-hipped roof, a cross gable to the side street."""
    m = basics(); zs = [0, 3.3, 6.3, 9.1]; roof = roof_panel(m, 14.4, 8.2, TILE); W = (78, 44, 32)
    A = timber_front(m, 10.6, zs, 7.4, 8, "cream", [(0, 1, 6, 7), (0, 1, 2, 3, 4, 5, 6, 7), (0, 1, 3, 4, 6, 7)], (3.5, 2.2, 2.8, (88, 56, 38)), ((-1.7, .10), (-.6, .10), (.6, .10), (1.7, .10), (-.5, .42), (.5, .42)), W, braces=(0, 2, 5, -1))
    S = timber_front(m, 13, zs, 0, 9, "cream", [(1, 2, 6, 7), (0, 1, 3, 5, 7, 8), (1, 2, 4, 6, 7)], None, wood=W, braces=(0, 4, -1)); gabled(m, -5.3, 5.3, -6, 6.5, zs, 7.4, A, A, S, S, roof, hip=2.3, jet=.24)
    Z = timber_front(m, 4.4, [0, .4], 4.0, 4, "cream", [()], None, ((0, .18),), W);
    m.turned(-90); lift(m, lambda: gabled(m, -2.2, 2.2, -5.5, -1.2, [0, .4], 4.0, Z, None, S, S, roof, jet=0, over=.45), 9.0); m.pop()
    chimney(m, .2, 2.6, 15, 18.0, .5); return m


def stadthaus_f():
    """Warehouse of field stone under slate."""
    m = basics(); w, H, gh, dep = 7.4, 4.8, 5.8, 9; roof = roof_panel(m, 9.9, 7.4, SLATE); red = (110, 46, 38); st = (150, 140, 120)
    p = infill(new(m, w, H + gh), "stone"); p.door(2.7, 2.0, 2.6, (88, 62, 44)); p.window(.8, 1.3, .6, .8, stone=st); p.window(5.9, 1.3, .6, .8, stone=st); p.window(3.35, 5.0, .75, 1.1, shutters=(96, 72, 50), stone=st); p.window(3.45, 8.0, .5, .6, stone=st); p.dirt()
    q = infill(new(m, w, H + gh), "stone"); q.window(1.3, 1.4, .7, .8, stone=st); q.window(5.2, 1.4, .7, .8, stone=st); q.window(3.35, 5.2, .7, .9, stone=st); q.dirt()
    s = infill(new(m, dep, H), "stone"); s.door(3.9, 1.3, 2.2, (92, 64, 46), False); s.window(1.4, 1.5, .7, .9, shutters=red, stone=st); s.window(6.7, 1.5, .7, .9, shutters=red, stone=st); s.shade(H, .6, .5); s.dirt()
    gabled(m, -w / 2, w / 2, -dep / 2, dep / 2, [0, H], gh, p, q, s, s, roof, jet=0, over=.35, ov=.3); return m


def stadthaus_g():
    """Craftsman's house: limewashed walls, wide shingle roof, planks at the door."""
    m = basics(); w, H, gh, dep = 7.8, 4.4, 4.7, 9; roof = roof_panel(m, 10.8, 7.2, SHINGLE); st = (142, 130, 110)
    p = infill(new(m, w, H + gh), "cream"); plinth(p, .35); p.door(2.6, 1.8, 2.5, (78, 58, 42), False); p.window(.9, 1.3, .62, .9, stone=st); p.window(5.7, 1.3, .62, .9, stone=st); p.window(1.7, 3.6, .5, .7, stone=st); p.window(5.3, 3.6, .5, .7, stone=st); p.window(3.0, 6.2, .42, .6, stone=st); p.window(4.4, 6.2, .42, .6, stone=st); p.dirt(1.1, .45)
    s = infill(new(m, dep, H), "cream"); plinth(s, .35); s.window(1.6, 1.4, .62, .9, stone=st); s.window(4.2, 1.4, .62, .9, stone=st); s.window(6.8, 1.4, .62, .9, shutters=(104, 78, 54), stone=st); s.shade(H, .7, .5); s.dirt(1.1, .45)
    gabled(m, -w / 2, w / 2, -dep / 2, dep / 2, [0, H], gh, p, p, s, s, roof, jet=0, over=.9, ov=.7); chimney(m, .6, 2.6, 7.6, 10.4)
    for i in range(3): m.box((1.7 + i * .5, -dep / 2 - .28 - .05 * i, 0), (2.1 + i * .5, -dep / 2 - .2 - .05 * i, 1.5 - .2 * i), m.wood, "u")
    return m
