from rigx import *
C=Model('frost_titan',3.7);part=C.part;C.tone=(1.12,1.12,1.10);C.sat=1.18
C.mat('core','#1fb8ff',1.25)
ICE=('#122a78','#1f62c0','#4aa8ec','#a4e4fa','#f4ffff');SNOW=('#6a78c8','#a8b8ec','#e4ecfa','#fffcf0');WOOD=('#2c1230','#6a3238','#a8623a','#dc9c54','#ffd892');RED=('#4a0a30','#9c1636','#dc3044','#ff6e58','#ffb890');STEEL=('#241c50','#55608e','#9cb4cc','#eef2e4')
def p_ice(seed,base=0.,snow=.62):
    def f(q,N,Nw,ao,cv):
        L=.44+.34*Nw[:,2]-.16*Nw[:,0]-.10*Nw[:,1]-(1-np.maximum(ao,.25))*.42+base+.16*(fbm(q,.45,seed)-.5);c=ramp(L,*ICE)
        v=np.abs(fbm(q*A(1,1,.6),.42,seed+3)-.5);c=mix(c,'#f0ffff',ss(.013,.003,v)*.6);c=mix(c,'#0e2470',ss(.10,.03,np.abs(noise(q,.5,seed+9)-.5))*ss(.0,-.5,Nw[:,2])*.35)
        s=ss(snow,snow+.12,Nw[:,2]+.35*(noise(q,.16,5)-.5));return mix(c,ramp(.55+.3*Nw[:,2]+.2*(noise(q,.2)-.5),*SNOW),s*(snow<1))
    return f
def lumps(name,ls,bone,mir=None,seed=1,w=.8,base=0.,snow=.62,ao=True):
    m=[chunk(l[0],l[1],l[2],seed*31+i,frame_z((0,0,0),l[3]) if len(l)>3 else None,.18) for i,l in enumerate(ls)];inst=[(I4,bone)]+([(MIR,mir)] if mir else []);part(name,mesh=join(m),paint=p_ice(seed,base,snow),inst=inst,w=w,sharp=8,ao=ao)
