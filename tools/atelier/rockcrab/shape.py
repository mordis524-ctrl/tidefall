"""THE BIG ROCK CRAB, step 1: ChatGPT's sculpt -> the body the game wants (owner, Dec 30: no round soft spot low on his back end, a crack across the shell instead).
Stones of his shell are closed pieces of their own, so the crack is a jagged wedge cut through them. Every number is up here. Blender: meters, z up, he faces -y."""
import bpy, bmesh, math, random
import numpy as np
from mathutils import Vector as V, Matrix as M, noise
SPOT = 1                                   # the round blue spot, by size among the shell's pieces
PLINTH = (33, 34, 52, 65, 70, 71)          # the brown block under him, only made for the folded pose. He sits in the sand instead
PEBBLES = (83, 84, 88, 89)                 # they framed the spot
BIG, SIDE = 58, (54, 27, 2, 45, 38, 57)    # the stone in the middle of his back, and its neighbors
# the crack, seen from behind: across (x, + is his left), up along the shell, half its width. It runs from the top left to the bottom right
CRACK = [(.62, 1.0, .012), (.42, .74, .04), (.50, .50, .06), (.20, .33, .085), (.26, .10, .10), (-.10, .02, .115), (-.06, -.18, .10), (-.36, -.20, .085), (-.34, -.36, .05), (-.66, -.40, .012)]
ARMS = [[(.24, .12, .08), (.52, .02, .04), (.74, .06, .008)], [(-.08, 0, .08), (-.34, .16, .045), (-.42, .38, .008)]]
BOX = (.372, .145, .499, .220)             # where the old spot lies in his picture: free now, the flesh is painted there
MID, OUT = V((0, 1.95, 2.32)), V((0, .86, .51)).normalized()
UP = V((0, -OUT.z, OUT.y)); X = V((1, 0, 0))

def split(bm):
    seen, P = set(), []
    for v in bm.verts:
        if v in seen: continue
        st, g = [v], []; seen.add(v)
        while st:
            x = st.pop(); g.append(x)
            for e in x.link_edges:
                y = e.other_vert(x)
                if y not in seen: seen.add(y); st.append(y)
        P.append(g)
    P.sort(key=len, reverse=True); return P
def pull(bm, verts, name, mat):
    """these vertices as an object of their own"""
    keep = {v.index for v in verts}; b = bm.copy(); b.verts.ensure_lookup_table()
    bmesh.ops.delete(b, geom=[v for v in b.verts if v.index not in keep], context='VERTS')
    me = bpy.data.meshes.new(name); b.to_mesh(me); b.free(); me.materials.append(mat); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o
