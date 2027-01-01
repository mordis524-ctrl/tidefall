"""The low knot: one bun with a strand wrapped over it, a hair tie and three loose ends. knot(TIE, detail) -> v, t, colour, part"""
import numpy as np
G=np.array([0,-.12,-1.]);G/=np.linalg.norm(G)
rng=np.random.default_rng(4);NO=rng.random(4096)
def noise(q):
    q=np.asarray(q)%4096;i=np.floor(q).astype(int);f=q-i;f=f*f*(3-2*f);return NO[i%4096]*(1-f)+NO[(i+1)%4096]*f
HAIR=np.array([.255,.176,.138]);LEATHER=np.array([.36,.225,.145])
def grid(nu,nv,wrap=True):
    a=np.arange(nu*nv).reshape(nu,nv);b=np.roll(a,-1,1);q=[a[:-1],b[:-1],b[1:],a[1:]]
    if not wrap: q=[k[:,:-1] for k in q]
    A,B,C,D=[k.ravel() for k in q];return np.vstack([np.stack([A,B,C],1),np.stack([A,C,D],1)])
def frame(P,X=np.array([1.,0,0])):
    T=np.gradient(P,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True);X=X-(T@X)[:,None]*T;X/=np.linalg.norm(X,axis=1,keepdims=True);return T,X,np.cross(T,X)
def bun(TIE,nu,nv):
    RC=TIE+G*.0115;u=np.sin(np.linspace(0,1,nu)*np.pi/2)**1.15;K=[RC,RC+[0,-.003,-.023],RC+[0,-.0405,-.0125]]
    P=((1-u)**2)[:,None]*K[0]+(2*u*(1-u))[:,None]*K[1]+(u**2)[:,None]*K[2];T,X,Y=frame(P)
    from scipy.interpolate import PchipInterpolator as I
    r=I([0,.08,.25,.5,.75,.92,1],[.0085,.0110,.0172,.0215,.0200,.0135,.0006])(u)
    th=np.linspace(0,2*np.pi,nv,endpoint=False);th,U=np.meshgrid(th,u);R=r[:,None]*np.ones_like(th);ph=th+1.5*U
    R=R*(1-.115*(1-np.abs(np.cos(4.5*ph))**.55)+.012*np.cos(31*ph))
    t0=-2.75+2.5*U;dd=(th-t0+np.pi)%(2*np.pi)-np.pi;hw=.0085*np.sin(np.pi*np.clip((U-.0)/.98,0,1))**.5+1e-5;k=np.clip(np.abs(dd)*r[:,None]/hw,0,1)
    R=R+.0042*np.sqrt(1-k**2)-.0016*np.exp(-((np.abs(dd)*r[:,None]/hw-1.12)/.12)**2)
    v=P[:,None]+R[...,None]*(np.cos(th)[...,None]*X[:,None]+.84*np.sin(th)[...,None]*Y[:,None])
    st=np.where(k<1,noise(dd*r[:,None]/hw*7+300),noise(ph*14+40));fine=np.where(k<1,noise(dd*r[:,None]/hw*26+900),noise(ph*52+700))
    lob=np.where(k<1,1-.30*k**4,.62+.38*np.abs(np.cos(4.5*ph))**.6);col=HAIR*((.72+.30*st+.22*fine)*lob)[...,None]*(1-.25*(U<.12))[...,None]
    return v.reshape(-1,3),grid(nu,nv),col.reshape(-1,3)
def tie(TIE,nu,nv):
    RC=TIE+G*.0118;A=np.array([0,-.42,-.91]);A/=np.linalg.norm(A);X=np.array([1.,0,0]);Y=np.cross(A,X)
    a=np.linspace(0,2*np.pi,nu,endpoint=False);b=np.linspace(0,2*np.pi,nv,endpoint=False);b,a=np.meshgrid(b,a)
    rr=.0112+.0036*np.cos(b)*(1+.10*np.cos(9*a+b));h=.0044*np.sin(b);d=np.cos(a)[...,None]*X+np.sin(a)[...,None]*Y
    v=RC+rr[...,None]*d+h[...,None]*A;g=np.arange(nu*nv).reshape(nu,nv);g=np.vstack([g,g[:1]]);b_=np.roll(g,-1,1);q=[k.ravel() for k in(g[:-1],b_[:-1],b_[1:],g[1:])]
    c=LEATHER*(.78+.28*noise(b*4+a*3)+.12*np.cos(9*a+b))[...,None];return v.reshape(-1,3),np.vstack([np.stack([q[0],q[1],q[2]],1),np.stack([q[0],q[2],q[3]],1)]),c.reshape(-1,3)
def tip(p0,p1,p2,w,nu,nv,seed):
    u=np.linspace(0,1,nu);P=((1-u)**2)[:,None]*np.array(p0)+(2*u*(1-u))[:,None]*np.array(p1)+(u**2)[:,None]*np.array(p2);T,X,Y=frame(P,np.array([.6,.3,-.7]));a=np.linspace(0,2*np.pi,nv,endpoint=False);a,U=np.meshgrid(a,u)
    r=w*(1-U**1.7)+.0002;v=P[:,None]+r[...,None]*(np.cos(a)[...,None]*X[:,None]+.55*np.sin(a)[...,None]*Y[:,None]);c=HAIR*(.75+.45*noise(a*6+seed))[...,None];return v.reshape(-1,3),grid(nu,nv),c.reshape(-1,3)
def knot(TIE,hi):
    B=TIE+G*.0115;L=[bun(TIE,*((170,240) if hi else (17,26))),tie(TIE,*((160,40) if hi else (14,6)))]
    for k,(a,b,c,w) in enumerate((([.004,-.028,-.020],[.013,-.037,-.0215],[.0215,-.0405,-.0165],.0032),([-.008,-.030,-.018],[-.0135,-.0385,-.019],[-.0145,-.0445,-.0155],.0024))):
        L.append(tip(B+a,B+b,B+c,w,*((50,24) if hi else (5,5)),k*50+10))
    o=0;V=[];T=[];C=[];K=[]
    for i,(v,t,c) in enumerate(L): V.append(v);T.append(t+o);C.append(c);K.append(np.full(len(v),i));o+=len(v)
    V=np.vstack(V);T=np.vstack(T);C=np.vstack(C);K=np.concatenate(K)
    for i in range(len(L)):              # every part's faces look outward
        f=K[T[:,0]]==i;a,b,c=(V[T[f][:,j]] for j in range(3));vol=np.einsum('ij,ij',a,np.cross(b,c));cen=V[K==i].mean(0);vol=np.einsum('ij,ij',a-cen,np.cross(b-cen,c-cen))
        if vol<0: T[f]=T[f][:,::-1]
    return V,T,np.clip(C,0,1),K
def normals(v,t):
    f=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]);n=np.zeros_like(v)
    for k in range(3): np.add.at(n,t[:,k],f)
    return n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-12)
