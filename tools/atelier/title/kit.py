"""Title screen model kit: numpy shapes with a painted value per corner (no Blender needed here, bake.py does the light).
Game orientation: x right, y up, z towards the viewer. Every shape appends to the current Piece.
A value 0..1 picks a place on a six stop ramp (dark, saturated shade -> warm light), like tools/atelier/paint.py."""
import numpy as np
from math import sin,cos,pi,tau,sqrt,atan2,hypot
from contextlib import contextmanager

RAMPS={
 'keep':'2a1842 4a2f6a 7d5688 ae7f98 dcaa9c ffe0bd',      # rose stone of the castle
 'trim':'3b2150 6d4376 a9749a dca79f f8d3ac fff2d6',      # its paler corner stones
 'cliff':'1b1244 33246b 584394 8767b5 bf90c4 f7c9cb',     # sea cliffs
 'plaster':'574a86 8a7cb0 c3b2cd e9d6d2 fdeedd fffaf0',   # lighthouse white
 'coral':'4b1140 8c1f4f cf3a4e f0604f ff946c ffd2a0',     # lighthouse red
 'teal':'0d1c48 123f77 0d6f9c 12a7b4 5be4d2 e6ffe0',
 'rose':'35143c 741855 b32160 ee4370 ff9184 ffe6b6',
 'gold':'481932 8a3436 c4682a eb9a34 ffcf5c fff0b8',
 'iron':'120f30 1f1a46 332d68 52509a 8587c9 c6cdf2',
 'wood':'30132f 5e2036 8d3730 c06037 e69852 ffd689',
 'grass':'0b2540 0f4553 157262 3da56a 93d568 f6f29c',
 'ivy':'0a2140 0e4350 14735c 3f9f58 86c860 e8ee98',
 'blossom':'4e0f4c 962061 e43b85 ff77b2 ffb9d4 fff1e4',
 'path':'392656 634a80 9a7a9e c9a5ac eecdb4 fff0d2',
 'warm':'ff7a1e ff9a34 ffb24a ffc968 ffe09a fff4d0',      # lit glass
 'tide':'0fa8d8 25c6e8 56e0f2 8af0f6 c0fbfb f4ffff',      # the castle's glowing round window
}
PAL=list(RAMPS)
def lin(c): c=np.asarray(c,float); return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def srgb(c): c=np.clip(c,0,None); return np.where(c<=.0031308,c*12.92,1.055*c**(1/2.4)-.055)
TABLE=np.array([[lin(np.array(list(bytes.fromhex(s)))/255) for s in RAMPS[k].split()] for k in PAL])
def ramp(pal,v):
    v=np.clip(v,0,1)*5; i=np.minimum(v.astype(int),4); f=(v-i)[:,None]
    return TABLE[pal,i]*(1-f)+TABLE[pal,i+1]*f

# ---- noise (value noise on a hashed lattice)
def _h(i,j,k): 
    n=(i*374761393+j*668265263+k*1274126177)&0xffffffff; n=((n^(n>>13))*1274126177)&0xffffffff
    return ((n^(n>>16))&0xffff)/65535.
def noise(p):
    p=np.asarray(p,float); i=np.floor(p).astype(np.int64); f=p-i; f=f*f*(3-2*f); r=0
    for a in (0,1):
        for b in (0,1):
            for c in (0,1):
                w=(f[:,0] if a else 1-f[:,0])*(f[:,1] if b else 1-f[:,1])*(f[:,2] if c else 1-f[:,2])
                r=r+w*_h(i[:,0]+a,i[:,1]+b,i[:,2]+c)
    return r
def fbm(p,o=3): 
    p=np.asarray(p,float); return sum(noise(p*2.03**k+17.3*k)*.5**k for k in range(o))/sum(.5**k for k in range(o))

# ---- the piece being built
class Piece:
    def __init__(s,name): s.name=name; s.c=[]; s.lights=[]; s.proxies=[]; s.places={}
cur=None; stack=[np.eye(4)]
def start(name):
    global cur; cur=Piece(name); return cur
