# THE ROCK OF THE PASS between Bellwake and the Dandledown: python3 rocks.py <folder with dump.mjs's files> <vale|dandle> [picture size]
# Two walls in layers of big chipped blocks, sculpted fine and then made light: the fine shape is baked into a normal picture and a color picture.
# Stones that lie at the foot, slabs in the path, great boulders wedged over the way (Over), ferns, moss and hanging green (Green).
# Colors: violet and moss as in the Vale on one side, coral, peach and cream as in the Dandledown on the other; in between they change over.
import sys, os, json, math, time; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../mill'))
from shapes import *
import numpy as np
DIR, WHO = sys.argv[1:3]; SIZE = int(sys.argv[3]) if len(sys.argv) > 3 else 2048; VALE = WHO == 'vale'
bpy.ops.wm.read_factory_settings(use_empty=True); R = np.random.default_rng(12 if VALE else 31); rows = json.load(open(f'{DIR}/{WHO}.json')); rows = [q for q in rows if VALE or q['s'] >= 3.5]
S0 = np.array([q['s'] for q in rows]); C0 = np.array([q['c'] for q in rows]); N0 = np.array([q['n'] for q in rows]); Y0 = np.array([q['y'] for q in rows]); ORG = np.array([98., 0., -98.]) if VALE else np.array([-6., 14.4, 127.])
smooth = lambda a, b, v: (lambda t: t*t*(3-2*t))(np.clip((v-a)/(b-a), 0, 1)); L = np.vectorize(lambda h: 0) and (lambda pal: np.array([lin(c) for c in pal]))
VIOLET = L(['#1d1236', '#3a2660', '#5f4689', '#8f74b4', '#c3aad6']); PLUM = L(['#2a1238', '#54265c', '#84447c', '#b87aa4', '#e2b4cc']); CORAL = L(['#6a2446', '#b04658', '#ea7862', '#fba078', '#ffd0a0']); ROSE = L(['#5a1c48', '#94345a', '#cc5464', '#ee8272', '#ffb894']); PEACH = L(['#94485a', '#d47c68', '#fbb082', '#ffd0a0', '#ffecca']); CREAM = L(['#b47470', '#e2ac8c', '#ffdcac', '#fff0d0', '#fffaf0']); DUSK = L(['#2a1c50', '#4c3a80', '#7c68ac', '#b0a0d0', '#e0d4ec'])
MOSS1 = L(['#0f4a44', '#1f7a5c', '#4fb070', '#a4dc84']); MOSS2 = L(['#2c7040', '#58a848', '#a4d850', '#e0f070'])
def pal(P, v): v = np.clip(v, 0, .9999)*(len(P)-1); i = v.astype(int); f = (v-i)[..., None]; return P[i]*(1-f)+P[i+1]*f
warm = (lambda s: smooth(17, 37, s)) if VALE else (lambda s: .97+.03*smooth(5, 22, s))         # how far the stone has turned from violet to coral
def vnoise(x, y, seed):                                                                        # soft noise on a grid
    r = np.random.default_rng(seed); G = r.random((256, 256)); xi, yi = np.floor(x).astype(int), np.floor(y).astype(int); u, v = x-xi, y-yi; u = u*u*(3-2*u); v = v*v*(3-2*v); g = lambda a, b: G[a % 256, b % 256]; return (g(xi, yi)*(1-u)+g(xi+1, yi)*u)*(1-v)+(g(xi, yi+1)*(1-u)+g(xi+1, yi+1)*u)*v
def cells(x, y, size, seed):                                                                   # flat chips: every point belongs to the nearest seed
    r = np.random.default_rng(seed); J = r.random((128, 128, 5)); i0, j0 = np.floor(x/size).astype(int), np.floor(y/size).astype(int); best = np.full(x.shape, 9e9); second = np.full(x.shape, 9e9); val = np.zeros(x.shape)
    for a in (-1, 0, 1):
        for b in (-1, 0, 1):
            q = J[(i0+a) % 128, (j0+b) % 128]; cx, cy = (i0+a+q[..., 0])*size, (j0+b+q[..., 1])*size; d = (x-cx)**2+(y-cy)**2; h = (q[..., 2]-.5)*1.1*(x-cx)+(q[..., 3]-.5)*1.1*(y-cy)+(q[..., 4]-.5)*.16; m = d < best; second = np.where(m, best, np.minimum(second, d)); val = np.where(m, h, val); best = np.where(m, d, best)
    return val, np.sqrt(second)-np.sqrt(best)
