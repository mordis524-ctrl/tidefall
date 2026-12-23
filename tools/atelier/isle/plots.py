"""Prepared ground for three buildings, and the ring kept free for a tree. pegs() = ropes, signs and stacked material that go when the building stands."""
from land import *
from kit import *
import kit
P=PLAN['plots']; SOL={'forge':[],'stonecutter':[],'pavilion':[]}; PAL={'forge':'coral','stonecutter':'teal','pavilion':'blossom'}
def floor(name):
    x,z=P[name]['at']; w,d=P[name]['size']; r=np.random.default_rng(len(name)); y=.0
    with kit.at(x,y,z):
        n=9; m=7
        for i in range(n):
            for j in range(m):
                a,b=w-.7,d-.7; px,pz=-a/2+a*(i+.5)/n+(j%2-.5)*a/n*.5,-b/2+b*(j+.5)/m
                if abs(px)>a/2: continue
                box((px,.055+.02*r.random(),pz),(a/n-.05,.12,b/m-.05),'slab',.56+.30*(r.random()-.5),.045,.02*(r.random()-.5))
        for s in (-1,1):   # a border of rounded stones, a step in front
            for k in range(11): box((-w/2+w*(k+.5)/11,.10,s*(d/2-.12)),(w/11-.03,.30+.05*r.random(),.40),'crag' if (k*7+s)%5<2 else 'slab',.58+.16*(r.random()-.5),.09,.05*(r.random()-.5))
            for k in range(9): box((s*(w/2-.12),.10,-d/2+d*(k+.5)/9),(.40,.30+.05*r.random(),d/9-.03),'crag' if (k*7+s)%5<2 else 'slab',.58+.16*(r.random()-.5),.09,.05*(r.random()-.5))
        for sx in (-1,1):
            for sz in (-1,1): box((sx*(w/2-.1),.16,sz*(d/2-.1)),(.62,.44,.62),'slab',.66,.1); box((sx*(w/2-.1),.40,sz*(d/2-.1)),(.40,.08,.40),'gold',.7,.03)
def build():
    p=start('plots')
    for k in P: floor(k)
    x,z=PLAN['wish']['at']; R=PLAN['wish']['r']; r=np.random.default_rng(4)
    with kit.at(x,0,z):
        n=22
        for i in range(n):
            a=(i+.5)*tau/n; s=.30+.09*r.random(); rock((R*sin(a),.06,R*cos(a)),(s*1.15,s*.85,s*.9),60+i,2,'crag' if i%3 else 'slab',.60,yaw=a)
        A=np.linspace(0,tau,72,endpoint=False); g=np.array([[(q*sin(a),.03+.20*(1-(q/R)**2)+.02*sin(a*7+q*4),q*cos(a)) for a in A] for q in np.r_[.02,np.linspace(.2,2.6,14)]])
        nn=fbm(g.reshape(-1,3)*4,3).reshape(g.shape[:2]); g[:,:,1]+=.10*(nn-.5); grid(g,.40+.75*(nn-.5),'soil',True,True,flip=True)
        for i in range(46): a=i*tau/46+.1*r.random(); q=R-.42-.22*r.random(); leaves((q*sin(a),.13,q*cos(a)),.17,14,['ivy','ivy','blossom','gold','ivy','plaster'][i%6],70+i,.09,.6,(1,.8,1))
    return p
def emblem(name):
    lathe([(-.05,.50,.35),(0,.54,.6),(.05,.50,.8)],'gold',26)   # lies in xz, turned up by the caller
    disc(.052,.45,PAL[name],.42,26)
    if name=='forge':
        for c,d in (((0,.10,-.10),(.52,.09,.17)),((0,.10,.05),(.20,.09,.16)),((0,.10,.17),(.40,.09,.10))): box(c,d,'plaster',.8,.03)
        add(np.array([(-.26,.145,-.18),(-.26,.145,-.03),(-.42,.12,-.14)]),[(0,2,1)],.85,'plaster')
    elif name=='stonecutter':
        g=[(-.28,-.08),(-.15,-.24),(.15,-.24),(.28,-.08),(0,.28)]; V=np.array([(a,.07,b) for a,b in g]+[(-.10,.17,-.09),(.10,.17,-.09),(0,.15,.02)]); add(V,[(0,5,1),(1,5,6),(1,6,2),(2,6,3),(0,4,7),(0,7,5),(5,7,6),(6,7,3),(7,4,3)],[.75,.95,.7,.6,.6,1,.9,.8],'blossom')
    else:
        V=[]; 
        for k in range(10): a=k*tau/10; q=.34 if k%2==0 else .145; V.append((q*sin(a),.07,-q*cos(a)))
        add(np.array(V+[(0,.17,0)]),[(10,(k+1)%10,k) for k in range(10)],[.75 if k%2==0 else .55 for k in range(10)]+[1],'gold')