HIP=(.36,.22,1.02);KN=(.46,-.02,.64);AN=(.46,.16,.26)
SH=(.92,-.05,2.12);WR=(1.10,-.42,.62);LA=(.86,.90);EL=tuple(reach(SH,WR,*LA,(.75,.65,.1)))
lumps('chest',[((0,.0,1.95),(.80,.60,.60),34),((0,-.28,1.72),(.52,.36,.36),20),((.45,-.22,2.02),(.42,.38,.36),18),((-.45,-.22,2.02),(.42,.38,.36),18)],'chest',seed=1,w=.9)
lumps('belly',[((0,.12,1.36),(.50,.42,.38),24),((0,.20,1.08),(.46,.36,.28),22)],'hips',seed=2,snow=2.)
lumps('shoulder',[((.98,-.02,2.20),(.46,.46,.44),26),((1.20,.05,2.06),(.26,.30,.32),14)],'arm1L','arm1R',seed=3,w=.8)
mid=lambda a,b,t:tuple(np.array(a)+(np.array(b)-a)*t)
AX=np.array(WR)-EL;AU=np.array(EL)-SH
lumps('uparm',[(mid(SH,EL,.60),(.25,.25,.48),20,AU)],'arm1L','arm1R',seed=4,snow=2.,w=.6)
lumps('forearm',[(mid(EL,WR,.42),(.36,.38,.60),28,AX),(mid(EL,WR,.80),(.40,.40,.30),20,AX),(mid(EL,WR,.02),(.25,.26,.24),14)],'arm2L','arm2R',seed=5,w=.8)
lumps('fist',[((1.10,-.46,.38),(.34,.35,.35),22)]+[((1.10+x,-.74,.24+z),(.115,.15,.17),12) for x,z in((-.21,.02),(-.02,.0),(.18,.02))]+[((.80,-.52,.36),(.11,.16,.14),10)],'handL','handR',seed=6,w=.8)
lumps('thigh',[(mid(HIP,KN,.5),(.28,.30,.40),20)],'leg1L','leg1R',seed=7,snow=2.,w=.6)
lumps('shin',[(mid(KN,AN,.5),(.25,.26,.36),18)],'leg2L','leg2R',seed=8,snow=2.,w=.6)
lumps('foot',[((.46,.04,.17),(.27,.36,.18),20)]+[((.46+x,-.32,.12),(.10,.14,.12),10) for x in(-.17,.0,.17)],'footL','footR',seed=9,snow=2.,w=.6)
# ---------------------------------------------------------------- head: heavy brow, icicle beard, small bright eyes
HC=np.array((0,-.66,2.12));HM=tr3(HC)@rot('x',-14)
hm=[chunk((0,.05,.10),(.34,.33,.30),26,501),chunk((0,-.16,-.16),(.27,.24,.16),18,502),chunk((.15,-.26,.115),(.19,.13,.085),12,503),chunk((-.15,-.26,.115),(.19,.13,.085),12,504),chunk((0,-.33,-.01),(.075,.09,.11),10,505)]
part('head',mesh=join(hm),paint=p_ice(11,.06,.60),inst=[(HM,'head')],w=1.3,sharp=8)
part('sock',mesh=join([mv(frame_z((s*.145,-.262,.0),(s*.22,-1,.15)),disc(.10,.0,8,.0)) for s in(1,-1)]),paint=lambda q,*a:np.tile(hexc('#0c1a5a'),(len(q),1)),inst=[(HM,'head')],w=.4,ao=False)
part('eyes',mesh=join([mv(frame_z((s*.145,-.275,-.005),(s*.22,-1,.15)),prism([(-.075,-.030),(.0,-.045),(.075,-.020),(.075,.020+.03*(s>0)),(-.075,.020+.03*(s<0))],-.01,.022)) for s in(1,-1)]),inst=[(HM,'head')],mat='core',ao=False)
def spike(o,n,r,l,seg=5): return mv(frame_z(o,n),lathe([(r*.7,-r*.8),(r,0),(r*.55,l*.55),(.001,l)],seg))
part('beard',mesh=join([spike((x,-.27+.6*x*x,-.22),(x*.6,-.35,-1),.065,l) for x,l in((-.20,.22),(-.10,.34),(.0,.46),(.10,.36),(.20,.24))]),paint=p_ice(12,.14,2.),inst=[(HM,'jaw')],w=.7,sharp=20,ao=False)
part('horn',mesh=join([tube(bez([(.26,.05,.18),(.46,.05,.30),(.56,-.06,.52)],4),np.array([.115,.09,.055,.004]),5,True)]),paint=p_ice(13,.10,2.),inst=[(HM,'head'),(HM@MIR,'head')],w=.7,sharp=25,ao=False)
# icicles under the forearms
part('drip',mesh=join([spike(np.array(mid(EL,WR,t))+(x,.18,-.24),(x*.4,.25,-1),.07,l,4) for t,x,l in((.15,-.08,.30),(.35,.08,.36),(.55,-.04,.26))]),paint=p_ice(14,.10,2.),inst=[(I4,'arm2L'),(MIR,'arm2R')],w=.6,sharp=20,ao=False)
# the cold heart shows through a crack in his chest
part('heart',mesh=mv(frame_z((0,-.60,1.80),(0,-1,.10)),prism([(-.05,-.24),(.10,-.12),(.03,-.02),(.16,.10),(.02,.25),(-.04,.08),(-.17,.12),(-.07,-.04)],-.10,.030)),inst=[(I4,'chest')],mat='core',ao=False)
part('heartrim',mesh=mv(frame_z((0,-.585,1.80),(0,-1,.10)),prism([(-.06,-.34),(.17,-.16),(.10,-.03),(.25,.12),(.03,.34),(-.06,.17),(-.27,.19),(-.14,-.05)],-.30,.005)),paint=lambda q,*a:np.tile(hexc('#0c1a5a'),(len(q),1)),inst=[(I4,'chest')],w=.5,ao=False)
# snow heaped on his back and shoulders
part('snow',lambda p:smin(smin(ell(p,(0,.16,2.42),(.60,.40,.17)),ell(p,(.42,.10,2.40),(.34,.32,.13)),.12),smin(ell(p,(-.42,.12,2.42),(.36,.32,.14)),ell(p,(0,.42,2.18),(.44,.18,.26)),.12),.12),((-.95,-.4,1.8),(.95,.75,2.75)),.035,230,None,lambda q,N,Nw,ao,cv:ramp(light(Nw,np.maximum(ao,.5),cv,q,15)[0]+.22,*SNOW),[(I4,'chest')],.7)
# ---------------------------------------------------------------- the big idea: every hero who fought him left a weapon frozen in his back
def sword_(L=1.05,w=.085): return join([(lambda m:(np.stack([m[0][:,0],m[0][:,2],m[0][:,1]],1),m[1][:,::-1]))(prism([(-w,-.45),(w,-.45),(w,L*.30),(-w,L*.30)],-.028,.028)),mv(tr(0,0,L*.32),prism([(-.24,-.045),(.24,-.045),(.24,.045),(-.24,.045)],-.04,.04)),mv(tr(0,0,L*.36),lathe([(.042,0),(.042,.26)],6)),mv(tr(0,0,L*.36+.31),ball(.075,7,4))])
def p_sword(cols):
    def f(q,N,Nw,ao,cv):
        z=q[:,2];c=ramp(.45+.3*Nw[:,2]-.2*Nw[:,0]+.25*np.abs(q[:,0])/.085*.5,*STEEL);c=np.where((z>.28)[:,None],brass(q,N,Nw,ao*0+1,cv,base=.14,verd=1),c);h=(z>.385)*(z<.63);c=np.where(h[:,None],ramp(.45+.3*np.sin(z*70),*cols),c);return mix(c,'#e8fbff',ss(.12,-.05,z)*.55)
    return f
