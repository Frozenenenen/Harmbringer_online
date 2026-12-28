"""Mills, workshops and small public buildings (kinds windmuehle, wassermuehle, schmiede, salzhaus, backhaus, badehaus, wachturm, taubenturm, bergwerk, hafenkran, speicher, brunnen)."""
import cv2
import numpy as np
from house_parts import *

OAK, GREYWOOD = (92, 66, 46), (138, 126, 110)


def sails(m, c, r, canvas):
    """Four sails turning in the plane y = c[1]."""
    x, y, z = c; cloth = new(m, 1.3, 4.6, (196, 184, 156)); cloth.rough(.03, .06); [cloth.rect(0, k, 1.3, .05, (150, 136, 110)) for k in np.arange(0, 4.6, .55)]
    for k in range(4):
        a = np.radians(38 + 90 * k); d, n = np.array([np.sin(a), 0, np.cos(a)]), np.array([np.cos(a), 0, -np.sin(a)]); o = np.array(c, float); bar(m, o, o + d * r, .2)
        q = lambda s, t, dy=0.: o + d * s + n * t + [0, dy, 0]
        if canvas: m.face([q(1.5, .1), q(r - .1, .1), q(r - .1, 1.3), q(1.5, 1.3)], cloth, [(0, 0), (0, 4.6), (1.3, 4.6), (1.3, 0)], (0, -1, 0))
        else:
            for t in (-.75, .75): bar(m, q(1.4, t), q(r - .05, t), .10)
            for s in np.linspace(1.45, r - .1, 8): m.face([q(s, -.75), q(s, .75), q(s + .12, .75), q(s + .12, -.75)], m.wood, [(0, 0), (1.5, 0), (1.5, .3), (0, .3)], (0, -1, 0))
    m.box((x - .3, y - .25, z - .3), (x + .3, y + 1.2, z + .3), m.wood)


def post_mill(tone, roofc, canvas):
    m = basics(); w, d, H, gh, z = 3.6, 4.8, 5.4, 2.2, 2.4; roof = roof_panel(m, 6, 3.4, roofc); g = boards(m, w, H + gh, tone); g.window(1.5, 1.6, .6, .7); g.beam(0, .1, w, .1, .2); g.beam(0, H, w, H, .2); s = boards(m, d, H, tone); s.window(2.1, 2.2, .6, .7); s.beam(0, .1, d, .1, .2); s.shade(H, .5, .4)
    lift(m, lambda: gabled(m, -w / 2, w / 2, -d / 2, d / 2, [0, H], gh, g, g, s, s, roof, jet=0, over=.3, ov=.25, beams=False), z); m.box((-w / 2, -d / 2, z - .05), (w / 2, d / 2, z), m.dark, "t"); bar(m, (0, 0, 0), (0, 0, z), .7)
    for a in range(4): t = np.pi / 4 + a * np.pi / 2; bar(m, (np.sin(t) * 2.5, np.cos(t) * 2.5, .1), (0, 0, z - .1), .3); m.box((np.sin(t) * 2.5 - .4, np.cos(t) * 2.5 - .4, 0), (np.sin(t) * 2.5 + .4, np.cos(t) * 2.5 + .4, .35), m.cap, "u")
    bar(m, (0, d / 2, z + .3), (0, d / 2 + 4, .4), .22); bar(m, (.9, d / 2, z), (.9, d / 2 + 2.2, 0), .8, tb=.1); sails(m, (0, -d / 2 - .55, z + H - .4), 6.6, canvas); return m


def windmuehle_b():
    """Post mill, bare sails."""
    return post_mill(GREYWOOD, SHINGLE, False)


def windmuehle_c():
    """Post mill with canvas on its sails."""
    return post_mill((132, 104, 78), TILE, True)


