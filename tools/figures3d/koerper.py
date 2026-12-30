"""Bodies from pictures: a coloured TRELLIS.2 model in A-pose (one single mesh) gets joints, soft weights and the pose of the figure.
Front = -y, z up, metres. Names of the bones as in src/battle/rig.js."""
import json, struct, numpy as np
BONES = ['hip', 'chest', 'head'] + [n + s for s in 'RL' for n in ('leg', 'knee', 'ankle', 'shoulder', 'elbow', 'wrist')]
B = {n: i for i, n in enumerate(BONES)}
unit = lambda v: np.asarray(v, float) / (np.linalg.norm(v) + 1e-12)
step = lambda a, b, x: (lambda k: k * k * (3 - 2 * k))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))

def read(path):
    """GLB with one mesh -> points, normals, uv, triangles, pictures (bytes)."""
    b = open(path, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); q = b[28 + n:]; V = j['bufferViews']; T = {5126: np.float32, 5125: np.uint32, 5123: np.uint16}
    def acc(i): a = j['accessors'][i]; v = V[a['bufferView']]; k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]; return np.frombuffer(q, T[a['componentType']], a['count'] * k, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k).copy()
    P = j['meshes'][0]['primitives'][0]; A = P['attributes']; z = lambda p: np.stack([p[:, 0], -p[:, 2], p[:, 1]], 1).astype(float); img = [q[V[i['bufferView']]['byteOffset']:][:V[i['bufferView']]['byteLength']] for i in j['images']]; m = j['materials'][P.get('material', 0)]; tex = lambda t: img[j['textures'][t['index']]['source']]
    return z(acc(A['POSITION'])), z(acc(A['NORMAL'])), acc(A['TEXCOORD_0']), acc(P['indices']).reshape(-1, 3).astype(np.int64), dict(farbe=tex(m['pbrMetallicRoughness']['baseColorTexture']), normal=tex(m['normalTexture']))
def weld(p): _, first, inv = np.unique(np.round(p, 5), axis=0, return_index=True, return_inverse=True); return first, inv.ravel()

def joints(p, **o):
    """Joints of an A-pose, read from the outline; o overrides single values: hals, huefte, knie, knoechel (share of the height), bein (half stance, metres), hand (share of the arm that is hand: .19 open, .14 fist)."""
    J = {}; H = p[:, 2].max(); m = H / 1.88; body = np.abs(p[:, 0]) < .30 * m; zs = np.arange(.70, .90, .004) * H; wide = [np.ptp(p[(np.abs(p[:, 2] - z) < .008) & body, 0]) for z in zs]; neck = o['hals'] * H if 'hals' in o else zs[int(np.argmin(np.convolve(np.pad(wide, 2, 'edge'), np.ones(5) / 5, 'valid')))] - .012 * m
    for s, x in (('R', -1), ('L', 1)):
        q = p * (x, 1, 1); z = neck - .115 * m; k = np.abs(q[:, 2] - z) < .012; w = np.percentile(q[k, 0], 99); S = np.array([w - .070 * m, np.median(q[k & (q[:, 0] > w - .14 * m), 1]), z]); far = (q[:, 0] > .6 * q[:, 0].max()) & (q[:, 2] > .30 * H); l = np.linalg.norm(q - S, axis=1) * far; tip = q[l > np.percentile(l[far], 98)].mean(0); d = unit(tip - S); L = np.linalg.norm(tip - S)
        def mid(u, c):      # middle of the arm at a share of its length
            for _ in range(3): k = (np.abs((q - S) @ d - u * L) < .015) & (np.linalg.norm(q - c, axis=1) < .11 * m); r = q[k]; c = (r.min(0) + r.max(0)) / 2 if len(r) > 6 else c
            return c
        h = o.get('hand', .19); E = mid(.44 * (1 - h) / .81, S + d * L * .44); W = mid(1 - h, S + d * L * (1 - h)); G = mid(1 - h * .45, S + d * L * (1 - h * .45))
        for n, v in (('shoulder', S), ('elbow', E), ('wrist', W), ('hand', G)): J[n + s] = v * (x, 1, 1)
    low = p[p[:, 2] < .10 * H]; zk, zn, zh = o.get('knoechel', .055) * H, o.get('knie', .275) * H, o.get('huefte', .50) * H
    for s, x in (('R', -1), ('L', 1)):
        f = low[low[:, 0] * x > .01]; cx = o.get('bein', np.median(f[:, 0] * x)); back = np.percentile(f[:, 1], 90); hx = min(.105, cx); J['ankle' + s] = np.array([cx * x, back - .055, zk]); k = np.abs(p[:, 2] - zn) < .02; k &= (p[:, 0] * x > .02) & (p[:, 0] * x < 2.2 * cx); ky = p[k, 1].mean() if k.any() else back - .06
        J['leg' + s] = np.array([hx * x, (ky + back - .055) / 2, zh]); J['knee' + s] = np.array([(cx * .62 + hx * .38) * x, ky - .01, zn])
    J['hip'] = np.array([0, J['legR'][1], zh + .02]); J['chest'] = np.array([0, J['legR'][1], zh + .15]); r = p[(np.abs(p[:, 2] - neck) < .02) & (np.abs(p[:, 0]) < .12)]; J['neck'] = np.array([r[:, 0].mean(), r[:, 1].mean(), neck]); J['head'] = J['neck'] + (0, -.01, .10); return J

