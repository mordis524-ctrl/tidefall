from rigx import *
C=Model('rattling_skeleton',1.8);part=C.part;C.tone=(1.42,1.52,1.48)
C.mat('ghost','#8dff3a',1.5)
BONE=('#3a1440','#8a5a72','#d8b096','#f4dcb0','#fff6dc');VIO=('#1e0a3c','#4a1c78','#8038b0','#c070d8','#f0b8f0')
def bone(q,N,Nw,ao,cv,seed=1,base=0.,aomin=.2): return skin(q,N,Nw,np.maximum(ao,aomin),cv,BONE,base=.04+base,seed=seed,mot=.10,ms=.16)
def dog(a,b,r,seg=8,k=1.35):   # a cartoon bone from a to b
    a=np.array(a,float);b=np.array(b,float);l=np.linalg.norm(b-a);e=r*k/l;return mv(frame_z(a,b-a),lathe([(p*r,t*l) for p,t in((.05,-e*1.0),(k*.8,-e*.65),(k,0),(k*.75,e*.75),(.82,e*1.5),(.78,.5),(.82,1-e*1.5),(k*.75,1-e*.75),(k,1),(k*.8,1+e*.65),(.05,1+e*1.0))],seg))
pb=lambda sd:lambda q,N,Nw,ao,cv:bone(q,N,Nw,ao*0+.95,cv,seed=sd)
# ---------------------------------------------------------------- the skull: big, round, a bit loose
HP=np.array((0,-.02,1.17));HM=tr3(HP)@rot('x',-13)@tr3(-HP)
def f_sk(p):
    x=np.abs(p[:,0]);q=np.stack([x,p[:,1],p[:,2]],1);d=ell(p,(0,.0,1.56),(.345,.355,.315));d=smin(d,ell(p,(0,-.215,1.365),(.215,.155,.115)),.10);d=smin(d,ell(q,(.20,-.215,1.415),(.09,.085,.055)),.05)
    d=smax(d,-ell(q,(.135,-.345,1.525),(.103,.13,.108)),.03);d=smax(d,-smin(cone(q,(.022,-.42,1.405),(.0,-.42,1.445),.022,.012),sphere(p,(0,-9,0),.1),.01),.015);return d
def p_sk(q,N,Nw,ao,cv):
    x=np.abs(q[:,0]);c=bone(q,N,Nw,ao,cv,2,aomin=.3);q2=np.stack([x,q[:,1],q[:,2]],1);soc=ln((q2-A(.135,-.31,1.525))/A(.112,.135,.117));c=mix(c,'#2a0c3a',ss(1.02,.86,soc)*(q[:,1]<-.12));c=mix(c,'#2a0c3a',ss(.036,.022,ln((q-A(0,-.35,1.418))*A(1,.25,.8)))*(q[:,1]<-.25))
    f=(q[:,1]<-.2);t=np.abs((q[:,0]/.062+.5)%1-.5)*2;tz=q[:,2];c=mix(c,'#5a2850',ss(.93,.99,t*0+np.where(tz<1.345,1-np.minimum((q[:,0]/.062)%1,1-(q[:,0]/.062)%1)*2,0))*f*ss(1.345,1.335,tz)*.9);c=mix(c,'#5a2850',ss(.010,.004,np.abs(tz-1.350+.35*x*x))*f*(x<.19)*.8)
    # one crack with a stitched patch of tape: two strokes, no more
    ck=np.abs(q[:,0]-.15-.05*np.sin(q[:,2]*38)-.10*(q[:,2]-1.7));c=mix(c,'#4a1c48',ss(.011,.004,ck)*ss(1.66,1.70,q[:,2])*(q[:,1]<.12));return c
