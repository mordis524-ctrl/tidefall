"""33 bones and who follows which bone. Worked out on the full model, then handed to the light one -> rig.npz (meters, he stands on 0, faces +z)"""
from seg import *
from scipy.sparse.csgraph import dijkstra
from scipy.spatial import cKDTree
K=4.;Y0=-.3055;m=np.load('m0.npz');cr,gold=m['cr'],m['gold'];tooth=np.load('q.npz')['tooth'];x,y,z=P.T;ax=np.abs(x)
ss=lambda a,b,q:(lambda k:k*k*(3-2*k))(np.clip((q-a)/(b-a),0,1))
J=[('root',None,(0,Y0,.15)),('body','root',(0,-.10,.18)),('hips','body',(0,-.10,.02)),('chest','body',(0,-.09,.34)),('neck','chest',(0,-.075,.53)),('head','neck',(0,-.06,.625)),('jaw','head',(0,-.088,.665))]
TZ=[(-.13,-.14),(-.16,-.27),(-.185,-.40),(-.205,-.53),(-.225,-.66),(-.245,-.79)];J+=[(f'tail{i+1}','hips' if i==0 else f'tail{i}',(0,a,b)) for i,(a,b) in enumerate(TZ)]
J+=[('sword','chest',(-.01,.045,.40)),('wheel','body',(.03,.02,.12)),('crownL','hips',(.10,-.01,-.09)),('crownR','hips',(-.10,-.01,-.09))]
LEG={'F':((.150,-.09,.44),(.262,-.13,.43),(.256,-.235,.495),(.256,-.28,.585)),'H':((.135,-.115,.005),(.215,-.15,.02),(.212,-.238,-.065),(.225,-.28,.015))}
for a in 'FH':
    for s,g_ in(('L',1),('R',-1)):
        for k,(nm,par) in enumerate((('up','chest' if a=='F' else 'hips'),('lo','up'),('ft','lo'),('to','ft'))):
            q=np.array(LEG[a][k]);
            if a=='H' and s=='R': q=q+[.005,0,-.035*(k>1)]
            J.append((nm+a+s,par+(a+s if par in('up','lo','ft') else ''),tuple(q*[g_,1,1])))
names=[j[0] for j in J];ix={n:i for i,n in enumerate(names)};par=np.array([-1 if j[1] is None else ix[j[1]] for j in J]);pos=np.array([j[2] for j in J],float)
W=np.zeros((nw,len(names)),'f4')
def chain(zz):   # along the back, from tail tip to head
    o=[('tail6',-.79),('tail5',-.66),('tail4',-.53),('tail3',-.40),('tail2',-.27),('tail1',-.14),('hips',None)];r=np.zeros((len(zz),len(names)),'f4');b=[('tail6',-.79,.035),('tail5',-.66,.04),('tail4',-.53,.045),('tail3',-.40,.05),('tail2',-.27,.055),('tail1',-.135,.06),('hips',.09,.075),('body',.27,.075),('chest',.535,.045),('neck',.625,.035),('head',9,1)]
    lo=np.ones(len(zz))
    for n,j,h in b:
        up=ss(j-h,j+h,zz);r[:,ix[n]]=lo*(1-up);lo=lo*up
    return r
W[:]=chain(z)
# legs
def sm(a,n):
    a=a.astype(float)
    for _ in range(n): a=R@a
    return a
tot=np.zeros(nw)
for a,zc,yc,rr,xi in(('F',.455,-.118,.108,.198),('H',-.005,-.125,.095,.172)):
    lo,hi=(.335,.80) if a=='F' else(-.24,.16)
    for s,g_ in(('L',1),('R',-1)):
        sx=x*g_;dz=0 if g_>0 or a=='F' else -.02
        L=(sx>xi)&(np.hypot(z-zc-dz,y-yc)<rr)|(sx>(.185 if a=='F' else .155))&(y<-.165)&(np.abs(z-zc-dz)<rr*1.05)|(sx>.128)&(y<-.212)&(z>lo)&(z<hi)&((y<-.262)|(sx>.165))
        pc=parts(L,500);L=np.zeros(nw,bool);L[pc[0]]=True;toe=L&(y<-.262)
        L=sm(L,130);L=ss(.12,.88,L);L[toe]=1
        A=[pos[ix[n+a+s]] for n in('up','lo','ft','to')]
        def side(j,n,h): return ss(-h,h,(P-j)@(n/np.linalg.norm(n)))
        def bis(a_,b_,c_): u=(b_-a_)/np.linalg.norm(b_-a_);v=(c_-b_)/np.linalg.norm(c_-b_);return u+v
        e=side(A[1],bis(A[0],A[1],A[2]),.032);f=ss(-.222,-.252,y);t=ss(-.018,.018,np.hypot(x-A[2][0],z-A[2][2])-.105 if a=='H' else z-A[3][2]-.01)
        w_=np.zeros((nw,len(names)),'f4');w_[:,ix['up'+a+s]]=(1-e)*(1-f);w_[:,ix['lo'+a+s]]=e*(1-f);w_[:,ix['ft'+a+s]]=f*(1-t);w_[:,ix['to'+a+s]]=f*t
        W=W*(1-L[:,None])+w_*L[:,None];tot+=L;print('leg',a+s,int((L>.5).sum()),P[L>.5].min(0).round(2),P[L>.5].max(0).round(2))
