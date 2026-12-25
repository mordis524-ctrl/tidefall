# THE ROCK OF THE PASS, second version (Dec 25, afternoon): python3 crag.py <folder with dump.mjs's files> <vale|dandle> [seed]
# Every stone is a solid cut out of planes, like a real one that has split: big slabs, their corners broken off, a narrow bright edge where two planes meet, dark
# gaps between them. No pictures are baked: the corners carry the color and how dark it is there (alpha), the shader (js/land/bloom/crag.js) paints the rest sharp at any distance.
# Then things grow: groups on real ledges and out of real gaps. A cushion of leaves, long stems that follow the rock down, big blossoms in the middle, small ones and buds at the ends.
# Writes <who>.raw.glb (Rock, Over, Green, Hang) and <who>.json (blossoms: x, y, z, normal, size, color, kind, over?).
import sys, json, math, time, struct
import numpy as np, bpy, bmesh
from mathutils import Vector as V
from mathutils.bvhtree import BVHTree
from scipy.spatial import HalfspaceIntersection
DIR, WHO = sys.argv[1:3]; VALE = WHO == 'vale'; SEED = int(sys.argv[3]) if len(sys.argv) > 3 else 1; T0 = time.time()
R = np.random.default_rng({'vale': 12, 'dandle': 31}[WHO]*100+SEED); U = R.uniform
say = lambda *a: print(*a, f'{time.time()-T0:.0f}s', flush=True)
def lin(h): c = [int(h[i:i+2], 16)/255 for i in (1, 3, 5)]; return np.array([v/12.92 if v < .04045 else ((v+.055)/1.055)**2.4 for v in c])
def pal(P, v): v = min(.9999, max(0, v))*(len(P)-1); i = int(v); return P[i]*(1-v+i)+P[i+1]*(v-i)
L = lambda *a: [lin(c) for c in a]; sm = lambda a, b, v: (lambda t: t*t*(3-2*t))(np.clip((v-a)/(b-a), 0, 1))
VIOLET = [L('#46366a', '#735e9c', '#9f8bc6', '#c9b8de'), L('#4a3666', '#7e6094', '#ac8ab6', '#d6b6d0'), L('#3e4070', '#6670a2', '#929cc8', '#c0c8e2')]
ROSE = [L('#704068', '#ac6694', '#d892b0', '#f4c4d0'), L('#7c4464', '#be7084', '#e69c9c', '#fac8c0'), L('#604470', '#9c6c98', '#cc9ab8', '#eac4d4')]
CORAL = [L('#a05450', '#dc8064', '#f8a880', '#ffd4ac'), L('#985058', '#d0766c', '#f09c86', '#fcc8ae'), L('#ac7050', '#e4a474', '#facc9c', '#ffe8c6')]
CREAM = [L('#8c7298', '#b8a2be', '#dccadc', '#f2e8ee'), L('#b88a64', '#e4be90', '#fae0b8', '#fff4dc')]
# ---------------------------------------------------------------- lines the rock stands on
rows = [q for q in json.load(open(f'{DIR}/{WHO}.json')) if VALE or q['s'] >= 3]
def curve(P, step=.1):
    P = [np.array(p, float) for p in P]; Q = []
    for i in range(len(P)-1):
        p = [P[max(0, i-1)], P[i], P[i+1], P[min(len(P)-1, i+2)]]
        for k in range(30): t = k/30; Q.append(.5*(2*p[1]+(p[2]-p[0])*t+(2*p[0]-5*p[1]+4*p[2]-p[3])*t*t+(3*p[1]-p[0]-3*p[2]+p[3])*t**3))
    Q.append(P[-1]); Q = np.array(Q); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Q[:, :2], axis=0), axis=1))]; u = np.arange(0, d[-1], step); return np.stack([np.interp(u, d, Q[:, k]) for k in range(Q.shape[1])], 1)
class Line:      # foot of a wall seen from the way: at(u) -> point, face(u) -> toward the viewer. s(u) = meters along the way, y0(u) = floor
    def __init__(o, pts, flip):
        o.P = curve(pts); d = np.gradient(o.P[:, :2], axis=0); k = np.ones(15)/15; d = np.stack([np.convolve(np.pad(d[:, i], 7, mode='edge'), k, 'valid') for i in (0, 1)], 1); d /= np.linalg.norm(d, axis=1)[:, None]; o.N = np.stack([-d[:, 1], d[:, 0]], 1)*flip; o.long = (len(o.P)-1)*.1
    def g(o, A, u): u = np.clip(np.asarray(u, float)/.1, 0, len(A)-1.001); i = u.astype(int); f = (u-i)[..., None]; return A[i]*(1-f)+A[i+1]*f
    def world(o, u, d, y): p = o.g(o.P, u); n = o.g(o.N, u); return np.stack([p[..., 0]+n[..., 0]*d, np.asarray(y)+p[..., 2], p[..., 1]+n[..., 1]*d], -1)
    def s(o, u): return o.g(o.P, u)[..., 3]
# ---------------------------------------------------------------- one stone
class Bag:      # everything that becomes one mesh: corners, normals, colors, faces
    def __init__(o): o.p = []; o.n = []; o.c = []; o.f = []; o.k = 0; o.m = []
    def add(o, p, n, c, f, own=False):
        if not (np.isfinite(p).all() and np.isfinite(n).all()): print('left out: a broken piece of', len(p)); return
        o.m.append(np.asarray(p, float) if own else np.repeat(np.asarray(p, float).mean(0)[None], len(p), 0)); o.p.append(np.asarray(p, float)); o.n.append(np.asarray(n, float)); o.c.append(np.asarray(c, float)); o.f += [tuple(i+o.k for i in q) for q in f]; o.k += len(p)
    def arrays(o): return np.concatenate(o.p), np.concatenate(o.n), np.concatenate(o.c), o.f
def solid(A, b, mid):                                       # the corners and sides of the body where A x <= b
    hs = HalfspaceIntersection(np.c_[A, -b], mid); P = hs.intersections; ok = np.isfinite(P).all(1); P = P[ok]; key = {}; idx = []
    for p in P:
        k = next((j for j, q in key.items() if abs(q-p).max() < 1e-3), None)
        if k is None: k = len(key); key[k] = p
        idx.append(k)
    P = np.array(list(key.values())); F = []
    for a, h in zip(A, b):
        on = np.where(abs(P @ a-h) < 2e-3)[0]
        if len(on) < 3: continue
        c = P[on].mean(0); e = np.cross(a, [.31, .87, .39]); e /= np.linalg.norm(e); g = np.cross(a, e); q = P[on]-c; F.append(([int(i) for i in on[np.argsort(np.arctan2(q @ g, q @ e))]], a))
    return P, F
def chipped(P, F, width, inset):                            # a narrow side along every edge, and a ring inside every big face so that the dark of a gap stays at the gap
    bm = bmesh.new(); vs = [bm.verts.new(p) for p in P]
    for f, a in F:
        try: q = bm.faces.new([vs[i] for i in f])
        except ValueError: continue
        q.normal_update()
        if q.normal.dot(V(a)) < 0: q.normal_flip()
    bm.normal_update(); bmesh.ops.bevel(bm, geom=list(bm.edges), offset=width, offset_type='OFFSET', segments=1, affect='EDGES', profile=.5, clamp_overlap=True); bm.normal_update(); bm.faces.ensure_lookup_table()
    big = [f for f in bm.faces if f.calc_area() > inset*inset*7 and f.calc_area()/f.calc_perimeter() > inset*.85]; own = {v: f.normal.copy() for f in sorted(bm.faces, key=lambda f: f.calc_area()) for v in f.verts}
    if big: bmesh.ops.inset_individual(bm, faces=big, thickness=inset, use_even_offset=True); bm.normal_update()
    bm.verts.index_update(); pts = np.array([v.co[:] for v in bm.verts]); nor = np.zeros((len(pts), 3))
    for f in sorted(bm.faces, key=lambda f: f.calc_area()):
        for v in f.verts: nor[v.index] = f.normal
    for v, n in own.items():
        if v.is_valid: nor[v.index] = n
    fs = [[v.index for v in f.verts] for f in bm.faces]; bm.free()
    if not np.isfinite(pts).all(): raise ValueError('broken stone')
    pts = np.clip(pts, np.min(P, 0), np.max(P, 0))      # chipping an edge can throw a corner far out: back onto the stone
    dead = np.linalg.norm(nor, axis=1) < .5; nor[dead] = [0, 0, 1]; return pts, nor, fs
