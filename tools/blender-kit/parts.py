from sdf import *
PI=np.pi
def lathe(prof,seg):
    V=[(r*np.sin(2*PI*k/seg),-r*np.cos(2*PI*k/seg),z) for r,z in prof for k in range(seg)];Fc=[]
    for i in range(len(prof)-1):
        for k in range(seg): a=i*seg+k;b=i*seg+(k+1)%seg;Fc+=[(a,b,b+seg),(a,b+seg,a+seg)]
    return np.array(V),np.array(Fc)
P={}      # name -> dict(f,fd,V,F,M list [(matrix or fn, bone)], bb,h,tris,paint,w,mat)
def part(name,f=None,bb=None,h=.02,tris=300,fd=None,paint=None,inst=(),w=1.,mat='atlas',mesh=None,ao=True):
    P[name]=dict(name=name,f=f,fd=fd or f,bb=bb,h=h,tris=tris,paint=paint,inst=list(inst),w=w,mat=mat,mesh=mesh,ao=ao)
# ------------------------------------------------------------------ frames
TW=tr(0,.13,.68)@rot('x',-11)@rot('y',4)                 # lighthouse, local z up the tower
HT=1.70
TOP=TW@tr(.015,0,HT-.01)@rot('y',6)@rot('x',3)                 # the cracked, loose lamp house on top
LAMPZ=1.24
CLAW_S=1.50; SM_S=.60
def tr3(v): return tr(*v)
def armframes(sh,wr,L1,L2,pole):
    sh,wr,pole=[np.array(v,float) for v in(sh,wr,pole)];d=wr-sh;D=min(np.linalg.norm(d),(L1+L2)*.999);u=d/np.linalg.norm(d)
    a=(L1*L1-L2*L2+D*D)/(2*D);h=np.sqrt(max(L1*L1-a*a,0));q=pole-u*(pole@u);q/=np.linalg.norm(q)
    el=sh+u*a+q*h;return el
BIG=dict(sh=(-.42,-.82,.68),wr=(-1.20,-1.16,.98),L=(.56,.50),pole=(-.6,.5,.35),dir=(.24,-1,.02),roll=-42,s=CLAW_S)
SML=dict(sh=(.42,-.86,.68),wr=(.84,-1.20,.74),L=(.38,.32),pole=(.6,.5,.35),dir=(-.22,-1,.22),roll=48,s=SM_S)
def armpose(A,wr=None,dir=None,roll=None,D=np.eye(4)):
    """frames (arm1, arm2, palm) in world. D moves the shoulder with the body"""
    sh=(D@np.array([*A['sh'],1]))[:3];wr=np.array(A['wr'] if wr is None else wr,float);dir=np.array(A['dir'] if dir is None else dir,float);roll=A['roll'] if roll is None else roll
    v=wr-sh;m=sum(A['L'])*.995
    if np.linalg.norm(v)>m: wr=sh+v/np.linalg.norm(v)*m
    el=armframes(sh,wr,*A['L'],D[:3,:3]@np.array(A['pole']))
    return frame(sh,el),frame(el,wr),frame(wr,wr+dir/np.linalg.norm(dir))@rot('x',roll)
LEG=(.80,.70,.52)     # merus, propodus, dactyl
BEND=24
_c=np.array([LEG[1]+LEG[2]*np.cos(np.radians(BEND)),-LEG[2]*np.sin(np.radians(BEND))]);SHIN=float(np.hypot(*_c));SHA=float(np.degrees(np.arctan2(_c[1],_c[0])))
HIPS={};FEET={}
for s,S in((-1,'R'),(1,'L')):
    HIPS[S+'1']=(s*.44,-.62,.56);FEET[S+'1']=(s*1.42,-1.10,0)
    HIPS[S+'2']=(s*.46,-.30,.54);FEET[S+'2']=(s*1.72,-.22,0)
    HIPS[S+'3']=(s*.40,.04,.50);FEET[S+'3']=(s*1.42,.78,0)
def legpose(hip,foot):
    hip=np.array(hip,float);foot=np.array(foot,float);kn=armframes(hip,foot,LEG[0],SHIN,(0,0,1))
    f1=frame(hip,kn);f2=frame(kn,foot)@rot('y',SHA)     # undo the bend of the chord
    f3=f2@tr(LEG[1],0,0)@rot('y',BEND);return f1,f2,f3
# ------------------------------------------------------------------ paint helpers
CRAB=('#3d0b33','#7d1638','#c9332f','#f2682c','#ff9a3d','#ffc76a','#ffe9b0')
def light(N,ao,cv,q,seed=0,size=.05,up=.30):
    L=.47+up*N[:,2]-.07*N[:,1]-.05*N[:,0]
    L=L-(1-ao)*.62+np.clip(cv,0,.6)*.42+np.clip(cv,-.6,0)*.55
    import scipy.spatial as sp
    n=int(np.clip(len(q)/90,20,60000));r=np.random.default_rng(seed);i=r.choice(len(q),n,replace=len(q)<n);_,k=cKDTree(q[i]*A(1,1,1)).query(q,workers=-1)
    m=np.bincount(k,L,n)/np.maximum(np.bincount(k,minlength=n),1);rr=r.random(n)-.5
    return L*.55+m[k]*.45+rr[k]*.055,rr[k]
def crab(q,N,Nw,ao,cv,base=0.,tip=None,seed=1,spots=.0,cols=CRAB):
    L,r=light(Nw,ao,cv,q,seed);L=L+.05+base+(fbm(q,.22,seed)-.5)*.11
    if tip is not None: L=L+tip
    c=ramp(L,*cols)
    if spots:
        # painted freckles: cells of random size, denser where spots mask is high
        rg=np.random.default_rng(seed+5);lo=q.min(0);hi=q.max(0);n=int(np.clip(np.prod(hi-lo+.05)/.075**3,30,20000));pt=(lo+rg.random((n,3))*(hi-lo)).astype(F)
        d,i=cKDTree(pt).query(q,workers=-1);R=(rg.random(n)**2*.026+.006)[i]*spots
        m=ss(R+.004,R-.004,d)*ss(.35,.6,L);c=mix(c,ramp(L+.30,*cols),m*.75)
    return c
