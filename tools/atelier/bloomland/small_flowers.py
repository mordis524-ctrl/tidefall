# The small flowers of the Dandledown (switch nearBloom): each kind is built from real cupped petals and photographed from five sides, from straight above (0) to straight
# from the side (90 degrees). js/land/bloom/cover.js picks the picture that fits the way the camera looks at a head, and mixes two of them, so a flat square looks like a flower with depth.
#   python3 tools/atelier/bloomland/small_flowers.py [kind,kind]        about 3 minutes; raw pictures in /tmp/small_flowers, the sheet assets/models/blender/bloomland/flowers.webp
# Colors: SMALL in js/data/land/bloomColors.js (read from there). Order of the cells: kind * 5 + side, then the four kinds of green in shades of gray (red = light, green = which blade).
import sys, os, re, math, random
import numpy as np
from PIL import Image, ImageDraw
import cv2
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.normpath(HERE + '/../../..'); RAW = '/tmp/small_flowers'; os.makedirs(RAW, exist_ok=True)
S, SIDES, GRID = 256, 5, 8
src = open(REPO + '/js/data/land/bloomColors.js').read(); src = src[src.index('export const SMALL'):src.index('export const BARE')]
KINDS = [(m[0], m[1], re.findall(r"#[0-9a-f]{3,6}", m[2])) for m in re.findall(r"(\w+): \{ shape: '(\w+)'.*?c: \[(.*?)\]", src)]
only = sys.argv[1].split(',') if len(sys.argv) > 1 and sys.argv[1] != 'pack' else None
hexc = lambda h: [int((h[1:] if len(h) == 7 else ''.join(c * 2 for c in h[1:]))[i:i + 2], 16) / 255 for i in (0, 2, 4)]
lin = lambda c: [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c]
mix = lambda a, b, t: [x + (y - x) * t for x, y in zip(a, b)]
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (x - a) / (b - a))))

