"""Bodies from pictures: a coloured TRELLIS.2 model in A-pose (one single mesh) gets joints, soft weights and the pose of the figure.
Front = -y, z up, metres. Names of the bones as in src/battle/rig.js."""
import json, os, struct, numpy as np
BONES = ['hip', 'chest', 'head'] + [n + s for s in 'RL' for n in ('leg', 'knee', 'ankle', 'shoulder', 'elbow', 'wrist')]
MEN = list(BONES); BONES += ['body', 'neck', 'tail'] + [n + s for s in 'RL' for n in ('fore', 'foreKnee', 'hind', 'hindKnee', 'wing')]      # the second half: animals and wings, never posed
B = {n: i for i, n in enumerate(BONES)}
unit = lambda v: np.asarray(v, float) / (np.linalg.norm(v) + 1e-12)
step = lambda a, b, x: (lambda k: k * k * (3 - 2 * k))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))

UM = ('kleriker', 'rusalka')      # TRELLIS.2 built these the wrong way round
def read(path):
    """GLB with one mesh -> points, normals, uv, triangles, pictures (bytes)."""
    b = open(path, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); q = b[28 + n:]; V = j['bufferViews']; T = {5126: np.float32, 5125: np.uint32, 5123: np.uint16}
    def acc(i): a = j['accessors'][i]; v = V[a['bufferView']]; k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]; return np.frombuffer(q, T[a['componentType']], a['count'] * k, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k).copy()
    P = j['meshes'][0]['primitives'][0]; A = P['attributes']; t_ = -1. if os.path.basename(path).startswith(UM) else 1.; z = lambda p: np.stack([p[:, 0] * t_, -p[:, 2] * t_, p[:, 1]], 1).astype(float); img = [q[V[i['bufferView']]['byteOffset']:][:V[i['bufferView']]['byteLength']] for i in j['images']]; m = j['materials'][P.get('material', 0)]; tex = lambda t: img[j['textures'][t['index']]['source']]
    return z(acc(A['POSITION'])), z(acc(A['NORMAL'])), acc(A['TEXCOORD_0']), acc(P['indices']).reshape(-1, 3).astype(np.int64), dict(farbe=tex(m['pbrMetallicRoughness']['baseColorTexture']), normal=tex(m['normalTexture']))
def weld(p): _, first, inv = np.unique(np.round(p, 5), axis=0, return_index=True, return_inverse=True); return first, inv.ravel()

def reach(p, tri, src, stop):
    """Way over the surface from the points src (Dijkstra), up to stop."""
    import heapq
    e = np.concatenate([tri[:, [0, 1]], tri[:, [1, 2]], tri[:, [2, 0]]]); e = np.concatenate([e, e[:, ::-1]]); e = e[np.argsort(e[:, 0])]; l = np.linalg.norm(p[e[:, 0]] - p[e[:, 1]], axis=1).tolist(); at = np.searchsorted(e[:, 0], np.arange(len(p) + 1)).tolist(); to = e[:, 1].tolist(); D = [1e9] * len(p); H = [(0., int(i)) for i in src]
    for _, i in H: D[i] = 0.
    heapq.heapify(H)
    while H:
        d, i = heapq.heappop(H)
        if d > D[i] or d > stop: continue
        for k in range(at[i], at[i + 1]):
            v = d + l[k]; j = to[k]
            if v < D[j]: D[j] = v; heapq.heappush(H, (v, j))
    return np.array(D)
def limb(q, tri, tip, S, h, m):
    """Middle line of an arm from the finger tips up: rings of equal way over the surface. Returns elbow, wrist, fist and the way; for bent arms the elbow is the corner."""
    D = reach(q, tri, np.argsort(np.linalg.norm(q - tip, axis=1))[:4], 99.); w = np.arange(.03, 1.0, .02) * m; C = []; c = tip
    for x in w:
        k = (np.abs(D - x) < .012 * m) & (np.linalg.norm(q - c, axis=1) < .16 * m)
        if k.sum() < 5: break
        n = (q[k].min(0) + q[k].max(0)) / 2; c = n if np.linalg.norm(n - c) < .09 * m else c + (n - c) * .3; C.append(c)
        if np.linalg.norm(c - S) < .05 * m: break
    C = np.array([tip, *C]); C[1:-1] = (C[:-2] + 2 * C[1:-1] + C[2:]) / 4; C = C[:max(3, int(np.argmin(np.linalg.norm(C - S, axis=1))) + 1)]; C = np.concatenate([C, [S]]); a = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]); L = a[-1]; P = lambda x: np.array([np.interp(x * L, a, C[:, i]) for i in range(3)]); W, G = P(h), P(h * .45); e0 = 1 - .44 * (1 - h) / .81
    u = unit(S - W); x = np.linspace(e0 - .13, e0 + .11, 13); E = np.array([P(v) for v in x]); off = np.linalg.norm((E - W) - ((E - W) @ u)[:, None] * u, axis=1); return (E[int(np.argmax(off))] if off.max() > .07 * m else P(e0)), W, G, D
