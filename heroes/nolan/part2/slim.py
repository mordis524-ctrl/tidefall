import numpy as np,pymeshlab as ml,scipy.sparse as sp
from common import *
d=np.load('cut.npz'); V,T=d['v'],d['t']; h=np.load('hi.npz')
from scipy.spatial import cKDTree
tex=np.asarray(Image.open('src/tex.png'),float)/255
hv=h['v']; huv=h['uv']; S=tex.shape[0]; p=np.clip((huv*S).astype(int),0,S-1); hc=tex[p[:,1],p[:,0]]
c=hc[cKDTree(hv).query(V,workers=-1)[1]]
x,y,z=V.T; ax=np.abs(x); mx=c.max(1)
q=np.ones(len(V))
q[y<.5]=.5
head=(y>.845)&(ax<.09); q[head]=3.6
collar=(y>.78)&(y<=.86)&(ax<.07); q[collar]=2.2
face=(z>.02)&(y>.842)&(y<.935)&(ax<.05); q[face]=11
for ex in(-.026,.024): q[(np.hypot(x-ex,(y-.897)*1.3)<.016)&(z>.035)]=22
q[(np.hypot(x,y-.859)<.022)&(z>.04)]=15
q[(np.hypot(x,y-.875)<.014)&(z>.04)]=14
hand=(ax>.18)&(y<.53)&(y>.40); q[hand]=5.5
belt=(y>.54)&(y<.62)&(ax<.11); q[belt]=1.3
R=sp.coo_matrix((np.ones(len(T)*3),(np.r_[T[:,0],T[:,1],T[:,2]],np.r_[T[:,1],T[:,2],T[:,0]])),shape=(len(V),len(V))).tocsr(); R=R+R.T; R=sp.diags(1/np.maximum(np.asarray(R.sum(1)).ravel(),1))@R
for _ in range(10): q=.5*q+.5*(R@q)
m=ml.MeshSet(); m.add_mesh(ml.Mesh(V*10,T.astype(np.int32),v_scalar_array=q))
m.meshing_decimation_quadric_edge_collapse(targetfacenum=28800,qualitythr=.35,preserveboundary=True,preservenormal=True,preservetopology=False,optimalplacement=True,planarquadric=True,planarweight=.002,qualityweight=True)
m.meshing_repair_non_manifold_edges(); m.meshing_remove_unreferenced_vertices(); k=m.current_mesh(); A=k.vertex_matrix()/10; F=k.face_matrix()
C=A[F].mean(1); print('slim',len(A),len(F),'head',((C[:,1]>.845)&(np.abs(C[:,0])<.09)).sum(),'face',((C[:,2]>.02)&(C[:,1]>.842)&(C[:,1]<.935)&(np.abs(C[:,0])<.05)).sum(),'hands',((np.abs(C[:,0])>.18)&(C[:,1]<.53)&(C[:,1]>.40)).sum())
np.savez('low0.npz',v=A,t=F)