def weights(p, tri, J, saum=.0, arm_r=.13):
    """Share of every bone for every point. saum: height of the hem; below it every leg moves alone. Between the clear regions the shares spread over the surface."""
    first, inv = weld(p); q = p[first]; n = len(q); W = np.zeros((n, len(BONES))); fix = np.zeros(n, bool); hip = J['hip'][2]; z = q[:, 2]
    def chain(names, half):      # shares along a limb, soft at the joints
        P = [J[a] for a in names]; D = [unit(b - a) for a, b in zip(P, P[1:])]; w = np.zeros((n, len(P))); w[:, 0] = 1
        for i in range(1, len(P)): d = unit(D[i - 1] + (D[i] if i < len(D) else D[i - 1])); k = step(-half[i], half[i], (q - P[i]) @ d); w[:, i] = w[:, i - 1] * k; w[:, i - 1] *= 1 - k
        return w
    up = step(hip + .06, hip + .26, z); leg = step(hip + .03, hip - .16, z); left = step(-.05, .05, q[:, 0]); cloth = step(saum - .015, saum + .035, z) if saum else np.zeros(n); share = leg * (1 - .28 * cloth); soft = np.where(cloth > .5, step(-.09, .09, q[:, 0]), left)
    W[:, B['chest']] = up; W[:, B['hip']] = (1 - up) * (1 - share)
    for s, k in (('R', 1 - soft), ('L', soft)):
        c = chain(['leg' + s, 'knee' + s, 'ankle' + s], (0, .055, .035)); c[:, 0] += cloth * (c[:, 1] + c[:, 2]); c[:, 1:] *= 1 - cloth[:, None]
        for i, m in enumerate(('leg', 'knee', 'ankle')): W[:, B[m + s]] = (1 - up) * share * k * c[:, i]
    h = step(J['neck'][2] - .035, J['neck'][2] + .035, z - .25 * (q[:, 1] - J['neck'][1])) * (np.abs(q[:, 0]) < .8 * abs(J['shoulderR'][0]) + .1); W *= (1 - h)[:, None]; W[:, B['head']] += h; fix[:] = True
    for s, x in (('R', -1), ('L', 1)):
        S, E, w_ = J['shoulder' + s], J['elbow' + s], J['wrist' + s]; d = unit(w_ - S); t = (q - S) @ d; rad = np.linalg.norm(q - S - t[:, None] * d, axis=1); L = np.linalg.norm(w_ - S); inside = (rad < arm_r) & (t > .5 * L) | (rad < arm_r * .8) & (t > .30 * L); c = chain(['shoulder' + s, 'elbow' + s, 'wrist' + s], (0, .05, .030)); W[inside] = 0
        for i, m in enumerate(('shoulder', 'elbow', 'wrist')): W[inside, B[m + s]] = c[inside, i]
        free = ~inside & (rad < arm_r * 1.25) & (t > -.05) & (h < .5) & (q[:, 0] * x > .55 * abs(S[0])); fix[free] = False
    e = inv[tri]; e = np.concatenate([e[:, [0, 1]], e[:, [1, 2]], e[:, [2, 0]]]); e = np.unique(np.sort(e, 1), axis=0); e = e[e[:, 0] != e[:, 1]]; e = np.concatenate([e, e[:, ::-1]]); deg = np.bincount(e[:, 0], minlength=n); fix |= deg == 0
    def mean(W, E, m): return np.stack([np.bincount(E[:, 0], W[E[:, 1], c], n) for c in range(W.shape[1])], 1) / np.maximum(m, 1)[:, None]
    fr = ~fix; E = e[fr[e[:, 0]]]; use = np.where(W.any(0))[0]
    for _ in range(700): W[np.ix_(fr, use)] = mean(W[:, use], E, deg)[fr]      # the shares spread like heat
    for _ in range(3): W = .5 * W + .5 * np.where(deg[:, None] > 0, mean(W, e, deg), W)      # no hard borders
    W = np.maximum(W, 0); o = np.argsort(-W, 1)[:, :4]; K = np.take_along_axis(W, o, 1); K /= K.sum(1, keepdims=True); return o[inv].astype(np.uint8), K[inv].astype(np.float32)