def pegs():
    p=start('pegs'); r=np.random.default_rng(9)
    for name in P:
        x,z=P[name]['at']; w,d=P[name]['size']; w2,d2=w/2-.1,d/2-.1; pal=PAL[name]; S=SOL[name]
        with kit.at(x,.42,z):
            C=[(-w2,-d2),(w2,-d2),(w2,d2),(-w2,d2)]
            for a,b in C: tube([(a,0,b),(a,1.15,b)],'wood',.07,7,.55); ball((a,1.22,b),.12,'gold',.8,9,6)
            for k in range(4):
                (a,b),(c,e)=C[k],C[(k+1)%4]
                segs=[((a,b),(c,e))] if k!=2 else [((a,b),(1.15,b)),((-1.15,e),(c,e))]    # the front stays open in the middle
                for (a,b),(c,e) in segs:
                    if k==2:
                        q=a if abs(a)<2 else c; tube([(q,-.4,b),(q,.95,b)],'wood',.06,6,.55); ball((q,1.0,b),.09,'gold',.8,8,5)
                    n=max(3,int(hypot(c-a,e-b)/.42)); sag=lambda u:1.0-.26*sin(u*pi)*min(1,hypot(c-a,e-b)/3)
                    tube([(a+(c-a)*u,sag(u),b+(e-b)*u) for u in np.linspace(0,1,14)],'trim',.028,5,.66)
                    for i in range(n):
                        u=(i+.5)/n; X,Y,Z=a+(c-a)*u,sag(u)-.01,b+(e-b)*u; dx,dz=(c-a)/hypot(c-a,e-b)*.14,(e-b)/hypot(c-a,e-b)*.14; o=.10*sin(i*2.1+k)
                        dx*=1.35; dz*=1.35; V=[(X-dx,Y,Z-dz),(X+dx,Y,Z+dz),(X-dz*o*3,Y-.46,Z+.13+dx*o)]; q=['plaster',pal,'gold'][i%3]; add(np.array(V),[(0,2,1)],[.6,.75,.85],q); add(np.array(V)-[0,0,.012],[(0,1,2)],[.5,.6,.7],q)
        # the sign stands in front, tilted up to the camera
        sx=x+(w/2+.15); sz=z+d/2+.55
        with kit.at(sx,0,sz):
            for s in (-1,1): tube([(s*.42,-.1,.0),(s*.36,1.25,-.10)],'wood',.065,6,.55)
            tube([(0,-.1,-.75),(0,1.1,-.1)],'wood',.055,6,.5); box((0,.34,-.02),(1.0,.10,.09),'wood',.6,.02)
            with kit.at(0,1.18,.06,0,1,pitch=.95): emblem(name)
            leaves((-.5,.08,.05),.22,26,'ivy',500,.10,.5); leaves((.48,.08,.1),.18,22,'blossom',501,.09,.6)
        S.append([round(sx,2),round(sz-.15,2),.5,0])
        # stacked material at the back corner
        with kit.at(x-w/2+1.35,.14,z-d/2+1.15,.25):
            for j in range(4):
                for i in range(4-j//2): box((0,.12+.17*j,-.42+.28*i+.05*j),(1.9-.08*j+.1*sin(i+j),.15,.25),'wood',.55+.13*sin(i*3+j*2),.03,.04*sin(i*2+j))
            for q in (-.6,.6): tube([(q,.0,-.62),(q,.74,-.55),(q,.76,.35),(q,.0,.5)],'trim',.03,5,.6)
        S.append([round(x-w/2+1.35,2),round(z-d/2+1.15,2),.85,0])
        with kit.at(x+w/2-1.2,.14,z-d/2+1.0,-.3):
            if name=='forge':      # iron bars and a few of gold
                for j in range(3):
                    for i in range(4-j): box((-.45+.30*i+.15*j,.10+.19*j,0),(.25,.17,.95),'gold' if (i+j)%4==2 else 'iron',.62+.1*sin(i*3+j*5),.05,.04*sin(i+j))
            elif name=='stonecutter':   # rough stone with crystals in it
                for i,(a,b,s) in enumerate(((-.32,.1,.42),(.30,-.12,.48),(.05,.42,.30))): rock((a,.2,b),(s,s*.9,s),i+31,2,'crag',.6)
                for i in range(9):
                    a=i*2.4; u=np.array([.34*sin(a)*(.4+.6*sin(i*1.3)**2),.38,.30*cos(a)*(.5+.5*cos(i)**2)]); D=np.array([.35*sin(a),1,.35*cos(a)]); D/=np.linalg.norm(D); L=.34+.24*abs(sin(i*2.7)); q=.085+.03*sin(i*5); e1=np.cross(D,[0,0,1.]); e1/=np.linalg.norm(e1); e2=np.cross(D,e1)
                    V=[u+(e1*cos(t)+e2*sin(t))*q for t in np.arange(6)*tau/6]+[u+D*L*.72+(e1*cos(t)+e2*sin(t))*q for t in np.arange(6)*tau/6]+[u+D*L]; T=[(k,k+6,(k+1)%6) for k in range(6)]+[((k+1)%6,k+6,(k+1)%6+6) for k in range(6)]+[(k+6,12,(k+1)%6+6) for k in range(6)]; add(np.array(V),T,[.45]*6+[.7+.2*(k%2) for k in range(6)]+[1],'blossom' if i%3 else 'teal')
            else:                  # rolls of cloth
                for i,(a,h,c) in enumerate(((-.36,.17,'blossom'),(0,.17,'teal'),(.36,.17,'gold'),(-.18,.47,'coral'),(.18,.47,'plaster'))):
                    tube([(a,h,-.62),(a,h,.62)],c,.175,12,.56); tube([(a+.12*(1-t)*cos(t*14),h+.12*(1-t)*sin(t*14),.625) for t in np.linspace(0,.9,26)],'plaster',.012,3,.85); disc(0,.17,c,.7,12) if 0 else None
                    for e in (-.62,.62):
                        with kit.at(a,h,e,0,1,pitch=pi/2 if e>0 else -pi/2): disc(0,.17,c,.72,12)
        S.append([round(x+w/2-1.2,2),round(z-d/2+1.0,2),.72,0])
    return p
