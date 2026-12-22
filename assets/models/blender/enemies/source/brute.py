from rigx import *
C=Model('basalt_brute',2.5);part=C.part;C.tone=(1.22,1.34,1.30);C.sat=1.16
C.mat('lava','#ff4408',1.7)
BAS=('#0c0a22','#232850','#465488','#8296bc','#d6e2e4');TOP=('#2a2e58','#5a6a9a','#94a8c8','#ccdadc','#fff4dc');IRON=('#2c1030','#7a3040','#c8743c','#ffc060','#fff0b0');LAV=('#7a1430','#e03c1c','#ff8a24','#ffd860')
def cracks(q,seed,s=.34):   # thin veins of lava between the plates of a rock
    r=np.random.default_rng(seed);lo=q.min(0)-s;hi=q.max(0)+s;n=int(np.clip(np.prod((hi-lo)/s)*1.1,12,900));p=(lo+r.random((n,3))*(hi-lo)).astype(F);d,_=cKDTree(p).query(q+(noise(q,.10,seed)[:,None]-.5)*.05,k=2);return d[:,1]-d[:,0]
def rock(seed,s=.34,hot=1.,base=0.):
    def f(q,N,Nw,ao,cv):
        L=.40+.30*Nw[:,2]-.12*Nw[:,0]-.08*Nw[:,1]-(1-np.maximum(ao,.3))*.34+base+.16*(fbm(q,.3,seed)-.5);c=ramp(L,*BAS);k=cracks(q,seed,s);w=.022*(.35+1.1*noise(q,.4,seed+2))*hot;c=mix(c,'#8a1c2c',ss(w*3.2,w*1.1,k)*.75);return mix(c,ramp(1-k/np.maximum(w,1e-4)*.75,*LAV),ss(w*1.15,w*.75,k))
    return f
def hexcol(c,ax,r,z0,z1,spin=0,bev=.06):   # one basalt column along ax, from z0 to z1
    M=frame_z(c,ax,spin=spin);a=2*PI*np.arange(6)/6;rows=[(.001,z0),(r*.92,z0),(r,z0+bev*.6),(r,z1-bev),(r*.84,z1),(.001,z1+.008)];return mv(M,lathe(rows,6))
def p_cols(seed,axis=None,hot=.0):
    """columns: warm light tops, cool sides, lava glow creeping up from below"""
    def f(q,N,Nw,ao,cv):
        L=.40+.12*Nw[:,2]-.18*Nw[:,0]-.14*Nw[:,1]-(1-np.maximum(ao,.3))*.30+.18*(noise(q*A(3,3,.8),.22,seed)-.5);c=ramp(L,*BAS);t=ss(.6,.85,Nw[:,2]);c=mix(c,ramp(.50+.3*(fbm(q,.22,seed+1)-.5)*1.4,*TOP),t);ln_=np.abs(noise(q*A(.6,.6,1),.17,seed+4)-.5);return mix(c,'#120820',ss(.022,.006,ln_)*(1-t)*.6)
    return f
# ---------------------------------------------------------------- the crater: a ring of basalt columns round a lake of lava
R0_=.205;sp_=R0_*np.sqrt(3)*1.035;CC=np.array((0,.10,0));cols=[];rg=np.random.default_rng(8)
for i in range(-2,3):
    for j in range(-2,3):
        if max(abs(i),abs(j),abs(i+j))!=2: continue
        x=sp_*(i+j*.5);y=sp_*j*np.sqrt(3)/2;fr=-y/.7;
        h=2.34+rg.uniform(-.06,.16)+.34*max(0,y/.7)-.26*max(0,fr);lo=1.44+rg.uniform(-.08,.10)+.16*max(0,fr)
        cols.append(hexcol((x+CC[0],y+CC[1],0),(x*.10,y*.10,1),R0_,lo,h,30))
