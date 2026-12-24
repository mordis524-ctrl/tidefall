# HER HANDS, which the sculpture doesn't have (there was a hollow sleeve with a rod in it). Armored, a joint at the wrist and at every knuckle, so they can close around a handle and open again.
# Right hand; the left one is the mirror. Everything in the sculpture's space. Her hand's own frame: x = from the wrist to the knuckles, y = where the thumb is, z = out of the back of her hand.
# The pieces are built closed around the handle. The handle lies across the palm (TILT from the knuckle line), so the blade can never be a straight continuation of her arm.
import os,sys;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../assets/models/blender/bosses/source'))
import numpy as np
from sdf import *
n_=lambda v:np.asarray(v,float)/np.linalg.norm(v)
ELBOW=np.array([-.160,.086,.147]);ARM=n_((-.062,-.072,.003));WRIST=ELBOW+ARM*.113
R=np.stack([ARM,np.zeros(3),n_((-.757,.652,0))],1);R[:,2]=n_(R[:,2]-ARM*(R[:,2]@ARM));R[:,1]=np.cross(R[:,2],R[:,0])      # columns: x, y, z of the hand
BIG=1.13      # armored hands: a little bigger than life, so that they read from the game's camera
out=lambda p:WRIST+BIG*np.asarray(p,float)@R.T
TILT=20.;HOLD=np.array([.0400,.0010,-.0175]);SHAFT=np.array([np.sin(np.radians(TILT)),np.cos(np.radians(TILT)),0]);EDGE=np.array([np.cos(np.radians(TILT)),-np.sin(np.radians(TILT)),0])     # the middle of her grip, where the blade points, where its edge looks
GRIP=out(HOLD);BLADE=R@SHAFT;FLAT=R@EDGE
# fingers: all knuckles of a row turn around one line (KN)
KN=np.array([np.sin(np.radians(12)),np.cos(np.radians(12)),0]);FW=np.array([KN[1],-KN[0],0]);M0=np.array([.0460,.0002,.0015]);SIDEWAYS=[.0174,.0058,-.0058,-.0170];THICK=[.0060,.0062,.0060,.0053]
AT=[(0,0),(.0100,-.0150),(.0020,-.0330),(-.0115,-.0300)]                          # knuckle, second joint, third joint, tip: (forward, up) from the knuckle row, closed around the handle
at=lambda i,k:M0+KN*SIDEWAYS[i]+FW*AT[k][0]+np.array([0,0,1.])*AT[k][1]
THUMB=[(.0100,.0130,-.0060),(.0345,.0290,-.0165),(.0465,.0290,-.0318),(.0610,.0235,-.0235)]
row=lambda k:M0+FW*AT[k][0]+np.array([0,0,1.])*AT[k][1]
JOINTS=[('hand','fore',WRIST)]+[(g+str(k+1),'hand' if k==0 else g+str(k),out(row(k)+KN*(0 if g=='fa' else 0))) for g in('fa','fb') for k in range(3)]+[('th1','hand',out(THUMB[0])),('th2','th1',out(THUMB[1])),('th3','th2',out(THUMB[2]))]
AXIS=R@KN                       # turning a finger by a minus angle around this line opens it
THAXIS=R@n_((.30,-.45,.80))
def seg(a,b,up,r0,r1,side_,keel=.80,tip=0.):          # one plate of a finger: a ridge along its back, wide at the near end, a lip there
    a,b=np.array(a,float),np.array(b,float);x=n_(b-a);L=np.linalg.norm(b-a);z=n_(np.array(up)-x*(np.array(up)@x));y=np.cross(z,x);M=np.stack([x,y,z],1)
    def f(p):
        q=((p-a)@M).astype(F);t=np.clip(q[:,0]/L,-.3,1.4);r=r0+(r1-r0)*np.clip(t,0,1)**(1.5 if tip else 1.)
        s=np.abs(q[:,1]);round_=np.sqrt(q[:,1]**2+q[:,2]**2)-r;roof=(s*.72+q[:,2]*.70)-r*keel;wall=s-r*.93;under=-q[:,2]-r*.80
        d=smax(smax(round_*.95,roof,.0010),smax(wall,under,.0010),.0008);d=smax(d,-q[:,0]-r0*.30,.0010);d=smax(d,q[:,0]-L-r1*(1.6 if tip else .35),.0012)
        lip=np.maximum(np.abs(q[:,0]+r0*.02)-.0011,np.maximum(np.maximum(round_,roof)-.0010,-(np.maximum(round_,roof)+.0015)));lip=np.maximum(lip,-q[:,2]-r*.2);return smin(d,lip,.0010)
    def paint(p,N):
        q=((p-a)@M).astype(F);t=q[:,0]/L;r=r0+(r1-r0)*np.clip(t,0,1);rd=np.sqrt(q[:,1]**2+q[:,2]**2);back=ss_(-.25,.15,q[:,2]/r);g=ss_(.0019,.0012,np.abs(q[:,0]+r0*.02))*back;g=np.maximum(g,ss_(.55,.85,t)*back) if tip else g
        sh=.36+.26*(N@M[:,2])*back+.20*ss_(.16,.04,np.abs(q[:,1]/r))*back-.20*(1-back)-.16*ss_(.75,1.05,t)*(0 if tip else 1);return sh,g
    return f,paint
