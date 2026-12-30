"""Paints the picture back onto its TRELLIS.2 model (Kevin, 30.12.2026): the shape is good, the colours of the model are washed out.
Front: the picture itself, laid over the model by its outline and a soft optical flow. Sides and back: the colours of the model, translated by what the front has taught.
Usage: python malen.py model.glb picture_cut_out.png out.glb|out.jpg [preview.png] [nein = no face] [back.png] [links.png] [rechts.png] [vorn.png]
Back, sides and front of the head may be repainted pictures of the model itself (vorlagen.MALEN), these fit without guessing."""
import sys, os, json, struct; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, cv2, koerper as KP
from glbout import swap

def raster(X, Y, D, V, t, W, H, front=None):
    """Triangles in pixels -> values V per pixel (nearest = smallest D) and depth."""
    zb = np.full((H, W), 1e9); O = np.zeros((H, W, V.shape[1]), np.float32); A, B, C = t.T; det = (X[B] - X[A]) * (Y[C] - Y[A]) - (X[C] - X[A]) * (Y[B] - Y[A])
    for i in np.where(np.abs(det) > 1e-9)[0]:
        a, b, c = t[i]; xs, ys = X[[a, b, c]], Y[[a, b, c]]; l, r, u, d = int(max(0, np.floor(xs.min()))), int(min(W - 1, np.ceil(xs.max()))), int(max(0, np.floor(ys.min()))), int(min(H - 1, np.ceil(ys.max())))
        if l > r or u > d: continue
        gx, gy = np.meshgrid(np.arange(l, r + 1) + .5, np.arange(u, d + 1) + .5); w1 = ((gx - X[a]) * (Y[c] - Y[a]) - (X[c] - X[a]) * (gy - Y[a])) / det[i]; w2 = ((X[b] - X[a]) * (gy - Y[a]) - (gx - X[a]) * (Y[b] - Y[a])) / det[i]; w0 = 1 - w1 - w2; m = (w0 >= -1e-6) & (w1 >= -1e-6) & (w2 >= -1e-6); z = w0 * D[a] + w1 * D[b] + w2 * D[c]; s = zb[u:d + 1, l:r + 1]; m &= z < s; s[m] = z[m]; O[u:d + 1, l:r + 1][m] = (w0[..., None] * V[a] + w1[..., None] * V[b] + w2[..., None] * V[c])[m]
    return O, zb
def pick(im, x, y):
    h, w = im.shape[:2]; im = im.reshape(h, w, -1); x, y = np.clip(x, 0, w - 1.001), np.clip(y, 0, h - 1.001); i, j = x.astype(int), y.astype(int); a, b = (x - i)[:, None], (y - j)[:, None]; return (im[j, i] * (1 - a) + im[j, i + 1] * a) * (1 - b) + (im[j + 1, i] * (1 - a) + im[j + 1, i + 1] * a) * b
ss = lambda a, b, x: (lambda k: k * k * (3 - 2 * k))(np.clip((x - a) / (b - a), 0, 1))

def flow(F, P, m, a, kopf=True):
    """Soft shift from the picture of the model F to the picture P: where does the same thing lie?"""
    h, w = F.shape[:2]; g = lambda im, k: cv2.createCLAHE(3, (8, 8)).apply(cv2.cvtColor(np.where(k[..., None], im, 128).astype(np.uint8), cv2.COLOR_BGR2GRAY)); f = np.zeros((h, w, 2), np.float32); xs, ys = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32)); both = lambda v, k, s: cv2.GaussianBlur(v * k[..., None], (0, 0), s) / (cv2.GaussianBlur(k, (0, 0), s)[..., None] + 1e-3)
    row = lambda k: np.array([(np.where(r)[0][[0, -1]] if r.sum() > 6 else (np.nan, np.nan)) for r in k]); e, q = row(m), row(a); ok = ~np.isnan(e[:, 0] + q[:, 0])      # first the outline, row by row
    l, r = (np.interp(np.arange(h), np.where(ok)[0], cv2.GaussianBlur((q - e)[ok, i].astype(np.float32).reshape(-1, 1), (1, 41), 9).ravel()) for i in (0, 1)); el, er = (np.interp(np.arange(h), np.where(ok)[0], e[ok, i]) for i in (0, 1)); k = np.clip((xs - el[:, None]) / np.maximum(er - el, 1)[:, None], 0, 1); f[..., 0] = np.clip(l[:, None] * (1 - k) + r[:, None] * k, -14, 14)
    hw, base = face(F, P, m, a, f, g) if kopf else (0, 0); f = f * (1 - hw) + base * hw
    for s in (26, 13, 9):
        Q = cv2.remap(P, xs + f[..., 0], ys + f[..., 1], cv2.INTER_LINEAR); qa = cv2.remap(a.astype(np.uint8), xs + f[..., 0], ys + f[..., 1], cv2.INTER_LINEAR) > 0; d = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); d.setFinestScale(1); d.setPatchSize(12); k = (m & qa).astype(np.float32); u = d.calc(g(F, m), g(Q, qa), None); u[np.linalg.norm(u, axis=2) > s * 1.6] = 0; f += both(u, k, s) * (1 - .9 * hw)
    return f

