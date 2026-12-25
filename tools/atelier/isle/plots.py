"""Prepared ground for three buildings, each laid its own way, the ring kept free for a tree, the steps' stones and cargo by the dock.
pegs() = ropes, signs and stacked material that go when a building stands."""
from land import *
from kit import *
import kit,rocks
from math import asin
P=PLAN['plots']; SOL={'forge':[],'stonecutter':[],'pavilion':[],'cargo':[]}; PAL={'forge':'coral','stonecutter':'teal','pavilion':'blossom'}
def border(w,d,pal,seed):
    r=np.random.default_rng(seed)
    for s in (-1,1):
        x=-w/2
        while x<w/2-.15: l=min(.42+.45*r.random(),w/2-x); box((x+l/2,.09,s*(d/2-.12)),(l-.03,.28+.09*r.random(),.40+.06*r.random()),pal,.56+.2*(r.random()-.5),.09,.05*(r.random()-.5)); x+=l
        z=-d/2+.35
        while z<d/2-.45: l=min(.42+.45*r.random(),d/2-.3-z); box((s*(w/2-.12),.09,z+l/2),(.40+.06*r.random(),.28+.09*r.random(),l-.03),pal,.56+.2*(r.random()-.5),.09,.05*(r.random()-.5)); z+=l
def forge_floor():      # dark, heat proof bricks laid in a herringbone, scorched where the hearth will be
    x,z=P['forge']['at']; w,d=P['forge']['size']; r=np.random.default_rng(1)
    with kit.at(x,0,z):
        box((0,-.02,0),(w-.3,.10,d-.3),'ash',.16,.01); n,m=8,7; A,B=(w-.86)/n,(d-.86)/m     # pairs of bricks, turned every other square
        for i in range(n):
            for j in range(m):
                cx,cz=-(w-.86)/2+(i+.5)*A,-(d-.86)/2+(j+.5)*B
                for k in (-1,1):
                    t=(i+j)%2; X,Z=(cx+k*A/4,cz) if t else (cx,cz+k*B/4); hot=np.exp(-(X**2/4+(Z+1.1)**2/1.8)); red=r.random()<.03+.42*hot
                    box((X,.06+.018*r.random(),Z),((A/2 if t else A)-.035,.11,(B if t else B/2)-.035),'coral' if red else 'ash',(.25 if red else .62)+.18*(r.random()-.5)-.12*hot,.035,.02*(r.random()-.5))
        border(w,d,'ash',2)
def cutter_floor():     # big pale slabs of every shape, laid right to the border
    from scipy.spatial import Voronoi
    x,z=P['stonecutter']['at']; w,d=P['stonecutter']['size']; r=np.random.default_rng(6); w2,d2=w/2-.34,d/2-.34
    pts=np.array([[(-w2+(i+.5+(r.random()-.5)*.6)*2*w2/6),(-d2+(j+.5+(r.random()-.5)*.6)*2*d2/5)] for i in range(6) for j in range(5)]); al=np.vstack([pts]+[pts*[sx,1]+[tx,0] for sx,tx in ((-1,-2*w2),(-1,2*w2))]+[pts*[1,-1]+[0,tz] for tz in (-2*d2,2*d2)]); V=Voronoi(al)
    with kit.at(x,0,z):
        g=np.array([[(a,.03+.02*sin(a*5+b*3),b) for a in np.linspace(-w2,w2,40)] for b in np.linspace(-d2,d2,34)]); grid(g,.60+.5*(fbm(g.reshape(-1,3)*3,3).reshape(34,40)-.5),'drift')
        for i in range(len(pts)):
            c=pts[i]
            q=V.vertices[V.regions[V.point_region[i]]]; m=q.mean(0); a=np.arctan2(q[:,1]-m[1],q[:,0]-m[0]); q=q[np.argsort(a)]; n=len(q); inn=lambda k,off:m+(q-m)*(1-off/np.maximum(np.linalg.norm(q-m,axis=1),.1))[:,None]
            v=.60+.24*(r.random()-.5); h=.12+.03*r.random(); R=[np.c_[inn(0,.03)[:,0],np.full(n,.0),inn(0,.03)[:,1]],np.c_[inn(0,.03)[:,0],np.full(n,h-.035),inn(0,.03)[:,1]],np.c_[inn(0,.09)[:,0],np.full(n,h),inn(0,.09)[:,1]]]; pal='slab' if r.random()<.6 else 'crag'
            grid(np.array(R),np.array([[v-.25],[v],[v+.18]]),pal,True,False); T=[(0,(k+2)%n if k+2<n else 0,k+1) for k in range(n-2)]; add(np.array(R[2]),[(0,k+2,k+1) for k in range(n-2)],v+.10,pal)
        border(w,d,'slab',3)