def ss_(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def palm(p):
    x,y,z=p.T;w=np.interp(x,[-.004,.006,.020,.046],[.0125,.0135,.0205,.0245]);c=np.interp(x,[0,.046],[0.,.0004]);knuckle=.0465+y*.21
    d=np.maximum.reduce([np.abs(y-c)-w,x-knuckle-.001,-x-.004]);d=smax(d,smax(z-.0062-(.0035-np.abs(y-c)**2*9),-z-.0092,.003),.005);d=smin(d,cone(p,(.012,.010,-.006),(.030,.0215,-.0125),.0085,.0070),.006)      # the ball of the thumb
    d=smin(d,cone(p,(.010,-.011,-.0045),(.034,-.0165,-.0055),.0075,.0065),.005);return smin(d,sphere(p,(0,0,0),.0138),.004)
def shell(p):          # the plate on the back of her hand: a ridge down the middle, two lines beside it, three points over the knuckles
    x,y,z=p.T;s=np.abs(y-.0004);w=np.interp(x,[.004,.018,.044],[.0150,.0215,.0262]);top=.0128-.23*s-7.5*np.maximum(s-.011,0)**1.5+.0016*ss_(.0022,.0006,s)-.0009*ss_(.0012,.0004,np.abs(s-.0075));end=.0475+y*.21+.0042*np.abs(((y-.0002)/.0116+.5)%1-.5)*-2+.0040
    d=np.maximum.reduce([(z-top)*.85,(top-.0042-z)*.85,s-w,x-end,.0065-x]);return d
def bands(p):          # two narrow rings over the wrist
    r=np.sqrt(p[:,1]**2*.92+p[:,2]**2);a=p[:,0];o=None
    for c,rr,sl in((-.0015,.0166,.12),(.0055,.0172,.10)): q=rr+sl*(a-c);d=np.maximum(np.abs(a-c)-.0040,np.abs(r-q)-.0014);o=d if o is None else np.minimum(o,d)
    return o
def spikes(p):         # a stud on every knuckle
    o=None
    for i in range(4): c=at(i,0)+np.array([0,0,.0052]);d=cone(p,c-[0,0,.003],c+[.0035,0,.0052],.0040,.0008);o=d if o is None else np.minimum(o,d)
    return o
def pieces(mesh):      # -> [(name, V, F, N, A, triangles)] in the sculpture's space. The name says which bone holds it
    o=[]
    def add(name,fn,paint,lo,hi,h,tris):
        v,f,n=mesh(fn,lo,hi,h);sh,g=paint(v.astype(F),n);A=np.stack([np.clip(sh,0,1),np.clip(g,0,1),sh*0],1);o.append((name,out(v),f,n@R.T,A,tris))
    add('s_hand_palm',palm,lambda p,N:(.15+.10*N[:,2]+.05*N[:,0],p[:,0]*0),(-.018,-.034,-.026),(.058,.036,.018),.0009,230)
    add('s_hand_back',shell,lambda p,N:(.40+.26*N[:,2]+.22*ss_(.0024,.0008,np.abs(p[:,1]-.0004))-.22*ss_(.0014,.0004,np.abs(np.abs(p[:,1]-.0004)-.0075)),np.maximum(ss_(.0034,.0022,.0475+p[:,1]*.21+.0042*np.abs(((p[:,1]-.0002)/.0116+.5)%1-.5)*-2+.0040-p[:,0]),ss_(.0026,.0016,np.interp(p[:,0],[.004,.018,.044],[.0150,.0215,.0262])-np.abs(p[:,1]-.0004)))),(.004,-.030,-.018),(.060,.030,.018),.0007,340)
    add('s_hand_band',bands,lambda p,N:(.36+.22*N[:,2],ss_(.0011,.0020,np.minimum(np.abs(p[:,0]+.0015),np.abs(p[:,0]-.0055))-.0004)*0+((np.abs(p[:,0]-.0085)<.0016)|(np.abs(p[:,0]-.0015)<.0014))*1.),(-.008,-.021,-.021),(.012,.021,.021),.0008,240)
    add('s_hand_stud',spikes,lambda p,N:(.45+.25*N[:,2],p[:,0]*0+1),(.034,-.026,-.004),(.066,.030,.020),.0007,110)
    for i in range(4):
        g='fa' if i<2 else 'fb';r=THICK[i];P=[at(i,k) for k in range(4)];up=[-KN*0+np.cross(n_(P[k+1]-P[k]),KN)*1. for k in range(3)];up=[u if (u@(P[k]-HOLD))>0 else -u for k,u in enumerate(up)]
        for k,(ra,rb) in enumerate(((1.06,.92),(.98,.84),(.90,.26))): fn,pt=seg(P[k],P[k+1],up[k],r*ra,r*rb,0,tip=1. if k==2 else 0.);lo=np.minimum(P[k],P[k+1])-.012;hi=np.maximum(P[k],P[k+1])+.012;add('s_%s%d_%d'%(g,k+1,i),fn,pt,lo,hi,.00072,(84,74,66)[k])
    T=np.array(THUMB);cen=HOLD+SHAFT*.030
    for k,(ra,rb) in enumerate(((.0082,.0070),(.0070,.0060),(.0061,.0018))):
        x=n_(T[k+1]-T[k]);u=(T[k]+T[k+1])/2-cen if k else np.array([-.2,.8,.6]);fn,pt=seg(T[k],T[k+1],u-x*(u@x),ra,rb,0,tip=1. if k==2 else 0.);add('s_th%d_t'%(k+1),fn,pt,np.minimum(T[k],T[k+1])-.014,np.maximum(T[k],T[k+1])+.014,.0008,(90,84,74)[k])
    # the handle: longer than her fist is wide, so that some of it shows on both sides; a pommel at the end
    a,b=HOLD-SHAFT*.040,HOLD+SHAFT*.046
    def handle(p): t=(p-HOLD.astype(F))@SHAFT.astype(F);r=np.sqrt(np.maximum(ln(p-HOLD.astype(F))**2-t*t,0));grip=np.maximum(r-(.0072+.0007*np.sin(t*1500)+.0012*ss_(.012,.0,np.abs(t))),np.maximum(-.040-t,t-.046));c=HOLD-SHAFT*.0445;return np.minimum(np.minimum(grip,np.maximum(ell(p,c,(.0115,.0115,.0115)),-(ln(p-(c-SHAFT*.02).astype(F))-.0105))),np.maximum(np.abs(t-.0345)-.0016,r-.0098))
    def hp(p,N): t=(p-HOLD.astype(F))@SHAFT.astype(F);g=((t<-.0325)|(np.abs(t-.0345)<.0026))*1.;w=np.sin(t*1500);return .20+.10*w*(1-g)+.20*N[:,2]*g+.18*g,g
    add('s_sword_grip',handle,hp,np.minimum(a,b)-.016,np.maximum(a,b)+.016,.0008,330)
    return o

# how her hand opens: for every joint the line it turns around (sculpture axes) and how far it goes for a limp, half open hand
_d=[np.array(THUMB[k+1])-np.array(THUMB[k]) for k in range(3)]
_a2=n_(np.cross(_d[1],_d[0]));_t2=np.degrees(np.arccos(n_(_d[1])@n_(_d[0])));_a3=n_(np.cross(_d[2],_d[1]));_t3=np.degrees(np.arccos(n_(_d[2])@n_(_d[1])))
OPENS={'fa1':(-AXIS,38),'fa2':(-AXIS,30),'fa3':(-AXIS,56),'fb1':(-AXIS,27),'fb2':(-AXIS,24),'fb3':(-AXIS,46),'th1':(R@n_((-.35,-.55,.35)),14),'th2':(R@_a2,_t2*.62),'th3':(R@_a3,_t3*.72)}
