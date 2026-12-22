from toys import *
C=Model('gilt_rattler',1.75);part=C.part;C.tone=(1.52,1.66,1.62)
C.gz=0.
# ---------------------------------------------------------------- he has no legs: he is a spinning top
def p_top(q,N,Nw,ao,cv):
    a=np.arctan2(q[:,0],-q[:,1]);z=q[:,2];rh=np.hypot(q[:,0],q[:,1]);sw=((a/(2*PI)*8+z*2.2)%1);L=.56+.16*N[:,2]+.10*(noise(q,.2)-.5)+.12*ss(.1,.4,z);c=ramp(L,*HEM);c=mix(c,ramp(L+.04,*IVO),ss(.0,.04,sw-.5)*ss(1.,.96,sw));c=mix(c,ramp(L,*JADE),ss(.03,.0,np.abs(sw-.25)-.06)*(z<.46))
    e=np.maximum(ss(.035,.028,np.abs(z-.44)),ss(.075,.065,z));c=mix(c,ramp(L+.08,*GOLD),np.maximum(e,ss(.60,.61,z)));u=np.abs((a/(2*PI)*16)%1-.5)*2*PI/16*rh;return mix(c,'#fff0b0',ss(.026,.020,np.hypot(u,z-.44))*(rh>.4))
part('top',mesh=lathe([(.001,.0),(.035,.02),(.05,.07),(.16,.16),(.36,.30),(.455,.41),(.475,.44),(.455,.475),(.36,.53),(.17,.59),(.11,.62),(.11,.69),(.001,.69)],18),paint=p_top,inst=[(I4,'top')],w=1.,ao=False,sharp=60)
# ---------------------------------------------------------------- little barrel jacket
def p_jac(q,N,Nw,ao,cv):
    a=np.arctan2(q[:,0],-q[:,1]);z=q[:,2];rh=np.hypot(q[:,0],q[:,1]);c=lac(q,N,Nw,np.maximum(ao,.3),cv,SUN,seed=2,chip=.7);di=np.abs(((a/(2*PI)*10)%1)-.5)+np.abs((((z-.70)/.20)%1)-.5);c=mix(c,lac(q,N,Nw,np.maximum(ao,.3),cv,HEM,seed=3),ss(.02,-.02,np.abs(di-.5)-.0-.25*0-.0)*0+ss(.51,.47,di)*(z>.74)*(z<1.12))
    c=mix(c,lac(q,N,Nw,ao,cv,IVO,seed=4),ss(.10,.085,np.abs(a)*rh)*(z<1.13)*(z>.72))
    for zz in(.82,.93,1.04): c=mix(c,'#33225a',ss(.030,.024,np.hypot(a*rh,z-zz)))
    return mix(c,gold(q,N,Nw,ao,cv),np.maximum(ss(.735,.725,z),ss(1.13,1.14,z)))
part('jacket',mesh=lathe([(.001,.67),(.20,.68),(.235,.72),(.215,.74),(.285,.86),(.295,.98),(.25,1.11),(.235,1.14),(.255,1.17),(.18,1.20),(.12,1.21),(.12,1.27),(.001,1.28)],14),paint=p_jac,inst=[(I4,'chest')],w=1.05,sharp=55)
# frilled collar
def frill():
    n=20;V=[];Fc=[]
    for i in range(n):
        a=2*PI*i/n;k=1 if i%2 else -1
        for r,z in((.13,1.235),(.33+.03*k,1.215+.035*k),(.13,1.205)): V.append((r*np.sin(a),-r*np.cos(a),z))
    for i in range(n):
        a=i*3;b=((i+1)%n)*3
        for k in range(3): p=a+k;q=a+(k+1)%3;p2=b+k;q2=b+(k+1)%3;Fc+=[(p,q,q2),(p,q2,p2)]
    return np.array(V),np.array(Fc)
part('frill',mesh=frill(),paint=lambda q,N,Nw,ao,cv:ramp(.50+.35*(q[:,2]-1.215)/.035*.5+.25*np.hypot(q[:,0],q[:,1]),*IVO),inst=[(I4,'chest')],w=.8,ao=False,sharp=80)
HM=tr(0,-.02,1.25)@rot('x',-12);add_head(C,HM,brow=.62,r=.25)
# ---------------------------------------------------------------- jester hat: three horns with bells
HN=[]
for nm,pts in(('hL',[(.10,.0,.38),(.24,.02,.66),(.52,.0,.68),(.60,-.03,.40)]),('hR',[(-.10,.0,.38),(-.24,.02,.66),(-.52,.0,.68),(-.60,-.03,.40)]),('hB',[(.0,.08,.40),(.0,.20,.74),(.0,.50,.72),(.02,.56,.44)])):
    c=bez(pts,8);c=c@HM[:3,:3].T+HM[:3,3];HN.append((nm,c))
