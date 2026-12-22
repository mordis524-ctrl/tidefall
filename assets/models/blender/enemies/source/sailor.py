from rigx import *
C=Model('drowned_sailor',1.75);part=C.part
C.mat('eyes','#3df5dc',1.5);C.tone=(1.45,1.62,1.62)
# ---------------------------------------------------------------- frames
HC=np.array((0,-.03,1.43));HR=.47;TILT=-17                 # helmet, tipped back so the overhead camera sees the face
HEAD=tr3(HC)@rot('x',TILT)                                  # helmet space: front = -y
HIP=(.17,.0,.50);KN=(.215,-.05,.33);AN=(.23,.02,.17)
SH=(.37,-.02,1.00);EL=(.58,.00,.80);WR=(.62,-.20,.70)
SHR=mx(SH);ELR=(-.60,.02,.82);WRR=(-.66,-.22,.80)
# ---------------------------------------------------------------- body: round striped belly
SHIRT=('#4a2450','#a8707c','#e8c2a0','#fff0cc');NAVY=('#141036','#232a6e','#3a55a8','#7fa0dc')
def stripes(L,t,w=.5): s=ss(.40,.46,np.abs((t%1)-.5)*2*w/.5);return ramp(L,*SHIRT)*(1-s)[:,None]+ramp(L-.02,*NAVY)*s[:,None]
def f_body(p):
    d=ell(p,(0,.0,.77),(.43,.40,.37));d=smin(d,ell(p,(0,.02,1.02),(.36,.31,.20)),.14);return smin(d,ell(p,(0,.02,.52),(.31,.28,.16)),.10)
def p_body(q,N,Nw,ao,cv):
    L,_=light(Nw,ao,cv,q,2,up=.30);z=q[:,2]+.035*q[:,1]+.012*(noise(q,.12)-.5);c=stripes(L+.06,z/.165+.1)
    pant=ramp(L+.02,'#1c0f2e','#4a2a4e','#8a5560','#c99078');c=np.where((z<.555)[:,None],pant,c)
    a=np.arctan2(q[:,0],-q[:,1]);b=ss(.055,.047,np.abs(z-.575));c=c*(1-b)[:,None]+ramp(L+.0+.18*ss(.03,.0,np.abs(z-.590)),'#2a0f22','#6a2c2a','#b0592f','#e39a52')*b[:,None]
    # a patch sewn on the belly
    u=(a-.42)/.21;v=(q[:,2]-.80)/.085;m=np.maximum(np.abs(u+.15*v),np.abs(v-.1*u));pc=ramp(L+.05,'#5a1030','#b02a3a','#ee6240','#ffa568');c=c*(1-ss(1.,.93,m))[:,None]+pc*ss(1.,.93,m)[:,None]
    st=ss(.10,.05,np.abs(m-1.02))*ss(.35,.5,np.abs(((u+v)*3.1)%1-.5)*2);return mix(c,'#ffe7b0',st*(q[:,1]<0))
part('body',f_body,((-.5,-.5,.3),(.5,.5,1.3)),.024,440,None,p_body,[(I4,segw([('hips',(0,0,.45),(0,0,.52)),('chest',(0,0,.72),(0,0,1.2),.06)],3))],1.05)
# buckle
part('buckle',mesh=mv(frame_z((0,-.395,.575),(0,-1,-.05)),prism([(-.085,-.07),(.085,-.07),(.085,.07),(-.085,.07)],-.02,.05,.16)),paint=lambda q,N,Nw,ao,cv:mix(brass(q,N,Nw,ao,cv,base=.2,verd=1),'#4a1c2c',ss(.052,.046,np.abs(q[:,0]))*ss(.042,.036,np.abs(q[:,2]-.575))*(q[:,1]<-.43)),inst=[(I4,'hips')],w=1.,sharp=40,ao=False)
# ---------------------------------------------------------------- legs and lead boots
def f_leg(p): return smin(cone(p,HIP,KN,.165,.145),cone(p,KN,(AN[0],AN[1],.20),.145,.135),.05)
def p_leg(q,N,Nw,ao,cv):
    L,_=light(Nw,ao,cv,q,3);c=ramp(L+.04,'#1c0f2e','#4a2a4e','#8a5560','#c99078');return mix(c,ramp(L+.1,'#3a2140','#a8707c','#f0cda8'),ss(.03,.02,np.abs(q[:,2]-.215))*.9)