def wassermuehle_a():
    """Water mill with an undershot wheel in its race."""
    m = basics(); w, d, zs, gh = 7, 8.6, [0, 3.0, 5.6], 4.4; roof = roof_panel(m, 10, 5.8, SHINGLE); g = timber_front(m, w, zs, gh, 5, "lime", [(0, 4), (0, 1, 3, 4)], (2, 1.5, 2.2, OAK)); s = timber_front(m, d, zs, 0, 6, "lime", [(1, 4), (1, 3, 4)]); s.rows(0, 2.6, .3, .55, STONE, (112, 104, 90), .09, .35, .03); s.window(1.5, 1, .6, .7); s.dirt()
    gabled(m, -w / 2 - 1.4, w / 2 - 1.4, -d / 2, d / 2, zs, gh, g, g, s, s, roof, over=.5); chimney(m, -2.6, 2.4, 7.4, 10.4); x0, x1, R, c, z = 2.6, 4.0, 3.0, -1.6, 2.8; P = lambda a, r: (c + np.cos(a) * r, z + np.sin(a) * r); n = 14
    for x in (x0, x1):
        for k in range(n): a, b = 2 * np.pi * k / n, 2 * np.pi * (k + 1) / n; A, B, C, D = P(a, R - .4), P(b, R - .4), P(b, R), P(a, R); m.face([(x, *A), (x, *B), (x, *C), (x, *D)], m.wood, [(0, 0), (1.1, 0), (1.1, .3), (0, .3)], (1 if x == x1 else -1, 0, 0))
        for k in range(4): a = np.pi * k / 4; m.face([(x, *P(a - .06, R - .3)), (x, *P(a + .06, R - .3)), (x, *P(a + np.pi - .06, R - .3)), (x, *P(a + np.pi + .06, R - .3))], m.wood, [(0, 0), (0, .3), (4, .3), (4, 0)], (1, 0, 0))
    for k in range(n): a = 2 * np.pi * k / n; m.face([(x0, *P(a, R - .75)), (x1, *P(a, R - .75)), (x1, *P(a, R + .05)), (x0, *P(a, R + .05))], m.wood, [(0, 0), (1.4, 0), (1.4, .3), (0, .3)], (0, 0, 1))
    bar(m, (2, c, z), (4.8, c, z), .35, ends=True); water = new(m, 2.2, 4, (78, 104, 108)); water.rough(.03, .14); K = stones(m, 5, 1); m.face([(2.3, -5, .35), (4.3, -5, .35), (4.3, 5, .35), (2.3, 5, .35)], water, [(0, 0), (2, 0), (2, 4), (0, 4)], (0, 0, 1)); m.box((4.3, -5, 0), (4.9, 5, .8), K, "u"); m.box((2.0, -5, 0), (2.3, 5, .6), K, "u"); m.box((4.35, -.5, .8), (4.85, .5, z + .1), m.wood, "u"); return m


def schmiede_c():
    """Smithy, open to the front, hearth glowing."""
    m = basics(); w, d, H, gh = 7.4, 6.6, 3.0, 3.2; roof = roof_panel(m, 8.2, 5.4, SHINGLE); g = infill(new(m, w, H + gh), "lime"); gable(g, H, w, gh, 5, win=()); back = stones(m, w, H + gh, STONE, (112, 104, 90)); s = stones(m, d, H, STONE, (112, 104, 90)); s.window(4, 1.2, .8, .9); s.shade(H, .6, .5); s.dirt(); x0, x1, y0, y1 = -w / 2, w / 2, -d / 2, d / 2; floor = new(m, 2, 2, (74, 66, 58)); floor.rough(.08, .12)
    m.face([(x0, y0, H), (x1, y0, H), (0, y0, H + gh)], g, [(0, H), (w, H), (w / 2, H + gh)], (0, -1, 0)); m.face([(x0, y1, 0), (x1, y1, 0), (x1, y1, H), (0, y1, H + gh), (x0, y1, H)], back, [(0, 0), (w, 0), (w, H), (w / 2, H + gh), (0, H)], (0, 1, 0)); m.face([(x0, y0, .04), (x1, y0, .04), (x1, y1, .04), (x0, y1, .04)], floor, [(0, 0), (2, 0), (2, 2), (0, 2)], (0, 0, 1))
    for x, o in ((x0, -1), (x1, 1)): m.face([(x, y0 + 1.6, 0), (x, y1, 0), (x, y1, H), (x, y0 + 1.6, H)], s, [(1.6, 0), (d, 0), (d, H), (1.6, H)], (o, 0, 0)); m.face([(x - o * .4, y0 + 1.6, 0), (x - o * .4, y1, 0), (x - o * .4, y1, H), (x - o * .4, y0 + 1.6, H)], m.dark, [(0, 0), (1, 0), (1, 1), (0, 1)], (-o, 0, 0)); m.box((x - .15 - o * .1, y0, 0), (x + .15 - o * .1, y0 + .3, H), m.wood, "ut")
    m.box((x0 - .1, y0 - .1, H - .1), (x1 + .1, y0 + .25, H + .2), m.wood); saddle(m, x0, x1, y0 - .7, y1 + .4, H, gh, roof, .45); fire = new(m, 1.2, .8, (255, 150, 50)); fire.rough(.12, .25); hearth = stones(m, 2.2, 1.1); m.box((.4, y0 + .5, 0), (2.6, y0 + 2.4, 1.05), hearth, "u"); m.face([(.7, y0 + .7, 1.1), (2.3, y0 + .7, 1.1), (2.3, y0 + 2.2, 1.1), (.7, y0 + 2.2, 1.1)], fire, [(0, 0), (1.2, 0), (1.2, .8), (0, .8)], (0, 0, 1)); m.box((-2.0, y0 + .2, 0), (-1.3, y0 + .9, .7), m.wood, "u"); iron = new(m, 1.2, .3, (96, 98, 104)); m.box((-2.3, y0 + .35, .7), (-1.0, y0 + .75, 1.05), iron); m.box((.7, .1, 3), (2.3, 1.5, 8.2), hearth, "u"); m.box((.55, -.05, 8.2), (2.45, 1.65, 8.45), m.cap); return m


