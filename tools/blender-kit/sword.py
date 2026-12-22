from parts import *     # tools and helpers
P.clear()
AOBOX=(.09,A(-2.6,-1.2,-.4),np.array([58,27,120]));GROUND=False;TONE=(1.38,1.42,1.26)
SIL=('#1a1c44','#3f4f7d','#7d93b5','#bdd0dc','#eef6f2','#ffffff');BLU=('#08102f','#0c1f56','#12408c','#1d6fbe','#54b4e6','#c0f0ff');GOL=('#3a1230','#8a3a2c','#d98326','#ffc648','#fff0a8')
def lt(N,ao,q,seed,up=.30):   # painted light from the upper left, for a blade seen face on
    v=np.abs(N[:,1])*.10+.16*N[:,2]-.20*N[:,0];return light(np.stack([v*0,v*0,v/up],1).astype(F),ao,v*0,q,seed,up=up)[0]
def chrome(N,ao,cv,q,seed,cols=('#1d2450','#5f7fb4','#2c3f78','#b9d0e6','#7f9cc4','#dcecf6','#ffffff')):
    d=A(-.45,-.42,.79);t=.5+.5*(N@d)+(fbm(q,.8,seed)-.5)*.10+np.clip(cv,-.4,.4)*.35-(1-ao)*.45;return ramp(t,*cols)
def patina(c,q,ao,k=.6): return mix(c,ramp(.4+.5*noise(q,.3),'#1c6f77','#2fb29c','#9fe8c8'),ss(.66,.76,fbm(q,.40,5)+(1-ao)*.20)*k)
# ---- blade: a loft of cross sections; wave-crest hooks above the dome, broad leaf, worn nicks
Z0,Z1=3.55,10.
_w=PchipInterpolator=None
from scipy.interpolate import PchipInterpolator
_prof=PchipInterpolator([3.55,4.0,4.55,4.75,5.0,5.6,6.6,7.6,8.6,9.4,9.8,10.],[.36,.40,.56,.60,.62,.68,.78,.78,.66,.40,.17,.01])
def bw(z): return _prof(np.clip(z,Z0,Z1))
NICK=[(5.95,1,.10,.14),(7.55,-1,.09,.12),(8.55,1,.06,.09),(6.95,-1,.045,.07)]
def edge(z,s):
    w=float(bw(z))
    for n,sd,d,r in NICK:
        if sd==s: w-=d*max(0,1-abs(z-n)/r)
    return max(w,.004)
TH=.17
def blademesh():
    zs=sorted(set(np.round(np.concatenate([np.linspace(Z0,9.4,20),[9.62,9.8,9.92,10.]]+[[n-r,n,n+r] for n,_,_,r in NICK]),3)));V=[];n=8
    for z in zs:
        a,b=edge(z,-1),edge(z,1);w=float(bw(z));i=.60*w;t=TH*min(1,w/.45)*(1-.25*(z-Z0)/(Z1-Z0));g=.40*w;tg=t*.80
        V+=[(-a,0,z),(-i,-t,z),(-g,-tg,z),(g,-tg,z),(i,-t,z),(b,0,z),(i,t,z),(g,tg,z),(-g,tg,z),(-i,t,z)]
    n=10;Fc=[]
    for r in range(len(zs)-1):
        for k in range(n): a=r*n+k;b=r*n+(k+1)%n;Fc+=[(a,b,b+n),(a,b+n,a+n)]
    return np.array(V),np.array(Fc)