def pavilion_floor():   # a round floor in rings, rose and cream, with gold studs
    x,z=P['pavilion']['at']; r=np.random.default_rng(5)
    with kit.at(x,0,z):
        disc(.03,3.2,'slab',.2,40)
        for r0,r1,n,pal,v in ((.0,.62,1,'gold',.6),(.66,1.32,10,'slab',.72),(1.36,1.62,24,'keep',.42),(1.66,2.42,18,'slab',.66),(2.46,3.02,26,'slab',.54),(3.05,3.44,30,'keep',.52)):
            if n==1: lathe([(.02,r1,.3),(.12,r1,.6),(.15,r1-.06,.8),(.15,.01,.7)],pal,28,False); continue
            top=.13 if r1<3.1 else .26
            for i in range(n):
                g=.018; a0,a1=i*tau/n+g/r1,(i+1)*tau/n-g/r1; vv=v+.16*(r.random()-.5); A=np.linspace(a0,a1,4); rows=[[(q*sin(a),y,q*cos(a)) for a in A] for q,y in ((r1-.01,.0),(r1-.01,top-.03),(r1-.05,top),(r0+.05,top),(r0+.01,top-.03))]; grid(np.array(rows),np.array([[vv-.3],[vv-.05],[vv+.12],[vv+.08],[vv-.1]]),pal,False,False)
        for i in range(10): a=(i+.5)*tau/10; ball((3.24*sin(a),.27,3.24*cos(a)),(.10,.07,.10),'gold',.75,9,5)
def garden():
    p=start('garden'); soil(); return p
def soil():
    x,z=PLAN['wish']['at']; R=PLAN['wish']['r']; r=np.random.default_rng(4)
    with kit.at(x,0,z):
        n=22
        for i in range(n):
            a=(i+.5)*tau/n; s=.30+.11*r.random(); rock((R*sin(a),.06,R*cos(a)),(s*1.15,s*.85,s*.9),60+i,2,'crag' if i%3 else 'slab',.60,yaw=a)
        # freshly raked rows with loose clods on them
        m=74; u=np.linspace(-R+.1,R-.1,m); X,Z=np.meshgrid(u,u); D=np.hypot(X,Z)/(R-.1); bend=.10*np.sin(Z*1.6)+.05*np.sin(Z*4.1+1); ro=np.sin((X+bend)*tau/.46); N=fbm(np.c_[X.ravel()*7,Z.ravel()*7,0*X.ravel()],3).reshape(m,m); Y=.05+.12*(1-D**2)+.055*ro+.07*(N-.5); Y=np.where(D>1,-.2,Y)
        I=np.arange(m*m).reshape(m,m); ok=(D<1.02); q=[]; 
        for i in range(m-1):
            for j in range(m-1):
                if ok[i,j] and ok[i+1,j] and ok[i,j+1] and ok[i+1,j+1]: q+=[(I[i,j],I[i+1,j],I[i+1,j+1]),(I[i,j],I[i+1,j+1],I[i,j+1])]
        add(np.stack([X,Y,Z],-1).reshape(-1,3),q,(.44+.17*ro+.34*(N-.5)).ravel(),'soil',True)
        for i in range(120): a=r.random()*tau; d=(R-.45)*r.random()**.5; s=.03+.05*r.random()**2; X_,Z_=d*sin(a),d*cos(a); rock((X_,.06+.12*(1-(d/R)**2)+.05*sin(X_*tau/.46),Z_),(s*1.3,s,s),400+i,1,'soil',.42+.25*r.random(),planes=20)
        for i in range(40): a=i*tau/40+.1*r.random(); q=R-.42-.16*r.random(); leaves((q*sin(a),.10,q*cos(a)),.15+.05*r.random(),14,['ivy','ivy','blossom','gold','ivy','plaster'][i%6],70+i,.085,.6,(1,.8,1))
def crate(x,y,z,s,a,v=.5):
    with kit.at(x,y,z,a,s):
        box((0,.5,0),(.94,.94,.94),'wood',v-.16,.02)
        for k in range(4):
            with kit.at(0,.5,0,k*pi/2):
                for i in range(3): box((-.245+.245*i,0,.485),(.225,.73,.05),'wood',v+.04+.10*sin(i*5+k*3),.02)   # boards end at the frame: a corner hidden under it would bake black
                for q in (-.44,.44): box((q,0,.51),(.13,1.0,.07),'wood',v+.16,.02); box((0,q,.512),(.78,.12,.07),'wood',v+.14,.02)
                for q in (-.44,.44):
                    for t in (-.44,.44): ball((q,t,.55),.028,'iron',.7,6,4)
        for i in range(4): box((-.35+.235*i,.985,0),(.215,.05,.62),'wood',v+.20+.10*sin(i*4),.02)
        for q in (-.40,.40): box((0,1.02,q),(1.0,.05,.12),'wood',v+.26,.02)