def mat(x=0,y=0,z=0,yaw=0,s=1,pitch=0,roll=0):
    sx,sy,sz=(s,s,s) if np.isscalar(s) else s
    cy,sy_=cos(yaw),sin(yaw); R=np.array([[cy,0,sy_],[0,1,0],[-sy_,0,cy]])
    cp,sp=cos(pitch),sin(pitch); R=R@np.array([[1,0,0],[0,cp,-sp],[0,sp,cp]])
    cr,sr=cos(roll),sin(roll); R=R@np.array([[cr,-sr,0],[sr,cr,0],[0,0,1]])
    M=np.eye(4); M[:3,:3]=R@np.diag([sx,sy,sz]); M[:3,3]=x,y,z; return M
@contextmanager
def at(*a,**k):
    stack.append(stack[-1]@mat(*a,**k))
    try: yield
    finally: stack.pop()
def world(p): return (stack[-1]@np.append(np.asarray(p,float),1))[:3]

def add(V,F,val,pal,smooth=False,glow=0):
    """V n x 3, F m x 3, val one per vertex, pal a ramp name. glow 0..1 = shines by itself (goes to vertex alpha)."""
    V=np.asarray(V,float); F=np.asarray(F,int); val=np.broadcast_to(np.asarray(val,float),(len(V),)).copy()
    V=V@stack[-1][:3,:3].T+stack[-1][:3,3]
    if np.linalg.det(stack[-1][:3,:3])<0: F=F[:,::-1]
    if not smooth: V=V[F].reshape(-1,3); val=val[F].reshape(-1); F=np.arange(len(V)).reshape(-1,3)
    cur.c.append((V,F,val,np.full(len(V),PAL.index(pal)),np.full(len(V),float(glow)),np.full(len(V),bool(smooth))))
def light(p,rgb,power,r=.15): cur.lights.append((world(p),rgb,power*np.linalg.norm(stack[-1][:3,0])**2,r))

def grid(P,val,pal,wrap=False,smooth=True,glow=0,flip=False):
    """P rows x cols x 3."""
    P=np.asarray(P,float); r,c=P.shape[:2]; I=np.arange(r*c).reshape(r,c)
    J=np.concatenate([I,I[:,:1]],1) if wrap else I
    a,b,d,e=J[:-1,:-1].ravel(),J[:-1,1:].ravel(),J[1:,1:].ravel(),J[1:,:-1].ravel()
    F=np.concatenate([np.stack([a,b,d],1),np.stack([a,d,e],1)])
    if flip: F=F[:,::-1]
    add(P.reshape(-1,3),F,np.broadcast_to(val,(r,c)).ravel(),pal,smooth,glow)

def lathe(prof,pal,n=20,smooth=True,wob=0,seed=0,glow=0,arc=None):
    """prof rows: (y, radius, value)."""
    A=np.linspace(0,tau,n,endpoint=False) if arc is None else np.linspace(*arc,n)
    pr=np.array(prof,float); P=np.zeros((len(pr),len(A),3)); 
    R=pr[:,1:2]*(1+wob*np.sin(A*3+seed)[None])
    P[:,:,0]=R*np.sin(A); P[:,:,1]=pr[:,:1]; P[:,:,2]=R*np.cos(A)
    grid(P,pr[:,2:3]+.05*np.cos(A+.8)[None],pal,arc is None,smooth,glow)

def disc(y,r,pal,v,n=20,up=True,glow=0):
    A=np.linspace(0,tau,n,endpoint=False); V=np.vstack([[0,y,0],np.stack([r*np.sin(A),0*A+y,r*np.cos(A)],1)])
    F=[(0,i+1,(i+1)%n+1) if up else (0,(i+1)%n+1,i+1) for i in range(n)]
    add(V,F,v,pal,False,glow)