def beamw(z): return np.interp(z,[4.05,4.6,6.6,8.0,8.9],[.065,.09,.165,.11,.0])
def p_blade(q,N,Nw,ao,cv):
    z=q[:,2];x=np.abs(q[:,0]);w=bw(z);k=x/np.maximum(w,.02);ao=np.maximum(ao,.55);L=lt(N,ao,q,3);n=fbm(q,.5,2)-.5
    side=np.where(q[:,0]<0,.16,-.10)                                   # one bevel catches the light, the other falls away
    sd_=np.where(q[:,0]<0,1.,-1.);stk=np.sin((z+q[:,0]*1.6)*1.9+1.2*noise(q*A(0,0,1),1.3))        # long diagonal reflections
    c=ramp(.56+.20*sd_+.15*ss(-.2,.6,stk)-.10*ss(.2,.8,-stk)+n*.12,'#1a2250','#465f96','#7f9bc2','#bdd2e4','#eaf4f8','#ffffff')
    c=mix(c,'#ffffff',ss(.90,.965,k)*.8)
    scr=ss(.76,.80,noise(np.stack([q[:,0]*9+z*3,z*1.1,q[:,1]*0],1).astype(F),1.,4));c=mix(c,'#33477c',scr*.45*ss(.6,.66,k))
    core=ss(.625,.60,k);b=beamw(z)
    cb=ramp(.20+.30*ss(3.6,10,z)+n*.22+.10*sd_+.10*ss(.3,.6,k),'#071038','#0c2468','#1444a6','#2070cc','#4fb0ea')
    wv=np.abs(((z*1.15-1.05*np.abs(np.sin(k*2.4)))%1)-.5);cb=mix(cb,'#8fe0ff',ss(.060,.030,wv)*ss(8.9,8.2,z)*.85)
    fade=ss(9.1,7.6,z);cb=mix(cb,'#2f7fd6',ss(b+.30,b+.05,x)*fade*.55)
    c=c*(1-core[:,None])+cb*core[:,None];c=mix(c,ramp(.62+.22*sd_+n*.2,*GOL),ss(.062,.045,np.abs(k-.62)*w)*ss(9.9,9.5,z))
    c=mix(c,ramp(.72+n*.2,*GOL),ss(b+.06,b+.045,x)*(b>.004)*core)
    c=patina(c,q,ao,.8*ss(6.4,4.2,z)*ss(.55,.7,k));return mix(c,'#050a26',ss(4.15,3.9,z)*.6)
part('blade',mesh=blademesh(),paint=p_blade,inst=[(I_:=np.eye(4),'s')],w=1.25);P['blade']['sharp']=24
def beam(sc=1.,up=.0):
    V=[];Fc=[];zs=np.array([4.05,4.6,5.3,6.6,7.3,8.0,8.9])
    for s in(-1,1):
        o=len(V)
        for z in zs: b=float(beamw(z))*sc;w=float(bw(z));t=TH*min(1,w/.45)*(1-.25*(z-Z0)/(Z1-Z0))*.80+.020+up;V+=[(-b,s*(t-.006),z),(0,s*(t+.010),z),(b,s*(t-.006),z)]
        for i in range(len(zs)-1):
            for k in(0,1):
                a=o+i*3+k;q=[(a,a+1,a+4),(a,a+4,a+3)];Fc+=q if s<0 else [f[::-1] for f in q]
    return np.array(V),np.array(Fc)
part('beam',mesh=beam(),inst=[(I_,'s')],mat='glass')
part('beam2',mesh=beam(.42,.014),inst=[(I_,'s')],mat='lamp')
# wave-crest hooks at the base of the blade
def f_hook(p): return horn(p*A(1,1.45,1),[(.20,0,3.95),(1.05,0,3.95),(1.42,0,4.65),(1.02,0,5.35)],.30,.03,10,.10,.8)
def metal(cols,seed,pk=.6,add=0.):
    def f(q,N,Nw,ao,cv):
        L=lt(N,ao,q,seed)+np.clip(cv,-.5,.5)*.45+add+(fbm(q,.4,seed)-.5)*.22;return patina(ramp(L,*cols),q,ao,pk)
    return f
def p_hook(q,N,Nw,ao,cv): c=chrome(Nw,ao,cv,q,5);return mix(c,metal(GOL,6,0,.12)(q,N,Nw,ao,cv),ss(4.72,4.78,q[:,2]))
def hookmesh():
    c=bez([(.18,0,4.02),(1.0,0,3.78),(1.52,0,4.45),(1.12,0,5.45)],11);T=np.gradient(c,axis=0);T/=np.linalg.norm(T,axis=1)[:,None];V=[];Fc=[]
    for i,(p,t) in enumerate(zip(c,T)):
        u=i/10;w=.34*(1-u)**.75*(1+.25*np.sin(u*PI))+.012;h=.24*(1-u)**.8+.01;nn=np.array([t[2],0,-t[0]]);m=p+nn*w*.15;V+=[p+nn*w,m+np.array((0,h,0)),p-nn*w,m-np.array((0,h,0))]
    for i in range(10):
        for k in range(4): a=i*4+k;b=i*4+(k+1)%4;Fc+=[(a,b,b+4),(a,b+4,a+4)]
    V=np.array(V);Fc=np.array(Fc);n=np.cross(V[Fc[:,1]]-V[Fc[:,0]],V[Fc[:,2]]-V[Fc[:,0]]);o=V[Fc].mean(1)-np.repeat(c[:-1],8,0)
    if (n*o).sum()<0: Fc=Fc[:,::-1]
    return V,Fc
