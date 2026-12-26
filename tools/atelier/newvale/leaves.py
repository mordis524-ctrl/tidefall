# The card pictures of every tree and bush of the new Bellwake Vale: real 3D blossoms and leaves, lit softly from above, without any color.
#   python3 tools/atelier/newvale/leaves.py [out.webp]        -> assets/models/blender/newvale/leaves.webp   (2048 x 1024, eight cells of 512)
#   red = light and shade    green = the hearts of the flowers, the ribs of the leaves    blue = foot (0) to tip (1) of each petal, a bit different for each    alpha = cut out
#   cells, left to right, bottom row: 0 1 blossoms, 2 3 broad leaves    top row: 4 hanging blossoms, 5 hanging leaves, 6 left half a fern, right half a big leaf, 7 fallen petals
# The colors come from data (TREE in js/data/land/newvale/colors.js), the shader is js/land/newvale/crown.js.
import bpy, math, random, sys, os, numpy as np
from mathutils import Vector, Matrix, Euler
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = next((a for a in sys.argv[1:] if a.endswith('.webp')), os.path.join(HERE, '../../../assets/models/blender/newvale/leaves.webp')); TMP = os.environ.get('TMP_ART', '/tmp/newvale-leaves'); os.makedirs(TMP, exist_ok=True)
S = 512; SAMPLES = int(os.environ.get('SAMPLES', 64))

bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = False; sc.render.film_transparent = True; sc.render.resolution_x = sc.render.resolution_y = S; sc.view_settings.view_transform = 'Raw'; sc.render.image_settings.file_format = 'OPEN_EXR'; sc.render.image_settings.color_mode = 'RGBA'; sc.cycles.filter_width = 1.2; sc.cycles.max_bounces = 5
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); cam.data.type = 'ORTHO'; cam.data.ortho_scale = 1; cam.location = (0, 0, 5); sc.collection.objects.link(cam); sc.camera = cam          # looks down -z, y is up in the picture
W = bpy.data.worlds.new('w'); sc.world = W; W.use_nodes = True; W.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); W.node_tree.nodes['Background'].inputs[1].default_value = .42
sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sun.data.energy = 3.1; sun.data.angle = .5; sun.rotation_euler = Vector((-.26, .62, 1)).to_track_quat('Z', 'Y').to_euler(); sc.collection.objects.link(sun)

def material(name, see):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); out = t.nodes.new('ShaderNodeOutputMaterial'); return m, t, out
clay, t, out = material('clay', 0); d = t.nodes.new('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value = (.72, .72, .72, 1); tr = t.nodes.new('ShaderNodeBsdfTranslucent'); tr.inputs[0].default_value = (.72, .72, .72, 1); mx = t.nodes.new('ShaderNodeMixShader'); mx.inputs[0].default_value = .28; t.links.new(d.outputs[0], mx.inputs[1]); t.links.new(tr.outputs[0], mx.inputs[2]); t.links.new(mx.outputs[0], out.inputs[0])
mask, t, out = material('mask', 0); e = t.nodes.new('ShaderNodeEmission'); a = t.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'k'; t.links.new(a.outputs[0], e.inputs[0]); t.links.new(e.outputs[0], out.inputs[0])

class Pile:          # corners of a cell. k = (heart, foot to tip, own number)
    def __init__(s): s.v, s.f, s.k = [], [], []
    def grid(s, nu, nv, fn):
        b = len(s.v)
        for j in range(nv + 1):
            for i in range(nu + 1): p, k = fn(i / nu * 2 - 1, j / nv); s.v.append(p); s.k.append(k)
        for j in range(nv):
            for i in range(nu): q = b + j * (nu + 1) + i; s.f.append((q, q + 1, q + nu + 2, q + nu + 1))
    def ball(s, M, r, k, flat=1.0):
        def fn(u, v): th = u * math.pi; ph = v * math.pi; return M @ Vector((r * math.sin(ph) * math.cos(th), r * math.sin(ph) * math.sin(th), r * flat * math.cos(ph))), k
        s.grid(10, 6, fn)
    def mesh(s):
        me = bpy.data.meshes.new('m'); me.from_pydata([tuple(p) for p in s.v], [], s.f); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); c = me.color_attributes.new('k', 'FLOAT_COLOR', 'POINT'); c.data.foreach_set('color', np.array([(*k, 1) for k in s.k], dtype=np.float32).ravel()); o = bpy.data.objects.new('m', me); sc.collection.objects.link(o); return o
