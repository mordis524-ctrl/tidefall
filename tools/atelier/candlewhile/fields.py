"""Trees and fields of Candlewhile. Run: fields.py [names]
autumn_tree_a (tall, with a small door), autumn_tree_b (bent, with a swing), cornfield_row (4 m, repeats), scarecrow (clip wave: he's only waving),
hay_wagon, chapel_ruin."""
import sys,subprocess
ALL=['autumn_tree_a','autumn_tree_b','cornfield_row','scarecrow','hay_wagon','chapel_ruin']
which=sys.argv[1:]
if len(which)!=1:
    for w in which or ALL:
        if subprocess.run([sys.executable,__file__,w]).returncode:sys.exit(1)
    sys.exit()
from candle import *
import candle
which=which[0];rng.seed(19+ALL.index(which)*7);TR=(.62,.56,.86)
def trunk(P,r0,r1,t=TR,n=10,flute=3):
    Q=curve(P,5);R_=np.linspace(r0,r1,len(Q));sweep([(*p,r) for p,r in zip(Q,R_)],'wood',n,t)
    for k in range(flute):sweep([(p[0]+r*.78*cos(k*tau/flute+i*.16),p[1],p[2]+r*.78*sin(k*tau/flute+i*.16),r*.42) for i,(p,r) in enumerate(zip(Q,R_))],'wood',5,mul(t,1.12));return Q
def roots(x,z,r,n,t=TR):
    for i in range(n):a=i*tau/n+.3;l=rng.uniform(1.9,2.7);sweep([(x+r*.4*sin(a),r*1.0,z+r*.4*cos(a),r*.5),(x+r*1.15*sin(a),r*.34,z+r*1.15*cos(a),r*.34),(x+r*l*sin(a+.2),-.06,z+r*l*cos(a+.2),r*.07)],'wood',6,mul(t,.92))
def crown(C,size=1.45):
    for c,r,n in C:ember(c,r,n,size)
if which=='autumn_tree_a':
    trunk([(0,-.2,0),(.22,1.2,.08),(-.18,2.6,0),(.22,4.2,-.12),(.0,5.4,-.1)],.62,.22);roots(0,0,.62,8)
    for q,r in(([(.05,3.2,0),(1.1,3.9,.4),(2.0,4.5,.6)],.2),([(-.08,3.0,0),(-1.1,3.8,.5),(-1.9,4.3,.9)],.2),([(.15,4.0,-.1),(-.6,4.8,-.8),(-1.1,5.3,-1.2)],.16),([(.1,4.4,-.1),(.9,5.2,-.6),(1.4,5.8,-.7)],.15),([(.0,3.4,.1),(.1,4.0,1.0),(.2,4.5,1.7)],.15)):sweep([(*p,a) for p,a in zip(curve(q,3),np.linspace(r,.05,7))],'wood',6,TR)
    crown([((2.0,4.9,.5),(1.5,1.0,1.35),72),((-1.9,4.75,.8),(1.55,1.0,1.4),76),((.15,5.0,1.5),(1.45,.95,1.1),66),((-1.0,6.0,-.8),(1.5,1.05,1.3),66),((1.3,6.3,-.5),(1.35,1.05,1.2),60),((.1,7.0,.2),(1.4,1.0,1.25),70)])
    M=flat((.06,.12,.60),.05,-.1);q=archline(.62,1.05,7);prism(M,q,-.1,.08,'wood',.02,mul(EMBER,.95));voussoirs(M,.62,1.05,.11,-.08,.14,7,legs=2,bevel=.015);add('glow',[M(a,b,.095) for a,b in blob(0,.72,.10,.10,8)],[PLAIN(.5,.5)]*8);ball(tuple(M(.19,.45,.1)),.03,'brass',6,3);LIGHTS.append([*M(0,.8,.7),CANDLE,2.4,1.1]);box(tuple(M(0,-.12,.25)),(.7,.1,.4),'rock',.05,.03)
    for x,y,z,k in((1.6,4.1,1.3,0),(-1.6,3.95,1.8,1),(.35,4.0,2.4,2),(-2.7,4.2,.6,0),(2.8,4.3,.9,2)):lantern((x,y,z),.95,True,1.,5.5,k)
    leaves(0,.3,3.2,46,s0=.4,s1=.75);deliver('autumn_tree_a',[[0,0,1.3,1.3]],[0,2.6],None,None,ao=2.,rays=18,max_lights=3)
