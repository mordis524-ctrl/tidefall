"""The Fair Chance, Merry Copperluck's house at the end of the fish pier: half boat, half theater, bigger inside. 20 x 14 m, floor y=0.
Design: docs/ideas/next-lands.md, section 2. The odds are on the wall and they are true. The door is the brightest thing in the room.
 lamps  Nine Lamps: hood_1..9 (turn back on their hinge), flame_1..9 (show for a lit one), lamp_1..9 (the living lamp, wiggle it)
 derby  The Snail Derby: snail_1..5, each with hidden wings_1..5; slate_1..5 stand over the start for the odds; groove paths in the JSON
 lie    Tell Me a Lie: card_1..5 in the brass stand, laid_1..3 face down on the cloth (hidden at first)
Clips: lamps, race (number 3 flies), band (three crabs), waves, curtain. Numbers for the code are in the JSON under `games`."""
from room_kit import *
rng.seed(77);X,ZN,ZS=10,-7,7
TEAL=(.025,.27,.5);PLUM=(.24,.07,.17);CREAM=(1.3,1.18,1.);WINE=(.62,.05,.08);COPPER=(1.05,.62,.42);GREEN=(.03,.3,.17);GOLD=1.1
pc=lambda i,j,w=1.:(lambda u,v:((i+.012+.976*u*w)/2,(j+.012+.976*v)/2))    # cells of the parlor picture, v downward
MAP,CARD,RUG,NINE=pc(0,0),pc(1,0),pc(0,1),pc(1,1)
class moved:
    """with moved(dx,dz): everything built inside is set down somewhere else."""
    def __init__(s,x,z):s.d=V((x,0,z))
    def __enter__(s):s.n={k:len(v['faces']) for k,v in nodes.items()};s.l=len(LIGHTS)
    def __exit__(s,*a):
        for k,v in nodes.items():
            new=k not in s.n
            for i in range(0 if new else s.n[k],len(v['faces'])):f=v['faces'][i];v['faces'][i]=(f[0],[p+s.d for p in f[1]],*f[2:])
            if new:v['pivot']=tuple(V(v['pivot'])+s.d)
        for l in LIGHTS[s.l:]:l[0]+=s.d.x;l[2]+=s.d.z
def twoside(q,mat,t,t2=None):add(mat,q,None,t);add(mat,q[::-1],None,t2 or t)
def leaves(x,y,z,n,s=.13):                                  # chips: copper leaves
    for i in range(n):
        a=rng.uniform(0,6.28);px,pz=(x+rng.uniform(-.03,.03),z+rng.uniform(-.03,.03)) if n>4 else (x+.16*i-.08*n,z+rng.uniform(-.1,.1));py=y+.014*i if n>4 else y;c,s_=cos(a),sin(a)
        P=[(px+c*u*s-s_*w*s,py+.012+(.02 if w else 0),pz+s_*u*s+c*w*s) for u,w in((1.1,0),(.35,.42),(-.6,.3),(-1.,0),(-.6,-.3),(.35,-.42))];n_=(V(P[1])-V(P[0])).cross(V(P[2])-V(P[1]));add('brass',P if n_.y>0 else P[::-1],None,mul(COPPER,1.3 if i%2 else 1.))
# ---- the shell: a ship's hull with a theater wall put in
node('floor');planks(-X,ZN,X,ZS,0,tint=(.4,.36,.62));TXC,TZC=.2,1.5;disc(TXC,TZC,2.95,.02,'parlor',lambda u,v:RUG(.5+.49*u,.5+.49*v),40,4)
node('walls');DX=-8.05;M=north_wall(X,ZN,6.4,'trim',PLUM)
for i in range(21):
    x=-X+1.0*i
    if abs(x-DX)>1.4:prism(M,rect(x-.035,.95,x+.035,5.6),0,.05,'brass',.01,.8)
for a,b in((-X,DX-1.25),(DX+1.25,X)):prism(M,rect(a,0,b,.95),0,.12,'wood',.04,(.6,.45,.6));prism(M,rect(a,.9,b,1.04),0,.2,'brass',.04)
prism(M,rect(-X,5.6,X,5.9),0,.3,'brass',.06,.95);prism(M,rect(-X,5.9,X,6.4),0,.16,'wood',.04,.8)
for s in(-1,1):
    side_wall(s,X,ZN,ZS,0,'trim',TEAL,cap='wood')
    for i in range(6):                                       # ribs of the boat, and her portholes, looking into green water
        z=-6.0+2.3*i;h=side_h(z);sweep([(s*(X-.05),0,z,.2),(s*(X-.32),h*.35,z,.19),(s*(X-.2),h*.75,z,.17),(s*(X+.05),h+.1,z,.15)],'wood',6,(.85,.7,.75))
        if i<4 and side_h(z+1.15)>1.9:
            zz=z+1.15;y=min(2.1,side_h(zz)-.95);W=flat((s*X,y,zz),-s*pi/2);n=14;add('glow',[W(.46*cos(tau*k/n),.46*sin(tau*k/n),.04) for k in range(n)],[SEA(.5+.45*cos(tau*k/n),.45+.4*sin(tau*k/n)) for k in range(n)])
            for k in range(n):a,b=tau*k/n,tau*(k+1)/n;P=lambda r,t:(r*cos(t),r*sin(t));prism(W,[P(.44,a),P(.62,a),P(.62,b),P(.44,b)],0,.14,'brass',.03)
            LIGHTS.append([s*(X-1.1),y,zz,'#2fe8ad',2.6,.5])
    sweep([(s*(X-.06),.5,-6.9,.05),(s*(X-.06),.5,6.9,.05)],'brass',4)