def breaks(A, b, mid, n, size, r, front=None):              # corners broken off: planes that shave the body
    for _ in range(n):
        try: P, _f = solid(A, b, mid)
        except Exception: return A, b
        a = r.normal(size=3)
        if front is not None: a[2] = abs(a[2])*.9+.25; a[:2] += (P[r.integers(len(P))]-mid)[:2]*.9
        a /= np.linalg.norm(a); top = (P @ a).max(); cut = r.uniform(.10, .42)*size; h = max(top-cut, a @ mid+.22*size); A = np.r_[A, a[None]]; b = np.r_[b, h]
    return A, b
warm = (lambda s: float(sm(15, 34, s))) if VALE else (lambda s: 1.)
def stonecolor(r, s, kind=None):
    k = r.integers(3) if kind is None else kind; w = warm(s+r.uniform(-4, 4)); tone = r.uniform(-.10, .10); cream = r.random() < .07; A3 = (VIOLET[k], ROSE[k], CORAL[k]); w = 1. if not VALE else w
    def c(v): x = min(1.999, w*2); i = int(x); f = x-i; return pal(CREAM[int(w > .5)], v+tone) if cream else pal(A3[i], v+tone)*(1-f)+pal(A3[i+1], v+tone)*f
    return c
ROCK, OVER = Bag(), Bag()
# ---------------------------------------------------------------- a wall
def wall(line, high, front, seed, floor=-.5, dense=1.):      # great masses with one face each, and every mass split into stones that share it: big forms first, breaks inside them
    r = np.random.default_rng(seed); K = .74; tilt = r.uniform(-.12, .12); lo_, hi_ = floor-.4, 14.5
    def throw(sizes, thick, spread):
        P = []; W = []
        for size, tries in sizes:
            for _ in range(int(tries*line.long/40*dense)):
                u, y = r.uniform(-1, line.long+1), r.uniform(lo_, hi_)
                if y > high(min(line.long, max(0, u)))+.7: continue
                z = size*r.uniform(1-spread, 1+spread)
                if all((u-a)**2+((y-c)*K)**2 > (thick*(z+w))**2 for (a, c), w in zip(P, W)): P.append((u, y)); W.append(z)
        return np.array(P), np.array(W)
    M, MW = throw(((3.3, 160), (2.4, 400), (1.6, 600)), .52, .1); m_ = len(M); mo = r.uniform(-.38, .40, m_)+.22*(MW > 3); mt = np.c_[r.normal(0, .20, m_)+tilt, r.normal(.10, .20, m_)]
    P, W = throw(((1.75, 200), (1.2, 900), (.8, 2600)), .50, .2); Z = P*[1, K]; n = len(P); own = np.array([int(np.argmin(((M-p)*[1, K]*np.array([1, 1])/1.)**2 @ np.ones(2)-MW**2*.22)) for p in P]); loose = r.random(n)
    for i in range(n):
        u, y = P[i]; o = own[i]; top = high(min(line.long, max(0, u))); near = [j for j in range(n) if j != i and abs(P[j]-P[i]).max() < 4]; A = []; b = []
        for j in near: e = (Z[j]-Z[i])*[1, K]; h = (Z[j] @ Z[j]-Z[i] @ Z[i]-W[j]**2*.25+W[i]**2*.25)/2; l = np.hypot(*e); A.append([e[0]/l, e[1]/l, 0]); b.append(h/l-(r.uniform(.05, .13) if own[j] != o else r.uniform(.004, .03)))
        c = M[o]; g = float(front(c[0], c[1]+.6)-front(c[0], c[1]-.6))/1.2; gu = float(front(c[0]+.6, c[1])-front(c[0]-.6, c[1]))/1.2; a = np.array([mt[o, 0]-gu, mt[o, 1]-g*(.9 if VALE else .30), 1.]); d = float(front(c[0], c[1]))+mo[o]-a[0]*(u-c[0])-a[1]*(y-c[1]); d = min(d, float(front(u, y))+.62); d = max(d, float(front(u, y))-.75); d += r.normal(0, .05)+(-.30 if loose[i] < .10 else .22 if loose[i] > .93 else 0)
        a = a+np.r_[r.normal(0, .07, 2), 0]; a /= np.linalg.norm(a); A.append(a); b.append(a @ [u, y, d]); depth = 1.7; A.append([0, 0, -1]); b.append(-(d-depth))
        A += [[0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0]]; b += [max(y+.2, top+mo[o]*1.2+.2), -(floor-.6), u+2.4, 2.4-u]
        A = np.array(A, float); b = np.array(b); mid = np.array([u, y, d-.4])
        if (A @ mid-b).max() > -.03: mid = np.array([u, y, d-.8])
        if (A @ mid-b).max() > -.02: continue
        edge = [j for j in near if own[j] != o]; A, b = breaks(A, b, mid, (int(r.integers(4, 8)) if W[i] > 1.2 else int(r.integers(2, 5))), W[i]*(.66 if edge else .40), r, front=1)      # corners break where a mass ends
        try: Q, F = solid(A, b, mid); pts, nor, fs = chipped(Q, F, .042+.022*(W[i] > 1.5), .17 if W[i] > 1.2 else 9)
        except Exception as ex: continue
        if min(np.ptp(Q[:, 0]), np.ptp(Q[:, 1])) < .42: continue          # a plank: a dark gap is better
        cr = np.random.default_rng(seed*100+int(o)); col = stonecolor(cr if r.random() < .8 else r, float(line.s(M[o][0]))); own_t = r.uniform(-.05, .05); lo, hi = pts[:, 1].min(), pts[:, 1].max(); w = line.world(pts[:, 0], pts[:, 2], pts[:, 1]); N = line.g(line.N, pts[:, 0]); D = np.stack([N[:, 1], 0*N[:, 0], -N[:, 0]], 1); flip = np.sign(np.einsum('ij,ij->i', D, line.world(pts[:, 0]+.1, pts[:, 2], pts[:, 1])-w))[:, None]
        wn = D*flip*nor[:, :1]+np.array([0, 1, 0])*nor[:, 1:2]+np.stack([N[:, 0], 0*N[:, 0], N[:, 1]], 1)*nor[:, 2:3]; wn /= np.maximum(1e-6, np.linalg.norm(wn, axis=1))[:, None]
        C = np.array([col(.40+own_t+.16*(q[1]-lo)/(hi-lo)+.14*m[1]+.12*min(1, max(0, q[1]/9))) for q, m in zip(pts, wn)]); back = [sum(nor[k][2] for k in f)/len(f) < -.5 and VALE for f in fs]; fs = [f if flip[0, 0]*1 > 0 else f[::-1] for f, q in zip(fs, back) if not q]; ROCK.add(w, wn, C, fs)
    us = np.arange(0, line.long+.01, .7); m = 14; Pp = []; Cc = []                                                      # behind the stones it is dark, never sky
    for u in us:
        for j in range(m): y = floor-.3+(high(u)-.5-floor)*j/(m-1); Pp.append(line.world(np.array(u), float(front(u, y))-1.05, y)); Cc.append(stonecolor(np.random.default_rng(5), float(line.s(u)))(.24))
    F = [(i*m+j, i*m+m+j, i*m+m+j+1, i*m+j+1) for i in range(len(us)-1) for j in range(m-1)]; Pp = np.array(Pp); k = np.cross(Pp[m]-Pp[0], Pp[1]-Pp[0]); nn = line.g(line.N, np.array(us[0])); fl = k[0]*nn[0]+k[2]*nn[1] > 0; Nn = np.repeat(line.g(line.N, us), m, 0); ROCK.add(Pp, np.stack([Nn[:, 0], 0*Nn[:, 0], Nn[:, 1]], 1), Cc, [f if fl else f[::-1] for f in F], True)
    say('wall', m_, 'masses', n, 'stones')
