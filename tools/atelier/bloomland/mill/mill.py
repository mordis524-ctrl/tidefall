# THE WINDMILL ON MILLSTONE HILL. python3 mill.py [--quick] : builds it in Blender, paints it, writes assets/models/blender/bloomland/mill.glb
# Meters, z up, the front looks along -Y (south, toward the camera). Parts by name: Base (never fades), Tower, Frame and Sail (one of eight, the
# game sets eight around the hub), Hub, LidL LidR (the shutters over the two round windows), Panes, Lever, Vane, Vines (vines.py), Floor Spur Runner (room.py).
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shapes import *
import vines, room; from vines import blade, Green, curve
UPZ = Vector((0, 0, 1))
bpy.ops.wm.read_factory_settings(use_empty=True)
CORAL = ['#a8476a', '#d8685c', '#f0866a', '#f8a078', '#ffc090', '#ffe0b8', '#fff0d2']; WOOD = ['#5a2c3c', '#8a4a40', '#b8704a', '#dc9c5c']; OLD = ['#6c4a56', '#96706a', '#bc9884']
PLASTER = ['#e8c8ac', '#f6e2c4', '#fff4dc']; ROOF = ['#a02848', '#c83c44', '#e8584a', '#f67a50', '#ffa45c']; GOLD = ['#b8641c', '#f0a828', '#ffdc70']; BLUE = ['#2c4aa0', '#4a78e0', '#86b4ff']; MOSS = ['#4a9a48', '#8ccc4c', '#c8e85c']
TOP = 19.2                                                    # where the tower ends and the roof begins
def center(h): return V((.42*math.sin(h*.19)-.20*math.sin(h*.40), .10*math.sin(h*.27), 0))
def radius(h):
    if h < 6.6: return 4.62+.72*(1-h/6.6)**1.7
    t = (h-6.6)/(TOP-6.6); return 4.18-1.42*t**.82
def on(a, h, out=0):                                         # a = 0 at the front, grows to the right. gives a place on the wall and its axes: x right, y inward, z up
    n = V((math.sin(a), -math.cos(a), 0)); d = (radius(h+.2)-radius(h-.2))/.4; up = (V((0, 0, 1))+n*d).normalized(); x = V((math.cos(a), math.sin(a), 0)); y = up.cross(x)
    p = center(h)+V((0, 0, h))+n*(radius(h)+out); return frame(p, x, y, up)
rz = lambda a: Matrix.Rotation(a, 4, 'Z')

# ---------------------------------------------------------------- the foot: coral stone, a blue door, millstones
B = Pile(3); r = B.r
B.lathe(Matrix(), [(radius(h)-.13, h) for h in [-1.2, 0, 1.5, 3, 4.5, 5.8, 6.5]], lin('#7a3450'), n=40)
h = -.55; row = 0
while h < 6.3:
    hh = r.uniform(.72, 1.0)*(1.12 if h < 1 else 1); hh = min(hh, 6.55-h); a = r.random(); end = a+math.tau; R = radius(h)
    while a < end-.02:
        w = r.uniform(.95, 1.9)/R; 
        if end-a-w < .16: w = end-a
        m = a+w/2; q = (m+math.pi) % math.tau-math.pi
        mid = h+hh/2; half = .27 if mid < 2.4 else .21 if mid < 3.0 else 0          # the doorway stays free
        bits = [(q-w/2, q+w/2)] if not half else [(q-w/2, min(q+w/2, -half)), (max(q-w/2, half), q+w/2)] if abs(q) < 1.5 else [(q-w/2, q+w/2)]        # what meets the doorway is cut to fit, no hole beside the frame
        for lo, hi in bits:
            w_, m_ = hi-lo, (lo+hi)/2
            if w_*R < .2: continue
            k = r.random(); pal = CORAL[2:5] if k < .62 else CORAL[4:7] if k < .87 else CORAL[0:3]; c = ramp(pal, r.random()); c = mix(c, lin('#a8476a'), .42*max(0, 1-h/2.0))
            out = r.uniform(-.02, .13)+(.05 if row % 5 == 0 else 0); B.box(on(m_, h+hh/2, out-.2) @ Matrix.Rotation(r.uniform(-.025, .025), 4, 'Y'), (w_*R*1.0-.07, .62, hh-.07), c, b=.10, jit=.035, skip='b')
        a += w
    h += hh; row += 1
for i in range(26):                                           # a cream belt under the gallery
    a = i/26*math.tau; B.box(on(a, 6.42, .02), (radius(6.4)*math.tau/26-.05, .7, .42), ramp(CORAL[5:], r.random()), b=.09, jit=.02, skip='b')
# the door
for i in range(11):
    t = i/10; a = math.pi*t; x = -math.cos(a)*1.46; z = 2.0+math.sin(a)*1.52; M = on(x/radius(2.5), z, .10); B.box(M @ Matrix.Rotation(-(a-math.pi/2), 4, 'Y'), (.50, .7, .58+(.18 if i == 5 else 0)), ramp(CORAL[5:], r.random()), b=.09, jit=.02, skip='b')
for s in (-1, 1):
    for i in range(3): B.box(on(s*1.52/radius(1), .22+i*.66, .10), (.62 if i % 2 else .5, .7, .62), ramp(CORAL[5:], r.random()), b=.09, jit=.025, skip='b')
for i in range(6):
    x = (i-2.5)*.41; top = 2.0+math.sqrt(max(0, 1.28**2-x*x))*.98; M = on(x/radius(1.5), top/2-.1, .02); B.box(M, (.38, .16, top+.15), ramp(BLUE, .30+.4*r.random()), b=.045, jit=.012, skip='b', edge=1.5)
for z in (.7, 2.1):
    B.box(on(-.18/radius(z), z, .12), (1.9, .10, .17), ramp(GOLD, .55), b=.03, skip='b'); 
    for x in (-.95, -.45, .05, .55): B.lathe(on(x/radius(z), z, .17) @ Matrix.Rotation(math.pi/2, 4, 'X'), [(.075, 0), (.05, .05), (0, .065)], ramp(GOLD, .9), n=7)
