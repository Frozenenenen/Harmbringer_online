"""Ground textures and objects of the world map from generated pictures (ComfyUI, Qwen).

    python tools/build_world_art.py <folder with Nr_tex_<Name>_<v>.jpg and Nr_obj_<kind>_<v>.jpg> [--sheet out.jpg]

Textures: made seamless, brightness evened out, 512 px -> data/ground_textures.js.
Objects: blue background removed, fitted into a 256 px cell standing on its lower edge -> data/world_objects.js.
PICK chooses the variants (letters); several letters give several looks of the same object.
Both files are data URIs so the game also runs from file://.
"""
import base64, glob, io, json, os, re, sys
import cv2, numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TEX = ["Sand", "WetEarth", "GrassShort", "DryEarth", "Heather", "Bog", "Swamp", "GrassTall", "RawStone", "Mud", "Gravel", "Watt"]
EXTRA = ["Acker", "Kornfeld", "Waldboden", "Kopfstein", "Steinboden", "Holzboden", "Friedhof", "Totland"]      # used when there
PICK = json.load(open(os.path.join(ROOT, "tools", "world_art_pick.json"))) if os.path.exists(os.path.join(ROOT, "tools", "world_art_pick.json")) else {}
SIZE, CELL = 512, 256
# Average colour (sRGB) every ground texture is pulled to, and how much of its own colour contrast stays: natural, and fitting together.
TONE = {"Sand": (188, 170, 132), "WetEarth": (112, 116, 70), "GrassShort": (116, 128, 70), "GrassTall": (82, 98, 52), "DryEarth": (158, 138, 96), "Heather": (118, 102, 88),
        "Bog": (92, 90, 60), "Swamp": (78, 88, 56), "RawStone": (130, 128, 122), "Mud": (104, 88, 68), "Gravel": (142, 134, 118), "Watt": (138, 130, 114),
        "Acker": (116, 94, 68), "Kornfeld": (170, 150, 98), "Waldboden": (96, 82, 58), "Kopfstein": (122, 116, 108), "Steinboden": (148, 142, 130), "Holzboden": (128, 98, 66), "Friedhof": (92, 86, 68), "Totland": (98, 92, 84)}


def tone(rgb, name):
    """Shift the average colour to TONE and calm oversaturated colours."""
    lab = cv2.cvtColor(rgb.astype(np.float32) / 255, cv2.COLOR_RGB2LAB); goal = cv2.cvtColor(np.float32([[TONE[name]]]) / 255, cv2.COLOR_RGB2LAB)[0, 0]
    mean = lab.reshape(-1, 3).mean(0); keep = np.float32([min(1.0, 11 / max(1, lab[..., 0].std())), .75, .75])
    return (np.clip(cv2.cvtColor((lab - mean) * keep + goal, cv2.COLOR_LAB2RGB), 0, 1) * 255).astype(np.uint8)



# Plants are pulled halfway to one natural colour each: mean colour (sRGB) and share of the own colour contrast.
PLANT = {"kiefer": (74, 86, 54), "fichte": (58, 74, 48), "eiche": (84, 98, 48), "buche": (78, 94, 44), "birke": (122, 132, 74), "erle": (66, 82, 46), "weide": (118, 118, 72), "wacholder": (70, 86, 58),
         "busch": (76, 92, 48), "ginster": (138, 124, 52), "heidekraut": (124, 88, 112), "farn": (90, 108, 52), "gras": (116, 126, 66), "blumen": (120, 126, 72), "schilf": (120, 116, 66)}


def tone_plant(rgba, kind):
    m = rgba[..., 3] > 60; lab = cv2.cvtColor(rgba[..., :3].astype(np.float32) / 255, cv2.COLOR_RGB2LAB); goal = cv2.cvtColor(np.float32([[PLANT[kind]]]) / 255, cv2.COLOR_RGB2LAB)[0, 0]
    mean = lab[m].mean(0); lab = (lab - mean) * np.float32([min(1.5, max(1, 13 / max(1, lab[..., 0][m].std()))), .7, .7]) + mean + (goal - mean) * np.float32([.8, .75, .75])
    rgba[..., :3] = (np.clip(cv2.cvtColor(lab, cv2.COLOR_LAB2RGB), 0, 1) * 255).astype(np.uint8); return rgba


