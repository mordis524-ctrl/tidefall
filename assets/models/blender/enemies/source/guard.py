from toys import *
C=Model('lacquer_guard',1.95);part=C.part;C.tone=(1.52,1.66,1.62)
HIP=(.17,.0,.60);KN=(.19,-.03,.38);AN=(.20,.02,.15)
# ---------------------------------------------------------------- his body is a toy drum
def p_drum(q,N,Nw,ao,cv):
    a=np.arctan2(q[:,0],-q[:,1]);z=q[:,2];rh=np.hypot(q[:,0],q[:,1]);c=lac(q,N,Nw,ao,cv,JADE,seed=2,chip=1.);k=np.abs((a/(2*PI)*8)%1-.5)*2;zz=.72+k*.36;c=mix(c,'#0a1c3c',ss(.030,.020,np.abs(z-zz-.012))*.5);c=mix(c,ramp(.55+.3*Nw[:,2]+.12*np.sin(z*150),*IVO),ss(.018,.012,np.abs(z-zz)))
    tg=np.hypot((np.abs((a/(2*PI)*8+.0)%1-.5)-.25)*2*PI/8*rh,z-.88);c=mix(c,gold(q,N,Nw,ao,cv),ss(.036,.030,tg))
    c=mix(c,gold(q,N,Nw,ao,cv,base=.08),np.maximum(ss(.700,.690,z),ss(1.095,1.105,z)));return mix(c,lac(q,N,Nw,np.maximum(ao,.4),cv,IVO,gloss=0),ss(.385,.375,rh)*(z>1.1))
part('drum',mesh=lathe([(.001,.60),(.38,.61),(.435,.64),(.435,.69),(.395,.70),(.395,1.10),(.435,1.11),(.435,1.17),(.385,1.18),(.37,1.165),(.001,1.19)],18),paint=p_drum,inst=[(I4,'chest')],w=1.15,sharp=50)
part('neck',mesh=lathe([(.13,1.15),(.12,1.24),(.17,1.26),(.17,1.31),(.10,1.33)],10),paint=gold,inst=[(I4,'chest')],w=.6,ao=False)
# ---------------------------------------------------------------- head and tall hat
HM=tr(0,-.02,1.30)@rot('x',-12);add_head(C,HM,brow=.55,mous='#4a1c30')
def p_shako(q,N,Nw,ao,cv):
    a=np.arctan2(q[:,0],-q[:,1]);z=q[:,2];c=lac(q,N,Nw,np.maximum(ao,.4),cv,NAVY,seed=3,base=.02);c=mix(c,gold(q,N,Nw,ao,cv),np.maximum(ss(.455,.445,z)*(z>.365),ss(.775,.785,z)));x=np.sin(a)*.3;rr=np.hypot(x,z-.62);st=.075+.030*np.cos(np.arctan2(x,z-.62)*8);m=ss(st+.008,st,rr)*(np.abs(a)<1.3);c=mix(c,gold(q,N,Nw,ao,cv,base=.18),m);c=mix(c,'#64fff0',ss(.036,.030,rr)*(np.abs(a)<1.3))
    ch=np.abs(z-(.50+.05*np.cos(a*1.)));return mix(c,ramp(.6+.2*np.sin(a*60),*GOLD),ss(.013,.008,ch)*(np.abs(a)<1.8))
