# HER HELM, which the sculpture doesn't have (there was an empty hood): a closed face with a ridge, one narrow slanted slit on each side, and feathers swept back. Right half only.
# Also the plain dark suit under the armor, which closes every hole the cape left. Everything in the sculpture's space.
import os,sys;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../assets/models/blender/bosses/source'))
import numpy as np
from sdf import *
from skimage.measure import marching_cubes
def mesh(f,lo,hi,h):
    ax=[np.arange(a,b+h,h) for a,b in zip(lo,hi)];g=np.stack(np.meshgrid(*ax,indexing='ij'),-1);d=f(g.reshape(-1,3).astype(F)).reshape(g.shape[:3]);v,t,_,_=marching_cubes(d,0,spacing=(h,)*3);v=v+np.array(lo);n=grad(f,v.astype(F),h*.6);fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])
    if (fn*n[t[:,0]]).sum()<0: t=t[:,::-1]
    return v,t,n.astype(float)
YF=np.array([.180,.206,.216,.228,.240,.252,.264,.278,.290,.306]);ZF=np.array([.190,.1985,.2045,.2095,.2120,.2110,.2060,.1985,.1880,.1660])   # her profile: a brow, then a ridge that comes forward like a falcon's, then a small chin
YW=np.array([.180,.204,.212,.224,.238,.254,.270,.300]);XW=np.array([.0010,.0050,.0110,.0185,.0250,.0295,.0310,.0310])                            # half her width: broad at the temples, pointed at the chin
from scipy.interpolate import PchipInterpolator as _P
_zf=_P(YF,ZF);_xw=_P(YW,XW)
BROW=((.0006,.2555,.2118),(.013,.2615,.2030),(.0265,.2735,.1860),(.0325,.285,.168))
def side(p): return np.stack([np.abs(p[:,0]),p[:,1],p[:,2]],1).astype(F)
def head(p):
    q=side(p);x,y,z=q.T;sk=ell(q,(0,.266,.160),(.0315,.0375,.0405));Y=np.clip(y,.18,.306)
    fc=np.maximum.reduce([(z-_zf(Y))*.80+x*.62+x*x*7,(x-_xw(Y))*.93-(z-.19)*.10,.146-z,y-.296,.2035-y]);d=smin(sk,smax(fc,ell(q,(0,.248,.170),(.034,.052,.050)),.006),.007)
    d=smin(d,cone(q,(0,.215,.156),(0,.186,.160),.0185,.027),.010)
    for a,b in zip(BROW[:-1],BROW[1:]): d=smin(d,cone(q,a,b,.0017,.0017),.0022)
    return d
def slit(p):
    q=side(p);a=np.radians(24);u=(q[:,0]-.0125)*np.cos(a)+(q[:,1]-.2512)*np.sin(a);v=-(q[:,0]-.0125)*np.sin(a)+(q[:,1]-.2512)*np.cos(a);return np.maximum(np.abs(u)-.0098,np.abs(v)-(.0021-.09*np.maximum(u,-u*.5)))
def helm(p): h=head(p);return smax(h,-np.maximum(np.maximum(slit(p),-(h+.0040)),.17-p[:,2]),.0008)
def paint(p,N):
    q=side(p);h=head(p);sh=.40+.24*N[:,1]+.12*N[:,2]+.16*np.clip(curv(head,p.astype(F),.0025),-1,1);gl=(slit(p)<.0003)&(h<-.0020)&(p[:,2]>.17);br=np.min([cone(q,a,b,0,0) for a,b in zip(BROW[:-1],BROW[1:])],0)
    go=np.maximum(ss(.0030,.0020,br),ss(.0016,.0008,q[:,0])*(p[:,2]>.17)*(p[:,1]>.205));lines=ss(.0009,.0004,np.abs((q[:,1]-.238)+(q[:,0])*.9-.0-.012*np.sin(q[:,0]*90)))*(p[:,2]>.165)*(q[:,0]>.004);sh=sh-.16*lines;row=(q[:,1]-.262)*.55-(q[:,2]-.17);dome=ss(.002,.006,cone(q,BROW[0],BROW[1],0,0))*((q[:,1]>.262)|(q[:,2]<.165))*(q[:,1]>.215)*(go<.2);k=row/.0085;an=np.arctan2(q[:,0],q[:,1]-.24)/.42+.5*(np.floor(k)%2);e=(k%1)-.55*np.abs((an%1)*2-1)**2;sh=sh+dome*(.13*ss(.15,.45,e)*ss(.8,.5,e)-.13*ss(.12,-.05,e))
    return np.stack([np.clip(sh,0,1),go*~gl,gl*1.],1)
