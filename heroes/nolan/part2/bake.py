"""new UVs for the slim body and the knot, colour from the full model, and the paint fixes: finger cuts, warm skin, navy collar outside, cream streak, calm boots, dye zones"""
import sys,numpy as np,xatlas,trimesh,matplotlib.colors as mc
from trimesh.ray.ray_pyembree import RayMeshIntersector as R
from scipy.spatial import cKDTree
from scipy import ndimage,sparse as sp
from common import *
from knot import knot,noise,normals
S=int(sys.argv[1]) if len(sys.argv)>1 else 2048
TIE=np.array([0,.9005,-.0615]); KS=.90
h=np.load('hi.npz'); l=np.load('low0.npz'); A,F=l['v'],l['t']
KV,KT,KC,KK=knot(TIE,False); KV=TIE+(KV-TIE)*KS
# ---- raised strands of the cream streak over the back of his head, part 2 (they sit on the skull and don't swing) ----
def strands(nu,nv):
    PTH=np.array([(.022,.975,.040),(.027,.999,.008),(.030,.999,-.026),(.028,.980,-.058),(.022,.952,-.078),(.012,.922,-.088),(.003,.898,-.084)]); CT=np.array([0,.915,-.012])
    m=160; u=np.linspace(0,len(PTH)-1,m); path=np.stack([np.interp(u,np.arange(len(PTH)),PTH[:,i]) for i in range(3)],1); path=ndimage.gaussian_filter1d(path,6,axis=0,mode='nearest')
    ray=R(trimesh.Trimesh(h['v'],h['t'],process=False)); out=[]; tang=np.gradient(path,axis=0); side=np.cross(tang,path-CT); side/=np.linalg.norm(side,axis=1,keepdims=True)
    V=[]; Tr=[]; C=[]; o=0
    for k,(off,s0,s1,w,seed) in enumerate(((-.0068,.12,.66,.0031,11),(.0004,.30,.99,.0040,23),(.0064,.20,.80,.0031,37),(-.0036,.56,.98,.0029,53),(.0040,.04,.46,.0029,71))):
        i=np.linspace(s0*(m-1),s1*(m-1),nu*4); q=np.stack([np.interp(i,np.arange(m),path[:,a]) for a in range(3)],1); sd=np.stack([np.interp(i,np.arange(m),side[:,a]) for a in range(3)],1)
        t=np.linspace(0,1,nu*4); q=q+sd*(off+.0018*np.sin(t*5.5+seed))[:,None]; d=q-CT; d/=np.linalg.norm(d,axis=1,keepdims=True)
        loc,ri,_=ray.intersects_location(np.repeat(CT[None],len(d),0),d,multiple_hits=True); far=np.full(len(d),.055)
        np.maximum.at(far,ri,np.linalg.norm(loc-CT,axis=1)); far=ndimage.gaussian_filter1d(ndimage.maximum_filter1d(far,5),3,mode='nearest')
        pts=CT+d*(far+.0004+.0016*np.sin(np.pi*t))[:,None]; pts=pts[np.linspace(0,len(pts)-1,nu).round().astype(int)]; uu=np.linspace(0,1,nu)
        T_=np.gradient(pts,axis=0); T_/=np.linalg.norm(T_,axis=1,keepdims=True); N_=pts-CT; N_-=(N_*T_).sum(1,keepdims=True)*T_; N_/=np.linalg.norm(N_,axis=1,keepdims=True); X=np.cross(T_,N_)
        a=np.linspace(0,2*np.pi,nv,endpoint=False); a,U=np.meshgrid(a,uu); r=w*np.sin(np.pi*np.clip(U*.9+.06,0,1))**.75
        v=pts[:,None]+r[...,None]*(np.cos(a)[...,None]*X[:,None]+.45*np.sin(a)[...,None]*N_[:,None])
        g=np.arange(nu*nv).reshape(nu,nv); g2=np.roll(g,-1,1); quad=[z.ravel() for z in (g[:-1],g2[:-1],g2[1:],g[1:])]; tri=np.vstack([np.stack([quad[0],quad[1],quad[2]],1),np.stack([quad[0],quad[2],quad[3]],1)])
        v=v.reshape(-1,3); cen=pts[np.repeat(np.arange(nu),nv)]; f0,f1,f2=(v[tri[:,j]] for j in range(3))
        if np.einsum('ij,ij->i',f0-cen[tri[:,0]],np.cross(f1-f0,f2-f0)).sum()<0: tri=tri[:,::-1]
        col=(.70+.34*noise(a*3.1+seed))*(.86+.20*noise(U*7+a+seed*3)); C.append(col.reshape(-1)); V.append(v); Tr.append(tri+o); o+=len(v)
    return np.vstack(V),np.vstack(Tr),np.concatenate(C)
