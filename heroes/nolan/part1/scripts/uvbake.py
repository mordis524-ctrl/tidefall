"""new UVs, then colour, normals and surface numbers of the full model into them: python3 uvbake.py [size]"""
import sys,numpy as np,xatlas,trimesh
from trimesh.ray.ray_pyembree import RayMeshIntersector as R
from scipy.spatial import cKDTree
from scipy import ndimage
from PIL import Image
from knot import *
Image.MAX_IMAGE_PIXELS=None
S=int(sys.argv[1]) if len(sys.argv)>1 else 2048
d=np.load('hi2.npz');l=np.load('low0.npz');A,F=l['v'],l['t'];KV,KT,_,KP=knot(d['tie'],False)
P=np.vstack([A,KV]);T=np.vstack([F,KT+len(A)]);part=np.r_[np.zeros(len(F),int),1+KP[KT[:,0]]];N=np.vstack([normals(A,F),normals(KV,KT)]);print('tris',len(T))
# bigger charts for the face: scale before unwrapping
def grow(p):
    y=p[:,1];z=p[:,2];s=lambda a,b,q:(lambda k:k*k*(3-2*k))(np.clip((q-a)/(b-a),0,1));h=s(.66,.72,y);f=h*s(.0,.05,z)*s(.93,.90,y);k=1+.6*h+2.3*f+.35*s(.30,.35,np.abs(p[:,0]))*s(.16,.12,y);o=np.array([0,.8,0]);q=p.copy();b=h>0;q[b]=o+(p[b]-o)*k[b,None]
    a=(h==0)&(k>1);q[a]=p[a]*k[a,None];return q
Q=grow(P);Q[len(A):]=(P[len(A):]-d['tie'])*1.9+[0,2,0]
at=xatlas.Atlas();at.add_mesh(Q.astype('f'),T.astype('u4'),N.astype('f'));co=xatlas.ChartOptions();co.max_cost=3.2;co.normal_deviation_weight=1.6;co.max_iterations=4
po=xatlas.PackOptions();po.resolution=S;po.padding=max(3,S//512);po.bruteForce=False;po.bilinear=True;po.create_image=False
at.generate(co,po);vm,ix,uv=at[0];print('charts',at.chart_count,'use',round(at.utilization,3) if not hasattr(at.utilization,'__len__') else at.utilization,at.width,at.height,'verts',len(vm))
uv=uv.astype(float);np.savez('low1.npz',v=P[vm],n=N[vm],uv=uv,t=ix.astype(int),part=part,src=vm)
# texels
px=uv*S;pos=np.zeros((S,S,3));nor=np.zeros((S,S,3));tid=np.full((S,S),-1);tan=np.zeros((len(ix),2,3));pv,nv_=P[vm],N[vm]
for k,t in enumerate(ix):
    p=px[t];x0,y0=np.maximum(np.floor(p.min(0)).astype(int)-1,0);x1,y1=np.minimum(np.ceil(p.max(0)).astype(int)+1,S-1);xs,ys=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5);(ax,ay),(bx,by),(cx,cy)=p;D=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy)
    if abs(D)<1e-9: continue
    w0=((by-cy)*(xs-cx)+(cx-bx)*(ys-cy))/D;w1=((cy-ay)*(xs-cx)+(ax-cx)*(ys-cy))/D;w2=1-w0-w1;e=-.75/max(.7,abs(D)**.5);inn=(w0>=e)&(w1>=e)&(w2>=e);sub=tid[y0:y1+1,x0:x1+1];core=(w0>=0)&(w1>=0)&(w2>=0);i=inn&((sub<0)|core)
    W=np.stack([w0,w1,w2],-1);pos[y0:y1+1,x0:x1+1][i]=(W@pv[t])[i];nor[y0:y1+1,x0:x1+1][i]=(W@nv_[t])[i];sub[i]=k
    e1,e2=pv[t[1]]-pv[t[0]],pv[t[2]]-pv[t[0]];(u1,v1),(u2,v2)=uv[t[1]]-uv[t[0]],uv[t[2]]-uv[t[0]];q=u1*v2-u2*v1;tan[k]=((e1*v2-e2*v1)/q,(e2*u1-e1*u2)/q) if abs(q)>1e-14 else 0
