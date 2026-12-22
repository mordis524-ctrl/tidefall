# shared shape + paint helpers for the small enemies (from the Lighthouse Crab's own tools)
from sdf import *
from scipy.interpolate import PchipInterpolator
PI=np.pi;I4=np.eye(4);MIR=np.diag([-1.,1,1,1])
tr3=lambda v:tr(*v)
def lathe(prof,seg,ph=0.):
    V=[(r*np.sin(2*PI*k/seg+ph),-r*np.cos(2*PI*k/seg+ph),z) for r,z in prof for k in range(seg)];Fc=[]
    for i in range(len(prof)-1):
        for k in range(seg): a=i*seg+k;b=i*seg+(k+1)%seg;Fc+=[(a,b,b+seg),(a,b+seg,a+seg)]
    return np.array(V),np.array(Fc)
def tube(pts,r,seg=6,cap=True,flat=1.,up=(0,0,1.)):
    pts=np.array(pts,float);n=len(pts);r=np.broadcast_to(r,n);Tn=np.gradient(pts,axis=0);Tn/=np.linalg.norm(Tn,axis=1)[:,None]
    u=np.cross(Tn[0],up);u=u if np.linalg.norm(u)>.1 else np.cross(Tn[0],(1.,0,0));V=[]
    for i in range(n):
        u=u-Tn[i]*(u@Tn[i]);u/=np.linalg.norm(u);w=np.cross(Tn[i],u)
        for k in range(seg): a=2*PI*k/seg;V.append(pts[i]+r[i]*(np.cos(a)*u+flat*np.sin(a)*w))
    Fc=[]
    for i in range(n-1):
        for k in range(seg): a=i*seg+k;b=i*seg+(k+1)%seg;Fc+=[(a,b,b+seg),(a,b+seg,a+seg)]
    if cap:
        for i,o in((0,-1),(n-1,1)):
            V.append(pts[i]+Tn[i]*o*r[i]*.5);c=len(V)-1
            for k in range(seg): a=i*seg+k;b=i*seg+(k+1)%seg;Fc.append((c,b,a) if o<0 else (c,a,b))
    return np.array(V),np.array(Fc)
def join(ms):
    V=[];Fc=[];o=0
    for v,f in ms: V.append(np.asarray(v,float));Fc.append(np.asarray(f)+o);o+=len(v)
    return np.vstack(V),np.vstack(Fc)
def mv(M,m): return m[0]@M[:3,:3].T+M[:3,3],(m[1][:,::-1] if np.linalg.det(M[:3,:3])<0 else m[1])
def prism(poly,z0,z1,bev=0.):   # flat plate from an outline (counter-clockwise, x y), along z
    p=np.array(poly,float);n=len(p);c=p.mean(0);rows=[(1-bev,z0),(1,z0+bev*.3),(1,z1-bev*.3),(1-bev,z1)] if bev else [(1,z0),(1,z1)]
    V=[(*(c+(q-c)*s),z) for s,z in rows for q in p]+[(*c,z0),(*c,z1)];Fc=[]
    for i in range(len(rows)-1):
        for k in range(n): a=i*n+k;b=i*n+(k+1)%n;Fc+=[(a,b,b+n),(a,b+n,a+n)]
    t=(len(rows)-1)*n;a0=len(V)-2
    for k in range(n): Fc+=[(a0,(k+1)%n,k),(a0+1,t+k,t+(k+1)%n)]
    return np.array(V),np.array(Fc)
def disc(r,z,seg=12,dome=0.):  # facing +z
    V=[(0,0,z+dome)]+[(r*np.cos(2*PI*k/seg),r*np.sin(2*PI*k/seg),z) for k in range(seg)];return np.array(V),np.array([(0,1+k,1+(k+1)%seg) for k in range(seg)])
def ball(r,seg=10,rings=6,s=(1,1,1)):
    m=lathe([(max(1e-3,r*np.sin(PI*i/rings)),-r*np.cos(PI*i/rings)) for i in range(rings+1)],seg);return m[0]*np.array(s),m[1]
class Model:
    def __init__(s,name,height): s.name,s.height=name,height;s.P={};s.B=[];s.MATS={};s.spr=[];s.ik={};s.clips={};s.hold={};s.aimref={};s.dirs={};s.tone=(1.45,1.62,1.62);s.sat=1.14;s.ground=True;s.notes={}
    def part(s,name,f=None,bb=None,h=.02,tris=300,fd=None,paint=None,inst=(),w=1.,mat='atlas',mesh=None,ao=True,sharp=0,skin=None):
        s.P[name]=dict(name=name,f=f,fd=fd or f,bb=bb,h=h,tris=tris,paint=paint,inst=list(inst),w=w,mat=mat,mesh=mesh,ao=ao,sharp=sharp,skin=skin)
    def mat(s,name,color,strength=1.3,alpha=None): s.MATS[name]=(color,strength,alpha)
    def bone(s,n,p,v): s.B.append((n,p,tuple(float(x) for x in np.asarray(v)[:3])))
def frame_z(o,n,up=(0,0,1),s=1.,spin=0):   # frame with +z along n
    n=np.array(n,float);n/=np.linalg.norm(n);x=np.cross(up,n);x=x if np.linalg.norm(x)>.05 else np.cross((0,1,0),n);x/=np.linalg.norm(x);m=np.eye(4);m[:3,0]=x;m[:3,1]=np.cross(n,x);m[:3,2]=n;m[:3,3]=o;return m@rot('z',spin)@sc(s)