part('cols',mesh=join(cols),paint=p_cols(1),inst=[(I4,'chest')],w=.85,sharp=25)
part('lake',mesh=mv(tr3(CC),lathe([(.001,1.56),(.45,1.58),(.555,1.70),(.555,1.95),(.565,2.06),(.40,2.10),(.001,2.15)],12)),inst=[(I4,'lava')],mat='lava',ao=False)
_cr=[(-.30,.22,.17),(.10,.34,.16),(.36,.10,.15),(.20,-.20,.17),(-.14,-.28,.15),(-.40,-.08,.12),(-.04,.04,.17)]
part('crust',mesh=join([chunk((x+CC[0],y+CC[1],2.135-.13*(x*x+y*y)/.3+.02),(r_,r_*.86,.05),10,60+k,None,.12) for k,(x,y,r_) in enumerate(_cr)]),paint=lambda q,N,Nw,ao,cv:mix(ramp(.32+.35*Nw[:,2],*BAS),'#ff8a24',ss(.55,.2,Nw[:,2])*.8),inst=[(I4,'lava')],w=.6,sharp=10,ao=False)
def lumps(name,ls,bone,mir=None,seed=1,w=.8,s=.34,hot=1.,base=0.):
    m=[chunk(l[0],l[1],l[2],seed*37+i,frame_z((0,0,0),l[3]) if len(l)>3 else None,.16) for i,l in enumerate(ls)];part(name,mesh=join(m),paint=rock(seed,s,hot,base),inst=[(I4,bone)]+([(MIR,mir)] if mir else []),w=w,sharp=8)
lumps('belly',[((0,.06,1.44),(.62,.54,.34),28),((0,.08,1.08),(.44,.34,.24),20)],'hips',seed=2,w=.8)
part('belt',mesh=mv(tr(0,.06,1.19),ring(.455,.065,14,5,1.4)),paint=lambda q,N,Nw,ao,cv:brass(q,N,Nw,ao*0+.9,cv,base=-.02,verd=1,cols=IRON),inst=[(I4,'hips')],w=.5,ao=False)
part('buckle',mesh=mv(frame_z((0,-.42,1.19),(0,-1,0)),lathe([(.19,-.04),(.20,.04),(.13,.08),(.001,.085)],6)),paint=lambda q,N,Nw,ao,cv:mix(brass(q,N,Nw,ao*0+1,cv,base=.12,verd=1),ramp(.5+.5*Nw[:,2]-.3*Nw[:,0],'#0c3a5a','#18a0a8','#7af0dc'),ss(.115,.105,np.hypot(q[:,0],q[:,2]-1.19))),inst=[(I4,'hips')],w=.6,ao=False,sharp=30)
# ---------------------------------------------------------------- head: slung low in front, molten mouth
HC=np.array((0,-.86,1.86));HM=tr3(HC)@rot('x',-17)@sc(1.22)
hm=[chunk((0,.06,.06),(.30,.30,.27),24,701),chunk((.14,-.22,.105),(.185,.12,.075),12,703),chunk((-.14,-.22,.105),(.185,.12,.075),12,704),chunk((0,-.27,-.01),(.07,.08,.09),9,705),chunk((.19,-.12,-.08),(.11,.14,.10),10,706),chunk((-.19,-.12,-.08),(.11,.14,.10),10,707)]
part('head',mesh=join(hm),paint=rock(11,.30,.55,.10),inst=[(HM,'head')],w=1.2,sharp=8)
part('sock',mesh=join([mv(frame_z((s*.135,-.225,.005),(s*.22,-1,.12)),disc(.10,.0,8)) for s in(1,-1)]),paint=lambda q,*a:np.tile(hexc('#1c0818'),(len(q),1)),inst=[(HM,'head')],w=.35,ao=False)
part('eyes',mesh=join([mv(frame_z((s*.135,-.238,.0),(s*.22,-1,.12)),prism([(-.070,-.028),(.0,-.042),(.070,-.028),(.070,.016+.034*(s>0)),(-.070,.016+.034*(s<0))],-.01,.024)) for s in(1,-1)]),inst=[(HM,'head')],mat='lava',ao=False)
jw=[chunk((0,-.10,-.24),(.25,.24,.115),18,711)]+[chunk((x,-.295,-.135),(.040,.035,.085),7,712+i) for i,x in enumerate((-.15,.15))]
part('jaw',mesh=join(jw),paint=rock(12,.3,.4,.08),inst=[(HM,'jaw')],w=.9,sharp=8,ao=False)
part('maw',mesh=mv(HM@tr(0,-.13,-.135),lathe([(.001,-.05),(.17,-.045),(.18,.02),(.001,.04)],8)),inst=[(I4,'jaw')],mat='lava',ao=False)
part('horn',mesh=mv(HM,join([hexcol((s*.24,.06,.16),(s*.55,-.05,.85),.085,-.10,.30,20) for s in(1,-1)])),paint=p_cols(13),inst=[(I4,'head')],w=.6,sharp=25,ao=False)
# ---------------------------------------------------------------- limbs
HIP=(.30,.10,1.02);KN=(.42,-.08,.62);AN=(.42,.10,.24)
SL=(.80,.02,2.02);WL=(1.10,-.42,1.02);LA=(.66,.66);EL=tuple(reach(SL,WL,*LA,(.9,.6,-.1)));SR=mx(SL);WR=(-.98,-.52,1.16);ER=tuple(reach(SR,WR,*LA,(-.9,.6,-.2)))
mid=lambda a,b,t:tuple(np.array(a)+(np.array(b)-a)*t)
for nm,S,E,W in(('L',SL,EL,WL),('R',SR,ER,WR)):
    s=1 if nm=='L' else -1;S,E,W=[np.array(v,float) for v in(S,E,W)];AU=E-S;AF=W-E;ln3=np.linalg.norm(AF)
    lumps('sho'+nm,[(tuple(S+(s*.06,0,.04)),(.33,.33,.32),20),(mid(S,E,.62),(.21,.21,.34),16,AU)],'arm1'+nm,seed=3+s,w=.7)
    M=frame_z(E,AF);cl=[];
    for k in range(6): a=k*PI/3+.3;cl.append(mv(M,hexcol((.17*np.cos(a),.17*np.sin(a),0),(np.cos(a)*.12,np.sin(a)*.12,1),.125,.02-.05*(k%2),ln3*(.86+.10*((k*7)%3)/2),k*17)))
    part('fore'+nm,mesh=join(cl),paint=p_cols(20+s),inst=[(I4,'arm2'+nm)],w=.75,sharp=25)
    part('forein'+nm,mesh=mv(M,lathe([(.001,.06),(.15,.08),(.15,ln3*.80),(.001,ln3*.84)],6)),inst=[(I4,'arm2'+nm)],mat='lava',ao=False)
    part('cuff'+nm,mesh=mv(M@tr(0,0,ln3*.52),ring(.300,.045,12,5,1.7)),paint=lambda q,N,Nw,ao,cv:brass(q,N,Nw,ao*0+.95,cv,base=-.02,verd=1,cols=IRON),inst=[(I4,'arm2'+nm)],w=.5,ao=False)