def barrel(x,y,z,s,v=.5,pal='teal'):
    with kit.at(x,y,z,v*7,s):
        A=np.arange(14)*tau/14
        for i,a in enumerate(A): rows=[[(q*sin(b),h,q*cos(b)) for b in (a-.21,a,a+.21)] for h,q in ((0,.36),(.25,.45),(.5,.48),(.75,.45),(1.0,.37))]; grid(np.array(rows),np.array([[.3],[.48],[.58],[.66],[.72]])+.10*sin(i*4.4),'wood',False,False)
        for h,q in ((.14,.425),(.36,.48),(.66,.478),(.88,.42)): lathe([(h-.035,q,.4),(h,q+.022,.75),(h+.035,q,.55)],pal,22)
        lathe([(.93,.35,.42),(.935,.30,.60),(.94,.18,.68),(.94,.01,.72)],'wood',18)
def coil(x,y,z,s,pal='trim'):
    for k in range(4): tube([(x+(s-.03*k)*cos(a),y+.05+.075*k,z+(s-.03*k)*sin(a)) for a in np.linspace(0,tau,20)],pal,.05,6,.6)
def cargo():
    G=lambda x,z:float(ground('h',x,z)); S=SOL['cargo']
    crate(13.4,G(13.4,14.3)-.04,14.3,.95,.32,.52); crate(14.35,G(14.35,13.5)-.04,13.5,.78,-.25,.46); crate(13.5,G(13.4,14.3)+.92,14.2,.62,.75,.58); barrel(12.5,G(12.5,13.6)-.03,13.6,.92,.5); S+=[[13.4,14.3,.62,0],[14.35,13.5,.5,0],[12.5,13.6,.45,0]]
    barrel(21.4,G(21.4,12.6)-.03,12.6,.95,.6,'coral'); barrel(22.2,G(22.2,12.0)-.03,12.0,.80,.4); coil(20.5,G(20.5,13.2),13.2,.36); S+=[[21.4,12.6,.48,0],[22.2,12.0,.42,0]]
    with kit.at(21.6,G(21.6,11.2)+.30,11.2,1.2,.62,pi/2): lathe([(-.5,.36,.45),(-.25,.45,.6),(0,.48,.7),(.25,.45,.6),(.5,.36,.45)],'wood',18); [lathe([(h-.03,.44,.4),(h,.475,.75),(h+.03,.44,.5)],'teal',18) for h in (-.3,.3)]; disc(.5,.36,'wood',.7,16); disc(-.5,.36,'wood',.5,16,False)
    S.append([21.6,11.2,.4,0])
def build():
    p=start('plots'); forge_floor(); cutter_floor(); pavilion_floor(); rocks.steps(); cargo(); return p
def emblem(name):
    lathe([(-.05,.50,.35),(0,.54,.6),(.05,.50,.8)],'gold',26); disc(.052,.45,PAL[name],.42,26)
    if name=='forge':
        for c,d in (((0,.10,-.10),(.52,.09,.17)),((0,.10,.05),(.20,.09,.16)),((0,.10,.17),(.40,.09,.10))): box(c,d,'plaster',.8,.03)
        add(np.array([(-.26,.145,-.18),(-.26,.145,-.03),(-.42,.12,-.14)]),[(0,2,1)],.85,'plaster')
    elif name=='stonecutter':
        g=[(-.28,-.08),(-.15,-.24),(.15,-.24),(.28,-.08),(0,.28)]; V=np.array([(a,.07,b) for a,b in g]+[(-.10,.17,-.09),(.10,.17,-.09),(0,.15,.02)]); add(V,[(0,5,1),(1,5,6),(1,6,2),(2,6,3),(0,4,7),(0,7,5),(5,7,6),(6,7,3),(7,4,3)],[.75,.95,.7,.6,.6,1,.9,.8],'blossom')
    else:
        V=[(q*sin(k*tau/10),.07,-q*cos(k*tau/10)) for k in range(10) for q in (.34 if k%2==0 else .145,)]; add(np.array(V+[(0,.17,0)]),[(10,(k+1)%10,k) for k in range(10)],[.75 if k%2==0 else .55 for k in range(10)]+[1],'gold')
def post(x,z,h=1.15,s=1): tube([(x,-.45,z),(x,h,z)],'wood',.07*s,7,.55); ball((x,h+.07,z),.12*s,'gold',.8,9,6)
def line(a,b,pal,seed,flags=True):
    L=hypot(b[0]-a[0],b[1]-a[1]); sag=lambda u:1.0-.28*sin(u*pi)*min(1,L/3); f=lambda u:(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u); tube([(f(u)[0],sag(u),f(u)[1]) for u in np.linspace(0,1,14)],'trim',.028,5,.66)
    if not flags: return
    n=max(2,int(L/.44)); dx,dz=(b[0]-a[0])/L*.19,(b[1]-a[1])/L*.19
    for i in range(n):
        X,Z=f((i+.5)/n); Y=sag((i+.5)/n)-.01; o=.10*sin(i*2.1+seed); V=[(X-dx,Y,Z-dz),(X+dx,Y,Z+dz),(X-dz*o*3,Y-.46,Z+.13+dx*o)]; q=['plaster',pal,'gold'][i%3]; add(np.array(V),[(0,2,1)],[.6,.75,.85],q); add(np.array(V)-[0,0,.012],[(0,1,2)],[.5,.6,.7],q)
