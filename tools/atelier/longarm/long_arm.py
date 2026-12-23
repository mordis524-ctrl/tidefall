# THE LONG ARM: shapes, bones and paint. Blender space, metres: Z up, he looks down -Y, his right (the heavy side) is -X.
# Built by forge.py (sculpt, bake), moved by clips.py, saved by ship.py. What he is: docs/design/long-arm.md.
import os
from bk import *
# ---------------------------------------------------------------- where his joints are (he already stands bent in this pose)
HIPS=(-.04,.30,2.30);SPINE=(.00,.32,2.58);CHEST=(.10,.18,2.98);NECK=(.22,-.40,3.70);HEAD=(.36,-.80,3.82)
SHR=(-.82,-.04,3.66);ELR=(-1.36,.06,2.74);SHL=(1.02,-.10,3.32);ELL=(1.52,.24,2.42);WRL=(1.58,-.42,1.66)
HPR=(-.28,.30,2.24);KNR=(-.76,-.20,1.30);ANR=(-1.00,.36,.28);HPL=(.20,.30,2.24);KNL=(.56,-.36,1.32);ANL=(.76,-.06,.28)
FIST=(-2.75,-1.05,.72)        # where the fist lies when nobody moves it (its wrist). It points down -Y
CAGE=(.10,-.10,3.06);HEART=(.05,-.17,2.94)
# ---------------------------------------------------------------- more shapes
def _wor():
    g=np.random.default_rng(3);n=6;pt=(np.stack(np.meshgrid(*[np.arange(n)]*3,indexing='ij'),-1).reshape(-1,3)+g.random((n**3,3)))/n
    m=96;q=(np.stack(np.meshgrid(*[np.arange(m)]*3,indexing='ij'),-1).reshape(-1,3))/m;d,_=cKDTree(pt,boxsize=1.).query(q,workers=-1);return (d*n).reshape(m,m,m).astype(F)
_W=_wor()
def cells(p,s,o=0.): q=(p/(s*6)+o)%1.*96;return map_coordinates(_W,q.T,order=1,mode='grid-wrap')     # 0 in the middle of a cell, about .7 at its rim
def hammered(p,s,a,o=0.): c=cells(p,s,o);return -a*(.62 if s>.1 else .36)*np.minimum(c*c*1.7,1.)                              # hammer blows: shallow bowls with ridges between them
def loc(p,c,R=None): q=p-A(*c);return (q@R[:3,:3]).astype(F) if R is not None else q
def rim(d,h,r): return np.sqrt(d*d+h*h)-r                                                             # a rolled edge: where shape d meets height h
def pts(p,L,r,flat=.6):                                                                               # rivets
    t=cKDTree(np.array(L,F));d,_=t.query(p,workers=-1);return (d-r).astype(F)
def bar(p,P,r,flat=None,k=.0):                                                                        # a bent iron bar through points
    d=None
    for i in range(len(P)-1):
        ra=r[i] if np.ndim(r) else r;rb=r[i+1] if np.ndim(r) else r;e=cone(p,P[i],P[i+1],ra,rb);d=e if d is None else (smin(d,e,k) if k else np.minimum(d,e))
    return d
def lame(p,c,r,R,lo,hi,t=.028,roll=.03,k=.02,flare=0.):                                               # one curved armor plate: a piece of an egg's shell between two heights
    q=loc(p,c,R);rr=np.array(r,float);f=ell(q,(0,0,0),rr)
    if flare: f=f-flare*ss(lo+.22,lo,q[:,2])
    s=np.abs(f)-t;s=smax(smax(s,lo-q[:,2],k),q[:,2]-hi,k);return np.minimum(s,np.maximum(rim(f,q[:,2]-lo,roll),q[:,2]-lo-.06))