if which=='autumn_tree_b':
    Q=trunk([(-.9,-.2,0),(-.8,1.1,.05),(-.2,2.3,.1),(1.0,3.1,.0),(2.4,3.5,-.05)],.55,.2);roots(-.9,0,.55,7)
    for q,r in(([(-.35,2.0,.1),(-1.1,3.0,.3),(-1.5,3.9,.3)],.22),([(.4,2.7,.05),(.5,3.7,-.4),(.3,4.6,-.6)],.18),([(1.5,3.3,0),(2.0,4.2,.4),(2.3,4.8,.5)],.14),([(2.3,3.45,0),(3.2,3.5,.3),(3.9,3.3,.4)],.13)):sweep([(*p,a) for p,a in zip(curve(q,3),np.linspace(r,.05,7))],'wood',6,TR)
    crown([((-1.5,4.3,.3),(1.4,.95,1.25),64),((.3,5.0,-.5),(1.5,1.0,1.3),70),((2.3,5.0,.4),(1.45,.95,1.2),66),((3.8,3.9,.4),(1.15,.75,1.0),46),((.9,4.5,1.0),(1.25,.8,.9),50)])
    node('swing',(1.6,3.32,.05));[sweep([(1.35+.5*i,3.32,.05,.022),(1.35+.5*i,.78,.05,.022)],'straw',4,1.,False) for i in(0,1)];box((1.6,.72,.05),(.75,.07,.28),'wood',0,.02,1.4,True);node();lantern((-2.0,3.6,.9),.95,True,1.,5.5,0);lantern((3.4,3.1,.9),.85,True,1.,5.,2)
    leaves(.4,.3,3.2,42,s0=.4,s1=.75);deliver('autumn_tree_b',[[-.85,0,1.2,1.2]],[.4,2.4],{'swing':(4,{('swing','rotation'):lambda t:(.22*sin(tau*t),0,0)},12,True)},None,ao=2.,rays=18,max_lights=2)
def corn(x,z,h,k,t=1.):
    l=.10*sin(k*1.7);sweep([(x,-.1,z,.035),(x+l*.4,h*.5,z,.03),(x+l,h,z+.04*sin(k),.015)],'straw',5,mul(t,(.85,1.0,.7)),False)
    for i in range(6):
        a=k*1.3+i*2.4;y=h*(.18+.12*i);L_=.62-.04*i;d=V((sin(a),0,cos(a)));o=V((-d.z,0,d.x));P=[V((x+l*y/h,y,z)),V((x+l*y/h,y+.30,z))+d*L_*.45,V((x+l*y/h,y+.12,z))+d*L_*.85,V((x+l*y/h,y-.22,z))+d*L_*1.05];W=[.02,.065,.045,.004]
        for (p,w),(q,v) in zip(zip(P,W),zip(P[1:],W[1:])):two([p-o*w,p+o*w,q+o*v,q-o*v],'straw',mul(t,(.80,.98,.62) if i%2 else (1.,.88,.6)))
    if k%2==0:a=k*2.1;p=V((x+l*.55+.07*sin(a),h*.55,z+.07*cos(a)));lathe([(.02,-.02),(.055,.05),(.06,.18),(.03,.32),(.0,.36)],'skin',7,tuple(p),tint=(1.15,1.05,.7))
    for i in range(5):a=i*1.26;sweep([(x+l,h-.03,z,.012),(x+l+.14*sin(a),h+.22-.03*(i%2),z+.14*cos(a),.006)],'straw',3,1.1,False)