class Shape:
    def __init__(s): s.V, s.F, s.C = [], [], []
    def grid(s, nu, nv, fn):
        b = len(s.V)
        for i in range(nu + 1):
            for j in range(nv + 1): p, c = fn(i / nu, j / nv * 2 - 1); s.V.append(p); s.C.append(c)
        for i in range(nu):
            for j in range(nv): a = b + i * (nv + 1) + j; s.F.append((a, a + 1, a + nv + 2, a + nv + 1))
    # l, w = length and half width; a0, a1 = how steep at the root and at the tip (degrees above flat); curl = the sides lift; ruff = waves along the rim; tip = 0 pointed .. 1 broad; notch = teeth
    def petal(s, turn, l, w, a0, a1, col, r0=.05, z0=0, curl=.35, ruff=0, tip=.7, notch=0, teeth=2, blot=0, seed=0, nu=14, nv=10, mid=.62):
        R = random.Random(seed); ph = R.random() * 6; path = [(r0, z0)]; N = 40
        for k in range(N): a = math.radians(a0 + (a1 - a0) * ((k + .5) / N) ** 1.1); path.append((path[-1][0] + math.cos(a) * l / N, path[-1][1] + math.sin(a) * l / N))
        deep, body, light = col[0], col[1], col[2]; ct, st = math.cos(turn), math.sin(turn)
        def fn(t, q):
            long = t * (1 - notch * (.5 + .5 * math.cos(q * math.pi * teeth)) * ss(.6, 1, t) - (1 - tip) * .0)
            k = min(N, long * N); i = int(min(N - 1, k)); f = k - i; r = path[i][0] + (path[i + 1][0] - path[i][0]) * f; z = path[i][1] + (path[i + 1][1] - path[i][1]) * f
            belly = math.sin(min(1, t / mid) * math.pi / 2) ** .8 if t < mid else 1; end = 1 - (1 - tip) * ((t - mid) / (1 - mid)) ** 1.6 if t > mid else 1; round_ = math.sqrt(max(0, 1 - max(0, (t - .80) / .2) ** 2 * (.80 if tip > .3 else .97)))
            x = q * w * max(.05, belly * end * round_); z += curl * w * q * q * belly + ruff * math.sin(q * 5 + ph) * ss(.4, 1, t); r += ruff * .5 * math.cos(q * 7 + ph) * ss(.6, 1, t)
            c = mix(deep, body, ss(.02, .50, t)); c = mix(c, light, .85 * ss(.50, 1.0, t + .12 * abs(q))); c = mix(c, deep, .20 * max(0, math.sin(q * 15 + ph)) * ss(.05, .3, t) * (1 - ss(.5, .95, t)))          # fine lines from the root
            c = mix(c, [min(1, v * 1.15 + .06) for v in light], .8 * ss(.80, 1, abs(q)) * ss(.3, .7, t)); c = mix(c, deep, .30 * (1 - ss(0, .16, abs(q))) * ss(.05, .2, t) * (1 - ss(.6, 1, t)))          # a light rim, a fold down the middle
            if blot: c = mix(blot, c, ss(.20, .34, t + .04 * math.sin(q * 9)))
            return (r * ct - x * st, r * st + x * ct, z), c
        s.grid(nu, nv, fn)
    def ring(s, k, l, w, a0, a1, col, turn=0, wild=.10, **o):
        R = random.Random(o.get('seed', 0) + k * 7)
        for i in range(k): o2 = dict(o); o2['seed'] = i + 31 * k; e = R.random() - .5; s.petal((i + turn) / k * 2 * math.pi + e * wild, l * (1 + (R.random() - .5) * wild), w, a0 + e * 60 * wild, a1 + (R.random() - .5) * 110 * wild, [mix(c, [v * .86 for v in c], R.random()) for c in col], **o2)
    def ball(s, x, y, z, r, low, high, flat=1, n=8):
        s.grid(n, n, lambda t, q: ((x + r * math.sin(t * math.pi) * math.cos(q * math.pi), y + r * math.sin(t * math.pi) * math.sin(q * math.pi), z + r * flat * math.cos(t * math.pi)), mix(high, low, ss(.1, .75, t))))
    def dome(s, r, z, flat, col, rim, k=70, bead=.05):          # a heart made of little beads
        s.ball(0, 0, z, r * .92, rim, col, flat, 14)
        for i in range(k): u = math.sqrt((i + .5) / k); a = i * 2.39996; s.ball(math.cos(a) * u * r, math.sin(a) * u * r, z + math.sqrt(max(0, 1 - u * u * .95)) * r * flat, bead * r / .28, rim, mix(col, [1, 1, .8], .35 * (1 - u)), 1, 5)
    def tube(s, path, r, col, n=6):
        s.grid(len(path) - 1, n, lambda t, q: (lambda i: (path[i][0] + r * math.cos(q * math.pi), path[i][1] + r * math.sin(q * math.pi), path[i][2]))(round(t * (len(path) - 1))) and ((lambda i: (path[i][0] + r * math.cos(q * math.pi), path[i][1] + r * math.sin(q * math.pi), path[i][2]))(round(t * (len(path) - 1))), col))