def whole(p, t, least=250):
    """Without loose crumbs: only pieces of at least so many triangles."""
    _, inv = weld(p); q = inv[t]; g = np.arange(inv.max() + 1)
    while True:
        m = g[q].min(1); h = g.copy(); [np.minimum.at(h, q[:, i], m) for i in range(3)]; h = h[h]
        if (h == g).all(): break
        g = h
    c = g[q[:, 0]]; return t[np.bincount(c)[c] >= least]
def joints(p, tri=None, **o):
    """Joints of an A-pose, read from the outline; o overrides single values: hals, huefte, knie, knoechel (share of the height), bein (half stance, metres), hand (share of the arm that is hand: .19 open, .14 fist)."""
    J = {}; H = p[:, 2].max(); m = H / 1.88; own = o.get('punkte', {})      # punkte: joints read from the picture, name -> (x, height) in metres
    def at(a):
        x, z = own[a]; r = .02
        while True:
            k = np.hypot(p[:, 0] - x, p[:, 2] - z) < r
            if k.sum() > 5: return np.array([x, (p[k, 1].min() + p[k, 1].max()) / 2, z])
            r *= 1.4
    body = np.abs(p[:, 0]) < .30 * m; zs = np.arange(.70, .90, .004) * H; wide = [np.ptp(p[(np.abs(p[:, 2] - z) < .008) & body, 0]) for z in zs]; neck = own['neck'][1] if 'neck' in own else o['hals'] * H if 'hals' in o else zs[int(np.argmin(np.convolve(np.pad(wide, 2, 'edge'), np.ones(5) / 5, 'valid')))] - .012 * m
    for s, x in (('R', -1), ('L', 1)):
        q = p * (x, 1, 1); z = neck - .115 * m; k = np.abs(q[:, 2] - z) < .012; w = np.percentile(q[k, 0], 99); S = np.array([w - .070 * m, np.median(q[k & (q[:, 0] > w - .14 * m), 1]), z]); S = at('shoulder' + s) * (x, 1, 1) if 'shoulder' + s in own else S; far = (q[:, 0] > .6 * q[:, 0].max()) & (q[:, 2] > .30 * H); l = np.linalg.norm(q - S, axis=1) * far; tip = q[l > np.percentile(l[far], 98)].mean(0); d = unit(tip - S); L = np.linalg.norm(tip - S)
        def mid(u, c):      # middle of the arm at a share of its length
            for _ in range(3): k = (np.abs((q - S) @ d - u * L) < .015) & (np.linalg.norm(q - c, axis=1) < .11 * m); r = q[k]; c = (r.min(0) + r.max(0)) / 2 if len(r) > 6 else c
            return c
        h = o.get('hand', .19); E = mid(.44 * (1 - h) / .81, S + d * L * .44); W = mid(1 - h, S + d * L * (1 - h)); G = mid(1 - h * .45, S + d * L * (1 - h * .45))
        if tri is not None and np.linalg.norm(tip - S) < 1.2 * m: E, W, G, D = limb(q, tri, tip, S, h, m); J['weg' + s] = D
        E, W, G = (at(a + s) * (x, 1, 1) if a + s in own else v for a, v in (('elbow', E), ('wrist', W), ('hand', G)))
        for n, v in (('shoulder', S), ('elbow', E), ('wrist', W), ('hand', G)): J[n + s] = v * (x, 1, 1)
    low = p[p[:, 2] < .10 * H]; zk, zn, zh = o.get('knoechel', .055) * H, o.get('knie', .275) * H, o.get('huefte', .50) * H
    for s, x in (('R', -1), ('L', 1)):
        f = low[low[:, 0] * x > .01]; cx = o.get('bein', np.median(f[:, 0] * x)); back = np.percentile(f[:, 1], 90); hx = min(.105, cx); J['ankle' + s] = np.array([cx * x, back - .055, zk]); k = np.abs(p[:, 2] - zn) < .02; k &= (p[:, 0] * x > .02) & (p[:, 0] * x < 2.2 * cx); ky = p[k, 1].mean() if k.any() else back - .06
        J['leg' + s] = np.array([hx * x, (ky + back - .055) / 2, zh]); J['knee' + s] = np.array([(cx * .62 + hx * .38) * x, ky - .01, zn])
    J['hip'] = np.array([0, J['legR'][1], zh + .02]); J['chest'] = np.array([0, J['legR'][1], zh + .15]); r = p[(np.abs(p[:, 2] - neck) < .02) & (np.abs(p[:, 0]) < .12)]; J['neck'] = np.array([r[:, 0].mean(), r[:, 1].mean(), neck]); J.update({a: at(a) for a in own if a[:-1] in ('leg', 'knee', 'ankle') or a == 'neck'}); J['head'] = J['neck'] + (0, -.01, .10); return J

