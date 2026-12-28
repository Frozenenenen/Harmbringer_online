"""Houses of the battlefield (kinds b_<building>_g / _d) and wall pieces (bw_*). A house covers w x l tiles and stands straight (g, ridge
north to south) or turned (d); its size follows the hexagons exactly, doors sit where the rules open the edge (DATA.buildings)."""
import json
import os
import re

import cv2
import numpy as np
from church_parts import *
from houses_craft import OAK
from houses_old import rock, rockskin
from houses_things import cart  # noqa: F401  (same family of small things)

M = .75                                   # metres per unit of the game
COL, ROW = 4.5 * M, 3 * 3 ** .5 * M       # width of a column, height of a row of tiles
SRC = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data", "world_data.js"), encoding="utf-8").read()
TPL = {k: json.loads(v) for k, v in re.findall(r"^    (\w+): (\{\"name\".*\"size\".*\}),?$", SRC, re.M)}


def door_at(tpl, side, W, L):
    """Middle of the door on a wall, measured along its panel (None without a door)."""
    for s, p in tpl["doors"]:
        if s == side: return p * (W if s in "fb" else L)
    return None


def panels(m, tpl, W, L, zs, gh, kind, leaf, wide=1.3, tall=2.1, win=((0, .16),)):
    """Timbered walls front, back, left, right with their doors."""
    out = {}
    for s in "fblr":
        w = W if s in "fb" else L; b = max(3, round(w / 1.6)); d = door_at(tpl, s, W, L); bw = w / b; wins = [i for i in range(b) if (i % 2 == 1 or b < 5) and (d is None or abs((i + .5) * bw - d) > bw)]
        if s == "b" and d is not None: d = w - d
        out[s] = timber_front(m, w, zs, gh if s in "fb" else 0, b, kind, [wins] + [range(b)] * (len(zs) - 2), None if d is None else (d / bw - .5, wide, tall, leaf), win)
    return out


def shape(m, key, orient, draw):
    """Runs draw(W, L) in the orientation of the building."""
    m.deep = .16; tpl = TPL[key]; w, l = tpl["size"]
    if orient == "g": draw(tpl, w * COL, l * ROW)
    else: m.turned(90); draw(tpl, w * ROW, l * COL); m.pop()
    return m


def farm(key, orient, kind, tone, leaf, H=2.6, pitch=1.15, hip=.35, wide=1.3, tall=2.0, smoke_=False):
    m = basics(40)
    def draw(tpl, W, L):
        gh = W / 2 * pitch; roof = thatch(m, L + 1.6, np.hypot(W / 2 + .7, gh * 1.25) + .4, tone); p = panels(m, tpl, W, L, [0, H], gh, kind, leaf, wide, tall); gabled(m, -W / 2, W / 2, -L / 2, L / 2, [0, H], gh, p["f"], p["b"], p["l"], p["r"], roof, jet=0, hip=gh * hip, over=.4, ov=.5, beams=False)
        if smoke_: m.box((-.35, -.7, H + gh + .2), (.35, .7, H + gh + .75), m.dark)
        else: chimney(m, .4, L * .22, H + gh * .4, H + gh + 1.3, .36)
    return shape(m, key, orient, draw)


def town(key, orient, kind, colors, leaf, zs, pitch=1.2, wide=1.4, tall=2.2, hip=.25, chim=2):
    m = basics(40)
    def draw(tpl, W, L):
        gh = W / 2 * pitch; roof = roof_panel(m, L + 1.4, np.hypot(W / 2 + .5, gh * 1.15) + .4, colors); p = panels(m, tpl, W, L, zs, gh, kind, leaf, wide, tall); gabled(m, -W / 2, W / 2, -L / 2, L / 2, zs, gh, p["f"], p["b"], p["l"], p["r"], roof, jet=0, hip=gh * hip, over=.35, ov=.4, beams=False)
        for k in range(chim): chimney(m, (-1) ** k * W * .16, L * (.26 - .5 * k), zs[-1] + gh * .3, zs[-1] + gh + 1.0, .4)
    return shape(m, key, orient, draw)