def p_hook(q,N,Nw,ao,cv):
    z=q[:,2];c=chrome(Nw,np.maximum(ao,.7),cv,q,5);c=mix(c,'#ffffff',ss(.10,.02,np.abs(q[:,1]))*.45)
    return mix(c,ramp(.55+.45*(N@A(-.4,-.5,.77)),*GOL),ss(4.86,4.90,z))
part('hook',mesh=hookmesh(),paint=p_hook,inst=[(I_,'s'),(MIR,'s')],w=1.);P['hook']['sharp']=35
# ---- guard: a balcony, and two great curling waves for arms
def f_arm2(p):
    q=p*A(1,1.30,1);d=horn(q,[(.30,0,2.34),(1.10,0,1.72),(2.35,0,1.95),(2.42,0,3.20),(1.55,0,3.22)],.33,.10,14,.08,.8)
    d=smin(d,horn(q,[(1.00,0,2.00),(1.55,0,2.25),(1.62,0,2.72)],.17,.03,6,.05),.12)
    for a,b_ in(((1.66,3.12),(1.36,2.92)),((1.84,3.12),(1.70,2.78)),((1.50,3.22),(1.16,3.18))): d=smin(d,cone(q,(a[0],0,a[1]),(b_[0],0,b_[1]),.11,.022),.06)
    return d
CC=A(1.60,0,2.72)
def fd_arm2(p):
    r=ln((p-CC)*A(1,0,1));return f_arm2(p)+(.035*np.exp(-((r-.80)/.05)**2)+.03*np.exp(-((r-.62)/.035)**2))*ss(1.1,1.5,p[:,0])
def p_arm2(q,N,Nw,ao,cv):
    r=ln((q-CC)*A(1,0,1));L=lt(N,ao,q,7)+np.clip(cv,-.5,.5)*.5;c=chrome(Nw,np.maximum(ao,.5),cv,q,7);w=ss(.95,1.45,q[:,0])
    c=mix(c,ramp(L+.02,'#050a26','#0c2468','#1450a8','#2f94d8','#9fe4fa'),ss(.80,.77,r)*w*ss(3.02,2.88,q[:,2]))         # the hollow of the wave
    c=mix(c,ramp(L+.14,*GOL),ss(.055,.035,np.abs(r-.80))*w*ss(3.05,2.9,q[:,2]))
    c=mix(c,ramp(L+.42,'#5f8fc4','#c4e4f4','#ffffff'),ss(2.95,3.08,q[:,2]+.10*(noise(q,.18)-.5))*.9)                              # foam
    return patina(c,q,ao,.6*ss(1.6,.8,q[:,0]))
part('wave',f_arm2,((.0,-.4,1.35),(2.65,.4,3.55)),.05,800,fd_arm2,p_arm2,[(I_,'s'),(MIR,'s')],1.15)
def ov(m,sy): V,Fc=m;V=V.copy();V[:,1]*=sy;return V,Fc
gal=lathe([(.001,1.98),(.34,1.98),(.42,2.08),(.66,2.22),(.74,2.27),(.76,2.38),(.70,2.44),(.52,2.46),(.50,2.53),(.001,2.53)],20)
def p_gal2(q,N,Nw,ao,cv):
    z=q[:,2];L=lt(N,ao,q,8)+(fbm(q,.4,3)-.5)*.2;th=np.arctan2(q[:,0],-q[:,1]);c=ramp(L+.10,*GOL);c=mix(c,ramp(L-.02,*BLU),ss(2.24,2.20,z)*ss(2.04,2.08,z));st=ss(.30,.20,np.abs(((th/(2*PI)*10)%1)-.5));c=mix(c,'#ffe9a0',st*ss(2.28,2.31,z)*ss(2.38,2.35,z));c=c+(hexc('#ffb13a')-c*.3)*(ss(2.42,2.5,z)*.5)[:,None];return patina(c,q,ao,.5)
part('gal',mesh=ov(gal,.78),paint=p_gal2,inst=[(I_,'s')],w=1.);P['gal']['sharp']=40
# ---- lamp room and dome
_c=[]
for i in range(4):
    a=PI/4+i*PI/2;_c.append(tube([(np.sin(a)*r,-np.cos(a)*r*.86,z) for r,z in((.50,2.48),(.62,2.78),(.62,3.12),(.52,3.45))],.085,6,False))