x=-X-.4                                                     # the south side is a ship's rail
while x<X+.4:lathe([(.09,0),(.15,.12),(.07,.3),(.13,.48)],'wood',5,(x,0,ZS+.2),tint=(1.1,.95,.95));x+=.75
for i in range(6):a=-X-.5+3.5*i;box((a+1.75,.47,ZS+.2),(3.48,.16,.46),'wood',0,.05,1.15);box((a+1.75,-.55,ZS+.25),(3.5,.57,.5),'trim',0,.04,TEAL)
node()
# ---- the door: always the brightest thing in the room
DW,DHt=1.9,3.1;Md=lambda u,v,w=0:M(DX+u,v,w)
q=archline(DW,DHt,8);cz=(0,1.45)
for a,b in zip(q,q[1:]+q[:1]):add('glow',[Md(*cz,.03),Md(*a,.03),Md(*b,.03)],[GLASS(.5,.4),GLASS(.5+a[0]*.16,.4+(a[1]-1.45)*.12),GLASS(.5+b[0]*.16,.4+(b[1]-1.45)*.12)])
voussoirs(Md,DW,DHt,.36,0,.34,11,legs=4,bevel=.05);prism(Md,rect(-1.3,0,1.3,.1),0,.7,'trim',.04,1.1)
for s in(-1,1):Mh=flat(tuple(Md(s*DW/2,.1,.2)),s*D(-72));lf=[(p[0]-s*DW/2,p[1]) for p in archline(DW-.06,DHt-.15,8) if p[0]*s>=-1e-6];prism(Mh,lf,-.05,.05,'wood',.02,(.35,.75,.72),back=True);[prism(Mh,rect(min(0,-s*.8),h,max(0,-s*.8),h+.13),.045,.09,'brass',.01,COPPER) for h in(.55,1.75)]
for k in range(3):LIGHTS.append([DX,1.6,ZN+1.1+.9*k,'#ffc060',4.6-.5*k,1.9])
prism(flat((DX,.06,ZN+1.75),0,-pi/2+.0001),rect(-.85,-.55,.85,.55),0,.03,'cloth',.01,.8)
o0=lambda u,v:(.012+.976*u,(784-6+236*v)/1024);prism(Md,rect(-1.5,3.62,1.42,4.5),0,.1,'wood',.04,1.1);add('odds',[Md(-1.46,3.66,.105),Md(1.38,3.66,.105),Md(1.38,4.46,.105),Md(-1.46,4.46,.105)],[o0(0,1),o0(1,1),o0(1,0),o0(0,0)],1.25);lamp(bracket(tuple(Md(0,5.42,.02)),(0,0,1),.6),.55,1.6,radius=3.4)
# ---- the odds, bigger than any person
OX=-4.72;Oc=lambda u,v,w=0:M(OX+u,v,w);prism(Oc,rect(-1.86,1.02,1.86,3.9),0,.09,'brass',.05,COPPER);on_=lambda u,v:(.012+.976*u,(14+742*v)/1024)
for i in range(4):
    for j in range(3):a,b,c,d=i/4,(i+1)/4,j/3,(j+1)/3;Q=lambda u,v:Oc(-1.79+3.58*u,3.83-2.74*v,.095);add('odds',[Q(a,d),Q(b,d),Q(b,c),Q(a,c)],[on_(a,d),on_(b,d),on_(b,c),on_(a,c)],1.25)
