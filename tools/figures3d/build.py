"""Builds figures for the game: blender --background --factory-startup --python build.py ; units in the variable FIGUREN ("skelett bogner").
Sculpture -> three levels (LEVELS triangles) -> colour and normals baked in one go with the parts pulled apart -> out/<unit>.js, out/<unit>.jpg."""
import bpy, bmesh, sys, os, time, json, struct, base64, numpy as np
from mathutils.bvhtree import BVHTree
from mathutils import Vector
from mathutils.kdtree import KDTree
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D); OUT = os.path.join(D, os.environ.get('AUSGABE', 'out')); os.makedirs(OUT, exist_ok=True)
import shot
from glbout import glb
import koerper as KP
LEVELS = [20000, 6500, 2200]; TEX = [1024, 512, 256]; AT = [0, 20, 80]; GAP = 6.; SS = (1, 2, 4)      # SS: far levels are baked larger and shrunk, otherwise mail and wood grain flicker
lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)

def mesh(name, p, q, col=None, uv=None):
    me = bpy.data.meshes.new(name); me.vertices.add(len(p)); me.vertices.foreach_set('co', p.astype(np.float32).ravel()); k = q.shape[1]; me.loops.add(q.size); me.loops.foreach_set('vertex_index', q.astype(np.int32).ravel()); me.polygons.add(len(q)); me.polygons.foreach_set('loop_start', np.arange(len(q)) * k); me.update(calc_edges=True)
    if uv is not None: me.uv_layers.new(name='UV').data.foreach_set('uv', np.ascontiguousarray(uv, np.float32).ravel())
    if col is not None: a = me.attributes.new('farbe', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.concatenate([lin(col), np.ones((len(col), 1))], 1).astype(np.float32).ravel())
    me.polygons.foreach_set('use_smooth', np.ones(len(q), bool)); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o
def sel(L, act): bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in L]; bpy.context.view_layer.objects.active = act
def arr(c, k, n, t=np.float32): a = np.empty(len(c) * n, t); c.foreach_get(k, a); return a.reshape(-1, n) if n > 1 else a

def reduce(c, n):
    while True:
        f = sum(len(p.vertices) - 2 for p in c.data.polygons) if len(c.data.polygons) < 4e5 else len(c.data.polygons) * 2
        if f <= n * 1.05: break
        m = c.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, max(n / f, .05)); m.use_collapse_triangulate = True; m.vertex_group = 'frei' if 'frei' in c.vertex_groups else ''; bpy.ops.object.modifier_apply(modifier='d')
        if len(c.data.polygons) > f * .98: break
def melt(o, size):
    """Hundreds of loose leaves cannot be reduced: one closed skin around them. Colours come from the model by baking anyway."""
    sel([o], o); m = o.modifiers.new('v', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = size; bpy.ops.object.modifier_apply(modifier='v')
def layout(c, cloth, scale):
    if not cloth:
        while c.data.uv_layers: c.data.uv_layers.remove(c.data.uv_layers[0])
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.35, island_margin=.002, area_weight=.4); bpy.ops.object.mode_set(mode='OBJECT')
    me = c.data; me.calc_loop_triangles(); uv = arr(me.uv_layers[0].data, 'uv', 2); T = arr(me.loop_triangles, 'loops', 3, np.int32); q = uv[T]; A = np.abs((q[:, 1, 0] - q[:, 0, 0]) * (q[:, 2, 1] - q[:, 0, 1]) - (q[:, 1, 1] - q[:, 0, 1]) * (q[:, 2, 0] - q[:, 0, 0])).sum() / 2; S = arr(me.loop_triangles, 'area', 1).sum(); uv *= np.sqrt(S / max(A, 1e-9)) * scale; me.uv_layers[0].data.foreach_set('uv', uv.ravel()); me.uv_layers[0].name = 'UV'
