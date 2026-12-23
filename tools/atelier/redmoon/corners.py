"""Small things for the empty corners of the land, all of them light. Run: corners.py [names]
moon_topiary  the gardeners of Bell Court clipped a hedge into a moon, and somebody tied it down     bell_rack   seven bells for practice, ropes and all
moon_dial     a sundial, in a city without a sun: a candle for every hour                            deck_star   an inlaid star for the aqueduct (flat)
fishing_perch a cushion, a rod, and a long, long line over the edge of the aqueduct                  paper_boat  for the channel
dye_lines     the dyers of the east rim hang out their week                                          bee_row     five straw hives under one roof
dry_wall      a low field wall, 4 m                                                                  frayed_rope the red rope on Upper Row after main quest 6, one strand cut
forty_cups    a shelf on the market with forty cups, after main quest 5"""
import sys,subprocess
ALL=['moon_topiary','bell_rack','moon_dial','deck_star','fishing_perch','paper_boat','dye_lines','bee_row','dry_wall','frayed_rope','forty_cups']
which=sys.argv[1:]
if len(which)!=1:
    for w in which or ALL:
        if subprocess.run([sys.executable,__file__,w]).returncode:sys.exit(1)
    sys.exit()
from room_kit import *
which=which[0];rng.seed(ALL.index(which)*13+7)
OLD=(.72,.6,.66);STN=(1.12,.98,.88);RT=(.62,.55,.6)
def star(y,R,n,c1,c2,k=.42):                               # flat rays, each half light, half dark
    for i in range(n):
        a=tau*i/n;P=lambda q,r:(r*sin(q),y,r*cos(q));h=tau/n/2;q=k*R
        for s,c in((-1,c1),(1,c2)):t=[P(a,R*(1 if i%2==0 else .72)),P(a+s*h,q),(0,y,0)];add('trim',t if s>0 else t[::-1],None,c)
def tileroof(x,y,z,w,d,h,nu=5,nv=3):
    for s in(1,-1):tiles((lambda a,b,s=s:(x+(-w/2+w*a)*s,y+h*b,z+s*d/2*(1-b))),nu,nv,w,hypot(h,d/2),.07)
    sweep([(x-w/2-.05,y+h+.03,z,.07),(x+w/2+.05,y+h+.03,z,.07)],'roof',5)

if which=='moon_topiary':
    ringband(0,0,1.0,1.45,-.05,.5,12,'trim',bevel=.07);lathe([(1.05,.36),(.01,.42)],'trim',12,tint=(.12,.07,.1))
    lathe([(.16,.3),(.12,.9),(.2,1.3)],'wood',7);C=V((0,2.35,0));R=1.28;lathe([(R*.86*sin(pi*i/8),C.y-R*.86*cos(pi*i/8)) for i in range(9)],'trim',12,tint=(.03,.13,.1))
    for i in range(170):                                   # clipped short: leaves lie close to the ball. Three craters are left in
        z=1-2*(i+.5)/170;a=i*2.39996;q=sqrt(1-z*z);d=V((q*cos(a),z,q*sin(a)));cr=max((d.dot(V(u).normalized())-c)/(1-c) for u,c in(((-.3,.35,.9),.93),((.55,.5,.7),.965),((.2,-.2,1),.97)));k=.5+.45*(.5+.5*d.y)+.16*d.z
        card(C+d*(R*(1-.13*max(0,min(1,cr*2)))),d+V((0,.12,.05)),.52,1,mul((1,1,1),k*(.55 if cr>0 else 1.05)))
    for i in range(16):a=rng.uniform(0,tau);card((1.2*sin(a),.55,1.2*cos(a)),(sin(a),1,cos(a)),.5,0 if i%2 else 2,rng.uniform(.8,1.05))
    ring=lambda y,t,n=20:[((R*1.04)*sqrt(max(0,1-((y+t*sin(a*1+.5))/R)**2))*sin(a),C.y+y+t*sin(a+.5),(R*1.04)*sqrt(max(0,1-((y+t*sin(a+.5))/R)**2))*cos(a)) for a in np.linspace(0,tau,n)]
    rope(ring(.12,.35),.075,6,1,RT,caps=False);rope([(R*1.04*sin(t)*sin(2.2),C.y+R*1.04*cos(t),R*1.04*sin(t)*cos(2.2)) for t in np.linspace(-pi*.55,pi*.55,12)],.075,6,1,RT)
    for a in(.5,2.7,4.5):p=V((2.0*sin(a),.12,2.0*cos(a)));q=V((R*.98*sin(a),C.y-.35,R*.98*cos(a)));rope([tuple(q),tuple(q.lerp(p,.5)+V((0,-.12,0))),tuple(p)],.055,5,1,RT);sweep([(p.x-.05*sin(a),.3,p.z,.05),(p.x+.1*sin(a),-.1,p.z+.1*cos(a),.05)],'wood',5,.8)
    L=[(1.25,.0,1.25),(.72,2.5,.72)];[sweep([(L[0][0]+s*.18,L[0][1],L[0][2]-s*.18,.035),(L[1][0]+s*.13,L[1][1],L[1][2]-s*.13,.03)],'wood',4,1.2) for s in(-1,1)];[sweep([(1.25-.53*t+s*.17,2.5*t,1.25-.53*t-s*.17,.025) for s in(-1,1)],'wood',4,1.3) for t in np.linspace(.12,.92,7)]
    deliver('moon_topiary',[[0,0,2.7,2.7]],[0,2.6],None,None,ao=1.,rays=14)