for u in(-1.05,1.05):lamp(bracket(tuple(Oc(u,5.35,.02)),(0,0,1),.8),.72,1.6,radius=4.4)
# ---- the stage, no bigger than a rowboat
def drape(x0,x1,y0,y1,z,folds):surf(lambda a,b:(x0+(x1-x0)*(1-a),y1-(y1-y0)*b,z+.09*sin(a*folds*tau)*(.5+.5*b)),folds*4,5,'cloth',lambda a,b:(.52+.09*a,b*.4),lambda a,b:(1.2-.4*cos(a*folds*tau)))
SF=-4.5;STX=.95
with moved(STX,0):
    box((0,0,(ZN+SF)/2),(6.2,.5,SF-ZN),'wood',0,.05,(.7,.5,.55))
    for i in range(8):a=-3.05+6.1*i/8;add('wood',[(a+.01,.51,SF),(a+.75,.51,SF),(a+.75,.51,ZN),(a+.01,.51,ZN)],[(i*.25+.02,0),(i*.25+.23,0),(i*.25+.23,2),(i*.25+.02,2)],1.05*rng.uniform(.9,1.1))
    prism(flat((0,0,SF)),rect(-3.15,.1,3.15,.44),0,.07,'trim',.03,TEAL);prism(flat((0,0,SF)),rect(-3.2,.42,3.2,.54),-.05,.14,'brass',.03,COPPER)
    for i in range(7):                                       # footlights in scallop shells
        x=-2.55+.85*i
        for k in range(5):
            a0,a1=pi*k/5,pi*(k+1)/5;P=lambda r,t,z:(x+r*cos(t),.55+r*sin(t),z);q=[P(0,0,SF+.02),P(.22,a0,SF+.1),P(.235,(a0+a1)/2,SF+.14),P(.22,a1,SF+.1)];add('trim',q,None,CREAM);add('glow',[(p[0],p[1],p[2]-.02) for p in q[::-1]],[GLASS(.5,.5)]*4)
        LIGHTS.append([x,.9,SF-.35,'#ffb050',1.9,.7])
    for s in(-1,1):                                          # two eels of brass hold the arch up
        x=s*3.15;lathe([(.36,.5),(.36,.75),(.25,.9),(.22,1.1),(.2,3.6),(.3,3.8),(.38,4.1),(.38,4.25)],'trim',10,(x,0,SF-.25),tint=TEAL)
        sweep([(x+.27*sin(t),1.0+2.7*t/18.8,SF-.25+.27*cos(t),.085*(1-.5*i/27)) for i,t in enumerate(np.linspace(0,18.8,28))],'brass',5,COPPER)
    AR=[(-3.55,4.2),(3.55,4.2),(3.55,4.5),(2.6,4.72),(1.5,5.25),(.6,5.42),(0,5.75),(-.6,5.42),(-1.5,5.25),(-2.6,4.72),(-3.55,4.5)];Fs=flat((0,0,SF-.35));prism(Fs,AR,-.15,.3,'trim',.08,TEAL)
    sweep([(p[0],p[1]+.02,SF-.02,.09) for p in curve([(a,b,0) for a,b in AR[2:]],2)],'brass',5,COPPER);sweep([(-3.55,4.2,SF-.02,.08),(3.55,4.2,SF-.02,.08)],'brass',5,COPPER)
    for i in range(9):a0,a1=pi*i/9,pi*(i+1)/9;P=lambda r,t:(r*cos(t),4.62+r*sin(t));prism(Fs,[(0,4.55),P(.78,a0+.02),P(.85,(a0+a1)/2),P(.78,a1-.02)],.28,.4,'trim',.03,CREAM if i%2 else (1.2,.8,.7))
    drape(-3.0,3.0,3.55,4.25,SF-.22,9)
    for s,nm in((-1,'curtain_l'),(1,'curtain_r')):node(nm,(s*2.95,.52,SF-.35));drape(*((-2.95,-2.25) if s<0 else (2.25,2.95)),.53,4.15,SF-.35,3);node()
    add('trim',[(-2.95,.5,ZN+.08),(2.95,.5,ZN+.08),(2.95,4.2,ZN+.08),(-2.95,4.2,ZN+.08)],None,(.07,.09,.55))              # painted night
    for i in range(16):x,y=rng.uniform(-2.6,2.6),rng.uniform(1.9,3.7);add('glow',[(x-.05,y,ZN+.1),(x,y-.05,ZN+.1),(x+.05,y,ZN+.1),(x,y+.05,ZN+.1)],[GLASS(.5,.6)]*4)
    # painted scenery: the old story of the bell, the rope and the moon
    B=flat((-1.7,.5,-6.6));prism(B,[(-.5,0),(.5,0),(.36,1.35),(.42,1.4),(.42,1.55),(.3,1.55),(.3,1.95),(.5,1.95),(0,2.65),(-.5,1.95),(-.3,1.95),(-.3,1.55),(-.42,1.55),(-.42,1.4),(-.36,1.35)],0,.08,'trim',.02,(1.1,.75,.4));prism(B,[(-.5,1.95),(.5,1.95),(0,2.65)],.08,.12,'trim',.02,(.75,.14,.08))
    for u,v in((0,.35),(-.12,.9),(.14,1.15)):add('glow',[B(u-.07,v,.1),B(u+.07,v,.1),B(u+.07,v+.2,.1),B(u-.07,v+.2,.1)],[PLAIN(0,0),PLAIN(1,0),PLAIN(1,1),PLAIN(0,1)])
    ball(tuple(B(0,1.72,.08)),.1,'brass',7,4)
    node('toy_moon',(1.5,4.1,-6.3));sweep([(1.5,4.1,-6.3,.012),(1.5,2.95,-6.3,.012)],'iron',3,2.);n=18;Mm=flat((1.5,2.45,-6.3));prism(Mm,[(.5*cos(tau*i/n),.5*sin(tau*i/n)) for i in range(n)],0,.07,'trim',.03,(1.0,.16,.09))
    for u,v,r in((-.15,.12,.1),(.17,-.05,.13),(-.05,-.22,.07)):prism(Mm,[(u+r*cos(tau*i/8),v+r*sin(tau*i/8)) for i in range(8)],.07,.085,'trim',0,(.6,.08,.07))
    rope([Mm(-.52,.05,.05),Mm(-.2,-.05,.12),Mm(.2,-.03,.12),Mm(.52,.06,.05)],.035,5,2);rope([Mm(-.45,.0,.09),(.3,2.0,-6.4),(-.9,1.95,-6.45),(-1.5,2.25,-6.5)],.03,5,3);node()
    for k,(z,y,t) in enumerate(((-6.2,.42,(.03,.24,.55)),(-5.95,.3,(.03,.36,.62)),(-5.7,.18,(.08,.6,.8)))):
        node(f'wave_{k+1}',(0,.5,z));W=flat((.25*k-.25,.5,z));xs=np.linspace(-2.55,2.55,33);top=lambda x:y+.22*abs(sin(x*2.1+k*1.2))**.7
        for a,b in zip(xs,xs[1:]):add('trim',[W(a,0),W(b,0),W(b,top(b)),W(a,top(a))],None,t);add('trim',[W(a,top(a)-.05,.01),W(b,top(b)-.05,.01),W(b,top(b)+.02,.01),W(a,top(a)+.02,.01)],None,(1.1,1.2,1.1))
        node()
    # the band: three crabs. Drum, squeezebox, fiddle
    def crab(k,x,c,s=1.):
        z=-5.05;node(f'crab_{k}',(x,.51,z));p=lambda u,v,w:(x+u*s,.51+v*s,z+w*s);ball(p(0,.34,0),.3*s,'trim',10,5,c,(1.25,.72,.9));ball(p(0,.3,.02),.29*s,'trim',9,4,mul(c,1.7),(1.1,.55,.92))
        for q in(-1,1):
            sweep([(*p(q*.1,.5,.1),.028*s),(*p(q*.12,.68,.13),.022*s)],'trim',5,c);ball(p(q*.12,.72,.14),.075*s,'trim',7,4,1.5);ball(p(q*.12,.725,.2),.034*s,'iron',5,3,.8)
            for i in range(3):sweep([(*p(q*.3,.26,-.12+.12*i),.04*s),(*p(q*.5,.3,-.16+.16*i),.034*s),(*p(q*.6,.0,-.2+.2*i),.012*s)],'trim',4,mul(c,.85))
        sweep([(*p(-.08,.3,.27),.014*s),(*p(0,.27,.285),.014*s),(*p(.08,.3,.27),.014*s)],'iron',4,.8);return p
    def claw(p,A,B,E,c,s=1.):
        sweep([(*p(*A),.05*s),(*p(*B),.055*s),(*p(*E),.06*s)],'trim',5,c);e=V(p(*E));d=(e-V(p(*B))).normalized();o=d.cross(V((0,0,1)));[sweep([(*e,.06*s),(*(e+d*.12*s+o*q*.09*s),.065*s),(*(e+d*.24*s+o*q*.02*s),.008*s)],'trim',5,mul(c,1.15)) for q in(-1,1)]
    R_=(.95,.13,.07);p=crab(1,-1.35,R_);claw(p,(.3,.36,.12),(.46,.5,.26),(.3,.52,.42),R_);claw(p,(-.3,.36,.12),(-.46,.58,.26),(-.28,.66,.4),R_)
    lathe([(.24,0),(.26,.03),(.26,.24),(.27,.27)],'brass',12,p(0,0,.5),tint=COPPER);lathe([(.255,.27),(.01,.275)],'trim',12,p(0,0,.5),tint=1.35);[sweep([(*p(q*.29,.6,.42),.016),(*p(q*.09,.31,.52),.013)],'wood',4,1.5) for q in(-1,1)]
    R_=(.06,.3,.62);p=crab(2,0,R_,1.22);claw(p,(.3,.34,.12),(.5,.32,.26),(.34,.3,.4),R_,1.2);claw(p,(-.3,.34,.12),(-.5,.32,.26),(-.34,.3,.4),R_,1.2)
    for i in range(6):x=-.2+.066*i;box(p(x+.03,.12,.42),(.05*1.22,.3+.03*(i%2),.22),'cloth' if i%2 else 'brass',0,.01,1.2)
    for q in(-1,1):box(p(q*.25,.1,.42),(.08,.42,.3),'wood',0,.02,1.3);[ball(p(q*.25,.2+.1*j,.55),.02,'trim',4,3,1.6) for j in range(3)]
    R_=(1.0,.5,.08);p=crab(3,1.3,R_,.9);sweep([(*p(-.36,.62,.3),.02),(*p(-.24,.52,.32),.09),(*p(-.12,.42,.34),.07),(*p(.0,.32,.36),.1),(*p(.08,.25,.37),.03)],'wood',7,(1.1,.6,.4));sweep([(*p(-.62,.84,.27),.018),(*p(-.3,.57,.31),.022)],'wood',4,.8);claw(p,(-.28,.36,.1),(-.5,.5,.2),(-.52,.7,.27),R_,.9);claw(p,(.28,.36,.1),(.46,.5,.24),(.36,.6,.4),R_,.9);sweep([(*p(.5,.72,.45),.012),(*p(-.32,.3,.44),.01)],'trim',4,1.5);node()
for x in(0,1.9):                                             # front row: two benches with cushions
    box((x,0,-2.7),(1.7,.36,.5),'wood',0,.04,.95);[box((x+q*.42,.36,-2.7),(.76,.13,.46),'trim',0,.05,c) for q,c in((-1,WINE),(1,(.05,.3,.33)))]
# ---- The Snail Derby: one table, very slowly
box((TXC,.62,TZC),(3.5,.24,3.5),'wood',0,.06,(.9,.7,.75))
for i in range(4):
    for j in range(4):a,b,c,d=i/4,(i+1)/4,j/4,(j+1)/4;Q=lambda u,v:(TXC-1.6+3.2*u,.872,TZC-1.6+3.2*v);add('parlor',[Q(a,d),Q(b,d),Q(b,c),Q(a,c)],[MAP(a,d),MAP(b,d),MAP(b,c),MAP(a,c)],1.2)