def salzhaus_a():
    """Boiling house of the saltworks: long, low, steam escaping through the ridge, wood stacked outside."""
    m = basics(); w, d, H, gh = 19, 7, 2.3, 4.0; roof = thatch(m, 20.6, 6.2, OLDREED); f = boards(m, w, H, (128, 108, 88)); [f.rect(x, 0, 1.8, 1.9, (34, 28, 24)) for x in (3, 9, 14.5)]; finish(f, [0, H]); s = boards(m, d, H + gh, (128, 108, 88)); s.beam(0, H, d, H, .2); s.window(3.2, 3, .6, .6); long_house(m, w, d, H, gh, f, s, roof, hip=1.8)
    for x in (-5, 0, 5): m.box((x - 1.1, -.6, H + gh - .2), (x + 1.1, .6, H + gh + .8), m.dark, "u"); slab(m, [(x - 1.4, -.95, H + gh + .75), (x + 1.4, -.95, H + gh + .75), (x + 1.4, 0, H + gh + 1.4), (x - 1.4, 0, H + gh + 1.4)], roof, [(0, 0), (2.8, 0), (2.8, 1.1), (0, 1.1)], (0, -.6, 1), .12); slab(m, [(x - 1.4, .95, H + gh + .75), (x + 1.4, .95, H + gh + .75), (x + 1.4, 0, H + gh + 1.4), (x - 1.4, 0, H + gh + 1.4)], roof, [(0, 0), (2.8, 0), (2.8, 1.1), (0, 1.1)], (0, .6, 1), .12)
    m.box((-7.8, -5.0, 0), (-5.0, -4.2, 1.3), m.ridge, "u"); m.box((-3.6, -5.0, 0), (-.8, -4.2, 1.1), m.ridge, "u"); return m


def backhaus_c():
    """Village bakehouse of fieldstone, oven dome at the back."""
    m = basics(); w, d, H, gh = 5.2, 5.0, 2.4, 3.0; roof = roof_panel(m, 6.2, 4.4, TILE); g = stones(m, w, H + gh, STONE, (112, 104, 90)); g.door(.7, 1.2, 2.0, OAK); g.arch(2.9, .9, 1.3, 1.1, (30, 24, 20)); g.rect(3.1, .95, .9, .25, (226, 124, 48)); g.window(2.3, 3.2, .5, .6); g.dirt(); s = stones(m, d, H, STONE, (112, 104, 90)); s.window(2, 1, .7, .7); finish(s, [0, H]); gabled(m, -w / 2, w / 2, -d / 2, d / 2 - .6, [0, H], gh, g, g, s, s, roof, jet=0, ov=.35, over=.4, beams=False); chimney(m, 1.0, .4, 4, 7.0, .5); clay = new(m, 6, 2, (178, 142, 104)); clay.rough(.05, .1); drum(m, 0, 2.6, 1.9, 0, 1.3, clay, 12); cone(m, 0, 2.6, 2.0, 1.25, 1.1, clay, 12, rtop=.0, under=False); return m


