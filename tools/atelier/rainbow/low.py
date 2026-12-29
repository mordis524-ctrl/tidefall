"""full model -> cut the skates' undersides off, slim the body, keep detail where eyes go: python3 low.py r|u"""
import sys,numpy as np,pymeshlab as ml
import scipy.sparse as sp
n=sys.argv[1];d=np.load(f'{n}1.npz');v,t,w,c=d['v'].astype(float),d['t'],d['w'],d['c'].astype(float)
nw=w.max()+1;f=np.zeros(nw,int);f[w]=np.arange(len(w));V=v[f];C=c[f];T=w[t];T=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2])]
def lap(T,nv):
    i=np.r_[T[:,0],T[:,1],T[:,2]];j=np.r_[T[:,1],T[:,2],T[:,0]];R=sp.coo_matrix((np.ones(len(i)),(i,j)),shape=(nv,nv)).tocsr();R=((R+R.T)>0).astype(float);return sp.diags(1/np.maximum(np.asarray(R.sum(1)).ravel(),1))@R
R=lap(T,nw);x,y,z=V.T;r,g,b=C.T;mx=C.max(1);mn=C.min(1)
if n=='u':   # gum strings and drips: smooth the lumps out, teeth stay sharp
    pink=(r>g+.10)&(b>g+.03)&(r>.22);tooth=(mn>.33)&(r-b<.35);mouth=(z>.60)&(y<1.34)&(y>1.0)&(np.abs(x)<.3)
    s=(mouth&pink&~tooth).astype(float)
    hair=((z<.42)&(z>.05)&(y>1.12)&(np.abs(x)<.2))|(z<-.55);tip=hair&(mx-mn>.25);s=np.maximum(s,tip*.8)
    for _ in range(4): s=np.maximum(s*.6,R@s)
    s=s[:,None]*(1-tooth[:,None]);
    for _ in range(22): V=V+s*.55*(R@V-V);V=V-s*.57*(R@V-V)*.88
    print('smoothed',int((s>.4).sum()))
# parts under the soles go: chassis and wheels are built new
CUT=.104;keep=~((V[T][:,:,1]<CUT).any(1));T=T[keep]
q=np.full(nw,1.);sat=mx-mn
head=(z>.47)&(y>1.10)&(np.abs(x-.05)<.27);q[head]=3.2
wing=(np.abs(x)>.20)&(y>.86)&(z<.47)&(z>-.2);q[wing]=.75
hair=(z<-.60)&(np.abs(x)<.3)&(y>.3)|((z>-.05)&(z<.62)&(y>1.05)&(sat>.3)&~wing&((r>.55)|(g>.45)) if n=='r' else (z<-.62)&(y>.3));q[hair]=1.5
q[(y<.36)]=2.4
E={'r':((.153,1.39,.70),(.0,1.39,.72)),'u':((.12,1.425,.69),(-.05,1.425,.70))}[n]
if n=='r':
    eye=(z>.6)&(y>1.34)&(y<1.45)&(((r>.6)&(g>.45)&(b<.6))|((mx<.35)&(y>1.37)));q[eye]=9
    q[(z>.74)&(y<1.30)]=4.5
else:
    q[(z>.60)&(y>1.05)&(y<1.36)]=6;q[(z>.6)&(y>1.05)&(y<1.36)&(mn>.4)]=9
    q[(z>.6)&(y>1.36)&(y<1.48)&(r>.6)&(b>.35)]=5
    ant=(y>1.5)&(z>.30)&(z<.66)&(np.abs(x)>.05);q[ant]=np.maximum(q[ant],2.2)
for _ in range(10): q=.5*q+.5*(R@q)
m=ml.MeshSet();m.add_mesh(ml.Mesh(V*10,T.astype(np.int32),v_scalar_array=q));m.meshing_remove_unreferenced_vertices()
m.meshing_remove_connected_component_by_face_number(mincomponentsize=400);m.meshing_repair_non_manifold_edges();
m.meshing_close_holes(maxholesize=6000,newfaceselected=False)
print('cut',m.current_mesh().vertex_number(),m.current_mesh().face_number())
goal={'r':26000,'u':27500}[n]
m.meshing_decimation_quadric_edge_collapse(targetfacenum=goal,qualitythr=.35,preserveboundary=True,preservenormal=True,preservetopology=False,optimalplacement=True,planarquadric=True,planarweight=.002,qualityweight=True)
m.meshing_remove_connected_component_by_face_number(mincomponentsize=12);m.meshing_repair_non_manifold_edges();m.meshing_repair_non_manifold_vertices()
k=m.current_mesh();A=k.vertex_matrix()/10;F=k.face_matrix();X=A[F].mean(1)
print('slim',len(A),len(F));
for nm,s in(('head',(X[:,2]>.47)&(X[:,1]>1.1)),('wings',(np.abs(X[:,0])>.2)&(X[:,1]>.86)&(X[:,2]<.47)),('skates',X[:,1]<.34),('tail',X[:,2]<-.62)): print(nm,s.sum())
np.savez(f'{n}_low0.npz',v=A,t=F);np.savez(f'{n}_hiV.npz',V=V)