def look(at, n, roll, size):          # a frame at `at` that looks along n
    z = Vector(n).normalized(); x = Vector((0, 1, 0)).cross(z).normalized(); y = z.cross(x); return Matrix.Translation(at) @ Matrix((x, y, z)).transposed().to_4x4() @ Matrix.Rotation(roll, 4, 'Z') @ Matrix.Scale(size, 4)

def flower(P, M, R, cup=.35):          # five broad petals with a notch, a little crooked, and a heart of small balls
    turn = R.random() * 6.28
    for i in range(5):
        own = R.random(); w = R.uniform(.50, .60); bend = cup * R.uniform(.7, 1.35); tip = R.uniform(-.38, -.1); A = Matrix.Rotation(turn + i * math.tau / 5 + R.uniform(-.09, .09), 4, 'Z'); lift = .012 * (i % 2) + .01 * own
        def fn(u, v):
            half = w * (math.sin(min(1, v * 1.12) ** .8 * math.pi * .62)) * (1 if v < .72 else math.sqrt(max(0, 1 - ((v - .72) / .30) ** 2)) * .96 + .04)
            y = .08 + v * (.93 - .10 * (1 - min(1, abs(u) * 2.6)) * max(0, v - .6) / .4); x = u * half; ruff = .035 * math.sin(u * 5 + own * 9) * v * v
            z = lift + bend * v * (1.2 - v) + tip * max(0, v - .55) ** 2 * 1.4 + .16 * half * u * u * (1 - .4 * v) - .035 * math.exp(-(u * 6) ** 2) * (1 - v) + ruff
            return M @ (A @ Vector((x, y, z))), (0, min(1, .02 + v * .9 + .1 * abs(u) + .16 * (own - .5)), own)
        P.grid(8, 9, fn)
    P.ball(M @ Matrix.Translation((0, 0, .06)), .125, (1, .5, .5), .7)
    for i in range(9): a = i / 9 * 6.28 + .3; P.ball(M @ Matrix.Translation((math.cos(a) * .17, math.sin(a) * .17, .13 + .03 * R.random())), .042, (1, 1, .5))
def leaf(P, M, R, wide=.42, long=1.0, fold=.32, droop=.5, sharp=1.0, waves=0):          # a broad leaf: grows from 0 along +y, folded along its rib
    own = R.random(); side = R.uniform(-.22, .22)
    def fn(u, v):
        half = wide * (math.sin(v ** .62 * math.pi) ** .85 if v < 1 else 0) * (1 - .22 * v) + .012 * (1 - v); rib = math.exp(-(u * 7) ** 2); vein = max(0, math.sin((v * 1.0 - abs(u) * .32) * 34)) ** 6 * .5 * (abs(u) < .9)
        y = v * long; x = u * half + side * v * v * long; z = fold * half * abs(u) ** 1.2 + .22 * v * long - droop * v * v * long + .02 * math.sin(v * 9 + own * 6 + u * 2) + waves * math.sin(v * 16 + own * 5) * abs(u) * .05 - .010 * vein - .02 * rib
        return M @ Vector((x, y, z)), (max(rib * .55 * (1 - v * .7), vein * .22), min(1, .1 + v * .8 + .1 * abs(u) + .2 * (own - .5)), own)
    P.grid(12, 16, fn)
def tube(P, a, b, r0, r1):
    a, b = Vector(a), Vector(b); q = (b - a).normalized().to_track_quat('Z', 'Y').to_matrix()
    def fn(u, v): th = u * math.pi; r = r0 + (r1 - r0) * v; return a.lerp(b, v) + q @ Vector((math.cos(th) * r, math.sin(th) * r, 0)), (0, .02, .2)
    P.grid(6, 2, fn)