def sign(name,sx,sz):
    with kit.at(sx,0,sz):
        for s in (-1,1): tube([(s*.42,-.1,.0),(s*.36,1.25,-.10)],'wood',.065,6,.55)
        tube([(0,-.1,-.75),(0,1.1,-.1)],'wood',.055,6,.5); box((0,.34,-.02),(1.0,.10,.09),'wood',.6,.02)
        with kit.at(0,1.18,.06,0,1,pitch=.95): emblem(name)
        leaves((-.5,.08,.05),.22,26,'ivy',500,.10,.5); leaves((.48,.08,.1),.18,22,'blossom',501,.09,.6)
    SOL[name].append([round(sx,2),round(sz-.15,2),.5,0])
def solid(name,x,z,r): SOL[name].append([round(x,2),round(z,2),r,0])
# ---- half-built: what somebody has started here ----
def timber(a,b,t=.17,v=.66,pal='wood',roll=0,seed=0):
    """A squared beam from a to b, pale where it was freshly cut."""
    a,b=np.array(a,float),np.array(b,float); d=b-a; L=np.linalg.norm(d); w=(t,t) if np.isscalar(t) else t
    with kit.at(*((a+b)/2),yaw=atan2(d[0],d[2]),pitch=-asin(d[1]/L),roll=roll): 
        box((0,0,0),(w[0],w[1],L),pal,v,.025,jit=.012,seed=abs(seed)); 
        for e in (-1,1): box((0,0,e*(L/2-.01)),(w[0]*.82,w[1]*.82,.05),'drift',.86,.01)
def peg(p,r=.045): ball(p,r,'gold',.78,7,5)
def course(x0,x1,y,z,h,d,pal,seed,v=.6,step=0):
    """One row of bricks or stones along x."""
    r=np.random.default_rng(seed); x=x0+step
    if step>.08: box(((x0+x)/2,y+h/2,z),(step-.02,h-.02,d),pal,v+.12*(r.random()-.5),.03)
    while x<x1-.05:
        l=min((.34+.26*r.random())*(1.6 if h>.24 else 1),x1-x); l=x1-x if x1-x-l<.14 else l
        box((x+l/2,y+h/2+.008*r.random(),z+.02*(r.random()-.5)),(l-.022,h-.02,d+.02*r.random()),pal,v+.22*(r.random()-.5),.035,.015*(r.random()-.5)); x+=l
def ladder(a,b,w=.42,n=7):
    a,b=np.array(a,float),np.array(b,float); d=b-a; s=np.cross(d,[0,1,0]); s=s/np.linalg.norm(s)*w/2
    for e in (-1,1): timber(a+s*e,b+s*e,.075,.70,seed=int(e*3)+5)
    for i in range(n): c=a+d*(i+.7)/(n+.2); tube([c-s*1.12,c+s*1.12],'wood',.032,6,.74)
def tub(x,z,s=1,mortar=True):
    with kit.at(x,0,z,.3,s):
        lathe([(0,.27,.45),(.30,.34,.62),(.32,.31,.75),(.24,.27,.4)],'wood',16); lathe([(.08,.305,.4),(.12,.318,.7),(.16,.318,.5)],'iron',16)
        if mortar: disc(.25,.28,'plaster',.62,16); ball((.05,.26,.02),(.17,.07,.14),'plaster',.75,9,5); timber((-.05,.30,.0),(.20,.78,.14),.045,.7)
def planks(x,y,z,l,n,yaw=0,seed=0):
    r=np.random.default_rng(seed)
    with kit.at(x,y,z,yaw):
        for i in range(n): box((.04*(r.random()-.5),.03,(i-(n-1)/2)*.21),(l*(.94+.08*r.random()),.055,.19),'wood',.62+.18*(r.random()-.5),.015,.02*(r.random()-.5))