lumps('fistL',[((1.10,-.49,.93),(.23,.24,.25),18)]+[((1.10+x,-.68,.86),(.085,.12,.13),9) for x in(-.15,.0,.15)]+[((.90,-.57,.95),(.085,.13,.10),8)],'handL',seed=6,w=.7,s=.3,hot=.6)
lumps('thigh',[(mid(HIP,KN,.45),(.25,.27,.36),18)],'leg1L','leg1R',seed=7,w=.6,s=.3);lumps('shin',[(mid(KN,AN,.5),(.24,.25,.34),16)],'leg2L','leg2R',seed=8,w=.6,s=.3)
lumps('foot',[((.42,-.02,.15),(.25,.33,.16),18)]+[((.42+x,-.34,.11),(.095,.13,.11),9) for x in(-.16,.0,.16)],'footL','footR',seed=9,w=.6,s=.3,hot=.6)
# ---------------------------------------------------------------- the hammer: a bundle of columns on a wrapped iron shaft (local z = up the shaft)
HA=np.array((-.12,-1.,-.10));HAX=frame_z(np.array(WR)+(-.0,-.06,-.04),HA);HL_=1.02
lumps('fistR',[((WR[0],WR[1]-.05,WR[2]-.04),(.23,.23,.22),18)]+[tuple([tuple((HAX@np.array([dx,.17,z,1]))[:3]),(.13,.10,.075),9]) for dx,z in((.05,-.13),(.05,.0),(.05,.13))],'handR',seed=16,w=.7,s=.3,hot=.6)
part('shaft',mesh=mv(HAX,join([lathe([(.001,-.62),(.085,-.60),(.095,-.50),(.055,-.46),(.055,HL_+.30),(.001,HL_+.31)],7)])),paint=lambda q,N,Nw,ao,cv:(lambda z:mix(ramp(.40+.25*Nw[:,2]+.28*np.sin(z*46),'#2c1028','#6a2a34','#b0603c','#e8a868'),brass(q,N,Nw,ao*0+1,cv,base=.1,verd=1),ss(-.42,-.45,z)))(((q-HAX[:3,3])@HAX[:3,2])),inst=[(I4,'handR')],w=.6,ao=False)
HD=HAX@tr(0,0,HL_)@rot('x',90)      # the head lies across the shaft
_a6=2*PI*np.arange(6)/6
part('hhead',mesh=mv(HD,lathe([(.001,-.44),(.24,-.44),(.27,-.52),(.36,-.50),(.39,-.42),(.39,.42),(.36,.50),(.27,.52),(.24,.44),(.001,.44)],6)),paint=lambda q,N,Nw,ao,cv:mix(p_cols(30)(q,N,Nw,np.maximum(ao,.6),cv),ramp(ss(.0,.02,cracks(q,31,.36))*0+.5,*LAV),ss(.022,.012,cracks(q,31,.36))),inst=[(I4,'handR')],w=.9,sharp=25,ao=False)
part('hface',mesh=mv(HD,join([mv(tr(0,0,.445),disc(.25,.0,6,.02)),mv(tr(0,0,-.445)@rot('x',180),disc(.25,.0,6,.02))])),inst=[(I4,'handR')],mat='lava',ao=False)
part('hband',mesh=mv(HD,join([lathe([(.36,z-.055),(.425,z-.05),(.425,z+.05),(.36,z+.055)],6) for z in(-.27,.27)]+[lathe([(.12,-.42),(.12,.42)],6)])),paint=lambda q,N,Nw,ao,cv:brass(q,N,Nw,ao*0+1,cv,base=-.02,verd=1,cols=IRON),inst=[(I4,'handR')],w=.55,ao=False,sharp=30)
# ================================================================ bones
b=C.bone;b('root',None,(0,0,0));b('hips','root',(0,.08,1.08));b('chest','hips',(0,.08,1.48));b('lava','chest',(0,.10,1.9));b('head','chest',(0,-.48,1.92));b('jaw','head',(HM@np.array([0,.04,-.14,1]))[:3])
for s,S,E,W in(('L',SL,EL,WL),('R',SR,ER,WR)): b('arm1'+s,'chest',S);b('arm2'+s,'arm1'+s,E);b('hand'+s,'arm2'+s,W)
for s,f in(('L',lambda v:tuple(v)),('R',mx)): b('leg1'+s,'hips',f(HIP));b('leg2'+s,'leg1'+s,f(KN));b('foot'+s,'leg2'+s,f(AN))
C.ik={'L':('leg1L','leg2L','footL',(.3,-1,0)),'R':('leg1R','leg2R','footR',(-.3,-1,0))}
C.aimref={k+s:'chest' for k in('arm1','arm2','hand') for s in 'LR'};C.dirs={'handR':HAX[:3,2],'handL':(.03,-.4,-.6)}
N3=lambda v:np.array(v,float)/np.linalg.norm(v)
L0=[N3(np.array(EL)-SL),N3(np.array(WL)-EL),N3((.03,-.4,-.6))];R0=[N3(np.array(ER)-SR),N3(np.array(WR)-ER),N3(HA)]
RI=[N3((-.62,-.10,-.78)),N3((-.20,-.70,-.42)),N3((-.16,-.52,-.84))]
def P_(t,r,chest,head,jaw,L,R,foot,lv=1.): return {'hips':dict(t=t,r=r),'chest':chest,'head':head,'jaw':(jaw,0,0),'lava':dict(s=(1,1,lv)),'aim':{'arm1L':(L[0],0),'arm2L':(L[1],0),'handL':(L[2],0),'arm1R':(R[0],0),'arm2R':(R[1],0),'handR':(R[2],0)},'foot':foot}
Z0={'L':((0,0,0),0),'R':((0,0,0),0)}
def idle(f,n=76):
    u=f/n;w=w_*u;s2=s_(2*w);gl=bump(u,.40,.62)
    return P_((.04*s_(w),0,-.03+.025*s2),(0,1.4*s_(w),0),(2.*s2,1.3*s_(w+.5),2*s_(w)),(-2*s2,2*s_(w),12*s_(w+.3)),6+4*s_(2*w-.5)+14*gl,[L0[0],L0[1]+(0,0,.05*s2),L0[2]],[RI[0]+(0,0,.03*s2),RI[1]+(0,0,.03*s2),RI[2]+(.02*s_(w),0,0)],Z0,1+.02*s_(2*w+1)+.04*gl)
