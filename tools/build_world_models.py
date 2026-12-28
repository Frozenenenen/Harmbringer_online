"""3D buildings of the world map from TRELLIS.2 models (ComfyUI, see tools/comfy_figures.js, model3d).

    python tools/build_world_models.py <folder with 3d_obj_<kind>_<v>_00001_.glb>

Writes data/models/<kind>_<v>.js (loaded by the game when a place with it comes near) and the list data/world_models.js. Models of
earlier runs stay. Per model: quantised positions, normals, texture coordinates, indices and one JPEG, all base64,
so the game also runs from file://. Every model stands on y = 0, centred, with its largest side scaled to 1.
"""
import base64, glob, hashlib, io, json, os, re, struct, sys
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TEX = 512
TYPES = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
N = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}
# Models that are not good enough, and turns in degrees.
SKIP = {"eiche_a", "steine_a", "buche_a", "kiefer_a", "kogge_a", "karren_b", "holzstapel_b", "heuhaufen_b", "bienenkoerbe_b", "wegkreuz_b"}      # leaves and loose heaps collapse in TRELLIS.2: trees stay pictures
SKIP |= {"w_brandenburg_a", "w_wernigerode_a", "w_stralsund_a", "k_flechtzaun_a", "k_barrikade_a", "ruine_b", "u_beinhaus_a", "u_totenkapelle_a", "klippe_a"}      # broken backs, open roofs, fused with the ground
SKIP |= {"blockhaus_c", "stadttor_c", "w_wernigerode_b", "w_paderborn_a", "w_erfurtgate_a", "u_beinhaus_b", "u_totenkapelle_b", "k_barrikade_b", "stadtmauer_a", "stadtmauer_b", "hof_d"}      # second load: slabs of ground, open or broken
SKIP |= {"k_palisade_a", "k_katapult_a", "k_altar_a", "k_brunnen_a", "k_turmruine_a", "k_mantelwand_a"}      # good, but not used in the game yet
TURN = {}
HAND = {"stadthaus", "stadtmauer", "mauerturm", "stadttor", "hof", "kate", "hallenhaus", "scheune", "blockhaus", "fischerhuette", "windmuehle", "wassermuehle", "schmiede", "salzhaus", "backhaus", "badehaus",
        "wachturm", "taubenturm", "bergwerk", "hafenkran", "speicher", "brunnen", "kapelle", "dorfkirche", "stadtkirche", "kloster", "rathaus", "burg",
        "huegelgrab", "grosssteingrab", "steinkreis", "hexenaltar", "ruine", "grabstein", "k_heiligenbild",
        "heuhaufen", "garben", "karren", "holzstapel", "bienenkoerbe", "vogelscheuche", "zaun", "wegkreuz", "meiler", "steine", "findling", "moortuempel", "kogge"} | {"w_" + n for n in "luebeck hamburg bremen magdeburg braunschweig hildesheim corvey ratzeburg halberstadt doberan chorin havelberg hannover brandenburg berlin rostock wismar leipzig goettingen halle osnabrueck muenster minden paderborn schleswig verden goslar schwerin celle oldenburg tangermuende kassel stade quedlinburg meissen wernigerode lueneburg".split()}      # modelled by tools/build_houses.py
# Share of the own saturation that stays, and warmth of dark surfaces (thatch).
SAT = {"mauerturm": .7, "stadthaus_e": .6, "hof_c": .5, "w_schwerin": .7, "w_celle": .7, "u_knochenturm": .6, "stadthaus": .68, "stadtkirche": .8, "stadttor": .75, "rathaus": .6, "burg": .75, "huegelgrab": .55, "findling": .5, "grosssteingrab": .7}; WARM = {"hof": (1.2, 1.08, .9), "dorfkirche": (1.12, 1.04, .92), "rathaus": (1.2, 1.14, .84), "hallenhaus": (1.3, 1.17, .92), "salzhaus": (1.25, 1.14, .92), "scheune": (1.25, 1.14, .92), "blockhaus": (1.22, 1.1, .88), "fischerhuette": (1.2, 1.1, .92), "wassermuehle": (1.18, 1.08, .92), "hafenkran": (1.15, 1.06, .92), "fischerboot": (1.4, 1.2, 1.0), "kloster": (1.42, 1.27, 1.02), "huegelgrab": (1.0, 1.04, .86)}