def forge_frame(x,z):
    """The smithy: the hearth is as high as a hip, its chimney only begun, and half of a roof stands over it."""
    with kit.at(x,.10,z):
        # the hearth, brick by brick, higher toward the back; a round mouth waits for its fire
        for j in range(5): course(-1.05,1.05,j*.17,-2.02,.17,.42,'ash' if j%2 else 'coral',20+j,.50,.17*(j%2))
        for e in (-1,1):
            for j in range(4-(e>0)): box((e*.90,j*.17+.085,-1.35),(.36,.15,.92-.16*j),'ash' if (j+e)%2 else 'coral',.52+.08*sin(j*3+e),.03)
        # the pit for the first fire: a ring of bricks, ash in the hollow, charred ends of wood
        for i in range(15):
            a=i*tau/15
            with kit.at(.72*sin(a),0,.72*cos(a),a): box((0,.10,0),(.27,.24+.05*sin(i*5),.21),'coral' if i%3 else 'slab',.50+.12*sin(i*3.1),.04,.05*sin(i*7))
        lathe([(.17,.62,.14),(.09,.50,.24),(.05,.30,.34),(.10,.14,.52),(.13,.01,.60)],'ash',22)
        for i in range(5): a=i*tau/5+.4; tube([(.44*sin(a),.12,.44*cos(a)),(.06*sin(a+.6),.24+.03*i,.06*cos(a+.6))],'ash',.055,7,.20)
        for i in range(9): a=i*2.4; q=.16+.036*i; ball((q*sin(a),.11+.02*sin(i),q*cos(a)),(.05,.035,.05),'coral',.42+.05*(i%3),6,4)
        for j in range(4): course(-.55+.04*j,.42-.13*j,.85+j*.17,-2.05,.17,.36,'coral' if j%2 else 'ash',60+j,.56,.15*(j%2))
        # posts, plates and the first rafters. The right side has no roof yet
        X,Z0,Z1,H=2.42,-2.28,.25,2.25
        for a,b in ((-X,Z0),(X,Z0),(-X,Z1),(X,Z1)): timber((a,-.05,b),(a,H,b),.20,.60,seed=int(a*3+b)); box((a,.03,b),(.42,.16,.42),'slab',.6,.04)
        for zz in (Z0,Z1): timber((-X-.28,H+.09,zz),(X+.28,H+.09,zz),.19,.68,seed=3)
        for a in (-X,X):
            timber((a,H+.24,Z0-.30),(a,H+.24,Z1+.34),.16,.64,seed=4)
        for a,q in ((-X,1),(X,-1)):
            for b in (Z0,Z1): timber((a,H-.62,b),(a+q*.60,H+.02,b),.11,.72); peg((a+q*.02,H-.56,b+.10))
        zm=(Z0+Z1)/2; top=H+1.22; timber((-X-.30,top,zm),(.62,top,zm),.15,.70,seed=9)
        for i,a in enumerate((-X,-1.55,-.68,.20)):
            for b in (Z0-.34,Z1+.40): timber((a,H+.26,b),(a,top+.05,zm),(.10,.15),.72+.05*sin(i*4),seed=i)
        for k in range(5):      # the first boards of the roof, on the far slope and low on the near one
            u=.06+.17*k; 
            for side,upto in ((-1,5),(1,2)):
                if k<upto: b=(Z0-.34 if side<0 else Z1+.40); y=H+.34+(top-.18-H)*u; zc=b+(zm-b)*u; box((-1.15+.06*sin(k*3),y,zc),(2.95-.22*(k%2),.05,.34),['coral','coral','wood'][k%3],.52+.10*sin(k*5),.015,pitch=.66*(-side))
        timber((X,H+.3,zm-.2),(X+.02,H+1.0,zm-.2),.12,.6)
        ladder((1.45,-.02,1.05),(1.38,H+.42,Z1+.12))
        planks(1.62,.02,-1.12,1.3,3,.10,4)
    for a,b in ((-X,Z0),(X,Z0),(-X,Z1),(X,Z1)): solid('forge',x+a,z+b,.17)
    for a in (-.75,0,.75): solid('forge',x+a,z-1.75,.62)
    solid('forge',x+1.45,z+1.0,.22)