GREEN = [lin(hexc('#2c6a34')), lin(hexc('#5aa83c')), lin(hexc('#9cd45c'))]
def calyx(s, w=.16, l=.34, a0=20, a1=60, k=5): s.ring(k, l, w * .7, a0, a1, GREEN, turn=.4, tip=.1, curl=.2, r0=.02, z0=-.06); s.ball(0, 0, -.05, .10, GREEN[0], GREEN[1], 1.1)
def build(shape, c):
    s = Shape(); c = [lin(hexc(x)) for x in c]; c += [c[1]] * (6 - len(c)); deep, body, light, heart, side, rim = c[:6]; P, P2 = [deep, body, light], [deep, side, body]
    if shape == 'poppy':
        s.ring(4, .98, .66, 8, 62, P2, r0=.05, z0=-.02, ruff=.05, tip=.72, curl=.20, blot=heart, nv=18); s.ring(4, .80, .52, 26, 74, P, turn=.5, r0=.05, z0=.02, ruff=.05, tip=.70, curl=.20, blot=heart, nv=18)
        s.ball(0, 0, .16, .13, lin(hexc('#2a3a20')), lin(hexc('#8aa858')), 1.1)
        for i in range(34): a = i * 2.4; r = .17 + .09 * (i % 3) / 2; s.ball(math.cos(a) * r, math.sin(a) * r, .20 + .05 * (i % 4), .026, heart, lin(hexc('#f0c860')), 1, 5)
        calyx(s, .2, .3)
    elif shape == 'daisy': s.ring(17, .82, .115, 16, -10, P2, r0=.20, z0=-.03, tip=.75, curl=.30, notch=.05, nv=6); s.ring(16, .76, .105, 34, 4, P, turn=.5, r0=.18, z0=.02, tip=.75, curl=.30, notch=.05, nv=6); s.dome(.29, .02, .62, heart, rim, 90, .045); calyx(s, .2, .40, 0, 14, 9)
    elif shape == 'tulip': s.ring(3, 1.30, .60, 30, 98, P2, turn=.5, r0=.04, z0=-.10, tip=.30, curl=.30, nv=14, mid=.5); s.ring(3, 1.26, .56, 38, 100, P, r0=.03, z0=-.06, tip=.28, curl=.26, nv=14, mid=.5); s.ball(0, 0, .28, .07, lin(hexc('#8a9a30')), heart, 2.2); [s.ball(math.cos(i) * .15, math.sin(i) * .15, .36, .035, lin(hexc('#4a1c30')), lin(hexc('#8a4a30')), 2, 5) for i in range(6)]; s.ball(0, 0, -.08, .10, GREEN[0], GREEN[1], .9)
    elif shape == 'corn':
        for i in range(10):
            a = i / 10 * 2 * math.pi
            for k in (-1, 0, 1): s.petal(a + k * .15, (.86 if k else .96) * (1 + .06 * math.sin(i * 5)), .085, 34 - 6 * abs(k), 4 + 10 * math.sin(i * 3 + k), P, r0=.09, tip=.25, curl=.5, seed=i * 3 + k, nv=5)
        s.ring(11, .52, .06, 52, 40, [deep, side, body], turn=.3, r0=.05, z0=.04, tip=.3, nv=4); vio = lin(hexc('#8a3cc0')); s.ring(12, .34, .032, 76, 58, [vio, vio, heart], r0=.03, z0=.05, tip=.4, nv=3); s.ball(0, 0, -.06, .19, GREEN[0], GREEN[1], 1.25)
    elif shape == 'cup': s.ring(5, .90, .52, 14, 62, P2, r0=.04, tip=.95, curl=.32, nv=12); s.ring(5, .66, .36, 26, 66, P, turn=.5, r0=.04, z0=.03, tip=.95, curl=.3, nv=12); s.dome(.15, .10, .9, heart, rim, 34, .05); calyx(s, .16, .3)
    elif shape == 'cosmos': s.ring(8, .92, .34, 20, 2, P, r0=.10, tip=.88, curl=.16, notch=.10, teeth=3, nv=14, ruff=.02); s.ring(5, .56, .20, 40, 22, P, turn=.4, r0=.08, z0=.04, tip=.85, curl=.2, notch=.08, teeth=3); s.dome(.20, .05, .7, heart, rim, 54, .05); calyx(s, .16, .4, 8, 20, 8)
    elif shape == 'spike':
        for r in range(13):
            z = -.72 + r * .135; w = .38 * (1 - (r / 13.5) ** 1.7) * (.72 + .28 * min(1, r / 2)) + .05
            for q in range(6 if r < 10 else 4): a = q / (6 if r < 10 else 4) * 6.283 + r * .6; x, y = math.cos(a) * w, math.sin(a) * w; s.petal(a, .25 - r * .007, .115, 0, 40, [mix(deep, body, .5), mix(body, light, .25 + .25 * (q % 2)), mix(light, [1, 1, 1], .25)], r0=w * .55, z0=z, tip=.6, curl=.6, nu=6, nv=5, seed=r * 7 + q); s.ball(x * .75, y * .75, z, .075, mix(deep, body, .5), body, 1, 5)
        s.tube([(0, 0, -1.1), (0, 0, 0), (0, 0, .9)], .03, GREEN[0])
    elif shape == 'clock':
        s.ball(0, 0, 0, .15, rim, heart, 1, 10); N = 190
        for i in range(N):
            z = 1 - (i + .5) / N * 2; u = math.sqrt(1 - z * z); a = i * 2.39996; d = np.array([u * math.cos(a), u * math.sin(a), z]); e = np.cross(d, [0, 0, 1.0]) if abs(z) < .9 else np.cross(d, [1.0, 0, 0]); e /= np.linalg.norm(e); f = np.cross(d, e); b = len(s.V); th = .0085
            for g in (e, f): b = len(s.V); s.V += [tuple(d * .13 + g * th), tuple(d * .13 - g * th), tuple(d * .84 - g * th), tuple(d * .84 + g * th)]; s.C += [body] * 4; s.F.append((b, b + 1, b + 2, b + 3))
            for k in range(8): h = e * math.cos(k * .785) + f * math.sin(k * .785); m = np.cross(h, d); b = len(s.V); s.V += [tuple(d * .84 - m * .010), tuple(d * .84 + m * .010), tuple(d * .97 + h * .15)]; s.C += [body, body, light]; s.F.append((b, b + 1, b + 2))
    elif shape == 'clover':
        for r in range(5):
            a0 = -8 + r * 21; n = [15, 15, 12, 8, 4][r]
            s.ring(n, .62 - .02 * r, .105, a0, a0 + 18, [mix(deep, light, r * .10), mix(body, light, r * .2), light], turn=r * .5, r0=.12, z0=.02 + r * .05, tip=.5, curl=.7, nv=5)
        s.ring(3, .9, .30, 6, -16, GREEN, r0=.05, z0=-.22, tip=.9, curl=.1)
    elif shape == 'ember': s.ring(6, .98, .26, 16, 44, P2, r0=.05, tip=.08, curl=.4); s.ring(6, .70, .20, 38, 70, P, turn=.5, r0=.05, z0=.03, tip=.08, curl=.4); s.dome(.13, .08, 1, heart, rim, 26, .06); calyx(s)
    return s
