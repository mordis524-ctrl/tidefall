"""The full model again, now as separate parts with one number each -> hi3.npz (full) and low0.npz (light).
0 body, closed below the crystals and with free teeth, 1-4 glass of sword, wheel, left crown, right crown, 5-8 the treasures as whole things, 9 the glowing beds below the glass"""
from seg import *
import pymeshlab as ml,trimesh
from trimesh.ray.ray_pyembree import RayMeshIntersector as RI
G=np.load('glass_hi.npz');P2,cut,flat=G['P2'],G['cut'],G['flat'];te=np.load('teeth.npz');qz=np.load('q.npz');tv=d['t'];wt=w[tv];ok=(wt[:,0]!=wt[:,1])&(wt[:,1]!=wt[:,2])&(wt[:,0]!=wt[:,2]);tv,wt=tv[ok],wt[ok]
c=cut[wt];same=(c[:,0]==c[:,1])&(c[:,1]==c[:,2]);ftag=np.where(same,c[:,0],0)
def frame(n): u=np.array([0,1,0])-n*n[1];u/=np.linalg.norm(u);return np.stack([np.cross(u,n),u,n],1)
def grown(q,n):
    a=np.zeros(nw);a[q]=1
    for _ in range(n): a=((A@a)+a>0).astype(float)
    return a>0
full=dict(v=[P2[w].astype(float)],n=[d['n'].astype(float)],uv=[d['uv'].astype(float)],t=[tv],tag=[ftag]);n0=len(w);low=[]
# --- treasures: the relief and its mirror picture, back to back, in the middle of the crystal
hi=P2[wt]
for k in range(4):
    q,cc,n=G[f'g{k}'],G['cc'][k],G['nn'][k];F=frame(n);tag=k+1;gm=trimesh.Trimesh(P2,T[(cut[T]==tag).all(1)],process=False);r=RI(gm)
    a=(P-cc)@F;base=np.percentile(a[q,2],4 if k<2 else 2);g1=grown(q,1);fi=np.where(g1[wt].all(1))[0];u,inv=np.unique(tv[fi],return_inverse=True);p=a[w[u]].copy();ce=(p[:,:2].max(0)+p[:,:2].min(0))/2;p[:,:2]-=ce;h=np.maximum(p[:,2]-base,0);ew=w[u][inv.reshape(-1,3)];e_=np.sort(np.r_[ew[:,:2],ew[:,1:],ew[:,[2,0]]],1);eu,ec=np.unique(e_,axis=0,return_counts=True);rim=np.isin(w[u],eu[ec==1]);h=np.where(rim&(h<(9 if k<2 else .45*np.percentile(h,99.5))),0,h)   # the two halves meet at the rim
    wide=np.ptp(p[:,0]);deep=np.percentile(h,99.5);dz=1.25 if k<2 else wide*.46/deep;h=h*dz          # a crown becomes round again
    N=d['n'][u].astype(float)@F;N[:,2]/=dz;N/=np.linalg.norm(N,axis=1,keepdims=True)
    # room inside: front and back of the glass for every place on the picture of the treasure
    X=np.linspace(-.09,.09,61);gu,gv=np.meshgrid(X,X,indexing='ij');O=cc+(gu.ravel()[:,None]+ce[0])*F[:,0]+(gv.ravel()[:,None]+ce[1])*F[:,1]
    def hit(s): loc,i,_=r.intersects_location(O+n*s*.3,np.tile(-n*s,(len(O),1)),multiple_hits=False);o=np.full(len(O),np.nan);o[i]=(loc-cc)@n;return o.reshape(61,61)
    fr,bk=hit(1),hit(-1);best=None
    for s in np.arange(1.05,.5,-.05):
        for du in np.arange(-.045,.046,.0075):
            for dv in np.arange(-.03,.061,.0075):
                i=np.clip(np.round((p[::7,0]*s+du+.09)/.003).astype(int),0,60);j=np.clip(np.round((p[::7,1]*s+dv+.09)/.003).astype(int),0,60);f_,b_=fr[i,j],bk[i,j];bad=np.isnan(f_)|np.isnan(b_);lowpart=p[::7,1]*s+dv< -.05 if k==0 else np.zeros(len(i),bool)
                H=h[::7]*s+.0035;lo_=np.where(bad,-9,b_+H);hi_=np.where(bad,9,f_-H);use=~bad&~lowpart
                if use.sum()<10: continue
                A_,B_=lo_[use],hi_[use];mid=np.median((f_+b_)[use]/2);zc=np.clip(mid,np.percentile(A_,99),max(np.percentile(A_,99),np.percentile(B_,1)));out=((zc<A_)|(zc>B_)).mean()+(bad&~lowpart).mean()
                sc=s-7*max(out-.01,0)-1.0*np.hypot(du,dv)
                if best is None or sc>best[0]: best=(sc,s,du,dv,zc,out)
    sc,s,du,dv,zc,out=best;print('treasure',k,'size',round(s,2),'moved',round(du,3),round(dv,3),'depth',round(zc,3),'sticking out',round(out,3),'room',np.nanmedian(fr-bk).round(3),'triangles',2*len(fi))
    at=lambda sg:cc+((np.c_[p[:,0]*s+du+ce[0],p[:,1]*s+dv+ce[1],zc+sg*(h*s+.0002)])@F.T);nr=lambda sg:(N*[1,1,sg])@F.T;t=inv.reshape(-1,3)
    for sg,tt in((1,t),(-1,t[:,::-1])): full['v'].append(at(sg));full['n'].append(nr(sg));full['uv'].append(d['uv'][u].astype(float));full['t'].append(tt+n0);full['tag'].append(np.full(len(t),5+k));n0+=len(u)