# ------------------------------------------------------------------ crab body
def f_cara(p):
    x=np.abs(p[:,0]);q=np.stack([x,p[:,1],p[:,2]],1)
    d=ell(p,(0,-.60,.78),(.60,.52,.36))
    d=smin(d,ell(q,(.20,-.99,.93),(.24,.13,.11)),.12)          # brow
    d=smin(d,ell(q,(.36,-.90,.72),(.20,.22,.17)),.10)          # cheeks
    for y,z in((-.86,.86),(-.66,.90),(-.46,.92)): d=smin(d,cone(q,(.50,y,z),(.68,y-.06,z+.10),.065,.018),.05)
    d=smin(d,cone(p,(0,-1.02,.99),(0,-1.20,1.09),.075,.018),.06)
    d=smax(d,-cone(p,(0,-.95,1.17),(0,-.30,1.19),.035,.03),.05)      # center groove
    d=smax(d,-ell(q,(.02,-1.17,.70),(.21,.12,.16)),.06)          # mouth hollow
    return d
def fd_cara(p):
    x=np.abs(p[:,0]);g=np.abs(ln((p-A(0,-.62,.9))*A(1,1,.4))-.40)      # curved shell groove
    return f_cara(p)+.012*np.exp(-(g/.016)**2)*ss(.8,.95,p[:,2])+.006*(fbm(p,.05)-.5)
def p_cara(q,N,Nw,ao,cv):
    c=crab(q,N,Nw,ao,cv,base=.02,spots=1.25,seed=2)
    m=ss(.66,.50,q[:,2]+.05*noise(q,.1));L,_=light(Nw,ao,cv,q,3);c=mix(c,ramp(L+.18,'#6b2440','#c86a5c','#f3b58a','#ffe3bd'),m*.9)   # cream belly
    mo=ss(1.0,.75,ln((q-A(0,-1.08,.68))/A(.22,.16,.17)));return mix(c,'#3a0a2c',mo*.85)
part('cara',f_cara,((-.8,-1.3,.35),(.8,.05,1.25)),.022,1050,fd_cara,p_cara,[(np.eye(4),'body')],1.15)
def f_abd(p):
    d=ell(p,(0,.05,.72),(.46,.55,.36));return d+.02*np.cos(p[:,1]*30)
def p_abd(q,N,Nw,ao,cv): L,_=light(Nw,ao,cv,q,4);return ramp(L,'#3a0b30','#8c2a50','#d9606c','#f6a08a','#ffd2b0')
part('abd',f_abd,((-.6,-.6,.25),(.6,.7,1.2)),.03,260,None,p_abd,[(np.eye(4),'body')],.5)
def f_jaw(p):
    d=horn(p,[(.05,-1.05,.80),(.17,-1.17,.74),(.12,-1.20,.56),(.03,-1.17,.50)],.075,.03,6,.04);return smin(d,cone(p,(.17,-1.10,.62),(.08,-1.22,.45),.045,.015),.03)
def p_jaw(q,N,Nw,ao,cv): return crab(q,N,Nw,np.maximum(ao,.45),cv,base=.10,tip=ss(.62,.46,q[:,2])*.22,seed=6)
part('jaw',f_jaw,((-.08,-1.35,.38),(.32,-.95,.92)),.014,150,None,p_jaw,[(np.eye(4),'jawL'),(np.diag([-1.,1,1,1]),'jawR')],1.)
# eyes: built around the origin, looking down -Y
ST=np.array([.20,-.95,.98]);EY=np.array([.31,-1.13,1.47]);ER=.185
def f_stalk(p): return smin(horn(p,[ST-(0,-.06,.08),ST+(.02,-.02,.22),EY-(0,0,.12)],.085,.062,6,.03),sphere(p,EY-(0,-.03,.10),.10),.06)
def p_stalk(q,N,Nw,ao,cv):
    t=(q[:,2]-1.)/.4;c=crab(q,N,Nw,ao,cv,base=.05,seed=7);b=ss(.35,.65,.5+.5*np.sin(t*20+.8*noise(q,.05)));return mix(c,'#ffd9a0',b*.45*ss(.0,.3,t))
part('stalk',f_stalk,((.05,-1.35,.8),(.52,-.85,1.55)),.016,170,None,p_stalk,[(np.eye(4),'eyeL'),(np.diag([-1.,1,1,1]),'eyeR')],.9)
def p_eye(q,N,Nw,ao,cv):
    v=q/ln(q)[:,None];g=A(-.10,-1,.40);g/=np.linalg.norm(g);a=np.degrees(np.arccos(np.clip(v@g,-1,1)))
    c=ramp(.5+.5*v[:,2]-.0*a,'#c98a86','#f3d9bd','#fffbe9')
    ir=ramp(ss(45,18,a)*.7+.3*(.5-.5*v[:,2]),'#0a3d55','#128a96','#4fe0c4');ang=np.arctan2(v[:,0],v[:,2]);ir=ir*(1+.12*np.sin(ang*17))[:,None]
    c=mix(c,ir,ss(41,38.5,a));c=mix(c,'#0b1a30',np.maximum(ss(43,41,a)*ss(37,39.5,a)*.9,ss(24.5,22.5,a)))
    h=A(.16,-1,.76);h/=np.linalg.norm(h);c=mix(c,'#ffffff',ss(11.5,10,np.degrees(np.arccos(np.clip(v@h,-1,1)))))
    h=A(-.38,-1,.14);h/=np.linalg.norm(h);return mix(c,'#d9fff6',ss(5.5,4.5,np.degrees(np.arccos(np.clip(v@h,-1,1))))*.9)
MIR=np.diag([-1.,1,1,1])
part('eye',lambda p:sphere(p,(0,0,0),ER),((-.25,)*3,(.25,)*3),.03,240,None,p_eye,[(tr3(EY),'eyeL'),(MIR@tr3(EY),'eyeR')],2.6)
def f_lid(p):
    n=A(-.30,.42,.86);n/=np.linalg.norm(n)     # lower on the inside: a grumpy brow
    s=np.abs(ln(p)-(ER+.012))-.018;return smax(s,-(p@n)+.065,.02)