part('leg',f_leg,((-.03,-.28,.02),(.45,.25,.70)),.02,120,None,p_leg,[(I4,segw([('leg1L',HIP,KN),('leg2L',KN,AN)],4)),(MIR,segw([('leg1R',mx(HIP),mx(KN)),('leg2R',mx(KN),mx(AN))],4))],.7)
def f_boot(p):
    d=smin(ell(p,(.235,-.09,.105),(.155,.235,.125)),cone(p,(.23,.03,.10),(.23,.03,.24),.135,.135),.06);return smax(d,-(p[:,2]-.0),.03)
def p_boot(q,N,Nw,ao,cv):
    L,_=light(Nw,ao,cv,q,4);c=ramp(L+.0,'#1a1238','#3d3a6a','#7a7a9e','#c8bcc0');sole=ss(.05,.04,q[:,2]);c=mix(c,brass(q,N,Nw,ao,cv,base=.06,verd=.7),np.maximum(sole,ss(-.22,-.24,q[:,1])*ss(.13,.12,q[:,2])))
    return c
part('boot',f_boot,((.04,-.36,-.03),(.43,.2,.42)),.018,150,None,p_boot,[(I4,'footL'),(MIR,'footR')],.85)
# ---------------------------------------------------------------- arms: striped sleeves, drowned teal mitts
SKN=('#0f2a4a','#136a78','#2fae9c','#8fe6bc','#e4ffd8')
def arm(S,E,W,nm):
    S,E,W=[np.array(v,float) for v in(S,E,W)];W2=W+(E-W)*.1
    f=lambda p:smin(cone(p,S,E,.145,.125),cone(p,E,W2,.125,.135),.05)
    def pa(q,N,Nw,ao,cv):
        L,_=light(Nw,np.maximum(ao,.25),cv,q,5);t=np.where(ln(q-S)<ln(q-W),((q-S)@((E-S)/np.linalg.norm(E-S))),np.linalg.norm(E-S)+((q-E)@((W-E)/np.linalg.norm(W-E))));return stripes(L+.06,t/.15+.2)
    lo=np.minimum(np.minimum(S,E),W)-.2;hi=np.maximum(np.maximum(S,E),W)+.2
    part('arm'+nm,f,(tuple(lo),tuple(hi)),.02,130,None,pa,[(I4,segw([('arm1'+nm,S,E),('arm2'+nm,E,W)],4))],.8)
arm(SH,EL,WR,'L');arm(SHR,ELR,WRR,'R')
# hand: origin at the wrist, fingers along +x, thumb up +z
def f_mitt(p,open_=0): 
    d=ell(p,(.10,0,0),(.135,.115,.13));d=smin(d,cone(p,(.06,-.05,.06),(.15,-.10,.13),.05,.042),.04)
    for k in(-1,0,1): d=smin(d,cone(p,(.15,.0,k*.075),(.215,-.055,k*.075),.05,.045),.03)
    return d
