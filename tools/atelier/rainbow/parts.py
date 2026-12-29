"""chassis plates and wheels, built new; all in a foot's own frame: s forward, y up, l to its left. Template UVs in the texture's bottom strip."""
import numpy as np,cv2,trimesh
from shapely.geometry import Polygon
STRIP=.90           # body uses v 0..STRIP
CH=(.004,.906,.300) # chassis: u0, v0, width in uv for .36 m
WH=(.330,.906,.300,.088) # wheel: u0,v0,w,h
RIM=(.655,.906)
R0={'r':.0455,'u':.0450};GAP={'r':.0800,'u':.0812}
def chassis(n):
    c=np.load(f'{n}_chas.npz');D=c['dA'];G=float(c['G']);H,W=D.shape;ys=.14-(np.arange(H)+.5)*G
    m=(D>.0236)&(ys[:,None]<.1085)&(D<.045);m=cv2.morphologyEx(m.astype('u1'),cv2.MORPH_OPEN,np.ones((9,9)));m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9)))
    cs,h=cv2.findContours(m,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE);h=h[0];o=max((i for i in range(len(cs)) if h[i][3]<0),key=lambda i:cv2.contourArea(cs[i]))
    P=lambda q,e:np.array([[ (x+.5)*G-.2,.14-(y+.5)*G] for (x,y) in cv2.approxPolyDP(q,e/G,True)[:,0]])
    ext=P(cs[o],.0016);ext[ext[:,1]>.1065,1]=.118;holes=[P(cs[i],.0022) for i in range(len(cs)) if h[i][3]==o and cv2.contourArea(cs[i])*G*G>8e-5]
    pg=Polygon(ext,holes).buffer(0);print(n,'chassis outline',len(ext),[len(x) for x in holes])
    v2,f=trimesh.creation.triangulate_polygon(pg,engine='earcut');lo=.0285;li=.0215
    V=[];N=[];U=[];T=[];uvc=lambda p:np.c_[CH[0]+(p[:,0]+.18)/.36*CH[2],CH[1]+(.122-p[:,1])/.36*CH[2]]
    for sg in(1,-1):
        b=sum(map(len,V));a=v2[f];ar=0
        # frame axes: s,y,l ; right handed as (l,y,s)=(x,y,z) so s x y = -l
        ff=f;V.append(np.c_[v2,np.full(len(v2),sg*lo)]);N.append(np.tile([0,0,float(sg)],(len(v2),1)));U.append(uvc(v2));T.append(ff+b)
        for ring in[pg.exterior,*pg.interiors]:
            r=np.array(ring.coords)[:-1];cc=ring.is_ccw
            r=r if cc else r[::-1];hole=ring is not pg.exterior and not ring.equals(pg.exterior)
            e=np.roll(r,-1,0)-r;nn=np.c_[e[:,1],-e[:,0]]/(np.linalg.norm(e,axis=1)[:,None]+1e-9);nn=nn*(-1 if hole else 1);vn=nn+np.roll(nn,1,0);vn/=np.linalg.norm(vn,axis=1)[:,None]+1e-9
            k=len(r);b=sum(map(len,V));V.append(np.r_[np.c_[r,np.full(k,sg*lo)],np.c_[r,np.full(k,sg*li)]]);N.append(np.r_[np.c_[vn,np.zeros(k)],np.c_[vn,np.zeros(k)]]);
            sc=(r-r.mean(0))*.985+r.mean(0) if not hole else (r-r.mean(0))*1.06+r.mean(0);U.append(np.r_[uvc(sc),uvc(sc)])
            i=np.arange(k);j=(i+1)%k;q=np.r_[np.c_[i,j,j+k],np.c_[i,j+k,i+k]]+b;T.append(q)
    V,N,U,T=map(np.vstack,(V,N,U,T));return fix(V,N,T),N[:,[2,1,0]],U
def fix(V,N,T):
    P=V[:,[2,1,0]];M=N[:,[2,1,0]];a=P[T];fl=np.einsum('ij,ij->i',np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0]),M[T].sum(1))<0;T=T.copy();T[fl]=T[fl][:,::-1];return P,T
def wheel(n,seg=16):
    R=R0[n];pr=np.array([[.010,.0165],[.0295,.0205],[.0435,.0150],[.0435,-.0150],[.0295,-.0205],[.010,-.0165]])*[R/.0455,1];pr[2:4,0]=R
    pr=np.array([[.010,.0165],[.031,.0212],[R*.965,.0155],[R,0],[R*.965,-.0155],[.031,-.0212],[.010,-.0165]]);nr=np.array([[0,1],[.25,.97],[.80,.60],[1,0],[.8,-.6],[.25,-.97],[0,-1.]])
    L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pr,axis=0),axis=1))];L/=L[-1];a=np.linspace(0,2*np.pi,seg+1);V=[];N=[];U=[]
    for (r,l),(x,q),w in zip(pr,nr,L): V.append(np.c_[r*np.sin(a),r*np.cos(a),np.full(seg+1,l)]);N.append(np.c_[x*np.sin(a),x*np.cos(a),np.full(seg+1,q)]);U.append(np.c_[WH[0]+a/2/np.pi*WH[2],np.full(seg+1,WH[1]+.003+w*(WH[3]-.006))])
    k=seg+1;T=[]
    for i in range(len(pr)-1):
        j=np.arange(seg)+i*k;T+=[np.c_[j,j+1,j+1+k],np.c_[j,j+1+k,j+k]]
    V,N,U,T=map(np.vstack,(V,N,U,T));return fix(V,N,T),N[:,[2,1,0]],U,L,pr
if __name__=='__main__':
    for n in 'ru': (V,T),N,U=chassis(n);print(len(V),len(T));(V,T),*_=wheel(n);print(len(T))
