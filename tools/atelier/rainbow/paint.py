"""python3 paint.py r|u : colour fixes, glow map, chassis and wheel pictures -> {n}_color/normal/orm/glow.png"""
import sys,numpy as np,cv2,scipy.sparse as sp
from scipy import ndimage
from scipy.sparse.csgraph import connected_components
from PIL import Image
import parts
from parts import STRIP,CH,WH
n=sys.argv[1];used=np.load(f'{n}_used.npy');S=used.shape[0];z_=np.load(f'{n}_raw.npz');I=(z_['I0'],z_['I1']);q=z_['q'];c=z_['col'].copy();orm=z_['orm'].copy();f,B=z_['f'],z_['B'];nm=np.load(f'{n}_nm.npy');nn=z_['n']
d=np.load(f'{n}1.npz');w,ht=d['w'],d['t'];it=lambda a:np.einsum('ij,ij...->i...',B,a[ht[f]])
nw=w.max()+1;fi=np.zeros(nw,int);fi[w]=np.arange(len(w));V=d['v'].astype(float)[fi];C=d['c'].astype(float)[fi];T=w[ht]
i=np.r_[T[:,0],T[:,1],T[:,2]];j=np.r_[T[:,1],T[:,2],T[:,0]];R=sp.coo_matrix((np.ones(len(i)),(i,j)),shape=(nw,nw)).tocsr();R=((R+R.T)>0).astype(float);deg=np.asarray(R.sum(1)).ravel()
ss=lambda a,b,q:(lambda k:k*k*(3-2*k))(np.clip((q-a)/(b-a),0,1))
def noise(x,seed=0):
    r=np.random.default_rng(seed).random(4096);k=np.floor(x).astype(int);t=x-k;t=t*t*(3-2*t);return r[k%4096]*(1-t)+r[(k+1)%4096]*t
def n3(p,s,seed=0):  # soft 3d-ish noise 0..1
    return (noise(p[:,0]*s+7*noise(p[:,1]*s*.7,seed+1)+40,seed)+noise(p[:,1]*s+7*noise(p[:,2]*s*.7,seed+2)+80,seed+3)+noise(p[:,2]*s+7*noise(p[:,0]*s*.7,seed+4)+120,seed+5))/3
x,y,z=q.T;glow=np.zeros_like(c)
if n=='r':
    vx,vy,vz=V.T;r,g,b=C.T;blue=(b>r+.12)&(g>r+.02)
    ok=~((np.abs(vx)>.19)&(vy>.84)&(vz<.5))&(vy>.345)&(vz>-.72)
    m=ok&(r>.24)&(r>g+.03)&(r>.42*b)&~((vz>.62)&(vy>1.33))
    k,l=connected_components(R[m][:,m],directed=False);id=np.where(m)[0];cnt=np.bincount(l);ring=np.asarray((R[id]@(~m).astype(float))).ravel();rb=np.asarray((R[id]@((~m)&blue).astype(float))).ravel()
    share=np.bincount(l,rb)/np.maximum(np.bincount(l,ring),1);good=(cnt<2500)&(share>.55);muz=np.bincount(l,V[id,2])/cnt>.76;good|=muz&(cnt<9000)
    sel=np.zeros(nw,bool);sel[id[good[l]]]=True;print('speck patches',good.sum(),'verts',sel.sum(),'largest',np.sort(cnt[good])[-5:])
    s=sel.astype(float)
    for _ in range(4): s=np.maximum(s,(R@s>0)*1.)
    hole=s>0;X=C.copy();src=(~hole&(blue|(vz>.76))).astype(float);val=X*src[:,None];wt=src.copy()
    N=R[hole];X[hole]=0;wt2=src.copy()
    for _ in range(140):
        num=N@(X*wt2[:,None]);den=N@wt2;X[hole]=num/np.maximum(den,1e-9)[:,None];wt2[hole]=(den>0)*1.
    fill=np.where((wt2>0)[:,None],X,C);sm=s.copy()
    a=it(sm[w]);c=c*(1-a[:,None])+it(fill[w])*a[:,None]
    np.savez('r_specks.npz',sel=sel)