def box(c,d,pal,v=.55,bev=.12,yaw=0,pitch=0,roll=0,taper=1,jit=0,seed=0,glow=0):
    """Chamfered block: lighter worn edges, darker underside."""
    x,y,z=[k/2 for k in d]; b=min(bev,x*.6,y*.6,z*.6); V=[];val=[]
    S=[(-1,-1),(1,-1),(1,1),(-1,1)]
    def ring(h,inx,o,vv):
        k=1 if h<0 else taper
        for sx,sz in S:   # two corner points per vertical edge: keeps the chamfer on the sides
            V.append((sx*(x*k-b-inx),h,sz*(z*k-inx))); V.append((sx*(x*k-inx),h,sz*(z*k-b-inx))); val.extend([vv+o]*2)
    # order the 8 points round the ring
    V2=[];vv2=[]
    def ring8(h,ins,vv):
        k=1 if h<0 else taper; X=max(x*k-ins,1e-3); Z=max(z*k-ins,1e-3); q=max(b-ins,0) if ins<b else 0
        for a,(px,pz) in enumerate([(-X+q,Z),(X-q,Z),(X,Z-q),(X,-Z+q),(X-q,-Z),(-X+q,-Z),(-X,-Z+q),(-X,Z-q)]):
            V2.append((px,h,pz)); vv2.append(vv)
    ring8(-y,b,v-.3); ring8(-y+b,0,v-.12); ring8(y-b,0,v+.06); ring8(y,b,v+.27)
    V=np.array(V2,float); vv2=np.array(vv2)
    if jit: V+= (np.random.default_rng(seed).random(V.shape)-.5)*jit
    F=[]
    for r in range(3):
        for i in range(8):
            a=r*8+i; b_=r*8+(i+1)%8; F+= [(a,b_,b_+8),(a,b_+8,a+8)]
    for o,fl in ((0,1),(24,0)):
        for i in range(1,7): t=(o,o+i,o+i+1); F.append(t[::-1] if fl else t)
    M=mat(*c,yaw=yaw,pitch=pitch,roll=roll); V=V@M[:3,:3].T+M[:3,3]
    add(V,F,vv2,pal,False,glow)

def tube(pts,pal,r,n=7,v=.55,r2=None,smooth=True,glow=0):
    P=np.array(pts,float); m=len(P); R=np.linspace(r,r if r2 is None else r2,m) if np.isscalar(r) else np.array(r)
    out=np.zeros((m,n,3)); last=np.array([0,0,1.]); vv=np.zeros((m,n))
    for i in range(m):
        d=P[min(i+1,m-1)]-P[max(i-1,0)]; d/=np.linalg.norm(d)+1e-9
        if abs(d@last)>.98: last=np.array([1.,0,0]) if abs(d[0])<.9 else np.array([0,1.,0])
        u=np.cross(last,d); u/=np.linalg.norm(u); w=np.cross(d,u); last=w
        A=np.arange(n)*tau/n; nn=np.outer(np.cos(A),u)+np.outer(np.sin(A),w); out[i]=P[i]+R[i]*nn; vv[i]=v+.2*nn[:,1]
    grid(out,vv,pal,True,smooth,glow)

def ball(c,r,pal,v=.55,n=12,m=8,glow=0):
    rx,ry,rz=(r,r,r) if np.isscalar(r) else r; b=np.linspace(-pi/2,pi/2,m+1)[:,None]; A=(np.arange(n)*tau/n)[None]
    P=np.stack([c[0]+rx*np.sin(A)*np.cos(b),c[1]+ry*np.sin(b)*np.ones_like(A),c[2]+rz*np.cos(A)*np.cos(b)],-1)
    grid(P,v+.25*np.sin(b),pal,True,True,glow)

