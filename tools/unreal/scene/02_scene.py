# Step 2: build the level from layout.json
import unreal, json, os, traceback
U = unreal; Q = U.Paths.convert_relative_path_to_full(U.Paths.project_dir()) + 'Quellen/'
LOG = open(Q + 'log2.txt', 'w')
def log(*a): LOG.write(' '.join(str(x) for x in a) + '\n'); LOG.flush()
EAL = U.EditorAssetLibrary; MEL = U.MaterialEditingLibrary; AT = U.AssetToolsHelpers.get_asset_tools()
EAS = U.get_editor_subsystem(U.EditorActorSubsystem); LES = U.get_editor_subsystem(U.LevelEditorSubsystem)
D = json.load(open(Q + 'layout.json')); V = lambda x, y, z: U.Vector(x * 100, y * 100, z * 100)
def ci(n):
    i = U.CustomInput(); i.set_editor_property('input_name', n); return i
def mesh(n, again=False):
    d = '/Game/Import/' + n
    if again or not EAL.does_directory_exist(d):
        t = U.AssetImportTask(); t.filename = Q + n + '.glb'; t.destination_path = d; t.automated = True; t.replace_existing = True; AT.import_asset_tasks([t])
    for a in EAL.list_assets(d, recursive=True):
        s = EAL.load_asset(a)
        if isinstance(s, U.StaticMesh): return s
    log('missing', n)
def mi(name, parent, **kw):
    p = '/Game/Material/' + name; i = EAL.load_asset(p) if EAL.does_asset_exist(p) else AT.create_asset(name, '/Game/Material', U.MaterialInstanceConstant, U.MaterialInstanceConstantFactoryNew())
    MEL.set_material_instance_parent(i, EAL.load_asset('/Game/Material/' + parent))
    for k, v in kw.items():
        (MEL.set_material_instance_vector_parameter_value if isinstance(v, U.LinearColor) else MEL.set_material_instance_scalar_parameter_value)(i, k, v)
    MEL.update_material_instance(i); return i
def actor(s, pos, yaw=0, scale=1, label=None, folder='Dinge', mat=None):
    a = EAS.spawn_actor_from_class(U.StaticMeshActor, V(*pos), U.Rotator(0, 0, yaw)); c = a.static_mesh_component; c.set_mobility(U.ComponentMobility.MOVABLE if folder == 'Figuren' else U.ComponentMobility.STATIC); c.set_static_mesh(s)
    a.set_actor_scale3d(scale if isinstance(scale, U.Vector) else U.Vector(scale, scale, scale)); a.set_folder_path(folder)
    if label: a.set_actor_label(label)
    if mat: c.set_material(0, mat)
    return a
def level():
    if EAL.does_asset_exist('/Game/Karten/Heidehof'): EAL.delete_asset('/Game/Karten/Heidehof')
    log('level', LES.new_level('/Game/Karten/Heidehof'))
def ground():
    g = mesh('m_boden', True); g.set_material(0, EAL.load_asset('/Game/Material/M_Boden')); actor(g, (0, 0, 0), label='Boden', folder='Landschaft')
def things():
    cyl = EAL.load_asset('/Engine/BasicShapes/Cylinder'); wood = mi('MI_Fackel', 'M_Leuchten', Licht=U.LinearColor(.012, .006, .003, 1))
    for t in D['things']:
        if t['m'] == 'fackel': x, y, z = t['p']; actor(cyl, (x, y, z + .9), 0, U.Vector(.06, .06, 1.8), 'Fackel', mat=wood); continue
        # glTF front (+z) arrives as +y in Unreal
        fig = t.get('fig'); actor(mesh(t['m']), t['p'], t['yaw'] - (90 if fig else 0), t['s'], t['m'][2:], 'Figuren' if fig else 'Dinge')
