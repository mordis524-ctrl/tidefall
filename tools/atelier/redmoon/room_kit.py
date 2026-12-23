"""Shared parts for the rooms you walk into: 20 x 14 m, seen from the game camera like a doll house. North wall tall, sides sloping down to the
south, south wall knee high. Nodes: `floor`, `walls` (never casts a shadow: JSON noShadow), `body` (furniture)."""
import grand as g
from grand import *
D=math.radians
def side_h(z,H=6.4,low=.62):                                # how high the side walls stand at z: a soft S from the back to the front
    t=max(0,min(1,(z+5.2)/8.2));return H+(low-H)*(t*t*(3-2*t))
def side_wall(s,X,z0,z1,y0=0,mat='stone',tint=1.,H=6.4,step=1.0,skip=None,cap='trim',th=.5):
    """s=-1 west, 1 east. Inner face at x=s*X."""
    M=flat((s*X,0,0),-s*pi/2);n=round((z1-z0)/step);sc=SCALE[mat]
    for i in range(n):
        a,b=z0+(z1-z0)*i/n,z0+(z1-z0)*(i+1)/n;ha,hb=side_h(a,H),side_h(b,H);k=max(1,round((max(ha,hb)-y0)/1.1))
        for j in range(k):
            q=[(b*s,y0+(hb-y0)*j/k),(a*s,y0+(ha-y0)*j/k),(a*s,y0+(ha-y0)*(j+1)/k),(b*s,y0+(hb-y0)*(j+1)/k)]
            if skip and skip((a+b)/2,(q[0][1]+q[2][1])/2):continue
            q=q if q[0][0]<q[1][0] else [q[1],q[0],q[3],q[2]];add(mat,[M(*p) for p in q],[(p[0]/sc,-p[1]/sc) for p in q],tint)
        c=.98 if i%2 else 1.05;W=lambda z,h,o,dy:(s*(X+o),h+dy,z)
        for P in([W(a,ha,-.08,.0),W(b,hb,-.08,.0),W(b,hb,-.08,.22),W(a,ha,-.08,.22)],[W(a,ha,-.08,.22),W(b,hb,-.08,.22),W(b,hb,th,.22),W(a,ha,th,.22)],[W(a,ha,th,.22),W(b,hb,th,.22),W(b,0,th,-.6),W(a,0,th,-.6)]):
            P=[V(p) for p in P];nn=(P[1]-P[0]).cross(P[2]-P[1]);want=V((-s,0,0)) if P is None else None
            up=nn.y if abs(nn.y)>.3*nn.length else (nn.x*-s if P[0].x*s<X+.1 else nn.x*s);add(cap if P[2].y>.0 or True else mat,P if up>0 else P[::-1],None,c)
def low_wall(X,z,gap,y0=0,h=.62,mat='trim',th=.5):
    """The knee-high south wall with a gap (x0,x1) for the door."""
    x=-X-th
    while x<X+th-.05:
        w=min(1.15,X+th-x);c=x+w/2
        if not(gap and gap[0]-.3<c<gap[1]+.3):box((c,-.6,z+th/2),(w-.03,.6+h+rng.uniform(-.03,.03),th),'stone' if int((c+40)*2)%3 else mat,0,.07,tone(.06))
        x+=w
    if gap:
        for x in gap:box((x,-.6,z+th/2),(.62,.6+h+.55,.62),'trim',0,.07);lamp((x,h+.72,z+th/2),1.,1.,radius=5)
def north_wall(X,z,H,mat='stone',tint=1.,step=1.15,y0=0,cap=True):
    M=flat((0,0,z));grid(M,-X,y0,X,H,mat,step,tint)
    if cap:prism(M,rect(-X-.5,H,X+.5,H+.24),-.5,.1,'trim',.05);add('trim',[(-X-.5,H+.24,z-.0),(X+.5,H+.24,z),(X+.5,H+.24,z-.5),(-X-.5,H+.24,z-.5)],None)
    return M