def boulder(*a, **k):
    for _ in range(12):
        try: return boulder_(*a, **k)
        except Exception: pass
def boulder_(bag, at, size, r, s, turn=None, n=9, flat=False, kind=None, edge=.06):              # a stone on its own
    A = r.normal(size=(n+5, 3)); A /= np.linalg.norm(A, axis=1)[:, None]; b = r.uniform(.36, .52, len(A)); A = np.r_[A, np.eye(3), -np.eye(3)]; b = np.r_[b, np.full(6, .5)]
    if flat: A = np.r_[np.array([[math.cos(a), .15*math.sin(a*3), math.sin(a)] for a in np.sort(r.uniform(0, 6.28, 7))]), np.eye(3), -np.eye(3)]; b = np.r_[r.uniform(.34, .5, 7), np.full(6, .5)]
    A /= np.linalg.norm(A, axis=1)[:, None]; Q, F = solid(A, b, np.zeros(3)); S = np.array(size, float); Q = Q*S; F = [(f, (lambda a: a/np.linalg.norm(a))(a/S)) for f, a in F]; m = min(size); pts, nor, fs = chipped(Q, F, min(edge, m*.09), max(.05, min(.18, m*.13)))
    if turn is None: a = r.uniform(0, 6.28); c, s_ = math.cos(a), math.sin(a); turn = np.array([[c, 0, s_], [0, 1, 0], [-s_, 0, c]]); q = r.normal(0, .14, 2); turn = turn @ np.array([[1, q[0], 0], [-q[0], 1, q[1]], [0, -q[1], 1]])
    w = pts @ turn.T+np.array(at); wn = nor @ turn.T; wn /= np.linalg.norm(wn, axis=1)[:, None]; col = stonecolor(r, s, kind); lo, hi = w[:, 1].min(), w[:, 1].max(); C = np.array([col(.38+.24*(q[1]-lo)/(hi-lo)+.14*g[1]) for q, g in zip(w, wn)]); bag.add(w, wn, C, fs)
def tilted(yaw, roll, pitch=0): cy, sy, cr, sr, cp, sp = math.cos(yaw), math.sin(yaw), math.cos(roll), math.sin(roll), math.cos(pitch), math.sin(pitch); return np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[cr, -sr, 0], [sr, cr, 0], [0, 0, 1]]) @ np.array([[1, 0, 0], [0, cp, -sp], [0, sp, cp]])

# ---------------------------------------------------------------- where everything stands
S0 = np.array([q['s'] for q in rows]); C0 = np.array([q['c'] for q in rows]); N0 = np.array([q['n'] for q in rows]); Y0 = np.array([q['y'] for q in rows]); E = S0[-1]
at = lambda s, o=0., y=0.: np.array([np.interp(s, S0, C0[:, 0])+np.interp(s, S0, N0[:, 0])*o, np.interp(s, S0, Y0)+y, np.interp(s, S0, C0[:, 1])+np.interp(s, S0, N0[:, 1])*o])
wob = lambda v, k: .5*math.sin(v*.71+k)+.3*math.sin(v*1.63+k*2.3)+.2*math.sin(v*3.1+k)
LINES = []; ledgeline = None
if VALE:
    out = {-1: [(90.6, -107), (89.4, -99), (88.6, -92.5), (89.6, -87.2), (92.4, -84.7), (95.0, -84.6)], 1: [(110.5, -99), (110, -91), (107.8, -85.6), (105, -83.3), (102.7, -83.6)]}
    for side in (-1, 1):
        foot = lambda s: 2.95+.30*wob(s, side*2)-.25*float(sm(14, 24, s))-.38*float(1-sm(9, 14, s)); pts = [(*p, 0, 0) for p in out[side]]+[(*at(s, side*foot(s))[[0, 2]], 0, s) for s in np.arange(6.6, E-.5, 1.6)]; ln = Line(pts, 1 if side < 0 else -1); corner = float(np.interp(6.6, ln.P[:, 3], np.arange(len(ln.P))*.1)); LINES.append((side, ln, corner))
    def high(ln, corner, k): return lambda u: (3.0+5.2*float(sm(-15, -1, u-corner))+(.6*wob(u, k))+4.6*float(sm(14, 25, ln.s(u))))
    def front(ln, corner): return lambda u, y: -.10*y+(.85*sm(3.8, 9, y)*sm(12, 20, ln.s(u)) if u > corner else 0)
else:
    T_ = np.array([[q['side'][0], q['side'][1]] for q in rows]); T_ = np.minimum.reduce([T_[np.clip(np.arange(len(T_))+k, 0, len(T_)-1)] for k in (-2, -1, 0, 1, 2)])
    def base(side, s, y): i = np.clip((s-S0[0])/.5, 0, len(S0)-1.001); j = np.clip(y/.5, 0, T_.shape[2]-1.001); a, b = int(i), int(j); f, g = i-a, j-b; q = T_[:, 0 if side < 0 else 1]; v = (q[a, b]*(1-g)+q[a, b+1]*g)*(1-f)+(q[a+1, b]*(1-g)+q[a+1, b+1]*g)*f; return float(np.clip(v-.95+.5*sm(6, 10, y), 2.35, 9))
    for side in (-1, 1):
        pts = [(*at(s, side*base(side, s, 1.))[[0, 2]], float(np.interp(s, S0, Y0)), s) for s in np.arange(S0[0], E, 1.6)]; pts += [(-13.4, 109.3, 14.9, 43), (-16.4, 108.6, 14.9, 45), (-20, 108.8, 15, 47)] if side < 0 else [(-1.0, 109.6, 14.9, 43), (2.2, 108.4, 15, 45), (6, 108.4, 15, 47)]; ln = Line(pts, 1 if side < 0 else -1); LINES.append((side, ln, -9))
    def high(ln, corner, k): return lambda u: 12.2+.8*wob(u, k)-6.2*float(sm(33, 42, ln.s(u)))
    def front(ln, corner): side = -1 if ln is LINES[0][1] else 1; return lambda u, y: min(.45, base(side, float(ln.s(u)), 1.)-base(side, float(ln.s(u)), max(0, y)))+.12
for (side, ln, corner), k in zip(LINES, (3, 8)): wall(ln, high(ln, corner, k), front(ln, corner), k*7+SEED)
def tree(*bags): p = [np.concatenate(b.p) for b in bags]; off = np.cumsum([0]+[len(q) for q in p]); return BVHTree.FromPolygons(np.concatenate(p).tolist(), [tuple(i+int(o) for i in f) for b, o in zip(bags, off) for f in b.f])
WALLS = tree(ROCK); r = np.random.default_rng(77+SEED); GAPS = []
def reach(ln, u, y, far=2.6):                               # how far out the rock comes there (None = no rock)
    a = ln.world(np.array(u), far, y); n = ln.g(ln.N, np.array(u)); h = WALLS.ray_cast(V(a), V((-n[0], 0, -n[1])), 7); return None if h[0] is None else far-h[3]