# jaw: gums are clear, every tooth goes with the gum it grows from
lw=np.interp(z,[.655,.90,.95],[-.097,-.153,-.153]);uw=np.interp(z,[.655,.72,.90,.95],[-.088,-.062,-.064,-.07]);zone=(z>.655)&(ax<.135)&(y>-.225)
Jw=zone&(y<lw-.004);Up=zone&(y>uw+.004);band=zone&~Jw&~Up
q=np.where(zone)[0];inv=np.full(nw,-1);inv[q]=np.arange(len(q));e=np.r_[T[:,:2],T[:,1:],T[:,[0,2]]];e=e[zone[e].all(1)];G=sp.coo_matrix((np.linalg.norm(P[e[:,0]]-P[e[:,1]],axis=1),(inv[e[:,0]],inv[e[:,1]])),shape=(len(q),)*2).tocsr()
dj=dijkstra(G,False,inv[np.where(Jw)[0]],min_only=True);du=dijkstra(G,False,inv[np.where(Up)[0]],min_only=True);jm=np.zeros(nw);jm[q]=dj<du;print('jaw',int(jm.sum()),'band',int(band.sum()))
hinge=ss(.655,.69,z);hard=jm.copy();j_=jm*hinge
for k in range(36): j_=R@j_;j_=np.where(tooth|(z>.72),hard,j_)
h=W[:,ix['head']]+W[:,ix['neck']];W[:,ix['jaw']]=j_*h;W[:,ix['head']]*=1-j_;W[:,ix['neck']]*=1-j_
# crystals are stiff: each goes with the place on the back it grows from (they all lean back the same way), the four big ones have a bone each
yb=np.interp(z,[-.95,-.60,-.35,-.20,0,.5,.65],[-.215,-.13,-.07,-.03,.035,.05,.04]);up=np.maximum(y-yb,0);zb=z+np.interp(z,[-.6,-.3,0],[1.15,1.0,.85])*up
zb=z+np.interp(zb,[-.6,-.3,0],[1.15,1.0,.85])*up
stiff=sm((cr|gold|(y>yb+.02))&(z<.62),6)[:,None];body_=W.copy();rig_=chain(zb);keep=1-W[:,[i for n,i in ix.items() if n[:2] in('up','lo','ft','to') or n=='jaw']].sum(1,keepdims=True);W=W*(1-stiff*keep)+rig_*stiff*keep
for n,q,h in(('sword',(zb>.345)&(zb<.52)&(x>-.088)&(x<.07)&(y>.03),(.06,.115)),('wheel',(zb>-.01)&(zb<.20)&(x>-.018+.10*(y-.1))&(x<.13)&(y>.02),(.045,.10)),('crownL',(zb>-.19)&(zb<.01)&(x>.062)&(y>-.03),(.0,.05)),('crownR',(zb>-.19)&(zb<.01)&(x<-.062)&(y>-.03),(.0,.05))):
    q=q&(cr|gold|(sm(cr,10)>.3));pc=parts(q,60);q=np.zeros(nw,bool);q[pc[0]]=True;a=ss(.2,.8,sm(q,5))*ss(*h,y);print(n,int((a>.5).sum()),P[a>.5].min(0).round(3),P[a>.5].max(0).round(3));W*=1-a[:,None];W[:,ix[n]]+=a
# on to the light body
l=np.load('low1.npz');D=np.load('hi2.npz');v=l['v'];tr=cKDTree(P);dd,i=tr.query(v,k=3);w_=1/(dd+1e-4);w_/=w_.sum(1,keepdims=True);Q=np.einsum('ij,ijk->ik',w_,W[i])
ex=D['tag']>0;ev=D['v'][ex];et=D['tag'][ex];d2,i2=cKDTree(ev).query(v);own=d2<dd[:,0]*.6
for t,n in((1,'sword'),(2,'wheel')): k=own&(et[i2]==t);Q[k]=0;Q[k,ix[n]]=1;print('copy',n,k.sum())
o=np.argsort(-Q,1)[:,:4];jw=np.take_along_axis(Q,o,1);jw[jw<.02]=0;jw/=jw.sum(1,keepdims=True)
np.savez('rig.npz',names=names,parent=par,pos=(pos-[0,Y0,0])*K,v=(v-[0,Y0,0])*K,n=l['n'],uv=l['uv'],t=l['t'],ji=o,jw=jw,glass=np.load('glass.npy'));print('bones',len(names),'weights',(jw>0).sum(1).mean())
# picture of who follows whom
from PIL import Image
pal=np.random.default_rng(4).uniform(.15,1,(len(names),3));cc=W@pal
def pl(a,b,dp): k=900;im=np.full((int(.66*k),int(1.94*k),3),255,'u1');i=np.argsort(dp);u=((a[i]+.97)*k).astype(int);w=((.33-b[i])*k).astype(int);g=(w>=0)&(w<im.shape[0]-2);c=(cc[i]*255).clip(0,255).astype('u1');[im.__setitem__((w[g]+p_,u[g]+q_),c[g]) for p_ in(0,1) for q_ in(0,1)];return im
Image.fromarray(np.vstack([pl(z,y,x),pl(z,y,-x),pl(z,x*.85,-y)])).save('who.jpg')
