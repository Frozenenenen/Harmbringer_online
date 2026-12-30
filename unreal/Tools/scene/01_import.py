# Step 1: import meshes and textures, build the master materials and instances
import unreal, os, json, traceback
P = unreal.Paths.convert_relative_path_to_full(unreal.Paths.project_dir()); Q = P + 'Quellen/'
LOG = open(P + 'Quellen/log1.txt', 'w')
def log(*a): LOG.write(' '.join(str(x) for x in a) + '\n'); LOG.flush()
AT = unreal.AssetToolsHelpers.get_asset_tools(); EAL = unreal.EditorAssetLibrary; MEL = unreal.MaterialEditingLibrary
ME = unreal
def task(f, dest):
    t = unreal.AssetImportTask(); t.filename = f; t.destination_path = dest; t.automated = True; t.save = False; t.replace_existing = True
    return t
def textures():
    fs = [f for f in sorted(os.listdir(Q)) if f.endswith('.png')]
    AT.import_asset_tasks([task(Q + f, '/Game/Texturen') for f in fs])
    for f in fs:
        t = EAL.load_asset('/Game/Texturen/' + f[:-4])
        if not t: log('no texture', f); continue
        if f.startswith('n_'):
            t.set_editor_property('compression_settings', unreal.TextureCompressionSettings.TC_NORMALMAP); t.set_editor_property('srgb', False)
            if not os.path.exists(Q + 'gl.txt') and not f.startswith(('n_g', 'n_b_', 'n_brunnen', 'n_karren', 'n_zaun', 'n_heu', 'n_holz', 'n_k_', 'n_steine', 'n_findling', 'n_wegkreuz')): t.set_editor_property('flip_green_channel', True)
def meshes():
    fs = [f for f in sorted(os.listdir(Q)) if f.endswith('.glb')]
    for f in fs:
        n = f[:-4]; AT.import_asset_tasks([task(Q + f, '/Game/Import/' + n)])
        sm = [a for a in EAL.list_assets('/Game/Import/' + n, recursive=True) if isinstance(EAL.load_asset(a), unreal.StaticMesh)]
        if not sm: log('no mesh', n, EAL.list_assets('/Game/Import/' + n)); continue
        s = EAL.load_asset(sm[0]); b = s.get_bounding_box(); log('mesh', n, sm[0], b.min, b.max)
def node(m, c, x, y, **k):
    e = MEL.create_material_expression(m, c, x, y)
    for a, v in k.items(): e.set_editor_property(a, v)
    return e
def link(a, b, pin='', out=''): 
    if not MEL.connect_material_expressions(a, out, b, pin): log('link failed', a.get_name(), out, b.get_name(), pin)
def prop(e, p, out=''):
    if not MEL.connect_material_property(e, out, p): log('prop failed', e.get_name(), out, p)
MP = unreal.MaterialProperty
def new_mat(n):
    p = '/Game/Material/' + n
    if EAL.does_asset_exist(p): EAL.delete_asset(p)
    return AT.create_asset(n, '/Game/Material', unreal.Material, unreal.MaterialFactoryNew())
S = unreal
def ci(n):
    i = unreal.CustomInput(); i.set_editor_property('input_name', n); return i
