"""Clockmane's SECOND PICTURE, for the camera behind the hero (switch nearFoes): python3 tools/atelier/bloomland/clockmane_near.py -> clockmane_near.webp
Same body, same places in the picture, so the game only swaps one for the other. No black line goes round him there, so the form has to be painted:
deep warm color in every fold, petals from deep gold at the root to bright yellow at the tip, a tidy coat, paws and a face that read from below.
Works on the finished clockmane.glb (no bpy, no xatlas). Every triangle is given back to the part it was made from, then painted in that part's own frame."""
import sys,json,struct,io,numpy as np
from pathlib import Path
HERE=Path(__file__).resolve().parent;ROOT=HERE.parents[2];sys.path[:0]=[str(HERE),str(HERE.parent/'redmoon'),str(ROOT/'assets/models/blender/bosses/source')]
from stonekit import *
import bk,clockmane as K
from scipy.spatial import cKDTree
from scipy.ndimage import distance_transform_edt,map_coordinates
from PIL import Image
import cv2
DIR=ROOT/'assets/models/blender/bloomland';SIZE=1024;P=bk.P
b=(DIR/'clockmane.glb').read_bytes();l=struct.unpack('<I',b[12:16])[0];J=json.loads(b[20:20+l]);bn=b[28+l:]
CT={5120:('i1',1,127),5121:('u1',1,255),5122:('<i2',2,32767),5123:('<u2',2,65535),5125:('<u4',4,1),5126:('<f4',4,1)};NC=dict(SCALAR=1,VEC2=2,VEC3=3,VEC4=4)
def rd(i):
    a=J['accessors'][i];v=J['bufferViews'][a['bufferView']];t,sz,mx=CT[a['componentType']];n=NC[a['type']];st=v.get('byteStride',sz*n);o=v.get('byteOffset',0)+a.get('byteOffset',0)
    x=np.lib.stride_tricks.as_strided(np.frombuffer(bn,'u1',st*(a['count']-1)+sz*n,o),(a['count'],sz*n),(st,1)).copy().view(t).reshape(-1,n);return x.astype(F)/mx if a.get('normalized') else x
pr=J['meshes'][0]['primitives'][0];at=pr['attributes'];up=lambda v:np.stack([v[:,0],-v[:,2],v[:,1]],1).astype(float);V=up(rd(at['POSITION']));N=up(rd(at['NORMAL'])[:,:3]);UV=rd(at['TEXCOORD_0']).astype(float);TR=rd(pr['indices']).reshape(-1,3).astype(int)
# ---- which part is this triangle, and which copy of it
def owners():
    c=V[TR].mean(1);best=np.full(len(TR),1e9);who=np.full((len(TR),2),-1);names=[n for n in P if P[n]['mat']=='atlas']
    for k,n in enumerate(names):
        p=P[n];tree=cKDTree(np.asarray(p['mesh'][0])[np.asarray(p['mesh'][1])].mean(1)) if p['mesh'] is not None else None
        for m,(M,_) in enumerate(p['inst']):
            M=np.asarray(M,float);q=xf(np.linalg.inv(M),c)
            if tree is not None: d=tree.query(q)[0]*scl(M)*1.0
            else:
                lo,hi=np.array(p['bb'][0])-.05,np.array(p['bb'][1])+.05;ok=((q>lo)&(q<hi)).all(1);d=np.full(len(c),1e9);d[ok]=np.abs(p['f'](q[ok].astype(F)))*scl(M)+.012   # a hair behind meshes: those are exact
            u=d<best;best[u]=d[u];who[u]=(k,m)
    # triangles that hang together belong together: where an arm goes into the body a single one could be given to the wrong part
    from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
    n=len(V);_,lab=connected_components(coo_matrix((np.ones(len(TR)*2),(np.r_[TR[:,0],TR[:,1]],np.r_[TR[:,1],TR[:,2]])),(n,n)),directed=False);lab=lab[TR[:,0]];key=who[:,0]*1000+who[:,1]
    for L in np.unique(lab): m=lab==L;v,c=np.unique(key[m],return_counts=True);who[m]=divmod(v[c.argmax()],1000)
    return names,who,best