def face(F, P, m, a, f, g):
    """The face stays rigid (a living face must not melt): one affine turn for the head, found on brows, eyes, nose and mouth; returns its weight and shift."""
    h, w = m.shape; ys = np.where(m.any(1))[0]; y0, L = ys[0], np.ptp(ys); xs = np.where(m[y0 + int(.06 * L):y0 + int(.11 * L)].any(0))[0]; c = np.array([xs.mean(), y0 + .098 * L]); r = .062 * L; gx, gy = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32)); k = np.exp(-(((gx - c[0]) / (.75 * r)) ** 2 + ((gy - c[1]) / r) ** 2) ** 2); t0 = [float(np.average(f[..., i], weights=k * m)) for i in (0, 1)]
    A, B = (cv2.GaussianBlur(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32), (0, 0), 2.2) for im in (np.where(m[..., None], F, 128).astype(np.uint8), P)); A, B = (v - cv2.GaussianBlur(v, (0, 0), 22) for v in (A, B)); mask = (k > .30).astype(np.uint8) * 255; best = (-1, None)
    for dx in (-12, -6, 0, 6, 12):
        for dy in (-24, -16, -8, 0, 8, 16, 24):
            M = np.array([[1, 0, dx], [0, 1, dy]], np.float32)
            try: q, M = cv2.findTransformECC(A, B, M, cv2.MOTION_AFFINE, (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 60, 1e-4), mask, 5)
            except cv2.error: continue
            D = M[:, :2]; mv = M @ (*c, 1) - c; sv = np.linalg.svd(D)[1]; q -= .006 * np.abs(mv).max() / 4 + (.0 if sv[1] > .80 and sv[0] < 1.25 else 1) + (.0 if abs(mv).max() < 34 else 1)
            if q > best[0]: best = (q, M)
    print('Gesicht', round(best[0], 3), None if best[1] is None else (best[1] @ (*c, 1) - c).round(1)); M = best[1] if best[0] > .18 else np.array([[1, 0, t0[0]], [0, 1, t0[1]]], np.float32)
    d = np.sqrt(((gx - c[0]) / r) ** 2 + ((gy - c[1]) / (1.15 * r)) ** 2); return (1 - ss(1.05, 1.9, d))[..., None].astype(np.float32), np.stack([M[0, 0] * gx + M[0, 1] * gy + M[0, 2] - gx, M[1, 0] * gx + M[1, 1] * gy + M[1, 2] - gy], -1).astype(np.float32)

def lut(src, dst, w, n=20):
    """What the front teaches about the colours: table from model colour to picture colour, filled softly."""
    i = np.clip(np.round(src / 255 * (n - 1)).astype(int), 0, n - 1); T = np.zeros((n, n, n, 3)); K = np.zeros((n, n, n)); np.add.at(T, tuple(i.T), (dst - src) * w[:, None]); np.add.at(K, tuple(i.T), w); K0 = K.copy()
    def blur(v):
        for ax in range(3): v = np.apply_along_axis(lambda c: np.convolve(np.pad(c, 1, 'edge'), (.25, .5, .25), 'valid'), ax, v)
        return v
    R = T / (K[..., None] + 1e-6); have = K > 2
    A, B = R * have[..., None], have.astype(float); S, C = A.copy(), B.copy()
    for _ in range(24): A, B = blur(A), blur(B); S += A * (C[..., None] < 1e-2); C += B * (C < 1e-2)
    return np.where(have[..., None], R, S / (C[..., None] + 1e-6))