def wall(side, seed):
    r = np.random.default_rng(seed); st = .085; s = np.arange(S0[0], S0[-1], st); high = (11.6 if VALE else 10.9)+1.5*np.sin(s*.33+side)+.9*np.sin(s*.9+seed); 
    if VALE: high = (6.6+(high-11.6)*.45+(high-6.6-(high-11.6)*.45)*smooth(17, 27, s))*smooth(3.2, 9, s)+1.2*(1-smooth(3.2, 9, s))
    else: high = high+1.2-(6.7)*smooth(34, 41, s)
    ny, nw = 150, 34; v = np.linspace(0, 1, ny); w = np.linspace(0, 1, nw+1)[1:]; SS = np.repeat(s[:, None], ny, 1); Y = -.7+(high[:, None]+.7)*v[None]
    # the line the rock follows
    if VALE: base = 2.95+.16*np.maximum(0, Y)-1.25*smooth(3.5, 9, Y)*smooth(14, 22, SS)+.35*np.sin(SS*.7+side*2)+(1-smooth(4, 9, SS))*2.2
    else:
        T = np.array([q['side'][0 if side < 0 else 1] for q in rows]); T = np.minimum.reduce([np.roll(T, k, 0) if 0 else T[np.clip(np.arange(len(T))+k, 0, len(T)-1)] for k in (-2, -1, 0, 1, 2)]); lv = np.arange(T.shape[1])*.5; fi = (SS-S0[0])/.5; i0 = np.clip(fi.astype(int), 0, len(S0)-2); f = np.clip(fi-i0, 0, 1); hh = np.clip(Y/.5, 0, len(lv)-1.001); j0 = hh.astype(int); g = hh-j0
        base = (T[i0, j0]*(1-g)+T[i0, j0+1]*g)*(1-f)+(T[i0+1, j0]*(1-g)+T[i0+1, j0+1]*g)*f; base = base-.85-.20*smooth(.8, 2.6, Y)-.75*(1-smooth(-.3, 1.5, Y))+.6*smooth(6, 10, Y); base = base+(.15*smooth(22, 26, SS)*(1-smooth(33, 36.5, SS))*smooth(.8, 2.4, Y) if side < 0 else 0); base = np.clip(base-.30*(1-smooth(2, 4, Y)), 1.95, 9.5)
    # layers and blocks
    warp = .42*np.sin(s*.19+seed)+.18*np.sin(s*.53+2*seed); yb = [-1.2]; kinds = []
    while yb[-1] < 19: thin = r.random() < .27 and kinds and kinds[-1] != 3; yb.append(yb[-1]+(r.uniform(.42, .62) if thin else r.uniform(1.0, 2.15))); kinds.append(3 if thin else r.choice([0, 0, 1, 2]))
    yb = np.array(yb); YY = Y-warp[:, None]; k = np.clip(np.searchsorted(yb, YY)-1, 0, len(kinds)-1); kind = np.array(kinds)[k]; out = np.zeros(Y.shape); d = np.zeros(Y.shape); rnd = np.zeros(Y.shape); vv = np.zeros(Y.shape); up = np.zeros(Y.shape)
    for q in range(len(kinds)):
        m = k == q
        if not m.any(): continue
        sb = [s[0]-3]; 
        while sb[-1] < s[-1]+3: sb.append(sb[-1]+(r.uniform(2.2, 4.6) if kinds[q] == 3 else r.uniform(1.3, 3.9)))
        sb = np.array(sb); skew = r.uniform(-.25, .25); ss = SS[m]+skew*(YY[m]-yb[q]); i = np.clip(np.searchsorted(sb, ss)-1, 0, len(sb)-2); u = (ss-sb[i])/(sb[i+1]-sb[i]); t = (YY[m]-yb[q])/(yb[q+1]-yb[q]); n = len(sb); O = r.uniform(-.34, .46, n)+(.34 if kinds[q] == 3 else -.10 if kinds[q] == 1 else 0); A = r.uniform(-.42, .42, n); Bt = r.uniform(-.10, .40, n); bv = r.uniform(.20, .46, n)
        du = np.minimum(u, 1-u)*(sb[i+1]-sb[i]); dt = np.minimum(t, 1-t)*(yb[q+1]-yb[q]); e = np.minimum(du, dt)
        # the corner of a block is chipped rounder than its sides
        cor = np.hypot(np.maximum(0, bv[i]*1.5-du), np.maximum(0, bv[i]*1.5-dt)); e = np.where(cor > 0, np.minimum(e, bv[i]*1.5-cor), e); x_ = np.clip(e/bv[i], 0, 1); out[m] = O[i]+A[i]*(u-.5)-Bt[i]*(t-.5)-.52*(1-np.sqrt(1-(1-x_)**2)); d[m] = e; rnd[m] = r.random(n)[i]; vv[m] = t; up[m] = (1-t)*(yb[q+1]-yb[q])
    c1, e1 = cells(SS, Y*1.15, 1.25, seed+5); c2, e2 = cells(SS+7, Y+3, .52, seed+6); out += .62*c1+.40*c2+.05*(vnoise(SS*2.2, Y*5, seed)-.5); off = base-out
    # paint: every block its own tone, light on the upper edges, deep in the joints
    v_ = .43+.36*rnd+.38*np.exp(-up/.15)-.16*smooth(.75, 1, 1-vv)+.10*np.exp(-np.abs(d-.10)/.06)-.60*np.exp(-np.maximum(0, d)/.045)+.05*np.exp(-e1/.05)+.10*(vnoise(SS*1.6, Y*3.4, seed+1)-.5)+.08*(vnoise(SS*6, Y*9, seed+2)-.5)+.30*c1+.10*(Y/12-.4); v_ -= .26*(1-smooth(-.2, 2.6, Y))
    P1 = np.stack([pal(VIOLET, v_), pal(PLUM, v_), pal(VIOLET, v_*1.05-.06), pal(DUSK, v_*.8+.02)]); P2 = np.stack([pal(CORAL, v_), pal(ROSE, v_), pal(PEACH, v_), pal(PEACH, v_*.85+.16)]); wm = warm(SS+5.5*(vnoise(SS*.5, Y*.5, seed+8)-.5)); I, J = np.indices(kind.shape); a = P1[kind, I, J]; b = P2[kind, I, J]; f = wm[..., None]; col = a*(1-f)+b*f; col = np.where((np.abs(f-.5) < .5), col*(1+.10*(1-np.abs(2*f-1))), col)
    ms = np.exp(-up/.13)*smooth(.42, .62, vnoise(SS*.55, Y*.8, seed+3))*smooth(1.5, 4, Y); mv = .30+.55*vnoise(SS*3, Y*6, seed+4)+.2*np.exp(-up/.08); mc = pal(MOSS1, mv)*(1-f)+pal(MOSS2, mv)*f; col = col*(1-ms[..., None])+mc*ms[..., None]
    pts = np.stack([off, Y], -1)
    # the top: a lumpy green roof that runs back from the edge
    o1 = off[:, -1:]; h1 = Y[:, -1:]; W_ = np.repeat(w[None], len(s), 0)*6.5; s2 = np.repeat(s[:, None], nw, 1); lump = .75*vnoise(s2*.8, W_*.8, seed+9)+.35*vnoise(s2*2, W_*2, seed+10); o2 = o1+W_; h2 = h1+.05+lump*smooth(0, 1.2, W_)-.10*W_-.9*smooth(4.5, 6.5, W_); f2 = warm(s2)[..., None]; mv = .15+.7*lump+.25*(vnoise(s2*5, W_*5, seed+11)-.5); c2_ = pal(MOSS1, mv)*(1-f2)+pal(MOSS2, mv)*f2
    pts = np.concatenate([pts, np.stack([o2, h2], -1)], 1); col = np.concatenate([col, c2_], 1); n = pts.shape[1]
    cx = np.interp(s, S0, C0[:, 0]); cz = np.interp(s, S0, C0[:, 1]); nx = np.interp(s, S0, N0[:, 0]); nz = np.interp(s, S0, N0[:, 1]); y0 = np.interp(s, S0, Y0)
    X = cx[:, None]+nx[:, None]*side*pts[..., 0]; Z = cz[:, None]+nz[:, None]*side*pts[..., 0]; H = y0[:, None]+pts[..., 1]; V_ = np.stack([X-ORG[0], -(Z-ORG[2]), H-ORG[1]], -1).reshape(-1, 3); a = np.arange((len(s)-1)*n).reshape(-1, n)[:, :-1].ravel(); F = np.stack([a, a+1, a+n+1, a+n], 1); F = F if side > 0 else F[:, ::-1]
    me = bpy.data.meshes.new('w'); me.vertices.add(len(V_)); me.vertices.foreach_set('co', V_.astype('f').ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index', F.astype('i').ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(0, F.size, 4)); me.update(calc_edges=True); me.polygons.foreach_set('use_smooth', [True]*len(F))
    A = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); A.data.foreach_set('color', np.c_[np.clip(col.reshape(-1, 3), 0, 1.5), np.ones(len(V_))].astype('f').ravel()); o = bpy.data.objects.new(f'high{side}', me); bpy.context.scene.collection.objects.link(o); return o, (s, off, Y)