def cutter_frame(x,z):
    """The stonecutter's: walls of big blocks that stop where the work stopped, a door frame and a window without a wall above it."""
    with kit.at(x,.12,z):
        Z=-2.05; W=2.45
        for j in range(6):
            L=[(-W,-1.02)] if j<3 else [(-W,-1.55)] if j<5 else [(-W,-1.95)]; R_=[(.12,W)] if j<2 else [(.12,1.5)] if j<3 else [(.12,.75)] if j<4 else []
            for a,b in L+R_: course(a,b,j*.30,Z,.30,.42,['slab','crag'][j%2],120+j*3+int(a*7)%5,.58,.24*(j%2))
        with kit.at(-W,0,0,pi/2):
            for j in range(5): course(-.05,1.92,j*.30,0,.30,.40,['crag','slab'][j%2],150+j,.56,.22*(j%2)) if j<2 else course(.62+.36*(j-2),1.92,j*.30,0,.30,.40,['crag','slab'][j%2],150+j,.56,.22*(j%2))
        # the door frame stands already, wedged with a brace
        for a in (-.92,.02): timber((a,-.02,Z),(a,2.12,Z),.17,.64,seed=int(a*5)+8)
        timber((-1.16,2.21,Z),(.26,2.21,Z),.20,.70,seed=2); timber((.02,1.65,Z+.05),(.72,.0,Z+.95),.10,.72)
        for a in (-1.02,.12): peg((a,2.21,Z+.12))
        # one corner post and a plate, so you can see how high it will be
        timber((W-.05,-.02,Z),(W-.05,2.55,Z),.18,.62,seed=5); timber((W-.05,-.02,.35),(W-.05,2.55,.35),.18,.62,seed=6); timber((W-.05,2.62,Z-.35),(W-.05,2.62,.75),.17,.70,seed=7); timber((W-.05,1.95,.30),(W-.05,2.55,-.35),.10,.74)
        # the first ribs of the roof: they lean from the door frame and the corner plate to one ridge that is still short
        ridge=3.25; timber((-.95,ridge,Z+1.05),(W+.10,ridge,Z+1.05),.15,.72,seed=11)
        for i,a in enumerate((-.80,.10,1.05,2.0)): timber((a,2.24 if a<.5 else 2.58,Z-.12),(a,ridge+.05,Z+1.10),(.10,.15),.72+.05*sin(i*4),seed=i+30)
        for i,a in enumerate((1.05,2.0,)): timber((a,2.24,Z+2.35),(a,ridge+.05,Z+1.0),(.10,.15),.70,seed=i+40)
        timber((.80,2.18,Z+2.33),(W+.15,2.18,Z+2.33),.15,.66,seed=12); timber((W-.05,2.55,Z+1.05),(W-.05,ridge,Z+1.05),.12,.62); timber((-.86,2.21,Z+.02),(-.86,ridge,Z+1.02),.09,.66)
        for k in range(4): u=.10+.19*k; box((1.42+.05*sin(k*3),2.60+(ridge-2.50)*u,Z-.12+1.14*u),(1.95-.25*(k%2),.05,.30),['teal','teal','wood','teal'][k],.55+.10*sin(k*5),.015,pitch=-.52)
        ladder((-1.95,-.02,-1.02),(-2.0,1.95,Z+.10),.40,6)
        tub(-.55,.25,.95)
        # a bench with a gem half cut on it, and the blocks that are ready, stacked to dry
        with kit.at(.30,.0,1.72,.16):
            for a in (-.62,.62):
                for b in (-.20,.20): timber((a*1.05,-.02,b*1.3),(a,.64,b),.09,.60,seed=int(a*9+b*7))
            planks(0,.64,0,1.55,3,0,8); timber((-.60,.20,0),(.60,.20,0),.08,.66)
            for k in range(6):
                t=k*tau/6; u=(k+1)*tau/6; q=.19; V=[(q*sin(t)-.30,.80,q*cos(t)),(q*sin(u)-.30,.80,q*cos(u)),(.10*sin(t)-.30,.93,.10*cos(t)),(.10*sin(u)-.30,.93,.10*cos(u)),(-.30,.70,0),(-.30,.93,0)]; add(np.array(V),[(0,1,3),(0,3,2),(2,3,5),(1,0,4)],[.55+.1*(k%2),.6,.85,.8,.35,.95],'teal' if k%3 else 'blossom')
            box((.28,.76,.02),(.26,.15,.14),'iron',.55,.03,.4); tube([(.20,.76,-.02),(.62,.74,.16)],'wood',.024,6,.75); tube([(.02,.72,.14),(.16,.73,-.14)],'iron',.020,6,.8)
            for k in range(7): ball((-.55+.17*k,.715,.16*sin(k*3)),(.035,.022,.035),['slab','blossom','teal'][k%3],.75,5,4)
        with kit.at(2.15,.0,1.62,-.14):
            for j,(m,off) in enumerate(((3,0),(2,.24),(1,.52))):
                for i in range(m):
                    for b in ((-.25,.25) if j==0 else (0,)): box((-.52+.50*i+off,.19+.35*j,b),(.47,.33,.46 if j==0 else .60),['slab','crag','slab'][(i+j)%3],.66+.10*sin(i*3+j*5+b),.05,.05*sin(i*4+j))
            leaves((-.80,.06,.45),.16,18,'ivy',611,.08,.55)
    solid('stonecutter',x-.10,z+1.80,.36); solid('stonecutter',x+.72,z+1.66,.36); solid('stonecutter',x+1.85,z+1.58,.46); solid('stonecutter',x+2.40,z+1.66,.42)
    for a in (-2.2,-1.75,-1.3,.35,.8,1.25,1.7,2.15): solid('stonecutter',x+a,z-2.05,.34)
    for b in (-1.55,-1.05,-.55,-.1): solid('stonecutter',x-2.42,z+b,.32)
    solid('stonecutter',x+2.40,z+.35,.17); solid('stonecutter',x-.55,z+.25,.36)