def seamless(im):
    """Even out large brightness differences, then hide the seams with a shifted copy."""
    a = im.astype(np.float32); h, w = a.shape[:2]
    lab = cv2.cvtColor(a / 255, cv2.COLOR_BGR2LAB)
    low = cv2.resize(cv2.GaussianBlur(cv2.resize(lab, (64, 64), interpolation=cv2.INTER_AREA), (0, 0), 9, borderType=cv2.BORDER_REFLECT), (w, h), interpolation=cv2.INTER_CUBIC)
    lab += (lab.reshape(-1, 3).mean(0) - low) * .85
    a = np.clip(cv2.cvtColor(lab, cv2.COLOR_LAB2BGR), 0, 1)
    b = np.roll(a, (h // 2, w // 2), (0, 1))        # seams of the copy run through the middle, those of `a` along the border
    y, x = np.mgrid[0:h, 0:w]
    d = np.minimum(np.minimum(x, w - 1 - x) / w, np.minimum(y, h - 1 - y) / h) * 2      # 0 at the border, 1 in the middle
    rng = np.random.default_rng(3); n = cv2.resize(rng.random((24, 24)).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC)
    m = np.clip((d - .22 + (n - .5) * .22) / .12, 0, 1)[..., None]
    return (np.clip(a * m + b * (1 - m), 0, 1) * 255).astype(np.uint8)


def cutout(im):
    """Chroma key: alpha from how much blue outweighs the other channels; blue spill is removed."""
    a = im.astype(np.float32); b, g, r = a[..., 0], a[..., 1], a[..., 2]
    edge = np.concatenate([a[:12].reshape(-1, 3), a[:, :12].reshape(-1, 3), a[:, -12:].reshape(-1, 3)]); key = np.median(edge, 0)
    full = max(18., key[0] - max(key[1], key[2])); k = np.clip((b - np.maximum(r, g)) / full, 0, 1)
    dark = key.max() < 26
    if dark:                 # black background: only what is nearly black and hangs together with the border
        lit = cv2.GaussianBlur((a.max(2) - key.max() > 11).astype(np.float32), (0, 0), .8); solid = cv2.morphologyEx((lit > .45).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((4, 4), np.uint8))
        _, lab0, _, _ = cv2.connectedComponentsWithStats(1 - solid, connectivity=4); rim = set(np.unique(np.concatenate([lab0[0], lab0[-1], lab0[:, 0], lab0[:, -1]]))) - {0}
        k = cv2.GaussianBlur((np.isin(lab0, list(rim)) & (solid == 0)).astype(np.float32), (0, 0), .8)
    elif full < 120:           # dark or dull blue: the distance to the background colour decides as well
        near = np.clip(1 - (np.abs(a - key).max(2) - 14) / 40, 0, 1); k = np.maximum(k * (np.abs(a - key).max(2) < 90), near)
        m = np.zeros((a.shape[0] + 2, a.shape[1] + 2), np.uint8); bg = (k > .5).astype(np.uint8) * 255      # only what hangs together with the border, plus clearly blue holes
        nb, lab0, st0, _ = cv2.connectedComponentsWithStats((bg > 0).astype(np.uint8), connectivity=4)
        rim = set(np.unique(np.concatenate([lab0[0], lab0[-1], lab0[:, 0], lab0[:, -1]]))) - {0}
        inside = ~np.isin(lab0, list(rim)); inside = cv2.erode(inside.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
        k[inside & (b - np.maximum(r, g) < full * .6)] = 0
    al = np.clip(1 - (k - .06) / .62, 0, 1)
    c = a.copy()
    if not dark: c = np.clip((a - key * (1 - al[..., None])) / np.maximum(al[..., None], .25), 0, 255)      # take the background out of half transparent pixels
    c[..., 0] = np.minimum(c[..., 0], np.maximum(c[..., 1], c[..., 2]) * 1.0 + 4)
    al8 = (al * 255).astype(np.uint8)
    nl, lab, st, _ = cv2.connectedComponentsWithStats((al8 > 90).astype(np.uint8), connectivity=8)
    if nl > 1:
        big = st[1:, 4].max(); drop = np.isin(lab, [i for i in range(1, nl) if st[i, 4] < big * .002]); al8[drop] = 0
    ys, xs = np.where(al8 > 90)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    c, al8 = c[y0:y1, x0:x1], al8[y0:y1, x0:x1]
    s = min((CELL - 6) / (y1 - y0), (CELL - 8) / (x1 - x0)); sz = (max(1, round((x1 - x0) * s)), max(1, round((y1 - y0) * s)))
    p = al8[..., None].astype(np.float32) / 255            # scale premultiplied: no blue or dark fringes
    cp = cv2.resize(c * p, sz, interpolation=cv2.INTER_AREA); pa = cv2.resize(p, sz, interpolation=cv2.INTER_AREA)
    rgb = np.where(pa[..., None] > .02, cp / np.maximum(pa[..., None], .02), 0)
    out = np.zeros((CELL, CELL, 4), np.uint8); ox, oy = (CELL - sz[0]) // 2, CELL - 1 - sz[1]
    out[oy:oy + sz[1], ox:ox + sz[0], :3] = np.clip(rgb, 0, 255)[..., ::-1]; out[oy:oy + sz[1], ox:ox + sz[0], 3] = (pa * 255).astype(np.uint8)
    return out, sz[0] / CELL, sz[1] / CELL


def uri(img, fmt, **kw):
    o = io.BytesIO(); Image.fromarray(img).save(o, fmt, **kw); return f"data:image/{fmt.lower()};base64," + base64.b64encode(o.getvalue()).decode()


def main(src, sheet=None):
    files = {}
    for f in sorted(glob.glob(os.path.join(src, "Nr_*.jpg"))):
        m = re.match(r"Nr_(tex|obj)_(\w+)_([a-z])\.jpg$", os.path.basename(f))
        if m: files.setdefault((m[1], m[2]), {})[m[3]] = f      # "eiche2" is a second look of "eiche"
    tex, tiles = [], []
    for n in TEX + EXTRA:
        v = files.get(("tex", n))
        if not v: print("missing texture", n) if n in TEX else None; continue
        im = seamless(cv2.resize(cv2.imread(v.get(PICK.get(n, "a"), sorted(v.values())[0])), (SIZE, SIZE), interpolation=cv2.INTER_AREA))[..., ::-1]
        im = tone(im, n)
        tex.append({"name": n, "src": uri(im, "JPEG", quality=82)}); tiles.append((n, im))
    if len(tex) >= len(TEX) and all(files.get(("tex", n)) for n in TEX):
        open(os.path.join(ROOT, "data", "ground_textures.js"), "w").write("// Ground textures of the world map (tools/build_world_art.py), embedded so WebGL can use them from file://.\n"
            f"window.HARMBRINGER_GROUND = {{ size: {SIZE}, textures: {json.dumps(tex)} }};\n")
    cells, shown = [], []
    for (t, n), v in sorted(files.items()):
        if t != "obj": continue
        for k in PICK.get(n, "".join(sorted(v))):
            if k not in v: continue
            c, w, h = cutout(cv2.imread(v[k])); b = re.sub(r"2$", "", n)
            if b in PLANT: c = tone_plant(c, b)
            cells.append({"kind": re.sub(r"2$", "", n), "w": round(w, 3), "h": round(h, 3), "src": uri(c, "WEBP", quality=84, method=6)}); shown.append((n + " " + k, c))
    if cells:
        open(os.path.join(ROOT, "data", "world_objects.js"), "w").write("// Objects of the world map (tools/build_world_art.py): pictures on transparent ground, one cell each.\n"
            f"window.HARMBRINGER_OBJECTS = {{ size: {CELL}, cells: {json.dumps(cells)} }};\n")
    for f in ("ground_textures", "world_objects"):
        p = os.path.join(ROOT, "data", f + ".js"); print(f, os.path.getsize(p) // 1024 if os.path.exists(p) else 0, "KB")
    if sheet:
        C = 8; rows = (len(shown) + C - 1) // C + (len(tiles) + 3) // 4 * 2; S = np.zeros((rows * 200, C * 200, 3), np.uint8); S[:] = (96, 122, 66); y = 0
        for i, (n, im) in enumerate(tiles):      # 2 x 2 repeats to show the seams
            q = cv2.resize(np.tile(im, (2, 2, 1)), (398, 398), interpolation=cv2.INTER_AREA).copy(); cv2.putText(q, n, (6, 18), 0, .6, (255, 255, 0), 2); r, c = divmod(i, 4); S[r * 400:r * 400 + 398, c * 400:c * 400 + 398] = q
        y = (len(tiles) + 3) // 4 * 400
        for i, (n, c) in enumerate(shown):
            q = cv2.resize(c, (196, 196), interpolation=cv2.INTER_AREA).astype(np.float32); a = q[..., 3:] / 255; r, k = divmod(i, C); o = S[y + r * 200:y + r * 200 + 196, k * 200:k * 200 + 196]
            o[:] = (q[..., :3] * a + o * (1 - a)).astype(np.uint8); cv2.putText(o, n, (3, 12), 0, .4, (255, 255, 0), 1)
        Image.fromarray(S).save(sheet, quality=88)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[3] if len(sys.argv) > 3 and sys.argv[2] == "--sheet" else None)
