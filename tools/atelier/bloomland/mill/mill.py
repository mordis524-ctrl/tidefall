# THE WINDMILL ON MILLSTONE HILL. python3 mill.py [--quick] : builds it in Blender, paints it, writes assets/models/blender/bloomland/mill.glb
# Meters, z up, the front looks along -Y (south, toward the camera). Parts by name: Base (never fades), Tower, Frame and Sail (one of eight, the
# game sets eight around the hub), Hub, LidL LidR (the shutters over the two round windows), Panes, Vines, Lever, Vane.
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shapes import *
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
        half = .27 if h < 2.35 else .27*math.sqrt(max(0, 1-((h-2.1)/1.65)**2)) if h < 3.4 else 0          # the doorway stays free
        if not (half and abs(q) < half+w*.36):
            k = r.random(); pal = CORAL[2:5] if k < .62 else CORAL[4:7] if k < .87 else CORAL[0:3]; c = ramp(pal, r.random()); c = mix(c, lin('#a8476a'), .42*max(0, 1-h/2.0))
            out = r.uniform(-.02, .13)+(.05 if row % 5 == 0 else 0); B.box(on(m, h+hh/2, out-.2) @ Matrix.Rotation(r.uniform(-.025, .025), 4, 'Y'), (w*R*1.0-.07, .62, hh-.07), c, b=.10, jit=.035, skip='b')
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
# millstones: one leans, one lies, one is half sunk in the grass
def stone(M, R=1.25, t=.42):
    B.lathe(M, [(.26, -t/2), (R*.93, -t/2), (R, -t/2+.09), (R, t/2-.09), (R*.93, t/2), (.26, t/2)], lambda q, a: mix(lin('#c8a0a8'), lin('#fff0e0'), .55+.45*math.sin(a*40)*(q > .7)), n=26)
    B.lathe(M, [(.26, t/2), (.26, -t/2)], lin('#6a3450'), n=12)
    for i in range(9): B.box(M @ rz(i/9*math.tau) @ Matrix.Translation((R*.60, 0, t/2+.005)) @ rz(.35), (R*.62, .075, .02), lin('#8a6478'), b=.008, skip='d')
stone(on(-.78, 1.10, .50) @ Matrix.Rotation(math.pi/2-.30, 4, 'X')); stone(on(-1.13, .92, .75) @ Matrix.Rotation(math.pi/2-.42, 4, 'X') @ rz(.4), 1.05, .36); stone(frame(on(.98, 0, 1.75).translation+V((0, 0, .12)), (1, 0, .06), (0, 1, .05), (-.06, -.05, 1)), 1.2, .44)
# sacks beside the door, and a barrel
for a, o, s_ in ((.50, .62, 1), (.64, .95, .86), (.60, .35, .8)):
    M = on(a, 0, o); M = frame(M.translation+V((0, 0, .02 if s_ != .8 else .75)), (s_, 0, 0), (0, s_*.86, 0), (0, 0, s_)) @ rz(a*5)
    B.lathe(M, [(0, -.05), (.42, 0), (.54, .25), (.52, .6), (.36, .88), (.13, .98), (.20, 1.12), (.10, 1.14)], lambda q, a: mix(lin('#c89464'), lin('#fff0cc'), q*.9+.12*math.sin(a*25)), n=14, wob=.05); B.lathe(M, [(.15, .94), (.19, .97), (.15, 1.01)], lin('#a03050'), n=10)
# boulders at the foot, so it grows out of the hill
for i in range(22):
    a = i/22*math.tau+r.uniform(-.1, .1); q = (a+math.pi) % math.tau-math.pi
    if abs(q) < .55: continue
    s_ = r.uniform(.5, 1.05); p = on(a, 0, .25+.3*r.random()).translation; B.box(frame(p+V((0, 0, s_*.22)), (1, 0, 0), (0, 1, 0), (0, 0, 1)) @ rz(r.random()*6) @ Matrix.Rotation(r.uniform(-.3, .3), 4, 'X'), (s_*1.5, s_*1.1, s_*1.0), ramp(CORAL[0:5], .2+.6*r.random()), b=.24*s_, jit=.10*s_, skip='d')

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
    if i in (0, 7): beam(a, 6.7, a, 13.0, .36, .34, WOOD, .05); beam(a*.93, 15.95, a*.93, TOP, .36, .34, WOOD, .05)      # the windows stay free
    else: beam(a, 6.7, a, TOP, .36, .34, WOOD, .05)