def rot(ax, ay=0, az=0):
    """Rotation matrix from degrees about x, then y, then z."""
    a, b, c = np.radians([ax, ay, az]); X = np.array([[1, 0, 0], [0, np.cos(a), -np.sin(a)], [0, np.sin(a), np.cos(a)]]); Y = np.array([[np.cos(b), 0, np.sin(b)], [0, 1, 0], [-np.sin(b), 0, np.cos(b)]])
    Z = np.array([[np.cos(c), -np.sin(c), 0], [np.sin(c), np.cos(c), 0], [0, 0, 1]]); return (Z @ Y @ X).astype(np.float32)
def ik(a, b, l1, l2, pole):
    """Middle joint between a and b; b is pulled in if it is out of reach."""
    a, b, pole = (np.asarray(x, float) for x in (a, b, pole)); d = b - a; L = np.linalg.norm(d); u = d / L
    if L > (l1 + l2) * .995: b = a + u * (l1 + l2) * .995; L = (l1 + l2) * .995
    x = (l1 ** 2 - l2 ** 2 + L ** 2) / (2 * L); p = pole - u * (pole @ u); p /= np.linalg.norm(p) + 1e-9; return a + u * x + p * np.sqrt(max(0, l1 ** 2 - x ** 2)), b
def rot_to(a, b):
    a, b = unit(a), unit(b); v = np.cross(a, b); c = a @ b; K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + K + K @ K / (1 + c + 1e-9)
def frame2(z, x): z = unit(z); x = unit(np.asarray(x, float) - z * (np.asarray(x) @ z)); return np.stack([x, np.cross(z, x), z], 1)
def around(ax, a): ax = unit(ax); K = np.array([[0, -ax[2], ax[1]], [ax[2], 0, -ax[0]], [-ax[1], ax[0], 0]]); return np.eye(3) + np.sin(a) * K + (1 - np.cos(a)) * K @ K

