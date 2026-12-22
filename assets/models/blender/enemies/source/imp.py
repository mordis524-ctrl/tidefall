from rigx import *
C=Model('snowglobe_imp',1.45);part=C.part
C.mat('warm','#ffa02c',1.6);C.mat('glass','#8fd0ff',.55,.13);C.tone=(1.12,1.12,1.10);C.sat=1.18;C.gz=.13
SK=('#10285e','#1a6e9a','#36b8bc','#8cecd0','#ecfff0');FUR=('#4a4a9a','#8aa4e0','#d4e8fa','#fffdf4');ICE=('#1c3a8c','#3f8ee0','#8fe0fa','#eaffff');LEA=('#24102c','#6a2e34','#b0623a','#e8a460')
GC=np.array((0,.26,1.10));GR=.37;GM=tr3(GC)@rot('x',-13)          # the globe, leaning back a little
HIP=(.14,.24,.50);AN=(.25,.20,.23);KN=tuple(reach(HIP,AN,.235,.235,(.5,-1,.1)))
SH=(.19,-.10,.76);WR=(.35,-.38,.27);EL=tuple(reach(SH,WR,.31,.33,(.8,.9,.0)))
# ---------------------------------------------------------------- body
def f_body(p):
    d=smin(cone(p,(0,.24,.50),(0,-.06,.74),.205,.19),cone(p,(0,-.06,.74),(0,-.24,.84),.15,.12),.08);return d
def p_body(q,N,Nw,ao,cv):
    c=skin(q,N,Nw,np.maximum(ao,.2),cv,SK,base=.02,seed=2,spots=.8);x=np.abs(q[:,0]);L,_=light(Nw,np.maximum(ao,.4),cv,q,3);b=ss(.13,.08,x)*ss(.1,-.3,N[:,2]);c=mix(c,ramp(L+.2,'#6a2a86','#c678cc','#ffc8e6','#fff0f4'),b*.8)
    s=np.minimum(np.abs(q[:,1]+.02-.55*(x-.12)),np.abs(q[:,1]-.30));return mix(c,ramp(L+.08,*LEA),ss(.040,.032,s))
part('body',f_body,((-.35,-.45,.2),(.35,.55,1.05)),.02,260,None,p_body,[(I4,segw([('hips',(0,.32,.46),(0,.16,.58)),('chest',(0,.0,.70),(0,-.24,.84))],4))],1.)
def ruff():
    m=[];r=np.random.default_rng(4)
    for i in range(15):
        a=i/15*2*PI;d=np.array((np.sin(a),0,-np.cos(a)));o=np.array((0,-.20,.82))+d*np.array((.13,0,.12));n=d*1.+np.array((0,.55+r.uniform(-.2,.2),.1));m.append(mv(frame_z(o,n),lathe([(.075,-.02),(.05,.07),(.001,.19+r.uniform(-.03,.05))],4)))
    return join(m)
part('ruff',mesh=ruff(),paint=lambda q,N,Nw,ao,cv:ramp(.35+.35*Nw[:,2]+1.4*(np.hypot(q[:,0],q[:,2]-.82)-.12),*FUR),inst=[(I4,'chest')],w=.6,ao=False)
# ---------------------------------------------------------------- head
HD=np.array((0,-.44,.88))
def f_head(p):
    x=np.abs(p[:,0]);q=np.stack([x,p[:,1],p[:,2]],1);d=ell(p,HD,(.31,.245,.245));d=smin(d,ell(q,(.17,-.54,.79),(.13,.10,.10)),.07);d=smin(d,cone(p,(0,-.64,.86),(0,-.735,.88),.045,.028),.05);d=smin(d,ell(p,(0,-.58,.75),(.12,.09,.06)),.06)
    d=smax(d,-ell(q,(.120,-.675,.945),(.090,.055,.085)),.03)
    return d