for h_ in H3:
    for i in range(8): beam(P8[i]-math.tau/8, h_, P8[i], h_, .40 if h_ != 12 else .34, .36, WOOD, .07, n=3)
for i in (2, 3, 4, 5): s_ = 1 if i % 2 else -1; m = P8[i]-math.tau/16; beam(m-s_*.34, 7.2, m+s_*.34, 11.8, .24, .26, WOOD[:3], .0, n=3)
# painted flowers in the panels, faded
def flower(a, h_, R, pal, stem=2.0):
    M = on(a, h_, .045)
    T.tube([(M @ V((0, 0, -.90*R))), (M @ V((.10, 0, -stem*.5))), (on(a, h_-stem, .045).translation)], .06, lin('#5a9a58'), n=4, squash=.5)
    for s_ in (-1, 1): b = on(a, h_-stem*.72, .05); q = b.to_3x3(); T.leaf(b.translation, q @ V((s_*.85*R, -.02, .55*R)), q @ V((-.17*s_*R, 0, .24*R)), '#4a8a50', '#94c468', curl=.02, fold=0)
    for k in range(9): q = k/9*math.tau; m = M.to_3x3(); T.leaf(M.translation, m @ V((math.sin(q)*R, -.02, math.cos(q)*R)), m @ V((math.cos(q)*R*.27, 0, -math.sin(q)*R*.27)), pal[0], pal[1], curl=.02, fold=0)
    T.lathe(M @ Matrix.Rotation(math.pi/2, 4, 'X'), [(.30*R, 0), (.26*R, .05), (0, .09)], ramp(GOLD, .75), n=24)
for i, a in enumerate([k/8*math.tau for k in range(8)]): flower(a, 10.0 if i else 10.1, 1.0 if i % 2 == 0 else .82, [('#c84060', '#f0a090'), ('#5a78c8', '#a8c4f0'), ('#d8783c', '#f8cc88')][i % 3], 2.3)
for i in (1, 2, 4, 5, 7):  flower(i/8*math.tau, 15.6, .72, [('#5a78c8', '#a8c4f0'), ('#d8783c', '#f8cc88'), ('#c84060', '#f0a090')][i % 3], 2.4)
# places where the plaster came off
for a, h_, n in ((1.3, 12.9, 13), (-1.9, 8.4, 12), (-.30, 16.9, 9), (2.6, 16.4, 12), (2.0, 9.0, 11)):
    for i in range(n):
        row = i//3; col_ = i % 3; T.box(on(a+(col_-1+(row % 2)*.45)*.62/radius(h_)+r.uniform(-.01, .01), h_+row*.32, .0), (.56, .16, .27), ramp(CORAL[1:5], r.random()), b=.05, jit=.02, skip='b')
