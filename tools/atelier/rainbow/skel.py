"""One skeleton layout for both forms, fitted to each body, and the skin weights. y up, z forward, x = his left. Rest rotation of every joint = none."""
import sys,numpy as np,parts
from v4 import full
from scipy.sparse.csgraph import dijkstra
from scipy.spatial import cKDTree
import scipy.sparse as sp
ss=lambda a,b,q:(lambda k:k*k*(3-2*k))(np.clip((q-a)/(b-a),0,1))
def poly(P,L):
    """nearest place on a polyline: which arc length, how far"""
    L=np.asarray(L,float);best=np.full(len(P),9.);arc=np.zeros(len(P));s=0
    for a,b in zip(L[:-1],L[1:]):
        e=b-a;l=np.linalg.norm(e);t=np.clip((P-a)@e/l/l,0,1);D=np.linalg.norm(P-a-t[:,None]*e,axis=1);k=D<best;best[k]=D[k];arc[k]=s+t[k]*l;s+=l
    return arc,best
def chain(arc,L,soft=1.):
    """weights of the bones of a polyline by arc length, blended across each joint; bone i runs from point i to i+1"""
    s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.asarray(L,float),axis=0),axis=1))];n=len(L)-1;W=np.zeros((len(arc),n));mid=(s[:-1]+s[1:])/2
    if n==1: W[:]=1;return W
    k=np.clip(np.searchsorted(mid,arc)-1,0,n-2);t=ss(0,1,(arc-mid[k])/(mid[k+1]-mid[k]));i=np.arange(len(arc));W[i,k]=1-t;W[i,k+1]=t;return W