def cells(todo):
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 10; sc.cycles.use_denoising = False; sc.cycles.max_bounces = 2; sc.cycles.transparent_max_bounces = 2; sc.render.threads_mode = 'FIXED'; sc.render.threads = 2
    sc.render.film_transparent = True; sc.render.resolution_x = sc.render.resolution_y = S * 2; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.view_settings.view_transform = 'Standard'; sc.render.use_persistent_data = True
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.93, .95, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .62
    sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sun.data.energy = 2.6; sun.data.angle = .5; sun.data.color = (1, .97, .88); sc.collection.objects.link(sun)
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); cam.data.type = 'ORTHO'; cam.data.ortho_scale = 2.24; sc.collection.objects.link(cam); sc.camera = cam
    m = bpy.data.materials.new('p'); m.use_nodes = True; T = m.node_tree; T.nodes.clear(); A = T.nodes.new('ShaderNodeVertexColor'); A.layer_name = 'c'; D = T.nodes.new('ShaderNodeBsdfDiffuse'); L = T.nodes.new('ShaderNodeBsdfTranslucent'); X = T.nodes.new('ShaderNodeMixShader'); X.inputs[0].default_value = .34; O = T.nodes.new('ShaderNodeOutputMaterial'); T.links.new(A.outputs[0], D.inputs[0]); T.links.new(A.outputs[0], L.inputs[0]); T.links.new(D.outputs[0], X.inputs[1]); T.links.new(L.outputs[0], X.inputs[2]); T.links.new(X.outputs[0], O.inputs[0])
    from mathutils import Vector, Matrix
    for id_, shape, c in todo:
        s = build(shape, c); me = bpy.data.meshes.new(id_); me.from_pydata([tuple(map(float, v)) for v in s.V], [], s.F); at = me.color_attributes.new('c', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.array([[*map(float, k), 1] for k in s.C], np.float32).ravel()); me.materials.append(m); me.shade_smooth(); o = bpy.data.objects.new(id_, me); sc.collection.objects.link(o)
        mid = Vector((0, 0, {'spike': .10, 'clock': 0, 'tulip': .52, 'clover': .22}.get(shape, .22)))
        for v in range(SIDES):
            t = math.radians(v * 22.5); d = Vector((0, -math.sin(t), math.cos(t))); up = Vector((0, math.cos(t), math.sin(t))); right = up.cross(d); R = Matrix((right, up, d)).transposed(); cam.matrix_world = Matrix.Translation(mid + d * 6) @ R.to_4x4()
            light = (Vector((0, 0, 1)) + d * .55 - right * .55 + up * .15).normalized(); sun.rotation_euler = light.to_track_quat('Z', 'Y').to_euler()
            sc.render.filepath = f'{RAW}/{id_}_{v}.png'; bpy.ops.render.render(write_still=True)
        bpy.data.objects.remove(o)