# ---- stone work
def drum(prof,pal,course,n,seed=0,depth=.07,v=.5,mortar=-.3,trim=None,a0=0,a1=tau,vfun=None):
    """A round wall of separate chamfered stones. prof(h) -> radius for h in [0,H]; prof=(H,fn)."""
    H,fn=prof; rng=np.random.default_rng(seed); rows=max(1,round(H/course)); ch=H/rows; full=abs(a1-a0-tau)<1e-6
    k=n if full else max(1,round(n*(a1-a0)/tau))
    lathe([(h,fn(h)-depth*.6,v+mortar) for h in np.linspace(0,H,rows+1)],pal,max(12,n//1),True)
    V=[];F=[];vals=[]
    for j in range(rows):
        cuts=np.sort((np.arange(k)+ (j%2)*.5+(rng.random(k)-.5)*.34)/k)
        for i in range(k):
            s=cuts[i]; e=cuts[(i+1)%k]+(1 if i==k-1 else 0)
            A0,A1=a0+(a1-a0)*s,a0+(a1-a0)*e
            if not full and i==k-1: continue
            o=depth*(rng.random()*.9); g=.035*course+.01; gy=ch*.05
            y0,y1=j*ch+gy,(j+1)*ch-gy; r0,r1=fn(y0),fn(y1); rm=(r0+r1)/2; gA=g/rm; c=min(ch*.2,.12*(A1-A0)*rm+.02); cA=c/rm
            vv=v+(rng.random()-.5)*.2+(vfun(j/rows,(A0+A1)/2) if vfun else 0); b=len(V)
            am=(A0+A1)/2
            def P(a,y,r): return (r*sin(a),y,r*cos(a))
            back=-depth*.6
            V+=[P(A0+gA,y0,r0+back),P(A1-gA,y0,r0+back),P(A1-gA,y1,r1+back),P(A0+gA,y1,r1+back)]
            V+=[P(A0+gA+cA,y0+c,r0+o),P(am,y0+c,r0+o),P(A1-gA-cA,y0+c,r0+o),P(A1-gA-cA,y1-c,r1+o),P(am,y1-c,r1+o),P(A0+gA+cA,y1-c,r1+o)]
            vals+=[vv-.22,vv-.22,vv+.02,vv+.02, vv-.04,vv-.03,vv-.04, vv+.09,vv+.1,vv+.09]
            q=[(0,1,6),(0,6,5),(0,5,4),(1,2,7),(1,7,6),(2,3,9),(2,9,8),(2,8,7),(3,0,4),(3,4,9),(4,5,8),(4,8,9),(5,6,7),(5,7,8)]
            F+=[(b+x,b+y,b+z) for x,y,z in q]
    add(V,F,vals,pal,False)

def flatwall(L,H,pal,course,wid,seed=0,depth=.07,v=.5,mortar=-.3,hole=None):
    """Stones on a wall face looking to +z, from (-L/2,0) to (L/2,H). hole(x,y) True = leave open."""
    rng=np.random.default_rng(seed); rows=max(1,round(H/course)); ch=H/rows; V=[];F=[];vals=[]
    nx=max(2,int(L/1)); ny=max(2,int(H/1)); X,Y=np.meshgrid(np.linspace(-L/2,L/2,nx),np.linspace(0,H,ny))
    if not hole: grid(np.stack([X,Y,0*X-depth*.4],-1),v+mortar,pal)
    for j in range(rows):
        k=max(1,round(L/wid)); cuts=np.clip((np.arange(k+1)+(j%2)*.5-.25*(j%2>0)+(rng.random(k+1)-.5)*.3)/k,0,1); cuts[0]=0;cuts[-1]=1
        for i in range(k):
            x0,x1=-L/2+L*cuts[i]+.02,-L/2+L*cuts[i+1]-.02
            if x1-x0<.05: continue
            y0,y1=j*ch+ch*.05,(j+1)*ch-ch*.05
            if hole and hole((x0+x1)/2,(y0+y1)/2): continue
            c=min(ch*.2,(x1-x0)*.2); o=depth*rng.random()*.9; vv=v+(rng.random()-.5)*.2; b=len(V)
            V+=[(x0,y0,-depth*.6),(x1,y0,-depth*.6),(x1,y1,-depth*.6),(x0,y1,-depth*.6),(x0+c,y0+c,o),(x1-c,y0+c,o),(x1-c,y1-c,o),(x0+c,y1-c,o)]
            vals+=[vv-.22]*2+[vv]*2+[vv-.04]*2+[vv+.1]*2
            F+=[(b+x,b+y,b+z) for x,y,z in [(0,1,5),(0,5,4),(1,2,6),(1,6,5),(2,3,7),(2,7,6),(3,0,4),(3,4,7),(4,5,6),(4,6,7)]]
    if V: add(V,F,vals,pal,False)

def tiles_cone(r,h,pal,rows,n,flare=.22,bell=.28,seed=0,v=.52,tip=.05,sx=1,sz=1):
    """Pointed roof of overlapping rounded tiles; bell > 0 = sides curve in like a witch's hat."""
    rng=np.random.default_rng(seed)
    def prof(t):   # t 0 eave .. 1 tip
        return r*((1-t)**(1+bell*1.6)*(1-tip)+tip+flare*max(0,.16-t)*.9*(1)),h*t
    lathe([(prof(t)[1]-.03*h/rows,prof(t)[0]*.97,v-.3) for t in np.linspace(0,1,rows+1)],pal,max(10,n))
    disc(0,r*1.0,pal,v-.38,max(10,n),False)
    V=[];F=[];vals=[]
    for j in range(rows):
        t0,t1=j/rows,min(1,(j+1.25)/rows); k=max(6,round(n*(1-.62*t0)))
        for i in range(k):
            a=(i+(j%2)*.5+(rng.random()-.5)*.12)*tau/k; w=tau/k*.5*.96; vv=v+(rng.random()-.5)*.24+.1*t0; b=len(V)
            (r0,y0),(r1,y1)=prof(t0),prof(t1); lift=.05*r+.02; drop=h/rows*.16*(.8+.5*rng.random())
            def P(a,y,R): return (R*sin(a)*sx,y,R*cos(a)*sz)
            V+=[P(a-w,y1,r1+.005),P(a+w,y1,r1+.005),P(a+w,y0,r0+lift*.55),P(a+w*.5,y0-drop,r0+lift),P(a-w*.5,y0-drop,r0+lift),P(a-w,y0,r0+lift*.55),
                P(a+w,y0-.02,r0),P(a+w*.5,y0-drop-.02,r0+lift*.3),P(a-w*.5,y0-drop-.02,r0+lift*.3),P(a-w,y0-.02,r0)]
            vals+=[vv-.22,vv-.22,vv+.06,vv+.22,vv+.22,vv+.06]+[vv-.25]*4
            F+=[(b+x,b+y,b+z) for x,y,z in [(0,2,1),(0,5,2),(5,4,2),(4,3,2),(2,3,7),(2,7,6),(3,4,8),(3,8,7),(4,5,9),(4,9,8)]]
    add(V,F,vals,pal,False)

def tiles_plane(A,B,C,D,pal,rows,n,seed=0,v=.52,lift=.1):
    """Tiled roof plane: A,B along the eave (left to right seen from outside), D,C along the ridge."""
    A,B,C,D=[np.array(p,float) for p in (A,B,C,D)]; rng=np.random.default_rng(seed); N=np.cross(B-A,D-A)
    if N[1]<0: A,B,C,D=B,A,D,C; N=-N      # a roof always looks up
    N/=np.linalg.norm(N)
    X,Y=np.meshgrid(np.linspace(0,1,n//2+2),np.linspace(0,1,rows+1)); P=lambda x,y:(A*(1-x)+B*x)*(1-y)+(D*(1-x)+C*x)*y
    G=np.array([[P(x,y)-N*.03 for x in X[0]] for y in Y[:,0]]); grid(G,v-.3,pal)
    V=[];F=[];vals=[]
    for j in range(rows):
        for i in range(n+(j%2)):
            x0=max(0,(i-(j%2)*.5)/n+.01/n); x1=min(1,(i+1-(j%2)*.5)/n-.01/n); vv=v+(rng.random()-.5)*.24; b=len(V)
            y0=j/rows; y1=min(1,(j+1.2)/rows); dr=.16/rows*(.8+.5*rng.random()); m=(x1-x0)*.25
            V+=[P(x0,y1)+N*.01,P(x1,y1)+N*.01,P(x1,y0)+N*lift*.6,P(x1-m,y0-dr)+N*lift,P(x0+m,y0-dr)+N*lift,P(x0,y0)+N*lift*.6,
                P(x1,y0),P(x1-m,y0-dr)+N*lift*.2,P(x0+m,y0-dr)+N*lift*.2,P(x0,y0)]
            vals+=[vv-.2,vv-.2,vv+.06,vv+.2,vv+.2,vv+.06]+[vv-.25]*4
            F+=[(b+x,b+y,b+z) for x,y,z in [(0,2,1),(0,5,2),(5,4,2),(4,3,2),(2,3,7),(2,7,6),(3,4,8),(3,8,7),(4,5,9),(4,9,8)]]
    add(V,F,vals,pal,False)

def arch_pts(w,h,n=8,point=.0):
    """Outline of a round (or pointed) arch window, bottom left -> over the top -> bottom right."""
    s=h-w/2*(1+point); p=[(-w/2,0),(-w/2,s*.5),(-w/2,s)]
    for i in range(1,n): a=pi-pi*i/n; p.append((w/2*cos(a),s+w/2*sin(a)*(1+point*sin(a)**4)))
    return np.array(p+[(w/2,s),(w/2,s*.5),(w/2,0)])
def window(w,h,frame='trim',pane='warm',fw=.12,dep=.14,glow=1,bars=True,point=.2,sill=True,v=.6,lit=0,iron='iron'):
    """A lit arched window in the wall plane z=0 looking to +z, its foot at the origin."""
    p=arch_pts(w,h,8,point); q=arch_pts(w+fw*2,h+fw,8,point); q[:,1]-=0; m=len(p)
    V=np.vstack([[0,h*.45,.02],np.c_[p,np.full(m,.02)]]); r=np.hypot(V[:,0]/w,(V[:,1]-h*.4)/h)
    add(V,[(0,i+2,i+1) for i in range(m-1)]+[(0,1,m)],.86-1.1*r,pane,False,glow)
    P=np.array([np.c_[p,np.full(m,.02)],np.c_[p,np.full(m,dep)],np.c_[(p*.4+q*.6),np.full(m,dep*1.12)],np.c_[q,np.full(m,dep*.75)],np.c_[q,np.full(m,-.05)]])
    grid(P,np.array([[v-.3],[v+.1],[v+.25],[v+.05],[v-.25]])+.06*np.sin(np.arange(m)*2.4)[None],frame,False,False)
    if bars:
        t=w*.045+.008
        box((0,h*.48,.05),(t,h*.94,.05),iron,.4,.01); 
        for y in (.33,.64): box((0,h*y,.05),(w*.98,t,.05),iron,.4,.01)
    if sill: box((0,-.05,dep*.7),(w+fw*3,.12,dep*1.8),frame,v+.05,.03)
    if lit: light((0,h*.5,.5*w+.25),(1,.55,.2),lit,w*.4)

@contextmanager
def onwall(r,a,y,tilt=0):
    """Stand on the outside of a round wall: origin on the wall, +z outwards."""
    with at(r*sin(a),y,r*cos(a),a,pitch=tilt): yield

# ---- rock
def ico(sub):
    t=(1+5**.5)/2; V=[(-1,t,0),(1,t,0),(-1,-t,0),(1,-t,0),(0,-1,t),(0,1,t),(0,-1,-t),(0,1,-t),(t,0,-1),(t,0,1),(-t,0,-1),(-t,0,1)]
    F=[(0,11,5),(0,5,1),(0,1,7),(0,7,10),(0,10,11),(1,5,9),(5,11,4),(11,10,2),(10,7,6),(7,1,8),(3,9,4),(3,4,2),(3,2,6),(3,6,8),(3,8,9),(4,9,5),(2,4,11),(6,2,10),(8,6,7),(9,8,1)]
    V=[np.array(v)/np.linalg.norm(v) for v in V]
    for _ in range(sub):
        M={};G=[]
        def mid(a,b):
            k=(min(a,b),max(a,b))
            if k not in M: m=V[a]+V[b]; V.append(m/np.linalg.norm(m)); M[k]=len(V)-1
            return M[k]
        for a,b,c in F: x,y,z=mid(a,b),mid(b,c),mid(c,a); G+=[(a,x,z),(b,y,x),(c,z,y),(x,y,z)]
        F=G
    return np.array(V),np.array(F)
_I={}
def rock(c,d,seed,sub=3,pal='cliff',v=.48,planes=20,soft=30,yaw=0,flat=1):
    """A chunky carved stone: a ball cut by random planes, with worn light edges and thin ledges. d = half sizes."""
    if sub not in _I:_I[sub]=ico(sub)
    D,F=_I[sub]; rng=np.random.default_rng(seed); N=rng.normal(size=(planes,3)); N[:,1]*=.55*flat; N/=np.linalg.norm(N,axis=1)[:,None]
    N=np.vstack([N,[[0,1,0],[0,-1,0]]]); H=np.r_[.66+.3*rng.random(planes),.84,.9]
    q=(D@N.T)/H; e=np.exp(soft*(q-q.max(1)[:,None])); R=1/(q.max(1)+np.log(e.sum(1))/soft); srt=np.sort(q,1); edge=np.exp(-((srt[:,-1]-srt[:,-2])*13)**2)
    which=q.argmax(1); tone=(rng.random(len(H))-.5)*.26
    P=D*R[:,None]; M=mat(*c,yaw=yaw)[:3]; V=(P*np.array(d))@M[:,:3].T+M[:,3]
    if sub>2:   # ledges: the stone steps in and out in uneven layers
        lay=V[:,1]*1.55+1.3*fbm(V*.35+seed,2); st=lay-np.floor(lay); step=np.where(st<.8,st/.8,(1-st)/.2); k=(1+.055*(step-.5)*np.clip(1-abs(D[:,1])*1.2,0,1))[:,None]
        ax=np.array([1,0,1.]); V=np.where(ax>0,(V-M[:,3])*k+M[:,3],V)
    else: step=.5
    n=noise(V*np.array([1.5,1.9,1.5])+seed)*.5+noise(V*np.array([3.1,6.5,3.1])+3)*.5     # flat strokes across the stone
    wy=stack[-1][1,3]+V[:,1]*np.linalg.norm(stack[-1][:3,1])
    val=v+tone[which]+.19*edge*(.35+D[:,1])+.10*P[:,1]+.40*(n-.5)+.10*(step-.5)-.24*np.exp(-np.maximum(wy,0)/.55)   # wet and dark at the waterline
    add(V,F,val,pal,True)
def boulders(outline,y0,y1,count,seed,size=(2,3),sub=3,lean=.12,inset=.6,arc=None,v=.48,pal='cliff'):
    """Stand rocks along an outline fn(angle)->(x,z). They overlap into one broken cliff face."""
    rng=np.random.default_rng(seed)
    for i in range(count):
        a=(i+rng.random()*.7)/count*tau if arc is None else arc[0]+(arc[1]-arc[0])*(i+rng.random()*.7)/count
        x,z=outline(a); s=size[0]+(size[1]-size[0])*rng.random(); hh=(y1-y0)/2*(.92+.16*rng.random()); k=1-inset*s/(hypot(x,z)+1e-6)
        rock((x*k,y0+hh+(rng.random()-.5)*.3,z*k),(s,hh*1.12,s*(.8+.4*rng.random())),seed*97+i,sub(a) if callable(sub) else sub,pal,v+(rng.random()-.5)*.1,yaw=a+rng.random())

# ---- green things
def leaves(c,r,n,pal='ivy',seed=0,size=.3,v=.5,squash=(1,.8,1),hang=0):
    """A bush of small upturned leaves: dark belly, bright top (docs/LOOK_STANDARD.md, checklist 2 to 4)."""
    rng=np.random.default_rng(seed); D=rng.normal(size=(n,3)); D/=np.linalg.norm(D,axis=1)[:,None]; D[:,1]=np.where(D[:,1]<-.35,-D[:,1],D[:,1])
    P=D*(r*(.55+.45*rng.random((n,1))**.5))*np.array(squash)
    up=D*.7+np.array([0,.55,.35])+rng.normal(size=(n,3))*.3; up/=np.linalg.norm(up,axis=1)[:,None]
    u=np.cross(up,rng.normal(size=(n,3))); u/=np.linalg.norm(u,axis=1)[:,None]; w=np.cross(up,u); s=size*(.6+.8*rng.random((n,1)))
    P=P+np.array(c); 
    V=np.stack([P-u*s,P-w*s*.55+up*s*.12,P+u*s,P+w*s*.55+up*s*.12],1).reshape(-1,3); I=np.arange(n)[:,None]*4
    F=np.vstack([I+[0,1,2],I+[0,2,3]]); q=v+.34*D[:,1]+.16*(rng.random(n)-.5)-hang
    val=np.stack([q-.1,q,q+.16,q],1).ravel(); add(V,F,val,pal,False)
def tree(c,s,seed,pal='blossom'):
    rng=np.random.default_rng(seed)
    with at(*c,yaw=rng.random()*6,s=s):
        tube([(0,-.3,0),(.12,.8,0),(-.18,1.7,-.1),(-.1,2.6,-.2)],'wood',.34,7,.35,.16)
        for k in range(6):
            a=k*tau/6+rng.random(); r=1.25; y=2.7+rng.random()*.7
            tube([(-.15,1.7,-.1),(r*.5*sin(a),2.3,r*.5*cos(a)),(r*sin(a),y,r*cos(a))],'wood',.14,5,.35,.05)
            leaves((r*sin(a),y+.2,r*cos(a)),1.05,150,pal,seed*7+k,.24,.45,(1.1,.75,1.1))
        leaves((0,3.6,0),1.2,170,pal,seed*7+9,.24,.55,(1.1,.8,1.1))
def pennant(c,h,L,pal,seed=0,dirx=-1):
    """A pole with a long two tailed flag."""
    x,y,z=c; tube([(x,y,z),(x,y+h,z)],'gold',.035,5,.6); ball((x,y+h,z),.08,'gold',.8,7,5); m=9; P=np.zeros((2,m,3)); 
    for i in range(m):
        t=i/(m-1); w=.1*sin(t*7+seed)*t*L*.6; hh=.34*(1-t*.75)*L**.5
        P[0,i]=(x+dirx*t*L,y+h*.96-.12*t+w,z+.12*sin(t*6+seed)); P[1,i]=P[0,i]-np.array([0,hh,0])
    vv=.55+.22*np.sin(np.linspace(0,7,m)+seed); grid(P,vv[None],pal); grid(P-[0,0,.015],vv[None],pal,flip=True)
def lantern(c,s=1,power=6,arm=None):
    """Paper and gold lantern with a small pointed cap."""
    with at(*c,s=s):
        lathe([(-.3,.13,.2),(-.24,.2,.4)],'gold',8); lathe([(-.24,.19,.5),(-.08,.255,.75),(.1,.25,.8),(.24,.18,.6)],'warm',8,glow=1)
        lathe([(.22,.31,.3),(.27,.33,.75),(.42,.15,.6),(.56,.03,.85)],'teal',8,False); disc(.22,.31,'teal',.15,8,False); ball((0,.6,0),.05,'gold',.8,6,4)
        for i in range(4): a=i*tau/4+.4; tube([(.2*sin(a),-.24,.2*cos(a)),(.27*sin(a),0,.27*cos(a)),(.2*sin(a),.24,.2*cos(a))],'gold',.018,4)
        light((0,0,.0),(1,.52,.18),power,.3)
def lamppost(c,h=2.6,yaw=0,s=1,power=9):
    with at(*c,yaw=yaw,s=s):
        lathe([(0,.3,.2),(.16,.27,.5),(.24,.15,.65),(.5,.1,.45)],'iron',8); tube([(0,.4,0),(.03,h*.5,0),(0,h,0),(.12,h+.35,0),(.42,h+.45,0),(.66,h+.25,0)],'iron',[.09,.075,.07,.06,.05,.035],7,.5)
        for y in (.55,h*.62): lathe([(y-.05,.1,.4),(y,.14,.75),(y+.05,.1,.5)],'gold',8)
        lantern((.66,h-.28,0),1.15,power)

def collect(p):
    V,F,val,pal,gl,sm=[],[],[],[],[],[]; o=0
    for a,b,c,d,e,f in p.c: V.append(a);F.append(b+o);val.append(c);pal.append(d);gl.append(e);sm.append(f);o+=len(a)
    return [np.concatenate(k) for k in (V,F,val,pal,gl,sm)]