if which=='bell_rack':
    for s in(-1,1):box((s*2.15,0,0),(.75,.45,.95),'trim',0,.08,OLD);sweep([(s*2.15,.3,0,.15),(s*2.05,2.55,0,.12)],'wood',7);sweep([(s*2.1,1.75,0,.07),(s*1.45,2.42,0,.06)],'wood',5)
    sweep([(-2.45,2.52,0,.13),(0,2.72,0,.14),(2.45,2.52,0,.13)],'wood',7,1.1);tileroof(0,2.85,-.3,5.2,.72,.36,7,2)
    node('bells',(0,2.55,0))
    for i in range(7):
        x=-1.62+.54*i;s=.40-.032*i;y=2.36+.14*(1-(x/2.4)**2);sweep([(x,y+.16,0,.025),(x,y-.16,0,.025)],'iron',4,1.5);lathe([(.01,-.0),(s*.35,-.02),(s*.52,-s*.35),(s*.62,-s*1.0),(s*.98,-s*1.5),(s*.9,-s*1.52),(s*.5,-s*.9)],'brass',10,(x,y-.14,0),tint=1.05-.03*(i%2))
        l=y-.14-s*1.45;sweep([(x,l+.1,0,.018),(x,l-.1,0,.03)],'iron',4,1.4);rope([(x,l-.08,.0),(x+.02,l-.5,.02),(x,l-.85-.09*(i%3),0)],.026,4,1,(1.3,.4,.4) if i%2 else RT)
    node();box((0,0,-.55),(3.4,.42,.42),'wood',0,.04,(.9,.62,.55));[box((-1.35+.62*i,.42,-.55),(.42,.05,.3),'trim',.1*(-1)**i,.01,[1.4,(1.1,.7,.5)][i%2]) for i in range(5)]
    lamp((2.55,1.1,.38),.8,1.1,radius=5);sweep([(2.2,1.95,.1,.03),(2.55,1.98,.38,.025)],'iron',4,1.4);bush((-2.35,.3,.45),(.45,.35,.4),11,None,.7,.5)
    deliver('bell_rack',[[0,-.1,5.0,1.1]],[0,2.0],{'sway':(4,{('bells','rotation'):lambda t:(.035*sin(tau*t),0,0)},8,True)},None,ao=1.2,rays=16)

