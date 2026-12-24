"""The crystal flames of the souls, cut and lit in Blender.   python3 tools/atelier/souls/flame.py [small boss] [--draft]
Each flame is a few curved crystal tongues with a flat face in front for the mark. Cycles lights it as real glass with a
fire inside; that light is kept as one grey picture (assets/art/souls/flame_<shape>.webp), laid straight onto the front of the mesh.
The game colors the grey with the rarity (js/souls/soulFlame.js), so four rarities share one picture.
Out: assets/models/blender/souls.glb = flame_<shape>, mark_<soul>, seat_<soul> (the dark or bright bed under the mark).
Meters: the front face (where the mark sits) is centered on 0, 0."""
import sys, os, json, math, random, struct
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh, numpy as np
from mathutils import Vector
from pathlib import Path
from marks import MARKS
from cut import cuts
ROOT = Path(__file__).resolve().parents[3]; ART = ROOT/'assets/art/souls'; ART.mkdir(parents=True, exist_ok=True)
DRAFT = '--draft' in sys.argv

# A tongue: points (x, y, half width, half depth) from the root to the tip, z = how far in front it stands, seed for the cut.
TABLE = .135          # depth of the front face
BIG = dict(captain='boss')      # souls that burn in a bigger flame
SHAPES = {
 'small': dict(size=(1.3, 1.8), mark=(0, -.02, .345), fire=.27, power=1, tongues=[
    dict(z=0, table=True, p=[(.03,-.6,.0,.0),(.02,-.52,.17,.08),(0,-.34,.35,TABLE),(0,-.02,.40,TABLE),(.0,.24,.33,TABLE),(.06,.43,.225,.115),(.13,.62,.14,.08),(.13,.8,.085,.055),(.05,.96,.045,.03),(-.09,1.08,0,0)]),
    dict(z=-.06, p=[(-.02,-.56,.0,.0),(-.22,-.44,.13,.08),(-.37,-.25,.14,.1),(-.45,-.02,.12,.09),(-.45,.19,.085,.065),(-.38,.35,.05,.04),(-.27,.46,.025,.02),(-.31,.6,0,0)]),
    dict(z=-.05, p=[(.05,-.56,.0,.0),(.24,-.42,.12,.08),(.38,-.24,.12,.09),(.45,-.05,.1,.075),(.44,.12,.065,.05),(.37,.25,.035,.03),(.45,.42,0,0)]),
    dict(z=-.17, p=[(-.25,.12,.0,.0),(-.24,.29,.11,.07),(-.23,.48,.1,.065),(-.17,.64,.06,.045),(-.06,.74,.03,.02),(-.12,.88,0,0)]),
 ]),
 'boss': dict(size=(1.9, 2.4), mark=(0, -.04, .475), fire=.44, power=1.45, tongues=[
    dict(z=0, table=True, p=[(.02,-.84,.0,.0),(.01,-.73,.24,.11),(0,-.47,.48,.18),(0,-.03,.55,.18),(.0,.33,.46,.18),(-.08,.6,.32,.15),(-.17,.87,.2,.11),(-.17,1.1,.12,.075),(-.05,1.29,.06,.04),(.14,1.45,0,0)]),
    dict(z=-.08, p=[(-.05,-.8,.0,.0),(-.33,-.62,.17,.11),(-.54,-.36,.19,.13),(-.65,-.04,.17,.12),(-.66,.26,.12,.09),(-.56,.5,.075,.055),(-.4,.66,.035,.03),(-.46,.88,0,0)]),
    dict(z=-.08, p=[(.05,-.8,.0,.0),(.33,-.62,.17,.11),(.54,-.38,.19,.13),(.66,-.08,.17,.12),(.68,.2,.12,.09),(.6,.42,.075,.055),(.5,.58,.035,.03),(.62,.8,0,0)]),
    dict(z=-.14, p=[(-.36,-.62,.0,.0),(-.62,-.46,.1,.07),(-.8,-.24,.1,.07),(-.86,0,.065,.05),(-.8,.17,.035,.03),(-.88,.34,0,0)]),
    dict(z=-.14, p=[(.36,-.62,.0,.0),(.62,-.48,.1,.07),(.79,-.28,.09,.06),(.85,-.08,.055,.04),(.79,.07,.03,.025),(.9,.22,0,0)]),
    dict(z=-.24, p=[(-.42,.2,.0,.0),(-.4,.42,.13,.08),(-.4,.68,.14,.09),(-.36,.9,.08,.06),(-.24,1.04,.04,.03),(-.32,1.24,0,0)]),
    dict(z=-.24, p=[(.42,.18,.0,.0),(.39,.4,.13,.08),(.38,.62,.13,.08),(.36,.82,.08,.055),(.25,.97,.04,.03),(.3,1.16,0,0)]),
 ]),
}
def tongue(t, seed):
    """six-sided rings along the spine: flat in front, a ridge at each side; every other band is cut on the slant"""
    r = random.Random(seed); P = t['p']; V = []; F = []
    for i, (x, y, w, d) in enumerate(P):
        if w == 0: V.append([(x, y, t['z'])]); continue
        k = .6 if t.get('table') and .13 <= d else r.uniform(.22, .5); e = 0 if t.get('table') and d >= .13 else r.uniform(-.25, .25)*w
        tilt = 0 if t.get('table') else r.uniform(-.05, .05)
        V.append([(x-w, y+tilt, t['z']), (x-w*k+e, y-tilt*.5, t['z']+d), (x+w*k+e, y+tilt, t['z']+d), (x+w, y-tilt, t['z']), (x+w*k, y, t['z']-d), (x-w*k, y, t['z']-d)])
    for a, b in zip(V, V[1:]):
        for j in range(6):
            n = (j+1) % 6
            if len(a) == 1: F.append((a[0], b[n], b[j]))
            elif len(b) == 1: F.append((a[j], a[n], b[0]))
            elif j == 1 and t.get('table') and abs(a[1][2]-b[1][2]) < 1e-6: F.append((a[j], a[n], b[n], b[j]))
            elif (j+len(F)) % 2: F += [(a[j], a[n], b[n]), (a[j], b[n], b[j])]
            else: F += [(a[j], a[n], b[j]), (a[n], b[n], b[j])]
    return F
