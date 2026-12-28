"""Hand-built houses of the world map, drawn and modelled by code (Kevin, 28.12.2026: they replace the TRELLIS.2 ones).

    python tools/build_houses.py [look ...]        all looks of LOOKS, or only the named ones (stadthaus_a ...)
    python tools/build_houses.py --glb <folder>    also writes GLB files to look at in Blender

Writes data/models/<kind>_<v>.js and the list data/world_models.js, like build_world_models.py, which leaves these kinds alone.
Style: northern Germany around 1371: oak frames, brick or clay infill, small leaded windows, jetties, brick gables.
"""
import base64, io, json, os, struct, sys
import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from house_kit import Mesh, Panel, pack, WOOD, WOOD_LIGHT
from build_world_models import ROOT, b64, write_list

SIZE = 768
BRICK, BRICK_DARK, OCHRE = [(150, 84, 62), (138, 74, 55), (162, 98, 72), (124, 68, 54)], [(120, 62, 48), (106, 54, 44), (134, 76, 58)], [(178, 132, 88), (166, 118, 78), (188, 146, 102)]
LIME, CREAM = (206, 197, 178), (208, 186, 146); STONE = [(158, 146, 122), (142, 132, 112), (172, 158, 130), (126, 118, 102)]; GREY = [(112, 110, 104), (98, 97, 92), (124, 121, 113)]
TILE, SHINGLE, SLATE = [(176, 112, 88), (168, 104, 82), (184, 122, 98), (158, 96, 76)], [(150, 126, 104), (140, 117, 97), (160, 136, 114), (132, 110, 92)], [(116, 121, 128), (108, 113, 120), (126, 131, 137)]      # light: the game shows roofs from above and darkens them
seed = 0


def new(m, w, h, color=(180, 170, 150)):
    global seed; seed += 1; return m.panel(Panel(w, h, m.den, seed, color))


def infill(p, kind):
    if kind in ("brick", "ochre", "dark"): p.rows(0, p.h, .085, .27, {"brick": BRICK, "ochre": OCHRE, "dark": BRICK_DARK}[kind], (142, 130, 116) if kind != "dark" else (126, 112, 100), .10); p.rough(.03, .07)
    elif kind == "stone": p.rows(0, p.h, .26, .48, STONE, (112, 104, 90), .09, .35, .03); p.rough(.05, .06)
    else: p.a[:] = np.array(CREAM if kind == "cream" else LIME, np.float32); p.rough(.03, .06); p.streaks(2.2)
    return p


def plinth(p, h=.45): p.rows(0, h, .22, .5, GREY, (76, 74, 70), .09, .3, .03)


def frame(p, zs, w, bays, windows, door=None, wood=WOOD, shutters=None, braces=(0, -1), size=(.58, .82)):
    """Oak frame of the storeys zs. windows: per storey the bays with one; door: (bay, width, height, colour)."""
    X = [i * w / bays for i in range(bays + 1)]; b = w / bays; dw = door and ((door[0] + .5) * b - door[1] / 2, door[1])
    for k in range(len(zs) - 1):
        a, t = zs[k] + (.45 if k == 0 else 0), zs[k + 1]; s, l = a + (t - a) * .40, a + (t - a) * .80
        for z in (s, l):
            if k or not door: p.beam(0, z, w, z, .13, wood)
            else: p.beam(0, z, dw[0], z, .13, wood); p.beam(dw[0] + dw[1], z, w, z, .13, wood)
        for i in range(bays):      # braces stand in the end bays
            if i in braces or i - bays in braces:
                if door and k == 0 and i == door[0]: continue
                d = 1 if i < bays / 2 else -1; x = X[i] if d > 0 else X[i + 1]; p.beam(x + d * .06, l, x + d * b * .92, a + .1, .14, wood)
        for x in X:
            if k == 0 and door and dw[0] - .05 < x < dw[0] + dw[1] + .05: continue
            p.beam(min(max(x, .09), w - .09), a, min(max(x, .09), w - .09), t, .18, wood)
        p.beam(0, a + .1, w, a + .1, .22, wood); p.beam(0, t - .08, w, t - .08, .2, wood)
        for i in windows[k] if k < len(windows) else ():
            ww = min(size[0], b - .5); p.window(X[i] + (b - ww) / 2, s + .08, ww, min(size[1], l - s - .14), shutters=shutters if shutters and b > 1.5 else None)
    if door: p.door(dw[0], door[1], door[2], door[3])