def step(f,n,st,h,lean,sw,bob,stance,R,jaw):
    u=f/n;w=w_*u;a=gait(u,st,h,stance,20,14);b_=gait(u+.5,st,h,stance,20,14);r=s_(w+.9)
    return P_((-.08*r,-.02,-.02+bob*c_(2*w+2.2)),(lean,-5*r,7*c_(w)),(lean*.5+2*s_(2*w),4.5*s_(w+.5),-11*c_(w)),(-lean*1.2+3*s_(2*w+.6),4*s_(w),5*c_(w)),jaw+5*s_(2*w),[L0[0]+(0,sw*c_(w),.05),L0[1]+(0,sw*.8*c_(w),.10),L0[2]+(0,sw*.4*c_(w),0)],[R[0]+(0,-sw*.4*c_(w),0),R[1]+(0,-sw*.3*c_(w),0),R[2]+(.05*s_(w),.10*s_(2*w+.4),0)],{'L':((0,a[0],a[1]),a[2]),'R':((0,b_[0],b_[1]),b_[2])},1+.05*s_(2*w+1.2))
RW=[N3((-.72,.10,-.62)),N3((-.12,-.85,.30)),N3((-.10,.42,.90))]
walk=lambda f:step(f,34,.24,.17,4,.35,.045,.58,RW,8)
RR=[N3((-.78,.05,-.30)),N3((-.10,-.45,.80)),N3((-.10,.45,.90))]     # hammer over the shoulder
run=lambda f:step(f,22,.42,.32,12,.70,.075,.45,RR,16)
_h=pw((0,0,0,-.03,0,0,0,0,6),(5,0,.14,-.02,-10,-14,-22,-6,14),(8,0,.18,.08,-14,-20,-26,-8,26),(9.5,0,-.06,.02,4,2,0,0,26),(11,0,-.32,-.20,18,20,20,-14,18),(16,0,-.31,-.19,17,19,20,-12,10),(24,0,-.12,-.06,6,6,6,-2,6),(33,0,0,-.03,0,0,0,0,6),(38,0,0,-.03,0,0,0,0,6))
_a=pw((0,*RI[0],*RI[1],*RI[2]),(5,-.80,.30,.25,-.15,.10,.98,.0,.25,.97),(8,-.68,.20,.70,.05,.20,.97,.0,.62,.78),(9.5,-.55,-.50,.66,.05,-.60,.80,.05,-.60,.80),(11,-.28,-.95,-.10,.15,-.92,-.36,.05,-.985,-.17),(16,-.28,-.95,-.14,.15,-.92,-.38,.05,-.985,-.17),(24,-.58,-.40,-.65,-.05,-.92,.0,-.02,-.90,.10),(33,*RI[0],*RI[1],*RI[2]),(38,*RI[0],*RI[1],*RI[2]))
_l=pw((0,*L0[0],*L0[1]),(8,.75,-.35,.35,-.05,-.40,.90),(11,.70,.45,-.45,.35,.10,-.90),(17,.70,.45,-.45,.35,.10,-.90),(33,*L0[0],*L0[1]),(38,*L0[0],*L0[1]))
def attack(f):
    h=_h(f);a=_a(f);l=_l(f);k=float(ss(8,11,np.float64(f))*(1-ss(22,31,np.float64(f))))
    return P_(tuple(h[:3]),(h[3],0,0),(h[4],0,h[5]),(h[6],0,-h[5]*.6),float(h[7]),[l[:3],l[3:6],L0[2]],[a[:3],a[3:6],a[6:9]],{'L':((0,-.26*k,.18*float(bump(f,6,11.5))),0),'R':((0,.06*k,0),10*k)},1+.16*float(bump(f,10,18)))
