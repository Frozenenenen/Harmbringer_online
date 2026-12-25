"""3D buildings of the world map from TRELLIS.2 models (ComfyUI, see tools/comfy_figures.js, model3d).

    python tools/build_world_models.py <folder with 3d_obj_<kind>_<v>_00001_.glb>

Writes data/world_models.js: per model quantised positions, normals, texture coordinates, indices and one JPEG, all base64,
so the game also runs from file://. Every model stands on y = 0, centred, with its largest side scaled to 1.
"""
import base64, glob, io, json, os, re, struct, sys
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TEX = 512
TYPES = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
N = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}
# Models that are not good enough, and turns in degrees.
SKIP = {"eiche_a", "steine_a"}      # leaves and loose heaps collapse in TRELLIS.2: trees stay pictures
TURN = {}
# Share of the own saturation that stays, and warmth of dark surfaces (thatch).
SAT = {"stadthaus": .68, "stadtkirche": .8, "burg": .75, "huegelgrab": .55, "findling": .5, "grosssteingrab": .7}; WARM = {"hof": (1.2, 1.08, .9), "dorfkirche": (1.12, 1.04, .92), "kloster": (1.42, 1.27, 1.02), "huegelgrab": (1.0, 1.04, .86)}


def load(path):
    b = open(path, "rb").read(); n = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + n]); blob = b[28 + n:]
    def acc(i):
        a = j["accessors"][i]; v = j["bufferViews"][a["bufferView"]]; c = N[a["type"]]
        return np.frombuffer(blob, TYPES[a["componentType"]], a["count"] * c, v.get("byteOffset", 0) + a.get("byteOffset", 0)).reshape(-1, c)
    q = j["meshes"][0]["primitives"][0]; at = q["attributes"]
    im = j["images"][j["textures"][j["materials"][q["material"]]["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]]; v = j["bufferViews"][im["bufferView"]]
    img = Image.open(io.BytesIO(blob[v.get("byteOffset", 0):v.get("byteOffset", 0) + v["byteLength"]])).convert("RGB")
    return acc(at["POSITION"]).astype(np.float64), acc(at["TEXCOORD_0"]).astype(np.float64), acc(q["indices"]).reshape(-1, 3).astype(np.int64), img


def b64(a): return base64.b64encode(a.tobytes()).decode()


def main(src):
    out = []
    for f in sorted(glob.glob(os.path.join(src, "3d_obj_*_[a-z]_*.glb"))):
        m = re.match(r"3d_obj_(\w+)_([a-z])_\d+_\.glb$", os.path.basename(f)); key = m[1] + "_" + m[2]
        if key in SKIP: continue
        p, uv, idx, img = load(f)
        t = np.radians(TURN.get(key, 0)); p = p @ np.array([[np.cos(t), 0, -np.sin(t)], [0, 1, 0], [np.sin(t), 0, np.cos(t)]])
        lo, hi = p.min(0), p.max(0); size = (hi - lo).max(); p = (p - [(lo[0] + hi[0]) / 2, lo[1], (lo[2] + hi[2]) / 2]) / size
        # Smooth normals over seams, but keep edges: average only faces within 40 degrees.
        fn = np.cross(p[idx[:, 1]] - p[idx[:, 0]], p[idx[:, 2]] - p[idx[:, 0]]); area = np.linalg.norm(fn, axis=1); keep = area > 1e-10; idx, fn, area = idx[keep], fn[keep], area[keep]; un = fn / area[:, None]
        _, weld = np.unique(np.round(p * 2000).astype(np.int64), axis=0, return_inverse=True); weld = weld.reshape(-1)
        around = [[] for _ in range(weld.max() + 1)]
        for k, tri in enumerate(weld[idx]):
            for v in tri: around[v].append(k)
        verts, vid, tris = [], {}, []
        for k, tri in enumerate(idx):
            row = []
            for v in tri:
                fs = [o for o in around[weld[v]] if un[o] @ un[k] > .766]; nn = fn[fs].sum(0); nn /= np.linalg.norm(nn) + 1e-12; q = (v, *np.round(nn * 12).astype(int))
                if q not in vid: vid[q] = len(verts); verts.append((*p[v], *nn, *uv[v]))
                row.append(vid[q])
            tris.append(row)
        V = np.array(verts); assert len(V) < 65536, key
        t = np.asarray(img.resize((TEX, TEX), Image.LANCZOS)).astype(np.float32); t[..., 2] = np.minimum(t[..., 2], (t[..., 0] + t[..., 1]) / 2 * 1.04)      # the blue picture ground colours what the model had to guess
        g = t.mean(-1, keepdims=True); t = g + (t - g) * SAT.get(m[1], .95); t *= 1 + (np.array(WARM.get(m[1], (1, 1, 1))) - 1) * np.clip((165 - g) / 60, 0, 1)
        img = Image.fromarray(np.clip(t, 0, 255).astype(np.uint8)); o = io.BytesIO(); img.save(o, "JPEG", quality=84)
        out.append({"kind": m[1], "v": m[2], "h": round(float(p[:, 1].max()), 3), "tris": len(tris),
                    "pos": b64(np.round(V[:, :3] * 32767).astype("<i2")), "nor": b64(np.round(V[:, 3:6] * 127).astype("i1")),
                    "uv": b64(np.round(np.clip(V[:, 6:8], 0, 1) * 65535).astype("<u2")), "idx": b64(np.array(tris).astype("<u2")),
                    "tex": "data:image/jpeg;base64," + base64.b64encode(o.getvalue()).decode()})
        print(key, "tris", len(tris), "verts", len(V), "size", np.round((hi - lo) / size, 2))
    path = os.path.join(ROOT, "data", "world_models.js")
    open(path, "w").write("// 3D buildings of the world map (tools/build_world_models.py).\n" + f"window.HARMBRINGER_MODELS = {{ tex: {TEX}, models: {json.dumps(out)} }};\n")
    print(os.path.getsize(path) // 1024, "KB")


if __name__ == "__main__": main(sys.argv[1])
