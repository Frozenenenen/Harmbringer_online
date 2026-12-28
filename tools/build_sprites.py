"""Puts the pictures of tools/render_sprites.js into data/world_objects.js; kinds without a model keep their old picture.

    node tools/render_sprites.js <folder> && python tools/build_sprites.py <folder>"""
import base64, io, json, os, re, sys
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); PATH = os.path.join(ROOT, "data", "world_objects.js"); D = sys.argv[1]
s = open(PATH).read(); head = s[:s.index("window.")]; old = json.loads(s[s.index("cells:") + 6:s.rindex("]") + 1]); new = json.load(open(os.path.join(D, "list.json"))); kinds = {c["kind"] for c in new}; cells = [c for c in old if c["kind"] not in kinds]
for c in new:
    a = np.asarray(Image.open(os.path.join(D, c["file"])).convert("RGBA")).astype(np.float32); a[..., :3] *= a[..., 3:] / 255; h, w = a.shape[:2]; a = a.reshape(h // 3, 3, w // 3, 3, 4).mean((1, 3)); a[..., :3] /= np.maximum(a[..., 3:], 1) / 255
    o = io.BytesIO(); Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), "RGBA").save(o, "WEBP", quality=82, method=6); cells.append({"kind": c["kind"], **({"model": c["model"]} if "model" in c else {}), "src": "data:image/webp;base64," + base64.b64encode(o.getvalue()).decode()})
cells.sort(key=lambda c: (c["kind"], c.get("model", "")))
open(PATH, "w").write(head + "window.HARMBRINGER_OBJECTS = { size: 256, cells: " + json.dumps(cells) + "};\n"); print(len(cells), "cells,", os.path.getsize(PATH) // 1024, "KB; still old:", sorted({c["kind"] for c in old} - kinds))