def use(T, c):
    n = T.shape[0]; q = np.clip(c / 255 * (n - 1), 0, n - 1.001); i = q.astype(int); f = q - i; o = 0
    for a in (0, 1):
        for b in (0, 1):
            for d in (0, 1): o = o + T[i[:, 0] + a, i[:, 1] + b, i[:, 2] + d] * ((f[:, 0] if a else 1 - f[:, 0]) * (f[:, 1] if b else 1 - f[:, 1]) * (f[:, 2] if d else 1 - f[:, 2]))[:, None]
    return np.clip(c + o, 0, 255)

TURN = dict(vorn=np.eye(3), hinten=np.diag((-1., -1., 1.)), links=np.array([[0, 1., 0], [-1., 0, 0], [0, 0, 1.]]), rechts=np.array([[0, -1., 0], [1., 0, 0], [0, 0, 1.]]))      # turns the seen side to the front

def look(p, n, uv, t, tex, pic, turn, kopf):
    """One view: the picture laid over the model. Returns the parts that every texel needs."""
    P = cv2.imread(pic, -1) if isinstance(pic, str) else pic; a = P[..., 3] > 0; P = P[..., :3]; ys, xs = np.where(a); y0, y1 = ys.min(), ys.max() + 1; H, W = a.shape; k = np.ones((3, 3)); P = cv2.inpaint(P, (cv2.dilate((~a).astype(np.uint8), k) > 0).astype(np.uint8) * (cv2.dilate(a.astype(np.uint8), np.ones((25, 25)))), 3, cv2.INPAINT_TELEA)      # no white rim
    turn = TURN[turn]; q = p @ turn.T; S = (y1 - y0) / np.ptp(p[:, 2]); X = (q[:, 0] - (q[:, 0].min() + q[:, 0].max()) / 2) * S + (xs.min() + xs.max()) / 2; Y = (p[:, 2].max() - p[:, 2]) * S + y0; g = 1536 / max(H, W); h, w = int(round(H * g)), int(round(W * g)); T = tex.shape[0]
    O, zb = raster(X * g, Y * g, q[:, 1], uv, t, w, h); m = zb < 1e8; F = np.zeros((h, w, 3), np.uint8); F[m] = pick(tex, O[m][:, 0] * T - .5, O[m][:, 1] * T - .5); f = flow(F, cv2.resize(P, (w, h), interpolation=cv2.INTER_AREA), m, cv2.resize(a.astype(np.uint8), (w, h), interpolation=cv2.INTER_AREA) > 0, kopf)
    rim = cv2.distanceTransform((m & ~(cv2.morphologyEx(np.where(m, zb, 9).astype(np.float32), cv2.MORPH_GRADIENT, np.ones((3, 3))) > .05)).astype(np.uint8), cv2.DIST_L2, 5); return dict(P=P, a=a, F=F, m=m, O=O, f=f, g=g, turn=turn, X=X, Y=Y, front=cv2.erode(np.where(m, zb, 1e3).astype(np.float32), np.ones((3, 3))), rim=rim, edge=cv2.distanceTransform(a.astype(np.uint8), cv2.DIST_L2, 5), box=(y0, y1, int((xs.min() + xs.max()) / 2)))
def sample_(L, x, y, p, n):
    """Colour of the picture for the texels and how far it counts there."""
    z, ny = p @ L['turn'][1], n @ L['turn'][1]; g = L['g']; u = pick(L['f'], x * g - .5, y * g - .5) / g; px, py = x + u[:, 0], y + u[:, 1]; w = ss(.18, .5, -ny) * (z < pick(L['front'], x * g - .5, y * g - .5)[:, 0] + .014) * ss(1.5, 6, pick(L['edge'], px, py)[:, 0] * g) * ss(1, 6, pick(L['rim'], x * g, y * g)[:, 0]); return pick(L['P'], px - .5, py - .5).astype(np.float32), w.astype(np.float32), np.clip(-ny, .01, 1).astype(np.float32) ** 3