def p_lid(q,N,Nw,ao,cv): return crab(q,N,Nw,np.maximum(ao,.6),cv*.7,base=.06,seed=9,spots=1.)
part('lid',f_lid,((-.26,)*3,(.26,)*3),.013,230,None,p_lid,[(tr3(EY),'lidL'),(MIR@tr3(EY),'lidR')],1.1)
# claw: +X out along the claw, opening in the XZ plane
def f_palm(p):
    d=ell(p,(.40,0,-.01),(.43,.235,.36));d=smin(d,sphere(p,(.05,0,0),.13),.10)
    d=smin(d,horn(p,[(.55,0,-.17),(.85,0,-.30),(1.12,0,-.24),(1.22,0,.02)],.20,.03,8,.06,.9),.08)
    for x,z,r in((.84,-.065,.042),(.95,-.075,.05),(1.05,-.055,.036)): d=smin(d,sphere(p,(x,0,z),r),.025)
    for x,z in((.22,.33),(.42,.38),(.60,.33)): d=smin(d,cone(p,(x,0,z-.05),(x-.03,0,z+.07),.055,.016),.04)
    return smax(d,-sphere(p,(.66,0,.24),.13),.05)
def fd_palm(p): return f_palm(p)+.007*(fbm(p,.06)-.5)-.010*ss(.68,.8,noise(p,.045,3))*ss(.6,.2,p[:,0])
def cl_tip(q,a,b): return ss(a,b,q[:,0]+.05*(noise(q,.07)-.5))
def p_palm(q,N,Nw,ao,cv):
    c=crab(q,N,Nw,ao,cv,base=.0,spots=1.7,seed=11);L,_=light(Nw,ao,cv,q,12)
    t=cl_tip(q,.84,.98);c=mix(c,ramp(L+.12,'#7a2c50','#d98a72','#ffd9a2','#fff6da'),t)
    under=ss(-.10,-.32,q[:,2])*(1-t);return mix(c,ramp(L+.05,'#4a0f3c','#a62a4a','#e8604a'),under*.5)
def f_fing(p):
    d=horn(p,[(0,0,0),(.22,0,.24),(.52,0,.22),(.60,0,-.10)],.155,.026,8,.05,.9);d=smin(d,sphere(p,(-.02,0,-.02),.12),.06)
    for x,z,r in((.26,.055,.045),(.37,.035,.05),(.46,-.0,.034)): d=smin(d,sphere(p,(x,0,z),r),.025)
    return smin(d,cone(p,(.17,0,.24),(.15,0,.36),.05,.015),.04)
def p_fing(q,N,Nw,ao,cv):
    c=crab(q,N,Nw,ao,cv,base=.03,spots=1.4,seed=13);L,_=light(Nw,ao,cv,q,14);return mix(c,ramp(L+.12,'#7a2c50','#d98a72','#ffd9a2','#fff6da'),cl_tip(q,.24,.40))
_,_,PB=armpose(BIG);_,_,PS=armpose(SML);PB=PB@sc(BIG['s']);PS=PS@sc(SML['s'])
FING=(.62,0,.20);FREST=rot('y',-8)
part('palm',f_palm,((-.12,-.30,-.48),(1.32,.30,.52)),.022,900,fd_palm,p_palm,[(PB,'clawR'),(PS@np.diag([1.,-1,1,1]),'clawL')],1.35)
part('fing',f_fing,((-.2,-.2,-.2),(.72,.2,.45)),.018,420,None,p_fing,[(PB@tr(*FING)@FREST,'fingR'),(PS@np.diag([1.,-1,1,1])@tr(*FING)@FREST,'fingL')],1.25)
def f_arm(p):
    d=smin(ell(p,(.24,0,.0),(.29,.135,.155)),sphere(p,(.48,0,0),.115),.08)
    return smin(smin(d,cone(p,(.36,0,.10),(.38,0,.23),.05,.014),.04),cone(p,(.20,0,.12),(.20,0,.21),.04,.012),.04)
def p_arm(q,N,Nw,ao,cv): return crab(q,N,Nw,ao,cv,base=.0,tip=ss(.34,.52,q[:,0])*.12-ss(.08,-.05,q[:,0])*.1,seed=15,spots=1.2)
ib=armpose(BIG);iss=armpose(SML)
part('arm',f_arm,((-.12,-.22,-.24),(.64,.22,.3)),.022,170,None,p_arm,
  [(ib[0]@sc(1.15),'arm1R'),(ib[1]@sc(1.16),'arm2R'),(iss[0]@sc(.76),'arm1L'),(iss[1]@sc(.70),'arm2L')],.8)
# legs
def f_mer(p): d=smin(ell(p,(.36,0,.0),(.46,.115,.15)),sphere(p,(LEG[0]-.02,0,0),.105),.08);return smin(d,cone(p,(.62,0,.09),(.66,0,.21),.045,.012),.04)
def p_mer(q,N,Nw,ao,cv): return crab(q,N,Nw,np.maximum(ao,.35),cv,base=-.02,tip=ss(.4,.8,q[:,0])*.13-ss(.35,.0,q[:,0])*.16,seed=16,spots=1.2)
def f_pro(p): return smin(cone(p,(.02,0,0),(LEG[1],0,0),.112,.078),ell(p,(.26,0,.02),(.30,.095,.125)),.06)
def p_pro(q,N,Nw,ao,cv):
    c=crab(q,N,Nw,np.maximum(ao,.35),cv,base=.03,seed=17,spots=1.1);b=ss(.42,.47,q[:,0]+.03*noise(q,.05))*ss(.60,.55,q[:,0]+.03*noise(q,.05));return mix(c,'#ffd694',b*.55)
def f_dac(p): return horn(p,[(0,0,0),(.2,0,.06),(.40,0,.04),(LEG[2],0,0)],.082,.012,7,.03,.85)
def p_dac(q,N,Nw,ao,cv):
    c=crab(q,N,Nw,np.maximum(ao,.45),cv,base=.02,seed=18);L,_=light(Nw,np.maximum(ao,.5),cv,q,19);t=q[:,0]+.05*noise(q,.05)
    c=mix(c,ramp(L+.1,'#7a2c50','#d98a72','#ffd9a2','#fff6da'),ss(.16,.24,t));return mix(c,'#54204a',ss(.42,.52,t)*.75)
li={k:legpose(HIPS[k],FEET[k]) for k in HIPS}
part('mer',f_mer,((-.15,-.18,-.2),(.95,.18,.28)),.024,150,None,p_mer,[(li[k][0],'legA'+k) for k in li],.75)
part('pro',f_pro,((-.15,-.18,-.2),(.84,.18,.2)),.024,110,None,p_pro,[(li[k][1],'legB'+k) for k in li],.75)
part('dac',f_dac,((-.12,-.12,-.12),(.58,.12,.2)),.018,84,None,p_dac,[(li[k][2],'legC'+k) for k in li],.75)
# ------------------------------------------------------------------ the lighthouse
CH=.1215;NB=20
def rad(z): return .55+.36*np.clip(1-z/HT,0,1)**1.5
def bend(p): q=p.copy();q[:,0]-=.075*np.sin(np.clip(p[:,2],0,HT)*PI/HT);return q
_br=np.random.default_rng(3).random((40,NB))
def brick(p):
    q=bend(p);th=np.arctan2(q[:,0],-q[:,1]);row=np.floor(q[:,2]/CH).astype(int);u=(th/(2*PI)*NB+.5*(row%2)+NB)%NB;col=np.floor(u).astype(int)%NB
    return q,th,row,col,u-np.floor(u),q[:,2]/CH-row