def pavilion_frame(x,z):
    """The pavilion: five of six columns up, two arches between them, the last column still lying on its rollers."""
    R=2.50; A=[pi/6+k*pi/3 for k in range(6)]; C=[(R*sin(a),R*cos(a)) for a in A]
    with kit.at(x,.16,z):
        for k,(a,b) in enumerate(C):
            with kit.at(a,0,b):
                lathe([(-.02,.36,.45),(.14,.36,.66),(.19,.28,.80),(.24,.24,.55)],'slab',16)
                if k in (0,): continue
                h=2.55 if k in (2,3,4) else 1.62 if k==1 else 2.05
                lathe([(.22,.20,.52),(.9,.185,.66),(h-.2,.165,.74),(h-.16,.20,.80),(h-.08,.21,.60),(h,.17,.7)],'plaster',14)
                if h<2.5: disc(h,.165,'slab',.45,12); [tube([(.05*cos(t),h-.02,.05*sin(t)),(.05*cos(t),h+.22,.05*sin(t))],'iron',.018,5,.7) for t in (0,2,4)]
                else: ball((0,h+.10,0),(.24,.12,.24),'gold',.72,12,6)
        for k in (2,3):       # beams that follow the ring, over the three finished columns
            P_=[(2.50*sin(A[k]+u*pi/3),2.62+.40*sin(u*pi),2.50*cos(A[k]+u*pi/3)) for u in np.linspace(0,1,9)]
            for p0,p1 in zip(P_,P_[1:]): timber(p0,p1,(.17,.15),.70,seed=k)
            tube([(a*.985,b-.16,c*.985) for a,b,c in P_],'blossom',.035,5,.66)
        for k in (2,3,4): timber((2.50*sin(A[k]),2.68,2.50*cos(A[k])),(.12*sin(A[k]),3.72,.12*cos(A[k])),(.12,.14),.72,seed=k+20)
        ball((0,3.76,0),.17,'gold',.8,10,7); timber((0,.0,0),(0,3.6,0),.13,.6,seed=31)      # a pole holds the middle until the ring closes
        for q in (.7,2.8,4.9): timber((0,1.25,0),(.75*sin(q),.0,.75*cos(q)),.075,.7)
        with kit.at(.35,.12,1.62,1.20):       # the sixth column on its rollers
            for q in (-.7,0,.7): tube([(q,.02,-.36),(q,.02,.36)],'wood',.085,8,.6)
            with kit.at(-1.15,.30,0,0,1,roll=-pi/2): lathe([(0,.17,.5),(.03,.205,.75),(.14,.20,.6),(.2,.165,.72),(1.5,.19,.68),(2.25,.20,.62),(2.3,.17,.5)],'plaster',14); disc(2.3,.165,'slab',.7,12)
        ladder((-.55,-.02,-1.35),(-1.08,2.60,-2.06),.42,8)
    for k,(a,b) in enumerate(C): solid('pavilion',x+a,z+b,.34)
    for q in (-.7,0,.7): solid('pavilion',x+.35+q*cos(1.2),z+1.62-q*sin(1.2),.34)
    solid('pavilion',x,z,.45); solid('pavilion',x-.6,z-1.4,.2)