if which=='moon_dial':
    lathe([(1.95,-.05),(1.95,.12),(1.8,.2),(1.62,.2),(1.62,.38),(1.5,.45),(.01,.45)],'trim',24,tint=STN,flat_=True);star(.46,1.42,12,(1.0,.72,.4),(.16,.2,.42))
    for i in range(12):
        a=tau*i/12;p=(1.7*sin(a),.2,1.7*cos(a));h=.12+.03*(i*5%4);lathe([(.055,0),(.05,h),(.01,h)],'trim',6,p,tint=1.35);f=.07;add('glow',[(p[0]-f*.4,.2+h,p[2]),(p[0]+f*.4,.2+h,p[2]),(p[0],.36+h,p[2]+.01)],[GLASS(.4,.4),GLASS(.6,.4),GLASS(.5,.9)]);add('glow',[(p[0]+f*.4,.2+h,p[2]),(p[0]-f*.4,.2+h,p[2]),(p[0],.36+h,p[2]+.01)],[GLASS(.4,.4),GLASS(.6,.4),GLASS(.5,.9)])
    sweep([(0,.44,.5,.1),(0,1.0,.1,.075),(0,1.75,-.45,.05)],'brass',6);sweep([(0,.44,-.42,.05),(0,1.7,-.42,.05)],'brass',5);q=[(0,.5,.42),(0,1.62,-.38),(0,.5,-.38)];add('brass',[(.02,b,c) for a,b,c in q],None,1.);add('brass',[(-.02,b,c) for a,b,c in q][::-1],None,.9)
    ball((0,1.86,-.45),.17,'trim',9,6,(1.15,.32,.24));LIGHTS.append([0,.9,.9,'#ffa23c',5.5,1.1]);bush((-1.9,.1,.9),(.4,.28,.35),8,None,.8,.45)
    deliver('moon_dial',[[0,0,3.6,2.6],[0,0,2.6,3.6]],[0,2.5],None,None,ao=.8,rays=14)

if which=='deck_star':
    n=28;[add('trim',[(1.34*sin(tau*i/n),.012,1.34*cos(tau*i/n)),(1.34*sin(tau*(i+1)/n),.012,1.34*cos(tau*(i+1)/n)),(1.16*sin(tau*(i+1)/n),.012,1.16*cos(tau*(i+1)/n)),(1.16*sin(tau*i/n),.012,1.16*cos(tau*i/n))],None,(.10,.42,.50) if i%2 else (1.4,1.15,.8)) for i in range(n)]
    lathe([(1.16,.008),(.01,.008)],'trim',24,tint=(.16,.24,.46));star(.02,1.1,16,(1.5,1.12,.5),(1.05,.45,.25),.4);lathe([(.24,.026),(.01,.03)],'trim',12,tint=(.15,.75,.65));ringband(0,0,1.34,1.4,.0,.016,24,'brass',bevel=0)
    deliver('deck_star',[],[0,0],None,None,ao=.2,rays=8,ground=False)

if which=='fishing_perch':
    box((0,0,.05),(.8,.16,.6),'cloth',.12,.05);box((0,.15,.05),(.62,.1,.46),'trim',.2,.04,(.12,.42,.46));sweep([(.45,.05,.15,.03),(.55,.95,-.45,.026),(.62,1.9,-1.45,.018),(.64,2.25,-2.2,.01)],'wood',5,1.2);sweep([(.64,2.25,-2.2,.006),(.64,1.0,-2.32,.006),(.64,-6.4,-2.35,.006)],'trim',3,1.6,False)
    ball((.64,-6.5,-2.35),.13,'trim',7,5,(1.2,.3,.2));lathe([(.17,0),(.2,.3),(.17,.32),(.15,.05),(.01,.05)],'wood',9,(-.65,0,.1),tint=(.7,.95,1.));[ball((-.65+.05*i,.3+.03*i,.08),.07,'trim',6,3,(.4,.55,.75),(.6,1.6,.7)) for i in(-1,1)]
    lathe([(.05,0),(.07,.13),(.06,.13),(.05,.03),(.01,.03)],'trim',8,(.05,.0,.55),tint=(1.1,.7,.5))
    deliver('fishing_perch',[],[0,.9],None,None,ao=.6,rays=10,recenter=False)