def planks(x0,z0,x1,z1,y=0,step=1.1,tint=1.,hole=None,seg=60,rings=3):
    """Wooden floor, boards along x. hole=(cx,cz,r): a round opening."""
    uv=lambda p:(p[2]/1.9,p[0]/2.4)
    if not hole:
        nx,nz=round((x1-x0)/step),round((z1-z0)/step)
        for i in range(nx):
            for j in range(nz):
                a,b,c,d=x0+(x1-x0)*i/nx,x0+(x1-x0)*(i+1)/nx,z0+(z1-z0)*j/nz,z0+(z1-z0)*(j+1)/nz;P=[(a,y,d),(b,y,d),(b,y,c),(a,y,c)];add('wood',P,[uv(p) for p in P],mul(tint,rng.uniform(.95,1.05)))
        return
    cx,cz,r=hole
    def E(t,k):
        s_,c_=sin(t),cos(t);m=min((x1-cx if s_>0 else cx-x0)/max(1e-4,abs(s_)),(z1-cz if c_>0 else cz-z0)/max(1e-4,abs(c_)));q=r+(max(m,r+.02)-r)*k/rings;return (cx+q*s_,y,cz+q*c_)
    T=sorted([tau*i/seg for i in range(seg)]+[atan2(x-cx,z-cz)%tau for x in(x0,x1) for z in(z0,z1)])
    for a,b in zip(T,T[1:]+[T[0]+tau]):
        if b-a<1e-3:continue
        for k in range(rings):P=[E(a,k),E(a,k+1),E(b,k+1),E(b,k)];add('wood',P,[uv(p) for p in P],mul(tint,rng.uniform(.96,1.04)))
def disc(cx,cz,r,y,mat,uv,n=48,rings=6,tint=1.):
    """Round floor carrying a picture. uv(x,z) with x,z in -1..1."""
    for i in range(n):
        a,b=tau*i/n,tau*(i+1)/n
        for k in range(rings):
            p,q=k/rings,(k+1)/rings;P=[(p*sin(a),p*cos(a)),(q*sin(a),q*cos(a)),(q*sin(b),q*cos(b)),(p*sin(b),p*cos(b))]
            if k==0:P=P[1:] if False else [P[0],P[1],P[2]]
            add(mat,[(cx+r*u,y,cz+r*v) for u,v in P],[uv(u,v) for u,v in P],tint)
def ringband(cx,cz,r0,r1,y0,y1,n=40,mat='trim',a0=0,a1=tau,gap=.0025,bevel=.05):
    """A course of curved kerb stones."""
    lathe([(r1,y1-.03),(r0+bevel,y1-.03),(r0+.02,y1-.06),(r0+.02,y0)][::-1],mat,n,(cx,0,cz),a0,a1,.35) if a1-a0>6 else None
    for i in range(n):
        a,b=a0+(a1-a0)*i/n+gap,a0+(a1-a0)*(i+1)/n-gap;c=tone(.06);P=lambda r,t,y:(cx+r*sin(t),y,cz+r*cos(t));e=bevel
        for q,k in(([P(r0,b,y0),P(r0,a,y0),P(r0,a,y1-e),P(r0,b,y1-e)],.85),([P(r0,b,y1-e),P(r0,a,y1-e),P(r0+e,a,y1),P(r0+e,b,y1)],1.15),([P(r0+e,a,y1),P(r1,a,y1),P(r1,b,y1),P(r0+e,b,y1)],1.)):
            q=[V(x) for x in q];nn=(q[1]-q[0]).cross(q[2]-q[1]);o=V((cx,0,cz))-q[0];ok=nn.y>0 if k==1. else nn.dot(V((o.x,.3*nn.length if k>1 else 0,o.z)))>0;add(mat,q if ok else q[::-1],None,mul(c,k))
def nail(M,u,v,w=.0):sweep([(*M(u,v,w),.03),(*M(u,v+.05,w+.2),.03)],'iron',5,2.4,True);ball(tuple(M(u,v+.055,w+.21)),.05,'iron',6,3,2.6)
def barrel(x,z,y=0,r=.42,h=1.,tint=1.):
    lathe([(r*.82,0),(r*.97,h*.25),(r,h*.5),(r*.97,h*.75),(r*.82,h)],'wood',12,(x,y,z),tint=tint);lathe([(r*.8,h-.05),(.01,h-.04)],'wood',12,(x,y,z),tint=mul(tint,1.1))
    for q in(.2,.8):lathe([(r*.93,h*q-.04),(r*1.0,h*q),(r*.95,h*q+.04)],'iron',12,(x,y,z),tint=2.4)