def gable(p, H, w, gh, bays, wood=WOOD, win=((0, .16),), step=1.9):
    """Frame of a gable triangle above H. win: windows as (offset from the middle, height as a share of gh)."""
    c = w / 2; half = lambda z: max(0, c * (1 - (z - H) / gh)); z = H + .1
    while z < H + gh - .5: p.beam(c - half(z), z, c + half(z), z, .2, wood); z += step
    for i in range(1, bays):
        x = i * w / bays; top = H + gh * (1 - abs(x - c) / c)
        if top - H > .5: p.beam(x, H, x, top, .16, wood)
    for d in (-1, 1): p.beam(c + d * w * .10, H + .15, c + d * w * .29, H + gh * .40, .13, wood)
    for dx, f in win: p.window(c + dx - .27, H + f * gh, .54, .74)


def finish(p, zs, jetty=True):
    for z in zs[1:]: p.shade(z - (.02 if jetty else 0), .5, .45)
    p.dirt(); return p


def roof_panel(m, w, h, colors, row=.38, tile=.28):
    p = new(m, w, h); z, r = 0, 0
    while z < h:
        x = -tile * (r % 2) / 2; n = int(w / tile) + 2
        for i in range(n):
            (X0, Y1), (X1, Y0) = p.px(x, z), p.px(x + tile, z + row); X0, X1, Y0, Y1 = max(0, int(X0)), min(p.W, int(X1)), max(0, int(Y0)), int(Y1)
            if X1 > X0 and Y1 > Y0:
                c = np.array(colors[p.rng.integers(len(colors))], np.float32) * p.rng.normal(1, .045); g = np.linspace(.88, 1.08, Y1 - Y0)[:, None, None]; u = 1 - .16 * np.abs(np.linspace(-1, 1, X1 - X0)) ** 3; p.a[Y0:Y1, X0:X1] = c * g * u[None, :, None]
            x += tile
        Y = int(p.px(0, z)[1]); p.a[max(0, Y - max(1, int(.06 * p.d))):Y] *= .66; z += row; r += 1
    p.rough(.02, .05); m.ridge = new(m, 6, .3, tuple(c * 1.1 for c in colors[2]))
    for x in np.arange(0, 6, .4): m.ridge.rect(x, 0, .05, .3, tuple(c * .62 for c in colors[1]))
    return p


def slab(m, pts, roof, uv, out, t=.16, edges=()):
    """Roof surface with thickness: pts lie on the underside, the top is t higher; edges: sides that get a board."""
    up = [(x, y, z + t) for x, y, z in pts]; m.face(up, roof, uv, out); m.face(pts, m.dark, [(0, 0), (1, 0), (1, 1), (0, 1), (.5, .5), (0, .5)][:len(pts)], [-c for c in out])
    for i, o, h in edges:
        a, b = np.array(pts[i], float), np.array(pts[(i + 1) % len(pts)], float); L = min(m.wood.w, np.linalg.norm(b - a)); d = np.array([0, 0, h]); m.face([a - d, b - d, b + [0, 0, t], a + [0, 0, t]], m.wood, [(0, 0), (L, 0), (L, m.wood.h * .9), (0, m.wood.h * .9)], o)


def basics(den=60):
    m = Mesh(); m.den = den; m.wood = new(m, 6, .32, WOOD); m.dark = new(m, 1, 1, (30, 27, 25)); m.wood.rough(.06, .12); m.dark.rough(.05, .05)
    for z in np.arange(.05, .32, .05): m.wood.beam(0, z, 6, z, .035, WOOD)
    m.cap = new(m, 1.2, 1, (134, 128, 116)); m.cap.rough(.05, .08); m.chim = new(m, .9, 1.7); infill(m.chim, "dark"); return m


def chimney(m, x, y, z0, z1, s=.42): m.box((x - s, y - s * .8, z0), (x + s, y + s * .8, z1), m.chim, "u"); m.box((x - s - .08, y - s * .8 - .08, z1), (x + s + .08, y + s * .8 + .08, z1 + .14), m.cap)


