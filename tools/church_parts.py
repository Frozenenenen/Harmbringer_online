"""Building blocks for churches, monasteries, town halls and castles; everything of house_parts plus the big forms. Metres, west front to -y."""
import cv2
import numpy as np
from house_parts import *

SAND, LIGHT = (164, 152, 128), (186, 176, 156)      # window frames
COPPER, LEAD = (128, 158, 142), (124, 128, 132)
LIAS = [(150, 142, 128), (138, 130, 116), (162, 154, 138), (128, 120, 108)]      # greyish stone


def mass(m, w, h, kind, base=.8, bands=(), belt=None):
    """Big wall surface: brick, stone, grey, lime; bands: heights of string courses."""
    p = new(m, w, h)
    if kind == "grey": p.rows(0, h, .3, .6, LIAS, (112, 106, 96), .08, .3, .03); p.rough(.05, .06)
    elif kind == "field": p.rows(0, h, .42, .6, GREY, (120, 116, 106), .10, .4, .05); p.rough(.05, .07)
    else: infill(p, kind)
    if base: p.rows(0, base, .34, .6, GREY, (84, 82, 76), .09, .35, .04)
    c = belt or {"brick": (112, 62, 48), "stone": (176, 162, 134), "grey": (168, 160, 144), "field": (112, 108, 100), "lime": (172, 158, 134)}.get(kind, (110, 80, 60))
    for z in bands: p.rect(0, z, w, .22, c); p.shade(z, .3, .3)
    return p


def frieze(p, z, w, kind="brick", x=0.):
    """Row of small round arches below the eaves."""
    c = (196, 184, 160) if kind == "brick" else (122, 114, 100)
    for i in range(int(w / .8)): p.arch(x + (i + .5) * w / int(w / .8) - .27, z, .54, .75, c)


def bays(m, L, H, n, kind, win=(1.5, 2.6, 5.0), st=SAND, bands=(), fr=True, blind=False, skip=(), bars=1, base=.8, x0=0., round_=False):
    """Long wall with n windows (width, sill, height)."""
    p = mass(m, L, H, kind, base, bands); w, z, h = win; b = (L - x0) / n
    if fr: frieze(p, H - 1.15, L, kind)
    for i in range(n):
        if i in skip: continue
        x = x0 + (i + .5) * b - w / 2
        if blind: p.arch(x - .45, z - .5, w + .9, h + 1.2, tuple(c * .78 for c in BRICK[1]) if kind == "brick" else tuple(c * .85 for c in STONE[1]))
        if round_: p.arch(x - .16, z - .16, w + .32, h + .32, st); p.arch(x, z, w, h, (56, 66, 72)); p.rect(x + w / 2 - .04, z, .08, h * .8, st)
        else: p.lancet(x, z, w, h, st, bars=bars)
    p.shade(H, .9, .5); p.dirt(1.8, .35); return p


def portal(p, x, w, h, st=SAND, wood=(92, 64, 44)):
    """Stepped pointed or round doorway around the middle x."""
    for k, c in enumerate((1., .72, .95, .6)): g = (.75 - k * .22); p.arch(x - w / 2 - g, 0, w + 2 * g, h + g, tuple(v * c for v in st))
    p.arch(x - w / 2, 0, w, h, (30, 25, 22)); p.planks(x - w / 2 + .05, 0, w - .1, h - w / 2, wood); p.rect(x - .05, 0, .1, h - w / 2, (40, 30, 24))


def rose(p, x, z, r, st=SAND):
    c = tuple(int(v) for v in p.px(x, z)); R = lambda k: max(1, int(r * k * p.d))
    cv2.circle(p.a, c, R(1.22), tuple(float(v) for v in st), -1, cv2.LINE_AA); cv2.circle(p.a, c, R(1), (54., 66., 76.), -1, cv2.LINE_AA)
    for k in range(8): a = k * np.pi / 4; cv2.line(p.a, c, (int(c[0] + np.cos(a) * R(1)), int(c[1] + np.sin(a) * R(1))), tuple(float(v) for v in st), max(1, int(.10 * p.d)), cv2.LINE_AA)
    cv2.circle(p.a, c, R(.3), tuple(float(v) for v in st), -1, cv2.LINE_AA)