def build(n):
    V,N,U,T=full(n);nb=len(np.load(f'{n}_low1.npz')['v']);P=V[:nb];x,y,z=P.T;feet=np.load(f'{n}_feet.npy',allow_pickle=True)
    J={};par={}
    def add(k,p,pr): J[k]=np.asarray(p,float);par[k]=pr
    r=n=='r'
    add('root',(0,0,0),None);add('body',(0,.86,-.02),'root');add('hips',(0,.86,-.22),'body');add('spine',(0,.88,-.02),'body');add('chest',(0,.88,.16),'spine')
    HD=(.045,1.43,.56) if r else (.04,1.45,.56)
    add('neck1',(0,1.0,.33),'chest');add('neck2',(.008,1.16,.41),'neck1');add('neck3',(.025,1.31,.47),'neck2');add('head',HD,'neck3')
    add('jaw',(.06,1.38,.575),'head')
    for s,c in(('L',.155),('R',-.02)): add('cheek'+s,(c,1.265,.70),'head')
    add('earL',(.135,1.50,.625),'head');add('earR',(-.01,1.50,.625),'head')
    antL=[(.115,1.60,.61),(.17,1.655,.52),(.16,1.79,.45)];antR=[(-.02,1.60,.60),(-.12,1.63,.53),(-.215,1.755,.47)]
    for s,a in(('L',antL),('R',antR)): add('ant'+s+'1',a[0],'head');add('ant'+s+'2',a[1],'ant'+s+'1')
    add('gum',(.108,1.150,.858),'head')
    # hair along the neck
    crest=np.array([(.01,1.12,.215),(.01,1.28,.255),(.02,1.42,.325),(.03,1.535,.46),(.04,1.565,.62)]);cs=[(.215+.02,1.17,'neck1'),(.275,1.34,'neck2'),(.385,1.485,'neck3'),(.53,1.555,'head')]
    out=[(-.7,-.35),(-.95,.15),(-.75,.65),(-.35,.95)]
    for i,((cz,cy,pr),(oz,oy)) in enumerate(zip(cs,out)): add(f'mane{i+1}a',(.02,cy,cz),pr);add(f'mane{i+1}b',(.02,cy+oy*.08,cz+oz*.08),f'mane{i+1}a')
    tail=[(.0,.93,-.53),(.05,.98,-.64),(.11,.90,-.73),(.13,.76,-.74),(.13,.62,-.73),(.14,.50,-.82)] if r else [(.0,.93,-.55),(.06,.97,-.66),(.11,.86,-.72),(.12,.73,-.72),(.13,.60,-.73),(.16,.48,-.79)]
    for i in range(5): add(f'tail{i+1}',tail[i],f'tail{i}' if i else 'hips')
    # wings: found from the body itself
    th=np.interp(y,[.94,1.0,1.06,1.13,1.3],[.33,.27,.215,.165,.15]);wing=(np.abs(x)>th)&(y>.94)&(z>-.17)&(z<.40);W={}
    for s,g in(('L',1),('R',-1)):
        k=wing&(x*g>0);q=P[k];far=q[q[:,0]*g>.35];pl=np.linalg.svd(far-far.mean(0),full_matrices=False)[2][2]   # plane of the wing
        mu=far.mean(0);zat=lambda X,Y:mu[2]-(pl[0]*(X-mu[0])+pl[1]*(Y-mu[1]))/pl[2]
        up=q[np.argmax(q[:,1])];lw=q[q[:,1]<1.24];lo=lw[np.argmax(lw[:,0]*g)];rt=np.array([g*.165,1.115,0]);rt[2]=zat(rt[0],rt[1]);print(n,s,'root',rt.round(3),'tip',up.round(3),'low tip',lo.round(3),'sweep deg',np.degrees(np.arctan2(up[2]-rt[2],abs(up[0]-rt[0]))).round(1))
        U3=[rt,rt+(up-rt)*.42,rt+(up-rt)*.72,up];L3=[rt+np.array([g*.02,-.02,0]),rt+(lo-rt)*.55,lo]
        for i in range(3): add(f'wing{s}{i+1}',U3[i],f'wing{s}{i}' if i else 'chest')
        add(f'low{s}1',L3[0],f'chest');add(f'low{s}2',L3[1],f'low{s}1');W[s]=(U3,L3)
    # legs
    leg=lambda sx,sz,a,b:P[(x*sx>.02)&((z>0)==(sz>0))&(y>a)&(y<b)&(np.abs(z)<.6)]
    LEG={}
    for i,f in enumerate(feet):
        sx=1 if f['o'][0]>0 else -1;fr=f['o'][2]>0;k=('F' if fr else 'H')+('L' if sx>0 else 'R');sz=1 if fr else -1
        a=leg(sx,sz,.365,.41);A=(a.min(0)+a.max(0))/2;A[1]=.30;a=leg(sx,sz,.44,.49);K=(a.min(0)+a.max(0))/2;K[1]=.475
        H=np.array([sx*.145,.745,.355]) if fr else np.array([sx*.13,.80,-.33]);LEG[k]=f
        add('up'+k,H,'chest' if fr else 'hips');add('lo'+k,K,'up'+k);add('skate'+k,A,'lo'+k);s0=f['C'][:,0].mean();O=f['o']*[1,0,1]+f['dr']*s0
        for j in range(4): add(f'wheel{k}{j+1}',O+f['dr']*(j-1.5)*parts.GAP[n]+[0,parts.R0[n],0],'skate'+k)
        print(k,H.round(3),K.round(3),A.round(3))
    names=list(J);ix={k:i for i,k in enumerate(names)};w=np.zeros((nb,len(names)))
    # welded graph
    _,wd=np.unique(P.round(6),axis=0,return_inverse=True);wd=wd.ravel();nw=wd.max()+1;f0=np.zeros(nw,int);f0[wd]=np.arange(nb);Tb=wd[T[(T<nb).all(1)]]
    i=np.r_[Tb[:,0],Tb[:,1],Tb[:,2]];j=np.r_[Tb[:,1],Tb[:,2],Tb[:,0]];Pw=P[f0];ln=np.linalg.norm(Pw[i]-Pw[j],axis=1)+1e-6;G=sp.coo_matrix((ln,(i,j)),shape=(nw,nw)).tocsr();G=G.maximum(G.T)
    # trunk and neck
    ax=[(0,.86,-.42),(0,.87,-.12),(0,.88,.10),(0,.98,.32),J['neck2'],J['neck3'],J['head'],(.10,1.30,.80)];arc,_=poly(P*[.3,1,1],np.array(ax)*[.3,1,1]);c=chain(arc,ax)
    for q,k in enumerate(['hips','spine','chest','neck1','neck2','neck3','head']): w[:,ix[k]]+=c[:,q]
    # low parts of the trunk never belong to the neck; the head is stiff
    belly=ss(.98,.88,y)[:,None];nk=[ix[k] for k in('neck1','neck2','neck3','head')];mv=(w[:,nk]*belly).sum(1);w[:,nk]*=1-belly;w[:,ix['chest']]+=mv
    hd=np.array([.02,-.45,.89]);hd=hd/np.linalg.norm(hd);t=(P-J['head'])@hd;yl=np.interp(z,[.50,.57,.63,.71,.80],[1.33,1.27,1.18,1.09,1.02]);hs=ss(-.03,.045,t)*ss(-.05,.035,y-yl)*(z>.5);w*=1-hs[:,None];w[:,ix['head']]+=hs
    R=sp.csr_matrix((np.ones(len(G.data)),G.indices,G.indptr),shape=G.shape);R=sp.diags(1/np.maximum(np.asarray(R.sum(1)).ravel(),1))@R
    def smooth(w,k,hold=None):
        a=np.zeros((nw,w.shape[1]));a[wd]=w;b=a.copy()
        for _ in range(k):
            a=.5*a+.5*(R@a)
            if hold is not None: h=np.zeros(nw);h[wd]=hold;a=a*(1-h[:,None])+b*h[:,None]
        return a[wd]
    w=smooth(w,10,ss(.02,.08,t)*(z>.5)*(y>yl))
    def put(m,k,cols,cw):   # m share taken from whoever holds it
        nonlocal w
        w=w*(1-m[:,None])
        for q,kk in enumerate(cols): w[:,ix[kk]]+=m*cw[:,q]
    # legs
    for k in LEG:
        sx=1 if k[1]=='L' else -1;fr=k[0]=='F';H,K,A=J['up'+k],J['lo'+k],J['skate'+k];cz=np.interp(y,[A[1],K[1],H[1]],[A[2],K[2],H[2]])
        side=ss(.0,.07,x*sx);dz=np.abs(z-cz);near=ss(.27,.15,dz) if fr else np.where(z<cz,1,ss(.27,.14,dz))
        top=ss(.80,.60,y) if fr else ss(.86,.60,y);m=np.where(y<.56,((x*sx>0)&((z>-.05)==fr))*1.,top*side*near)
        lo=ss(K[1]+.06,K[1]-.055,y);sk=ss(.362,.322,y);put(m,k,['up'+k,'lo'+k,'skate'+k],np.c_[1-lo,lo*(1-sk),lo*sk])
    body0=w.copy();low=(y<.40);w=smooth(w,5,(low|(t>.03)&(z>.5))*1.)
    # tail
    m0=np.zeros(nw,bool);zc=Pw[:,2]<(-.575 if r else -.59);cc=sp.csgraph.connected_components(G[zc][:,zc],directed=False)[1];id=np.where(zc)[0];tip=np.argmin(np.linalg.norm(Pw[id]-tail[-2],axis=1));m0[id[cc==cc[tip]]]=True
    tl=m0[wd];arc,_=poly(P,tail);put(np.where(tl|((z<-.50)&(y>.86)&(arc>.03)&(np.abs(x-.02)<.09)),ss(.02,.12,arc),0),'t',[f'tail{i+1}' for i in range(5)],chain(arc,tail));print('tail verts',tl.sum())
    # hair on the neck
    a2,di=poly(P*[0,1,1],crest*[0,1,1]);C=crest*[0,1,1];sg=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))];cx=np.stack([np.interp(a2,sg,C[:,q]) for q in range(3)],1);tq=np.stack([np.interp(np.minimum(a2+.01,sg[-1]),sg,C[:,q])-np.interp(np.maximum(a2-.01,0),sg,C[:,q]) for q in range(3)],1);tq/=np.linalg.norm(tq,axis=1)[:,None];on=np.c_[0*y,tq[:,2],-tq[:,1]];off=((P*[0,1,1]-cx)*on).sum(1)
    ear=np.minimum(poly(P,[J['earL'],(.17,1.62,.64)])[1],poly(P,[J['earR'],(-.045,1.62,.64)])[1])
    an_=np.minimum(poly(P,antL)[1],poly(P,antR)[1]) if not r else np.full(nb,9.)
    hair=(y>1.10)&(z<.60)&(np.abs(x-.02)<.17)&~wing&(off>0)&(ear>.052)&(an_>.045);m=np.where(hair,ss(.0,.09,off)*np.maximum(ss(1.115,1.18,y),ss(.10,.16,z)),0);par_=[ (np.array([0,cy,cz])) for cz,cy,_ in cs];pc=[poly(q[None],C)[0][0] for q in par_]
    lk=np.zeros((nb,8));k=np.clip(np.searchsorted(pc,a2)-1,0,2);pc=np.array(pc);tt=ss(.25,.75,(a2-pc[k])/(pc[k+1]-pc[k]));bb=ss(.05,.13,off);i=np.arange(nb)
    for q,wt in((k,1-tt),(k+1,tt)): lk[i,2*q]+=wt*(1-bb);lk[i,2*q+1]+=wt*bb
    put(m,'m',[f'mane{a+1}{b}' for a in range(4) for b in 'ab'],lk);print('hair verts',hair.sum())
    # ears, feelers
    for s,tp in(('L',(.17,1.62,.64) if r else (.19,1.64,.60)),('R',(-.045,1.62,.64) if r else (-.045,1.64,.60))):
        a,D=poly(P,[J['ear'+s],tp]);put(np.where((D<.052)&(y>1.505)&(z<.70)&(an_>.028),ss(.0,.05,a),0),'e',['ear'+s],np.ones((nb,1)))
    if not r:
        for s,q in(('L',antL),('R',antR)): a,D=poly(P,q);put(np.where((D<.05)&(y>1.585),ss(.0,.05,a),0),'a',['ant'+s+'1','ant'+s+'2'],chain(a,q))
    # wings: thin sheets only, never the shoulder they grow from; upper and lower one told apart by where they stop touching
    import trimesh
    from trimesh.ray.ray_pyembree import RayMeshIntersector
    tb_=T[(T<nb).all(1)];rc=RayMeshIntersector(trimesh.Trimesh(P,tb_,process=False));o=P-N[:nb]*.0015;loc,ri,_=rc.intersects_location(o,-N[:nb],multiple_hits=False);thick=np.full(nb,9.);thick[ri]=np.linalg.norm(loc-o[ri],axis=1)
    for s,g in(('L',1),('R',-1)):
        U3,L3=W[s];rt=U3[0];q=P-rt;D=np.hypot(q[:,0]*g,q[:,1]);th2=np.interp(y,[.94,1.0,1.06,1.13,1.3],[.30,.24,.18,.13,.12]);can=(x*g>th2)&(y>.94)&(z>-.17)&(z<.40)
        k=can&((thick<.05)|(x*g>th2+np.where(y>1.2,.045,.10)));kw=np.zeros(nw,bool);kw[wd[k]]=True;cc=sp.csgraph.connected_components(G[kw][:,kw],directed=False)[1];id=np.where(kw)[0];big=np.bincount(cc).argmax();kw[:]=False;kw[id[cc==big]]=True;k=kw[wd]
        if s=='L' and n=='u': pass
        Dw=np.zeros(nw);Dw[wd]=D;lab=np.zeros(nw,int);r0=None
        for c0 in np.arange(.08,.45,.01):
            far=kw&(Dw>c0);id=np.where(far)[0];cc=sp.csgraph.connected_components(G[far][:,far],directed=False)[1];h=np.bincount(cc);oo=np.argsort(-h)[:2]
            if len(oo)>1 and h[oo[1]]>120:
                m0_,m1_=(Pw[id[cc==e]][:,1].mean() for e in oo);uu,ll=(oo[0],oo[1]) if m0_>m1_ else (oo[1],oo[0]);lab[id[cc==uu]]=1;lab[id[cc==ll]]=2;r0=c0;break
        an=np.degrees(np.arctan2(q[:,1],q[:,0]*g));upw=ss(20,46,an)
        if r0:
            rest=kw&(lab==0);kt1=cKDTree(Pw[lab==1]);kt2=cKDTree(Pw[lab==2]);d1=kt1.query(P)[0];d2=kt2.query(P)[0];soft=ss(-.03,.03,d2-d1);upw=np.where(lab[wd]==1,1.,np.where(lab[wd]==2,0.,soft))
            f_=ss(r0,r0+.07,D);upw=upw*f_+ (.5+.5*(upw*2-1)*ss(.05,r0,D))*(1-f_)
        print(s,'wing verts',k.sum(),'parts split at',r0,[int((lab==e).sum()) for e in(1,2)])
        ram=np.where(k,ss(.0,.06,D-.02),0);dirv=(U3[3]-rt)/np.linalg.norm(U3[3]-rt);au=q@dirv;Lu=np.linalg.norm(U3[3]-rt);cu=chain(np.clip(au,0,Lu),U3);dl=(L3[2]-L3[0]);Ll=np.linalg.norm(dl);cl=chain(np.clip((P-L3[0])@dl/Ll,0,Ll),L3)
        put(ram,'w',[f'wing{s}{i+1}' for i in range(3)]+[f'low{s}{i+1}' for i in range(2)],np.c_[cu*upw[:,None],cl*(1-upw)[:,None]])
    # jaw and cheeks
    if r:
        D=np.linalg.norm((P-[.10,1.14,.80])*[1,1.3,1],axis=1);lip=ss(1.195,1.165,y-(z-.80)*-.35);put(ss(.13,.03,D)*lip*(z>.6)*.9,'j',['jaw'],np.ones((nb,1)))
        for s,c in(('L',(.165,1.262,.70)),('R',(-.012,1.262,.715))): put(ss(.085,.0,np.linalg.norm(P-c,axis=1))*.85,'c',['cheek'+s],np.ones((nb,1)))
    else:
        hdm=(Pw[:,2]>.52)&(Pw[:,1]>1.05)&(np.abs(Pw[:,0]-.06)<.17)
        def geo(seeds):
            k=[np.where(hdm)[0][np.argmin(np.linalg.norm(Pw[hdm]-s,axis=1))] for s in seeds];return dijkstra(G,indices=k).min(0)
        dj=geo([(.10,1.13,.80),(.12,1.15,.76),(.05,1.15,.76),(.13,1.22,.64),(.0,1.22,.65),(.13,1.29,.59),(-.01,1.29,.60),(.09,1.18,.83)]);dk=geo([(.16,1.42,.69),(-.04,1.42,.70),(.13,1.30,.85),(.08,1.30,.86),(.15,1.36,.72),(-.02,1.36,.74),(.16,1.385,.62),(-.05,1.385,.62),(.11,1.26,.87)])
        dn=geo([(.03,1.15,.56)]) if False else None
        a=ss(-.045,.045,dk-dj)[wd];lim=(z>.53)&(y>yl-.03)&(y<1.40);nkf=ss(.545,.60,z);jw=np.where(lim,a*nkf,0);np.save('u_jaw.npy',jw)
        put(jw,'j',['jaw'],np.ones((nb,1)));print('jaw verts',(jw>.5).sum())
    w=smooth(w,2,np.maximum((y<.31)*1.,(z>.66)*(y>1.02)));w[w<.004]=0
    # new parts
    X=np.zeros((len(V),len(names)));X[:nb]=w;o=nb;(cv,_),*_=parts.chassis(n);(wv,_),*_=parts.wheel(n)
    for f in feet:
        k=('F' if f['o'][2]>0 else 'H')+('L' if f['o'][0]>0 else 'R');X[o:o+len(cv),ix['skate'+k]]=1;o+=len(cv)
        for j in range(4): X[o:o+len(wv),ix[f'wheel{k}{j+1}']]=1;o+=len(wv)
    assert o==len(V)
    k=np.argsort(-X,1)[:,:4];q=np.take_along_axis(X,k,1);q/=q.sum(1,keepdims=True)
    F={k:dict(la=f['la'],dr=f['dr'],o=f['o']) for k,f in LEG.items()}
    np.savez(f'{n}_rig.npz',v=V,n=N,uv=U,t=T,names=names,pos=np.array([J[k] for k in names]),parent=[-1 if par[k] is None else ix[par[k]] for k in names],ji=k,jw=q,nb=nb);np.save(f'{n}_rigfeet.npy',F,allow_pickle=True);print(n,len(names),'bones',len(T),'tris')
if __name__=='__main__':
    for n in sys.argv[1]: build(n)
