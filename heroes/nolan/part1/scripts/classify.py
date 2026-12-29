import numpy as np,trimesh
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
d=np.load('hi.npz');v,t,uv,n=d['v'].astype(float),d['t'],d['uv'],d['n'].astype(float)
A=np.asarray(Image.open('tex0.png'),float)/255;S=4096
px=np.clip((uv*S).astype(int),0,S-1);C=A[px[:,1],px[:,0]]
m=trimesh.Trimesh(v,t,process=False)
from trimesh.ray.ray_pyembree import RayMeshIntersector as R
r=R(m)
h=np.where(v[:,1]>.70)[0]
o=v[h]-n[h]*.0006;loc,ir,_=r.intersects_location(o,-n[h],multiple_hits=False)
th=np.full(len(v),9.);th[h[ir]]=np.linalg.norm(loc-o[ir],axis=1)
np.savez('cls.npz',C=C,th=th)
import colorsys
mx=C.max(1);mn=C.min(1);print('sat etc');
from rend import rend
k=v[t][:,:,1].min(1)>.68;T=t[k]
o=np.ones((len(v),4));thn=th<.02
sk=(C[:,0]-C[:,2]>.12)&(mx>.45)
o[:,:3]=np.where(thn[:,None],[.1,.6,.2],[.7,.7,.7]);o[thn&sk,:3]=[.9,.1,.1];o[(~thn)&sk,:3]=[.9,.6,.4]
rend([dict(v=v,t=T,over=o,n=n)],[(0,0,(0,.82,0),.18),(90,0,(0,.80,.0),.24),(-90,0,(0,.80,.0),.24),(180,60,(0,.77,-.07),.3)],'l3.png',w=700,h=700,cols=2,samples=8)