def mesh(name, faces, scale=1):
    pts = []; fs = []
    for f in faces: fs.append(tuple(range(len(pts), len(pts)+len(f)))); pts += [(x*scale, -z*scale, y*scale) for x, y, z in f]
    m = bpy.data.meshes.new(name); m.from_pydata(pts, [], fs); o = bpy.data.objects.new(name, m); bpy.context.collection.objects.link(o)
    b = bmesh.new(); b.from_mesh(m); bmesh.ops.remove_doubles(b, verts=list(b.verts), dist=1e-5); bmesh.ops.recalc_face_normals(b, faces=list(b.faces)); b.to_mesh(m); b.free(); return o

def node_mat(name, build):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); out = t.nodes.new('ShaderNodeOutputMaterial'); build(t, out); return m
def glass(t, out):
    g = t.nodes.new('ShaderNodeBsdfGlass'); g.inputs['IOR'].default_value = 1.42; g.inputs['Roughness'].default_value = .02; g.inputs['Color'].default_value = (.97, .97, .97, 1)
    gl = t.nodes.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = .08; mx = t.nodes.new('ShaderNodeMixShader'); mx.inputs[0].default_value = .16
    t.links.new(g.outputs[0], mx.inputs[1]); t.links.new(gl.outputs[0], mx.inputs[2]); t.links.new(mx.outputs[0], out.inputs[0])
def emit(v):
    def f(t, out): e = t.nodes.new('ShaderNodeEmission'); e.inputs[1].default_value = v; t.links.new(e.outputs[0], out.inputs[0])
    return f