part('skull',f_sk,((-.44,-.50,1.16),(.44,.44,1.96)),.02,560,None,p_sk,[(HM,'head')],1.35)
part('ghost',mesh=join([mv(frame_z((s*.132,-.262,1.522),(s*.10,-1,.12)),lathe([(.062,-.02),(.058,.015),(.030,.035),(.001,.040)],9)) for s in(1,-1)]),inst=[(HM,'head')],mat='ghost',ao=False)
def f_jaw(p):
    x=np.abs(p[:,0]);q=np.stack([x,p[:,1],p[:,2]],1);d=horn(q,[(.195,-.06,1.37),(.20,-.20,1.255),(.13,-.375,1.235),(.0,-.395,1.24)],.045,.052,6,.03);return smin(d,ell(p,(0,-.36,1.215),(.085,.06,.045)),.03)
def p_jaw(q,N,Nw,ao,cv):
    c=bone(q,N,Nw,ao*0+.85,cv,3);e=np.minimum((q[:,0]/.062)%1,1-(q[:,0]/.062)%1)*.062;m=(q[:,2]>1.262)*(q[:,1]<-.2);return mix(c,'#5a2850',np.maximum(ss(.008,.003,e)*m,ss(.008,.003,np.abs(q[:,2]-1.262))*(q[:,1]<-.24)*.8))
part('jaw',f_jaw,((-.30,-.50,1.12),(.30,.04,1.45)),.016,150,None,p_jaw,[(HM,'jaw')],.9,ao=False)
# ---------------------------------------------------------------- spine, ribs, hips
part('spine',mesh=join([mv(tr(0,.055-.03*np.sin((z-.6)/.6*PI),z),lathe([(.03,-.05),(.066,-.02),(.066,.025),(.03,.052)],7)) for z in(.66,.76,.86,.96,1.06,1.15)]),paint=pb(4),inst=[(I4,segw([('hips',(0,.05,.60),(0,.05,.68)),('chest',(0,.03,.85),(0,.0,1.2))],4))],w=.55,ao=False)
def ribs():
    m=[]
    for z,R,dp in((1.07,.205,.0),(.955,.225,.02),(.845,.185,.035)):
        n=13;pts=[(R*np.sin(a),.02-R*.86*np.cos(a),z-.055*np.cos(a)-dp*0+.0) for a in np.linspace(.32,2*PI-.32,n)];m.append(tube(pts,np.r_[.034,np.full(n-2,.038),.034],5,True))
    m.append(tube([(0,-.165,1.05),(0,-.185,.95),(0,-.155,.82)],np.array([.045,.05,.03]),6));m.append(tube([(-.30,-.0,1.115),(-.14,-.10,1.13),(.14,-.10,1.13),(.30,-.0,1.115)],.036,5));return join(m)
part('ribs',mesh=ribs(),paint=pb(5),inst=[(I4,'chest')],w=.75,ao=False)
part('stub',mesh=mv(tr(.315,.0,1.10),ball(.075,8,5)),paint=lambda q,N,Nw,ao,cv:mix(bone(q,N,Nw,ao*0+.9,cv,6),'#4a1c48',ss(.045,.03,np.hypot(q[:,1],q[:,2]-1.10))*(q[:,0]>.33)),inst=[(I4,'chest')],w=.5,ao=False)
def f_pel(p):
    x=np.abs(p[:,0]);q=np.stack([x,p[:,1],p[:,2]],1);d=ell(q,(.10,.02,.60),(.13,.10,.085));d=smin(d,cone(q,(.0,.03,.56),(.05,.0,.50),.06,.05),.05);return d
part('pelvis',f_pel,((-.28,-.14,.40),(.28,.18,.72)),.02,120,None,lambda q,N,Nw,ao,cv:bone(q,N,Nw,ao,cv,7),[(I4,'hips')],.7)
# a violet sash with a swinging tail
def flap(x,y,w,l,d):
    V=[];rows=5
    for i in range(rows): 
        z=.625-l*i/(rows-1);yy=y*(1+.25*i/(rows-1));ww=w*(1+.25*i/(rows-1))
        V+=[(x-ww,yy,z),(x,yy-.03*d,z),(x+ww,yy,z+.02*i),(x,yy+.015*d,z)]
    Fc=[]
    for i in range(rows-1):
        for k in range(4): a=i*4+k;b=i*4+(k+1)%4;Fc+=[(a,b+4,b),(a,a+4,b+4)] if d>0 else [(a,b,b+4),(a,b+4,a+4)]
    return np.array(V),np.array(Fc)
