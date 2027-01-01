"""new UVs for the light body, then color, normals, roughness and the masks of the full model into them (from tools/atelier/rainbow/bake.py)"""
import sys,numpy as np,xatlas,trimesh,cv2
from trimesh.ray.ray_pyembree import RayMeshIntersector as RI
from scipy.spatial import cKDTree
from scipy import ndimage
import scipy.sparse as sp
from PIL import Image
STRIP=1.;n="g";S=2048
ss=lambda a,b,q:(lambda k:k*k*(3-2*k))(np.clip((q-a)/(b-a),0,1))
def normals(V,T):
    a=V[T];f=np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0]);N=np.zeros_like(V)
    fu=f/(np.linalg.norm(f,axis=1,keepdims=True)+1e-20)
    for k in range(3):
        e1=a[:,(k+1)%3]-a[:,k];e2=a[:,(k+2)%3]-a[:,k];an=np.arccos(np.clip((e1*e2).sum(1)/(np.linalg.norm(e1,axis=1)*np.linalg.norm(e2,axis=1)+1e-20),-1,1));np.add.at(N,T[:,k],fu*an[:,None])
    return N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-20)
l=np.load('low0.npz');P,T=l['v'],l['t'].astype(int);TG=l['tag'];N=normals(P,T)
# more texture for the face, a little less for the soles and the underside
HC=np.array([0,0.,.76]);r=np.linalg.norm((P-HC)*[1,1,.8],axis=1);k=1+.75*ss(.30,.17,r);Q=HC+(P-HC)*k[:,None]
at=xatlas.Atlas();at.add_mesh(Q.astype('f'),T.astype('u4'),N.astype('f'));co=xatlas.ChartOptions();co.max_cost=3.;co.normal_deviation_weight=1.6;co.max_iterations=4
po=xatlas.PackOptions();po.resolution=S;po.padding=max(3,S//512);po.bilinear=True;po.create_image=False;po.bruteForce=False
at.generate(co,po);tp=at.texels_per_unit
HT=int(S*(STRIP-.004));tp*=.8
for _ in range(9):
    po.resolution=0;po.texels_per_unit=tp;at=xatlas.Atlas();at.add_mesh(Q.astype('f'),T.astype('u4'),N.astype('f'));at.generate(co,po);print(at.width,at.height,tp)
    lo,hi=sorted((at.width,at.height));g=min(HT/lo,S/hi)
    if 1<=g<1.03: break
    tp*=g*.993
vm,ix,uv=at[0];print('charts',at.chart_count,'use',at.utilization,at.width,at.height,'verts',len(vm));uv=uv.astype(float);uv=uv[:,::-1].copy() if at.height>at.width else uv;uv[:,1]*=STRIP-.004;ix=ix.astype(int)
vt_=np.zeros(len(P),int);vt_[T]=TG[:,None];np.savez('low1.npz',v=P[vm],n=N[vm],uv=uv,t=ix,tag=vt_[vm][ix[:,0]],vtag=vt_[vm])
pv,nv_=P[vm],N[vm];px=uv*S;pos=np.zeros((S,S,3));nor=np.zeros((S,S,3));tid=np.full((S,S),-1);tan=np.zeros((len(ix),2,3))
for k,t in enumerate(ix):
    p=px[t];x0,y0=np.maximum(np.floor(p.min(0)).astype(int)-1,0);x1,y1=np.minimum(np.ceil(p.max(0)).astype(int)+1,S-1);xs,ys=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5);(ax,ay),(bx,by),(cx,cy)=p;D=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy)
    if abs(D)<1e-9: continue
    w0=((by-cy)*(xs-cx)+(cx-bx)*(ys-cy))/D;w1=((cy-ay)*(xs-cx)+(ax-cx)*(ys-cy))/D;w2=1-w0-w1;e=-.75/max(.7,abs(D)**.5);inn=(w0>=e)&(w1>=e)&(w2>=e);sub=tid[y0:y1+1,x0:x1+1];core=(w0>=0)&(w1>=0)&(w2>=0);i=inn&((sub<0)|core)
    W=np.stack([w0,w1,w2],-1);pos[y0:y1+1,x0:x1+1][i]=(W@pv[t])[i];nor[y0:y1+1,x0:x1+1][i]=(W@nv_[t])[i];sub[i]=k
    e1,e2=pv[t[1]]-pv[t[0]],pv[t[2]]-pv[t[0]];(u1,v1),(u2,v2)=uv[t[1]]-uv[t[0]],uv[t[2]]-uv[t[0]];q=u1*v2-u2*v1;tan[k]=((e1*v2-e2*v1)/q,(e2*u1-e1*u2)/q) if abs(q)>1e-14 else 0
