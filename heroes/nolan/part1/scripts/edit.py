import numpy as np,trimesh
from scipy.spatial import cKDTree
from scipy.interpolate import CubicSpline
from trimesh.ray.ray_pyembree import RayMeshIntersector as R
d=np.load('hi.npz');v,t,uv,n=d['v'].astype(float),d['t'],d['uv'],d['n'].astype(float);c=np.load('cls.npz');C,th=c['C'],c['th']
nv=len(v);over=np.zeros((nv,4));x,y,z=v.T;mx=C.max(1);r_,g_,b_=C.T
def vote(who,src,rad=.006,k=24):
    """give 'who' the average colour of the nearest 'src' vertices"""
    a=np.where(src)[0];w=np.where(who)[0]
    if not len(w): return
    D,i=cKDTree(v[a]).query(v[w],k=k);q=1/(D+rad*.2)**2;over[w,:3]=(C[a][i]*q[...,None]).sum(1)/q.sum(1,keepdims=True);over[w,3]=1
ss=lambda a,b,q:(lambda k:k*k*(3-2*k))(np.clip((q-a)/(b-a),0,1))
skin=(r_-g_>.105)&(r_-b_>.13)&(mx>.40);dark=mx<.42;cream=(mx>.55)&(r_-g_<.10)&(r_-b_<.36)&(r_>=b_)
# ---- loose front strands: skin colour that bled onto them goes, single wrong dots too
strand=(th<.02)&(z>.045)&(y>np.where(np.abs(x)>.045,.768,.803))&(np.abs(x)<.095)
tr=cKDTree(v[strand]);D,_=tr.query(v,k=6);strand=(D[:,5]<.006)&(z>.045)&(y>np.where(np.abs(x)>.045,.768,.803))&(th<.03)
ids=np.where(strand)[0];gd=~skin[ids]&(dark[ids]|cream[ids]);isd=(dark[ids]&gd).astype(float)
kt=cKDTree(v[ids]);D,nb=kt.query(v[ids],k=120);q=gd[nb]*np.exp(-(D/.0045)**2);f=(isd[nb]*q).sum(1)/np.maximum(q.sum(1),1e-9)      # 1 = dark, 0 = cream
f=np.where(x[ids]>.056,0,np.where(x[ids]<.012,1,f));want=np.zeros(nv);stw=np.zeros(nv);want[ids]=1-f;stw[ids]=1.;cD=np.zeros((nv,3));cC=cD.copy()
for out_,src in((cD,strand&dark&~skin&(b_<r_+.03)),(cC,strand&cream&(mx>.72))):
    a=np.where(src)[0];_,i=cKDTree(v[a]).query(v[ids],k=16);out_[ids]=C[a][i].mean(1)