def p_head(q,N,Nw,ao,cv):
    c=skin(q,N,Nw,np.maximum(ao,.45),cv,SK,base=.05,seed=5,spots=.7,mot=.07);x=np.abs(q[:,0]);L,_=light(Nw,np.maximum(ao,.6),cv,q,6);f=ss(-.45,-.52,q[:,1]);c=mix(c,ramp(L+.1,'#5a1a7e','#c870c8','#ffc0e4','#fff0f6'),ss(.86,.78,q[:,2])*f*.55);c=mix(c,'#ff6a9a',ss(.055,.02,np.hypot(x-.215,(q[:,2]-.835)))*f*.55)
    # a crooked little smirk with two fangs
    X=q[:,0]+.015;gz=.752+1.5*X*X+.16*X;w=.125;d=np.abs(q[:,2]-gz);h=.026*np.sqrt(np.clip(1-(X/w)**2,0,1));c=mix(c,'#4a1050',ss(.014,.006,d-h)*f*(np.abs(X)<w+.012));c=mix(c,'#c03468',ss(.004,-.004,d-h)*f*(np.abs(X)<w)*(q[:,2]<gz))
    for fx in(-.062,.066): c=mix(c,'#fffdf0',ss(.003,-.003,np.abs(X-fx)-.019*np.clip((q[:,2]-(gz-.034))/.05,0,1))*(q[:,2]<gz+.016)*(q[:,2]>gz-.034)*f)
    return mix(c,'#0e3a66',ss(1.06,.92,ln((np.stack([x,q[:,1],q[:,2]],1)-A(.115,-.65,.945))/A(.095,.09,.082)))*f)
part('head',f_head,((-.36,-.80,.58),(.36,-.14,1.18)),.017,480,None,p_head,[(I4,'head')],1.35)
def eyem(s):
    pts=[]
    for i in range(12): a=2*PI*i/12;x=.082*np.cos(a);y=.092*np.sin(a);y=min(y,.058+s*x*.42);pts.append((x,y))
    return mv(frame_z((s*.120,-.634,.945),(s*.30,-1,.18)),prism(pts,-.03,.012))
part('eyes',mesh=join([eyem(1),eyem(-1)]),inst=[(I4,'head')],mat='warm',ao=False)
part('pup',mesh=join([mv(frame_z((s*.112,-.650,.940),(s*.30,-1,.18)),prism([(.036*np.cos(a),.046*np.sin(a)) for a in 2*PI*np.arange(8)/8],-.004,.006)) for s in(1,-1)]),paint=lambda q,*a:np.tile(hexc('#2a0838'),(len(q),1)),inst=[(I4,'head')],w=.4,ao=False)
EAR=[(.20,-.40,.93),(.40,-.34,1.02),(.56,-.26,1.14),(.70,-.14,1.17)]
def ear():
    c=bez(EAR,6);w=np.array([.085,.14,.145,.11,.06,.006]);V=[];Fc=[];T=np.gradient(c,axis=0);T/=np.linalg.norm(T,axis=1)[:,None];up=np.array((0,.25,1.))
    for i in range(6):
        u=up-T[i]*(up@T[i]);u/=np.linalg.norm(u);f=np.cross(u,T[i]);f=f if f[1]<0 else -f;V+=[c[i]+u*w[i],c[i]-f*.02*(i<5)+0*u,c[i]-u*w[i],c[i]+(-f)*.055*(w[i]/.11)]
    V=np.array(V)
    for i in range(5):
        for k in range(4): a=i*4+k;b=i*4+(k+1)%4;Fc+=[(a,b,b+4),(a,b+4,a+4)]
    return V,np.array(Fc)
def p_ear(q,N,Nw,ao,cv):
    c=skin(q,N,Nw,ao*0+1,cv,SK,base=-.02+.25*ss(.3,.7,q[:,0]),seed=7);d,_=cKDTree(bez(EAR,60)).query(q);inn=ss(.0,-.3,N[:,1])*ss(.075,.05,d)*ss(.66,.55,q[:,0]);return mix(c,ramp(.4+.6*q[:,0],'#c02a78','#ff6aa8','#ffb8c8'),inn)
