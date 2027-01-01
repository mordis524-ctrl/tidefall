import numpy as np,matplotlib.colors as mc,scipy.sparse as sp
from scipy.sparse.csgraph import connected_components
from common import *
d=np.load('hi.npz'); u=d['u']; inv=d['weld']; T=d['weld'][d['t']]
tex=np.asarray(Image.open('src/tex.png'),np.float32)/255; S=len(tex)
# colour per welded vertex, from the middle of each triangle
cuv=d['uv'][d['t']].mean(1); p=np.clip((cuv*S).astype(int),0,S-1); fc=tex[p[:,1],p[:,0]]
h,s,v=np.moveaxis(mc.rgb_to_hsv(fc),-1,0); h=h*360
C=u[T].mean(1); x,y,z=C.T
fn=np.cross(u[T[:,1]]-u[T[:,0]],u[T[:,2]]-u[T[:,0]]); fn/=np.linalg.norm(fn,axis=1,keepdims=True)+1e-15
region=(y>.76)&(y<.868)&(np.abs(x)<.095)&(z<.075)&(np.hypot(x,z+.012)<.11)
gold=region&(h>26)&(h<62)&(s>.24)&(v>.40)
ids=np.where(gold)[0]; m=len(ids)
E=np.sort(np.vstack([T[ids][:,[0,1]],T[ids][:,[1,2]],T[ids][:,[2,0]]]),1); fid=np.r_[np.arange(m),np.arange(m),np.arange(m)]
key=E[:,0]*10**7+E[:,1]; o=np.argsort(key,kind='stable'); same=key[o][1:]==key[o][:-1]; A=sp.coo_matrix((np.ones(same.sum()),(fid[o][1:][same],fid[o][:-1][same])),(m,m))
n,lab=connected_components(A,directed=False); size=np.bincount(lab); big=np.argsort(size)[::-1][:12]
rad=C[ids]-[0,0,-.012]; rad[:,1]=0; rad/=np.linalg.norm(rad,axis=1,keepdims=True)
out=(fn[ids]*rad).sum(1); out[(C[ids][:,2]>.005)&(fn[ids][:,2]>.45)]=-1
for k in big:
    q=lab==k; print(k,size[k],'outward',round(float(out[q].mean()),2),'at',np.round(C[ids][q].mean(0),3),'x',np.round([C[ids][q][:,0].min(),C[ids][q][:,0].max()],3),'z',np.round([C[ids][q][:,2].min(),C[ids][q][:,2].max()],3))
np.savez('collar.npz',ids=ids,lab=lab,out=out)