# a chiseled stone: the hull of a handful of points, its edges chipped
import bmesh
def stone(Pi, at, size, turn, s, seed, tone=None, flat=False):
    r = np.random.default_rng(seed); n = 11 if flat else 8 if max(size) < .5 else 15; q = r.normal(size=(n, 3)); q /= np.linalg.norm(q, axis=1)[:, None]; q *= r.uniform(.82, 1.0, (n, 1)); 
    if flat: q[:, 2] = np.where(q[:, 2] > -.2, .5, -.5)+r.uniform(-.05, .05, n)
    bm = bmesh.new(); 
    for p in q*np.array(size)/2: bm.verts.new(p)
    bmesh.ops.convex_hull(bm, input=bm.verts); bmesh.ops.dissolve_limit(bm, angle_limit=.30, verts=bm.verts, edges=bm.edges); g = [v for v in bm.verts if not v.link_faces]; bmesh.ops.delete(bm, geom=g, context='VERTS'); bm.verts.index_update(); bm.faces.index_update(); bm.verts.ensure_lookup_table(); base = {f.index for f in bm.faces}; B_ = min(size)*(.05 if flat else .075); bmesh.ops.bevel(bm, geom=list(bm.edges), offset=B_, segments=1, affect='EDGES', profile=.5); bm.normal_update(); bm.verts.index_update()
    for v in bm.verts:                                        # chipping an edge can throw a corner far out: back onto the stone
        k = math.sqrt(sum((v.co[i]*2/size[i])**2 for i in range(3)))
        if k > 1.03: v.co /= k
    M = turn; w = float(warm(np.array(s))); P1, P2 = (VIOLET, CORAL) if tone is None else tone; k = r.random(); pts = [M @ v.co+V(at) for v in bm.verts]; F = []; Cc = []
    for f in bm.faces:
        nz = (M @ f.normal).z; big = f.calc_area() > B_*max(size)*.55; v = .42+.22*k+.22*nz+(0 if big else .20*(nz > -.1)); c = pal(P1, np.array(v))*(1-w)+pal(P2, np.array(v))*w; F.append([x.index for x in f.verts])
        Cc.append([tuple(c*(.72+.38*min(1, max(0, (pts[x.index].z-at[2])/size[2]+.5)))) for x in f.verts])
    bm.free(); Pi.add(pts, F, Cc)
