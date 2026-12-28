"""Kit for hand-built houses (tools/build_houses.py): draws walls, timber frames, windows and roofs and puts them on
clean geometry. All sizes in metres; x to the right, y to the back, z up. The front looks to -y.

Panel = one drawn surface; Mesh collects faces that point into panels; pack() puts all panels into one texture.
"""
import cv2
import numpy as np

SS = 3                      # panels are drawn this much larger and then shrunk
WOOD, WOOD_LIGHT = (62, 45, 33), (96, 74, 54)      # colours are RGB


def noise(rng, h, w, cell, amount):
    """Soft blotches: 1 +- amount, `cell` pixels wide."""
    a = rng.normal(0, 1, (max(2, h // cell + 2), max(2, w // cell + 2))).astype(np.float32)
    return 1 + amount * cv2.resize(a, (w, h), interpolation=cv2.INTER_CUBIC)[..., None]


class Panel:
    def __init__(self, w, h, den, seed, color=(200, 190, 170)):
        self.w, self.h, self.d = w, h, den * SS; self.rng = np.random.default_rng(seed)
        self.W, self.H = max(4, int(round(w * self.d))), max(4, int(round(h * self.d)))
        self.a = np.ones((self.H, self.W, 3), np.float32) * np.array(color, np.float32); self.at = None

    def px(self, x, z): return x * self.d, (self.h - z) * self.d

    def rough(self, fine=.05, coarse=.06):
        self.a *= noise(self.rng, self.H, self.W, max(2, int(self.d * 1.4)), coarse); self.a *= self.rng.normal(1, fine, (self.H, self.W, 1)).astype(np.float32); return self

    # ---- walls ------------------------------------------------------------------------------------
    def rows(self, z0, z1, rh, bw, colors, joint, spread=.12, jitter=.25, gap=.018):
        """Bricks or stones laid in rows."""
        z = z0; r = 0; g = max(1, int(gap * self.d))
        while z < z1 - 1e-6:
            h = min(rh * (1 + self.rng.uniform(-jitter, jitter) * (rh > .12)), z1 - z); x = -self.rng.uniform(0, bw)
            while x < self.w:
                b = bw * (1 + self.rng.uniform(-jitter, jitter)); (X0, Y1), (X1, Y0) = self.px(x, z), self.px(x + b, z + h)
                X0, X1, Y0, Y1 = max(0, int(X0)), min(self.W, int(X1)), max(0, int(Y0)), int(Y1)
                if X1 > X0 and Y1 > Y0:
                    c = np.array(colors[self.rng.integers(len(colors))], np.float32) * self.rng.normal(1, spread)
                    self.a[Y0:Y1, X0:X1] = joint; self.a[Y0:max(Y0 + 1, Y1 - g), X0:max(X0 + 1, X1 - g)] = c
                x += b
            z += h; r += 1
        return self

    # ---- timber -----------------------------------------------------------------------------------
    def beam(self, x0, z0, x1, z1, t, color=WOOD):
        """A timber from point to point, with a soft dark rim (it stands in the wall) and grain."""
        A, B = np.array(self.px(x0, z0)), np.array(self.px(x1, z1)); L = np.linalg.norm(B - A) + 1e-6; n = np.array([-(B - A)[1], (B - A)[0]]) / L * t * self.d / 2
        q = np.array([A + n, B + n, B - n, A - n]); q += self.rng.normal(0, .012 * self.d, q.shape)
        m = np.zeros((self.H, self.W), np.uint8); cv2.fillPoly(m, [np.round(q * 8).astype(np.int32)], 255, cv2.LINE_AA, 3)
        rim = cv2.GaussianBlur(cv2.dilate(m, np.ones((3, 3), np.uint8)), (0, 0), .045 * self.d).astype(np.float32)[..., None] / 255
        self.a *= 1 - .45 * rim
        u = (B - A) / L; yy, xx = np.mgrid[0:self.H, 0:self.W]; across = (xx * -u[1] + yy * u[0]); grain = 1 + .13 * np.sin(across * 2.1 + 1.7 * np.sin(across * .7)) ** 3
        a = m.astype(np.float32)[..., None] / 255; col = np.array(color, np.float32) * self.rng.normal(1, .07) * grain[..., None]
        self.a = self.a * (1 - a) + col * a

    # ---- openings ---------------------------------------------------------------------------------
    def rect(self, x, z, w, h, color):
        (X0, Y0), (X1, Y1) = self.px(x, z + h), self.px(x + w, z); self.a[max(0, int(Y0)):int(Y1), max(0, int(X0)):int(X1)] = color

    def arch(self, x, z, w, h, color, grow=0.):
        """Pointed-round opening: rectangle with an arch on top (h includes it)."""
        r = w / 2; pts = [(x - grow, z), (x + w + grow, z)] + [(x + r + (r + grow) * np.cos(t), z + h - r + (r + grow) * np.sin(t)) for t in np.linspace(0, np.pi, 14)]
        cv2.fillPoly(self.a, [np.array([self.px(*p) for p in pts], np.int32)], tuple(float(c) for c in color), cv2.LINE_AA)

    def window(self, x, z, w, h, frame=WOOD_LIGHT, shutters=None, lit=False, stone=None):
        """Small leaded window: dark greenish panes, wooden or stone frame."""
        f = .07 if not stone else .13; self.rect(x - f - .03, z - f - .03, w + 2 * f + .06, h + 2 * f + .06, (34, 28, 23)); self.rect(x - f, z - f, w + 2 * f, h + 2 * f, stone or frame)
        self.rect(x, z, w, h, (30, 36, 35)); (X0, Y0), (X1, Y1) = [tuple(int(v) for v in self.px(*p)) for p in ((x, z + h), (x + w, z))]; g = self.a[max(0, Y0):Y1, max(0, X0):X1]
        if g.size:
            yy, xx = np.mgrid[0:g.shape[0], 0:g.shape[1]]; s = max(3, .13 * self.d); lead = (((xx + yy) % s) < s * .17) | (((xx - yy) % s) < s * .17); shine = np.clip(1.15 - (yy + xx) / (g.shape[0] + g.shape[1]), 0, 1)[..., None]
            g[:] = np.array([112, 92, 52] if lit else [66, 80, 78], np.float32) * (.55 + .75 * shine) * self.rng.normal(1, .10); g[lead] = (26, 25, 24)
        self.rect(x + w / 2 - .025, z, .05, h, stone or frame); self.rect(x - f - .02, z - f - .02, w + 2 * f + .04, .05, (118, 104, 86) if not stone else tuple(c * .8 for c in stone))
        (X0, Y0), (X1, Y1) = self.px(x, z + h), self.px(x + w, z + h - .10); self.a[max(0, int(Y0)):int(Y1), max(0, int(X0)):int(X1)] *= .5      # shade of the lintel
        for side in (shutters or ()) and (-1, 1):
            sx = x - f - .02 - w * .52 if side < 0 else x + w + f + .02
            self.rect(sx - .02, z - .05, w * .52 + .02, h + .09, (30, 24, 20)); self.planks(sx, z - .03, w * .52 - .02, h + .05, shutters)

    def planks(self, x, z, w, h, color, n=None):
        (X0, Y0), (X1, Y1) = [tuple(int(v) for v in self.px(*p)) for p in ((x, z + h), (x + w, z))]; X0, Y0 = max(0, X0), max(0, Y0); g = self.a[Y0:Y1, X0:X1]
        if not g.size: return
        k = n or max(2, int(w / .17)); i = (np.arange(g.shape[1]) * k // g.shape[1]); tone = self.rng.normal(1, .10, k)[i]; edge = np.r_[True, i[1:] != i[:-1]]
        g[:] = np.array(color, np.float32) * tone[None, :, None] * self.rng.normal(1, .05, (g.shape[0], 1, 1)); g[:, edge] *= .55

    def door(self, x, w, h, color=(84, 60, 40), arch=True, z=0.):
        if arch: self.arch(x, z, w, h, (36, 29, 24), .10); self.arch(x, z, w, h, color)
        else: self.rect(x - .10, z, w + .20, h + .10, (44, 34, 27))
        zz = h - (w / 2 if arch else 0); self.planks(x, z, w, zz, color); self.rect(x + w * .08, z + zz * .75, w * .7, .06, (34, 32, 31)); self.rect(x + w * .08, z + zz * .22, w * .7, .06, (34, 32, 31))
        (X0, Y0), (X1, Y1) = self.px(x, z + h), self.px(x + w, z + h - .22); self.a[max(0, int(Y0)):int(Y1), max(0, int(X0)):int(X1)] *= .62

    # ---- light and dirt ---------------------------------------------------------------------------
    def shade(self, z, depth=.55, k=.5):
        """Shadow that a jetty or the eaves at height z throw on the wall below."""
        Y0 = int(self.px(0, z)[1]); n = int(depth * self.d); Y0 = max(0, Y0); g = self.a[Y0:Y0 + n]
        g *= (1 - k * (1 - np.linspace(0, 1, n)[:len(g)]) ** 1.5)[:, None, None]

    def dirt(self, height=.9, k=.35):
        n = int(height * self.d); g = self.a[-n:]; f = np.linspace(0, 1, len(g))[:, None, None] ** 1.6; g *= 1 - k * f * noise(self.rng, len(g), self.W, max(2, int(self.d * .4)), .4)

    def streaks(self, n, k=.14):
        """Rain marks running down the wall."""
        m = np.ones((self.H, self.W), np.float32)
        for _ in range(int(n * self.w)):
            x, y, l, b = self.rng.integers(self.W), self.rng.integers(self.H), int(self.rng.uniform(.4, 1.8) * self.d), max(1, int(self.rng.uniform(.05, .2) * self.d)); m[y:y + l, x:x + b] *= 1 - k * self.rng.uniform(.3, 1)
        self.a *= cv2.GaussianBlur(m, (0, 0), .05 * self.d)[..., None]

    def lancet(self, x, z, w, h, stone=(150, 138, 118), panes=(58, 72, 84), bars=1):
        """Pointed church window with tracery bars."""
        def shape(g):
            r = w * 1.05; t = np.linspace(0, np.arccos((r - w / 2) / r), 9); top = z + h - r * np.sin(t[-1])
            L = [(x + w - r - g + (r + 2 * g) * np.cos(a) - 0, top + (r + 2 * g) * np.sin(a)) for a in t]; R = [(2 * (x + w / 2) - a, b) for a, b in L[::-1]]
            return np.array([self.px(*p) for p in [(x - g, z - g), (x + w + g, z - g)] + L + R], np.int32)
        cv2.fillPoly(self.a, [shape(.16)], tuple(c * .6 for c in stone), cv2.LINE_AA); cv2.fillPoly(self.a, [shape(.12)], stone, cv2.LINE_AA); m = np.zeros((self.H, self.W), np.uint8); cv2.fillPoly(m, [shape(0)], 1)
        yy, xx = np.nonzero(m); s = max(3, .16 * self.d); lead = (((xx + yy) % s) < s * .16) | (((xx - yy) % s) < s * .16); c = np.array(panes, np.float32) * self.rng.normal(1, .05) * (1.25 - .5 * (yy - yy.min()) / (np.ptp(yy) + 1))[:, None]; self.a[yy, xx] = np.where(lead[:, None], (28, 27, 27), c)
        for i in range(1, bars + 1): self.rect(x + w * i / (bars + 1) - .04, z, .08, h * .74, stone)

    def done(self, den):
        return cv2.resize(np.clip(self.a, 0, 255), (max(2, int(round(self.w * den))), max(2, int(round(self.h * den)))), interpolation=cv2.INTER_AREA)


class Mesh:
    def __init__(self): self.f, self.panels, self.M = [], [], [(1, 0, 0, 0)]

    def panel(self, p): self.panels.append(p); return p

    def turned(self, deg, dx=0., dy=0.):
        """Everything until pop() is turned around the origin and moved."""
        t = np.radians(deg); self.M.append((np.cos(t), np.sin(t), dx, dy)); return self

    def pop(self): self.M.pop()

    def face(self, pts, panel, uv, out, nrm=None):
        """pts: corners; uv: metres on the panel from its lower left corner; out: rough direction the face looks to."""
        P = np.array(pts, float); c, s, dx, dy = self.M[-1]; R = np.array([[c, s, 0], [-s, c, 0], [0, 0, 1.]]); n = np.cross(P[1] - P[0], P[2] - P[0]); uv = list(uv)
        if n @ np.array(out, float) < 0: P = P[::-1]; uv = uv[::-1]; nrm = nrm and nrm[::-1]
        self.f.append((P @ R + [dx, dy, 0], panel, uv, None if nrm is None else np.array(nrm, float) @ R))

    def box(self, a, b, panel, skip=""):
        """Box between two corners; skip: letters of sides nobody sees (l r f b t u)."""
        (x0, y0, z0), (x1, y1, z1) = a, b
        S = {"f": ([(x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1)], (0, -1, 0), x1 - x0, z1 - z0), "b": ([(x0, y1, z0), (x1, y1, z0), (x1, y1, z1), (x0, y1, z1)], (0, 1, 0), x1 - x0, z1 - z0),
             "l": ([(x0, y0, z0), (x0, y1, z0), (x0, y1, z1), (x0, y0, z1)], (-1, 0, 0), y1 - y0, z1 - z0), "r": ([(x1, y0, z0), (x1, y1, z0), (x1, y1, z1), (x1, y0, z1)], (1, 0, 0), y1 - y0, z1 - z0),
             "t": ([(x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)], (0, 0, 1), x1 - x0, y1 - y0), "u": ([(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0)], (0, 0, -1), x1 - x0, y1 - y0)}
        for k, (p, o, w, h) in S.items():
            if k in skip: continue
            w, h = min(w, panel.w), min(h, panel.h); self.face(p, panel, [(0, 0), (w, 0), (w, h), (0, h)], o)


def pack(mesh, size, den=60):
    """Finds the highest resolution at which all panels fit; returns (picture, vertices, normals, uvs, triangles)."""
    pad = 2
    while True:
        S = sorted(mesh.panels, key=lambda p: -p.h); x = y = row = 0; ok = True
        for p in S:
            w, h = int(round(p.w * den)) + 2 * pad, int(round(p.h * den)) + 2 * pad
            if x + w > size: x, y, row = 0, y + row, 0
            if w > size or y + h > size: ok = False; break
            p.at = (x + pad, y + pad); x += w; row = max(row, h)
        if ok: break
        den *= .985
    img = np.zeros((size, size, 3), np.float32) + 70
    for p in mesh.panels:
        a = p.done(den); X, Y = p.at; h, w = a.shape[:2]; b = cv2.copyMakeBorder(a, pad, pad, pad, pad, cv2.BORDER_REPLICATE); img[Y - pad:Y + h + pad, X - pad:X + w + pad] = b; p.out = (w, h)
    V, N, U, T = [], [], [], []
    for P, p, uv, nrm in mesh.f:
        n = np.cross(P[1] - P[0], P[2] - P[0]); n = n / (np.linalg.norm(n) + 1e-12); i = len(V)
        for a, (q, (u, v)) in enumerate(zip(P, uv)):
            V.append(q); N.append(n if nrm is None else nrm[a]); w, h = p.out; U.append(((p.at[0] + .5 + np.clip(u / p.w, 0, 1) * (w - 1)) / size, (p.at[1] + .5 + (1 - np.clip(v / p.h, 0, 1)) * (h - 1)) / size))
        T += [(i, i + k, i + k + 1) for k in range(1, len(P) - 1)]
    return np.clip(img, 0, 255).astype(np.uint8), np.array(V), np.array(N), np.array(U), np.array(T), den