part('ear',mesh=ear(),paint=p_ear,inst=[(I4,segw([('head',(.16,-.42,.92),(.22,-.40,.94)),('earL',(.32,-.36,1.0),(.70,-.14,1.17))],4)),(MIR,segw([('head',(-.16,-.42,.92),(-.22,-.40,.94)),('earR',(-.32,-.36,1.0),(-.70,-.14,1.17))],4))],w=.9,ao=False,sharp=70)
def p_ice(q,N,Nw,ao,cv): return ramp(.55+.30*Nw[:,2]-.18*Nw[:,0]+.25*(noise(q,.07)-.5),*ICE)
part('horn',mesh=tube(bez([(.10,-.42,1.06),(.13,-.44,1.18),(.19,-.36,1.27)],4),np.array([.058,.046,.030,.004]),5,True),paint=p_ice,inst=[(I4,'head'),(MIR,'head')],w=.6,ao=False,sharp=45)
def tuft():
    r=np.random.default_rng(2);return join([mv(frame_z((x,-.45+y,1.075),(x*4,-.35+y*2,1)),lathe([(.05,-.03),(.03,.05),(.001,.13+z)],4)) for x,y,z in((0,-.04,.05),(.05,.03,.02),(-.05,.03,.03),(0,.09,.0))])
part('tuft',mesh=tuft(),paint=lambda q,N,Nw,ao,cv:ramp(.4+.4*Nw[:,2]+2*(q[:,2]-1.1),*FUR),inst=[(I4,'head')],w=.6,ao=False)
# ---------------------------------------------------------------- limbs
def lm(nm,A_,B_,C__,r0,r1,r2,bn,seed):
    a,b_,c_=[np.array(v,float) for v in(A_,B_,C__)]
    def pa(q,N,Nw,ao,cv): c=skin(q,N,Nw,np.maximum(ao,.3),cv,SK,base=.02,seed=seed,spots=.7);d=ln(q-c_);return mix(c,ramp(.45+.4*Nw[:,2],*FUR),ss(.155,.12,d+.05*(noise(q,.05)-.5)))
    part(nm,lambda p:limb(p,a,b_,c_,r0,r1,r2),bbx(a,b_,c_,m=.16),.018,110,None,pa,[(I4,segw([(bn+'1L',a,b_),(bn+'2L',b_,c_)],5)),(MIR,segw([(bn+'1R',mx(a),mx(b_)),(bn+'2R',mx(b_),mx(c_))],5))],.75)
lm('leg',HIP,KN,AN,.150,.115,.085,'leg',8);lm('arm',SH,EL,WR,.100,.088,.095,'arm',9)
def paw(o,l,w,fw):   # flat paw with ice claws
    def f(p):
        d=ell(p,(o[0],o[1]-l*.35,.205),(w,l*.62,.080));
        for k in(-1,0,1): d=smin(d,cone(p,(o[0]+k*w*.62,o[1]-l*.6,.19),(o[0]+k*w*.85,o[1]-l*1.0,.185),.058,.052),.03)
        return smax(smin(d,sphere(p,(o[0],o[1],o[2]+.01),.085),.05),.13-p[:,2],.015)
    cl=join([tube(bez([(o[0]+k*w*.85,o[1]-l*1.0,.19),(o[0]+k*w*.98,o[1]-l*1.25,.21),(o[0]+k*w*1.05,o[1]-l*1.42,.142)],3),np.array([.040,.028,.003]),4,True) for k in(-1,0,1)]);return f,cl
