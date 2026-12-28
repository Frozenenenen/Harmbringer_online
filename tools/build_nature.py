"""Plants of the world map as 3D models with leaf cards, drawn and modelled by code (Kevin, 28.12.2026: no cardboard on the map).

    python tools/build_nature.py [look ...]      all plants of tools/plants.py or only the named ones (eiche_a ...)

Writes data/models/<kind>_<v>.js in the format of build_world_models.py, but with a transparent WebP texture ("leaf": 1)."""
import base64, io, json, os, sys
import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import plants
from build_world_models import ROOT, b64, write_list

LOOKS = {n: f for n, f in vars(plants).items() if callable(f) and getattr(f, "__module__", "") == "plants" and n[-2:-1] == "_"}


def write(key):
    p = LOOKS[key](); V, N, U, T = p.data(); V, N = V[:, [0, 2, 1]] * [1, 1, -1], N[:, [0, 2, 1]] * [1, 1, -1]; used = np.unique(T); W = V[used]
    size = max(W[:, 1].max(), np.ptp(W[:, 0]), np.ptp(W[:, 2])); V = V / size; o = io.BytesIO(); Image.fromarray(p.s.done(), "RGBA").save(o, "WEBP", quality=80, method=6, exact=True); kind, v = key.rsplit("_", 1)
    V = np.clip(V, -1, 1); d = {"kind": kind, "v": v, "leaf": 1, "h": round(float(V[:, 1].max()), 3), "tris": len(T), "pos": b64(np.round(V * 32767).astype("<i2")), "nor": b64(np.round(np.clip(N, -1, 1) * 127).astype("i1")), "uv": b64(np.round(np.clip(U, 0, 1) * 65535).astype("<u2")), "idx": b64(T.astype("<u2")), "tex": "data:image/webp;base64," + base64.b64encode(o.getvalue()).decode()}
    path = os.path.join(ROOT, "data", "models", key + ".js"); open(path, "w").write(f"window.HARMBRINGER_MODEL_IN({json.dumps(d)});\n"); print(key, len(T), "triangles,", os.path.getsize(path) // 1024, "KB, height", round(float(V[:, 1].max() * size), 1))


if __name__ == "__main__":
    from multiprocessing import Pool
    with Pool(2) as P: P.map(write, sys.argv[1:] or list(LOOKS), chunksize=1)
    write_list()