B.lathe(on(.72/radius(1.5), 1.45, .10) @ Matrix.Rotation(math.pi/2, 4, 'X'), [(.05, 0), (.05, .1), (.13, .13), (.13, .2), (0, .25)], ramp(GOLD, .7), n=10)
for i, (w, d) in enumerate([(3.5, 1.5), (2.8, .8)]): B.box(frame((0, -radius(0)-.35-d*.25, -.15+i*.24), (1, 0, 0), (0, 1, 0), (0, 0, 1)), (w, d, .34), ramp(CORAL[4:7], .3+.4*i), b=.10, jit=.05)
Pr = Pile(3); Pr.r = r; KEEP_ = B; B = Pr                       # Props: they stand in front of the wall and stay whole when the walls are cut open
# millstones: one leans, one lies, one is half sunk in the grass
def stone(M, R=1.25, t=.42):
    B.lathe(M, [(.26, -t/2), (R*.93, -t/2), (R, -t/2+.09), (R, t/2-.09), (R*.93, t/2), (.26, t/2)], lambda q, a: mix(lin('#c8a0a8'), lin('#fff0e0'), .55+.45*math.sin(a*40)*(q > .7)), n=26)
    B.lathe(M, [(.26, t/2), (.26, -t/2)], lin('#6a3450'), n=12)
    for i in range(9): B.box(M @ rz(i/9*math.tau) @ Matrix.Translation((R*.60, 0, t/2+.005)) @ rz(.35), (R*.62, .075, .02), lin('#8a6478'), b=.008, skip='d')
stone(on(-.78, 1.10, .50) @ Matrix.Rotation(math.pi/2-.30, 4, 'X')); stone(on(-1.13, .92, .75) @ Matrix.Rotation(math.pi/2-.42, 4, 'X') @ rz(.4), 1.05, .36); stone(frame(on(.98, 0, 1.75).translation+V((0, 0, .12)), (1, 0, .06), (0, 1, .05), (-.06, -.05, 1)), 1.2, .44)
# sacks beside the door, and a barrel
for a, o, s_ in ((.50, .62, 1), (.64, .95, .86), (.60, .35, .8)):
    M = on(a, 0, o); M = frame(M.translation+V((0, 0, .02 if s_ != .8 else .75)), (s_, 0, 0), (0, s_*.86, 0), (0, 0, s_)) @ rz(a*5)
    B.lathe(M, [(0, -.05), (.42, 0), (.54, .25), (.52, .6), (.36, .88), (.13, .98), (.20, 1.12), (.10, 1.14), (0, 1.09)], lambda q, a: mix(lin('#c89464'), lin('#fff0cc'), q*.9+.12*math.sin(a*25)), n=14, wob=.05); B.lathe(M, [(.15, .94), (.19, .97), (.15, 1.01)], lin('#a03050'), n=10)
# boulders at the foot, so it grows out of the hill
for i in range(22):
    a = i/22*math.tau+r.uniform(-.1, .1); q = (a+math.pi) % math.tau-math.pi
    if abs(q) < .55 or abs(q) > 1.45: continue                  # none at the back: there the walls are cut open and they would lie around alone
    s_ = r.uniform(.5, 1.05); p = on(a, 0, .25+.3*r.random()).translation; B.box(frame(p+V((0, 0, s_*.22)), (1, 0, 0), (0, 1, 0), (0, 0, 1)) @ rz(r.random()*6) @ Matrix.Rotation(r.uniform(-.3, .3), 4, 'X'), (s_*1.5, s_*1.1, s_*1.0), ramp(CORAL[0:5], .2+.6*r.random()), b=.24*s_, jit=.10*s_, skip='d')

B = KEEP_
# ---------------------------------------------------------------- the gallery and the tower
T = Pile(8); r = T.r
for i in range(16):                                           # struts
    a = (i+.5)/16*math.tau; P = [on(a, 4.7, -.05).translation, on(a, 5.7, .95).translation, on(a, 6.55, 2.35).translation]; T.tube(P, [.17, .15, .16], lambda t, q: ramp(WOOD, .25+.5*t), n=6)
for i in range(52):                                           # planks run outward like rays
    a = i/52*math.tau; L = 2.85+r.uniform(-.12, .16); M = on(a, 6.78, 0); p = center(6.8)+V((math.sin(a), -math.cos(a), 0))*(radius(6.8)-.25+L/2)+V((0, 0, 6.80+r.uniform(-.02, .03))); n = V((math.sin(a), -math.cos(a), 0)); x = V((math.cos(a), math.sin(a), 0))
    if i in (17, 33): continue                                # two are missing
    T.box(frame(p, x, -n, (0, 0, 1)), (.80, L, .15), ramp(WOOD[1:] if r.random() < .7 else OLD, r.random()), b=.04, jit=.02, taper=1)
def ring(h, out, rad, col, n=48, a0=0, a1=math.tau, sag=0):
    c = center(h); R = radius(h)+out; T.tube([c+V((math.sin(a0+(a1-a0)*k/n)*R, -math.cos(a0+(a1-a0)*k/n)*R, h-sag*abs(math.sin((a1-a0)*k/n*10)))) for k in range(n+1)], rad, col, n=6, caps=False)
ring(6.62, 2.35, .17, lambda t, q: ramp(WOOD, .45+.2*math.sin(t*60)))
for i in range(20):
    a = (i+.25)/20*math.tau; p = center(6.8)+V((math.sin(a), -math.cos(a), 0))*(radius(6.8)+2.42); lean = r.uniform(-.06, .06); up = V((lean, lean, 1)).normalized(); M = frame(p+V((0, 0, 7.45)), V((math.cos(a), math.sin(a), 0)), V((-math.sin(a), math.cos(a), 0)), up); T.box(M, (.20, .20, 1.35), ramp(WOOD[1:], r.random()), b=.045); T.lathe(M @ Matrix.Translation((0, 0, .67)), [(.10, 0), (.16, .07), (.12, .17), (0, .22)], ramp(GOLD, .6), n=8)