bx=(y>.812)&(y<.885)&(z>.06);fs=bx&skin&(((x>-.036)&(x<-.012))|((x>.022)&(x<.036)))&~strand;Q=lambda k:np.stack([np.ones(k.sum()),x[k],y[k],x[k]**2,y[k]**2,x[k]*y[k],x[k]**2*y[k],x[k]*y[k]**2],1);co=np.linalg.lstsq(Q(fs),z[fs],rcond=None)[0]
for _ in range(3): r=z[fs]-Q(fs)@co;g=np.abs(r)<.0012;co=np.linalg.lstsq(Q(fs)[g],z[fs][g],rcond=None)[0]
mid=bx&(x>-.010)&(x<.022)&(y<.872);h=np.zeros(nv);h[mid]=z[mid]-Q(mid)@co;print('forehead fit',np.abs(r[g]).max().round(5),'heights',np.percentile(h[mid],[5,50,95]).round(4))
flat=mid&(h<.0011);mid&=(h>=.0011);want[mid]=0;stw[mid]=1;a=np.where(strand&dark&(b_<r_+.03))[0];_,i=cKDTree(v[a]).query(v[mid],k=8);cD[mid]=C[a][i].mean(1);cC[mid]=cD[mid];print('middle strand',mid.sum())
print('strand',strand.sum(),'dark',(f>.5).sum())
# ---- skin flaps behind the ears are hair
cr=np.where(cream&(y>.60)&(y<.80)&((np.hypot(x,z)>.10)))[0];kc=cKDTree(v[cr]);D,_=kc.query(v,k=30)
back=(z<-.0325)&(np.abs(x)>.055)&(y>.735)&(y<.83)&(z>-.075)&(skin|((mx>.42)&~cream))&(D[:,12]>.012);hr=(mx<.33)&(y>.735)&(z<-.03)&(np.hypot(x,z)<.13)&(r_>b_);vote(back,hr);print('ear flaps',back.sum())
# ---- dark smears on the collar's rope
cr=np.where(cream&(y>.60)&(y<.80)&((np.hypot(x,z)>.10)))[0];kc=cKDTree(v[cr]);D,_=kc.query(v,k=30)
smear=~cream&(D[:,12]<.017)&(y>.60)&(b_<r_+.03)&~skin&(np.hypot(x,z)>.1085)&(y<.7725)&(mx<.6)
gold=(r_-b_>.25)&(mx>.45);smear&=~gold;good=np.zeros(nv,bool);good[cr]=True;vote(smear,good);print('rope smears',smear.sum());gd=gold&(y>.60)&(y<.77)&(np.hypot(x,z)>.075);D,_=cKDTree(v[gd]).query(v,k=20);sm=~gold&~cream&~skin&(D[:,12]<.013)&(y>.60)&(y<.76)&(mx<.45)&(b_<r_+.01)&np.where(z>-.045,(np.abs(x)>.0825)&(y>.68),np.hypot(x,z)>.098)&~smear;vote(sm,gd);print('gold smears',sm.sum())
# ---- little bumps on the temples: smoothed, clean skin
import scipy.sparse as sp
e=np.vstack([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]);_,w=np.unique(np.round(v,5),axis=0,return_inverse=True);w=w.ravel();nw=w.max()+1
Ad=sp.coo_matrix((np.ones(len(e)),(w[e[:,0]],w[e[:,1]])),shape=(nw,nw)).tocsr();Ad=((Ad+Ad.T)>0).astype(float);Lp=sp.diags(1/np.asarray(Ad.sum(1)).ravel())@Ad
first=np.zeros(nw,int);first[w]=np.arange(nv);W=v[first].copy()
for cy,cz,sg in((.810,.036,1),(.793,.046,-1)):
    f=ss(.017,.009,np.hypot(W[:,1]-cy,W[:,2]-cz))*(np.sign(W[:,0])==sg)*(th[first]>.03)
    for _ in range(150): W+= f[:,None]*(Lp@W-W)
    q=(np.hypot(y-cy,z-cz)<.014)&(np.sign(x)==sg)&~strand&(mx<.62)&(mx>.34)&(z>.028)&(y<cy+.02);sk=skin&(mx>.75)&(np.hypot(y-cy,z-cz)<.03)&(np.sign(x)==sg)&~strand
    if sg==1: vote(q&(np.abs(x)>.05)&((r_-b_)>.03),sk)
# ---- the head as seen from its middle
hair=(y>.76)&(mx<.5)&(r_>=b_-.02)&~strand
M=trimesh.Trimesh(v,t,process=False);ray=R(M);O=np.array([0,.855,-.01])
def onhead(p):
    p=np.atleast_2d(p);q=p-O;q/=np.linalg.norm(q,axis=1,keepdims=True);loc,i,f=ray.intersects_location(O+q*.4,-q,multiple_hits=False);out=np.zeros_like(p);nn=out.copy();out[i]=loc;nn[i]=M.face_normals[f];return out,nn
side=np.array([[.0855,.905],[.060,.922],[.0155,.935],[-.028,.929],[-.062,.910]])   # z,y read off the side picture
P=[]
for k,(zz,yy) in enumerate(side):
    if k==0: P.append([.019,yy,zz]);continue
    loc,i,f=ray.intersects_location([[.4,yy,zz]],[[-1,0,0]],multiple_hits=False);P.append(loc[0])
