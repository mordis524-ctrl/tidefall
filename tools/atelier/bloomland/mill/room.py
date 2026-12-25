# The miller's room on the ground floor. One sees it only when the hero stands behind the mill and the game cuts the walls open at CUT meters.
# x right, y to the back (the hero's side, the top of the picture), z up. The camera looks down into it from the front, so the living half
# (bed, table, stove, shelf) lies at the back where it is always in the picture, and the machine stands in front of it.
from shapes import *
from vines import blade
CORAL = ['#a8476a', '#d8685c', '#f0866a', '#f8a078', '#ffc090', '#ffe0b8', '#fff0d2']; WOOD = ['#5a2c3c', '#8a4a40', '#b8704a', '#dc9c5c', '#f0bc7c']; GOLD = ['#b8641c', '#f0a828', '#ffdc70']; BLUE = ['#2c4aa0', '#4a78e0', '#86b4ff']; IRON = ['#241c34', '#3c3450', '#625878']; STONE = ['#a08898', '#d8c4c4', '#fff4e4']; CREAM = ['#e8c8ac', '#f6e2c4', '#fff4dc']
CUT = 1.12; F0 = .22; RI = 4.32; RO = 5.22; X, Y, Z = V((1, 0, 0)), V((0, 1, 0)), V((0, 0, 1)); rz = lambda a: Matrix.Rotation(a, 4, 'Z'); rx = lambda a: Matrix.Rotation(a, 4, 'X'); at = lambda x, y, z=0, a=0: Matrix.Translation((x, y, z)) @ rz(a)
SPUR = (.20, -1.05, 1.42); RUN = (-1.52, -1.55, 1.02)              # where the great wheel and the turning stone have their middles
def wall(a, r=RI, z=0): return V((math.sin(a)*r, -math.cos(a)*r, z)), V((math.sin(a), -math.cos(a), 0)), V((math.cos(a), math.sin(a), 0))
def inwall(a, r, z): p, n, x = wall(a, r, z); return frame(p, -x, n, Z)                                # y looks out of the room
def cog(P, M, R, n, wood, arms=6, thick=.18, teeth=.20, hub=.26):       # an open wooden wheel with pegs, one sees through it
    prof = [(R-.24, -thick/2), (R, -thick/2), (R, thick/2), (R-.24, thick/2), (R-.24, -thick/2)]; P.lathe(M, prof, lambda t, a: ramp(wood, .35+.3*math.sin(a*37)**2+.15*t), n=max(24, n))
    for k in range(n): P.box(M @ rz(k/n*math.tau) @ at(R+teeth*.45, 0), (teeth, R*math.tau/n*.46, thick*.72), ramp(GOLD, .30+.3*P.r.random()), b=.03)
    for k in range(arms): P.box(M @ rz(k/arms*math.tau) @ at((R-.2+hub)/2, 0), (R-.2-hub+.1, .15, thick*.75), ramp(wood, .25+.4*P.r.random()), b=.03)
    P.lathe(M, [(hub, -thick*.8), (hub+.05, 0), (hub, thick*.8), (0, thick*.8)], ramp(wood, .2), n=16)
def sack(P, x, y, z, s, open_=False, tone=0):
    M = at(x, y, z, P.r.random()*6) @ Matrix.Scale(s, 4); wob = lambda q, a: mix(lin('#b88454'), lin('#fff0cc'), min(1, q*.85+.10*math.sin(a*25)+tone))
    if open_: P.lathe(M, [(0, 0), (.40, .02), (.54, .25), (.55, .55), (.48, .78), (.56, .86), (.50, .92), (.42, .84), (.40, .74)], wob, n=18, wob=.05); P.lathe(M, [(.44, .72), (.30, .84), (0, .92)], lambda t, a: ramp(open_, .4+.5*t+.1*math.sin(a*40)), n=16)
    else: P.lathe(M, [(0, 0), (.42, .02), (.56, .26), (.53, .60), (.36, .88), (.13, .98), (.22, 1.13), (.10, 1.16), (0, 1.10)], wob, n=18, wob=.05); P.lathe(M, [(.15, .94), (.19, .97), (.15, 1.01)], lin('#a03050'), n=12)
