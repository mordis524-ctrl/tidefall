# THE LANTERN CROOK: a moor branch taller than its owner, notched once for every sheep, with a pale lantern in the hook.
# The same parts sit on the Shepherd (bone 'weapon', lantern on 'light') and make a weapon file of their own (python3 build.py shepherd_crook).
from stonekit import *
from scipy.interpolate import CubicSpline
BRANCH=('#160a26','#43264a','#80506a','#bd8a78','#f0cda2');FELT=('#0a1238','#152c58','#235a80','#5597a4','#b4dcd0');GOLD=('#4a1830','#9a4a20','#dc9226','#ffc846','#fff0a6');RED=('#4a0626','#96102e','#dc2a34','#ff6a4c','#ffb894')
KP=np.array([(0,0,-2.65),(.05,.02,-1.90),(-.05,-.01,-1.05),(.03,.02,-.35),(0,0,.0),(-.03,.0,.45),(.03,.03,.92),(.0,-.02,1.24),(0,-.26,1.50),(0,-.60,1.46),(0,-.80,1.20),(0,-.74,.92),(0,-.56,.90)])
_t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(KP,axis=0),axis=1))];_c=CubicSpline(_t/_t[-1],KP);SH_=np.r_[np.linspace(0,.60,17),np.linspace(.62,1,18)];CP_=_c(SH_);CR_=np.interp(SH_,[0,.05,.45,.62,.85,1],[.060,.082,.078,.074,.058,.040])*(1+.10*np.sin(SH_*46))
TIP=KP[-1]+np.array([0,.0,-.03])
def p_branch(q,N,Nw,ao,cv):
    a=np.arctan2(q[:,0],-q[:,1]);tw=noise(np.stack([np.cos(a)*.5,np.sin(a)*.5,q[:,2]*.55],1).astype(F),.13,3);L=.40+.26*Nw[:,2]-.12*Nw[:,1]+.55*(tw-.5)+.18*(fbm(q,.2,5)-.5);c=ramp(L,*BRANCH);c=mossy(c,q,N,L,-.10,3,.2)
    z=q[:,2];nt=(np.abs(z)<1.15)*(np.abs(z+.05)>.24)*(np.cos(a)>.15);u=np.abs(((z*22)%1)-.5);g5=(np.floor(z*22)%6)!=0;c=mix(c,'#ffe2b0',ss(.16,.08,u)*nt*g5*.85);c=mix(c,'#1a0a26',ss(.22,.17,u)*ss(.12,.17,u)*nt*g5*.8);gr=np.abs(z+.02)<.17;c=np.where(gr[:,None],ramp(.42+.3*Nw[:,2]+.28*np.sin(z*150+a*2),*RED),c);return c
def lamp_cage():
    ms=[tube([(0,0,.02),(0,0,-.09)],.016,5),lathe([(.001,-.05),(.06,-.07),(.20,-.155),(.185,-.18),(.001,-.18)],8),lathe([(.001,-.56),(.09,-.55),(.165,-.50),(.165,-.475),(.001,-.475)],8)]
    for i in range(6): a=(i+.5)/6*2*PI;ms.append(tube([pol(a,.150,-.17),pol(a,.175,-.33),pol(a,.145,-.48)],.017,4,False))
    return join(ms)
BELL=[(.001,-.105),(.030,-.10),(.075,-.045),(.080,.0),(.068,.045),(.030,.075),(.001,.08)]
def bellmesh(seg=7): return join([lathe(BELL if seg>6 else BELL[:3]+BELL[4:],seg),tube([(0,0,.07),(0,0,.115)],.018,3,False)])
def p_bell(q,N,Nw,ao,cv):
    a=np.arctan2(q[:,0],-q[:,1]);L=.34+.40*Nw[:,2]-.18*Nw[:,1]+.12*(noise(q,.05)-.5);c=ramp(L,*GOLD);c=mix(c,'#5a1c2a',ss(.018,.010,np.abs(q[:,2]+.005))*.75);sl=(np.abs(q[:,0])<.012)*(q[:,2]<-.03);c=mix(c,'#1c0a24',ss(.014,.008,np.abs(q[:,0]))*(q[:,2]<-.028)*.95);return mix(c,'#fff6d0',ss(.026,.012,np.hypot(q[:,0]+.032,q[:,2]-.030))*(q[:,1]<0)*.9)