def load(path):
    b = open(path, "rb").read(); n = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + n]); blob = b[28 + n:]
    def acc(i):
        a = j["accessors"][i]; v = j["bufferViews"][a["bufferView"]]; c = N[a["type"]]
        return np.frombuffer(blob, TYPES[a["componentType"]], a["count"] * c, v.get("byteOffset", 0) + a.get("byteOffset", 0)).reshape(-1, c)
    q = j["meshes"][0]["primitives"][0]; at = q["attributes"]
    im = j["images"][j["textures"][j["materials"][q["material"]]["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]]; v = j["bufferViews"][im["bufferView"]]
    img = Image.open(io.BytesIO(blob[v.get("byteOffset", 0):v.get("byteOffset", 0) + v["byteLength"]])).convert("RGB")
    return acc(at["POSITION"]).astype(np.float64), acc(at["TEXCOORD_0"]).astype(np.float64), acc(q["indices"]).reshape(-1, 3).astype(np.int64), img


def ground(b):
    """Half width and half depth of a finished model file (its largest side is 1): the room it needs in a place."""
    d = json.loads(b[b.index(b"(") + 1:b.rindex(b")")]); p = np.frombuffer(base64.b64decode(d["pos"]), "<i2").reshape(-1, 3) / 32767
    return [round(float(np.abs(p[:, k]).max()), 3) for k in (0, 2)]


def b64(a): return base64.b64encode(a.tobytes()).decode()


def main(src):
    folder = os.path.join(ROOT, "data", "models"); os.makedirs(folder, exist_ok=True)
    for f in sorted(glob.glob(os.path.join(src, "3d_obj_*_[a-z]_*.glb"))):
        m = re.match(r"3d_obj_(\w+)_([a-z])_\d+_\.glb$", os.path.basename(f)); more = re.match(r"(\w+)_([a-z])\d?$", m[1])      # hof_c_a = third look of "hof"
        m = [0, more[1], more[2]] if more else [0, m[1], m[2]]; key = m[1] + "_" + m[2]
        if key in SKIP or m[1] in HAND or m[1].startswith(("b_", "bw_")): continue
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
        t = np.asarray(img.resize((TEX, TEX), Image.LANCZOS)).astype(np.float32); t[..., 2] = np.minimum(t[..., 2], np.minimum((t[..., 0] + t[..., 1]) / 2 * 1.04, t[..., 1] * 1.03))      # the blue picture ground colours what the model had to guess
        g = t.mean(-1, keepdims=True); t = g + (t - g) * SAT.get(key, SAT.get(m[1], .95)); t *= 1 + (np.array(WARM.get(m[1], (1, 1, 1))) - 1) * np.clip((165 - g) / 60, 0, 1)
        img = Image.fromarray(np.clip(t, 0, 255).astype(np.uint8)); o = io.BytesIO(); img.save(o, "JPEG", quality=84)
        small = len(tris) < 2000; img = img.resize((TEX // 2,) * 2, Image.LANCZOS) if small else img; o = io.BytesIO(); img.save(o, "JPEG", quality=82)
        d = ({"kind": m[1], "v": m[2], "h": round(float(p[:, 1].max()), 3), "tris": len(tris),
                    "pos": b64(np.round(V[:, :3] * 32767).astype("<i2")), "nor": b64(np.round(V[:, 3:6] * 127).astype("i1")),
                    "uv": b64(np.round(np.clip(V[:, 6:8], 0, 1) * 65535).astype("<u2")), "idx": b64(np.array(tris).astype("<u2")),
                    "tex": "data:image/jpeg;base64," + base64.b64encode(o.getvalue()).decode()})
        open(os.path.join(folder, key + ".js"), "w").write(f"window.HARMBRINGER_MODEL_IN({json.dumps(d)});\n")
        print(key, "tris", len(tris), "verts", len(V), "size", np.round((hi - lo) / size, 2))
    write_list()


def write_list():
    """data/world_models.js: every model file with its hash and ground plan."""
    folder = os.path.join(ROOT, "data", "models")
    out = {}
    for f in sorted(glob.glob(os.path.join(folder, "*.js"))):
        b = open(f, "rb").read(); m = re.match(r"(\w+)_([a-z])\.js$", os.path.basename(f)); out.setdefault(m[1], []).append([m[2], hashlib.sha1(b).hexdigest()[:8], *ground(b)])
    path = os.path.join(ROOT, "data", "world_models.js")
    open(path, "w").write("// 3D models of the world map: kind -> [[look, content hash, half width, half depth], ...], files in data/models/ (tools/build_world_models.py).\n" + f"window.HARMBRINGER_MODELS = {json.dumps(out)};\n")
    print(sum(len(v) for v in out.values()), "models,", sum(os.path.getsize(f) for f in glob.glob(os.path.join(folder, "*.js"))) // 1024, "KB")


if __name__ == "__main__": main(sys.argv[1])