if which=='cornfield_row':
    for i in range(11):corn(-1.85+.37*i+rng.uniform(-.06,.06),rng.uniform(-.14,.14),2.0+.28*sin(i*2.3),i)
    leaves(0,0,1.9,10,s0=.25,s1=.45,sq=.3);deliver('cornfield_row',[[0,0,4,.5]],[0,1.4],None,dict(repeat=4),ao=1.2,rays=18)
if which=='scarecrow':
    # he has been told there's a party. He dressed for it, and he's pointing the way
    sweep([(0,-.2,0,.075),(.03,1.0,0,.07),(0,2.05,0,.06)],'wood',6,(.8,.85,1.));[ball((.2*sin(a),.03,.2*cos(a)),.13,'rock',6,3,1.,(1,.7,1)) for a in np.arange(5)*tau/5]
    sweep([(.0,.80,0,.20),(0,1.02,.02,.27),(0,1.4,.02,.29),(0,1.68,0,.17)],'cloth',10,1.);lathe([(.32,.74),(.24,.84)],'straw',10);[sweep([(.22*sin(a),.80,.22*cos(a),.03),(.31*sin(a),.52,.31*cos(a),.004)],'straw',4,1.,False) for a in np.arange(9)*tau/9];sweep([(-.17,1.62,.16,.05),(.0,1.5,.27,.055),(.17,1.62,.16,.05)],'cloth',5,1.3);[ball((0,1.36-.17*i,.30),.035,'brass',6,3) for i in range(3)]
    node('arm_r',(.24,1.6,0));sweep([(.2,1.6,0,.11),(.62,1.72,.04,.10),(.98,1.95,.08,.09)],'cloth',7,1.1);[sweep([(.97,1.94,.08,.03),(.97+.22*cos(a),1.98+.22*sin(a),.1,.006)],'straw',4,1.1,False) for a in(-.4,.0,.4,.8,1.3)];node('arm_l',(-.24,1.6,0));sweep([(-.2,1.6,0,.11),(-.66,1.55,.10,.10),(-1.08,1.56,.18,.09)],'cloth',7,1.1);sweep([(-1.05,1.56,.18,.05),(-1.42,1.60,.24,.02)],'straw',5,1.2);[sweep([(-1.05,1.56,.18,.03),(-1.05-.12*cos(a),1.5-.16*abs(sin(a)),.2+.1*sin(a),.006)],'straw',4,1.1,False) for a in(-1.2,.0,1.2)];node()
    node('head',(0,1.72,0));sweep([(0,1.66,0,.13),(0,1.72,0,.10)],'straw',7,1.);ball((0,2.0,.01),.29,'trim',11,7,(.85,.66,.42),(1,1.06,.95))
    F_=flat((0,2.0,.0));[ball((q*.105,2.05,.262),.038,'iron',6,4,.7) for q in(-1,1)];ball((0,1.98,.29),.045,'skin',6,4,1.,(1,.9,1.2));sweep([(-.13,1.89,.245,.012),(0,1.855,.272,.013),(.13,1.89,.245,.012)],'iron',3,.8);[sweep([(-.09+.06*i,1.90-.02*(i in(1,2)),.262,.007),(-.09+.06*i,1.84-.02*(i in(1,2)),.262,.007)],'iron',3,.8) for i in range(4)];[ball((q*.19,1.95,.20),.05,'skin',6,3,(1.2,.8,.8),(1,.7,.4)) for q in(-1,1)]
    lathe([(.21,2.20),(.0,2.78)],'cloth',11,tint=1.15);lathe([(.22,2.17),(.25,2.21),(.21,2.25)],'trim',11,tint=CREAM);ball((0,2.80,0),.075,'trim',7,5,(1.1,.45,.08));[sweep([(.2*sin(a),2.2,.2*cos(a),.03),(.34*sin(a),2.02,.34*cos(a),.004)],'straw',3,1.,False) for a in(1.2,1.7,2.3,-1.2,-1.7,-2.3)];node()
    for x,y,z in((-1.0,1.70,.14),):ball((x,y+.05,z),.10,'trim',7,5,(.05,.06,.09),(1.3,.95,.9));ball((x-.11,y+.16,z+.02),.065,'trim',6,4,(.05,.06,.09));sweep([(x-.16,y+.16,z+.03,.02),(x-.24,y+.14,z+.04,.003)],'brass',3);sweep([(x+.08,y+.05,z,.04),(x+.26,y,z,.012)],'trim',4,(.05,.06,.09))
    lantern((.98,1.92,.12),.7,True,1.,4.,0);leaves(0,.1,1.0,10);deliver('scarecrow',[[0,0,.6,.6]],[0,1.8],{'wave':(4,{('arm_r','rotation'):lambda t:(0,0,.22*sin(tau*2*t)*(1 if t<.5 else .15)),('head','rotation'):lambda t:(0,.18*sin(tau*t),.07*sin(tau*t+1)),('arm_l','rotation'):lambda t:(0,.05*sin(tau*t),0)},12,True)},dict(points=[-1,0,.2]),ao=1.1,rays=20,max_lights=1)