def place(s, off, y): i = float(np.interp(s, S0, np.arange(len(S0)))); g = lambda A: float(np.interp(s, S0, A)); return V((g(C0[:, 0])+g(N0[:, 0])*off-ORG[0], -(g(C0[:, 1])+g(N0[:, 1])*off-ORG[2]), g(Y0)+y-ORG[1]))
t0 = time.time(); HI = [wall(-1, 3), wall(1, 8)]; print('sculpted', time.time()-t0, flush=True)
def foot(side, s, y=.2): (q, off, Y) = HI[0 if side < 0 else 1][1]; i = min(len(q)-1, int(np.searchsorted(q, s))); j = int(np.argmin(abs(Y[i]-y))); return float(off[i, j])
rr = np.random.default_rng(77); St = Pile(5); Ov = Pile(6); Gr = Pile(9); E = S0[-1]
from mathutils import Euler
T_ = lambda a=.25: Euler((rr.uniform(-a, a), rr.uniform(-a, a), rr.uniform(0, 6.28))).to_matrix()
for side in (-1, 1):
    s = S0[0]+1.5
    while s < E-1.5:                                          # fallen stones along the foot, in groups
        f = foot(side, s); 
        for k in range(rr.integers(1, 4)): z = rr.uniform(.45, 1.25) if k == 0 else rr.uniform(.25, .55); p = place(s+rr.uniform(-.8, .8), side*(f-.05+z*.10-(k > 0)*rr.uniform(.1, .5)), z*.22); stone(St, p, (z*1.25, z, z*.95), T_(.5), s, int(rr.integers(1e6)), (PLUM, PEACH) if rr.random() < .35 else None)
        s += rr.uniform(1.8, 4.0)
UP = []
if not VALE:
    for sq in np.arange(22.5, 32, .9): z = rr.uniform(1.35, 1.7); stone(St, place(sq, 2.62+rr.uniform(-.05, .15), .45), (z*1.3, z, z*1.45), T_(.18), sq, int(rr.integers(1e6)))
    for side in (-1, 1):                                      # where the slope of the land comes nearer than the wall
        for sq in np.arange(15, 38, .8): T = min(rows, key=lambda q: abs(q['s']-sq))['side'][0 if side < 0 else 1]; z = rr.uniform(1.05, 1.5); stone(St, place(sq, side*(min(foot(side, sq, .6), T[1])+.42), .25), (z*1.35, z, z*1.25), T_(.3), sq, int(rr.integers(1e6)), (PLUM, ROSE) if rr.random() < .3 else None)
    for side in (-1, 1):
        s = S0[0]+.6
        for _ in range(96):                                   # above the wall the mountain goes on: boulders on its slope, so that no bare back shows
            sq = rr.uniform(17, 42.5); r_ = min(rows, key=lambda q: abs(q['s']-sq)); T = r_['side'][0 if side < 0 else 1]; top_ = float(np.interp(sq, HI[0][1][0], HI[0 if side < 0 else 1][1][2][:, -1])); h_ = rr.uniform(max(1.5, top_-1.5), 16.6); t_ = T[min(len(T)-1, int(h_*2))]
            if t_ > 12: continue
            z = rr.uniform(1.1, 2.7)*(1.25 if h_ > 10.5 else 1); t_ = max(t_, (5.4 if h_ > 9.5 else 4.6)+z*.72) if h_ > 6 else t_; p = place(sq, side*(t_+.15), h_); stone(St, p, (z*1.35, z, z*1.0), T_(.45), sq, int(rr.integers(1e6)), (PLUM, ROSE) if rr.random() < .35 else (DUSK, PEACH) if rr.random() < .25 else None); UP.append((sq, side*(t_-z*.35), h_+z*.42))
        while s < 40: z = rr.uniform(.7, 1.5); stone(St, place(s, side*(foot(side, s, .4)+.28), z*.18), (z*1.5, z, z*1.05), T_(.35), s, int(rr.integers(1e6)), (PLUM, ROSE) if rr.random() < .4 else None); s += rr.uniform(.8, 1.5)
else:
    for side in (-1, 1):                                      # rubble hides where the walls begin
        for _ in range(22): s = rr.uniform(-.2, 5.5); z = rr.uniform(.4, 1.7)*(1-.06*s); stone(St, place(s, side*(foot(side, max(s, .3), .3)+rr.uniform(-.35, 1.9)), z*.12), (z*1.4, z, z*.95), T_(.4), s, int(rr.integers(1e6)), (PLUM, PEACH) if rr.random() < .4 else None)