def weights(p, tri, J, saum=.0, arm_r=.13, beine=True, nrm=None, frei=()):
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
    if not beine: W[:] = 0; W[:, B['chest']] = up; W[:, B['hip']] = 1 - up      # no legs: everything below hangs on the hip
    h = step(J['neck'][2] - .035, J['neck'][2] + .035, z - .25 * (q[:, 1] - J['neck'][1])) * (np.abs(q[:, 0]) < .8 * abs(J['shoulderR'][0]) + .1); W *= (1 - h)[:, None]; W[:, B['head']] += h; fix[:] = True
    for s, x in (('R', -1), ('L', 1)):
        S, E, w_ = J['shoulder' + s], J['elbow' + s], J['wrist' + s]; h_ = w_ + unit(J['hand' + s] - w_) * .30; L = np.linalg.norm(E - S) + np.linalg.norm(w_ - E); rad, t, ax = np.full(n, 9.), np.zeros(n), np.zeros((n, 3)); o_ = 0
        for a, b in ((S, E), (E, w_), (w_, h_)):      # distance to the bent middle line of the arm
            d = b - a; l = np.linalg.norm(d); u = np.clip((q - a) @ d / l ** 2, 0, 1); x_ = a + u[:, None] * d; r = np.linalg.norm(q - x_, axis=1); k = r < rad; rad[k] = r[k]; t[k] = o_ + u[k] * l; ax[k] = x_[k]; o_ += l
        inside = (rad < arm_r) & (t > .5 * L) | (rad < arm_r * .8) & (t > .30 * L)
        for x0, x1, z0, z1 in frei: inside &= ~((q[:, 0] > x0) & (q[:, 0] < x1) & (z > z0) & (z < z1))      # coat beside the hand, read from the picture
        if nrm is not None and 'weg' + s in J: far = J['weg' + s][first]; far = np.where(far > 1e8, 0, far - (L + .10 - t)); out = np.where(inside & ((far > .50) & (rad > .065) & (((ax - q) * nrm[first]).sum(1) > 0) | (far > .85)))[0]; arm = q[inside & (far <= .50)]; inside[[i for i in out if len(arm) and ((arm - q[i]) ** 2).sum(1).min() > .035 ** 2]] = False      # the coat beside the arm looks at the arm and lies far away over the surface; the inner wall of the arm itself stays
        c = chain(['shoulder' + s, 'elbow' + s, 'wrist' + s], (0, .05, .030)); W[inside] = 0
        for i, m in enumerate(('shoulder', 'elbow', 'wrist')): W[inside, B[m + s]] = c[inside, i]
        free = ~inside & (rad < arm_r * 1.25) & (t > .02) & (h < .5) & (q[:, 0] * x > .55 * abs(S[0])); fix[free] = False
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