fh,ch=paw(WR,.17,.115,1);ff,cf=paw(AN,.20,.11,1)
ps=lambda sd:lambda q,N,Nw,ao,cv:skin(q,N,Nw,np.maximum(ao,.35),cv,SK,base=.06,seed=sd,spots=.6)
part('hand',fh,(tuple(np.array(WR)-(.2,.30,.2)),tuple(np.array(WR)+(.2,.14,.14))),.016,120,None,ps(10),[(I4,'handL'),(MIR,'handR')],.8)
part('foot',ff,(tuple(np.array(AN)-(.2,.32,.16)),tuple(np.array(AN)+(.2,.14,.16))),.016,110,None,ps(11),[(I4,'footL'),(MIR,'footR')],.75)
part('clawh',mesh=ch,paint=p_ice,inst=[(I4,'handL'),(MIR,'handR')],w=.6,ao=False,sharp=45);part('clawf',mesh=cf,paint=p_ice,inst=[(I4,'footL'),(MIR,'footR')],w=.5,ao=False,sharp=45)
TL=[(0,.42,.46),(0,.78,.34),(.04,.98,.62),(.0,.92,.86)];tc=bez(TL,9)
def tw(V): t=np.linalg.norm(V[:,None]-tc[None],axis=2).argmin(1)/8.;a=ss(.05,.35,t);b_=ss(.45,.75,t);return {'hips':1-a,'tail1':a*(1-b_),'tail2':a*b_}
part('tail',mesh=tube(tc,np.array([.075,.06,.05,.045,.04,.036,.034,.032,.03]),6),paint=lambda q,N,Nw,ao,cv:skin(q,N,Nw,ao*0+.9,cv,SK,base=.02,seed=12),inst=[(I4,tw)],w=.6,ao=False)
part('tailtip',mesh=mv(frame_z(tc[8],tc[8]-tc[7]),lathe([(.001,-.05),(.085,.02),(.06,.10),(.001,.24)],5)),paint=p_ice,inst=[(I4,'tail2')],w=.7,ao=False,sharp=30)
# ---------------------------------------------------------------- the snow globe on his back
def p_base(q,N,Nw,ao,cv):
    L,_=light(Nw,np.maximum(ao,.4),cv,q,13);z=q[:,2];c=ramp(L+.02+.2*(noise(q*A(1,1,4),.12)-.5),*LEA);c=mix(c,brass(q,N,Nw,ao,cv,base=.14,verd=1),np.maximum(ss(.030,.022,np.abs(z+.255)),ss(.028,.020,np.abs(z+.41))));th=np.arctan2(q[:,0],q[:,1]);u=np.abs((th/(2*PI)*8)%1-.5)*2*PI/8*.33;return mix(c,'#ffd070',ss(.030,.022,np.hypot(u,(z+.335)))*.95)
part('base',mesh=lathe([(.001,-.43),(.30,-.43),(.325,-.385),(.275,-.35),(.265,-.30),(.31,-.275),(.31,-.235),(.255,-.215)],14),paint=p_base,inst=[(GM,'globe')],w=.9,sharp=50)
part('glass',mesh=lathe([(max(1e-3,GR*np.sin(a)),-GR*np.cos(a)) for a in np.linspace(.70,PI,8)],14),inst=[(GM,'globe')],mat='glass',ao=False)
part('snow',mesh=lathe([(.001,-.115),(.12,-.125),(.23,-.165),(.315,-.215)][::-1],12),inst=[(GM,'globe')],mat='warm',ao=False)
def pine(): return join([lathe([(.115,-.13),(.001,.05)],6),lathe([(.092,-.03),(.001,.13)],6),lathe([(.065,.06),(.001,.20)],6)])
part('pine',mesh=mv(tr(-.10,.03,.0),pine()),paint=lambda q,N,Nw,ao,cv:mix(ramp(.35+.5*N[:,2]+.8*q[:,2],'#0c3a3a','#1c7a4a','#6ac45a','#e8ffd0'),'#fffaf0',ss(.55,.7,noise(q,.07)+.3*N[:,2])),inst=[(GM,'globe')],w=.7,ao=False)
part('hut',mesh=mv(tr(.115,.0,-.075)@rot('z',25),join([prism([(-.085,-.07),(.085,-.07),(.085,.07),(-.085,.07)],-.07,.045),(np.array([(-.11,-.095,.035),(.11,-.095,.035),(.11,.095,.035),(-.11,.095,.035),(-.11,0,.135),(.11,0,.135)]),np.array([(0,1,5),(0,5,4),(2,3,4),(2,4,5),(1,2,5),(3,0,4)]))])),
  paint=lambda q,N,Nw,ao,cv:np.where((q[:,2]>-.042)[:,None],ramp(.5+.4*N[:,2],'#5a1a4a','#c8304a','#ff7a5a','#ffe0c0'),ramp(.5+.3*N[:,2],'#3a1430','#8a4a3a','#d89a5a')),inst=[(GM,'globe')],w=.7,ao=False,sharp=30)
