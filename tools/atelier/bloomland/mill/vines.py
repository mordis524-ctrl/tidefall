# What grows on the windmill: ivy that climbs the walls and stays for good, and wound vines that tie the wheel down and fall off when it wakes.
# Stems are smooth twisted strands, leaves are bent and lie like ivy does: overlapping, tip down, face out. The free ropes between rail and
# wheel are not here: the game builds and swings them itself (js/land/bloom/millRopes.js), it only gets their two ends from mill.json.
# Every point carries four numbers for the game: how far along its vine, how free it hangs, how much it flutters, and a phase.
from shapes import *
BARK = ['#7a5444', '#85703f', '#6f9040', '#7fae46', '#a4cc58']; DEEP = ['#17603e', '#237844', '#2f8c46']; LIGHT = ['#58ac42', '#84c848', '#b4de5a']
UP = V((0, 0, 1))
def curve(P, ds):                                             # one smooth line through all points, evenly walked
    P = [V(p) for p in P]; Q = []
    for i in range(len(P)-1):
        p0, p1, p2, p3 = P[max(0, i-1)], P[i], P[i+1], P[min(len(P)-1, i+2)]; n = max(3, int((p2-p1).length/ds*2))
        for k in range(n): t = k/n; Q.append(.5*((2*p1)+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t**3))
    Q.append(P[-1]); out = [Q[0]]; left = ds
    for a, b in zip(Q, Q[1:]):
        L = (b-a).length; at = left
        while at < L: out.append(a.lerp(b, at/L)); at += ds
        left = at-L
    if len(out) < 4: out.append(Q[-1])
    return out
def frames(Q):
    m = len(Q); T = [(Q[min(i+1, m-1)]-Q[max(0, i-1)]).normalized() for i in range(m)]; x = T[0].cross(V((.2, 1, .1))).normalized(); F = []
    for t in T: x = (x-t*x.dot(t)).normalized(); F.append((t, x.copy(), t.cross(x)))
    return F
# a smooth bent leaf or petal. b base, d to the tip, n the way it faces. heart: lobes beside the stem
def blade(p, b, d, n, wide, c0, c1, rows=5, cols=4, curl=.25, cup=.12, heart=.20, full=.62, tip=.03, dark=False):
    b, d, n = V(b), V(d), V(n); L = d.length; w = d.cross(n).normalized()*L*wide; n = w.cross(d).normalized()*L; pts = []; F = []; C = []; c0, c1 = lin(c0), lin(c1); m = cols+1; fl = []
    for i in range(rows+1):
        t = i/rows; k = math.sin(math.pi*min(1, .10+.90*t**full))**.80 if i < rows else tip
        for j in range(m):
            u = (-1, -.82, 0, .82, 1)[j] if cols == 4 else j/cols*2-1; pts.append(b+d*(t-heart*abs(u)**1.6*(1-t)**2)+w*u*k+n*(-curl*t*t+cup*abs(u)*k*(1-.6*t))); q = mix(c0, c1, .15+.75*t); q = mix(q, c1, .55*max(0, 1-abs(u)*3.2)); q = tuple(v*((.46 if dark else .80) if abs(u) > .95 or (dark and i == rows) else 1) for v in q); C.append(q); fl.append(.12+.88*t)
    K = []
    for i in range(rows):
        for j in range(cols): f = (i*m+j, i*m+j+1, i*m+m+j+1, i*m+m+j); F.append(f); K.append([C[q] for q in f])
    p.add(pts, F, K); return fl