part('shako',mesh=lathe([(.265,.36),(.285,.37),(.285,.445),(.262,.455),(.30,.76),(.315,.77),(.315,.815),(.28,.83),(.001,.845)],16),paint=p_shako,inst=[(HM,'head')],w=1.05,ao=False,sharp=50)
part('peak',mesh=mv(HM@tr(0,-.20,.385)@rot('x',12),(lambda m:(m[0]*np.array((1.,.75,1)),m[1]))(prism([(.27*np.sin(t),-.29*np.cos(t)) for t in np.linspace(1.4,-1.4,9)][::-1],-.014,.014))),paint=lambda q,N,Nw,ao,cv:lac(q,N,Nw,ao*0+1,cv,NAVY),inst=[(I4,'head')],w=.6,ao=False,sharp=50)
def plume(): m=ball(.105,8,6,(1,1,1.5));return m[0]+np.array((0,-.20,.99)),m[1]
part('plume',mesh=plume(),paint=lambda q,N,Nw,ao,cv:ramp(.35+.3*Nw[:,2]+1.*(q[:,2]-.93)+.12*np.sin(np.arctan2(q[:,0],q[:,1]+.2)*9),*ROSE),inst=[(HM,'plume')],w=.7,ao=False)
# ---------------------------------------------------------------- arms and legs
SL=(.44,-.02,1.06);WL=(.50,-.40,.90);EL=tuple(reach(SL,WL,.25,.25,(1,.4,-.6)));SR=mx(SL);WR=(-.60,-.24,.76);ER=tuple(reach(SR,WR,.25,.25,(-1,.6,-.2)))
limb2(C,'armL',SL,EL,WL,.085,JADE,('arm1L',),('arm2L',),cuff=IVO);limb2(C,'armR',SR,ER,WR,.085,JADE,('arm1R',),('arm2R',),cuff=IVO)
part('epaul',mesh=mv(tr(*SL)@rot('y',22),lathe([(.15,-.07),(.165,-.02),(.155,.045),(.09,.10),(.001,.115)],10)),paint=lambda q,N,Nw,ao,cv:mix(gold(q,N,Nw,ao,cv,base=.12),'#8c4226',ss(.3,.5,np.abs((np.arctan2(q[:,0]-SL[0],q[:,1])*3.8)%1-.5)*2)*ss(1.06,1.04,q[:,2])*.6),inst=[(I4,'arm1L'),(MIR,'arm1R')],w=.7,ao=False)
glove(C,'gloveL',frame(WL,np.array(WL)+(-.1,-.5,-.02)),'handL');GR=frame(WR,np.array(WR)+(.02,-1,.02));glove(C,'gloveR',GR@np.diag([1.,-1,1,1]),'handR',s=1.1)
limb2(C,'leg',HIP,KN,AN,.115,IVO,('leg1L','leg1R'),('leg2L','leg2R'),cuff=NAVY,seg=8)
def p_boot(q,N,Nw,ao,cv): c=lac(q,N,Nw,np.maximum(ao,.3),cv,NAVY,seed=4);return mix(c,gold(q,N,Nw,ao,cv),np.maximum(ss(.045,.035,q[:,2]),0))
part('boot',lambda p:smax(smin(ell(p,(.205,-.08,.09),(.115,.205,.10)),cone(p,(.20,.02,.09),(.20,.02,.17),.10,.095),.04),-p[:,2],.02),((.05,-.32,-.03),(.36,.17,.30)),.018,110,None,p_boot,[(I4,'footL'),(MIR,'footR')],.7)
# ---------------------------------------------------------------- the shield is a clock face
SM=frame_z((.40,-.56,.90),(.16,-1,.34));RS=.43
def p_clock(q,N,Nw,ao,cv):
    p=xf(np.linalg.inv(SM),q);x,y,z=p[:,0],p[:,1],p[:,2];rh=np.hypot(x,y);a=np.arctan2(x,y);L,_=light(Nw,ao*0+1,cv,q,11,up=.15);c=ramp(L+.18+(fbm(q,.2,3)-.5)*.10,*IVO);u=(a/(2*PI)*12)%1;d=np.abs(u-np.round(u))*2*PI/12*rh
    big=(np.round(a/(2*PI)*12).astype(int)%3==0);c=mix(c,'#33225a',ss(.004,-.004,d-np.where(big,.020,.012))*ss(np.where(big,.215,.245),np.where(big,.222,.252),rh)*ss(.315,.308,rh));c=mix(c,'#33225a',ss(.006,.002,np.abs(rh-.330)));c=mix(c,lac(q,N,Nw,ao,cv,JADE,seed=12,gloss=0,base=.1),ss(.135,.128,rh));c=mix(c,gold(q,N,Nw,ao,cv),ss(.013,.008,np.abs(rh-.132)));c=mix(c,gold(q,N,Nw,ao,cv,base=.12),ss(.352,.358,rh))
    return np.where((z<-.01)[:,None],lac(q,N,Nw,ao,cv,JADE,seed=13),c)