used=tid>=0;I=np.where(used);p=pos[I];nn=nor[I];nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-12;print('texels',len(p))
d=np.load('hi3.npz');hv=d['v'].astype(float);ht=d['t'];huv=d['uv'].astype(float)
m=trimesh.Trimesh(hv,ht,process=False);r_=RI(m);fn=m.face_normals;ptag=np.load('low1.npz')['tag'][tid[I]]
bi=np.zeros(len(p),int);bp=p.copy()
def cast(reach):   # every part only looks at its own full model
    for g in np.unique(ptag):
        me=np.where(ptag==g)[0];hf=np.where(d['tag']==(0 if g==9 else g))[0];R_=RI(trimesh.Trimesh(hv,ht[hf],process=False));best=np.full(len(me),9.);b_=np.full(len(me),-1);q_=p[me].copy();pp,n_=p[me],nn[me]
        for o,dr in((pp+n_*reach,-n_),(pp-n_*.0001,n_),(pp+n_*.0001,-n_)):
            loc,i,f=R_.intersects_location(o,dr,multiple_hits=False);f=hf[f];D=np.linalg.norm(loc-pp[i],axis=1);ok=(np.einsum('ij,ij->i',fn[f],n_[i])>.15)&(D<reach)&(D<best[i]);i,f,loc,D=i[ok],f[ok],loc[ok],D[ok];best[i]=D;b_[i]=f;q_[i]=loc
        ms=np.where(b_<0)[0]
        if len(ms): c=hv[ht[hf]].mean(1);kt=cKDTree(c);_,j=kt.query(pp[ms],k=16);dot=np.einsum('ijk,ik->ij',fn[hf[j]],n_[ms]);j=j[np.arange(len(j)),np.argmax(dot>.2,1)];b_[ms]=hf[j];q_[ms]=c[j]
        print('part',g,len(me),'missed',len(ms));bi[me]=b_;bp[me]=q_
    return bi,bp
f,q=cast(.008)
a,b,c=(hv[ht[f][:,k]] for k in range(3));e0,e1,e2=b-a,c-a,q-a;d00=(e0*e0).sum(1);d01=(e0*e1).sum(1);d11=(e1*e1).sum(1);d20=(e2*e0).sum(1);d21=(e2*e1).sum(1);D=d00*d11-d01*d01+1e-20;b1=(d11*d20-d01*d21)/D;b2=(d00*d21-d01*d20)/D
B=np.clip(np.stack([1-b1-b2,b1,b2],1),0,1);B/=B.sum(1,keepdims=True);it=lambda a:np.einsum('ij,ij...->i...',B,a[ht[f]])
u=it(huv);hn=it(d['n'].astype(float));hn/=np.linalg.norm(hn,axis=1,keepdims=True)+1e-9
# the full model's own normal picture on top
def tex(im,u):
    s=im.shape[0];x=np.clip(u[:,0]*s-.5,0,s-1.001);y=np.clip(u[:,1]*s-.5,0,s-1.001);i,j=y.astype(int),x.astype(int);a,b=(y-i)[:,None],(x-j)[:,None];return (im[i,j]*(1-a)*(1-b)+im[i+1,j]*a*(1-b)+im[i,j+1]*(1-a)*b+im[i+1,j+1]*a*b)/255.
A=hv[ht];U=huv[ht];e1,e2=A[:,1]-A[:,0],A[:,2]-A[:,0];uu,vv=U[:,1]-U[:,0],U[:,2]-U[:,0];q_=uu[:,0]*vv[:,1]-vv[:,0]*uu[:,1];q_=np.where(np.abs(q_)<1e-16,1e-16,q_)[:,None];tx=(e1*vv[:,1:]-e2*uu[:,1:])/q_;by=(e2*uu[:,:1]-e1*vv[:,:1])/q_   # by: along +v (down the picture)
tx,by=tx[f],by[f];tx-=(tx*hn).sum(1,keepdims=True)*hn;tx/=np.linalg.norm(tx,axis=1,keepdims=True)+1e-12;by-=(by*hn).sum(1,keepdims=True)*hn+(by*tx).sum(1,keepdims=True)*tx;by/=np.linalg.norm(by,axis=1,keepdims=True)+1e-12
tn=tex(np.asarray(Image.open('t2.png'),np.float32),u)*2-1;hn=tx*tn[:,:1]-by*tn[:,1:2]+hn*np.maximum(tn[:,2:],.05);hn/=np.linalg.norm(hn,axis=1,keepdims=True)+1e-12
col=tex(np.asarray(Image.open('t0.jpg'),np.float32),u);orm=tex(np.asarray(Image.open('t1.png'),np.float32),u)
np.savez(f'{n}_raw.npz',I0=I[0],I1=I[1],q=q,p=p,n=nn,col=col,orm=orm,f=f,B=B)
tt=tan[tid[I]];tx=tt[:,0]-(tt[:,0]*nn).sum(1,keepdims=True)*nn;tx/=np.linalg.norm(tx,axis=1,keepdims=True)+1e-12;by_=-tt[:,1];by_=by_-(by_*nn).sum(1,keepdims=True)*nn-(by_*tx).sum(1,keepdims=True)*tx;by_/=np.linalg.norm(by_,axis=1,keepdims=True)+1e-12
nm=np.stack([(hn*tx).sum(1),(hn*by_).sum(1),np.maximum((hn*nn).sum(1),.05)],1);nm/=np.linalg.norm(nm,axis=1,keepdims=True)
np.save(f'{n}_nm.npy',nm.astype('f4'));np.save(f'{n}_used.npy',used)