if VALE:                                                      # pebbles where the way begins, and stones across its far end
    for _ in range(46): s = rr.uniform(.6, 9.5); z = rr.uniform(.10, .30); stone(St, place(s, rr.choice([-1, 1])*rr.uniform(.9, 1.9), z*.2+.03), (z*1.4, z, z*.8), T_(.4), s, int(rr.integers(1e6)))
    for _ in range(16): z = rr.uniform(.4, 1.1); stone(St, place(E-rr.uniform(.1, 1.2), rr.uniform(-2.6, 2.6), z*.15), (z*1.4, z, z*.8), T_(.4), E, int(rr.integers(1e6)))
s = S0[0]+1
while s < E-1:                                                # worn slabs in the path
    for _ in range(rr.integers(1, 3)): z = rr.uniform(.7, 1.45); p = place(s+rr.uniform(-.5, .5), rr.uniform(-1.05, 1.05), .07 if VALE else .015); stone(St, p, (z*1.2, z, .20), Euler((0, 0, rr.uniform(0, 6.28))).to_matrix(), s, int(rr.integers(1e6)), (DUSK, CREAM), flat=True)
    s += rr.uniform(.9, 1.7)
for _ in range(46): s = rr.uniform(S0[0]+1, E-1); side = rr.choice([-1, 1]); z = rr.uniform(.10, .26); stone(St, place(s, side*rr.uniform(1.1, max(1.2, foot(side, s)-.1)), z*.2), (z*1.3, z, z*.8), T_(.4), s, int(rr.integers(1e6)))
# the great ones, wedged between the walls high over the path
def wedge(s, y, size, yaw, roll_, seed):       # not one stone but a jam of them, with moss and grass on its back
    e1 = place(s, 1, 0)-place(s, -1, 0); a = math.atan2(e1.y, e1.x)+yaw; r = np.random.default_rng(seed); ax = V((math.cos(a), math.sin(a), math.tan(roll_))); acr = V((-math.sin(a), math.cos(a), 0)); L_, W_, H_ = size; c = place(s, 0, y)
    for k in range(6): u = (k-2.5)/6*L_*.92; z = r.uniform(.8, 1.12); stone(Ov, c+ax*u+acr*r.uniform(-.22, .22)*W_+V((0, 0, r.uniform(-.14, .14)*H_)), (L_*.30*z, W_*.86*z, H_*.80*r.uniform(.75, 1.1)), Euler((r.uniform(-.35, .35), roll_+r.uniform(-.3, .3), a+r.uniform(-.35, .35))).to_matrix(), s+r.uniform(-3, 3), seed*10+k, (PLUM, ROSE) if k % 3 == 1 else None)
    for k in range(9): u = r.uniform(-.5, .5)*L_; q = r.uniform(.25, .5); stone(Ov, c+ax*u+acr*r.uniform(-.45, .45)*W_+V((0, 0, r.uniform(-.40, .48)*H_)), (q*2, q*1.6, q*1.3), Euler(tuple(r.uniform(-1, 1, 3))).to_matrix(), s, seed*20+k)
    WG.append((c, ax, acr, L_, W_, H_, s))
WG = []
for a in ([(15.5, 9.2, (7.6, 3.0, 2.9), .12, .12, 5), (17.4, 10.8, (5.2, 2.6, 2.4), -.3, -.3, 8), (27, 8.6, (7.2, 3.4, 3.2), -.15, -.16, 21), (29.2, 10.6, (6.0, 2.8, 2.6), .2, .2, 33), (37.5, 9.4, (7.6, 3.2, 3.0), .1, .10, 40)] if VALE else [(9.5, 9.6, (9.4, 3.2, 3.2), .1, .14, 51), (12, 11.6, (7.4, 3.0, 2.6), -.25, -.12, 52), (22, 10.2, (9.8, 3.4, 3.2), -.12, -.14, 54), (32.5, 8.7, (11.0, 3.4, 3.4), .08, .07, 57), (34.2, 10.9, (9.0, 3.0, 2.4), -.16, -.10, 61)]): wedge(*a)
# ferns and grass on the ledges and at the foot, trailing green from the great stones
def tuft(p, n, z, g0, g1, out=V((0, 0, 0))):
    for i in range(n): a = i/n*6.28+rr.uniform(-.3, .3); d = (V((math.cos(a)*.75, math.sin(a)*.75, rr.uniform(.45, 1.1)))+out).normalized()*z*rr.uniform(.7, 1.15); Gr.leaf(p, d, V((-math.sin(a), math.cos(a), 0))*z*.13, g0, g1, curl=-.35, rows=3, fold=.2)