def boarded(key, orient, tone, wide, tall, H=2.9, pitch=1.1):
    m = basics(40)
    def draw(tpl, W, L):
        gh = W / 2 * pitch; roof = thatch(m, L + 1.8, np.hypot(W / 2 + .8, gh * 1.3) + .4, tone); p = {}
        for s in "fblr":
            w = W if s in "fb" else L; q = p[s] = boards(m, w, H + (gh if s in "fb" else 0), (134, 114, 92)); d = door_at(tpl, s, W, L); n = max(2, round(w / 2.4)); [q.beam(i * w / n, 0, i * w / n, H, .2) for i in range(n + 1)]; q.beam(0, H, w, H, .22); q.beam(0, .1, w, .1, .2)
            if d is not None: d = w - d if s == "b" else d; q.rect(d - wide / 2, 0, wide, tall, (30, 25, 22)); q.planks(d - wide / 2, 0, wide * .46, tall, OAK); q.beam(d - wide / 2, tall, d + wide / 2, tall, .2)
            finish(q, [0, H], False)
        gabled(m, -W / 2, W / 2, -L / 2, L / 2, [0, H], gh, p["f"], p["b"], p["l"], p["r"], roof, jet=0, hip=gh * .25, over=.5, ov=.6, beams=False)
    return shape(m, key, orient, draw)


def sacred(key, orient, kind, H, pitch, colors, tower_=False, st=LIGHT):
    m = basics(40); piers(m, kind)
    def draw(tpl, W, L):
        gh = W / 2 * pitch; roof = roof_panel(m, L + 1, np.hypot(W / 2 + .5, gh) + .5, colors); n = max(2, round(L / 3.4)); f = mass(m, W, H + gh, kind, .6); portal(f, door_at(tpl, "f", W, L), 1.6, 2.9, st); f.lancet(W / 2 - .45, H * .85, .9, gh * .45, st); f.dirt(); k = mass(m, W, H + gh, kind, .6); k.lancet(W / 2 - .7, 1.8, 1.4, H * .75, st); s = {}
        for c in "lr":
            d = door_at(tpl, c, W, L); s[c] = bays(m, L, H, n, kind, (.9, 1.4, H - 2.4), st, skip=[i for i in range(n) if d is not None and abs((i + .5) * L / n - d) < L / n * .7], base=.6)
            if d is not None: portal(s[c], d, 1.2, 2.2, st)
        nave(m, -W / 2, W / 2, -L / 2, L / 2, H, gh, s["l"], f, k, roof, ov=.35); m.face([(W / 2, -L / 2, 0), (W / 2, L / 2, 0), (W / 2, L / 2, H), (W / 2, -L / 2, H)], s["r"], [(0, 0), (L, 0), (L, H), (0, H)], (1.001, 0, 0)) if s["r"] is not s["l"] else None
        if tower_: t = bell(m, W * .46, 5.5, kind, [(2.6, 2, .8, 1.8)], st, bands=[]); tower(m, 0, -L / 2 + W * .26, W * .23, H + gh + 2.6, t, "tent", 4.6, roof, z0=H + gh * .35)
        else: turret(m, 0, -L / 2 + 1.3, H + gh - .3, roof, .5, 1.2, 2.2)
    return shape(m, key, orient, draw)


def abbey(orient):
    m = basics(40); piers(m, "brick")
    def draw(tpl, W, L):
        H, gh = 5.4, W / 2 * .95; roof = roof_panel(m, L + 1, np.hypot(W / 2 + .5, gh) + .5, TILE); p = {}
        for s in "fblr":
            w = W if s in "fb" else L; q = p[s] = mass(m, w, H + (gh if s in "fb" else 0), "brick", .5, (3.1,)); d = door_at(tpl, s, W, L); n = round(w / 2.1)
            for i in range(n): x = (i + .5) * w / n; q.arch(x - .7, .7, 1.4, 1.9, LIGHT); q.arch(x - .5, .7, 1.0, 1.7, (44, 40, 38)); q.window(x - .35, 3.7, .7, 1.0, stone=LIGHT)
            if d is not None: d = w - d if s == "b" else d; portal(q, d, 1.3, 2.3, LIGHT)
            q.shade(H, .6, .4); q.dirt()
        walls(m, -W / 2, W / 2, -L / 2, L / 2, 0, H, p["f"], p["l"], p["b"], p["r"]); [m.face([(-W / 2, y, H), (W / 2, y, H), (0, y, H + gh)], q, [(0, H), (W, H), (W / 2, H + gh)], (0, o, 0)) for y, o, q in ((-L / 2, -1, p["f"]), (L / 2, 1, p["b"]))]; saddle(m, -W / 2, W / 2, -L / 2 - .2, L / 2 + .2, H, gh, roof, .35)
    return shape(m, "cloister", orient, draw)