if which=='paper_boat':
    W,L,H=.24,.55,.2;c=1.5;add('trim',[(-W,.06,0),(0,.06,L),(W,.06,0),(0,.06,-L)],None,c*.7)
    for s in(-1,1):
        q=[(0,.02,-L),(s*W,.02,0),(0,.02,L)];r=[(0,H*1.5,-L*1.15),(s*W*1.25,H,0),(0,H*1.5,L*1.15)]
        for a in range(2):P=[q[a],q[a+1],r[a+1],r[a]];P=P if s>0 else P[::-1];add('trim',P[::-1],None,c*(1 if a else .85));add('trim',[(p[0]-s*.012,p[1]+.012,p[2]) for p in P],None,c*.8)
        m=[(0,H*.3,-L*.5),(0,H*.3,L*.5),(0,H*2.9,0)];m=[(s*.02*(1 if k<2 else 0),y,z) for k,(x,y,z) in enumerate(m)];add('trim',m if s<0 else m[::-1],None,c*(.95 if s<0 else 1.1))
    deliver('paper_boat',[],[0,0],None,None,ao=.2,rays=6,ground=False)

if which=='dye_lines':
    # four poles, two lines, seven big cloths and what drips off them
    C=[(1.25,.2,.28),(1.3,.72,.14),(.1,.62,.6),(.95,.3,.85),(.2,.32,1.05),(1.35,1.1,.85),(.35,.75,.3)]
    PO=[(-4.6,-.9),(0,-1.1),(4.6,-.8)];PF=[(-4.2,1.3),(.4,1.2),(4.4,1.4)]
    for x,z in PO+PF:sweep([(x,-.2,z,.09),(x+.05,3.15 if z<0 else 2.75,z,.06)],'wood',6);ball((x+.05,3.2 if z<0 else 2.8,z),.09,'brass',6,4)
    k=0
    for P,H in((PO,3.05),(PF,2.65)):
        for (x0,z0),(x1,z1) in zip(P,P[1:]):
            f=lambda t:V((x0+(x1-x0)*t,H-.34*4*t*(1-t),z0+(z1-z0)*t));sweep([(*f(t),.02) for t in np.linspace(0,1,7)],'trim',3,1.3,False)
            for a,b in(((.07,.47),(.53,.95)) if k!=3 else ((.15,.7),)):
                c=C[k%7] if k<4 else C[k%7];l=[2.0,1.7,2.1,1.55][k%4];k+=1;U=5
                g=lambda u,v:(lambda p,w:(p.x,p.y-l*v,p.z+w*v+.03))(f(a+(b-a)*u),.17*sin(u*7+k)+.10*sin(u*13+k*2))
                for i in range(U):
                    for j in range(3):q=[g(i/U,(j+1)/3),g((i+1)/U,(j+1)/3),g((i+1)/U,j/3),g(i/U,j/3)];t=mul(c,(1.1 if (i+k)%2 else .92)*(1-.16*j));add('trim',q,None,t);add('trim',[(p[0],p[1],p[2]-.012) for p in q][::-1],None,mul(t,.75))
    for x,z,c in((-1.9,.2,C[0]),(2.2,.1,C[2]),(-3.4,.2,C[1])):lathe([(.62,0),(.7,.5),(.62,.5),(.6,.4)],'wood',11,(x,0,z),tint=(.8,.55,.5));lathe([(.61,.4),(.01,.4)],'trim',11,(x,0,z),tint=mul(c,.7));sweep([(x+.2,.3,z,.03),(x+.75,1.25,z+.3,.025)],'wood',4,1.2)
    for i in range(16):p=(rng.uniform(-4.4,4.4),.012+.001*i,rng.uniform(-1.3,1.9));r=rng.uniform(.14,.42);lathe([(r,p[1]),(.01,p[1]+.002)],'trim',9,(p[0],0,p[2]),tint=mul(C[i%7],.8),ratio=.75)
    deliver('dye_lines',[[-4.4,0,.5,2.8],[.2,0,.5,2.8],[4.5,0,.5,2.8],[-1.9,.2,1.4,1.4],[2.2,.1,1.4,1.4],[-3.4,.2,1.4,1.4]],[0,2.8],None,None,ao=.8,rays=12)