# ---- paint. L = how light a spot is; the folds get a color of their own instead of gray
COAT=('#742a18','#b34d1c','#dd7f2a','#f2a040','#fac874');CREAM=('#8f5340','#c48e68','#e6be8e','#f6deb4','#fff2d8');FOLD='#7c2f1e';LEAF=('#0f3a2a','#23683a','#4f9a3c','#8fc24a','#d6e88a');CLAW=('#4a2a26','#8a5a44','#d8b48c');GOLD=('#a63c08','#d86a0a','#f29a12','#fdc426','#ffe560','#fff3a0')
def base(q,N,Nw,ao,cv,hair=(1,.2,1),amp=.10,seed=4):
    L=.50+.26*Nw[:,2]-.05*Nw[:,1]+np.clip(cv,0,.6)*.30;h=noise(q*A(*hair),.045,seed)*.6+noise(q*A(*hair),.022,seed+5)*.4;return L+(h-.5)*amp*2+(fbm(q,.5,seed+2)-.5)*.10
def folds(c,ao,cv,k=1.,col=FOLD): return mix(c,col,np.clip(ss(.03,.42,-cv)*.80+ss(.82,.25,ao)*.62,0,.86)*k)
def fur(q,N,Nw,ao,cv,cream=None,hair=(1,.2,1),k=1.,amp=.10,lift=0.):
    L=base(q,N,Nw,ao,cv,hair,amp)+lift;c=ramp(L,*COAT)
    if cream is not None: c=mix(c,ramp(L+.14,*CREAM),cream)
    return folds(c,ao,cv,k)
def tooth(a,s,seed): return (noise(np.stack([a,a*0,a*0],1)*1.,s,seed)-.5)*2
def body(q,N,Nw,ao,cv):
    x,y,z=q.T;jag=.045*(noise(q*A(1.,.5,.3),.06,7)-.5)*2;belly=ss(1.22,1.02,z+jag)*.92;bib=ss(-.70,-.92,y+jag)*ss(2.25,1.9,z)
    c=fur(q,N,Nw,.62+.38*ao,cv*.7,np.maximum(belly,bib),(1.6,.16,1.6));c=mix(c,FOLD,ss(-.78,-1.06,y)*ss(1.6,2.1,z)*.55)                      # the shadow his mane throws on neck and shoulders
    top=ss(.60,.86,Nw[:,2]+.45*(fbm(q,.30,11)-.5))*ss(-.62,-.35,y)*ss(.44,.30,np.abs(x)+.12*(noise(q,.2,3)-.5));L=.40+.30*Nw[:,2]+.34*(noise(q*A(1,.4,1),.06,9)-.5);c=mix(c,'#6a3a28',ss(.0,.5,top)*ss(1.,.5,top)*.6);c=mix(c,ramp(L,*LEAF),top)
    f=spots(q,.13,.014,.026,6,1.);return mix(c,np.where((hsh((q[:,0]*7).astype(int)+90,(q[:,1]*7).astype(int)+90)>.5)[:,None],hexc('#fff2cf'),hexc('#ff9ab4')),f*top)
def leg(z0):
    def f(q,N,Nw,ao,cv):
        a=np.arctan2(q[:,0]-.6,q[:,1]);z=q[:,2]+.055*np.abs(((a*3.2/PI)%1)-.5)*4-.05+.05*(noise(q,.08,5)-.5);s=ss(z0+.04,z0-.04,z);ao=np.where(q[:,2]<.75,1,.7+.3*ao);c=fur(q,N,Nw,ao,cv*ss(.40,.60,q[:,2]),s,(1.6,1.6,.2));return mix(c,FOLD,ss(.16,.0,np.abs(z-z0-.07))*.30+ss(.95,1.75,q[:,2])*ss(.1,-.7,N[:,0])*.35)
    return f
TOES=((-.21,-.30),(-.075,-.39),(.075,-.39),(.21,-.30))
def paw(q,N,Nw,ao,cv):
    x,y,z=q.T;L=.60+.30*N[:,2]-.12*N[:,1]*0+(noise(q*A(1,.4,1),.05,3)-.5)*.10;c=ramp(L,*CREAM);gap=np.min([np.abs(x-g*(1+.25*np.clip(-y-.25,0,1))) for g in(-.1425,0,.1425)],0)
    c=mix(c,'#9a5440',ss(.026,.004,gap)*ss(-.26,-.38,y)*.75);c=folds(c,np.maximum(ao,.85),cv*.8,.8,'#94503c');c=mix(c,'#a9654a',ss(-.05,-.17,z)*.45)
    sole=ss(-.45,-.72,N[:,2]);d=np.hypot(x/1.25,(y-.02))/.125;bean=np.min([np.hypot(x-a*1.0,y-b+.02) for a,b in TOES],0)/.052;pad=np.maximum(ss(1.12,.92,d),ss(1.15,.9,bean));c=mix(c,'#e2b792',sole*.6);return mix(c,ramp(.55+.35*(1-np.minimum(d,bean)),'#8a3a40','#c0605e','#ea9486'),pad*sole)
