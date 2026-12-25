# The clouds over the Dandledown: six cumulus clouds, built from balls, roughened and rendered in Blender (Cycles) as real fog that the sun shines into.
#   python3 tools/atelier/bloomland/clouds.py <folder> [samples] [which,which]     then: tools/atelier/bloomland/clouds_pack.py <folder> <out.webp>
# Light like in the game when one looks north: the sun stands behind the left shoulder. Every cloud is its own transparent picture, 1024 x 640.
import bpy, sys, math, random, time
from mathutils import noise, Vector
out = sys.argv[1]; spp = int(sys.argv[2]) if len(sys.argv) > 2 else 64; which = [int(i) for i in sys.argv[3].split(',')] if len(sys.argv) > 3 else range(6)
#        wide  tall  balls  seed  humps: [x, height, width]
KINDS = [(9.6, 9.0, 330, 3, [(-3.0, 7.0, 2.4), (.6, 11.0, 2.3), (3.6, 7.6, 2.0), (-6.4, 3.4, 2.2), (6.8, 3.6, 2.0)]),        # a tower
         (10.6, 5.0, 300, 5, [(-6.6, 3.2, 2.4), (-2.6, 6.2, 2.3), (1.6, 4.4, 2.2), (5.2, 5.4, 1.9), (8.4, 2.4, 1.8)]),       # a long bank
         (8.4, 6.0, 220, 8, [(-1.6, 7.6, 2.2), (2.6, 5.0, 2.1), (-5.2, 3.4, 1.9), (5.8, 2.6, 1.7)]),
         (10.6, 3.0, 240, 12, [(-6.6, 2.4, 2.6), (-1.6, 3.4, 2.6), (3.4, 2.6, 2.6), (7.6, 2.0, 2.2)]),                            # flat, for the sea of clouds
         (9.6, 10.0, 340, 21, [(2.2, 12.0, 2.2), (-1.4, 8.6, 2.3), (5.4, 6.4, 2.1), (-5.0, 5.0, 2.2), (-8.0, 2.4, 1.6)]),
         (7.0, 3.0, 120, 33, [(-1.6, 3.8, 1.8), (2.2, 2.6, 1.8), (-4.8, 1.6, 1.4)])]
for n in which:
    t0 = time.time(); bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; r = random.Random(KINDS[n][3]); wide, tall, balls, seed, humps = KINDS[n]
    crest = lambda x: max([h * math.exp(-((x - a) / w) ** 2) for a, h, w in humps] + [.5]) * max(0, 1 - (abs(x) / wide) ** 6)
    objs = []
    for i in range(balls):
        x = r.uniform(-1, 1) * wide * .93; top = crest(x); y = top * r.random() ** .55; d = r.gauss(0, 1.1) * (1.0 - .3 * y / max(tall, 1)); q = r.uniform(.62, 1.25) * (1.12 - .35 * y / (tall + 1.5)) * (1.0 if top > 1.2 else .62)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=18, ring_count=10, radius=q, location=(x, d, max(q * .38, y - q * .4))); objs.append(bpy.context.object)
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join(); o = bpy.context.object; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = .095; bpy.ops.object.modifier_apply(modifier='r')
    me = o.data; no = [v.normal.copy() for v in me.vertices]
    for v, nn in zip(me.vertices, no):                                                  # cauliflower: round bumps on round bumps
        p = v.co; b = 0
        for f, a in ((.70, .55), (1.5, .34), (3.1, .17), (6.0, .07)):
            c, _ = noise.voronoi(p * f + Vector((seed, 0, 0)))[:2]; b += a * (1 - min(1, c[0] * 1.55)) - a * .35
        low = min(1, max(0, p.z / .8)); v.co = p + nn * b * (.25 + .75 * low); v.co.z = max(v.co.z, -.12 + .1 * noise.noise(p * .8))
    bpy.ops.object.shade_smooth()
    mat = bpy.data.materials.new('fog'); mat.use_nodes = True; N = mat.node_tree; N.nodes.clear(); O = N.nodes.new('ShaderNodeOutputMaterial'); V = N.nodes.new('ShaderNodeVolumeScatter'); V.inputs['Density'].default_value = 2.6; V.inputs['Anisotropy'].default_value = .25; V.inputs['Color'].default_value = (.995, .995, .998, 1); N.links.new(V.outputs[0], O.inputs['Volume']); me.materials.clear(); me.materials.append(mat)
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; W = w.node_tree; bg = W.nodes['Background'] if 'Background' in W.nodes else W.nodes.new('ShaderNodeBackground'); tc = W.nodes.new('ShaderNodeTexCoord'); se = W.nodes.new('ShaderNodeSeparateXYZ'); cr = W.nodes.new('ShaderNodeValToRGB'); W.links.new(tc.outputs['Generated'], se.inputs[0]); W.links.new(se.outputs['Z'], cr.inputs[0]); W.links.new(cr.outputs[0], bg.inputs[0]); e = cr.color_ramp.elements; e[0].color = (.62, .56, .86, 1); e[1].color = (.30, .55, 1, 1); bg.inputs[1].default_value = .62
    if not any(l.to_node.type == 'OUTPUT_WORLD' for l in W.links): wo = W.nodes.new('ShaderNodeOutputWorld'); W.links.new(bg.outputs[0], wo.inputs[0])
    s = bpy.data.lights.new('sun', 'SUN'); s.energy = 4.4; s.color = (1, .90, .70); s.angle = .05; so = bpy.data.objects.new('sun', s); sc.collection.objects.link(so); so.rotation_euler = Vector((.80, .42, -.60)).to_track_quat('-Z', 'Y').to_euler()
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = 24; co = bpy.data.objects.new('c', c); sc.collection.objects.link(co); co.location = (0, -30, 6.6); co.rotation_euler = (math.radians(90), 0, 0); sc.camera = co
    sc.render.engine = 'CYCLES'; C = sc.cycles; C.device = 'CPU'; C.samples = spp; C.use_denoising = True; C.max_bounces = 14; C.volume_bounces = 12; C.volume_max_steps = 64; C.use_adaptive_sampling = True; C.adaptive_threshold = .04
    sc.render.resolution_x, sc.render.resolution_y = 1024, 640; sc.render.film_transparent = True; sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.filepath = f'{out}/cloud{n}.png'
    bpy.ops.render.render(write_still=True); print('cloud', n, round(time.time() - t0), 's', len(me.vertices), flush=True)