if which=='bee_row':
    box((0,.42,0),(4.6,.12,1.0),'wood',0,.03);[box((x,0,z),(.16,.45,.16),'wood',0,.02,.9) for x in(-2.1,0,2.1) for z in(-.35,.35)]
    for i,c in enumerate(((1.25,.75,.2),(1.2,.95,.6),(1.25,.62,.15),(1.3,.85,.35),(1.1,.6,.25))):
        x=-1.8+.9*i;h=.72+.08*(i%2);[lathe([(.36*sqrt(1-(k/7.2)**2.2),.54+h*k/7),(.385*sqrt(max(.02,1-((k+.5)/7.2)**2.2)),.54+h*(k+.5)/7),(.36*sqrt(max(.01,1-((k+1)/7.2)**2.2)),.54+h*(k+1)/7)],'trim',10,(x,0,0),tint=mul((1.35,.92,.38),1.08 if k%2 else .9)) for k in range(7)];lathe([(.09,0),(.01,.01)],'trim',8,(0,0,0),tint=.01) if False else ball((x,.72,.36),.085,'trim',7,4,(.05,.03,.05),(1,1,.4))
        prism(flat((x,.5,.42)),rect(-.16,-.03,.16,.02),0,.14,'trim',.01,c)
    for s in(-1,1):sweep([(s*2.35,0,-.2,.07),(s*2.35,2.1,-.2,.06)],'wood',5)
    tileroof(0,2.0,-.1,5.3,1.7,.5,8,3)
    for i in range(14):p=V((rng.uniform(-2.4,2.4),rng.uniform(.9,1.7),rng.uniform(.4,1.3)));s=.045;add('glow',[(p.x-s,p.y,p.z),(p.x,p.y-s,p.z),(p.x+s,p.y,p.z),(p.x,p.y+s,p.z)],[GLASS(.5,.4)]*4)
    bush((-2.5,.25,.5),(.5,.35,.4),12,None,.9,.5);bush((2.5,.2,.6),(.45,.3,.4),10,None,.9,.5);lamp((2.35,1.25,.12),.75,1.,radius=4.5)
    deliver('bee_row',[[0,0,4.9,1.1]],[0,1.8],None,None,ao=1.,rays=14)

if which=='dry_wall':
    G=[(.78,.74,.86),(.92,.84,.86),(.70,.72,.80),(.98,.90,.84)]
    for r_,(n,y,h,d) in enumerate(((7,-.12,.36,.62),(6,.22,.26,.52))):   # field stones as they came, two rows and a few on top
        x=-2.02+.2*r_
        for i in range(n):w=(4.04-.4*r_)/n*(1+.22*sin(i*2.6+r_*2));ball((x+w/2,y+h/2+.03*sin(i*3+r_),.05*sin(i*4+r_)),w*.5,'trim',6,4,mul(G[(i*3+r_)%4],rng.uniform(.62,.85) if r_==0 else rng.uniform(.8,1.0)),(1.14,h/w*1.25,d/w*1.05));x+=w*.97
    for i,x in enumerate((-1.3,-.1,.75,1.5)):ball((x,.55+.02*i%3,.02),.24,'trim',6,4,mul(G[i],1.05),(1.35,.55,.95))
    for x in(-1.5,-.3,1.3):card((x,.62,.16),(0,.9,.6),.5,1,.8);card((x+.12,.12,.36),(0,.6,1),.55,rng.choice([0,2]),.95)
    deliver('dry_wall',[[0,0,4.2,.6]],[0,1.2],None,None,ao=.5,rays=8)