def bowl(c,r=.16,tint=1.,fill=None):
    lathe([(r*.45,0),(r*.85,r*.35),(r,r*.75),(r*.88,r*.75),(r*.6,r*.4),(.01,r*.32)],'trim',9,c,tint=tint)
    if fill:lathe([(r*.86,r*.66),(.01,r*.68)],'trim',9,c,tint=fill)
STEEL=(.2,.27,.42);IRON=(.09,.1,.2)                      # cold metal: on `trim`, so it stays blue in warm light
DIG={1:[[(-.18,.3),(.04,.5),(.04,-.5)],[(-.2,-.5),(.26,-.5)]],2:[[(-.27,.25),(-.12,.47),(.14,.46),(.27,.24),(.12,-.05),(-.28,-.48),(.3,-.47)]],3:[[(-.26,.38),(0,.5),(.24,.32),(.16,.08),(-.03,.02),(.2,-.06),(.28,-.3),(.05,-.5),(-.27,-.38)]],
 4:[[(.1,.5),(-.3,-.14),(.32,-.14)],[(.12,.16),(.12,-.5)]],5:[[(.25,.48),(-.2,.48),(-.24,.06),(.06,.12),(.27,-.12),(.16,-.42),(-.08,-.5),(-.28,-.38)]],6:[[(.2,.48),(-.12,.28),(-.27,-.12),(-.12,-.45),(.12,-.48),(.27,-.22),(.1,.04),(-.14,-.0),(-.25,-.18)]],
 7:[[(-.28,.47),(.28,.47),(.08,.05),(-.06,-.5)]],8:[[(.0,.02),(-.21,.2),(-.12,.46),(.12,.46),(.21,.2),(.0,.02),(-.25,-.2),(-.14,-.48),(.14,-.48),(.25,-.2),(.0,.02)]],9:[[(.24,.24),(.05,.02),(-.2,.12),(-.24,.34),(-.06,.5),(.16,.46),(.24,.24),(.23,-.1),(.08,-.4),(-.16,-.5)]]}
SHARP=(1,4,7)
def digit(M,k,s,w,r,mat='trim',tint=1.3,n=4):
    for st in DIG[k]:
        P=[(a*s,b*s,w) for a,b in st];P=P if k in SHARP else curve(P,2);sweep([(*M(*p),r) for p in P],mat,n,tint)

def seep(P,w=.05,cell=SEA):
    """A thread of lit water running down a wall. P = points a little in front of it, top first."""
    P=[V(p) for p in P];n=len(P)
    for i,(a,b) in enumerate(zip(P,P[1:])):
        d=(b-a).normalized();o=V((-a.z,0,a.x));o=(o-d*o.dot(d)).normalized();w0,w1=w*(.35+.65*sin(pi*(i+.3)/n)),w*(.35+.65*sin(pi*(i+1.3)/n))
        q=[a-o*w0,a+o*w0,b+o*w1,b-o*w1];add('glow',q,[cell(.3,.62),cell(.7,.62),cell(.7,.5),cell(.3,.5)]);add('glow',q[::-1],[cell(.3,.5)]*4)

def flame(x,y,z,h,w=None,lean=0.,yaw=0.):
    """A tongue of fire: a curling leaf of light, wide low down, bright at the foot."""
    w=w or h*.34;c,s_=cos(yaw),sin(yaw);n=6;f=lambda t,q:(x+(q*w*sin(pi*min(1,t*.86+.14))**.8*(1-t*.55)+(lean+.16*h)*t*t*sin(t*3+yaw))*c,y+h*t,z+(q*w*sin(pi*min(1,t*.86+.14))**.8*(1-t*.55)+(lean+.16*h)*t*t*sin(t*3+yaw))*s_+.04*t)
    for i in range(n):
        a,b=i/n,(i+1)/n;q=[f(a,-1),f(a,1),f(b,1),f(b,-1)] if i<n-1 else [f(a,-1),f(a,1),f(b,0)];add('glow',q,[GLASS(.12,.75-.7*a),GLASS(.88,.75-.7*a),GLASS(.88,.75-.7*b),GLASS(.12,.75-.7*b)][:len(q)])