# stones at the foot: a few big ones, each with small ones beside it
for side, ln, corner in LINES:
    u = 1.
    while u < ln.long-1:
        d = reach(ln, u, .5)
        if d is not None and abs(d) < 2:
            z = r.uniform(.7, 1.35)*(1 if u > corner else 1.25); p = ln.world(np.array(u), d+z*.10, z*.18); boulder(ROCK, p, (z*1.3, z*.95, z*1.0), r, float(ln.s(u)))
            for _ in range(r.integers(1, 4)): q = r.uniform(.22, .5); u2 = u+r.uniform(-1.2, 1.2); boulder(ROCK, ln.world(np.array(np.clip(u2, 0, ln.long)), d+z*.35+r.uniform(0, .35), q*.2), (q*1.3, q*.8, q), r, float(ln.s(u)), edge=.03)
        u += r.uniform(2.6, 5.2)
s = 8. if VALE else S0[0]+1                                  # worn slabs in the path
if VALE:
    for t in np.linspace(0, 1, 12): z = r.uniform(.8, 1.25); x = 92.6+(98.6-92.6)*t**.8; zz = -74.2-9.6*t; boulder(ROCK, (x+r.uniform(-.55, .55), .035, zz+r.uniform(-.2, .2)), (z*1.35, .17, z), r, 0, flat=True, kind=2)
while s < E-1: z = r.uniform(.75, 1.35); boulder(ROCK, at(s, r.uniform(-.85, .85), .02), (z*1.25, .17, z), r, s, flat=True, kind=2); s += r.uniform(.9, 1.9)
if not VALE:
    for (side, ln, corner) in LINES:
        for u in np.arange(.5, ln.long-6, .5):
            s = float(ln.s(u)); p0 = ln.world(np.array(u), 0, 0); c = at(s); o0 = math.hypot(p0[0]-c[0], p0[2]-c[2])
            for y in (.7, 1.5, 2.3, 3.2):
                j = np.clip((s-S0[0])/.5, 0, len(S0)-1); land_ = min(T_[int(j), 0 if side < 0 else 1][int(y*2)], T_[min(len(T_)-1, int(j)+1), 0 if side < 0 else 1][int(y*2)]); d = reach(ln, u, y)
                if s < 40 and (d is None or land_ < o0-d+.12) and land_ < 5: k = r.uniform(.9, 1.4); boulder(ROCK, ln.world(np.array(u), o0-land_+.12-k*.30, y-.2), (k*1.1, k, k*1.15), r, s)
for _ in range(70): s = r.uniform(S0[0]+(6 if VALE else 1), E-1); k = r.uniform(.07, .20); boulder(ROCK, at(s, r.choice([-1, 1])*r.uniform(.95, 1.9), k*.12), (k*1.3, k*.8, k), r, s, n=1, edge=.012)      # pebbles where the sand meets the grass
# great stones jammed between the walls, high over the way
if VALE:                                                     # the gate: one long stone has slipped and leans across the crack, smaller ones hold it up. The curtain hangs from it
    q = np.random.default_rng(4); e = at(8.4, 1)-at(8.4, -1); yaw = math.atan2(-e[2], e[0])
    for o, y, s, size, ro in ((-.2, 7.6, 6.3, (8.4, 1.7, 2.0), .15), (-3.3, 6.3, 6.4, (2.6, 2.3, 2.2), -.1), (3.4, 7.2, 6.6, (2.4, 2.9, 2.2), .15), (1.3, 8.5, 7.0, (2.8, 1.3, 1.7), .3), (-1.7, 7.9, 7.1, (2.0, 1.2, 1.5), -.2)): boulder(ROCK, at(s, o, y), size, q, s, tilted(yaw+q.uniform(-.1, .1), ro, q.uniform(-.2, .2)), kind=int(q.integers(2)), edge=.08)
JAM = [(15.5, 9.3, 5), (26.5, 8.7, 21), (37, 9.3, 40)] if VALE else [(9.5, 9.6, 51), (22, 9.4, 54), (33, 9.0, 57)]
for s, y, k in JAM:
    q = np.random.default_rng(k); e = at(s, 1)-at(s, -1); yaw = math.atan2(-e[2], e[0])
    for o, z, dy in ((-2.6, 3.3, .3), (.3, 3.9, -.25), (3.0, 3.2, .35)): boulder(OVER, at(s+q.uniform(-.7, .7), o, y+dy+q.uniform(-.2, .2)), (z*1.15, z*.72, z*.9), q, s+q.uniform(-2, 2), tilted(yaw+q.uniform(-.3, .3), q.uniform(-.3, .3), q.uniform(-.3, .3)))
    for _ in range(4): z = q.uniform(.6, 1.2); boulder(OVER, at(s+q.uniform(-1.6, 1.6), q.uniform(-2.6, 2.6), y+1.3), (z*1.3, z*.8, z), q, s)