ring(7.98, 2.42, .09, lambda t, q: ramp(WOOD[1:], .6+.3*math.sin(t*63)), sag=.08); ring(7.48, 2.42, .055, lambda t, q: ramp(WOOD[1:], .35), sag=.06)
# cream plaster, a little lumpy, bent
N, K = 56, 22
def plaster(t, a):
    h = 6.7+t*(TOP-6.7); q = noise.noise(V((math.cos(a*math.tau)*2.2, math.sin(a*math.tau)*2.2, h*.45))); c = ramp(PLASTER, .58+.55*q+.10*t); c = mix(c, lin('#d89a90'), .5*(1-ease(6.7, 9.2, h))); return mix(c, lin('#c890a0'), .35*ease(TOP-2.2, TOP, h))
pts = []; F = []; C = []
for i in range(K+1):
    h = 6.7+(TOP-6.7)*i/K; c = center(h)
    for k in range(N): a = k/N*math.tau; R = radius(h)+.07*noise.noise(V((math.sin(a)*3, math.cos(a)*3, h*.6))); pts.append(c+V((math.sin(a)*R, -math.cos(a)*R, h)))
for i in range(K):
    for k in range(N): k2 = (k+1) % N; F.append((i*N+k, i*N+k2, i*N+N+k2, i*N+N+k)); C.append([plaster(j/K, a) for j, a in ((i, k/N), (i, (k+1)/N), (i+1, (k+1)/N), (i+1, k/N))])
T.add(pts, F, C)
# timber: eight posts, three belts, crossed braces
def beam(a0, h0, a1, h1, w, d, col, out=.02, n=None):
    n = n or max(1, int(math.hypot((a1-a0)*3.5, h1-h0)/1.6)); 
    for i in range(n):
        t0, t1 = i/n, (i+1)/n; A = on(a0+(a1-a0)*t0, h0+(h1-h0)*t0, out); Z = on(a0+(a1-a0)*t1, h0+(h1-h0)*t1, out); up = (Z.translation-A.translation); L = up.length; up.normalize(); y = ((A.to_3x3() @ V((0, 1, 0)))+(Z.to_3x3() @ V((0, 1, 0)))).normalized(); x = y.cross(up).normalized(); y = up.cross(x)
        T.box(frame((A.translation+Z.translation)/2, x, y, up), (w, d, L+.05), ramp(col, .25+.5*r.random()), b=.05, jit=.015, skip='b')
P8 = [(i+.5)/8*math.tau for i in range(8)]; H3 = [6.95, 12.0, 18.75]
for i, a in enumerate(P8):
    if i in (0, 7): beam(a, 6.7, a, 15.5, .36, .34, WOOD, .05)      # these two carry the eyes
    else: beam(a, 6.7, a, TOP, .36, .34, WOOD, .05)
for h_ in H3:
    for i in range(8): beam(P8[i]-math.tau/8, h_, P8[i], h_, .40 if h_ != 12 else .34, .36, WOOD, .07, n=3)
for i in (2, 3, 4, 5): s_ = 1 if i % 2 else -1; m = P8[i]-math.tau/16; beam(m-s_*.34, 7.2, m+s_*.34, 11.8, .24, .26, WOOD[:3], .0, n=3)
# painted flowers in the panels, faded
def flower(a, h_, R, pal, stem=2.0):
    M = on(a, h_, .045); m = M.to_3x3(); O = M.translation; out = m @ V((0, -1, 0))
    T.tube([(M @ V((0, 0, -.90*R))), (M @ V((.10, 0, -stem*.5))), (on(a, h_-stem, .045).translation)], .06, lin('#5a9a58'), n=6, squash=.5)
    for s_ in (-1, 1): blade(T, on(a, h_-stem*.72, .05).translation, m @ V((s_*.85*R, -.02, .55*R)), out, .34, '#3f8a4c', '#94c468', curl=.02, cup=.03, heart=0)
    for lay, (n_, r0, r1) in enumerate(((10, 1.0, .5), (10, .70, .5))):
        for k in range(n_): q = (k+.5*lay)/n_*math.tau; d = m @ V((math.sin(q), 0, math.cos(q))); blade(T, O+d*.18*R+out*(.02+.03*lay), d*R*r0*.86, out, .26 if lay == 0 else .28, pal[0], pal[1] if lay == 0 else '#fff0dc', rows=5, cols=2, curl=.02, cup=.04, heart=0, full=.85)
    T.lathe(M @ Matrix.Rotation(math.pi/2, 4, 'X'), [(.28*R, .03), (.24*R, .10), (.12*R, .15), (0, .16)], lambda t, a: ramp(GOLD, .45+.5*t), n=24)
for i, a in enumerate([k/8*math.tau for k in range(8)]): flower(a, 10.0 if i else 10.1, 1.0 if i % 2 == 0 else .82, [('#c84060', '#f0a090'), ('#5a78c8', '#a8c4f0'), ('#d8783c', '#f8cc88')][i % 3], 2.3)
for i in (0, 1, 2, 4, 5, 7):  flower(i/8*math.tau, 14.1, .74, [('#5a78c8', '#a8c4f0'), ('#d8783c', '#f8cc88'), ('#c84060', '#f0a090')][i % 3], 2.0)
# places where the plaster came off
for a, h_, n in ((1.3, 12.9, 13), (-1.9, 8.4, 12), (.66, 8.0, 9), (2.6, 16.4, 12), (2.0, 9.0, 11)):
    for i in range(n):
        row = i//3; col_ = i % 3; T.box(on(a+(col_-1+(row % 2)*.45)*.62/radius(h_)+r.uniform(-.01, .01), h_+row*.32, .0), (.56, .16, .27), ramp(CORAL[1:5], r.random()), b=.05, jit=.02, skip='b')