def instances():
    S = U.get_engine_subsystem(U.SubobjectDataSubsystem); B = U.SubobjectDataBlueprintFunctionLibrary
    for n, L in D['inst'].items():
        a = EAS.spawn_actor_from_class(U.StaticMeshActor, U.Vector(0, 0, 0)); a.set_actor_label('Viele_' + n[2:]); a.set_folder_path('Landschaft')
        h, why = S.add_new_subobject(U.AddNewSubobjectParams(parent_handle=S.k2_gather_subobject_data_for_instance(a)[0], new_class=U.HierarchicalInstancedStaticMeshComponent))
        c = B.get_object(B.get_data(h)) if hasattr(B, 'get_data') else B.get_object(S.k2_find_subobject_data_from_handle(h)); c.set_static_mesh(mesh(n))
        c.add_instances([U.Transform(V(x, y, z), U.Rotator(0, 0, w), U.Vector(s, s, s)) for x, y, z, w, s in L], False)
        if n[2:6] in ('gras', 'totg', 'heid'): c.set_cull_distances(6000, 9000)
        log(n, c.get_instance_count())
def ghost():
    p = '/Game/Material/M_Geist'
    if EAL.does_asset_exist(p): EAL.delete_asset(p)
    m = AT.create_asset('M_Geist', '/Game/Material', U.Material, U.MaterialFactoryNew()); m.set_editor_property('blend_mode', U.BlendMode.BLEND_TRANSLUCENT); m.set_editor_property('shading_model', U.MaterialShadingModel.MSM_UNLIT)
    N = lambda c, x, y: MEL.create_material_expression(m, c, x, y)
    x = N(U.MaterialExpressionTextureSample, -800, 0); x.set_editor_property('texture', EAL.load_asset('/Game/Texturen/t_geist')); f = N(U.MaterialExpressionFresnel, -800, 300); f.set_editor_property('exponent', 2.2); f.set_editor_property('base_reflect_fraction', .12)
    k = N(U.MaterialExpressionCustom, -400, 0); k.set_editor_property('inputs', [ci('C'), ci('F')]); k.set_editor_property('output_type', U.CustomMaterialOutputType.CMOT_FLOAT3); k.set_editor_property('code', 'float l=dot(C,float3(.3,.6,.1)); return float3(.22,.75,1)*(l*.55+F*.9)+C*.25;')
    MEL.connect_material_expressions(x, 'RGB', k, 'C'); MEL.connect_material_expressions(f, '', k, 'F'); MEL.connect_material_property(k, '', U.MaterialProperty.MP_EMISSIVE_COLOR)
    o = N(U.MaterialExpressionCustom, -400, 300); o.set_editor_property('inputs', [ci('F')]); o.set_editor_property('output_type', U.CustomMaterialOutputType.CMOT_FLOAT1); o.set_editor_property('code', 'return saturate(.38+F*.55);'); MEL.connect_material_expressions(f, '', o, 'F'); MEL.connect_material_property(o, '', U.MaterialProperty.MP_OPACITY)
    MEL.recompile_material(m)
    for a in EAS.get_all_level_actors():
        if a.get_actor_label().startswith('geist'): a.static_mesh_component.set_material(0, m); a.static_mesh_component.set_cast_shadow(False)
def flames():
    q = mesh('m_flamme', True)
    for i, (x, y, z, w, b, h, s) in enumerate(D['flames']):
        a = actor(q, (x, y, z), w, U.Vector(b, b, h), 'Flamme', 'Licht', mi('MI_Flamme_%d' % i, 'M_Flamme', Saat=s, Kraft=.85)); a.static_mesh_component.set_cast_shadow(False)
    sp = EAL.load_asset('/Engine/BasicShapes/Sphere'); m = mi('MI_Funke', 'M_Leuchten', Licht=U.LinearColor(26, 6, .8, 1))
    for x, y, z, s in D['sparks']: actor(sp, (x, y, z), 0, U.Vector(s, s, s * 2.2), 'Funke', 'Funken', m).static_mesh_component.set_cast_shadow(False)
def light(cls, pos, folder='Licht', label=None, rot=None):
    a = EAS.spawn_actor_from_class(cls, V(*pos), rot or U.Rotator(0, 0, 0)); a.set_folder_path(folder); a.set_actor_label(label or cls.__name__); return a