if which=='frayed_rope':
    for s in(-1,1):box((s*2.1,0,0),(.62,.35,.62),'trim',0,.07,OLD);box((s*2.1,.33,0),(.42,.8,.42),'trim',0,.06,OLD,taper=.85);lathe([(.16,1.1),(.24,1.2),(.2,1.32),(.01,1.36)],'brass',9,(s*2.1,0,0))
    y=lambda x:1.06-.28*(1-(x/2.1)**2)
    for k in range(2):sweep([(x,y(x)+.075*sin(x*4.2+k*pi),.075*cos(x*4.2+k*pi),.085) for x in np.linspace(-2.1,2.1,26)],'rope',6,RT)   # two strands still hold
    for s in(-1,1):                                         # and the third has sprung away from the cut, to both sides
        P=[(s*x,y(x)+.09*sin(x*4+1),.09*cos(x*4+1),.08) for x in np.linspace(2.05,1.0,7)]+[(s*(.98+.34*sin(a)*(1+.1*a)),y(1)+.36+.02*a-.34*cos(a),.12+.05*a,.075) for a in np.linspace(.3,4.6+s*.8,12)];sweep(P,'rope',6,mul(RT,1.25));e=V(P[-1][:3]);d=(e-V(P[-2][:3])).normalized()
        for q in range(7):r=V((rng.uniform(-.5,.5),rng.uniform(-.5,.5),rng.uniform(-.5,.5)));sweep([(*e,.03),(*(e+d*.16+r*.16),.018),(*(e+d*.24+r*.36+V((0,-.05,0))),.004)],'rope',3,(1.1,.8,.6))
    lathe([(.09,.02),(.045,.09),(.05,.13),(.09,.2),(.01,.21)],'trim',7,(.5,0,.75),tint=(1.4,1.25,.9));ball((.5,.02,.75),.1,'trim',7,3,(1.1,.2,.16),(1,.4,1));sweep([(-.3,.02,.55,.02),(0,.03,.7,.02),(.2,.02,.6,.02),(.32,.02,.8,.01)],'trim',4,(1.3,.15,.2))
    deliver('frayed_rope',[[-2.1,0,.7,.7],[2.1,0,.7,.7],[0,0,4.0,.3]],[0,1.6],None,None,ao=.8,rays=12)

if which=='forty_cups':
    for s in(-1,1):box((s*1.55,0,0),(.14,2.05,.5),'wood',0,.02,(.9,.62,.55))
    box((0,0,-.24),(3.1,1.95,.05),'wood',0,.01,(.42,.28,.36));CC=[(1.3,1.1,.9),(.12,.45,.5),(1.2,.45,.3),(1.2,.85,.3),(.5,.25,.6),(.3,.5,.9)]
    for r_ in range(4):
        y=.28+.44*r_;box((0,y-.06,0),(3.1,.07,.5),'wood',0,.015,1.05)
        for i in range(10):
            if (r_,i) in((1,6),(2,2)):continue                  # two are out being used
            x=-1.33+.296*i;c=CC[(i*3+r_*5)%6];lathe([(.055,0),(.09,.06),(.095,.18),(.075,.17),(.01,.07)],'trim',6,(x,y,.06),tint=c);a=.5*(-1)**(i+r_);sweep([(x+.09*cos(a),y+.15,.06+.09*sin(a),.014),(x+.155*cos(a),y+.1,.06+.155*sin(a),.014),(x+.08*cos(a),y+.045,.06+.08*sin(a),.014)],'trim',3,c,False);add('trim',[(x-.05,y-.045,.262),(x+.05,y-.045,.262),(x+.05,y+.0,.262),(x-.05,y+.0,.262)],None,1.5)
    tileroof(0,2.0,0,3.7,1.1,.38,6,2);box((2.1,0,.1),(.7,.62,.6),'wood',.1,.04,(.7,.45,.42));lathe([(.17,.62),(.2,.7),(.16,.92),(.08,.98),(.03,1.04),(.01,1.05)],'brass',10,(2.1,0,.1));sweep([(2.27,.76,.1,.035),(2.42,.88,.1,.022)],'brass',5);lamp((-1.75,1.35,.3),.75,1.1,radius=4.6)
    deliver('forty_cups',[[.25,0,4.0,.7]],[0,1.5],None,None,ao=1.,rays=14)
