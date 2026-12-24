"""The soul flames: frozen glass with a fire inside, cut and lit in Blender.   python3 tools/atelier/souls/flame.py [small boss wild] [--nobake] [--draft]
Each flame is a few curved glass tongues with a flat face in front for the mark. Cycles lights it once as real clear ice; that
light is kept as one picture per shape (assets/art/souls/flame_<shape>.webp), laid straight onto the front of the mesh:
red = light on the glass, green = the fire frozen inside, alpha = how solid the glass is there. The game adds the rarity color
(js/souls/soulFlame.js), so all rarities share one picture. --nobake = only the model file, after a change in marks.py.
Out: assets/models/blender/souls.glb = flame_<shape>, mark_<soul> (its soft bed first, then the cut). Meters: the mark sits around 0, 0."""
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
 'small': dict(size=(1.3, 1.8), mark=(0, -.02, .345), fire=.27, tongues=[
    dict(z=0, table=True, p=[(.03,-.6,.0,.0),(.02,-.52,.17,.08),(0,-.34,.35,TABLE),(0,-.02,.40,TABLE),(.0,.24,.33,TABLE),(.06,.43,.225,.115),(.13,.62,.14,.08),(.13,.8,.085,.055),(.05,.96,.045,.03),(-.09,1.08,0,0)]),
    dict(z=-.06, p=[(-.02,-.56,.0,.0),(-.22,-.44,.13,.08),(-.37,-.25,.14,.1),(-.45,-.02,.12,.09),(-.45,.19,.085,.065),(-.38,.35,.05,.04),(-.27,.46,.025,.02),(-.31,.6,0,0)]),
    dict(z=-.05, p=[(.05,-.56,.0,.0),(.24,-.42,.12,.08),(.38,-.24,.12,.09),(.45,-.05,.1,.075),(.44,.12,.065,.05),(.37,.25,.035,.03),(.45,.42,0,0)]),
    dict(z=-.17, p=[(-.25,.12,.0,.0),(-.24,.29,.11,.07),(-.23,.48,.1,.065),(-.17,.64,.06,.045),(-.06,.74,.03,.02),(-.12,.88,0,0)]),
 ]),
 'boss': dict(size=(1.9, 2.4), mark=(0, -.04, .475), fire=.44, tongues=[
    dict(z=0, table=True, p=[(.02,-.84,.0,.0),(.01,-.73,.24,.11),(0,-.47,.48,.18),(0,-.03,.55,.18),(.0,.33,.46,.18),(-.08,.6,.32,.15),(-.17,.87,.2,.11),(-.17,1.1,.12,.075),(-.05,1.29,.06,.04),(.14,1.45,0,0)]),
    dict(z=-.08, p=[(-.05,-.8,.0,.0),(-.33,-.62,.17,.11),(-.54,-.36,.19,.13),(-.65,-.04,.17,.12),(-.66,.26,.12,.09),(-.56,.5,.075,.055),(-.4,.66,.035,.03),(-.46,.88,0,0)]),
    dict(z=-.08, p=[(.05,-.8,.0,.0),(.33,-.62,.17,.11),(.54,-.38,.19,.13),(.66,-.08,.17,.12),(.68,.2,.12,.09),(.6,.42,.075,.055),(.5,.58,.035,.03),(.62,.8,0,0)]),
    dict(z=-.14, p=[(-.36,-.62,.0,.0),(-.62,-.46,.1,.07),(-.8,-.24,.1,.07),(-.86,0,.065,.05),(-.8,.17,.035,.03),(-.88,.34,0,0)]),
    dict(z=-.14, p=[(.36,-.62,.0,.0),(.62,-.48,.1,.07),(.79,-.28,.09,.06),(.85,-.08,.055,.04),(.79,.07,.03,.025),(.9,.22,0,0)]),
    dict(z=-.24, p=[(-.42,.2,.0,.0),(-.4,.42,.13,.08),(-.4,.68,.14,.09),(-.36,.9,.08,.06),(-.24,1.04,.04,.03),(-.32,1.24,0,0)]),
    dict(z=-.24, p=[(.42,.18,.0,.0),(.39,.4,.13,.08),(.38,.62,.13,.08),(.36,.82,.08,.055),(.25,.97,.04,.03),(.3,1.16,0,0)]),
 ]),
 # the wild one, for the rarest soul: taller, blown to one side, pieces of it flying off
 'wild': dict(size=(2.3, 2.9), mark=(0, -.05, .5), fire=.47, tongues=[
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
def emit(v):
    def f(t, out): e = t.nodes.new('ShaderNodeEmission'); e.inputs[1].default_value = v; t.links.new(e.outputs[0], out.inputs[0])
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
    Image.fromarray((np.clip(o, 0, 1)*255).astype('uint8')).save(ART/f'flame_{shape}.webp', quality=80, alpha_quality=80, method=6)
def lay(o, S):
    """drop what the camera never sees (a soul always faces it) and lay the picture straight onto the front"""
    b = bmesh.new(); b.from_mesh(o.data); b.normal_update(); W, H = S['size']
    bmesh.ops.delete(b, geom=[f for f in b.faces if f.normal.y > .55], context='FACES'); bmesh.ops.triangulate(b, faces=list(b.faces))
    uv = b.loops.layers.uv.new('UVMap')
    for f in b.faces:
        f.smooth = False
        for l in f.loops: l[uv].uv = (l.vert.co.x/W+.5, (l.vert.co.z-S['cy'])/H+.5)
    b.to_mesh(o.data); b.free()
def cutting(name, mark, S):
    """a mark with its bed, in one piece. u = brightness of that corner (-1 = the bed), v = how deep it is cut"""
    k = S['mark'][2]; x, y = S['mark'][:2]; z = S['tongues'][0]['z']+max(p[3] for p in S['tongues'][0]['p']); pts = []; uv = []
    for grow, dz in ((.055, .008), (0, .014)):
        for t, vs in cuts(mark, grow):
            n = (t[1][0]-t[0][0])*(t[2][1]-t[0][1])-(t[1][1]-t[0][1])*(t[2][0]-t[0][0]); q = list(zip(t, vs))
            if abs(n) < 1e-9: continue
            for c, v in (q if n > 0 else q[::-1]): pts.append((c[0]*k+x, -z-dz, c[1]*k+y)); uv.append((-1 if grow else v, c[2]))
    m = bpy.data.meshes.new(name); m.from_pydata(pts, [], [(i, i+1, i+2) for i in range(0, len(pts), 3)]); m.uv_layers.new().data.foreach_set('uv', np.array(uv, 'f').ravel())
    b = bmesh.new(); b.from_mesh(m); bmesh.ops.remove_doubles(b, verts=list(b.verts), dist=1e-5); b.to_mesh(m); b.free()
    o = bpy.data.objects.new(name, m); bpy.context.collection.objects.link(o); return o
if __name__ == '__main__':
    only = [a for a in sys.argv[1:] if a in SHAPES] or list(SHAPES)
    bpy.ops.wm.read_factory_settings(use_empty=True); keep = []
    for shape in SHAPES:
        S = SHAPES[shape]; ys = [p[1] for t in S['tongues'] for p in t['p']]; S['cy'] = (min(ys)+max(ys))/2
        objs = [mesh(f'{shape}{i}', tongue(t, 7*i+len(shape))) for i, t in enumerate(S['tongues'])]
        if shape in only and '--nobake' not in sys.argv: frozen(shape, S, bake_ice(shape, S, objs))
        for o in objs: o.data.materials.clear(); lay(o, S)
        bpy.ops.object.select_all(action='DESELECT')
        for o in objs: o.select_set(True)
        bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join(); objs[0].name = objs[0].data.name = 'flame_'+shape; keep.append(objs[0]); objs[0].hide_render = True   # or it stands inside the next flame's picture
    for name, m in MARKS.items():
        S = SHAPES[BIG.get(name, 'small')]; keep.append(cutting('mark_'+name, m, S))
    out = ROOT/'assets/models/blender/souls.glb'
    bpy.ops.export_scene.gltf(filepath=str(out), export_format='GLB', export_yup=True, export_materials='NONE', export_normals=False, export_animations=False)
    for o in keep: print(o.name, len(o.data.polygons), 'triangles')
    print(out.stat().st_size, 'bytes', {k: (v['size'], round(v['cy'], 3)) for k, v in SHAPES.items()})
