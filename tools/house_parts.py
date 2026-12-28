"""Building blocks shared by all hand-built houses: walls, oak frames, gables, roofs, dormers, round towers, spires. Metres, front to -y."""
import cv2
import numpy as np
from house_kit import Mesh, Panel, WOOD, WOOD_LIGHT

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


def footing(m, depth):
    """Lets every wall that stands on the ground (z = 0) go `depth` metres further down, so nothing floats on a slope."""
    foot = getattr(m, "foot", None)
    if foot is None: foot = new(m, 4, 1.4); foot.rows(0, 1.4, .34, .62, GREY, (84, 82, 76), .10, .35, .04)
    for P, p, uv, nrm in list(m.f):
        n = np.cross(P[1] - P[0], P[2] - P[0]); L = np.linalg.norm(n)
        if L < 1e-9 or abs(n[2]) / L > .97: continue
        for i in range(len(P)):
            a, b = P[i], P[(i + 1) % len(P)]; e = np.hypot(*(b - a)[:2])
            if max(abs(a[2]), abs(b[2])) > .03 or e < .02: continue
            own = e < .7 or p in getattr(m, "own_foot", ()); q = p if own else foot; w = min(e, foot.w); d = np.array([0, 0, depth]); U = [uv[(i + 1) % len(P)], uv[i], uv[i], uv[(i + 1) % len(P)]] if own else [(w, 0), (0, 0), (0, foot.h), (w, foot.h)]
            m.f.append((np.array([b - d, a - d, a, b])[::-1], q, U[::-1], None if nrm is None else np.array([nrm[(i + 1) % len(P)], nrm[i], nrm[i], nrm[(i + 1) % len(P)]])[::-1]))


def slab(m, pts, roof, uv, out, t=None, edges=()):
    """Roof surface with thickness: pts lie on the underside, the top is t higher; edges: sides that get a board."""
    t = t or m.thick; up = [(x, y, z + t) for x, y, z in pts]; m.face(up, roof, uv, out); m.face(pts, m.dark, [(0, 0), (1, 0), (1, 1), (0, 1), (.5, .5), (0, .5)][:len(pts)], [-c for c in out])
    for i, o, h in edges:
        a, b = np.array(pts[i], float), np.array(pts[(i + 1) % len(pts)], float); L = min(m.edge.w, np.linalg.norm(b - a)); d = np.array([0, 0, h]); m.face([a - d, b - d, b + [0, 0, t], a + [0, 0, t]], m.edge, [(0, 0), (L, 0), (L, m.edge.h * .9), (0, m.edge.h * .9)], o)


def basics(den=60):
    m = Mesh(); m.den = den; m.thick, m.rw = .16, .16; m.wood = m.edge = new(m, 6, .32, WOOD); m.dark = new(m, 1, 1, (30, 27, 25)); m.wood.rough(.06, .12); m.dark.rough(.05, .05)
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
    m.box((c - m.rw, ya + hd - .05, r + m.thick - .16), (c + m.rw, yb - hd + .05, r + m.thick + .14), m.ridge, "u")      # ridge tiles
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


def lift(m, draw, dz):
    """Draws something and raises it by dz."""
    i = len(m.f); draw()
    for P, *_ in m.f[i:]: P[:, 2] += dz


def drum(m, x, y, r, z0, z1, wall, n=14, r1=None):
    """Round (or tapering) wall; the panel is wrapped once around it, z0 is its lower edge."""
    r1 = r1 or r; c = 2 * np.pi * r
    for k in range(n):
        a, b = 2 * np.pi * k / n, 2 * np.pi * (k + 1) / n; A, B = np.array([np.sin(a), -np.cos(a)]), np.array([np.sin(b), -np.cos(b)]); u0, u1 = wall.w * k / n, wall.w * (k + 1) / n; h = min(wall.h, z1 - z0); N = lambda q: (*q, 0)
        m.face([(x + A[0] * r, y + A[1] * r, z0), (x + B[0] * r, y + B[1] * r, z0), (x + B[0] * r1, y + B[1] * r1, z1), (x + A[0] * r1, y + A[1] * r1, z1)], wall, [(u0, 0), (u1, 0), (u1, h), (u0, h)], (*(A + B), 0), [N(A), N(B), N(B), N(A)])