part('cage',mesh=join(_c),paint=lambda q,N,Nw,ao,cv:ramp(.62+.35*N[:,2]-.2*N[:,0]+(noise(q,.2)-.5)*.3,*GOL),inst=[(I_,'s')],w=.8,ao=False)
part('lampcore',mesh=ov(lathe([(.001,2.48),(.28,2.52),(.44,2.74),(.47,2.96),(.42,3.2),(.27,3.42),(.001,3.46)],12),.86),inst=[(I_,'s')],mat='lamp',ao=False)
dm=lathe([(.001,3.36),(.62,3.38),(.72,3.40),(.74,3.50),(.66,3.56),(.63,3.70),(.52,3.90),(.40,4.02),(.42,4.12),(.34,4.2),(.001,4.22)],20)
def p_dome2(q,N,Nw,ao,cv):
    z=q[:,2];L=lt(N,ao,q,9)+(fbm(q,.3,3)-.5)*.2;th=np.arctan2(q[:,0],-q[:,1]*1.25);row=np.floor((z-3.56)/.15);u=((th/(2*PI)*12+.5*(row%2))%1-.5)*2;lip=((z-3.56)/.15-row)-.45*u*u
    c=ramp(L+.06-.22*ss(.25,0,np.abs(lip-.08)),*BLU);g=np.maximum(ss(3.575,3.555,z),ss(3.97,3.99,z));c=mix(c,ramp(L+.14,*GOL),g);return patina(c,q,ao,.45)
part('dome',mesh=ov(dm,.74),paint=p_dome2,inst=[(I_,'s')],w=1.);P['dome']['sharp']=45
# ---- grip: the striped tower, bound in a spiral
def gripr(z): return .245+.075*np.clip((2.-z)/1.45,0,1)**1.4
zz=np.linspace(.55,2.02,8);part('grip',mesh=lathe([(.001,.55)]+[(float(gripr(z)),z) for z in zz]+[(.001,2.02)],12),paint=None,inst=[(I_,'s')],w=1.1,ao=False)
def p_grip(q,N,Nw,ao,cv):
    th=np.arctan2(q[:,0],-q[:,1]);s=(q[:,2]-.55)/.30+th/(2*PI);b=np.floor(s)%2;e=np.minimum(s%1,1-s%1);L=lt(N,ao*0+1,q,10)-.26*ss(.12,.0,e)+.12*ss(.2,.4,e)+(fbm(q,.2,3)-.5)*.2
    st=.05*np.sin((s*9)*2*PI);return np.where((b==0)[:,None],ramp(L+.10+st*.5,'#4a2f5c','#a07c86','#e8cba4','#fff2d2','#fffbea'),ramp(L-.02+st,*BLU))
P['grip']['paint']=p_grip
part('ring',mesh=join([lathe([(.24,1.92),(.33,1.95),(.36,2.02),(.33,2.08),(.24,2.1)],12),lathe([(.24,.42),(.40,.46),(.43,.55),(.40,.64),(.30,.68)],12)]),paint=metal(GOL,12,.4,.12),inst=[(I_,'s')],w=.8,ao=False)
# ---- pommel: a drop of sea glass held in a gold claw
def p_gem(q,N,Nw,ao,cv): L=.45-.35*(q[:,2]-.22)/.3*.5+.25*N[:,2]-.12*N[:,0];c=ramp(L,'#073a4f','#0f7f8c','#33c9b4','#b8fbe0');return mix(c,'#ffffff',ss(.94,.965,N@(A(-.5,-.75,.45)/np.linalg.norm(A(-.5,-.75,.45)))))
part('gem',mesh=lathe([(.001,-.02),(.13,.0),(.27,.12),(.33,.27),(.30,.42),(.2,.5)],12),paint=p_gem,inst=[(I_,'s')],w=1.,ao=False)
_g=[tube([(np.sin(a)*r,-np.cos(a)*r,z) for r,z in((.37,.50),(.40,.30),(.32,.10),(.20,.02))],(.075,.07,.06,.035),5) for a in(PI/4,3*PI/4,-PI/4,-3*PI/4)]
part('claws',mesh=join(_g),paint=metal(GOL,13,.3,.14),inst=[(I_,'s')],w=.7,ao=False)
b_=[]
for x,y,z,s in((.66,-.36,3.62,.13),(.50,-.50,3.60,.09),(.95,-.24,2.16,.13),(1.12,-.27,2.10,.085),(-.85,.27,2.2,.12),(-.52,.42,3.64,.10)):
    n=(x*.25 if z<3 else x,y,.25);b_.append((onto(I_,(x*(1 if z<3 else .95),y*.98,z),n,s,40*x),'s'))
part('barn',mesh=barn(),paint=p_barn,inst=b_,w=2.2/9*3)