def p_mitt(q,N,Nw,ao,cv): return skin(q,N,Nw,np.maximum(ao,.35),cv,SKN,base=.02,seed=6,spots=1.)
HL=frame(WR,np.array(WR)+(.02,-.6,-.35))@sc(1.02);HRR=frame(WRR,np.array(WRR)+(.05,-1,.0))@sc(1.06)
part('mitt',f_mitt,((-.08,-.22,-.2),(.32,.18,.24)),.016,170,None,p_mitt,[(HL,'handL'),(HRR@np.diag([1.,-1,1,1]),'handR')],.85)
# ---------------------------------------------------------------- collar plate + kerchief
def p_col(q,N,Nw,ao,cv):
    c=brass(q,N,Nw,ao,cv,base=.02,verd=.58,seed=8);a=np.arctan2(q[:,0],-q[:,1]);rh=np.hypot(q[:,0],q[:,1]);u=(a/(2*PI)*10)%1;d=np.hypot((u-.5)*2*PI/10*rh,(rh-.375)*1.0);c=mix(c,'#5a1f33',ss(.040,.034,d));return mix(c,'#fff0b0',ss(.028,.02,d))
part('collar',mesh=lathe([(.30,1.02),(.405,1.035),(.435,1.075),(.415,1.115),(.33,1.145),(.31,1.20)],16),paint=p_col,inst=[(tr(0,-.01,-.02),'chest')],w=.9)
# ---------------------------------------------------------------- helmet (helmet space)
def p_helm(q,N,Nw,ao,cv):
    z=q[:,2];a=np.arctan2(q[:,0],-q[:,1]);L,r=light(Nw,np.maximum(ao,.35),cv,q,9,up=.24)
    c=ramp(L+.05+(fbm(q,.2,2)-.5)*.14,'#2e0f30','#7c3130','#c8702c','#f0ab48','#ffe39a')
    seam=np.minimum(np.abs(z-.0),np.abs(z-.33));top=np.abs(a);sv=np.minimum(np.abs(q[:,0]),np.abs(q[:,1]))
    s=np.minimum(np.where(np.abs(z)<.40,np.abs(z+.02),9),np.where(z>.0,sv,9));c=mix(c,'#6b2432',ss(.016,.007,s)*.85);c=mix(c,'#fff2b4',ss(.012,.0,np.abs(s-.026))*.55)
    # rivets along the seams
    u=(a/(2*PI)*22)%1;d=np.hypot((u-.5)*2*PI/22*np.hypot(q[:,0],q[:,1]),z+.075);c=mix(c,'#6b2432',ss(.026,.02,d));c=mix(c,'#fff2b4',ss(.017,.011,d))
    v=ss(.63,.70,fbm(q,.13,5)+.12*ss(.1,-.35,z));c=mix(c,ramp(L+.06,'#0f4a5a','#1f9a8a','#7fe0b0'),v*.85)      # green sea wear, thicker low down
    return c
_h=ball(HR,18,10);_h[0][:,1]=np.maximum(_h[0][:,1],-.395)
part('helm',mesh=_h,paint=p_helm,inst=[(HEAD,'head')],w=1.35)
FR=frame_z((0,-.385,.045),(0,-1,.12))                      # front porthole, +z out
part('rim',mesh=mv(FR,ring(.282,.046,16,6,1.2)),paint=lambda *a:brass(*a,base=.16,verd=.66,seed=11),inst=[(HEAD,'head')],w=.9,ao=False)
def p_glass(q,N,Nw,ao,cv):
    x,z=q[:,0],q[:,2]-.045;rh=np.hypot(x,z);c=ramp(.12+.75*ss(-.28,.28,z*.7-x*.4)+.05*(noise(q,.1)-.5),'#0a0c30','#0d2f5a','#12617c','#1c93a0')
    c=mix(c,'#0a0c30',ss(.17,.28,rh)*.5)
    k=np.abs((x+z*.55)-.20);c=mix(c,'#c8fff2',ss(.020,.012,k)*ss(.02,.05,z)*ss(.245,.23,rh)*.35)          # shine
    ck=np.minimum(np.abs(x+.10+.5*(z-.12)+.03*np.sin(z*60)),np.where(x<-.08,np.abs(z-.10-.35*(x+.1)),9));return mix(c,'#9fe8e0',ss(.008,.004,ck)*ss(-.03,.03,z)*(x<-.0)*.75)
