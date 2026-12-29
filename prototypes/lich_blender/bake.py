"""Game versions in three levels of detail: every part reduced on its own, one texture per level, colour and normals baked from the sculpture.
Result: lich_lod0.glb (near), lich_lod1.glb, lich_lod2.glb (far)."""
import bpy,bmesh,sys,os,time,numpy as np; D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,D); import shot
NAME='lich'; t=time.time()
# triangles near / middle / far, scale of the texture area
PART={'Kopf':(5200,900,190,2.6),'Krone':(4200,620,110,1.9),'Stabschaedel':(1700,300,70,1.8),'Bodenschaedel':(900,160,40,1.4),'Schnallenschaedel':(350,40,0,2.4),'Rumpf':(3400,560,60,1.1),'Guertel':(1100,180,36,1.5),'Stab':(2600,360,70,1.2),'HandStab':(1700,300,50,1.7),'HandOffen':(1700,300,50,1.7),'Sockel':(2400,320,70,.9),'Amulett':(1100,110,0,2.6),
      'Rock':(4600,760,170,1.),'AermelR':(1300,240,60,1.),'AermelL':(1500,260,60,1.),'Mantel':(4200,760,190,.80),'Kragen':(1300,200,50,1.2),'KragenInnen':(1300,200,50,1.4),'Wams':(1800,320,80,1.2)}
TEX=(2048,1024,512); ONLY=[int(x) for x in os.environ.get('STUFEN','012')]      # levels to bake
bpy.ops.wm.open_mainfile(filepath=os.path.join(D,'lich_hoch.blend')); sc=bpy.context.scene; H=[o for o in sc.objects if o.type=='MESH']; vl=bpy.context.view_layer
def sel(L,act): bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in L]; vl.objects.active=act
def reduce(c,n):
    while True:
        f=sum(len(p.vertices)-2 for p in c.data.polygons)
        if f<=n*1.04 and all(len(p.vertices)==3 for p in c.data.polygons): break
        m=c.modifiers.new('d','DECIMATE'); m.ratio=min(1,max(n/f,.04)); m.use_collapse_triangulate=True; bpy.ops.object.modifier_apply(modifier='d')
        if len(c.data.polygons)>f*.98: break
def layout(c,scale):
    """Same texture density everywhere, times the importance of the part."""
    if not c.get('stoff'):
        while c.data.uv_layers: c.data.uv_layers.remove(c.data.uv_layers[0])
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.3,island_margin=.002,area_weight=.5); bpy.ops.object.mode_set(mode='OBJECT')
    me=c.data; me.calc_loop_triangles(); uv=np.empty(len(me.loops)*2,np.float32); me.uv_layers[0].data.foreach_get('uv',uv); uv=uv.reshape(-1,2); q=uv[np.array([x.loops[:] for x in me.loop_triangles])]
    A=np.abs((q[:,1,0]-q[:,0,0])*(q[:,2,1]-q[:,0,1])-(q[:,1,1]-q[:,0,1])*(q[:,2,0]-q[:,0,0])).sum()/2; S=sum(x.area for x in me.loop_triangles); uv*=np.sqrt(S/A)*scale; me.uv_layers[0].data.foreach_set('uv',uv.ravel()); me.uv_layers[0].name='UV'
def parts(k,src):
    """Reduced copies for level k, from the sculpture or from the level before."""
    mat=bpy.data.materials.new(f'Spiel{k}'); mat.use_nodes=True; low={}
    for o in H:
        n=PART[o.name][k]
        if not n: continue
        s=src[o.name]; c=s.copy(); c.data=s.data.copy(); c.name=f'L{k}_{o.name}'; c['stoff']=o.data.uv_layers.active is not None; sc.collection.objects.link(c); c.hide_render=True; c.data.materials.clear(); c.data.materials.append(mat); sel([c],c)
        if k==0 and o.name.startswith('Kragen'):                              # the two sides of the collar lie on each other: drop the hidden ones
            bm=bmesh.new(); bm.from_mesh(c.data); y=bm.loops.layers.uv.active; w=(max(l[y].uv.x for f in bm.faces for l in f.loops)-.05)/2; bmesh.ops.delete(bm,geom=[f for f in bm.faces if min(l[y].uv.x for l in f.loops)>w+.02],context='FACES'); bm.to_mesh(c.data); bm.free()
        reduce(c,n); low[o.name]=c
    raw={a:(lambda e:(setattr(e,'data',c.data.copy()),e)[1])(c.copy()) for a,c in low.items()}            # before the texture layout: source of the next level
    for a,c in low.items(): sel([c],c); layout(c,PART[a][3])
    L=list(low.values()); sel(L,L[0]); bpy.ops.object.shade_smooth(); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(margin=(.0016,.004,.007)[k],rotate=True); bpy.ops.object.mode_set(mode='OBJECT'); print('Stufe',k,sum(len(c.data.polygons) for c in L),'Dreiecke',time.time()-t,flush=True); return mat,low,raw