def badehaus_c():
    """Bath house: lime and oak, big chimney, wooden tubs outside."""
    m = basics(); w, d, H, gh = 6.4, 6.8, 3.0, 3.8; roof = roof_panel(m, 8, 5.4, TILE); g = timber_front(m, w, [0, H], gh, 4, "cream", [(0, 3)], (1.5, 1.4, 2.2, (68, 92, 104)), ((0, .2),), shutters=(68, 92, 104)); s = timber_front(m, d, [0, H], 0, 4, "cream", [(1, 2)]); gabled(m, -w / 2, w / 2, -d / 2, d / 2, [0, H], gh, g, g, s, s, roof, jet=0, over=.45, beams=False); chimney(m, 1.6, 1.4, 4, 9.0, .7); chimney(m, -1.6, 1.4, 4, 7.8, .45)
    tub = boards(m, 3.6, .8, (150, 112, 76), 18); tub.rect(0, .2, 3.6, .07, (60, 56, 52)); tub.rect(0, .6, 3.6, .07, (60, 56, 52)); water = new(m, 1, 1, (112, 146, 150))
    for x in (-2.3, 2.3): drum(m, x, -d / 2 - 1.0, .62, 0, .8, tub, 10); cone(m, x, -d / 2 - 1.0, .56, .68, .01, water, 10, True, under=False)
    return m


def wachturm_a():
    """Wooden watch tower with a ladder."""
    m = basics(); b, t, z = 1.9, 1.5, 6.0; roof = roof_panel(m, 5.2, 3.2, SHINGLE); L = [(-1, -1), (1, -1), (1, 1), (-1, 1)]; q = lambda i, k: (L[i % 4][0] * (b + (t - b) * k), L[i % 4][1] * (b + (t - b) * k), z * k)
    for i in range(4): bar(m, q(i, 0), q(i, 1), .3); bar(m, q(i, .08), q(i + 1, .5), .16); bar(m, q(i + 1, .5), q(i, .95), .16); bar(m, q(i, .5), q(i + 1, .5), .18)
    P = boards(m, 4.6, 1.2, (142, 122, 98)); m.box((-2.3, -2.3, z), (2.3, 2.3, z + .2), P); h = boards(m, 3, 4, (142, 122, 98)); h.rect(.5, 1.2, 2.0, .8, (30, 26, 23)); h.beam(1.5, 1.1, 1.5, 2.1, .14); h.beam(0, 2.4, 3, 2.4, .18); s = boards(m, 3, 2.4, (142, 122, 98)); s.rect(.5, 1.2, 2.0, .8, (30, 26, 23)); s.beam(1.5, 1.1, 1.5, 2.1, .14)
    lift(m, lambda: gabled(m, -1.5, 1.5, -1.5, 1.5, [0, 2.4], 1.6, h, h, s, s, roof, jet=0, over=.5, ov=.45, beams=False), z + .2)
    for i in range(4): (ax, ay), (bx, by) = L[i], L[(i + 1) % 4]; bar(m, (ax * 2.2, ay * 2.2, z + 1.1), (bx * 2.2, by * 2.2, z + 1.1), .12); bar(m, (ax * 2.2, ay * 2.2, z), (ax * 2.2, ay * 2.2, z + 1.1), .14)
    for x in (-.35, .35): bar(m, (x, -3.6, 0), (x, -2.35, z + .6), .11)
    for k in np.linspace(.05, .88, 9): y, zz = -3.6 + 1.25 * k, (z + .6) * k; m.face([(-.35, y, zz), (.35, y, zz), (.35, y + .02, zz + .11), (-.35, y + .02, zz + .11)], m.wood, [(0, 0), (.7, 0), (.7, .3), (0, .3)], (0, -1, 0))
    return m


def taubenturm_c():
    """Round dovecote of stone with a reed cap."""
    m = basics(); r, H = 2.4, 4.6; c = 2 * np.pi * r; w = infill(new(m, c, H), "lime"); w.rows(0, 1.2, .3, .55, STONE, (112, 104, 90), .09, .35, .03); [w.arch(k * c / 14 + .3, z, .3, .42, (30, 26, 24)) for k in range(14) for z in (2.7, 3.4)]; w.rect(0, 2.45, c, .1, (112, 96, 76)); w.door(.1, .9, 1.7, OAK); w.shade(H, .6, .5); w.dirt(); roof = thatch(m, 2 * np.pi * 3.0, 4.6, REED); drum(m, 0, 0, r, 0, H, w, 14); cone(m, 0, 0, 3.0, H - .3, 3.2, roof, 14); drum(m, 0, 0, .55, H + 2.3, H + 3.2, m.wood, 8); cone(m, 0, 0, .8, H + 3.15, .8, roof, 8, True); return m