if which=='hay_wagon':
    for i in range(5):box((0,.82,-.62+.31*i),(3.0,.09,.29),'wood',0,.02,mul(DARKW,rng.uniform(1.6,2.2)),True)
    for s in(-1,1):
        for i in range(7):x=-1.4+.47*i;sweep([(x,.86,s*.78,.03),(x*1.04,1.45,s*.98,.028)],'wood',4,1.2)
        for y,o in((1.0,.83),(1.42,.97)):sweep([(-1.52,y,s*o,.04),(1.52,y,s*o,.04)],'wood',5,mul(EMBER,1.3) if y>1.2 else 1.1)
        for x,r in((-.95,.56),(1.0,.48)):
            c=V((x,r-.02,s*.95));sweep([(c.x+r*sin(a),c.y+r*cos(a),c.z,.055) for a in np.linspace(0,tau,19)],'wood',5,(.75,.8,1.),False);[sweep([(*c,.035),(c.x+r*sin(a),c.y+r*cos(a),c.z,.028)],'wood',4,mul(MUST,1.6),False) for a in np.arange(8)*tau/8];ball(tuple(c+V((0,0,s*.03))),.10,'brass',8,5)
    for x in(-.95,1.0):sweep([(x,.5,-.95,.05),(x,.5,.95,.05)],'wood',5,.8)
    sweep([(1.5,.78,0,.06),(2.3,.55,.05,.055),(2.95,.12,.1,.05)],'wood',6,1.);sweep([(2.9,.14,-.3,.04),(2.95,.12,.1,.045),(2.9,.14,.5,.04)],'wood',5,1.)
    def hay(c,r,n,seed):                                       # a soft heap: a dome of straw with loose ends sticking out
        x,y,z=c;S=lambda a,v:V((x+r[0]*cos(v)*(1+.08*sin(a*3+seed))*sin(a),y+r[1]*sin(v)*(1+.06*sin(a*5+seed)),z+r[2]*cos(v)*(1+.08*sin(a*3+seed))*cos(a)));surf(lambda a,b:S(a*tau,-.25+(pi/2+.25)*b),18,6,'straw',lambda a,b:(a*5+.2*sin(b*9),b*1.4),lambda a,b:.62+.5*b)
        for i in range(n):a,v=rng.uniform(0,tau),rng.uniform(-.1,1.3);p=S(a,v);d=(p-V(c)).normalized();q=V((rng.uniform(-1,1),rng.uniform(-.2,.6),rng.uniform(-1,1)))*.5;sweep([(*(p-d*.05),.02),(*(p+(d+q)*.16),.012),(*(p+(d+q*1.6)*.26-V((0,.05,0))),.003)],'straw',3,rng.uniform(.8,1.15),False)
    hay((-.1,.95,0),(1.45,1.05,.88),60,1);hay((.55,1.55,.1),(.8,.62,.65),26,2)
    sweep([(-.75,1.6,.45,.026),(-1.0,2.65,.62,.026)],'wood',4,1.3);[sweep([(-.75,1.62,.45,.024),(-.70+q*.13,1.52,.50,.02),(-.66+q*.13,1.2,.56,.008)],'iron',4,1.8) for q in(-1,0,1)]
    sq=pumpkin((.35,2.02,.25),.26,.8,8);face(sq,'asleep');lantern((1.62,1.72,.98),.8,True,1.,4.5,1);sweep([(1.5,1.4,.95,.03),(1.55,1.78,.96,.03),(1.62,1.76,.98,.02)],'iron',4,1.6)
    a=V((-.3,1.62,.80));[sweep([(*(a+V((q*.12,0,0))),.075),(*(a+V((q*.14,-.18,.30))),.07),(*(a+V((q*.14,-.50,.36))),.06)],'cloth',6,1.) for q in(-1,1)];[sweep([(*(a+V((q*.14,-.48,.36))),.075),(*(a+V((q*.14,-.56,.50))),.05)],'wood',6,.8) for q in(-1,1)]     # somebody's legs: he only lay down for a minute
    leaves(0,.2,2.2,18);deliver('hay_wagon',[[0,0,3.2,2.2],[2.3,.05,1.5,.8]],[0,2.4],None,None,ao=1.3,rays=20,max_lights=1)