part('glass',mesh=mv(FR,disc(.268,.028,16,.055)),paint=p_glass,inst=[(HEAD,'head')],w=1.,ao=False)
# glowing eyes: rounded, cut by a grumpy brow
def eyem(s):
    pts=[];n=12
    for i in range(n):
        a=2*PI*i/n;x=.098*np.cos(a);y=.125*np.sin(a);y=min(y,.062+x*s*.55);pts.append((x+s*.122,y-.012))
    return mv(FR@tr(0,0,.088),(lambda m:(m[0]-(0,0,0),m[1]))(prism(pts,-.03,.012)))
part('eyes',mesh=join([eyem(1),eyem(-1)]),inst=[(HEAD,'head')],mat='eyes',ao=False)
for s in(1,-1):
    pass
SD=frame_z((.445,.02,.04),(1,-.05,.05))
part('side',mesh=join([mv(SD,ring(.135,.04,12,5,1.2)),]),paint=lambda *a:brass(*a,base=.12,verd=.60,seed=12),inst=[(HEAD,'head'),(HEAD@MIR,'head')],w=.7,ao=False)
part('sideglass',mesh=mv(SD,disc(.125,.02,10,.03)),paint=lambda q,N,Nw,ao,cv:ramp(.2+.6*ss(-.1,.15,q[:,2]),'#0a0c30','#0d2f5a','#178a9a'),inst=[(HEAD,'head'),(HEAD@MIR,'head')],w=.6,ao=False)
# valve wheel on top
VT=HEAD@rot('x',10)
part('valve',mesh=join([lathe([(.001,.44),(.15,.44),(.155,.49),(.075,.50),(.07,.555),(.001,.56)],10),mv(tr(0,0,.565),ring(.105,.028,10,5)),mv(tr(0,0,.565),prism([(-.1,-.022),(.1,-.022),(.1,.022),(-.1,.022)],-.02,.02)),mv(tr(0,0,.565)@rot('z',90),prism([(-.1,-.022),(.1,-.022),(.1,.022),(-.1,.022)],-.02,.02))]),
  paint=lambda q,N,Nw,ao,cv:np.where((q[:,2]>.53)[:,None],ramp(light(Nw,ao*0+1,cv,q,1)[0]+.0,'#5a1030','#b02a3a','#f0603c','#ffa860'),brass(q,N,Nw,ao,cv,base=.12,verd=.6)),inst=[(VT,'head')],w=.8,ao=False)
# snapped air hose: springs out of the back like a ponytail
HP=[(HEAD@np.array([.10,.38,.24,1]))[:3],(HEAD@np.array([.16,.62,.44,1]))[:3],(.24,.92,1.62),(.30,.98,1.18)]
hc=bez(HP,15)
def hosew(V):
    d=np.linalg.norm(V[:,None]-hc[None],axis=2);t=d.argmin(1)/14.;a=ss(.10,.30,t);b=ss(.42,.62,t);c=ss(.72,.90,t);return {'head':1-a,'hose1':a*(1-b),'hose2':b*(1-c),'hose3':b*c}
def p_hose(q,N,Nw,ao,cv):
    d,i=cKDTree(bez(HP,240)).query(q);t=i/239.;L,_=light(Nw,ao*0+1,cv,q,14);k=np.abs((t*13)%1-.5)*2;c=ramp(L+.02+.22*(k-.5),'#3d0b33','#8c1c3c','#dc4438','#ff8a50','#ffc890');return mix(c,brass(q,N,Nw,ao,cv,base=.2,verd=1),ss(.07,.05,t))
_r=np.full(15,.062);_r[0]=.09;_r[1]=.085;_r[2:14:2]=.070;_r[-1]=.086
part('hose',mesh=tube(hc,_r,7),paint=p_hose,inst=[(I4,hosew)],w=.75,ao=False)
# barnacles
def barn(seg=7):
    return lathe([(1.,-.15),(.85,.25),(.60,.72),(.45,.80),(.30,.62),(.001,.30)],seg)
