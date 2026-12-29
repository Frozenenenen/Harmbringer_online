"""Pewter material (dark wash in the hollows, bright edges), studio light, cameras."""
import bpy, math, os
from mathutils import Vector
def pewter(hi=.42, shine=.7, rough=.36):
    m = bpy.data.materials.new('Zinn'); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; b = next(x for x in n if x.type == 'BSDF_PRINCIPLED')
    b.inputs['Metallic'].default_value = .85
    ao = n.new('ShaderNodeAmbientOcclusion'); ao.samples = 8; ao.inputs['Distance'].default_value = .045
    big = n.new('ShaderNodeAmbientOcclusion'); big.samples = 8; big.inputs['Distance'].default_value = .16
    edge = n.new('ShaderNodeNewGeometry')                                         # pointiness: bright worn edges
    r1 = n.new('ShaderNodeValToRGB'); r1.color_ramp.elements[0].position = .42; r1.color_ramp.elements[0].color = (.006, .0065, .008, 1); r1.color_ramp.elements[1].position = .99; r1.color_ramp.elements[1].color = (hi, hi, hi * 1.02, 1)
    e = r1.color_ramp.elements.new(.78); e.color = (hi * .22, hi * .225, hi * .25, 1)
    r2 = n.new('ShaderNodeValToRGB'); r2.color_ramp.elements[0].position = .505; r2.color_ramp.elements[0].color = (0, 0, 0, 1); r2.color_ramp.elements[1].position = .60; r2.color_ramp.elements[1].color = (1, 1, 1, 1)
    r3 = n.new('ShaderNodeValToRGB'); r3.color_ramp.elements[0].position = .15; r3.color_ramp.elements[0].color = (.26, .26, .28, 1); r3.color_ramp.elements[1].position = .8; r3.color_ramp.elements[1].color = (1, 1, 1, 1)
    mul = n.new('ShaderNodeMixRGB'); mul.blend_type = 'MULTIPLY'; mul.inputs[0].default_value = 1; mix = n.new('ShaderNodeMixRGB'); mix.inputs[2].default_value = (shine, shine * .985, shine * .97, 1)
    l.new(ao.outputs['AO'], r1.inputs[0]); l.new(edge.outputs['Pointiness'], r2.inputs[0]); l.new(big.outputs['AO'], r3.inputs[0])
    l.new(r1.outputs[0], mul.inputs[1]); l.new(r3.outputs[0], mul.inputs[2]); l.new(r2.outputs[0], mix.inputs[0]); l.new(mul.outputs[0], mix.inputs[1]); at = n.new('ShaderNodeAttribute'); at.attribute_name = 'hell'; up = n.new('ShaderNodeMapRange'); dn = n.new('ShaderNodeMapRange'); dn.inputs['From Min'].default_value = -1; dn.inputs['From Max'].default_value = 0; dn.inputs['To Min'].default_value = .35
    pol = n.new('ShaderNodeMixRGB'); pol.inputs[2].default_value = (shine, shine * .985, shine * .97, 1); dk = n.new('ShaderNodeMixRGB'); dk.blend_type = 'MULTIPLY'; dk.inputs[0].default_value = 1; l.new(at.outputs['Fac'], up.inputs[0]); l.new(at.outputs['Fac'], dn.inputs[0]); l.new(up.outputs[0], pol.inputs[0]); l.new(mix.outputs[0], pol.inputs[1]); l.new(pol.outputs[0], dk.inputs[1]); l.new(dn.outputs[0], dk.inputs[2]); l.new(dk.outputs[0], b.inputs['Base Color'])
    rr = n.new('ShaderNodeMapRange'); rr.inputs['To Min'].default_value = .75; rr.inputs['To Max'].default_value = rough; l.new(ao.outputs['AO'], rr.inputs[0]); l.new(rr.outputs[0], b.inputs['Roughness'])
    return m
def studio(res=(900, 1200), samples=64):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; p = bpy.context.preferences.addons['cycles'].preferences
    try: p.compute_device_type = 'OPTIX'; p.get_devices(); [setattr(d, 'use', d.type == 'OPTIX') for d in p.devices]; s.cycles.device = 'GPU'
    except Exception as e: print('GPU', e)
    s.cycles.samples = samples; s.cycles.use_denoising = True; s.render.resolution_x, s.render.resolution_y = res; s.view_settings.view_transform = 'AgX'; s.render.image_settings.file_format = 'JPEG'; s.render.image_settings.quality = 92
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; bg = next(x for x in w.node_tree.nodes if x.type == 'BACKGROUND'); bg.inputs[0].default_value = (.86, .87, .9, 1); bg.inputs[1].default_value = .55
    for loc, e, size in (((-2.6, -3.2, 4.2), 210, 1.6), ((3.4, -2.6, 2.0), 95, 2.4), ((1.5, 3.2, 3.6), 150, 1.4)):
        d = bpy.data.lights.new('a', 'AREA'); d.energy = e; d.size = size; o = bpy.data.objects.new('a', d); o.location = loc; o.rotation_euler = (Vector((0, 0, 1.1)) - o.location).to_track_quat('-Z', 'Y').to_euler(); s.collection.objects.link(o)
def shot(path, look=(0, 0, 1.08), yaw=-22, elev=8, dist=6.2, lens=85, res=None):
    s = bpy.context.scene; c = s.camera
    if not c: c = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); s.collection.objects.link(c); s.camera = c
    c.data.lens = lens; y, e = math.radians(yaw), math.radians(elev); L = Vector(look); c.location = L + Vector((math.sin(y) * math.cos(e), -math.cos(y) * math.cos(e), math.sin(e))) * dist; c.rotation_euler = (L - c.location).to_track_quat('-Z', 'Y').to_euler()
    if res: s.render.resolution_x, s.render.resolution_y = res
    s.render.filepath = path; bpy.ops.render.render(write_still=True); print('Bild', path)
