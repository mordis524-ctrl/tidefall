# paint and bake: long_arm.py's shapes -> $WK/long_arm.pkl and three pictures
#   color.webp   the paint     normal.webp  bumps in red and green, corner shadow in blue     metal.webp  metal, roughness, heat (red, green, blue)
import pickle,xatlas,cv2,numpy as np
from scipy.ndimage import distance_transform_edt
from bk import *
import long_arm as LA
from forge import meshes,log,WK
def run(SIZE=2048):
    M=meshes();names=list(M);at=xatlas.Atlas()
    for n in names: p=P[n];at.add_mesh((M[n][0]*p['w']).astype(F),M[n][1].astype(np.uint32))
    co=xatlas.ChartOptions();co.max_iterations=2;co.max_cost=2.4;po=xatlas.PackOptions();po.resolution=SIZE;po.padding=4;po.bilinear=True;po.bruteForce=False;at.generate(co,po);log('atlas pages',at.atlas_count,'texels per metre',round(at.texels_per_unit))
    # corner shadow: how close is everything around a point
    body=[n for n in names if P[n]['f'] is not None and P[n]['ao']];lo=np.min([M[n][0].min(0) for n in body],0)-.2;hi=np.max([M[n][0].max(0) for n in body],0)+.2;G=.032;glo=lo.astype(F);gs=np.ceil((hi-lo)/G).astype(int)+1;D=np.full(gs,.6,F);log('shadow grid',gs)
    for n in body:
        V=M[n][0];a=np.maximum(((V.min(0)-.32-lo)/G).astype(int),0);e=np.minimum(((V.max(0)+.32-lo)/G).astype(int)+1,gs);s=tuple(slice(i,j) for i,j in zip(a,e));g=np.stack(np.meshgrid(*[glo[i]+G*np.arange(a[i],e[i]) for i in range(3)],indexing='ij'),-1).reshape(-1,3).astype(F)
        d=np.concatenate([P[n]['f'](g[i:i+200000]) for i in range(0,len(g),200000)]);D[s]=np.minimum(D[s],d.reshape(D[s].shape))
    D=np.minimum(D,(glo[2]+G*np.arange(gs[2]))[None,None,:]*1.)
    def shadow(p,n):
        o=np.zeros(len(p),F);W=0
        for d,w in((.05,.9),(.12,1.),(.26,.9),(.48,.6)): o+=w*np.clip((d-map_coordinates(D,((p+n*d-glo)/G).T,order=1,mode='nearest'))/d,0,1);W+=w
        return np.clip(1-1.30*o/W,0,1)
    log('shadow done');C=np.zeros((SIZE,SIZE,3),F);NM=np.zeros_like(C);MT=np.zeros_like(C);cov=np.zeros((SIZE,SIZE),bool);out={}
    for k,n in enumerate(names):
        p=P[n];vm,idx,uv=at[k];idx=idx.astype(int);V0,F0,N0=M[n];V=V0[vm];N=N0[vm];px=uv*SIZE;ys=[];xs=[];ps=[];ns=[];ts=[];bs=[]
        for t in idx:
            a=px[t];mn=np.maximum(np.floor(a.min(0)-1).astype(int),0);mx=np.minimum(np.ceil(a.max(0)+1).astype(int),SIZE);X,Y=np.meshgrid(np.arange(mn[0],mx[0]),np.arange(mn[1],mx[1]));e1=a[1]-a[0];e2=a[2]-a[0];d=e1[0]*e2[1]-e2[0]*e1[1]
            if abs(d)<1e-9: continue
            x=X+.5-a[0,0];y=Y+.5-a[0,1];u=(x*e2[1]-y*e2[0])/d;v=(y*e1[0]-x*e1[1])/d;e=1./np.sqrt(abs(d));m=(u>-e)&(v>-e)&(u+v<1+e)
            if not m.any(): continue
            u=np.clip(u[m],0,1);v=np.clip(v[m],0,1);s=np.maximum(u+v,1);u=u/s;v=v/s;w=np.stack([1-u-v,u,v],1);P1=V[t[1]]-V[t[0]];P2=V[t[2]]-V[t[0]];Tn=(P1*e2[1]-P2*e1[1])/d;Bn=(P2*e1[0]-P1*e2[0])/d
            ys.append(Y[m]);xs.append(X[m]);ps.append(w@V[t]);ns.append(w@N[t]);ts.append(np.broadcast_to(Tn,(len(u),3)));bs.append(np.broadcast_to(Bn,(len(u),3)))
        ys,xs=np.concatenate(ys),np.concatenate(xs);q,Ng,Tg,Bg=[np.concatenate(a_).astype(F) for a_ in(ps,ns,ts,bs)];_,u=np.unique(ys*SIZE+xs,return_index=True);ys,xs,q,Ng,Tg,Bg=ys[u],xs[u],q[u],Ng[u],Tg[u],Bg[u];Ng/=ln(Ng)[:,None]+1e-9
        if p['f'] is not None:
            f,fd=p['f'],p['fd'];lim=p['h']*1.6
            for _ in range(2): q=q-np.nan_to_num(grad(f,q,.004)*np.clip(f(q),-lim,lim)[:,None])*.9
            g=grad(fd,q,.0032);ok=(g*Ng).sum(1)>.05;Nd=np.nan_to_num(np.where(ok[:,None],g,Ng));cv=np.nan_to_num(np.clip(curv(f,q,.008)*.55+curv(f,q,.020)*.30+curv(fd,q,.010)*.15,-1,1))
        else: Nd=Ng;cv=np.zeros(len(q),F)
        ao=shadow(q,Ng) if p['ao'] else np.ones(len(q),F)
        col,mt,ro,he=p['paint'](q,Nd,Nd,ao,cv);C[ys,xs]=np.clip(col,0,1);MT[ys,xs]=np.stack([mt,ro,he],1)
        T1=Tg-Ng*(Tg*Ng).sum(1)[:,None];T1/=ln(T1)[:,None]+1e-9;B1=np.cross(Ng,T1);B1*=np.sign((B1*Bg).sum(1))[:,None];NM[ys,xs]=np.stack([.5+.5*(Nd*T1).sum(1),.5+.5*(Nd*B1).sum(1),ao],1);cov[ys,xs]=True
        b=p['inst'][0][1];out[n]=dict(V=V,N=N,F=idx,uv=uv,mat=p['mat'],inst=[dict(V=V,N=N,F=idx,W={b:np.ones(len(V))})]);log(n,len(q))
    log('painted, coverage',round(cov.mean(),2));i=distance_transform_edt(~cov,return_distances=False,return_indices=True)
    for a,nm in((C,'color'),(NM,'normal'),(MT,'metal')):
        a=a[i[0],i[1]]
        if nm=='color': g=cv2.GaussianBlur(a,(0,0),1.3);a=np.clip(a+(a-g)*.4,0,1)
        cv2.imwrite(WK+nm+'.png',(a[:,:,::-1]*255+.5).astype(np.uint8))
    pickle.dump(dict(parts=out,glow={},bones=BONES,cfg=CFG,tris=sum(len(m[1]) for m in M.values())),open(WK+'long_arm.pkl','wb'));log('done')