H={k:np.concatenate(v) if k in('v','n','uv','t') else np.concatenate(v) for k,v in full.items()};np.savez('hi3.npz',**H)
# --- light parts
q=np.full(nw,1.);x,y,z=P.T;tooth,eye,claw=(qz[k] for k in('tooth','eye','claw'))
q[(z>.52)&(np.abs(x)<.16)]=2.2;q[(z>.62)&(np.abs(x)<.12)]=3.2;q[smooth(eye,6)>.1]=14;q[smooth(tooth,3)>.3]=5;q[smooth(claw,3)>.3]=3.;q[(y<-.2)&(np.abs(x)>.15)]=np.maximum(q[(y<-.2)&(np.abs(x)>.15)],1.7);q[(y<-.05)&(np.abs(x)<.1)&(z<.5)]=.6
for _ in range(6): q=.5*q+.5*(R@q)
def slim(V,F,goal,q=None,bw=3.,close=0,small=12):
    s=ml.MeshSet();s.add_mesh(ml.Mesh(V*10,F.astype(np.int32),**({'v_scalar_array':q} if q is not None else {})));s.meshing_remove_unreferenced_vertices();s.meshing_repair_non_manifold_edges()
    if close: s.meshing_close_holes(maxholesize=close,newfaceselected=False)
    s.meshing_decimation_quadric_edge_collapse(targetfacenum=goal,qualitythr=.35,preserveboundary=True,boundaryweight=bw,preservenormal=True,preservetopology=False,optimalplacement=True,planarquadric=True,planarweight=.002,qualityweight=q is not None);s.meshing_remove_connected_component_by_face_number(mincomponentsize=small);s.meshing_repair_non_manifold_edges();s.meshing_repair_non_manifold_vertices();m=s.current_mesh();return m.vertex_matrix()/10,m.face_matrix().astype(int)
def loops(F):
    e=np.r_[F[:,:2],F[:,1:],F[:,[2,0]]];key=set(map(tuple,e));b=[(a,b_) for a,b_ in key if (b_,a) not in key];nx={};[nx.setdefault(a,[]).append(b_) for a,b_ in b];out=[]
    while nx:
        a=next(iter(nx));l=[a]
        while l[-1] in nx:
            c=nx[l[-1]].pop()
            if not nx[l[-1]]: del nx[l[-1]]
            if c==a: break
            l.append(c)
        out.append(l)
    return sorted(out,key=len,reverse=True)
V,F,TG=[],[],[];nn=0
def put(v,f,t): global nn;V.append(v);F.append(f+nn);TG.append(np.full(len(f),t));nn+=len(v)
fw=wt[ftag==0];jw=te['jaw'];L=jw[fw];# faces between a melted tooth and the other jaw go
key={tuple(sorted(t)) for t in T[te['cutface']]};keep=np.array([tuple(sorted(t)) not in key for t in fw]);print('tooth faces cut',(~keep).sum());fw=fw[keep]
for l in loops(fw):
    if len(l)<400 and P[l][:,2].min()>.7 or len(l)<4: continue
    l=l[::5];c=P2[l].mean(0);C_=c+(P2[l]-c)*1.035-np.array([0,.0012,0]);c2=c-np.array([0,.012,0]);m1=C_*.5+c2*.5-np.array([0,.004,0]);k=len(l);f=[];   # a shallow bed: rim, middle ring, center
    for i in range(k): j=(i+1)%k;f+=[(j,i,k+i),(j,k+i,k+j),(k+j,k+i,2*k)]
    fb=np.array(f);vb=np.vstack([C_,m1,c2]);up=np.cross(vb[fb][:,1]-vb[fb][:,0],vb[fb][:,2]-vb[fb][:,0])[:,1].sum();fb=fb if up>0 else fb[:,::-1];put(np.vstack([C_,m1,c2]),fb,9);print('bed',len(l),c.round(2),len(fb))
v0,f0=slim(P2,fw,30500,q,close=390);put(v0,f0,0)
for t,goal in((1,1100),(2,1300),(3,800),(4,800)): put(*slim(P2,wt[ftag==t],goal,bw=3.),t)
for t,goal in((5,1100),(6,2300),(7,1500),(8,1500)):
    k=H['tag']==t;u,i=np.unique(H['t'][k],return_inverse=True);vv=H['v'][u];_,a,b=np.unique(np.round(vv,6),axis=0,return_index=True,return_inverse=True);f=b.ravel()[i.reshape(-1,3)];f=f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])];put(*slim(vv[a],f,goal,bw=2.,small=6),t)
V,F,TG=np.vstack(V),np.vstack(F),np.concatenate(TG);np.savez('low0.npz',v=V,t=F,tag=TG);print('light',len(F),{int(t):int((TG==t).sum()) for t in np.unique(TG)})