if not VALE:                                                 # THE LEDGE: it sticks out of the balcony over the drop. Walkable: LEDGE in js/data/land/bloomSqueeze.js, same numbers
    (ax, az), (bx, bz), ha, hb, wide = (-8, 99.6), (-8, 91.2), 15.0, 15.7, 4.6; top = lambda z: ha+(hb-ha)*np.clip((az-z)/(az-bz), -.2, 1.2)
    ledgeline = Line([(-17.6, 95.0, 5.2, 60), (-16.0, 94.2, 5.2, 60), (-13.2, 94.3, 5.4, 60), (-11.2, 94.0, 5.4, 60), (-9.4, 93.4, 5.6, 60), (-7.4, 93.2, 5.8, 60), (-5.2, 93.8, 5.8, 60), (-3.2, 94.2, 5.8, 60), (-1.2, 94.0, 5.8, 60), (.8, 94.4, 6, 60), (2.6, 95.4, 6, 60)], -1)
    wall(ledgeline, lambda u: 8.6-.35*abs(math.sin(u*.9)), lambda u, y: -.34*max(0, y)-.35*max(0, y-6.5), 90+SEED, floor=-1.2, dense=1.7)
    q = np.random.default_rng(9); sl = (hb-ha)/(az-bz)
    def tongue(z0, z1, w0, w1, x0, th0, th1, low=0.):        # a thick slab, even on top to walk on, thinner toward its end, its underside broken
        m = np.array([-8+x0, float(top((z0+z1)/2))-min(th0, th1)*.5-low, (z0+z1)/2]); zc = (z0+z1)/2; Wm = (w0+w1)/4; under = (th0-th1)/(z0-z1); T = float(top(zc))-low; A = [[0, 1, sl], [0, -1, under-sl], [0, 0, 1.], [q.uniform(-.2, .2), .1, -1.], [1, -.30, -(w1-w0)/2/(z0-z1)*-1], [-1, -.34, -(w1-w0)/2/(z0-z1)*-1]]; B = [[-8, T, zc], [-8, T-(th0+th1)/2, zc], [-8, 14, z0], [-8, T, z1], [-8+x0+Wm, T, zc], [-8+x0-Wm, T, zc]]
        for cx, c2 in ((1, q.uniform(.5, 1.1)), (-1, q.uniform(.5, 1.1))): A.append([cx*c2, -.25, -.9]); B.append([-8+x0+cx*w1*.36, T, z1+.15])
        if z0 > 100: A += [[.9, 0, 1.], [-.6, 0, 1.]]; B += [[-8+w0*.22, T, z0-.1], [-8-w0*.05, T, z0-.05]]      # no square corner lies in the lawn
        A = np.array([np.array(a)/np.linalg.norm(a) for a in A]); b = np.array([a @ np.array(p) for a, p in zip(A, B)])
        for a_ in q.uniform(0, 6.28, 7):                       # chips all along its upper rim
            a = np.array([math.cos(a_)*.8, .62, math.sin(a_)*.8]); a /= np.linalg.norm(a); Q_, _f = solid(A, b, m); A = np.r_[A, a[None]]; b = np.r_[b, (Q_ @ a).max()-q.uniform(.10, .30)]
        for _ in range(7): a = q.normal(size=3); a[1] = -abs(a[1])*.8-.2; a /= np.linalg.norm(a); Q_, _f = solid(A, b, m); A = np.r_[A, a[None]]; b = np.r_[b, max((Q_ @ a).max()-q.uniform(.2, .8), a @ m+.35)]
        Q_, F_ = solid(A, b, m); p_, n_, f_ = chipped(Q_, F_, .08, .24); col = lambda v: pal(CREAM[1], v)*.55+pal(CORAL[2], v)*.45; ROCK.add(p_, n_, np.array([col(.58+.22*g[1]) for g in n_]), f_)
    tongue(97.6, 90.8, 6.0, 2.9, -.05, 2.9, 1.1, .34); tongue(97.0, 92.6, 4.6, 2.6, .35, 5.2, 2.5, 1.2); tongue(97.4, 93.6, 5.2, 3.4, -.6, 6.4, 3.9, 2.2)
    half = lambda z: float(np.interp(z, [90.4, 91.4, 94, 97.6, 100, 101.4], [1.0, 1.6, 2.45, 3.1, 2.7, 1.5])); Pn = []; Wn = []      # its upper side: broken slabs of different size, even enough to walk on
    for size, tries in ((3.7, 40), (2.3, 120), (1.2, 160)):
        for _ in range(tries):
            z = q.uniform(90.4, 101.4); x = q.uniform(-1, 1)*(half(z)-.15); k = size*q.uniform(.85, 1.15)
            if all(math.hypot(x-a, z-b_) > .52*(k+w) for (a, b_), w in zip(Pn, Wn)): Pn.append((x, z)); Wn.append(k)
    Pn = np.array(Pn)
    for i, (x, z) in enumerate(Pn):
        A = [[0, 1, sl], [0, -1, 0]]; y = float(top(z))-q.uniform(0, .035); B = [[x, y, z], [x, y-.85, z]]
        for j in range(len(Pn)):
            if j == i or np.abs(Pn[j]-Pn[i]).max() > 4: continue
            e = Pn[j]-Pn[i]; l = np.hypot(*e); h = .5*(1+(Wn[i]**2-Wn[j]**2)*.27/l**2)*l-q.uniform(.004, .024); A.append([e[0]/l, 0, e[1]/l]); B.append([x+e[0]/l*h, y, z+e[1]/l*h])
        for e in (-1, 1): s_ = (half(z+.4)-half(z-.4))/.8; A.append([e, -.25, -s_]); B.append([e*(half(z)+q.uniform(-.25, .3)), y, z])
        A += [[q.uniform(-.3, .3), -.2, -1.], [q.uniform(-.4, .4), 0, 1.]]; B += [[0, y, 90.5+q.uniform(-.3, .4)], [0, y, 101.3+q.uniform(-.7, .3)]]; A = np.array([np.array(a)/np.linalg.norm(a) for a in A]); b = np.array([a @ np.array(p) for a, p in zip(A, B)]); m = np.array([x, y-.3, z])
        if (A @ m-b).max() > -.03: continue
        try:
            for _ in range(3): a_ = q.uniform(0, 6.28); a = np.array([math.cos(a_)*.75, .66, math.sin(a_)*.75]); a /= np.linalg.norm(a); Q_, _f = solid(A, b, m); A = np.r_[A, a[None]]; b = np.r_[b, (Q_ @ a).max()-q.uniform(.04, .16)]
            Q_, F_ = solid(A, b, m); p_, n_, f_ = chipped(Q_, F_, .045, .2)
        except Exception: continue
        k = q.uniform(-.07, .07); P1 = pal(CREAM[1], .44+k)*.45+pal(CORAL[int(q.choice([0, 2, 2]))], .46+k)*.55; ROCK.add(p_+np.array([-8, 0, 0]), n_, np.array([P1*(.80+.22*g[1]) for g in n_]), f_)
    for z in np.arange(91.3, 98.2, .85):                     # its outline is broken: blocks that hold on at its sides, a little lower
        for e in (-1, 1):
            if q.random() < .72: w = np.interp(z, [90.5, 94, 97.6], [1.35, 2.35, 3.1]); k = q.uniform(.7, 1.5); boulder(ROCK, (-8+e*(w+k*.18), float(top(z))-k*.42-q.uniform(.06, .4), z), (k, k*.85, k*1.1), q, 60, kind=int(q.choice([0, 2, 2])))
    for x, z in ((-14.6, 97.6), (-13.5, 98.0), (-12.9, 97.2), (-2.2, 97.6), (-1.4, 98.1), (1.2, 97.3)): k = q.uniform(.7, 1.5); boulder(ROCK, (x, 14.75, z), (k*1.3, k*.7, k), q, 60)      # a few lie at the rim of the lawn
WALLS = tree(ROCK); JAMS = tree(OVER); say('stones', ROCK.k, OVER.k)
# ---------------------------------------------------------------- what grows
GREEN, HANG, FL = Bag(), Bag(), []; UP = np.array([0, 1., 0]); unit = lambda v: v/max(1e-9, np.linalg.norm(v))
G1, G2 = L('#1a4a44', '#2f8062', '#66b874', '#bce894'), L('#1f4f30', '#3f8a40', '#86c04c', '#d6ea7c')
def greens(s): w = warm(s); return [a*(1-w)+b*w for a, b in zip(G1, G2)]
def lane(p):                                                 # the low camera comes through here: nothing grows into its way
    h = p[1]-(0 if VALE else 14.4); return (VALE or p[2] > 104) and 1.2 < h < 5.2 and np.hypot(C0[:, 0]-p[0], C0[:, 1]-p[2]).min() < 1.95
def leaf(bag, p, d, side, wide, g, dim=1.):                  # a leaf with a fold in the middle, its left half in the shade of the right one
    if lane(p) or lane(p+d): return
    n = unit(np.cross(side, d)); n = n if n[1] > 0 else -n; l = np.linalg.norm(d); w = side*wide; P = [p, p+d*.36-w+n*l*.05, p+d*.72-w*.72-n*l*.02, p+d-n*l*.16, p+d*.72+w*.72-n*l*.02, p+d*.36+w+n*l*.05, p+d*.5-n*l*.05]; c = [g[0], g[1]*.85, g[1], g[2], g[3]*.55+g[2]*.5, g[2], g[1]]; bag.add(P, [unit(n+UP*.6)]*7, np.array(c)*dim, [(0, 6, 1), (1, 6, 2), (2, 6, 3), (3, 6, 4), (4, 6, 5), (5, 6, 0)])
def stem(bag, P, w0, w1, c0, c1):                            # three sides are enough
    P = np.array(P); n = len(P); pts, nor, col, f = [], [], [], []
    for i in range(n):
        d = unit(P[min(n-1, i+1)]-P[max(0, i-1)]); a = unit(np.cross(d, UP+.01)); b = np.cross(d, a); k = i/(n-1)
        for j in range(3): m = a*math.cos(j*2.094)+b*math.sin(j*2.094); pts.append(P[i]+m*(w0+(w1-w0)*k)); nor.append(m); col.append(c0*(1-k)+c1*k)
        if i: f += [(3*i-3+j, 3*i-3+(j+1) % 3, 3*i+(j+1) % 3, 3*i+j) for j in range(3)]
    bag.add(pts, nor, col, f)