def paint(glb, picture, out, preview=None, kopf=True, back=None, left=None, right=None, front=None, size=4096):
    p, n, uv, t, img = KP.read(glb); side = isinstance(picture, str) and np.ptp(p[:, 1]) > 1.25 * np.ptp(p[:, 0]) and (lambda s: s[1] > s[0])(cv2.imread(picture, -1).shape)
    if side: views = [('links', picture, False), ('rechts', cv2.imread(picture, -1)[:, ::-1].copy() if right is None else right, False)]      # animals: the picture shows the left side, its mirror image the right one
    else: views = [('vorn', picture, kopf not in (False, 'nein')), ('links', left, False), ('rechts', right, False)]
    views += [('hinten', back, False)] + ([('vorn', front, False)] if side else [])
    tex = cv2.imdecode(np.frombuffer(img['farbe'], np.uint8), 1); V = [look(p, n, uv, t, tex, v, k, f) for k, v, f in views if v is not None]; scale = np.ptp(p[:, 2])
    R = cv2.resize(tex, (size, size), interpolation=cv2.INTER_CUBIC); full = np.zeros((size, size), bool); pairs = []; layers = []
    A = [p / scale, n] + [np.stack([L['X'], L['Y']], 1) for L in V]; G, d = raster(uv[:, 0] * size, uv[:, 1] * size, np.zeros(len(uv)), np.concatenate(A, 1).astype(np.float32), t, size, size); k = d < 1e8; del d; q = G[k]; del G; nl = np.linalg.norm(q[:, 3:6], axis=1) + 1e-9; old = R[k].astype(np.float32); C = [sample_(L, q[:, 6 + 2 * i], q[:, 7 + 2 * i], q[:, :3] * scale, q[:, 3:6] / nl[:, None]) for i, L in enumerate(V)]
    pick_ = np.random.default_rng(1).random(len(old)) < min(1, 1.5e6 / len(old)); T = lut(np.concatenate([old[pick_]] * len(C)), np.concatenate([c[pick_] for c, *_ in C]), np.concatenate([w[pick_] * (w[pick_] > .6) for _, w, _ in C])); c = np.empty_like(old)
    for i in range(0, len(old), 1000000): c[i:i + 1000000] = use(T, old[i:i + 1000000])
    ws = np.minimum(sum(w for _, w, _ in C), 1); nrm = sum(w * k for _, w, k in C) + 1e-9; c = c * (1 - ws)[:, None] + sum(v * (ws * w * k / nrm)[:, None] for v, w, k in C); R[k] = np.clip(c, 0, 255); hole = ~k; R = np.where(hole[..., None], cv2.dilate(np.where(hole[..., None], 0, R).astype(np.uint8), np.ones((9, 9))), R).astype(np.uint8); jpg = cv2.imencode('.jpg', R, [cv2.IMWRITE_JPEG_QUALITY, 93])[1].tobytes(); open(out, 'wb').write(jpg) if out.endswith('.jpg') else swap(glb, out, jpg)
    if preview:
        rows = []
        for L in V:
            m = L['m']; Q = np.zeros_like(L['F']); Q[m] = pick(R, L['O'][m][:, 0] * size - .5, L['O'][m][:, 1] * size - .5); g = L['g']; h, w = m.shape; P = cv2.resize(L['P'], (w, h), interpolation=cv2.INTER_AREA); y0, y1, c_ = (int(v * g) for v in L['box']); r = max(120, int((y1 - y0) * .135)); yy, xx = slice(y0, y0 + (y1 - y0) // 4), slice(max(0, c_ - r), c_ + r); f = lambda I, H_: cv2.resize(I, (int(I.shape[1] * H_ / I.shape[0]), H_), interpolation=cv2.INTER_AREA); rows.append(np.hstack([f(I, 420) for I in (P[yy, xx], Q[yy, xx], P, L['F'], Q)]))
        w = min(r.shape[1] for r in rows); cv2.imwrite(preview, np.vstack([r[:, :w] for r in rows]))
if __name__ == '__main__': paint(*(a if a != '-' else None for a in sys.argv[1:10]))