used=tid>=0;I=np.where(used);p=pos[I];n=nor[I];n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12;pt=part[tid[I]];print('texels',len(p))
def cast(v,t,p,n,reach):
    """nearest surface along the normal, both ways, that faces the same way -> triangle, point"""
    m=trimesh.Trimesh(v,t,process=False);r=R(m);fn=m.face_normals;best=np.full(len(p),9.);bi=np.full(len(p),-1);bp=p.copy()
    for o,dr in((p+n*reach,-n),(p-n*.0002,n),(p+n*.0002,-n)):
        for a in range(0,len(p),400000):
            loc,i,f=r.intersects_location(o[a:a+400000],dr[a:a+400000],multiple_hits=False);i=i+a;D=np.linalg.norm(loc-p[i],axis=1);ok=(np.einsum('ij,ij->i',fn[f],n[i])>.15)&(D<reach)&(D<best[i]);i,f,loc,D=i[ok],f[ok],loc[ok],D[ok];best[i]=D;bi[i]=f;bp[i]=loc
    miss=np.where(bi<0)[0]
    if len(miss):
        c=v[t].mean(1);k=cKDTree(c);_,j=k.query(p[miss],k=24);dot=np.einsum('ijk,ik->ij',fn[j],n[miss]);j=j[np.arange(len(j)),np.argmax(dot>.2,1)];bi[miss]=j;bp[miss]=c[j]
    print('missed',len(miss),'of',len(p));return bi,bp
def bary(v,t,f,q):
    a,b,c=(v[t[f][:,k]] for k in range(3));e0,e1,e2=b-a,c-a,q-a;d00=(e0*e0).sum(1);d01=(e0*e1).sum(1);d11=(e1*e1).sum(1);d20=(e2*e0).sum(1);d21=(e2*e1).sum(1);D=d00*d11-d01*d01+1e-20;b1=(d11*d20-d01*d21)/D;b2=(d00*d21-d01*d20)/D;w=np.clip(np.stack([1-b1-b2,b1,b2],1),0,1);return w/w.sum(1,keepdims=True)
hv,ht=d['v'],d['t'];col=np.zeros((len(p),3));hn=np.zeros((len(p),3));orm=np.zeros((len(p),3));lk=np.zeros(len(p));sk=pt==0
f,q=cast(hv,ht,p[sk],n[sk],.02);w=bary(hv,ht,f,q);it=lambda a:np.einsum('ij,ij...->i...',w,a[ht[f]]);u=it(d['uv'].astype(float));hn[sk]=it(d['n'])
def tex(im,u):
    s=im.shape[0];x=np.clip(u[:,0]*s-.5,0,s-1.001);y=np.clip(u[:,1]*s-.5,0,s-1.001);i,j=y.astype(int),x.astype(int);a,b=(y-i)[:,None],(x-j)[:,None];return (im[i,j]*(1-a)*(1-b)+im[i+1,j]*a*(1-b)+im[i,j+1]*(1-a)*b+im[i+1,j+1]*a*b)/255.
c=tex(np.asarray(Image.open('tex0.png'),np.float32),u);orm[sk]=tex(np.asarray(Image.open('tex1.png'),np.float32),u)
o=it(d['over']);al=o[:,3:];c=c*(1-al)+o[:,:3]/np.maximum(al,1e-4)*al if False else np.where(al>.5,o[:,:3]/np.maximum(al,1e-4),c)
q0=it(d['rest']);x,y,z=q0.T
# loose strands: one clean border between brown and cream, no skin on them
sw=it(d['stw']);wc=it(d['want'])>.5;so=sw>.5;cx=c.max(1);sk_=(c[:,0]-c[:,1]>.105)&(c[:,0]-c[:,2]>.13);cc=it(d['cC'])/np.maximum(sw,.3)[:,None];cd=it(d['cD'])/np.maximum(sw,.3)[:,None]
bad=so&wc&((cx<.66)|sk_);c=np.where(bad[:,None],cc,c);bad=so&~wc&((cx>.42)|(c[:,2]>c[:,0]+.03));c=np.where(bad[:,None],cd,c)
rp=it(d['rp']);bad=(rp>.62)&(c.max(1)<.66)&(c[:,2]<c[:,0]+.05);c=np.where(bad[:,None],it(d['cR'])/np.maximum(1,1),c)
bad=(it(d['rg'])>.5)&(c.max(1)<.5)&(c[:,2]<c[:,0]+.05);c=np.where(bad[:,None],it(d['cG']),c)
# eyes: a clean round sea-green iris where the old one was, under the same lashes
for X in(-.0347,.0332):
    ex,ey=(x-X)/.0075,(y-.8017)/.0075;rr=np.hypot(ex,ey);lash=.255-.115*ex**2;a=np.clip((1.02-rr)/.07,0,1)*np.clip((lash-ey)/.07,0,1)*(z>.055)
    lit=np.clip(.52-.62*ey,0,1);ring=np.clip((rr-.70)/.24,0,1);an=np.arctan2(ey,ex);fib=.88+.24*noise(an*14+500)
    e=(np.array([.16,.32,.325])*(1-lit)[:,None]+np.array([.46,.635,.605])*lit[:,None])*fib[:,None];e=e*(1-ring[:,None])+np.array([.055,.165,.18])*ring[:,None]
    pu=np.clip((.40-rr)/.07,0,1)[:,None];e=e*(1-pu)+np.array([.025,.05,.06])*pu;e=e*(1-.45*np.clip((ey-lash+.32)/.32,0,1))[:,None]
    hi_=np.clip((.17-np.hypot(ex-.30,ey-.02))/.06,0,1)[:,None];e=e*(1-hi_)+np.array([.97,1,.99])*hi_
    c=c*(1-a[:,None])+e*a[:,None];print('eye texels',int((a>.5).sum()))
