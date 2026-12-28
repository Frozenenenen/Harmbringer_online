"""Farms and cottages (kinds hof, kate, hallenhaus, scheune, blockhaus, fischerhuette)."""
import cv2
import numpy as np
from house_parts import *

GREEN, RED, OAK = (72, 84, 62), (122, 56, 42), (92, 66, 46)


def walls_of(m, w, d, H, gh, bays, kind, win, door=None, gwin=((-.7, .12), (.7, .12)), gdoor=None, shutters=None):
    """Timbered long wall and gable wall of a farm house."""
    f = timber_front(m, w, [0, H], 0, bays, kind, [win], door, shutters=shutters); s = timber_front(m, d, [0, H], gh, max(3, round(d / 1.7)), kind, [(1, max(3, round(d / 1.7)) - 2)], gdoor, gwin); return f, s


def smoke(m, z, x=0., y=0.):
    """Smoke hole of a house without chimney: small raised hood on the ridge."""
    m.box((x - .7, y - .35, z), (x + .7, y + .35, z + .45), m.dark, "u"); m.box((x - .9, y - .5, z + .45), (x + .9, y + .5, z + .6), m.ridge)


def hof_a():
    """Farm house with half-hipped reed roof, oak and lime."""
    m = basics(); w, d, H, gh = 15, 8.6, 2.9, 5.6; roof = thatch(m, 16.6, 7.8, STRAW); f, s = walls_of(m, w, d, H, gh, 11, "lime", (1, 3, 7, 9), (5, 1.3, 2.1, GREEN), shutters=GREEN); long_house(m, w, d, H, gh, f, s, roof, hip=2.6); smoke(m, H + gh + .3); return m


def hof_b():
    """Farm with a side wing, brick infill."""
    m = basics(); w, d, H, gh = 15, 8, 2.9, 5.2; roof = thatch(m, 16.4, 7.4, REED); f, s = walls_of(m, w, d, H, gh, 11, "brick", (1, 3, 5, 9), (7, 1.4, 2.1, OAK)); long_house(m, w, d, H, gh, f, s, roof, hip=2.4); W = timber_front(m, 5.6, [0, 2.7], 3.9, 4, "brick", [(0, 3)], (1.5, 1.9, 2.3, RED), ((0, .2),))
    gabled(m, -6.6, -1.0, -6.6, 0, [0, 2.7], 3.9, W, None, s, s, roof, jet=0, hip=1.3, ov=.5, over=.5, beams=False); chimney(m, 3.2, .6, 6.8, 9.2, .4); return m


def hof_c():
    """Farm in ochre with a lean-to stable."""
    m = basics(); w, d, H, gh = 14.5, 8.4, 2.9, 5.6; roof = thatch(m, 16, 7.7, OLDREED); f, s = walls_of(m, w, d, H, gh, 10, "cream", (0, 2, 6, 8), (4, 1.4, 2.1, OAK), shutters=RED); long_house(m, w, d, H, gh, f, s, roof, hip=1.6); b = boards(m, 5, 2.4)
    b.door(1.6, 1.5, 1.9, OAK, False); x0, x1, y0, y1 = 2.2, 7.0, -6.6, -4.2; m.face([(x0, y0, 0), (x1, y0, 0), (x1, y0, 1.9), (x0, y0, 1.9)], b, [(0, 0), (4.8, 0), (4.8, 1.9), (0, 1.9)], (0, -1, 0))
    for x, o in ((x0, -1), (x1, 1)): m.face([(x, y0, 0), (x, y1, 0), (x, y1, 2.9), (x, y0, 1.9)], b, [(0, 0), (1.5, 0), (1.5, 2.4), (0, 1.9)], (o, 0, 0))
    slab(m, [(x0 - .3, y0 - .4, 1.75), (x1 + .3, y0 - .4, 1.75), (x1 + .3, y1 + .4, 3.25), (x0 - .3, y1 + .4, 3.25)], roof, [(0, 0), (5.4, 0), (5.4, 3.5), (0, 3.5)], (0, -.5, 1), .26, [(0, (0, -1, 0), .02), (1, (1, 0, 0), .02), (3, (-1, 0, 0), .02)]); smoke(m, H + gh + .3); return m


def kate_a():
    """Clay cottage with wood pile."""
    m = basics(); w, d, H, gh = 8.4, 6, 2.4, 4.2; roof = thatch(m, 9.8, 6, REED); f, s = walls_of(m, w, d, H, gh, 6, "ochre", (1, 4), (2.5, 1.1, 1.9, OAK), ((0, .2),)); long_house(m, w, d, H, gh, f, s, roof, hip=1.2); chimney(m, 1.6, 0, 6, 7.8, .36)
    P = new(m, 2.4, 1.4, (70, 54, 40)); [cv2.circle(P.a, tuple(int(v) for v in P.px(x + .12 * (k % 2), .12 + k * .2)), int(.1 * P.d), tuple(float(c) * P.rng.uniform(.8, 1.1) for c in (176, 142, 100)), -1, cv2.LINE_AA) for k in range(7) for x in np.arange(.1, 2.4, .22)]; m.box((w / 2 + .1, -2, 0), (w / 2 + .9, 1.2, 1.4), P, "ul"); return m