SV,ST,SC=strands(13,6)
P=np.vstack([A,KV,SV]); T=np.vstack([F,KT+len(A),ST+len(A)+len(KV)]); part=np.r_[np.zeros(len(F),int),np.ones(len(KT),int),np.full(len(ST),2)]; N=np.vstack([normals(A,F),normals(KV,KT),normals(SV,ST)]); print('triangles',len(T),'knot',len(KT),'strands',len(ST))
def grow(p):
    y=p[:,1]; z=p[:,2]; ax=np.abs(p[:,0]); k=lambda a,b,q:(lambda t:t*t*(3-2*t))(np.clip((q-a)/(b-a),0,1))
    head=k(.835,.855,y); face=head*k(.0,.035,z)*k(.955,.93,y); hand=k(.17,.19,ax)*k(.545,.52,y)*k(.39,.41,y)
    g=1+.7*head+2.0*face+.5*hand; o=np.array([0,.9,0]); q=p.copy(); b=head>0; q[b]=o+(p[b]-o)*g[b,None]; a=(head==0)&(g>1); q[a]=p[a]*g[a,None]; return q
Q=grow(P); Q[len(A):len(A)+len(KV)]=(P[len(A):len(A)+len(KV)]-TIE)*2.2+[0,3,0]; Q[len(A)+len(KV):]=P[len(A)+len(KV):]*1.2+[3,0,0]
at=xatlas.Atlas(); at.add_mesh(Q.astype('f'),T.astype('u4'),N.astype('f')); co=xatlas.ChartOptions(); co.max_cost=3.2; co.normal_deviation_weight=1.6; co.max_iterations=4
po=xatlas.PackOptions(); po.resolution=S; po.padding=max(3,S//512); po.bruteForce=False; po.bilinear=True; po.create_image=False
at.generate(co,po); vm,ix,uv=at[0]; ix=ix.astype(int); uv=uv.astype(float); print('charts',at.chart_count,'size',at.width,at.height,'verts',len(vm))
if uv.max()>1.5: uv/=[at.width,at.height]
# texels
px=uv*S; pos=np.zeros((S,S,3)); nor=np.zeros((S,S,3)); tid=np.full((S,S),-1); pv,nv=P[vm],N[vm]
for k,t in enumerate(ix):
    p=px[t]; x0,y0=np.maximum(np.floor(p.min(0)).astype(int)-1,0); x1,y1=np.minimum(np.ceil(p.max(0)).astype(int)+1,S-1); xs,ys=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5); (ax_,ay),(bx,by),(cx,cy)=p; D=(by-cy)*(ax_-cx)+(cx-bx)*(ay-cy)
    if abs(D)<1e-9: continue
    w0=((by-cy)*(xs-cx)+(cx-bx)*(ys-cy))/D; w1=((cy-ay)*(xs-cx)+(ax_-cx)*(ys-cy))/D; w2=1-w0-w1; e=-.75/max(.7,abs(D)**.5); inn=(w0>=e)&(w1>=e)&(w2>=e); sub=tid[y0:y1+1,x0:x1+1]; core=(w0>=0)&(w1>=0)&(w2>=0); i=inn&((sub<0)|core)
    W=np.stack([w0,w1,w2],-1); pos[y0:y1+1,x0:x1+1][i]=(W@pv[t])[i]; nor[y0:y1+1,x0:x1+1][i]=(W@nv[t])[i]; sub[i]=k