# masks of the full model: gold, crystal, tooth, eye, claw; how thick a crystal is (light shines through where it is thin); folds
W=np.load('hi.npz')['w'];m0=np.load('m0.npz');qz=np.load('q.npz');Gz=np.load('glass_hi.npz');n0=len(W);out={}
for nm,a in(('gold',m0['gold']),('cr',m0['cr']),('tooth',qz['tooth']),('claw',qz['claw']),('flat',Gz['flat'])):
    h=np.zeros(len(hv));h[:n0]=a[W];h[n0:]=1. if nm=='gold' else 0.;out[nm]=it(h).astype('f4')
out['gold'][ptag<5]=0;out['gold'][ptag==9]=0;out['cr'][(ptag>0)&(ptag<5)]=1;out['cr'][ptag>=5]=0;out['tag']=ptag.astype('f4')
cr=out['cr']>.3;th=np.zeros(len(p));i=np.where(cr)[0];tot=np.zeros(len(i));rng=np.random.default_rng(1)
for k in range(6):
    dr=-nn[i]+rng.normal(0,.45,(len(i),3));dr/=np.linalg.norm(dr,axis=1,keepdims=True);o=q[i]-nn[i]*.002;hit=np.full(len(i),.25)
    loc,a,_=r_.intersects_location(o,dr,multiple_hits=False);hit[a]=np.minimum(np.linalg.norm(loc-o[a],axis=1),.25);tot+=hit
th[i]=tot/6;out['thick']=th.astype('f4')
step=1;ao=np.zeros(len(p))
for k in range(20):
    dr=rng.normal(size=(len(p),3));dr/=np.linalg.norm(dr,axis=1,keepdims=True);dr+=nn*1.02;dr/=np.linalg.norm(dr,axis=1,keepdims=True);o=p+nn*.003
    for a in range(0,len(p),500000):
        loc,i_,_=r_.intersects_location(o[a:a+500000],dr[a:a+500000],multiple_hits=False);dd=np.linalg.norm(loc-o[a+i_],axis=1);ao[a+i_]+=np.clip(1-dd/.13,0,1)
out['ao']=(1-ao/20).astype('f4')
low=np.load('low1.npz');gk=(ptag>0)&(ptag<5);i=np.where(gk)[0];out['edge']=np.zeros(len(p),'f4')
V0,T0=l['v'],l['t'].astype(int);FN=np.cross(V0[T0][:,1]-V0[T0][:,0],V0[T0][:,2]-V0[T0][:,0]);FN/=np.linalg.norm(FN,axis=1,keepdims=True)+1e-12;E={}
for k_ in np.where((TG>0)&(TG<5))[0]:
    for a_,b_ in((0,1),(1,2),(2,0)): E.setdefault(tuple(sorted((T0[k_,a_],T0[k_,b_]))),[]).append(k_)
pts=[];wt_=[]
for (a_,b_),k_ in E.items():
    if len(k_)!=2: continue
    an=1-FN[k_[0]]@FN[k_[1]]
    if an>.10:
        n_=max(2,int(np.linalg.norm(V0[a_]-V0[b_])/.0015));t_=np.linspace(0,1,n_)[:,None];pts.append(V0[a_]*(1-t_)+V0[b_]*t_);wt_.append(np.full(n_,min(1,(an-.06)/.30)))
pts=np.vstack(pts);wt_=np.concatenate(wt_);dd,j=cKDTree(pts).query(p[i],k=6);out['edge'][i]=(np.exp(-(dd/.0055)**2)*wt_[j]).max(1);print('edge points',len(pts))
np.savez('masks.npz',**out);print({k:(float(v.min()),float(v.mean()),float(v.max())) for k,v in out.items()})