class Green:
    def __init__(s, seed): s.leaf = Pile(seed); s.stem = Pile(seed+1); s.r = s.leaf.r; s.L = []; s.S = []      # numbers per point: (along, free, flutter, phase)
    def tube(s, P, R, along, free, col, n=8):
        o = len(s.stem.v); s.stem.tube(P, R, col, n=n, caps=False); s.S += [(along[i//n], free[i//n], 0, 0) for i in range(len(s.stem.v)-o)]
    # one strand: rings that know where the middle of the vine is, so the crease between the strands gets dark and the outer side catches light
    def twisted(s, w, rr, F, ph, al, fr, k, n):
        pts = []; f = []; C = []; m = len(w); kol = []
        for i in range(m):
            t, x, y = F[i]
            for j in range(n):
                a = j/n*math.tau; d = (x*math.cos(a)+y*math.sin(a)); pts.append(w[i]+d*rr[i]); out = .5+.5*math.cos(a-ph[i]) if ph else .8; c = ramp(BARK, max(0, min(1, .10+.78*al[i]+.12*k+.10*math.sin(i*.9+j*2.3)))); c = mix(lin('#3a3a22'), c, .28+.72*min(1, out*1.5)); kol.append(tuple(v*(.90+.30*max(0, out-.6)+.07*math.sin(j*2.7+i*.35)) for v in c))
        for i in range(m-1):
            for j in range(n): q = (i*n+j, i*n+(j+1) % n, (i+1)*n+(j+1) % n, (i+1)*n+j); f.append(q); C.append([kol[v] for v in q])
        s.stem.add(pts, f, C); s.S += [(al[i], fr[i], 0, 0) for i in range(m) for _ in range(n)]
    def blade(s, at, *a, **k): fl = blade(s.leaf, *a, **k); ph = s.r.random(); s.L += [(at[0], at[1], f, ph) for f in fl]
    def bloom(s, at, c, n, size=.36, pal=('#ffd2dc', '#fffdf6')):
        n = V(n).normalized(); x = n.cross(V((.3, .1, 1))).normalized(); y = n.cross(x); a0 = s.r.random()*6
        for k in range(6): a = a0+k/6*math.tau; e = x*math.cos(a)+y*math.sin(a); s.blade(at, V(c)+e*size*.10, e*size+n*size*.22, n-e*.25, .46, pal[0], pal[1], rows=4, cols=2, curl=.30, cup=.12, heart=-.14, full=.92, tip=.42)
        for k in range(5): a = a0+k/5*math.tau; e = x*math.cos(a)+y*math.sin(a); s.blade(at, V(c)+n*size*.06, e*size*.24+n*size*.26, n-e, .5, '#f0a020', '#ffe070', rows=2, cols=2, curl=-.1, heart=0)
    def ivy(s, at, c, n, down, size):                          # one leaf on a short stalk, its face to n, its tip along down
        r = s.r; n = (V(n)+V((r.uniform(-.35, .35), r.uniform(-.35, .35), r.uniform(-.1, .45)))).normalized(); d = V(down)+V((r.uniform(-.6, .6), r.uniform(-.6, .6), r.uniform(-.25, .25))); d = (d-n*d.dot(n)*.8).normalized()*size; big = size > .48
        s.blade(at, c, d, n, r.uniform(.42, .54), DEEP[r.randrange(3)], LIGHT[r.choice([0, 0, 1, 1, 2])], rows=4 if big else 3, cols=4 if big else 2, curl=r.uniform(.12, .34), cup=r.uniform(.16, .30), dark=big)
    # a vine: two or three strands wound around each other, thinner toward its tip, with leaves on the side `face` says (or all around)
    def vine(s, P, R, face=None, strands=2, leaves=1.0, size=(.34, .62), free=0, blooms=.10, ds=.30, tip=.30, twist=1.5, side=1.0, bare=0):
        Q = curve(P, ds); m = len(Q); F = frames(Q); r = s.r; al = [i/(m-1) for i in range(m)]; fr = [free(t) if callable(free) else free for t in al]; ph0 = r.random()*6
        rad = lambda t: R*(tip+(1-tip)*(1-t)**.8)
        for k in range(strands):
            thick = (1, .72, .55)[k]; wind = .62 if strands > 1 else 0; ph = ph0+k*math.tau/strands
            w = [Q[i]+(F[i][1]*math.cos(ph+i*ds*twist)+F[i][2]*math.sin(ph+i*ds*twist))*rad(al[i])*wind for i in range(m)]; rr = [rad(al[i])*thick*(.62 if strands > 1 else 1)*(1+.07*math.sin(i*1.3+k*2)) for i in range(m)]; rr[-1] *= .12; rr[0] *= .12
            knots = [(r.uniform(.05, .95)*m, r.uniform(.12, .30)) for _ in range(max(1, int(m*ds/1.3)))] if R > .10 else []; rr = [q*(1+sum(b*math.exp(-((i-c)/1.3)**2) for c, b in knots)) for i, q in enumerate(rr)]
            s.twisted(w, rr, F, [ph+i*ds*twist for i in range(m)] if strands > 1 else None, al, fr, k, 8 if R > .15 else 6)
        if R > .10 and leaves > .6:                            # thin curled tendrils
            for _ in range(int(m*ds/3.2)):
                j = r.randrange(2, m-2); t, x, y = F[j]; a = r.random()*6.28; o = x*math.cos(a)+y*math.sin(a); o = (face(Q[j])+o*.5).normalized() if face else o; e = o.cross(t).normalized(); L_ = r.uniform(.35, .75); tw = r.choice([-1, 1]); P_ = [Q[j]+o*(rad(al[j])+L_*q*(1-.35*q))+(e*math.sin(q*q*9)*tw+UP*(1-math.cos(q*q*9))*.6-UP*q*.5)*L_*.32 for q in [i/15 for i in range(16)]]; o_ = len(s.leaf.v)
                s.leaf.tube(P_, [.055*(1-.75*i/15) for i in range(16)], lambda t, a: ramp(BARK, .60+.40*t), n=5, caps=False); s.L += [(al[j], fr[j], .0, .2)]*(len(s.leaf.v)-o_)      # with the leaves: no ink line, it would swallow them
        i = 1.0; turn = r.random()*6
        while i < m-1:
            j = int(i); t, x, y = F[j]; turn += 2.4; i += r.uniform(.62, 1.15)/leaves/ds*.24
            if al[j] < bare: continue
            if face:
                n = face(Q[j]); e = t.cross(n).normalized()*(1 if r.random() < .5 else -1)*r.uniform(0, 1); c = Q[j]+n*rad(al[j])*.9+e*rad(al[j])*1.3*side; s.ivy((al[j], fr[j]), c, n, e*.75-UP*.75, r.uniform(*size)*(1-.35*al[j]))
            else:
                o = x*math.cos(turn)+y*math.sin(turn); s.ivy((al[j], fr[j]), Q[j]+o*rad(al[j]), (o+UP*.35-V((0, .5, 0))).normalized(), o*.7-UP*.7, r.uniform(*size)*(1-.3*al[j]))
            if r.random() < blooms: n = face(Q[j]) if face else (x*math.cos(turn)+y*math.sin(turn)-V((0, .8, 0))+UP*.2).normalized(); s.bloom((al[j], fr[j]), Q[j]+n*(rad(al[j])+.12), n+UP*.15, r.uniform(.26, .40))
        return Q
    def mesh(s, name):
        out = []
        for p, D, n in ((s.leaf, s.L, name), (s.stem, s.S, name+'Stem')):
            o = p.mesh(n); a = o.data.uv_layers.new(name='along'); b = o.data.uv_layers.new(name='leaf')
            for l in o.data.loops: q = D[l.vertex_index]; a.data[l.index].uv = (q[0], q[1]); b.data[l.index].uv = (q[2], q[3])
            out.append(o)
        return out
