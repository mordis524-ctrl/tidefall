"""first form: clean golden eyes where the picture had stripes"""
import numpy as np
from scipy.spatial import ConvexHull
from matplotlib.path import Path
ss=lambda a,b,q:(lambda k:k*k*(3-2*k))(np.clip((q-a)/(b-a),0,1))
def paint(q,c,orm):
    r,g,b=c.T;y=(r>.45)&(g>.33)&(r>b+.06)&(q[:,1]>1.34)&(q[:,1]<1.45)&(q[:,2]>.6)&(q[:,2]<.8)
    for side in(1,-1):
        k=y&((q[:,0]-.075)*side>0);p=q[k];m=np.median(p,0);k&=np.linalg.norm(q-m,axis=1)<.045;p=q[k];m=p.mean(0)
        u,s,vt=np.linalg.svd(p-m,full_matrices=False);nn=vt[2]*np.sign(vt[2][0]*side);up=np.array([0,1.,0]);up-=up@nn*nn;up/=np.linalg.norm(up);a=np.cross(up,nn);a*=np.sign(a[2])
        P=np.c_[(p-m)@a,(p-m)@up];lo,hi=np.percentile(P,[1.0,99.0],axis=0);kk=((P>lo)&(P<hi)).all(1);h=ConvexHull(P[kk]);H=P[kk][h.vertices];print('eye',side,m.round(3),'size',np.ptp(H,axis=0).round(4))
        near=np.where((np.linalg.norm(q-m,axis=1)<.06)&((q-m)@nn>-.03))[0];Q=np.c_[(q[near]-m)@a,(q[near]-m)@up]
        # distance to the opening's edge, inside positive
        A=H;Bn=np.roll(H,-1,0);e=Bn-A;nr=np.c_[-e[:,1],e[:,0]]/np.linalg.norm(e,axis=1)[:,None];D=((Q[:,None]-A[None])*nr[None]).sum(2).min(1)
        ht=np.ptp(H[:,1]);w=np.ptp(H[:,0]);al=ss(-.0006,.0010,D);R=ht*.56;ce=np.array([H[:,0].min()+w*.60,(H[:,1].min()+H[:,1].max())/2+ht*.05])
        X=(Q-ce)/R;rr=np.hypot(X[:,0],X[:,1]);an=np.arctan2(X[:,1],X[:,0]);fib=.90+.12*np.sin(an*23+3*np.sin(an*5))+.05*np.sin(an*61)
        sc=np.array([.90,.86,.74])*(1-.35*ss(.004,0,D))[:,None]
        t=np.clip(rr,0,1);ir=np.stack([np.interp(t,[0,.45,.8,1],[1,.98,.86,.38]),np.interp(t,[0,.45,.8,1],[.86,.74,.50,.18]),np.interp(t,[0,.45,.8,1],[.30,.16,.07,.03])],1)*fib[:,None]*(1.08-.28*np.clip(X[:,1],-1,1))[:,None]
        o=sc*(1-ss(1.03,.95,rr)[:,None])+ir*ss(1.03,.95,rr)[:,None];pu=ss(.42,.34,np.hypot(X[:,0]*1.25,X[:,1]*.85))[:,None];o=o*(1-pu)+np.array([.03,.025,.04])*pu
        hl=ss(.17,.11,np.hypot(X[:,0]+.30,X[:,1]-.34))[:,None];o=o*(1-hl)+hl
        lid=ss(.0055,.0005,D)*ss(-.1,.4,Q[:,1]/ht);o=o*(1-.55*lid)[:,None];edge=ss(.0012,.0,D);o=o*(1-.7*edge)[:,None]
        c[near]=c[near]*(1-al[:,None])+o*al[:,None];orm[near]=orm[near]*(1-al[:,None])+np.array([0,.16,0])*al[:,None]
        # left-over yellow outside the opening goes to lid color
        lf=near[(al<.5)&(c[near][:,0]>.4)&(c[near][:,0]>c[near][:,2]+.03)];c[lf]=[.10,.12,.30]
    return c,orm