def cone(m, x, y, r, z, h, roof, n=14, flat=False, rtop=0., under=True, turn=0.):
    """Cone or spire (flat: eight-sided and the like) with overhang shown dark from below."""
    s = np.hypot(r - rtop, h); w = min(roof.w, 2 * np.pi * r)
    for k in range(n):
        a, b = turn + 2 * np.pi * k / n, turn + 2 * np.pi * (k + 1) / n; A, B = np.array([np.sin(a), -np.cos(a)]), np.array([np.sin(b), -np.cos(b)]); q = lambda D, R, zz: (x + D[0] * R, y + D[1] * R, zz); u0, u1 = w * k / n, w * (k + 1) / n; um = (u0 + u1) / 2; N = lambda D: (D[0] * h / s, D[1] * h / s, (r - rtop) / s); t = rtop / r * (u1 - u0) / 2
        top = [(q(B, rtop, z + h), (um + t, s)), (q(A, rtop, z + h), (um - t, s))] if rtop else [(q(A, 0, z + h), (um, s))]; nr = None if flat else [N(A), N(B)] + ([N(B), N(A)] if rtop else [N((A + B) / 2)])
        m.face([q(A, r, z), q(B, r, z)] + [t0 for t0, _ in top], roof, [(u0, 0), (u1, 0)] + [t1 for _, t1 in top], (*(A + B), .5), nr)
        if under: m.face([q(A, r, z), q(B, r, z), (x, y, z)], m.dark, [(0, 0), (.4, 0), (.2, .4)], (0, 0, -1))


def pyramid(m, x0, x1, y0, y1, z, h, roof, over=.4):
    """Tent roof on a rectangle."""
    c, d = (x0 + x1) / 2, (y0 + y1) / 2; P = [(x0 - over, y0 - over), (x1 + over, y0 - over), (x1 + over, y1 + over), (x0 - over, y1 + over)]
    for i, o in enumerate(((0, -1), (1, 0), (0, 1), (-1, 0))):
        a, b = P[i], P[(i + 1) % 4]; L = np.hypot(b[0] - a[0], b[1] - a[1]); s = np.hypot(h, abs(a[0] - c) if o[0] else abs(a[1] - d)); slab(m, [(*a, z), (*b, z), (c, d, z + h)], roof, [(0, 0), (L, 0), (L / 2, s)], (*o, .6), .12, [(0, (*o, 0), .02)])


def walls(m, x0, x1, y0, y1, z0, z1, f, l=None, b=None, r=None):
    """Four plain walls; panels start at their lower left corner."""
    l, b, r = l or f, b or f, r or l or f
    for p, P, o, w in ((f, [(x0, y0), (x1, y0)], (0, -1, 0), x1 - x0), (b, [(x1, y1), (x0, y1)], (0, 1, 0), x1 - x0), (l, [(x0, y1), (x0, y0)], (-1, 0, 0), y1 - y0), (r, [(x1, y0), (x1, y1)], (1, 0, 0), y1 - y0)):
        A, B = P; h, w = min(p.h, z1 - z0), min(p.w, w); m.face([(*A, z0), (*B, z0), (*B, z1), (*A, z1)], p, [(0, 0), (w, 0), (w, h), (0, h)], o)


def merlons(m, x0, x1, y0, y1, z, n, p, h=1.5, share=.58):
    """Battlements between two points of a straight wall (along x)."""
    d = (x1 - x0) / n
    for i in range(n): a = x0 + (i + (1 - share) / 2) * d; m.box((a, y0, z), (a + d * share, y1, z + h), p, "u")


def ball(m, x, y, z, p, r=.28): cone(m, x, y, r, z, r * 1.6, p, 6, True, under=False)


STRAW, REED, OLDREED = (156, 136, 104), (144, 126, 100), (130, 119, 99)


def thatch(m, w, h, tone=REED, ridge=(128, 104, 82)):
    """Reed roof: soft combed stalks, thick edge, ridge covered with heather sods. Makes the following roofs of m thick."""
    p = new(m, w, h, tone); grain = lambda along, across, amount: cv2.resize(p.rng.normal(0, amount, (max(2, int(h * along)), max(8, int(w * across)))).astype(np.float32), (p.W, p.H), interpolation=cv2.INTER_CUBIC)
    a = 1 + grain(2.2, 26, .075) + grain(5, 45, .06) + grain(.5, .5, .055)      # stalks, their cut ends, weathering
    x = np.arange(p.W) / p.d; wave = .10 * np.sin(x * 2.3) + .06 * np.sin(x * 5.1 + 1); z = (p.H - np.arange(p.H)) / p.d; a *= 1 - .07 * np.clip(1 - (((z[:, None] + wave[None]) % 1.25) / .3), 0, 1).astype(np.float32)      # uneven courses
    p.a *= a[..., None]; moss = np.clip(grain(.7, .7, .5) - .35, 0, .5)[..., None]; p.a = p.a * (1 - moss) + np.array([112, 116, 78], np.float32) * a[..., None] * moss
    p.a[-int(.25 * p.d):] *= .86; m.edge = new(m, 6, .4, tuple(c * .82 for c in tone)); m.edge.rough(.12, .08); m.thick, m.rw = .34, .34; m.ridge = new(m, 6, .68, ridge); m.ridge.rough(.10, .12)
    for x in np.arange(.4, 6, .8): m.ridge.beam(x, 0, x, .68, .07, (96, 78, 60))
    return p