for s in(-1,1):
    box((TXC+s*1.68,.84,TZC),(.16,.12,3.5),'brass',0,.04,COPPER);box((TXC,.84,TZC+s*1.68),(3.2,.12,.16),'brass',0,.04,COPPER)
    for t in(-1,1):lathe([(.2,0),(.24,.12),(.11,.25),(.16,.42),(.1,.6)],'wood',8,(TXC+s*1.45,0,TZC+t*1.45),tint=(.9,.7,.75))
    sweep([(TXC+s*1.66,.9,TZC-1.28,.035),(TXC+s*1.66,1.5,TZC-1.28,.03)],'brass',5);ball((TXC+s*1.66,1.53,TZC-1.28),.06,'brass',6,3)
for i in range(16):
    t0,t1=i/16,(i+1)/16;y=lambda t:1.48-.3*4*t*(1-t);x=lambda t:TXC-1.66+3.32*t;c=[WINE,CREAM,(.05,.4,.4),(1.1,.75,.2)][i%4];twoside([(x(t0),y(t0),TZC-1.28),(x((t0+t1)/2),y(t0)-.17,TZC-1.27),(x(t1),y(t1),TZC-1.28)],'trim',c)
LANE=lambda k,t:(TXC-1.6+3.2*(.12+.19*k+.03*sin(k*2+t*7)),TZC-1.6+3.2*(.93-.8*t))
SHELL=[(.75,.07,.1),(.04,.42,.45),(1.15,.75,.12),(.4,.16,.75),(.25,.55,.12)]
for k in range(5):
    x,z=LANE(k,0);S=1.5;node(f'snail_{k+1}',(x,.875,z));Sx=lambda u,y,w:(x+u*S,.875+y*S,z-w*S)                         # w = forward, north
    sweep([(*Sx(0,.03,-.24),.01),(*Sx(0,.045,-.1),.065),(*Sx(0,.05,.1),.075),(*Sx(0,.09,.2),.065),(*Sx(0,.15,.25),.06)],'trim',6,(1.25,.85,.7))
    for s in(-1,1):sweep([(*Sx(s*.025,.17,.25),.016),(*Sx(s*.06,.28,.3),.012)],'trim',4,(1.25,.85,.7));ball(Sx(s*.06,.29,.3),.028,'iron',5,3,1.)
    ball(Sx(0,.19,-.03),.18,'trim',10,6,SHELL[k],(.78,1,1.05));sp=[Sx(0,.19+(.165-.011*i)*cos(.62*i+2.4),-.03+(.17-.011*i)*sin(.62*i+2.4)) for i in range(13)]
    for s in(-1,1):sweep([(p[0]+s*(.06+.088*i/12),p[1],p[2],.034-.0013*i) for i,p in enumerate(sp)],'trim',4,mul(SHELL[k],2.0 if k!=2 else 1.4))
    node(f'wings_{k+1}',Sx(0,.36,-.02),f'snail_{k+1}')
    for s in(-1,1):twoside([Sx(s*.05,.35,.06),Sx(s*.44,.6,.14),Sx(s*.54,.48,-.06),Sx(s*.38,.42,-.18),Sx(s*.07,.32,-.12)],'trim',1.5,1.3)
    node();sx=TXC-1.6+3.2*(.12+.19*k);sl=flat((sx,.56,TZC+1.98),0,D(38));prism(sl,rect(-.25,-.02,.25,.34),-.04,.0,'wood',.02,1.2);node(f'slate_{k+1}',tuple(sl(0,.16,.01)));prism(sl,rect(-.21,.02,.21,.3),0,.015,'trim',0,(.03,.045,.07));node();[sweep([(*sl(q*.18,.33,-.02),.014),(sx+q*.18,.88,TZC+1.74,.014)],'iron',3,2.) for q in(-1,1)]
