"""Places of the main story, outdoors. Run: places.py [forge house_on_its_side long_table carving marls_yard]
forge              Jo Tarrow's, in the dry riverbed. The wreck of a boat stands on its nose and is the chimney. The chain sleeps behind it, one link short.
                   Nodes: chain, last_link (hot, on the anvil), loose_links (hidden: after quest 5), bellows. Clip: work.
house_on_its_side  Thea Morrow's house, as the flood put it down. The door is on top. The washing still hangs the way the house thinks is down.
long_table         forty feet, seven tables that don't match, laid ACROSS the brass line: the north half flat, the south half going down the steps.
                   Nodes part_1..7 (JSON says how far each one goes down), food_constance / food_corvin / food_all (show one), bread, tholes_chair.
carving            13 m: forty people on one rope, and one more at the end with his back to us, holding it in one hand like a leash.
marls_yard         a stonecutter's yard with people half out of their stones.
old_well           the well beside the bell tower that the moon's rope goes down into. Nodes: lid_on, or lid_off + deep (open, glowing red); sash (tied on
                   after main quest 3), claw (a loop that has come up over the edge: main quest 7)."""
import sys,subprocess
ALL=['forge','house_on_its_side','long_table','carving','marls_yard','old_well']
which=sys.argv[1:]
if len(which)!=1:
    for w in which or ALL:
        if subprocess.run([sys.executable,__file__,w]).returncode:sys.exit(1)
    sys.exit()
from room_kit import *
which=which[0];rng.seed(ALL.index(which)*9+4)
class xf:
    """with xf(f): everything built inside goes through f(point) -> point."""
    def __init__(s,f):s.f=f
    def __enter__(s):s.n={k:len(v['faces']) for k,v in nodes.items()};s.l=len(LIGHTS)
    def __exit__(s,*a):
        for k,v in nodes.items():
            for i in range(s.n.get(k,0),len(v['faces'])):f=v['faces'][i];v['faces'][i]=(f[0],[V(s.f(p)) for p in f[1]],*f[2:])
            if k not in s.n:v['pivot']=tuple(s.f(V(v['pivot'])))
        for l in LIGHTS[s.l:]:l[:3]=list(s.f(V(l[:3])))
CORAL=(1.05,.62,.42);SLATE=(.12,.13,.3);HOT=(1.6,.5,.12)
def pebbles(r0,r1,n,t=(.5,.44,.52),s0=.06,s1=.26,sq=1.,cx=0,cz=0):
    for i in range(n):a=rng.uniform(0,tau);r=sqrt(rng.uniform(r0*r0,r1*r1));s=rng.uniform(s0,s1);ball((cx+r*sin(a),s*.12,cz+r*sq*cos(a)),s,'trim',7,3,mul(t,rng.uniform(.7,1.25)),(1.25,.5,rng.uniform(.8,1.1)))
def limb(M,P,mat,t,n=6):sweep([(*M(a,b,c),r) for a,b,c,r in P],mat,n,t)