# the two round windows, its eyes: they stick out like barrels right under the brim of the hat, where only the bare spars of the wheel pass
ER = 1.44; EH = 17.06; EYAW = .30; EDOWN = .10; EYES = []; ERAY = Matrix.Rotation(math.pi/2, 4, 'X')
for s_ in (-1, 1):
    c = center(EH); n = V((math.sin(EYAW*s_)*math.cos(EDOWN), -math.cos(EYAW*s_)*math.cos(EDOWN), -math.sin(EDOWN))); x = V((math.cos(EYAW), math.sin(EYAW)*s_, 0)); EYES.append(frame(c+V((s_*1.755, -2.98, EH)), x, -n, x.cross(-n)))
for M_ in EYES:
    M = M_ @ ERAY; T.lathe(M, [(ER+.10, -2.2), (ER+.16, -.9), (ER+.20, .02), (ER+.02, .06)], lambda t, a: mix(ramp(CORAL[1:5], .35+.4*t+.12*math.sin(a*44)), lin('#8a3450'), .4*(1-t)), n=40)
    for k in range(20): q = k/20*math.tau; T.box(M @ rz(q) @ Matrix.Translation((ER+.13, 0, .10)), (.32, (ER+.13)*math.tau/20*.94, .40), ramp(CORAL[4:], .25+.75*r.random()), b=.07, jit=.012, skip='d')
    T.lathe(M, [(ER+.01, .14), (ER-.07, .20), (ER-.10, .10)], ramp(GOLD, .45), n=40)
