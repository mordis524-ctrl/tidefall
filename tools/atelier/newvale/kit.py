# A small mason's kit for the buildings of the new Bellwake Vale. Shapes are written in the game's own directions: x to the right, y up, z toward the one who looks. Meters.
#   from kit import *;  K = Kit();  K.box(...);  K.save('castle')            writes assets/models/blender/newvale/castle.glb
# Every face gets a color slot (SLOTS, the colors themselves are data: TINTS in js/data/land/newvale/buildings.js), a skin (STONE, TILES, PLANKS, RUBBLE, PLAIN: skin.py) and coordinates in meters.
# Corners carry: red = open to the sky (worked out by save), green = slot, blue = skin, alpha = moss and age (0 clean, 1 overgrown). Paint in the game: js/land/newvale/masonry.js.
# Edges are cut (chamfer) and their light runs round them, so nothing looks like a cardboard box. Big faces are divided (grid) so the soft shade in corners shows.
import bpy, math, random, os, sys
from mathutils import Vector, Matrix, noise, bvhtree
SLOTS = ['stone', 'stoneDim', 'shade', 'deep', 'teal', 'sea', 'rose', 'wood', 'woodDark', 'woodPale', 'gold', 'dark', 'moss', 'iron', 'rope', 'saffron', 'cream', 'glass', 'ivy', 'leaf', 'plaster', 'coral', 'slate', 'sand']
STONE, TILES, PLANKS, RUBBLE, PLAIN = 0, 1, 2, 3, 4
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '../../../assets/models/blender/newvale/')
V = lambda *a: Vector(a[0] if len(a) == 1 else a)
def lerp(a, b, t): return a + (b - a) * t