def boards(m, w, h, color=(134, 116, 96), n=None):
    p = new(m, w, h); p.planks(0, 0, w, h, color, n or int(w / .24)); p.rough(.04, .08); return p


def logs(m, w, h, color=(140, 116, 90), t=.3):
    """Wall of round logs lying on each other."""
    p = new(m, w, h, color); y = np.arange(p.H) / p.d; u = (y % t) / t; p.a *= (1.12 - .62 * np.abs(u - .42) ** 1.6 * 2)[:, None, None]; tone = p.rng.normal(1, .09, int(h / t) + 2); p.a *= tone[(y / t).astype(int)][:, None, None]; p.a[u < .10] *= .5; p.rough(.05, .07); return p


def bar(m, a, b, t, p=None, ends=False, tb=None):
    """Timber between two points in space."""
    p = p or m.wood; a, b = np.array(a, float), np.array(b, float); d = b - a; L = np.linalg.norm(d); d /= L; q = np.cross(d, (0, 0, 1) if abs(d[2]) < .9 else (0, 1, 0)); q /= np.linalg.norm(q); r = np.cross(q, d); q, r = q * t / 2, r * (tb or t) / 2; C = [q + r, r - q, -q - r, q - r]; w = min(L, p.w); h = min(t, p.h)
    for i in range(4): c, e = C[i], C[(i + 1) % 4]; m.face([a + c, b + c, b + e, a + e], p, [(0, 0), (w, 0), (w, h), (0, h)], c + e)
    if ends:
        for P, o in ((a, -d), (b, d)): m.face([P + c for c in C], p, [(0, 0), (h, 0), (h, h), (0, h)], o)


def long_house(m, w, d, H, gh, front, side, roof, back=None, hip=0., over=.5, ov=.6):
    """One-storey house with the long side to the front; front: panel w x H, side: panel d x (H + gh)."""
    m.turned(90); gabled(m, -d / 2, d / 2, -w / 2, w / 2, [0, H], gh, side, side, front, back or front, roof, jet=0, hip=hip, over=over, ov=ov, beams=False); m.pop()


def heads(m, y0, y1, z, along=False):
    """Crossed gable boards with horse heads, the sign of a Low German farmhouse."""
    for y in (y0, y1):
        for s in (-1, 1): q = (lambda x: (y, x)) if along else (lambda x: (x, y)); bar(m, (*q(-s * .5), z - .7), (*q(s * .75), z + .95), .16)


def stones(m, w, h, tones=GREY, joint=(84, 82, 76), rh=.4): p = new(m, w, h); p.rows(0, h, rh, rh * 1.5, tones, joint, .09, .4, .04); p.rough(.05, .08); return p


def mound(m, r, h, p, n=11, rings=4, seed=3, flat=.25):
    """Rock or earth heap, a little uneven."""
    g = np.random.default_rng(seed); R = [[(np.sin(a) * r * (1 - (1 - flat) * k / rings) * g.uniform(.9, 1.08), np.cos(a) * r * (1 - (1 - flat) * k / rings) * g.uniform(.9, 1.08), h * (k / rings) ** .8 * g.uniform(.92, 1.06)) for a in np.linspace(0, 2 * np.pi, n, False)] for k in range(rings + 1)]
    f = lambda P: m.face(P, p, [(np.clip((x + r) / (2 * r), 0, 1) * p.w, np.clip((y * .5 + z + r * .5) / (r + h), 0, 1) * p.h) for x, y, z in P], (sum(q[0] for q in P), sum(q[1] for q in P), r))
    for k in range(rings):
        for i in range(n): a, b, c, d = R[k][i], R[k][(i + 1) % n], R[k + 1][(i + 1) % n], R[k + 1][i]; f([a, b, c]); f([a, c, d])
    top = np.mean(R[-1], 0)
    for i in range(n): m.face([R[-1][i], R[-1][(i + 1) % n], top], p, [(0, 0), (1, 0), (.5, 1)], (0, 0, 1))
