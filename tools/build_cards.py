"""Builds the figures of the trial styles for the battlefield (FigureStyle in index.html).

Cardboard: a sheet with front view (left) and back view (right) on white -> data/cards/<unit>.js
Pewter:    a GLB from ComfyUI (TRELLIS.2)                                -> data/pewter/<unit>.js
Both are Base64 scripts because the game must run from file:// (WebGL refuses local image files).

Usage:
  python tools/build_cards.py card <unit> <sheet.jpg> [height, human = 1]
  python tools/build_cards.py pewter <unit> <model.glb> [height, human = 1] [turn in degrees]
  python tools/build_cards.py list          # only rewrite data/figure_styles.js
"""
import base64, io, json, os, struct, sys
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CARD_H, RIM = 512, 10                       # texture height, cardboard rim in pixels
FIGURE_HUMAN = 1.8                          # height of a human in the kit figures (see index.html)
PAPER = np.array([196, 222, 238], float)    # BGR


def cut(path):
    import cv2
    im=cv2.imread(path); g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY); h,w=g.shape
    bg=(g>228).astype(np.uint8)
    # background = white regions connected to the border
    m=np.zeros((h+2,w+2),np.uint8); f=bg.copy()*255
    for x in range(0,w,8):
        for y in (0,h-1):
            if f[y,x]==255: cv2.floodFill(f,m,(x,y),128)
    for y in range(0,h,8):
        for x in (0,w-1):
            if f[y,x]==255: cv2.floodFill(f,m,(x,y),128)
    fg=(f!=128).astype(np.uint8)
    n,lab,st,_=cv2.connectedComponentsWithStats(fg)
    keep=np.isin(lab,[i for i in range(1,n) if st[i,4]>60]).astype(np.uint8)
    col=keep.sum(0); mid=min(range(int(w*.35),int(w*.65)),key=lambda x:(col[max(0,x-6):x+7].sum(),abs(x-w/2)))
    out=[]
    for a,b in ((0,mid),(mid,w)):
        k=keep[:,a:b]; ys,xs=np.where(k); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
        s=(CARD_H-2*RIM-6)/(y1-y0); c=im[y0:y1,a+x0:a+x1]; k=k[y0:y1,x0:x1]
        sz=(round(c.shape[1]*s),round(c.shape[0]*s)); c=cv2.resize(c,sz,interpolation=cv2.INTER_AREA); k=cv2.resize(k*255,sz,interpolation=cv2.INTER_AREA)
        p=RIM+3; c=cv2.copyMakeBorder(c,p,p,p,p,cv2.BORDER_CONSTANT,value=(255,255,255)); k=cv2.copyMakeBorder(k,p,p,p,p,cv2.BORDER_CONSTANT,value=0)
        el=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
        solid=cv2.morphologyEx((k>110).astype(np.uint8)*255,cv2.MORPH_CLOSE,el(9))
        solid=cv2.dilate(solid,el(RIM))
        n2,l2,s2,_=cv2.connectedComponentsWithStats((solid==0).astype(np.uint8))      # fill tiny holes
        for i in range(1,n2):
            if s2[i,4]<1500: solid[l2==i]=255
        card=cv2.GaussianBlur(solid,(0,0),1.6); card=np.clip((card.astype(float)-100)*3,0,255)
        ink=c.astype(float)/255; rgb=PAPER*np.clip(ink*1.02,0,1)
        inner=cv2.erode((card>128).astype(np.uint8)*255,el(2)); edge=1-cv2.GaussianBlur(inner,(0,0),.8).astype(float)/255
        rgb=rgb*(1-edge[...,None]*.72)
        out.append(np.dstack([rgb[...,::-1],card]).clip(0,255).astype(np.uint8))
    return out


def webp(rgba):
    from PIL import Image
    b = io.BytesIO(); Image.fromarray(rgba).save(b, "WEBP", quality=86, method=6)
    return "data:image/webp;base64," + base64.b64encode(b.getvalue()).decode()