def sheet(m, w, h, color=COPPER):
    """Copper or lead roof with standing seams."""
    p = new(m, w, h, color); p.rough(.03, .07); p.streaks(1.2, .10)
    for x in np.arange(.3, w, .7): p.rect(x, 0, .07, h, tuple(c * .80 for c in color)); p.rect(x + .07, 0, .04, h, tuple(min(255, c * 1.1) for c in color))
    if not hasattr(m, "ridge"): m.ridge = new(m, 6, .3, tuple(c * .9 for c in color))
    return p


def nave(m, x0, x1, y0, y1, H, gh, side, front, back, roof, over=.2, ov=.4, z0=0.):
    """Long building, ridge along y; front/back: panel (w x H + gh) or None for an open end."""
    w = x1 - x0
    for x, o in ((x0, -1), (x1, 1)):
        if side: h = min(side.h, H - z0); m.face([(x, y0, H - h), (x, y1, H - h), (x, y1, H), (x, y0, H)], side, [(0, 0), (y1 - y0, 0), (y1 - y0, h), (0, h)], (o, 0, 0))
    for y, p, o in ((y0, front, -1), (y1, back, 1)):
        if p: P = [(x0, z0), (x1, z0), (x1, H), ((x0 + x1) / 2, H + gh), (x0, H)]; m.face([(x, y, z) for x, z in P], p, [((x - x0) if o < 0 else (x1 - x), z) for x, z in P], (0, o, 0))
    saddle(m, x0, x1, y0 - (over if front else 0), y1 + (over if back else 0), H, gh, roof, ov)


def across(m, x0, x1, y0, y1, H, gh, side, gable_, roof, **kw):
    """The same with the ridge along x (transepts, wings)."""
    m.turned(90); nave(m, y0, y1, -x1, -x0, H, gh, side, gable_, gable_, roof, **kw); m.pop()


def aisle(m, x, xo, y0, y1, H, rise, p, end, roof, ov=.3):
    """Side aisle with a lean-to roof between the nave wall x and its own outer wall xo."""
    o = np.sign(xo - x); w = abs(xo - x); k = rise / w; h = min(p.h, H); m.face([(xo, y0, 0), (xo, y1, 0), (xo, y1, H), (xo, y0, H)], p, [(0, 0), (y1 - y0, 0), (y1 - y0, h), (0, h)], (o, 0, 0))
    for y, s in ((y0, -1), (y1, 1)): m.face([(x, y, 0), (xo, y, 0), (xo, y, H), (x, y, H + rise)], end, [(0, 0), (w, 0), (w, H), (0, H + rise)], (0, s, 0))
    X = xo + o * ov; L = np.hypot(w + ov, rise + ov * k); slab(m, [(X, y0 - .1, H - ov * k), (X, y1 + .1, H - ov * k), (x, y1 + .1, H + rise), (x, y0 - .1, H + rise)], roof, [(0, 0), (y1 - y0, 0), (y1 - y0, L), (0, L)], (o * k, 0, 1), edges=[(0, (o, 0, 0), .02), (1, (0, 1, 0), .02), (3, (0, -1, 0), .02)])