class Kit:
    def __init__(self, grid=3.0, seed=1):
        self.P, self.N, self.UV, self.C, self.F = [], [], [], [], []; self.M = Matrix(); self.grid = grid; self.r = random.Random(seed); self.moss = 0.0; self.stack = []
    # ---- where: with K.at(x, y, z, yaw): ... everything inside is moved and turned (degrees; yaw turns around up, pitch around x, roll around z)
    def at(self, x=0, y=0, z=0, yaw=0, pitch=0, roll=0, size=1):
        k = self; m = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(yaw), 4, 'Y') @ Matrix.Rotation(math.radians(pitch), 4, 'X') @ Matrix.Rotation(math.radians(roll), 4, 'Z') @ Matrix.Scale(size, 4)
        class In:
            def __enter__(s): s.old = k.M; k.M = k.M @ m
            def __exit__(s, *a): k.M = s.old
        return In()
    # ---- one face: corners against the clock seen from outside, their normals and coordinates if the shape knows them better
    def face(self, pts, slot, skin=PLAIN, normals=None, uv=None, moss=None):
        pts = [V(p) for p in pts]; n = Vector((0, 0, 0))
        for i in range(len(pts)): n += (pts[i] - pts[0]).cross(pts[(i + 1) % len(pts)] - pts[0])
        if n.length < 1e-9: return
        n.normalize(); R = self.M.to_3x3(); b = len(self.P)
        if uv is None:
            if abs(n.y) > .82: uv = [(p.x, p.z) for p in pts]
            else: t = Vector((0, 1, 0)).cross(n).normalized(); up = n.cross(t); uv = [(p.dot(t), p.dot(up)) for p in pts]
        for i, p in enumerate(pts):
            self.P.append(self.M @ p); self.N.append((R @ V(normals[i] if normals else n)).normalized()); self.UV.append(uv[i]); self.C.append([1, (SLOTS.index(slot) * 8 + 4) / 255, (skin * 40 + 20) / 255, self.moss if moss is None else moss[i] if isinstance(moss, (list, tuple)) else moss])
        self.F.append(tuple(range(b, b + len(pts))))
    def quad(self, a, b, c, d, slot, skin=PLAIN, normals=None, uv=None, moss=None, grid=None):          # a flat or bent four-corner face, divided so that no side is longer than `grid`
        a, b, c, d = V(a), V(b), V(c), V(d); g = grid or self.grid; nu = max(1, math.ceil(max((b - a).length, (c - d).length) / g)); nv = max(1, math.ceil(max((d - a).length, (c - b).length) / g))
        if nu == nv == 1: return self.face([a, b, c, d], slot, skin, normals, uv, moss)
        if uv is None:
            n = (b - a).cross(d - a) + (c - b).cross(a - b) * 0 + (d - c).cross(b - c); n.normalize()
            if abs(n.y) > .82: uv = [(p.x, p.z) for p in (a, b, c, d)]
            else: t = Vector((0, 1, 0)).cross(n).normalized(); up = n.cross(t); uv = [(p.dot(t), p.dot(up)) for p in (a, b, c, d)]
        bil = lambda q, u, v: (q[0] * (1 - u) + q[1] * u) * (1 - v) + (q[3] * (1 - u) + q[2] * u) * v
        A = [a, b, c, d]; UV_ = [Vector((*q, 0)) for q in uv]; NN = [V(q) for q in normals] if normals else None; MO = moss if isinstance(moss, (list, tuple)) else None
        for i in range(nu):
            for j in range(nv):
                q = [(i / nu, j / nv), ((i + 1) / nu, j / nv), ((i + 1) / nu, (j + 1) / nv), (i / nu, (j + 1) / nv)]
                self.face([bil(A, *t) for t in q], slot, skin, [bil(NN, *t) for t in q] if NN else None, [tuple(bil(UV_, *t))[:2] for t in q], [bil(MO, *t) for t in q] if MO else moss)
    # ---- a block. (x, z) = its middle, y0 to y1 = its foot and head, inset = how much smaller the head is on each side, cut = how much of every edge is cut off
    def box(self, x, z, w, d, y0, y1, slot, skin=STONE, top=None, topskin=None, inset=0, cut=.06, bottom=False, moss=None):
        X, Z, k = w / 2, d / 2, inset; c = min(cut, w * .3, d * .3, (y1 - y0) * .3); lo = [(-X, Z), (X, Z), (X, -Z), (-X, -Z)]; hi = [(-X + k, Z - k), (X - k, Z - k), (X - k, -Z + k), (-X + k, -Z + k)]
        n4 = [Vector((0, 0, 1)), Vector((1, 0, 0)), Vector((0, 0, -1)), Vector((-1, 0, 0))]; up = Vector((0, 1, 0)); L = lambda q, y: Vector((x + q[0], y, z + q[1]))
        side = []
        for i in range(4):
            a, b, e, f = L(lo[i], y0), L(lo[(i + 1) % 4], y0), L(hi[(i + 1) % 4], y1 - c), L(hi[i], y1 - c); t = (b - a).normalized() * c; n = (b - a).cross(f - a).normalized(); a, b, e, f = a + t, b - t, e - t, f + t; side.append((a, b, e, f, n)); self.quad(a, b, e, f, slot, skin, moss=moss)
        T = [Vector((x + q[0] - math.copysign(c, q[0]), y1, z + q[1] - math.copysign(c, q[1]))) for q in hi]; self.quad(T[0], T[1], T[2], T[3], top or slot, skin if topskin is None else topskin, moss=moss)
        for i in range(4):
            a, b, e, f, n = side[i]; g = side[(i + 1) % 4]; self.quad(b, g[0], g[3], e, slot, skin, [n, g[4], g[4], n], moss=moss, grid=99); self.face([f, e, T[(i + 1) % 4], T[i]], slot, skin, [n, n, up, up], moss=moss); self.face([e, g[3], T[(i + 1) % 4]], slot, skin, [n, g[4], up], moss=moss)
        if bottom: q = [L(p, y0) for p in lo]; self.quad(q[3], q[2], q[1], q[0], slot, skin, moss=moss)
    # ---- round things: a turned outline [(radius, height), ...] from the foot up, n sides. sharp = corners of the outline stay sharp
    def turn(self, x, z, line, n, slot, skin=STONE, a0=0, a1=360, sharp=35, wobble=0, moss=None, cap=False, slots=None):
        A0, A1 = math.radians(a0), math.radians(a1); ring = lambda i, r, y: Vector((x + math.sin(A0 + (A1 - A0) * i / n) * r, y, z + math.cos(A0 + (A1 - A0) * i / n) * r)); run = 0; big = max(p[0] for p in line)
        seg = [Vector((line[j + 1][1] - line[j][1], -(line[j + 1][0] - line[j][0]))).normalized() if (line[j + 1][0] - line[j][0], line[j + 1][1] - line[j][1]) != (0, 0) else Vector((1, 0)) for j in range(len(line) - 1)]
        for j in range(len(line) - 1):
            (r0, h0), (r1, h1) = line[j], line[j + 1]; l = math.hypot(r1 - r0, h1 - h0); s = seg[j]; near = lambda q: q if q.angle(s) < math.radians(sharp) else s; n0 = (s + near(seg[j - 1])).normalized() if j else s; n1 = (s + near(seg[j + 1])).normalized() if j + 1 < len(seg) else s
            for i in range(n):
                q = [(i, r0, h0, n0, run), (i + 1, r0, h0, n0, run), (i + 1, r1, h1, n1, run + l), (i, r1, h1, n1, run + l)]; pts = [ring(a, r, h) for a, r, h, _, _ in q]; nor = [Vector((math.sin(A0 + (A1 - A0) * a / n) * m.x, m.y, math.cos(A0 + (A1 - A0) * a / n) * m.x)) for a, _, _, m, _ in q]
                rr = big if skin == TILES else max(r0, r1); uv = [((A1 - A0) * a / n * rr, v) for a, _, _, _, v in q]; sl = slots[j] if slots else slot
                if r1 < 1e-4: self.face(pts[:3], sl, skin, nor[:3], uv[:3], moss)
                elif r0 < 1e-4: self.face([pts[0], pts[2], pts[3]], sl, skin, [nor[0], nor[2], nor[3]], [uv[0], uv[2], uv[3]], moss)
                else: self.quad(*pts, sl, skin, nor, uv, moss)
            run += l
        if cap:
            r, h = line[-1]
            for i in range(n): self.face([(x, h, z), ring(i, r, h), ring(i + 1, r, h)], slot, skin, [(0, 1, 0)] * 3, moss=moss)
    # ---- a rod or beam from point to point: n = 4 square, more = round
    def rod(self, a, b, r, slot, skin=PLAIN, n=6, r1=None):
        a, b = V(a), V(b); d = (b - a).normalized(); s = d.cross(Vector((0, 1, 0)) if abs(d.y) < .95 else Vector((1, 0, 0))).normalized(); t = s.cross(d); r1 = r if r1 is None else r1; off = math.pi / 4 if n == 4 else 0; q = [(math.cos(i / n * math.tau + off) * s + math.sin(i / n * math.tau + off) * t) for i in range(n + 1)]; L = (b - a).length
        for i in range(n):
            u0, u1 = i / n * math.tau * r, (i + 1) / n * math.tau * r; nn = None if n == 4 else [q[i], q[i + 1], q[i + 1], q[i]]; self.quad(a + q[i] * r, a + q[i + 1] * r, b + q[i + 1] * r1, b + q[i] * r1, slot, skin, nn, [(u0, 0), (u1, 0), (u1, L), (u0, L)])
        self.face([a + q[i] * r for i in range(n)][::-1], slot, skin); self.face([b + q[i] * r1 for i in range(n)], slot, skin)
    # ---- a flat outline [(x, y), ...] against the clock seen from +z, with holes, from z0 (back) to z1 (front). rim = slot of the edges and of the inside of the holes
    def plate(self, line, z0, z1, slot, skin=STONE, holes=(), rim=None, back=False, rimskin=None):
        from mathutils.geometry import tessellate_polygon
        area = lambda L: sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(L, L[1:] + L[:1])); L = list(line) if area(list(line)) > 0 else list(line)[::-1]; H = [list(h) if area(list(h)) < 0 else list(h)[::-1] for h in holes]; flat = [p for l in [L] + H for p in l]
        for i, j, k in tessellate_polygon([[Vector((p[0], p[1], 0)) for p in l] for l in [L] + H]):
            t = [flat[i], flat[j], flat[k]]
            if (t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[2][0] - t[0][0]) * (t[1][1] - t[0][1]) < 0: t = t[::-1]
            self.face([(p[0], p[1], z1) for p in t], slot, skin)
            if back: self.face([(p[0], p[1], z0) for p in t[::-1]], slot, skin)
        for l in [L] + H:
            for a, b in zip(l, l[1:] + l[:1]): self.quad((a[0], a[1], z0), (b[0], b[1], z0), (b[0], b[1], z1), (a[0], a[1], z1), rim or slot, skin if rimskin is None else rimskin)
    # ---- outlines
    @staticmethod
    def arch(w, h, x=0, y=0, tall=1.0, n=8):          # door or window with a round top (tall 1), or a pointed one (tall 1.5 and more)
        r = w / 2; up = r * tall; out = [(x - r, y), (x + r, y)]
        for i in range(n + 1): t = i / n * math.pi; out.append((x + math.cos(t) * r, y + h - up + (1 - abs(math.cos(t)) ** 1.5 if tall > 1 else math.sin(t)) * up))
        return out
    @staticmethod
    def disc(r, x=0, y=0, n=16): return [(x + math.cos(i / n * math.tau) * r, y + math.sin(i / n * math.tau) * r) for i in range(n)]
    # ---- ready to go: soft shade in every corner, one mesh with one paint, into the game's folder
    def save(self, name, reach=4.0, rays=36, floor=None):          # floor = height of a ground that throws shade from below (None = no ground)
        P, F = self.P, self.F; tree = bvhtree.BVHTree.FromPolygons(P, F); dirs = [];
        for i in range(rays): y = 1 - (i + .5) / rays * 1.25; u = math.sqrt(max(0, 1 - y * y)); dirs.append(Vector((math.cos(i * 2.39996) * u, y, math.sin(i * 2.39996) * u)))
        memo = {}
        for i, (p, n) in enumerate(zip(P, self.N)):
            key = (round(p.x, 2), round(p.y, 2), round(p.z, 2), round(n.x, 1), round(n.y, 1), round(n.z, 1)); a = memo.get(key)
            if a is None:
                got = tot = 0
                for d in dirs:
                    w = n.dot(d)
                    if w < .06: continue
                    tot += w; hit = tree.ray_cast(p + n * .04 + d * .02, d, reach); blocked = 0 if hit[0] is None else 1 - (hit[3] / reach) ** 1.5 * .8
                    if floor is not None and d.y < -.02 and (p.y - floor) / -d.y < reach: blocked = max(blocked, .7)
                    got += w * (1 - blocked)
                a = memo[key] = got / tot if tot else .5
            self.C[i][0] = min(1, .06 + .98 * a)
        me = bpy.data.meshes.new(name); me.from_pydata([(p.x, -p.z, p.y) for p in P], [], F); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); col = me.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT'); col.data.foreach_set('color', [v for c in self.C for v in c]); uv = me.uv_layers.new(name='UVMap'); idx = [0] * len(me.loops); me.loops.foreach_get('vertex_index', idx); uv.data.foreach_set('uv', [v for i in idx for v in (self.UV[i][0], 1 - self.UV[i][1])])          # the exporter turns v around
        me.normals_split_custom_set_from_vertices([(n.x, -n.z, n.y) for n in self.N]); me.color_attributes.active_color = col; o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
        print(name, len(P), 'corners', sum(len(f) - 2 for f in F), 'triangles', flush=True); self.P, self.N, self.UV, self.C, self.F = [], [], [], [], []; return o
def fresh(): bpy.ops.wm.read_factory_settings(use_empty=True)
def write(name, folder=OUT):          # all meshes saved so far go into one file
    for o in bpy.data.objects: o.select_set(True)
    raw = '/tmp/' + name + '.raw.glb'; bpy.ops.export_scene.gltf(filepath=raw, export_format='GLB', use_selection=True, export_materials='NONE', export_vertex_color='ACTIVE', export_yup=True); os.system(f'node {HERE}/pack.mjs {raw} {os.path.abspath(folder)}/{name}.glb')