TIE=ray.intersects_location([[0,.822,-.4]],[[0,0,1]],multiple_hits=False)[0][0];P=np.array(P+[ray.intersects_location([[a,b,-.4]],[[0,0,1]],multiple_hits=False)[0][0] for a,b in((.0615,.879),(.044,.850),(.021,.8305))]+[TIE]);print('path',P.round(3).tolist())
q=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];cs=CubicSpline(q/q[-1],P);U=np.linspace(0,1,4000);L,Ln=onhead(cs(U))
from scipy.ndimage import gaussian_filter1d as gf
L=gf(L,48,axis=0,mode='nearest');Ln=gf(Ln,110,axis=0,mode='nearest');Ln/=np.linalg.norm(Ln,axis=1,keepdims=True);Tn=np.gradient(L,axis=0);Tn/=np.linalg.norm(Tn,axis=1,keepdims=True);Sd=np.cross(Ln,Tn)
wd=np.interp(U,[0,.06,.2,.45,.7,.88,.97,1],[.008,.017,.030,.036,.034,.023,.014,.012])/2
near=np.where((y>.78)&~strand)[0];D,i=cKDTree(L).query(v[near]);s=((v[near]-L[i])*Sd[i]).sum(1);al=((v[near]-L[i])*Tn[i]).sum(1);al=np.where(i<24,np.maximum(-al-.002,0),np.where(i>3970,np.maximum(al-.004,0),0));s=s+np.where(s<0,-1,1)*al*3;lock_s=np.full(nv,9.);lock_u=np.zeros(nv);ok=D<.06;lock_u[near]=U[i];lock_s[near]=np.where(ok,s/wd[i],np.where(s<0,-9,9))
V=W[w].copy();sn=np.clip(np.abs(lock_s),0,1);taper=np.interp(lock_u,[0,.12,.45,.9,1],[.0,.25,1,1,.6]);up=.0036*np.sqrt(1-sn**2)*taper*1*(lock_s<8);Nn=np.zeros_like(v);Nn[near]=Ln[i]
groove=-.0022*np.exp(-((np.abs(lock_s)-1.04)/.07)**2)*taper*(lock_s<8);V+=Nn*(up+groove)[:,None]
# ---- how much of the neighbourhood is rope (single dark dots on it go away later, dot by dot)
kr=cKDTree(v);sel=np.where((y>.60)&(y<.7725)&(np.hypot(x,z)>.1085))[0];_,i=kr.query(v[sel],k=60);rp=np.zeros(nv);rp[sel]=cream[i].mean(1);cR=np.zeros((nv,3));cR[sel]=(C[i]*cream[i][...,None]).sum(1)/np.maximum(cream[i].sum(1),1)[:,None]
sel=np.where((y>.62)&(y<.765)&(np.abs(x)>.0825)&(z>-.045))[0];_,i=kr.query(v[sel],k=80);rg=np.zeros(nv);rg[sel]=gold[i].mean(1);cG=np.zeros((nv,3));cG[sel]=(C[i]*gold[i][...,None]).sum(1)/np.maximum(gold[i].sum(1),1)[:,None]
# ---- hair gathers into the tie
q=V-TIE;rr=np.linalg.norm(q,axis=1);ang=np.arctan2(q[:,1],q[:,0]);G=np.array([0,-.12,-1.]);G/=np.linalg.norm(G);H=(y>.77)&(z<-.06)
rise=H*(.0105*np.exp(-(rr/.017)**2)+.0010*np.cos(ang*13+2*np.sin(ang*2))*ss(.055,.02,rr)*ss(.003,.012,rr));V+=G*rise[:,None]
# normals again
M2=trimesh.Trimesh(V,t,process=False);fn=M2.face_normals*M2.area_faces[:,None];Nw=np.zeros((nw,3))
for k in range(3): np.add.at(Nw,w[t[:,k]],fn)
Nw/=np.linalg.norm(Nw,axis=1,keepdims=True)+1e-12
np.savez('hi2.npz',v=V,n=Nw[w],uv=uv,t=t,over=over,lock_s=lock_s,lock_u=lock_u,tie=TIE,strand=strand,want=want,stw=stw,rp=rp,cR=cR,rg=rg,cG=cG,cD=cD,cC=cC,weld=w,rest=v)