W1=frame_z((-.34,.34,2.42),(-.55,.42,1.),spin=20)@sc(1.08);W2=frame_z((.12,.52,2.34),(.10,.75,1.),spin=-30)@sc(.92)
part('swA',mesh=sword_(),paint=p_sword(RED),inst=[(W1,'chest')],w=.6,ao=False,sharp=35);part('swB',mesh=sword_(.95,.07),paint=p_sword(('#0f3a4a','#1f8a7a','#7ae0b0')),inst=[(W2,'chest')],w=.6,ao=False,sharp=35)
# a battle axe
def axe(): 
    bl=[(.0,-.13),(.20,-.24),(.33,-.20),(.38,.0),(.33,.20),(.20,.24),(.0,.13)];b1=prism(bl,-.03,.03,.0);m=lambda M:(np.stack([M[0][:,0],M[0][:,2],M[0][:,1]],1),M[1][:,::-1]);b2=(b1[0]*np.array((-1,1,1)),b1[1][:,::-1]);return join([lathe([(.045,-.4),(.045,1.0),(.001,1.03)],6),mv(tr(0,0,.80),m(b1)),mv(tr(0,0,.80),m(b2)),mv(tr(0,0,.80),lathe([(.085,-.14),(.085,.14)],7))])
part('axe',mesh=axe(),paint=lambda q,N,Nw,ao,cv:np.where((np.hypot(q[:,0],q[:,1])<.055)[:,None],ramp(.45+.25*np.sin(q[:,2]*26),*WOOD),np.where((np.abs(q[:,0])<.09)[:,None],brass(q,N,Nw,ao*0+1,cv,base=.1,verd=1),mix(ramp(.40+.3*Nw[:,2]-.2*Nw[:,0],*STEEL),'#fffbe8',ss(.27,.32,np.abs(q[:,0]))))),inst=[(frame_z((.46,.30,2.36),(.62,.30,1.),spin=35)@sc(1.05),'chest')],w=.7,ao=False,sharp=35)
# a spear with a torn red flag
SP=frame_z((-.08,.30,2.46),(-.12,.18,1.));
part('spear',mesh=join([lathe([(.036,-.4),(.036,1.35)],6),mv(tr(0,0,1.35),lathe([(.05,0),(.095,.09),(.001,.40)],4))]),paint=lambda q,N,Nw,ao,cv:np.where((q[:,2]>1.33)[:,None],ramp(.5+.35*Nw[:,2]-.25*Nw[:,0],*STEEL),ramp(.5+.2*np.sin(q[:,2]*22),*WOOD)),inst=[(SP,'chest')],w=.6,ao=False,sharp=30)
def flag():
    V=[];n=6
    for i in range(n):
        x=.03+.62*i/(n-1);w=.05*np.sin(i*1.5);h0=.80+(.05*i/(n-1));h1=1.28-.05*i/(n-1);mid_=(h0+h1)/2;zz=[(h0+(.10 if i==n-1 else 0)),mid_+(-.14 if i==n-1 else 0),(h1-(.02 if i==n-1 else 0))]
        for z in zz: V.append((x-(.16 if (i==n-1 and z==zz[1]) else 0),w,z))
    m=len(V);V=V+[(x,y+.02,z) for x,y,z in V];Fc=[]
    for i in range(n-1):
        for k in range(2): a=i*3+k;Fc+=[(a,a+3,a+4),(a,a+4,a+1)];Fc+=[(m+a,m+a+4,m+a+3),(m+a,m+a+1,m+a+4)]
    for i in range(n-1): a=i*3;Fc+=[(a,m+a,m+a+3),(a,m+a+3,a+3),(a+2,a+5,m+a+5),(a+2,m+a+5,m+a+2)]
    e=(n-1)*3;
    for k in range(2): Fc+=[(e+k,m+e+k,m+e+k+1),(e+k,m+e+k+1,e+k+1)]
    return np.array(V),np.array(Fc)