def point(pos, cd, r, col, size, label, vol=1.0, shadow=True):
    c = light(U.PointLight, pos, label=label).point_light_component; c.set_mobility(U.ComponentMobility.MOVABLE)
    c.set_editor_property('intensity_units', U.LightUnits.CANDELAS); c.set_intensity(cd); c.set_attenuation_radius(r * 100); c.set_light_color(U.LinearColor(*col)); c.set_source_radius(size); c.set_editor_property('volumetric_scattering_intensity', vol); c.set_cast_shadows(shadow)
def lights():
    for x, y, z, cd, r, a, b, c, size in D['lights']: point((x, y, z), cd, r, (a, b, c), size, 'Feuerschein', .6)
    l = [t for t in D['things'] if t['m'] == 'f_lich'][0]['p']; point((l[0] + .75, l[1] + .45, l[2] + 2.35), 9, 9, (.15, 1, .45), 6, 'Lichglut', 2)
    for t in D['things']:
        if t['m'] == 'f_geist': point((t['p'][0] + .3, t['p'][1], t['p'][2] + 1.1), 2.2, 5, (.25, .75, 1), 15, 'Geisterschein', 1.5, False)
    m = light(U.DirectionalLight, (0, 0, 30), label='Mond', rot=U.Rotator(0, -36, 70)); c = m.light_component; c.set_mobility(U.ComponentMobility.MOVABLE); c.set_intensity(3.2); c.set_light_color(U.LinearColor(.50, .68, 1)); c.set_editor_property('volumetric_scattering_intensity', .7); c.set_editor_property('light_source_angle', .8); c.set_editor_property('atmosphere_sun_light', False)
    s = light(U.SkyLight, (0, 0, 20), label='Himmelslicht').light_component; s.set_mobility(U.ComponentMobility.MOVABLE); s.set_intensity(3.0); s.set_editor_property('lower_hemisphere_is_black', False); s.recapture_sky()
def sky():
    p = '/Game/Material/M_Himmel'
    if EAL.does_asset_exist(p): EAL.delete_asset(p)
    m = AT.create_asset('M_Himmel', '/Game/Material', U.Material, U.MaterialFactoryNew()); m.set_editor_property('shading_model', U.MaterialShadingModel.MSM_UNLIT); m.set_editor_property('two_sided', True)
    w = MEL.create_material_expression(m, U.MaterialExpressionWorldPosition, -600, 0); c = MEL.create_material_expression(m, U.MaterialExpressionCustom, -300, 0); c.set_editor_property('inputs', [ci('W')]); c.set_editor_property('output_type', U.CustomMaterialOutputType.CMOT_FLOAT3)
    c.set_editor_property('code', '''
float3 d=normalize(W); float h=saturate(d.z); float3 M=normalize(float3(-.277,-.760,.588)); float a=dot(d,M);
float3 col=lerp(float3(.030,.050,.085),float3(.004,.008,.022),pow(h,.55));
#define HH(o) frac(sin(dot(f+o,float2(127.1,311.7)))*43758.5453)
float2 q=d.xy/(d.z+.22)*1.5; float s=0,k=.5; for(int i=0;i<5;i++){float2 f=floor(q),r=frac(q); r=r*r*(3-2*r); s+=k*lerp(lerp(HH(float2(0,0)),HH(float2(1,0)),r.x),lerp(HH(float2(0,1)),HH(float2(1,1)),r.x),r.y); q=q*2.07+3.1; k*=.5;}
float cl=smoothstep(.42,.72,s); float2 g=d.xy/(d.z+.4)*160; float2 f=floor(g); float st=step(.9965,HH(float2(0,0)))*saturate(1-length(frac(g)-.5)*3)*(1-cl)*h;
col+=st*.9; float glow=pow(saturate(a),60)*.35+pow(saturate(a),900)*1.2; col+=float3(.55,.7,1)*glow*(.35+.65*cl); col=lerp(col,col*.55+float3(.02,.028,.045)+float3(.4,.5,.7)*glow*.6,cl*.85);
col+=smoothstep(.99955,.9997,a)*float3(5,5.2,5)*(1-cl*.75); return col;''')
    MEL.connect_material_expressions(w, '', c, 'W'); MEL.connect_material_property(c, '', U.MaterialProperty.MP_EMISSIVE_COLOR); MEL.recompile_material(m)
    a = actor(EAL.load_asset('/Engine/BasicShapes/Sphere'), (0, 0, 0), 0, 900, 'Himmel', 'Landschaft', m); a.static_mesh_component.set_cast_shadow(False); a.static_mesh_component.set_editor_property('affect_distance_field_lighting', False)