def level(k, src, parts, far, more=1., head=None, mid={}):
    """Reduced copy of every part, laid out on one texture; joined with the parts pulled apart."""
    w = np.array([P[5] for P in parts], float) ** (1, .9, .62)[k]; area = []; low = []
    for i, (o, P) in enumerate(zip(src, parts)):
        x = far.get(i) if k == 2 else mid.get(i) if k == 1 else None      # hand-made stand-in for this level
        if x is not None: low.append(mesh(P[0], x[0] + np.array([i * GAP, 0, 0]), x[1])); continue
        n = max(8 if k == 2 else 24, LEVELS[k] * (min(more, 1.2) if k == 0 else more) * w[i] / w.sum()); c = o.copy(); c.data = o.data.copy(); bpy.context.scene.collection.objects.link(c); sel([c], c); reduce(c, n); low.append(c)
    raw = [c.copy() for c in low]
    for r, c in zip(raw, low): r.data = c.data.copy()
    if k and head is not None:      # few triangles: the skull would come through hair and hoods, so these move outwards a little
        for i, (c, P) in enumerate(zip(low, parts)):
            if P[0] not in ('Haar', 'Gugel', 'Haube', 'Helm', 'Kappe', 'Kapuze'): continue
            v = arr(c.data.vertices, 'co', 3); d = v - (np.asarray(head, float) + (i * GAP, .02, .03)); l = np.linalg.norm(d, axis=1, keepdims=True) + 1e-9; c.data.vertices.foreach_set('co', (v + d / l * (0, .008, .012)[k] * np.clip(1.6 - l / .25, 0, 1)).astype(np.float32).ravel()); c.data.update()
    for i, (c, P) in enumerate(zip(low, parts)):
        sel([c], c); dens = np.sqrt(P[5] / max(sum(p.area for p in c.data.polygons), 1e-4)); layout(c, P[4] is not None and len(c.data.uv_layers) > 0, np.clip(dens / 5.5, .75, 1.9)); a = c.data.attributes.new('teil', 'INT', 'POINT'); a.data.foreach_set('value', np.full(len(c.data.vertices), i, np.int32))
    sel(low, low[0]); bpy.ops.object.join(); L = bpy.context.view_layer.objects.active; bpy.ops.object.shade_smooth(); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(margin=(.0022, .004, .007)[k], rotate=True, shape_method='AABB'); bpy.ops.object.mode_set(mode='OBJECT'); return L, raw
def bake(k, L, H):
    L.hide_render = False; m = bpy.data.materials.new(f'S{k}'); m.use_nodes = True; N, K = m.node_tree.nodes, m.node_tree.links; L.data.materials.clear(); L.data.materials.append(m); I = []; sc = bpy.context.scene; e = (.007, .020, .060)[k]; sc.render.bake.use_selected_to_active = True; sc.render.bake.cage_extrusion = e; sc.render.bake.max_ray_distance = e * 2.6; sc.render.bake.margin = (6, 4, 3)[k] * SS[k]
    for n, kind, s in (('normal', 'NORMAL', 4), ('farbe', 'EMIT', 4)):
        i = bpy.data.images.new(f'{n}{k}', TEX[k] * SS[k], TEX[k] * SS[k]); i.generated_color = (.5, .5, 1, 1) if n == 'normal' else (.34, .34, .33, 1);      # places where the ray misses keep this colour
        x = N.new('ShaderNodeTexImage'); x.image = i; N.active = x
        if n == 'normal': i.colorspace_settings.name = 'Non-Color'
        sc.cycles.samples = s; sel([*H, L], L); bpy.ops.object.bake(type=kind, use_clear=False)
        while i.size[0] > TEX[k]: i.scale(i.size[0] // 2, i.size[1] // 2)
        I.append(i)
    return I
def extract(L, tree, k, bodies=()):
    """Points for the game: one per point and texture place, with soft shadow from all parts as colour."""
    me = L.data; v = arr(me.vertices, 'co', 3); vn = arr(me.vertices, 'normal', 3) if False else None; T = arr(me.loops, 'vertex_index', 1, np.int32); uv = arr(me.uv_layers[0].data, 'uv', 2); nl = arr(me.corner_normals, 'vector', 3); part = arr(me.attributes['teil'].data, 'value', 1, np.int32); v = v - np.stack([part * GAP, 0 * part, 0 * part], 1)
    n = np.zeros_like(v); np.add.at(n, T, nl); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9; bone = None
    if bodies:      # bodies of one piece: shares of the nearest point of the model, then into the pose
        bone = np.zeros((len(v), 4), np.uint8); share = np.zeros((len(v), 4), np.float32); v = v.astype(float)
        for i, X, near in bodies:
            own = part == i; hit = np.array([near.find(p)[1] for p in v[own]]); bone[own], share[own] = X['idx'][hit], X['w'][hit]
            if X['T']: v[own], n[own] = KP.bend(v[own], n[own], bone[own], share[own], X['T'])
    if tree is None: tree = BVHTree.FromPolygons([tuple(map(float, x)) for x in v], T.reshape(-1, 3).tolist(), all_triangles=True)
    g = np.random.default_rng(1).normal(size=(28, 3)); g /= np.linalg.norm(g, axis=1, keepdims=True); occ = np.zeros(len(v)); R = .32
    for i in range(len(v)):
        p, q = v[i], n[i]; o = Vector(p + q * .010); s = 0.
        for d in g:
            d = d + q * 1.02; d /= np.linalg.norm(d) + 1e-9; h = tree.ray_cast(o, Vector(d), R)
            if h[0] is not None: s += 1 - (h[3] / R) ** 1.5
        occ[i] = s / len(g)
    if k: occ = np.where(occ > .72, .35, occ)      # simplified shapes: such a point lies inside the fine figure, not in a shadow
    key = np.concatenate([T[:, None], np.round(uv * 65535).astype(np.int64)], 1); _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); idx = inv.ravel().astype(np.uint32); polys = arr(me.polygons, 'loop_total', 1, np.int32); assert (polys == 3).all(), 'not all triangles'
    return v[T[first]], n[T[first]], uv[first], np.clip(1.06 - (.88, .88, .6)[k] * occ[T[first]], .42, 1), idx, part[T[first]], *(() if bone is None else (bone[T[first]], share[T[first]])), tree
