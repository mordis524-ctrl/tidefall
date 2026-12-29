"""welded full model -> ~29,000 triangles, more of them on face, hands, hair ends and rope"""
import numpy as np,pymeshlab as ml
from scipy.spatial import cKDTree
import scipy.sparse as sp
d=np.load('hi2.npz');v,t,w=d['v'],d['t'],d['weld'];C=np.load('cls.npz')['C'];nw=w.max()+1;f=np.zeros(nw,int);f[w]=np.arange(len(w));V=v[f];T=w[t];T=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2])]
c=C[f];x,y,z=V.T;mx=c.max(1);r,g,b=c.T;st=d['strand'][f]
q=np.ones(nw)
skin=(r-b>.13)&(mx>.40)&(r-g>.09);cream=(mx>.55)&(r-g<.11)&(r-b>.08)&(r-b<.36)
head=(y>.70)&(np.hypot(x,z)<.14)
q[head]=5;q[(y>.77)&(mx<.5)&(z<.05)]=3.4
face=(z>.045)&(y>.69)&(y<.90)&(np.abs(x)<.075);q[face]=11
for sg in(-1,1): q[(np.hypot(x-sg*.034,(y-.803)*1.3)<.024)&(z>.05)]=26
q[(np.hypot(x,y-.735)<.03)&(z>.06)]=16
q[(np.abs(x)>.07)&(np.abs(z+.005)<.035)&(y>.75)&(y<.82)&skin]=9
q[st]=10
hand=(np.abs(x)>.33)&(y<.13)&(y>-.14)&skin;q[hand]=6.5
rope=cream&(y>.17)&(y<.80)&~head&(b>.45);q[rope&(q<2)]=1.6
q[(y<.13)&~hand]=.45
q[(y>.1)&(y<.7)&(b>r+.05)]=.55
R=sp.coo_matrix((np.ones(len(T)*3),(np.r_[T[:,0],T[:,1],T[:,2]],np.r_[T[:,1],T[:,2],T[:,0]])),shape=(nw,nw)).tocsr();R=R+R.T;R=sp.diags(1/np.maximum(np.asarray(R.sum(1)).ravel(),1))@R
for _ in range(12): q=.5*q+.5*(R@q)
m=ml.MeshSet();m.add_mesh(ml.Mesh(V*10,T.astype(np.int32),v_scalar_array=q));m.meshing_remove_unreferenced_vertices()
m.meshing_decimation_quadric_edge_collapse(targetfacenum=28750,qualitythr=.35,preserveboundary=True,preservenormal=True,preservetopology=False,optimalplacement=True,planarquadric=True,planarweight=.002,qualityweight=True)
m.meshing_repair_non_manifold_edges();k=m.current_mesh();A=k.vertex_matrix()/10;F=k.face_matrix();print('slim',len(A),len(F))
for n,s in (('head y>.7',A[F].mean(1)[:,1]>.7),('hands',(np.abs(A[F].mean(1)[:,0])>.33)&(A[F].mean(1)[:,1]<.13)),('coat',(A[F].mean(1)[:,1]>.17)&(A[F].mean(1)[:,1]<.7)),('legs',(A[F].mean(1)[:,1]<.13)&(np.abs(A[F].mean(1)[:,0])<.33))): print(n,s.sum())
np.savez('low0.npz',v=A,t=F)