def jagJ(th): a=np.abs(th);return .70*np.exp(-(a/1.05)**4)+.30*np.exp(-((a-1.55)/.5)**2)+.02
def f_tow_smooth(p):
    q=bend(p);rh=np.hypot(q[:,0],q[:,1]);R=rad(q[:,2]);return smax(np.maximum((rh-R)*.95,-(rh-R+.13)*.95),np.maximum(q[:,2]-HT,-q[:,2]),.03)
def win(p,th0,z0,w,h):     # arched window coordinates: distance in the wall plane, and depth
    q=bend(p);th=np.arctan2(q[:,0],-q[:,1]);d=(th-th0+PI)%(2*PI)-PI;u=d*rad(z0);v=q[:,2]-z0;vv=np.maximum(v-h+w,0)
    dd=np.where(v>h-w,np.hypot(u,vv)-w,np.maximum(np.abs(u)-w,-v-h));return dd,u,v,np.hypot(q[:,0],q[:,1])-rad(q[:,2])
WINS=[(.10,1.18,.105,.17),(-2.35,1.02,.10,.16)];DOOR=(1.95,.52,.165,.28)
def f_tow(p):
    q,th,row,col,u,v=brick(p);rh=np.hypot(q[:,0],q[:,1]);R=rad(q[:,2])
    r=_br[np.clip(row,0,39),col];out=rh-R
    thc=((col+.5-.5*(row%2))/NB*2*PI+PI)%(2*PI)-PI;zc=(row+.5)*CH
    miss=zc<jagJ(thc)+(r-.5)*.16
    # a breach high on the crab's left side
    bre=((((thc-1.05)*rad(zc))/.21)**2+((zc-1.22)/.17)**2)<.75+.5*r
    topm=(zc>HT-CH*1.05)&(r>.86)
    hole=(miss|bre|topm)
    out=out-.010*(r-.5)*2
    d=np.maximum(np.maximum(out*.95,-(rh-R+.13)*.95),np.maximum(q[:,2]-HT,-q[:,2]))
    ub=np.minimum(u,1-u)*2*PI*R/NB;vb=np.minimum(v,1-v)*CH
    d=np.where(hole,np.maximum(d,np.minimum(ub,vb)*.8+.004),d)
    for w in WINS:
        dd,_,_,dp=win(p,*w);fr=np.maximum(np.maximum(dd-.045,-dd),np.abs(dp-.005)-.035);d=np.minimum(d,fr);d=np.maximum(d,-np.maximum(dd,-(dp+.055)))
    dd,_,_,dp=win(p,*DOOR);d=np.minimum(d,np.maximum(np.maximum(dd-.05,-dd),np.abs(dp-.005)-.04));d=np.maximum(d,-np.maximum(dd,-(dp+.035)))
    return d
def chips(p):
    q,th,row,col,u,v=brick(p);r=_br[np.clip(row,0,39),col];edge=ss(.42,.0,q[:,2]-jagJ(th))
    br=ss(.40,.12,np.sqrt(((th-1.05)*.72)**2+(q[:,2]-1.22)**2))
    n=fbm(p,.30,2)+.10*(r-.5)+.05*(noise(p,.05)-.5)+edge*.27+br*.22+ss(1.5,1.7,q[:,2])*.03;return ss(.690,.703,n),n
def crack(p):
    q=bend(p);th=np.arctan2(q[:,0],-q[:,1]);z=q[:,2];d=np.full(len(p),9.,F)
    for t0,z0,z1,sl,s in((-.55,.45,1.25,-.25,1),(.55,.6,1.05,.35,2),(1.5,1.3,1.7,.3,3),(-1.7,.2,.95,.2,4),(2.9,.1,1.1,-.2,5),(-.1,1.4,1.7,-.5,6)):
        k=(z-z0)/(z1-z0);c=t0+sl*(z-z0)+.13*(noise(np.stack([z,z*0+s*3,z*0],1).astype(F),.11)-.5)*2;w=.013*(1-k)+.003
        d=np.minimum(d,np.where((k>0)&(k<1),np.abs(th-c)*rad(z)/w,9.))
    return d
def fd_tow(p):
    q,th,row,col,u,v=brick(p);R=rad(q[:,2]);ub=np.minimum(u,1-u)*2*PI*R/NB;vb=np.minimum(v,1-v)*CH
    g=np.exp(-(np.minimum(ub,vb)/.011)**2);m,_=chips(p);ck=crack(p)
    return f_tow(p)-(1-m)*.012*ss(-.05,-.0,np.hypot(q[:,0],q[:,1])-R)+g*(.012*m+.0022*(1-m))+.02*ss(1.2,.6,ck)+.004*(fbm(p,.05)-.5)
