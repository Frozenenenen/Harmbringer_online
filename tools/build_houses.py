"""Hand-built houses of the world map, drawn and modelled by code (Kevin, 28.12.2026: they replace the TRELLIS.2 ones).

    python tools/build_houses.py [look ...]        all looks of LOOKS, or only the named ones (stadthaus_a ...)
    python tools/build_houses.py --glb <folder>    also writes GLB files to look at in Blender

Writes data/models/<kind>_<v>.js and the list data/world_models.js, like build_world_models.py, which leaves these kinds alone.
Style: northern Germany around 1371: oak frames, brick or clay infill, small leaded windows, jetties, brick gables.
"""
import base64, io, json, os, struct, sys
import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from house_kit import pack
import house_parts, houses_battle, houses_minster, houses_minster2, houses_castle, houses_old, houses_things, houses_church, houses_craft, houses_farm, houses_halls, houses_town, houses_walls
from build_world_models import ROOT, b64, write_list

SIZE = 768
FIXED = ("stadtmauer", "b_", "bw_")      # keeps its own origin: wall pieces must meet
MODULES = (houses_town, houses_walls, houses_farm, houses_craft, houses_church, houses_halls, houses_old, houses_things, houses_minster, houses_minster2, houses_castle, houses_battle)

LOOKS = {n: f for M in MODULES for n, f in vars(M).items() if callable(f) and getattr(f, "__module__", "") == M.__name__ and n[-2] == "_" and n[0] != "_"}


def write(key, glb=None):
    house_parts.seed = sum(map(ord, key)) * 100; m = LOOKS[key](); X = np.concatenate([P for P, *_ in m.f]); ground = 0; span = np.ptp(X, 0).max(); key.startswith("stadtmauer") or house_parts.footing(m, getattr(m, "deep", .6 if span < 24 else .25) * span)
    img, V, N, U, T, den = pack(m, getattr(m, "size", SIZE))
    V, N = V[:, [0, 2, 1]] * [1, 1, -1], N[:, [0, 2, 1]] * [1, 1, -1]; lo, hi = X[:, [0, 2, 1]].min(0) * [1, 0, 0] + [0, 0, -X[:, 1].max()], X.max(0)[[0, 2, 1]] * [1, 1, 0] + [0, 0, -X[:, 1].min()]; size = (hi - lo).max(); V = (V - ([0, 0, 0] if key.startswith(FIXED) else [(lo[0] + hi[0]) / 2, ground, (lo[2] + hi[2]) / 2])) / size
    # The game stores positions with 16 bits, that is 0.4 mm on a house of 14 m.
    o = io.BytesIO(); Image.fromarray(img).save(o, "JPEG", quality=86); kind, v = key.rsplit("_", 1)
    d = {"kind": kind, "v": v, "h": round(float(V[:, 1].max()), 3), "tris": len(T), "m": round(float(size), 3), "pos": b64(np.round(V * 32767).astype("<i2")), "nor": b64(np.round(N * 127).astype("i1")), "uv": b64(np.round(U * 65535).astype("<u2")), "idx": b64(T.astype("<u2")), "tex": "data:image/jpeg;base64," + base64.b64encode(o.getvalue()).decode()}
    path = os.path.join(ROOT, "data", "models", key + ".js"); open(path, "w").write(f"window.HARMBRINGER_MODEL_IN({json.dumps(d)});\n")
    print(key, len(T), "triangles,", os.path.getsize(path) // 1024, "KB,", round(den, 1), "px per metre, size", np.round((hi - lo), 1))
    if glb: write_glb(os.path.join(glb, key + ".glb"), V, N, U, T, o.getvalue())


def write_glb(path, V, N, U, T, jpg):
    parts = [V.astype("<f4").tobytes(), N.astype("<f4").tobytes(), U.astype("<f4").tobytes(), T.astype("<u4").tobytes(), jpg + b"\0" * (-len(jpg) % 4)]; off = np.r_[0, np.cumsum([len(p) for p in parts])]
    j = {"asset": {"version": "2.0"}, "scene": 0, "scenes": [{"nodes": [0]}], "nodes": [{"mesh": 0, "name": os.path.basename(path)[:-4]}], "meshes": [{"primitives": [{"attributes": {"POSITION": 0, "NORMAL": 1, "TEXCOORD_0": 2}, "indices": 3, "material": 0}]}],
         "materials": [{"pbrMetallicRoughness": {"baseColorTexture": {"index": 0}, "metallicFactor": 0, "roughnessFactor": .95}}], "textures": [{"source": 0}], "images": [{"bufferView": 4, "mimeType": "image/jpeg"}],
         "accessors": [{"bufferView": 0, "componentType": 5126, "count": len(V), "type": "VEC3", "min": V.min(0).tolist(), "max": V.max(0).tolist()}, {"bufferView": 1, "componentType": 5126, "count": len(V), "type": "VEC3"}, {"bufferView": 2, "componentType": 5126, "count": len(V), "type": "VEC2"}, {"bufferView": 3, "componentType": 5125, "count": T.size, "type": "SCALAR"}],
         "bufferViews": [{"buffer": 0, "byteOffset": int(off[i]), "byteLength": len(p)} for i, p in enumerate(parts)], "buffers": [{"byteLength": int(off[-1])}]}
    t = json.dumps(j).encode(); t += b" " * (-len(t) % 4); b = b"".join(parts); open(path, "wb").write(struct.pack("<III", 0x46546C67, 2, 28 + len(t) + len(b)) + struct.pack("<II", len(t), 0x4E4F534A) + t + struct.pack("<II", len(b), 0x4E4942) + b)


if __name__ == "__main__":
    a = sys.argv[1:]; glb = None
    if "--glb" in a: i = a.index("--glb"); glb = a[i + 1]; os.makedirs(glb, exist_ok=True); del a[i:i + 2]
    from multiprocessing import Pool
    with Pool(2) as P: P.starmap(write, [(k, glb) for k in a or LOOKS], chunksize=1)
    write_list()