GREEN, RED, BLUE = (72, 84, 62), (122, 56, 42), (68, 88, 104)
HOUSES = {
    "hut": [lambda o: farm("hut", o, "ochre", REED, OAK, 2.3, smoke_=True), lambda o: farm("hut", o, "lime", OLDREED, GREEN, 2.3, hip=.6)],
    "house": [lambda o: farm("house", o, "lime", STRAW, GREEN), lambda o: town("house", o, "brick", TILE, RED, [0, 2.8], 1.3, hip=.3, chim=1), lambda o: farm("house", o, "ochre", REED, OAK)],
    "longhouse": [lambda o: farm("longhouse", o, "brick", REED, GREEN, 2.8, hip=.3, wide=2.0, tall=2.4, smoke_=True), lambda o: farm("longhouse", o, "lime", OLDREED, OAK, 2.8, hip=.45, wide=2.0, tall=2.4, smoke_=True)],
    "manor": [lambda o: town("manor", o, "lime", TILE, GREEN, [0, 2.9, 5.4], 1.1), lambda o: town("manor", o, "brick", SLATE, OAK, [0, 2.9, 5.4], 1.1)],
    "hall": [lambda o: town("hall", o, "brick", TILE, BLUE, [0, 3.4, 6.0], 1.1, 2.2, 2.8, .15)],
    "barn": [lambda o: boarded("barn", o, OLDREED, 3.0, 2.7), lambda o: farm("barn", o, "cream", STRAW, OAK, 2.9, wide=3.0, tall=2.6, smoke_=True)],
    "smithy": [lambda o: town("smithy", o, "stone", SHINGLE, OAK, [0, 2.7], 1.0, 2.2, 2.2, 0., 1)],
    "inn": [lambda o: town("inn", o, "cream", TILE, RED, [0, 2.8, 5.2], 1.15), lambda o: town("inn", o, "lime", SHINGLE, BLUE, [0, 2.8, 5.2], 1.15)],
    "granary": [lambda o: boarded("granary", o, REED, 1.6, 2.1, 3.6, 1.0)],
    "chapel": [lambda o: sacred("chapel", o, "brick", 4.0, 1.4, SLATE), lambda o: sacred("chapel", o, "field", 3.6, 1.4, SHINGLE)],
    "church": [lambda o: sacred("church", o, "brick", 5.6, 1.15, TILE, True), lambda o: sacred("church", o, "field", 5.0, 1.15, SLATE, True)],
    "cloister": [abbey]}


def b_keep_a():
    """Closed stone keep of 3 x 3 tiles."""
    m = basics(34); m.deep = .2; piers(m, "grey"); a, b = 1.5 * COL - .25, 1.5 * ROW - .5; p = mass(m, 2 * max(a, b), 11.6, "grey", 1.0, (5.4,)); [p.rect(x, z, .3, 1.3, (32, 30, 30)) for x in (2, 5, 8) for z in (3.0, 7.6)]; p.dirt(2); walls(m, -a, a, -b, b, 0, 11.6, p); m.face([(-a, -b, 11), (a, -b, 11), (a, b, 11), (-a, b, 11)], m.cap, [(0, 0), (1.2, 0), (1.2, 1), (0, 1)], (0, 0, 1)); [(m.turned(t), merlons(m, -(a if t % 180 == 0 else b), a if t % 180 == 0 else b, -(b if t % 180 == 0 else a) - .1, -(b if t % 180 == 0 else a) + .5, 11.6, 6, m.pier, 1.0), m.pop()) for t in (0, 90, 180, 270)]; pyramid(m, -a + 1.2, a - 1.2, -b + 1.2, b - 1.2, 11, 3.6, roof_panel(m, 9, 5.6, SLATE), .1); return m