def tuft(bag, p, n, z, g, lean=np.zeros(3)):                 # grass: long blades that bend over
    for i in range(n):
        a = r.uniform(0, 6.28); o = np.array([math.cos(a), 0, math.sin(a)]); h = z*r.uniform(.6, 1.15); q = unit(o*r.uniform(.25, .8)+UP+lean); s_ = np.array([-o[2], 0, o[0]])*h*.042; a1 = p+o*.05; b1 = a1+q*h*.55; c1 = b1+unit(q+o*.9-UP*.35)*h*.5; nn = unit(UP+o*.4); bag.add([a1-s_, a1+s_, b1-s_*.8, b1+s_*.8, c1], [nn]*5, [g[0], g[0], g[1], g[2]*.9, g[3]], [(0, 1, 3, 2), (2, 3, 4)])
def flower(p, n, size, c, k, over=0): lane(p) or FL.append([*(round(float(v), 2) for v in p), *(round(float(v), 2) for v in unit(n)), round(float(size), 2), int(c), int(k), over])
def group(bag, spot, normal, along, R, s, c, over=0, trail=1., follow=None, cast=None):
    """One plant that grows out of the rock at `spot`. follow(p) puts a point back on the rock: (point, normal) or None"""
    g = greens(s); down = np.array([0, -1., 0]); tilt = unit(normal*.8+UP*.75)
    for i in range(int(95*R)+14):                            # the cushion: big dark leaves below, small light ones on top
        q = r.uniform()**.62; a = r.uniform(0, 6.28); x, y = R*1.25*q*math.cos(a), R*.72*q*math.sin(a); p = spot+along*x+UP*(y-.12*R)+normal*.1; h = follow(p) if follow else (p, normal)
        if h is None: continue
        p, n = h; lift = R*.42*(1-q*q)*r.uniform(.15, 1); o = unit(along*math.cos(a)*.9+UP*(math.sin(a)*.5+.12)+n*.75+r.normal(0, .28, 3)); z = r.uniform(.24, .40)*(1.12-.45*q)*(.75+.25*min(1.4, R)); side = unit(np.cross(o, n)+r.normal(0, .25, 3)); leaf(bag, p+n*(lift+.02), o*z, side, z*.30, g, .62+.42*(lift/(R*.42)))
    for i in range(int((5+9*R)*trail)):                      # long stems: out, over the edge and down the rock
        x = r.uniform(-1, 1); p = spot+along*x*R*1.05+normal*.12-UP*.08; long_ = r.uniform(.5, 1.)*(1.1+1.7*R)*(1.15-.65*abs(x)); d = unit(normal*.8+along*x*.7+UP*r.uniform(-.1, .5)); P = [p]; NN = [normal]
        for k in range(max(4, int(long_/.17))):
            d = unit(d+down*.34+along*r.normal(0, .10)); p = P[-1]+d*.17; h = follow(p, True) if follow else None
            if h is not None: p, nn = h; d = unit(p-P[-1])
            else: nn = NN[-1]
            if np.hypot(C0[:, 0]-p[0], C0[:, 1]-p[2]).min() < 1.45 and p[1]-floor_y(p) < 5.6 and not (p[2] < 100 and not VALE): break      # never across the way
            P.append(p); NN.append(nn)
            if p[1] < floor_y(p)+.12: break
        if len(P) < 4: continue
        stem(bag, P, .022, .008, g[1]*.8, g[2]); m = len(P)
        for k in range(1, m):
            t = k/(m-1); z = (.34-.17*t)*r.uniform(.75, 1.2); d = unit(P[k]-P[k-1])
            for e in ((-1, 1)[k % 2],): o = unit(np.cross(d, NN[k])*e*.9+d*.55+NN[k]*.35); leaf(bag, P[k], o*z, unit(np.cross(o, NN[k])), z*.30, g, .95+.15*t)
            if k > 1 and r.random() < .13+.16*t: flower(P[k]+NN[k]*.045, unit(NN[k]+UP*.25+r.normal(0, .25, 3)), r.uniform(.13, .20)*(1.15-.35*t), c, 1, over)
        for e in range(3): flower(P[-1-e]+r.normal(0, .02, 3)+NN[-1]*.02, unit(d+NN[-1]*.6), r.uniform(.07, .11), c, 2, over)
    pts = []                                                # blossoms: a few big ones in the middle, then smaller ones, buds at the rim; none on top of another
    for lo, hi, n, q0, q1, k in ((.40, .54, int(2+3*R), 0, .5, 0), (.24, .33, int(6+9*R), .15, .85, 0), (.13, .18, int(9+13*R), .5, 1.15, 1), (.07, .10, int(6+8*R), .8, 1.3, 2)):
        for _ in range(n*3):
            if n <= 0: break
            q = q0+(q1-q0)*r.uniform()**.7; a = r.uniform(0, 6.28); z = r.uniform(lo, hi)*(.72+.28*min(1.3, R)); p = spot+along*R*1.25*q*math.cos(a)+UP*(R*.72*q*math.sin(a)-.12*R)+normal*.1; h = follow(p) if follow else (p, normal)
            if h is None: continue
            p, nn = h; p = p+nn*(R*.42*max(0, 1-q*q)+.10)
            if any(np.linalg.norm(p-b) < (z+w)*.44 for b, w in pts): continue
            pts.append((p, z)); flower(p, nn+UP*.45+along*.5*math.cos(a)*q+r.normal(0, .12, 3), z, c, k, over); n -= 1
fy = (lambda p: 0.) if VALE else (lambda p: 14.5 if p[2] > 99 else 5.)
floor_y = fy
def follower(T, ln, u0):                                     # back onto the rock along the line's own direction
    def f(p, loose=False):
        i = int(np.argmin(((ln.P[:, :2]-p[[0, 2]])**2).sum(1))); n = np.array([ln.N[i, 0], 0, ln.N[i, 1]]); h = T.ray_cast(V(p+n*(.45 if loose else 1.1)), V(-n), 2.6 if not loose else .62)
        if h[0] is None: return None
        m = np.array(h[1]); m = m if m @ n > 0 else -m; return np.array(h[0])+m*.05, unit(m+n*.5)
    return f