def p_tow(q,N,Nw,ao,cv):
    b,th,row,col,u,v=brick(q);R=rad(b[:,2]);rh=np.hypot(b[:,0],b[:,1]);inside=ss(R-.045,R-.075,rh);r=_br[np.clip(row,0,39),col]
    L,rr=light(Nw,ao,cv,q,21,up=.20);m,n=chips(q);z=b[:,2]
    k=z/HT*5+.09*(noise(q,.16)-.5)+.05*(noise(q,.04)-.5);teal=(np.floor(k)%2==1)
    cream=ramp(L+.10+(fbm(q,.2,4)-.5)*.16,'#5a3a63','#a87f86','#e6c39c','#fdeac3','#fffaea')
    tl=ramp(L+.02+(fbm(q,.2,5)-.5)*.22,'#0b1f49','#0d4b74','#1192a0','#38cbbd','#a4f3d8')
    c=np.where(teal[:,None],tl,cream)
    e=np.abs(k-np.round(k));c=mix(c,'#0b2c52',ss(.05,.0,e)*.30)
    bk=ramp(L+.02+(r-.5)*.34,'#3a1538','#7b2c48','#bd5a4c','#e88f62','#ffc48a')
    ub=np.minimum(u,1-u)*2*PI*R/NB;vb=np.minimum(v,1-v)*CH;bk=mix(bk,'#37173c',ss(.013,.006,np.minimum(ub,vb))*.75)
    c=mix(c,'#fff3d2',ss(.665,.687,n)*(1-m)*.7)               # light lip where the paint flakes
    c=mix(c,bk,m)
    ck=crack(q);c=mix(c,'#2a1036',ss(1.15,.7,ck)*.9);c=mix(c,'#fff0cf',ss(1.2,1.5,ck)*ss(2.6,1.7,ck)*.35)
    drip=ss(.55,.8,noise(np.stack([th*7,z*.55,z*0],1).astype(F),1.,3))*ss(.95,1.62,z);c=mix(c,'#b4552f',drip*.42)      # rust runs
    moss=ss(.53,.67,fbm(q,.16,9)+ss(.62,.05,z-.35*jagJ(th))*.34-.06);c=mix(c,ramp(L+.05+rr*.3,'#123a3a','#23704a','#69ad47','#c4dc6a'),moss*.88*ss(-.2,.5,N[:,2]+.6))
    for w in WINS+[DOOR]:
        dd,uu,vv,dp=win(q,*w);f=ss(.056,.046,dd)*ss(-.08,-.06,dp);c=mix(c,ramp(L+.12,'#4a1f3e','#a3543c','#e79a4c','#ffd988'),f*ss(-.012,-.002,dd))
    dd,uu,vv,dp=win(q,*DOOR);dr=ss(-.002,-.012,dd)*ss(-.12,-.09,dp);pl=np.abs(((uu/.083)%1)-.5)*2;dc=ramp(L+.30-.35*ss(.80,1.,pl),'#4a1238','#b5303a','#ee6a3c','#ffa556')
    c=mix(c,dc,dr);c=mix(c,'#ffd86b',ss(.026,.020,np.hypot(uu-.09,vv+.02))*dr)
    c=mix(c,'#ffb84d',ss(1.25,1.72,z)*.20*(1-inside))
    ins=ramp(.15+.55*z/HT+.3*(L-.4),'#1d0a2c','#4b1640','#a53c3c','#f08a3c','#ffd073');return mix(c,ins,inside)
part('tower',f_tow,((-1.06,-1.06,-.05),(1.06,1.06,HT+.05)),.0165,2700,fd_tow,p_tow,[(TW,'shell')],1.35)
P['tower']['fn']=f_tow_smooth
# panes: lit windows
def panemesh(w):
    th0,z0,hw,h=w;pts=[(-hw,-h),(hw,-h)]+[(hw*np.cos(a),h-hw+hw*np.sin(a)) for a in np.linspace(0,PI,7)]
    V=[]
    for u,v in [(0,0)]+pts:
        z=z0+v;a=th0+u/rad(z0);R=rad(z)-.045;V.append((np.sin(a)*R+.075*np.sin(z*PI/HT),-np.cos(a)*R,z))
    n=len(pts);return np.array(V),np.array([(0,1+i,1+(i+1)%n) for i in range(n)])
# ------------------------------------------------------------------ lamp house (origin at the crack, z up)
def f_gal(p):
    rh=np.hypot(p[:,0],p[:,1]);z=p[:,2];th=np.arctan2(p[:,0],-p[:,1])
    d=np.maximum(rh-(.55+.24*np.clip(z/.17,0,1)**.7),np.maximum(z-.18,-z+.01))
    s=np.stack([rh-.83,np.abs(z-.225)-.055],1);d=smin(d,ln(np.maximum(s+.02,0))+np.minimum((s+.02).max(1),0)-.02,.03)
    d=np.minimum(d,np.maximum(rh-.47,np.abs(z-.30)-.07));d=np.minimum(d,np.maximum(rh-.44,np.abs(z+.10)-.16))
    return d
def fd_gal(p):
    rh=np.hypot(p[:,0],p[:,1]);th=np.arctan2(p[:,0],-p[:,1]);u=(th/(2*PI)*18)%1;g=np.minimum(u,1-u)*2*PI/18*rh
    return f_gal(p)+.012*np.exp(-(g/.010)**2)*ss(.46,.5,rh)+.006*(fbm(p,.07)-.5)
def p_gal(q,N,Nw,ao,cv):
    rh=np.hypot(q[:,0],q[:,1]);th=np.arctan2(q[:,0],-q[:,1]);L,rr=light(Nw,ao,cv,q,31,up=.22);bl=np.random.default_rng(4).random(19)[np.floor((th/(2*PI)*18)%18).astype(int)]
    c=ramp(L+.02+(bl-.5)*.16+(fbm(q,.12,3)-.5)*.2,'#2a1a48','#5d4a7a','#9d86a6','#d9c0bd','#fff0d8')
    c=mix(c,ramp(L+.1,'#0b1f49','#15808f','#5fd6c0'),ss(.79,.81,rh)*ss(.17,.18,q[:,2])*ss(.60,.52,fbm(q,.12,6))*.95)
    c=mix(c,ramp(L+.1,'#2a0f30','#6b2744','#b4563f'),ss(.02,-.01,q[:,2])*.9);w=ss(.80,.42,rh)*ss(.2,.9,N[:,2])*ss(.25,.27,q[:,2]);c=c+(hexc('#ff9a2e')-c*.2)*w[:,None]*.42
    return np.clip(mix(c,'#4d9a4a',ss(.60,.70,fbm(q,.10,8))*ss(.2,.7,N[:,2])*.7*(1-w)),0,1)
def galmesh():
    seg=30;V,Fc=lathe([(.001,-.26),(.44,-.26),(.44,.0),(.55,.01),(.66,.05),(.76,.12),(.80,.17),(.83,.18),(.845,.225),(.83,.275),(.66,.28),(.475,.28),(.465,.36),(.41,.37),(.001,.37)],seg)
    r=np.random.default_rng(5);k=np.arange(len(V))%seg;row=np.arange(len(V))//seg;cut=np.zeros(seg);th=np.arange(seg)/seg*2*PI
    for a,dp,w in((2.45,.17,.30),(-1.2,.07,.13),(.75,.05,.12),(-2.6,.06,.12)): cut=np.maximum(cut,dp*(np.abs((th-a+PI)%(2*PI)-PI)<w)*r.uniform(.7,1.,seg))
    m=(row>=6)&(row<=9);V[m,:2]*=(1-cut[k[m]]/.83)[:,None];return V,Fc