def bergwerk_c():
    """Mine: adit in a spoil heap, headframe hut on top."""
    m = basics(); rock = new(m, 9, 5, (128, 120, 108)); rock.rough(.08, .22)
    for _ in range(160): x, y, s = rock.rng.uniform(0, 9), rock.rng.uniform(0, 5), rock.rng.uniform(.1, .35); cv2.fillPoly(rock.a, [np.array([rock.px(x + s * np.cos(a) * rock.rng.uniform(.6, 1.2), y + s * np.sin(a) * rock.rng.uniform(.5, 1)) for a in np.linspace(0, 6.2, 6)], np.int32)], tuple((np.array([132., 124, 112]) * rock.rng.uniform(.75, 1.15)).tolist()), cv2.LINE_AA)
    mound(m, 6.0, 4.0, rock, 12, 4, 5, .4); p = new(m, 3, 3, (24, 21, 20)); y0, y1 = -6.4, -2.6; m.face([(-1.3, y0 + .3, 0), (1.3, y0 + .3, 0), (1.3, y0 + .3, 2.5), (-1.3, y0 + .3, 2.5)], p, [(0, 0), (3, 0), (3, 3), (0, 3)], (0, -1, 0)); side = stones(m, 4, 2.6)
    for x, o in ((-1.3, -1), (1.3, 1)): m.box((min(x, x + o * .5), y0 + .3, 0), (max(x, x + o * .5), y1, 2.6), side, "u"); m.box((x - .17, y0, 0), (x + .17, y0 + .34, 2.6), m.wood, "u")
    sod = new(m, 3.8, 3.8, (112, 116, 78)); sod.rough(.08, .12); m.box((-1.9, y0 + .1, 2.6), (1.9, y1, 2.95), m.wood, "ut"); m.face([(-1.9, y0 + .1, 2.95), (1.9, y0 + .1, 2.95), (1.9, y1, 2.95), (-1.9, y1, 2.95)], sod, [(0, 0), (3.8, 0), (3.8, 3.8), (0, 3.8)], (0, 0, 1))
    roof = roof_panel(m, 4.6, 2.8, SHINGLE); g = boards(m, 3.4, 3.8); g.rect(.8, 0, 1.8, 1.9, (28, 24, 22)); s = boards(m, 3.4, 2.1); lift(m, lambda: gabled(m, -1.7, 1.7, -1.7, 1.7, [0, 2.1], 1.7, g, g, s, s, roof, jet=0, over=.4, ov=.4, beams=False), 3.8)
    cart = boards(m, 1.4, .7, (120, 90, 64)); m.box((1.9, -7.2, .35), (3.3, -6.3, 1.05), cart, "ut"); m.face([(1.9, -7.2, 1.0), (3.3, -7.2, 1.0), (3.3, -6.3, 1.0), (1.9, -6.3, 1.0)], rock, [(0, 0), (1.4, 0), (1.4, .9), (0, .9)], (0, 0, 1)); m.box((2.0, -7.15, .05), (3.2, -6.35, .35), m.dark, "u"); return m


def hafenkran_a():
    """Harbour crane like the one of Lueneburg: turning house on a boarded drum, long jib over the water."""
    m = basics(); base = stones(m, 5, .8); m.box((-2.6, -2.6, 0), (2.6, 2.6, .7), base, "u"); w = boards(m, 4.2, 5.0, (128, 98, 72)); w.beam(0, .15, 4.2, .15, .25); w.beam(0, 4.8, 4.2, 4.8, .25); w.beam(.12, 0, .12, 5, .2); w.beam(4.08, 0, 4.08, 5, .2); w.beam(.2, .3, 4, 4.6, .16); w.door(1.5, 1.1, 1.9, OAK, False, .3); w.shade(4.9, .6, .5); walls(m, -2.1, 2.1, -2.1, 2.1, .7, 5.7, w); u = boards(m, 5, 5.4, (142, 116, 86)); u.beam(0, 2.6, 5, 2.6, .2); u.beam(0, .12, 5, .12, .24); u.window(.8, 1.0, .7, .8); u.window(3.5, 1.0, .7, .8); s = boards(m, 5, 2.6, (142, 116, 86)); s.window(2.2, 1, .7, .8); s.beam(0, .12, 5, .12, .24)
    roof = roof_panel(m, 6.2, 4.4, TILE); lift(m, lambda: (gabled(m, -2.5, 2.5, -2.5, 2.5, [0, 2.6], 2.8, u, u, s, s, roof, jet=0, over=.4, ov=.35, beams=False), m.box((-2.5, -2.5, -.12), (2.5, 2.5, 0), m.dark, "t")), 5.7)
    bar(m, (-2.5, 0, 6.6), (-8.0, 0, 10.6), .42, ends=True); bar(m, (-1.2, 0, 11), (-7.8, 0, 10.8), .16); bar(m, (-2.5, 0, 8.2), (-5.2, 0, 8.7), .24); bar(m, (2.5, 0, 7.0), (5.4, 0, 6.0), .3, ends=True); bar(m, (-7.8, 0, 10.4), (-7.8, 0, 3.6), .07); m.box((-8.3, -.5, 2.6), (-7.3, .5, 3.6), w); return m