def claw(q,N,Nw,ao,cv): return ramp(.20+.30*N[:,2]+1.5*np.clip(-q[:,1]-.44,0,1),*CLAW)
def head(q,N,Nw,ao,cv):
    x=np.abs(q[:,0]);y,z=q[:,1],q[:,2];jag=(noise(q*A(1,.4,1),.06,7)-.5)*.10
    mz=np.clip(ss(.54,.45,np.hypot(x*.85,(z+.12)*1.15)+jag*.6)*ss(-.34,-.46,y),0,1);br=ss(.165,.125,np.hypot(x-.25,(z-.345)*1.45)+jag*.4)*ss(-.2,-.3,y);chin=ss(-.18,-.30,z+jag)*ss(-.1,-.3,y)
    c=fur(q,N,Nw,np.maximum(ao,.45),cv,np.maximum(np.maximum(mz,br*.95),chin*.8),(1,1,1) if 0 else (1.4,.4,1.4),.75,.08,.04)
    bridge=ss(.105,.05,x)*ss(-.40,-.52,y)*ss(.05,.14,z)*ss(.44,.30,z);c=mix(c,'#f4c987',bridge*.7);c=mix(c,FOLD,ss(.10,.02,np.abs(x-.105-.02*np.clip(z,0,1)))*ss(.42,.26,z)*ss(.0,.10,z)*ss(-.42,-.52,y)*.34)
    ey=ln(np.stack([x,y,z],1)-A(.245,-.475,.135))-.165;c=mix(c,ramp(.62+.2*Nw[:,2],*COAT),ss(.10,.05,ey)*ss(-.30,-.42,y));c=mix(c,'#a34a26',ss(.075,.020,ey)*ss(-.25,-.36,y)*.60);c=mix(c,'#451720',ss(.026,.010,ey)*ss(-.25,-.34,y)*.95)          # a dark lash line, and a soft warm shade around it
    bl=ss(.17,.04,np.hypot(x-.43,z+.05))*ss(-.1,-.3,y);c=mix(c,'#ee6a4e',bl*.42);st=ss(.026,.012,np.abs(x-.06-.11*np.clip(z-.34,0,1)))*ss(.33,.38,z)*ss(.60,.52,z)*ss(0,-.15,y)+ss(.022,.010,np.abs(x-.17-.10*np.clip(z-.40,0,1)))*ss(.44,.47,z)*ss(.60,.54,z)*ss(0,-.15,y);c=mix(c,'#8a3a22',np.clip(st,0,1)*.8)
    wh=spots(q,.075,.009,.014,3,1.)*mz*ss(.09,.13,x)*ss(-.02,-.08,z);c=mix(c,'#6a3028',wh*.85);c=mix(c,'#6e2a2c',ss(.020,.007,x)*ss(.03,-.02,z)*ss(-.34,-.28,z)*ss(-.55,-.62,y)*.9)          # the line under his nose
    c=mix(c,FOLD,ss(-.10,.22,y+.10*(noise(q,.12,8)-.5))*.62);mo=ss(-.20,-.25,z)*ss(-.10,-.2,y)*ss(-.1,-.4,N[:,2]);return mix(c,ramp(.30+.3*noise(q,.1),'#3a0c20','#7a1c34','#c04450'),mo)
def jaw(q,N,Nw,ao,cv):
    L=.56+.22*Nw[:,2]-.14*Nw[:,1]+(noise(q*A(1,.4,1),.05)-.5)*.10;c=mix(ramp(L,*CREAM),'#9a5440',ss(-.36,-.47,q[:,2])*.55);return mix(c,ramp(.40+.3*noise(q,.08),'#3e0c22','#9a2840','#e0606a'),ss(.3,.6,N[:,2])*ss(.24,.20,np.abs(q[:,0]))*ss(-.76,-.70,q[:,1]))
def petal(j):
    n,r0,Ln,w=K.LAY[j][:4];lo,hi=((.50,1.04),(.40,1.05),(.02,1.02))[j]
    def f(q,N,Nw,ao,cv):
        t=(q[:,1]-r0)/Ln;W=w*np.interp(t,[0,.25,.75,1],[.55,.92,1.,.72]);x=np.abs(q[:,0])/W;s=np.clip((t-lo)/(hi-lo),0,1);L=.06+.84*s**.85+.12*(noise(q*A(1.2,.10,1),.022,4+j)-.5)-(.02,.0,-.02)[j]
        L=L-ss(.16,.0,x)*.10*ss(1.,.6,t)-ss(.62,1.,x)*.17-np.where(N[:,2]<-.1,.22,0);return ramp(L,*GOLD)
    return f