def shine():
    V=[];Fc=[];o=0
    for t0,t1,a0,a1 in((.55,.95,-2.1,-1.35),(1.05,1.2,-1.75,-1.5),(.5,.75,.9,1.5)):
        n=5
        for i in range(n+1):
            a=a0+(a1-a0)*i/n;k=np.sin(PI*i/n)**.5;tm=(t0+t1)/2;hw=(t1-t0)/2*k+.004
            for t in(tm-hw,tm+hw): V.append((GR*1.012*np.sin(t)*np.sin(a),-GR*1.012*np.sin(t)*np.cos(a),GR*1.012*np.cos(t)))
        for i in range(n): q=o+2*i;Fc+=[(q,q+1,q+3),(q,q+3,q+2)]
        o+=2*(n+1)
    return np.array(V),np.array(Fc)
part('shine',mesh=shine(),paint=lambda q,*a:np.tile(hexc('#f4ffff'),(len(q),1)),inst=[(GM,'globe')],w=.3,ao=False)
def flakes():
    r_=np.random.default_rng(7);m=[]
    for i in range(12):
        a=i*2.4;z=r_.uniform(-.02,.27);R=np.sqrt(max(.02,(GR*.80)**2-z*z))*r_.uniform(.55,.95);m.append(mv(tr(np.sin(a)*R,-np.cos(a)*R,z),lathe([(.001,-.022),(.020,0),(.001,.022)],4)))
    return join(m)
part('flakes',mesh=flakes(),paint=lambda q,*a:np.tile(hexc('#fbffff'),(len(q),1)),inst=[(GM,'flurry')],w=.3,ao=False)
part('window',mesh=mv(tr(.115,.0,-.075)@rot('z',25),join([mv(frame_z((x,-.072,-.01),(0,-1,0)),prism([(-.022,-.028),(.022,-.028),(.022,.028),(-.022,.028)],0,.004)) for x in(-.04,.04)]+[mv(frame_z((x,.072,-.01),(0,1,0)),prism([(-.022,-.028),(.022,-.028),(.022,.028),(-.022,.028)],0,.004)) for x in(-.04,.04)])),inst=[(GM,'globe')],mat='warm',ao=False)
part('star',mesh=mv(tr(-.10,.03,.225),lathe([(.001,-.055),(.050,0),(.001,.065)],4)),inst=[(GM,'globe')],mat='warm',ao=False)
part('strap',mesh=join([tube(bez([(s*.24,.10,.86),(s*.25,-.10,.93),(s*.17,-.20,.72),(s*.12,.02,.55)],6),.030,4,True,.5) for s in(1,-1)]),paint=lambda q,N,Nw,ao,cv:ramp(.45+.35*Nw[:,2],*LEA),inst=[(I4,'chest')],w=.6,ao=False)
# ================================================================ bones
b=C.bone;b('root',None,(0,0,0));b('hips','root',(0,.24,.50));b('chest','hips',(0,.06,.64));b('head','chest',(0,-.24,.84));b('earL','head',(.26,-.39,.95));b('earR','head',(-.26,-.39,.95));b('globe','chest',(0,.20,.74));b('flurry','globe',GC);b('tail1','hips',tc[1]);b('tail2','tail1',tc[4])
for s,f in(('L',lambda v:tuple(v)),('R',mx)):
    b('leg1'+s,'hips',f(HIP));b('leg2'+s,'leg1'+s,f(KN));b('foot'+s,'leg2'+s,f(AN));b('arm1'+s,'chest',f(SH));b('arm2'+s,'arm1'+s,f(EL));b('hand'+s,'arm2'+s,f(WR))
C.ik={'L':('leg1L','leg2L','footL',(.5,-1,.1)),'R':('leg1R','leg2R','footR',(-.5,-1,.1)),'AL':('arm1L','arm2L','handL',(.8,.9,0)),'AR':('arm1R','arm2R','handR',(-.8,.9,0))}
C.spr=[('globe',(0,.32,1.45),2.8,.18,14),('earL',(.70,-.14,1.17),3.2,.22,30),('earR',(-.70,-.14,1.17),3.2,.22,30),('tail1',tc[4],2.2,.2,35),('tail2',tc[8],2.4,.18,45)]
def P_(hip,hr,chest,head,L,R,AL,AR,ear=(0,0),tail=0,fl=(0,0,0)): return {'hips':dict(t=hip,r=hr),'chest':chest,'head':head,'foot':{'L':L,'R':R,'AL':AL,'AR':AR},'earL':(0,-ear[0],0),'earR':(0,ear[1],0),'tail1':(0,0,tail),'flurry':fl}
def idle(f,n=54):
    u=f/n;w=w_*u;sc_=bump(u,.35,.8);k=sc_*s_(u*PI*22)*.05   # he scratches the floor, impatient
    return P_((.02*s_(w),0,-.02+.02*s_(2*w)),(2*s_(2*w+1),0,2*s_(w)),(3*s_(2*w),0,3*s_(w)),(4*s_(2*w-1),10*s_(w),10*s_(w+.6)),((0,0,0),0),((0,0,0),0),((0,0,0),0),((.0,-.05*sc_+k*1.6,.06*sc_+abs(k)*.6),-14*sc_),(10*s_(2*w),14*bump(u,.1,.25)),16*s_(2*w),(6*s_(w),6*c_(w),360*u))