def heather(n=9,seed=3,h=.16):   # a sprig: stalks beaded with small flowers
    g=np.random.default_rng(seed);ms=[]
    for i in range(n):
        a=g.uniform(0,2*PI);d=np.array([np.cos(a)*.42,np.sin(a)*.42,1.]);H=h*g.uniform(.7,1.25);o=np.array([np.cos(a),np.sin(a),0])*g.uniform(0,.045);ms.append(tube([o,o+d*H],[.012,.004],3,False))
        for k in range(3): p=o+d*H*(.40+.24*k)+g.normal(size=3)*.008;ms.append(moved(lathe([(.001,-.030),(.034-.006*k,0),(.001,.036)],3),tr(*p)@rot('z',g.uniform(0,90))))
    return join(ms)
def p_heather(q,N,Nw,ao,cv): L=.12+3.6*np.clip(q[:,2],0,.25)+.2*Nw[:,2]+.4*(noise(q,.03,4)-.5);r=np.hypot(q[:,0],q[:,1]);return mix(ramp(L,'#3c0a4c','#8a2488','#d458ac','#ff9cc4','#ffd8dc'),ramp(L+.1,*MOSS),ss(.052,.036,q[:,2])*.9)
def crook(M,wb,lb,fb=None):   # M puts the grip where the hand is; wb = the bone of the stick, lb = the bone of the lantern
    TM=M@tr(*TIP)
    part('branch',mesh=tube(CP_,CR_,8),paint=p_branch,inst=[(M,wb)],w=1.,ao=False)
    kn=[]
    for t,a,s in((.16,.5,1.),(.36,2.6,.8),(.56,-1.2,.9),(.70,1.8,.7)): p=_c(t);kn.append(moved(tube([(0,0,0),(.02,0,.09),(.07,0,.13)],[.052,.036,.012],5),tr(*p)@rot('z',np.degrees(a))@tr(.04,0,0)@rot('y',50)@sc(s)))
    part('twigs',mesh=join(kn),paint=p_branch,inst=[(M,wb)],w=.8,ao=False)
    part('cage',mesh=lamp_cage(),paint=lambda q,N,Nw,ao,cv:ramp(.34+.34*Nw[:,2]-.14*Nw[:,1]+.2*(noise(q,.06)-.5),*IRON),inst=[(TM,lb)],w=1.1,ao=False)
    part('light',mesh=lathe([(.001,-.485),(.085,-.47),(.140,-.40),(.148,-.31),(.120,-.215),(.001,-.175)],9),inst=[(TM,fb or lb)],mat='pale',ao=False)
    part('thread',mesh=join([tube([p+np.array([np.cos(a)*.085,np.sin(a)*.085,z]) for a,z in zip(np.linspace(0,2*PI*2,17),np.linspace(-.04,.04,17))],.014,4) for p in(_c(.665),_c(.80))]),paint=lambda q,N,Nw,ao,cv:ramp(.5+.3*Nw[:,2]+.15*np.sin(q[:,2]*200),*RED),inst=[(M,wb)],w=.6,ao=False)
    part('sprig',mesh=heather(9,5,.24),paint=p_heather,inst=[(M@tr(*_c(.655))@rot('x',30),wb),(M@tr(*_c(.36))@tr(-.05,0,0)@rot('y',-50)@sc(.8),wb)],w=1.,ao=False)
    return TM
if sys.argv[1:2]==['shepherd_crook']:
    glow('pale','#62f0da',1.2,1.,.25);crook(I,None,None);part('cbell',mesh=bellmesh(),paint=p_bell,inst=[(tr(*(_c(t)+np.array([s*.10,-.02,-.16]))),None) for t,s in((.665,1),(.665,-1),(.80,1))],w=.9,ao=False)
    lo,hi=-2.71,1.60;CFG['fit']=(1/(hi-lo),(0,.10,-(lo+hi)/2/(hi-lo)));CFG['ground']=False;CFG['json']={'grip':round((0-(lo+hi)/2)/(hi-lo),3),'fxFrom':.2,'fxTo':.5,'metres':9.4,'note':'grip height in the file\'s own units (1 tall). The lantern is at the hook'};CFG['tone']=(1.05,1.15,1.15)