def cup(q,N,Nw,ao,cv): return ramp(.34+.26*Nw[:,2]+.20*(noise(q,.10)-.5),*LEAF)
def leaf(q,N,Nw,ao,cv): x=np.abs(q[:,0]);L=.36+.20*Nw[:,2]+.22*(noise(q,.12,3)-.5)+1.1*x+.12*np.clip(q[:,1],0,1);c=ramp(L,*LEAF);return mix(c,'#dbe89a',ss(.028,.010,x)*.75)
def lid(q,N,Nw,ao,cv): e=q[:,2]*.80+q[:,1]*.6-.035;return mix(ramp(.64+.20*Nw[:,2]+.08*(noise(q,.05)-.5),*COAT),'#4a1a20',ss(.050,.022,np.abs(e))*.95)
def brow(q,N,Nw,ao,cv): return ramp(.16+.22*Nw[:,2]+.22*(noise(q*A(.4,1,1),.04)-.5),'#7a2c0c','#b85212','#e08a1e','#f6bc3c')
def ear(q,N,Nw,ao,cv): return mix(fur(q,N,Nw,ao,cv,None,(1,1,.3),.6),mix(ramp(.45+.25*Nw[:,2]+.25*(noise(q*A(1,1,.3),.04)-.5),'#7e2c30','#c8685a','#f0b090'),FOLD,ss(.10,.0,q[:,2])*.6),ss(.155,.11,np.hypot(q[:,0],(q[:,2]-.15)*.85))*ss(-.02,-.06,q[:,1]))
def nose(q,N,Nw,ao,cv): return mix(ramp(.34+.40*Nw[:,2]+.12*(noise(q,.05)-.5),'#5a1630','#a83248','#dc5c66','#f59a94'),'#fff0ea',ss(.040,.02,np.hypot(q[:,0]+.05,q[:,2]-.130))*.8)
def tail(q,N,Nw,ao,cv): L=.46+.26*Nw[:,2]+.12*(noise(q*A(1.4,.2,1.4),.05)-.5);c=ramp(L,*COAT);c=mix(c,FOLD,ss(1.75,1.40,q[:,1])*.45);return mix(c,ramp(.45+.26*Nw[:,2],*LEAF),ss(2.75,2.95,q[:,1]+.12*(noise(q,.08)-.5)*2))
def bud(q,N,Nw,ao,cv): a=np.arctan2(q[:,0],q[:,1]);return mix(ramp(.36+.26*Nw[:,2]+.5*(np.abs(((a/(2*PI)*10)%1)-.5)),*LEAF),ramp(.12+2.6*(q[:,2]-.27),*GOLD),ss(.29,.33,q[:,2]+.03*np.sin(a*10)))
def bald(q,N,Nw,ao,cv): d=spots(q,.13,.022,.034,5,1.);return mix(ramp(.46+.30*Nw[:,2]+.14*(noise(q,.09)-.5),'#7e3a1c','#bf6a2a','#e39a4c','#f4c080'),'#6e3018',d*.8)   # was nearly white and shone through between the petals
def whisk(q,N,Nw,ao,cv): return ramp(.45+.5*np.abs(q[:,0]),*CREAM)
teeth=lambda q,N,Nw,ao,cv:ramp(.45+.5*np.clip(np.abs(q[:,2]+.255)*6,0,1),'#a8735a','#efd6b0','#fff6e2')
EYE=eyeball(('#7a3c06','#e29a12','#ffe45a'),('#b9785c','#f0d8b2','#fff8ea'),(0,-1,-.02),44,20,(.30,-1,.46))
PAINT=dict(bald=bald,body=body,arm=leg(.66),leg=leg(.60),paw=paw,claws=claw,head=head,jaw=jaw,gold0=petal(0),gold1=petal(1),gold2=petal(2),cup=cup,leaves=leaf,budleaf=leaf,elid=lid,brow=brow,ear=ear,nose=nose,tail=tail,bud=bud,whisk=whisk,teethup=teeth,teethlo=teeth,eye=EYE)   # not named: as in clockmane.py
# ---- closeness shadows, as in build.py
def shade_grid():
    bbs=[]
    for p in P.values():
        if p['f'] is None: continue
        c=np.array([[x,y,z] for x in(0,1) for y in(0,1) for z in(0,1)]);bb=np.array(p['bb'])
        for M,_ in p['inst']: w=xf(M,bb[0]+c*(bb[1]-bb[0]));bbs.append((w.min(0),w.max(0)))
    lo=np.min([a for a,_ in bbs],0)-.15;hi=np.max([a for _,a in bbs],0)+.15;G=float((hi-lo).max()/130);glo=lo.astype(F);gsh=np.ceil((hi-lo)/G).astype(int)+1;g=np.full(gsh,.4,F);gg=np.stack(np.meshgrid(*[glo[i]+G*np.arange(gsh[i]) for i in range(3)],indexing='ij'),-1).astype(F)
    for p in P.values():
        if p['f'] is None or not p['ao']: continue
        bb=np.array(p['bb'])
        for M,_ in p['inst']:
            w=xf(M,bb[0]+c*(bb[1]-bb[0]));a=np.maximum(((w.min(0)-.2-glo)/G).astype(int),0);e=np.minimum(((w.max(0)+.2-glo)/G).astype(int)+1,gsh);s=tuple(slice(i,j) for i,j in zip(a,e));q=gg[s];d=p['f'](xf(np.linalg.inv(M),q.reshape(-1,3)))*scl(M);g[s]=np.minimum(g[s],d.reshape(q.shape[:3]))
    g=np.minimum(g,gg[...,2])
    def samp(pw,nw):
        o=np.zeros(len(pw),F);W=0
        for d,wt in((.09,1.),(.20,.9),(.36,.7)): o+=wt*np.clip((d-map_coordinates(g,((pw+nw*d-glo)/G).T,order=1,mode='nearest'))/d,0,1);W+=wt
        return np.clip(1-1.25*o/W,0,1)
    return samp