FL = []
def bloom(p, z, up, c0, c1): FL.append([round(float(v), 2) for v in (p.x, p.z, -p.y, z, up.x, up.z, -up.y)]+[1]*(Gr is globals().get('Gh')))      # where a painted blossom goes (squeeze.js), in the game's axes
def green(s): w = float(warm(np.array(s))); m = lambda a, b: '#%02x%02x%02x' % tuple(int(int(a[i:i+2], 16)*(1-w)+int(b[i:i+2], 16)*w) for i in (1, 3, 5)); return m('#17665c', '#2c8448'), m('#62c08c', '#b8e058'), m('#e060a0', '#ffffff'), m('#ffc0dc', '#ffe890')
for side in (-1, 1):
    (q, off, Y) = HI[0 if side < 0 else 1][1]; s = S0[0]+.8
    while s < E-.6: g = green(s); tuft(place(s, side*(foot(side, s, .1)-rr.uniform(.05, .45)), 0), int(rr.integers(6, 10)), rr.uniform(.55, 1.05), g[0], g[1]); s += rr.uniform(.6, 1.3)
    for _ in range(60):                                       # wherever a ledge sticks out
        i = int(rr.integers(4, len(q)-4)); o = off[i]; ys = Y[i]; j = np.where((np.diff(o) > .035) & (ys[:-1] > 1.6))[0]
        if len(j): j = int(rr.choice(j)); s = q[i]; g = green(s); p = place(s, side*(o[j]-.10), ys[j]+.03); n_ = place(s, -side, 0)-place(s, 0, 0); tuft(p, 7, rr.uniform(.45, .85), g[0], g[1], n_*.6); rr.random() < .45 and bloom(p+n_*.25+V((0, 0, .25)), rr.uniform(.22, .32), (n_+V((0, 0, .6))).normalized(), g[2], g[3])
# from here on every leaf is one bent diamond, two triangles: there are thousands
def diamond(b, d, w, c0, c1, curl=0, rows=0, fold=0):
    b, d, w = V(b), V(d), V(w); n = d.cross(w).normalized()*d.length; m = b+d*.45+n*.06; q0, q1 = lin(c0), lin(c1); mid = mix(q0, q1, .55); Gr.add([b, m-w, b+d-n*.10, m+w], [(0, 1, 2), (0, 2, 3)], [[q0, mid, q1], [q0, q1, tuple(v*.82 for v in mid)]])
full, Gr.leaf = Gr.leaf, diamond
# what grows on the tops, thick at the edge; from above it hides where the rock ends
for i_, side in enumerate((-1, 1)):
    q, off, Y = HI[i_][1]; ed = off[:, -1]; top = Y[:, -1]
    for _ in range(900 if VALE else 420):
        i = int(rr.integers(2, len(q)-2)); w_ = rr.uniform(0, 1)**1.35*6.2; s = q[i]
        if not VALE and s > 40: continue
        g = green(s); y = top[i]+.12-.10*w_; p = place(s, side*(ed[i]+w_-.1), y); v = rr.uniform(-.18, .22); tuft(p, int(rr.integers(5, 8)), rr.uniform(.6, 1.15)*(1 if VALE else .6), g[0], g[1], place(s, -side, 0)*.5-place(s, 0, 0)*.5 if w_ < .5 else V((0, 0, 0)))
        if rr.random() < .42:
            for k in range(1): bloom(p+V((rr.uniform(-.5, .5), rr.uniform(-.5, .5), rr.uniform(.35, .6))), rr.uniform(.2, .36), V((rr.uniform(-.4, .4), rr.uniform(-.5, .1), 1)).normalized(), g[2], g[3])
if not VALE:
    for sq, o_, h_ in UP:
        g = green(sq); p = place(sq, o_, h_); tuft(p, 7, rr.uniform(.5, .9), g[0], g[1]); rr.random() < .5 and bloom(p+V((0, 0, .2)), rr.uniform(.22, .36), V((0, 0, 1)), g[2], g[3])
    for _ in range(420): s = rr.uniform(3.6, 41); side = rr.choice([-1, 1]); g = green(s); f_ = foot(side, s, .15); tuft(place(s, side*(f_-rr.uniform(-.05, .55)), .02), int(rr.integers(6, 10)), rr.uniform(.35, .85), g[0], g[1])