part('gal',f_gal,fd=fd_gal,mesh=galmesh(),paint=p_gal,inst=[(TOP,'top')],bb=((-.9,-.9,-.3),(.9,.9,.42)),w=.95)
def tube(pts,r,seg=6,cap=True,rz=None):
    pts=np.array(pts,float);n=len(pts);r=np.broadcast_to(r,n);T=np.gradient(pts,axis=0);T/=np.linalg.norm(T,axis=1)[:,None]
    u=np.cross(T[0],(0,0,1.));u=u if np.linalg.norm(u)>.1 else np.cross(T[0],(1.,0,0));V=[]
    for i in range(n):
        u=u-T[i]*(u@T[i]);u/=np.linalg.norm(u);w=np.cross(T[i],u)
        for k in range(seg): a=2*PI*k/seg;V.append(pts[i]+r[i]*(np.cos(a)*u+np.sin(a)*w))
    Fc=[]
    for i in range(n-1):
        for k in range(seg):
            a=i*seg+k;b=i*seg+(k+1)%seg;Fc+=[(a,b,b+seg),(a,b+seg,a+seg)]
    if cap:
        for i,o in((0,-1),(n-1,1)):
            V.append(pts[i]+T[i]*o*r[i]*.6);c=len(V)-1
            for k in range(seg): a=i*seg+k;b=i*seg+(k+1)%seg;Fc.append((c,b,a) if o<0 else (c,a,b))
    return np.array(V),np.array(Fc)
def join(ms):
    V=[];Fc=[];o=0
    for v,f in ms: V.append(v);Fc.append(f+o);o+=len(v)
    return np.vstack(V),np.vstack(Fc)
pol=lambda a,r,z:(np.sin(a)*r,-np.cos(a)*r,z)
_ms=[];_ang=[i/11*2*PI-PI for i in range(11)]
for a in _ang:
    if 2.0<a<2.95: continue
    _ms.append(tube([pol(a,.775,.26),pol(a,.785,.58)],.020,5))
_ra=np.linspace(2.98-2*PI,1.95,25)
_ms.append(tube([pol(a,.785,.58-.20*ss(1.5,1.95,a)) for a in _ra],.026,5));_ms.append(tube([pol(a,.782,.43) for a in _ra[:-3]],.015,4))
MUL=[a for a in [i/8*2*PI-PI+PI/8 for i in range(8)] if not abs(a)<.6]
for a in MUL: _ms.append(tube([pol(a,.425,.34),pol(a,.425,.95)],.027,5))
_ms.append(tube([pol(-PI/8,.425,.34),pol(-PI/8-.03,.435,.47)],(.027,.012),5))
_ms.append(tube([pol(PI/8,.425,.95),pol(PI/8,.44,.84)],(.027,.012),5))
def p_brass(q,N,Nw,ao,cv):
    L,_=light(Nw,np.maximum(ao,.5),0*ao,q,33,.03);c=ramp(L+.12+(noise(q,.06)-.5)*.3,'#3a1734','#8a3f3a','#dc8a3c','#ffd067','#fff2b8');return mix(c,'#2aa08e',ss(.62,.72,fbm(q,.08,2))*.7)
part('rails',mesh=join(_ms),paint=p_brass,inst=[(TOP,'top')],w=.55,ao=False)
def f_dome(p):
    q=p-A(0,0,.97);rh=np.hypot(q[:,0],q[:,1]);th=np.arctan2(q[:,0],-q[:,1]);s=np.sqrt(rh**2+(q[:,2]/.80)**2)
    d=np.maximum(np.abs(s-.53+.012*np.cos(th*8))-.028,-q[:,2]);d=np.minimum(d,np.maximum(np.abs(rh-.535)-.055,np.abs(q[:,2]-.0)-.035))
    a=.45;c=A(np.sin(a)*.40,-np.cos(a)*.40,.27);v=p-A(0,0,.97)-c;hr=.25+.10*(noise(p,.13,4)-.5)+.03*np.sin(np.arctan2(v[:,2],v[:,0])*3+.6);return np.maximum(d,-(ln(v)-hr)*.8)
def p_dome(q,N,Nw,ao,cv):
    v=q-A(0,0,.97);rh=np.hypot(v[:,0],v[:,1]);th=np.arctan2(v[:,0],-v[:,1]);s=np.sqrt(rh**2+(v[:,2]/.80)**2);L,r=light(Nw,np.maximum(ao,.4),cv,q,34)
    el=np.arctan2(v[:,2],rh);row=np.floor(el/.21);off=.5*(row%2);u=(th/(2*PI)*16+off)%1;sc_=np.sqrt(((u-.5)*2)**2*.8+0)+0;lip=(el/.21-row)-.42*sc_**2
    L2=L+.05-.18*ss(.22,.0,np.abs(lip-.08))+(fbm(q,.14,2)-.5)*.2+.10*(np.random.default_rng(1).random(997)[((row*31+np.floor(th/(2*PI)*16+off)*7).astype(int))%997]-.5)
    c=ramp(L2,'#4a0f3c','#a3263f','#e8503f','#ff8a55','#ffc890')
    c=mix(c,p_brass(q,N,Nw,ao,cv),ss(.045,.03,np.abs(v[:,2]))*ss(.47,.485,rh))
    c=mix(c,'#ffe0ae',ss(.60,.68,fbm(q,.10,12))*.55);ins=ss(.522,.505,s);return mix(c,ramp(.55+.4*L,'#b8431f','#ff9a2e','#ffe07a'),ins)
part('dome',f_dome,((-.63,-.63,.90),(.63,.63,1.50)),.0165,760,None,p_dome,[(TOP,'top')],1.)
part('finial',mesh=lathe([(.001,1.36),(.10,1.38),(.075,1.43),(.04,1.46),(.095,1.53),(.095,1.58),(.03,1.64),(.018,1.74),(.001,1.86)],9),paint=p_brass,inst=[(TOP,'top')],w=.7)
# the hanging lamp (origin = hook under the dome)
def lampmesh():
    ms=[tube([(0,0,.10),(0,0,-.24)],.018,5),lathe([(.001,-.20),(.07,-.215),(.10,-.26),(.20,-.30),(.215,-.335),(.17,-.34)],10),lathe([(.15,-.775),(.17,-.79),(.12,-.83),(.04,-.86),(.001,-.90)],10)]
    for i in range(5):
        a=i/5*2*PI+PI/5;ms.append(tube([pol(a,.19,-.33),pol(a,.262,-.47),pol(a,.255,-.63),pol(a,.16,-.79)],.016,4,False))
    return join(ms)