def p_barn(q,N,Nw,ao,cv):
    rh=np.hypot(q[:,0],q[:,1]);z=q[:,2];c=ramp(.40+.5*z+.12*np.sin(np.arctan2(q[:,0],q[:,1])*7),'#4a2f63','#9a7f9d','#e3cdbd','#fff0d8');return mix(c,'#3b1440',ss(.42,.32,rh)*ss(.2,.4,z))
def on(v,s,off=-.01): v=np.array(v,float);v/=np.linalg.norm(v);return HEAD@frame_z(v*(HR+off),v,s=s)
part('barn',mesh=barn(),paint=p_barn,inst=[(on(v,s),'head') for v,s in(((-.62,-.05,.62),.105),((-.74,.22,.46),.08),((-.45,.22,.80),.07),((.60,.62,.10),.09))],w=.18,ao=False)
# ---------------------------------------------------------------- rusty cutlass: origin at the grip, blade along +z, edge toward -y
def blade():
    z=np.array([.10,.25,.42,.60,.78,.93,1.06]);sp=np.array([.075,.085,.085,.065,.03,-.03,-.13]);w=np.array([.17,.185,.20,.225,.24,.19,.012]);V=[];Fc=[]
    nick=np.array([0,0,.035,0,.03,0,0])
    for i in range(len(z)):
        b=sp[i];e=sp[i]-w[i]+nick[i];m=b-.35*w[i];th=.040 if i<6 else .008
        V+=[(0,b,z[i]),(th,m,z[i]),(0,e,z[i]-.0),(-th,m,z[i])]
    n=len(z)
    for i in range(n-1):
        for k in range(4): a=i*4+k;b=i*4+(k+1)%4;Fc+=[(a,b+4,b),(a,a+4,b+4)]
    Fc+=[(0,1,2),(0,2,3)];return np.array(V),np.array(Fc)
def p_blade(q,N,Nw,ao,cv):
    y,z=q[:,1],q[:,2];zz=np.array([.10,.25,.42,.60,.78,.93,1.06]);b=np.interp(z,zz,[.075,.085,.085,.065,.03,-.03,-.13]);w=np.interp(z,zz,[.17,.185,.20,.225,.24,.19,.012]);t=(b-y)/w
    c=ramp(.30+.45*(np.abs(q[:,0])*0+ss(.3,.4,t))+.18*(z-.5)+.10*(fbm(q*A(1,1,.4),.12)-.5),'#2a1f4e','#5a6a96','#9fc0cc','#f0f4e0');c=mix(c,'#fff8dc',ss(.80,.88,t)*.8)
    r=ss(.52,.60,fbm(q,.16,3)+.16*ss(.45,.1,z)+.10*ss(.25,.0,t));c=mix(c,ramp(.35+.6*fbm(q,.08,8),'#4a1c2a','#8a4030','#d07c40'),r*.88);return c
part('blade',mesh=blade(),paint=p_blade,inst=[],w=.95,sharp=35,ao=False)
part('guard',mesh=join([lathe([(.001,.05),(.075,.06),(.135,.085),(.13,.115),(.001,.12)],9),lathe([(.045,-.16),(.045,.07)],7),lathe([(.001,-.24),(.055,-.215),(.07,-.18),(.04,-.15)],8),tube([(0,-.11,.09),(0,-.17,.0),(0,-.15,-.12),(0,-.03,-.20)],(.03,.034,.034,.03),5)]),
  paint=lambda q,N,Nw,ao,cv:np.where(((q[:,2]>-.15)&(q[:,2]<.05)&(np.hypot(q[:,0],q[:,1])<.055))[:,None],ramp(.45+.3*np.sin(q[:,2]*90),'#3a1734','#8a3f3a','#dc8a3c'),brass(q,N,Nw,ao,cv,base=.14,verd=.66,seed=15)),inst=[],w=.7,ao=False)