def p_sash(q,N,Nw,ao,cv): L,_=light(Nw,ao*0+.9,cv,q,8);z=q[:,2];c=ramp(L+.04+.12*(noise(q*A(3,3,1),.09)-.5),*VIO);return mix(c,'#ffd070',ss(.022,.014,np.abs(z-.36-.03*np.cos(q[:,0]*70))))
part('belt',mesh=mv(tr(0,.02,.625)@np.diag([1.30,.98,1,1]),ring(.150,.030,14,5,1.7)),paint=p_sash,inst=[(I4,'hips')],w=.6,ao=False)
part('flapf',mesh=flap(.03,-.155,.085,.34,1),paint=p_sash,inst=[(I4,lambda V:{'hips':ss(.54,.62,V[:,2]),'sashf':1-ss(.54,.62,V[:,2])})],w=.7,ao=False,sharp=80)
part('flapb',mesh=flap(-.02,.175,.10,.36,-1),paint=p_sash,inst=[(I4,lambda V:{'hips':ss(.54,.62,V[:,2]),'sashb':1-ss(.54,.62,V[:,2])})],w=.7,ao=False,sharp=80)
# ---------------------------------------------------------------- legs
HIP=(.135,.01,.55);KN=(.165,-.06,.33);AN=(.165,.03,.10)
part('thigh',mesh=dog(HIP,KN,.052),paint=pb(9),inst=[(I4,'leg1L'),(MIR,'leg1R')],w=.6,ao=False);part('shin',mesh=dog(KN,AN,.046),paint=pb(10),inst=[(I4,'leg2L'),(MIR,'leg2R')],w=.6,ao=False)
def f_ft(p):
    d=smin(sphere(p,(.165,.045,.065),.066),cone(p,(.165,.0,.065),(.17,-.12,.055),.055,.050),.03)
    for k in(-1,0,1): d=smin(d,cone(p,(.17+k*.045,-.12,.05),(.17+k*.075,-.225+.02*abs(k),.042),.036,.040),.018)
    return smax(d,-p[:,2],.012)
part('foot',f_ft,((.03,-.30,-.02),(.32,.14,.17)),.014,130,None,lambda q,N,Nw,ao,cv:bone(q,N,Nw,ao,cv,11,aomin=.4),[(I4,'footL'),(MIR,'footR')],.7)
# ---------------------------------------------------------------- the good arm
SR=(-.325,.0,1.10);WR=(-.46,-.36,.92);ER=tuple(reach(SR,WR,.26,.25,(-1,.5,-.6)))
part('uparm',mesh=dog(SR,ER,.046),paint=pb(12),inst=[(I4,'arm1R')],w=.6,ao=False);part('loarm',mesh=dog(ER,WR,.042),paint=pb(13),inst=[(I4,'arm2R')],w=.6,ao=False)
def f_fist(p):   # +x forward; grips a bar along z
    d=ell(p,(.055,0,0),(.085,.065,.085))
    for k in(-1,0,1): d=smin(d,horn(p,[(.08,-.02,k*.055),(.17,-.05,k*.055),(.16,.05,k*.055),(.10,.07,k*.055)],.030,.026,5,.012),.012)
    return smin(d,horn(p,[(.04,.05,.05),(.10,.09,.075),(.155,.05,.07)],.030,.024,4,.012),.015)