if VALE:
    for _ in range(60): g = green(E); tuft(place(E-rr.uniform(.0, 1.6), rr.uniform(-3, 3), .02), 8, rr.uniform(.4, .8), g[0], g[1])
    for _ in range(120): s = rr.uniform(1.5, 10); g = green(s); side = rr.choice([-1, 1]); tuft(place(s, side*rr.uniform(1.15, 1.95 if side > 0 else 2.7), .02), 7, rr.uniform(.22, .48), g[0], g[1])
    for _ in range(330):                                      # grass along the foot, so that the low camera sees blades
        s = rr.uniform(9, E-.4); side = rr.choice([-1, 1]); g = green(s); tuft(place(s, side*rr.uniform(1.25, foot(side, s, .1)), .02), int(rr.integers(6, 10)), rr.uniform(.28, .62), g[0], g[1])
    for _ in range(26):                                       # thin shoots with real leaves hang between the strings of blossom
        o = rr.choice([-1, 1])*rr.uniform(1.3, 3.4); ln = rr.uniform(1.2, 3.4); P_ = [place(8.9+rr.uniform(-.25, .25), o, 6.2)+V((.10*math.sin(k*1.2+o), 0, -ln*k/6)) for k in range(7)]; Gr.tube(P_, [.035-.003*k for k in range(7)], lin('#1c5c44'), n=4)
        for k in range(1, 7):
            for q in range(2): a = rr.uniform(0, 6.28); Gr.leaf(P_[k], V((math.cos(a)*.30, math.sin(a)*.30, -.22)), V((-math.sin(a), math.cos(a), 0))*.10, '#1f6e4c', '#7cc870')
    # an old branch lies across the crack; the curtain of blossom hangs from it
    P_ = [place(8.9+.35*math.sin(k*1.1), -5.0+k*1.0, 6.35+.35*math.sin(k*.75+.4)) for k in range(11)]; bark = ('#7a5078', '#94648c'); bk = [np.array(lin(c)) for c in ('#3c2438', '#6a4458', '#a0788a', '#d0aeb4')]; Q_ = [P_[min(9, k//4)]*(1-k%4/4)+P_[min(10, k//4+1)]*(k%4/4) for k in range(41)]; St.tube(Q_, [.36-.004*k+.05*math.sin(k*.9)+.03*math.sin(k*2.1) for k in range(41)], lambda t, a: tuple(bk[int(2+1.4*math.sin(a*5+t*9)+.9*math.sin(a*11-t*23)) % 4]*(.55+.45*max(0, math.cos(a-1.57)))), n=14)
    for k in range(1, 11): Gr.tube([P_[k]+V((0, 0, .1)), P_[k]+V((rr.uniform(-.5, .5), rr.uniform(-.4, .4), .7)), P_[k]+V((rr.uniform(-.9, .9), rr.uniform(-.7, .7), 1.2))], [.10, .07, .03], lin(bark[1]), n=5)
    for _ in range(60):
        k = rr.uniform(0, 9.99); i = int(k); p = P_[i]*(1-k+i)+P_[i+1]*(k-i)+V((rr.uniform(-.5, .5), rr.uniform(-.5, .5), rr.uniform(.2, .8))); tuft(p, 5, rr.uniform(.4, .7), '#1c6a5c', '#6cc890'); bloom(p+V((0, 0, .3)), rr.uniform(.26, .42), V((rr.uniform(-.5, .5), rr.uniform(-.7, .1), .9)).normalized(), '#e0509a', '#ffd0e4')
Gh = Pile(10); Gr2, Gr = Gr, Gh; Gr.leaf = lambda b, d, w, c0, c1, curl=0, rows=0, fold=0: diamond(b, d, w, c0, c1)
for c, ax, acr, L_, W_, H_, s in WG:
    for _ in range(30): g = green(s); tuft(c+ax*rr.uniform(-.48, .48)*L_+acr*rr.uniform(-.45, .45)*W_+V((0, 0, H_*.40)), 6, rr.uniform(.4, .8), g[0], g[1])
    for _ in range(26): g = green(s); d_ = rr.choice([-1, 1]); b_ = c+ax*rr.uniform(-.48, .48)*L_+acr*d_*.46*W_+V((0, 0, rr.uniform(-.1, .3)*H_)); Gr.leaf(b_, acr*d_*.25+V((0, 0, -rr.uniform(.5, 1.1))), ax*.14, g[0], g[1])
Gr.leaf = Pile.leaf.__get__(Gr); full = Gr2
for s, y, wd in ([(15.5, 7.9, 5), (27, 7.2, 4.5), (37.5, 8.1, 5)] if VALE else [(9.5, 8.2, 6.5), (22, 8.8, 6.5), (32.5, 7.2, 7.5)]):
    for _ in range(11):
        o = rr.uniform(-.5, .5)*wd; ln = rr.uniform(1.0, 3.4); g = green(s); p = place(s+rr.uniform(-1.1, 1.1), o, y+.3); P_ = [p+V((.12*math.sin(k*1.3+o), .12*math.cos(k+o), -ln*k/6)) for k in range(7)]; Gr.tube(P_, [.05-.005*k for k in range(7)], lin(g[0]), n=4)
        for k in range(0, 7):
            for _ in range(3): a = rr.uniform(0, 6.28); Gr.leaf(P_[k], V((math.cos(a)*.4, math.sin(a)*.4, -.18)), V((-math.sin(a), math.cos(a), 0))*.13, g[0], g[1], curl=-.3, rows=2, fold=.2)
        rr.random() < .7 and bloom(P_[-1], .30, V((0, -.6, -.8)).normalized(), g[2], g[3])
Gr = Gr2
json.dump(FL, open(f'{DIR}/{WHO}_flowers.json', 'w'), separators=(',', ':')); print('flowers', len(FL))
low = []
for i, (o, _) in enumerate(HI):
    c = o.copy(); c.data = o.data.copy(); bpy.context.scene.collection.objects.link(c); bpy.context.view_layer.objects.active = c; m = c.modifiers.new('d', 'DECIMATE'); m.ratio = 17000/tris(o); bpy.ops.object.select_all(action='DESELECT'); c.select_set(True); bpy.ops.object.modifier_apply(modifier='d'); c.name = f'low{i}'; low.append(c)
    b_ = bmesh.new(); b_.from_mesh(c.data); long_ = lambda f: max(e.calc_length() for e in f.edges); bad = [f for f in b_.faces if long_(f) > 3.4 and f.calc_area() < .16*long_(f)**2 or long_(f) > 1.1 and f.calc_area() < .035*long_(f)**2]; print([round(long_(f), 1) for f in bad][:12]); print('splinters:', len(bad), flush=True); bmesh.ops.delete(b_, geom=bad, context='FACES'); b_.to_mesh(c.data); b_.free()      # making it light sometimes leaves a splinter across the way
stones = St.mesh('Stones'); over = Ov.mesh('Over'); gre = Gr.mesh('Green', smooth=False); hang = Gh.mesh('Hang', smooth=False); print('low', [tris(o) for o in low], 'stones', tris(stones), 'over', tris(over), 'green', tris(gre), tris(hang), round(time.time()-t0), flush=True)
# ---------------------------------------------------------------- pictures
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 16; sc.cycles.use_denoising = False
def mat(name, img, brush=True):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); N = t.nodes.new; K = t.links.new; col = N('ShaderNodeVertexColor'); col.layer_name = 'Col'; ao = N('ShaderNodeAmbientOcclusion'); ao.samples = 1; ao.inputs['Distance'].default_value = 2.2; sh = N('ShaderNodeMix'); sh.data_type = 'RGBA'; sh.inputs[6].default_value = (.46, .25, .52, 1); sh.inputs[7].default_value = (1.12, 1.10, 1.06, 1); K(ao.outputs['AO'], sh.inputs[0]); v = N('ShaderNodeVectorMath'); v.operation = 'MULTIPLY'; K(col.outputs[0], v.inputs[0]); K(sh.outputs[2], v.inputs[1])
    e = N('ShaderNodeEmission'); K(v.outputs[0], e.inputs[0]); o = N('ShaderNodeOutputMaterial'); K(e.outputs[0], o.inputs[0]); ti = N('ShaderNodeTexImage'); ti.image = img; t.nodes.active = ti; return m
def pick(L_, act): bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in L_]; bpy.context.view_layer.objects.active = act
img = bpy.data.images.new('rock', SIZE, SIZE); nrm = bpy.data.images.new('norm', SIZE, SIZE); nrm.colorspace_settings.name = 'Non-Color'; mi = mat('src', img); 
for o in [h[0] for h in HI]+low+[stones, over]: o.data.materials.clear(); o.data.materials.append(mi)
for o in low+[stones, over]: o.data.uv_layers.new(name='UVMap')
pick(low+[stones, over], low[0]); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0, area_weight=.3, scale_to_bounds=False); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(margin=5/SIZE, rotate=True, margin_method='FRACTION'); bpy.ops.object.mode_set(mode='OBJECT'); print('uv', round(time.time()-t0), flush=True)
nm = nrm; first = True
for tgt, src in [(low[0], HI[0][0]), (low[1], HI[1][0]), (stones, None), (over, None)]:
    for o in [h[0] for h in HI]+low+[stones, over, gre, hang]: o.hide_render = o in low or o in (gre, hang)
    tgt.hide_render = False
    for kind, im in (('EMIT', img), ('NORMAL', nrm)):
        mi.node_tree.nodes.active.image = im; kw = dict(type=kind, use_clear=first, margin=2); 
        if src: pick([src, tgt], tgt); kw.update(use_selected_to_active=True, cage_extrusion=.25, max_ray_distance=.6)
        else: pick([tgt], tgt)
        bpy.ops.object.bake(**kw)
    first = False