def kate_b():
    """Low cottage, roof hipped on all sides."""
    m = basics(); w, d, H, gh = 8, 6.4, 2.3, 4.2; roof = thatch(m, 9.8, 6.2, STRAW); f, s = walls_of(m, w, d, H, gh, 6, "lime", (0, 4), (2.5, 1.1, 1.9, GREEN), ()); long_house(m, w, d, H, gh, f, s, roof, hip=gh * .93); smoke(m, H + gh + .3); return m


def kate_c():
    """Whitewashed cottage, gable to the front."""
    m = basics(); w, d, H, gh = 5.8, 8, 2.6, 4.4; roof = thatch(m, 9.2, 6.2, OLDREED); g = infill(new(m, w, H + gh), "lime"); plinth(g, .5); g.door(.8, 1.1, 2.0, OAK); g.window(3.7, 1.0, .8, .9, shutters=RED); g.window(2.6, 3.7, .6, .7); finish(g, [0, H], False)
    s = infill(new(m, d, H), "lime"); plinth(s, .5); s.window(1.5, 1, .7, .8, shutters=RED); s.window(5.6, 1, .7, .8, shutters=RED); finish(s, [0, H]); gabled(m, -w / 2, w / 2, -d / 2, d / 2, [0, H], gh, g, g, s, s, roof, jet=0, ov=.6, over=.4, beams=False); chimney(m, 0, 2, 6.6, 8.6, .38); return m


def kate_d():
    """Fieldstone cottage with a patched roof."""
    m = basics(); w, d, H, gh = 5.8, 6.6, 2.3, 4.0; roof = thatch(m, 7.8, 5.8, (160, 150, 118), (108, 112, 74)); g = stones(m, w, H + gh, STONE, (112, 104, 90)); g.door(2.1, 1.5, 2.1, OAK, False); g.window(2.6, 3.4, .6, .6); g.dirt(); s = stones(m, d, H, STONE, (112, 104, 90)); s.window(2.8, .9, .7, .7); finish(s, [0, H]); gabled(m, -w / 2, w / 2, -d / 2, d / 2, [0, H], gh, g, g, s, s, roof, jet=0, ov=.55, over=.4, hip=1.1, beams=False); chimney(m, .1, 1.4, 5.6, 7.3, .36); return m


def gate_gable(m, w, H, gh, bays, kind, color):
    g = timber_front(m, w, [0, H], gh, bays, kind, [(0, 1, bays - 2, bays - 1)], ((bays - 1) / 2, 3.2, 3.0, color), ((-1.1, .14), (1.1, .14), (0, .42))); return g


def hallenhaus_a():
    """Great hall house: people and cattle under one roof, wagon gate in the gable."""
    m = basics(); w, d, H, gh = 10.6, 11, 3.3, 6.8; roof = thatch(m, 12, 9.4, REED); g = gate_gable(m, w, H, gh, 7, "brick", GREEN); s = timber_front(m, d, [0, H], 0, 8, "brick", [(1, 4, 6)]); gabled(m, -w / 2, w / 2, -d / 2, d / 2, [0, H], gh, g, g, s, s, roof, jet=0, hip=1.4, ov=.7, over=.5, beams=False); heads(m, -d / 2 + .6, d / 2 - .8, H + gh + .2); return m


def hallenhaus_c():
    """Long hall house, half-hipped, lime infill."""
    m = basics(); w, d, H, gh = 9, 20.5, 3.1, 5.8; roof = thatch(m, 21.6, 8.2, STRAW); g = gate_gable(m, w, H, gh, 6, "lime", OAK); s = timber_front(m, d, [0, H], 0, 14, "lime", [(1, 4, 7, 9, 12)]); gabled(m, -w / 2, w / 2, -d / 2, d / 2, [0, H], gh, g, g, s, s, roof, jet=0, hip=2.4, ov=.7, over=.5, beams=False); smoke(m, H + gh + .3); return m