def look(f, LV, imgs):
    """Picture for checking, lit like the game: near version from three sides, below seen from above, then middle and far."""
    sc = bpy.context.scene; [setattr(o, 'hide_render', True) for o in sc.objects if o.type == 'MESH']; x = 0
    for k, (v, n, uv, ao, idx, *_) in enumerate(LV):
        m = bpy.data.materials.new('Blick'); m.use_nodes = True; N, K = m.node_tree.nodes, m.node_tree.links; B = next(q for q in N if q.type == 'BSDF_PRINCIPLED'); t, tn, mul, at, nm = N.new('ShaderNodeTexImage'), N.new('ShaderNodeTexImage'), N.new('ShaderNodeMixRGB'), N.new('ShaderNodeAttribute'), N.new('ShaderNodeNormalMap'); t.image, tn.image = imgs[k][1], imgs[k][0]; at.attribute_name = 'farbe'; mul.blend_type = 'MULTIPLY'; mul.inputs[0].default_value = 1
        K.new(t.outputs[0], mul.inputs[1]); K.new(at.outputs['Color'], mul.inputs[2]); K.new(mul.outputs[0], B.inputs['Base Color']); K.new(tn.outputs[0], nm.inputs['Color']); K.new(nm.outputs[0], B.inputs['Normal']); B.inputs['Roughness'].default_value = .6; T = idx.reshape(-1, 3); inv = np.repeat(ao[:, None], 3, 1); inv = np.where(inv <= .0031308, inv * 12.92, 1.055 * np.maximum(inv, 0) ** (1 / 2.4) - .055)
        for a in ((-25, 35, 180) if k == 0 else (-25,)): c, s = np.cos(np.radians(-a)), np.sin(np.radians(-a)); o = mesh('Blick', v @ np.array([[c, s, 0], [-s, c, 0], [0, 0, 1]]) + [x, 0, 0], T, inv, uv[T]); o.data.materials.append(m); x += 1.25
    sc.cycles.samples = 24; w = x - 1.25; sc.camera = None; shot.shot(os.path.join(OUT, f.name + '_1.jpg'), look=(w / 2, 0, .92), yaw=0, elev=10, dist=12, lens=66, res=(1500, 560)); shot.shot(os.path.join(OUT, f.name + '_2.jpg'), look=(w / 2, 0, .85), yaw=0, elev=52, dist=12, lens=66, res=(1500, 500))

