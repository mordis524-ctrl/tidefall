# FROM PIECES TO A GAME MODEL: fewer triangles, one picture for her body and one for her wings with every detail of the sculpture baked in, and which bone holds what.
#   paint.webp   red = how light, green = gold (body) or how far out on the feather (wings), blue = what glows     normal.webp  bumps in red and green, corner shadow in blue
# The colors themselves are not in the pictures: js/data/seraph.js has them.
import os,sys,pickle,time,numpy as np,cv2,xatlas
from scipy.spatial import cKDTree
from scipy.ndimage import distance_transform_edt,gaussian_filter,map_coordinates
import meshoptimizer as mo
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from bones import *
import helm as H
import hands as HA
from look import vnorm
WK=os.environ.get('WK','/tmp/sw/');t0=time.time()
def log(*a): print(round(time.time()-t0,1),*a,flush=True)
def less(V,Fc,tris):
    if len(Fc)<=tris: return V,Fc
    v=V.astype(np.float32);i=Fc.astype(np.uint32).ravel();o=np.zeros_like(i);err=np.zeros(1,np.float32);n=mo.simplify(o,i,v,target_index_count=tris*3,target_error=.5,options=0,result_error=err);f=o[:n].reshape(-1,3).astype(int);u,j=np.unique(f,return_inverse=True);return V[u],j.reshape(-1,3)
def soft(V,Fc,k=6):   # rounds off the torn rim a cut leaves, nothing else moves
    e=np.sort(np.r_[Fc[:,[0,1]],Fc[:,[1,2]],Fc[:,[2,0]]],1);u,c=np.unique(e,axis=0,return_counts=True);b=u[c==1];V=V.copy();n=len(V);d=np.bincount(b.ravel(),minlength=n);m=d>0
    for _ in range(k): a=np.stack([np.bincount(b[:,0],V[b[:,1],q],n)+np.bincount(b[:,1],V[b[:,0],q],n) for q in range(3)],1);V[m]=.4*V[m]+.6*a[m]/d[m][:,None]
    return V
norm=lambda a,lo,hi:np.clip((a-np.percentile(a,lo))/(np.percentile(a,hi)-np.percentile(a,lo)+1e-9),0,1)
HANDS=('s_hand','s_fa','s_fb','s_th1','s_th2','s_th3','s_sword_grip')
def trim(Q):   # the empty end of her sleeve and the rod in it: her new hands start there (hands.py)
    q=Q['arm'];r=q['V']-HA.ELBOW;t=r@HA.ARM;p=r@-HA.R[:,2];gone=(t>.1115)|((t>.062)&(p>.0188+.05*np.maximum(.078-t,0)))|((t>.069)&(p>.0095)&(np.abs(r@HA.R[:,1])<.0118));f=q['F'][~gone[q['F']].any(1)];u,i=np.unique(f,return_inverse=True)
    for k in('V','N','C','cv','cw'): q[k]=q[k][u]
    f=i.reshape(-1,3);n=len(u);g=coo_matrix((np.ones(len(f)*2),(np.r_[f[:,0],f[:,1]],np.r_[f[:,1],f[:,2]])),shape=(n,n));_,l=connected_components(g,directed=False);keep=(np.bincount(l)>900)[l];f=f[keep[f].all(1)];u,i=np.unique(f,return_inverse=True)      # and the crumbs
    for k in('V','N','C','cv','cw'): q[k]=q[k][u]
    q['F']=i.reshape(-1,3)
# her paint, cleaned up: the sculpture's own picture was blotchy and its metal lumpy
def near(V,Fc):
    n=len(V);i=np.r_[Fc[:,0],Fc[:,1],Fc[:,2]];j=np.r_[Fc[:,1],Fc[:,2],Fc[:,0]];A=coo_matrix((np.ones(len(i)*2,np.float32),(np.r_[i,j],np.r_[j,i])),shape=(n,n)).tocsr();A.data[:]=1;return A
