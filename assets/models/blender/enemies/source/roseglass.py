from toys import *
C=Model('roseglass_bow',1.85);part=C.part;C.tone=(1.52,1.66,1.62)
C.mat('glass','#ff3f86',1.5)
HIP=(.10,.0,.56);KN=(.115,-.04,.35);AN=(.125,.0,.13)
GLS=[('#5a0a3a','#c01c62','#ff5f92','#ffc0cc'),('#0c2a5e','#1a78a8','#4fd8e0','#d0fff4'),('#6a2410','#d8641c','#ffb040','#ffeea8'),('#2a1258','#6438b0','#b480f0','#ecd4ff')]
# ---------------------------------------------------------------- a bell skirt of stained glass
SKP=[(.001,.93),(.15,.93),(.19,.88),(.26,.74),(.36,.55),(.455,.40),(.50,.27),(.505,.225),(.46,.215),(.40,.30),(.001,.42)]
def p_skirt(q,N,Nw,ao,cv):
    a=np.arctan2(q[:,0],-q[:,1])%(2*PI);z=q[:,2];rh=np.hypot(q[:,0],q[:,1]);n=8;u=a/(2*PI)*n;k=np.floor(u).astype(int)%n;f=u-np.floor(u);L=.36+.22*N[:,2]+.20*(noise(q,.13)-.5)+.18*ss(.95,.25,z)+.10*np.sin(f*PI)
    row=np.where(z>.68,0,np.where(z>.44+.09*np.cos((f-.5)*PI*2)*-1,1,2));c=np.zeros((len(q),3),F)
    idx=(k*1+row*2+(k//2))%4
    for i in range(4): m=idx==i;c[m]=ramp(L[m],*GLS[i])
    ld=np.minimum(np.minimum(f,1-f)*2*PI/n*rh,np.minimum(np.abs(z-.68),np.abs(z-(.44-.09*np.cos((f-.5)*PI*2)))))
    d=np.hypot((f-.5)*2*PI/n*rh,(z-.33));dm=np.abs(d-.055);c=np.where((d<.055)[:,None],ramp(L+.12,*GLS[2]),c);ld=np.minimum(ld,np.where(z<.45,dm,9))
    c=mix(c,'#241248',ss(.013,.008,ld));c=mix(c,'#ffe9b0',ss(.026,.016,ld)*ss(.012,.016,ld)*.35);c=mix(c,gold(q,N,Nw,ao*0+1,cv,base=.14),np.maximum(ss(.262,.252,z),ss(.895,.905,z)));return mix(c,'#4a1440',(N[:,2]<-.35)*(z<.45)*1.)
part('skirt',mesh=lathe(SKP[::-1],24),paint=p_skirt,inst=[(I4,lambda V:{'hips':ss(.80,.92,V[:,2])+.02,'skirt':1-ss(.80,.92,V[:,2])})],w=1.15,ao=False,sharp=60)
# ---------------------------------------------------------------- bodice
def p_bod(q,N,Nw,ao,cv):
    a=np.arctan2(q[:,0],-q[:,1]);z=q[:,2];x=a*.2;c=lac(q,N,Nw,np.maximum(ao,.3),cv,ROSE,seed=2,chip=.5);v=np.abs(x)-.03-.36*np.clip(z-.93,0,1);c=mix(c,lac(q,N,Nw,np.maximum(ao,.3),cv,IVO,seed=3),ss(.0,-.012,v)*(z>.93)*(z<1.24));c=mix(c,gold(q,N,Nw,ao,cv),ss(.013,.007,np.abs(v))*(z>.93)*(np.abs(a)<1.5));zz=np.abs(((z-.93)/.075+x*9)%1-.5)*2;return mix(c,'#8a2040',ss(.2,.08,zz)*ss(.0,-.01,v+.012)*(np.abs(a)<1.)*.8)
part('bodice',mesh=lathe([(.001,.88),(.155,.89),(.15,.95),(.175,1.03),(.225,1.13),(.215,1.21),(.14,1.25),(.085,1.27),(.085,1.34),(.001,1.35)],14),paint=p_bod,inst=[(I4,'chest')],w=1.)
part('ruff',mesh=mv(tr(0,-.01,1.27),lathe([(.08,-.02),(.21,.015),(.215,.045),(.08,.02)],14)),paint=lambda q,N,Nw,ao,cv:ramp(.62+.25*Nw[:,2]-.22*ss(.2,.6,np.abs((np.arctan2(q[:,0],q[:,1])*14/PI)%1-.5)*2),*IVO),inst=[(I4,'chest')],w=.7,ao=False)
HM=tr(0,-.02,1.31)@rot('x',-12);add_head(C,HM,brow=.40,r=.245,lips='#d8204e',lash=True,hair=HEM)
# hair rolled into two buns, like a painted doll
part('bun',mesh=mv(HM@tr(.255,.05,.20),ball(.095,9,6,(.75,1,1))),paint=lambda q,N,Nw,ao,cv:lac(q,N,Nw,ao,cv,HEM,seed=4),inst=[(I4,'head'),(MIR,'head')],w=.6,ao=False)
# ---------------------------------------------------------------- wide hat with a long lark feather
HB=HM@tr(0,.01,.385)@rot('y',-9)@rot('x',-3)
def hatm():
    m=lathe([(.001,.21),(.12,.205),(.165,.17),(.175,.02),(.30,.015),(.40,.04),(.415,.022),(.30,-.012),(.001,-.02)][::-1],18);v=m[0];a=np.arctan2(v[:,0],-v[:,1]);r=np.hypot(v[:,0],v[:,1]);v[:,2]+=.085*np.clip((r-.2)/.2,0,1)*np.cos(2*(a-.5));return v,m[1]
def p_hat(q,N,Nw,ao,cv):
    p=xf(np.linalg.inv(HB),q);r=np.hypot(p[:,0],p[:,1]);z=p[:,2];c=lac(q,N,Nw,ao*0+1,cv,ROSE,seed=5);c=mix(c,gold(q,N,Nw,ao,cv),np.maximum(ss(.385,.395,r),ss(.030,.022,np.abs(z-.050))*(r<.19)));return c
part('hat',mesh=mv(HB,hatm()),paint=p_hat,inst=[(I4,'head')],w=1.,ao=False)
FP=[(.13,-.04,.06),(.34,.02,.34),(.34,.38,.46),(.20,.66,.20)];fc=bez(FP,10)@HB[:3,:3].T+HB[:3,3]
def feather():
    w=np.array([.012,.05,.085,.11,.12,.12,.11,.085,.05,.006]);V=[];Fc=[];T=np.gradient(fc,axis=0);T/=np.linalg.norm(T,axis=1)[:,None]
    for i in range(10):
        s=np.cross(T[i],(0,0,1.));s/=np.linalg.norm(s);u=np.cross(s,T[i]);V+=[fc[i]+s*w[i],fc[i]+u*.022,fc[i]-s*w[i],fc[i]-u*.012]
    for i in range(9):
        for k in range(4): a=i*4+k;b=i*4+(k+1)%4;Fc+=[(a,b+4,b),(a,a+4,b+4)]
    return np.array(V),np.array(Fc)
def p_fe(q,N,Nw,ao,cv):
    b=bez(fc,1) if 0 else np.array([np.interp(np.linspace(0,9,90),range(10),fc[:,i]) for i in range(3)]).T;d,i=cKDTree(b).query(q);t=i/89.;c=ramp(.25+.75*t+.10*np.sin((t*26+d*60)),'#1c5a8a','#28a8b8','#7af0dc','#f0ffe8');c=mix(c,'#fff6d8',ss(.014,.007,d));eye=np.hypot((t-.78)*.9,d);c=mix(c,'#33225a',ss(.075,.065,eye));return mix(c,'#ffc848',ss(.045,.036,eye))
def fw(V): t=np.linalg.norm(V[:,None]-fc[None],axis=2).argmin(1)/9.;a=ss(.05,.35,t);b_=ss(.45,.75,t);return {'head':1-a,'fe1':a*(1-b_),'fe2':a*b_}
part('feather',mesh=feather(),paint=p_fe,inst=[(I4,fw)],w=1.,ao=False,sharp=80)
# ---------------------------------------------------------------- limbs
SL=(.24,-.01,1.17);WL=(.42,-.24,.90);EL=tuple(reach(SL,WL,.21,.21,(1,.5,-.1)));SR=mx(SL);WR=(-.33,-.38,1.02);ER=tuple(reach(SR,WR,.21,.21,(-1,.3,-.7)))
limb2(C,'armL',SL,EL,WL,.066,ROSE,('arm1L',),('arm2L',),cuff=IVO);limb2(C,'armR',SR,ER,WR,.066,ROSE,('arm1R',),('arm2R',),cuff=IVO)
part('puff',mesh=mv(tr(*SL),ball(.115,9,6,(1,1,.9))),paint=lambda q,N,Nw,ao,cv:mix(lac(q,N,Nw,ao*0+1,cv,ROSE,seed=6),lac(q,N,Nw,ao*0+1,cv,IVO,seed=6),ss(.3,.5,np.abs((np.arctan2(q[:,1],q[:,0]-SL[0])*3)%1-.5)*2)),inst=[(I4,'arm1L'),(MIR,'arm1R')],w=.7,ao=False)
glove(C,'gloveL',frame(WL,np.array(WL)+(.0,-.5,-.25)),'handL');GR=frame(WR,np.array(WR)+(0,-1,0));glove(C,'gloveR',GR@np.diag([1.,-1,1,1]),'handR')
limb2(C,'leg',HIP,KN,AN,.07,IVO,('leg1L','leg1R'),('leg2L','leg2R'),cuff=IVO,seg=6,w=.4)
part('shoe',lambda p:smax(smin(ell(p,(.128,-.09,.07),(.085,.185,.075)),cone(p,(.125,.0,.08),(.125,.0,.14),.065,.06),.03),-p[:,2],.015),((.02,-.31,-.02),(.24,.13,.23)),.014,90,None,lambda q,N,Nw,ao,cv:mix(lac(q,N,Nw,np.maximum(ao,.4),cv,HEM,seed=8),gold(q,N,Nw,ao,cv),np.maximum(ss(.030,.022,q[:,2]),ss(.035,.028,np.hypot(q[:,0]-.128,q[:,1]+.19)))),[(I4,'footL'),(MIR,'footR')],.6)
# ---------------------------------------------------------------- hand crossbow (local +x forward out of the fist, +z up)
XB=GR@tr(.06,0,.085)@sc(1.15)
def stock(): return join([mv(rot('y',90),prism([(-.035,-.045),(.05,-.045),(.05,.045),(-.035,.045)],-.12,.40,.1)),mv(tr(-.07,0,-.10)@rot('y',14),prism([(-.03,-.028),(.035,-.028),(.035,.028),(-.03,.028)],-.07,.09,.1))])
part('stock',mesh=mv(XB,stock()),paint=lambda q,N,Nw,ao,cv:lac(q,N,Nw,ao*0+1,cv,NAVY,seed=9,base=.05),inst=[(I4,'handR')],w=.8,ao=False,sharp=40)
lim=bez([(.24,-.36,.01),(.40,-.30,.01),(.44,0,.01),(.40,.30,.01),(.24,.36,.01)],9)
part('limbs',mesh=mv(XB,join([tube(lim,np.array([.022,.034,.042,.048,.050,.048,.042,.034,.022]),6),mv(tr3(lim[0]),ball(.040,6,4)),mv(tr3(lim[8]),ball(.040,6,4)),tube([lim[0],(.02,0,.01),lim[8]],.011,3,False)])),paint=lambda q,N,Nw,ao,cv:gold(q,N,Nw,ao,cv,base=.15),inst=[(I4,'handR')],w=.8,ao=False)
part('bolt',mesh=mv(XB@tr(.02,0,.075)@rot('y',90),lathe([(.001,.0),(.036,.05),(.036,.34),(.062,.40),(.001,.62)],5)),inst=[(I4,'bolt')],mat='glass',ao=False,sharp=20)
SHARD=[(.20,-.10,.80,GLS[1]),(.235,-.02,.80,GLS[2]),(.225,.07,.80,GLS[3])]
for i,(x,y,z,g_) in enumerate(SHARD): part(f'sh{i}',mesh=mv(frame_z((x,y,z),(x*.9,y*.9,.5)),lathe([(.001,-.08),(.040,-.03),(.040,.09),(.001,.20)],5)),paint=(lambda g_:lambda q,N,Nw,ao,cv:ramp(.55+.4*Nw[:,2]-.25*Nw[:,0],*g_))(g_),inst=[(I4,'hips')],w=.6,ao=False,sharp=20)
# ================================================================ bones
b=C.bone;b('root',None,(0,0,0));b('hips','root',(0,0,.60));b('skirt','hips',(0,0,.86));b('chest','hips',(0,0,.92));b('head','chest',(0,-.01,1.30));b('fe1','head',fc[2]);b('fe2','fe1',fc[5]);add_key(C,(0,.17,1.08),(0,1,.18),s=1.05)
for s,S,E,W in(('L',SL,EL,WL),('R',SR,ER,WR)): b('arm1'+s,'chest',S);b('arm2'+s,'arm1'+s,E);b('hand'+s,'arm2'+s,W)
b('bolt','handR',(XB@np.array([.05,0,.075,1]))[:3])
for s,f in(('L',lambda v:tuple(v)),('R',mx)): b('leg1'+s,'hips',f(HIP));b('leg2'+s,'leg1'+s,f(KN));b('foot'+s,'leg2'+s,f(AN))
C.ik={'L':('leg1L','leg2L','footL',(.1,-1,0)),'R':('leg1R','leg2R','footR',(-.1,-1,0))}
C.aimref={k+s:'chest' for k in('arm1','arm2','hand') for s in 'LR'};C.dirs={'handR':(0,-1,0),'handL':(0,-.5,-.25)}
C.spr=[('skirt',(0,.0,.20),2.0,.22,16),('fe1',fc[5],2.6,.18,30),('fe2',fc[9],2.8,.16,36)]
L0=[np.array(x,float) for x in(np.array(EL)-SL,np.array(WL)-EL,(0,-.5,-.25))];R0=[np.array(x,float) for x in(np.array(ER)-SR,np.array(WR)-ER,(0,-1,0))]
def P_(t,r,chest,head,key,L,R,foot,bolt=1.): return {'hips':dict(t=t,r=r),'chest':chest,'head':head,'key':keyrot(C,key),'bolt':dict(s=max(bolt,.02)),'aim':{'arm1L':(L[0],0),'arm2L':(L[1],0),'handL':(L[2],0),'arm1R':(R[0],0),'arm2R':(R[1],0),'handR':(R[2],0)},'foot':foot}
Z0={'L':((0,0,0),0),'R':((0,0,0),0)};unit=lambda v:v/np.linalg.norm(v)
def idle(f,n=64):
    u=f/n;w=w_*u;i=int(np.floor(u*4))%4;h=[0,14,0,-18,0];fr=min((u*4-np.floor(u*4))/.22,1);e=1-(1-fr)**3+.2*np.sin(fr*PI);hz=h[i]+(h[i+1]-h[i])*e
    return P_((.012*s_(w),0,-.008+.010*s_(2*w)),(0,2*s_(w),0),(1.5*s_(2*w),0,3*s_(w)),(2*s_(2*w+.8),-4*s_(w),hz),360*tick(u,4),[L0[0]+(0,0,.03*s_(2*w)),L0[1],L0[2]],[R0[0],R0[1]+(0,0,.03*s_(2*w-.6)),R0[2]+(0,0,.06*s_(2*w-.8))],Z0)
def step(f,n,st,h,lean,sw,bob,stance,up):
    u=f/n;w=w_*u;a=gait(u,st,h,stance,16,10);b_=gait(u+.5,st,h,stance,16,10);r=s_(w+.9)
    return P_((-.025*r,0,bob*c_(2*w+2.2)+bob*.3),(lean,-4*r,6*c_(w)),(0,3*s_(w),-8*c_(w)),(-lean*.7+3*s_(2*w),4*s_(w),3*c_(w)),360*u,[L0[0]+(.03,sw*.5*c_(w),.0),L0[1]+(.0,sw*.35*c_(w),.05),L0[2]],[R0[0]+(0,-sw*.2*c_(w),up*.05),R0[1]+(.0,.05*up,up*.22+.03*c_(2*w)),R0[2]+(0,0,up*.9+.1*s_(2*w))],{'L':((0,a[0],a[1]),a[2]),'R':((0,b_[0],b_[1]),b_[2])})
walk=lambda f:step(f,28,.13,.10,2,.35,.025,.55,.0)
run=lambda f:step(f,16,.22,.17,9,.55,.05,.42,1.)
FIRE=30;N_=50
_h=pw((0,0,0,0,0,0,0,0),(8,0,.03,-.03,-2,-14,2,12),(24,0,.04,-.045,-3,-18,4,16),(FIRE,0,.04,-.045,-3,-18,4,16),(FIRE+2,0,.14,.0,-11,-30,-10,20),(36,0,.10,-.03,-6,-22,0,16),(44,0,.02,0,0,-4,0,4),(N_,0,0,0,0,0,0,0))
AIMR=[np.array((-.35,-.80,-.10)),np.array((.10,-1.,.06)),np.array((.0,-1,.02))];AIML=[np.array((.45,-.70,-.35)),np.array((-.55,-.80,.10)),np.array((-.7,-.7,.1))]
_k=pw((0,0),(8,1),(FIRE,1),(38,.8),(47,0),(N_,0));_u=pw((0,0),(FIRE,0),(FIRE+1.5,1),(35,.35),(42,0),(N_,0))
def attack(f):
    h=_h(f);k=float(_k(f)[0]);up=float(_u(f)[0]);wd=ss(10,26,np.float64(f))*(f<FIRE);cr=w_*f/7.;mixv=lambda a,b_:unit(a)*(1-k)+unit(b_)*k
    R=[mixv(R0[0],AIMR[0])+(0,.10*up,.25*up),mixv(R0[1],AIMR[1])+(0,.1*up,.55*up),mixv(R0[2],AIMR[2])+(0,0,.95*up)]
    L=[mixv(L0[0],AIML[0]),mixv(L0[1],AIML[1])+wd*np.array((.12*c_(cr),0,.22*s_(cr))),mixv(L0[2],AIML[2])]
    if f>=FIRE: L[1]=L[1]+np.array((.6,.2,.3))*up
    bolt=1. if f<FIRE else .02 if f<40 else float(ss(39,46,np.float64(f)))+.02
    return P_(tuple(h[:3]),(h[3],0,0),(0,0,h[4]),(h[5],0,h[6]),1080*float(ss(4,30,np.float64(f)))+360*float(ss(30,50,np.float64(f))),L,R,{'L':((0,-.07*k,0),0),'R':((0,.10*k,0),0)},min(bolt,1.)*(1+.10*wd*s_(f*2.)))
C.clips={'idle':(idle,64,True),'walking':(walk,28,True),'running':(run,16,True),'attack':(attack,N_,False)}
