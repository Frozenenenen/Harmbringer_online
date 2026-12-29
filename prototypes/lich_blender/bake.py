"""Game version: every part reduced on its own, one common texture, colour and normals baked from the sculpture.
Settings in the variable LICH: "<share of the triangles> <texture> <name>"."""
import bpy,sys,os,time,numpy as np; D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,D); import shot
a=os.environ.get('LICH','1 2048 lich_spiel').split(); Q,TEX,NAME=float(a[0]),int(a[1]),a[2]; t=time.time()
# triangles, scale of the texture area
PART={'Kopf':(5200,2.6),'Krone':(4200,1.9),'Stabschaedel':(1700,1.8),'Bodenschaedel':(900,1.4),'Schnallenschaedel':(350,2.4),'Rumpf':(3400,1.1),'Guertel':(1100,1.5),'Stab':(2600,1.2),'HandStab':(1700,1.7),'HandOffen':(1700,1.7),'Sockel':(2400,.9),'Amulett':(1100,3.),
      'Rock':(4600,1.),'AermelR':(1300,1.),'AermelL':(1500,1.),'Mantel':(4200,.80),'Kragen':(1300,1.2),'KragenInnen':(1300,1.4),'Wams':(1800,1.2)}
bpy.ops.wm.open_mainfile(filepath=os.path.join(D,'lich_hoch.blend')); sc=bpy.context.scene; H=[o for o in sc.objects if o.type=='MESH']; vl=bpy.context.view_layer
def sel(L,act): bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in L]; vl.objects.active=act
mat=bpy.data.materials.new('Spiel'); mat.use_nodes=True; low={}
for o in H:
    c=o.copy(); c.data=o.data.copy(); c.name='L_'+o.name; sc.collection.objects.link(c); c.data.materials.clear(); c.data.materials.append(mat); n,scale=PART[o.name]; n*=Q; sel([c],c)
    if o.name.startswith('Kragen'):                                         # the two sides of the collar lie on each other: drop the hidden ones
        import bmesh; bm=bmesh.new(); bm.from_mesh(c.data); y=bm.loops.layers.uv.active; w=(max(l[y].uv.x for f in bm.faces for l in f.loops)-.05)/2; bmesh.ops.delete(bm,geom=[f for f in bm.faces if min(l[y].uv.x for l in f.loops)>w+.02],context='FACES'); bm.to_mesh(c.data); bm.free()
    while len(c.data.polygons)>n*1.04 or any(len(p.vertices)>3 for p in list(c.data.polygons)[:9]):
        f=sum(len(p.vertices)-2 for p in c.data.polygons); m=c.modifiers.new('d','DECIMATE'); m.ratio=max(n/f,.04); m.use_collapse_triangulate=True; bpy.ops.object.modifier_apply(modifier='d')
        if len(c.data.polygons)>f*.98: break
    if not c.data.uv_layers: bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.3,island_margin=.002,area_weight=.5); bpy.ops.object.mode_set(mode='OBJECT'); real=True
    # same texture density everywhere, times the importance of the part
    me=c.data; me.calc_loop_triangles(); uv=np.empty(len(me.loops)*2,np.float32); me.uv_layers[0].data.foreach_get('uv',uv); uv=uv.reshape(-1,2); tri=np.array([x.loops[:] for x in me.loop_triangles]); q=uv[tri]; A=np.abs(np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0])).sum()/2 if q.shape[-1]==3 else np.abs((q[:,1,0]-q[:,0,0])*(q[:,2,1]-q[:,0,1])-(q[:,1,1]-q[:,0,1])*(q[:,2,0]-q[:,0,0])).sum()/2; S=sum(x.area for x in me.loop_triangles); uv*=np.sqrt(S/A)*scale; me.uv_layers[0].data.foreach_set('uv',uv.ravel()); me.uv_layers[0].name='UV'
    low[o.name]=c; print(o.name,len(me.polygons),flush=True)
L=list(low.values()); sel(L,L[0]); bpy.ops.object.shade_smooth(); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(margin=.0016,rotate=True); bpy.ops.object.mode_set(mode='OBJECT'); print('UV',time.time()-t,flush=True)
N,K=mat.node_tree.nodes,mat.node_tree.links; B=next(q for q in N if q.type=='BSDF_PRINCIPLED')
def img(n,nc):
    i=bpy.data.images.new(n,TEX,TEX)
    if nc: i.colorspace_settings.name='Non-Color'
    return i
IC,IN=img('farbe',False),img('normal',True); tc,tn=N.new('ShaderNodeTexImage'),N.new('ShaderNodeTexImage'); tc.image,tn.image=IC,IN; K.new(tc.outputs[0],B.inputs['Base Color'])
sc.render.bake.use_selected_to_active=True; sc.render.bake.margin=6; sc.render.bake.use_clear=False
for c in L: c.hide_render=True
def bake(kind,node,samples):
    sc.cycles.samples=samples; N.active=node
    for o in H: c=low[o.name]; c.hide_render=False; e=max(.0035,min(.012,max(o.dimensions)*.03)); sc.render.bake.cage_extrusion=e; sc.render.bake.max_ray_distance=e*2.6; sel([o,c],c); bpy.ops.object.bake(type=kind,use_clear=False); c.hide_render=True
    print(kind,time.time()-t,flush=True)
bake('NORMAL',tn,6)
for m in {o.data.materials[0] for o in H}:                                 # colour as light, so that the metal does not swallow it
    n,l=m.node_tree.nodes,m.node_tree.links; b=next(q for q in n if q.type=='BSDF_PRINCIPLED'); e=n.new('ShaderNodeEmission'); l.new(b.inputs['Base Color'].links[0].from_socket,e.inputs[0]); l.new(e.outputs[0],next(q for q in n if q.type=='OUTPUT_MATERIAL').inputs[0])
    for q in n:
        if q.type=='AMBIENT_OCCLUSION': q.samples=6
bake('EMIT',tc,10)
[i.pack() for i in (IC,IN)]; nm=N.new('ShaderNodeNormalMap'); K.new(tn.outputs[0],nm.inputs['Color']); K.new(nm.outputs[0],B.inputs['Normal']); B.inputs['Roughness'].default_value=.42; B.inputs['Metallic'].default_value=.85
for o in H: o.hide_render=True
for c in L: c.hide_render=False
sel(L,L[0]); bpy.ops.object.join(); G=vl.objects.active; G.name=NAME; print('Dreiecke',len(G.data.polygons)); bpy.ops.export_scene.gltf(filepath=os.path.join(D,NAME+'.glb'),use_selection=True,export_image_format='JPEG',export_jpeg_quality=90,export_animations=False)
sc.cycles.samples=48; shot.shot(os.path.join(D,NAME+'_1.jpg'),yaw=0); shot.shot(os.path.join(D,NAME+'_2.jpg'),look=(0,-.03,1.75),dist=2.6,yaw=-10); shot.shot(os.path.join(D,NAME+'_3.jpg'),yaw=35); print('fertig',os.path.getsize(os.path.join(D,NAME+'.glb')),time.time()-t)