def spread(A,a,k):      # average with the neighbors, k times
    d=np.maximum(np.asarray(A.sum(1)).ravel(),1);d=d if a.ndim==1 else d[:,None]
    for _ in range(k): a=.4*a+.6*(A@a)/d
    return a
def plates(V,Fc,N,A,k=14,deg=24):      # hammered metal becomes smooth plates, real edges stay sharp: a point only listens to neighbors that look about the same way
    C=A.tocoo();i,j=C.row,C.col;n=len(V)
    for _ in range(k):
        w=np.exp(-((1-(N[i]*N[j]).sum(1))/(1-np.cos(np.radians(deg))))**2)+1e-4;M=np.stack([np.bincount(i,w*N[j,q],n) for q in range(3)],1)+N*.6;N=M/(np.linalg.norm(M,axis=1)[:,None]+1e-9)
    return N
def trimming(V,Fc,A,raw,least=.00006):      # gold only where there is a real rim, a ridge or a spike: one clean line around every patch, and no crumbs
    on=raw>.60;f=Fc[on[Fc].all(1)];g=coo_matrix((np.ones(len(f)*2),(np.r_[f[:,0],f[:,1]],np.r_[f[:,1],f[:,2]])),shape=(len(V),)*2);_,l=connected_components(g,directed=False);on&=(np.bincount(l,raw>.92)>10)[l];m=spread(A,on.astype(np.float32),22);on=m>.44;area=np.linalg.norm(np.cross(V[Fc[:,1]]-V[Fc[:,0]],V[Fc[:,2]]-V[Fc[:,0]]),axis=1)/2;va=np.bincount(Fc.ravel(),np.repeat(area/3,3),len(V))
    for flip in(False,True):
        q=on^flip;f=Fc[q[Fc].all(1)];g=coo_matrix((np.ones(len(f)*2),(np.r_[f[:,0],f[:,1]],np.r_[f[:,1],f[:,2]])),shape=(len(V),)*2);_,l=connected_components(g,directed=False);small=(np.bincount(l,va)<least*(1. if not flip else .8))[l];on=np.where(q&small,flip,on)
    return step(.36,.64,spread(A,on.astype(np.float32),12))