def pot(P, x, y, z, R, h, pal, n=14): P.lathe(at(x, y, z), [(0, 0), (R*.75, 0), (R, h*.35), (R*.92, h*.75), (R*.62, h*.9), (R*.70, h), (R*.5, h), (0, h*.86)], lambda t, a: ramp(pal, .25+.7*t), n=n)
def cat(P, M, fur=('#e8762c', '#ffb860'), belly='#fff0dc'):          # asleep, rolled up, nose under the tail
    n = 26; hair = lambda t, a, c0=lin(fur[1]), c1=lin('#b84c1c'): mix(c0, c1, .75*max(0, math.sin(t*44))**2*(.4+.6*max(0, math.cos(a*math.tau+1))))
    Q = [V((math.cos(a)*.25, math.sin(a)*.21, .14)) for a in [.15+i/n*4.3 for i in range(n+1)]]; P.tube([M @ q for q in Q], [.07+.13*math.sin(math.pi*min(1, .08+i/n*.95))**.6 for i in range(n+1)], hair, n=12)
    h = M @ V((.24, -.24, .20)); P.lathe(frame(h, X, Y, Z), [(0, -.16), (.13, -.12), (.18, 0), (.14, .12), (0, .16)], lambda t, a: mix(lin(fur[1]), lin('#b84c1c'), .6*(t > .6)*max(0, math.sin(a*math.tau*4))), n=16); P.lathe(frame(h+V((0, -.13, -.05)), X, Y, Z), [(0, -.07), (.07, -.05), (.085, 0), (.06, .05), (0, .06)], lin(belly), n=10); P.lathe(frame(h+V((0, -.21, -.02)), X, Y, Z), [(0, -.02), (.025, 0), (0, .02)], lin('#d84a60'), n=6)
    for s in (-1, 1):
        P.lathe(frame(h+V((.11*s, .03, .11)), X, Y, Z), [(.075, 0), (.045, .09), (0, .17)], lin(fur[0]), n=5); P.tube([h+V((s*(.04+.022*i), -.165+.004*i*i, .035-.012*math.sin(i/4*math.pi))) for i in range(5)], .010, lin('#5a2818'), n=4)      # ears, closed eyes
    T = [V((math.cos(a)*.44, math.sin(a)*.38, .07)) for a in [4.2-i/11*-1.6 for i in range(12)]]; P.tube([M @ q for q in T], [.075-.003*i for i in range(12)], lambda t, a: lin(belly) if t > .8 else hair(t, a), n=8)
