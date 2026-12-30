# Glassmaw: thicker, higher, bigger spikes. Rest pose only. Blender axes: -y front, z up.
import numpy as np
from collections import defaultdict
SIDES={'-1':-1,'1':1}
HIP={'F':(.64,-1.02,1.12),'H':(.62,.93,1.04)}
ELB={'F':(1.10,-.76,.80),'H':(1.12,.66,.76)}
FOOT={'F':(1.13,-1.24,.17),'H':(1.13,1.12,.17)}
THICK={'Upper':1.5,'Shin':1.86,'Foot':1.36}
#            y:  snout  brow  neck  shoulder mid  hip  tail1  tail2  tail3  tip
KY=np.array([-2.9,-2.0,-1.35,-.8, 0.,  .9, 1.6, 2.4, 3.2, 4.2])
LIFT=       [.30, .32, .40, .47, .46, .42,.33, .20, .11, .05]
SX=         [1.04,1.06,1.18,1.24,1.16,1.22,1.30,1.40,1.50,1.70]
SZ=         [1.08,1.10,1.24,1.36,1.32,1.34,1.36,1.40,1.50,1.70]
C0=         [.62, .66, .67, .66, .64, .60,.46, .32, .24, .18]
def smooth(t,k):
    yy=np.linspace(-3.4,4.8,821); v=np.interp(yy,KY,k); w=np.hanning(61); w/=w.sum()
    v=np.convolve(np.pad(v,30,mode='edge'),w,'valid'); return np.interp(t,yy,v)
def body(p):
    p=np.atleast_2d(p).astype(float); y=p[:,1]; q=p.copy()
    c=smooth(y,C0); q[:,0]=p[:,0]*smooth(y,SX); q[:,2]=c+smooth(y,LIFT)+(p[:,2]-c)*smooth(y,SZ); return q
def rot_between(a,b):
    a=a/np.linalg.norm(a); b=b/np.linalg.norm(b); v=np.cross(a,b); c=a@b; K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]); return np.eye(3)+K+K@K/(1+c)
def seg(p,a0,b0,a1,b1,k):
    d0=b0-a0; d1=b1-a1; R=rot_between(d0,d1); L0=np.linalg.norm(d0); u=d0/L0; r=p-a0; t=r@u; perp=r-t[:,None]*u
    return a1+(t*np.linalg.norm(d1)/L0)[:,None]*(d1/np.linalg.norm(d1))+(perp*k)@R.T
def islands(n,edges):
    par=np.arange(n)
    def f(x):
        while par[x]!=x: par[x]=par[par[x]]; x=par[x]
        return x
    for a,b in edges:
        a,b=f(a),f(b)
        if a!=b: par[a]=b
    r=np.array([f(i) for i in range(n)]); return np.unique(r,return_inverse=True)[1]
def newbones(heads):
    out={}
    for n,h in heads.items():
        h=np.array(h)
        if n[:5] in('Upper','Shin-','Shin1','Foot-','Foot1'):
            s=-1 if '-1' in n else 1; e=n[-1]; k=HIP if n[0]=='U' else ELB if n[0]=='S' else FOOT; v=np.array(k[e]); v[0]*=s; out[n]=v
        elif n=='Root': out[n]=h
        elif n.startswith('Erupt'): out[n]=np.array([h[0]*1.13/1.064,-1.24,h[2]])
        else: out[n]=body(h)[0]
    return out
def reshape(P,W,names,heads,isl,mat):
    """P verts, W weights (n,b), isl island id, mat island material"""
    H1=newbones(heads); Q=np.zeros_like(P); col=[names.index(n) for n in names]
    B=body(P); acc=np.zeros_like(P)
    for j,n in enumerate(names):
        w=W[:,j]; m=w>0
        if not m.any(): continue
        kind=n[:-2].rstrip('-') if n[-1] in'FH' else ''
        if kind in('Upper','Shin','Foot'):
            t=n[len(kind):]; h=[np.array(heads[k+t]) for k in('Upper','Shin','Foot')]; g=[H1[k+t] for k in('Upper','Shin','Foot')]
            if kind=='Upper': r=seg(P[m],h[0],h[1],g[0],g[1],THICK['Upper'])
            elif kind=='Shin': r=seg(P[m],h[1],h[2],g[1],g[2],THICK['Shin'])
            else: k=THICK['Foot']; r=g[2]+(P[m]-h[2])*k; r[:,2]=P[m][:,2]*k
        elif n.startswith(('Erupt','Splinter')): r=P[m]-np.array(heads[n])+H1[n]
        else: r=B[m]
        acc[m]+=w[m,None]*r
    Q=acc/W.sum(1)[:,None]
    # big crystals + the gold inside them move whole; gem spikes grow from their foot
    tiny=np.array([names[j].startswith(('Erupt','Splinter')) for j in W.argmax(1)])
    big=[]
    for i in np.unique(isl):
        if mat[i]==1:
            v=isl==i; y=P[v][:,1].mean(); foot=np.array([0,y,P[v][:,2].min()]); big.append((y,foot))
    rs=np.random.RandomState(4)
    for i in np.unique(isl):
        v=np.where(isl==i)[0]; m=mat[i]
        if tiny[v[0]]: continue
        if m in(1,4):
            if m==4 and names[W[v[0]].argmax()] not in('Spine','Tail.1'): continue
            y,foot=min(big,key=lambda b:abs(b[0]-P[v][:,1].mean())); g=body(foot)[0]; Q[v]=g+(P[v]-foot)*np.array([1.3,1.2,1.36])-np.array([0,0,.06])
        elif m==2:
            p=P[v]; c=p.mean(0); u,s,vt=np.linalg.svd(p-c); ax=vt[0]*(1 if vt[0][2]>0 else -1); t=(p-c)@ax; foot=c+ax*t.min(); g=body(foot+ax*.03)[0]
            y=c[1]; mid=abs(c[0])<.12
            k=(np.interp(y,[-1.3,-.6,.9,2.,3.2,4.2],[2.0,1.9,1.9,1.8,1.6,1.4]) if mid else np.interp(y,[-1.3,-.6,.9,1.3,2.,3.2,4.2],[1.7,1.75,1.8,1.7,1.6,1.5,1.4]))*rs.uniform(.86,1.16)
            if v.size and np.ptp(p@ax)>.42 and not mid: k*=.82
            Q[v]=g+(p-foot)*k*np.array([1,1,1.06])-ax*.05*k
    return Q,H1