def spread(R, n, rad, gap, stretch=(1, 1)):          # n points in a disc, not too close
    out = []; tries = 0
    while len(out) < n and tries < 9000:
        tries += 1; r = rad * math.sqrt(R.random()); a = R.random() * 6.283; p = (r * math.cos(a) * stretch[0], r * math.sin(a) * stretch[1])
        if all((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 > (gap * (1 - tries / 14000)) ** 2 for q in out): out.append(p)
    return out

def blossoms(seed):
    R = random.Random(seed); P = Pile()
    for i in range(15): a = i / 15 * 6.283 + R.uniform(-.2, .2); r = R.uniform(.16, .25); leaf(P, look((math.cos(a) * r, math.sin(a) * r, -.16), (math.cos(a) * .5, math.sin(a) * .5, 1), a - 1.5708, R.uniform(.20, .26)), R, .36)          # dark leaves behind, they only peek out
    pts = sorted(spread(R, 13, .335, .165), key=lambda p: -math.hypot(*p))
    for x, y in pts: q = math.hypot(x, y); flower(P, look((x, y, .30 * (1 - (q / .40) ** 2) + R.uniform(-.02, .02)), (x * 1.9 + R.uniform(-.25, .25), y * 1.9 + R.uniform(-.25, .25) + .10, 1), R.random() * 6, R.uniform(.125, .155) * (1.06 if q < .2 else 1)), R, R.uniform(.22, .5))
    return P
def leaves(seed):
    R = random.Random(seed); P = Pile(); n = 0
    for ring, (cnt, r0, z, size, tilt) in enumerate([(13, .17, -.10, .33, .55), (11, .10, .02, .31, .42), (8, .05, .10, .27, .30), (5, .01, .17, .21, .15)]):
        for i in range(cnt):
            a = (i + ring * .5) / cnt * 6.283 + R.uniform(-.2, .2); c, s = math.cos(a), math.sin(a); leaf(P, look((c * r0 + R.uniform(-.03, .03), s * r0 + .02, z + R.uniform(-.02, .02)), (c * tilt, s * tilt + .1, 1), a - 1.5708 + R.uniform(-.25, .25), size * R.uniform(.88, 1.1)), R, R.uniform(.36, .46), 1, .36, R.uniform(.35, .7), 1, 1)
    return P
def hanging(seed, bloom):          # a bough tip that hangs down: from the top edge of the picture to its lower third
    R = random.Random(seed); P = Pile()
    for k, (x0, x1, y1) in enumerate([(-.10, -.26, -.17), (.02, .02, -.34), (.12, .27, -.22)]):
        n = 5 if k == 1 else 4; last = Vector((x0, .34, -.05))
        for i in range(1, n + 1):
            t = i / n; p = Vector((x0 + (x1 - x0) * t, .34 + (y1 - .34) * t, -.05 + .1 * math.sin(t * 3))); tube(P, last, p, .010, .008); last = p; big = (1 - t) * .05
            if bloom:
                for q in range(2 if t < .8 else 1): flower(P, look((p.x + R.uniform(-.075, .075) * (1.4 - t), p.y + R.uniform(-.03, .05), p.z + .05 + .05 * R.random()), (R.uniform(-.5, .5), R.uniform(-.55, .1), 1), R.random() * 6, R.uniform(.085, .115) + big), R, .4)
            for s in (-1, 1): a = -1.5708 + s * R.uniform(.45, .95); leaf(P, look((p.x, p.y + .03, p.z - (.03 if bloom else -.02 * s)), (.35 * s, -.1, 1), a - 1.5708, R.uniform(.15, .20) + big * .8), R, .38, 1, .3, .5)
    for i in range(7): x = -.24 + i * .08; flower(P, look((x, .33 - x * x * 1.6 + R.uniform(-.03, .03), .02), (x, .2, 1), R.random() * 6, .115), R) if bloom else leaf(P, look((x * .8, .30 - x * x * 1.6, .02 + .01 * (i % 3)), (x, .2, 1), -x * 5.5 + R.uniform(-.2, .2) + (3.14159 if i % 2 else 0), .19), R, .42)
    return P
def fern_and_leaf(seed):
    R = random.Random(seed); P = Pile(); tube(P, (-.25, -.49, 0), (-.25, .40, .02), .012, .004)          # left: one frond, foot at the lower edge
    for i in range(17):
        t = i / 16; y = -.36 + .80 * t; l = .22 * min(1, .55 + 2.4 * t) * (1 - t) ** .75 + .035
        for s in (-1, 1): a = 1.5708 - s * (1.12 - .45 * t); leaf(P, look((-.25, y, .01 + .004 * i), (.28 * s, .05, 1), a - 1.5708, l), R, .20, 1, .4, .25)
    leaf(P, look((-.25, .39, .06), (0, 0, 1), 0, .09), R, .25)
    leaf(P, look((.25, -.485, 0), (0, 0, 1), 0, .965), R, .235, 1, .5, .14, 1, .6); tube(P, (.25, -.5, -.05), (.25, -.40, -.05), .016, .012)          # right: one big leaf
    return P
def fallen(seed):
    R = random.Random(seed); P = Pile()
    for x, y in spread(R, 44, .46, .055): own = R.random(); s = R.uniform(.045, .075) * (1.25 - math.hypot(x, y)); leaf(P, look((x, y, .01 + .01 * own), (R.uniform(-.35, .35), R.uniform(-.35, .35), 1), R.random() * 6.28, s), R, .46, 1, .5, .2)
    for x, y in spread(R, 6, .33, .2): flower(P, look((x, y, .03), (R.uniform(-.3, .3), R.uniform(-.3, .3), 1), R.random() * 6, R.uniform(.045, .062)), R, .3)
    return P

def shoot(P, n):
    o = P.mesh(); res = []
    for m, s in ((clay, SAMPLES), (mask, 24)):
        o.data.materials.clear(); o.data.materials.append(m); sc.cycles.samples = s; sc.render.filepath = f'{TMP}/{n}-{m.name}.exr'; bpy.ops.render.render(write_still=True); i = bpy.data.images.load(sc.render.filepath); a = np.empty(S * S * 4, np.float32); i.pixels.foreach_get(a); res.append(a.reshape(S, S, 4)[::-1].copy()); bpy.data.images.remove(i)
    bpy.data.objects.remove(o); print('cell', n, len(P.f), 'faces'); L, K = res; A = L[..., 3]; un = lambda c, al: c / np.maximum(al, 1e-3); l = un(L[..., 0], A); k = un(K[..., :3], K[..., 3:4]); return l, k, A
import cv2; from PIL import Image
def spill(c, A):          # color runs out over the edge, so small copies of the picture get no dark rim
    w = (A > .55).astype(np.float32); acc = c * w[..., None]; done = w.copy(); outc = acc.copy(); r = 3
    while done.min() == 0 and r < 1200: b = cv2.blur(acc, (r, r)); bw = cv2.blur(w, (r, r)); fill = (done == 0) & (bw > 1e-4); outc[fill] = b[fill] / bw[fill][:, None]; done[fill] = 1; r = r * 2 + 1
    return outc
jobs = [lambda: blossoms(5), lambda: blossoms(12), lambda: leaves(3), lambda: leaves(8), lambda: hanging(4, True), lambda: hanging(9, False), lambda: fern_and_leaf(2), lambda: fallen(6)]; only = os.environ.get('ONLY'); sheet = np.zeros((S * 2, S * 4, 4), np.float32)
for n, job in enumerate(jobs):
    if only and str(n) not in only.split(','): continue
    l, k, A = shoot(job(), n); s = A > .9; lo, hi = np.percentile(l[s], [2, 98.5]); l = np.clip((l - lo) / (hi - lo), 0, 1) ** .9; A = np.clip(A, 0, 1); c = spill(np.dstack([l, np.clip(k[..., 0], 0, 1), np.clip(k[..., 1], 0, 1)]).astype(np.float32), A); y = S * (1 - n // 4); sheet[y:y + S, (n % 4) * S:(n % 4 + 1) * S] = np.dstack([c, A])
im = Image.fromarray((sheet * 255 + .5).astype(np.uint8), 'RGBA'); os.makedirs(os.path.dirname(OUT), exist_ok=True); im.save(OUT, quality=88, alpha_quality=92, exact=True, method=6); print(OUT, os.path.getsize(OUT) // 1024, 'KB')
r = sheet[..., 0:1] * sheet[..., 3:4] + .35 * (1 - sheet[..., 3:4]); cv2.imwrite(f'{TMP}/see.jpg', (np.vstack([np.repeat(r, 3, 2), sheet[..., [2, 1, 0]] * sheet[..., 3:4]]) * 255).astype(np.uint8))