LAMP=TOP@tr(0,0,LAMPZ)
part('lampcage',mesh=lampmesh(),paint=p_brass,inst=[(LAMP,'lamp')],w=.7,ao=False)
part('lampcore',mesh=lathe([(.001,-.32),(.15,-.335),(.222,-.43),(.238,-.55),(.21,-.68),(.13,-.79),(.001,-.81)],12),inst=[(LAMP,'lamp')],mat='lamp',ao=False)
_sh=[];_rg=np.random.default_rng(9)
for i in range(8):
    a0=i/8*2*PI-PI+PI/8;a1=a0+2*PI/8;b=len(_sh)
    if abs((a0+a1)/2)<.3: hs=(.05,.12,.06)
    else: hs=_rg.uniform(.04,.20,3)
    A0,A1=np.array(pol(a0,.418,.36)),np.array(pol(a1,.418,.36));Q=[A0,A1]+[A0+(A1-A0)*k+np.array((0,0,h)) for k,h in zip((1,.55,0),hs)]
    Q=np.array(Q);_sh.append((np.vstack([Q,Q*(.985,.985,1)]),np.array([(0,1,2),(0,2,3),(0,3,4),(6,5,7),(7,5,8),(8,5,9)])))
part('shards',mesh=join(_sh),inst=[(TOP,'top')],mat='glass',ao=False)
part('panes',mesh=join([panemesh(w) for w in WINS]),inst=[(TW,'shell')],mat='glass',ao=False)
# ------------------------------------------------------------------ dressing
def surf(th,z,off=0.):   # point on the tower
    R=rad(np.array([z]))[0]+off;return np.array([np.sin(th)*R+.075*np.sin(np.clip(z,0,HT)*PI/HT),-np.cos(th)*R,z])
def onto(M,o,n,s,spin=0):  # frame on a surface, z along the normal
    n=np.array(n,float);n/=np.linalg.norm(n);x=np.cross((0,1,.3),n);x/=np.linalg.norm(x);m=np.eye(4);m[:3,0]=x;m[:3,1]=np.cross(n,x);m[:3,2]=n;m[:3,3]=o;return M@m@rot('z',spin)@sc(s)
def barn():
    seg=8;prof=[(1.,-.15),(.86,.22),(.62,.66),(.47,.80),(.33,.70),(.26,.35),(.001,.28)];V,Fc=lathe(prof,seg);k=np.tile(np.arange(seg),len(prof));V[:,:2]*=(1+.10*np.where(k%2,1,-1)*np.repeat([1,1,.8,.6,.4,.2,0],seg))[:,None];return V,Fc
def p_barn(q,N,Nw,ao,cv):
    rh=np.hypot(q[:,0],q[:,1]);z=q[:,2];th=np.arctan2(q[:,0],q[:,1]);L=.42+.45*z+.12*np.sin(th*8)+.06*(noise(q,.15)-.5);c=ramp(L,'#4a2f63','#9a7f9d','#e3cdbd','#fff7e4')
    return mix(c,ramp(1-ss(.0,.35,rh),'#3b1440','#7d2a55'),ss(.40,.30,rh)*ss(.2,.4,z))
bi=[]
_r=np.random.default_rng(12)
for th,z,n in((-1.35,.62,5),(1.30,.75,4),(2.7,.22,5),(-2.6,.34,4),(-.72,.98,3)):
    for i in range(n):
        a=th+_r.normal()*.17;zz=z+_r.normal()*.09;s=_r.uniform(.04,.10)*(1.25 if i==0 else 1);o=surf(a,zz,-.005);bi.append((onto(TW,o,(np.sin(a),-np.cos(a),.15),s,_r.uniform(0,90)),'shell'))
for x,y,z,s in((.20,.22,.12,.085),(.30,.235,-.02,.065),(.13,.19,.02,.05),(.36,.20,.14,.045)):
    p0=np.array([[x,y,z]],F)
    for _ in range(6): g=grad(f_palm,p0,.02);p0=p0-g*f_palm(p0)[:,None]
    for M,b,k in((PB,'clawR',1),): bi.append((onto(M,p0[0]-g[0]*.008,g[0],s),b))
for x,y,z,s in((.40,-.52,1.05,.075),(.50,-.60,.98,.055),(-.42,-.40,1.05,.06)):
    p0=np.array([[x,y,z]],F)
    for _ in range(8): g=grad(f_cara,p0,.02);p0=p0-g*f_cara(p0)[:,None]
    bi.append((onto(np.eye(4),p0[0]-g[0]*.006,g[0],s),'body'))
part('barn',mesh=barn(),paint=p_barn,inst=bi,w=2.2/9)          # w: texture share (its own units are 1 = full size)
def f_star(p):
    d=sphere(p*A(1,1,1.6),(0,0,0),.10)
    for i in range(5):
        a=i/5*2*PI+.25;t=(np.cos(a)*.27,np.sin(a)*.27,-.01);d=smin(d,cone(p,(0,0,.01),t,.085,.028),.05)
    return d
def p_star(q,N,Nw,ao,cv):
    L,_=light(N,np.ones(len(q),F),cv,q,41,up=.35);c=ramp(L-.10,'#5a0f55','#b01f78','#f0408c','#ff7f9c','#ffc0b0');rh=np.hypot(q[:,0],q[:,1]);a=(np.arctan2(q[:,1],q[:,0])-.25)/(2*PI)*5;f=np.abs(a-np.round(a))*rh*1.25
    dots=ss(.017,.011,np.hypot((rh%.052)-.026,f));return mix(c,'#fff0c0',dots*.95*ss(0,.3,N[:,2]))
a_=-.62;part('star',f_star,((-.36,-.36,-.1),(.36,.36,.12)),.016,190,None,p_star,[(onto(TW,surf(a_,.86,.012),(np.sin(a_),-np.cos(a_),.12),.86,10),'shell')],.9,ao=False)
# rope around the tower and a float
def ropep():
    t=np.linspace(0,1,40);th=-2.4+t*2*PI*1.45;return np.array([surf(a,.90+.10*k*1.4+.045*np.sin(a*1.0+1),.022) for a,k in zip(th,t)])