def seen(Z):
    """Triangles of a body that can be seen from the side or from above: without the inner walls of sleeves and skirts, which cross the outer ones when reduced."""
    p, t = Z['p'], Z['t']; a, b, c = p[t[:, 0]], p[t[:, 1]], p[t[:, 2]]; n = np.cross(b - a, c - a); l = np.linalg.norm(n, axis=1, keepdims=True); n /= l + 1e-12; m = (a + b + c) / 3; tree = BVHTree.FromPolygons(p.tolist(), t.tolist(), all_triangles=True); D_ = [(np.cos(e) * np.cos(x), np.cos(e) * np.sin(x), np.sin(e)) for e, k in ((-.35, 12), (.1, 16), (.55, 12), (1.05, 6)) for x in np.arange(k) / k * 2 * np.pi + e]; ok = np.zeros(len(t), bool)
    for d in np.array(D_):
        for i in np.where(~ok & (n @ d > .06))[0]: ok[i] = tree.ray_cast(Vector(m[i] + n[i] * .002), Vector(d), 3.)[0] is None
    _, w = np.unique(np.round(p, 5), axis=0, return_inverse=True); w = w.ravel()[t]
    for _ in range(2): v = np.zeros(w.max() + 1, bool); v[w[ok].ravel()] = True; ok = v[w].sum(1) >= 1 if _ == 0 else v[w].all(1)      # smooth border
    return t[ok]
def shield_head(o, Z, i):
    """Vertex weights for the reduction: face and hat keep more triangles."""
    v = arr(o.data.vertices, 'co', 3); z = Z['p'][Z['idx'][:, 0] == KP.B['head']]
    if len(z) < 50: return
    g = o.vertex_groups.new(name='frei'); k = (v[:, 2] > z[:, 2].min()) & (np.abs(v[:, 0] - i * GAP - z[:, 0].mean()) < np.ptp(z[:, 0]) / 2 + .01); g.add(np.where(~k)[0].tolist(), 1, 'REPLACE'); g.add(np.where(k)[0].tolist(), .3, 'REPLACE')
def weld(o): b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.remove_doubles(b, verts=b.verts, dist=2e-5); b.to_mesh(o.data); b.free()
def body_source(X, i, parts):
    """The model from the picture with its own colours and normals, pulled apart like the other parts."""
    uv = np.stack([X['uv'][:, 0], 1 - X['uv'][:, 1]], 1); o = mesh('Vorlage', X['p'] + np.array([i * GAP, 0, 0]), X['t'], None, uv[X['t'].ravel()]); o.data.normals_split_custom_set_from_vertices([tuple(map(float, x)) for x in X['n']]); m = bpy.data.materials.new('V'); m.use_nodes = True; N, K = m.node_tree.nodes, m.node_tree.links; B = next(q for q in N if q.type == 'BSDF_PRINCIPLED'); O = next(q for q in N if q.type == 'OUTPUT_MATERIAL'); T = []
    for n in ('farbe', 'normal'):
        p = os.path.join(OUT, f'_{os.getpid()}_{n}.png'); open(p, 'wb').write(X['img'][n]); im = bpy.data.images.load(p); im.pack(); os.remove(p); t = N.new('ShaderNodeTexImage'); t.image = im; T.append(t)
    T[1].image.colorspace_settings.name = 'Non-Color'; nm = N.new('ShaderNodeNormalMap'); e = N.new('ShaderNodeEmission'); add = N.new('ShaderNodeAddShader'); B.inputs['Base Color'].default_value = (0, 0, 0, 1); K.new(T[1].outputs[0], nm.inputs['Color']); K.new(nm.outputs[0], B.inputs['Normal']); K.new(T[0].outputs[0], e.inputs[0]); K.new(B.outputs[0], add.inputs[0]); K.new(e.outputs[0], add.inputs[1]); K.new(add.outputs[0], O.inputs[0]); o.data.materials.append(m); return o