# the two round windows: frames
EYE = [(-.50, 14.45), (.50, 14.45)]; ER = 1.12
for a, h_ in EYE:
    M = on(a, h_, .0) @ Matrix.Rotation(math.pi/2, 4, 'X')
    for k in range(16): q = k/16*math.tau; T.box(M @ rz(q) @ Matrix.Translation((ER+.15, 0, .08)), (.36, .47, .46), ramp(CORAL[4:], .2+.8*r.random()), b=.07, jit=.02, skip='d')
    for q in (0, math.pi/2): T.box(M @ rz(q) @ Matrix.Translation((0, 0, .26)), (ER*2.06, .055, .10), ramp(WOOD, .3), b=.02, skip='d')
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
T.tube([hatp(1.05, .04, .02), on(1.06, 17, .22).translation, on(1.02, 12, .30).translation, on(.92, 8.4, 1.7).translation, on(.84, 7.0, 2.62).translation, on(.75, 4, 1.9).translation, on(.76, 2.6, 1.6).translation, (LEVER_+V((0, 0, .95)))], .06, lin('#e0c088'), n=5, caps=False)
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
LONG = 15.2; Fm = Pile(9); r = Fm.r
def edge(t): z = 2.6+(LONG-.35-2.6)*t; k = math.sin(math.pi*min(1, t*.93+.035)**1.35); return z, k                     # how wide the petal is at t
WL, WR = 1.55, 3.55
bend = lambda x, z: -.10*abs(x)-.012*x*z*.35                                                         # it is a little twisted, like a real sail
Fm.tube([(0, .02*math.sin(z*.9), z) for z in [.6+i*(LONG-.6)/10 for i in range(11)]], [.27-.017*i for i in range(11)], lambda t, a: ramp(WOOD, .30+.5*t+.12*math.sin(t*40)), n=7)
for s_, W in ((-1, WL), (1, WR)):
    P = [(0, 0, 2.55)]
    for i in range(1, 20): z, k = edge(i/20); P.append((s_*W*k, bend(s_*W*k, z), z))
    P.append((0, 0, LONG-.2)); Fm.tube(P, .085, lambda t, a: ramp(WOOD[1:], .5+.4*math.sin(t*23)), n=5)
for i in range(1, 11):
    z, k = edge(i/11); j = r.uniform(-.06, .06); a = V((-WL*k-.05, bend(WL*k, z)+.02, z+j)); b = V((WR*k+.05, bend(WR*k, z)+.02, z-j))
    Fm.tube([a, (0, .10, z), b], .062, lambda t, a: ramp(WOOD[1:], .35+.5*r.random()*0+.2), n=5)
for x in (.33, .66): Fm.tube([(WR*x*edge(i/10)[1], bend(WR*x*edge(i/10)[1], edge(i/10)[0])+.05, edge(i/10)[0]) for i in range(1, 10)], .045, ramp(WOOD[1:], .4), n=4)
Fm.lathe(frame((0, 0, LONG-.1), (1, 0, 0), (0, 1, 0), (0, 0, 1)), [(.13, 0), (.19, .10), (.13, .30), (0, .42)], ramp(GOLD, .6), n=8)
for j in range(7):                                             # ropes that tie the roll to the spar
    z, k = edge(.02+.96*(j+.5)/7); R_ = .29*.45*(.55+.6*k)*1.15+.05
    for dz in (-.05, .05): Fm.tube([(math.cos(q)*R_+.03, math.sin(q)*R_-.22, z+dz+.03*math.sin(q*2)) for q in [i/12*math.tau for i in range(13)]], .035, ramp(GOLD, .75), n=5)
# its cloth: a grid. `open` is the petal, `furl` the roll it sleeps in, tied to the spar
S = Pile(4); NU, NV = 28, 60; furl = []; ST = ['#d4541c', '#ee8c1c', '#ffb428', '#ffcc44', '#ffe08a']
def cloth(u, v):
    z, k = edge(.02+.96*v); x = (-WL+(WL+WR)*u)*k*.985; w = u*(1-u)*4; y = bend(x, z)-.10-.55*w*k*(.75+.25*math.sin(v*9)); return V((x, y, z+.10*math.sin(u*math.pi*2)*k))
def rolled(u, v):
    z, k = edge(.02+.96*v); q = (u-.5)*math.tau*2.1; bunch = .5+.5*abs(math.cos(v*math.pi*7)); R = (.12+.17*abs(u-.5)*2)*(.45+.75*bunch)*(.55+.6*k); return V((math.cos(q)*R*1.15+.05, math.sin(q)*R-.24, z))
