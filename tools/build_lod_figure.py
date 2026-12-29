"""Detailed pewter figure in several levels -> data/pewter/<unit>.js. Afterwards: python tools/add_figures.py data/pewter <unit>
Usage: python tools/build_lod_figure.py <unit> <height, human = 1> <gamma> <gain> <near.glb> <middle.glb>:<from distance> <far.glb>:<from distance>
The GLBs come from prototypes/<unit>_blender/bake.py (images named farbe*, normal*). The game has no environment map, metal would be
black there: the surface becomes matt and the metal look goes into the colours (gamma, gain)."""
import base64, io, json, os, struct, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_cards import FIGURE_HUMAN, ROOT, write_list

TEX = (1024, 768, 384)


def level(src, tex, height, gamma, gain):
    b = open(src, "rb").read(); n = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + n]); blob = b[28 + n:]; parts, views = [], []
    img = {i["bufferView"]: i for i in j["images"]}
    for m in j["materials"]: m["pbrMetallicRoughness"].update(metallicFactor=0.0, roughnessFactor=0.6)
    for i, v in enumerate(j["bufferViews"]):
        d = blob[v.get("byteOffset", 0):v.get("byteOffset", 0) + v["byteLength"]]
        if i in img:
            im = Image.open(io.BytesIO(d)).convert("RGB"); im.thumbnail((tex, tex), Image.LANCZOS); color = img[i]["name"].startswith("farbe")
            if color: im = Image.fromarray((np.clip((np.asarray(im) / 255.0) ** gamma * gain, 0, 1) * 255).astype("uint8"))
            o = io.BytesIO(); im.save(o, "JPEG", quality=85); d = o.getvalue()
        off = sum(map(len, parts)); d += b"\0" * (-len(d) % 4); parts.append(d); views.append({**v, "byteOffset": off, "byteLength": len(d)})
    j["bufferViews"] = views; pos = [j["accessors"][p["attributes"]["POSITION"]] for m in j["meshes"] for p in m["primitives"]]
    k = FIGURE_HUMAN * height / level.h if level.h else None
    if k is None: level.h = max(a["max"][1] for a in pos) - min(a["min"][1] for a in pos); k = FIGURE_HUMAN * height / level.h      # all levels use the size of the first
    j["nodes"].append({"scale": [k, k, k], "children": j["scenes"][0]["nodes"]}); j["scenes"][0]["nodes"] = [len(j["nodes"]) - 1]
    body = b"".join(parts); j["buffers"] = [{"byteLength": len(body)}]; t = json.dumps(j, separators=(",", ":")).encode(); t += b" " * (-len(t) % 4)
    print(os.path.basename(src), sum(j["accessors"][p["indices"]]["count"] // 3 for m in j["meshes"] for p in m["primitives"]), "Dreiecke,", (len(body) + len(t)) // 1024, "KB")
    return base64.b64encode(b"glTF" + struct.pack("<II", 2, 28 + len(t) + len(body)) + struct.pack("<I", len(t)) + b"JSON" + t + struct.pack("<I", len(body)) + b"BIN\0" + body).decode()


if __name__ == "__main__":
    unit, height, gamma, gain = sys.argv[1], *map(float, sys.argv[2:5]); level.h = None; at, lod = [], []
    for i, a in enumerate(sys.argv[5:]):
        f, _, d = a.rpartition(":") if i else (a, "", "0"); at.append(int(d)); lod.append(level(f, TEX[i], height, gamma, gain))
    out = os.environ.get("OUT") or os.path.join(ROOT, "data", "pewter", unit + ".js")
    with open(out, "w") as f: f.write(f"(window.HARMBRINGER_PEWTER = window.HARMBRINGER_PEWTER || {{}}).{unit} = {json.dumps({'at': at, 'lod': lod}, separators=(',', ':'))};\n")
    if not os.environ.get("OUT"): write_list()