if which=='forge':
    pebbles(.5,5.6,70,(.42,.38,.5));IR=(.10,.11,.2)
    # the boat that is a chimney: bow up, keel to the north, its open side to us
    L=6.1
    def shell(a,b,o=0.):                                     # a -1..1 across, b 0 foot .. 1 bow
        w=(1.55-.12*o)*(1-max(0,(b-.42)/.58)**2.1);z=-2.35-(1.15-.1*o)*cos(a*pi/2)**.75*(1-.55*b**2)+.35*b;return V((w*sin(a*pi/2),.1+L*b,z))
    for k in range(9):
        a0,a1=-1+2*k/9,-1+2*(k+1)/9
        for j in range(8):
            b0,b1=j/8,(j+1)/8;t=mul((.05,.24,.29) if k in(0,8) or j>6 else (.50,.36,.40),rng.uniform(.78,1.2));P=[shell(a0,b0),shell(a1,b0),shell(a1,b1),shell(a0,b1)]
            if (P[2]-P[3]).length<.01:P=P[:3]
            uv=[(a0*.8,0),(a1*.8,0),(a1*.8,.9),(a0*.8,.9)][:len(P)];uv=[(u,v+j*.9) for u,v in uv];add('wood',P[::-1],uv[::-1],t);Q=[p+V((0,0,.09)) for p in P];add('wood',Q,uv,mul((.24,.15,.22),1.-.55*(b0<.4)))
    for s in(-1,1):sweep([(*shell(s,b),.09) for b in np.linspace(0,1,10)],'wood',5,(1.1,.75,.55))
    for b in(.32,.55,.76):sweep([(*(shell(a,b)+V((0,0,.12))),.06) for a in np.linspace(-1,1,9)],'wood',5,(.7,.42,.36))
    sweep([(*(shell(0,b)-V((0,0,.08))),.1) for b in np.linspace(0,1,8)],'wood',5,(.8,.5,.4));p=shell(0,1);sweep([(p.x,p.y-.1,p.z,.1),(p.x,p.y+.35,p.z+.05,.07)],'brass',6);ball((p.x,p.y+.42,p.z+.06),.11,'brass',7,4)
    # hearth of river stones, and what is in it
    for r_ in range(3):
        n=13
        for i in range(n):a=tau*(i+.5*(r_%2))/n;ball((1.12*sin(a),.18+.27*r_,-1.75+.82*cos(a)),.27,'trim',7,4,mul((.55,.42,.48),rng.uniform(.75,1.2)),(1.05,.75,.85))
    lathe([(1.0,.86),(.01,.88)],'trim',14,(0,0,-1.75),tint=(.05,.03,.06),ratio=.72)
    for i in range(24):a=i*2.4;r=.17*sqrt(i);h=1.02-.22*r/.8;p=(r*sin(a),h,-1.75+.72*r*cos(a));ball(p,.14,'trim',5,3,(.07,.05,.09) if i%3==0 else mul(HOT,rng.uniform(.6,1.1)),(1,.8,1))
    for i in range(9):a=i*2.4;r=.2*sqrt(i);flame(r*sin(a),.98,-1.75+.6*r*cos(a),1.25-.2*sqrt(i)+.12*(i%2),.24,.12*(-1)**i,.5*sin(i*2))
    LIGHTS+=[[0,1.7,-1.1,'#ff9a3c',6.5,2.0],[0,1.0,.1,'#ff9a3c',4.6,1.]]
    node('bellows',(-1.5,.7,-1.7));Mb=flat((-1.95,.62,-1.6),D(100));[box((-1.95,.45+.15*i,-1.6),(1.1-.03*abs(i-2),.13,.72),'cloth' if i%2 else 'wood',D(8),.03,1. if i%2 else (.8,.5,.4)) for i in range(5)];sweep([(-1.45,.75,-1.63,.13),(-1.0,.8,-1.72,.06)],'brass',7);sweep([(-2.45,1.2,-1.55,.04),(-3.0,1.55,-1.5,.045)],'wood',5,1.1);node()
    # anvil on a stump, and the last link, which she makes every day
    AX,AZ=.35,.55;lathe([(.55,-.05),(.5,.1),(.44,.55),(.46,.62),(.01,.63)],'wood',11,(AX,0,AZ),tint=(.8,.5,.4));lathe([(.46,.22),(.49,.28),(.45,.34)],'trim',11,(AX,0,AZ),tint=IR)
    box((AX,.62,AZ),(.62,.14,.42),'trim',0,.04,IR);box((AX,.74,AZ),(.34,.18,.26),'trim',0,.03,IR);box((AX,.9,AZ),(.95,.2,.4),'trim',0,.05,mul(IR,1.35));sweep([(AX-.45,1.0,AZ,.15),(AX-.75,1.03,AZ,.1),(AX-1.0,1.08,AZ,.015)],'trim',7,mul(IR,1.25))
    def link(at,L_,W,r,yaw=0,mat='trim',t=IR,flat_=True,tilt=0,n=7,m=12):
        R_=Matrix.Rotation(yaw,3,'Y')@Matrix.Rotation(tilt,3,'X');P=[]
        for i in range(m+1):a=tau*i/m;x=(L_/2-W/2)*(1 if cos(a)>0 else -1)*(1 if abs(cos(a))>.01 else 0)+W/2*cos(a);z=W/2*sin(a);P.append((*(V(at)+R_@V((x,0,z))),r))
        sweep(P,mat,n,t,False)
    node('last_link',(AX,1.2,AZ));link((AX+.05,1.2,AZ),.86,.5,.095,.2,'glow',1.);LIGHTS.append([AX,1.6,AZ+.5,'#ff9a3c',2.6,1.1]);node()
    # the chain, back and forth across the gravel, like something asleep
    node('chain',(0,0,-5));P=curve([(-4.3,0,-1.2),(-4.9,0,-3.0),(-3.4,0,-4.5),(0,0,-4.75),(3.2,0,-4.4),(4.7,0,-3.1),(3.5,0,-1.9),(2.6,0,-.7),(3.7,0,.5),(4.5,0,1.7),(3.5,0,2.9),(2.2,0,3.2)],6)
    d=[0];[d.append(d[-1]+hypot(b[0]-a[0],b[2]-a[2])) for a,b in zip(P,P[1:])];n=int(d[-1]/.88)
    for i in range(n):
        q=(i+.5)*d[-1]/n;x,z=np.interp(q,d,[p[0] for p in P]),np.interp(q,d,[p[2] for p in P]);x2,z2=np.interp(q+.1,d,[p[0] for p in P]),np.interp(q+.1,d,[p[2] for p in P]);yaw=atan2(-(z2-z),x2-x);up=i%2;link((x,.17+(.2 if up else 0),z),1.24,.72,.135,yaw,'trim',mul(IR,rng.uniform(.85,1.3)),tilt=pi/2*.86 if up else rng.uniform(-.1,.1),n=6,m=10)
    node('loose_links',(3,0,1));[link((3.4+.62*sin(i*2.4)*sqrt(i)*.42,.16+.2*(max(0,9-i)//2),1.4+.62*cos(i*2.4)*sqrt(i)*.42),1.2,.7,.13,i*1.3,'trim',mul(IR,rng.uniform(.9,1.3)),tilt=rng.uniform(-.5,.5),n=6,m=10) for i in range(16)];node()
    # the ones with names: Winifred, Little Paul, the Twins, and Sorry
    for s in(-1,1):sweep([(-3.1+s*.95,0,.65,.07),(-3.1+s*.95,1.65,.45,.055)],'wood',5,(.8,.5,.4))
    for y in(1.0,1.55):sweep([(-4.1,y,.52,.045),(-2.1,y,.52,.045)],'wood',5,(.9,.55,.45))
    for x,h,w,l in((-3.85,1.12,.46,1.3),(-3.4,.72,.2,.7),(-3.05,.8,.27,.85),(-2.78,.8,.27,.85)):sweep([(x,1.72-.0,.66,.03),(x,1.72-l,.72,.034)],'wood',5,1.3);box((x,1.62-.02,.66),(w,.24*(w/.3)**.5,.2),'trim',0,.04,mul(IR,1.6));box((x,.98,.6),(.22,.12,.02),'trim',.0,.01,1.4)
    for q in(-1,1):sweep([(-2.4+q*.03,1.68,.66,.022),(-2.4+q*.05,1.2,.7,.024),(-2.4-q*.05,1.05,.7,.026),(-2.4-q*.02,.86,.7,.02)],'trim',4,mul(IR,1.6))
    barrel(1.85,-.25,0,.4,.8,(.75,.5,.45));lathe([(.33,.74),(.01,.75)],'trim',12,(1.85,0,-.25),tint=(.03,.12,.17));box((-2.9,0,-3.1),(1.3,.5,.9),'wood',.2,.05,(.6,.38,.36));[ball((-2.9+rng.uniform(-.5,.5),.55,-3.1+rng.uniform(-.3,.3)),.15,'trim',5,3,(.05,.045,.08)) for i in range(14)]
    # a stool, a lunch, a coat hung on the boat; a sail for a bit of shade
    lathe([(.24,.42),(.27,.48),(.01,.5)],'wood',9,(1.55,0,1.75));[sweep([(1.55+.18*sin(a),.44,1.75+.18*cos(a),.03),(1.55+.26*sin(a),0,1.75+.26*cos(a),.03)],'wood',4,.9) for a in(0,2.1,4.2)];box((1.55,.5,1.75),(.3,.05,.22),'cloth',.3,.01);ball((1.57,.6,1.75),.07,'trim',6,4,(1.2,.75,.12))
    lamp(bracket((-1.42,3.1,-2.25),(-.55,0,.85),1.),1.1,1.2,radius=6);lamp((1.36,2.0,-2.0),.8,.9,radius=4)
    bush((-3.7,.2,2.6),(.5,.4,.5),16,None,.4,.6);bush((4.9,.2,-.6),(.5,.4,.5),14,None,.3,.6)
    deliver('forge',[[0,-2.3,3.2,2.6],[AX,AZ,1.3,.8],[-3.1,.55,2.2,.6],[1.85,-.25,.9,.9],[-2.9,-3.1,1.4,1.0],[0,-4.7,6.8,1.0],[3.9,-2.6,2.0,1.6]],[-.7,2.3],{'work':(3,{('bellows','scale'):lambda t:(1,.78+.24*cos(tau*t),1),('last_link','rotation'):lambda t:(0,.03*sin(tau*2*t),0)},10,True)},
        dict(hidden=['loose_links'],smoke=[round(v,2) for v in shell(0,.98)],spots=dict(jo=[-.4,1.5],chain=[2.0,1.8],coal=[-1.9,-3.2])),ao=2.0,rays=22,max_lights=4)

if which=='house_on_its_side':
    # built upright, then laid down: the house's own up points east. Width 6.4 (this becomes its height), depth 5.4, eaves 4.6
    Wd,Dp,H=6.0,5.2,4.5;FR=Dp/2;pale=(.95,.86,.88);LIE=D(-83);n0=0
    G=(lambda R_:(lambda p:R_@(V(p)-V((-Wd/2,0,0)))))(Matrix.Rotation(LIE,3,'Z'))
    lay=lambda p:(lambda q:V((q.x-3.3,q.y+Wd-.42,q.z)))(G(p))
    with xf(lay):
        for yaw,w,d,st in((0,Wd,Dp,1.1),(-pi/2,Dp,Wd,1.2),(pi/2,Dp,Wd,2.4),(pi,Wd,Dp,2.4)):
            M=flat((d/2*sin(yaw),0,d/2*cos(yaw)),yaw);grid(M,-w/2,0,w/2,H,step=st,tint=pale);prism(M,rect(-w/2-.08,-.15,w/2+.08,.45),-.05,.16,'trim',.06,(.8,.7,.76))
            if st<2:
                prism(M,rect(-w/2-.05,2.35,w/2+.05,2.6),-.05,.15,'wood',.04,(.8,.5,.45))
                for s in(-1,1):[prism(M,rect(min(s*w/2,s*(w/2-(.62 if i%2 else .4))),.45+i*.58,max(s*w/2,s*(w/2-(.62 if i%2 else .4))),.45+(i+1)*.58-.02),-.02,.1,'trim',.03) for i in range(7)]
        add('stone',[(-Wd/2,0,-FR),(Wd/2,0,-FR),(Wd/2,0,FR),(-Wd/2,0,FR)],None,(.3,.24,.32));[box((-2.2+1.45*i,-.32,0),(.22,.3,Dp-.3),'wood',0,.04,(.6,.38,.36)) for i in range(4)]
        Mf=flat((0,0,FR));window(Mf,-1.65,.95,.95,1.25,th=.2,n=7,shutters=True,box_=False);window(Mf,1.55,.95,.95,1.25,th=.2,n=7,shutters=True);window(Mf,-1.6,3.0,.85,1.1,th=.18,n=7);window(Mf,0,3.0,.85,1.1,th=.18,n=7);window(Mf,1.6,3.0,.85,1.1,th=.18,n=7,shutters=False)
        # the front door is in the wall that is now the roof
        Mw=flat((-Wd/2,0,0),-pi/2);q=archline(1.25,2.15,8);add('glow',[Mw(*a,.03) for a in q],[GLASS(.5+a[0]*.3,.5+(a[1]-1)*.2) for a in q]);voussoirs(Mw,1.25,2.15,.25,0,.2,9,legs=2);prism(Mw,rect(-.95,-.05,.95,.12),0,.75,'trim',.05)
        Hd=flat(tuple(Mw(-.62,.12,.12)),D(158));prism(Hd,[(a[0]+.6,a[1]) for a in archline(1.2,2.0,8)],-.05,.05,'wood',.02,(.35,.75,.75),back=True);prism(Hd,rect(.35,1.15,.85,1.4),.05,.08,'brass',.01,1.3);window(Mw,-1.7,1.0,.8,1.2,th=.18,n=5,bevel=0);window(Mw,1.75,3.1,.7,1.0,th=.18,n=5,bevel=0)
        # the roof now stands on end, its tiles full of gravel and grass
        ov=.5
        for s in(1,-1):tiles((lambda a,b,s=s:((-Wd/2-ov+(Wd+2*ov)*a)*s,H-.1+2.55*b-.2*sin(b*pi),s*(FR+ov)*(1-b))),6,7,Wd+2*ov,3.9,.11,tint=(.95,.85,.9))
        for s in(-1,1):add('stone',[(s*Wd/2,H,-FR*s),(s*Wd/2,H,FR*s),(s*Wd/2,H+2.4,0)] if s<0 else [(Wd/2,H,FR),(Wd/2,H,-FR),(Wd/2,H+2.4,0)],None,pale)
        sweep([(-Wd/2-ov,H+2.55,0,.16),(Wd/2+ov,H+2.55,0,.16)],'trim',6);[sweep([(s*(Wd/2+ov),H-.05,FR+ov,.09),(s*(Wd/2+ov),H+2.5,0,.09)],'wood',5,(.8,.5,.45)) for s in(-1,1)]
        box((-1.5,H+.9,-.9),(.85,2.6,.8),'stone',0,.06,pale);box((-1.5,H+3.45,-.9),(1.08,.18,1.02),'trim',0,.05);lathe([(.17,0),(.15,.35),(.2,.42)],'roof',8,(-1.5,H+3.6,-.9))
        window(flat((-Wd/2,0,0),-pi/2),0,H+.35,.6,.8,th=.15,n=5,bevel=0,sill=False)
    LIGHTS+=[[-.8,6.7,.2,'#ffb050',4.5,1.4],[-1.4,4.3,FR+1.0,'#ffb050',3.6,1.1],[-1.4,1.2,FR+1.0,'#ffb050',3.4,.9],[1.1,2.7,FR+1.,'#ffb050',3.4,.8]]
    # window boxes that somebody turned the right way up; flowers know which way is up
    for x,y in((-2.35,.4),(-2.35,3.6)):box((x+.05,y,FR+.35),(.95,.26,.36),'wood',0,.03,(.8,.5,.45));bush((x+.05,y+.4,FR+.4),(.5,.25,.25),12,None,.8,.5)
    # the ladder up to the front door, the bell rope, a doormat on the wall
    Lx=-3.95
    for s in(-1,1):sweep([(Lx-1.0,-.05,.4+s*.3,.05),(Lx+.55,6.35,.1+s*.3,.045)],'wood',5,1.15)
    for i in range(13):t=(i+.7)/13.4;sweep([(Lx-1.0+1.55*t,6.4*t,.4-.3*t-.3,.035),(Lx-1.0+1.55*t,6.4*t,.4-.3*t+.3,.035)],'wood',4,1.2)
    # the washing hangs the way the house thinks is down
    p0,p1=V((2.55,5.9,1.6)),V((6.6,1.0,4.3));sweep([(6.6,-.1,4.3,.08),(6.6,2.2,4.3,.06)],'wood',6,.9);p1=V((6.6,2.05,4.3));p0=V((2.0,6.35,1.9));LN=[p0.lerp(p1,t)+V((0,-.55*sin(pi*t),0)) for t in np.linspace(0,1,13)];sweep([(*p,.018) for p in LN],'trim',4,1.2,False)
    node('washing',(0,0,0),None,[(lambda ph:(lambda q:(0,.07*sin(1.7*q[0]+ph),.10*sin(2.1*q[0]+q[1]+ph))))(0),(lambda ph:(lambda q:(0,.07*sin(1.7*q[0]+ph),.10*sin(2.1*q[0]+q[1]+ph))))(pi/2)])
    for i,(t0,t1,l,c,k) in enumerate(((.06,.2,1.25,(1.3,1.1,.95),0),(.25,.37,.85,(.6,.06,.09),1),(.42,.5,.6,(.05,.35,.4),2),(.53,.61,.6,(.05,.35,.4),2),(.67,.86,1.15,(1.1,.75,.35),0))):
        A,B=p0.lerp(p1,t0)+V((0,-.55*sin(pi*t0),0)),p0.lerp(p1,t1)+V((0,-.55*sin(pi*t1),0));dn=V((-1,.10,.18))              # their down: back toward the house's own floor
        f=lambda a,b:A.lerp(B,a+(0 if k==0 else (.18*(b>.4)*(1 if a<.5 else -1) if k==1 else 0)))+dn*l*b+V((0,0,.07*sin(a*7+b*5)))
        for a in range(3):
            for b in range(4):q=[f(a/3,(b+1)/4),f((a+1)/3,(b+1)/4),f((a+1)/3,b/4),f(a/3,b/4)];uv=[(a*.12+i,-(b+1)*.12),((a+1)*.12+i,-(b+1)*.12),((a+1)*.12+i,-b*.12),(a*.12+i,-b*.12)];add('trim',q,uv,mul(c,1.05-.07*(a%2)));add('trim',[p+V((0,0,-.015)) for p in q[::-1]],uv[::-1],mul(c,.7))
    node()
    # gravel banked up against it, driftwood, grass, a lamp on a stick, a cat asleep in the sill
    pebbles(3.4,6.2,80,(.5,.44,.52),.08,.34,.72,.6);[ball((x,.05,z),r,'trim',9,4,(.42,.37,.45),(1.5,.45,.9)) for x,z,r in((-3.4,2.9,.8),(1.6,3.2,1.0),(4.6,2.3,.9),(4.8,-1.6,1.1),(-3.8,-2.4,.9),(.0,3.3,.6))]
    sweep([(3.2,.15,3.8,.16),(4.4,.3,3.9,.13),(5.4,.2,4.4,.05)],'wood',6,(.9,.75,.75));sweep([(-2.7,-.1,3.7,.05),(-2.75,1.7,3.75,.04)],'wood',5);lamp((-2.75,1.75,3.75),.95,1.1,radius=5)
    c=V((1.12,3.62,FR+.32));ball(tuple(c),.17,'trim',8,5,(.5,.22,.08),(1.5,.75,.8));ball((c.x+.24,c.y+.03,c.z+.04),.1,'trim',7,4,(.55,.25,.09));[ball((c.x+.24+q*.06,c.y+.12,c.z+.04),.035,'trim',4,3,(.55,.25,.09),(.7,1.3,.5)) for q in(-1,1)];sweep([(c.x-.22,c.y,c.z,.04),(c.x-.36,c.y-.08,c.z+.1,.035),(c.x-.3,c.y-.35,c.z+.12,.02)],'trim',5,(.5,.22,.08))
    bush((-4.6,.2,1.6),(.5,.4,.5),14,None,.4,.6);bush((5.6,.25,.4),(.6,.45,.5),16,None,.5,.65)
    vine(flat((0,0,FR+.05)),[(-3.0,.2),(-2.9,1.6),(-3.05,3.0)],.3,.16,.75,.5)
    deliver('house_on_its_side',[[.9,0,8.6,6.2],[-4.4,.3,1.4,1.0]],[-1.4,5.0],{'wash':(5,{('washing','weights'):lambda t:(sin(tau*t),cos(tau*t))},8,True)},dict(ladder=[-4.95,.4],door=[-3.2,6.2,0],smoke=[5.2,4.5,-.9],spots=dict(window=[-1.4,4.2],jo=[-2.9,4.6])),ao=2.4,rays=20,max_lights=4)

if which=='long_table':
    N=7;PL=1.78;SL=.414;gy=lambda z:-SL*max(0,z-.15);drop=[];SEATS=[]
    CL=[(1.25,1.05,.9),(.55,.06,.1),(.05,.32,.36),(1.1,.72,.2),(.4,.16,.5),(1.2,.95,.8),(.12,.36,.16)]
    def plate(x,y,z,k):
        lathe([(.1,0),(.155,.025),(.01,.02)],'trim',9,(x,y,z),tint=[(1.35,1.2,1.05),(.3,.7,.75),(1.1,.55,.4)][k%3])
        if k%3==0:bowl((x,y+.015,z),.11,1.2,(1.0,.45,.14))
        if k%3==1:ball((x+.03,y+.05,z),.06,'trim',6,3,(1.05,.6,.22),(1.3,.7,1));ball((x-.05,y+.04,z+.03),.04,'trim',5,3,(.2,.5,.1))
    def cup(x,y,z,k):lathe([(.045,0),(.055,.11),(.045,.11),(.04,.03),(.01,.03)],'brass' if k%2 else 'trim',7,(x,y,z),tint=1. if k%2 else (1.1,.7,.5))
    def seat(x,g_,z,yaw,k,nm=None):
        if nm:node(nm,(x,g_,z))
        r=Matrix.Rotation(yaw,3,'Y');q=lambda u,y,w:tuple(V((x,g_,z))+r@V((u,y,w)));k%=6;lg=[(-.19,-.17),(.19,-.17),(-.19,.17),(.19,.17)];down=lambda w:gy((V((x,0,z))+r@V((0,0,w))).z)-g_ if True else 0
        if k==0 or k==3:                                       # kitchen chair
            for u,w in lg:sweep([(*q(u,.46,w),.026),(*q(u*1.1,min(0,down(w)),w*1.1),.024)],'wood',4,.95)
            box(q(0,.45,0),(.46,.06,.42),'wood',yaw,.02,[1.1,(.3,.7,.72)][k==3],True);[sweep([(*q(u,.5,-.19),.025),(*q(u*1.08,1.0,-.26),.022)],'wood',4,1.) for u in(-.19,0,.19)];sweep([(*q(-.24,1.0,-.26),.035),(*q(.24,1.0,-.26),.035)],'wood',5,[1.15,(.3,.7,.72)][k==3])
        if k==1:lathe([(.17,.42),(.2,.47),(.01,.49)],'wood',9,(x,g_,z));[sweep([(*q(.13*sin(a),.43,.13*cos(a)),.028),(*q(.2*sin(a),min(0,down(.2*cos(a))),.2*cos(a)),.025)],'wood',4,.9) for a in(0,2.1,4.2)]
        if k==2:box((x,g_-.05,z),(.46,.5,.42),'wood',yaw,.03,(.9,.7,.6));box((x,g_+.45,z),(.4,.07,.36),'trim',yaw,.03,CL[(int(z*7)+3)%7])
        if k==4:barrel(x,z,g_-.05,.24,.52,(.85,.6,.55))
        if k==5:box(q(0,.2,0),(.6,.26,.54),'trim',yaw,.05,(.4,.07,.14));K=flat(q(0,.36,-.2),yaw,D(8));prism(K,[(-.3,0),(.3,0),(.32,.45),(.16,.68),(-.16,.68),(-.32,.45)],-.07,.05,'trim',.04,(.45,.08,.16),back=True);[ball(q(u,.06,w),.05,'wood',5,3) for u,w in lg]
        if nm:node()
    for i in range(N):
        z=(i-3)*PL;d=gy(z);yt=d+.74+[0,.05,-.03,.02,.04,-.02,.03][i];w=[1.15,.98,1.25,1.1,1.0,1.2,1.05][i];nm=f'part_{i+1}';node(nm,(0,d,z));drop.append(round(d,3));tp=[(.95,.62,.5),(.3,.6,.62),(1.15,.85,.6),(.85,.5,.45),(1.2,.95,.75),(.6,.25,.25),(.95,.72,.55)][i];l=PL-.03
        box((0,yt-.07,z),(w,.075,l),'wood',0,.02,tp,True);box((0,yt-.17,z),(w-.16,.1,l-.2),'wood',0,.01,mul(tp,.7))
        for sx in(-1,1):
            for sz in(-1,1):
                zz=z+sz*(l/2-.16);x=sx*(w/2-.13);g0=gy(zz);k=i%4
                if k==0:sweep([(x,yt-.1,zz,.045),(x,g0,zz,.04)],'wood',5,tp)
                if k==1:lathe([(.05,g0),(.07,g0+.1),(.04,(g0+yt)/2),(.075,(g0+yt)/2+.12),(.045,yt-.12)],'wood',7,(x,0,zz),tint=tp)
                if k==2:box((x,g0,zz),(.1,yt-.1-g0,.1),'wood',0,.02,tp)
                if k==3:barrel(x*.85,zz,g0-.03,.17,yt-.1-g0,(.8,.55,.5))
        if i in(0,2,3,5):                                      # a cloth, none of them long enough
            c=CL[(i*3)%7];hw=w/2+.02
            for a in range(4):
                za,zb=z-l*.42+l*.84*a/4,z-l*.42+l*.84*(a+1)/4;st=mul(c,1.12 if a%2 else .92);add('trim',[(-hw,yt+.012,zb),(hw,yt+.012,zb),(hw,yt+.012,za),(-hw,yt+.012,za)],None,st)
                for s in(-1,1):q=[(s*hw,yt+.012,za),(s*hw,yt+.012,zb),(s*(hw+.05),yt-.2-.05*(a%2),zb),(s*(hw+.05),yt-.2-.05*((a+1)%2),za)];q=q if s<0 else q[::-1];nn=(V(q[1])-V(q[0])).cross(V(q[2])-V(q[1]));add('trim',q if nn.x*s>0 else q[::-1],None,mul(st,.9))
        for s in(-1,1):
            for j in(-1,1):
                zz=z+j*.43;k=i*4+(s+1)+(j+1)//2;plate(s*(w/2-.2),yt+.015,zz,k);cup(s*(w/2-.36),yt+.015,zz-.17,k);sx=s*(w/2+.42);g0=gy(zz);yaw=-s*pi/2+rng.uniform(.15,.5)*(1 if z<0 else -1)*s;tho=(i==4 and s==1 and j==-1);seat(sx,g0,zz,yaw,(k*5+i)%6 if not tho else 0,'tholes_chair' if tho else None);SEATS.append([round(sx,2),round(g0+.48,2),round(zz,2),round(yaw,2)]);node(nm)
        x=.08*(-1)**i;lathe([(.05,0),(.06,.02),(.03,.04)],'brass',7,(x,yt+.012,z+.05));lathe([(.03,.02),(.03,.24+.05*(i%3)),(.01,.24)],'trim',6,(x,yt+.012,z+.05),tint=1.4);h=.26+.05*(i%3);add('glow',[(x-.025,yt+h,z+.05),(x+.025,yt+h,z+.05),(x,yt+h+.12,z+.06)],[GLASS(.4,.4),GLASS(.6,.4),GLASS(.5,.7)]);LIGHTS.append([x,yt+.6,z,'#ffa23c',2.5,1.1])
    yt3=.74+.02
    node('bread',(0,yt3,-.35));ball((.05,yt3+.09,-.42),.17,'trim',9,5,(.75,.36,.12),(1.6,.62,.85));[sweep([(-.05+.1*k,yt3+.17,-.5,.012),(-.02+.1*k,yt3+.19,-.34,.012)],'trim',3,1.2) for k in range(3)]
    def pot(x,z,r,t,f):g0=gy(round(z/PL)*PL)+.76;lathe([(r*.8,0),(r,r*.4),(r*.95,r*1.05),(r*1.08,r*1.12),(r*.9,r*1.1),(r*.88,r*.9),(.01,r*.92)],'trim',10,(x,g0,z),tint=t);lathe([(r*.87,r*.93),(.01,r*.96)],'trim',10,(x,g0,z),tint=f);[sweep([(x+s*r*.95,g0+r*.8,z-.05,.018),(x+s*r*1.2,g0+r*.85,z,.02),(x+s*r*.95,g0+r*.8,z+.05,.018)],'trim',4,t) for s in(-1,1)]
    node('food_constance',(0,.8,0));pot(.0,-1.45,.42,IRON,(1.05,.48,.14));sweep([(.1,1.05,-1.4,.03),(.42,1.75,-1.2,.028)],'wood',5,1.2);[pot(.1*(-1)**i,z,.17,(.6,.12,.08),(1.05,.48,.14)) for i,z in enumerate((-4.9,-3.2,2.2,4.0))]
    node('food_corvin',(0,.8,0));[pot(.12*(-1)**i,-5.4+1.13*i,.2+.05*(i%3),[(.05,.3,.33),(1.1,.95,.8),(.55,.08,.1),IRON][i%4],(.95,.55,.2)) for i in range(10)]
    node('food_all',(0,.8,0))
    for i in range(19):pot(.24*(-1)**i*(1 if i%4<2 else .3),-5.7+.62*i,.115+.02*(i%3),[(.9,.3,.12),(.05,.3,.33),(1.1,.95,.8),IRON][i%4],(.45,.1,.05))
    cz=.78;g0=.76;lathe([(.2,0),(.26,.02),(.01,.02)],'trim',12,(-.1,g0,cz),tint=1.4);lathe([(.19,.02),(.19,.13),(.2,.14),(.15,.16),(.15,.25),(.16,.26),(.01,.27)],'trim',12,(-.1,g0,cz),tint=(1.15,.6,.65));sweep([(-.1,g0+.27,cz,.02),(-.13,g0+.4,cz,.025),(-.05,g0+.48,cz,.008)],'trim',4,(.1,.4,.2));node()
    # four poles and a crooked zigzag of lanterns
    POL=[(-2.5,-5.6),(2.55,-2.2),(-2.5,1.5),(2.5,5.4)]
    for x,z in POL:g0=gy(z);sweep([(x,g0-.3,z,.08),(x*1.02,g0+3.5,z,.055)],'wood',6,.95);ball((x*1.02,g0+3.55,z),.09,'brass',7,4)
    node('lanterns',(0,3.4,0));A_=[(x*1.02,gy(z)+3.45,z) for x,z in POL]
    for a,b in zip(A_,A_[1:]):
        a,b=V(a),V(b);f=lambda t:a.lerp(b,t)+V((0,-.75*4*t*(1-t),0));sweep([(*f(t),.016) for t in np.linspace(0,1,11)],'iron',3,2.,False)
        for t in(.18,.39,.61,.82):p=f(t);lamp((p.x,p.y-.78,p.z),.68,.8,radius=4.2,n=5)
        for t in(.08,.28,.5,.72,.92):
            p=f(t);c=CL[int(t*20)%7];q=[p,p+V((.0,-.02,.24)),p+V((0,-.3,.12))];add('trim',q,None,c);add('trim',q[::-1],None,c)
    node()
    deliver('long_table',[[0,0,2.9,12.6]],[2.6,0],{'sway':(5,{('lanterns','rotation'):lambda t:(0,0,.02*sin(tau*t))},8,True)},dict(hidden=['food_corvin','food_all'],parts=[dict(node=f'part_{i+1}',z=round((i-3)*PL,2),down=drop[i]) for i in range(N)],lays='north half flat, south half down steps that fall .414 per meter from z .15; for flat ground lift each part by -down',at=dict(x=-1,z=69.35,y=7.0),
        spots=dict(seats=SEATS,you=[1.05,.48,-.43],crane=SEATS[8],bet=SEATS[19],thole='tholes_chair')),ao=1.3,rays=18,ground=False,max_lights=8)

if which=='carving':
    # stone picture 13 x 3.7 m, leaning back a little so that it reads from above
    TI=D(-9);M=flat((0,.55,.0),0,-TI);W2,H2=6.5,3.7;BG=(.17,.12,.27);SK=(1.12,.92,.78)
    box((0,-.1,-.35),(13.9,.66,1.5),'trim',0,.08,(.85,.72,.72));box((0,-.2,.2),(14.6,.36,1.9),'trim',0,.08,(.75,.62,.66))
    grid(M,-W2,0,W2,H2,'trim',1.0,BG);prism(M,rect(-W2-.35,H2,W2+.35,H2+.32),-.55,.5,'trim',.09);[prism(M,rect(s*W2-(.0 if s>0 else .42),-.05,s*W2+(.42 if s>0 else .0),H2),-.55,.45,'trim',.08) for s in(-1,1)]
    prism(flat((0,.55,-.55),pi,TI),rect(-W2-.4,0,W2+.4,H2+.3),0,.12,'stone',.04)
    # the moon, tied; the sea coming up the stairs
    mx,my=-5.05,2.62;q=[(mx+.82*cos(tau*i/22),my+.82*sin(tau*i/22)) for i in range(22)];prism(M,q,0,.2,'trim',.09,(1.05,.32,.24));[prism(M,[(mx+u+r*cos(tau*i/9),my+v+r*sin(tau*i/9)) for i in range(9)],.2,.215,'trim',0,(.75,.2,.17)) for u,v,r in((-.25,.25,.16),(.22,-.1,.2),(-.2,-.38,.12))]
    for i in range(16):a=tau*i/16;prism(M,[(mx+.93*cos(a-.05),my+.93*sin(a-.05)),(mx+.93*cos(a+.05),my+.93*sin(a+.05)),(mx+(1.2 if i%2 else 1.08)*cos(a),my+(1.2 if i%2 else 1.08)*sin(a))],0,.07,'trim',0,(.85,.6,.55)) if my+1.2*sin(a)<H2-.03 else None
    for k in range(3):
        y0=.06+.2*k;P=[(-W2+.25*i,y0+.17*abs(sin(i*.62+k*1.1))) for i in range(int((9.8-2.3*k)/.25))];[prism(M,[(a[0],0),(b[0],0),b,a],0,.3-.09*k,'trim',.0,[(.02,.16,.24),(.03,.25,.33),(.06,.38,.42)][k]) for a,b in zip(P,P[1:])]
    # forty people. Each leans back with everything there is
    ry=lambda x:1.86+.05*sin(x*2.2)-.034*(x+3)
    RP=[(mx+.45,my-.35,.2),(-4.2,2.16,.42)]+[(x,ry(x),.62) for x in np.linspace(-3.5,5.45,17)]
    def person(x,fy,s,w,k,row):
        ln=rng.uniform(.36,.55);c=[SK,(.95,.62,.52),(.82,.7,.78),(1.05,.9,.72),(.72,.52,.55)][k%5];hx,hy=x+.05*s,fy+.62*s;sx,sy=hx+ln*.95*s*.72,hy+.62*s;d=.13*s*1.5;hand=ry(x-.12)
        for q in(0,1):limb(M,[(hx,hy,w,.12*s),(x-.12*s+q*.18*s-.14*ln,fy+.33*s,w+.03,.095*s),(x-.42*s+q*.34*s,fy+.05,w,.085*s)],'trim',mul(c,.72 if q else .8),5)
        skirt=k%4==1
        if skirt:prism(M,[(hx-.13*s,hy+.08*s),(hx+.17*s,hy+.05*s),(x+.32*s,fy+.12*s),(x-.45*s,fy+.12*s)],0,w+.06,'trim',.04,mul(c,.85))
        limb(M,[(hx,hy,w,.145*s),((hx+sx)/2,(hy+sy)/2,w+.03,.185*s),(sx,sy,w+.02,.165*s)],'trim',c,7)
        for q in(0,1):limb(M,[(sx-.03*s,sy+.02*s-q*.07*s,w+.16+.04*q,.075*s),(sx-.3*s,(sy+hand)/2-.03,w+.30+.03*q,.068*s),(x-.30*s-q*.17*s,ry(x-.30*s-q*.17*s),.60,.085*s)],'trim',mul(c,.95),5)
        hx2,hy2=sx+.13*s,sy+.26*s;ball(tuple(M(hx2,hy2,w+.04)),.15*s,'trim',8,6,mul(SK,1.05),(1,1.1,1));ball(tuple(M(hx2-.075*s,hy2-.055*s,w+.155*s)),.029*s,'trim',6,3,(.26,.09,.12),(1.15,.8,.6));[ball(tuple(M(hx2+(-.105+.09*q)*s,hy2+.035*s,w+.165*s)),.0135*s,'trim',4,3,(.2,.09,.14)) for q in(0,1)];ball(tuple(M(hx2-.14*s,hy2-.005*s,w+.13*s)),.035*s,'trim',5,3,mul(SK,.95))        # teeth together, eyes nearly shut
        h=k%6
        if h==0:lathe([(.24*s,0),(.17*s,.03),(.15*s,.14*s),(.01,.17*s)],'trim',8,tuple(M(hx2+.02,hy2+.09*s,w+.02)),tint=mul(c,.7))
        if h==1:ball(tuple(M(hx2+.06*s,hy2+.07*s,w)),.155*s,'trim',7,4,mul(c,.55));limb(M,[(hx2+.12*s,hy2+.02*s,w,.06*s),(hx2+.32*s,hy2-.12*s,w,.05*s),(hx2+.4*s,hy2-.3*s,w,.01)],'trim',mul(c,.55),4)
        if h==2:lathe([(.165*s,-.02*s),(.16*s,.09*s),(.05*s,.17*s),(0,.18*s)],'trim',8,tuple(M(hx2+.01,hy2+.05*s,w+.03)),tint=(.62,.2,.18))
        if h==3:ball(tuple(M(hx2+.03*s,hy2+.05*s,w-.02)),.165*s,'trim',7,4,mul(c,.5),(1,.95,1))
        if h==4:limb(M,[(hx2-.06*s,hy2-.12*s,w+.1,.08*s),(hx2-.06*s,hy2-.3*s,w+.1,.02)],'trim',mul(c,.55),5)
    XS=np.linspace(-3.0,4.95,20);[person(x+.18,1.02+.04*sin(i*3),1.2,.02,i*3+1,1) for i,x in enumerate(XS)];[person(x-.05,.32+.04*sin(i*5),1.3,.24,i*7+2,0) for i,x in enumerate(XS)]
    sweep([(*M(a,b,c),.075) for a,b,c in RP],'rope',6,(.85,.6,.6))
    # and one more: at the very end, standing up straight, his back to us
    x,fy,s,w=6.02,.36,1.08,.2;c=(.66,.66,1.25)
    [limb(M,[(x+q*.1,fy+.72,w,.125),(x+q*.12,fy+.05,w,.1)],'trim',mul(c,.7),6) for q in(-1,1)];prism(M,[(x-.26,fy+.55),(x+.26,fy+.55),(x+.24,fy+1.4),(x+.13,fy+1.52),(x-.13,fy+1.52),(x-.24,fy+1.4)],.02,w+.14,'trim',.07,c);limb(M,[(x-.2,fy+1.38,w+.08,.085),(x-.33,fy+1.18,w+.14,.075),(5.5,ry(5.45),.62,.075)],'trim',mul(c,1.05),6);limb(M,[(x+.21,fy+1.38,w+.08,.085),(x+.29,fy+1.0,w+.08,.075),(x+.22,fy+.72,w+.12,.07)],'trim',mul(c,1.05),6)
    ball(tuple(M(x,fy+1.72,w+.06)),.165,'trim',9,6,mul(c,.55),(1,1.12,1));lathe([(.29,0),(.3,.02),(.17,.05),(.15,.2),(.01,.22)],'trim',11,tuple(M(x,fy+1.76,w+.04)),tint=mul(c,1.25));limb(M,[(5.5,ry(5.45),.62,.055),(5.64,1.3,.5,.05),(5.72,.95,.36,.04),(5.62,.8,.36,.01)],'rope',.8,5)
    # the names: marks nobody can read any more, in four rows of ten. One was scratched out, and then cut back in, deeper, by a careful hand
    for r_ in range(2):
        for i in range(20):
            x0=-6.15+.62*i;y=-.18-.0*r_;P=flat((0,.30-.17*r_,1.155-.0),0);bad=(r_,i)==(1,12);x1=x0+.05;L=[]
            while x1<x0+.46:wd=rng.uniform(.03,.06);prism(P,rect(x1,0,x1+.018 if rng.random()<.6 else x1+wd,rng.uniform(.055,.085)),0,.006,'trim',0,(.36,.24,.28) if not bad else (.16,.07,.1));x1+=wd+.022
            if bad:[prism(P,[(x0+.02,.02+.02*j),(x0+.48,.035+.017*j),(x0+.48,.045+.017*j),(x0+.02,.03+.02*j)],.005,.009,'trim',0,1.15) for j in range(4)]
    for s in(-1,1):box((s*7.35,-.1,.35),(.7,1.15,.7),'trim',0,.08);lamp((s*7.35,1.2,.35),1.25,1.5,radius=8)
    for x in(-1.2,.5,3.1):lathe([(.05,0),(.05,.18)],'trim',6,(x,.16,1.02),tint=1.3)
    bush((-6.1,.35,1.25),(.5,.3,.3),14,None,.8,.5);bush((2.0,.3,1.25),(.35,.22,.22),9,None,.9,.42);card((3.6,.3,1.2),(0,.5,1),.4,0)
    LIGHTS.append([0,2.2,3.0,'#ffa23c',7.5,.7])
    deliver('carving',[[0,-.1,15.2,1.7]],[1.5,3.0],None,dict(names='marks only; the 13th of the lower row was scratched out and cut in again',lastMan=[5.93,2.2,.4]),ao=.7,rays=22,max_lights=3)

if which=='marls_yard':
    DUST=(.7,.62,.7);STN=(1.18,1.0,.86);RAW=(.42,.31,.42)
    [ball((rng.uniform(-4.2,4.2),.02,rng.uniform(-3.4,3.8)),rng.uniform(.05,.15),'trim',5,3,mul(DUST,rng.uniform(.8,1.1)),(1.2,.6,1)) for i in range(60)]
    def raw(x,z,w,h,d,yaw=0,t=RAW):
        n=len(nodes['body']['faces']);box((x,0,z),(w,h,d),'trim',yaw,.09,mul(t,rng.uniform(.92,1.08)),taper=.94)
        Mr=flat((x,0,z),yaw)
        for i in range(int(w*h*5)):u,v=rng.uniform(-w*.4,w*.4),rng.uniform(.1,h*.92);prism((lambda a,b,c=0,Mr=Mr:Mr(a,b,c+d*.47)),[(u-.09,v),(u+.07,v+.05),(u+.09,v+.08),(u-.07,v+.03)],0,.012,'trim',0,mul(t,1.3))
        return Mr
    def body(M,x,y,s,t,lean=0,arms='up',face=True):          # chest and head growing out of the block
        limb(M,[(x,y,-.05,.27*s),(x+lean*.3,y+.4*s,.02,.31*s),(x+lean*.6,y+.72*s,.05,.25*s),(x+lean*.7,y+.86*s,.06,.11*s)],'trim',t,9);hx,hy=x+lean*.85,y+1.1*s;ball(tuple(M(hx,hy,.1)),.2*s,'trim',11,7,mul(t,1.05),(.92,1.15,1))
        if face:
            sweep([(*M(hx,hy+.05*s,.29*s+.02),.022*s),(*M(hx,hy-.05*s,.325*s+.02),.032*s)],'trim',4,mul(t,1.1));[sweep([(*M(hx+q*.045*s,hy+.05*s,.275*s+.02),.012*s),(*M(hx+q*.12*s,hy+.045*s,.24*s+.02),.012*s)],'trim',4,(.5,.32,.32)) for q in(-1,1)];sweep([(*M(hx-.05*s,hy-.11*s,.28*s+.02),.012*s),(*M(hx+.05*s,hy-.105*s,.28*s+.02),.012*s)],'trim',4,(.5,.32,.32));ball(tuple(M(hx,hy+.07*s,.02)),.215*s,'trim',9,5,mul(t,.8),(.95,1.0,.95))
    # 1. somebody pulling, with no rope. 2. somebody still asleep in the stone. 3. a hand, as big as a door. 4. feet, and then nothing
    Mr=raw(-2.6,-2.3,1.7,1.5,1.3,.15);body(Mr,0,1.35,1.15,STN,.35);[limb(Mr,[(.1,1.95-.1*q,.2,.11),(-.35,1.9-.08*q,.55,.1),(-.75-.12*q,2.0-.04*q,.62,.1)],'trim',STN,7) for q in(0,1)];ball(tuple(Mr(-.82,2.0,.62)),.13,'trim',7,4,STN)
    Mr=raw(-.1,-2.75,1.9,2.9,1.2,-.05);[ball(tuple(Mr(0,1.95,.44)),.34,'trim',12,7,STN,(.9,1.15,.8))];sweep([(*Mr(0,2.05,.72),.03),(*Mr(0,1.87,.78),.05)],'trim',5,STN);[sweep([(*Mr(q*.08,2.03,.7),.018),(*Mr(q*.22,2.01,.64),.018)],'trim',4,(.5,.32,.32)) for q in(-1,1)];sweep([(*Mr(-.08,1.74,.7),.018),(*Mr(.08,1.75,.7),.018)],'trim',4,(.5,.32,.32));limb(Mr,[(-.75,1.2,.45,.14),(-.3,1.28,.62,.13),(.12,1.4,.66,.12)],'trim',STN,7);limb(Mr,[(.7,1.0,.45,.14),(.25,1.12,.62,.13),(-.1,1.32,.68,.12)],'trim',STN,7)
    Mr=raw(-4.0,.45,1.5,.7,1.3,.45);limb(Mr,[(0,.6,0,.42),(0,1.15,0,.4),(0,1.5,.02,.46),(0,1.9,.04,.44)],'trim',STN,10);[limb(Mr,[(-.36+.24*i,1.85,.04,.15),(-.42+.28*i,2.35+.12*(i in(1,2)),.1,.135),(-.4+.27*i,2.7+.2*(i in(1,2))-.12*(i==3),.3,.11)],'trim',mul(STN,1.+.04*(i%2)),8) for i in range(4)];limb(Mr,[(-.42,1.35,.1,.17),(-.8,1.65,.22,.14),(-.88,1.98,.38,.11)],'trim',STN,8)
    Mr=raw(2.75,-2.3,1.0,.7,.95,-.2);[limb(Mr,[(q*.2,.5,.1,.12),(q*.2,.95,.05,.11),(q*.18,1.15+.12*(q>0),.03,.1)],'trim',STN,7) for q in(-1,1)];[ball(tuple(Mr(q*.2,.6,.22)),.12,'trim',7,4,STN,(.9,.7,1.6)) for q in(-1,1)]
    # troughs. She doesn't do towers, she does troughs. Nobody laughs at a trough
    for i,(x,z,yaw) in enumerate(((3.9,.3,1.45),(3.75,1.75,1.65),(3.2,3.0,.35))):
        Mt=flat((x,0,z),yaw);[prism(Mt,rect(a,0,b,.55),c,d,'trim',.05,mul(STN,.95)) for a,b,c,d in((-.75,.75,.24,.4),(-.75,.75,-.4,-.24),(-.75,-.58,-.3,.3),(.58,.75,-.3,.3))];box((x,.02,z),(1.3,.1,.6),'trim',yaw,.01,(.6,.45,.45))
        if i==1:add('trim',[tuple(Mt(a,.42,b)) for a,b in((-.58,.24),(.58,.24),(.58,-.24),(-.58,-.24))],None,(.05,.22,.28));bush(tuple(Mt(.2,.5,0)),(.2,.12,.15),5,None,.6,.35)
    # the hoist: three legs, a wheel, a block that has been hanging for a while
    top=V((1.75,4.1,.5));[sweep([(*(V((1.75+1.35*sin(a),0,.5+1.2*cos(a)))),.09),(*(top+V((-.1*sin(a),.2,-.1*cos(a)))),.07)],'wood',6,1.) for a in(.5,2.6,4.7)];rope([tuple(top+V((-.15*sin(t),.0+.05*t/3,-.15*cos(t)))) for t in np.linspace(0,9,14)],.04,5,1)
    node('hoist',tuple(top));lathe([(.17,-.06),(.2,0),(.17,.06)],'wood',10,(top.x,top.y-.35,top.z));sweep([(*top,.03),(top.x,2.35,top.z,.03)],'rope',5,1.);[sweep([(top.x,2.4,top.z,.025),(top.x+a*.42,2.0,top.z+b*.3,.025)],'rope',4,1.) for a in(-1,1) for b in(-1,1)];box((top.x,1.35,top.z),(.95,.68,.7),'trim',.2,.07,mul(STN,.95));[sweep([(top.x+q*.42,1.33,top.z+.36,.03),(top.x+q*.42,2.02,top.z+.32,.03)],'rope',4,1.) for q in(-1,1)];node()
    # bench under a lean-to roof
    BX,BZ=-3.4,3.3;box((BX,.0,BZ-.35),(.16,.78,.16),'wood',.3,.02);box((BX+1.4,0,BZ-.15),(.16,.78,.16),'wood',.3,.02);box((BX+.7,.78,BZ-.2),(2.0,.12,.85),'wood',-.1,.03,1.15,True)
    for i in range(5):sweep([(BX+.05+.2*i,.93,BZ-.1,.022),(BX+.1+.2*i,.93,BZ-.42,.03)],'trim' if i%2 else 'wood',4,STEEL if i%2 else 1.2)
    sweep([(BX+1.2,.95,BZ,.025),(BX+1.45,.95,BZ-.4,.03)],'wood',5,1.3);lathe([(.12,-.14),(.14,0),(.12,.14)],'wood',9,(BX+1.47,.99,BZ-.42),tint=(.9,.65,.5));ball((BX+.3,1.03,BZ-.35),.13,'trim',9,6,STN,(.9,1.15,1));lathe([(.05,0),(.06,.12),(.05,.12),(.01,.03)],'trim',7,(BX+1.05,.9,BZ-.3),tint=(.05,.32,.36))
    box((2.0,.05,3.6),(.75,.5,.65),'trim',.4,.07,mul(STN,.9));node('letter',(2.0,.6,3.6));q=flat((2.0,.57,3.62),.4,pi/2-.02);prism(q,rect(-.16,-.11,.16,.11),0,.012,'trim',.0,1.4);ball(tuple(q(.0,-.02,.02)),.03,'cloth',6,3,1.2,(1,1,.4));node()
    # a low wall made of everything that cracked, and what grows over it
    for i in range(19):
        a=D(100)+D(160)*i/18;p=V((5.15*sin(a),0,.2+4.3*cos(a)));box(tuple(p),(rng.uniform(.75,1.0),rng.uniform(.5,.95),.6),'trim' if i%3 else 'stone',a,.08,mul(RAW,rng.uniform(.8,1.15)))
        if i%4==1:box((p.x,.72,p.z),(.6,.35,.5),'trim',a+.3,.07,mul(RAW,1.1))
    lamp((.95,2.92,-2.75),1.0,1.4,radius=6.5);sweep([(3.35,0,-1.0,.06),(3.3,2.2,-1.05,.045)],'wood',5);lamp((3.3,2.25,-1.05),1.05,1.3,radius=6.5);lamp((-3.15,.92,3.15),.8,1.,radius=5)
    g_=V((-.1,2.92,-2.6));ball(tuple(g_+V((-.45,.17,0))),.15,'trim',8,5,1.4,(1.4,.85,.8));ball(tuple(g_+V((-.24,.33,.02))),.085,'trim',7,4,1.45);sweep([(*(g_+V((-.17,.32,.03))),.022),(*(g_+V((-.05,.29,.04))),.004)],'trim',4,(1.2,.6,.08));sweep([(*(g_+V((-.55,.2,0))),.06),(*(g_+V((-.8,.2,0))),.01)],'trim',5,(.35,.35,.42))   # a gull, supervising
    bush((-4.9,.3,-1.6),(.6,.5,.5),20,None,.7,.7);bush((4.7,.3,-1.9),(.6,.45,.5),18,None,.7,.7);vine(flat((5.1,0,.3),-pi/2),[(-.8,.2),(-.4,.8),(.4,.7)],.2,.14,.6,.7)
    deliver('marls_yard',[[-2.6,-2.3,1.8,1.4],[-.1,-2.75,2.0,1.3],[2.75,-2.3,1.2,1.1],[-4.0,.45,1.7,1.5],[3.9,1.0,1.1,2.6],[3.2,3.0,1.6,1.0],[-3.0,2.8,2.2,1.0],[2.0,3.6,.8,.8],[1.75,.5,1.6,1.5]],[-.6,2.4],{'swing':(6,{('hoist','rotation'):lambda t:(.02*sin(tau*t),0,.035*sin(tau*t+.7))},8,True)},dict(spots=dict(marl=[-1.2,1.9],bench=[-2.9,3.8],letter=[2.0,2.9])),ao=1.8,rays=22,max_lights=4)

if which=='old_well':
    OLD=(.72,.6,.66);RT=(.62,.55,.6);R0=1.28
    ringband(0,0,1.5,2.35,-.08,.1,15,'stone',bevel=.05);ringband(0,0,1.06,1.62,.0,.42,13,'trim',bevel=.07);ringband(0,0,1.0,1.56,.3,.8,12,'stone',a0=.24,a1=tau+.24,bevel=.07);ringband(0,0,.96,1.72,.68,1.0,11,'trim',a0=.1,a1=tau+.1,bevel=.07)
    for a in(.6,2.2,3.9,5.3):box((1.93*sin(a),0,1.93*cos(a)),(.5,.62,.5),'trim',a,.09,OLD,taper=.82);ball((1.93*sin(a),.68,1.93*cos(a)),.17,'trim',8,5,mul(OLD,1.1))
    lathe([(1.0,.12),(.01,.12)],'trim',14,(0,0,0),tint=(.05,.02,.05))
    # the rope: out of a ring in the ground on the tower's side, over the rim (it has worn a groove), and down
    lathe([(.42,.0),(.5,.09),(.42,.16),(.3,.14),(.28,.0)],'brass',14,(1.0,0,-2.9),tint=.85)
    rope([(1.0,-.3,-2.95),(1.0,.35,-2.86),(.86,.62,-2.4),(.62,.98,-1.75),(.44,1.16,-1.25),(.3,1.02,-.82),(.2,.6,-.6),(.18,.05,-.55)],.17,9,4,RT)
    lid=lambda M,t:([prism(M,[(-1.12+.32*i,-sqrt(max(0,1.25-(-1.12+.32*i)**2))),(-1.12+.32*i+.3,-sqrt(max(0,1.25-(-1.12+.32*i+.3)**2))),(-1.12+.32*i+.3,sqrt(max(0,1.25-(-1.12+.32*i+.3)**2))),(-1.12+.32*i,sqrt(max(0,1.25-(-1.12+.32*i)**2)))],0,.13,'wood',.03,mul(t,[1.1,.85,1.,.9,1.15,.8,1.][i])) for i in range(7)],[prism(M,rect(-1.02,y-.09,1.02,y+.09),.12,.18,'iron',.02,1.3) for y in(-.55,.55)],sweep([(*M(.22*sin(a),.22*cos(a),.24+.02*sin(a)),.035) for a in np.linspace(0,tau,11)],'iron',5,1.6),[ball(tuple(M(x,y,.19)),.045,'iron',6,3,1.8) for x in(-.8,0,.8) for y in(-.55,.55)])
    node('lid_on',(0,1.,0));lid(flat((-.02,1.05,.06),.35,-pi/2+.05),(.72,.55,.5));[ball((.95*sin(a)*.7,1.18,.12+.95*cos(a)*.6),.1,'trim',6,3,(.12,.3,.1),(1.4,.4,1.2)) for a in(.4,1.1,3.3,4.6)]
    node('lid_off',(-1.9,.5,.7));lid(flat((-1.98,1.02,.72),-pi/2-.5+pi*.0,-.42),(.72,.55,.5))
    node('deep',(0,.6,0));lathe([(1.03,.62),(.8,.3),(.01,.3)],'trim',14,(0,0,0),tint=(1.7,.13,.10));lathe([(.62,.33),(.01,.33)],'trim',12,(.05,0,.05),tint=(.5,.03,.05))
    node('sash',(.6,1.1,-1.7));K=V((.63,1.0,-1.77));[rope([(K.x+.24*sin(a),K.y+.03+.24*cos(a)*.72,K.z+.24*cos(a)*.7+.03*j) for a in np.linspace(0,tau,12)],.05,6,1,(1.35,.35,.35),caps=False) for j in(-1,0,1)]
    for q in(-1,1):add('cloth',[(K.x+.2,K.y+.2,K.z+.05*q),(K.x+.3,K.y+.18,K.z+.2*q),(K.x+.52,K.y-.38,K.z+.3*q),(K.x+.36,K.y-.42,K.z+.12*q)],None,1.5);add('cloth',[(K.x+.2,K.y+.2,K.z+.05*q),(K.x+.3,K.y+.18,K.z+.2*q),(K.x+.52,K.y-.38,K.z+.3*q),(K.x+.36,K.y-.42,K.z+.12*q)][::-1],None,1.5)
    node('claw',(0,1,.6));rope([(-.35,.1,.2),(-.5,.9,.45),(-.75,1.75,.9),(-.7,1.95,1.5),(-.35,1.35,2.05),(.15,.75,2.15),(.6,1.05,1.95),(.72,1.75,1.45),(.55,1.6,.85),(.4,.9,.45),(.3,.1,.2)],.27,9,4,mul(RT,1.1),caps=False);node()
    lamp((1.93*sin(.6),1.0,1.93*cos(.6)),.85,1.1,radius=5.5);bush((-2.05,.25,-1.1),(.5,.4,.45),14,None,.75,.55);bush((1.95,.2,-.6),(.35,.3,.35),9,None,.6,.5);[ball((2.15*sin(a),.06,2.15*cos(a)),.12,'trim',5,3,(.12,.3,.1),(1.5,.5,1.2)) for a in(1.3,2.7,4.4,4.9,5.9)]
    LIGHTS.append([0,1.2,.6,'#ff4a38',3.4,1.0])
    deliver('old_well',[[0,0,3.5,3.5]],[0,2.9],{'pat':(4,{('claw','rotation'):lambda t:(.05*sin(tau*t),.08*sin(tau*t+1),.04*sin(tau*2*t))},8,True)},dict(hidden=['lid_off','deep','sash','claw']),ao=1.,rays=22,max_lights=3)