used=tid>=0; I=np.where(used); p=pos[I]; n=nor[I]; n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12; pt=part[tid[I]]; print('texels',len(p))
hv,ht,huv=h['v'],h['t'],h['uv']
def cast(v,t,p,n,reach):
    m=trimesh.Trimesh(v,t,process=False); r=R(m); fn=m.face_normals; best=np.full(len(p),9.); bi=np.full(len(p),-1); bp=p.copy()
    for o,dr in((p+n*reach,-n),(p-n*.0002,n),(p+n*.0002,-n)):
        for a in range(0,len(p),400000):
            loc,i,f=r.intersects_location(o[a:a+400000],dr[a:a+400000],multiple_hits=False); i=i+a; D=np.linalg.norm(loc-p[i],axis=1); ok=(np.einsum('ij,ij->i',fn[f],n[i])>.15)&(D<reach)&(D<best[i]); i,f,loc,D=i[ok],f[ok],loc[ok],D[ok]; best[i]=D; bi[i]=f; bp[i]=loc
    miss=np.where(bi<0)[0]
    if len(miss):
        c=v[t].mean(1); k=cKDTree(c); _,j=k.query(p[miss],k=24); dot=np.einsum('ijk,ik->ij',fn[j],n[miss]); j=j[np.arange(len(j)),np.argmax(dot>.2,1)]; bi[miss]=j; bp[miss]=c[j]; best[miss]=np.linalg.norm(c[j]-p[miss],axis=1)
    return bi,bp,best
