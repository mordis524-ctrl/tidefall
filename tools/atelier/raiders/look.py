# THE PAINT. The sculpts came with a sheet of 32 flat colors. Here every color gets its new one (the Captain's: sea green, navy, gold, a little red), and then the whole
# body is painted once into a picture of its own: shade where parts meet, light on the edges, the top brighter than the underside, wet and dark toward the hem.
import bpy, numpy as np, math
def hexc(h): h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]; return np.array([x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c])
NAVY, NAVY2, DEEP, SKIN, SKIN2, SKIN3, SKIN4 = '#2b4798', '#3b5db2', '#1d2d6e', '#58b295', '#38877a', '#96dcbc', '#246264'
GOLD, GOLD2, RED, RED2, INK, CREAM = '#f0a62c', '#ffd15c', '#cc2630', '#97182c', '#114255', '#f3dcae'
SHEET = { 0: NAVY, 1: NAVY2, 2: DEEP, 3: '#5a7ccc', 4: SKIN, 5: SKIN2, 6: SKIN3, 7: SKIN4, 8: INK, 9: '#2d4a62', 10: '#5cfff0', 11: CREAM, 12: '#fff6dc', 13: '#cfa56a', 14: '#8f5632', 15: '#5c342c',
          16: '#8a5132', 17: '#b56d3a', 18: '#e09a56', 19: GOLD, 20: GOLD2, 21: '#2e3a66', 22: '#242c54', 23: '#2f9a62', 24: '#9ad650', 25: '#d9c7b4', 26: '#fff0dc', 27: '#4a5876', 28: '#c4dce0', 29: '#d3e4f4', 30: '#c0402e', 31: '#e8954a' }