part('clock',mesh=mv(SM,lathe([(.001,-.05),(.36,-.05),(RS,-.03),(RS+.012,.02),(RS-.03,.055),(.36,.045),(.345,.02),(.001,.035)],18)),paint=p_clock,inst=[(I4,'handL')],w=1.25,ao=False,sharp=50)
def chand(l,w): return prism([(-.018,-.05),(.018,-.05),(.016,l*.55),(w,l*.70),(.0,l),(-w,l*.70),(-.016,l*.55)],.0,.022)
part('hands',mesh=mv(SM@tr(0,0,.040),join([mv(rot('z',-55),chand(.20,.045)),mv(tr(0,0,.012)@rot('z',50),chand(.29,.036)),mv(tr(0,0,.012),lathe([(.045,0),(.03,.035),(.001,.04)],8))])),paint=lambda q,*a:np.tile(hexc('#33225a'),(len(q),1)),inst=[(I4,'dial')],w=.6,ao=False,sharp=40)
# ---------------------------------------------------------------- his sword is a giant clock hand
SW=GR@tr(.09,0,0)@rot('z',90)
def sword():
    pl=prism([(-.030,.10),(.030,.10),(.034,.52),(.115,.70),(.030,.84),(.0,1.05),(-.030,.84),(-.115,.70),(-.034,.52)],-.024,.024,.0);return mv(rot('x',90)@rot('y',90)@np.eye(4),pl) if 0 else ((lambda m:(np.stack([m[0][:,2],m[0][:,0],m[0][:,1]],1),m[1]))(pl))
def p_sw(q,N,Nw,ao,cv): z=q[:,2];c=gold(q,N,Nw,ao,cv,base=.05+.22*ss(.3,1.,z));return mix(c,ramp(.45+.4*Nw[:,2]+.3*(z-.5),*JADE),ss(.055,.047,np.hypot(q[:,1],z-.70)))
part('sword',mesh=sword(),paint=p_sw,inst=[(SW,'handR')],w=.9,ao=False,sharp=35)
part('hilt',mesh=join([lathe([(.001,.05),(.11,.06),(.12,.09),(.05,.12),(.001,.12)],9),lathe([(.036,-.12),(.036,.06)],7),lathe([(.001,-.20),(.055,-.17),(.055,-.14),(.03,-.115)],8)]),paint=lambda q,N,Nw,ao,cv:mix(gold(q,N,Nw,ao,cv),'#8a2040',(np.abs(q[:,2]+.03)<.085)*(np.hypot(q[:,0],q[:,1])<.045)*1.),inst=[(SW,'handR')],w=.6,ao=False)
# ================================================================ bones
b=C.bone;b('root',None,(0,0,0));b('hips','root',(0,0,.62));b('chest','hips',(0,0,.70));b('head','chest',(0,-.01,1.28));b('plume','head',(HM@np.array([0,-.20,.85,1]))[:3]);add_key(C,(0,.38,.90),(0,1,.18),s=1.25)
for s,S,E,W in(('L',SL,EL,WL),('R',SR,ER,WR)): b('arm1'+s,'chest',S);b('arm2'+s,'arm1'+s,E);b('hand'+s,'arm2'+s,W)
b('dial','handL',SM[:3,3])
for s,f in(('L',lambda v:tuple(v)),('R',mx)): b('leg1'+s,'hips',f(HIP));b('leg2'+s,'leg1'+s,f(KN));b('foot'+s,'leg2'+s,f(AN))
C.ik={'L':('leg1L','leg2L','footL',(.1,-1,0)),'R':('leg1R','leg2R','footR',(-.1,-1,0)),'AL':('arm1L','arm2L','handL',(1,.4,-.6))}
C.aimref={'arm1R':'chest','arm2R':'chest','handR':'chest'};C.dirs={'handR':SW[:3,2]/np.linalg.norm(SW[:3,2])}
C.spr=[('plume',(HM@np.array([0,-.20,1.12,1]))[:3],3.6,.16,24)]
def P_(t,r,chest,head,key,arm,AL,foot,dial=0):
    n=SM[:3,2];R=raa(n,np.radians(dial))[:3,:3];dr=(float(np.degrees(np.arctan2(R[2,1],R[2,2]))),float(np.degrees(np.arcsin(-np.clip(R[2,0],-1,1)))),float(np.degrees(np.arctan2(R[1,0],R[0,0]))))
    return {'hips':dict(t=t,r=r),'chest':chest,'head':head,'key':keyrot(C,key),'dial':dr,'aim':{'arm1R':(arm[0:3],0),'arm2R':(arm[3:6],0),'handR':(arm[6:9],0)},'foot':{**foot,'AL':AL}}
