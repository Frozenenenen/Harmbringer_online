"""Paints the picture back onto its TRELLIS.2 model (Kevin, 30.12.2026): the shape is good, the colours of the model are washed out.
Front: the picture itself, laid over the model by its outline and a soft optical flow. Sides and back: the colours of the model, translated by what the front has taught.
Usage: python malen.py model.glb picture_cut_out.png out.glb [preview.png]"""
import sys, os, json, struct; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, cv2, koerper as KP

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

def paint(glb, picture, out, preview=None, kopf=True, size=2048):
    p, n, uv, t, img = KP.read(glb); tex = cv2.imdecode(np.frombuffer(img['farbe'], np.uint8), 1); tex = cv2.resize(tex, (size, size)) if tex.shape[0] != size else tex; P = cv2.imread(picture, -1); a = P[..., 3] > 0; P = P[..., :3]; ys, xs = np.where(a); y0, y1 = ys.min(), ys.max() + 1; H, W = a.shape
    P = cv2.inpaint(P, (cv2.dilate((~a).astype(np.uint8), np.ones((3, 3))) > 0).astype(np.uint8) * (cv2.dilate(a.astype(np.uint8), np.ones((25, 25)))), 3, cv2.INPAINT_TELEA)      # no white rim
    S = (y1 - y0) / np.ptp(p[:, 2]); X = (p[:, 0] - (p[:, 0].min() + p[:, 0].max()) / 2) * S + (xs.min() + xs.max()) / 2; Y = (p[:, 2].max() - p[:, 2]) * S + y0
    O, zb = raster(X, Y, p[:, 1], uv, t, W, H); m = zb < 1e8; F = np.zeros((H, W, 3), np.uint8); F[m] = pick(tex, O[m][:, 0] * size - .5, O[m][:, 1] * size - .5); f = flow(F, P, m, a, kopf not in (False, 'nein'))
    G, d = raster(uv[:, 0] * size, uv[:, 1] * size, np.zeros(len(uv)), np.concatenate([np.stack([X, Y, p[:, 1]], 1), n], 1), t, size, size); k = d < 1e8; x, y, z = G[k][:, :3].T; nrm = G[k][:, 3:]; nrm /= np.linalg.norm(nrm, axis=1, keepdims=True) + 1e-9
    zs = np.where(m, zb, 1e3).astype(np.float32); front = pick(cv2.erode(zs, np.ones((3, 3))), x - .5, y - .5)[:, 0]; u = pick(f, x - .5, y - .5); px, py = x + u[:, 0], y + u[:, 1]; edge = cv2.distanceTransform(a.astype(np.uint8), cv2.DIST_L2, 5); rim = cv2.distanceTransform((m & ~(cv2.morphologyEx(np.where(m, zb, 9).astype(np.float32), cv2.MORPH_GRADIENT, np.ones((3, 3))) > .05)).astype(np.uint8), cv2.DIST_L2, 5)
    w = ss(.22, .55, -nrm[:, 1]) * (z < front + .018) * ss(1.5, 6, pick(edge, px, py)[:, 0]) * ss(.5, 4, pick(rim, x, y)[:, 0]); old = tex[k].astype(float); new = pick(P, px - .5, py - .5).astype(float); T = lut(old, new, w * (w > .6)); far = use(T, old); c = far * (1 - w[:, None]) + new * w[:, None]
    R = tex.copy(); R[k] = np.clip(c, 0, 255); hole = (~k).astype(np.uint8); R = np.where(hole[..., None] > 0, cv2.dilate(np.where(hole[..., None] > 0, 0, R).astype(np.uint8), np.ones((9, 9))), R); swap(glb, out, cv2.imencode('.png', R)[1].tobytes())
    if preview: Q = np.zeros_like(F); Q[m] = pick(R, O[m][:, 0] * size - .5, O[m][:, 1] * size - .5); c = int((xs.min() + xs.max()) / 2); yy, xx = slice(y0, y0 + (y1 - y0) // 4), slice(c - 190, c + 190); cv2.imwrite(preview, np.vstack([np.hstack([v[yy, xx] for v in (P, F, Q)]), cv2.resize(np.hstack([v for v in (P, F, Q)]), None, fx=1140 / (3 * W), fy=1140 / (3 * W))]))
    return w
def swap(src, out, png):
    """GLB with another colour picture."""
    b = open(src, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); q = b[28 + n:]; k = j['textures'][j['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']; v = j['images'][k]['bufferView']; B = [png if i == v else q[V.get('byteOffset', 0):V.get('byteOffset', 0) + V['byteLength']] for i, V in enumerate(j['bufferViews'])]; o, off = b'', 0
    for V, x in zip(j['bufferViews'], B): V['byteOffset'], V['byteLength'] = len(o), len(x); o += x + b'\0' * (-len(x) % 4)
    j['images'][k]['mimeType'] = 'image/png'; j['buffers'][0]['byteLength'] = len(o); s = json.dumps(j).encode(); s += b' ' * (-len(s) % 4); open(out, 'wb').write(b'glTF' + struct.pack('<II', 2, 28 + len(s) + len(o)) + struct.pack('<I', len(s)) + b'JSON' + s + struct.pack('<I', len(o)) + b'BIN\0' + o)
if __name__ == '__main__': paint(*sys.argv[1:6])