# ---------- the green: blades with a lit and a shaded half, the ones behind darker ----------
def green(n):
    K = 4; Z = S * K; im = Image.new('RGBA', (Z, Z), (0, 0, 0, 0)); d = ImageDraw.Draw(im); R = random.Random(n * 91 + 5)
    def blade(x, h, lean, w, light, hue, belly=.25, foot=.45, y0=0, bow=.6, fold=.15):
        P = []; N = 18
        for i in range(N + 1): t = i / N; P.append((x + lean * t ** (1 + bow), Z - y0 - h * (t - .10 * abs(lean) / max(h, 1) * t * t), w * (max(0, 1 - t) ** .75 if t > belly else .62 + .38 * math.sin(t / belly * math.pi / 2))))
        for i in range(N):
            (ax, ay, aw), (bx, by, bw) = P[i], P[i + 1]; t = (i + .5) / N; k = light * (foot + (1 - foot) * ss(0, .85, t)); 
            for side in (-1, 1): v = int(255 * min(1, k * (1 + fold * side * (1 if lean > 0 else -1)))); d.polygon([(ax, ay), (ax + side * aw, ay), (bx + side * bw, by), (bx, by)], fill=(v, int(255 * hue), 0, 255))
    def many(k, lo, hi, w, bend, **o):
        L = [(i / k, R.random()) for i in range(k)]; L.sort(key=lambda q: q[1])
        for u, z in L: x = Z * (.07 + .86 * (u + R.random() / k)); edge = abs(u - .5) * 2; h = Z * (hi - (hi - lo) * z) * (1 - .35 * edge) * (.85 + .3 * R.random()); blade(x, h, (R.random() - .5) * bend * Z + (u - .5) * .16 * Z, w * Z * (.75 + .5 * R.random()), .62 + .38 * z, R.random(), **o)
    if n == 0: many(30, .34, .80, .0135, .34)
    elif n == 1:          # what grows round the feet of the flowers: broad leaves and a few blades
        many(9, .40, .72, .011, .3)
        for i in range(17): u = (i + R.random()) / 17; z = R.random(); blade(Z * (.14 + .72 * u), Z * (.26 + .30 * R.random()), (u - .5) * Z * .5 + (R.random() - .5) * .2 * Z, Z * (.024 + .014 * R.random()), .66 + .34 * i / 17, R.random(), belly=.45, bow=.3, foot=.5, fold=.13)
    elif n == 2:          # tall grass with seed heads
        many(15, .30, .62, .011, .34)
        for i in range(10):
            x = Z * (.14 + .72 * (i + R.random()) / 10); h = Z * (.62 + .30 * R.random()); l = (R.random() - .3) * .26 * Z; blade(x, h, l, Z * .0055, .85, R.random(), foot=.6)
            for q in range(9): t = .66 + q / 9 * .34; px = x + l * t ** 1.6; py = Z - h * t; e = Z * (.0165 - .0011 * q) * (1 if q > 1 else .7); f = 1 if q % 2 else -1; v = int(255 * (.74 + .10 * (q % 2))); d.ellipse([px + f * e * .8 - e * .7, py - e * 1.5, px + f * e * .8 + e * .7, py + e * 1.2], fill=(v, 200, 0, 255))
    else:
        for i in range(13): u = (i + R.random()) / 13; blade(Z * (.12 + .76 * u), Z * (.30 + .5 * R.random()), (R.random() - .5) * .7 * Z, Z * .010, .45 + .5 * R.random(), R.random(), bow=1.2, foot=.7)
    return shrink(im, K)