def b_stonetower_a():
    """Closed round tower on one tile."""
    m = basics(40); m.deep = .2; r = 1.72; c = 2 * np.pi * r; p = mass(m, c, 7.4, "field", .8); [p.rect(x, z, .28, 1.0, (32, 30, 30)) for x in (1, 4.4, 8) for z in (2.2, 5.0)]; p.dirt(); drum(m, 0, 0, r, 0, 7.4, p, 14); cone(m, 0, 0, 2.15, 7.2, 3.6, roof_panel(m, 2 * np.pi * 2.15, 4.3, SHINGLE), 14); return m


def piece(kind, h, t, top):
    """Two metres of low wall, cut open: what remains of a house while its roof is taken off."""
    m = basics(60); m.deep = 1.2; p = boards(m, 2, h, (140, 118, 94)) if kind == "wood" else mass(m, 2, h, kind, .25); m.foot = p
    if kind in ("lime", "ochre", "cream"): p.beam(0, h * .5, 2, h * .5, .13); p.beam(.09, 0, .09, h, .18); p.beam(1.91, 0, 1.91, h, .18); p.beam(1.0, 0, 1.0, h, .16)
    c = new(m, 2, t, top); c.rough(.06, .1); walls(m, -1, 1, -t / 2, t / 2, 0, h, p, m.dark); m.face([(-1, -t / 2, h), (1, -t / 2, h), (1, t / 2, h), (-1, t / 2, h)], c, [(0, 0), (2, 0), (2, t), (0, t)], (0, 0, 1)); return m


def bw_lime_a(): return piece("lime", 1.0, .26, (112, 88, 66))
def bw_brick_a(): return piece("brick", 1.0, .30, (150, 92, 76))
def bw_field_a(): return piece("field", 1.0, .40, (150, 144, 132))
def bw_wood_a(): return piece("wood", 1.0, .16, (118, 96, 74))


def bw_city_a():
    """Town wall along one edge of a hexagon, one unit high plus battlements (the game stretches the height)."""
    m = basics(60); m.deep = 0.; w = 2.3; p = mass(m, w, 3.0, "brick", 0); p.rect(0, 2.2, w, .16, (112, 62, 48)); p.shade(2.2, .3, .4); p.dirt(1, .3); t = .42; walls(m, -w / 2, w / 2, -t / 2, t / 2, 0, 2.6, p); piers(m, "brick"); m.box((-w / 2, -t / 2, 2.6), (w / 2, t / 2, 2.64), m.cap, "u"); merlons(m, -w / 2, w / 2, -t / 2, t / 2, 2.64, 2, m.pier, .75, .55); return m


def bw_gate_a():
    """Leaf of a town gate: oak with iron bands."""
    m = basics(60); m.deep = 0.; w = 2.25; p = new(m, w, 2.8); p.planks(0, 0, w, 2.8, (104, 76, 54), 9); [p.rect(0, z, w, .14, (54, 52, 52)) for z in (.4, 1.4, 2.4)]; [cv2.circle(p.a, tuple(int(v) for v in p.px(x, z + .07)), int(.045 * p.d), (96., 94., 92.), -1, cv2.LINE_AA) for x in np.arange(.12, w, .25) for z in (.4, 1.4, 2.4)]; p.rough(.05, .08); walls(m, -w / 2, w / 2, -.12, .12, 0, 2.8, p, m.dark); m.box((-w / 2, -.16, 2.8), (w / 2, .16, 3.0), m.wood); return m


def bw_palisade_a():
    """Pointed stakes along one edge."""
    m = basics(60); m.deep = 0.; w = 2.3; n = 8; p = logs(m, 1, 2.6, (132, 106, 78), 1.0); g = np.random.default_rng(3)
    for i in range(n): x, r, h = -w / 2 + (i + .5) * w / n, w / n * .52, g.uniform(1.75, 2.05); drum(m, x, g.uniform(-.03, .03), r, -.6, h, p, 6); cone(m, x, 0, r, h, .35, p, 6, under=False)
    bar(m, (-w / 2, -.17, 1.3), (w / 2, -.17, 1.3), .1); return m


def _make(key, o, f): return lambda: f(o)


for _k, _l in HOUSES.items():
    for _o in "gd":
        for _i, _f in enumerate(_l): _n = f"b_{_k}_{_o}_{'abc'[_i]}"; _g = _make(_k, _o, _f); _g.__module__ = __name__; globals()[_n] = _g