COLOR = lambda s, k: (0 if r.random() < .8 else 1) if warm(s) < .45 else (1 if k % 4 else 2)      # one color for each side of the pass, the other only here and there: 0 = pink, 1 = white, 2 = gold
sites = []
for w_, (side, ln, corner) in enumerate(LINES+([(0, ledgeline, -9)] if ledgeline else [])):
    us = np.arange(.6, ln.long-.6, .15); ys = np.arange(.7, 8.6 if VALE else 9.2, .15); D = np.full((len(us), len(ys)), np.nan)
    for i, u in enumerate(us):
        for j, y in enumerate(ys): d = reach(ln, u, y+0.); D[i, j] = np.nan if d is None or d < -3 else d
    cand = []
    for i in range(3, len(us)-3):
        for j in range(2, len(ys)-2):
            a, b = D[i, j-1], D[i, j+1]
            if np.isnan(a): continue
            step = 1.2 if np.isnan(b) else a-b               # a ledge: below, the rock comes out farther. A gap: left and right it does
            gap = np.nanmean([D[i-3, j], D[i+3, j]])-D[i, j] if not np.isnan(D[i, j]) else 0; q = min(1., step/.45)+.7*min(1., max(0, gap)/.45)
            if step > .16 and q > .55: cand.append((q+r.uniform(0, .5)+(.35 if 1.3 < ys[j] < 5.4 else 0), us[i], ys[j]-.05, a))
    cand.sort(reverse=True); kept = []; f = follower(WALLS, ln, 0)
    for q, u, y, d in cand:
        big = len(kept) % 3 != 2; need = 6.4 if big else 4.6
        if all(math.hypot(u-a, (y-b)*1.1) > need for a, b in kept): kept.append((u, y)); sites.append((w_, u, y, big))
    for k, (u, y) in enumerate(kept):
        s = float(ln.s(u)); n = ln.g(ln.N, np.array(u)); n = np.array([n[0], 0, n[1]]); a = np.array([n[2], 0, -n[0]]); d = reach(ln, u, y-.1) or 0; R = r.uniform(.85, 1.25) if k % 3 != 2 else r.uniform(.40, .6); group(GREEN, ln.world(np.array(u), d-.05, y+.04), n, a, R, s if s < 50 else 30, COLOR(s, k), follow=f, trail=1.25 if y > 2 else .5)
    for q, u, y, d in cand[3::max(1, len(cand)//46)]:        # small stones caught in the gaps, against the big ones
        if all(math.hypot(u-a, y-b) > 1.0 for a, b in kept): z = r.uniform(.28, .75); boulder(ROCK, ln.world(np.array(u), d-z*.12, y+z*.22), (z*1.2, z*.85, z), r, float(ln.s(u)), edge=.04)
    # grass in the other gaps and at the foot
    for q, u, y, d in cand[::max(1, len(cand)//(70 if w_ < 2 else 25))]:
        if all(math.hypot(u-a, y-b) > 1.2 for a, b in kept): s = float(ln.s(u)); n = ln.g(ln.N, np.array(u)); tuft(GREEN, ln.world(np.array(u), d-.08, y), 6, r.uniform(.2, .38), greens(s), np.array([n[0], 0, n[1]])*.5)
    if w_ < 2:
        u = .5
        while u < ln.long-.5:
            d = reach(ln, u, .25); s = float(ln.s(u))
            if d is not None and abs(d) < 2: tuft(GREEN, ln.world(np.array(u), d+r.uniform(.05, .75), .0), int(r.integers(5, 10)), r.uniform(.22, .7), greens(s))
            u += r.uniform(.16, .55)
for s, y, k in JAM:                                          # on the great stones: green on their backs, and long stems hanging free
    e = unit(at(s, 1)-at(s, -1)); back = unit(at(s-1)-at(s))
    for o, R in ((-2.2, .8), (1.3, 1.15)):
        p = at(s-1.3, o, y+3); h = JAMS.ray_cast(V(p), V((0, -1, 0)), 6)
        if h[0] is None: continue
        def f(p, loose=False, T=JAMS):
            if loose: return None
            h = T.ray_cast(V(p+UP*.9+back*.3), V((0, -1, 0)), 2.2); return None if h[0] is None else (np.array(h[0]), unit(np.array(h[1])*np.sign(h[1][1] or 1)+back*.3))
        group(HANG, np.array(h[0]), unit(back+UP*.4), e, R, s, COLOR(s, int(k)+int(o > 0)), over=1, trail=1.3, follow=f)
if not VALE:                                                 # the ledge: grass in its joints and along its rims, and what hangs over its sides
    for _ in range(40):
        z = r.uniform(96.2, 98.8); e = r.choice([-1, 1]); w = np.interp(z, [90.5, 94, 97.6], [1.3, 2.3, 3.05]); x = -8+e*(w-r.uniform(-.05, .30)); h = WALLS.ray_cast(V((x, 18, z)), V((0, -1, 0)), 6)
        if h[0] is not None and h[0][1] > 14.2: tuft(GREEN, np.array(h[0])-UP*.03, 6, r.uniform(.22, .5), greens(60), np.array([e*.7, 0, 0]))
    for a in np.arange(0, 3.15, .07):                         # grass closes over its end on the lawn
        x, z = -8+2.7*math.cos(a), 99.6+2.1*math.sin(a); tuft(GREEN, np.array([x+r.uniform(-.2, .2), 14.97, z+r.uniform(-.25, .25)]), 6, r.uniform(.2, .42), greens(60))
    for z in ():
        for x in np.arange(-10.4, -5.6, .28): r.random() < .8 and tuft(GREEN, np.array([x, 15+.7*np.clip((99.6-z)/8.4, 0, 1)-.05, z+r.uniform(-.08, .08)]), 5, r.uniform(.16, .36), greens(60))
    for x, z, e, R in ((-10.2, 93.8, -1, .8), (-5.4, 95.6, 1, 1.0), (-11.0, 96.8, -1, 1.0), (-7.2, 91.0, 0, .5)):
        n = np.array([e, 0, 0.]) if e else np.array([0, 0, -1.]); a_ = np.array([0, 0, 1.]) if e else np.array([1., 0, 0])
        def f(p, loose=False, n=n):
            h = WALLS.ray_cast(V(p+n*(.4 if loose else .9)+UP*(0 if loose else .5)), V(-n-UP*(0 if loose else .7)), .6 if loose else 2.4); return None if h[0] is None else (np.array(h[0]), unit(n+UP*.6))
        h = WALLS.ray_cast(V((x-n[0]*.5, 18, z-n[2]*.5)), V((0, -1, 0)), 6); y = h[0][1] if h[0] is not None else 15.3; group(GREEN, np.array([x-n[0]*.25, y-.02, z-n[2]*.25]), n, a_, R, 30, 1 if e < 1 else 2, follow=f, trail=1.6)
if VALE:                                                     # the lips of the crack carry the most: here it starts, and one must see it from the meadow
    for side, ln, corner in LINES:
        f = follower(WALLS, ln, 0)
        for du, y, R in ((-1.8, 5.6, 1.5), (-4.4, 4.4, 1.25)):
            u = corner+du; d = reach(ln, u, y)
            while d is None and y > 2: y -= .2; d = reach(ln, u, y)
            n = ln.g(ln.N, np.array(u)); n = np.array([n[0], 0, n[1]]); group(GREEN, ln.world(np.array(u), d, y+.1), n, np.array([n[2], 0, -n[0]]), R, 5, 0, follow=f, trail=1.6)
nfr = 0
P_, N_, C_, F_ = ROCK.arrays()
for f in F_:                                                 # short green hairs along the upper edge of whatever lies flat enough to carry moss: no straight line between green and stone
    pts = P_[list(f)]; k = np.cross(pts[1]-pts[0], pts[2]-pts[0]); l = np.linalg.norm(k)
    if l < .10 or k[1]/l < .72 or (not VALE and pts[:, 2].min() < 101) or pts[:, 1].min() < (.5 if VALE else 14.9): continue
    c = pts.mean(0); far_ = np.hypot(C0[:, 0]-c[0], C0[:, 1]-c[2]).min()
    if far_ > 6.5 and not (VALE and c[2] > -93): continue
    g = greens(float(S0[np.argmin(np.hypot(C0[:, 0]-c[0], C0[:, 1]-c[2]))]) if c[2] > (99 if not VALE else -999) else 60)
    for i in range(len(f)):
        a, b = pts[i], pts[(i+1) % len(f)]; e = b-a; le = np.linalg.norm(e); o = unit(np.cross(e, UP)); o = o if (c-a) @ o < 0 else -o
        for _ in range(int(le/.13*r.uniform(.2, 1.0))): q = a+e*r.uniform(); z = r.uniform(.07, .20); w = unit(e)*z*.26; q = q-o*.03+UP*.012; d = o*.75+UP*r.uniform(-.9, .35); GREEN.add([q-w, q+w, q+d*z], [unit(UP+o*.5)]*3, np.array([g[1]*.9, g[1], g[2]*.8+g[3]*.2]), [(0, 1, 2)]); nfr += 1
if VALE:                                                     # blossom on the back of the leaning stone, hanging over its front
    e = unit(at(6.4, 1)-at(6.4, -1)); back = unit(at(4)-at(8)); 
    for o, R in ((-2.3, 1.0), (1.9, 1.15)):
        h = next((h for h in (WALLS.ray_cast(V(at(s_, o, 12)), V((0, -1, 0)), 7) for s_ in (5.7, 5.9, 6.1, 6.3)) if h[0] is not None), None)
        if h is None: continue
        def f(p, loose=False):
            if loose: return None
            k = WALLS.ray_cast(V(p+UP*.9+back*.2), V((0, -1, 0)), 2.2); return None if k[0] is None else (np.array(k[0]), unit(UP*.8+back*.6))
        group(GREEN, np.array(h[0]), unit(back+UP*.5), e, R, 5, 0, follow=f, trail=.9)
say('sites', len(sites), 'flowers', len(FL), 'fringe', nfr)
# ---------------------------------------------------------------- the green back of it all, behind the upper edge
MOUND = Bag()
for side, ln, corner in LINES:
    us = np.arange(0, ln.long+.01, .8); m = 9; h_ = high(ln, corner, 3 if side < 0 else 8); P = []; Cc = []; top_ = [h_(u) for u in us]
    for i, u in enumerate(us):
        for j in range(m): t = j/(m-1); w = t*(min(6.2, 1.4+.75*abs(u-corner)) if VALE else 4.5); y = top_[i]*(1-.0*t)+.15-.9*(1-min(1, w/1.2))+.55*wob(u*1.3+w, 4+side)*min(1, w)-(top_[i]*.55*t*t if VALE else -1.5*t); q_ = ln.world(np.array(u), float(front(ln, corner)(u, top_[i]))-1.5-w, y); far_ = np.hypot(C0[:, 0]-q_[0], C0[:, 1]-q_[2]).min(); q_ = q_ if far_ > 4.3 else ln.world(np.array(u), float(front(ln, corner)(u, top_[i]))-1.5, y); P.append(q_); g = greens(float(ln.s(u))); Cc.append(g[1]*(.8+.3*wob(u*2, w*2))+g[2]*.25)
    F = []; n = len(us)
    for i in range(n-1):
        for j in range(m-1): a = i*m+j; q = (a, a+m, a+m+1, a+1); F.append(q if side > 0 else q[::-1])
    P = np.array(P); Nn = np.zeros_like(P)
    for q in F: k = np.cross(P[q[1]]-P[q[0]], P[q[2]]-P[q[0]]); Nn[list(q)] += k
    if Nn[:, 1].sum() < 0: Nn = -Nn; F = [q[::-1] for q in F]
    Nn /= np.maximum(1e-9, np.linalg.norm(Nn, axis=1))[:, None]; MOUND.add(P, Nn, Cc, F)
# ---------------------------------------------------------------- how dark it is in the gaps
def shade(bag, blocks, near=1.5, rays=26, green=False):
    P, N, C, F = bag.arrays(); q = np.random.default_rng(3); Z = q.normal(size=(rays, 3)); Z /= np.linalg.norm(Z, axis=1)[:, None]; A = np.zeros(len(P)); T = blocks
    for i, (p, n) in enumerate(zip(P, N)):
        o = V(p+n*.045); free = 0.; all_ = 0.
        for d in Z:
            k = float(d @ n)
            if k < 0: d = -d; k = -k
            if k < .1: continue
            all_ += k; h = T.ray_cast(o, V(d), near); free += k*(1 if h[0] is None else .55*(h[3]/near)**1.0)
        A[i] = free/max(all_, 1e-6)
    return A
P_, N_, C_, F_ = MOUND.arrays(); lawn_ = greens(60)[2]; ROCK.add(P_, N_, np.array([lawn_ if c[0] > 8 else stonecolor(np.random.default_rng(2), 0 if VALE else 40)(.5) for c in C_]), F_, True); ALL = tree(ROCK, OVER); aR = shade(ROCK, ALL); aO = shade(OVER, ALL); say('shade')
def tidy(bag, A):                                            # what nobody can see goes away
    P, N, C, F = bag.arrays(); F = [f for f in F if max(A[list(f)]) > (.10 if VALE or P[f[0]][1] < 16.6 else .0)]; use = np.unique([i for f in F for i in f]); m = np.full(len(P), -1); m[use] = np.arange(len(use)); return P[use], N[use], np.c_[C[use], A[use]], [tuple(m[list(f)]) for f in F], np.concatenate(bag.m)[use]
ORG = np.array([98., 0., -98.]) if VALE else np.array([-6., 14.4, 127.])
def pack(parts, file):                                       # a plain .glb
    blob = b''; views = []; acc = []; meshes = []; nodes = []
    def put(a, target, typ, comp, norm=False): nonlocal blob; views.append(dict(buffer=0, byteOffset=len(blob), byteLength=a.nbytes, target=target)); blob += a.tobytes()+b'\0'*(-a.nbytes % 4); d = dict(bufferView=len(views)-1, componentType=comp, count=len(a) if typ != 'SCALAR' else a.size, type=typ); norm and d.update(normalized=True); typ == 'VEC3' and comp == 5126 and d.update(min=a.min(0).tolist(), max=a.max(0).tolist()); acc.append(d); return len(acc)-1
    for name, (P, N, C, F, *M) in parts.items():
        I = np.array([t for f in F for t in ((f[0], f[i], f[i+1]) for i in range(1, len(f)-1))], np.uint32); C = np.c_[C, np.ones(len(C))] if C.shape[1] == 3 else C
        at_ = dict(POSITION=put((P-ORG).astype('<f4'), 34962, 'VEC3', 5126), NORMAL=put(N.astype('<f4'), 34962, 'VEC3', 5126), COLOR_0=put((np.clip(C, 0, 1)*65535).astype('<u2'), 34962, 'VEC4', 5123, True)); M and at_.update(TEXCOORD_0=put((M[0]-ORG)[:, [0, 2]].astype('<f4'), 34962, 'VEC2', 5126), TEXCOORD_1=put(np.c_[(M[0]-ORG)[:, 1], 0*M[0][:, 1]].astype('<f4'), 34962, 'VEC2', 5126)); meshes.append(dict(name=name, primitives=[dict(attributes=at_, indices=put(I.ravel(), 34963, 'SCALAR', 5125))])); nodes.append(dict(name=name, mesh=len(meshes)-1)); say(name, 'corners', len(P), 'triangles', len(I))
    j = json.dumps(dict(asset=dict(version='2.0'), scene=0, scenes=[dict(nodes=list(range(len(nodes))))], nodes=nodes, meshes=meshes, buffers=[dict(byteLength=len(blob))], bufferViews=views, accessors=acc)).encode(); j += b' '*(-len(j) % 4); open(file, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28+len(j)+len(blob))+struct.pack('<II', len(j), 0x4E4F534A)+j+struct.pack('<II', len(blob), 0x004E4942)+blob)
def cut(name, X, cuts):                                      # pieces along the way, so what lies behind the camera isn't drawn
    P, N, C, F = X[:4]; mid = np.array([P[f[0]] for f in F]); s = np.array([S0[np.argmin((C0[:, 0]-m[0])**2+(C0[:, 1]-m[2])**2)] if VALE or m[2] > 100 else 99 for m in mid[::1]]); k = np.searchsorted(cuts, s); out = {}
    for j in range(len(cuts)+1):
        G = [f for f, q in zip(F, k) if q == j]
        if not G: continue
        use = np.unique([i for f in G for i in f]); m = np.full(len(P), -1); m[use] = np.arange(len(use)); out[f'{name}{j}'] = (P[use], N[use], C[use], [tuple(m[list(f)]) for f in G])+tuple(M[use] for M in X[4:])
    return out
CUTS = [10, 19, 28] if VALE else [13, 22, 31, 60]
plain = lambda b: b.arrays(); pack({**cut('Rock', tidy(ROCK, aR), CUTS), 'Over': tidy(OVER, aO), **cut('Green', plain(GREEN), CUTS), 'Hang': plain(HANG)}, f'{DIR}/{WHO}.raw.glb')
o = ORG; json.dump([[round(f[0]-o[0], 2), round(f[1]-o[1], 2), round(f[2]-o[2], 2)]+f[3:] for f in FL], open(f'{DIR}/{WHO}.json.out', 'w'), separators=(',', ':')); say('done')