if which=='chapel_ruin':
    # four walls that gave up at different times, and one window that didn't
    ST=(1.0,1.0,1.0);WN=6.0
    def wall(M,u0,u1,H,skip=None,n=None):
        n=n or max(2,round((u1-u0)/.62))
        for i in range(n):
            a,b=u0+(u1-u0)*i/n,u0+(u1-u0)*(i+1)/n;h=H((a+b)/2);m=max(1,round(h/.62))
            for j in range(m):
                y0,y1=h*j/m,h*(j+1)/m
                if skip and skip((a+b)/2,(y0+y1)/2):continue
                prism(M,rect(a+.01,y0+.01,b-.01,y1-.01),-.34,.02+.05*((i*3+j*5)%3),'rock',.05,mul(ST,rng.uniform(.82,1.15)),back=True)
    Mb=flat((0,0,-3.4));r=1.25
    win_=lambda u,v:hypot(u,(v-3.05)*.92)<r+.32 or (abs(u)<.0)
    wall(Mb,-3.0,3.0,lambda u:max(1.6,6.3-1.35*abs(u)**1.15+.35*sin(u*5)),win_,10)
    # the round window: a moon in seven pieces, still lit though nothing is behind it
    R0=lambda u,v,w=0:Mb(u,3.05+v,w);n=20
    for i in range(n):a,b=tau*i/n,tau*(i+1)/n;P=lambda q,t:(q*cos(t),q*sin(t));prism(R0,[P(r,a+.01),P(r+.36,a+.01),P(r+.36,b-.01),P(r,b-.01)],-.36,.24+.06*(i%2),'trim',.04,mul(CREAM,.9),back=True)
    for i in range(24):
        a,b=tau*i/24,tau*(i+1)/24
        for s,w in((1,.0),(-1,-.12)):q=[(0,0),(r*cos(a),r*sin(a)),(r*cos(b),r*sin(b))];q=q if s>0 else q[::-1];add('glow',[R0(*p,w) for p in q],[(SEA if (i//4)%2 else GLASS)(.5+p[0]/r*.40,.42+p[1]/r*.36) for p in q])
    for i in range(6):a=tau*(i+.25)/6;sweep([(*R0(.4*cos(a),.4*sin(a),.03),.055),(*R0(r*cos(a),r*sin(a),.03),.065)],'trim',5,mul(CREAM,.85))
    sweep([(*R0(.42*cos(a),.42*sin(a),.03),.06) for a in np.linspace(0,tau,17)],'trim',5,mul(CREAM,.85),False);LIGHTS+=[[0,2.6,-1.9,MOONG,5.6,1.7],[0,.9,-.4,MOONG,4.2,.9]]
    wall(flat((-3.0,0,0),pi/2),-3.0,3.1,lambda u:max(.55,2.2+.75*u*1.0+.4*sin(u*4.2)));wall(flat((3.0,0,0),-pi/2),-3.1,3.0,lambda u:max(.45,1.9-.62*u+.45*sin(u*3.7+1)))
    Mf=flat((0,0,3.2));[wall(Mf,a,b,lambda u,k=k:[2.9-.5*abs(u+2.2),1.0+.25*sin(u*6)][k],None,3) for k,(a,b) in enumerate(((-3.0,-1.15),(1.15,3.0)))]
    for i in range(6):t=pi-(i+.5)*.36;box((1.32*cos(t),2.15+1.35*sin(t)-.2,3.05),(.46,.44,.52),'trim',0,.05,mul(CREAM,rng.uniform(.8,1.)),roll=t-pi/2) if i<4 else None      # half a doorway arch, holding on
    # floor, benches with leaves on them, a tree that came in and sat down
    for i in range(6):
        for j in range(6):
            if (i*7+j*3)%11==0:continue
            a,b=-2.7+.9*i,-3.0+1.0*j;add('trim',[(a+.03,.02+.015*sin(i*3+j),b+.96),(a+.87,.02,b+.96),(a+.87,.02+.015*sin(i+j*2),b+.03),(a+.03,.02,b+.03)],None,mul((.50,.56,.62),rng.uniform(.75,1.15)))
    for x,z,r_ in((-1.35,1.1,.05),(-1.3,-.3,-.04),(1.4,.9,-.12),(1.3,-.45,.06)):box((x,.0,z),(1.7,.42,.34),'wood',r_,.03,1.05);box((x,.42,z-.02),(1.8,.07,.46),'wood',r_,.02,1.3);[card((x+rng.uniform(-.7,.7),.52,z),(0,1,.1),rng.uniform(.3,.45),0,.95,rng.uniform(0,6)) for i in range(3)]
    box((0,0,-2.55),(1.5,.85,.62),'rock',0,.07);box((0,.85,-2.55),(1.7,.13,.78),'trim',0,.04,CREAM)
    for i in range(9):x=-.62+.155*i;h=.14+.10*((i*5)%4)/3;lathe([(.045,0),(.05,h),(.01,h)],'trim',6,(x,.98,-2.5+.05*(i%2)),tint=CREAM);flame(x,.97+h,-2.5+.05*(i%2),.16,.045)
    LIGHTS.append([0,1.5,-2.0,CANDLE,3.6,1.3])
    trunk([(2.5,-.2,-2.2),(2.35,1.4,-2.1),(2.75,2.9,-2.0),(2.3,4.1,-1.8)],.30,.12);crown([((2.2,4.7,-1.7),(1.3,.85,1.1),54),((3.2,3.9,-1.6),(.95,.65,.8),34)],1.2)
    vine(flat((0,0,-3.36)),[(-2.9,.2),(-2.6,1.8),(-2.0,3.2)],.35,.16,.75,.3);vine(flat((-3.0,0,0),pi/2),[(-2.4,.3),(-1.6,.6),(-.5,1.2)],.3,.17,.7,.3)
    for i in range(16):a=rng.uniform(0,tau);box((3.9*sin(a)*rng.uniform(.95,1.15),-.12,4.1*cos(a)*rng.uniform(.95,1.1)),(rng.uniform(.3,.7),rng.uniform(.25,.5),rng.uniform(.3,.5)),'rock',rng.random()*3,.06,rng.uniform(.85,1.1),roll=rng.uniform(-.2,.2))
    leaves(0,.6,3.6,50,y=.03);pumpkinS=pumpkin((-2.2,0,-2.4),.38,.8,9);face(pumpkinS,'old')
    deliver('chapel_ruin',[[0,-3.55,6.4,.7],[-3.15,0,.6,6.6],[3.15,0,.6,6.6],[-2.1,3.0,1.9,.6],[2.1,3.0,1.9,.6],[0,-2.55,1.7,.8],[2.45,-2.15,.8,.8]],[0,4.4],None,dict(clear=2.2),ao=2.0,rays=20,max_lights=3)