for s_ in (-1, 1):                                            # what carries them: a bent bracket each, down to the post
    T.tube(curve([EYES[(s_+1)//2] @ V((0, .10, -ER-.18)), EYES[(s_+1)//2] @ V((0, .35, -ER-.75)), on(s_*math.pi/8, 14.7, .16).translation], .2), .17, lambda t, a: ramp(WOOD, .55-.3*t), n=8)
# ---------------------------------------------------------------- the roof: a red hat, pulled up to a bent tip
HB = TOP-.25
def hat(t):                                                  # t 0 eave .. 1 tip -> middle, radius
    R = 4.25*(1-t)**1.12*(1+.18*math.sin(t*math.pi))+.10; h = HB+7.4*t**.92-.25*(1-t)**6; c = center(TOP)+V((-.15*t+1.25*t**3.2, 1.5*t**2.6, 0)); return c, R, h
def hatp(a, t, out=0): c, R, h = hat(t); return c+V((math.sin(a)*(R+out), -math.cos(a)*(R+out), h))
T.lathe(Matrix.Translation(center(TOP)), [(0, HB+.15), (2.6, HB+.05), (4.0, HB-.12), (4.2, HB+.04)], lin('#5c2440'), n=32)
pts = []; F = []; C = []; 
for i in range(15):
    for k in range(32): pts.append(hatp(k/32*math.tau, i/14, -.10))
for i in range(14):
    for k in range(32): k2 = (k+1) % 32; F.append((i*32+k, i*32+k2, i*32+32+k2, i*32+32+k)); C.append([lin('#701c3c')]*4)
T.add(pts, F, C); rows = 17
for i in range(rows):
    t0 = (i/rows)**1.04*.955; t1 = min(1, ((i+1.75)/rows)**1.04*.955); c, R, h_ = hat(t0); n = max(6, int(R*math.tau/.86)); off = (i % 2)*.5
    for k in range(n):
        a = (k+off+r.uniform(-.06, .06))/n*math.tau; q = (a+math.pi) % math.tau-math.pi
        if abs(q) < .36*(4.2/max(1, R)) and 1 < i < 10 and abs(q)*R < 1.05: continue      # the nose sits here
        if r.random() < .018 and i > 0: continue
        w = math.tau/n*.53; A = hatp(a, t0, .10+r.uniform(0, .05)); Z = hatp(a, t1, .0); x = V((math.cos(a), math.sin(a), 0)); up = Z-A; nn = x.cross(up).normalized(); nn = -nn if nn.dot(V((math.sin(a), -math.cos(a), .4))) < 0 else nn; W0 = R*w; W1 = hat(t1)[1]*w; th = .13
        pal = ramp(ROOF, .18+.62*r.random()+.12*(i/rows)); pal = ramp(MOSS, r.random()) if (r.random() < .10 and abs(a-math.pi) < 2 and i < 9) else pal; dark = tuple(v*.55 for v in pal); lit = tuple(min(1.4, v*1.35+.02) for v in pal)
        lo = [(-1, .22), (-.62, .05), (0, 0), (.62, .05), (1, .22)]; P = [A+x*W0*u+up*v for u, v in lo]; Q = [p+nn*-.0 for p in P]; front = [p+nn*th for p in P]; back = [Z-x*W1, Z+x*W1]
        pts = P+front+back; F = [(5, 6, 7, 8, 9, 11, 10)]; C = [[lit, lit, lit, lit, lit, dark, dark]]
        for u in range(4): F.append((u, u+1, u+6, u+5)); C.append([dark, dark, lit, lit])
        F += [(0, 5, 10), (4, 11, 9)]; C += [[dark, pal, dark]]*2; T.add(pts, F, C)
for i in range(24): a = (i+.5)/24*math.tau; p = hatp(a, 0, -.35); T.box(frame(p-V((0, 0, .18)), V((math.cos(a), math.sin(a), 0)), V((-math.sin(a), math.cos(a), 0)), (0, 0, 1)), (.24, .9, .22), ramp(WOOD, .3+.4*r.random()), b=.04)
# the nose: a small gabled house the shaft comes out of
HUB = V((center(TOP).x, -5.75, 21.45)); TILT = math.radians(7)
nx = HUB.x
for s_ in (-1, 1):
    T.box(frame((nx+s_*.95, -2.9, 21.05), (1, 0, 0), (0, 1, 0), (0, 0, 1)), (.20, 3.0, 1.9), ramp(WOOD, .5), b=.05)
    for k in range(7):
        for j in range(4):
            p0 = V((nx+s_*(.10+j*.40), -4.75+k*.56, 23.0-j*.36)); d = V((s_*.74, 0, -.67)); T.box(frame(p0+d*.12, d, V((0, 1, 0)), V((s_*.67, 0, .74))), (.62, .54, .10), ramp(ROOF, .2+.6*r.random()), b=.05, jit=.025)
for j in range(5): T.box(frame((nx+(j-2)*.40, -4.42, 21.15+.12*(2-abs(j-2))), (1, 0, 0), (0, 1, 0), (0, 0, 1)), (.38, .16, 2.1+.75*(2-abs(j-2))), ramp(WOOD[1:], r.random()), b=.04)
T.tube([(nx, -4.8, 23.22), (nx, -.8, 23.30)], .15, ramp(GOLD, .5), n=8)
T.tube([(nx, -3.4, 21.45-.28), HUB+V((0, .9, -.10))], [.55, .50], lambda t, q: ramp(WOOD, .3+.4*t), n=12); T.lathe(frame((nx, -4.56, 21.30), (1, 0, 0), (0, 0, 1), (0, -1, 0)), [(.82, 0), (.86, .12), (.66, .2)], ramp(GOLD, .45), n=18)
# the brake rope down the right side
LEVER_ = on(.76, 0, 1.35).translation+V((0, 0, .72))
T.tube([hatp(1.32, .04, .02), on(1.30, 17, .30).translation, on(1.10, 12, .30).translation, on(.92, 8.4, 1.7).translation, on(.84, 7.0, 2.62).translation, on(.75, 4, 1.9).translation, on(.76, 2.6, 1.6).translation, (LEVER_+V((0, 0, .95)))], .06, lin('#e0c088'), n=5, caps=False)
# a tuft of old dandelions and grass that settled on the hat's brim and the gallery
def tuft(p, n, s_):
    for i in range(n): a = r.random()*6.28; d = V((math.cos(a)*.4, math.sin(a)*.4, r.uniform(.7, 1.2)))*s_; T.leaf(V(p)+V((math.cos(a), math.sin(a), 0))*.12*s_, d, V((-math.sin(a), math.cos(a), 0))*.09*s_, '#2f7a48', '#b8e060', curl=.25, fold=.1)
for a, t in ((1.3, .03), (2.2, .02), (-1.7, .04), (-2.6, .02), (.95, .05), (3.0, .03)): tuft(hatp(a, t, .02), 9, .8)
for a in (1.5, 1.9, -1.25, 2.8, -2.3): tuft(on(a, 6.85, .3).translation, 10, .75)

# ---------------------------------------------------------------- what moves
G = Pile(5)                                                   # hub, around its own middle: axis along -Y
face = Matrix.Rotation(math.pi/2, 4, 'X')
G.lathe(face, [(.62, -1.0), (.98, -.85), (1.12, -.3), (1.12, .35), (.98, .72)], lambda t, a: ramp(WOOD, .35+.35*t+.1*math.sin(a*50)), n=20)
for h_ in (-.62, .42): G.lathe(face, [(1.0, h_-.12), (1.20, h_-.10), (1.20, h_+.10), (1.0, h_+.12)], ramp(GOLD, .5), n=24)
for k, (n, R, z, tilt) in enumerate([(16, 1.25, .70, .30), (13, .98, .84, .65), (9, .62, .98, 1.1)]):     # a golden flower in the middle of the wheel
    for i in range(n): a = (i+.5*(k % 2))/n*math.tau; d = face.to_3x3() @ V((math.cos(a)*R, math.sin(a)*R, tilt*R*.5)); G.leaf(face @ V((math.cos(a)*.12, math.sin(a)*.12, z-.05)), d, (face.to_3x3() @ V((-math.sin(a), math.cos(a), 0)))*R*.16, '#ffb428', ['#ffd850', '#ffec80', '#fff6b8'][k], curl=.12, fold=.25)
G.lathe(face, [(.30, .98), (.24, 1.22), (0, 1.32)], ramp(GOLD, .95), n=12)
# one frame: a spar with a petal of bent wood around it. The spar runs up along +Z, the sail's wide side is +X
LONG = 15.4; Z0 = 5.55; Fm = Pile(9); r = Fm.r                      # Z0: where the petal begins, inside of it the spar is bare
def edge(t): z = Z0+(LONG-.35-Z0)*t; k = math.sin(math.pi*min(1, t*.93+.035)**1.35); return z, k                     # how wide the petal is at t
WL, WR = 1.75, 3.85
bend = lambda x, z: -.10*abs(x)-.012*x*z*.35                                                         # it is a little twisted, like a real sail
Fm.tube([(0, .02*math.sin(z*.9), z) for z in [.6+i*(LONG-.6)/10 for i in range(11)]], [.27-.017*i for i in range(11)], lambda t, a: ramp(WOOD, .30+.5*t+.12*math.sin(t*40)), n=7)
for s_, W in ((-1, WL), (1, WR)):
    P = [(0, 0, Z0-.05)]
    for i in range(1, 20): z, k = edge(i/20); P.append((s_*W*k, bend(s_*W*k, z), z))
    P.append((0, 0, LONG-.2)); Fm.tube(P, .085, lambda t, a: ramp(WOOD[1:], .5+.4*math.sin(t*23)), n=5)
for i in range(1, 10):
    z, k = edge(i/10); j = r.uniform(-.06, .06); a = V((-WL*k-.05, bend(WL*k, z)+.02, z+j)); b = V((WR*k+.05, bend(WR*k, z)+.02, z-j))
    Fm.tube([a, (0, .10, z), b], .062, lambda t, a: ramp(WOOD[1:], .35+.5*r.random()*0+.2), n=5)
for x in (.33, .66): Fm.tube([(WR*x*edge(i/10)[1], bend(WR*x*edge(i/10)[1], edge(i/10)[0])+.05, edge(i/10)[0]) for i in range(1, 10)], .045, ramp(WOOD[1:], .4), n=4)
for z in (1.55, Z0-.15): Fm.lathe(frame((0, 0, z), (1, 0, 0), (0, 1, 0), (0, 0, 1)), [(.24, 0), (.31, .04), (.31, .20), (.24, .24)], ramp(GOLD, .5), n=10)
Fm.lathe(frame((0, 0, LONG-.1), (1, 0, 0), (0, 1, 0), (0, 0, 1)), [(.13, 0), (.19, .10), (.13, .30), (0, .42)], ramp(GOLD, .6), n=8)
for j in range(7):                                             # ropes that tie the roll to the spar
    z, k = edge(.02+.96*(j+.5)/7); R_ = .29*.45*(.55+.6*k)*1.15+.05
    for dz in (-.05, .05): Fm.tube([(math.cos(q)*R_+.03, math.sin(q)*R_-.22, z+dz+.03*math.sin(q*2)) for q in [i/12*math.tau for i in range(13)]], .035, ramp(GOLD, .75), n=5)
# its cloth: a grid. `open` is the petal, `furl` the roll it sleeps in, tied to the spar
S = Pile(4); NU, NV = 28, 60; furl = []; ST = ['#d4541c', '#ee8c1c', '#ffb428', '#ffcc44', '#ffe08a']
def cloth(u, v):
    z, k = edge(.02+.96*v); x = (-WL+(WL+WR)*u)*k*.985; w = u*(1-u)*4; y = bend(x, z)-.10-.55*w*k*(.75+.25*math.sin(v*9)); return V((x, y, z+.10*math.sin(u*math.pi*2)*k))
def rolled(u, v):
    z, k = edge(.02+.96*v); q = (u-.5)*math.tau*2.1; bunch = .5+.5*abs(math.cos(v*math.pi*7)); R = (.12+.17*abs(u-.5)*2)*(.72+.36*bunch)*(.55+.6*k)*(.12+.88*ease(0, .07, min(v, 1-v))); return V((math.cos(q)*R*1.15+.05, math.sin(q)*R-.24, z))
PATCH = []                                                    # the patches are drawn in the game (sails in js/land/bloom/mill.js), crisp and different on every sail
def cc(u, v):
    c = ramp(ST, min(.99, .02+.95*v**.7+.10*math.sin(u*math.pi))); m = abs((u*7) % 1-.5); c = mix(c, lin('#c8481a'), .72*max(0, 1-m*7)); rim_ = max(0, 1-min(u, 1-u)*16)+max(0, 1-(1-v)*14); c = mix(c, lin('#b83c20'), .7*min(1, rim_)); c = mix(c, lin('#ffedb0'), .30*max(0, 1-abs(u-WL/(WL+WR))*7)); b = abs((v*11) % 1-.5)
    c = mix(c, lin('#b8401c'), .55*max(0, 1-b*9));
    for pu, pv, pw, ph, pc in PATCH:
        du, dv = abs(u-pu)/pw, abs(v-pv)/ph
        if max(du, dv) < 1: c = mix(c, lin(pc), .85); c = mix(c, lin('#8a3418'), .55) if max(du, dv) > .72 else c
    return c
pts = []; F = []; C = []
for j in range(NV+1):
    for i in range(NU+1): pts.append(cloth(i/NU, j/NV)); furl.append(rolled(i/NU, j/NV))
for j in range(NV):
    for i in range(NU): q = j*(NU+1)+i; F.append((q, q+1, q+NU+2, q+NU+1)); C.append([cc(a/NU, b/NV) for a, b in ((i, j), (i+1, j), (i+1, j+1), (i, j+1))])
S.add(pts, F, C)
# the shutters: a shell of slats that rolls over the window like an eyelid. Its own middle is the middle of the window
LIP = math.radians(-26)                                       # where the lid ends when it sleeps. The game turns it up by 66 degrees and squashes it flat (`lid` in mill.json)
def lid(name):
    L = Pile(7); R = ER-.05; m = 30; n = 10; K_ = n*3; q1 = LIP+math.radians(140); tone = [L.r.uniform(.15, .85) for _ in range(n)]
    def shell(r_, col, flip):                                  # part of a ball, from the lip up and over into the wall behind, so no gap opens above it
        pts = []; F = []; C = []
        for j in range(K_+1):
            q = LIP+(q1-LIP)*j/K_; g = 0 if flip else .03*(1 if j % 3 else 0)
            for i in range(m+1): p = -math.pi/2+i/m*math.pi; pts.append(V((math.sin(p)*(r_+g), -math.cos(p)*math.cos(q)*(r_+g), math.cos(p)*math.sin(q)*(r_+g))))
        for j in range(K_):
            for i in range(m): k = j*(m+1)+i; f = (k, k+1, k+m+2, k+m+1); F.append(f[::-1] if flip else f); C.append([col(j)]*4)
        L.add(pts, F, C)
    shell(R, lambda j: tuple(v*(.66 if j % 3 == 0 else 1.0+.14*(j % 3 == 2)) for v in ramp(['#c8584e', '#e47e5c', '#f4a274'], tone[min(n-1, j//3)])), False); shell(R-.10, lambda j: ramp(['#7c3444', '#4c1c34'], j/K_), True)
    edge_ = lambda p, r_, dq=0: V((math.sin(p)*r_, -math.cos(p)*math.cos(LIP+dq)*r_, math.cos(p)*math.sin(LIP+dq)*r_)); ps = [-math.pi/2+i/m*math.pi for i in range(m+1)]
    L.tube([edge_(p, R-.01, -.03) for p in ps], [.03+.075*math.cos(p)**.5 for p in ps], ramp(GOLD, .55), n=8); L.tube([edge_(p, R+.02, .06) for p in ps[1:-1]], .035, lin('#6a2438'), n=6)
    for i in range(9):                                        # lashes, longer in the middle
        p = (i-4)*.27; e = edge_(p, R, -.05); o = edge_(p, 1, -.5); d = V((o.x*1.1, o.y*1.1, o.z*1.0-.30)).normalized()*(.36-.02*abs(i-4)**1.5); L.tube([e, e+d*.5+V((0, 0, -.05)), e+d+V((0, -.05, .06))], [.085, .06, .016], lin('#5a2a34'), n=6)
    return L.mesh(name)
Pn = Pile(2)                                                  # the glass, lit or dark in the game
for M_ in EYES: Pn.lathe(M_ @ ERAY @ Matrix.Translation((0, 0, .04)), [(ER+.05, 0), (ER*.75, .06), (ER*.4, .11), (0, .13)], (1, 1, 1), n=28)
for a, h_, w in ((math.pi, 13.8, .55), (1.75, 14.2, .5), (-1.75, 10.4, .5)): Pn.box(on(a, h_, .02), (w*1.5, .1, w*2.2), (1, 1, 1), b=.03, skip='b')
for a, h_, w in ((math.pi, 13.8, .55), (1.75, 14.2, .5), (-1.75, 10.4, .5)):
    for s_ in (-1, 1): T.box(on(a+s_*w*.92/radius(h_), h_, .06), (.2, .3, w*2.6), ramp(CORAL[4:], r.random()), b=.05, skip='b'); T.box(on(a, h_+s_*w*1.25, .08), (w*2.3, .34, .22), ramp(CORAL[4:], r.random()), b=.05, skip='b')
    T.box(on(a, h_, .10), (.09, .12, w*2.2), ramp(WOOD, .3), b=.02, skip='b')
Fl, Gd, Sp, Ru = room.build()                                     # the miller's room, for when the walls open so one can see the hero behind them
# the brake lever by the door
L = Pile(6); L.box(Matrix.Translation((0, 0, 1.25)), (.26, .22, 3.1), ramp(WOOD[1:], .5), b=.06); L.lathe(Matrix.Translation((0, 0, 2.75)), [(.10, 0), (.24, .08), (.27, .28), (.16, .48), (0, .54)], ramp(['#8a1830', '#e84038'], .8), n=12); L.lathe(Matrix.Translation((0, 0, 2.35)), [(.17, 0), (.21, .05), (.17, .12)], ramp(GOLD, .6), n=10)
Lb = Pr; q = on(.76, 0, 1.35).translation
for s_ in (-1, 1): Lb.box(frame(q+V((s_*.30, 0, .42)), (1, 0, 0), (0, 1, 0), (0, 0, 1)), (.26, .85, 1.15), ramp(CORAL[3:6], .5), b=.09, jit=.03)
Lb.tube([q+V((-.5, 0, .72)), q+V((.5, 0, .72))], .10, ramp(GOLD, .5), n=8); LEVER = q+V((0, 0, .72))
W = Pile(3)                                                   # the weather vane: a seed with its umbrella
W.tube([(0, 0, -.5), (0, 0, 1.6)], .06, ramp(GOLD, .5), n=6); W.lathe(Matrix.Translation((0, 0, .1)), [(0, 0), (.20, .16), (.22, .34), (0, .62)], ramp(GOLD, .8), n=10); W.box(Matrix.Translation((.2, 0, 1.25)), (2.3, .06, .10), ramp(GOLD, .6), b=.02); W.leaf((1.2, 0, 1.25), (.55, 0, 0), (0, 0, .28), '#f0a828', '#ffdc70', curl=0, fold=0)
for i in range(9): a = -1.05+i*.2625; W.tube([(-.85, 0, 1.25), V((-.85, 0, 1.25))+V((-math.cos(a)*1.0, 0, math.sin(a)*1.0))], [.03, .015], ramp(GOLD, .9), n=4); W.lathe(Matrix.Translation(V((-.85, 0, 1.25))+V((-math.cos(a)*1.0, 0, math.sin(a)*1.0-.07))), [(0, 0), (.08, .07), (0, .14)], ramp(GOLD, 1), n=6)
tip = hatp(0, 1); tip = hat(1)[0]+V((0, 0, hat(1)[2]))

# ---------------------------------------------------------------- what grows on it (vines.py)
out_ = lambda a: V((math.sin(a), -math.cos(a), 0))
def face(p): c = center(p.z); q = V((p.x-c.x, p.y-c.y, 0)).normalized(); return (q+V((0, 0, .25))).normalized()
rail = lambda a, z=8.0, o=2.44: center(6.8)+out_(a)*(radius(6.8)+o)+V((0, 0, z))
Iv = Green(12)                                                # the ivy stays when the mill wakes
def climb(a0, a1, h0, h1, o=.12, w=.12, n=12): return [on(a0+(a1-a0)*i/n+w*math.sin(i*1.35+a0*3), h0+(h1-h0)*i/n, o).translation for i in range(n+1)]
def over(a, h1=8.0): return [on(a, 5.2, .35).translation, on(a, 5.75, 1.5).translation, rail(a, 6.35, 2.62), rail(a, 7.1, 2.66), rail(a+.02, h1, 2.50)]      # out under the gallery and up to its rail
for a0, a1, R in ((-.80, -.66, .27), (.98, .60, .30), (-1.55, -1.42, .24), (1.95, 1.75, .22), (2.9, 2.7, .24), (-2.5, -2.75, .22)):
    Iv.vine(climb(a0, a1, -.5, 4.6, .16, .07, 8)+over(a1), R, face, 3 if R > .25 else 2, 1.5, (.40, .72), lambda t: .25*max(0, math.sin(t*3.1))**2, tip=.55, blooms=.09)
    for k in range(4):                                         # roots that hold on to the hill
        q = a0+(k-1.5)*.16; p = on(a0, .2, .16).translation; e = out_(q+(k-1.5)*.5); L_ = Iv.r.uniform(.9, 1.7); Q_ = curve([p+UPZ*.35, p+e*.35+UPZ*.02, p+e*L_*.7-UPZ*.10, p+e*L_-UPZ*.45], .15); Iv.tube(Q_, [R*(.62-.45*i/len(Q_)) for i in range(len(Q_))], [0]*len(Q_), [0]*len(Q_), lambda t, a: ramp(vines.BARK, .15), n=6)
for a0, a1, h1 in ((-1.42, -1.25, 13.2), (1.75, 1.45, 11.5), (2.7, 3.1, 17.0), (-2.75, -2.3, 15.5), (-.98, -1.02, 11.0), (2.2, 2.05, 14.4)): Iv.vine(climb(a0, a1, 6.9, h1, .14, .13, 10), .17, face, 2, 1.7, (.42, .78), blooms=.09)      # up the plaster
for a0, a1 in ((-1.5, -.62), (.42, 1.75)): Iv.vine([rail(a0+(a1-a0)*i/16, 7.98+.16*math.sin(i*1.7)-.05, 2.44+.10*math.cos(i*1.7)) for i in range(17)], .11, lambda p: (out_(math.atan2(p.x-center(6.8).x, -(p.y-center(6.8).y)))+V((0, 0, .4))).normalized(), 2, 1.5, (.34, .58), lambda t: .15, blooms=.14)      # along the rail
for a in (-1.33, -1.02, .86, 1.22, 1.6, 2.4, -2.1): L_ = Iv.r.uniform(1.0, 2.3); p = rail(a, 6.72, 2.55); Iv.vine([p, p+V((.05, 0, -L_*.35)), p+V((-.08, .04, -L_*.7)), p+V((.05, 0, -L_))], .055, None, 1, 1.5, (.24, .42), lambda t: t, blooms=.12)      # small ones hang from the gallery
# the ones that hold the wheel, in the wheel's own axes (x right, y inward, z along the sail that stands up). They turn with it and fall off
Co = Green(30); REST = 0
def coil(k, d0, d1, turns, R_=.40):
    a = k/8*math.tau; n = int(abs(d1-d0)/.22); al = V((math.sin(a), 0, math.cos(a))); e1 = V((math.cos(a), 0, -math.sin(a))); return [al*(d0+(d1-d0)*i/n)+e1*math.cos(i/n*turns*math.tau+k)*(R_*(1+.15*math.sin(i*.9)))+V((0, 1, 0))*(math.sin(i/n*turns*math.tau+k)*(R_+.03)-.10) for i in range(n+1)]
down = Matrix.Rotation(-REST, 3, 'Y') @ V((0, 0, -1)); print('down', down)
UPK = vines.UP.copy(); vines.UP = Matrix.Rotation(-REST, 3, 'Y') @ V((0, 0, 1))      # leaves hang down although the wheel stands turned
TIES = {5: 11.0, 4: 11.4, 6: 9.0, 3: 10.8}                    # on which sail, how far out a free rope is tied (js/land/bloom/millRopes.js)
for k, d0, d1, turns, R in ((4, 13.4, 6.4, 4, .16), (5, 13.4, 2.6, 5.5, .17), (3, 13.0, 3.0, 5, .16), (6, 12.0, 3.4, 4.5, .14), (2, 11.0, 3.6, 4, .14), (7, 9.0, 4.4, 2.5, .11), (1, 8.0, 4.6, 2, .10)): Co.vine(coil(k, d0, d1, turns, .42 if R > .13 else .34), R, None, 2, 1.25, (.36, .66), blooms=.10, tip=.45, twist=2.2)
for k, d in TIES.items(): c = coil(k, d+.35, d-.35, 3.2, .42); Co.vine(c, .15, None, 1, .2, (.3, .5), tip=.8, blooms=0)      # the knots
Co.vine([V((math.sin(q)*1.42, -.30-.22*math.sin(q*3), math.cos(q)*1.42)) for q in [i/26*math.tau*1.4 for i in range(27)]], .17, None, 2, 1.6, (.38, .66), blooms=.2)
vines.UP = UPK
ANCHOR = {5: (-.62, 7.95), 4: (.75, 7.95), 6: (-1.75, 7.95), 3: (1.35, 7.95)}      # and where on the gallery's rail
for k, (a, z) in ANCHOR.items():                               # wound around the rail there
    Q_ = []
    for i in range(37): q = i/36*math.tau*3.5; b = a+(i/36-.5)*.16; Q_.append(rail(b, z+math.sin(q)*.20, 2.42+math.cos(q)*.20))
    Iv.vine(Q_, .12, face, 1, .35, (.34, .5), tip=.8, blooms=0)

import json
objs = {n: p.mesh(n) for n, p in dict(Floor=Fl, Goods=Gd, Spur=Sp, Runner=Ru, Base=B, Props=Pr, Tower=T, Hub=G, Frame=Fm, Lever=L, Vane=W, Panes=Pn).items()}
for g_, n in ((Iv, 'Vines'), (Co, 'Coils')): objs[n], objs[n+'Stem'] = g_.mesh(n)
objs['LidL'] = lid('LidL'); objs['LidR'] = lid('LidR'); objs['Sail'] = S.mesh('Sail')
# extra corners' data for the game
def attr(o, name, vals, dim):
    a = o.data.attributes.new(name, 'FLOAT_VECTOR' if dim == 3 else 'FLOAT', 'POINT'); a.data.foreach_set('vector' if dim == 3 else 'value', [x for v in vals for x in v] if dim == 3 else vals)
attr(objs['Sail'], '_furl', [(p.x, p.z, -p.y) for p in furl], 3)                                      # already in the game's axes (y up)
g = lambda p: [round(p.x, 3), round(p.z, 3), round(-p.y, 3)]
info = dict(hub=g(HUB), tilt=TILT, sails=8, long=LONG, lever=g(LEVER), vane=g(tip), bare=Z0, wide=[WL, WR], glass=ER, eyes=[dict(at=g(M.translation), yaw=round(EYAW*(i*2-1), 3), lean=EDOWN) for i, M in enumerate(EYES)],
            ropes=[dict(a=g(rail(a, z)), k=k, d=TIES[k]) for k, (a, z) in ANCHOR.items()], spur=g(V(room.SPUR)), runner=g(V(room.RUN)), stove=g(V(room.STOVE)), cut=room.CUT)
for n, o in objs.items(): print(n, tris(o))
print(info); OUT = os.environ.get('MILL_OUT', '/home/claude/work/mill'); os.makedirs(OUT, exist_ok=True); json.dump(info, open(OUT+'/mill.json', 'w'))
bpy.ops.wm.save_as_mainfile(filepath=OUT+'/mill_raw.blend')