SW=HRR@tr(.12,-.01,0)@rot('x',0)                             # in the right fist: blade up along hand +z, edge forward (+x of the hand)
SW=SW@rot('z',90)@sc(1.02)
for k in('blade','guard'): C.P[k]['inst']=[(SW,'handR')]
# ================================================================ bones
b=C.bone
b('root',None,(0,0,0));b('hips','root',(0,0,.50));b('chest','hips',(0,0,.62));b('head','chest',(0,.02,1.14))
b('hose1','head',hc[3]);b('hose2','hose1',hc[7]);b('hose3','hose2',hc[11])
for s,S,E,W in(('L',SH,EL,WR),('R',SHR,ELR,WRR)): b('arm1'+s,'chest',S);b('arm2'+s,'arm1'+s,E);b('hand'+s,'arm2'+s,W)
for s,f in(('L',lambda v:v),('R',mx)): b('leg1'+s,'hips',f(HIP));b('leg2'+s,'leg1'+s,f(KN));b('foot'+s,'leg2'+s,f(AN))
C.ik={'L':('leg1L','leg2L','footL',(.5,-1,0)),'R':('leg1R','leg2R','footR',(-.5,-1,0))}
C.spr=[('hose1',hc[7],2.4,.20,40),('hose2',hc[11],2.0,.17,45),('hose3',hc[14],2.3,.17,45)]
C.aimref={k+s:'chest' for k in('arm1','arm2','hand') for s in 'LR'}
C.dirs={'handL':(HL[:3,0]),'handR':SW[:3,2]/np.linalg.norm(SW[:3,2])}       # the right hand is aimed by its blade
dL=[np.array(EL)-SH,np.array(WR)-EL,HL[:3,0]];dR=[np.array(ELR)-SHR,np.array(WRR)-ELR,C.dirs['handR']]
s_=np.sin;c_=np.cos;w_=2*PI
bump=lambda t,a,b:np.where((t>a)&(t<b),np.sin(PI*np.clip((t-a)/(b-a),0,1))**2,0.)
def armR(a,f,h,t=0): return {'arm1R':(a,0),'arm2R':(f,0),'handR':(h,t)}
def armL(a,f,h=None): return {'arm1L':(a,0),'arm2L':(f,0),'handL':(f if h is None else h,0)}
def idle(f,n=60):
    u=f/n;w=w_*u;b=s_(2*w-.5)
    return {'hips':dict(t=(.025*s_(w),0,-.012+.012*s_(2*w)),r=(0,2.5*s_(w),0)),'chest':(2*b,1.5*s_(w+.5),2*s_(w)),'head':(3*s_(2*w-1.2),-3*s_(w-.4),9*s_(w)),
      'aim':{**armR((-.62,.05,-.70+.05*b),(-.25,-.9,.20+.07*b),(-.10-.05*s_(w),-.45,.92),0),**armL((.70,.05,-.72+.05*b),(.15,-.75,-.45+.08*b))},'foot':{'L':((0,0,0),0),'R':((0,0,0),0)}}
def gait(u,st,sw,h,stance=.55):   # one foot over a cycle: y offset, lift, toe angle
    a=u%1
    if a<stance: k=a/stance;return -st+2*st*k*1.0,0.,12*ss(.75,1,k)*1.0-10*ss(.15,0,k)*0
    k=(a-stance)/(1-stance);e=k*k*(3-2*k);return st-2*st*e,h*np.sin(PI*k)**.85,28*np.sin(PI*min(k*1.3,1))-22*np.sin(PI*max(0,(k-.45)/.55))
def walk(f,n=30):
    u=f/n;w=w_*u;yl,zl,tl=gait(u,.15,0,.13);yr,zr,tr_=gait(u+.5,.15,0,.13);r=s_(w+.9)
    return {'hips':dict(t=(-.055*r,0,.02+.028*c_(2*w+2.2)),r=(3,-8.5*r,6*c_(w))),'chest':(4,5*s_(w+.5),-9*c_(w)),'head':(2+3*s_(2*w),8*s_(w+.2),3*c_(w)),
      'aim':{**armR((-.62,-.10*c_(w),-.72),(-.28,-.85+.15*c_(w),.15),(-.18,-.5,.85),0),**armL((.72,.35*c_(w),-.70),(.20,-.62+.4*c_(w),-.40))},'foot':{'L':((0,yl,zl),tl),'R':((0,yr,zr),tr_)}}