def p_flag(q,N,Nw,ao,cv): z=(q[:,2]-1.04);x=q[:,0];c=ramp(.46+.22*np.cos((x-.03)/.62*5*1.5)+.10*(noise(q,.1)-.5),*RED);return mix(mix(c,'#ffd070',ss(.045,.035,np.abs(np.abs(z)-.17))),'#ffd070',ss(.105,.095,np.abs(x-.24)+np.abs(z)))
part('flag',mesh=flag(),paint=p_flag,inst=[(SP,lambda V:(lambda t:{'chest':1-t,'flag':t})(ss(.05,.35,np.linalg.norm((V-SP[:3,3])-((V-SP[:3,3])@SP[:3,2])[:,None]*SP[:3,2],axis=1))))],w=.8,ao=False,sharp=70)
# a round shield, half sunk
part('shield',mesh=lathe([(.001,-.03),(.36,-.03),(.40,.0),(.38,.045),(.13,.075),(.12,.12),(.001,.16)],14),paint=lambda q,N,Nw,ao,cv:(lambda rh,a:np.where(((rh>.335)|(rh<.135))[:,None],brass(q,N,Nw,ao*0+1,cv,base=.12,verd=1),np.where((np.floor(a/(PI/2))%2==0)[:,None],ramp(.5+.25*Nw[:,2],*RED),ramp(.6+.25*Nw[:,2],'#8a6a80','#f0dcb8','#fff6dc'))))(np.hypot(q[:,0],q[:,1]),np.arctan2(q[:,1],q[:,0])+PI),inst=[(frame_z((.30,.64,2.02),(.35,1,.35)),'chest')],w=.8,ao=False,sharp=45)
# ================================================================ bones
b=C.bone;b('root',None,(0,0,0));b('hips','root',(0,.18,1.05));b('chest','hips',(0,.12,1.50));b('head','chest',(0,-.40,2.10));b('jaw','head',(HM@np.array([0,-.10,-.16,1]))[:3]);b('flag','chest',(SP@np.array([.03,0,1.05,1]))[:3])
for s,f in(('L',lambda v:tuple(v)),('R',mx)):
    b('arm1'+s,'chest',f(SH));b('arm2'+s,'arm1'+s,f(EL));b('hand'+s,'arm2'+s,f(WR));b('leg1'+s,'hips',f(HIP));b('leg2'+s,'leg1'+s,f(KN));b('foot'+s,'leg2'+s,f(AN))