def taunt(f,n=66):    # thumps his chest and the crater boils over
    k=float(ss(0,10,np.float64(f))*(1-ss(54,65,np.float64(f))));t=float(sum(bump(f,a,a+9) for a in(12,22,32)));ro=float(ss(38,44,np.float64(f))*(1-ss(54,62,np.float64(f))));m=lambda a,b_:N3(np.array(a)*(1-k)+np.array(b_)*k)
    return P_((0,.05*k,-.03-.05*k+.05*t),(-4*k,0,0),(-8*k-10*ro,0,4*k),(-6*k-20*ro,0,8*s_(f*1.3)*ro),6+30*ro,[m(L0[0],(.80,-.55,-.10+.25*t)),m(L0[1],(-.85,-.55+.30*t,.12)),m(L0[2],(-.8,-.5,.1))],[m(RI[0],(-.80,-.10,.45*ro-.35)),m(RI[1],(-.10,-.35,.90)),m(RI[2],(-.05,-.25,1.))],{'L':((.10*k,0,0),0),'R':((-.10*k,.0,0),0)},1+.05*t+.35*ro*(1+.3*s_(f*1.7)))
C.clips={'idle':(idle,76,True),'walking':(walk,34,True),'running':(run,22,True),'attack':(attack,38,False),'taunt':(taunt,66,False)}