def build():
    P = Pile(15); r = P.r
    # ---- the wall where it is cut: stones, a clean bright rim inside and out, plaster and posts on the inner side ----
    gap = .285; arc = (gap-math.pi/2, math.tau-gap-math.pi/2)
    P.lathe(Matrix(), [(RO, CUT-.02), (RI, CUT-.02)], lin('#b86a58'), n=72, arc=arc)
    for row, (R, w, n) in enumerate(((4.96, .46, 38), (4.62, .30, 30))):
        for i in range(n):
            a = (i+.5*row)/n*math.tau; q = (a+math.pi) % math.tau-math.pi
            if abs(q) < gap-.005+.5*w/R*0: continue
            P.box(inwall(a, R, CUT-.10), (R*math.tau/n*.94, w, .26+r.uniform(-.015, .015)), mix(ramp(CORAL[1:6], r.random()), lin('#ffd8b0'), .18), b=.035, jit=.015, skip='d')
    P.lathe(Matrix(), [(RI-.02, CUT+.04), (RI-.02, CUT-.35), (RI-.02, F0)], lambda t, a: mix(ramp(CREAM, .75+.08*math.sin(a*90)), lin('#c07c7c'), .45*max(0, t*2-1)), n=72, arc=arc)
    P.lathe(Matrix(), [(RI+.13, CUT+.04), (RI-.02, CUT+.04)], lin('#eec49c'), n=72, arc=arc); P.lathe(Matrix(), [(RI+.13, CUT-.2), (RI+.13, CUT+.04)], lin('#c89478'), n=72, arc=arc)
    for i in range(16):
        a = (i+.5)/16*math.tau; P.box(inwall(a, RI-.06, (F0+CUT+.07)/2), (.17, .16, CUT-F0+.07), ramp(WOOD, .30+.3*r.random()), b=.03, skip='b')
    for i in range(48):
        a = (i+.5)/48*math.tau; q = (a+math.pi) % math.tau-math.pi
        if abs(q) > gap: P.box(inwall(a, RI-.05, F0+.17), (RI*math.tau/48+.01, .08, .20), ramp(WOOD, .18+.2*r.random()), b=.02, skip='b')
    P.box(at(0, -4.80, F0-.09), (2.70, 1.60, .24), ramp(CORAL[4:], .4), b=.03); [P.box(at(s*1.40, -4.74, (F0+CUT)/2), (.18, 1.0, CUT-F0+.06), ramp(CORAL[4:], .6), b=.03) for s in (-1, 1)]      # the sill of the door and its two cheeks
    # ---- the floor: long planks, worn pale where one walks, dusted with flour around the stones ----
    P.lathe(Matrix(), [(0, F0-.09), (RI+.3, F0-.09)][::-1], lin('#5e3634'), n=40); n = 19; w = 2*RI/n; dust = V((RUN[0], RUN[1], 0))
    for i in range(n):
        x = -RI+w*(i+.5); L = math.sqrt(max(.05, (RI+.05)**2-min(abs(x)+w/2, RI)**2)); y = -L; base = mix(ramp(WOOD[:4], .30+.40*r.random()), lin('#7a5650'), .30)
        while y < L-.02:
            l = min(r.uniform(1.4, 2.8), L-y); l = L-y if L-y-l < .5 else l; k = max(1, int(l/.35)); c0 = mix(base, ramp(WOOD[1:4], r.random()), .25)
            pts = []; F = []; C = []; x0, x1 = x-w/2+.018, x+w/2-.018; z = F0+r.uniform(-.008, .008)
            for j in range(k+1):
                yy = y+.015+(l-.03)*j/k; pts += [V((x0, yy, z-.012)), V((x0+.035, yy, z)), V((x1-.035, yy, z)), V((x1, yy, z-.012))]
            def tone(q): d = (V((q.x, q.y, 0))-dust).length; f = .75*max(0, 1-d/1.9)*(.55+.45*math.sin(q.x*7+q.y*5)); walk = .22*max(0, 1-abs(q.x-.9)/1.0); return mix(mix(c0, lin('#ffd8a0'), walk), lin('#fff6e8'), max(0, f))
            for j in range(k):
                for u in range(3): f = (j*4+u, j*4+u+1, j*4+u+5, j*4+u+4); F.append(f); C.append([tuple(v*(.62 if (q % 4) in (0, 3) else 1) for v in tone(pts[q])) for q in f])
            P.add(pts, F, C); 
            for u in (x0+.09, x1-.09): P.lathe(at(u, y+.12, z), [(.022, 0), (.018, .012), (0, .014)], ramp(IRON, .4), n=6)
            y += l
    # ---- the rug ----
    M = at(.95, 1.72, F0+.012) @ Matrix.Diagonal((.90, .90, 1, 1)); ring = ['#e8d0b0', '#b86a62', '#d8ac68', '#b86a62', '#6a7cac', '#e8d0b0', '#c07a62', '#d8ac68', '#8c4a58']
    for k in range(9): r0, r1 = 1.32*(k+1)/9, 1.32*k/9; c = lin(ring[k]); P.lathe(M, [(r0, .030), (r0-.05, .050), ((r0+r1)/2, .056), (r1+.04, .050), (r1, .030)], lambda t, a, c=c, k=k: tuple(v*(.86+.22*abs(math.sin(a*math.pi*(6+k*6)))*(1-abs(t*2-1))) for v in c), n=max(18, 16+k*8))
    P.lathe(M, [(1.32, 0), (1.32, .045)], lin('#84485a'), n=48)
    for k in range(52): a = k/52*math.tau; P.tube([M @ V((math.cos(a)*1.30, math.sin(a)*1.30, .03)), M @ V((math.cos(a+.02)*1.46, math.sin(a+.02)*1.46, .008))], .018, lin('#ffe8c0'), n=4)
    SHELL, P = P, Pile(18); r = P.r                                # from here on: the furniture, it gets a thin ink line in the game
    # ---- the bed, along the wall at the back right, with a patchwork blanket and a cat ----
    B = at(2.98, 1.22, F0, -.32) @ Matrix.Scale(.88, 4)
    for sx in (-.52, .52):
        P.box(B @ at(sx, 0, .32), (.12, 2.1, .26), ramp(WOOD, .45), b=.035)
        for sy in (-1.03, 1.03): h = 1.06 if sy > 0 else .72; P.box(B @ at(sx, sy, h/2), (.16, .16, h), ramp(WOOD, .35), b=.04); P.lathe(B @ at(sx, sy, h), [(.07, 0), (.10, .06), (.07, .14), (0, .17)], ramp(GOLD, .7), n=10)
    for i in range(4): P.box(B @ at(-.375+.25*i, 1.03, .66), (.22, .07, .62), ramp(WOOD[1:], .3+.4*r.random()), b=.02)
    P.box(B @ at(0, -1.03, .40), (.95, .07, .42), ramp(WOOD[1:], .4), b=.03); P.box(B @ at(0, 0, .43), (.98, 1.98, .24), lin('#fff0dc'), b=.09)
    def soft(x0, x1, y0, y1, z, puff, nu, nv, col, hang=0):          # quilted cloth: every patch is a small pillow
        pts = []; F = []; C = []; U, W = nu*4, nv*4
        for j in range(W+1):
            for i in range(U+1): u, v = i/U, j/W; q = abs(math.sin(u*nu*math.pi))**.6*abs(math.sin(v*nv*math.pi))**.6; e = max(0, abs(u*2-1)-.86)/.14; pts.append(B @ V((x0+(x1-x0)*u, y0+(y1-y0)*v, z+puff*q-hang*e**1.6)))
        for j in range(W):
            for i in range(U): k = j*(U+1)+i; f = (k, k+1, k+U+2, k+U+1); F.append(f); c = col(i//4, j//4); seam = (i % 4 in (0, 3))*.12+(j % 4 in (0, 3))*.12; C.append([tuple(v*(1.04-seam) for v in c)]*4)
        P.add(pts, F, C)
    PATCH = ['#e85a60', '#ffc84c', '#4a78e0', '#fff0d2', '#f0866a', '#58ac62', '#86b4ff', '#ffa45c']; soft(-.60, .60, -.98, .42, .57, .05, 6, 7, lambda i, j: lin(PATCH[(i*3+j*5+(i*j) % 3) % 8]), .24); soft(-.58, .58, .38, .60, .60, .045, 1, 1, lambda i, j: lin('#fff8ec'), .22)
    P.lathe(B @ at(0, .78, .60) @ Matrix.Diagonal((1.45, .85, 1, 1)), [(0, -.02), (.24, 0), (.30, .08), (.20, .17), (0, .19)], lambda t, a: ramp(['#f0dcd4', '#fffaf0'], .4+.5*t), n=20, wob=.05); cat(P, B @ at(.08, -.52, .62) @ Matrix.Scale(1.25, 4))
    # ---- the table with breakfast, two stools ----
    T = at(-.72, 2.45, F0, .2)
    P.lathe(T @ at(0, 0, .74), [(0, 0), (.70, 0), (.74, .04), (.70, .09), (0, .09)], lambda t, a: ramp(WOOD[2:], .25+.4*abs(math.sin(a*19))), n=28)
    for k in range(3): a = k/3*math.tau; P.tube([T @ V((math.cos(a)*.16, math.sin(a)*.16, .74)), T @ V((math.cos(a)*.50, math.sin(a)*.50, 0))], [.055, .07], ramp(WOOD, .4), n=7)
    P.lathe(T @ at(-.22, -.12, .835) @ rz(.5) @ Matrix.Diagonal((1.6, 1, 1, 1)), [(0, 0), (.15, 0), (.17, .06), (.12, .13), (0, .155)], lambda t, a: ramp(['#a85a24', '#e89a44', '#ffd488'], .25+.6*t+.12*math.sin(a*30)), n=18)
    for k in range(3): P.box(T @ at(-.36+.13*k, -.05-.07*k, .985, .5), (.03, .16, .02), lin('#fff0cc'), b=.008)
    P.lathe(T @ at(.28, .10, .835), [(0, 0), (.20, .01), (.23, .04), (.17, .03), (0, .025)], ramp(BLUE, .8), n=20); P.box(T @ at(.28, .10, .90, .4), (.20, .15, .11), lin('#ffd048'), b=.02)
    for x, y in ((.05, -.45), (-.10, .42)): pot(P, *(T @ V((x, y, .83))), .085, .17, BLUE)
    for x, y in ((-1.72, 2.05), (.18, 3.02)): P.lathe(at(x, y, F0+.42), [(0, 0), (.25, 0), (.27, .04), (.24, .09), (0, .085)], lambda t, a: ramp(WOOD[1:], .5+.3*math.sin(a*22)), n=18); [P.tube([V((x, y, F0+.43))+V((math.cos(a)*.13, math.sin(a)*.13, 0)), V((x, y, F0))+V((math.cos(a)*.22, math.sin(a)*.22, 0))], [.035, .045], ramp(WOOD, .4), n=6) for a in (.3, 2.4, 4.5)]
    # ---- the stove at the left, a fire in it, a kettle on top, wood beside it ----
    S = at(-3.30, .95, F0, .95) @ Matrix.Scale(.86, 4)                                    # it opens to the front right
    for sx, sy in ((-.28, -.24), (.28, -.24), (-.28, .24), (.28, .24)): P.lathe(S @ at(sx, sy), [(.05, 0), (.07, .05), (.05, .16)], ramp(IRON, .3), n=8)
    P.box(S @ at(0, 0, .52), (.92, .78, .74), ramp(IRON, .45), b=.07); P.box(S @ at(0, 0, .92), (1.04, .90, .09), ramp(IRON, .75), b=.03); P.box(S @ at(0, -.395, .50), (.56, .03, .44), lin('#ff8a28'), b=.01, top=1, low=1); P.box(S @ at(0, -.41, .43), (.40, .02, .22), lin('#ffe070'), b=.01, top=1, low=1)
    for x in (-.20, 0, .20): P.box(S @ at(x, -.43, .50), (.035, .03, .46), ramp(IRON, .2), b=.01)
    P.tube([S @ V((.10, .22, .95)), S @ V((.10, .22, 1.75)), S @ V((.10, .30, 2.05))], .13, lambda t, a: ramp(IRON, .35+.5*max(0, math.cos(a*math.tau))), n=12); P.lathe(S @ at(.10, .22, 1.35), [(.13, 0), (.17, .02), (.17, .07), (.13, .09)], ramp(GOLD, .4), n=14)
    pot(P, *(S @ V((-.20, -.08, .96))), .20, .28, ['#a84030', '#e87048', '#ffb088'], 18); P.tube([S @ V((-.20+math.cos(a)*.17, -.08, 1.18+math.sin(a)*.20)) for a in [i/10*math.pi for i in range(11)]], .018, ramp(IRON, .5), n=5); P.tube([S @ V((-.36, -.08, 1.06)), S @ V((-.50, -.10, 1.20))], [.05, .03], lin('#e87048'), n=7)
    for i, (x, z) in enumerate([(-.24, 0), (0, 0), (.24, 0), (-.12, .19), (.12, .19), (0, .37)]): M = inwall(-2.52, 3.92, F0+.12+z); P.lathe(M @ at(x, 0, 0) @ rx(math.pi/2), [(0, -.30), (.105, -.30), (.115, 0), (.105, .30), (0, .30)], lambda t, a: lin('#ffdca0') if t < .3 or t > .7 else ramp(WOOD, .2+.4*abs(math.sin(a*9))), n=10)
    # ---- a low shelf at the back wall: jars, plates, three books ----
    a = 2.86; H = inwall(a, 4.0, F0)
    for z in (.06, .46, .86): P.box(H @ at(0, 0, z), (1.75, .36, .06), ramp(WOOD[1:], .5), b=.02)
    for x in (-.86, 0, .86): P.box(H @ at(x, 0, .46), (.07, .36, .86), ramp(WOOD[1:], .35), b=.02)
    for i, x in enumerate((-.70, -.45, -.22)): pot(P, *(H @ V((x, -.02, .89))), .10, .24+.04*(i % 2), [BLUE, CORAL[1:5], ['#3f8a4c', '#a8d860']][i])
    for i in range(4): P.box(H @ at(.16+.085*i, 0, 1.03, 0), (.07, .22, .28-.03*(i % 2)), lin(['#d8485c', '#3f66c8', '#ffc448', '#58ac62'][i]), b=.012)
    pot(P, *(H @ V((.66, -.02, .89))), .13, .16, ['#c8704a', '#f0a070']); 
    for i in range(7): b = H @ V((.66, -.02, 1.03)); e = i/7*6.28; blade(P, b, V((math.cos(e)*.16, math.sin(e)*.16, .20)), V((-math.cos(e), -math.sin(e), .8)), .34, '#2f8c46', '#a8dc58', rows=4, cols=2, curl=.3)
    for i in range(3): pot(P, *(H @ V((-.62+.3*i, -.04, .49))), .11, .20, [CORAL[3:], GOLD, BLUE][i])
    # ---- the machine: a post through the whole mill, the tub with its stones, a hopper, the meal running into a sack ----
    x, y, z = RUN; P.lathe(at(SPUR[0], SPUR[1], F0), [(.42, 0), (.42, .10), (.30, .16), (.22, .18)], ramp(IRON, .6), n=16)
    for k in range(10):                                            # the tub: staves and two hoops
        a = (k+.5)/10*math.tau; P.box(frame(V((x+math.cos(a)*1.02, y+math.sin(a)*1.02, F0+.40)), V((-math.sin(a), math.cos(a), 0)), V((math.cos(a), math.sin(a), 0)), Z), (.66, .12, .80), ramp(WOOD[1:], .2+.6*r.random()), b=.03, jit=.01)
    for h in (.16, .62): P.lathe(at(x, y, F0+h), [(1.05, 0), (1.10, .01), (1.10, .09), (1.05, .10)], ramp(IRON, .55), n=10, )
    P.lathe(at(x, y, F0), [(0, .60), (1.0, .60)][::-1], lambda t, a: ramp(['#fff6e4', '#f0d8b8'], .5*t+.3*abs(math.sin(a*50))), n=28)
    H = at(x-.55, y-.62, 0, .7)                                    # hopper on four legs
    pts = [H @ V(p) for p in [(-.42, -.42, 1.95), (.42, -.42, 1.95), (.42, .42, 1.95), (-.42, .42, 1.95), (-.12, -.12, 1.42), (.12, -.12, 1.42), (.12, .12, 1.42), (-.12, .12, 1.42)]]
    for k in range(4): q = (k+1) % 4; c = ramp(WOOD[1:], .35+.15*k); P.add([pts[k], pts[q], pts[q+4], pts[k+4]], [(0, 1, 2, 3)], [[c]*4]); P.add([pts[k], pts[q], pts[q+4], pts[k+4]], [(3, 2, 1, 0)], [[tuple(v*.6 for v in c)]*4]); m = (pts[k]+pts[q])/2; P.tube([pts[k], pts[q]], .045, ramp(WOOD, .5), n=6)
    for sx, sy in ((-.40, -.40), (.40, -.40), (.40, .40), (-.40, .40)): P.tube([H @ V((sx, sy, 1.95)), H @ V((sx*1.22, sy*1.22, F0))], .05, ramp(WOOD, .45), n=6)
    P.lathe(H @ at(0, 0, 1.80), [(0, .12), (.20, .06), (.36, 0)][::-1], lambda t, a: ramp(GOLD, .55+.4*abs(math.sin(a*60+t*20))), n=20)
    P.box(H @ at(-.95, .28, F0+.52) @ Matrix.Rotation(.55, 4, 'Y'), (.62, .30, .07), ramp(WOOD[2:], .5), b=.02); q = H @ V((-1.28, .30, F0)); sack(P, q.x, q.y, F0, .80, ['#f0dcc0', '#fffaf0'])
    # ---- sacks, a barrel, a crate of apples at the right ----
    for q in ((3.30, -1.10, 0, .92), (2.62, -1.42, 0, .90), (3.05, -1.90, 0, .96), (2.95, -1.42, .82, .82)): sack(P, q[0], q[1], F0+q[2], q[3], tone=.12*r.random())
    sack(P, 2.05, -2.15, F0, .86, GOLD); P.box(at(2.12, -2.10, F0+.86, .6) @ Matrix.Rotation(.5, 4, 'Y'), (.42, .07, .05), ramp(WOOD, .6), b=.015)
    M = at(2.50, -3.02, F0); P.lathe(M, [(0, .02), (.34, .02), (.43, .38), (.36, .80), (.31, .80), (.31, .74), (0, .74)], lambda t, a: ramp(WOOD[1:], .25+.5*(math.sin(a*math.tau*9) > .2)), n=20); [P.lathe(M @ at(0, 0, h), [(R, 0), (R+.03, .01), (R+.03, .07), (R, .08)], ramp(IRON, .6), n=20) for h, R in ((.16, .40), (.56, .405))]
    # ---- steps along the left wall, up to where the wall is cut ----
    for i in range(8):
        a = -1.28+.115*i; z = F0+.20*(i+1); p, n_, xx = wall(a, 3.62); P.box(frame(p+Z*(z-.05), xx, n_, Z), (.47, 1.12, .10), ramp(WOOD[1:], .30+.45*r.random()), b=.03); P.box(frame(p+Z*(z-.18)+xx*.0, xx, n_, Z), (.06, 1.0, .18), ramp(WOOD, .25), b=.01)
    for rr in (3.12, 4.14): P.tube([wall(-1.34+.115*i, rr, F0+.20*i+.02)[0] for i in range(9)], .075, ramp(WOOD, .4), n=6)
    # a broom at the wall
    p, n_, xx = wall(1.55, 4.1, F0); P.tube([p-n_*.35, p-n_*.06+Z*1.25], .03, ramp(WOOD[2:], .6), n=6); P.lathe(frame(p-n_*.36, -xx, n_, Z), [(.20, 0), (.15, .22), (.05, .36), (0, .38)], lambda t, a: ramp(GOLD, .3+.5*abs(math.sin(a*30))), n=14)
    # ---------------- what turns when the mill is awake: each around its own middle ----------------
    G = Pile(16); cog(G, Matrix(), 1.08, 22, ['#4c2838', '#74404a', '#94584e'], 6, .20, .22, .28); G.lathe(at(0, 0, F0+.16-SPUR[2]), [(.21, 0), (.21, 1.95), (.17, 1.97), (0, 1.97)], lambda t, a: ramp(WOOD, .30+.35*abs(math.sin(a*12))), n=12); [G.lathe(at(0, 0, h), [(.21, 0), (.25, .01), (.25, .10), (.21, .11)], ramp(IRON, .6), n=12) for h in (-.9, -.35, .30)]
    R = Pile(17); prof = [(.17, -.14), (.86, -.14), (.92, -.10), (.92, .08), (.86, .14), (.17, .12), (.17, -.14)]; R.lathe(Matrix(), prof, lambda t, a: ramp(STONE, .45+.35*math.sin(a*41)*math.sin(a*13)+.15*(t > .5)), n=36)
    for i in range(10): R.box(rz(i/10*math.tau) @ at(.52, .05, .137, .32), (.62, .05, .02), lin('#8a6478'), b=.008, skip='d')
    R.lathe(Matrix(), [(.06, .1), (.06, SPUR[2]-RUN[2]+.30), (0, SPUR[2]-RUN[2]+.31)], ramp(IRON, .7), n=10); R.box(at(0, 0, .16), (.46, .10, .07), ramp(IRON, .6), b=.02); d = math.hypot(SPUR[0]-RUN[0], SPUR[1]-RUN[1])-1.08-.16; cog(R, at(0, 0, SPUR[2]-RUN[2]), d-.05, 11, ['#74404a', '#94584e', '#b8704a'], 4, .24, .20, .12)
    return SHELL, P, G, R
STOVE = (-2.98, .72, .75)                                      # where the fire's glow comes from
