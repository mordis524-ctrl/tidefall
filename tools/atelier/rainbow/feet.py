"""measure the wheels of every foot; outline of one chassis"""
import numpy as np,cv2,trimesh
from trimesh.ray.ray_pyembree import RayMeshIntersector as R
for n in 'ru':
    d=np.load(f'{n}1.npz');v,t,c=d['v'].astype(float),d['t'],d['c'];out=[]
    r,g,b=c.T;m=(v[:,1]<.1)&((g>r+.15)&(b>r+.12) if n=='r' else (r>.40)&(r>b+.2))
    for f in d['feet']:
        o,dr=f[:3],f[3:]/np.linalg.norm(f[3:]);la=np.array([dr[2],0,-dr[0]])   # la = foot's own left (+x when dr=+z)
        q=v-o;s,l,y=q@dr,q@la,v[:,1];k=m&(np.abs(s)<.2)&(np.abs(l)<.03)&(np.abs(l)<.05)
        l0=np.median(l[k&(y<.03)]);S,Y,L=s[k],y[k],l[k]-l0
        rim=np.abs(L)<.012;S,Y=S[rim],Y[rim]
        cs=np.linspace(S.min()+.046,S.max()-.046,4);C=np.c_[cs,np.full(4,.046),np.full(4,.046)]
        for it in range(30):
            D=np.hypot(S[:,None]-C[:,0],Y[:,None]-C[:,1])-C[:,2];a=np.abs(D).argmin(1);ok=np.abs(D[np.arange(len(a)),a])<max(.012*.85**it,.0025)
            for i in range(4):
                z=ok&(a==i);A=np.c_[2*S[z],2*Y[z],np.ones(z.sum())];x=np.linalg.lstsq(A,S[z]**2+Y[z]**2,rcond=None)[0];C[i]=[x[0],x[1],np.sqrt(x[2]+x[0]**2+x[1]**2)]
        print(n,'lat',l0.round(4),C.round(4).tolist(),'halfwidth',np.percentile(np.abs(l[k&(y<.03)]-l0),[90,99]).round(4))
        out.append(dict(o=o+la*l0,dr=dr,la=la,C=C))
    np.save(f'{n}_feet.npy',np.array(out,object),allow_pickle=True)
