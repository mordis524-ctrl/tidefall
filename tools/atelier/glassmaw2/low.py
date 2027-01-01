"""1,000,000 triangles -> about 35,000, more of them where one looks: face, teeth, claws, treasures"""
import numpy as np,pymeshlab as ml
from seg import *
m=np.load('m0.npz');D=np.load('hi2.npz');W2=D['w'];F2=D['f'];T2=W2[D['t']];T2=T2[(T2[:,0]!=T2[:,1])&(T2[:,1]!=T2[:,2])&(T2[:,0]!=T2[:,2])];V2=D['v'][F2];tag=D['tag'][F2]
# quality on the old welded points, then on to the new ones
x,y,z=P.T;q=np.full(nw,1.)
tooth=(B>.5)&(S<.35)&(z>.60)&(y<.09);eye=(H>44)&(H<75)&(S>.5)&(B>.4)&(z>.55);claw=(B>.42)&(S<.35)&(y<-.15)
head=(z>.52)&(np.abs(x)<.16);q[head]=2.2;q[(z>.62)&(np.abs(x)<.12)]=3.2;q[smooth(eye,6)>.1]=14;q[smooth(tooth,3)>.3]=5;q[smooth(claw,3)>.3]=3.
foot=(y<-.2)&(np.abs(x)>.15);q[foot]=np.maximum(q[foot],1.7);g_=smooth(m['gold'],2)>.2;q[g_]=7.;under=(y<-.05)&(np.abs(x)<.1)&(z<.5);q[under]=.6
for _ in range(6): q=.5*q+.5*(R@q)
print('teeth',tooth.sum(),'eyes',eye.sum(),[P[e].mean(0).round(3).tolist()+[len(e)] for e in parts(eye,60)[:4]],'claws',claw.sum())
np.savez('q.npz',tooth=tooth,eye=eye,claw=claw)
qa=np.zeros(len(D['v']));qa[:len(w)]=q[w];qa[D['tag']>0]=6.;qq=np.zeros(len(F2));qq[W2]=qa
s=ml.MeshSet();s.add_mesh(ml.Mesh(V2*10,T2.astype(np.int32),v_scalar_array=qq));s.meshing_remove_unreferenced_vertices();s.meshing_repair_non_manifold_edges()
s.meshing_decimation_quadric_edge_collapse(targetfacenum=36000,qualitythr=.35,preserveboundary=True,boundaryweight=2.,preservenormal=True,preservetopology=False,optimalplacement=True,planarquadric=True,planarweight=.002,qualityweight=True)
s.meshing_remove_connected_component_by_face_number(mincomponentsize=12);s.meshing_repair_non_manifold_edges();s.meshing_repair_non_manifold_vertices()
k=s.current_mesh();A_=k.vertex_matrix()/10;F=k.face_matrix();X=A_[F].mean(1);print('slim',len(A_),len(F))
for nm,i in(('head',X[:,2]>.52),('feet',X[:,1]<-.2),('crystals',(X[:,1]>.05)&(X[:,2]<.5)),('tail',X[:,2]<-.35),('belly',(X[:,1]<-.05)&(np.abs(X[:,0])<.1)&(X[:,2]<.5))): print(nm,i.sum())
np.savez('low0.npz',v=A_,t=F)
