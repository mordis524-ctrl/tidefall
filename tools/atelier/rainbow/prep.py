import numpy as np
from PIL import Image
from scipy.cluster.vq import kmeans2
from rend import *
for n in 'ru':
    d=np.load(f'{n}0.npz');v,t,uv=d['v'].astype(float),d['t'],d['uv']
    im=np.asarray(Image.open(f'{n}_t0.png'));S=im.shape[0];c=im[np.clip((uv[:,1]*S).astype(int),0,S-1),np.clip((uv[:,0]*S).astype(int),0,S-1)]/255.
    y0=v[:,1].min();low=v[:,1]<y0+.10;r,g,b=c.T
    m=low&((g>r+.15)&(b>r+.12) if n=='r' else (r>.45)&(r>b+.3));P=v[m];Q=P[:,[0,2]]
    best=None
    for s in range(30):
        ce,l=kmeans2(Q,4,seed=s,minit='++');e=((Q-ce[l])**2).sum()
        if best is None or e<best[0]: best=(e,ce,l)
    e,ce,l=best;F=[]
    for k in range(4):
        q=Q[l==k];mu=q.mean(0);dr=np.linalg.svd(q-mu,full_matrices=False)[2][0];dr=dr if dr[1]>0 else -dr;F.append([*mu,*dr])
    F=np.array(F);o=F[np.argsort(F[:,1])];
    # front pair / back pair by largest separation along mean dir
    a=F[:,2:].mean(0);a/=np.linalg.norm(a);s=F[:,:2]@a;o=F[np.argsort(s)];ax=o[2:,:2].mean(0)-o[:2,:2].mean(0);yaw=np.arctan2(ax[0],ax[1]);print(n,'yaw',np.degrees(yaw),'feet',np.degrees(np.arctan2(o[:,2],o[:,3])).round(1),'ctr',o[:,:2].round(3).tolist())
    cs,sn=np.cos(-yaw),np.sin(-yaw);R=np.array([[cs,0,sn],[0,1,0],[-sn,0,cs]]);ctr=np.array([o[:,0].mean(),y0,o[:,1].mean()])
    V=(v-ctr)@R.T;N=d['n']@R.T;fo=np.c_[(np.c_[o[:,0],np.full(4,y0),o[:,1]]-ctr)@R.T,(np.c_[o[:,2],np.zeros(4),o[:,3]])@R.T]
    np.savez(f'{n}1.npz',v=V.astype('f4'),n=N.astype('f4'),uv=uv,t=t,w=d['w'],c=c.astype('f4'),feet=fo);print(fo.round(3));print('box',V.min(0).round(3),V.max(0).round(3))
    cams=[]
    k=fo[2 if fo[2,0]>0 else 3];an=np.degrees(np.arctan2(k[3],k[5]))
    T=(k[0],.13,k[2])
    cams=[(an+90,0,T,.46),(an-90,0,T,.46),(an,0,T,.46),(an+90,-60,T,.46),(an,-89.9,T,.46),(0,89.9,(0,1,0),2.2)]
    rend([dict(v=V,t=t,uv=uv,n=N,tex=f'{n}_t0.png')],cams,f'v1_{n}.png',w=600,h=600,samples=8,cols=3)