GR=frame(WR,np.array(WR)+(.02,-1,.05))
part('fist',f_fist,((-.07,-.14,-.15),(.26,.16,.17)),.012,190,None,lambda q,N,Nw,ao,cv:bone(q,N,Nw,ao*0+.9,cv,14),[(GR@np.diag([1.,-1,1,1]),'handR')],.85,ao=False)
# ---------------------------------------------------------------- ...holding his OTHER arm as the club (local z up out of the fist)
CL=GR@tr(.125,.0,0);e1=.40;e2=.76
part('club1',mesh=mv(CL,dog((0,0,-.13),(0,0,e1),.056)),paint=pb(15),inst=[(I4,'handR')],w=.7,ao=False)
part('club2',mesh=mv(CL,join([dog((0,0,e1),(.0,0,e2),.048),tube([(-.028,.03,e1+.06),(-.034,.034,(e1+e2)/2),(-.028,.03,e2-.05)],.022,4)])),paint=pb(16),inst=[(I4,'elb')],w=.7,ao=False)
def f_open(p):   # open hand, fingers up +z, palm toward +x
    d=ell(p,(0,0,.075),(.045,.085,.085))
    for y,a,l in((-.058,-.30,.150),(-.018,-.08,.180),(.024,.12,.172),(.062,.34,.140)):
        b=A(0,y,.13);t=b+A(.0,np.sin(a)*l,np.cos(a)*l);m=(b+t)/2;d=smin(d,smin(cone(p,b,m,.027,.024),cone(p,m,t,.026,.030),.01),.014)
    return smin(d,cone(p,(.0,-.07,.05),(.01,-.165,.10),.030,.030),.02)
part('open',f_open,((-.08,-.23,-.03),(.09,.20,.36)),.012,240,None,lambda q,N,Nw,ao,cv:bone(q,N,Nw,ao*0+.9,cv,17),[(CL@tr(0,0,e2+.01)@sc(1.12),'wave')],.95,ao=False)
# ================================================================ bones
cp=lambda z:(CL@np.array([0,0,z,1]))[:3]
b=C.bone;b('root',None,(0,0,0));b('hips','root',(0,.02,.58));b('chest','hips',(0,.05,.72));b('head','chest',HP);b('jaw','head',(HM@np.array([0,-.06,1.37,1]))[:3]);b('sashf','hips',(.03,-.17,.60));b('sashb','hips',(-.02,.20,.60))
b('arm1R','chest',SR);b('arm2R','arm1R',ER);b('handR','arm2R',WR);b('elb','handR',cp(e1));b('wave','elb',cp(e2))
for s,f in(('L',lambda v:tuple(v)),('R',mx)): b('leg1'+s,'hips',f(HIP));b('leg2'+s,'leg1'+s,f(KN));b('foot'+s,'leg2'+s,f(AN))
C.ik={'L':('leg1L','leg2L','footL',(.25,-1,0)),'R':('leg1R','leg2R','footR',(-.25,-1,0))};C.aimref={'arm1R':'chest','arm2R':'chest','handR':'chest'};C.dirs={'handR':CL[:3,2]}
C.spr=[('elb',cp(e2),3.4,.20,52),('wave',cp(e2+.3),4.2,.20,45),('sashf',(.03,-.20,.28),2.4,.2,40),('sashb',(-.02,.24,.26),2.4,.2,45)]
R0=[np.array(ER)-SR,np.array(WR)-ER,np.array((-.12,-.10,1.))]
def P_(t,r,chest,head,hop,jaw,R,foot,wave=(0,0,0),elb=(0,0,0)): return {'hips':dict(t=t,r=r),'chest':chest,'head':dict(r=head,t=(0,0,hop)),'jaw':(jaw,0,0),'aim':{'arm1R':(R[0],0),'arm2R':(R[1],0),'handR':(R[2],0)},'foot':foot,'wave':wave,'elb':elb}
Z0={'L':((0,0,0),0),'R':((0,0,0),0)}
chat=lambda f,a,b,k:float(ss(a,a+3,np.float64(f))*(1-ss(b-3,b,np.float64(f))))*abs(s_(f*k))
def idle(f,n=72):    # his own spare hand waves hello, and his teeth chatter
    u=f/n;w=w_*u;wv=float(ss(.28,.36,u)*(1-ss(.72,.80,u)));wa=wv*s_(w*8)
    return P_((.02*s_(w),0,-.01+.012*s_(2*w)),(0,3*s_(w),0),(2*s_(2*w),2*s_(w+.6),3*s_(w)),(3*s_(2*w-1)-3*wv,6*s_(w-.4)-10*wv,8*s_(w)+8*wv),.018+.018*s_(2*w-.8),14*chat(f,54,70,1.5)+3+3*s_(2*w),[R0[0],R0[1]+(0,0,.04*s_(2*w)+.10*wv),R0[2]+(.06*s_(w),-.02,0)],Z0,(24*wa,0,0),(8*wa,0,0))