def master(n, colour=False, leaf=False):
    m = new_mat(n)
    t = node(m, S.MaterialExpressionTextureSampleParameter2D, -900, 0, parameter_name='Farbe', texture=EAL.load_asset('/Game/Texturen/t_lich'))
    k = node(m, S.MaterialExpressionVectorParameter, -900, 300, parameter_name='Ton', default_value=S.LinearColor(1, 1, 1, 1))
    mu = node(m, S.MaterialExpressionMultiply, -600, 0); link(t, mu, 'A', 'RGB'); link(k, mu, 'B')
    if colour:
        v = node(m, S.MaterialExpressionVertexColor, -900, 500); m2 = node(m, S.MaterialExpressionMultiply, -400, 0); link(mu, m2, 'A'); link(v, m2, 'B'); mu = m2
    prop(mu, MP.MP_BASE_COLOR)
    r = node(m, S.MaterialExpressionScalarParameter, -400, 200, parameter_name='Rauheit', default_value=.75); prop(r, MP.MP_ROUGHNESS)
    sp = node(m, S.MaterialExpressionScalarParameter, -400, 300, parameter_name='Glanz', default_value=.35); prop(sp, MP.MP_SPECULAR)
    if leaf:
        m.set_editor_property('blend_mode', S.BlendMode.BLEND_MASKED); m.set_editor_property('two_sided', True); m.set_editor_property('opacity_mask_clip_value', .4)
        m.set_editor_property('shading_model', S.MaterialShadingModel.MSM_TWO_SIDED_FOLIAGE); prop(t, MP.MP_OPACITY_MASK, 'A')
        h = node(m, S.MaterialExpressionScalarParameter, -600, 500, parameter_name='Durchlicht', default_value=.5); m3 = node(m, S.MaterialExpressionMultiply, -300, 450); link(mu, m3, 'A'); link(h, m3, 'B'); prop(m3, MP.MP_SUBSURFACE_COLOR)
    else:
        nm = node(m, S.MaterialExpressionTextureSampleParameter2D, -900, 700, parameter_name='Relief', texture=EAL.load_asset('/Game/Texturen/n_lich'), sampler_type=S.MaterialSamplerType.SAMPLERTYPE_NORMAL); prop(nm, MP.MP_NORMAL, 'RGB')
        g = node(m, S.MaterialExpressionVectorParameter, -900, 950, parameter_name='Glut', default_value=S.LinearColor(0, 0, 0, 0)); m4 = node(m, S.MaterialExpressionMultiply, -300, 900); link(mu, m4, 'A'); link(g, m4, 'B'); prop(m4, MP.MP_EMISSIVE_COLOR)
    if leaf: m.set_editor_property('used_with_instanced_static_meshes', True)
    m.set_editor_property('used_with_nanite', True)
    MEL.recompile_material(m); return m
def flame():
    m = new_mat('M_Flamme'); m.set_editor_property('blend_mode', S.BlendMode.BLEND_ADDITIVE); m.set_editor_property('shading_model', S.MaterialShadingModel.MSM_UNLIT); m.set_editor_property('two_sided', True)
    c = node(m, S.MaterialExpressionCustom, -400, 0, code='''
float2 p=UV; p.y=1-p.y; float t=T+Seed*7.3; float s=0,a=.5; float2 q=float2(p.x*3+Seed*3.1,p.y*2.2-t*1.7);
for(int i=0;i<4;i++){float2 f=floor(q),r=frac(q); r=r*r*(3-2*r);
 #define H(o) frac(sin(dot(f+o,float2(127.1,311.7)))*43758.5453)
 s+=a*lerp(lerp(H(float2(0,0)),H(float2(1,0)),r.x),lerp(H(float2(0,1)),H(float2(1,1)),r.x),r.y); q=q*2.03+float2(1.7,-t*.6); a*=.5;}
float x=(p.x-.5)*2+(s-.47)*p.y*1.5; float w=(.52-.45*p.y)*smoothstep(0,.12,p.y)+.05;
float b=saturate(1-abs(x)/w)*saturate(1.25-p.y*1.25+(s-.5)*1.4); b*=smoothstep(1,.75,p.y); b=pow(b,1.3);
return float3(1,.32,.05)*b*2.2+float3(1,.62,.2)*b*b*3+float3(.9,.8,.6)*pow(b,6)*2;''', output_type=S.CustomMaterialOutputType.CMOT_FLOAT3, inputs=[ci('UV'), ci('T'), ci('Seed')])
    uv = node(m, S.MaterialExpressionTextureCoordinate, -800, 0); ti = node(m, S.MaterialExpressionTime, -800, 150); sd = node(m, S.MaterialExpressionScalarParameter, -800, 250, parameter_name='Saat', default_value=0)
    st = node(m, S.MaterialExpressionScalarParameter, -400, 250, parameter_name='Kraft', default_value=6); mu = node(m, S.MaterialExpressionMultiply, -200, 0)
    link(uv, c, 'UV'); link(ti, c, 'T'); link(sd, c, 'Seed'); link(c, mu, 'A'); link(st, mu, 'B'); prop(mu, MP.MP_EMISSIVE_COLOR); MEL.recompile_material(m)
def glow():
    m = new_mat('M_Leuchten'); m.set_editor_property('shading_model', S.MaterialShadingModel.MSM_UNLIT)
    v = node(m, S.MaterialExpressionVectorParameter, -400, 0, parameter_name='Licht', default_value=S.LinearColor(1, .5, .1, 1)); prop(v, MP.MP_EMISSIVE_COLOR); MEL.recompile_material(m)