def capm(): return mv(HM,lathe([(.262,.305),(.285,.32),(.285,.375),(.262,.39),(.225,.47),(.11,.53),(.001,.54)],14))
def p_cap(q,N,Nw,ao,cv):
    p=xf(np.linalg.inv(HM),q);z=p[:,2];c=np.where((p[:,0]>0)[:,None],lac(q,N,Nw,ao*0+1,cv,HEM,seed=5),lac(q,N,Nw,ao*0+1,cv,JADE,seed=6));return mix(c,gold(q,N,Nw,ao,cv),ss(.395,.385,z))
part('cap',mesh=capm(),paint=p_cap,inst=[(I4,'head')],w=.8,ao=False)
for (nm,c),col in zip(HN,(HEM,JADE,SUN)):
    def w(V,c=c,nm=nm): t=np.linalg.norm(V[:,None]-c[None],axis=2).argmin(1)/7.;a=ss(.10,.40,t);b_=ss(.55,.85,t);return {'head':1-a,nm+'1':a*(1-b_),nm+'2':a*b_}
    def ph(q,N,Nw,ao,cv,c=c,col=col): t=np.linalg.norm(q[:,None]-bez(c,60)[None],axis=2).argmin(1)/59. if len(q)<60000 else 0*q[:,0];x=lac(q,N,Nw,ao*0+1,cv,col,seed=7);return mix(x,ramp(.62+.25*Nw[:,2],*IVO),ss(.35,.45,np.abs((t*4)%1-.5)*2)*.0+ss(.05,.03,np.abs(t-.62)))
    part(nm,mesh=tube(c,np.array([.13,.125,.115,.10,.082,.064,.048,.036]),7),paint=ph,inst=[(I4,w)],w=.75,ao=False)
    part(nm+'b',mesh=mv(tr3(c[7]+(0,0,-.05)),join([ball(.072,8,5),ring(.074,.012,8,4)])),paint=lambda q,N,Nw,ao,cv:gold(q,N,Nw,ao,cv,base=.2),inst=[(I4,nm+'2')],w=.6,ao=False)
# ---------------------------------------------------------------- arms straight out, a long curved blade in each fist
SL=(.29,-.02,1.05);WL=(.56,-.30,.94);EL=tuple(reach(SL,WL,.22,.22,(.6,.7,-.5)))
limb2(C,'arm',SL,EL,WL,.072,SUN,('arm1L','arm1R'),('arm2L','arm2R'),cuff=HEM);HL=frame(WL,np.array(WL)+(.25,-.8,-.05));glove(C,'glove',HL,'handL',s=1.05);C.P['glove']['inst'].append((MIR@HL@sc(1.05),'handR'))
BD=HL@tr(.08,0,0)       # blade space: +z along the blade
BM=BD@rot('y',62)
_z=BM[:3,2]/np.linalg.norm(BM[:3,2]);_R=between(_z,np.array((.90,-.34,.30)))[:3,:3];_cam=np.array((0,-.60,.80))
_best=max(range(0,360,5),key=lambda d:(lambda X:abs((_R@X[:3,0])@_cam)-(1 if (_R@X[:3,1])[1]<.2 else 0))(BM@rot('z',d)))
BM=BM@rot('z',_best)@np.diag([1.,1.35,.86,1.])
def blade():
    z=np.array([.08,.22,.40,.58,.74,.88,.98]);sp=np.array([.05,.075,.10,.105,.085,.035,-.05]);w=np.array([.10,.125,.145,.155,.145,.11,.008]);V=[];Fc=[]
    for i in range(len(z)): b=sp[i];e=b-w[i];m=b-.36*w[i];th=.030 if i<6 else .006;V+=[(0,b,z[i]),(th,m,z[i]),(0,e,z[i]),(-th,m,z[i])]
    for i in range(6):
        for k in range(4): a=i*4+k;b=i*4+(k+1)%4;Fc+=[(a,b+4,b),(a,a+4,b+4)]
    Fc+=[(0,1,2),(0,2,3)];return np.array(V),np.array(Fc)
def p_bl(q,N,Nw,ao,cv):
    y,z=q[:,1],q[:,2];zz=np.array([.08,.22,.40,.58,.74,.88,.98]);b=np.interp(z,zz,[.05,.075,.10,.105,.085,.035,-.05]);w=np.interp(z,zz,[.10,.125,.145,.155,.145,.11,.008]);t=(b-y)/w;c=ramp(.38+.42*ss(.3,.4,t)+.10*(fbm(q,.12)-.5),'#2c2a62','#5f86b8','#b4e4e0','#fffbe8');c=mix(c,'#fff8d8',ss(.82,.90,t));return mix(c,ramp(.62+.2*z,*GOLD),ss(.22,.16,t))