def saddle(m, x0, x1, ya, yb, e, gh, roof, ov=.35, hip=0., left=True, right=True):
    """Saddle roof; ridge along y, eaves at height e. hip: height that the half-hips cut from the gable."""
    c, hw = (x0 + x1) / 2, (x1 - x0) / 2; k = gh / hw; L = lambda dx: np.hypot(dx, dx * k); r = e + gh; hd = hip / 1.3      # depth of the half-hip
    for s, ends in ((-1, left), (1, right)):
        o = ov if ends else .02; E = c + s * (hw + o); ez = e - o * k; Hx, Hz = c + s * hip / k, r - hip
        P = [(E, ya, ez), (E, yb, ez)] + ([(Hx, yb, Hz), (c, yb - hd, r), (c, ya + hd, r), (Hx, ya, Hz)] if hip else [(c, yb, r), (c, ya, r)])
        uv = [(y - ya, L(abs(x - E))) for x, y, z in P]; n = len(P)
        slab(m, P, roof, uv, (s * k, 0, 1), edges=[(0, (s, 0, 0), .02), (1, (0, 1, 0), .16), (n - 1, (0, -1, 0), .16)])
    m.box((c - .16, ya + hd - .05, r), (c + .16, yb - hd + .05, r + .30), m.ridge, "u")      # ridge tiles
    if hip:
        w = hip / k; h = np.hypot(hip, hd)
        for y, yy, o in ((ya, ya + hd, -1), (yb, yb - hd, 1)): slab(m, [(c - w, y, r - hip), (c + w, y, r - hip), (c, yy, r)], roof, [(0, 0), (2 * w, 0), (w, h)], (0, o * 1.3, 1), edges=[(0, (0, o, 0), .12)])


def gabled(m, x0, x1, y0, y1, zs, gh, front, back, left, right, roof, jet=.2, hip=0., over=.55, ends=(True, True), ov=.35, beams=True):
    """House with the gable to the front, storeys jut out over each other. left/right: side panels (y runs along the panel) or None."""
    w, H = x1 - x0, zs[-1]; n = len(zs) - 1; J = [k * jet for k in range(n)]; c = (x0 + x1) / 2
    for k in range(n):
        a, b, y = zs[k], zs[k + 1], y0 - J[k]
        m.face([(x0, y, a), (x1, y, a), (x1, y, b), (x0, y, b)], front, [(0, a), (w, a), (w, b), (0, b)], (0, -1, 0))
        for side, x, o in ((left, x0, -1), (right, x1, 1)):
            if side: m.face([(x, y, a), (x, y1, a), (x, y1, b), (x, y, b)], side, [(0, a), (min(side.w, y1 - y), a), (min(side.w, y1 - y), b), (0, b)], (o, 0, 0))
        if k and jet:
            m.face([(x0, y, a), (x1, y, a), (x1, y0 - J[k - 1], a), (x0, y0 - J[k - 1], a)], m.dark, [(0, 0), (1, 0), (1, .2), (0, .2)], (0, 0, -1))
            if beams: m.box((x0 - .05, y - .07, a - .02), (x1 + .05, y + .02, a + .24), m.wood, "b")
    yf = y0 - J[-1]; t = gh - hip; q = w / 2 * hip / gh
    for y, p, o in ((yf, front, -1), (y1, back, 1)):
        if not p: continue
        if o > 0: m.face([(x0, y, 0), (x1, y, 0), (x1, y, H), (x0, y, H)], p, [(w, 0), (0, 0), (0, H), (w, H)], (0, 1, 0))
        top = [(c + q, H + t), (c - q, H + t)] if hip else [(c, H + gh)]; P = [(x0, H), (x1, H)] + top; m.face([(x, y, z) for x, z in P], p, [((x - x0) if o < 0 else (x1 - x), z) for x, z in P], (0, o, 0))
    saddle(m, x0, x1, yf - over, y1 + .4, H, gh, roof, ov, hip, *ends)


def dormer(m, c, hw, e, gh, side, off, y, w, h, face, roof, wall):
    """Shed dormer on the slope `side` (-1 left, 1 right), off metres in from the eaves line."""
    k = gh / hw; X = c + side * (hw - off); z0 = e + off * k; dx = h / (k - .3); q = lambda d, z: (X - side * d, z); zb = z0 - .05
    m.face([(X, y, zb), (X, y + w, zb), (X, y + w, z0 + h), (X, y, z0 + h)], face, [(0, 0), (face.w, 0), (face.w, face.h), (0, face.h)], (side, 0, 0))
    for yy, o in ((y, -1), (y + w, 1)): m.face([(X, yy, zb), (X, yy, z0 + h), (X - side * dx, yy, z0 + h + .3 * dx)], wall, [(0, 0), (0, .9), (.8, .9)], (0, o, 0))
    a, b = -.22, dx + .25; P = [(X - side * a, y - .15, z0 + h + .3 * a), (X - side * a, y + w + .15, z0 + h + .3 * a), (X - side * b, y + w + .15, z0 + h + .3 * b), (X - side * b, y - .15, z0 + h + .3 * b)]
    slab(m, P, roof, [(0, 0), (w + .3, 0), (w + .3, b - a), (0, b - a)], (side * .3, 0, 1), .10, [(0, (side, 0, 0), .02), (1, (0, 1, 0), .02), (3, (0, -1, 0), .02)])