def images(k,mat):
    N,K=mat.node_tree.nodes,mat.node_tree.links; B=next(q for q in N if q.type=='BSDF_PRINCIPLED'); r=[]
    for n in ('farbe','normal'):
        i=bpy.data.images.new(f'{n}',TEX[k],TEX[k]); x=N.new('ShaderNodeTexImage'); x.image=i; r.append(x)
        if n=='normal': i.colorspace_settings.name='Non-Color'
    K.new(r[0].outputs[0],B.inputs['Base Color']); nm=N.new('ShaderNodeNormalMap'); K.new(nm.outputs[0],B.inputs['Normal']); B.inputs['Roughness'].default_value=.42; B.inputs['Metallic'].default_value=.85; return N,K,r,nm
sc.render.bake.use_selected_to_active=True; sc.render.bake.use_clear=False
def bake(k,kind,N,node,low,samples):
    sc.cycles.samples=samples; N.active=node; sc.render.bake.margin=(6,4,3)[k]
    for o in H:
        if o.name not in low: continue
        c=low[o.name]; c.hide_render=False; e=max(.0035,min(.012,max(o.dimensions)*.03))*(1,2.6,5)[k]; sc.render.bake.cage_extrusion=e; sc.render.bake.max_ray_distance=e*2.6; sel([o,c],c); bpy.ops.object.bake(type=kind,use_clear=False); c.hide_render=True
    print(k,kind,time.time()-t,flush=True)
LV=[]; src={o.name:o for o in H}
for k in range(3): mat,low,src=parts(k,src); LV.append((low,*images(k,mat)))
for k,(low,N,K,r,nm) in enumerate(LV): k in ONLY and bake(k,'NORMAL',N,r[1],low,(6,6,8)[k])
for m in {o.data.materials[0] for o in H}:                                 # colour as light, so that the metal does not swallow it
    n,l=m.node_tree.nodes,m.node_tree.links; b=next(q for q in n if q.type=='BSDF_PRINCIPLED'); e=n.new('ShaderNodeEmission'); l.new(b.inputs['Base Color'].links[0].from_socket,e.inputs[0]); l.new(e.outputs[0],next(q for q in n if q.type=='OUTPUT_MATERIAL').inputs[0])
    for q in n:
        if q.type=='AMBIENT_OCCLUSION': q.samples=6
for k,(low,N,K,r,nm) in enumerate(LV): k in ONLY and bake(k,'EMIT',N,r[0],low,(10,8,12)[k])
for o in H: o.hide_render=True
G=[]
for k,(low,N,K,r,nm) in enumerate(LV):
    if k not in ONLY: continue
    [x.image.pack() for x in r]; K.new(r[1].outputs[0],nm.inputs['Color']); L=list(low.values()); [setattr(c,'hide_render',False) for c in L]; sel(L,L[0]); bpy.ops.object.join(); g=vl.objects.active; g.name=f'LOD{k}'; [i.__setattr__('name',f'{n}{k}') for i,n in ((r[0].image,'farbe'),(r[1].image,'normal'))]; G.append(g); g.hide_render=True
    f=os.path.join(D,f'{NAME}_lod{k}.glb'); bpy.ops.export_scene.gltf(filepath=f,use_selection=True,export_image_format='JPEG',export_jpeg_quality=90,export_animations=False); print(f,os.path.getsize(f),flush=True)
sc.cycles.samples=48
for k,g in zip(ONLY,G): g.hide_render=False; [shot.shot(os.path.join(D,f'lod{k}_{n}.jpg'),**q) for n,q in (('a',dict(yaw=0)),('b',dict(yaw=10,elev=55)))]; g.hide_render=True
print('fertig',time.time()-t)
