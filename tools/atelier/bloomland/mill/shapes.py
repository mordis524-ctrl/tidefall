# Small sculpting box for the windmill and the rocks of the pass: everything is collected as plain lists (points, faces, a color per corner)
# and becomes one Blender mesh at the end. Colors are painted here by hand (lit tops, dark feet, bright chipped edges), bake.py adds shade and brush.
import bpy, math, random
from mathutils import Vector, Matrix, noise
V = Vector
def lin(h):
    if not isinstance(h, str): return tuple(h[:3])
    h = h.lstrip('#'); c = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]
    return tuple(x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4 for x in c)
def mix(a, b, t): t = max(0, min(1, t)); return tuple(x+(y-x)*t for x, y in zip(a, b))
def ramp(pal, t):
    pal = [lin(c) for c in pal]; t = max(0, min(.9999, t))*(len(pal)-1); i = int(t); return mix(pal[i], pal[i+1], t-i)
def ease(a, b, v): t = max(0, min(1, (v-a)/(b-a))); return t*t*(3-2*t)

class Pile:
    def __init__(s, seed=1): s.v = []; s.f = []; s.c = []; s.r = random.Random(seed); s.extra = {}
    def add(s, pts, faces, cols):
        o = len(s.v); s.v += [V(p) for p in pts]; s.f += [tuple(i+o for i in f) for f in faces]; s.c += cols
    # a box with chipped edges. M places it; faces: which color each side takes (top light, bottom dark). open = sides left out ('b' = back, +Y)
    def box(s, M, size, col, b=.08, jit=0, skip='', top=1.18, low=.62, edge=1.25, taper=1):
        x, y, z = [q/2 for q in size]; b = min(b, x*.45, y*.45, z*.45); r = s.r; pts = []; idx = {}
        for sx in (-1, 1):
            for sy in (-1, 1):
                for sz in (-1, 1):
                    j = V((r.uniform(-jit, jit), r.uniform(-jit, jit), r.uniform(-jit, jit))); t = taper if sz > 0 else 1
                    for a in range(3):
                        p = V((sx*x*t, sy*y*t, sz*z)); d = [sx, sy, sz]
                        for k in range(3):
                            if k != a: p[k] -= d[k]*b
                        idx[(sx, sy, sz, a)] = len(pts); pts.append(M @ (p+j))
        F = []; C = []; col = lin(col); N = M.to_3x3()
        def put(q, n, kind):
            w = (N @ V(n)).normalized(); k = 1+(top-1)*max(0, w.z)-(1-low)*max(0, -w.z)
            if kind: k *= edge if w.z > -.2 else .9
            F.append(q); C.append([tuple(min(1.6, c*k) for c in col)]*len(q))
        names = {(0, -1): 'l', (0, 1): 'r', (1, -1): 'f', (1, 1): 'b', (2, -1): 'd', (2, 1): 'u'}
        def order(q, n):
            a, b_, c = pts[q[0]], pts[q[1]], pts[q[2]]; return q if (b_-a).cross(c-b_).dot(N @ V(n)) > 0 else q[::-1]
        for a in range(3):
            u, w = [k for k in range(3) if k != a]
            for d in (-1, 1):
                if names[(a, d)] in skip: continue
                q = []
                for su, sw in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                    k = [0, 0, 0]; k[a] = d; k[u] = su; k[w] = sw; q.append(idx[(*k, a)])
                n = [0, 0, 0]; n[a] = d; put(order(q, n), n, 0)
        for a in range(3):                      # the chipped edges
            u, w = [k for k in range(3) if k != a]
            for su in (-1, 1):
                for sw in (-1, 1):
                    if names[(u, su)] in skip or names[(w, sw)] in skip: continue
                    k0 = [0, 0, 0]; k0[u] = su; k0[w] = sw; k1 = list(k0); k0[a] = -1; k1[a] = 1
                    q = [idx[(*k0, u)], idx[(*k1, u)], idx[(*k1, w)], idx[(*k0, w)]]; n = [0, 0, 0]; n[u] = su; n[w] = sw; put(order(q, n), n, 1)
        for sx in (-1, 1):
            for sy in (-1, 1):
                for sz in (-1, 1):
                    if any(c in skip for c in (names[(0, sx)], names[(1, sy)], names[(2, sz)])): continue
                    n = (sx, sy, sz); put(order([idx[(sx, sy, sz, a)] for a in range(3)], n), n, 1)
        s.add(pts, F, C)
    # a tube along points, with a radius and a color for every point
    def tube(s, P, R, col, n=8, caps=True, squash=1, up=None):
        P = [V(p) for p in P]; m = len(P); R = R if hasattr(R, '__len__') else [R]*m; pts = []; F = []; C = []; col = col if callable(col) else (lambda t, a, c=lin(col): c)
        t0 = (P[1]-P[0]).normalized(); x = (up or (V((0, 0, 1)) if abs(t0.z) < .9 else V((1, 0, 0)))).cross(t0).normalized()
        for i, p in enumerate(P):
            t = (P[min(i+1, m-1)]-P[max(i-1, 0)]).normalized(); x = (x-t*x.dot(t)).normalized(); y = t.cross(x)
            for k in range(n): a = k/n*math.tau; pts.append(p+(x*math.cos(a)+y*math.sin(a)*squash)*R[i])
        for i in range(m-1):
            for k in range(n): k2 = (k+1) % n; F.append((i*n+k, i*n+k2, i*n+n+k2, i*n+n+k)); C.append([col(j/(m-1), a) for j, a in ((i, k/n), (i, (k+1)/n), (i+1, (k+1)/n), (i+1, k/n))])
        if caps: F.append(tuple(range(n))[::-1]); C.append([col(0, 0)]*n); F.append(tuple(range((m-1)*n, m*n))); C.append([col(1, 0)]*n)
        s.add(pts, F, C)
    # a shape turned on a wheel: profile [(radius, height)], placed by M
    def lathe(s, M, prof, col, n=24, wob=0, arc=(0, math.tau)):
        pts = []; F = []; C = []; m = len(prof); full = arc[1]-arc[0] > 6.2; nn = n if full else n+1; col = col if callable(col) else (lambda t, a, c=lin(col): c)
        for r, h in prof:
            for k in range(nn): a = arc[0]+(arc[1]-arc[0])*k/n; q = r*(1+wob*math.sin(a*3+h*2)); pts.append(M @ V((math.cos(a)*q, math.sin(a)*q, h)))
        for i in range(m-1):
            for k in range(n): k2 = (k+1) % nn; F.append((i*nn+k, i*nn+k2, i*nn+nn+k2, i*nn+nn+k)); C.append([col(j/(m-1), a) for j, a in ((i, k/n), (i, (k+1)/n), (i+1, (k+1)/n), (i+1, k/n))])
        s.add(pts, F, C)
    # a flat leaf or petal, bent along its middle: base b, tip direction d, width across w (a vector), curl along the normal
    def leaf(s, b, d, w, col0, col1, curl=.2, rows=3, fold=.15):
        b, d, w = V(b), V(d), V(w); n = d.cross(w).normalized()*d.length; pts = []; F = []; C = []
        for i in range(rows+1):
            t = i/rows; k = (.30 if i == 0 and rows > 2 else math.sin(math.pi*(t**.72*.90+.08))**.8) if i < rows else 0; c = b+d*t+n*curl*(t*t-t*.3)
            pts += [c-w*k+n*fold*k*.4, c, c+w*k+n*fold*k*.4]
        g = lambda i: mix(lin(col0), lin(col1), i/rows)
        def h(i, x): q = g(i); return mix(q, lin(col1), .55) if x % 3 == 1 else tuple(v*.80 for v in q)      # a light vein, darker edges
        for i in range(rows):
            for q in ((0, 1, 4, 3), (1, 2, 5, 4)):
                F.append(tuple(i*3+x for x in q)); C.append([h(i+(x > 2), x) for x in q])
        s.add(pts, F, C)
    def mesh(s, name, smooth=True, weld=0):
        me = bpy.data.meshes.new(name); me.from_pydata([tuple(p) for p in s.v], [], s.f); me.validate(); 
        a = me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER'); k = 0
        for p, cs in zip(me.polygons, s.c):
            for li, c in zip(p.loop_indices, cs): a.data[li].color = (*c, 1)
        o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
        if smooth:
            me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); m = o.modifiers.new('w', 'WEIGHTED_NORMAL'); m.keep_sharp = True; m.weight = 80
            bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.modifier_apply(modifier='w'); o.select_set(False)
        return o
def frame(p, x, y, z): return Matrix(((x[0], y[0], z[0], p[0]), (x[1], y[1], z[1], p[1]), (x[2], y[2], z[2], p[2]), (0, 0, 0, 1)))
def tris(o): return sum(len(p.vertices)-2 for p in o.data.polygons)