body=pt==0; f,q,dist=cast(hv,ht,p[body],n[body],.012)
a_,b_,c_=(hv[ht[f][:,k]] for k in range(3)); e0,e1,e2=b_-a_,c_-a_,q-a_; d00=(e0*e0).sum(1); d01=(e0*e1).sum(1); d11=(e1*e1).sum(1); d20=(e2*e0).sum(1); d21=(e2*e1).sum(1); D=d00*d11-d01*d01+1e-20; w1=(d11*d20-d01*d21)/D; w2=(d00*d21-d01*d20)/D; w=np.clip(np.stack([1-w1-w2,w1,w2],1),0,1); w/=w.sum(1,keepdims=True)
u=np.einsum('ij,ijk->ik',w,huv[ht[f]])
tex=np.asarray(Image.open('src/tex.png'),np.float32); s_=tex.shape[0]; X=np.clip(u[:,0]*s_-.5,0,s_-1.001); Y=np.clip(u[:,1]*s_-.5,0,s_-1.001); i,j=Y.astype(int),X.astype(int); a,b=(Y-i)[:,None],(X-j)[:,None]
c=(tex[i,j]*(1-a)*(1-b)+tex[i+1,j]*a*(1-b)+tex[i,j+1]*(1-a)*b+tex[i+1,j+1]*a*b)/255.; c=np.clip(c.astype(float),0,1)
pb,nb=p[body],n[body]; x,y,z=pb.T; ax=np.abs(x)
hsv=mc.rgb_to_hsv(c); H,Sa,V=hsv[:,0]*360,hsv[:,1],hsv[:,2]; lum=c@[.299,.587,.114]
sm=lambda a,b,q:(lambda t:t*t*(3-2*t))(np.clip((q-a)/(b-a),0,1))
# ---- the faces the finger cuts opened: plain skin ----
hand=(ax>.175)&(y<.535)&(y>.40); skinmed=np.median(c[hand&(dist<.0002)&(y<.5)],0); cut=(ax>.175)&(y<.478)&(y>.40)&(dist>.00022); dark=(ax>.175)&(y<.474)&(y>.40)&(lum<skinmed@[.299,.587,.114]*.62)
c[cut|dark]=skinmed*np.where(dark[cut|dark],.90,.94)[:,None]; print('finger cut texels',int(cut.sum()),'dark lines',int(dark.sum()))
hsv=mc.rgb_to_hsv(c); H,Sa,V=hsv[:,0]*360,hsv[:,1],hsv[:,2]; lum=c@[.299,.587,.114]
# ---- the outside of the collar: navy ----
cl=np.load('collar.npz'); ids=cl['ids']; out=cl['out']; m=len(ids); Tw=h['weld'][ht]
E=np.sort(np.vstack([Tw[ids][:,[0,1]],Tw[ids][:,[1,2]],Tw[ids][:,[2,0]]]),1); fid=np.r_[np.arange(m),np.arange(m),np.arange(m)]; key=E[:,0]*10**7+E[:,1]; o=np.argsort(key,kind='stable'); same=key[o][1:]==key[o][:-1]
G=sp.coo_matrix((np.ones(same.sum()),(fid[o][1:][same],fid[o][:-1][same])),(m,m)).tocsr(); G=G+G.T; G=sp.diags(1/np.maximum(np.asarray(G.sum(1)).ravel(),1))@G
lab=(out>.08).astype(float)
for _ in range(14): lab=.5*lab+.5*(G@lab)
isout=np.zeros(len(ht)); isout[ids]=lab
near=ndimage.binary_dilation  # (unused)
rad=np.stack([x,z+.012],1); rad/=np.linalg.norm(rad,axis=1,keepdims=True)+1e-9
collar_zone=(y>.762)&(y<.869)&(ax<.095)&(z<.075)&(np.hypot(x,z+.012)<.11)
goldish=(H>24)&(H<64)&(Sa>.22)&(V>.30)
navy=collar_zone&goldish&(isout[f]>.5)&(Sa>.33)
# clean it: drop the specks on the rope, close pin holes (in texels)
k=np.zeros((S,S),bool); k[I[0][body][navy],I[1][body][navy]]=True; k=ndimage.binary_closing(ndimage.binary_opening(k,iterations=2),iterations=2); navy=k[I[0][body],I[1][body]]&collar_zone&(isout[f]>.5)&(Sa>.18)
blue_med=np.median(c[(y>.64)&(y<.76)&(z<-.03)&(H>200)&(H<240)&(Sa>.45)],0); NAVY=blue_med*.90
gold_lum=np.median(lum[collar_zone&goldish])
k=np.zeros((S,S),bool); k[I[0][body][navy],I[1][body][navy]]=True; k=ndimage.binary_dilation(k,iterations=6); navy|=k[I[0][body],I[1][body]]&collar_zone&goldish&(Sa>.36)&(isout[f]>.15)
c[navy]=np.clip(NAVY*np.clip(lum[navy]/gold_lum,.70,1.18)[:,None],0,1); print('navy texels',int(navy.sum()),'navy',np.round(NAVY*255))
# ---- skin: warmer, to sit beside Nell ----
skinw=sm(.07,.12,c[:,0]-c[:,1])*sm(.16,.24,Sa)*sm(.75,.62,Sa)*sm(.45,.58,V)*np.where((H<31)|(H>345),1,0)*((y<.95)&~((y>.855)&((z<-.02)&(lum<.4))))
target=np.array([232,172,138])/255; now=np.median(c[(skinw>.9)&(y>.855)&(y<.93)&(z>.035)&(ax<.045)],0); ratio=target/now
c=np.clip(c*(1+(ratio-1)*skinw[:,None]),0,1); print('skin from',np.round(now*255),'ratio',np.round(ratio,3))
# ---- boots: no painted shine ----
boot=(y<.215)&(H>8)&(H<40)&(Sa>.2); L=c@[.299,.587,.114]; base=np.median(L[boot]); basec=np.median(c[boot&(np.abs(L-base)<.02)],0)
top=base*1.05; over=boot&(L>top); newL=top+(L[over]-top)*.10; keep=c[over]*(newL/L[over])[:,None]; tw=sm(top,base*1.3,L[over])[:,None]; c[over]=keep*(1-tw)+basec*(newL/(basec@[.299,.587,.114]))[:,None]*tw; print('boot shine texels',int(over.sum()),'of',int(boot.sum()))
# ---- the cream streak, from the lock in front all the way back into the knot ----
hsv=mc.rgb_to_hsv(c); H,Sa,V=hsv[:,0]*360,hsv[:,1],hsv[:,2]; lum=c@[.299,.587,.114]
facebox=(z>.028)&(y<.948)&(ax<.05)
hair=(y>.842)&(ax<.11)&~facebox&~collar_zone|(y>.868)&(ax<.11)&~facebox
brown=hair&(V<.46)&(c[:,0]>=c[:,2]-.02)&~((c[:,0]-c[:,1]>.13)&(V>.40))
cream=hair&(V>.55)&(Sa<.22)
PATH=np.array([(.022,.975,.040),(.027,.999,.008),(.030,.999,-.026),(.028,.980,-.058),(.022,.952,-.078),(.012,.922,-.088),(.003,.898,-.084)]); W=np.array([.0135,.0130,.0118,.0105,.0092,.0076,.0060])
CTR=np.array([0,.915,-.012]); RAD=.075
fine=np.vstack([PATH[k]+(PATH[k+1]-PATH[k])*np.linspace(0,1,60)[:,None] for k in range(len(PATH)-1)]); fw=np.interp(np.linspace(0,len(W)-1,len(fine)),np.arange(len(W)),W); fd=fine-CTR; fd/=np.linalg.norm(fd,axis=1,keepdims=True)
fs=np.r_[0,np.cumsum(np.linalg.norm(np.diff(fine,axis=0),axis=1))]
def around(q):
    dq=q-CTR; dq/=np.linalg.norm(dq,axis=1,keepdims=True)+1e-12; tree=cKDTree(fd); d_,i_=tree.query(dq)
    tang=np.gradient(fd,axis=0); tang/=np.linalg.norm(tang,axis=1,keepdims=True)+1e-12; side=np.cross(tang,fd); side/=np.linalg.norm(side,axis=1,keepdims=True)+1e-12
    return d_*RAD, ((dq-fd[i_])*side[i_]).sum(1)*RAD, fs[i_], fw[i_]