def bake(shape, S, objs):
    """light the glass, look at it straight from the front, keep the grey"""
    sc = bpy.context.scene; W, H = S['size']; px = 320
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 48 if DRAFT else 400; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 14; sc.cycles.transmission_bounces = 12
    sc.cycles.caustics_refractive = True; sc.cycles.sample_clamp_indirect = 4
    sc.render.resolution_x = px; sc.render.resolution_y = round(px*H/W); sc.render.film_transparent = True; sc.cycles.film_transparent_glass = False; sc.view_settings.view_transform = 'Standard'
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); bpy.context.collection.objects.link(cam); sc.camera = cam
    cam.data.type = 'ORTHO'; cam.data.ortho_scale = max(W, H); cy = S['cy']; cam.location = (0, -6, cy); cam.rotation_euler = (math.pi/2, 0, 0)
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.05, .05, .05, 1)
    extra = [cam]
    def panel(loc, size, power, to=(0, 0, 0)):
        l = bpy.data.lights.new('l', 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y = size; l.energy = power; o = bpy.data.objects.new('l', l); bpy.context.collection.objects.link(o)
        o.location = loc; o.rotation_euler = (Vector(to)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); extra.append(o)
    panel((-2.2, -2.4, 2.6), (1.2, .5), 34); panel((2.6, -1.4, .4), (.35, 2.2), 14); panel((.3, 2.2, -1.6), (2.2, .7), 18); panel((-2.6, 1.2, .4), (.3, 2.4), 12)
    # the fire: a soft glowing sheet behind the glass, brightest low in the middle. Only the crystal sees it.
    def fire(t, out):
        N = t.nodes.new; L = t.links.new; g = N('ShaderNodeNewGeometry'); m = N('ShaderNodeMapping'); m.vector_type = 'POINT'
        k = S['fire']*2.9; low = -S['fire']*1.25
        m.inputs['Location'].default_value = (0, 0, -low/(k*1.5)); m.inputs['Scale'].default_value = (1/k, 0, 1/(k*1.5))
        nm = N('ShaderNodeMapping'); q = 1/S['fire']; nm.inputs['Scale'].default_value = (q*.95, 0, q*.3); nz = N('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.6; nz.inputs['Detail'].default_value = 1.5; nz.inputs['Distortion'].default_value = .9
        gr = N('ShaderNodeTexGradient'); gr.gradient_type = 'SPHERICAL'; mr = N('ShaderNodeMapRange'); mr.inputs[1].default_value = .36; mr.inputs[2].default_value = .64; mr.inputs[3].default_value = .45; mr.inputs[4].default_value = 1.25
        mu = N('ShaderNodeMath'); mu.operation = 'MULTIPLY'; ad = N('ShaderNodeMath'); ad.inputs[1].default_value = .035; e = N('ShaderNodeEmission'); e.inputs[1].default_value = S['power']
        L(g.outputs['Position'], m.inputs[0]); L(m.outputs[0], gr.inputs[0]); L(g.outputs['Position'], nm.inputs[0]); L(nm.outputs[0], nz.inputs[0]); L(nz.outputs[0], mr.inputs[0])
        L(gr.outputs[1], mu.inputs[0]); L(mr.outputs[0], mu.inputs[1]); L(mu.outputs[0], ad.inputs[0]); L(ad.outputs[0], e.inputs[0]); L(e.outputs[0], out.inputs[0])
    bpy.ops.mesh.primitive_plane_add(size=9, location=(0, .55, 0), rotation=(math.pi/2, 0, 0)); o = bpy.context.object; o.data.materials.append(node_mat('fire', fire)); o.visible_camera = False; o.visible_diffuse = False; extra.append(o)
    gm = node_mat('glass', glass)
    for o in objs: o.data.materials.clear(); o.data.materials.append(gm)
    f = f'/tmp/soul_{shape}.png'; sc.render.filepath = f; sc.render.image_settings.color_mode = 'RGBA'; bpy.ops.render.render(write_still=True)
    for o in extra: bpy.data.objects.remove(o)
    return f
def lay(o, S):
    """drop what the camera never sees (a soul always faces it) and lay the picture straight onto the front"""
    b = bmesh.new(); b.from_mesh(o.data); b.normal_update(); W, H = S['size']
    bmesh.ops.delete(b, geom=[f for f in b.faces if f.normal.y > .55], context='FACES'); bmesh.ops.triangulate(b, faces=list(b.faces))
    uv = b.loops.layers.uv.new('UVMap')
    for f in b.faces:
        f.smooth = False
        for l in f.loops: l[uv].uv = (l.vert.co.x/W+.5, (l.vert.co.z-S['cy'])/H+.5)
    b.to_mesh(o.data); b.free()
def cutting(name, mark, S, grow, z):
    """a mark, or its bed: u = brightness of that corner, v = how deep it is cut"""
    k = S['mark'][2]; T = cuts(mark, grow); z += S['tongues'][0]['z']+max(p[3] for p in S['tongues'][0]['p'])
    x, y = S['mark'][:2]; pts = [(q[0]*k+x, -z, q[1]*k+y) for t, _ in T for q in t]; m = bpy.data.meshes.new(name); m.from_pydata(pts, [], [(i, i+1, i+2) for i in range(0, len(pts), 3)])
    L = m.uv_layers.new(); L.data.foreach_set('uv', np.array([(v, q[2]) for t, vs in T for q, v in zip(t, vs)], 'f').ravel())
    b = bmesh.new(); b.from_mesh(m); bmesh.ops.remove_doubles(b, verts=list(b.verts), dist=1e-5); b.normal_update(); bmesh.ops.reverse_faces(b, faces=[f for f in b.faces if f.normal.y > 0])
    for f in b.faces: f.smooth = True   # its light is in u: smooth faces share their corners, so the file stays small
    b.to_mesh(m); b.free()
    o = bpy.data.objects.new(name, m); bpy.context.collection.objects.link(o); return o
if __name__ == '__main__':
    from PIL import Image
    only = [a for a in sys.argv[1:] if a in SHAPES] or list(SHAPES)
    bpy.ops.wm.read_factory_settings(use_empty=True); keep = []
    for shape in SHAPES:
        S = SHAPES[shape]; ys = [p[1] for t in S['tongues'] for p in t['p']]; S['cy'] = (min(ys)+max(ys))/2
        objs = [mesh(f'{shape}{i}', tongue(t, 7*i+len(shape))) for i, t in enumerate(S['tongues'])]
        if shape in only and '--nobake' not in sys.argv:
            im = Image.open(bake(shape, S, objs)); g = im.convert('RGBA'); a = np.array(g).astype(float)
            # carry the edge color outward so no dark line shows at the silhouette
            al = a[..., 3:]/255; c = a[..., :3]*al; w = al.copy()
            for _ in range(24):
                for ax, d in ((0, 1), (0, -1), (1, 1), (1, -1)): c2, w2 = np.roll(c, d, ax), np.roll(w, d, ax); e = w < .02; c = np.where(e, c2, c); w = np.where(e, w2, w)
            Image.fromarray(np.clip(c/np.maximum(w, .02), 0, 255).astype('uint8')).convert('L').convert('RGB').save(ART/f'flame_{shape}.webp', quality=86)
        for o in objs: o.data.materials.clear(); lay(o, S)
        bpy.ops.object.select_all(action='DESELECT')
        for o in objs: o.select_set(True)
        bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join(); objs[0].name = objs[0].data.name = 'flame_'+shape; keep.append(objs[0])
    for name, m in MARKS.items():
        S = SHAPES[BIG.get(name, 'small')]; keep += [cutting('seat_'+name, m, S, .055, .008), cutting('mark_'+name, m, S, 0, .014)]
    out = ROOT/'assets/models/blender/souls.glb'
    bpy.ops.export_scene.gltf(filepath=str(out), export_format='GLB', export_yup=True, export_materials='NONE', export_animations=False)
    for o in keep: print(o.name, len(o.data.polygons), 'triangles')
    print(out.stat().st_size, 'bytes', {k: (v['size'], round(v['cy'], 3)) for k, v in SHAPES.items()})
