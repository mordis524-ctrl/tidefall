"""The old aqueduct over the gorge. 12 m long, deck top at y=16, 6 m wide, repeats end to end along x (whole or broken, any order).
Node `deck`: floor, parapets and the little channel of glowing water (fade it when the hero is under it). `body`: piers and arches.
aqueduct_broken: 6 m are missing. Look closely: the west edge is cut straight as a cake, only the east edge is torn. Run: aqueduct.py [whole broken]"""
import sys,subprocess
which=sys.argv[1:]
if len(which)!=1:
    for w in which or ['whole','broken']:
        if subprocess.run([sys.executable,__file__,w]).returncode:sys.exit(1)
    sys.exit()
import grand as g
from grand import *
B=which[0]=='broken';D=math.radians;rng.seed(21);Z=2.55;R=4.6;HS=6.6;Y1=11.7;Y2=15.0;DK=16.
arch=lambda x:HS+sqrt(max(0,R*R-x*x)) if abs(x)<R else -2.5
KEEP=(lambda x:x<-3 or x>3) if B else (lambda x:True)
xs=sorted(set([-6,-5.3,-R,R,5.3,6,-3,3]+[round(R*cos(pi*i/14),4) for i in range(1,14)]))
for sg in(1,-1):
    for a,b in zip(xs,xs[1:]):
        if not KEEP((a+b)/2):continue
        pier=abs((a+b)/2)>R;ya,yb=(-2.5,-2.5) if pier else (arch(a) if abs(a)<R-1e-3 else HS,arch(b) if abs(b)<R-1e-3 else HS);n=11 if pier else max(1,round((Y1-min(ya,yb))/1.4))
        for k in range(n):
            q=[(a,ya+(Y1-ya)*k/n),(b,yb+(Y1-yb)*k/n),(b,yb+(Y1-yb)*(k+1)/n),(a,ya+(Y1-ya)*(k+1)/n)];bat=lambda y:.32*max(0,1-y/9)
            add('stone',[(p[0],p[1],sg*(Z+bat(p[1]))) for p in (q if sg>0 else q[::-1])],[(p[0]/6*1.2*sg+.1,-p[1]/5) for p in (q if sg>0 else q[::-1])])
    # upper row of small arches, open right through
    for i in range(4):
        c=-4.5+3*i
        if not KEEP(c):continue
        M=flat((c,Y1,sg*Z),0 if sg>0 else pi);arcade(M,-1.5,1.5,0,Y2-Y1,[(0,1.9,2.55)],2*Z,back=False,n=6) if sg>0 else arcade(M,-1.5,1.5,0,Y2-Y1,[(0,1.9,2.55)],.02,back=False,n=6)
        if sg>0:voussoirs(M,1.9,2.55,.28,-.02,.16,7,legs=2,bevel=.03)
    for a,b in(((-6,-3),(3,6)) if B else ((-6,-2),(-2,2),(2,6))):
        M=flat((0,0,sg*Z),0 if sg>0 else pi);u=sorted((a*sg,b*sg))
        prism(M,rect(u[0],Y1-.2,u[1],Y1+.14),-.05,.26,'trim',.06);prism(M,rect(u[0],Y2-.1,u[1],Y2+.3),-.05,.34,'trim',.06)
        for i in range(round((b-a)/.75)):x=u[0]+(i+.5)*(u[1]-u[0])/round((b-a)/.75);prism(M,[(x-.13,Y2-.55),(x+.13,Y2-.55),(x+.17,Y2-.08),(x-.17,Y2-.08)],-.05,.28,'trim',0) if sg>0 else None
    # great arch stones, front proud; the pier has cut corners and a foot
    nv=17
    for i in range(nv):
        t0,t1=pi*i/nv,pi*(i+1)/nv;tm=(t0+t1)/2
        if not KEEP(R*cos(tm)*1.02):continue
        P=lambda r,t:(r*cos(t)*sg,HS+r*sin(t));th=.85+.16*(i%2)+(.35 if i==nv//2 else 0);q=[P(R-.03,t0+.004),P(R+th,t0+.004),P((R+th)*1.004,tm),P(R+th,t1-.004),P(R-.03,t1-.004)]
        prism(flat((0,0,sg*Z),0 if sg>0 else pi),q,-.1,.2+.09*(i%2),'trim',.06 if sg>0 else 0)
    for s in(-1,1):
        M=flat((0,0,sg*(Z+.3)),0 if sg>0 else pi)
        for i in range(11):
            y0,y1=-1.6+i*.75,-1.6+(i+1)*.75;l=.72 if i%2 else .46;x=s*R;w=.3*max(0,1-(y0+y1)/18)-.22
            prism(M,rect(min(x,x+s*l),y0+.02,max(x,x+s*l),y1-.02),-.5,w+.1,'trim',.05 if sg>0 else 0)
        prism(M,rect(min(s*(R-.18),s*6),-2.5,max(s*(R-.18),s*6),.35),-.3,.38,'trim',.1);prism(M,rect(min(s*(R-.16),s*6),HS-.28,max(s*(R-.16),s*6),HS+.1),-.6,.12,'trim',.06)
# inner sides: piers and the belly of the arch
for s in(-1,1):
    M=flat((s*R,0,0),-s*pi/2);grid(M,-Z-.2,-2.5,Z+.2,HS,step=1.5)
    prism(M,rect(-Z-.3,HS-.28,Z+.3,HS+.1),-.1,.18,'trim',.05);prism(M,rect(-Z-.4,-2.5,Z+.4,.35),-.1,.2,'trim',.06)
bl=[(R*cos(pi*i/14),HS+R*sin(pi*i/14)) for i in range(15)]
for a,b in zip(bl,bl[1:]):
    if KEEP((a[0]+b[0])/2):
        for k in range(3):z0,z1=-Z+2*Z*k/3,-Z+2*Z*(k+1)/3;add('stone',[(b[0],b[1],z1),(b[0],b[1],z0),(a[0],a[1],z0),(a[0],a[1],z1)],None,.92)
for a,b in(((-6,-3),(3,6)) if B else ((-6,0),(0,6))):       # ceiling between the rows, underside of the deck
    add('stone',[(a,Y1+.0,Z),(b,Y1,Z),(b,Y1,-Z),(a,Y1,-Z)],None,.8);add('stone',[(a,Y2,-3),(b,Y2,-3),(b,Y2,3),(a,Y2,3)],None,.7)
def cutface(x,s,torn):
    """The end of a stub: s=+1 looks east."""
    lo=arch(x);M=flat((x,0,0),s*pi/2);grid(M,-Z,lo,Z,Y1,step=1.1,tint=1.06 if not torn else .95);grid(M,-Z,Y1,Z,DK-.05,step=1.1,tint=1.06 if not torn else .9)
    if not torn:                                              # saw lines, level and patient
        for i in range(15):y=lo+.25+i*(DK-lo-.4)/15;prism(M,rect(-Z+.02,y,Z-.02,y+.035),0,.015,'iron',0,1.5)
    else:
        for i in range(34):
            y=rng.uniform(lo-.2,DK-.2);z=rng.uniform(-Z,Z);l=rng.uniform(.3,1.25)*(1-.35*(y-lo)/6);box((x-l*.5+.2,y,z),(l+.4,rng.uniform(.35,.6),rng.uniform(.5,.95)),'stone' if i%3 else 'trim',rng.uniform(-.2,.2),.06,tone(.1),True,roll=rng.uniform(-.14,.14))
if B:cutface(-3,1,False);cutface(3,-1,True)
# ---- deck
node('deck',(0,0,0));rng.seed(5)
nx=8;W0,W1=-1.75,2.62
for i in range(nx):
    a=-6+12*i/nx;b=a+12/nx
    if not KEEP((a+b)/2):continue
    z=W0;j=0
    while z<W1-.05:
        d=min(W1-z,[1.05,.8,1.2,.95][(j+i)%4]);z2=z+d if W1-z-d>.4 else W1;o=.25*(j%2)*0;c=tone(.08);h=rng.uniform(-.02,.03)
        add('trim',[(a+.025,DK+h,z2-.02),(b-.025,DK+h,z2-.02),(b-.025,DK+h,z+.02),(a+.025,DK+h,z+.02)],None,mul(c,.98));z=z2;j+=1
for a,b in(((-6,-3),(3,6)) if B else ((-6,0),(0,6))):
    add('stone',[(a,DK-.05,3),(b,DK-.05,3),(b,DK-.05,W0),(a,DK-.05,W0)],None,.5)
    for sg in(1,-1):
        M=flat((0,0,sg*3),0 if sg>0 else pi);u=sorted((a*sg,b*sg));n=round((b-a)/1.2);prism(M,rect(u[0],Y2+.3,u[1],DK+.1),-.4,0,'stone',.03)
        for i in range(n):x0,x1=u[0]+(u[1]-u[0])*i/n,u[0]+(u[1]-u[0])*(i+1)/n;h=(.62 if sg>0 else .8)+.05*sin(i*2.3+a);prism(M,rect(x0+.02,DK+.08,x1-.02,DK+h),-.42,.05,'trim' if i%2 else 'stone',.07,back=True)
    # the channel, still running
    zc=-2.2
    for k in range(round((b-a)/1.5)):
        x0=a+1.5*k;x1=x0+1.5;add('glow',[(x0,DK-.1,zc+.34),(x1,DK-.1,zc+.34),(x1,DK-.1,zc-.34),(x0,DK-.1,zc-.34)],[SEA(.12+.4*((k+(a>0)*2)%2),.3),SEA(.5+.4*((k+(a>0)*2)%2),.3),SEA(.5+.4*((k+(a>0)*2)%2),.62),SEA(.12+.4*((k+(a>0)*2)%2),.62)])
    box(((a+b)/2,DK-.06,zc+.46),(b-a,.24,.22),'trim',0,.05)
    LIGHTS.append([(a+b)/2,DK+.3,zc,'#2fe8ad',3.2,.8])
for x in((-4.5,4.5) if B else (0,)):
    for z in(2.8,-2.8):box((x,DK,z),(.6,1.05,.55),'trim',0,.06);lamp((x,DK+1.3,z),1.05,1.1,radius=6)
node()
F_=flat((0,0,Z))
for x,y0,y1 in(((-5.4,15.2,9.0),(-3.9,15.2,12.6),(5.2,15.2,10)) if B else ((-5.3,15.2,9.4),(-1.5,15.2,12.4),(4.9,15.2,10.6))):vine((lambda u,v,w=0:F_(u,v,w+.32)),[(x-.7,y0+.4),(x+.2,y0),(x+.35,(y0+y1)/2),(x,y1)],.42,.18,1.0,.62)
bush((-5.6,.3,Z+.7),(.9,.7,.6),22,None,.5,.9);bush((5.4,.25,Z+.8),(.8,.6,.6),18,None,.5,.85)
if B:
    # water falls from the cut end, thin and bright
    for k in range(10):
        y0,y1=DK-.12-(k/10)**1.0*14.6,DK-.12-((k+1)/10)*14.6;x0,x1=-2.95+.75*sqrt(k/10),-2.95+.75*sqrt((k+1)/10);w0,w1=.32-.012*k+.05*sin(k*1.7),.32-.012*(k+1)+.05*sin((k+1)*1.7)
        for q in(1,-1):add('glow',[(x1,y1,-2.2+w1*q),(x1,y1,-2.2-w1*q),(x0,y0,-2.2-w0*q),(x0,y0,-2.2+w0*q)],[SEA(.5+.4*q,.25+.4*(k%2)),SEA(.5-.4*q,.25+.4*(k%2)),SEA(.5-.4*q,.65-.4*(k%2)),SEA(.5+.4*q,.65-.4*(k%2))])
        for q in(1,-1):add('glow',[(x1+w1*q,y1,-2.2),(x1-w1*q,y1,-2.2),(x0-w0*q,y0,-2.2),(x0+w0*q,y0,-2.2)],[SEA(.5-.4*q,.25+.4*(k%2)),SEA(.5+.4*q,.25+.4*(k%2)),SEA(.5+.4*q,.65-.4*(k%2)),SEA(.5-.4*q,.65-.4*(k%2))])
        if k%3==1:LIGHTS.append([x0+.6,y0,-1.4,'#2fe8ad',3.5,.7])
    ball((-2.15,1.35,-2.2),.75,'trim',9,4,.9,(1.2,.35,1.1))
    # the tree that moved in
    T0=[(4.9,14.6,.3),(4.2,16.3,.5),(3.3,17.8,.35),(2.2,18.9,.55),(1.4,20.2,.3)];sweep([(*p,r) for p,r in zip(curve(T0,3),np.linspace(.62,.2,13))],'wood',8,.95)
    for q in([(3.3,17.8,.35),(3.9,19.2,.0),(4.3,20.4,-.5)],[(2.6,18.6,.4),(1.2,18.9,1.0),(-.1,19.2,1.3)],[(3.0,18.2,.3),(3.4,19.4,1.3),(3.7,20.0,2.0)]):sweep([(*p,r) for p,r in zip(curve(q,3),np.linspace(.27,.07,7))],'wood',6,1.)
    for q in([(4.6,15.6,.4),(3.7,14.6,1.4),(3.5,12.6,2.0),(3.9,11.0,2.75)],[(4.4,15.4,.2),(3.1,14.2,-.4),(2.8,12.3,-.2),(3.0,10.9,.1)],[(4.8,15.9,.4),(5.3,16.05,1.6),(5.0,15.7,3.05),(5.2,13.6,3.1)],[(4.5,15.4,.6),(3.0,15.2,1.2),(2.5,13.6,1.4)]):sweep([(*p,r) for p,r in zip(curve(q,3),np.linspace(.3,.04,10))],'wood',6,.85)
    for c,r,n,f in(((1.3,20.7,.3),(2.3,1.35,1.9),130,.8),((4.0,20.9,.2),(1.9,1.2,1.7),100,.75),((-.4,19.6,1.4),(1.5,.9,1.2),60,.85),((3.6,20.2,2.2),(1.5,.95,1.2),60,.85),((2.6,21.9,-.2),(1.7,.95,1.4),70,.75)):bush(c,r,n,None,f,1.25,low=.5,top=1.1)
    for i in range(24):card((rng.uniform(3.1,5.9),DK+.05+.004*i,rng.uniform(-1.5,2.4)),(0,1,.001),rng.uniform(.3,.5),0,.95,rng.uniform(0,6))
    for i in range(22):x=rng.uniform(-1.6,4.2);z=rng.uniform(-2.6,3.6);sc=rng.uniform(.5,1.5);box((x,-.35*sc,z),(sc*1.2,sc*.8,sc),'stone' if i%2 else 'trim',rng.random()*3,.08,tone(.1),roll=rng.uniform(-.4,.4))
    LIGHTS.append([2.2,18.2,1.6,'#ffb050',4.5,.8]);lamp((1.2,18.0,1.05),.95,.9,radius=5);sweep([(1.2,18.95,1.05,.02),(1.2,19.1,1.0,.02)],'iron',3)
blocks=[[-5.3,0,1.6,5.9],[5.3,0,1.6,5.9]]
deliver('aqueduct_'+('broken' if B else 'span'),blocks,[0,5],None,dict(repeat=12,deck=dict(y=DK,node='deck',walk=dict(z=[W0,W1],gap=[-3,3] if B else None)),under=dict(x=[-R,R])),max_lights=5,ao=3,rays=20)