def build(name, make):
    t = time.time(); bpy.ops.wm.read_factory_settings(use_empty=True); shot.studio(); sc = bpy.context.scene; f = make(); say = lambda s: print(f'{name}: {s} {time.time() - t:.0f} s', flush=True); say('Teile')
    off = np.cumsum([0] + [len(P[1]) for P in f.parts]); P3 = np.concatenate([P[1] + np.array([i * GAP, 0, 0], np.float32) for i, P in enumerate(f.parts)]); H = mesh('hoch', P3, np.concatenate([P[2] + off[i] for i, P in enumerate(f.parts)]), np.concatenate([P[3] for P in f.parts])); m = bpy.data.materials.new('F'); m.use_nodes = True; N, K = m.node_tree.nodes, m.node_tree.links; e = N.new('ShaderNodeEmission'); a = N.new('ShaderNodeAttribute'); a.attribute_name = 'farbe'; K.new(a.outputs['Color'], e.inputs[0]); K.new(e.outputs[0], next(q for q in N if q.type == 'OUTPUT_MATERIAL').inputs[0]); H.data.materials.append(m)
    def source(i, P):
        o = mesh(P[0], P[1] + np.array([i * GAP, 0, 0], np.float32), P[2], None, P[4])
        if P[4] is not None: b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.remove_doubles(b, verts=b.verts, dist=2e-5); b.to_mesh(o.data); b.free()      # closes the crown of hoods
        return o
    src = [source(i, P) for i, P in enumerate(f.parts)]; X = getattr(f, 'beilagen', []); high = [H]; parts = list(f.parts); bodies = []
    for Z in X:
        high.append(body_source(Z, len(parts), parts)); parts.append((Z['name'], Z['p'], Z['t'], None, None, Z['tris'])); vox = getattr(f, 'voxel', {}).get(Z['name']); src.append(mesh(Z['name'], Z['p'] + np.array([(len(parts) - 1) * GAP, 0, 0]), seen(Z) if 'idx' in Z and not vox else Z['t'])); weld(src[-1]); vox and melt(src[-1], vox); 'idx' in Z and shield_head(src[-1], Z, len(parts) - 1)
        if 'idx' in Z: T = KDTree(len(Z['p'])); [T.insert(p, i) for i, p in enumerate(Z['p'])]; T.balance(); bodies.append((len(parts) - 1, Z, T))
    if X: TEX[:], LEVELS[:] = (2048, 1024, 256), (26000, 9000, 4000)
    [setattr(o, 'hide_render', True) for o in src]; LV, imgs = [], []; tree = None; say(f'{len(P3)} Punkte')
    for k in range(3):
        L, src = level(k, src, parts, f.far, f.mehr, f.J.get('head'), f.mid); say(f'Stufe {k}: {len(L.data.polygons)}'); imgs.append(bake(k, L, high)); L.hide_render = True; say('gebacken'); *lv, tree = extract(L, tree, k, bodies); LV.append(lv); say('Schatten')
    G = []; extras = dict(teile=[P[0] for P in parts], **(dict(farbig=1) if os.environ.get('FARBE') else {}), **(dict(knochen=KP.BONES) if bodies else {}), gelenke={a: [round(float(b[0]), 4), round(float(b[2]), 4), round(float(-b[1]), 4)] for a, b in f.J.items() if np.shape(b) == (3,)})
    for k in range(3):
        W = []
        for i, q in zip(imgs[k], (88, 82)): p = os.path.join(OUT, f'{name}_{i.name}.webp'); i.pack(); i.file_format = 'WEBP'; i.save(filepath=p, quality=q, save_copy=True); W.append(open(p, 'rb').read())
        v = LV[k]; G.append(glb(*v[:6], extras, W, *v[6:], rough=.8 if X else .6))
    js = json.dumps({'at': AT, 'lod': [base64.b64encode(g).decode() for g in G]}, separators=(',', ':')); open(os.path.join(OUT, name + '.js'), 'w').write(f'(window.HARMBRINGER_PEWTER = window.HARMBRINGER_PEWTER || {{}}).{name} = {js};\n'); say(f'{[len(g) // 1024 for g in G]} KB'); look(f, LV, imgs); [os.remove(os.path.join(OUT, x)) for x in os.listdir(OUT) if x.startswith(name + '_') and x.endswith('.webp')]; say('fertig')

if __name__ == '__main__':
    import importlib, glob
    ALL = {}; [ALL.update(importlib.import_module(os.path.basename(p)[:-3]).UNITS) for p in sorted(glob.glob(os.path.join(D, 'units_*.py')))]
    if os.environ.get('FARBE'): import farben; farben.before(); FAR = importlib.import_module('farbig').UNITS; ALL.update({n: (lambda g=g: farben.after(g())) for n, g in ALL.items() if n not in FAR}); ALL.update(FAR)
    for n in os.environ.get('FIGUREN', '').split(): build(n, ALL[n])