def pose(J, hands=(None, None), poles=((-.6, .5, -.4), (.6, .5, -.4)), chest=(0, 0, 0), head=(0, 0, 0), feet=(None, None), grip=None, sitz=None):
    """Turns per bone (matrix, origin, new origin) that bring the A-pose into the figure's stance. hands: dict(at=grip point, axis=direction of the shaft) or dict(at=, dir=, palm=); None: hangs beside the body."""
    shift = np.zeros(3) if sitz is None else np.asarray(sitz, float) - J['hip']; R, P = {}, {}; R['hip'] = np.eye(3); P['hip'] = J['hip'] + shift; C = rot(*chest).astype(float); R['chest'] = C; P['chest'] = J['chest'] + shift; up = lambda v: P['chest'] + C @ (v - J['chest']); R['head'] = C @ rot(*head).astype(float); P['head'] = up(J['neck'])
    for i, s in enumerate('RL'):
        x = (-1, 1)[i]; S = up(J['shoulder' + s]); a, b, h = (np.linalg.norm(J[m + s] - J[k + s]) for m, k in (('elbow', 'shoulder'), ('wrist', 'elbow'), ('hand', 'wrist'))); du, df, dh = (unit(J[m + s] - J[k + s]) for m, k in (('elbow', 'shoulder'), ('wrist', 'elbow'), ('hand', 'wrist'))); g0 = np.array([0, -1., 0]); q = hands[i] or dict(at=S + np.array([x * .10, -.07, -(a + b) * .985 - h]), dir=(x * .05, -.12, -1), palm=(-x, .15, 0))
        if 'axis' in q:
            ax = unit(q['axis']); W = np.asarray(q['at'], float)
            for _ in range(6): E, w = ik(S, W, a, b, poles[i]); f = unit(w - E); f = unit(f - ax * (f @ ax) * .75); W = np.asarray(q['at'], float) - f * h      # the fist stands across the shaft
            E, w = ik(S, W, a, b, poles[i]); f = unit(np.asarray(q['at'], float) - w); up_ = rot_to(du, E - S); lo = rot_to(up_ @ df, w - E) @ up_ @ g0; ax = ax if lo @ ax >= 0 or q.get('fest') else -ax; Rw = frame2(f, ax) @ frame2(dh, g0).T      # the fist takes the shaft from the side that turns the arm less
        else: f = unit(q['dir']); W = np.asarray(q['at'], float) - f * h * .5; E, w = ik(S, W, a, b, poles[i]); Rw = frame2(f, np.cross(np.asarray(q['palm'], float), f) * x) @ frame2(dh, g0).T
        Ru = rot_to(du, E - S); Rf = rot_to(Ru @ df, w - E) @ Ru; f1 = unit(w - E); u, v = (Rf @ g0), (Rw @ g0); u, v = u - f1 * (u @ f1), v - f1 * (v @ f1); tw = np.arctan2(np.cross(u, v) @ f1, u @ v); Rf = around(f1, tw * .55) @ Rf; Ru = around(unit(E - S), tw * .18) @ Ru      # half of the turn of the hand comes from the forearm
        for n, r, o in (('shoulder', Ru, S), ('elbow', Rf, E), ('wrist', Rw, w)): R[n + s], P[n + s] = r, o
        ft = feet[i]; A, K, F = J['leg' + s], J['knee' + s], J['ankle' + s]; T = F if ft is None else np.array([ft[0], F[1] + ft[1], F[2]]) if sitz is None else np.array([ft[0], ft[1], ft[3]]); kn, an = ik(A + shift, T, np.linalg.norm(K - A), np.linalg.norm(F - K), (x * .15, -1, 0) if sitz is None else (x * 1., -.7, .2)); turn = rot(0, 0, 0 if ft is None else ft[2]).astype(float)
        for n, r, o in (('leg', rot_to(K - A, kn - A - shift), A + shift), ('knee', rot_to(F - K, an - kn), kn), ('ankle', turn, an)): R[n + s], P[n + s] = r, o
    O = {n: J['neck'] if n == 'head' else J[n] for n in MEN}; return {n: (R[n], O[n], P[n]) for n in MEN}
def bend(p, nrm, idx, w, T):
    P, N = np.zeros_like(p), np.zeros_like(p)
    for k in range(4):
        for b in np.unique(idx[:, k]): m = idx[:, k] == b; R, o, n = T[BONES[b]]; P[m] += w[m, k:k + 1] * ((p[m] - o) @ R.T + n); N[m] += w[m, k:k + 1] * (nrm[m] @ R.T)
    return P, N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-9)
def posed(J, T):
    """Joints after posing, for the game (hands: middle of the fist)."""
    out = {n: T[n][2].copy() for n in MEN}; out['head'] = T['head'][2] + T['head'][0] @ (J['head'] - J['neck'])
    for s in 'RL': R, o, n = T['wrist' + s]; out['hand' + s] = n + R @ (J['hand' + s] - o)
    return out

