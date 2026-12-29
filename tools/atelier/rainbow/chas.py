"""look at one chassis from each side: colour, depth"""
import numpy as np,cv2,trimesh
from PIL import Image
from trimesh.ray.ray_pyembree import RayMeshIntersector as R
G=.0002;SX,SY=.4,.14;W,H=int(SX/G),int(SY/G)
for n in 'ru':
    d=np.load(f'{n}1.npz');v,t,uv,w=d['v'].astype(float),d['t'],d['uv'],d['w'];f=np.load(f'{n}_feet.npy',allow_pickle=True)[2]
    q=v-f['o'];s=q@f['dr'];l=q@f['la'];s0=f['C'][:,0].mean();P=np.c_[s-s0,v[:,1],l]
    k=(np.abs(P[t].mean(1)[:,0])<.25)&(P[t].mean(1)[:,1]<.2)&(np.abs(P[t].mean(1)[:,2])<.1);T=t[k];m=trimesh.Trimesh(P,T,process=False);r=R(m);im=np.asarray(Image.open(f'{n}_t0.png'))
    xs,ys=np.meshgrid((np.arange(W)+.5)*G-SX/2,SY-(np.arange(H)+.5)*G);res=[]
    for sg in(1,-1):
        o=np.c_[xs.ravel(),ys.ravel(),np.full(W*H,sg*.046)];loc,i,fa=r.intersects_location(o,np.tile([0,0,-sg],(len(o),1)).astype(float),multiple_hits=False)
        dep=np.full(W*H,-1.);dep[i]=loc[:,2]*sg;b=trimesh.triangles.points_to_barycentric(m.triangles[fa],loc);u=np.einsum('ij,ijk->ik',b,uv[T[fa]]);S=im.shape[0]
        col=np.full((W*H,3),255,'u1');col[i]=im[np.clip((u[:,1]*S).astype(int),0,S-1),np.clip((u[:,0]*S).astype(int),0,S-1)]
        nn=np.zeros((W*H,3));nn[i]=np.einsum('ij,ijk->ik',b,(d['n'][T[fa]]));nn=np.c_[nn@f['dr'],nn[:,1],nn@f['la']]
        res+=[col.reshape(H,W,3),dep.reshape(H,W),nn.reshape(H,W,3)]
    np.savez(f'{n}_chas.npz',cA=res[0],dA=res[1],nA=res[2],cB=res[3],dB=res[4],nB=res[5],G=G)
    vis=lambda D:np.repeat(np.uint8(np.clip((D+.01)/.056,0,1)*255)[...,None],3,2)
    Image.fromarray(np.vstack([res[0],vis(res[1]),res[3],vis(res[4])])).resize((1000,1400)).save(f'chas_{n}.png')