# the hair flows into the tie
tq=q-d['tie'];rr=np.linalg.norm(tq,axis=1);an=np.arctan2(tq[:,1],tq[:,0]);hr=(y>.77)&(z<-.06)&(c.max(1)<.42);g=np.clip((.050-rr)/.030,0,1)*hr;c=c*(1-(g*(.26-.36*noise(an*26+200)))[:,None])
kd=np.hypot(tq[:,0],(tq[:,1]+.024)*.9);c=c*(1-(.34*np.clip((.034-kd)/.016,0,1)*hr)[:,None])   # the knot's own shadow
# the cream lock
s,lu=it(d['lock_s']),it(d['lock_u']);a=it(np.abs(d['lock_s']));sg=s>0
edge=1.0+.13*(noise(lu*11+sg*400)-.5)+.05*(noise(lu*31+sg*200+900)-.5);m=np.clip((edge-a)/.06,0,1)*(a<3)
st=.50*noise(s*11+1500)+.32*noise(s*31+lu*2+2500)+.18*noise(s*70+lu*5+3300);dark=np.clip((noise(s*17+lu*3+700)-.78)/.22,0,1)
cr=np.array([.965,.895,.745])*(.80+.24*st)[:,None]*(1-.20*dark)[:,None]*(1-.16*np.clip((a-.72)/.28,0,1))[:,None]*np.array([1,1,1]);shade=np.clip((1.34-a)/.34,0,1)*(a>.9)*(a<3)
c=c*(1-(.42*shade*(1-m))[:,None]);c=c*(1-m[:,None])+cr*m[:,None];lk[sk]=m;col[sk]=c;orm[sk]=orm[sk]*(1-m[:,None])+np.array([0,.72,0])*m[:,None]
# the knot
V,TT,C,KK=knot(d['tie'],True);NN=normals(V,TT)
for i in range(1,KK.max()+2):
    a=pt==i;fk=KK[TT[:,0]]==i-1;f,q=cast(V,TT[fk],p[a],n[a],.008);w=bary(V,TT[fk],f,q);X=TT[fk][f];col[a]=np.einsum('ij,ijk->ik',w,C[X]);hn[a]=np.einsum('ij,ijk->ik',w,NN[X]);orm[a]=[0,.7,0]
hn/=np.linalg.norm(hn,axis=1,keepdims=True)+1e-12
tt=tan[tid[I]];tx=tt[:,0]-(tt[:,0]*n).sum(1,keepdims=True)*n;tx/=np.linalg.norm(tx,axis=1,keepdims=True)+1e-12;by_=-tt[:,1];by_=by_-(by_*n).sum(1,keepdims=True)*n-(by_*tx).sum(1,keepdims=True)*tx;by_/=np.linalg.norm(by_,axis=1,keepdims=True)+1e-12
nm=np.stack([(hn*tx).sum(1),(hn*by_).sum(1),np.maximum((hn*n).sum(1),.05)],1);nm/=np.linalg.norm(nm,axis=1,keepdims=True)
j=ndimage.distance_transform_edt(~used,return_distances=False,return_indices=True)
def out(a,name,fill):
    k=np.zeros((S,S,a.shape[1]));k[I]=a;k=k[j[0],j[1]];Image.fromarray(np.uint8(np.clip(k,0,1)*255+.5)).save(name)
out(col,'n_color.png',0);out(nm*.5+.5,'n_normal.png',0);out(orm,'n_orm.png',0)
Y=np.zeros((S,S,3),'f');Y[I]=0;PO=np.zeros((S,S,3),'f');PO[I]=np.where(sk[:,None],0,p);PO[I[0][sk],I[1][sk]]=q0;np.savez('texel.npz',pos=PO,part=np.where(used,part[np.maximum(tid,0)],-1),lock=(lambda k:(k.__setitem__(I,lk),k)[1])(np.zeros((S,S),'f')),used=used)