C.ik={'L':('leg1L','leg2L','footL',(.3,-1,0)),'R':('leg1R','leg2R','footR',(-.3,-1,0)),'AL':('arm1L','arm2L','handL',(.75,.65,.1)),'AR':('arm1R','arm2R','handR',(-.75,.65,.1))}
C.spr=[('flag',(SP@np.array([.65,0,1.05,1]))[:3],1.5,.16,40)]
def P_(t,r,chest,head,jaw,L,R,AL,AR,pole=None): d={'hips':dict(t=t,r=r),'chest':chest,'head':head,'jaw':(jaw,0,0),'foot':{'L':L,'R':R,'AL':AL,'AR':AR}};return {**d,'pole':pole} if pole else d
O=((0,0,0),0)
def idle(f,n=80):
    u=f/n;w=w_*u;s2=s_(2*w);kn=bump(u,.45,.60)
    return P_((.04*s_(w),0,-.03+.03*s2),(0,1.2*s_(w),0),(2.5*s2,1.2*s_(w+.5),2*s_(w)),(-2*s2,2*s_(w),12*s_(w+.4)),5+5*s_(2*w-.5),O,O,((.02*s_(w),0,.02*s_(2*w-.4)*0),0),((0,0,.14*kn),-10*kn))
def walk(f,n=36):
    u=f/n;w=w_*u;h1=gait(u,.26,.18,.60,16,12);h2=gait(u+.5,.26,.18,.60,16,12);a1=gait(u+.58,.34,.30,.60,14,14);a2=gait(u+.08,.34,.30,.60,14,14)
    return P_((-.07*s_(w+.8),0,-.02+.05*c_(2*w+2.)),(3+2*s_(2*w),-4.5*s_(w+.8),6*c_(w)),(3*s_(2*w+.8),5*s_(w+.6),-9*c_(w)),(3*s_(2*w),4*s_(w),6*c_(w)),8+5*s_(2*w),((0,h1[0],h1[1]),h1[2]),((0,h2[0],h2[1]),h2[2]),((0,a1[0],a1[1]),a1[2]),((0,a2[0],a2[1]),a2[2]))
def run(f,n=22):    # a heavy bounding charge on his knuckles
    u=f/n;w=w_*u;h1=gait(u,.42,.34,.45,34,18);h2=gait(u+.12,.42,.34,.45,34,18);a1=gait(u+.50,.52,.42,.45,24,20);a2=gait(u+.64,.52,.42,.45,24,20)
    return P_((0,-.06,.04+.13*c_(w-.7)),(8+8*s_(w+.3),3*s_(w),0),(-10*s_(w+1.),0,4*s_(w)),(7*s_(w+1.5)-6,0,0),12+8*s_(w),((0,h1[0]-.05,h1[1]),h1[2]),((0,h2[0]-.05,h2[1]),h2[2]),((0,a1[0]-.10,a1[1]),a1[2]),((0,a2[0]-.10,a2[1]),a2[2]))
_h=pw((0,0,0,-.03,0,0,0,4),(5,0,.22,.10,-14,-16,-10,14),(8,0,.24,.18,-18,-24,-14,28),(9.5,0,-.05,.05,4,2,0,26),(11,0,-.34,-.22,20,22,-10,16),(16,0,-.33,-.20,19,21,-8,10),(24,0,-.14,-.06,7,7,0,4),(33,0,0,-.03,0,0,0,4),(38,0,0,-.03,0,0,0,4))
_a=pw((0,0,0,0,0),(4,-.05,.10,.60,-20),(6.5,-.35,.10,2.0,-120),(8,-.45,.20,2.45,-150),(9.5,-.55,-.70,1.8,-80),(11,-.62,-1.15,.0,0),(16,-.62,-1.13,.0,0),(22,-.35,-.75,.16,0),(30,.0,-.05,.05,0),(33,0,0,0,0),(38,0,0,0,0))
_po=pw((0,.75,.65,.1),(6.5,1.,-.1,.1),(9.5,1.,-.2,.3),(12,1.,.3,.4),(26,.8,.6,.1),(38,.75,.65,.1))
def attack(f):
    h=_h(f);a=_a(f);p=_po(f);k=float(ss(8,11,np.float64(f))*(1-ss(22,31,np.float64(f))));hp=float(bump(f,6,11.5));m=lambda x:((x*a[0],a[1],a[2]),a[3])
    return P_(tuple(h[:3]),(h[3],0,0),(h[4],0,0),(h[5],0,0),float(h[6]),((0,-.24*k,.16*hp),0),((0,-.10*k,.10*hp),0),m(1),m(-1),{'AL':tuple(p),'AR':(-p[0],p[1],p[2])})
C.clips={'idle':(idle,80,True),'walking':(walk,36,True),'running':(run,22,True),'attack':(attack,38,False)}