def walk(f,n=22):
    u=f/n;w=w_*u;g=[gait(u+p,.17,.13,.6,24,14) for p in(0,.5,.55,.05)];o=[((0,a[0],a[1]),a[2]) for a in g]
    return P_((.02*s_(w),0,.0+.025*c_(2*w)),(2*s_(2*w),4*s_(w),7*c_(w)),(3*s_(2*w+1),-6*s_(w),-12*c_(w)),(5*s_(2*w-.6),6*s_(w),6*c_(w)),*o,(8*s_(2*w),8*s_(2*w+1)),22*s_(w),(10*s_(w),0,360*u))
def run(f,n=14):   # a bounding gallop
    u=f/n;w=w_*u;h=gait(u,.30,.26,.42,42,20);h2=gait(u+.10,.30,.26,.42,42,20);a=gait(u+.48,.32,.26,.42,30,20);a2=gait(u+.60,.32,.26,.42,30,20)
    return P_((0,-.04,.07+.09*c_(w-.6)),(9*s_(w+.3),3*s_(w),0),(-13*s_(w+.9),0,3*s_(w)),(8*s_(w+1.4)-4,0,0),((0,h[0]-.04,h[1]),h[2]),((0,h2[0]-.04,h2[1]),h2[2]),((0,a[0]-.06,a[1]),a[2]),((0,a2[0]-.06,a2[1]),a2[2]),(16*s_(w),16*s_(w)),10*s_(w),(16*s_(w),14*c_(w),-360*u))
_h=pw((0,0,0,-.02,0,0,0),(5,0,.08,-.14,6,8,6),(8,0,-.04,.12,-16,-14,-14),(9.5,0,-.20,.22,-12,-10,-14),(11,0,-.34,.10,10,12,6),(14,0,-.36,-.04,14,14,10),(19,0,-.16,-.02,4,2,4),(26,0,0,-.02,0,0,0),(28,0,0,-.02,0,0,0))
_a=pw((0,0,0,0,0),(5,0,.10,0,0),(8,.12,.06,.62,-70),(9.5,.12,-.16,.78,-50),(11,-.10,-.52,.30,10),(14,-.20,-.48,.02,10),(19,-.06,-.20,.05,0),(25,0,0,0,0),(28,0,0,0,0))
_f=pw((0,0,0,0),(6,0,0,0),(9.5,-.04,.20,26),(11.5,-.24,.10,0),(14,-.26,0,0),(18,-.22,.0,0),(21,-.10,.07,0),(25,0,0,0),(28,0,0,0))
def attack(f):
    h=_h(f);a=_a(f);a2=_a(max(0,f-1.2) if f<24 else f);g=_f(f);g2=_f(max(0,f-.8) if f<24 else f)
    return P_(tuple(h[:3]),(h[3],0,0),(h[4],0,6*float(bump(f,8,16))),(h[5],0,0),((0,g[0],g[1]),g[2]),((0,g2[0],g2[1]),g2[2]),((a[0],a[1],a[2]),a[3]),((-a2[0],a2[1],a2[2]),a2[3]),(-20*float(bump(f,5,12)),-20*float(bump(f,5,12))),0,(20*float(bump(f,5,20)),0,float(360*ss(2,24,np.float64(f)))))
C.clips={'idle':(idle,54,True),'walking':(walk,22,True),'running':(run,14,True),'attack':(attack,28,False)}
