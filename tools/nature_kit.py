"""Kit for plants (tools/build_nature.py): draws leaf cards and bark with transparency and hangs the cards on trunks and branches.
Metres, z up. The length of a normal carries the shade inside a crown (1 = outside, shorter = deeper in the leaves)."""
import cv2
import numpy as np

S = 512; SS = 3      # texture size, drawn this much larger


class Sheet:
    """One RGBA texture: square cells of leaves and a strip of bark on the right."""
    def __init__(self, seed, cells=2, bark=.22):
        self.rng = np.random.default_rng(seed); self.a = np.zeros((S * SS, S * SS, 4), np.float32); self.bw = int(S * bark) * SS; c = (S * SS - self.bw) // cells; self.cells = [(x * c, y * c, c) for y in range(int(S * SS // c)) for x in range(cells)]; self.c = c

    def uv(self, i, pad=.02): x, y, c = self.cells[i]; k = S * SS; return (x + c * pad) / k, (y + c * pad) / k, (x + c * (1 - pad)) / k, (y + c * (1 - pad)) / k

    def poly(self, i, pts, color):
        """pts in 0..1 of the cell, y up."""
        x, y, c = self.cells[i]; p = np.clip(np.array(pts, float), .035, .965); q = np.stack([x + p[:, 0] * c, y + (1 - p[:, 1]) * c], 1).astype(np.int32); cv2.fillPoly(self.a, [q], (*[float(np.clip(v, 0, 255)) for v in color], 255.), cv2.LINE_AA)

    def leaf(self, i, x, y, a, l, w, color, shape="oval"):
        """Leaf from its stalk at (x, y) in direction a."""
        t = {"oval": [(0, 0), (.25, .8), (.55, 1), (.8, .6), (1, 0)], "oak": [(0, 0), (.15, .4), (.3, 1), (.42, .55), (.6, 1.05), (.72, .5), (.88, .6), (1, 0)], "needle": [(0, .5), (.9, .5), (1, 0)], "round": [(0, 0), (.15, .8), (.5, 1.05), (.85, .8), (1, 0)]}[shape]
        d, n = np.array([np.cos(a), np.sin(a)]), np.array([-np.sin(a), np.cos(a)]); P = [np.array([x, y]) + d * l * u + n * w / 2 * v for u, v in t] + [np.array([x, y]) + d * l * u - n * w / 2 * v for u, v in t[::-1]]; c = np.array(color, float); self.poly(i, P, c)
        if shape != "needle": self.poly(i, [np.array([x, y]) + d * l * u - n * w / 2 * v * .92 for u, v in t] + [np.array([x, y]) + d * l], c * .86)

    def twig(self, i, p, q, w, color=(84, 66, 50)):
        p, q = np.array(p, float), np.array(q, float); d = q - p; n = np.array([-d[1], d[0]]) / (np.hypot(*d) + 1e-9) * w / 2; self.poly(i, [p + n, q + n * .5, q - n * .5, p - n], color)

    def spray(self, i, n, color, l, w, shape="oval", r=.40, jitter=14, droop=0.):
        """Cluster of leaves around the middle of the cell, dark inside, light at the tips."""
        g = self.rng; c = np.array(color, float)
        for k in range(5): a = g.uniform(0, 6.28); self.twig(i, (.5, .5), (.5 + np.cos(a) * r * .8, .5 + np.sin(a) * r * .8), .018)
        R = np.sqrt(g.uniform(0, 1, n)); o = np.argsort(R + g.normal(0, .25, n))[::1]
        for j in o: a = g.uniform(0, 6.28); rr = R[j] * r; self.leaf(i, .5 + np.cos(a) * rr, .5 + np.sin(a) * rr - droop * rr, a + g.normal(0, .8), l * g.uniform(.7, 1.15), w * g.uniform(.8, 1.15), c * (.62 + .5 * R[j]) * g.uniform(.86, 1.14) + g.normal(0, jitter * .35, 3), shape)

    def branch(self, i, color, twigs=11, n=26, l=.10, w=.016, spread=.42):
        """Conifer branch: twig from the bottom to the top of the cell with needled side twigs."""
        g = self.rng; c = np.array(color, float); self.twig(i, (.5, .01), (.5, .93), .025)
        for k in np.linspace(.04, .93, twigs):
            L = spread * (1 - k * .82) * (.55 + min(1, k * 5) * .45)
            for s in (-1, 1):
                e = np.array([.5 + s * L, k + L * .55]); b = np.array([.5, k]); self.twig(i, b, e, .012); m = max(4, int(n * L / spread)); u = (e - b); a0 = np.arctan2(u[1], u[0])
                for t in np.linspace(.05, 1, m): p = b + u * t; [self.leaf(i, *p, a0 + q * g.uniform(.5, .9), l * g.uniform(.7, 1.1), w, c * (.70 + .45 * t) * g.uniform(.88, 1.12), "needle") for q in (-1, 1)]
        [self.leaf(i, .5, y, np.pi / 2 + g.uniform(-.8, .8), l, w, c * 1.1, "needle") for y in np.linspace(.3, .93, 30)]

    def tuft(self, i, n, color, w=.02, fan=.9, lo=.5, hi=.95, tips=None):
        """Blades from the foot of the cell; tips: (colour, size) of flowers or ears on some of them."""
        g = self.rng; c = np.array(color, float)
        for k in range(n):
            x = .5 + g.normal(0, .07); a = np.pi / 2 + g.uniform(-fan, fan) * .7; h = g.uniform(lo, hi); b = g.uniform(-.25, .25); P = [np.array([x + np.cos(a) * h * t + b * t * t * .5, .01 + np.sin(a) * h * t - abs(np.cos(a)) * .18 * t * t]) for t in (0, .35, .7, 1)]; q = c * g.uniform(.72, 1.18); W = w * g.uniform(.7, 1.2)
            self.poly(i, [p + [-W / 2 * f, 0] for p, f in zip(P, (1, 1, .7, 0))] + [p + [W / 2 * f, 0] for p, f in zip(P[::-1], (0, .7, 1, 1))], q)
            if tips and g.uniform() < tips[2]: t = np.array(tips[0][g.integers(len(tips[0]))], float) * g.uniform(.85, 1.1); self.leaf(i, *(P[-1] - (P[-1] - P[2]) * .4), np.arctan2(*(P[-1] - P[2])[::-1]), tips[1][0], tips[1][1], t, "round")

    def bark(self, color, dark=.55, birch=False, rings=(150, 118, 82)):
        g = self.rng; x0 = S * SS - self.bw; h, w = S * SS, self.bw; c = np.array(color, np.float32); n = cv2.resize(g.normal(0, 1, (9, 30)).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC); f = cv2.resize(g.normal(0, 1, (60, 60)).astype(np.float32), (w, h)); k = (1 + .11 * n + .07 * f) * (1 - (1 - dark) * .75 * np.clip((-n - .55) / .5, 0, 1))      # long cracks between ridges
        k = k.astype(np.float32); a = c * k[..., None]
        if birch:
            for _ in range(70): X, Y = g.integers(w), g.integers(h); cv2.ellipse(a, (int(X), int(Y)), (int(g.uniform(.05, .22) * w), int(g.uniform(.003, .010) * h)), 0, 0, 360, (52., 48., 44.), -1)
        t = int(self.bw); yy, xx = np.mgrid[0:t, 0:t]; d = np.hypot(xx - t / 2, yy - t / 2) / t * 2; a[-t:] = np.array(rings, np.float32) * (1 + .12 * np.sin(d * 38))[..., None] * np.where(d > .9, .5, 1)[..., None]; self.a[:, x0:, :3] = a; self.a[:, x0:, 3] = 255; self.top = 1 - self.bw / h      # the lowest square shows the rings of a cut

    def done(self):
        """Shrunk texture; colours run on under the transparent parts so mip levels get no fringes."""
        a = cv2.resize(self.a, (S, S), interpolation=cv2.INTER_AREA); al = a[..., 3:] / 255; rgb = np.where(al > .02, a[..., :3] / np.maximum(al, .02), 0); m = (al > .3).astype(np.float32); f = rgb * m; w = m.copy()
        for k in (3, 9, 27, 81): b, bw = cv2.blur(f, (k, k)), cv2.blur(w, (k, k))[..., None] if w.ndim == 3 else cv2.blur(w, (k, k)); bw = bw.reshape(S, S, 1); fill = (w.reshape(S, S, 1) < .5) & (bw > 1e-3); f = np.where(fill, b / np.maximum(bw, 1e-3), f); w = np.where(fill, 1, w.reshape(S, S, 1)).astype(np.float32)
        f = np.where(m > 0, rgb, f); return np.clip(np.concatenate([f, np.clip((al * 255), 0, 255)], 2), 0, 255).astype(np.uint8)