def shrink(im, k):          # smaller without dark edges: color counts as much as it covers
    a = np.asarray(im, np.float32) / 255; h, w = a.shape[:2]; al = a[..., 3:]; p = (a[..., :3] * al).reshape(h // k, k, w // k, k, 3).mean((1, 3)); q = al.reshape(h // k, k, w // k, k, 1).mean((1, 3)); return Image.fromarray((np.concatenate([p / np.maximum(q, 1e-4) * (q > 0), q], -1) * 255 + .5).clip(0, 255).astype(np.uint8), 'RGBA')
def even(ims, c):          # the cups shade themselves: bring every kind back to the light of its own colors, all five sides by the same amount, or yellow turns olive in the meadow
    want = np.dot(mix(lin(hexc(c[1])), lin(hexc(c[2])), .35), [.3, .55, .15]); a = np.concatenate([np.asarray(i, np.float32).reshape(-1, 4) for i in ims]) / 255; a = a[a[:, 3] > .8]; L = np.where(a[:, :3] <= .04045, a[:, :3] / 12.92, ((a[:, :3] + .055) / 1.055) ** 2.4); k = float(np.clip(want / (L @ [.3, .55, .15]).mean(), 1, 1.9)); out = []
    for i in ims: b = np.asarray(i, np.float32) / 255; l = np.where(b[..., :3] <= .04045, b[..., :3] / 12.92, ((b[..., :3] + .055) / 1.055) ** 2.4) * k; l = np.where(l > .75, .75 + .25 * np.tanh((l - .75) / .25), l); b = b.copy(); b[..., :3] = np.where(l <= .0031308, l * 12.92, 1.055 * l ** (1 / 2.4) - .055); out.append(Image.fromarray((b * 255 + .5).clip(0, 255).astype(np.uint8), 'RGBA'))
    print('  light x', round(k, 2)); return out
def bleed(im):          # the color runs on under what is clear, so no edge turns dark far away
    a = np.asarray(im, np.float32) / 255; al = a[..., 3:]; c = a[..., :3] * al; w = al.copy(); out = a[..., :3].copy(); have = al > .02
    for r in (2, 4, 8, 16, 40): C = cv2.GaussianBlur(c, (0, 0), r); W = cv2.GaussianBlur(w, (0, 0), r)[..., None]; ok = (~have) & (W > .004); out = np.where(ok, C / np.maximum(W, 1e-5), out); have |= ok
    return Image.fromarray((np.concatenate([out, al], -1) * 255 + .5).clip(0, 255).astype(np.uint8), 'RGBA')
if __name__ == '__main__':
    if not (len(sys.argv) > 1 and sys.argv[1] == 'pack'): cells([k for k in KINDS if not only or k[0] in only])
    sheet = Image.new('RGBA', (S * GRID, S * GRID), (0, 0, 0, 0)); put = lambda im, n: sheet.paste(im, (n % GRID * S, n // GRID * S))
    for i, (id_, _, c) in enumerate(KINDS):
        ims = [shrink(Image.open(f'{RAW}/{id_}_{v}.png').convert('RGBA'), 2) for v in range(SIDES)]
        for v, im in enumerate(even(ims, c)): a = np.asarray(im).copy(); a[:2] = a[-2:] = 0; a[:, :2] = a[:, -2:] = 0; put(bleed(Image.fromarray(a, 'RGBA')), i * SIDES + v)
    for n in range(4): put(bleed(green(n)), 60 + n)
    out = REPO + '/assets/models/blender/bloomland/flowers.webp'; sheet.save(out, quality=88, alpha_quality=92, method=5, exact=True); print(out, os.path.getsize(out) // 1024, 'KB')
    bg = Image.new('RGBA', sheet.size, (70, 120, 60, 255)); bg.alpha_composite(sheet); bg.convert('RGB').resize((1024, 1024), Image.LANCZOS).save(RAW + '/sheet.jpg', quality=88)