def step(f,n,st,h,lean,sw,bob,stance,R,hop):
    u=f/n;w=w_*u;a=gait(u,st,h,stance,34,22);b_=gait(u+.5,st,h,stance,34,22);r=s_(w+.9);c2=c_(2*w+2.2)
    return P_((-.03*r,0,bob*c2+bob*.3),(lean,-6*r,9*c_(w)),(lean*.4,5*s_(w+.4),-14*c_(w)),(-lean*1.1+6*s_(2*w+.9),8*s_(w+.3),6*c_(w)),hop*(.5+.5*c_(2*w+1.2)),4+9*(.5+.5*c_(2*w+.6)),[R[0]+(0,-sw*c_(w),0),R[1]+(0,-sw*.6*c_(w),0),R[2]+(.10*s_(w),.22*s_(2*w),0)],{'L':((0,a[0],a[1]),a[2]),'R':((0,b_[0],b_[1]),b_[2])})
walk=lambda f:step(f,30,.18,.13,4,.14,.03,.55,R0,.03)
RUN=[np.array((-.26,.02,.02)),np.array((-.06,-.04,.26)),np.array((.10,.25,1.))]
run=lambda f:step(f,16,.30,.26,12,.05,.055,.42,RUN,.085)
_h=pw((0,0,0,-.01,0,0,0,0),(5,0,.05,-.05,-6,-4,-18,2),(8,0,.07,.03,-10,-9,-24,2),(9.5,0,-.06,.0,4,2,0,0),(11,0,-.20,-.10,15,17,22,-6),(15,0,-.20,-.09,15,17,24,-6),(20,0,-.08,-.03,4,5,8,0),(26,0,0,-.01,0,0,0,0),(30,0,0,-.01,0,0,0,0))
_a=pw((0,*R0[0],*R0[1],*R0[2]),(5,-.24,.10,.12,-.04,.08,.25,-.05,.6,.8),(8,-.20,.08,.18,.0,.12,.24,.0,.95,.35),(9.5,-.16,-.16,.16,.0,-.20,.16,.0,-.5,.9),(11,-.10,-.24,-.03,.06,-.25,-.02,.10,-.98,-.05),(15,-.08,-.24,-.06,.08,-.24,-.04,.18,-.96,-.12),(20,-.14,-.16,-.16,.0,-.24,.0,-.02,-.7,.6),(26,*R0[0],*R0[1],*R0[2]),(30,*R0[0],*R0[1],*R0[2]))
_f=pw((0,0,0,0),(6,0,0,0),(8.5,-.10,.18,0),(11,-.28,0,0),(17,-.28,0,0),(21,-.12,.09,0),(25,0,0,0),(30,0,0,0))
_p=pw((0,.02,0,3),(8,.0,0,4),(11,.0,0,2),(14,.17,90,26),(17,.20,200,30),(21,.12,330,18),(24,.0,360,2),(27,.03,360,5),(30,.02,360,3))   # the knock sends his skull hopping round once
def attack(f):
    h=_h(f);a=_a(f);g=_f(f);p=_p(f);return P_(tuple(h[:3]),(h[3],0,0),(h[4],0,h[5]),(h[6],0,-h[5]*.7*(1-min(p[1]/90,1))+p[1]),float(p[0]),float(p[2]),[a[:3],a[3:6],a[6:9]],{'L':((0,g[0],g[1]),-12*float(bump(f,6,11))),'R':((0,.04,0),16*float(bump(f,9,20)))})
C.clips={'idle':(idle,72,True),'walking':(walk,30,True),'running':(run,16,True),'attack':(attack,30,False)}