def pose(J, hands=(None, None), poles=((-.6, .5, -.4), (.6, .5, -.4)), chest=(0, 0, 0), head=(0, 0, 0), feet=(None, None), grip=None):
    """Turns per bone (matrix, origin, new origin) that bring the A-pose into the figure's stance. hands: dict(at=grip point, axis=direction of the shaft) or dict(at=, dir=, palm=); None: hangs beside the body."""
    R, P = {}, {}; R['hip'] = np.eye(3); P['hip'] = J['hip'].copy(); C = rot(*chest).astype(float); R['chest'] = C; P['chest'] = J['chest'].copy(); up = lambda v: P['chest'] + C @ (v - J['chest']); R['head'] = C @ rot(*head).astype(float); P['head'] = up(J['neck'])
    for i, s in enumerate('RL'):
        x = (-1, 1)[i]; S = up(J['shoulder' + s]); a, b, h = (np.linalg.norm(J[m + s] - J[k + s]) for m, k in (('elbow', 'shoulder'), ('wrist', 'elbow'), ('hand', 'wrist'))); du, df, dh = (unit(J[m + s] - J[k + s]) for m, k in (('elbow', 'shoulder'), ('wrist', 'elbow'), ('hand', 'wrist'))); g0 = np.array([0, -1., 0]); q = hands[i] or dict(at=S + np.array([x * .10, -.07, -(a + b) * .985 - h]), dir=(x * .05, -.12, -1), palm=(-x, .15, 0))
        if 'axis' in q:
            ax = unit(q['axis']); W = np.asarray(q['at'], float)
            for _ in range(6): E, w = ik(S, W, a, b, poles[i]); f = unit(w - E); f = unit(f - ax * (f @ ax) * .75); W = np.asarray(q['at'], float) - f * h      # the fist stands across the shaft
            E, w = ik(S, W, a, b, poles[i]); f = unit(np.asarray(q['at'], float) - w); Rw = frame2(f, ax) @ frame2(dh, g0).T
        else: f = unit(q['dir']); W = np.asarray(q['at'], float) - f * h * .5; E, w = ik(S, W, a, b, poles[i]); Rw = frame2(f, np.cross(np.asarray(q['palm'], float), f) * x) @ frame2(dh, g0).T
        Ru = rot_to(du, E - S); Rf = rot_to(Ru @ df, w - E) @ Ru; f1 = unit(w - E); u, v = (Rf @ g0), (Rw @ g0); u, v = u - f1 * (u @ f1), v - f1 * (v @ f1); tw = np.arctan2(np.cross(u, v) @ f1, u @ v); Rf = around(f1, tw * .55) @ Rf; Ru = around(unit(E - S), tw * .18) @ Ru      # half of the turn of the hand comes from the forearm
        for n, r, o in (('shoulder', Ru, S), ('elbow', Rf, E), ('wrist', Rw, w)): R[n + s], P[n + s] = r, o
        ft = feet[i]; A, K, F = J['leg' + s], J['knee' + s], J['ankle' + s]; T = F if ft is None else np.array([ft[0], F[1] + ft[1], F[2]]); kn, an = ik(A, T, np.linalg.norm(K - A), np.linalg.norm(F - K), (x * .15, -1, 0)); turn = rot(0, 0, 0 if ft is None else ft[2]).astype(float)
        for n, r, o in (('leg', rot_to(K - A, kn - A), A), ('knee', rot_to(F - K, an - kn), kn), ('ankle', turn, an)): R[n + s], P[n + s] = r, o
    O = {n: J['neck'] if n == 'head' else J[n] for n in BONES}; return {n: (R[n], O[n], P[n]) for n in BONES}
def bend(p, nrm, idx, w, T):
    P, N = np.zeros_like(p), np.zeros_like(p)
    for k in range(4):
        for b in np.unique(idx[:, k]): m = idx[:, k] == b; R, o, n = T[BONES[b]]; P[m] += w[m, k:k + 1] * ((p[m] - o) @ R.T + n); N[m] += w[m, k:k + 1] * (nrm[m] @ R.T)
    return P, N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-9)
def posed(J, T):
    """Joints after posing, for the game (hands: middle of the fist)."""
    out = {n: T[n][2].copy() for n in BONES}; out['head'] = T['head'][2] + T['head'][0] @ (J['head'] - J['neck'])
    for s in 'RL': R, o, n = T['wrist' + s]; out['hand' + s] = n + R @ (J['hand' + s] - o)
    return out

def koerper(f, path, H=1.88, hands=(None, None), poles=((-.6, .5, -.4), (.6, .5, -.4)), chest=(0, 0, 0), head=(0, 0, 0), feet=(None, None), saum=0., tris=11., **o):
    """Puts the body of a picture model into figure f; returns the joints of the pose (handR = middle of the fist). H: height with hat and hair."""
    p, n, uv, t, img = read(path); p[:, 2] -= p[:, 2].min(); p *= H / p[:, 2].max(); p[:, 0] -= np.median(p[:, 0]); J = joints(p, **o); m = (J['ankleR'][1] + J['ankleL'][1]) / 2 - .03; p[:, 1] -= m
    for k, v in J.items(): v[1] -= m
    idx, w = weights(p, t, J, saum); T = pose(J, hands, poles, chest, head, feet); q, _ = bend(p, n, idx, w, T); down = q[:, 2].min(); T = {k: (R, a, b - (0, 0, down)) for k, (R, a, b) in T.items()}; f.leib = dict(p=p, n=n, uv=uv, t=t, img=img, idx=idx, w=w, T=T, tris=tris); f.J = posed(J, T); return f.J

def beilage(f, name, path, R, k, t, tris=3.):
    """Adds a stiff thing with its own picture (wing, painted shield) as part of the figure. R may mirror."""
    p, n, uv, q, img = read(path); R = np.asarray(R, float); p, n = (p * k) @ R.T + np.asarray(t, float), n @ R.T; q = q[:, ::-1] if np.linalg.det(R) < 0 else q
    if not hasattr(f, 'beilagen'): f.beilagen = []
    f.beilagen.append(dict(name=name, p=p, n=n, uv=uv, t=q, img=img, tris=tris))