print('baked', round(time.time()-t0), flush=True)
for im, n in ((img, 'rock'), (nrm, 'norm')): im.filepath_raw = f'{DIR}/{WHO}_{n}.png'; im.file_format = 'PNG'; im.save()
fm = bpy.data.materials.new('rock'); fm.use_nodes = True; nt = fm.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = 1; ti = nt.nodes.new('ShaderNodeTexImage'); ti.image = img; nt.links.new(ti.outputs[0], b.inputs['Base Color']); tn = nt.nodes.new('ShaderNodeTexImage'); tn.image = nrm; nn = nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(tn.outputs[0], nn.inputs['Color']); nt.links.new(nn.outputs[0], b.inputs['Normal'])
for h in HI: bpy.data.objects.remove(h[0])
for o in low+[stones, over]: o.data.materials.clear(); o.data.materials.append(fm); o.hide_render = False
for o in low+[stones, over]: c = o.data.color_attributes; c.remove(c['Col'])
gm = bpy.data.materials.new('green'); gm.use_nodes = True; a = gm.node_tree.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Col'; gm.node_tree.links.new(a.outputs[0], gm.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
for o in (gre, hang): o.data.materials.clear(); o.data.materials.append(gm); o.hide_render = False
pick(low+[stones], low[0]); bpy.ops.object.join(); low[0].name = 'Rock'; bpy.ops.wm.save_as_mainfile(filepath=f'{DIR}/{WHO}.blend')
bpy.ops.export_scene.gltf(filepath=f'{DIR}/{WHO}.glb', export_format='GLB', export_yup=True, export_image_format='WEBP', export_image_quality=86, export_animations=False, export_vertex_color='MATERIAL', export_tangents=False); print('glb', os.path.getsize(f'{DIR}/{WHO}.glb')//1024, 'KB', round(time.time()-t0))
