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
BIG = dict(captain='boss', iceTroll='boss', emberTyrant='boss', brasscap='boss', mistralune='boss', heartOfTide='wild')      # souls that burn in a bigger flame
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
 # the wild one, for the rarest soul: taller, blown to one side, pieces of it flying off
 'wild': dict(size=(2.3, 2.9), mark=(0, -.05, .5), fire=.47, power=1.45, tongues=[
    dict(z=0, table=True, p=[(.02,-.92,.0,.0),(.01,-.8,.26,.11),(0,-.5,.52,.19),(0,-.03,.59,.19),(.02,.36,.48,.19),(.13,.66,.33,.15),(.24,.95,.22,.12),(.22,1.22,.15,.09),(.05,1.45,.09,.06),(-.12,1.6,.045,.03),(-.34,1.68,0,0)]),
    dict(z=-.08, p=[(-.05,-.88,.0,.0),(-.36,-.7,.18,.12),(-.6,-.42,.2,.13),(-.72,-.06,.18,.12),(-.7,.26,.14,.1),(-.58,.52,.1,.07),(-.52,.78,.06,.045),(-.64,1.0,.03,.025),(-.86,1.1,0,0)]),
    dict(z=-.08, p=[(.05,-.88,.0,.0),(.36,-.7,.18,.12),(.6,-.44,.2,.13),(.74,-.1,.18,.12),(.8,.22,.13,.1),(.74,.5,.085,.06),(.6,.7,.045,.035),(.42,.82,0,0)]),
    dict(z=-.14, p=[(-.4,-.7,.0,.0),(-.68,-.56,.12,.08),(-.92,-.32,.12,.08),(-1.0,-.04,.08,.06),(-.92,.16,.045,.035),(-1.04,.4,0,0)]),
    dict(z=-.14, p=[(.4,-.7,.0,.0),(.7,-.56,.12,.08),(.94,-.32,.11,.08),(1.04,-.02,.075,.055),(.99,.24,.045,.035),(.86,.42,0,0)]),
    dict(z=-.24, p=[(-.46,.22,.0,.0),(-.44,.5,.14,.09),(-.34,.8,.12,.08),(-.28,1.02,.08,.06),(-.36,1.2,.045,.035),(-.56,1.32,0,0)]),
    dict(z=-.24, p=[(.5,.3,.0,.0),(.56,.6,.13,.08),(.62,.86,.09,.065),(.56,1.08,.05,.04),(.4,1.24,0,0)]),
    dict(z=-.1, p=[(-.92,.58,.0,.0),(-.9,.7,.055,.04),(-.95,.84,.04,.03),(-1.05,.93,0,0)]),
    dict(z=-.1, p=[(.88,.62,.0,.0),(.92,.76,.06,.045),(.86,.92,.045,.03),(.74,1.02,0,0)]),
    dict(z=-.1, p=[(.4,1.32,.0,.0),(.36,1.42,.045,.03),(.26,1.52,.03,.02),(.14,1.57,0,0)]),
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
    b = bmesh.new(); b.from_mesh(m); bmesh.ops.remove_doubles(b, verts=list(b.verts), dist=1e-5); bmesh.ops.recalc_face_normals(b, faces=list(b.faces))
    if b.calc_volume(signed=True) < 0: print(name, 'was inside out'); bmesh.ops.reverse_faces(b, faces=list(b.faces))   # glass that is inside out goes grey
    b.to_mesh(m); b.free(); return o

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
def frozen(shape, S, f):
    """one picture for the glass: red = light on the glass, green = the fire frozen inside it, alpha = how solid the glass is there"""
    from PIL import Image, ImageFilter
    a = np.array(Image.open(f)).astype(float)/255; h, w = a.shape[:2]; W, H = S['size']; A = a[..., 3]; V = a[..., :3].mean(-1)
    x = (np.arange(w)+.5)/w*W-W/2; y = S['cy']+H/2-(np.arange(h)+.5)/h*H; X, Y = np.meshgrid(x, y); k = S['fire']/.27
    P = S['tongues'][0]['p']; ys = [p[1] for p in P]; mid = np.interp(Y, ys, [p[0] for p in P]); hw = np.interp(Y, ys, [p[2] for p in P])
    y0, y1 = ys[0]*.86, ys[-1]*.72; u = np.clip((Y-y0)/(y1-y0), 0, 1); wob = .1*k*u*np.sin(Y/k*8+.6)*u
    half = np.maximum(hw*.86*(1-u**1.7)+.004, .004); d = np.abs(X-mid-wob)/half; body = np.clip(1.15-d, 0, 1)**.9*np.clip(u*7, 0, 1)*np.clip((1-u)*2.4, 0, 1)
    lick = .5+.5*np.sin((X-mid-wob)/k*24+3*np.sin(Y/k*5.5)+1.2*np.sin(Y/k*13)); fire = body*(.55+.45*lick)*(1.05-.55*u)
    fire = np.array(Image.fromarray((np.clip(fire, 0, 1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(3)))/255
    o = np.stack([V, fire, np.zeros_like(V), A], -1)
    Image.fromarray((np.clip(o, 0, 1)*255).astype('uint8')).save(ART/f'flame_{shape}_ice.webp', quality=88, exact=True)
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
# ---- frozen glass: the same flames as clear ice. The picture keeps how see-through it is as well (alpha).
def ice(t, out):
    N = t.nodes.new; L = t.links.new
    g = N('ShaderNodeBsdfGlass'); g.inputs['IOR'].default_value = 1.33; g.inputs['Roughness'].default_value = .015
    gl = N('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = .06; fr = N('ShaderNodeFresnel'); fr.inputs[0].default_value = 1.5
    # the surface is a little wavy, like ice that froze while it moved
    c = N('ShaderNodeTexCoord'); m = N('ShaderNodeMapping'); m.inputs['Scale'].default_value = (1, 1, .38); nz = N('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 5.5; nz.inputs['Detail'].default_value = 2.5; nz.inputs['Distortion'].default_value = .6
    bp = N('ShaderNodeBump'); bp.inputs['Strength'].default_value = .22; bp.inputs['Distance'].default_value = .05
    L(c.outputs['Object'], m.inputs[0]); L(m.outputs[0], nz.inputs[0]); L(nz.outputs[0], bp.inputs['Height'])
    for n in (g, gl): L(bp.outputs[0], n.inputs['Normal'])
    mx = N('ShaderNodeMixShader'); L(fr.outputs[0], mx.inputs[0]); L(g.outputs[0], mx.inputs[1]); L(gl.outputs[0], mx.inputs[2])
    # frost: a white skin that gathers at the root and in patches
    d = N('ShaderNodeBsdfDiffuse'); sp = N('ShaderNodeSeparateXYZ'); L(c.outputs['Object'], sp.inputs[0]); lo = N('ShaderNodeMapRange'); lo.inputs[1].default_value = -.12; lo.inputs[2].default_value = -.62; L(sp.outputs[2], lo.inputs[0])
    f2 = N('ShaderNodeTexNoise'); f2.inputs['Scale'].default_value = 13; f2.inputs['Detail'].default_value = 6; L(c.outputs['Object'], f2.inputs[0]); fr2 = N('ShaderNodeMapRange'); fr2.inputs[1].default_value = .42; fr2.inputs[2].default_value = .68; L(f2.outputs[0], fr2.inputs[0])
    mu = N('ShaderNodeMath'); mu.operation = 'MULTIPLY'; L(lo.outputs[0], mu.inputs[0]); L(fr2.outputs[0], mu.inputs[1]); k = N('ShaderNodeMath'); k.operation = 'MULTIPLY'; k.inputs[1].default_value = .6; L(mu.outputs[0], k.inputs[0])
    m2 = N('ShaderNodeMixShader'); L(k.outputs[0], m2.inputs[0]); L(mx.outputs[0], m2.inputs[1]); L(d.outputs[0], m2.inputs[2]); L(m2.outputs[0], out.inputs[0])
def bake_ice(shape, S, objs):
    sc = bpy.context.scene; W, H = S['size']; px = 384
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 64 if DRAFT else 420; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 18; sc.cycles.transmission_bounces = 16; sc.cycles.sample_clamp_indirect = 5
    sc.render.resolution_x = px; sc.render.resolution_y = round(px*H/W); sc.render.film_transparent = True; sc.cycles.film_transparent_glass = True; sc.cycles.film_transparent_roughness = .1; sc.view_settings.view_transform = 'Standard'
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); bpy.context.collection.objects.link(cam); sc.camera = cam
    cam.data.type = 'ORTHO'; cam.data.ortho_scale = max(W, H); cam.location = (0, -6, S['cy']); cam.rotation_euler = (math.pi/2, 0, 0)
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.16, .16, .16, 1); extra = [cam]
    def card(loc, size, v):   # long white cards all around: they draw the bright lines along every edge of the glass
        bpy.ops.mesh.primitive_plane_add(size=1, location=loc); o = bpy.context.object; o.scale = (*size, 1); o.rotation_euler = (Vector((0, 0, 0))-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
        o.data.materials.append(node_mat('card', emit(v))); o.visible_camera = False; extra.append(o)
    card((-3.2, -1.2, 1.2), (1., 5), 5.5); card((3.3, -.6, .3), (.7, 5), 4.2); card((-.8, -3.2, 3.6), (2.8, .8), 4.5); card((0, 1.5, -3.6), (3, 1.6), 3.4); card((2.4, 3, 2), (.8, 3), 2.8); card((-2.4, 3, .5), (.8, 3), 2.8)
    # caught inside: bubbles and a few cracks, and a small glow low in the middle where the soul sits
    r = random.Random(4); k = S['fire']/.27; e = node_mat('bubble', emit(.55)); M = S['tongues'][0]['p']
    for i in range(15 if shape == 'small' else 24):
        y = r.uniform(-.42, .62)*k; hw = np.interp(y, [p[1] for p in M], [p[2] for p in M])*.72; q = r.uniform(.004, .011)*k
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=q, location=(r.uniform(-hw, hw), r.uniform(-.03, .06)*k, y)); o = bpy.context.object; o.data.materials.append(e); extra.append(o)
    gm = node_mat('ice', ice)
    for o in objs: o.data.materials.clear(); o.data.materials.append(gm)
    f = f'/tmp/soul_{shape}_ice.png'; sc.render.filepath = f; sc.render.image_settings.color_mode = 'RGBA'; bpy.ops.render.render(write_still=True)
    for o in extra: bpy.data.objects.remove(o)
    return f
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
        if '--ice' in sys.argv: frozen(shape, S, bake_ice(shape, S, objs))
        for o in objs: o.data.materials.clear(); lay(o, S)
        bpy.ops.object.select_all(action='DESELECT')
        for o in objs: o.select_set(True)
        bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join(); objs[0].name = objs[0].data.name = 'flame_'+shape; keep.append(objs[0]); objs[0].hide_render = True   # or it stands inside the next flame's picture
    for name, m in MARKS.items():
        S = SHAPES[BIG.get(name, 'small')]; keep += [cutting('seat_'+name, m, S, .055, .008), cutting('mark_'+name, m, S, 0, .014)]
    out = ROOT/'assets/models/blender/souls.glb'
    bpy.ops.export_scene.gltf(filepath=str(out), export_format='GLB', export_yup=True, export_materials='NONE', export_animations=False)
    for o in keep: print(o.name, len(o.data.polygons), 'triangles')
    print(out.stat().st_size, 'bytes', {k: (v['size'], round(v['cy'], 3)) for k, v in SHAPES.items()})