lat,bs,bl,bw=around(pb)
edge=bw*(1+.34*(noise(bs*420+bl*45+200)-.5)+.16*(noise(bs*1300+bl*70+900)-.5))
k_=np.clip((edge-lat)/.0040,0,1)*brown*((pb[:,1]>.874)|(pb[:,2]<-.05))
# strands: dark hair runs through the cream here and there, more toward its edges, as in the lock in front
gapn=.6*noise(bs*1500+bl*22+3100)+.4*noise(bs*3400+bl*50+4100); k_=k_*(1-.85*np.clip((gapn-(.66-.14*np.clip(lat/np.maximum(bw,1e-4),0,1)))/.09,0,1))
creamc=np.median(c[cream&(y>.93)&(z>0)],0); brmed=np.median(lum[brown])
st=.55*noise(bs*900+bl*18+1500)+.45*noise(bs*2600+bl*35+2500); st=np.clip((st-.5)*1.9+.5,0,1); shade=np.clip((lum/brmed)**.65,.62,1.16)
cr=creamc[None,:]*np.array([1.0,.975,.925])*((.68+.40*st)*shade*(1-.14*np.clip((lat/np.maximum(bw,1e-4)-.55)/.45,0,1)))[:,None]; cr=np.clip(cr,0,1)
c=c*(1-k_[:,None])+cr*k_[:,None]; print('streak texels',int((k_>.5).sum()),'cream',np.round(creamc*255))
streak=(k_>.5)|cream
col=np.zeros((len(p),3)); col[body]=np.clip(c,0,1)
# ---- the knot: its own colours, darkened to his hair, with a strand of cream wrapped over it ----
V2,TT,C2,K2=knot(TIE,True); V2=TIE+(V2-TIE)*KS; NN=normals(V2,TT); a=pt==1; bb=pt==2; kf,kq,_=cast(V2,TT,p[a],n[a],.01)
a0,b0,c0=(V2[TT[kf][:,k]] for k in range(3)); e0,e1,e2=b0-a0,c0-a0,kq-a0; d00=(e0*e0).sum(1); d01=(e0*e1).sum(1); d11=(e1*e1).sum(1); d20=(e2*e0).sum(1); d21=(e2*e1).sum(1); D=d00*d11-d01*d01+1e-20; w1=(d11*d20-d01*d21)/D; w2=(d00*d21-d01*d20)/D; w=np.clip(np.stack([1-w1-w2,w1,w2],1),0,1); w/=w.sum(1,keepdims=True)
kc=np.einsum('ij,ijk->ik',w,C2[TT[kf]]); kp=K2[TT[kf][:,0]]; hairmed=np.median(c[brown&~(k_>.1)],0); isH=(kp!=1); ref=np.median(kc[isH]@[.299,.587,.114])
kc[isH]=hairmed*((kc[isH]@[.299,.587,.114])/ref)[:,None]
kb=p[a]; xo=kb[:,0]-.0030-.42*(TIE[1]-kb[:,1])+9.*(TIE[1]-kb[:,1]-.014)**2; ks=np.clip((.0056*(1+.35*(noise(kb[:,1]*900+70)-.5))-np.abs(xo))/.0040,0,1)*(kp==0); ks=ks*(1-.8*np.clip((noise(xo*1700+kb[:,1]*60+3100)-.57)/.12,0,1))
st2=.55*noise(xo*900+kb[:,1]*120+1500)+.45*noise(xo*2300+2500); kl=np.clip((kc@[.299,.587,.114])/(hairmed@[.299,.587,.114]),.7,1.12)
kcr=creamc*np.array([1.0,.975,.925])*((.66+.40*np.clip((st2-.5)*1.9+.5,0,1))*kl)[:,None]; kc=kc*(1-ks[:,None])+np.clip(kcr,0,1)*ks[:,None]; kstreak=ks>.5
col[a]=np.clip(kc,0,1)
# ---- the raised strands: the cream of the lock in front, lighter and darker along each ----
sf,sq,_=cast(SV,ST,p[bb],n[bb],.01); sh=SC[ST[sf]].mean(1); col[bb]=np.clip(creamc*np.array([1.0,.975,.925])*sh[:,None],0,1)
# ---- what can be dyed ----
Z2=bb; c=col[body]; hsv=mc.rgb_to_hsv(c); H,Sa,V=hsv[:,0]*360,hsv[:,1],hsv[:,2]
coat=(y>.61)&(y<.87)&(ax<.17)
blue=coat&(H>195)&(H<245)&(Sa>.48)
warm=(H>22)&(H<55)
cuff=(x>.10)&(y>.60)&(y<.715)
lining=((collar_zone&~navy&~hair)|cuff)&(H>28)&(H<58)&(Sa>.30)&(V>.45)
brass=(z>.028)&(y>.645)&(y<.775)&(ax>.012)&(ax<.095)&(H>28)&(H<52)&(Sa>.38)&(V>.42)&~lining
ropecol=(H>20)&(H<52)&(Sa>.09)&(Sa<.40)&(V>.42)
rope=ropecol&~lining&~brass&(((y>.61)&(y<.87)&(ax<.115)&~(hair&(y>.87)))|((y>.535)&(y<.615)&(ax<.105)))&(skinw<.3)
# the white shirt is not rope: smoothed over a few millimeters it is pale and bright, the braided rope is darker and warmer
cand=np.where(rope)[0]; pc=p[body][cand]; tr=cKDTree(pc[::3]); _,nb=tr.query(pc,k=40); sS=Sa[cand][::3][nb].mean(1); sV=V[cand][::3][nb].mean(1)
shirt=np.zeros(len(rope),bool); shirt[cand]=(sS<.19)&(sV>.80)&(pc[:,1]>.61)&(pc[:,1]<.87)&(np.abs(pc[:,0])<.10); rope=rope&~shirt; print('shirt texels left out of the rope',int(shirt.sum()),'rope',int(rope.sum()))
Z=np.zeros((len(p),7),bool)
for k,m_ in enumerate((blue,rope,brass,lining,brown&(k_<.5),streak&hair,navy)): Z[body,k]=m_
Z[a,4]=isH&~kstreak; Z[a,5]=kstreak; Z[bb,5]=True
j_=ndimage.distance_transform_edt(~used,return_distances=False,return_indices=True)
def full(vals,ch):
    k=np.zeros((S,S,ch),np.float32); k[I]=vals; return k[j_[0],j_[1]]
img=lambda a: Image.fromarray(np.uint8(np.clip(a,0,1)*255+.5))
img(full(col,3)).save('n_color.png'); masks=full(Z.astype(np.float32),7)>.5
np.savez_compressed('masks.npz',m=masks)
np.savez('low1.npz',v=P[vm],n=N[vm],uv=uv,t=ix,part=part,src=vm,tie=TIE)
print({nm:int(masks[...,k].sum()) for k,nm in enumerate(('blue','rope','brass','lining','hair','cream','navy'))})