else:
    r,g,b=c.T;mx=c.max(1);mn=c.min(1);sat=(mx-mn)/np.maximum(mx,1e-3);lum=.3*r+.59*g+.11*b
    th=np.interp(y,[.86,.96,1.05],[.42,.315,.215]);wing=ss(-.012,.012,np.abs(x)-th)*(y>.84)*ss(.42,.38,z)*(z>-.17);boot=ss(.375,.355,y)
    eye=((z>.56)&(y>1.355)&(y<1.49)&(np.hypot((np.abs(x-.035)-.085),0)<.09))*1.
    mouth=((z>.52)&(y<1.385)&(y>1.045)&(z>.53)&(mx>.12))*1.
    fur=(b>r-.015)&(mx<.42)&(z<.6)&(sat<.75);coll=(y>.9)&(y<np.where(np.abs(x)>.15,1.24,1.17))&(z>-.06)&(z<.62)
    free=np.clip(1-wing-boot,0,1)*(1-np.maximum(eye,mouth*(z>.52)))
    # everything bright or colourful on body, horn, mane, tail becomes ember
    h=np.clip((mx-.20)/.45,0,1)*np.clip((sat-.35)/.25,0,1)
    h=np.maximum(h,np.clip((mx-.48)/.12,0,1))
    heat=np.clip(np.where(g>r*.55,.55*mx+.35*lum,.75*mx+.25*lum)*1.02-.02,0,1)
    ramp=lambda t:np.stack([np.interp(t,[0,.25,.5,.75,1],[.03,.38,.86,1,1]),np.interp(t,[0,.25,.5,.75,1],[.028,.035,.17,.42,.72]),np.interp(t,[0,.25,.5,.75,1],[.03,.018,.03,.06,.22])],1)
    hair=(((z<-.60)&(y>.25))|((z<.50)&(z>-.05)&(y>1.0)&(np.abs(x)<.2)&(y-1.05>(z-.42)*1.1)))
    e=ramp(np.where(hair,heat*.82,heat));a=(h*free)[:,None];c=c*(1-a)+e*a
    # what stays: near black, no blue or violet cast except the fur
    r2,g2,b2=c.T;cast=np.clip((np.maximum(b2,g2)-r2)/.05,0,1)*(1-wing)*(1-boot)*(1-eye)*(1-mouth)*(~(fur&coll));gr=c.mean(1);c=c*(1-cast[:,None])+np.stack([gr*1.04,gr*.97,gr*.95],1)*cast[:,None]
    glow=np.maximum(glow,e*(np.clip((heat-.30)/.35,0,1)*h*free)[:,None])
    # eyes: hot pink with a white heart
    er=eye*np.clip((r-g-.12)/.2,0,1)+eye*np.clip((mn-.6)/.2,0,1);er=np.clip(er,0,1);glow=np.maximum(glow,c*np.array([1,.75,1])*(er*np.clip((mx-.45)/.3,0,1))[:,None])
    # gum: a dirty dark pink, not candy
    gum=mouth*np.clip((r-g-.06)/.12,0,1)*np.clip((b-g)/.06,0,1);c=c*(1-gum[:,None])+(c*np.array([.80,.55,.62]))*gum[:,None]
    # wings: the spots and warm fields give off a little light
    wg=wing*np.clip((mx-.42)/.35,0,1)*np.clip((sat-.4)/.25,0,1);glow=np.maximum(glow,c*(wg*.42)[:,None])
    np.save('u_eye.npy',er)
met=np.minimum(orm[:,2],.25);orm=orm.copy();orm[:,2]=met
if n=='u':
    st=np.clip(1-wing-boot-eye-mouth,0,1)[:,None];rough=np.maximum(orm[:,1:2],.62);orm[:,1:2]=orm[:,1:2]*(1-st)+rough*st;orm[:,2]*=1-st[:,0]
    dk=np.clip((.30-c.max(1))/.15,0,1)[:,None]*st;c=c*(1+.32*dk)+.012*dk
else:
    hn=((z>.72)&(y>1.44)&(c.min(1)>.30))[:,None];c=np.where(hn,np.clip(c*1.16,0,1),c);orm[:,2]*=1-hn[:,0]
nm=nm.copy();P=np.zeros((S,S,3));jd=ndimage.distance_transform_edt(~used,return_distances=False,return_indices=True)
def full(a): k=np.zeros((S,S,3));k[I]=a;return k[jd[0],jd[1]]
if n=='r':
    try:
        import eyes;c,orm=eyes.paint(q,c,orm)
    except ImportError: pass