def run(f,n=16):
    u=f/n;w=w_*u;yl,zl,tl=gait(u,.27,0,.24,.42);yr,zr,tr_=gait(u+.5,.27,0,.24,.42);r=s_(w+1.0)
    return {'hips':dict(t=(-.05*r,-.02,.035+.055*c_(2*w+1.9)),r=(13,-9*r,9*c_(w))),'chest':(7,5*s_(w+.6),-15*c_(w)),'head':(-9+4*s_(2*w+.6),8*s_(w+.2),4*c_(w)),
      'aim':{**armR((-.75,.10,.50+.12*s_(2*w)),(-.10,-.15,1),(.05+.12*s_(w),.25+.16*s_(2*w+.5),1),0),**armL((.80,.45*c_(w)-.1,-.30),(.45,-.55+.45*c_(w),.35))},'foot':{'L':((0,yl,zl),tl),'R':((0,yr,zr),tr_)}}
HIT=11
_b=pw((0,0,0,0, 0,0,0, 0,0,0, 0,0,0),(5,.02,.05,-.03, -10,3,-20, -6,0,-14, 4,0,18),(8,.02,.07,.03, -15,4,-26, -9,0,-18, 6,0,24),(HIT,-.02,-.17,-.07, 14,-4,20, 8,0,20, -8,0,-22),(14,-.02,-.18,-.08, 16,-4,24, 9,0,24, -8,0,-26),(19,0,-.08,-.03, 8,-1,10, 5,0,10, 0,0,-10),(26,0,0,0, 0,0,0, 0,0,0, 0,0,0),(28,0,0,0, 0,0,0, 0,0,0, 0,0,0))
_a=pw((0,-.62,.05,-.70, -.25,-.9,.20, -.10,-.45,.92),(5,-.85,.30,.30, -.30,.15,.95, -.30,.75,.65),(8,-.80,.30,.55, -.10,.30,1, .05,.95,.35),(10,-.55,-.50,.45, .10,-.80,.60, .05,-.75,.75),(HIT,-.30,-.85,-.15, .30,-.90,-.25, .20,-.95,-.28),(14,.0,-.85,-.45, .50,-.75,-.45, .75,-.55,-.50),(19,-.40,-.40,-.65, .10,-.90,-.10, .30,-.80,.30),(26,-.62,.05,-.70, -.25,-.9,.20, -.10,-.45,.92),(28,-.62,.05,-.70, -.25,-.9,.20, -.10,-.45,.92))
_f=pw((0,0,0,0,0),(5,-.0,0,.0,0),(8,-.10,.16,.0,0),(HIT,-.30,0,.02,.0),(16,-.30,0,.02,0),(21,-.12,.07,0,0),(25,0,0,0,0),(28,0,0,0,0))
def attack(f):
    b=_b(f);a=_a(f);g=_f(f);k=ss(3,9,np.float64(f))*(1-ss(18,26,np.float64(f)))
    return {'hips':dict(t=tuple(b[:3]),r=tuple(b[3:6])),'chest':tuple(b[6:9]),'head':tuple(b[9:12]),'aim':{**armR(a[:3],a[3:6],a[6:9]),**armL((.70,.05+.5*k,-.72+.45*k),(.35,-.75+.9*k,-.45+.5*k))},'foot':{'L':((0,g[0],g[1]),-12*bump(f,6,11)),'R':((0,.02*k,0),18*bump(f,9,20))}}
C.clips={'idle':(idle,60,True),'walking':(walk,30,True),'running':(run,16,True),'attack':(attack,28,False)}
