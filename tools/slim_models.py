"""Fewer triangles for models that stand on the map in large numbers (animals from TRELLIS.2, 3,500 triangles each).

    python tools/slim_models.py <triangles> <model ...>      e.g. 900 kuh_a schaf_a

Quadric edge collapse onto existing corners; texture seams stay, normals are worked out again. Models already below the number stay as they are."""
import base64, heapq, json, os, sys
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_world_models import ROOT, b64, write_list


def slim(P, U, T, goal):
    """P, U per corner index, T triangles; returns lists of (position id, uv) triangles."""
    Q, inv = np.unique(np.round(P, 5), axis=0, return_inverse=True); inv = inv.ravel(); n = len(Q); tri = [[(int(inv[i]), int(i)) for i in t] for t in T]; tri = [t for t in tri if len({a for a, _ in t}) == 3]; at = [set() for _ in range(n)]
    for k, t in enumerate(tri): [at[a].add(k) for a, _ in t]
    K = np.zeros((n, 4, 4)); edges = {}
    def plane(t): a, b, c = (Q[q] for q, _ in t); m = np.cross(b - a, c - a); l = np.linalg.norm(m); return (m / l, l) if l > 1e-12 else (None, 0)
    for t in tri:
        m, l = plane(t)
        if m is None: continue
        p = np.append(m, -m @ Q[t[0][0]]); [K.__setitem__(a, K[a] + np.outer(p, p) * l) for a, _ in t]
        for i in range(3): e = tuple(sorted((t[i][0], t[(i + 1) % 3][0]))); edges[e] = edges.get(e, 0) + 1
    ver = [0] * n; heap = []; dead = [False] * n; live = len(tri); alive = [True] * len(tri)
    def push(u, v): p = np.append(Q[v], 1); heapq.heappush(heap, (float(p @ (K[u] + K[v]) @ p) + 1e-7 * float(np.sum((Q[u] - Q[v]) ** 2)), u, v, ver[u], ver[v]))
    for u, v in edges: push(u, v); push(v, u)
    while live > goal and heap:
        _, u, v, x, y = heapq.heappop(heap)
        if dead[u] or dead[v] or ver[u] != x or ver[v] != y: continue
        # Every texture corner of u needs a partner at v on the same patch: taken from the triangles on both sides of the edge.
        swap, ok = {}, True
        for k in at[u] & at[v]: t = dict(tri[k]); swap[tuple(np.round(U[t[u]], 4))] = t[v]
        rest = [k for k in at[u] if k not in at[v]]
        for k in rest:
            t = tri[k]; c = dict(t)[u]
            if tuple(np.round(U[c], 4)) not in swap: ok = False; break
            m, _ = plane(t); m2, _ = plane([(v if a == u else a, c2) for a, c2 in t])
            if m is None or m2 is None or m @ m2 < .25: ok = False; break
        if not ok: continue
        for k in at[u] & at[v]: alive[k] = False; live -= 1; [at[a].discard(k) for a, _ in tri[k] if a != u]
        for k in rest: tri[k] = [(v, swap[tuple(np.round(U[c], 4))]) if a == u else (a, c) for a, c in tri[k]]; at[v].add(k)
        at[u] = set(); dead[u] = True; K[v] += K[u]; ver[v] += 1
        for w in {a for k in at[v] for a, _ in tri[k]} - {v}: push(v, w); push(w, v)
    return Q, [t for k, t in enumerate(tri) if alive[k]]


def run(key, goal):
    path = os.path.join(ROOT, "data", "models", key + ".js"); s = open(path).read(); d = json.loads(s[s.index("(") + 1:s.rindex(")")]); arr = lambda k, t: np.frombuffer(base64.b64decode(d[k]), t)
    if d["tris"] <= goal: return
    P, U, T = arr("pos", "<i2").reshape(-1, 3) / 32767, arr("uv", "<u2").reshape(-1, 2) / 65535, arr("idx", "<u2").reshape(-1, 3); Q, tri = slim(P, U, T, goal); N = np.zeros_like(Q)
    for t in tri: a, b, c = (Q[q] for q, _ in t); m = np.cross(b - a, c - a); [N.__setitem__(q, N[q] + m) for q, _ in t]
    N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-12; ids, V, nn, uu, idx = {}, [], [], [], []
    for t in tri:
        for q, c in t:
            k = (q, tuple(np.round(U[c], 4)))
            if k not in ids: ids[k] = len(V); V.append(Q[q]); nn.append(N[q]); uu.append(U[c])
            idx.append(ids[k])
    d.update(tris=len(tri), pos=b64(np.round(np.array(V) * 32767).astype("<i2")), nor=b64(np.round(np.array(nn) * 127).astype("i1")), uv=b64(np.round(np.array(uu) * 65535).astype("<u2")), idx=b64(np.array(idx).astype("<u2"))); open(path, "w").write(f"window.HARMBRINGER_MODEL_IN({json.dumps(d)});\n"); print(key, len(T), "->", len(tri))


if __name__ == "__main__":
    for k in sys.argv[2:]: run(k, int(sys.argv[1]))
    write_list()
