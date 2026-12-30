"""Flat things straight from the picture (wings): outline -> thin cushion with both sides, relief from the painting. Usage: python relief.py cut_out.png out.glb rootx rooty [camber]
Result: root at 0, the picture's width is 1, x outwards, z up, front = -y."""
import sys, json, struct, numpy as np, cv2
def relief(png, out, rx, ry, camber=.16, step=11, thick=.030, size=2048):
    im = cv2.imread(png, -1); a = (im[..., 3] > 0).astype(np.uint8); H, W = a.shape; s = size / W; ink = cv2.inpaint(im[..., :3], ((cv2.erode(a, np.ones((3, 3))) == 0) & (cv2.dilate(a, np.ones((31, 31))) > 0)).astype(np.uint8), 3, cv2.INPAINT_TELEA); ink[cv2.dilate(a, np.ones((31, 31))) == 0] = np.median(im[a > 0][:, :3], 0)
    d = cv2.distanceTransform(a, cv2.DIST_L2, 5) / W; gx, gy = np.arange(0, W, step), np.arange(0, H, step); cell = lambda i, j: a[min(j * step + step // 2, H - 1), min(i * step + step // 2, W - 1)]; idx = {}; P = []; T = []
    def v(i, j):
        if (i, j) not in idx: idx[i, j] = len(P); P.append((min(i * step, W - 1), min(j * step, H - 1)))
        return idx[i, j]
    Q = [(v(i, j), v(i + 1, j), v(i + 1, j + 1), v(i, j + 1)) for j in range(H // step) for i in range(W // step) if cell(i, j)]; P = np.array(P, float); n = len(P); E = {}
    for q in Q:
        for x, y in zip(q, q[1:] + q[:1]): E[x, y] = E.get((x, y), 0) + 1
    edge = [e for e in E if (e[1], e[0]) not in E]; rim = np.zeros(n, bool); rim[[i for e in edge for i in e]] = True
    c, _ = cv2.findContours(a, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); C = max(c, key=len)[:, 0].astype(float)      # the border follows the true outline
    for i in np.where(rim)[0]: k = np.argmin(((C - P[i]) ** 2).sum(1)); P[i] = C[k] if np.hypot(*(C[k] - P[i])) < 2.2 * step else P[i]
    t = np.where(rim, 0, thick * np.sqrt(np.clip(d[P[:, 1].astype(int), P[:, 0].astype(int)] / .09, 0, 1)) * (.35 + .65 * np.exp(-((P[:, 0] - rx) / W) / .45))); X = (P[:, 0] - rx) / W; Z = (ry - P[:, 1]) / W; Y = camber * (1.1 * X * X - .55 * X) + .10 * np.clip(-Z, 0, 1) ** 1.5
    f, b = np.stack([X, Y - t, Z], 1), np.stack([X, Y + t, Z], 1); V = np.concatenate([f, b]); uv = np.tile(np.stack([(P[:, 0] + .5) / W, (P[:, 1] + .5) * s / size], 1), (2, 1)); T = []
    for q in Q: T += [(q[0], q[2], q[1]), (q[0], q[3], q[2]), (q[0] + n, q[1] + n, q[2] + n), (q[0] + n, q[2] + n, q[3] + n)]
    for x, y in edge: T += [(x, y, y + n), (x, y + n, x + n)]
    T = np.array(T); N = np.zeros_like(V); fn = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); [np.add.at(N, T[:, k], fn) for k in range(3)]; assert N[:n][~rim][:, 1].mean() < 0; N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-12
    col = np.zeros((size, size, 3), np.uint8); m = np.zeros((size, size, 3), np.uint8); m[:] = (255, 128, 128); r = cv2.resize(ink, (size, int(round(H * s))), interpolation=cv2.INTER_CUBIC); g = cv2.cvtColor(r, cv2.COLOR_BGR2GRAY).astype(np.float32); g = cv2.GaussianBlur(g, (0, 0), 1.6) - cv2.GaussianBlur(g, (0, 0), 14); dx, dy = cv2.Sobel(g, cv2.CV_32F, 1, 0) / 60, cv2.Sobel(g, cv2.CV_32F, 0, 1) / 60; nz = 1 / np.sqrt(1 + dx ** 2 + dy ** 2); h = r.shape[0]; col[:h] = r; col[h:] = r[-1:]; m[:h] = np.clip(np.stack([nz, dy * nz, -dx * nz], -1) * 127 + 128, 0, 255)
    g_ = lambda q: np.stack([q[:, 0], q[:, 2], -q[:, 1]], 1).astype(np.float32); B = [g_(V).tobytes(), g_(N).tobytes(), uv.astype(np.float32).tobytes(), T.astype(np.uint32).tobytes(), cv2.imencode('.png', col)[1].tobytes(), cv2.imencode('.png', m)[1].tobytes()]; o, bv = b'', []
    for x in B: bv.append(dict(buffer=0, byteOffset=len(o), byteLength=len(x))); o += x + b'\0' * (-len(x) % 4)
    j = dict(asset=dict(version='2.0'), scene=0, scenes=[dict(nodes=[0])], nodes=[dict(mesh=0)], meshes=[dict(primitives=[dict(attributes=dict(POSITION=0, NORMAL=1, TEXCOORD_0=2), indices=3, material=0)])], accessors=[dict(bufferView=i, componentType=5126, count=len(V), type=k, **({'min': g_(V).min(0).tolist(), 'max': g_(V).max(0).tolist()} if i == 0 else {})) for i, k in enumerate(('VEC3', 'VEC3', 'VEC2'))] + [dict(bufferView=3, componentType=5125, count=T.size, type='SCALAR')], bufferViews=bv, buffers=[dict(byteLength=len(o))], images=[dict(bufferView=4, mimeType='image/png'), dict(bufferView=5, mimeType='image/png')], textures=[dict(source=0), dict(source=1)], materials=[dict(pbrMetallicRoughness=dict(baseColorTexture=dict(index=0), metallicFactor=0, roughnessFactor=.8), normalTexture=dict(index=1))])
    s_ = json.dumps(j).encode(); s_ += b' ' * (-len(s_) % 4); open(out, 'wb').write(b'glTF' + struct.pack('<II', 2, 28 + len(s_) + len(o)) + struct.pack('<I', len(s_)) + b'JSON' + s_ + struct.pack('<I', len(o)) + b'BIN\0' + o); print(len(V), len(T))
if __name__ == '__main__': relief(sys.argv[1], sys.argv[2], *map(float, sys.argv[3:]))