def fog():
    a = light(U.ExponentialHeightFog, (0, 0, .4), label='Nebel'); c = a.component
    for k, v in dict(fog_density=.0045, fog_height_falloff=.16, fog_max_opacity=.97, start_distance=0, enable_volumetric_fog=True, volumetric_fog_scattering_distribution=.35, volumetric_fog_extinction_scale=1.3, volumetric_fog_distance=9000).items():
        try: c.set_editor_property(k, v)
        except Exception as e: log('fog', k, e)
    for k in ('fog_inscattering_luminance', 'fog_inscattering_color'):
        try: c.set_editor_property(k, U.LinearColor(.010, .017, .032)); break
        except Exception as e: log('fog', e)
    try: c.set_editor_property('second_fog_data', U.ExponentialHeightFogData(fog_density=.075, fog_height_falloff=1.6, fog_height_offset=-20))
    except Exception as e: log('fog2', e)
    for x, y, z, s, d in [(-17, -3, .3, 9, 1.0), (-24, 5, .5, 11, 1.1), (-9, -13, .2, 8, .8), (12, -30, 1, 16, .8), (-4, 9, 0, 6, .35)]:
        try:
            f = light(U.LocalFogVolume, (x, y, z), label='Nebelbank'); f.set_actor_scale3d(U.Vector(s, s, 2.2)); k = f.get_component_by_class(U.LocalFogVolumeComponent); k.set_editor_property('radial_fog_extinction', d * .10); k.set_editor_property('height_fog_extinction', d * .22); k.set_editor_property('fog_albedo', U.LinearColor(.6, .72, .9))
        except Exception as e: log('local fog', e); break
def post():
    a = EAS.spawn_actor_from_class(U.PostProcessVolume, U.Vector(0, 0, 0)); a.set_actor_label('Bildstimmung'); a.set_editor_property('unbound', True); s = a.get_editor_property('settings')
    P = dict(auto_exposure_method=U.AutoExposureMethod.AEM_MANUAL, auto_exposure_apply_physical_camera_exposure=False, auto_exposure_bias=0.55, bloom_intensity=.45, vignette_intensity=.5, film_grain_intensity=.12, lumen_final_gather_quality=2.0, lumen_scene_lighting_quality=2.0, color_saturation=U.Vector4(.95, .95, .95, 1), color_contrast=U.Vector4(1.06, 1.06, 1.06, 1))
    for k, v in P.items():
        try: s.set_editor_property('override_' + k, True); s.set_editor_property(k, v)
        except Exception as e: log('post', k, e)
    a.set_editor_property('settings', s)
def cams():
    for n, pos, to, fov in [('Kamera_Spiel', (-.6, 19, 18), (-.6, -1.2, 0), 44), ('Kamera_Kampf', (-1.0, 12.5, 2.1), (.6, -2.5, 1.7), 58), ('Kamera_Lich', (-13.8, 4.3, 2.6), (-4.6, -1.9, 1.4), 60)]:
        r = U.MathLibrary.find_look_at_rotation(V(*pos), V(*to)); a = EAS.spawn_actor_from_class(U.CameraActor, V(*pos), r); a.set_actor_label(n); c = a.camera_component; c.set_field_of_view(fov); c.set_editor_property('constrain_aspect_ratio', False)
        if n == 'Kamera_Kampf': a.set_editor_property('auto_activate_for_player', U.AutoReceiveInput.PLAYER0)
def save(): log('saved', LES.save_current_level()); EAL.save_directory('/Game', only_if_is_dirty=True, recursive=True)
for f in (level, sky, ground, things, instances, ghost, flames, lights, fog, post, cams, save):
    try: f(); log('ok', f.__name__)
    except Exception: log('ERR', f.__name__, traceback.format_exc())
log('done')