def oneCell(o, c):          # a new part gets a spot on the old color sheet, like everything else
    me = o.data; uv = me.uv_layers[0] if me.uv_layers else me.uv_layers.new(name='UVMap'); u, v = (c % 8 + .5) / 8, 1 - (c // 8 + .5) / 4
    for l in uv.data: l.uv = (u, v)
def join(o, more):
    bpy.ops.object.select_all(action='DESELECT'); name = o.data.uv_layers[0].name
    for m in more: m.data.uv_layers[0].name = name; m.select_set(True)
    o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.join()

def tidy(o):          # one skin per part, everything facing outward (half of the sculpt was mirrored and lay inside out), sharp edges stay sharp
    import bmesh; b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.remove_doubles(b, verts=b.verts, dist=2e-5); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free(); me = o.data
    if me.has_custom_normals: bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.mesh.customdata_custom_splitnormals_clear()
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.shade_smooth_by_angle(angle=math.radians(46))
# which parts get another color than the sheet says: (who, piece) -> cell color, or None
def own(name, p):
    c, x, y, z = p.main, *p.mid; cuff = {1, 2, 0} <= set(p.cells) and len(p.cells) == 3 and p.bone and p.bone.startswith('Fore')
    if cuff: return { 0: RED, 1: RED, 2: RED2 }
    if name == 'Hauler':
        if c == 2 and p.bone == 'Spine': return { 2: GOLD }                                   # lapels with a gold edge
        if c == 1 and p.bone == 'Spine': return { 1: RED }
        if c == 1 and p.bone and p.bone.startswith('Tail'): return { 1: GOLD }               # the edge of the coat
        if c in (14, 15) and p.bone == 'Spine' and y < -.1 and abs(x) < .2 and len(p.faces) > 20 and p.hi[0] - p.lo[0] < .4: return { c: '#74283a' }          # waistcoat
    if name == 'Harpooner':
        if c in (1, 2) and p.bone == 'Spine' and y < -.08: return { c: RED }                 # lapels
        if c in (1, 2, 3) and p.bone and p.bone.startswith(('Tail', 'Hem', 'Hips')): return { c: GOLD }
    if name == 'TableBoy' and c in (1, 2) and p.bone == 'Spine': return { c: RED }
    if name == 'Cook' and c in (1, 2, 3) and p.bone == 'Spine': return { c: RED }
    return None
# gold along an edge: the coat's hems and the cuffs' rims. Gives every point 0..1, and the paint puts gold where it is over a half
def trims(name, o, p, me, trim):
    if p.bone is None: return
    verts, co = p.verts, p.co; cuff = {1, 2, 0} <= set(p.cells) and len(p.cells) == 3 and p.bone.startswith('Fore')
    if name == 'TableBoy' and p.main == 0 and p.bone in ('Spine', 'Hips') and p.hi[2] - p.lo[2] > .2:
        for v, c in zip(verts, co): trim[v] = max(trim[v], 1 - (c[2] - p.lo[2]) / .10)
    if p.main == 0 and p.bone.startswith(('Tail', 'Hem')) or name == 'Hauler' and p.main == 0 and p.bone == 'Hips':          # hems: the ring of points at the open lower edge
        cnt = {}
        key = lambda i: tuple(round(q, 4) for q in me.vertices[i].co)
        for i in p.faces:
            vs = me.polygons[i].vertices
            for a, b in zip(vs, list(vs[1:]) + [vs[0]]): k = frozenset((key(a), key(b))); cnt[k] = cnt.get(k, 0) + 1
        rim = np.array([q for k, n in cnt.items() if n == 1 for q in k if q[2] < p.lo[2] + .42 * (p.hi[2] - p.lo[2])] or [[0, 0, -9]])
        if len(rim) < 3: low = np.array([c for c in co if c[2] < p.lo[2] + .12]); rim = low
        for v, c in zip(verts, co): trim[v] = max(trim[v], 1 - np.sqrt(((rim - c) ** 2).sum(1)).min() / (.085 if name == 'Harpooner' else .11))

def material(img, alone):
    m = bpy.data.materials.new('paint'); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; N.clear()
    def nd(t, **k):
        n = N.new(t)
        for a, b in k.items():
            if a.startswith('i_'): n.inputs[a[2:].replace('_', ' ')].default_value = b
            else: setattr(n, a, b)
        return n
    def math_(op, a, b=None, c=None):
        n = nd('ShaderNodeMath', operation=op)
        for i, v in enumerate((a, b, c)):
            if v is None: continue
            if isinstance(v, (int, float)): n.inputs[i].default_value = v
            else: L.new(v, n.inputs[i])
        return n.outputs[0]
    def mix(kind, f, a, b):
        n = nd('ShaderNodeMix', data_type='RGBA', blend_type=kind, clamp_result=False)
        for i, v in ((0, f), (6, a), (7, b)):
            if isinstance(v, (int, float)): n.inputs[i].default_value = v
            elif isinstance(v, tuple): n.inputs[i].default_value = v
            else: L.new(v, n.inputs[i])
        return n.outputs[2]
    def ramp(x, a, b): n = nd('ShaderNodeMapRange', interpolation_type='SMOOTHSTEP'); L.new(x, n.inputs[0]); n.inputs[1].default_value = a; n.inputs[2].default_value = b; return n.outputs[0]
    col = nd('ShaderNodeAttribute', attribute_name='col'); info = nd('ShaderNodeAttribute', attribute_name='info'); sp = nd('ShaderNodeSeparateColor'); L.new(info.outputs['Color'], sp.inputs[0]); trim, wet, plain = sp.outputs
    geo = nd('ShaderNodeNewGeometry'); pos = nd('ShaderNodeSeparateXYZ'); L.new(geo.outputs['Position'], pos.inputs[0]); nrm = nd('ShaderNodeSeparateXYZ'); L.new(geo.outputs['Normal'], nrm.inputs[0]); keep = math_('SUBTRACT', 1, plain)
    def noise(scale, detail=3, stretch=None):
        n = nd('ShaderNodeTexNoise', i_Scale=scale, i_Detail=detail)
        if stretch: mp = nd('ShaderNodeMapping'); mp.inputs['Scale'].default_value = stretch; L.new(geo.outputs['Position'], mp.inputs[0]); L.new(mp.outputs[0], n.inputs['Vector'])
        else: L.new(geo.outputs['Position'], n.inputs['Vector'])
        return n.outputs[0]
    n1, n2 = noise(5), noise(16, 2, (1, 1, .35)); c = col.outputs['Color']
    wob = math_('ADD', trim, math_('MULTIPLY', math_('SUBTRACT', n2, .5), .28)); c = mix('MIX', ramp(wob, .50, .54), c, (*hexc(GOLD), 1))          # the gold edge
    c = mix('MULTIPLY', math_('MULTIPLY', keep, ramp(n1, .62, .36)), c, (.62, .72, .86, 1)); c = mix('MULTIPLY', math_('MULTIPLY', keep, ramp(n2, .50, .72)), c, (1.28, 1.26, 1.14, 1))          # brush
    up = ramp(nrm.outputs[2], -.7, .9); c = mix('MULTIPLY', math_('MULTIPLY', keep, math_('SUBTRACT', 1, up)), c, (.60, .66, .92, 1)); c = mix('MULTIPLY', math_('MULTIPLY', keep, ramp(nrm.outputs[2], .15, 1)), c, (1.62, 1.45, 1.12, 1))          # a painted sky above
    ao = nd('ShaderNodeAmbientOcclusion', samples=16, only_local=False); ao.inputs['Distance'].default_value = .22; dark = math_('MULTIPLY', keep, math_('SUBTRACT', 1, ramp(ao.outputs['AO'], .05, .80))); c = mix('MULTIPLY', dark, c, (.24, .27, .50, 1))
    c = mix('MULTIPLY', math_('MULTIPLY', keep, ramp(geo.outputs['Pointiness'], .53, .66)), c, (1.55, 1.5, 1.3, 1)); c = mix('MULTIPLY', math_('MULTIPLY', keep, math_('MULTIPLY', ramp(geo.outputs['Pointiness'], .47, .38), .5)), c, (.3, .4, .6, 1))
    c = mix('MIX', math_('MULTIPLY', keep, math_('MULTIPLY', wet, .80)), c, mix('MULTIPLY', 1, c, (.20, .46, .55, 1)))          # soaked at the bottom
    em = nd('ShaderNodeEmission'); L.new(c, em.inputs[0]); o = nd('ShaderNodeOutputMaterial'); L.new(em.outputs[0], o.inputs[0]); t = nd('ShaderNodeTexImage', image=img); t.select = True; N.active = t; return m

def paint(name, objs, pieces, file, size=1024):
    top = max((o.matrix_world @ v.co).z for o in objs for v in o.data.vertices); headUp = 2.0
    for o in objs:
        tidy(o); me = o.data; P = pieces(o); nv = len(me.vertices); trim = np.zeros(nv); col = np.ones((len(me.loops), 4), np.float32); info = np.zeros((len(me.loops), 4), np.float32); extra = me.color_attributes.get('face'); fc = None
        if extra: fc = np.empty(len(me.loops) * 4, np.float32); extra.data.foreach_get('color', fc); fc = fc.reshape(-1, 4)
        from raiders import cell
        for p in P:
            re = own(name, p) or {}; trims(name, o, p, me, trim)
            for i in p.faces:
                q = me.polygons[i]; c = cell(me, q); h = hexc(re.get(c, SHEET[c]))
                for l in q.loop_indices: col[l, :3] = h; info[l, 2] = 1 if c == 10 else 0
        W = np.array(o.matrix_world)
        for l in me.loops:
            z = (o.matrix_world @ me.vertices[l.vertex_index].co).z; info[l.index, 0] = np.clip(trim[l.vertex_index], 0, 1); info[l.index, 1] = np.clip(1 - z / (.34 * top), 0, 1) ** 1.2
        if fc is not None: w = fc[:, 3:4]; col[:, :3] = col[:, :3] * (1 - w) + fc[:, :3] * w; info[:, 2] = np.where(fc[:, 3] > 1.5, 1, np.where(fc[:, 3] > .98, .62, info[:, 2]))
        for n, d in (('col', col), ('info', info)): a = me.color_attributes.new(n, 'FLOAT_COLOR', 'CORNER'); a.data.foreach_set('color', d.ravel())
    # a sheet of its own for every body: faces get more room than coats
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True); me = o.data; new = me.uv_layers.new(name='paint'); me.uv_layers.active = new
    bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(62), island_margin=.0015, area_weight=.4); bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode='OBJECT')
    for o in objs:          # heads and hands twice as fine
        me = o.data; uv = me.uv_layers['paint'].data; gi = { g.index for g in o.vertex_groups if g.name in ('Head',) }
        for q in me.polygons:
            if gi and all(any(g.group in gi and g.weight > .5 for g in me.vertices[v].groups) for v in q.vertices):
                for l in q.loop_indices: uv[l].uv = (uv[l].uv[0] * 1.9, uv[l].uv[1] * 1.9)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(margin=.003, rotate=True); bpy.ops.object.mode_set(mode='OBJECT')
    img = bpy.data.images.new('paint_' + name, size, size); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 12; sc.render.bake.margin = 5; m = material(img, True)
    for o in objs: o.data.materials.clear(); o.data.materials.append(m)
    for k, o in enumerate(objs):
        for q in objs: q.hide_render = q is not o
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; sc.render.bake.use_clear = k == 0; bpy.ops.object.bake(type='EMIT')
    img.filepath_raw = file; img.file_format = 'PNG'; img.save()
    f = bpy.data.materials.new('crew_' + name.lower()); f.use_nodes = True; b = next(n for n in f.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); t = f.node_tree.nodes.new('ShaderNodeTexImage'); t.image = img; f.node_tree.links.new(t.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .8; b.inputs['Metallic'].default_value = 0
    for o in objs:
        me = o.data; o.hide_render = False; me.materials.clear(); me.materials.append(f)
        for a in ('col', 'info', 'face'):
            if a in me.color_attributes: me.color_attributes.remove(me.color_attributes[a])
        for u in [u.name for u in me.uv_layers if u.name != 'paint']: me.uv_layers.remove(me.uv_layers[u])