def pegs():
    p=start('pegs'); r=np.random.default_rng(9)
    # the smith's plot: rope on three sides, a heap of coal, iron and gold bars, a quenching tub
    n='forge'; x,z=P[n]['at']; w,d=P[n]['size']; w2,d2=w/2-.1,d/2-.1
    with kit.at(x,.42,z):
        for a,b in ((w2,-.6),(w2,d2),(-w2,d2),(-w2,-.6)): post(a,b)
        line((w2,-.6),(w2,d2),PAL[n],3); line((-w2,-.6),(-w2,d2),PAL[n],4)
    forge_frame(x,z)
    with kit.at(x-w2+1.25,.1,z+d2-1.35,0,.92):
        for i in range(46): a=i*2.4; q=.95*(i/46)**.55; s=.13+.09*r.random(); rock((q*sin(a),.52*(1-(i/46)**.8)+.05,q*.8*cos(a)),(s*1.2,s,s),700+i,1,'ash',.30+.2*r.random(),planes=20)
        tube([(.75,.05,.55),(.35,.75,.0),(.18,1.05,-.2)],'wood',.045,6,.6); box((.86,.10,.68),(.34,.05,.40),'iron',.6,.02,.6,.3)
    solid(n,x-w2+1.25,z+d2-1.35,.84)
    with kit.at(x+w2-1.0,.12,z+d2-1.05,-.3,.86):
        for j in range(3):
            for i in range(4-j): box((-.45+.30*i+.15*j,.10+.19*j,0),(.25,.17,.95),'gold' if (i+j)%4==2 else 'iron',.62+.1*sin(i*3+j*5),.05,.04*sin(i+j))
    solid(n,x+w2-1.0,z+d2-1.05,.62); sign(n,x+w/2+.15,z+d/2+.55)
    # the stonecutter's: blocks on a sledge, raw crystal, a tripod with a hanging stone, loose slabs by the open corner
    n='stonecutter'; x,z=P[n]['at']; w,d=P[n]['size']; w2,d2=w/2-.1,d/2-.1
    with kit.at(x,.42,z):
        for a,b in ((-w2,.9),(-w2,d2),(-.4,d2)): post(a,b)
        line((-w2,.9),(-w2,d2),PAL[n],1,False); line((-w2,d2),(-.4,d2),PAL[n],2)
    cutter_frame(x,z)
    with kit.at(x+1.05,.14,z-.25,.2,.86):
        for k in range(3): a=k*tau/3+.5; tube([(1.05*sin(a),0,1.05*cos(a)),(.08*sin(a),2.35,.08*cos(a))],'wood',.075,7,.55)
        ball((0,2.36,0),.14,'gold',.7,8,6); tube([(0,2.3,0),(0,1.25,0)],'trim',.035,5,.6); box((0,.92,0),(.72,.56,.60),'slab',.66,.06,.4); 
        for a in (.4,.4+pi/2): tube([(.38*sin(a),.62,.38*cos(a)),(.0,1.30,0),(-.38*sin(a),.62,-.38*cos(a))],'trim',.03,5,.7)
    solid(n,x+1.05,z-.25,.92)
    with kit.at(x-w2+1.25,.14,z+d2-1.35):
        for i,(a,b,s) in enumerate(((-.32,.1,.42),(.30,-.12,.48),(.05,.42,.30))): rock((a,.2,b),(s,s*.9,s),i+31,2,'crag',.6)
        for i in range(11):
            a=i*2.4; u=np.array([.36*sin(a)*(.4+.6*sin(i*1.3)**2),.36,.32*cos(a)*(.5+.5*cos(i)**2)]); D=np.array([.4*sin(a),1,.4*cos(a)]); D/=np.linalg.norm(D); L=.38+.34*abs(sin(i*2.7)); q=.09+.035*sin(i*5); e1=np.cross(D,[0,0,1.]); e1/=np.linalg.norm(e1); e2=np.cross(D,e1)
            V=[u+(e1*cos(t)+e2*sin(t))*q for t in np.arange(6)*tau/6]+[u+D*L*.72+(e1*cos(t)+e2*sin(t))*q for t in np.arange(6)*tau/6]+[u+D*L]; T=[(k,k+6,(k+1)%6) for k in range(6)]+[((k+1)%6,k+6,(k+1)%6+6) for k in range(6)]+[(k+6,12,(k+1)%6+6) for k in range(6)]; add(np.array(V),T,[.45]*6+[.7+.2*(k%2) for k in range(6)]+[1],'blossom' if i%3 else 'teal')
    solid(n,x-w2+1.25,z+d2-1.35,.72)
    for i,(a,b,q) in enumerate(((w2+.75,d2-1.0,.3),(w2+.55,d2-1.9,-.5))): box((x+a,.08,z+b),(.9-.2*i,.13,.7),'slab',.66,.04,q)
    sign(n,x-w/2-.35,z+d/2+.35)
    # the pavilion's: a ring of posts with flags, long timbers, rolls of cloth
    n='pavilion'; x,z=P[n]['at']; R=3.28
    with kit.at(x,.42,z):
        A=[pi*.16+k*(tau-.32*pi)/8 for k in range(9)]; Q=[(R*sin(a),R*cos(a)) for a in A]
        for k in (0,1,2,6,7,8): post(*Q[k],1.1,.85)
        for k in (0,1,6,7): line(Q[k],Q[k+1],PAL[n],k)
    pavilion_frame(x,z)
    with kit.at(x-1.35,.15,z+1.15,.45,.86):
        for i,(a,h,c) in enumerate(((-.36,.17,'blossom'),(0,.17,'teal'),(.36,.17,'gold'),(-.18,.47,'coral'),(.18,.47,'plaster'))):
            tube([(a,h,-.62),(a,h,.62)],c,.175,14,.56); tube([(a+.12*(1-t)*cos(t*14),h+.12*(1-t)*sin(t*14),.625) for t in np.linspace(0,.9,26)],'plaster',.012,3,.85)
            for e in (-.62,.62):
                with kit.at(a,h,e,0,1,pitch=pi/2 if e>0 else -pi/2): disc(0,.17,c,.72,14)
    solid(n,x-1.35,z+1.15,.62); sign(n,x+3.1,z+3.35); return p