def feather(b,d,up,L,W,bend=.25,rows=9,thick=.12,seed=0):   # a blade with a ridge, dense enough to paint; returns V,F,N,A, plus s along it
    b=np.array(b,float);d=np.array(d,float);d/=np.linalg.norm(d);up=np.array(up,float);up-=d*(up@d);up/=np.linalg.norm(up);w=np.cross(d,up);V=[];sv=[];ev=[];cols=7
    for sd in(1,-1):
        for r in range(rows+1):
            t=r/rows;wd=W*(np.sin(np.pi*min(1,t*.92+.12))**.75)*(1-t**6)+1e-5;c=b+d*L*t+up*L*bend*t*t
            for k in range(cols+1): e=k/cols*2-1;V.append(c+w*wd*e-np.abs(e)*wd*.42*up*1+up*sd*wd*thick*(1-abs(e)));sv.append(t);ev.append(e)
    m=(rows+1)*(cols+1);Fc=[]
    for sd in range(2):
        for r in range(rows):
            for k in range(cols): a=sd*m+r*(cols+1)+k;q=[(a,a+1,a+cols+2),(a,a+cols+2,a+cols+1)];Fc+=q if sd==0 else [t_[::-1] for t_ in q]
    V=np.array(V);Fc=np.array(Fc);n=np.cross(V[Fc[0,1]]-V[Fc[0,0]],V[Fc[0,2]]-V[Fc[0,0]]);Fc=Fc if n@up>0 else Fc[:,::-1];sv=np.array(sv);ev=np.abs(np.array(ev));barb=.5+.5*np.sin((sv*26+ev*5)*np.pi)
    A=np.stack([.30+.34*sv+.10*barb*(ev>.12)-.10*(ev<.12),ss(.80,.96,ev)*.9+ss(.12,.05,ev)*.8,np.zeros(len(V))],1);A[m:,0]*=.62;return V,Fc,A,sv
# (where it grows, where it points, which way its flat side looks, length, half width)
PLUMES=[]
for i in range(5): t=i/4;PLUMES.append(((-.0305+.004*t,.284-.030*t,.176-.010*t),(-.42-.10*t,.62-.52*t,-1),(-1,.45-.2*t,.1),.098-.040*t,.0105-.0015*t,-.10))       # the first fan, from the brow
for i in range(4): t=i/3;PLUMES.append(((-.026,.296-.036*t,.155-.004*t),(-.24-.1*t,.70-.50*t,-1),(-1,.7-.3*t,.1),.130-.050*t,.0120-.001*t,-.08))                     # the long ones behind it
for i in range(4): t=i/3;PLUMES.append(((-.0045,.2625+.0375*np.sqrt(1-((.186-.036*t-.160)/.0405)**2),.186-.036*t),(-.05,.60-.26*t,-1),(-.25,1,.5),.060+.052*t,.0085+.002*t,.06))                    # the crest over the middle
def suit(p):   # what she wears under the armor
    q=np.stack([np.abs(p[:,0]),p[:,1],p[:,2]],1).astype(F);sq=q*A(1,1,1.0)
    d=ell(q,(0,.135,.160),(.054,.066,.050));d=smin(d,ell(q,(0,.066,.165),(.044,.050,.036)),.03);d=smin(d,ell(q,(0,.005,.158),(.056,.050,.045)),.03);d=smin(d,cone(q,(.030,.172,.160),(.078,.176,.160),.026,.022),.02);d=smin(d,cone(q,(0,.16,.158),(0,.215,.160),.022,.017),.012)
    return d
def limb(a,b,ra,rb): return lambda p:cone(p.astype(F),a,b,ra,rb)
LIMBS={'up':((-.080,.176,.160),(-.160,.086,.147),.0225,.0205),'fore':((-.160,.086,.147),(-.2293,.0055,.1504),.0200,.0140),'thigh':((-.038,-.020,.156),(-.032,-.205,.176),.0335,.0245),'shin':((-.032,-.212,.176),(-.024,-.330,.140),.0265,.0160)}