part('blade',mesh=blade(),paint=p_bl,inst=[(BM,'handL'),(MIR@BM,'handR')],w=.85,ao=False,sharp=35)
part('hilt',mesh=join([lathe([(.001,.03),(.085,.04),(.09,.07),(.04,.095),(.001,.10)],8),lathe([(.032,-.11),(.032,.04)],6),lathe([(.001,-.17),(.045,-.145),(.03,-.10)],7)]),paint=lambda q,N,Nw,ao,cv:mix(gold(q,N,Nw,ao,cv),'#6c1444',(np.abs(q[:,2]+.03)<.075)*(np.hypot(q[:,0],q[:,1])<.04)*1.),inst=[(BM,'handL'),(MIR@BM,'handR')],w=.5,ao=False)
# ================================================================ bones
b=C.bone;b('root',None,(0,0,0));b('body','root',(0,0,.0));b('top','body',(0,0,.3));b('chest','body',(0,0,.68));b('head','chest',(0,-.01,1.24));add_key(C,(0,.27,.97),(0,1,.18),s=1.15)
for nm,c in HN: b(nm+'1','head',c[2]);b(nm+'2',nm+'1',c[5]);C.spr+=[(nm+'1',c[5],2.4,.17,38),(nm+'2',c[7]+(0,0,-.05),2.8,.15,48)]
for s,f in(('L',lambda v:tuple(v)),('R',mx)): b('arm1'+s,'chest',f(SL));b('arm2'+s,'arm1'+s,f(EL));b('hand'+s,'arm2'+s,f(WL))
C.aimref={k+s:'chest' for k in('arm1','arm2','hand') for s in 'LR'};z_=BM[:3,2];z_=z_/np.linalg.norm(z_);C.dirs={'handL':z_,'handR':z_*np.array((-1,1,1))}
def P_(t,r,spin,chest,head,key,L,R): 
    m=lambda v:np.array(v)*np.array((-1,1,1))
    return {'body':dict(t=t,r=r),'top':(0,0,spin),'chest':chest,'head':head,'key':keyrot(C,key),'aim':{'arm1L':(L[0],0),'arm2L':(L[1],0),'handL':(L[2],0),'arm1R':(m(R[0]),0),'arm2R':(m(R[1]),0),'handR':(m(R[2]),0)}}
V=lambda *a:[np.array(x,float) for x in a];RS=V((.75,.05,-.45),(.45,-.85,.05),(.90,-.34,.30))
def idle(f,n=60):    # a top never stands still: it leans round and round
    u=f/n;w=w_*u;tk=s_(4*w)
    return P_((.0,0,0),(5*c_(w),5*s_(w),0),-720*u,(-3*c_(w),-3*s_(w),5*s_(w)),(-2*c_(w)+2*s_(2*w),-4*s_(w),10*s_(2*w)),360*u,[RS[0]+(0,0,.06*s_(2*w)),RS[1]+(0,0,.08*s_(2*w+.5)),RS[2]+(.0,.0,.10*s_(2*w+1))],[RS[0]+(0,0,-.06*s_(2*w)),RS[1]+(0,0,-.08*s_(2*w+.5)),RS[2]+(0,0,-.10*s_(2*w+1))])
def glide(f,n,lean,wob,k,arms,sp):
    u=f/n;w=w_*u;return P_((.05*s_(w)*k,0,.02*k*abs(s_(w))),(lean+wob*.5*s_(2*w),wob*s_(w),6*k*c_(w)),-360*sp*u,(-lean*.35+3*s_(2*w),-wob*.5*s_(w),8*k*s_(w)),(-lean*.35+4*s_(2*w+.7),-wob*.4*s_(w),-4*k*s_(w)),360*u,[arms[0]+(0,0,.10*k*s_(w)),arms[1]+(0,0,.12*k*s_(w+.4)),arms[2]+(0,0,.12*k*s_(w+.8))],[arms[0]+(0,0,-.10*k*s_(w)),arms[1]+(0,0,-.12*k*s_(w+.4)),arms[2]+(0,0,-.12*k*s_(w+.8))])
walk=lambda f:glide(f,30,8,7,.8,RS,1)
RA=V((.80,.50,-.10),(.70,.70,-.05),(.75,.72,.12))      # blades swept back like wings
run=lambda f:glide(f,16,19,8,1.,RA,1)
_y=pw((0,0),(5,55),(8,42),(11,-110),(14,-290),(18,-500),(23,-690),(27,-722),(30,-720))
_l=pw((0,0,0,0),(5,-6,-.0,.02),(8,-4,.06,.10),(11,12,-.20,.10),(16,8,-.22,.06),(22,3,-.08,.01),(30,0,0,0))
_k=pw((0,0),(4,.3),(8,1),(18,1),(24,.3),(30,0));OUT=V((1.,.0,.02),(1.,-.12,.0),(1.,-.22,.0))
def attack(f):
    k=float(_k(f)[0]);l=_l(f);A_=[RS[i]*(1-k)+OUT[i]*k for i in range(3)];p=P_((0,l[1],l[2]),(l[0],0,0),float(-360*2*ss(0,30,np.float64(f))),(0,0,float(_y(f)[0])),(-l[0]*.6,0,0),0,A_,A_);p['key']=keyrot(C,720*float(ss(0,28,np.float64(f))));return p
C.clips={'idle':(idle,60,True),'walking':(walk,30,True),'running':(run,16,True),'attack':(attack,30,False)}