def texel(img, rgb):
    """the middle of the calmest patch of that color in his picture"""
    w, h = img.size; a = np.empty(w * h * 4, np.float32); img.pixels.foreach_get(a); a = a.reshape(h, w, 4)[:, :, :3]; n = 16
    b = a[:h // n * n, :w // n * n].reshape(h // n, n, w // n, n, 3); m, s = b.mean((1, 3)), b.std((1, 3)).sum(-1); d = np.abs(m - np.array(rgb)).sum(-1) + 2 * s; y, x = np.unravel_index(d.argmin(), d.shape)
    print('texel', rgb, m[y, x].round(2)); return ((x + .5) * n / w, (y + .5) * n / h)
def ribbon(line, name):
    """a jagged wedge along a line, pushed through his shell from outside"""
    P = [V((x, y)) for x, y, _ in line]; L, R = [], []
    for i, (x, y, w) in enumerate(line):
        t = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); n = V((-t.y, t.x)); L.append(P[i] + n * w); R.append(P[i] - n * w)
    ring = L + R[::-1]; bm = bmesh.new(); at = lambda p, d: bm.verts.new(MID + X * p.x + UP * p.y + OUT * d)
    k = len(line); lo, hi = [at(p, -.75) for p in ring], [at(p, .9) for p in ring]; m = len(ring)
    for i in range(m): bm.faces.new((lo[i], lo[(i + 1) % m], hi[(i + 1) % m], hi[i]))
    for i in range(k - 1):
        a, b, c, d = i, i + 1, m - 2 - i, m - 1 - i; bm.faces.new((lo[a], lo[d], lo[c], lo[b])); bm.faces.new((hi[a], hi[b], hi[c], hi[d]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new(name); bm.to_mesh(me); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o
def cut(o, tools, inside):
    for t in tools:
        m = o.modifiers.new('cut', 'BOOLEAN'); m.operation = 'DIFFERENCE'; m.solver = 'EXACT'; m.object = t; m.material_mode = 'TRANSFER'
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.clear(); o.data = me
    uv = me.uv_layers.active.data; n = 0
    for p in me.polygons:
        if p.material_index and me.materials[p.material_index] is INSIDE['mat']: p.material_index = 0; n += 1; [setattr(uv[i], 'uv', inside) for i in p.loop_indices]
    while len(me.materials) > 1: me.materials.pop(index=len(me.materials) - 1)
    return n
INSIDE = {}
def flesh_paint(img):
    """soft new shell: folds with dark creases and pale backs, deep blue at the rim"""
    w, h = img.size; a = np.empty(w * h * 4, np.float32); img.pixels.foreach_get(a); a = a.reshape(h, w, 4); x0, y0, x1, y1 = [int(round(v * k)) for v, k in zip(BOX, (w, h, w, h))]
    yy, xx = np.mgrid[y0:y1, x0:x1]; u = (xx - x0) / (x1 - x0) * 2 - 1; v = (yy - y0) / (y1 - y0) * 2 - 1; r = np.random.default_rng(7)
    u2, v2 = u + .05 * np.sin(v * 9 + 1), v + .09 * np.sin(u * 7) + .04 * np.sin(u * 17 + v * 5)
    c = r.uniform(-1.1, 1.1, (34, 2)); d = np.sort(np.stack([np.hypot((u2 - p) * 1.0, (v2 - q) * 1.25) for p, q in c]), 0); seam = np.clip((d[1] - d[0]) / .16, 0, 1) ** .7
    deep, mid, pale = np.array([.10, .27, .42]), np.array([.30, .66, .76]), np.array([.72, .92, .90]); s = seam[..., None]
    col = deep * (1 - s) + mid * s; top = np.clip(1 - d[0] / .22, 0, 1)[..., None] ** 1.5; col = col * (1 - .75 * top) + pale * .75 * top
    edge = np.clip((np.hypot(u, v) - .45) / .45, 0, 1)[..., None]; col = col * (1 - .55 * edge) + deep * .55 * edge; a[y0:y1, x0:x1, :3] = col; img.pixels.foreach_set(a.ravel()); img.update(); img.pack()
def shape(src):
    """opens his file and gives back {name: object}, all in world space with their joints: {name: Vector}"""
    bpy.ops.wm.open_mainfile(filepath=src); random.seed(4); col = bpy.context.scene.collection
    mat = bpy.data.objects['RockShell'].data.materials[0]; img = bpy.data.images['Tidepool.png']; INSIDE['mat'] = bpy.data.materials.new('inside')
    joints = {o.name: o.matrix_world.translation.copy() for o in bpy.data.objects}; out = {}
    for o in list(bpy.data.objects):
        o.data = o.data.copy(); o.data.transform(o.matrix_world); o.parent = None; o.matrix_world = M(); out[o.name] = o
    sh = out.pop('RockShell'); bm = bmesh.new(); bm.from_mesh(sh.data); bm.verts.index_update(); P = split(bm); uv = bm.loops.layers.uv.active
    dark = texel(img, (.44, .37, .43)); spot = np.array([l[uv].uv[:] for v in P[SPOT] for f in v.link_faces for l in f.loops])
    flesh_paint(img)
    for v in P[0]:                          # the dome's low brown edge goes up under the stones
        if v.co.z < 1.75: v.co.z = 1.75 - (1.75 - v.co.z) * .3; v.co.y = min(v.co.y, 1.3 + (v.co.y - 1.3) * .3) if v.co.y > 1.3 else v.co.y
    for i in (30, 31, 46, 27, 45, 61, 50):   # nothing brown hangs down behind him
        for v in P[i]:
            if v.co.z < 1.72: v.co.z = 1.72 - (1.72 - v.co.z) * .3
    tools = [ribbon(CRACK, 'c0')] + [ribbon(a, f'c{i + 1}') for i, a in enumerate(ARMS)]
    for t in tools: t.data.materials.append(INSIDE['mat'])
    gone = {SPOT, *PLINTH, *PEBBLES, BIG, *SIDE}; rest = pull(bm, [v for i, g in enumerate(P) if i not in gone for v in g], 'shell', mat)
    sides = [pull(bm, P[i], f's{i}', mat) for i in SIDE]; big = pull(bm, P[BIG], 'big', mat); core = P[0]
    # FLESH: the dome under the stones, only where a stone can break away, finer and lumpy, in the blue of the old spot
    fb = bm.copy(); fb.verts.ensure_lookup_table(); ids = {v.index for v in core}
    bmesh.ops.delete(fb, geom=[v for v in fb.verts if v.index not in ids], context='VERTS')
    def near(c): d = c - MID; return (d.x / 1.02) ** 2 + (d.dot(UP) / .72) ** 2 < 1 and d.dot(OUT) > -.7
    bmesh.ops.delete(fb, geom=[f for f in fb.faces if not near(f.calc_center_median())], context='FACES'); bmesh.ops.subdivide_edges(fb, edges=fb.edges, cuts=2, use_grid_fill=True); fu = fb.loops.layers.uv.active
    fb.normal_update()
    rim = lambda c: min(1, max(0, 1.25 - 1.25 * math.hypot((c - MID).x / 1.02, (c - MID).dot(UP) / .72)))
    for v in fb.verts: v.co += v.normal * (-.07 + .16 * min(1, rim(v.co) * 2.2) + .10 * noise.noise(v.co * 3.6))
    for f in fb.faces:
        f.smooth = True
        for l in f.loops: d = l.vert.co - MID; l[fu].uv = ((BOX[0] + BOX[2]) / 2 + d.x / 1.25 * (BOX[2] - BOX[0]) / 2, (BOX[1] + BOX[3]) / 2 + d.dot(UP) / .95 * (BOX[3] - BOX[1]) / 2)
    me = bpy.data.meshes.new('flesh'); fb.to_mesh(me); me.materials.append(mat); out['flesh'] = bpy.data.objects.new('flesh', me); col.objects.link(out['flesh'])
    for o in sides + [big]: print(o.name, 'cut faces', cut(o, tools, dark), 'triangles', sum(len(p.vertices) - 2 for p in o.data.polygons))
    # the middle stone falls off in two halves: under the crack first, then above it
    bm = bmesh.new(); bm.from_mesh(big.data); bm.verts.index_update(); H = split(bm); print('halves', [len(h) for h in H])
    mid = lambda g: sum((v.co for v in g), V()) / len(g); up = sorted(H[:2], key=lambda g: (mid(g) - MID).dot(UP))
    for i, g in enumerate(up): out[f'chunk{i + 1}'] = pull(bm, g, f'chunk{i + 1}', mat); joints[f'chunk{i + 1}'] = mid(g)
    small = [v for h in H[2:] for v in h]
    if small: sides.append(pull(bm, small, 'crumbs', mat))
    bpy.data.objects.remove(big); bpy.data.objects.remove(sh); [bpy.data.objects.remove(t) for t in tools]
    with bpy.context.temp_override(active_object=rest, selected_editable_objects=[rest] + sides, selected_objects=[rest] + sides, object=rest): bpy.ops.object.join()
    out['shell'] = rest; joints['shell'] = V((0, .3, 1.75)); joints['flesh'] = joints['shell']; return out, joints
if __name__ == '__main__':
    import sys; out, _ = shape(sys.argv[1]); from pics import scene, shot, sheet
    scene(); n = [shot('a', (0, 7.5, 3)), shot('b', (2.4, 5, 2.6), (0, 1.3, 1.8))]
    out['chunk1'].hide_render = True; n.append(shot('c', (0, 7.5, 3))); out['chunk2'].hide_render = True; n.append(shot('d', (0, 7.5, 3))); sheet(n, sys.argv[2])