def timber_front(m, w, zs, gh, bays, kind, windows, door=None, win=((0, .16),), wood=WOOD, shutters=None, jetty=True, **kw):
    p = infill(new(m, w, zs[-1] + gh), kind); plinth(p); frame(p, zs, w, bays, windows, door, wood, shutters, **kw)
    if gh: gable(p, zs[-1], w, gh, bays, wood, win)
    return finish(p, zs, jetty)


# ---- the houses -------------------------------------------------------------------------------------------------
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


def lift(m, draw, dz):
    """Draws something and raises it by dz."""
    i = len(m.f); draw()
    for P, _, _ in m.f[i:]: P[:, 2] += dz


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


LOOKS = {f.__name__: f for f in (stadthaus_a, stadthaus_b, stadthaus_c, stadthaus_d, stadthaus_e, stadthaus_f, stadthaus_g)}


def write(key, glb=None):
    global seed; seed = sum(map(ord, key)) * 100; img, V, N, U, T, den = pack(LOOKS[key](), SIZE)
    V, N = V[:, [0, 2, 1]] * [1, 1, -1], N[:, [0, 2, 1]] * [1, 1, -1]; lo, hi = V.min(0), V.max(0); size = (hi - lo).max(); V = (V - [(lo[0] + hi[0]) / 2, lo[1], (lo[2] + hi[2]) / 2]) / size
    # The game stores positions with 16 bits, that is 0.4 mm on a house of 14 m.
    o = io.BytesIO(); Image.fromarray(img).save(o, "JPEG", quality=86); kind, v = key.rsplit("_", 1)
    d = {"kind": kind, "v": v, "h": round(float(V[:, 1].max()), 3), "tris": len(T), "pos": b64(np.round(V * 32767).astype("<i2")), "nor": b64(np.round(N * 127).astype("i1")), "uv": b64(np.round(U * 65535).astype("<u2")), "idx": b64(T.astype("<u2")), "tex": "data:image/jpeg;base64," + base64.b64encode(o.getvalue()).decode()}
    path = os.path.join(ROOT, "data", "models", key + ".js"); open(path, "w").write(f"window.HARMBRINGER_MODEL_IN({json.dumps(d)});\n")
    print(key, len(T), "triangles,", os.path.getsize(path) // 1024, "KB,", round(den, 1), "px per metre, size", np.round((hi - lo), 1))
    if glb: write_glb(os.path.join(glb, key + ".glb"), V, N, U, T, o.getvalue())


def write_glb(path, V, N, U, T, jpg):
    parts = [V.astype("<f4").tobytes(), N.astype("<f4").tobytes(), U.astype("<f4").tobytes(), T.astype("<u4").tobytes(), jpg + b"\0" * (-len(jpg) % 4)]; off = np.r_[0, np.cumsum([len(p) for p in parts])]
    j = {"asset": {"version": "2.0"}, "scene": 0, "scenes": [{"nodes": [0]}], "nodes": [{"mesh": 0, "name": os.path.basename(path)[:-4]}], "meshes": [{"primitives": [{"attributes": {"POSITION": 0, "NORMAL": 1, "TEXCOORD_0": 2}, "indices": 3, "material": 0}]}],
         "materials": [{"pbrMetallicRoughness": {"baseColorTexture": {"index": 0}, "metallicFactor": 0, "roughnessFactor": .95}}], "textures": [{"source": 0}], "images": [{"bufferView": 4, "mimeType": "image/jpeg"}],
         "accessors": [{"bufferView": 0, "componentType": 5126, "count": len(V), "type": "VEC3", "min": V.min(0).tolist(), "max": V.max(0).tolist()}, {"bufferView": 1, "componentType": 5126, "count": len(V), "type": "VEC3"}, {"bufferView": 2, "componentType": 5126, "count": len(V), "type": "VEC2"}, {"bufferView": 3, "componentType": 5125, "count": T.size, "type": "SCALAR"}],
         "bufferViews": [{"buffer": 0, "byteOffset": int(off[i]), "byteLength": len(p)} for i, p in enumerate(parts)], "buffers": [{"byteLength": int(off[-1])}]}
    t = json.dumps(j).encode(); t += b" " * (-len(t) % 4); b = b"".join(parts); open(path, "wb").write(struct.pack("<III", 0x46546C67, 2, 28 + len(t) + len(b)) + struct.pack("<II", len(t), 0x4E4F534A) + t + struct.pack("<II", len(b), 0x4E4942) + b)


if __name__ == "__main__":
    a = sys.argv[1:]; glb = None
    if "--glb" in a: i = a.index("--glb"); glb = a[i + 1]; os.makedirs(glb, exist_ok=True); del a[i:i + 2]
    for k in a or LOOKS: write(k, glb)
    write_list()