def card(unit, sheet, height=1.0):
    front, back = cut(sheet)
    d = {"height": height, "front": webp(front), "back": webp(back)}
    os.makedirs(os.path.join(ROOT, "data", "cards"), exist_ok=True)
    with open(os.path.join(ROOT, "data", "cards", unit + ".js"), "w") as f:
        f.write(f"(window.HARMBRINGER_CARDS = window.HARMBRINGER_CARDS || {{}}).{unit} = {json.dumps(d)};\n")


def drop_shadow_plates(j, blob):
    """Removes leftovers of the white picture ground between the feet (bright faces in the lowest 6 %)."""
    from PIL import Image
    blob = bytearray(blob); gone = 0
    def view(a, dtype, c):
        v = j["bufferViews"][a["bufferView"]]; o = v.get("byteOffset", 0) + a.get("byteOffset", 0)
        return np.frombuffer(blob, dtype, a["count"] * c, o).reshape(-1, c), o
    for m in j["meshes"]:
        for q in m["primitives"]:
            A = j["accessors"]; ia = A[q["indices"]]
            if ia["componentType"] != 5125: continue
            P = view(A[q["attributes"]["POSITION"]], np.float32, 3)[0]; UV = view(A[q["attributes"]["TEXCOORD_0"]], np.float32, 2)[0]
            I, off = view(ia, np.uint32, 1); I = I.reshape(-1, 3).copy()
            im = j["images"][j["textures"][j["materials"][q["material"]]["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]]
            v = j["bufferViews"][im["bufferView"]]; o = v.get("byteOffset", 0)
            t = np.asarray(Image.open(io.BytesIO(bytes(blob[o:o + v["byteLength"]]))).convert("L")).astype(float)
            h, w = t.shape; T = UV[I]; lum = np.zeros(len(I))
            for k in ((1/3, 1/3, 1/3), (.6, .2, .2), (.2, .6, .2), (.2, .2, .6)):
                c = np.tensordot(T, k, axes=(1, 0))
                lum = np.maximum(lum, t[(np.clip(c[:, 1], 0, .9999) * h).astype(int), (np.clip(c[:, 0], 0, .9999) * w).astype(int)])
            e = P[I]; nrm = np.cross(e[:, 1] - e[:, 0], e[:, 2] - e[:, 0]); flat = np.abs(nrm[:, 1]) > .5 * (np.linalg.norm(nrm, axis=1) + 1e-12)
            y = P[I][:, :, 1].mean(1); lo, hi = P[:, 1].min(), P[:, 1].max()
            bad = flat & (y < lo + .06 * (hi - lo)) & (lum > max(165, np.median(lum) + 35))
            if not bad.any(): continue
            K = I[~bad].astype(np.uint32).tobytes(); blob[off:off + len(K)] = K; ia["count"] = int((~bad).sum() * 3); gone += int(bad.sum())
    return bytes(blob), gone


def lift(im):
    """Brightens the colours of a model that came out much darker than the other pewter figures."""
    a = np.asarray(im).astype(float); g = a.mean(axis=2); mid = np.median(g[g > 8]) if (g > 8).any() else 255
    if mid >= 95: return im
    from PIL import Image
    return Image.fromarray(np.clip(a * min(3.0, 135 / mid), 0, 255).astype("uint8"))


def pewter(unit, glb, height=1.0, yaw=0.0):
    """Scales the model to its height, puts the images in as WebP and wraps it as a script."""
    from PIL import Image
    b = open(glb, "rb").read(); n = struct.unpack("<I", b[12:16])[0]
    j = json.loads(b[20:20 + n]); blob = b[28 + n:]
    blob, gone = drop_shadow_plates(j, blob)
    # Without an environment map metal renders black: plain matt surface, metal map dropped.
    for m in j["materials"]:
        r = m["pbrMetallicRoughness"]; r.pop("metallicRoughnessTexture", None); r["metallicFactor"] = 0.0; r["roughnessFactor"] = 0.6
    used = sorted({t["index"] for m in j["materials"] for t in (m["pbrMetallicRoughness"].get("baseColorTexture"), m.get("normalTexture")) if t})
    keep = {j["textures"][i]["source"] for i in used}
    base = {j["textures"][m["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"] for m in j["materials"] if "baseColorTexture" in m["pbrMetallicRoughness"]}
    parts, views = [], []
    img_views = {im["bufferView"]: i for i, im in enumerate(j.get("images", [])) if "bufferView" in im}
    for i, v in enumerate(j["bufferViews"]):
        d = blob[v.get("byteOffset", 0):v.get("byteOffset", 0) + v["byteLength"]]
        if i in img_views:
            im = Image.open(io.BytesIO(d)).convert("RGB"); im.thumbnail((512, 512) if img_views[i] in keep else (4, 4)); im = lift(im) if img_views[i] in base else im; o = io.BytesIO(); im.save(o, "JPEG", quality=85); d = o.getvalue()
            j["images"][img_views[i]]["mimeType"] = "image/jpeg"
        off = sum(map(len, parts)); d += b"\0" * (-len(d) % 4); parts.append(d)
        views.append({**v, "byteOffset": off, "byteLength": len(d)})
    j["bufferViews"] = views
    pos = [j["accessors"][p["attributes"]["POSITION"]] for m in j["meshes"] for p in m["primitives"]]
    h = max(a["max"][1] for a in pos) - min(a["min"][1] for a in pos)
    k = FIGURE_HUMAN * height / h
    r = np.radians(yaw) / 2      # some models do not look along +Z
    root = {"rotation": [0, float(np.sin(r)), 0, float(np.cos(r))], "scale": [k, k, k], "children": j["scenes"][j.get("scene", 0)]["nodes"], "name": unit}
    j["nodes"].append(root); j["scenes"][j.get("scene", 0)]["nodes"] = [len(j["nodes"]) - 1]
    body = b"".join(parts); j["buffers"] = [{"byteLength": len(body)}]
    t = json.dumps(j, separators=(",", ":")).encode(); t += b" " * (-len(t) % 4)
    out = b"glTF" + struct.pack("<II", 2, 28 + len(t) + len(body)) + struct.pack("<I", len(t)) + b"JSON" + t + struct.pack("<I", len(body)) + b"BIN\0" + body
    os.makedirs(os.path.join(ROOT, "data", "pewter"), exist_ok=True)
    with open(os.path.join(ROOT, "data", "pewter", unit + ".js"), "w") as f:
        f.write(f"(window.HARMBRINGER_PEWTER = window.HARMBRINGER_PEWTER || {{}}).{unit} = \"{base64.b64encode(out).decode()}\";\n")
    print(unit, "GLB", len(out) // 1024, "KB", f"{gone} shadow faces removed" if gone else "")
    return out


def write_list():
    L = {k: sorted(f[:-3] for f in os.listdir(os.path.join(ROOT, "data", k)) if f.endswith(".js")) if os.path.isdir(os.path.join(ROOT, "data", k)) else [] for k in ("cards", "pewter")}
    with open(os.path.join(ROOT, "data", "figure_styles.js"), "w") as f:
        f.write("// Written by tools/build_cards.py: units with a cardboard or pewter figure.\n"
                f"window.HARMBRINGER_CARD_LIST = {json.dumps(L['cards'])};\nwindow.HARMBRINGER_PEWTER_LIST = {json.dumps(L['pewter'])};\n")
    print(L)


if __name__ == "__main__":
    a = sys.argv[1:]
    if a and a[0] in ("card", "pewter"):
        (card if a[0] == "card" else pewter)(a[1], a[2], *map(float, a[3:]))
    write_list()