Z0={'L':((0,0,0),0),'R':((0,0,0),0)};REST=np.array((-.55,-.05,-.80, -.12,-.85,-.10, -.05,-.12,1.))
def idle(f,n=64):
    u=f/n;w=w_*u;tk=tick(u,4);h=[0,16,0,-16,0];i=int(np.floor(u*4))%4;fr=min((u*4-np.floor(u*4))/.22,1);e=1-(1-fr)**3+.25*np.sin(fr*PI);hz=h[i]+(h[i+1]-h[i])*e
    return P_((.0,0,-.008+.010*s_(4*w)),(0,1.2*s_(2*w),0),(1.*s_(4*w),0,0),(1.5*s_(4*w+1),0,hz),360*tk,REST+np.array((0,)*8+(0,)),((0,0,.012*s_(4*w-.6)),(0,0,0)),Z0,-360*tick(u,8,.1))
def march(f,n,st,h,lean,sw,bob,stance,arm):
    u=f/n;w=w_*u;a=gait(u,st,h,stance,12,8);b_=gait(u+.5,st,h,stance,12,8);r=s_(w+.9)
    R=arm.copy();R[1]+=-sw*c_(w);R[4]+=-.5*sw*c_(w);R[7]+=-.6*sw*c_(w)
    return P_((-.03*r,0,bob*c_(2*w+2.2)+bob*.4),(lean,-4.5*r,5*c_(w)),(0,2*s_(w),-7*c_(w)),(-lean*.6,3*s_(w),2*c_(w)),360*u*(1 if n>20 else 1),R,((0,.05*s_(w),.03*c_(2*w)),(4*s_(2*w),0,0)),{'L':((0,a[0],a[1]),a[2]),'R':((0,b_[0],b_[1]),b_[2])},-360*u)
walk=lambda f:march(f,28,.17,.17,2,.30,.03,.55,REST);RUN=np.array((-.60,.10,-.35, -.20,-.60,.75, -.15,.10,1.))
run=lambda f:march(f,17,.26,.25,10,.40,.055,.42,RUN)
_h=pw((0,0,0,0,0,0,0,0),(5,0,.05,-.06,-5,-16,4,14),(8,0,.07,.02,-8,-22,6,18),(9.5,0,-.04,.0,2,-4,2,4),(11,0,-.18,-.07,13,18,-4,-16),(15,0,-.18,-.07,13,20,-4,-18),(20,0,-.08,-.02,5,8,0,-6),(26,0,0,0,0,0,0,0),(28,0,0,0,0,0,0,0))
_a=pw((0,*REST),(5,-.85,.20,.42, -.20,.25,.95, -.20,.60,.80),(8,-.78,.15,.65, -.05,.40,.92, .0,.95,.35),(9.5,-.65,-.45,.55, .0,-.70,.72, .0,-.55,.85),(11,-.42,-.88,.0, .15,-.98,-.12, .08,-.98,-.18),(15,-.35,-.88,-.12, .25,-.95,-.20, .16,-.95,-.28),(20,-.45,-.45,-.55, .05,-.95,.05, .05,-.7,.6),(26,*REST),(28,*REST))
_f=pw((0,0,0,0),(6,0,0,0),(8.5,-.10,.18,0),(11,-.26,0,.0),(17,-.26,0,0),(21,-.12,.09,0),(25,0,0,0),(28,0,0,0))
_s=pw((0,0,0,0,0),(5,-.10,-.06,.08,0),(9,-.04,.10,.0,0),(11,.10,.16,-.06,18),(16,.10,.15,-.06,18),(25,0,0,0,0),(28,0,0,0,0))
def attack(f):
    h=_h(f);a=_a(f);g=_f(f);s=_s(f);return P_(tuple(h[:3]),(h[3],0,0),(0,0,h[4]),(h[5],0,h[6]),720*float(ss(0,24,np.float64(f))),a,(tuple(s[:3]),(0,0,s[3])),{'L':((0,g[0],g[1]),-10*float(bump(f,6,11))),'R':((0,.03,0),float(14*bump(f,9,20)))},0)
C.clips={'idle':(idle,64,True),'walking':(walk,28,True),'running':(run,17,True),'attack':(attack,28,False)}