src={};low={}         # src: detail to bake from (V,N,A = light, second, glow)   low: V,F
def main():
    Q=pickle.load(open(WK+'parts.pkl','rb'));trim(Q);names=['arm','torso','leg','tas','thigh'];every=np.concatenate([Q[k]['C'].mean(1) for k in names]);lo,hi=np.percentile(every,(8,96));scv=np.percentile(np.abs(np.concatenate([Q[k]['cv'] for k in names])),85);scw=np.percentile(np.abs(np.concatenate([Q[k]['cw'] for k in names])),85)
    budget=dict(arm=3300,torso=1000,leg=2500,tas=1250,thigh=520,sword=900,wing=6500)
    for k,q in Q.items():
        V,Fc,C=soft(q['V'],q['F']),q['F'],q['C'];L=np.clip((C.mean(1)-lo)/(hi-lo),0,1.4);cv=np.clip(q['cv']/scv,-1.5,1.5);cw=np.clip(q['cw']/scw,-1.5,1.5);sat=(C.max(1)-C.min(1))/(C.max(1)+.02);violet=(C[:,2]>C[:,1]*1.35)&(sat>.38)
        if k=='wing':
            u,s=fan(V*[-1,1,1]*[-1,1,1]);sh=.16+.44*norm(C.mean(1)-.55*step(.0,1.,s)*0,3,97)+.17*np.clip(q['cv']/np.percentile(np.abs(q['cv']),85),-1,1)+.16*np.clip(q['cw']/np.percentile(np.abs(q['cw']),85),-1.2,1);A=np.stack([sh,s,np.clip(cw*.3,0,1)*step(.55,1,s)],1);N=q['N'];V=wing(V)
        elif k=='sword':
            d=np.array([-.709,-.652,.271]);d/=np.linalg.norm(d);g=np.array([-.246,-.020,.160]);t=(V-g)@d;blade=step(.075,.100,t);sh=.34+.34*L*.7+.2*cv*.5;ac=np.abs((V-g-t[:,None]*d)@np.array([.415,-.695,-.586]));hw=np.interp(t,[.05,.10,.30,.40,.4275],[.0165,.0155,.0125,.0075,.0010]);ed=step(.80,.95,ac/hw)*blade;fu=step(.12,.05,ac/hw)*blade*step(.36,.26,t);G_=near(V,Fc);A=np.stack([np.where(blade>.5,.52+.30*ac/hw-.30*step(.26,.10,ac/hw)+.03*cv,.34+.16*L+.18*np.clip(cv,-1,1)),1-blade,np.clip(ed*.85+fu*.10,0,1)],1);N=plates(V,Fc,q['N'],G_,10,30)
            r=V-g-t[:,None]*d;V=g+d*(t*np.where(t>0,1.25,1.))[:,None]+r*(1+.62*step(.02,.09,t))[:,None]        # a longer, broader blade than she came with
            q0=V-g;old=np.stack([d,np.array([.415,-.695,-.586])],1);old[:,1]/=np.linalg.norm(old[:,1]);old=np.c_[old,np.cross(old[:,0],old[:,1])];new=np.c_[HA.BLADE,HA.FLAT,np.cross(HA.BLADE,HA.FLAT)];q0=q0@old+[.0325,0,0];V=HA.GRIP+q0@new.T;N=N@old@new.T        # across her fist
        else:
            G_=near(V,Fc);cs=spread(G_,cw*1.,12);gold=trimming(V,Fc,G_,cs+(.8*((V-HA.ELBOW)@HA.ARM>.0985) if k=='arm' else 0));gold=gold*(step(.165,.185,V[:,2]) if k=='thigh' else 1);gem=spread(G_,(violet&(k=='torso')&(np.abs(V[:,0])<.022)).astype(np.float32),4);gem=step(.45,.65,gem);N=plates(V,Fc,q['N'],G_)
            edge=step(.35,1.1,spread(G_,cv*1.,2));deep=step(-.35,-1.2,spread(G_,cv*1.,2));broad=spread(G_,L,30);sh=.30+.13*broad+.13*N[:,1]+.24*edge-.20*deep+gold*(.10+.10*edge);A=np.stack([sh,gold*(1-gem),gem*(.45+.55*step(.1,.6,L))],1)
        A=np.clip(A,0,1);src[k]=(V,N,A);low[k]=less(V,Fc,budget[k]);log(k,len(Fc),'->',len(low[k][1]))
    # the back of her breastplate: the front again, turned around (the wings and the cloak cover most of it)
    V,N,A=src['torso'];m=(V[:,2]>.172);W=V.copy();W[:,2]=.316-V[:,2]*.98;NN=N*[1,1,-1];AA=A.copy();AA[:,2]=0;src['back']=(W[m],NN[m],AA[m]);v,f=low['torso'];keep=(v[f][:,:,2]>.176).all(1);u,j=np.unique(f[keep],return_inverse=True);b=v[u].copy();b[:,2]=.316-b[:,2]*.98;low['back']=(b,j.reshape(-1,3)[:,::-1])
    # helm, feathers, suit
    v,f,n=H.mesh(H.helm,(-.045,.186,.105),(.0012,.315,.225),.0011);src['helm']=(v,n,H.paint(v,n));low['helm']=less(v,f,1500)
    for i,p in enumerate(H.PLUMES):
        V,Fc,A,s=H.feather(*p);src['plume%d'%i]=(V,vnorm(V,Fc),A);a=H.feather(*p,rows=4) if 0 else less(V,Fc,34);low['plume%d'%i]=a
    for k,fn,lo_,hi_,tr_ in[('suit',H.suit,(-.095,-.06,.09),(.0012,.215,.225),620)]+[('s_'+k,H.limb(*a),np.minimum(a[0],a[1])-.04,np.maximum(a[0],a[1])+.04,130) for k,a in H.LIMBS.items()]:
        v,f,n=H.mesh(fn,lo_,hi_,.0028);sh=.13+.10*n[:,1];src[k]=(v,n,np.stack([np.clip(sh,0,1),sh*0,sh*0],1));low[k]=less(v,f,tr_)
    for k,v,f,n,A_,tr_ in HA.pieces(H.mesh): src[k]=(v,n,A_);low[k]=less(v,f,tr_)      # her hands and the handles they hold
    for k in('torso','tas','helm','suit','back','thigh'):      # the middle seam: exactly on the middle
        if k in low: v,f=low[k];v=v.copy();m=np.abs(v[:,0])<.0032;v[m,0]=0;low[k]=(v,f)
    # corner shadow: how crowded it is around a point
    pts=np.vstack([s[0] for k,s in src.items() if k!='wing']);pts=np.vstack([pts,pts*[-1,1,1]]);G=.0045;l=pts.min(0)-.06;sz=np.ceil((pts.max(0)+.06-l)/G).astype(int)+1;O=np.zeros(sz,np.float32);i=((pts-l)/G).astype(int);O[i[:,0],i[:,1],i[:,2]]=1;B1=gaussian_filter(O,1.6);B2=gaussian_filter(O,4.5)
    def shadow(p,n): a=map_coordinates(B1,((p+n*.009-l)/G).T,order=1);b=map_coordinates(B2,((p+n*.026-l)/G).T,order=1);return np.clip(1.08-a*2.2-b*4.2,.05,1)
    out={}
    for page,ks,SIZE in(('body',[k for k in low if k!='wing'],2048),('wing',['wing'],2048)):
        at=xatlas.Atlas()
        for k in ks: w=1.35 if k in('helm','torso') or k.startswith('plume') else 1.05 if k.startswith(HANDS) else .45 if k=='suit' or k.startswith('s_') else .8 if k=='back' else 1.;at.add_mesh((low[k][0]*w*10).astype(np.float32),low[k][1].astype(np.uint32))
        co=xatlas.ChartOptions();co.max_iterations=2;co.max_cost=2.6;po=xatlas.PackOptions();po.resolution=SIZE;po.padding=4;po.bilinear=True;po.bruteForce=False;at.generate(co,po);log(page,'atlas',at.atlas_count,'use',round(at.utilization,2))
        P=np.zeros((SIZE,SIZE,3),np.float32);NM=np.zeros_like(P);cov=np.zeros((SIZE,SIZE),bool)
        for k,name in enumerate(ks):
            vm,idx,uv=at[k];idx=idx.astype(int);V=low[name][0][vm];n0=vnorm(low[name][0],low[name][1])[vm];sv,sn,sa=src[name];tree=cKDTree(sv);d_,j_=tree.query(V,3);n1=sn[j_].sum(1);n1/=np.linalg.norm(n1,axis=1)[:,None]+1e-9;good=(n1*n0).sum(1)>.2;N=np.where(good[:,None],n0*.6+n1*.4,n0);N/=np.linalg.norm(N,axis=1)[:,None]+1e-9;px=uv*[at.width,at.height] if uv.max()<=1.001 else uv;px=px*SIZE/max(at.width,at.height);ys=[];xs=[];ps=[];ns=[];ts=[];bs=[]
            for t in idx:
                a=px[t];mn=np.maximum(np.floor(a.min(0)-1).astype(int),0);mx=np.minimum(np.ceil(a.max(0)+1).astype(int),SIZE);X,Y=np.meshgrid(np.arange(mn[0],mx[0]),np.arange(mn[1],mx[1]));e1=a[1]-a[0];e2=a[2]-a[0];d=e1[0]*e2[1]-e2[0]*e1[1]
                if abs(d)<1e-9: continue
                x=X+.5-a[0,0];y=Y+.5-a[0,1];u=(x*e2[1]-y*e2[0])/d;v=(y*e1[0]-x*e1[1])/d;e=1./np.sqrt(abs(d));m=(u>-e)&(v>-e)&(u+v<1+e)
                if not m.any(): continue
                u=np.clip(u[m],0,1);v=np.clip(v[m],0,1);s=np.maximum(u+v,1);u=u/s;v=v/s;w=np.stack([1-u-v,u,v],1);P1=V[t[1]]-V[t[0]];P2=V[t[2]]-V[t[0]];ys.append(Y[m]);xs.append(X[m]);ps.append(w@V[t]);ns.append(w@N[t]);ts.append(np.broadcast_to((P1*e2[1]-P2*e1[1])/d,(len(u),3)));bs.append(np.broadcast_to((P2*e1[0]-P1*e2[0])/d,(len(u),3)))
            ys,xs=np.concatenate(ys),np.concatenate(xs);q,Ng,Tg,Bg=[np.concatenate(a_) for a_ in(ps,ns,ts,bs)];_,u=np.unique(ys*SIZE+xs,return_index=True);ys,xs,q,Ng,Tg,Bg=ys[u],xs[u],q[u],Ng[u],Tg[u],Bg[u];Ng/=np.linalg.norm(Ng,axis=1)[:,None]+1e-9
            # the detail: the nearest points of the sculpture that look the same way
            K=12 if name=='wing' else 8;dd,jj=tree.query(q,K,workers=-1);al=np.einsum('ijk,ik->ij',sn[jj],Ng);plane=np.abs(np.einsum('ijk,ik->ij',sv[jj]-q[:,None],Ng));wt=np.where(al>.15,1.,1e-4)/(dd**2+(.0007)**2);wt/=wt.sum(1)[:,None];Nd=np.einsum('ij,ijk->ik',wt,sn[jj]);Nd/=np.linalg.norm(Nd,axis=1)[:,None]+1e-9;P[ys,xs]=np.einsum('ij,ijk->ik',wt,sa[jj])
            ao=shadow(q,Nd) if name!='wing' else np.clip(.62+.42*(P[ys,xs,0]-.35)*2,.2,1);T1=Tg-Ng*(Tg*Ng).sum(1)[:,None];T1/=np.linalg.norm(T1,axis=1)[:,None]+1e-9;B1_=np.cross(Ng,T1);B1_*=np.sign((B1_*Bg).sum(1))[:,None];NM[ys,xs]=np.stack([.5+.5*(Nd*T1).sum(1),.5+.5*(Nd*B1_).sum(1),ao],1);cov[ys,xs]=True
            out[name]=dict(V=V,N=N,F=idx,uv=px/SIZE,mat=page)
        i=distance_transform_edt(~cov,return_distances=False,return_indices=True);log(page,'baked, cover',round(cov.mean(),2))
        for a,nm in((P,'paint'),(NM,'normal')):
            a=np.nan_to_num(a[i[0],i[1]])
            if nm=='paint': g=cv2.GaussianBlur(a,(0,0),1.2);a[:,:,0]=np.clip(a[:,:,0]+(a-g)[:,:,0]*.5,0,1)
            cv2.imwrite(WK+f'{page}_{nm}.png',(np.clip(a[:,:,::-1],0,1)*255+.5).astype(np.uint8))
    pickle.dump(out,open(WK+'low.pkl','wb'));log('triangles',2*sum(len(o['F']) for o in out.values()),{k:len(o['F']) for k,o in out.items() if not k.startswith('plume')})
if __name__=="__main__": np.seterr(all="ignore");main()