class Plant:
    def __init__(self, sheet): self.s = sheet; self.V, self.N, self.U, self.T = [], [], [], []; self.g = sheet.rng

    def add(self, P, N, U, T): i = len(self.V); self.V += [tuple(p) for p in P]; self.N += [tuple(n) for n in N]; self.U += U; self.T += [tuple(i + k for k in t) for t in T]

    def tube(self, pts, r, n=6, cap=False, uvw=1., shade=1.):
        """Trunk or branch along pts with the radii r; cap: cut surface with rings at the end."""
        pts = np.array(pts, float); r = np.broadcast_to(r, len(pts)); x0, k = 1 - self.s.bw / (S * SS), self.s.bw / (S * SS); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]; rows = []
        for j, p in enumerate(pts):
            d = pts[min(j + 1, len(pts) - 1)] - pts[max(j - 1, 0)]; d /= np.linalg.norm(d) + 1e-9; a = np.cross(d, (0, 1, .1)); a /= np.linalg.norm(a) + 1e-9; b = np.cross(d, a); rows.append([(p + (a * np.cos(t) + b * np.sin(t)) * r[j], (a * np.cos(t) + b * np.sin(t)) * shade) for t in np.linspace(0, 2 * np.pi, n + 1)])
        P = [q for R in rows for q, _ in R]; N = [q for R in rows for _, q in R]; U = [(x0 + k * (.03 + .94 * i / n) * uvw, min(self.s.top * .99, (L[j] / max(L[-1], 4) * self.s.top))) for j in range(len(rows)) for i in range(n + 1)]; w = n + 1
        self.add(P, N, U, [t for j in range(len(rows) - 1) for i in range(n) for t in ((j * w + i, j * w + i + 1, (j + 1) * w + i + 1), (j * w + i, (j + 1) * w + i + 1, (j + 1) * w + i))])
        if cap:
            for R, s in ((rows[-1], 1), (rows[0], -1)) if cap == 2 else ((rows[-1], 1),): c = np.mean([q for q, _ in R[:-1]], 0); d = (pts[-1] - pts[-2]) * s; d /= np.linalg.norm(d); ts = np.linspace(0, 2 * np.pi, n + 1); self.add([c] + [q for q, _ in R], [d] * (n + 2), [(x0 + k / 2, (1 + self.s.top) / 2)] + [(x0 + k * (.5 + .47 * np.cos(t)), (1 + self.s.top) / 2 + (1 - self.s.top) * .47 * np.sin(t)) for t in ts], [(0, i + 1, i + 2) for i in range(n)])

    def card(self, c, right, up, i, nor, flip=False):
        """Quad around c; right and up are its half edges; nor: one normal or one per corner."""
        c, R, U = np.array(c, float), np.array(right, float), np.array(up, float); u0, v0, u1, v1 = self.s.uv(i); u0, u1 = (u1, u0) if flip else (u0, u1); N = nor if np.ndim(nor) == 2 else [nor] * 4
        self.add([c - R - U, c + R - U, c + R + U, c - R + U], N, [(u0, v1), (u1, v1), (u1, v0), (u0, v0)], [(0, 1, 2), (0, 2, 3)])

    def crown(self, blobs, n, size, cells, heart, facing=.65, up=.15, hang=False):
        """Leaf cards on the surface of ellipsoids (centre, radii); heart: middle of the crown for soft shading."""
        g = self.g; heart = np.array(heart, float); vol = np.array([np.prod(np.sqrt(b[1])) for b in blobs]); vol = vol / vol.sum(); ext = max(np.linalg.norm(np.array(b[0]) - heart) + max(b[1]) for b in blobs)
        for (c, r), share in zip(blobs, vol):
            m = max(3, int(round(n * share))); k = np.arange(m) + .5; ph = np.arccos(1 - 1.86 * k / m); th = np.pi * (1 + 5 ** .5) * k + g.uniform(0, 6)      # even spread, the underside stays thinner
            for a, b in zip(ph, th):
                d = np.array([np.sin(a) * np.cos(b), np.sin(a) * np.sin(b), np.cos(a)]); p = np.array(c) + d * r * g.uniform(.72, .95); z = d * facing + g.normal(0, .35, 3) * (1 - facing) * 1.6 + [0, 0, up]; z /= np.linalg.norm(z); s = size * g.uniform(.8, 1.2)
                if hang: R = np.cross(d, (0, 0, 1)); R /= np.linalg.norm(R) + 1e-6; self.card(p - [0, 0, s * .4], R * s * .7, np.array([d[0] * -.25, d[1] * -.25, 1]) * s, cells[g.integers(len(cells))], self.soft(p, heart, ext), g.uniform() < .5); continue
                R = np.cross(z, g.normal(0, 1, 3)); R /= np.linalg.norm(R); U = np.cross(z, R); C = [p - R * s - U * s, p + R * s - U * s, p + R * s + U * s, p - R * s + U * s]; self.card(p, R * s, U * s, cells[g.integers(len(cells))], [self.soft(q, heart, ext) for q in C], g.uniform() < .5)

    def soft(self, p, heart, ext): d = np.array(p) - heart; l = np.linalg.norm(d) + 1e-9; k = np.clip(.46 + .60 * l / ext + .10 * d[2] / ext, .4, 1); return d / l * k

    def data(self): return np.array(self.V), np.array(self.N), np.array(self.U), np.array(self.T)