rp=ropep();e=rp[0];rope=join([tube(rp,.030,5),tube([rp[0],rp[0]+(-.05,.05,-.10),rp[0]+(-.08,.07,-.30)],.024,5)])
def p_rope(q,N,Nw,ao,cv):
    th=np.arctan2(q[:,0],-q[:,1]);s=(th*.75+q[:,2]*1.1)/.055;k=np.abs((s%1)-.5)*2;L=.35+.30*N[:,2]*.5+.5*(1-k**3)*.7;return ramp(L,'#4a2136','#a0643c','#e3b061','#fff0b4')
part('rope',mesh=rope,paint=p_rope,inst=[(TW,'shell')],w=.55,ao=False)
FL=e+np.array((-.10,.08,-.40))
def p_float(q,N,Nw,ao,cv): L,_=light(Nw,ao*0+1,cv*0,q,44);b=np.abs(q[:,2])<.045;return np.where(b[:,None],ramp(L+.2,'#8a6a80','#fff4dc'),ramp(L+.08,'#0d2b57','#1f6fa0','#57c4d8','#d0fff0'))
part('float',mesh=lathe([(.001,-.135),(.08,-.11),(.125,-.05),(.13,.03),(.09,.10),(.03,.135),(.001,.15)],10),paint=p_float,inst=[(TW@tr3(FL),'float')],w=.8,ao=False)
# seaweed: ribbon in its own space (x along 0..1, y across), bent onto a path
def ribbon(n=9):
    V=[];Fc=[];wd=lambda t:.5*np.sin(PI*min(max(t*.93+.05,0),1))**.6
    for i in range(n+1):
        t=i/n;w=wd(t);r=.18*np.sin(t*15);V+=[(t,-w,r),(t,0,.16),(t,w,-r),(t,0,-.10)]
    for i in range(n):
        for k in range(4): a=i*4+k;b=i*4+(k+1)%4;Fc+=[(a,b+4,b),(a,a+4,b+4)]
    return np.array(V),np.array(Fc)
def p_weed(q,N,Nw,ao,cv):
    t=q[:,0];y=np.abs(q[:,1])*2;L=.22+.55*t+.16*np.sin(t*15+y*3)+.12*(noise(q*A(9,1,1),.25)-.5)+.12*(q[:,2]>0);c=ramp(L,'#0c3340','#14684f','#3fae4c','#a6dc4e','#f4f79a');return mix(c,'#e9f58f',ss(.16,.05,y)*.55)
WEEDS=[]   # (name, frame matrix, path points in that frame, width, base bone)
def gw(a,z,l,w,dx=0,out=.06):   # hangs from the gallery edge
    p=[np.array(pol(a,.70,.295)),np.array(pol(a,.88,.29)),np.array(pol(a+dx*.3,.93,.12)),np.array(pol(a+dx*.6,.90,-l*.5)),np.array(pol(a+dx,.88+out,-l))];return p
def tw_(a,z,l,dx=0):
    p=[surf(a,z,.0)]+[surf(a+dx*k,z-l*k+.03*(k==0),.05+.05*np.sin(k*3)) for k in(.12,.4,.7,1.)];return p
WEEDS+=[('g1',TOP,gw(-.75,0,.55,.2,.12),.17,'top'),('g2',TOP,gw(-.52,0,.36,.2,-.05),.14,'top'),('g3',TOP,gw(1.55,0,.60,.2,-.15),.17,'top'),('g4',TOP,gw(2.95,0,.45,.2,.1),.16,'top')]
WEEDS+=[('b1',TW,tw_(-1.75,.62,.62,.12),.19,'shell'),('b2',TW,tw_(-1.98,.55,.45,-.15),.15,'shell'),('b3',TW,tw_(2.35,.50,.62,.15),.19,'shell'),('b4',TW,tw_(1.0,.78,.42,-.1),.15,'shell')]
cp=[np.array(v) for v in((.30,.10,.33),(.34,.22,.30),(.36,.29,.12),(.36,.30,-.12),(.38,.28,-.34))]
WEEDS+=[('c1',PB,cp,.15,'clawR')]
def bendto(M,path,width,V):
    c=bez(path,33);t=np.clip(V[:,0],0,1)*32;i=np.minimum(t.astype(int),31);f=(t-i)[:,None];o=c[i]*(1-f)+c[i+1]*f;T=c[i+1]-c[i];T/=np.linalg.norm(T,axis=1)[:,None]
    ctr=np.array([0,0,path[0][2]]) if abs(M[2,2])>.7 and M is not PB else np.array([.3,0,0]);nn=o-ctr;nn[:,2]*=.2;nn-=T*(nn*T).sum(1)[:,None];nn/=np.linalg.norm(nn,axis=1)[:,None];sd=np.cross(nn,T)
    q=o+sd*V[:,1:2]*width+nn*V[:,2:3]*width*.8+nn*.012;return q@M[:3,:3].T+M[:3,3]
part('weed',mesh=ribbon(),paint=p_weed,inst=[((lambda V,M=M,pa=pa,w=w:bendto(M,pa,w,V)),('weed',n,b)) for n,M,pa,w,b in WEEDS],w=.8,ao=False)
# antennae: canonical tube along x
ANTP=[np.array(v) for v in((.10,-1.08,.92),(.20,-1.45,1.25),(.55,-1.75,1.70),(1.02,-1.72,1.50))]
def antm(): return tube([(k,0,0) for k in np.linspace(0,1,9)],np.linspace(.030,.008,9),5)
def antb(V,s=1):
    c=bez(ANTP,33);t=np.clip(V[:,0],0,1)*32;i=np.minimum(t.astype(int),31);f=(t-i)[:,None];o=c[i]*(1-f)+c[i+1]*f;T=c[i+1]-c[i];T/=np.linalg.norm(T,axis=1)[:,None];sd=np.cross(T,(0,0,1.));sd/=np.linalg.norm(sd,axis=1)[:,None];u=np.cross(sd,T);q=o+sd*V[:,1:2]+u*V[:,2:3];q[:,0]*=s;return q
def p_ant(q,N,Nw,ao,cv): t=q[:,0];c=ramp(.45+.25*N[:,2]+.1*t,*CRAB);return mix(c,'#ffe3ae',ss(.3,.7,.5+.5*np.sin(t*42))*.8)
part('ant',mesh=antm(),paint=p_ant,inst=[((lambda V:antb(V,1)),('ant','L','body')),((lambda V:antb(V,-1)),('ant','R','body'))],w=.6,ao=False)