def main():
    names,who,_=owners();samp=shade_grid();img=np.zeros((SIZE,SIZE,3),F);cov=np.zeros((SIZE,SIZE),bool);px=UV*SIZE
    for k,n in enumerate(names):
        p=P[n];M=np.asarray(p['inst'][0][0],float);iM=np.linalg.inv(M);T=TR[(who[:,0]==k)&(who[:,1]==0)];q0=xf(iM,V);n0=(N@M[:3,:3])/scl(M);ys=[];xs=[];ps=[];ns=[]
        for t in T:
            a=px[t];mn=np.maximum(np.floor(a.min(0)-1).astype(int),0);mx=np.minimum(np.ceil(a.max(0)+1).astype(int),SIZE);X,Y=np.meshgrid(np.arange(mn[0],mx[0]),np.arange(mn[1],mx[1]));d=(a[1,0]-a[0,0])*(a[2,1]-a[0,1])-(a[2,0]-a[0,0])*(a[1,1]-a[0,1])
            if abs(d)<1e-9: continue
            x=X+.5-a[0,0];y=Y+.5-a[0,1];u=(x*(a[2,1]-a[0,1])-y*(a[2,0]-a[0,0]))/d;v=(y*(a[1,0]-a[0,0])-x*(a[1,1]-a[0,1]))/d;e=1./np.sqrt(abs(d));m=(u>-e)&(v>-e)&(u+v<1+e)
            if not m.any(): continue
            u=np.clip(u[m],0,1);v=np.clip(v[m],0,1);s=np.maximum(u+v,1);u/=s;v/=s;w=np.stack([1-u-v,u,v],1);ys.append(Y[m]);xs.append(X[m]);ps.append(w@q0[t]);ns.append(w@n0[t])
        ys=np.concatenate(ys);xs=np.concatenate(xs);q=np.concatenate(ps).astype(F);nn=np.concatenate(ns).astype(F);nn/=ln(nn)[:,None]+1e-9;_,u=np.unique(ys*SIZE+xs,return_index=True);ys,xs,q,nn=ys[u],xs[u],q[u],nn[u]
        if p['f'] is not None: g=np.nan_to_num(grad(p['fd'],q,.02));ok=(g*nn).sum(1)>-.2;nn=np.where(ok[:,None],g,nn).astype(F);cv=np.nan_to_num(np.clip(curv(p['f'],q,.03)*.4+curv(p['f'],q,.07)*.6,-1,1))
        else: cv=np.zeros(len(q),F)
        nw=(nn@(M[:3,:3]/scl(M)).T).astype(F);ao=samp(xf(M,q),nw) if p['ao'] else np.ones(len(q),F);img[ys,xs]=np.clip(PAINT.get(n,p['paint'])(q,nn,nw,ao,cv),0,1);cov[ys,xs]=True
    i=distance_transform_edt(~cov,return_distances=False,return_indices=True);img=img[i[0],i[1]];o=(img*255+.5).astype(np.uint8);out=sys.argv[1] if len(sys.argv)>1 else str(DIR/'clockmane_near.webp');im=Image.fromarray(o);im.save(out,**(dict(quality=84,method=6) if out.endswith('webp') else {}));print(out,Path(out).stat().st_size//1024,'KB, painted',round(float(cov.mean()),2))
if __name__=='__main__': main()