def koerper(f, path, H=1.88, hands=(None, None), poles=((-.6, .5, -.4), (.6, .5, -.4)), chest=(0, 0, 0), head=(0, 0, 0), feet=(None, None), saum=0., tris=11., beine=True, arm_r=.13, sitz=None, dreh=0., frei=(), **o):
    """Puts the body of a picture model into figure f; returns the joints of the pose (handR = middle of the fist). H: height with hat and hair. sitz: place of the hip of a rider."""
    p, n, uv, t, img = read(path); Z = rot(0, 0, dreh).astype(float); p, n = p @ Z.T, n @ Z.T; p[:, 2] -= p[:, 2].min(); p *= H / p[:, 2].max(); p[:, 0] -= np.median(p[:, 0]); first, inv = weld(p); q_ = p[first]; J = joints(q_, inv[t], **o); J.update({k: v[inv.ravel()] for k, v in J.items() if k.startswith('weg')}); m = (J['ankleR'][1] + J['ankleL'][1]) / 2 - .03; p[:, 1] -= m
    for k, v in J.items():
        if v.shape == (3,): v[1] -= m
    idx, w = weights(p, t, J, saum, arm_r, beine, n, frei); T = pose(J, hands, poles, chest, head, feet, sitz=sitz)
    q, _ = bend(p, n, idx, w, T); n_ = len(t); l0, l1 = (np.max([np.linalg.norm(v[t[:, i]] - v[t[:, (i + 1) % 3]], axis=1) for i in range(3)], 0) for v in (p, q)); t = t[~((l1 > .07) & (l1 > 3.5 * l0))]      # a finger that touched the coat in the picture: the threads between them are cut
    if len(t) < n_: t = whole(p, t)
    if sitz is None: down = q[:, 2].min(); T = {k: (R, a, b - (0, 0, down)) for k, (R, a, b) in T.items()}
    f.beilagen = getattr(f, 'beilagen', []) + [dict(name='Koerper', p=p, n=n, uv=uv, t=t, img=img, idx=idx, w=w, T=T, tris=tris)]; f.J = {**getattr(f, 'J', {}), **posed(J, T)}; return f.J

def tier(f, path, H, name='Leib', links=True, tris=9., **o):
    """Animal from a side view (head to the left in the picture). H: height at the highest point. o: joints as shares of length (0 = nose, 1 = tail) and height, see STAND."""
    p, n, uv, t, img = read(path); turn = np.eye(3) if np.ptp(p[:, 1]) > np.ptp(p[:, 0]) else np.array([[0, -1., 0], [1., 0, 0], [0, 0, 1.]]); p, n = p @ turn.T, n @ turn.T; p[:, 2] -= p[:, 2].min(); k = H / p[:, 2].max(); p *= k; L = np.ptp(p[:, 1]); y0 = p[:, 1].min(); at = lambda a, z: (y0 + a * L, z * H); S = {**STAND, **o}; p[:, 0] -= np.median(p[p[:, 2] > .5 * H, 0]); low = p[p[:, 2] < .10 * H]; J = {}
    mid = (low[:, 1].min() + low[:, 1].max()) / 2
    for a, front in (('v', True), ('h', False)):
        g = low[(low[:, 1] < mid) == front]
        for s, x in (('R', -1), ('L', 1)): F = g[g[:, 0] * x > .015 * H]; F = F if len(F) else g * (0, 1, 1) + (x * .06 * H, 0, 0); c = F.mean(0); y, z = at(*S[a + 'bein']); ky, kz = at(*S[a + 'knie']); w = abs(c[0]); J[a + 'bein' + s] = np.array([x * w, y, z]); J[a + 'knie' + s] = np.array([x * w, ky * .5 + (c[1] * .55 + y * .45) * .5, kz]); J[a + 'pfote' + s] = np.array([x * w, c[1], .03 * H])
    for a in ('leib', 'hals', 'haupt', 'schweif'):
        if S[a]: J[a] = np.array([0, *at(*S[a])])
    m = J['leib'][1]; p[:, 1] -= m
    for v in J.values(): v[1] -= m
    first, inv = weld(p); q = p[first]; W = np.zeros((len(q), len(BONES))); W[:, B['body']] = 1
    def move(bone, w): W[:] = W * (1 - w[:, None]); W[:, B[bone]] += w
    d = unit(J['haupt'] - J['hals']) if S['haupt'] else unit((0, -1, .6)); move('neck', step(-.07 * H, .10 * H, (q - J['hals']) @ d))
    if S['haupt'] and not o.get('ross'): e = unit((0, -1, -.1)); move('head', step(-.04 * H, .05 * H, (q - J['haupt']) @ e) * (W[:, B['neck']] > .5))
    if S['schweif']: move('tail', step(-.01 * H, .06 * H, q[:, 1] - J['schweif'][1] + .25 * np.maximum(0, J['schweif'][2] - q[:, 2])) * (q[:, 1] > J['schweif'][1] - .06 * H) * step(J['hbeinR'][1] + .02 * H, J['hbeinR'][1] + .10 * H, q[:, 1] - .0 * q[:, 2]))
    for a, b in (('v', 'fore'), ('h', 'hind')):
        for s, x in (('R', -1), ('L', 1)):
            A, K, F = J[a + 'bein' + s], J[a + 'knie' + s], J[a + 'pfote' + s]; r = S['bein_r'] * H; line = np.interp(q[:, 2], [F[2], K[2], A[2]], [F[1], K[1], A[1]]); near = step(1.35 * r, .85 * r, np.abs(q[:, 1] - line)) * step(-.012 * H, .012 * H, q[:, 0] * x); low_ = step(A[2] + .02 * H, A[2] - .16 * H, q[:, 2]); u = near * low_ * (1 - W[:, B['tail']]); k_ = step(K[2] + .035 * H, K[2] - .035 * H, q[:, 2]); W[:] = W * (1 - u[:, None]); W[:, B[b + s]] += u * (1 - k_); W[:, B[b + 'Knee' + s]] += u * k_
    e = inv[t]; e = np.concatenate([e[:, [0, 1]], e[:, [1, 2]], e[:, [2, 0]]]); e = np.unique(np.sort(e, 1), axis=0); e = e[e[:, 0] != e[:, 1]]; e = np.concatenate([e, e[:, ::-1]]); deg = np.bincount(e[:, 0], minlength=len(q))
    for _ in range(6): W = .5 * W + .5 * np.where(deg[:, None] > 0, np.stack([np.bincount(e[:, 0], W[e[:, 1], c], len(q)) for c in range(W.shape[1])], 1) / np.maximum(deg, 1)[:, None], W)
    O = np.argsort(-W, 1)[:, :4]; K = np.take_along_axis(W, O, 1); K /= K.sum(1, keepdims=True); f.beilagen = getattr(f, 'beilagen', []) + [dict(name=name, p=p, n=n, uv=uv, t=t, img=img, idx=O[inv].astype(np.uint8), w=K[inv].astype(np.float32), T=None, tris=tris)]; f.J = {**getattr(f, 'J', {}), **{a: v for a, v in J.items() if 'pfote' not in a}}; return f.J