def scheune_a():
    """Barn of boards with a side aisle, gate open."""
    m = basics(); w, d, H, gh = 9, 10, 3.0, 5.6; roof = thatch(m, 11.2, 8, OLDREED); g = boards(m, w, H + gh); g.rect(2.8, 0, 3.4, 3.2, (28, 24, 21)); g.planks(1.1, 0, 1.6, 3.1, OAK); g.planks(6.3, 0, 1.6, 3.1, OAK); g.window(4.1, 5.0, .8, .9)
    for a in ((0, 3.4, w, 3.4), (2.7, 0, 2.7, 3.4), (6.3, 0, 6.3, 3.4), (.1, 0, .1, H), (w - .1, 0, w - .1, H), (1.6, 5, 7.4, 5)): g.beam(*a, .22)
    finish(g, [0, H], False); s = boards(m, d, H); s.beam(0, 1.5, d, 1.5, .18); finish(s, [0, H]); gabled(m, -w / 2, w / 2, -d / 2, d / 2, [0, H], gh, g, g, s, s, roof, jet=0, hip=1.2, ov=.8, over=.6, beams=False); heads(m, -d / 2 + .5, d / 2 - .7, H + gh + .2); return m


def scheune_c():
    """Long barn, clay on oak, great gate in the long side."""
    m = basics(); w, d, H, gh = 14, 7.4, 3.1, 4.8; roof = thatch(m, 15.4, 6.9, STRAW); f = timber_front(m, w, [0, H], 0, 9, "cream", [()], (4, 3.0, 2.8, OAK), braces=(0, 2, -1)); s = timber_front(m, d, [0, H], gh, 4, "cream", [()], None, ((0, .2),)); long_house(m, w, d, H, gh, f, s, roof, hip=2.2); return m


def blockhaus_a():
    """Slavic log house of the Spreewald with snake heads on the gable."""
    m = basics(); w, d, H, gh = 9, 6.8, 2.6, 4.2; roof = thatch(m, 10.4, 6.4, STRAW); f = logs(m, w, H); f.door(3.6, 1.2, 1.9, OAK, False); f.window(1.4, 1, .7, .7, shutters=(92, 116, 124)); f.window(6.6, 1, .7, .7, shutters=(92, 116, 124)); finish(f, [0, H]); s = logs(m, d, H + gh); s.planks(0, H, d, gh, (150, 128, 100), 28); s.beam(0, H, d, H, .22); s.window(1.4, 1, .7, .7); s.window(4.7, 1, .7, .7); s.window(3.1, 3.6, .6, .6); finish(s, [0, H], False)
    long_house(m, w, d, H, gh, f, s, roof, over=.6); [m.box((x - .32, y - .14, k * .6 + .1), (x + .32, y + .14, k * .6 + .4), m.wood) for x in (-w / 2, w / 2) for y in (-d / 2, d / 2) for k in range(4)]; heads(m, -w / 2 - .5, w / 2 + .5, H + gh + .3, True); return m


def shed(m, w, d, H, gh, z, tone, color):
    """Plank hut on posts."""
    roof = thatch(m, w + 1.4, np.hypot(d / 2 + .6, gh * 1.3) + .6, tone); f = boards(m, w, H, color); f.door(w * .36, 1.2, 1.9, OAK, False); f.window(w * .72, .9, .6, .6); f.beam(0, .12, w, .12, .2); s = boards(m, d, H + gh, color); s.beam(0, H, d, H, .2); s.window(d / 2 - .3, H * .4, .6, .6); finish(f, [0, H]); lift(m, lambda: long_house(m, w, d, H, gh, f, s, roof, over=.4, ov=.5), z)
    if z: m.box((-w / 2 - .1, -d / 2 - 1.3, z - .22), (w / 2 + .1, d / 2 + .1, z), m.wood); [bar(m, (x, y, 0), (x, y, z), .26) for x in (-w / 2 + .2, 0, w / 2 - .2) for y in (-d / 2 - 1.1, d / 2 - .2)]


def fischerhuette_a():
    """Fisherman's hut with nets drying on a rack."""
    m = basics(); shed(m, 6.4, 5, 2.3, 3.0, 0, STRAW, (150, 140, 124)); n = new(m, 4, 1.6, (140, 128, 104)); [n.beam(x, 0, x + 1.6, 1.6, .03, (74, 64, 50)) for x in np.arange(-1.6, 4, .24)]; [n.beam(x + 1.6, 0, x, 1.6, .03, (74, 64, 50)) for x in np.arange(-1.6, 4, .24)]
    [bar(m, (x, -4.3, 0), (x, -4.3, 2), .14) for x in (-2.8, 1.2)]; bar(m, (-3, -4.3, 1.9), (1.4, -4.3, 1.9), .12); m.face([(-2.8, -4.3, .4), (1.2, -4.3, .4), (1.2, -4.3, 1.9), (-2.8, -4.3, 1.9)], n, [(0, 0), (4, 0), (4, 1.6), (0, 1.6)], (0, -1, 0)); return m


def fischerhuette_c():
    """Hut on posts above the shore."""
    m = basics(); shed(m, 6.6, 5, 2.3, 2.9, 1.3, REED, (142, 128, 108)); bar(m, (-2.2, -3.8, 1.3), (-2.2, -5.4, 0), .5, tb=.1); return m