def light(N,ao,cv,q,seed=0,up=.30,dens=90,var=.055):
    L=.47+up*N[:,2]-.07*N[:,1]-.05*N[:,0];L=L-(1-ao)*.62+np.clip(cv,0,.6)*.42+np.clip(cv,-.6,0)*.55
    n=int(np.clip(len(q)/dens,12,60000));r=np.random.default_rng(seed);i=r.choice(len(q),n,replace=len(q)<n);_,k=cKDTree(q[i]).query(q,workers=-1)
    m=np.bincount(k,L,n)/np.maximum(np.bincount(k,minlength=n),1);rr=r.random(n)-.5;return L*.55+m[k]*.45+rr[k]*var,rr[k]
def skin(q,N,Nw,ao,cv,cols,base=0.,tip=None,seed=1,spots=.0,mot=.11,up=.30,ms=.22,sz=.075):
    L,r=light(Nw,ao,cv,q,seed,up=up);L=L+.05+base+(fbm(q,ms,seed)-.5)*mot
    if tip is not None: L=L+tip
    c=ramp(L,*cols)
    if spots:
        rg=np.random.default_rng(seed+5);lo=q.min(0);hi=q.max(0);n=int(np.clip(np.prod(hi-lo+.05)/sz**3,30,20000));pt=(lo+rg.random((n,3))*(hi-lo)).astype(F)
        d,i=cKDTree(pt).query(q,workers=-1);R=(rg.random(n)**2*.35+.08)[i]*sz*spots;c=mix(c,ramp(L+.30,*cols),ss(R+.05*sz,R-.05*sz,d)*ss(.35,.6,L)*.75)
    return c
BRASS=('#3a1734','#8a3f3a','#dc8a3c','#ffd067','#fff2b8')
def brass(q,N,Nw,ao,cv,seed=33,base=.12,verd=.62,cols=BRASS,aomin=.45):
    L,_=light(Nw,np.maximum(ao,aomin),cv,q,seed,.16);c=ramp(L+base+(noise(q,.06)-.5)*.16,*cols);return mix(c,'#2aa08e',ss(verd,verd+.09,fbm(q,.10,seed))*.7) if verd<1 else c
def pw(*rows):  # keyed curve; rows=(frame, values...)
    t=[r[0] for r in rows];v=np.array([np.hstack(r[1:]) for r in rows],float);p=PchipInterpolator(t,v);return lambda x:p(np.clip(x,t[0],t[-1]))
def segw(segs,k=5,only=None):   # smooth weights: how near each point is to each bone line. segs=[(bone,a,b[,radius bias])]
    def w(V):
        o={}
        for s in segs:
            a,b=np.array(s[1],float),np.array(s[2],float);ba=b-a;h=np.clip(((V-a)@ba)/(ba@ba+1e-9),0,1);d=np.linalg.norm(V-a-h[:,None]*ba,axis=1)-(s[3] if len(s)>3 else 0);x=1/np.maximum(d,.012)**k;o[s[0]]=o.get(s[0],0)+x
        t=sum(o.values());o={n:np.where(x/t>.04,x/t,0) for n,x in o.items()};return o
    return w
def ring(R,r,seg=14,ts=5,flat=1.,ph=0.): return lathe([(R+r*np.cos(2*PI*i/ts+ph),flat*r*np.sin(2*PI*i/ts+ph)) for i in range(ts+1)],seg)
mx=lambda v:(-v[0],v[1],v[2])
def barnacle(seg=7): return lathe([(1.,-.15),(.85,.25),(.60,.72),(.45,.80),(.30,.62),(.001,.30)],seg)
def p_barn(q,N,Nw,ao,cv):
    rh=np.hypot(q[:,0],q[:,1]);z=q[:,2];c=ramp(.40+.5*z+.12*np.sin(np.arctan2(q[:,0],q[:,1])*7),'#4a2f63','#9a7f9d','#e3cdbd','#fff0d8');return mix(c,'#3b1440',ss(.42,.32,rh)*ss(.2,.4,z))
def limb(p,a,b,c,r0,r1,r2,k=.05): return smin(cone(p,a,b,r0,r1),cone(p,b,c,r1,r2),k)
def bbx(*v,m=.2): v=np.array(v,float);return tuple(v.min(0)-m),tuple(v.max(0)+m)
def snap(f,p,n=8):   # slide a point onto a shape; returns point, normal
    p=np.array([p],F)
    for _ in range(n): g=grad(f,p,.02);p=p-g*f(p)[:,None]
    return p[0],grad(f,p,.02)[0]

from scipy.spatial import ConvexHull
def chunk(c,r,n=22,seed=0,R=None,jit=.22):   # one cut lump of stone or ice: flat faces all round
    g=np.random.default_rng(seed);k=np.arange(n)+.5;ph=np.arccos(1-2*k/n);th=PI*(1+5**.5)*k;v=np.stack([np.cos(th)*np.sin(ph),np.sin(th)*np.sin(ph),np.cos(ph)],1)+g.normal(size=(n,3))*jit*.5;v/=np.linalg.norm(v,axis=1)[:,None];v*=(1+g.uniform(-jit,jit*.4,n))[:,None]
    v=v*np.array(r,float);v=v if R is None else v@R[:3,:3].T;h=ConvexHull(v);f=h.simplices.copy();nn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);fl=(nn*h.equations[:,:3]).sum(1)<0;f[fl]=f[fl][:,::-1];u,i=np.unique(f,return_inverse=True);return v[u]+np.array(c,float),i.reshape(-1,3)