def dome(q,r,na=11,k=.022,seed=0):                                                                     # a forged bowl: flat hammered faces that meet in ridges
    g=np.random.default_rng(seed);r=np.array(r,float);m=None;N_=[(0,0,1.)]
    for e,n,o in((.62,na//2+1,.3),(.18,na,.0),(-.32,na,.5)):
        for i in range(n): a=(i+o+g.uniform(-.16,.16))/n*2*PI;c=np.cos(e+g.uniform(-.06,.06));N_.append((np.sin(a)*c,np.cos(a)*c,np.sin(e)))
    m=np.zeros(len(q),F)
    for n in N_: n=np.array(n);h=float(np.linalg.norm(r*n))*g.uniform(.955,.985);m+=np.exp(np.clip((q@A(*n)-h)/k,-60,60))
    return (k*np.log(m+1e-30)).astype(F)
def plate(p,c,r,R,lo,hi,t=.03,roll=.036,k=.010,seed=0,rag=.0,flare=.0,na=11):                                       # one lame of forged iron with a rolled, chewed edge
    q=loc(p,c,R);a=np.arctan2(q[:,0],-q[:,1]);z=q[:,2];f=dome(q,r,na,.009,seed)-flare*np.clip((lo+.24-z)/.24,0,1.3)**1.6
    if rag: lo=lo+rag*np.maximum(np.sin(a*3.+seed)*.6+np.sin(a*7.3+seed*2)*.5-.2,0)
    s=np.abs(f)-t;s=smax(smax(s,lo-z,k),z-hi,k);return np.minimum(s,np.maximum(rim(f,z-lo,roll),z-lo-.07))
def gash(p,L):                                                                                        # sword cuts: [(from, to, how deep, how wide)]
    d=np.full(len(p),9.,F)
    for a,b,dp,w in L: a=A(*a);b=A(*b);ba=b-a;h=np.clip(((p-a)@ba)/(ba@ba),0,1);d=np.minimum(d,(ln(p-a-h[:,None]*ba)-dp*np.sin(PI*np.clip(h,.06,.94)))*1.)
    return d
def lamepts(c,r,R,z,n,out=.02,a0=0,a1=2*PI):                                                          # points along such a plate, for rivets
    a=np.linspace(a0,a1,n,endpoint=a1-a0<2*PI-.01);k=np.sqrt(max(0,1-(z/r[2])**2));q=np.stack([(r[0]*k+out)*np.sin(a),-(r[1]*k+out)*np.cos(a),0*a+z],1);return q@R[:3,:3].T+np.array(c)
# ---------------------------------------------------------------- iron, bone, cloth, coal. Every paint gives color + what the light needs: metal, roughness, heat
MAT={}
def iron(seed=1,base=0.,heat=None,rust=.5,rough=.42,dark=0.):
    def f(q,N,Nw,ao,cv):
        big=fbm(q,.55,seed);sm=noise(q,.045,seed+5);L=.36+.26*Nw[:,2]-.10*Nw[:,1]+(big-.5)*.30+(sm-.5)*.07+base-(1-ao)*.42
        c=ramp(L,'#0a0c15','#161b29','#272f42','#414c61','#6d7b8f')
        c=mix(c,'#0a0b16',(1-ao)*.75+dark)                                                            # soot sits in the corners
        r=ss(.52,.75,fbm(q,.20,seed+9))*ss(1.,.35,ao)*rust;c=mix(c,'#4a1a16',r*.75)                   # dried blood and rust, only where water stands
        st=ss(.60,.80,noise(q*A(1,1,.12),.05,seed+2))*ss(.2,-.5,Nw[:,2])*.35;c=mix(c,'#080a14',st)     # streaks running down
        w=np.clip(cv,0,1)*(.35+1.15*noise(q,.16,seed+3));e=ss(.20,.56,w);c=mix(c,'#8b9fb6',e*.85);c=mix(c,'#dfe3e4',ss(.50,.85,w)*.9)     # worn, pale edges
        sc=ss(.83,.88,noise(q*A(3.2,.5,1.1),.035,seed+4))*ss(.45,.6,big);c=mix(c,'#7f90a6',sc*.5)       # scratches
        R=rough+.05*(sm-.5)+.10*(big-.5)+.22*(1-ao)+.30*r-.20*e-.10*sc;m=1-.55*r
        h=heat(q,N,cv) if heat else np.zeros(len(q),F);c=mix(c,'#1a0705',np.clip(h*1.5,0,1)*.8)
        return c,m,np.clip(R,.12,1),h
    return f
def bonep(seed=5,heat=None,tip=None):
    def f(q,N,Nw,ao,cv):
        L=.42+.24*Nw[:,2]+(fbm(q,.30,seed)-.5)*.36-(1-ao)*.6;c=ramp(L,'#2a1a20','#5c4238','#94775a','#c2ab86','#e4d6b4')
        c=mix(c,'#e9dfc4',ss(.12,.5,cv)*.5);c=mix(c,'#2b1418',ss(.05,-.35,cv)*.8);c=mix(c,'#1c0f14',ss(.66,.9,noise(q*A(1,1,.3),.09,seed+2))*.35)
        h=heat(q,N,cv) if heat else np.zeros(len(q),F);c=mix(c,'#120605',np.clip(h*2,0,1)*.9);return c,np.zeros(len(q),F),np.clip(.55+.3*(1-ao),0,1),h
    return f
def clothp(seed=8):
    def f(q,N,Nw,ao,cv):
        L=.40+.26*Nw[:,2]+(fbm(q,.3,seed)-.5)*.4-(1-ao)*.6+np.clip(cv,-.4,.4)*.3;c=ramp(L,'#12050c','#2c0a14','#4f1119','#701c1f','#8e332c');wv=noise(q*A(1,1,3),.012,seed);c=c*(.88+.24*wv)[:,None]
        return c,np.zeros(len(q),F),np.full(len(q),.92,F),np.zeros(len(q),F)
    return f
def coal(seed=4):
    def f(q,N,Nw,ao,cv):
        c1=cells(q,.13,.2);vein=ss(.50,.74,c1+.10*(noise(q,.03,2)-.5));c=ramp(.3+.3*Nw[:,2]+(noise(q,.05,3)-.5)*.5,'#0b0508','#1f0b0d','#3b1512','#5e2417');return c,np.zeros(len(q),F),np.full(len(q),.75,F),np.clip(.10+.10*noise(q,.07,6)+vein*.95,0,1)
    return f
no=lambda q:np.zeros(len(q),F)
# ================================================================ HEAD
HK=1.14;RH=rot('z',5)@rot('y',6)@rot('x',20)           # chin down, a little to his right: he looks at you from under the brow
hl=lambda p:loc(p,HEAD,RH)/HK
_z=np.array([-.62,-.50,-.36,-.18,.02,.20,.36,.50,.60]);_w=np.array([.035,.085,.150,.205,.245,.250,.215,.130,.02]);_f=np.array([.30,.35,.385,.40,.39,.365,.31,.21,.05]);_b=np.array([-.10,.02,.14,.24,.31,.33,.30,.20,.02])
from scipy.interpolate import PchipInterpolator as _pc
_zz=np.linspace(-.8,.8,161);_Wz,_Fz,_Bz=[np.clip(_pc(_z,v,extrapolate=True)(np.clip(_zz,-.62,.60)),.004,1).astype(F) if i<2 else _pc(_z,v)(np.clip(_zz,-.62,.60)).astype(F) for i,v in enumerate((_w,_f,_b))]
def helm0(q,o=0.):    # the closed skull of iron: a boat's bow in front, seen from above
    z=q[:,2];W=np.interp(z,_zz,_Wz)+o;f=np.interp(z,_zz,_Fz)+o;b=np.interp(z,_zz,_Bz)+o;L=(f+b)/2;cy=(b-f)/2;W=np.maximum(np.minimum(W,L*.98),.003);L=np.maximum(L,.004)
    R=(L*L+W*W)/(2*W);d=np.sqrt((np.abs(q[:,0])+R-W)**2+(q[:,1]-cy)**2)-R;return smax(smax(d*.85,z-.60-o,.05),-.62-o-z,.02).astype(F)
def helmf(p,det=False):
    q=hl(p);x=np.abs(q[:,0]);y=q[:,1];z=q[:,2];d=helm0(q)
    if det: d=d+hammered(q,.075,.006)
    fr=ss(.10,-.02,y-.10*z)                                          # front half
    cheek=smax(helm0(q,.026),np.maximum(y-.02+.55*(z+.1),z-(.055+.55*x)),.012);d=np.minimum(d,cheek)
    brow=smax(helm0(q,.058),np.maximum(np.maximum(y-.16,(.075+.62*x)-z),z-(.20+.58*x)),.014);d=np.minimum(d,brow)    # two heavy brow plates that fall toward the middle: a frown without a face
    keel=smax(smax(helm0(q,.050),x-.034-.02*ss(.2,.55,z),.012),.17-z,.02);d=np.minimum(d,keel)
    band=smax(helm0(q,.032),np.maximum(np.abs(y-.17+.12*z)-.028,z-.5),.01);d=np.minimum(d,band)
    # the slit: from the chin to the crown, so it can be seen from above, too
    w=.022+.017*ss(-.42,-.05,z)*ss(.42,.05,z);cut=np.maximum(np.maximum(x-w,y-(-.13+.35*np.maximum(z-.25,0))),np.maximum(-.50-z,z-.47));d=smax(d,-cut,.010)
    for i in range(4):                                               # breathing cuts, slanted like gills
        c=np.maximum(np.abs((z+.44-i*.075)-.75*(x-.09))-.011,np.maximum(np.abs(y+.20+.02*i)-.10,.045-x));d=smax(d,-np.maximum(c,-helm0(q,-.03)-0.),.006)
    return d
def _slit(p): q=hl(p);return np.maximum(np.maximum(np.abs(q[:,0])-.030,np.abs(q[:,2])-.47),helm0(q,-.035))
HRIV=[]
for s in(-1,1):
    for z in np.linspace(-.42,.36,7):
        y=.17-.12*z;W=np.interp(z,_zz,_Wz)+.032;f=np.interp(z,_zz,_Fz)+.032;b=np.interp(z,_zz,_Bz)+.032;L=(f+b)/2;cy=(b-f)/2;R=(L*L+W*W)/(2*W);x=np.sqrt(max(R*R-(y-cy)**2,0))-(R-W);HRIV.append((RH[:3,:3]@np.array([s*x,y,z]))*HK+np.array(HEAD))
def helmd(p): return np.minimum(helmf(p,True),pts(p,HRIV,.015))
def slitheat(q,N,cv): h=hl(q);return (ss(.046,.032,np.abs(h[:,0]))*ss(-.004,-.030,helm0(h))*ss(.52,.46,h[:,2])*ss(-.54,-.48,h[:,2])*(h[:,1]<.1)*(.55+.75*np.exp(-((h[:,2]-.06)/.17)**2))).astype(F)
part('helm',helmf,((-.14,-1.62,3.02),(.74,-.18,4.66)),.0115,2400,fd=helmd,paint=iron(1,.02,slitheat,rust=.12,rough=.33),bone='head',w=1.25)
# horns: out, back, then up. His right one is whole, the left one is a stump that never went out
def hornpts(s): return [RH[:3,:3]@(np.array([s*a,b,c]))*1.0+np.array(HEAD) for a,b,c in((.15,.12,.40),(.46,.30,.62),(.98,.62,.66),(1.16,1.12,.98),(.80,1.20,1.72))]
def hornf(s,cut=None):
    P_=hornpts(s);C=bez(P_,15).astype(F);n=len(C)
    def f(p,det=False):
        d=None;t=None
        for i in range(n-1):
            a,b=C[i],C[i+1];ba=b-a;h=np.clip(((p-a)@ba)/(ba@ba),0,1);u=(i+h)/(n-1);r=.145*(1-u)**.72+.006;e=ln(p-a-h[:,None]*ba)-r
            if d is None: d=e;t=u
            else: t=np.where(e<d,u,t);d=smin(d,e,.015)
        if det: d=d+.0085*np.abs(np.sin(t*62+1.5*np.sin(t*9)))*(1-t)+(noise(p,.03,3)-.5)*.007
        if cut is not None:
            m=C[cut];dr=C[cut+1]-C[cut];dr=dr/np.linalg.norm(dr);jag=(cells(p,.06,.3)-.4)*.16+(noise(p,.10,4)-.5)*.07;d=smax(d,(p-m)@dr+jag,.006)
        return d
    return f,C
WH=int(os.environ.get('WH','1'));_h1,C1=hornf(WH);_h2,C2=hornf(-WH,5)
part('horn',_h1,(C1.min(0)-.16,C1.max(0)+.16),.013,620,fd=lambda p:_h1(p,True),paint=bonep(5),bone='head',w=1.1)
def stumpheat(q,N,cv): m=C2[5];d=C2[6]-C2[5];d=d/np.linalg.norm(d);u=(q-m)@d;return np.clip(ss(-.17,.02,u+(noise(q,.05,3)-.5)*.10),0,1)
part('stump',_h2,(C2[:7].min(0)-.17,C2[:7].max(0)+.15),.011,520,fd=lambda p:_h2(p,True),paint=bonep(6,stumpheat),bone='head',w=1.3)
def hornbase(s):
    C=C1 if s==WH else C2;d=C[1]-C[0];d=d/np.linalg.norm(d);c=C[0]+d*.05
    return lambda p:np.minimum(np.maximum(np.abs(ln((p-c)-((p-c)@d)[:,None]*d)-.150)-.030,np.abs((p-c)@d)-.055),np.maximum(np.abs(ln((p-c)-((p-c)@d)[:,None]*d)-.180)-.020,np.abs((p-c)@d+.045)-.020)).astype(F)
for s,n in((-1,'hbR'),(1,'hbL')):
    c=(C1 if s==WH else C2)[0].astype(float);part(n,hornbase(s),(c-.26,c+.26),.012,260,paint=iron(2,.02),bone='head')
# ================================================================ NECK and YOKE: the beam that carries everything
def neckf(p):
    d=None
    for i in range(4): u=i/3;c=np.array(NECK)*(1-u)+np.array(HEAD)*u+np.array([0,.06,-.10]);e=ell(p,c,(.17-.01*i,.17-.01*i,.075));d=e if d is None else np.minimum(d,e)
    return np.minimum(d,cone(p,(NECK[0],NECK[1]+.2,NECK[2]-.25),(HEAD[0],HEAD[1]+.05,HEAD[2]-.05),.10,.09))
part('neck',neckf,((-.10,-1.15,3.2),(.62,.05,4.2)),.014,420,paint=iron(3,-.05),bone='neck')
RG=rot('x',34)@rot('y',-6)
def gorget(p):   # a high, broken collar around the neck, open in front
    q=loc(p,(.16,-.26,3.58),RG);a=np.arctan2(q[:,0],-q[:,1]);z=q[:,2];h=.12+.24*ss(1.0,2.5,np.abs(a))-.10*np.maximum(np.sin(a*5.+.7),0)-.07*np.maximum(np.sin(a*11.),0);n=9;s_=2*PI/n;af=np.mod(a+s_/2,s_)-s_/2;r=ln(q[:,:2]*A(1/1.16,1.))*np.cos(af)/np.cos(.0);R=.40+.30*z
    d=np.abs(r-R)*.90-.026;d=smax(smax(d,z-h,.010),-.16-z,.012);return smax(d,(.40+.6*np.maximum(z,0))-np.abs(a)*.5,.01)
part('gorget',gorget,((-.60,-1.05,3.15),(.95,.55,4.25)),.0135,900,fd=lambda p:gorget(p)+hammered(p,.08,.006,.3),paint=iron(4,.03),bone='chest')
BK=(.14,.36,3.42)
def yoke(p):
    d=bar(p,[(-.90,.02,3.62),(-.42,.26,3.72),(.12,.38,3.70),(.62,.24,3.54),(1.04,-.08,3.32)],[.13,.14,.145,.11,.085],k=.05);d=smin(d,bar(p,[(.12,.38,3.70),(.10,.46,3.3),(.06,.44,2.92),(.0,.34,2.62)],[.12,.10,.09,.085],k=.04),.06)
    for z,y in((3.52,.46),(3.34,.52),(3.16,.53),(2.98,.50),(2.80,.44)): d=np.minimum(d,box(loc(p,(.08,y,z),rot('x',-12)),(0,0,0),(.095,.10,.050),.02))
    d=smin(d,bar(p,[(-.84,-.10,3.60),(-.38,-.38,3.60),(.10,-.50,3.54),(.60,-.40,3.44),(.98,-.12,3.32)],[.08,.07,.07,.06,.055],k=.03),.03);return d
part('yoke',yoke,((-1.10,-.68,2.45),(1.22,.74,3.95)),.017,1300,fd=lambda p:yoke(p)+hammered(p,.07,.006,.5),paint=iron(5,-.02),bone='chest')
# ================================================================ THE CAGE
NRB=5
def ribpts(s,i):
    u=i/(NRB-1);z0=3.52-.80*u;w=.71-.20*u**1.7;dp=.52-.13*u;o=[];t=np.linspace(0,1,10)
    for a in t: th=PI*(1-.955*a);o.append((CAGE[0]+s*max(w*np.sin(th)**.80,.05),CAGE[1]+.03-dp*np.cos(th)*(1. if np.cos(th)<0 else 1.08),z0-.30*np.sin(a*PI*.5)**1.6))
    return o
SNAP={(1,2):6}         # his left side, third rib: broken off long ago
def ribs(s):
    R_=[ribpts(s,i) for i in range(NRB)];fr=[(r[-1][0]+s*.05,r[-1][1],r[-1][2]) for r in R_]
    def f(p):
        d=None
        for i,r in enumerate(R_):
            n=SNAP.get((s,i));r_=r[:n] if n else r;rr=[.056,.056,.054,.052,.050,.048,.046,.044,.042,.040][:len(r_)]
            if n: r_=r_[:-1]+[tuple(np.array(r_[-1])+np.array([s*.10,-.03,-.10]))]
            e=bar(p,r_,rr,k=.02);d=e if d is None else np.minimum(d,e)
        e=bar(p,[(fr[0][0]+s*.02,fr[0][1]+.10,fr[0][2]+.16)]+fr+[(fr[-1][0]+s*.02,fr[-1][1]+.10,fr[-1][2]-.16)],.042,k=.01);d=np.minimum(d,e)
        for i,r in enumerate(R_):                                        # iron bands where the bars meet
            if (s,i) not in SNAP: d=np.minimum(d,box(p,(r[-1][0]+s*.05,r[-1][1],r[-1][2]),(.062,.062,.045),.02))
        return d
    return f
for s,n in((1,'L'),(-1,'R')):
    x0,x1=sorted((CAGE[0]-s*.02,CAGE[0]+s*.86));part('ribs'+n,ribs(s),((x0,-.84,2.12),(x1,.62,3.72)),.0125,2300,fd=(lambda g:lambda p:g(p)+hammered(p,.05,.004,.1)+(noise(p,.03,2)-.5)*.006)(ribs(s)),paint=iron(6,.04,rust=.8),bone='rib'+n)
def heartf(p):   # a lump of coal in the shape of a heart, the real kind
    q=loc(p,HEART,rot('y',14)@rot('x',8));d=smin(ell(q,(-.045,0,.04),(.155,.14,.17)),ell(q,(.075,-.01,.05),(.13,.13,.15)),.08);d=smin(d,cone(q,(0,0,0),(.03,-.03,-.20),.13,.045),.08);d=smin(d,cone(q,(.0,.01,.14),(-.03,.02,.27),.055,.045),.04);d=smin(d,cone(q,(.05,.0,.12),(.14,.02,.24),.045,.035),.03);d=smin(d,cone(q,(-.09,.0,.12),(-.17,.02,.20),.04,.03),.03);return d
part('heart',heartf,((-.18,-.42,2.66),(.42,.10,3.34)),.0105,760,fd=lambda p:heartf(p)+cells(p,.13,.2)*-.0+.022*ss(.45,.80,cells(p,.13,.2))+(noise(p,.05,1)-.5)*.014,paint=coal(),bone='heart',mat='heart',ao=False,w=1.2)
# ================================================================ RIGHT SHOULDER AND ARM: the heavy side
RP=rot('y',-24)@rot('x',-6)
PL=[((-1.00,-.02,3.70),(.70,.68,.60),.12,.72,1),((-1.10,-.02,3.55),(.68,.66,.60),-.12,.16,2),((-1.17,-.01,3.38),(.65,.64,.60),-.32,-.06,3)]
GUARD=((-.86,.16,3.80),rot('y',-20)@rot('x',-14))
def pauldron(p):
    d=None
    for c,r,lo,hi,sd in PL: e=plate(p,c,r,RP,lo,hi,.030,.034,.010,sd,.05 if sd>1 else .03,.13,9);d=e if d is None else np.minimum(d,e)
    q=loc(p,PL[0][0],RP);f=dome(q,PL[0][1],9,.009,1);d=np.minimum(d,smax(smax(f-.072,np.abs(q[:,1]+.02)-.085,.010),.10-q[:,2],.01));d=np.minimum(d,smax(smax(f-.120,np.abs(q[:,1]+.02)-.026,.010),.16-q[:,2],.02))
    g=loc(p,*GUARD);a=np.arctan2(g[:,1],-g[:,0]);z=g[:,2]     # a broken wall of iron stands between his neck and the shoulder
    n=2*PI/9;af=np.mod(a+n/2+.2,n)-n/2;i=np.floor((a+n/2+.2)/n).astype(int)%9;r=ln(g[:,:2])*np.cos(af);R=.50+.13*z;az=np.abs(np.arctan2(g[:,1]-.10,g[:,0]));tops=np.array([.62,.60,.74,.92,1.16,.98,1.22,.80,.62],F)[i];top=tops-.55*np.abs(af)*(1+(i%2))-.12*ss(1.0,1.9,az)
    w=smax(smax(smax(np.abs(r-R)*.95-.036,z-top,.01),.05-z,.01),az-1.75,.012);w=np.minimum(w,smax(smax(np.abs(r-R-.045)*.95-.03,np.abs(z-.50-.06*np.sin(a*3))-.045,.01),az-1.72,.01));d=np.minimum(d,w)
    return smax(d,-gash(p,GASH),.006)
GASH=[((-1.35,-.62,4.06),(-.92,-.62,3.86),.055,0),((-1.55,-.52,3.92),(-1.30,-.70,3.62),.05,0),((-.60,-.52,4.15),(-.30,-.40,3.95),.05,0)]
PR=[]
for (c,r,lo,hi,sd) in PL: PR+=[tuple(snap(lambda p,c=c,r=r,sd=sd:dome(loc(p,c,RP),r,9,.009,sd)-.045,x)[0]) for x in lamepts(c,r,RP,lo+.17,13,.05,-2.9,1.1)]
part('pauldron',pauldron,((-2.16,-.96,2.75),(.12,1.12,5.20)),.0165,3600,fd=lambda p:np.minimum(pauldron(p)+hammered(p,.11,.012,.2),pts(p,PR,.026)),paint=iron(7,.05,rust=.6,rough=.36),bone='pauldron',w=1.1)
def upR(p):
    a,b=np.array(SHR),np.array(ELR);d=cone(p,a,b,.17,.15);ax=(b-a)/np.linalg.norm(b-a);u=(p-a)@ax;L=np.linalg.norm(b-a);rd=ln((p-a)-u[:,None]*ax)
    for k,(lo,hi,r) in enumerate(((.26,.52,.235),(.46,.74,.262),(.70,1.02,.285))): e=smax(np.abs(rd-(r+.05*(u-lo)))-.028,np.maximum(lo-u,u-hi),.012);d=np.minimum(d,np.minimum(e,rim(rd-(r+.05*(hi-lo)),u-hi,.034)))
    return smax(d,u-1.03,.01)
def clevis(p):   # what is left below the elbow: a forged shackle, and the first link goes through it
    a,b=np.array(SHR),np.array(ELR);ax=(b-a)/np.linalg.norm(b-a);R=look_at(b,b+ax,(0,1,0));q=loc(p,b,R);d=smax(ln(q[:,:2])-.245,np.abs(q[:,2]-.03)-.085,.03)
    for s in(-1,1): d=smin(d,box(q,(s*.17,0,.24),(.055,.13,.20),.045),.03);d=np.minimum(d,smax(ln(q[:,1:]-A(0,.33))-.15,np.abs(q[:,0]-s*.17)-.06,.02))
    return np.minimum(d,smax(ln(q[:,1:]-A(0,.33))-.070,np.abs(q[:,0])-.29,.02))
CLV=np.array(ELR)+(np.array(ELR)-np.array(SHR))/np.linalg.norm(np.array(ELR)-np.array(SHR))*.33    # where the chain begins
part('upR',upR,((-1.85,-.42,2.40),(-.55,.50,3.90)),.015,900,fd=lambda p:upR(p)+hammered(p,.09,.007,.4),paint=iron(8,.0),bone='upR')
part('clevis',clevis,((-1.98,-.36,2.08),(-1.00,.56,3.05)),.014,900,fd=lambda p:clevis(p)+hammered(p,.07,.007,.7),paint=iron(9,.02,lambda q,N,cv:ss(.12,.02,np.abs(ln(q-CLV.astype(F))-.10))*.0,rough=.36),bone='upR')
# ================================================================ LEFT ARM: two rods and a hand that is too long
def upL(p):
    d=np.minimum(cone(p,tuple(np.array(SHL)+[0,-.05,0]),tuple(np.array(ELL)+[0,-.04,0]),.052,.045),cone(p,tuple(np.array(SHL)+[0,.07,0]),tuple(np.array(ELL)+[0,.05,0]),.045,.045));d=np.minimum(d,sphere(p,SHL,.14))
    for u in(.3,.62): c=np.array(SHL)*(1-u)+np.array(ELL)*u;d=np.minimum(d,box(loc(p,c),(0,.005,0),(.075,.12,.035),.02))
    return np.minimum(d,smax(ln(loc(p,ELL)[:,1:])-.115,np.abs(p[:,0]-ELL[0])-.095,.02))
RSL=rot('y',34)
CPL=[((1.06,-.10,3.26),(.40,.44,.38),.02,.42,5),((1.12,-.10,3.15),(.37,.41,.40),-.14,.12,6)]
def capL(p): return np.minimum(plate(p,*CPL[0][:2],RSL,*CPL[0][2:4],.026,.030,.010,5,.05,.10,8),plate(p,*CPL[1][:2],RSL,*CPL[1][2:4],.026,.030,.010,6,.07,.10,8))
part('capL',capL,((.46,-.74,2.72),(1.84,.56,3.82)),.0145,900,fd=lambda p:capL(p)+hammered(p,.10,.009,.3),paint=iron(10,.03),bone='capL')
part('upL',upL,((.82,-.32,2.22),(1.72,.46,3.54)),.013,620,paint=iron(11,.0),bone='upL')
def frame_of(a,b,up): return look_at(np.array(a,float),np.array(b,float),up)
RF=frame_of(ELL,WRL,(1,0,0))
def foreL(p):
    q=loc(p,ELL,RF);L=float(np.linalg.norm(np.array(WRL)-np.array(ELL)));z=q[:,2];d=np.minimum(cone(q,(0,-.05,0),(0,-.03,L),.045,.04),cone(q,(0,.06,0),(0,.04,L),.04,.036))
    u=np.clip(z/L,0,1);r=.105+.085*ss(.95,.25,u);y=ln(q[:,:2]*A(1.,.9));g=smax(np.abs(y-r)-.022,np.maximum(.12-z,z-L*.93),.012);g=smax(g,-q[:,0]*.9-.075-.10*u,.012);d=np.minimum(d,g);d=np.minimum(d,np.maximum(rim(y-(.105+.0),z-L*.93,.026),-q[:,0]*.9-.18))
    e=smax(np.abs(ell(q,(.04,0,.02),(.17,.17,.24)))-.022,-.02-q[:,0],.012);return np.minimum(d,e)
part('foreL',foreL,((1.24,-.70,1.45),(1.90,.54,2.72)),.013,900,fd=lambda p:foreL(p)+hammered(p,.07,.006,.6),paint=iron(12,.03),bone='foreL')
# the hand: long iron fingers, half closed, pointing down and a little forward
_hd=np.array([.05,-.30,-1.]);_hd/=np.linalg.norm(_hd);RHL=look_at(np.array(WRL),np.array(WRL)+_hd,(1,0,0))      # z along the hand, y = his left, -x...
H2W=lambda q:RHL[:3,:3]@np.array(q)+np.array(WRL)
def palmL(p):
    q=loc(p,WRL,RHL);sx=1 if RHL[1,0]>0 else -1;x=q[:,0]*sx;y=np.abs(q[:,1]);z=q[:,2];d=box(q,(0,0,.17),(.050,.135,.15),.04)
    for lo,hi,o in((-.03,.16,.0),(.11,.29,.022),(.24,.40,.0)): d=np.minimum(d,smax(np.abs(x+.092+o-.45*y*y-.25*np.maximum(y-.10,0)-.10*(z-lo))-.017,np.maximum(y-.150-.05*(z-lo)/.2,np.maximum(lo-z+.10*y,z-hi)),.008))
    return np.minimum(d,smax(ln(q[:,1:])-.075,np.abs(q[:,0])-.09,.02))
part('palmL',palmL,(np.min([H2W((a,b,c)) for a in(-.2,.2) for b in(-.24,.24) for c in(-.12,.42)],0),np.max([H2W((a,b,c)) for a in(-.2,.2) for b in(-.24,.24) for c in(-.12,.42)],0)),.011,420,paint=iron(13,.05),bone='handL')
_pf=-1. if RHL[1,0]>0 else 1.     # which way the palm closes, in hand space
FL=[];
for i,yy in enumerate((-.105,-.035,.035,.105)): FL.append([(0,yy,.30),(-_pf*.10,yy*1.7,.30+.25),(-_pf*.03,yy*2.3,.30+.49),(_pf*.14,yy*2.5,.30+.80-.06*abs(i-1.5))])
FL.append([(_pf*.02,.12*(1 if RHL[0,1]<0 else -1),.12),(_pf*.08,.30*(1 if RHL[0,1]<0 else -1),.26),(_pf*.18,.36*(1 if RHL[0,1]<0 else -1),.54)])
def finger(P_,a,b,r0,r1,claw):
    def f(p):
        q=loc(p,WRL,RHL);d=cone(q,P_[a],P_[b],r0,r1)
        if claw: d=smin(d,cone(q,P_[b-1],P_[b],r0*1.05,.006),.01)
        m=(np.array(P_[a])*.72+np.array(P_[b])*.28);d=np.minimum(d,sphere(q,P_[a],r0*1.28));return d
    return f
def fbb(P_,a,b): c=np.array([H2W(P_[a]),H2W(P_[b])]);return c.min(0)-.08,c.max(0)+.08
for i,P_ in enumerate(FL[:4]):
    part(f'fL{i}a',finger(P_,0,1,.048,.040,0),fbb(P_,0,1),.0085,110,paint=iron(14+i,.08),bone='fingL1');part(f'fL{i}b',finger(P_,1,2,.041,.034,0),fbb(P_,1,2),.0085,100,paint=iron(14+i,.08),bone='fingL2');part(f'fL{i}c',finger(P_,2,3,.036,.005,1),fbb(P_,2,3),.0085,100,paint=iron(14+i,.12),bone='fingL3')
P_=FL[4];part('fLta',finger(P_,0,1,.050,.042,0),fbb(P_,0,1),.0085,110,paint=iron(20,.08),bone='handL');part('fLtb',finger(P_,1,2,.042,.005,1),fbb(P_,1,2),.0085,110,paint=iron(20,.12),bone='thumbL')
# ================================================================ WAIST: a spine and nothing else. BELT and HIPS
def spine(p):
    d=bar(p,[(-.04,.32,2.2),(-.02,.36,2.44),(.02,.40,2.72)],[.07,.058,.07],k=.03)
    for i,z in enumerate((2.28,2.39,2.50,2.61,2.72)): d=np.minimum(d,box(loc(p,(-.03+.012*i,.35+.014*i,z),rot('x',-8)),(0,0,0),(.100-.006*i,.095,.034),.018))
    for s in(-1,1): d=np.minimum(d,bar(p,[(-.04+s*.17,.24,2.28),(-.01+s*.10,.20,2.50),(.05+s*.16,.42,2.86)],.026,k=.01))
    return d
part('spine',spine,((-.34,.06,2.10),(.42,.58,2.94)),.0125,900,fd=lambda p:spine(p)+hammered(p,.05,.004),paint=iron(21,-.05),bone='spine')
def belt(p):
    q=loc(p,(-.04,.28,2.27),rot('y',-7)@rot('x',-6));r=ln(q[:,:2]*A(1/1.32,1/1.05));z=q[:,2];d=smax(np.abs(r-.27)*1.1-.030,np.abs(z)-.085,.02);d=np.minimum(d,np.minimum(rim(r-.29,z-.08,.024),rim(r-.29,z+.08,.024)));d=np.minimum(d,smax(ell(q,(0,.0,-.04),(.32,.24,.16)),z-.03,.02))
    for x,w,l,t in((-.22,.10,.30,-8),(.0,.11,.42,0),(.22,.09,.24,9)):    # hanging plates
        c=loc(q,(x,-.27+.05*abs(x)/.24,-.10),rot('y',-t)@rot('x',-8));e=smax(box(c,(0,0,-l/2),(w,.020,l/2),.015),np.abs(c[:,0])+.55*(-c[:,2]-l*.62)-w*.9,.01);d=np.minimum(d,e)
    for s in(-1,1): e=plate(p,(-.04+s*.27,.28,2.18),(.19,.27,.30),rot('y',s*24),-.17,.14,.022,.026,.010,8+s,.07,.06,8);d=np.minimum(d,smax(e,.05-s*(p[:,0]+.04),.01))
    return d
part('belt',belt,((-.78,-.28,1.46),(.72,.70,2.56)),.0155,1500,fd=lambda p:belt(p)+hammered(p,.08,.007,.8),paint=iron(22,.0),bone='hips')
# ================================================================ LEGS: thin rods, heavy boots
def leg(HP,KN,AN,s,nm,big=1.):
    HP,KN,AN=map(np.array,(HP,KN,AN));up=(0,-1,.2)
    def thigh(p):
        R=look_at(HP,KN,(0,-1,0));q=loc(p,HP,R);L=float(np.linalg.norm(KN-HP));z=q[:,2];d=np.minimum(cone(q,(-.055,0,0),(-.05,0,L),.052,.045),cone(q,(.055,0,0),(.05,0,L),.052,.045))
        for u in(.35,.7): d=np.minimum(d,box(q,(0,0,L*u),(.095,.055,.028),.018))
        y=q[:,1]*(1 if R[1,1]<0 else -1);v=z/L;f=np.abs(np.abs(q[:,0])*.62+y*.80-.155+.05*v)-.022;g=smax(smax(f,np.abs(q[:,0])-.125+.05*v,.012),np.maximum(L*.16-z,z-L*.78+.5*np.abs(q[:,0])),.012);return np.minimum(np.minimum(d,g),sphere(q,(0,0,0),.12))
    def shin(p):
        R=look_at(KN,AN,(0,-1,0));q=loc(p,KN,R);sy=1. if R[1,1]<0 else -1.;L=float(np.linalg.norm(AN-KN));z=q[:,2];y=q[:,1]*sy;u=z/L;d=cone(q,(0,0,0),(0,0,L),.06,.06)
        r=.085+.030*ss(.05,.35,u)*ss(.75,.45,u)+.13*ss(.55,1.,u)*big;rr=np.abs(q[:,0])*.80+ln(np.stack([q[:,0]*.5,q[:,1]*.80],1))*.62;g=smax(np.abs(rr-r)-.024,np.maximum(.13-z,z-L*.98),.014);g=smax(g,-(y+.05+.11*u),.012);d=np.minimum(d,g);d=np.minimum(d,np.maximum(rim(rr-r,z-L*.98,.034),-(y+.18)));d=np.minimum(d,smax(smax(np.abs(rr-r)-.052,np.abs(q[:,0])-.024,.01),np.maximum(np.maximum(.15-z,z-L*.95),-y),.012))
        k=smax(np.abs(ell(q,(0,.02*sy,.0),(.15,.20,.25)))-.026,np.maximum(.02-y,np.abs(z)-.20),.012);d=np.minimum(d,k);tip=smax(cone(q,(0,.19*sy,-.02),(0,.25*sy,-.24),.075,.012),.05-y,.01);d=np.minimum(d,tip);return np.minimum(d,smax(ln(q[:,1:])-.095,np.abs(q[:,0])-.16,.02))
    tw=s*9
    def boot(p):     # not a shoe: three blunt iron toes that grip the ground, and a spur
        q=loc(p,(AN[0],AN[1],0),rot('z',tw));z=q[:,2];y=q[:,1];d=smax(cone(q,(0,.02,.34),(0,-.16,.12),.15,.20),-z,.012)
        for i,(a,b,w,h) in enumerate(((.20,-.12,.205,.40),(-.02,-.28,.235,.31))):
            c=(a+b)/2;l=(a-b)/2;u=np.clip((a-y)/(a-b),0,1);H_=h*(1-.25*u);x=np.abs(q[:,0]);d=np.minimum(d,smax(np.maximum(np.abs(y-c)-l,x-w*(1-.06*u)),smax(z-H_*np.sqrt(np.clip(1-(x/(w*1.08))**2.6,.02,1)),-z,.0101),.02))
        for k,(an,L_,w) in enumerate(((-27,.50,.088),(2,.62,.100),(29,.48,.086))):
            t=loc(q,(.0,-.18,0),rot('z',an));y_=-t[:,1];x=np.abs(t[:,0]);v=y_/L_;top=.24-.115*v;e=smax(np.maximum(x-w*(1.05-.30*v**2),np.maximum(-y_,y_-L_)),smax(z-top+.5*np.maximum(x-w*.45,0),-z,.01),.018);d=np.minimum(d,e)
            for c_ in(.30,.62): d=np.minimum(d,smax(smax(x-w*1.12,np.abs(v-c_)-.12,.012),smax(z-top-.028+.5*np.maximum(x-w*.45,0),-z,.01),.014))
            d=np.minimum(d,smax(cone(t,(0,-L_*.90,.09),(0,-L_-.17,.012),.078,.014),-z,.008))
        return np.minimum(d,smax(cone(q,(0,.16,.16),(0,.52,.03),.11,.02),-z,.01))
    bb=lambda a,b,m:(np.minimum(a,b)-m,np.maximum(a,b)+m)
    part('thigh'+nm,thigh,bb(HP,KN,.22),.013,560,fd=lambda p:thigh(p)+hammered(p,.07,.005),paint=iron(23,-.02),bone='thigh'+nm);part('shin'+nm,shin,bb(KN,AN,.34),.0135,1300,fd=lambda p:shin(p)+hammered(p,.075,.006,.2),paint=iron(24,.03),bone='shin'+nm)
    part('boot'+nm,boot,((AN[0]-.62,AN[1]-1.12,-.03),(AN[0]+.62,AN[1]+.62,.56)),.0125,1100,fd=lambda p:boot(p)+hammered(p,.07,.005,.4),paint=iron(25,.0,rust=.8),bone='foot'+nm)
leg(HPR,KNR,ANR,-1,'R');leg(HPL,KNL,ANL,1,'L')
# ================================================================ THE FIST. Its own space: wrist at 0, knuckles toward -Y, back of the hand up
FM=tr(*FIST)
def cuff(q):
    y=-q[:,1];r=ln(np.stack([q[:,0]/1.12,q[:,2]],1));d=smax(np.abs(r-(.30+.16*y))-.045,np.maximum(.10-y,y-.52),.02);d=np.minimum(d,rim(r-(.30+.16*.12),y-.12,.062));d=np.minimum(d,rim(r-.383,y-.52,.055));d=np.minimum(d,smax(r-.33,np.abs(y-.17)-.07,.03))
    e=np.sqrt((ln(np.stack([q[:,1]-.05,q[:,2]],1))-.17)**2+q[:,0]**2)-.068;return np.minimum(d,e)    # the eye the chain goes through
KX=(-.555,-.190,.180,.540);KY=(-1.02,-1.15,-1.13,-.98);KL=(.92,1.06,1.04,.88)
def palm(q):
    d=box(q,(0,-.78,-.02),(.60,.36,.30),.12);b=smax(np.abs(ell(q,(0,-.76,-.05),(.80,.60,.50)))-.045,np.maximum(.08-q[:,2],np.maximum(-q[:,1]-1.08,q[:,1]+.36)),.025);d=np.minimum(d,b)
    b2=smax(np.abs(ell(q,(0,-.66,-.05),(.74,.52,.56)))-.040,np.maximum(.16-q[:,2],np.maximum(-q[:,1]-.80,q[:,1]+.30)),.025);d=np.minimum(d,b2)
    for x,y in zip(KX,KY): d=smin(d,smax(ln(np.stack([q[:,1]-y,q[:,2]-.10],1))-.200,np.abs(q[:,0]-x)-.125,.03),.02)
    return np.minimum(d,smax(np.abs(q[:,0])-.055,smax(np.abs(ell(q,(0,-.70,-.05),(.80,.60,.58)))-.075,np.maximum(.2-q[:,2],np.maximum(-q[:,1]-1.0,q[:,1]+.34)),.02),.02))
FJ=lambda x,i:[(x,KY[i],.12),(x*1.03,KY[i]-.40*KL[i],.03),(x*1.01,KY[i]-.36*KL[i],-.43*KL[i]),(x*.97,KY[i]+.04,-.50)]       # a closed finger: knuckle, first joint, second joint, tip
def seg(q,a,b,w,r0,r1,tail=.0):     # one finger piece: a round-backed plate that tapers, a raised lame across it, a joint at the root
    a=np.array(a);b=np.array(b);R=look_at(a,b,(1,0,0));o=loc(q,a,R);L=float(np.linalg.norm(b-a));z=o[:,2];u=np.clip(z/L,0,1);r=r0+(r1-r0)*u;X=np.abs(o[:,1]);Y=np.abs(o[:,0]);w_=w*(1.-.10*u)
    sec=lambda e,f:((X/(w_+e))**3.2+(Y/(r+e))**2.4+1e-9)**(1/2.7)-1;d=smax(sec(0,0)*w*.85,np.maximum(-z-.02,z-L-.05),.035)
    d=np.minimum(d,smax(sec(.040,.0)*w*.85,np.maximum(L*.10-z,z-L*.70+.9*np.maximum(X-.02,0)),.014))     # one forged plate on its back, pointed like a shield
    d=smax(d,-(np.abs(z-L*.86)-.016),.012) if L>.3 else d
    return np.minimum(d,smax(ln(o[:,[0,2]])-r0*1.02,X-w*1.10,.022))
def fistbits():
    B=lambda a,b,m=.27:(np.minimum(a,b)-m+np.array(FIST),np.maximum(a,b)+m+np.array(FIST));w=lambda g:(lambda p:g(loc(p,FIST)));hot=lambda c,r:(lambda q,N,cv:ss(r,r*.4,ln(q-A(*(np.array(c)+np.array(FIST)))))*0.)
    part('cuff',w(cuff),(np.array(FIST)+(-.58,-.66,-.56),np.array(FIST)+(.58,.32,.56)),.0185,900,fd=lambda p:cuff(loc(p,FIST))+hammered(p,.10,.010,.3),paint=iron(30,.03),bone='fist')
    PV=[tuple(np.array(FIST)+np.array((x,y,-.05+.50*np.sqrt(max(0,1-(x/.80)**2-((y+.76)/.60)**2))+.045))) for y in(-.98,-.50) for x in np.linspace(-.58,.58,7)]
    part('palm',w(palm),(np.array(FIST)+(-.92,-1.40,-.52),np.array(FIST)+(.92,-.10,.62)),.0205,1500,fd=lambda p:np.minimum(palm(loc(p,FIST))+hammered(p,.13,.014,.1),pts(p,PV,.032)),paint=iron(31,.05,rust=.6,rough=.36),bone='fist',w=1.1)
    for i,x in enumerate(KX):
        J=FJ(x,i);n='1234'[i]
        for k,(r0,r1) in enumerate(((.175,.165),(.165,.140),(.140,.085))):
            g=(lambda a,b,r0,r1:lambda q:seg(q,a,b,.140,r0,r1))(J[k],J[k+1],r0,r1);part(f'f{n}{"abc"[k]}',w(g),B(np.array(J[k]),np.array(J[k+1])),.0165,370,fd=(lambda g:lambda p:g(loc(p,FIST))+hammered(p,.09,.009,.6))(g),paint=iron(32+i,.06,rough=.36),bone=f'f{n}{"abc"[k]}')
        t0=np.array((x,KY[i]-.14,.20));t1=t0+np.array((x*.16,-.40+.10*(i==2),.20-.05*(i%2)));      # a tooth in every knuckle
        T_=(lambda t0,t1,i:lambda q,det=0:smin(cone(q,t0,(t0+t1)/2-np.array((0,0,.03)),.135,.105),cone(q,(t0+t1)/2-np.array((0,0,.03)),t1,.100,.014+.03*(i==2)),.03)+((noise(q*A(1,.3,1),.035,i)-.5)*.012 if det else 0))(t0,t1,i)
        part(f'tooth{n}',w(T_),(np.minimum(t0,t1)-.16+np.array(FIST),np.maximum(t0,t1)+.16+np.array(FIST)),.0135,190,fd=(lambda T_:lambda p:T_(loc(p,FIST),1))(T_),paint=bonep(40+i),bone=f'f{n}a')
        c0=np.array(J[3]);c1=c0+np.array((0,.24,.02));C_=(lambda c0,c1:lambda q:cone(q,c0,c1,.085,.012))(c0,c1);part(f'nail{n}',w(C_),(np.minimum(c0,c1)-.12+np.array(FIST),np.maximum(c0,c1)+.12+np.array(FIST)),.0135,130,fd=(lambda C_:lambda p:C_(loc(p,FIST))+(noise(p*A(1,.3,1),.03,2)-.5)*.01)(C_),paint=bonep(45+i),bone=f'f{n}c')
    T0,T1,T2=(.64,-.60,-.10),(.90,-1.00,-.34),(.62,-1.50,-.50);g=lambda q:seg(q,T0,T1,.17,.18,.165);part('tha',w(g),B(np.array(T0),np.array(T1),.3),.0185,420,fd=lambda p:g(loc(p,FIST))+hammered(p,.09,.009,.6),paint=iron(37,.05),bone='tha')
    g2=lambda q:np.minimum(seg(q,T1,T2,.155,.16,.105),1e3);part('thb',w(g2),B(np.array(T1),np.array(T2),.3),.0185,380,fd=lambda p:g2(loc(p,FIST))+hammered(p,.09,.009,.6),paint=iron(38,.06),bone='thb')
    return dict(T0=T0,T1=T1)
TH=fistbits()
# ================================================================ CHAIN LINK (one, the game makes the rest), SMALL LINK, HOOK. They lie around 0, long along Z
LW,LH,LR=.155,.185,.082      # half width of the straight part, half length of it, thickness: a thigh
def link(p,w=LW,h=LH,r=LR): q=np.stack([np.maximum(np.abs(p[:,2])-h,0),p[:,0]],1);d=np.sqrt((ln(q)-w)**2+(p[:,1]*.92)**2)-r;return d
def linkd(p): return link(p)+hammered(p,.075,.008,.4)-.012*ss(.035,.0,np.abs(np.abs(p[:,0])-LW-LR*.2)*0+np.abs(p[:,2]-.05))*(p[:,0]>0)   # the weld on one side
def linkheat(q,N,cv): return np.clip(ss(LH*.75,LH+LW+.02,np.abs(q[:,2]))*(.55+.9*ss(.35,.75,cells(q,.07,.1)))+.35*ss(.58,.85,cells(q,.09,.6)),0,1)
FAR=np.array([0,0,-30.])
part('link',link,((-.29,-.13,-.47),(.29,.13,.47)),.0125,430,fd=linkd,paint=iron(50,.04,linkheat,rust=.7,rough=.38),bone='root',mat='link',ao=False,w=1.6)
def hook(p):     # phase two: a grapple with a bone point
    c=[(0,0,.30),(0,0,.02),(.02,0,-.22),(.20,0,-.42),(.46,0,-.36),(.56,0,-.10),(.50,0,.12)];C_=bez(c,2) if 0 else np.array(c,float);d=bar(p,C_,[.085,.10,.115,.12,.105,.075,.03],k=.06);e=np.sqrt((ln(np.stack([p[:,0],p[:,2]-.42],1))-.13)**2+p[:,1]**2)-.062;d=np.minimum(d,e);return smin(d,cone(p,(.42,0,-.40),(.78,0,-.52),.075,.012),.05)
part('hook',hook,((-.25,-.18,-.62),(.86,.18,.66)),.0135,560,fd=lambda p:hook(p)+hammered(p,.08,.008,.2),paint=iron(52,.05,lambda q,N,cv:ss(.10,.02,ln(q-A(.50,0,.10)))),bone='root',mat='hook',ao=False,w=1.2)
v,fc=tube([( .072*np.sin(a)*(1),0,.072*-np.cos(a)+(.05 if np.cos(a)<0 else -.05)) for a in np.arange(8)/8*2*PI+PI/8],.028,4,closed=True)
part('small',None,None,mesh=(v,fc),paint=lambda q,N,Nw,ao,cv:iron(53,.05)(q,N,Nw,ao,cv),bone='root',mat='small',ao=False,w=1.)
# ================================================================ BONES
bone('root',None,(0,0,0));bone('hips','root',HIPS);bone('spine','hips',SPINE);bone('chest','spine',CHEST);bone('neck','chest',NECK);bone('head','neck',HEAD);bone('ribL','chest',(CAGE[0]+.06,.44,3.0));bone('ribR','chest',(CAGE[0]-.06,.44,3.0));bone('heart','chest',HEART)
bone('pauldron','chest',(-.80,.02,3.72));bone('upR','chest',SHR);bone('sock_chain','upR',CLV);bone('capL','chest',SHL);bone('upL','chest',SHL);bone('foreL','upL',ELL);bone('handL','foreL',WRL)
bone('fingL1','handL',H2W((0,0,.30)));bone('fingL2','fingL1',H2W((-_pf*.10,0,.55)));bone('fingL3','fingL2',H2W((-_pf*.03,0,.79)));bone('thumbL','handL',H2W(FL[4][1]))
for s,H,K_,N_ in(('L',HPL,KNL,ANL),('R',HPR,KNR,ANR)): bone('thigh'+s,'hips',H);bone('shin'+s,'thigh'+s,K_);bone('foot'+s,'shin'+s,N_)
bone('fist','root',FIST)
for i,x in enumerate(KX):
    J=FJ(x,i)
    for k in range(3): bone(f'f{i+1}{"abc"[k]}','fist' if k==0 else f'f{i+1}{"abc"[k-1]}',np.array(J[k])+np.array(FIST))
bone('tha','fist',np.array(TH['T0'])+np.array(FIST));bone('thb','tha',np.array(TH['T1'])+np.array(FIST))
# where the cloak and the short chains hang (no geometry): x is his left
for n,p_,v_ in(('sock_cl','chest',(1.10,.14,3.50)),('sock_cr','chest',(-.86,.46,3.92)),('sock_bl','chest',(.44,.44,3.50)),('sock_br','chest',(-.22,.52,3.62)),('sock_h1','chest',(CAGE[0]-.02,.36,3.52)),('sock_h2','chest',(CAGE[0]-.44,-.26,3.46)),('sock_h3','chest',(CAGE[0]+.42,-.30,3.38)),('sock_belt','hips',(-.04,-.02,2.2)),('sock_slit','head',RH[:3,:3]@np.array([0,-.42,.05])*HK+np.array(HEAD)),('sock_stump','head',C2[5])): bone(n,p_,v_)
ik('upL','foreL','handL',(.3,1,.1));ik('thighL','shinL','footL',(0,-1,0));ik('thighR','shinR','footR',(0,-1,0));STICK.add('handL')
CFG['height']=4.6
for _n,_p in P.items():                                       # the whole man with all his links stays under 40,000 triangles
    if _p['mesh'] is None: _p['tris']=int(_p['tris']*(.74 if _n not in('helm','horn','stump','heart','link') else .86))