STAND = dict(leib=(.52, .72), hals=(.30, .78), haupt=(.17, .86), schweif=(.88, .72), vbein=(.36, .60), vknie=(.36, .30), hbein=(.80, .62), hknie=(.84, .32), bein_r=.13)
def flieger(f, path, W, name='Leib', tris=8., schulter=.10, hoehe=.62):
    """Bird from the front with spread wings; W = span."""
    p, n, uv, t, img = read(path); k = W / np.ptp(p[:, 0]); p = (p - (p.min(0) + p.max(0)) / 2) * k; x = np.abs(p[:, 0]); z = np.interp(hoehe, [0, 1], [p[:, 2].min(), p[:, 2].max()]); w = step(schulter * W * .6, schulter * W * 1.5, x); K = np.zeros((len(p), 4), np.float32); O = np.zeros((len(p), 4), np.uint8); O[:, 0] = B['body']; K[:, 0] = 1 - w; O[:, 1] = np.where(p[:, 0] < 0, B['wingR'], B['wingL']); K[:, 1] = w
    f.beilagen = getattr(f, 'beilagen', []) + [dict(name=name, p=p, n=n, uv=uv, t=t, img=img, idx=O, w=K, T=None, tris=tris)]; m = p[x < schulter * W]; f.J = dict(leib=m.mean(0), **{'fluegel' + s: np.array([a * schulter * W, m[:, 1].mean(), z]) for s, a in (('R', -1), ('L', 1))}); return f.J

def beilage(f, name, path, R, k, t, tris=3.):
    """Adds a stiff thing with its own picture (wing, painted shield) as part of the figure. R may mirror."""
    p, n, uv, q, img = read(path); R = np.asarray(R, float); p, n = (p * k) @ R.T + np.asarray(t, float), n @ R.T; q = q[:, ::-1] if np.linalg.det(R) < 0 else q
    f.beilagen = getattr(f, 'beilagen', []) + [dict(name=name, p=p, n=n, uv=uv, t=q, img=img, tris=tris)]