def ground():
    m = new_mat('M_Boden'); T = {}
    for i, g in enumerate(['Heather', 'DryEarth', 'Mud', 'GrassTall']):
        for j, (pre, sc) in enumerate([('t', .0028), ('n', .0028)]):
            wp = node(m, S.MaterialExpressionWorldPosition, -1700, i * 400 + j * 200); mk = node(m, S.MaterialExpressionComponentMask, -1500, i * 400 + j * 200, r=True, g=True, b=False, a=False); ml = node(m, S.MaterialExpressionMultiply, -1300, i * 400 + j * 200, const_b=sc)
            link(wp, mk); link(mk, ml, 'A'); s = node(m, S.MaterialExpressionTextureSample, -1100, i * 400 + j * 200, texture=EAL.load_asset(f'/Game/Texturen/{pre}_g{g}'), sampler_type=S.MaterialSamplerType.SAMPLERTYPE_COLOR if pre == 't' else S.MaterialSamplerType.SAMPLERTYPE_NORMAL); link(ml, s, 'UVs'); T[pre, i] = s
    v = node(m, S.MaterialExpressionVertexColor, -900, 1700)
    for pre, pr in (('t', MP.MP_BASE_COLOR), ('n', MP.MP_NORMAL)):
        cur, o = T[pre, 0], 'RGB'
        for i, ch in ((1, 'R'), (2, 'G'), (3, 'B')):
            l = node(m, S.MaterialExpressionLinearInterpolate, -800 + i * 150, 0 if pre == 't' else 600); link(cur, l, 'A', o); link(T[pre, i], l, 'B', 'RGB'); link(v, l, 'Alpha', ch); cur, o = l, ''
        if pre == 't': d = node(m, S.MaterialExpressionMultiply, -100, 0, const_b=.6); link(cur, d, 'A'); cur = d
        prop(cur, pr)
    r = node(m, S.MaterialExpressionLinearInterpolate, -300, 300, const_a=.92, const_b=.42); link(v, r, 'Alpha', 'G'); prop(r, MP.MP_ROUGHNESS); MEL.recompile_material(m)
def instances():
    leaf = json.load(open(Q + 'leaf.json')); mic = unreal.MaterialInstanceConstantFactoryNew()
    for f in sorted(os.listdir(Q)):
        if not f.startswith('t_') or f.startswith('t_g') and f[3].isupper(): continue
        n = f[2:-4]; par = 'M_Laub' if leaf.get(n) else 'M_Ding' if n in leaf else 'M_Figur'
        p = '/Game/Material/MI_' + n
        if EAL.does_asset_exist(p): EAL.delete_asset(p)
        i = AT.create_asset('MI_' + n, '/Game/Material', unreal.MaterialInstanceConstant, mic); MEL.set_material_instance_parent(i, EAL.load_asset('/Game/Material/' + par))
        MEL.set_material_instance_texture_parameter_value(i, 'Farbe', EAL.load_asset('/Game/Texturen/t_' + n))
        if par != 'M_Laub': MEL.set_material_instance_texture_parameter_value(i, 'Relief', EAL.load_asset('/Game/Texturen/n_' + n))
        MEL.update_material_instance(i)
def assign():
    for p in EAL.list_assets('/Game/Import', recursive=True):
        s = EAL.load_asset(p)
        if not isinstance(s, unreal.StaticMesh): continue
        k = p.split('/')[3]; n = k[2:]; n = n[:-2] if k[0] == 'f' and n[-2] == '_' else n
        s.set_material(0, EAL.load_asset('/Game/Material/MI_' + n))
        ns = s.get_editor_property('nanite_settings'); ns.enabled = k[0] == 'f'; s.set_editor_property('nanite_settings', ns)
        if k[0] == 'm': 
            bs = s.get_editor_property('body_setup')
steps = [textures, meshes, lambda: master('M_Figur', colour=True), lambda: master('M_Ding'), lambda: master('M_Laub', leaf=True), flame, glow, ground, instances, assign]
for i, f in enumerate(steps):
    try: f(); log('ok', i)
    except Exception: log('ERR', i, traceback.format_exc())
EAL.save_directory('/Game', only_if_is_dirty=False, recursive=True); log('done')