def speicher_c():
    """Merchants' granary of brick: seven floors of hatches below a crane beam."""
    m = basics(); w, d, H = 7.0, 8.4, 12.4; st = (150, 138, 118); roof = roof_panel(m, 9.4, 6.6, TILE); gh = 5.4; f = infill(new(m, w, H + gh), "brick"); plinth(f, .6); f.door(2.4, 2.2, 3.0, OAK)
    for k in range(5):
        z = 3.7 + k * 2.5; ok = z < H; xs = (.7, 5.6) if ok else (2.0, 4.3) if k == 4 else ()
        f.rect(0, z - .45, w, .16, (112, 62, 48)) if ok else None; f.arch(2.7, z - .1, 1.6, 2.0, (108, 56, 43)); f.planks(2.85, z, 1.3, 1.45, (88, 104, 82)); [f.window(x, z + .2, .65, .9, stone=st) for x in xs]
    f.dirt(); s = infill(new(m, d, H), "brick"); plinth(s, .6); [s.window(x, 3.9 + k * 2.5, .65, .9, stone=st) for k in range(4) for x in (1.2, 3.8, 6.5)]; [s.rect(0, 3.25 + k * 2.5, d, .16, (112, 62, 48)) for k in range(4)]; s.shade(H, .6, .5); s.dirt(); gabled(m, -w / 2, w / 2, -d / 2, d / 2, [0, H], gh, f, f, s, s, roof, jet=0, over=.25, ov=.3, beams=False); bar(m, (0, -d / 2 + .5, H + 3.9), (0, -d / 2 - 1.5, H + 3.9), .3, ends=True); bar(m, (0, -d / 2 - 1.3, H + 3.8), (0, -d / 2 - 1.3, H - 2), .07); chimney(m, 1.7, 2, H + 1.6, H + 5.4, .4); return m


def brunnen_b():
    """Village well with a small roof."""
    m = basics(); r = 1.1; w = stones(m, 2 * np.pi * r, 1.0, rh=.25); roof = roof_panel(m, 3.4, 1.9, SHINGLE); drum(m, 0, 0, r, 0, 1.0, w, 12); water = new(m, 1, 1, (50, 72, 78)); n = 12; inner = r - .28
    for k in range(n):
        a, b = 2 * np.pi * k / n, 2 * np.pi * (k + 1) / n; q = lambda t, R, z: (np.sin(t) * R, -np.cos(t) * R, z); m.face([q(a, r, 1), q(b, r, 1), q(b, inner, 1), q(a, inner, 1)], m.cap, [(0, 0), (.6, 0), (.5, .3), (.1, .3)], (0, 0, 1)); m.face([q(a, inner, 1), q(b, inner, 1), q(b, inner, .5), q(a, inner, .5)], m.dark, [(0, 0), (1, 0), (1, 1), (0, 1)], (-np.sin(a), np.cos(a), 0)); m.face([q(a, inner, .55), q(b, inner, .55), (0, 0, .55)], water, [(0, 0), (1, 0), (.5, 1)], (0, 0, 1))
    for x in (-1.25, 1.25): bar(m, (x, 0, 0), (x, 0, 2.7), .2)
    bar(m, (-1.4, 0, 2.1), (1.4, 0, 2.1), .22, ends=True); bar(m, (.1, 0, 2.1), (.1, 0, 1.2), .05)
    for o in (-1, 1): slab(m, [(-1.6, o * 1.1, 2.4), (1.6, o * 1.1, 2.4), (1.6, 0, 3.4), (-1.6, 0, 3.4)], roof, [(0, 0), (3.2, 0), (3.2, 1.5), (0, 1.5)], (0, o * .9, 1), .1, [(0, (0, o, 0), .02), (1, (1, 0, 0), .02), (3, (-1, 0, 0), .02)])
    return m