col,nor,om,gl=full(c),full(nm*.5+.5),full(orm),full(glow)
Y0=int((STRIP+.001)*S);col[Y0:]=.2;nor[Y0:]=[.5,.5,1];om[Y0:]=[0,.6,0];gl[Y0:]=0
# chassis picture from the full model, seen square from its cleaner side
h=np.load(f'{n}_chas.npz');G=float(h['G']);cw=int(CH[2]*S);chh=int((STRIP+.1-CH[1])*S)-1;u0,v0=int(CH[0]*S),int(CH[1]*S);mask=(h['dA']>.0236)&(h['dA']<.047);cA=h['cA'].astype(float)/255
cA=cv2.erode(mask.astype('u1'),np.ones((5,5)))[...,None]*cA;ok=cv2.erode(mask.astype('u1'),np.ones((5,5)))>0;jj=ndimage.distance_transform_edt(~ok,return_distances=False,return_indices=True);cA=cA[jj[0],jj[1]];nA=h['nA'][jj[0],jj[1]]
if n=='u': gg=cA.mean(2,keepdims=True);hot=np.clip((cA[...,:1]-cA[...,2:])/.12,0,1);cA=cA*(1-hot)+np.array([.10,.095,.095])*hot
M=np.float32([[0,0,0],[0,0,0]]);sx=.36/cw   # metres per texel
xs=((np.arange(cw+8)-4+u0)/S-CH[0])/CH[2]*.36-.18;ys=.122-((np.arange(chh)+v0+.5)/S-CH[1])/CH[2]*.36
mx_,my=np.meshgrid(((xs+.2)/G-.5).astype('f4'),((.14-ys)/G-.5).astype('f4'));k=max(1,int(sx/G));rm=lambda a:cv2.remap(cv2.blur(a.astype('f4'),(k,k)),mx_,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
xa=slice(max(0,u0-4),max(0,u0-4)+cw+8);ya=slice(v0,v0+chh);col[ya,xa]=rm(cA);nv=rm(nA);nn2=np.stack([nv[...,0],nv[...,1],np.maximum(nv[...,2],.2)],-1);nn2/=np.linalg.norm(nn2,axis=-1,keepdims=True);nor[ya,xa]=nn2*.5+.5;om[ya,xa]=[0,.45 if n=='r' else .75,.2 if n=='r' else .05]
# wheel: angle across, hub - side - tread - side - hub down
ww,wh=int(WH[2]*S),int(WH[3]*S);u0,v0=int(WH[0]*S),int(WH[1]*S);an=(np.arange(ww+16)-8)/ww*2*np.pi;ac=(np.arange(wh+4)-2)/wh;an,ac=np.meshgrid(an,ac);*_,L,pr=parts.wheel(n);rad=np.interp(ac,L,pr[:,0])/pr[:,0].max()
pn=lambda a,b,s:(lambda X,Y:sum(np.sin(X*k1+Y*k2+p)*g for k1,k2,p,g in s))(a,b)
rs=np.random.default_rng(5);w1=pn(an,ac*5,[(2,2.,.3,.9),(3,-3.,2.,.7)]);sw=[(k,g*3,rs.uniform(0,6.3),.42) for k,g in((3,.6),(5,-1.1),(4,1.7),(7,.9),(6,-1.9))];q1=pn(an+.25*w1,ac*4+.5*w1,sw);sw=[(k,g*4,rs.uniform(0,6.3),.4) for k,g in((13,1.),(17,-1.6),(11,2.2),(19,.5))];q2=pn(an+.12*q1,ac*4+.5*q1,sw)
hub=ss(.66,.62,rad)
if n=='r':
    base=np.array([.10,.67,.67])*(1+.10*q1+.05*q2)[...,None];base=base*(1-.25*ss(.93,.70,rad)[...,None])
    st=(np.abs((an*3/np.pi+ac*1.2)%2-1)<.16)*ss(.66,.72,rad)*ss(.99,.9,rad);base=base*(1-.55*st[...,None])+np.array([.82,.97,.93])*.55*st[...,None]
    hc=np.array([.30,.31,.34])*(.8+.5*(np.cos(an*5)>.25))[...,None];w_=base*(1-hub[...,None])+hc*hub[...,None];ro=.38+.2*hub;me=.15*hub;ge=0*w_
else:
    t=np.clip(.50+.26*q1+.13*q2,0,1);R3=lambda t:np.stack([np.interp(t,[0,.3,.55,.8,1],[.16,.62,.96,1,1]),np.interp(t,[0,.3,.55,.8,1],[.03,.10,.33,.62,.85]),np.interp(t,[0,.3,.55,.8,1],[.015,.02,.04,.12,.35])],-1)
    base=R3(t);hc=np.array([.08,.075,.075])*(.8+.6*(np.cos(an*5)>.25))[...,None];w_=base*(1-hub[...,None])+hc*hub[...,None];ro=.55+.2*hub;me=0*hub;ge=base*(ss(.25,.6,t)*(1-hub))[...,None]*.95
sl=(slice(v0-2,min(S,v0-2+wh+4)),slice(u0-8,u0-8+ww+16));k=sl[0].stop-sl[0].start;col[sl]=w_[:k];gl[sl]=ge[:k];nor[sl]=[.5,.5,1];om[sl]=np.stack([0*ro,ro,me*np.ones_like(ro)],-1)[:k]
om[...,0]=1
for a,k in((col,'color'),(nor,'normal'),(om,'orm'),(gl,'glow')): Image.fromarray(np.uint8(np.clip(a,0,1)*255+.5)).save(f'{n}_{k}.png')