def apse(m, cx, y, R, H, gh, p, roof, n=5, ov=.4, z0=0., o=1):
    """Choir end with n sides; p: panel of one side."""
    T = np.radians(np.linspace(-90, 90, n + 1)); k = gh / R; q = lambda t, r, z: (cx + np.sin(t) * r, y + o * np.cos(t) * r, z); s = np.hypot(R + ov, gh + ov * k); e = 2 * (R + ov) * np.sin(np.pi / 2 / n)
    for a, b in zip(T[:-1], T[1:]):
        c = (a + b) / 2; out = (np.sin(c), o * np.cos(c), 0); h = min(p.h, H - z0); m.face([q(a, R, z0), q(b, R, z0), q(b, R, H), q(a, R, H)], p, [(0, p.h - h), (p.w, p.h - h), (p.w, p.h), (0, p.h)], out)
        m.face([q(a, R + ov, H - ov * k + m.thick), q(b, R + ov, H - ov * k + m.thick), (cx, y, H + gh + m.thick)], roof, [(0, 0), (e, 0), (e / 2, min(s, roof.h))], (*out[:2], 1)); m.face([q(a, R + ov, H - ov * k), q(b, R + ov, H - ov * k), q(b, R + ov, H - ov * k + m.thick), q(a, R + ov, H - ov * k + m.thick)], m.edge, [(0, 0), (e, 0), (e, .2), (0, .2)], out)


def buttress(m, x, y, o, h, d=1.0, w=.7, p=None, along="x"):
    """Stepped pier leaning on a wall; o: outward direction along the axis."""
    p = p or m.pier; f = (lambda a, b: (x + o * a, y + b)) if along == "x" else (lambda a, b: (x + b, y + o * a)); out = (o, 0, 0) if along == "x" else (0, o, 0); lat = (0, 1, 0) if along == "x" else (1, 0, 0)
    for (a, z0, z1) in ((d, 0, h * .6), (d * .6, h * .6, h)):
        z1 = min(z1, z0 + p.h); m.face([(*f(a, -w / 2), z0), (*f(a, w / 2), z0), (*f(a, w / 2), z1), (*f(a, -w / 2), z1)], p, [(0, 0), (w, 0), (w, z1 - z0), (0, z1 - z0)], out)
        for s in (-1, 1): m.face([(*f(0, s * w / 2), z0), (*f(a, s * w / 2), z0), (*f(a, s * w / 2), z1), (*f(0, s * w / 2), z1 + .5)], p, [(0, 0), (a, 0), (a, z1 - z0), (0, z1 - z0)], tuple(s * c for c in lat))
        m.face([(*f(a, -w / 2 - .05), z1), (*f(a, w / 2 + .05), z1), (*f(0, w / 2 + .05), z1 + .7), (*f(0, -w / 2 - .05), z1 + .7)], m.cap, [(0, 0), (w, 0), (w, 1), (0, 1)], (*out[:2], 1))


def piers(m, kind): m.pier = mass(m, 1.2, 9, kind, .8); return m.pier


def row(m, x, o, y0, y1, n, h, **kw):
    """Buttresses between the n windows of a long wall."""
    for i in range(1, n): buttress(m, x, y0 + (y1 - y0) * i / n, o, h, **kw)


def cross(m, x, y, z, h=1.6): m.box((x - .07, y - .07, z), (x + .07, y + .07, z + h), m.dark, "u"); m.box((x - h * .28, y - .06, z + h * .58), (x + h * .28, y + .06, z + h * .70), m.dark)


