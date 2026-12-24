"""EYELIDS for the pets whose eyes are only painted (Pip, Kip): paints a closed eye over the open one, in the model's own texture layout.
python3 eyelids.py  ->  assets/models/pets/battle/<id>_lids.png   color = the lid, alpha = when it closes (1 = first, at the top; 0 = never).
js/battles/actor.js lays it over the skin: closed at `c` wherever alpha >= 1 - c. Needs bpy, numpy, pillow."""
import bpy, os, numpy as np
from PIL import Image, ImageFilter
from mathutils import Vector
from mathutils.bvhtree import BVHTree
HERE = os.path.dirname(os.path.abspath(__file__)); PETS = os.path.join(HERE, '../../../assets/models/pets')
# height of the pet in the game, and two rays that hit the two eyes in the resting pose: (from the front: x, y) and (from the side: z, y); size of an eye
EYES = {'pip': dict(h=1.12, front=(-.010, .737), side=(.363, .727), w=.043, t=.031, lash='#2a1010', skin='#dc6e3c'), 'kip': dict(h=.90, front=(-.115, .636), side=(.305, .589), w=.050, t=.034, lash='#2a1024')}
def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
for pid, E in EYES.items():
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f'{PETS}/pet_{pid}_final.glb')
    arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); arm.data.pose_position = 'REST'; ob = next(o for o in bpy.data.objects if o.type == 'MESH' and o.vertex_groups); me = ob.data; bpy.context.view_layer.update()
    W = np.array(ob.matrix_world); V = np.array([v.co for v in me.vertices]) @ W[:3, :3].T + W[:3, 3]; z0 = V[:, 2].min(); s = E['h'] / (V[:, 2].max() - z0); P = np.stack([V[:, 0], V[:, 2] - z0, -V[:, 1]], 1) * s
    me.calc_loop_triangles(); T = np.array([t.vertices for t in me.loop_triangles]); L = np.array([t.loops for t in me.loop_triangles]); uv = np.array([d.uv for d in me.uv_layers.active.data]); tree = BVHTree.FromPolygons([Vector(p) for p in P], [tuple(map(int, t)) for t in T])
    im = next(i for i in bpy.data.images if i.size[0] and any(n.type == 'TEX_IMAGE' and n.image == i for m in bpy.data.materials if m.node_tree for n in m.node_tree.nodes)); w, h = im.size; px = np.array(im.pixels[:]).reshape(h, w, 4)[..., :3]
    a, _, _, _ = tree.ray_cast(Vector((*E['front'], 3)), Vector((0, 0, -1))); b, _, _, _ = tree.ray_cast(Vector((3, E['side'][1], E['side'][0])), Vector((-1, 0, 0))); C = [np.array(a), np.array(b)]; print(pid, 'eyes at', np.round(C, 3).tolist(), 'texture', w, h)
    N = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9; M = P[T].mean(1); out = np.zeros((h, w, 4)); d = C[1] - C[0]; d /= np.linalg.norm(d)
    for k, c in enumerate(C):
        near = np.linalg.norm(M - c, axis=1) < .035; n = N[near].mean(0); n /= np.linalg.norm(n); u = d - n * (d @ n); u /= np.linalg.norm(u); v = np.cross(n, u); v = v if v[1] > 0 else -v
        use = np.where((np.linalg.norm(M - c, axis=1) < E['w'] * 2.2) & (N @ n > .15))[0]; far = 1 if k else -1; skin = []
        def local(q): r = q - c; return (r @ u) / E['w'], (r @ v) / E['t']
        for pas in (0, 1):
            if pas: base = np.array([int(E['skin'][i:i+2], 16) / 255 for i in (1, 3, 5)]) if 'skin' in E else np.median(np.array(skin), 0)
            for t in use:
                q = uv[L[t]] * [w, h]; lo = np.maximum(np.floor(q.min(0)).astype(int) - 1, 0); hi = np.minimum(np.ceil(q.max(0)).astype(int) + 2, [w, h]); X, Y = np.meshgrid(np.arange(lo[0], hi[0]) + .5, np.arange(lo[1], hi[1]) + .5)
                A = q[0]; e1, e2 = q[1] - A, q[2] - A; det = e1[0] * e2[1] - e1[1] * e2[0]
                if abs(det) < 1e-9: continue
                rx, ry = X - A[0], Y - A[1]; g = (rx * e2[1] - ry * e2[0]) / det; f = (e1[0] * ry - e1[1] * rx) / det; e = -.6 / max(1, np.sqrt(abs(det))); ok = (g >= e) & (f >= e) & (g + f <= 1 - e)
                if not ok.any(): continue
                R = P[T[t][0]] + g[ok][:, None] * (P[T[t][1]] - P[T[t][0]]) + f[ok][:, None] * (P[T[t][2]] - P[T[t][0]]); a_, b_ = local(R); iy, ix = (Y[ok] - .5).astype(int), (X[ok] - .5).astype(int)
                if not pas: m = (b_ > 1.25) & (b_ < 1.8) & (np.abs(a_) < .8); skin += px[iy[m], ix[m]].tolist(); continue
                rr = np.hypot(a_ / 1.18, (b_ - .02) / 1.16); inside = rr < 1; col = base * (1.03 + .10 * smooth(-.2, .7, b_) - .16 * smooth(.55, .85, b_) * smooth(1., .9, b_))[:, None]
                arc = -.62 + .52 * a_ ** 2; line = smooth(.20, .11, np.abs(b_ - arc) / (1.05 - .35 * np.abs(a_))) * smooth(1.12, .98, np.abs(a_)); lash = smooth(.13, .05, np.abs((b_ - (-.12)) - (far * a_ - .92) * .9)) * smooth(.86, .92, far * a_) * smooth(1.3, 1.16, far * a_); ink = np.maximum(line, lash)[:, None]
                col = col * (1 - ink) + np.array([int(E['lash'][i:i+2], 16) / 255 for i in (1, 3, 5)]) * ink; when = np.where(inside | (ink[:, 0] > .4), np.clip(.35 + .33 * (b_ + 1), .3, 1), 0)
                out[iy, ix, :3] = col; out[iy, ix, 3] = np.maximum(out[iy, ix, 3] * 0, when)
    img = Image.fromarray((np.clip(out[::-1], 0, 1) * 255).astype('uint8')); img.save(f'{PETS}/battle/{pid}_lids.png')
    # a look at it: the closed eye painted into the texture
    m = out[..., 3:] > 0; flat = px * (1 - m) + out[..., :3] * m; big = np.ones((h, w, 4)); big[..., :3] = flat; im.pixels = big.ravel().tolist(); im.pack(); mt = ob.data.materials[0].node_tree; bs = next(n for n in mt.nodes if n.type == 'BSDF_PRINCIPLED'); tx = next(n for n in mt.nodes if n.type == 'TEX_IMAGE' and n.image == im); mt.links.new(tx.outputs[0], bs.inputs['Emission Color']); bs.inputs['Emission Strength'].default_value = 1
    sc = bpy.context.scene; cd = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cd); sc.collection.objects.link(co); sc.camera = co; cd.type = 'ORTHO'; cd.ortho_scale = .5 / s; mid = (C[0] + C[1]) / 2; look = Vector((1, -1, .1)).normalized(); ctr = Vector((mid[0] / s, -mid[2] / s, mid[1] / s + z0)); co.location = ctr + look * 5 / s; co.rotation_euler = look.to_track_quat('Z', 'Y').to_euler()
    for o in bpy.data.objects:
        if o.type == 'MESH' and o != ob: o.hide_render = True
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 4; sc.render.resolution_x = sc.render.resolution_y = 500; sc.view_settings.view_transform = 'Standard'; sc.render.filepath = f'/tmp/lids_{pid}.png'; bpy.ops.render.render(write_still=True)