# ---- Nine Lamps. They are alive, and they hate losing
LX,LZ=-6.0,1.7;LR=2.0;disc(LX,LZ,LR,.8,'parlor',lambda u,v:NINE(.5+.485*u,.5+.485*v),36,4,1.25);lathe([(LR+.12,.62),(LR+.16,.7),(LR+.14,.82),(LR+.02,.84),(LR-.02,.8)],'wood',36,(LX,0,LZ),tint=(1.,.75,.75));lathe([(.75,0),(.75,.1),(.4,.22),(.3,.45),(.5,.66),(LR+.1,.7)],'wood',14,(LX,0,LZ),tint=(.8,.6,.65))
sweep([(LX+(LR+.13)*sin(t),.76,LZ+(LR+.13)*cos(t),.035) for t in np.linspace(0,tau,33)],'brass',4,COPPER,False)
def lp(k):return LX+((k-1)%3-1)*.225*2*LR/.97*1.0,LZ+((k-1)//3-1)*.225*2*LR/.97
FACE=[0,1,2,1,0,2,2,0,1];LS=1.6
for k in range(1,10):
    x,z=lp(k);y=.8;Z_=lambda pr:[(a*LS,b*LS) for a,b in pr];node(f'lamp_{k}',(x,y,z));lathe(Z_([(.15,0),(.17,.03),(.1,.08)]),'brass',9,(x,y,z),tint=COPPER)
    lathe(Z_([(.1,.08),(.17,.16),(.18,.25),(.12,.35),(.08,.38)]),'trim',10,(x,y,z),tint=(.2,.2,.75));lathe(Z_([(.09,.37),(.1,.4),(.03,.45),(0,.46)]),'brass',8,(x,y,z),tint=COPPER)
    for q in(-1,1):sweep([(x+q*.17*LS,y+.2*LS,z,.018*LS),(x+q*.25*LS,y+.13*LS,z+.05*LS,.016*LS),(x+q*.24*LS,y+.05*LS,z+.1*LS,.02*LS)],'brass',4,COPPER)      # two small arms
    f=FACE[k-1]
    for q in(-1,1):
        c=(x+q*.066*LS,y+.275*LS,z+.172*LS);ball(c,.044*LS,'trim',7,4,1.7);ball((c[0]+[0,.009,-.009][f]*LS,c[1]+.016*LS,c[2]+.032*LS),.02*LS,'iron',5,3,.6);d_=.015*LS*(q if f==1 else -q if f==2 else 0);sweep([(c[0]-.04*LS,c[1]+.056*LS-d_,c[2]+.012*LS,.01*LS),(c[0]+.04*LS,c[1]+.056*LS+d_,c[2]+.012*LS,.01*LS)],'brass',3,1.3)
    m=[[(-.045,.2),(0,.178),(.045,.2)],[(-.04,.178),(0,.194),(.04,.178)],[(-.035,.18),(.04,.195)]][f];sweep([(x+a*LS,y+b*LS,z+.207*LS,.011*LS) for a,b in m],'iron',3,.8)
    node(f'flame_{k}',(x,y+.22*LS,z),f'lamp_{k}');pr=Z_([(.12,.075),(.19,.155),(.2,.25),(.135,.36)]);n=10                  # shown when this one is lit: the glass fills with light
    for a,b in zip(pr,pr[1:]):
        v0,v1=(a[1]/LS-.05)*3,(b[1]/LS-.05)*3
        for i in range(n):t0,t1=tau*i/n,tau*(i+1)/n;u0,u1=(.3,.7) if i%2 else (.7,.3);add('glow',[(x+a[0]*sin(t0),y+a[1],z+a[0]*cos(t0)),(x+a[0]*sin(t1),y+a[1],z+a[0]*cos(t1)),(x+b[0]*sin(t1),y+b[1],z+b[0]*cos(t1)),(x+b[0]*sin(t0),y+b[1],z+b[0]*cos(t0))],[GLASS(u0,v0),GLASS(u1,v0),GLASS(u1,v1),GLASS(u0,v1)])
    node(f'hood_{k}',(x,y+.02,z));lathe(Z_([(.262,.0),(.275,.03),(.25,.07),(.24,.27),(.19,.42),(.09,.51),(.03,.55),(.055,.61),(0,.65)]),'brass',11,(x,y,z),tint=COPPER);lathe(Z_([(.255,.01),(.23,.27),(.17,.41),(.01,.48)])[::-1],'iron',9,(x,y,z),tint=1.6);node()
for a,n in((-.55,7),(.75,9),(2.3,5)):leaves(LX+1.68*sin(a),.815,LZ+1.68*cos(a),n,.16)
for a in(-1.0,-.3,.4,1.1):stx,stz=LX+2.6*sin(a),LZ+2.6*cos(a);lathe([(.2,.0),(.24,.06),(.09,.14),(.09,.42),(.25,.5)],'wood',9,(stx,0,stz),tint=1.05);lathe([(.27,.49),(.28,.56),(.2,.62),(.01,.63)],'trim',9,(stx,0,stz),tint=GREEN)
LIGHTS.append([LX,2.3,LZ+.2,'#ffb050',5.2,1.5])
LIGHTS.append([TXC,2.6,TZC+.4,'#ffb050',5.2,1.3])
# ---- Tell Me a Lie: two chairs, one stand of cards, and a frog that croaks when somebody calls it
CX_,CZ_=5.75,4.3;disc(CX_,CZ_,1.42,.8,'trim',lambda u,v:(u*.42,v*.42),24,3,GREEN);lathe([(1.48,.66),(1.54,.74),(1.5,.84),(1.4,.84),(1.38,.8)],'wood',24,(CX_,0,CZ_),tint=(1.05,.75,.75));lathe([(.6,0),(.6,.1),(.22,.22),(.17,.5),(.4,.68),(1.48,.72)],'wood',10,(CX_,0,CZ_),tint=(.8,.6,.65))
sweep([(CX_+1.2*sin(t),.806,CZ_+1.2*cos(t),.012) for t in np.linspace(0,tau,25)],'brass',3,COPPER,False)
def cardat(nm,at,yaw,tip,s=1.):
    w,h=.2*s,.4*s;K=flat(at,yaw,tip);node(nm,at);fr=lambda u,v:CARD(.5+.5*u,v);bk=lambda u,v:CARD(.5*u,v)
    add('parlor',[K(-w,0,.006),K(w,0,.006),K(w,2*h,.006),K(-w,2*h,.006)],[bk(0,1),bk(1,1),bk(1,0),bk(0,0)],1.25);add('parlor',[K(w,0,-.006),K(-w,0,-.006),K(-w,2*h,-.006),K(w,2*h,-.006)],[fr(0,1),fr(1,1),fr(1,0),fr(0,0)],1.25);node()
St=flat((CX_-.05,.8,CZ_-.55));prism(flat((CX_-.05,.8,CZ_-.55),0,-pi/2+.0001),[(-.9,-.1),(.9,-.1),(1.0,.0),(.9,.1),(-.9,.1),(-1.0,0)],0,.07,'wood',.02,1.2);sweep([(*St(-.9,.1,.1),.022),(*St(.9,.1,.1),.022)],'brass',4,COPPER)
for s in(-1,1):sweep([(*q,.02) for q in curve([St(s*.92,.06,.05),St(s*1.08,.25,.03),St(s*1.0,.42,-.02),St(s*.9,.34,.0)],3)],'brass',4,COPPER)
for i in range(5):cardat(f'card_{i+1}',tuple(St(-.66+.33*i,.07,.015*i)),D(-10+5*i),D(32),.86)
for i in range(3):cardat(f'laid_{i+1}',(CX_-.5+.5*i,.815,CZ_+.95-.03*i),D(-8+8*i),pi/2-.001,.78)
fx,fz=CX_+.95,CZ_+.25;node('frog',(fx,.8,fz));ball((fx,.92,fz),.13,'brass',9,5,1.05,(1.1,.85,1.1));[ball((fx+s*.07,1.03,fz+.05),.045,'brass',6,4,1.2) for s in(-1,1)];[ball((fx+s*.075,1.04,fz+.085),.02,'iron',4,3,.8) for s in(-1,1)];[sweep([(fx+s*.1,.84,fz-.05,.05),(fx+s*.18,.82,fz+.05,.04),(fx+s*.16,.81,fz+.17,.02)],'brass',4,.9) for s in(-1,1)];sweep([(fx-.08,.93,fz+.125,.01),(fx,.915,fz+.15,.01),(fx+.08,.93,fz+.125,.01)],'iron',3,.8);node()
leaves(CX_-.95,.81,CZ_+.3,6,.16);leaves(CX_+.55,.81,CZ_+1.0,3,.15)
def chair(nm,x,z,yaw,c):
    node(nm,(x,0,z)) if nm else None;r=Matrix.Rotation(yaw,3,'Y');q=lambda u,y,w:tuple(V((x,0,z))+r@V((u,y,w)))
    for u in(-.24,.24):sweep([(*q(u,.5,.22),.035),(*q(u*1.1,0,.26),.028)],'wood',5,.95);sweep([(*q(u,0,-.26),.03),(*q(u,.52,-.22),.038),(*q(u*1.05,1.18,-.32),.032)],'wood',5,.95)
    box(q(0,.46,0),(.58,.08,.54),'wood',yaw,.02,1.1,True);box(q(0,.54,0),(.5,.08,.46),'trim',yaw,.03,c);K=flat(q(0,.72,-.24),yaw,D(10));prism(K,[(-.27,0),(.27,0),(.3,.38),(.16,.5),(0,.55),(-.16,.5),(-.3,.38)],-.03,.04,'trim',.02,c,back=True);prism(K,rect(-.15,.2,.15,.3),.04,.055,'brass',.01,1.3)
    if nm:node()
chair(None,CX_,CZ_+1.85,pi,WINE);chair(None,CX_,CZ_-1.85,0,(.35,.14,.5));chair('your_chair',2.75,1.2,-pi/2,(1.1,.75,.2));LIGHTS.append([CX_,2.2,CZ_+.2,'#ffb050',5.0,1.5])
# ---- hats he won. All of them
def hat(c,k,t):
    x,y,z=c
    if k==0:lathe([(.3,0),(.31,.02),(.17,.05),(.16,.3),(.17,.32),(.01,.33)],'trim',10,(x,y,z),tint=t);lathe([(.168,.06),(.175,.1),(.165,.12)],'cloth',10,(x,y,z),tint=1.2)
    if k==1:lathe([(.32,.0),(.33,.03),(.15,.06),(.13,.2),(.06,.36),(.1,.5),(.0,.56)],'trim',9,(x,y,z),tint=t)
    if k==2:lathe([(.2,0),(.22,.08),(.2,.2),(.1,.29),(.01,.31)],'trim',9,(x,y,z),tint=t);ball((x,y+.34,z),.07,'trim',6,4,CREAM)
    if k==3:lathe([(.34,.04),(.3,.0),(.16,.05),(.15,.16),(.01,.2)],'trim',10,(x,y,z),tint=t);sweep([(x+.12,y+.08,z+.1,.02),(x+.24,y+.3,z+.05,.05),(x+.4,y+.38,z,.01)],'trim',5,(1.2,.5,.3))
    if k==4:lathe([(.21,.0),(.21,.12),(.23,.14)],'brass',9,(x,y,z));[sweep([(x+.2*sin(a),y+.12,z+.2*cos(a),.03),(x+.22*sin(a),y+.28,z+.22*cos(a),.005)],'brass',4) for a in np.arange(6)*tau/6]
Hw=flat((-X,0,0),pi/2);HC=[WINE,(.05,.35,.38),(.95,.62,.2),(.35,.14,.5),(1.2,1.05,.85),(.16,.36,.12)]
for i in range(5):
    u=5.9-.85*i;y=3.1
    if y+.5>side_h(-u):continue
    sweep([(*Hw(u,y+.02,.0),.03),(*Hw(u,y+.06,.42),.03)],'wood',5,1.3);hat(tuple(Hw(u,y+.05,.42)),i%5,HC[(i*5)%6])
# ---- silly things you can win
PX_=7.05;PS=flat((PX_,0,ZN+.1))
for y in(1.2,2.15,3.1):prism(PS,rect(-1.6,y,1.6,y+.1),0,.55,'wood',.03,1.15);prism(PS,rect(-1.6,y-.04,1.6,y+.0),.45,.56,'brass',.01,COPPER)
for x in(-1.65,1.55):prism(PS,rect(x,1.05,x+.1,4.05),0,.58,'wood',.03,1.)
prism(PS,[(-1.8,4.0),(1.8,4.0),(1.2,4.35),(0,4.6),(-1.2,4.35)],0,.6,'wood',.04,1.1);at=lambda u,v:tuple(PS(u,v,.3))
x,y,z=at(0,3.2);lathe([(.24,0),(.24,.08),(.07,.14),(.06,.22),(.12,.27)],'brass',9,(x,y,z));ball((x,y+.42,z),.17,'brass',10,6,1.25,(.8,1,1));sweep([(x+(.16-.012*i)*sin(.62*i),y+.42+(.16-.012*i)*cos(.62*i),z+.15,.022) for i in range(11)],'brass',4,.75);[twoside([(x+s*.1,y+.5,z),(x+s*.5,y+.78,z+.03),(x+s*.48,y+.55,z+.06),(x+s*.2,y+.36,z+.02)],'brass',1.4,1.1) for s in(-1,1)]   # the snail that flew
x,y,z=at(-1.05,3.2);lathe([(.16,0),(.19,.05),(.19,.34),(.12,.42),(.13,.47)],'trim',9,(x,y,z),tint=(.25,.5,.55));add('glow',[(x+(.13 if i%2==0 else .055)*sin(tau*i/10),y+.22+(.13 if i%2==0 else .055)*cos(tau*i/10),z+.2) for i in range(10)][::-1],[GLASS(.5,.6)]*10)     # a star in a jar
hat(at(1.05,3.2),3,(.05,.35,.38))
x,y,z=at(-1.1,2.25);ball((x,y+.2,z),.21,'cloth',9,5,1.25,(1.2,.85,.9));[ball((x+s*.12,y+.4,z+.1),.05,'trim',6,4,1.4) for s in(-1,1)];[ball((x+s*.12,y+.41,z+.145),.022,'iron',4,3,1.) for s in(-1,1)];[sweep([(x+s*.2,y+.2,z+.05,.05),(x+s*.36,y+.34,z+.08,.07),(x+s*.26,y+.5,z+.08,.02)],'cloth',5,1.25) for s in(-1,1)]     # a stuffed crab
x,y,z=at(-.3,2.25);box((x,y,z),(.42,.26,.34),'wood',.1,.03,(1.1,.6,.7));box((x,y+.26,z),(.44,.05,.36),'brass',.1,.02);sweep([(x+.2,y+.14,z+.1,.02),(x+.36,y+.14,z+.1,.02),(x+.36,y+.26,z+.1,.02)],'brass',4)                                         # a song in a box
x,y,z=at(.45,2.25);sweep([(x,y+.02,z,.09),(x,y+.3,z,.09),(x,y+.46,z,.1)],'wood',7,(1.,.7,.6));sweep([(x,y+.07,z,.09),(x,y+.07,z+.2,.07)],'wood',7,(1.,.7,.6))                                                                                                  # the other left boot
x,y,z=at(1.1,2.25)
for i in range(6):
    a,b=tau*i/6,tau*(i+1)/6
    for r0,h0,r1,h1 in((.07,.02,.18,.18),(.18,.18,.03,.46)):add('glow',[(x+r0*sin(a),y+h0,z+r0*cos(a)),(x+r0*sin(b),y+h0,z+r0*cos(b)),(x+r1*sin(b),y+h1,z+r1*cos(b)),(x+r1*sin(a),y+h1,z+r1*cos(a))],[SEA(.3+.4*(i%2),.35)]*4)
for i,c in enumerate((WINE,(.05,.35,.38),(1.1,.75,.2),(.35,.14,.5),CREAM)):
    x,y,z=at(-1.2+.6*i,1.3);k=i%3
    if k==0:lathe([(.14,0),(.17,.1),(.08,.24),(.05,.36),(.07,.38)],'trim',8,(x,y,z),tint=c)
    if k==1:box((x,y,z),(.36,.24,.3),'trim',.2,.03,c);rope([(x-.18,y+.12,z+.16),(x,y+.12,z+.17),(x+.18,y+.12,z+.16)],.02,4,1)
    if k==2:ball((x,y+.17,z),.17,'trim',8,5,c)
LIGHTS.append([PX_,2.7,-5.6,'#ffb050',3.6,.9])
# ---- the bar: a boat's side of green sea glass
BX=7.35;pts=[(BX+.6,-4.6),(BX+.05,-3.9),(BX-.05,-2.6),(BX,-1.4),(BX+.3,-.3),(BX+.95,.6),(BX+1.9,1.15),(BX+2.5,1.35)];C2=[(p[0],p[2]) for p in curve([(a,0,b) for a,b in pts],3)]
for i,((x0,z0),(x1,z1)) in enumerate(zip(C2,C2[1:])):
    t=V((x1-x0,0,z1-z0));l=t.length;t/=l;nx=V((-t.z,0,t.x));o=V((x0,0,z0));e=lambda q,y,w:tuple(o+t*(l*q)+V((0,y,0))+nx*w)
    T_=V(e(1,0,0))-V(e(0,0,0));fwd=1 if T_.cross(V((0,1,0))).dot(nx)>0 else -1;lean=lambda y:.22*y**1.6
    for j in range(3):
        y0,y1=.14+.28*j,.14+.28*(j+1);w=(i*.37+j*.21)%1;add('glow',[e(0,y0,lean(y0)),e(1,y0,lean(y0)),e(1,y1,lean(y1)),e(0,y1,lean(y1))][::fwd],[SEA(.08+.3*w,.1+.28*j),SEA(.38+.3*w,.1+.28*j),SEA(.38+.3*w,.36+.28*j),SEA(.08+.3*w,.36+.28*j)][::fwd]);sweep([(*e(0,y1,lean(y1)+.01),.022),(*e(1,y1,lean(y1)+.01),.022)],'iron',3,1.4,False)
    sweep([(*e(0,.14+.28*j,lean(.14+.28*j)+.01),.024) for j in range(4)],'iron',3,1.4,False)
    for q,m,tn in(([e(-.02,0,.1),e(1.02,0,.1),e(1.02,.14,.1),e(-.02,.14,.1)],'wood',.7),([e(-.02,.98,.36),e(1.02,.98,.36),e(1.02,1.12,.36),e(-.02,1.12,.36)],'wood',1.25),([e(-.02,1.12,.36),e(1.02,1.12,.36),e(1.02,1.12,-.3),e(-.02,1.12,-.3)],'wood',1.2)):add(m,q[::fwd],None,tn)
    add('wood',[e(0,0,-.28),e(1,0,-.28),e(1,1.1,-.28),e(0,1.1,-.28)][::-fwd],None,.7);sweep([(*e(0,1.1,.37),.045),(*e(1,1.1,.37),.045)],'brass',5,COPPER,False)
for k in range(3):LIGHTS.append([BX-1.0,.6,-3.6+1.5*k,'#2fe8ad',2.4,.8])
STO=[(BX-1.05,-3.7),(BX-1.05,-2.55),(BX-.95,-1.4),(BX-.55,-.2)]
for x,z in STO:lathe([(.22,0),(.24,.05),(.07,.12),(.06,.62),(.2,.7),(.24,.74)],'brass',8,(x,0,z),tint=COPPER);lathe([(.25,.72),(.27,.8),(.2,.88),(.01,.9)],'trim',9,(x,0,z),tint=GREEN)
Eb=flat((X,0,-2.6),-pi/2)
for k,y in enumerate((1.35,2.15)):prism(Eb,rect(-2.0,y,(2.2 if k==0 else 1.4),y+.09),0,.42,'wood',.02,1.2)
for i in range(16):
    k=0 if i<9 else 1;u=-1.8+.46*(i if k==0 else i-9);p=Eb(u,(1.44,2.24)[k],.22);r=[.09,.12,.075][i%3];h=[.38,.26,.46][(i*2)%3];j3=(i*7)%3;n=6;mt='glow' if j3<2 else 'signs';cu=(lambda a,b:(SEA,GLASS)[j3](a,b)) if j3<2 else (lambda a,b:(((i*2)%3+.35+.3*a)/3,(((i//2)%2)+.4+.2*b)/2))
    for r0,y0,r1,y1 in((r,0,r,h*.62),(r,h*.62,.035,h*.8),(.035,h*.8,.04,h)):
        for j in range(n):a,b=tau*j/n,tau*(j+1)/n;add(mt,[(p.x+r0*sin(a),p.y+y0,p.z+r0*cos(a)),(p.x+r0*sin(b),p.y+y0,p.z+r0*cos(b)),(p.x+r1*sin(b),p.y+y1,p.z+r1*cos(b)),(p.x+r1*sin(a),p.y+y1,p.z+r1*cos(a))],[cu(.2+.3*(j%2),y0/h),cu(.5+.3*(j%2),y0/h),cu(.5+.3*(j%2),y1/h),cu(.2+.3*(j%2),y1/h)])
    ball((p.x,p.y+h+.02,p.z),.05,'wood',5,3,1.3)
p=(BX+.15,1.12,-2.1);sweep([(*q,r) for q,r in zip(curve([(p[0]+.1,p[1],p[2]),(p[0]+.1,p[1]+.35,p[2]),(p[0]-.1,p[1]+.55,p[2]),(p[0]-.34,p[1]+.42,p[2])],3),np.linspace(.09,.075,10))],'brass',7,1.1);ball((p[0]-.38,p[1]+.38,p[2]),.11,'brass',8,5,1.1);sweep([(p[0]+.05,p[1]+.55,p[2],.03),(p[0]+.12,p[1]+.78,p[2],.06),(p[0]+.02,p[1]+.88,p[2],.01)],'brass',4,1.1)      # a fish for a tap
sx,sz=BX+1.0,.05;lathe([(.2,0),(.3,.1),(.33,.28),(.36,.32),(.3,.32),(.29,.26),(.01,.27)],'brass',12,(sx,1.12,sz),tint=COPPER);lathe([(.29,.265),(.01,.28)],'trim',12,(sx,1.12,sz),tint=(1.05,.5,.16));[bowl((sx+.75+.05*i,1.12+.085*i,sz+.65),.15,CREAM if i%2 else (.35,.7,.75)) for i in range(4)];bowl((BX+.3,1.12,-.85),.16,CREAM,(1.05,.5,.16))      # the soup
for x,z in((BX-.0,-3.2),(BX+.02,-1.5)):lathe([(.07,0),(.09,.02),(.1,.2),(.085,.2),(.075,.05),(.01,.05)],'trim',8,(x,1.12,z),tint=(1.2,.9,.7))
lamp((BX+.35,1.14,-4.0),.6,1.1,radius=3.2);lamp((BX+2.1,1.14,.95),.6,1.1,radius=3.2)
# ---- Merry stands in the middle, or sits
barrel(-2.75,-.15,0,.44,.72,(.95,.75,.8));lathe([(.36,.72),(.42,.78),(.36,.88),(.01,.9)],'trim',10,(-2.75,0,-.15),tint=WINE);barrel(-9.1,5.7,0,.5,1.05);barrel(-8.1,6.2,0,.42,.85,(.8,.7,.75))
for i in range(6):a=i*1.1;ball((-9.1+.24*sin(a),1.07+.05*(i%2),5.7+.24*cos(a)),.1,'trim',6,4,(.3,.6,.85) if i%2 else (.95,.55,.35),(1.9,.6,.8))
box((9.1,0,6.0),(.95,.62,.8),'wood',.2,.04,(.9,.75,.8));
for x in(-2.2,2.6):bush((x,.42,6.3),.4,14,None,.6,.55);lathe([(.24,0),(.3,.3),(.33,.34),(.26,.33)],'brass',9,(x,0,6.3),tint=COPPER)
for x,z,y,s in((-9.35,-1.3,3.4,1.),(9.3,-5.4,4.0,.9)):lamp((x,y,z),s,1.1,radius=4.6);sweep([(x,y+s*1.05,z,.02),(x+(.5 if x>0 else -.55),y+s*1.05+.55,z,.03)],'iron',4,2.)
# ---- clips
def lane(k,p):
    x0,z0=LANE(k,0)
    def f(t):x,z=LANE(k,min(1,max(0,p(t))));return (x-x0,0,z-z0)
    return f
step=lambda v:(lambda t:v*(t+.016*sin(t*70)));cl=lambda a:max(0.,min(1.,a));sm=lambda a:cl(a)**2*(3-2*cl(a))
def fly(t):a=lane(2,step(.62))(min(t,.6));u=cl((t-.6)/.4);return (a[0]+.3*sin(u*4)*u,1.5*u**1.4,a[2]-1.35*u**1.3)
race={(f'snail_{k+1}','translation'):lane(k,step(v)) for k,v in((0,.86),(1,.93),(3,.8),(4,.9))};race[('snail_3','translation')]=fly;race[('snail_3','rotation')]=lambda t:(.35*cl((t-.6)*6)*(1-t)*2,0,0)
race[('wings_3','rotation')]=lambda t:(0,0,.35*sin(t*70)*(1 if t>.55 else 0));race.update({(f'wings_{k}','scale'):(lambda t,k=k:((1,1,1) if k==3 and t>.5 else (.001,)*3)) for k in range(1,6)})
LIT3=(2,6,7);hq=lambda k,t:sm((t*6-.25*k)/.5)-sm((t*6-4.6-.05*k)/.5);HAT=dict(move=[0,.68,-.07],turn=[-.3,0,0],scale=.36)
lampclip={(f'hood_{k}','rotation'):(lambda t,k=k:(-.3*hq(k,t),0,0)) for k in range(1,10)};lampclip.update({(f'hood_{k}','translation'):(lambda t,k=k:(0,.68*hq(k,t)+.35*sin(pi*hq(k,t)),-.07*hq(k,t))) for k in range(1,10)});lampclip.update({(f'hood_{k}','scale'):(lambda t,k=k:(1-.64*hq(k,t),)*3) for k in range(1,10)});lampclip.update({(f'flame_{k}','scale'):(lambda t,k=k:((1,1,1) if k in LIT3 else (.001,)*3)) for k in range(1,10)});lampclip.update({(f'lamp_{k}','rotation'):(lambda t,k=k:(0,.2*sin(t*tau*3+k),.08*sin(t*tau*6+k)*(1 if k in LIT3 else .3))) for k in range(1,10)})
beat=lambda k,n:(lambda t:(0,.07*abs(sin(tau*n*t+k)),0))
clips={'waves':(6,{**{(f'wave_{k}','translation'):(lambda t,k=k:(.22*sin(tau*t+k*2.1),.05*sin(tau*2*t+k),0)) for k in(1,2,3)},('toy_moon','rotation'):lambda t:(0,0,.07*sin(tau*t))},8,True),
 'band':(2,{**{(f'crab_{k}','translation'):beat(k*.4,2) for k in(1,2,3)},('crab_1','rotation'):lambda t:(0,.16*sin(tau*t),.05*sin(tau*4*t)),('crab_2','rotation'):lambda t:(0,.1*sin(tau*t+1),.12*sin(tau*t)),('crab_3','rotation'):lambda t:(0,.22*sin(tau*2*t),.07*sin(tau*2*t+1))},16,True),
 'race':(8,race,12,False),'lamps':(6,lampclip,12,False),
 'curtain':(6,{(n,'scale'):(lambda t:(1+3.2*(sm(t/.25)-sm((t-.7)/.25)),1,1)) for n in('curtain_l','curtain_r')},12,False)}
r2=lambda q:[round(float(v),3) for v in q]
games=dict(lamps=dict(name='Nine Lamps',at=[LX,LZ],lit=3,odds=[[3,9],[2,8],[1,7]],all=[1,84],truth=[2,3],lamps=[f'lamp_{k}' for k in range(1,10)],hoods=[f'hood_{k}' for k in range(1,10)],flames=[f'flame_{k}' for k in range(1,10)],open=HAT,where=[r2((lp(k)[0],1.0,lp(k)[1])) for k in range(1,10)]),
 derby=dict(name='The Snail Derby',at=[TXC,TZC],snails=[f'snail_{k+1}' for k in range(5)],wings=[f'wings_{k+1}' for k in range(5)],slates=[dict(node=f'slate_{k+1}',at=r2((TXC-1.6+3.2*(.12+.19*k),round(.56+.16*cos(D(38)),3),round(TZC+1.98-.16*sin(D(38)),3))),size=[.42,.28],tilt=round(-D(40),3)) for k in range(5)],y=.875,lanes=[[r2(LANE(k,i/12)) for i in range(13)] for k in range(5)],flies=[1,50]),
 lie=dict(name='Tell Me a Lie',at=[CX_,CZ_],cards=[f'card_{k}' for k in range(1,6)],laid=['laid_1','laid_2','laid_3'],frog='frog',merryCalls=[6,10]))
blocks=[[STX,-5.75,7.2,2.6],[TXC,TZC,3.7,3.7],[LX,LZ,4.3,4.3],[CX_,CZ_,3.1,3.1],[8.75,-1.75,3.0,5.9],[.95,-2.7,3.7,.6],[PX_,-6.65,3.5,.8],[-2.75,-.15,.9,.9],[-8.7,5.95,1.9,1.4],[9.1,6.0,1.1,1.0]]
deliver('merry_house',blocks,[-2.6,3.6],clips,dict(name='The Fair Chance',room=True,noShadow=['walls','floor'],hidden=[f'wings_{k}' for k in range(1,6)]+['laid_1','laid_2','laid_3','your_chair'],walk=dict(x=[-9.6,9.6],z=[-6.5,6.7]),games=games,
 spots=dict(door=[DX,-5.6],merry=[-2.9,.8],barrel=[-2.75,.9,-.15],bar=[5.7,-2.0],barkeeper=[8.7,-2.4],stage=[STX,.51,-4.8],lampsSeat=[LX,LZ+2.75],derbySeat=[TXC,TZC+2.5],lieSeat=[CX_,CZ_+1.85],lieOther=[CX_,CZ_-1.85],prizes=[6.4,-5.2],odds=[OX,-5.6],soup=[sx,1.6,sz],yourChair=[2.75,1.2],audience=[[x,.49,-2.7] for x in(-.42,.42,1.48,2.32)],stools=[[round(a,2),.9,b] for a,b in STO])),ao=2.0,rays=20,ground=False,max_lights=8)
