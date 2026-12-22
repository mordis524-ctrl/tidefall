import numpy as np
from scipy.ndimage import map_coordinates
from scipy.spatial import cKDTree
F=np.float32
def A(*v): return np.array(v,F)
def ln(v): return np.sqrt((v*v).sum(-1))
def sphere(p,c,r): return ln(p-A(*c))-r
def ell(p,c,r):
    r=A(*r);q=p-A(*c);k0=ln(q/r);k1=ln(q/(r*r))+1e-9;return k0*(k0-1)/k1
def cone(p,a,b,ra,rb):   # tapered capsule
    a=A(*a);b=A(*b);ba=b-a;h=np.clip(((p-a)@ba)/(ba@ba),0,1);return ln(p-a-h[:,None]*ba)-(ra+(rb-ra)*h)
def box(p,c,b,r=0.):
    q=np.abs(p-A(*c))-A(*b)+r;return ln(np.maximum(q,0))+np.minimum(q.max(-1),0)-r
def smin(a,b,k):
    h=np.maximum(k-np.abs(a-b),0)/k;return np.minimum(a,b)-h*h*k*.25
def smax(a,b,k): return -smin(-a,-b,k)
def bez(pts,n):
    pts=np.array(pts,float);t=np.linspace(0,1,n)[:,None]
    while len(pts.shape)==2 or pts.shape[0]>1:
        if pts.ndim==2: pts=pts[:,None,:]
        pts=pts[:-1]*(1-t)+pts[1:]*t
    return pts[0]
def horn(p,pts,r0,r1,n=7,k=.03,pw=1.):
    c=bez(pts,n);d=None
    for i in range(n-1):
        f=lambda u:r0+(r1-r0)*(u**pw)
        e=cone(p,c[i],c[i+1],f(i/(n-1)),f((i+1)/(n-1)));d=e if d is None else smin(d,e,k)
    return d
_rng=np.random.default_rng(7);_N=_rng.random((48,48,48)).astype(F)
def noise(p,s,o=0.):  # 0..1 value noise, feature size s
    q=(p/s+o+100.)%48;i=np.floor(q);f=q-i;f=f*f*(3-2*f)
    return map_coordinates(_N,(i+f).T,order=1,mode='grid-wrap')
def fbm(p,s,o=0.): return (noise(p,s,o)*.55+noise(p,s/2.1,o+7)*.3+noise(p,s/4.3,o+13)*.15)
def dabs(p,size,seed=0):  # painterly dabs: nearest random point -> cell point and random vector
    lo=p.min(0)-size;hi=p.max(0)+size;n=int(min(np.prod((hi-lo)/size)*1.3,400000))+8
    r=np.random.default_rng(seed);pts=(lo+r.random((n,3))*(hi-lo)).astype(F)
    # keep the points near the surface only
    d,i=cKDTree(pts).query(p,workers=-1);return pts[i],r.random((n,3)).astype(F)[i]
def grad(f,p,e):
    g=np.empty_like(p);
    for i in range(3):
        o=np.zeros(3,F);o[i]=e;g[:,i]=f(p+o)-f(p-o)
    return g/(ln(g)[:,None]+1e-9)
def curv(f,p,e):
    s=-6*f(p)
    for i in range(3):
        o=np.zeros(3,F);o[i]=e;s=s+f(p+o)+f(p-o)
    return s/e   # ~ +edge, -crease
def rot(ax,deg):
    a=np.radians(deg);c,s=np.cos(a),np.sin(a);i=dict(x=0,y=1,z=2)[ax];j,k=(i+1)%3,(i+2)%3
    m=np.eye(4);m[j,j]=c;m[j,k]=-s;m[k,j]=s;m[k,k]=c;return m
def tr(x,y,z): m=np.eye(4);m[:3,3]=(x,y,z);return m
def sc(s): m=np.eye(4);m[0,0]=m[1,1]=m[2,2]=s;return m
def xf(m,p): return (p@m[:3,:3].T+m[:3,3]).astype(F)
def frame(a,b,up=(0,0,1)):  # local +X from a to b, Z near up
    a=np.array(a,float);b=np.array(b,float);x=b-a;x/=np.linalg.norm(x);u=np.array(up,float);y=np.cross(u,x);y/=np.linalg.norm(y);z=np.cross(x,y)
    m=np.eye(4);m[:3,0]=x;m[:3,1]=y;m[:3,2]=z;m[:3,3]=a;return m
def hexc(h): h=h.lstrip('#');return np.array([int(h[i:i+2],16)/255 for i in (0,2,4)],F)
def ramp(t,*cols):  # smooth color ramp in display space
    c=np.stack([hexc(x) for x in cols]);t=np.clip(t,0,1)*(len(c)-1);i=np.minimum(t.astype(int),len(c)-2);f=(t-i)[:,None];return c[i]*(1-f)+c[i+1]*f
def mix(a,b,t): t=np.clip(t,0,1)[:,None];return a*(1-t)+(hexc(b) if isinstance(b,str) else b)*t
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