PATCH = [(.62, .52, .10, .035, '#e8703c'), (.28, .74, .075, .028, '#e89a3c'), (.70, .30, .07, .024, '#c84a5a')]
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
def lid(name, a, h_):
    L = Pile(7); R = ER+.13; n = 8; m = 28; q0, q1 = -math.pi/2*.99, math.pi/2*.86
    def shell(r_, dep, col, flip):
        pts = []; F = []; C = []; K_ = n*3
        for j in range(K_+1):
            q = q0+(q1-q0)*j/K_; groove = .035*(1 if j % 3 else 0) if not flip else 0
            for i in range(m+1): p = -math.pi/2+i/m*math.pi; rr = r_+groove; pts.append(V((math.sin(p)*rr, -math.cos(p)*math.cos(q)*rr*dep, math.cos(p)*math.sin(q)*rr)))
        for j in range(K_):
            for i in range(m):
                k = j*(m+1)+i; f = (k, k+1, k+m+2, k+m+1); F.append(f[::-1] if flip else f); c = col(j, i); C.append([c]*4)
        L.add(pts, F, C)
    tone = [L.r.uniform(.25, .75) for _ in range(n)]
    shell(R, .72, lambda j, i: tuple(v*(.62 if j % 3 == 0 else 1.0+.18*(j % 3 == 2)) for v in ramp(BLUE, tone[min(n-1, j//3)])), False); shell(R-.10, .72, lambda j, i: ramp(['#28305c', '#3c4c88'], j/24), True)
    for q in (q0, q1):                                        # its lip: a round wooden bow along both edges
        P = [V((math.sin(p)*(R-.03), -math.cos(p)*math.cos(q)*(R-.03)*.72, math.cos(p)*math.sin(q)*(R-.03))) for p in [-math.pi/2+i/m*math.pi for i in range(m+1)]]; L.tube(P, .085, lambda t, a: ramp(GOLD if q == q0 else WOOD, .55), n=7)
    for s_ in (-1, 1): L.lathe(frame((s_*(R+.02), 0, 0), (0, 0, 1), (0, 1, 0), (s_, 0, 0)), [(.21, -.08), (.21, .08), (.10, .16), (0, .18)], ramp(GOLD, .6), n=14)
    return L.mesh(name)
Pn = Pile(2)                                                  # the glass, lit or dark in the game
for a, h_ in EYE: Pn.lathe(on(a, h_, .13) @ Matrix.Rotation(math.pi/2, 4, 'X'), [(ER+.05, 0), (ER*.75, .06), (ER*.4, .11), (0, .13)], (1, 1, 1), n=28)
for a, h_, w in ((math.pi, 13.8, .55), (1.75, 14.2, .5), (-1.75, 10.4, .5)): Pn.box(on(a, h_, .02), (w*1.5, .1, w*2.2), (1, 1, 1), b=.03, skip='b')
for a, h_, w in ((math.pi, 13.8, .55), (1.75, 14.2, .5), (-1.75, 10.4, .5)):
    for s_ in (-1, 1): T.box(on(a+s_*w*.92/radius(h_), h_, .06), (.2, .3, w*2.6), ramp(CORAL[4:], r.random()), b=.05, skip='b'); T.box(on(a, h_+s_*w*1.25, .08), (w*2.3, .34, .22), ramp(CORAL[4:], r.random()), b=.05, skip='b')
    T.box(on(a, h_, .10), (.09, .12, w*2.2), ramp(WOOD, .3), b=.02, skip='b')
# the room inside, for when the walls open so one can see the hero behind them
Fl = Pile(15)
Fl.lathe(Matrix(), [(5.40, .0), (5.40, .98), (4.36, .98), (4.36, .62)], lambda t, a: ramp(CORAL[:3], .3), n=36)
for row, (R_, w_, n_) in enumerate(((5.12, .62, 34), (4.56, .52, 30))):      # where it is cut open: two rings of bricks with a light upper edge
    for i in range(n_): a = (i+.5*row)/n_*math.tau; Fl.box(frame((math.sin(a)*R_, -math.cos(a)*R_, .98), (math.cos(a), math.sin(a), 0), (math.sin(a), -math.cos(a), 0), (0, 0, 1)), (R_*math.tau/n_*.93, w_, .36+Fl.r.uniform(-.05, .05)), mix(ramp(CORAL[1:7], Fl.r.random()), lin('#fff0d4'), .12), b=.06, jit=.02, skip='d')
Fl.lathe(frame((1.6, 1.4, .62), (1, 0, 0), (0, 1, 0), (0, 0, 1)), [(1.55, 0), (1.55, .30), (.30, .30), (.30, .62), (0, .62)], lambda t, a: ramp(WOOD[1:], .45+.3*math.sin(a*40)), n=28)      # the great cogwheel on the floor
for i in range(16): a = i/16*math.tau; Fl.box(frame((1.6+math.sin(a)*1.62, 1.4-math.cos(a)*1.62, .78), (math.cos(a), math.sin(a), 0), (math.sin(a), -math.cos(a), 0), (0, 0, 1)), (.30, .34, .24), ramp(GOLD, .45), b=.05)
for i in range(5): Fl.box(frame((-2.9+.05*i, 2.0-.52*i, .70+.14*i), (1, 0, 0), (0, 1, 0), (0, 0, 1)), (1.5, .5, .28), ramp(WOOD[1:], .4+.1*i), b=.04)      # stairs

for i in range(13): x = (i-6)*.68; w = math.sqrt(max(.1, 4.4**2-x*x)); Fl.box(frame((x, 0, .55), (1, 0, 0), (0, 1, 0), (0, 0, 1)), (.65, 2*w, .2), ramp(WOOD[2:], Fl.r.random()), b=.03, skip='d')
for a, d_, s_ in ((.6, 3.3, 1.0), (.95, 3.4, .85), (.75, 2.6, .8), (3.6, 3.4, 1.0), (3.9, 3.2, .8)):
    M = frame((math.cos(a)*d_, math.sin(a)*d_, .62), (s_, 0, 0), (0, s_, 0), (0, 0, s_*.55)); Fl.lathe(M, [(0, -.05), (.42, 0), (.54, .25), (.52, .6), (.36, .84), (.12, .92)], lambda q, a: mix(lin('#c89464'), lin('#fff0cc'), q*.9+.12*math.sin(a*25)), n=14, wob=.05)
def gear(x, y, z, R_, n_, c):
    M = frame((x, y, z), (1, 0, 0), (0, 1, 0), (0, 0, 1)); Fl.lathe(M, [(.12, -.1), (R_, -.1), (R_, .1), (.12, .1)], ramp(c, .5), n=n_)
    for k in range(n_): Fl.box(M @ rz(k/n_*math.tau) @ Matrix.Translation((R_+.09, 0, 0)), (.24, R_*3.0/n_, .20), ramp(c, .7), b=.03)
    for k in range(4): Fl.box(M @ rz(k/4*math.tau+.3) @ Matrix.Translation((R_*.52, 0, .10)), (R_*.8, .12, .06), ramp(c, .25), b=.02, skip='d')
gear(-2.7, -1.6, .80, .95, 14, WOOD); gear(-3.35, .15, .80, .55, 9, GOLD); Fl.box(frame((2.7, -2.3, .85), (.8, .6, 0), (-.6, .8, 0), (0, 0, 1)), (1.1, .9, .55), ramp(WOOD[1:], .6), b=.06)
KEEP_B, B = B, Fl; stone(frame((0, .3, .92), (1, 0, 0), (0, 1, 0), (0, 0, 1)), 1.9, .5); B = KEEP_B
# the brake lever by the door
L = Pile(6); L.box(Matrix.Translation((0, 0, 1.25)), (.26, .22, 3.1), ramp(WOOD[1:], .5), b=.06); L.lathe(Matrix.Translation((0, 0, 2.75)), [(.10, 0), (.24, .08), (.27, .28), (.16, .48), (0, .54)], ramp(['#8a1830', '#e84038'], .8), n=12); L.lathe(Matrix.Translation((0, 0, 2.35)), [(.17, 0), (.21, .05), (.17, .12)], ramp(GOLD, .6), n=10)
Lb = B; q = on(.76, 0, 1.35).translation
for s_ in (-1, 1): Lb.box(frame(q+V((s_*.30, 0, .42)), (1, 0, 0), (0, 1, 0), (0, 0, 1)), (.26, .85, 1.15), ramp(CORAL[3:6], .5), b=.09, jit=.03)
Lb.tube([q+V((-.5, 0, .72)), q+V((.5, 0, .72))], .10, ramp(GOLD, .5), n=8); LEVER = q+V((0, 0, .72))
W = Pile(3)                                                   # the weather vane: a seed with its umbrella
W.tube([(0, 0, -.5), (0, 0, 1.6)], .06, ramp(GOLD, .5), n=6); W.lathe(Matrix.Translation((0, 0, .1)), [(0, 0), (.20, .16), (.22, .34), (0, .62)], ramp(GOLD, .8), n=10); W.box(Matrix.Translation((.2, 0, 1.25)), (2.3, .06, .10), ramp(GOLD, .6), b=.02); W.leaf((1.2, 0, 1.25), (.55, 0, 0), (0, 0, .28), '#f0a828', '#ffdc70', curl=0, fold=0)
for i in range(9): a = -1.05+i*.2625; W.tube([(-.85, 0, 1.25), V((-.85, 0, 1.25))+V((-math.cos(a)*1.0, 0, math.sin(a)*1.0))], [.03, .015], ramp(GOLD, .9), n=4); W.lathe(Matrix.Translation(V((-.85, 0, 1.25))+V((-math.cos(a)*1.0, 0, math.sin(a)*1.0-.07))), [(0, 0), (.08, .07), (0, .14)], ramp(GOLD, 1), n=6)
tip = hatp(0, 1); tip = hat(1)[0]+V((0, 0, hat(1)[2]))

# ---------------------------------------------------------------- the vines that hold it (color only; how far along the vine = second UV)
Vn = Pile(12); r = Vn.r; along = []
def smooth(P, k_=5):
    P = [V(p) for p in P]; Q = []
    for i in range(len(P)-1):
        p0, p1, p2, p3 = P[max(0, i-1)], P[i], P[i+1], P[min(len(P)-1, i+2)]
        for k in range(k_): t = k/k_; Q.append(.5*((2*p1)+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t**3))
    return Q+[P[-1]]
def vine(P, R, seed, leaves=1.0, wind=.30, roots=True):
    Q = smooth(P, 3 if len(P) < 24 else 2 if len(P) < 44 else 1); m = len(Q); T0 = [(Q[min(i+1, m-1)]-Q[max(0, i-1)]).normalized() for i in range(m)]; x = T0[0].cross(V((0, 1, 0))).normalized(); ax = []
    for t in T0: x = (x-t*x.dot(t)).normalized(); ax.append((x.copy(), t.cross(x)))
    for s_, thick in ((0, 1), (2.6, .55)):
        w = [Q[i]+(ax[i][0]*math.cos(s_+i*.40)+ax[i][1]*math.sin(s_+i*.40))*wind*(1-.5*i/m) for i in range(m)]; k_ = 6 if s_ == 0 else 4
        Vn.tube(w, [R*thick*(1-.66*i/(m-1))*(1+.10*math.sin(i*1.9+seed)) for i in range(m)], lambda t, a: mix(ramp(['#6a4238', '#7a5a3c', '#5c7a38', '#6f9c42'], .05+.95*t), lin('#3e2a34'), .55*max(0, math.sin(a*6.28*3+t*40))**2), n=k_); along.extend([i//k_/(m-1) for i in range(m*k_)])
        for i in range(2, m-1, 5):                              # thorns
            o = len(Vn.v); d = (ax[i][0]*math.cos(i*2.1)+ax[i][1]*math.sin(i*2.1)); b = w[i]+d*R*thick*.7; Vn.leaf(b, d*R*1.5+T0[i]*R*.8, T0[i]*R*.55, '#8a5a40', '#e0b070', curl=.1, rows=2, fold=.5); along.extend([i/(m-1)]*(len(Vn.v)-o))
    if roots:
        for k in range(5):
            q = k/5*6.28+seed; L_ = r.uniform(1.1, 2.1); d = V((math.cos(q), math.sin(q), 0)); e = V((-d.y, d.x, 0))*r.uniform(-.5, .5); P_ = smooth([Q[0]+V((0, 0, .9)), Q[0]+d*L_*.35+V((0, 0, .42)), Q[0]+d*L_*.7+e*.6+V((0, 0, .16)), Q[0]+d*L_+e+V((0, 0, -.25))], 3); o = len(Vn.v)
            Vn.tube(P_, [R*(1.05-.80*i/(len(P_)-1)) for i in range(len(P_))], lambda t, a: mix(lin('#7a4e40'), lin('#4a3038'), .5*max(0, math.sin(a*18))), n=5); along.extend([0]*(len(Vn.v)-o))
    i = 1.0
    while i < m-1:                                              # leaves sit in clumps: one big, some small
        j = int(i); i += r.uniform(.8, 1.5)/leaves; a0 = r.random()*6.28
        for n_ in range(r.choice([2, 3, 4])):
            a = a0+r.uniform(-.9, .9); out = (ax[j][0]*math.cos(a)+ax[j][1]*math.sin(a)); L_ = (r.uniform(.75, 1.0) if n_ == 0 else r.uniform(.36, .62)); d = (out+V((0, -.30, r.uniform(-.75, .15)))).normalized()*L_; w_ = d.cross(V((0, -.5, 1))).normalized()*L_*.40; b = Q[j]+out*wind*.8+T0[j]*r.uniform(-.25, .25); o = len(Vn.v); k = r.random()
            Vn.leaf(b, d, w_, ['#1f7044', '#2c8448'][k > .5], ['#5cb044', '#86c84c', '#b4dc58'][int(k*2.99)], curl=-.42, rows=3 if n_ == 0 else 2, fold=.30); along.extend([j/(m-1)]*(len(Vn.v)-o))
        if r.random() < .16:
            c_ = Q[j]+V((r.uniform(-.2, .2), -.40, .15)); up_ = V((r.uniform(-.3, .3), -1, .35)).normalized(); xx = up_.cross(V((0, 0, 1))).normalized(); yy = xx.cross(up_)
            for ring_, (nn, sz, bend_) in enumerate(((7, .42, .25), (5, .24, .55))):
                for k in range(nn): q = k/nn*6.28+ring_*.5; e = xx*math.cos(q)+yy*math.sin(q); f = xx*-math.sin(q)+yy*math.cos(q); o = len(Vn.v); Vn.leaf(c_+up_*.03, (e+up_*bend_).normalized()*sz, f*sz*.34, '#ff8cb0' if ring_ == 0 else '#ffd860', '#ffffff' if ring_ == 0 else '#fff4c0', curl=-.12, rows=2, fold=.12); along.extend([j/(m-1)]*(len(Vn.v)-o))
def climb(a0, turn, h1, out=.18, R=.26, h0=-.4): return [on(a0+turn*t+.12*math.sin(t*9), h0+(h1-h0)*t, out+(2.5*math.exp(-((h0+(h1-h0)*t-6.9)/.9)**2))) .translation for t in [i/11 for i in range(12)]]
vine(climb(2.5, .7, 18.0), .26, 3, .40); vine(climb(-2.5, -.6, 16.0), .26, 4, .40)
# three that reach up into the wheel and tie it down (the wheel sleeps with a sail pointing down)
def spoke(k, d, y=-.35): a = (k+.5)/8*math.tau; p = V((math.sin(a)*d, y, math.cos(a)*d)); return HUB+Matrix.Rotation(-TILT, 3, 'X') @ p
TI = Matrix.Rotation(-TILT, 3, 'X')
def coil(k, d0, d1, turns, R_=.42, n=None):                    # wound around sail k from d0 to d1 meters
    a = (k+.5)/8*math.tau; n = n or int(abs(d1-d0)/.42); al = V((math.sin(a), 0, math.cos(a))); e1 = V((math.cos(a), 0, -math.sin(a))); return [HUB+TI @ (al*(d0+(d1-d0)*i/n)+e1*math.cos(i/n*turns*6.28)*R_+V((0, 1, 0))*(math.sin(i/n*turns*6.28)*R_-.12)) for i in range(n+1)]
# four thick ones: out of the hill, up the wall, over the rail of the gallery, then pulled tight to a lower sail and wound around it to the middle of the wheel
for k, a0, a1, d0, d1 in ((4, -.62, -.42, 12.2, 3.2), (3, .66, .46, 12.0, 3.6), (5, -1.25, -1.30, 9.6, 4.2), (2, 1.30, 1.34, 9.8, 4.0)):
    up_ = [on(a0+(a1-a0)*t+.06*math.sin(t*8+k), -.5+8.0*t, .30+(2.25*ease(.70, .93, t))).translation for t in [i/9 for i in range(10)]]; C_ = coil(k, d0, d1, 4 if k in (3, 4) else 2.5); top_ = on(a1, 8.25, 2.45).translation; vine(up_+[top_, *[top_+(C_[0]-top_)*t+V((.62*math.sin(t*8.2+k*2.1)*math.sin(math.pi*t), (.40*math.cos(t*8.2+k*2.1)-.45)*math.sin(math.pi*t), -.55*math.sin(math.pi*t))) for t in [i/16 for i in range(1, 16)]]]+C_, .30, k, .95, .20)
for k, d0, d1 in ((4, 14.2, 11.5), (5, 13.0, 9.0), (2, 13.2, 9.2), (1, 9.0, 4.0), (6, 9.5, 4.5)): vine(coil(k, d0, d1, 1.8, .36), .13, k+20, 1.0, .10, False)
# and one that has taken the middle of the wheel
vine([HUB+TI @ V((math.sin(q)*1.45, -.35-.25*math.sin(q*3), math.cos(q)*1.45)) for q in [i/22*6.28*1.35 for i in range(23)]], .20, 41, 1.1, .12, False)

import json
objs = {n: p.mesh(n) for n, p in dict(Floor=Fl, Base=B, Tower=T, Hub=G, Frame=Fm, Lever=L, Vane=W, Panes=Pn, Vines=Vn).items()}
objs['LidL'] = lid('LidL', *EYE[0]); objs['LidR'] = lid('LidR', *EYE[1]); objs['Sail'] = S.mesh('Sail')
# extra corners' data for the game
def attr(o, name, vals, dim):
    a = o.data.attributes.new(name, 'FLOAT_VECTOR' if dim == 3 else 'FLOAT', 'POINT'); a.data.foreach_set('vector' if dim == 3 else 'value', [x for v in vals for x in v] if dim == 3 else vals)
attr(objs['Sail'], '_furl', [(p.x, p.z, -p.y) for p in furl], 3)                                      # already in the game's axes (y up)
uv = objs['Vines'].data.uv_layers.new(name='along')
for l in objs['Vines'].data.loops: uv.data[l.index].uv = (along[l.vertex_index], 0)
eyes = [on(a, h_, .10) for a, h_ in EYE]; g = lambda p: [round(p.x, 3), round(p.z, 3), round(-p.y, 3)]
info = dict(hub=g(HUB), tilt=TILT, sails=8, long=LONG, lever=g(LEVER), vane=g(tip), eyes=[dict(at=g(M.translation), yaw=round(a, 3), lean=round(math.asin((M.to_3x3() @ V((0, 0, 1))).dot(V((math.sin(a), -math.cos(a), 0)))), 3)) for M, (a, _) in zip(eyes, EYE)])
for n, o in objs.items(): print(n, tris(o))
print(info); OUT = os.environ.get('MILL_OUT', '/home/claude/work/mill'); os.makedirs(OUT, exist_ok=True); json.dump(info, open(OUT+'/mill.json', 'w'))
bpy.ops.wm.save_as_mainfile(filepath=OUT+'/mill_raw.blend')