def tower(m, cx, cy, a, H, p, top, h, roof, b=None, z0=0., pin=True, side=None, cr=True):
    """Square tower, half width a, half depth b. top: spire | tent | saddle | flat | broach."""
    b = b or a; q = side or p; walls(m, cx - a, cx + a, cy - b, cy + b, z0, H, p, q, q, q); x0, x1, y0, y1 = cx - a, cx + a, cy - b, cy + b
    if top != "saddle": m.box((x0 - .15, y0 - .15, H - .3), (x1 + .15, y1 + .15, H), m.cap, "u")
    if top == "tent": pyramid(m, x0, x1, y0, y1, H, h, roof, .4)
    if top == "saddle": g = side or p; w = 2 * a; [m.face([(x0, y, H), (x1, y, H), (cx, y, H + h)], g, [(0, g.h - h), (w, g.h - h), (a, g.h)], (0, o, 0)) for y, o in ((y0, -1), (y1, 1))]; saddle(m, x0, x1, y0 - .2, y1 + .2, H, h, roof, .3)
    if top == "spire":
        cone(m, cx, cy, min(a, b) * 1.06, H, h, roof, 8, True, turn=np.pi / 8)
        if pin: [(m.box((x - .35, y - .35, H), (x + .35, y + .35, H + a * .5), m.pier, "ut"), cone(m, x, y, .55, H + a * .5, a * .7, roof, 4, True, turn=np.pi / 4, under=False)) for x in (x0 + .35, x1 - .35) for y in (y0 + .35, y1 - .35)]
    if top == "broach":      # four gables carry an eight-sided spire
        g = a * 1.25
        for i, (o, (P, Q)) in enumerate((((0, -1, 0), ((x0, y0), (x1, y0))), ((1, 0, 0), ((x1, y0), (x1, y1))), ((0, 1, 0), ((x1, y1), (x0, y1))), ((-1, 0, 0), ((x0, y1), (x0, y0))))): M = ((P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2); m.face([(*P, H), (*Q, H), (*M, H + g)], p, [(0, p.h - g), (2 * a, p.h - g), (a, p.h)], o)
        C = [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]; A = (cx, cy, H + h)
        for i in range(4):
            c, n1, n0 = C[i], C[(i + 1) % 4], C[i - 1]; e, f = ((c[0] + n1[0]) / 2, (c[1] + n1[1]) / 2, H + g), ((c[0] + n0[0]) / 2, (c[1] + n0[1]) / 2, H + g); s = np.hypot(h, a); o = np.sign([c[0] - cx, c[1] - cy])
            m.face([(*c, H), e, A], roof, [(0, 0), (a * 1.2, 1), (a * .6, min(s, roof.h))], (*o, .4)); m.face([(*c, H), f, A], roof, [(0, 0), (a * 1.2, 1), (a * .6, min(s, roof.h))], (*o, .4))
    if top == "flat": m.face([(x0, y0, H - .02), (x1, y0, H - .02), (x1, y1, H - .02), (x0, y1, H - .02)], m.cap, [(0, 0), (1, 0), (1, 1), (0, 1)], (0, 0, 1)); [(m.turned(t, cx, cy), merlons(m, -a, a, -a - .1, -a + .5, H, max(3, round(a * 1.1)), m.pier, 1.1), m.pop()) for t in (0, 90, 180, 270)]
    if cr and top in ("spire", "broach", "tent"): cross(m, cx, cy, H + h - .1)


def bell(m, w, H, kind, rows_, st=SAND, door=None, bands=None, clock=False, extra=0.):
    """Tower wall: rows_ = [(height, number, width, height of the opening)]."""
    p = mass(m, w, H + extra, kind, 1.0, bands if bands is not None else [z - .7 for z, *_ in rows_[1:]])
    for z, n, ww, h in rows_:
        for i in range(n): x = (i + .5) * (w - 1.0) / n + .5 - ww / 2; p.arch(x - .22, z - .2, ww + .44, h + .42, st); p.arch(x, z, ww, h, (34, 32, 32)); p.rect(x + ww / 2 - .06, z, .12, h * .8, st)
    if door: portal(p, w / 2, *door, st)
    p.shade(H, .8, .4); p.dirt(2, .35); return p


def turret(m, x, y, z, roof, r=.75, h=2.2, s=4.5, cr=True):
    """Ridge turret with its little spire."""
    t = new(m, 6 * r, h, (112, 104, 94)); [t.arch(k * 6 * r / 8 + .12 * r, h * .35, .5 * r, h * .5, (30, 28, 28)) for k in range(8)]; cone(m, x, y, r * 1.0, z, h, t, 8, True, rtop=r * .98, under=False, turn=np.pi / 8); cone(m, x, y, r * 1.35, z + h, s, roof, 8, True, turn=np.pi / 8); (cross(m, x, y, z + h + s - .1, 1.1) if cr else ball(m, x, y, z + h + s - .15, m.cap, .3))


def stepped(m, x0, x1, y, o, z, gh, n, p, t=.45, u=None):
    """Stepped gable from height z up; p covers the wall from the ground (u: x of its left edge)."""
    w = x1 - x0; sx, sz = w / 2 / (n + .35), gh / n; f = lambda x: (x - x0) if o < 0 else (x1 - x); yi = y - o * t; base = z if p.h >= z + gh else 0
    for k in range(n):
        a, b, c = x0 + k * sx, x1 - k * sx, z + k * sz; d = c + sz; v = c - z + base; m.face([(a, y, c), (b, y, c), (b, y, d), (a, y, d)], p, [(f(a), v), (f(b), v), (f(b), v + sz), (f(a), v + sz)], (0, o, 0)); m.face([(a, yi, c), (b, yi, c), (b, yi, d), (a, yi, d)], p, [(f(a), v), (f(b), v), (f(b), v + sz), (f(a), v + sz)], (0, -o, 0))
        for X, s in ((a, -1), (b, 1)): m.face([(X, y, c), (X, yi, c), (X, yi, d), (X, y, d)], m.chim, [(0, 0), (t, 0), (t, min(1.7, sz)), (0, min(1.7, sz))], (s, 0, 0)); e = X - s * sx if k < n - 1 else (x0 + x1) / 2; m.box((min(X + s * .06, e), min(y, yi) - .05, d), (max(X + s * .06, e), max(y, yi) + .05, d + .1), m.chim, "u")


def curtain(m, a, b, H, p, T=1.6, walk=None):
    """Castle wall from a to b (counterclockwise round the court) with battlements and wall walk."""
    a, b = np.array(a, float), np.array(b, float); d = b - a; L = np.hypot(*d); c = (a + b) / 2; m.turned(np.degrees(np.arctan2(d[1], d[0])), *c); q = L / 2; w = min(L, p.w); y0, y1 = -T / 2, T / 2
    for y, o, h in ((y0, -1, H + .5), (y1, 1, H)): h = min(h, p.h); m.face([(-q, y, 0), (q, y, 0), (q, y, h), (-q, y, h)], p, [(0, 0), (w, 0), (w, h), (0, h)], (0, o, 0))
    m.face([(-q, y0 + .5, H), (q, y0 + .5, H), (q, y1, H), (-q, y1, H)], walk or m.cap, [(0, 0), (1.2, 0), (1.2, 1), (0, 1)], (0, 0, 1)); m.face([(-q, y0 + .5, H), (q, y0 + .5, H), (q, y0 + .5, H + .5), (-q, y0 + .5, H + .5)], m.cap, [(0, 0), (1.2, 0), (1.2, .5), (0, .5)], (0, 1, 0)); m.face([(-q, y0, H + .5), (q, y0, H + .5), (q, y0 + .5, H + .5), (-q, y0 + .5, H + .5)], m.cap, [(0, 0), (1.2, 0), (1.2, .5), (0, .5)], (0, 0, 1)); merlons(m, -q, q, y0, y0 + .5, H + .5, max(2, round(L / 2.2)), m.pier, 1.0); m.pop()


def lawn(m, pts, z=.06, color=(118, 128, 82)):
    g = new(m, 4, 4, color); g.rough(.08, .14); P = np.array(pts, float); lo, hi = P.min(0), P.max(0); m.face([(x, y, z) for x, y in pts], g, [tuple((np.array(q) - lo) / (hi - lo) * 4) for q in pts], (0, 0, 1)); return g


def round_tower(m, x, y, r, H, p, roof=None, h=0., n=12):
    drum(m, x, y, r, 0, H, p, n)
    if roof: cone(m, x, y, r * 1.18, H - .2, h, roof, n)
    else:
        cone(m, x, y, r, H - .3, .01, m.cap, n, True, under=False)
        for k in range(8): a = k * np.pi / 4; m.turned(np.degrees(a), x, y); m.box((-.45, -r - .08, H), (.45, -r + .5, H + 1.0), m.pier, "u"); m.pop()
