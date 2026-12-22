# THE CRYSTAL GEODE BOSS. Big idea: shut, he is a dull round boulder. Open, he is a treasure room.
from bk import *
RK=('#160f26','#332a46','#5a4e66','#8a7c86','#c8b8ac');AG=('#2a1248','#f0d4b8','#5ab8b0','#f6e4c4','#9a5cc0','#f2c8d0','#3a8a9a','#fbe6c8');PU=('#1c0850','#4c18a0','#8a38dc','#c884f4','#f0dcfa');PK=('#3c0a5c','#a01e9c','#ee4cc4','#ff96dc','#ffe0ee');LI=('#22146c','#4a4cc8','#7ea0f4','#b8d8fa','#f0f0fa')
glow('heart','#ff3cc8',1.5,1.,.3);glow('lens','#54ffe0',2.0,1.,.3)
B=bone;C=np.array([0,0,2.02]);R0=1.46;TH=58
B('root',None,(0,0,0));B('hips','root',(0,.1,1.05));B('core','hips',(0,.05,1.55));B('chest','core',(0,.0,1.95));B('head','chest',(0,-.18,2.62));B('jaw','head',(0,-.42,2.50))
HG=np.array([.10,1.22,2.02]);bones2('shell','core',HG);AXIS['shellL']=AXIS['shellR']=np.eye(4)
SH=(.56,-.12,2.30);EL=(1.34,-.36,1.92);WR=(1.34,-1.02,1.30);bones2('arm','chest',SH);bones2('fore','arm',EL,True);bones2('hand','fore',WR,True)
HP=(.46,.12,1.02);KN=(.60,-.16,.62);AN=(.56,.06,.24);bones2('leg','hips',HP);bones2('shin','leg',KN,True);bones2('foot','shin',AN,True)
for k,s in(('L',1),('R',-1)): ik('arm'+k,'fore'+k,'hand'+k,(s*.7,.3,.4));ik('leg'+k,'shin'+k,'foot'+k,(s*.35,-1,.1))
B('orbit','root',(0,.2,3.2));B('heart','chest',(0,-.30,1.98));B('lens','head',(0,-.62,2.90))
# ---- one crystal, used many times: six sides and a point, along +Z
def crys(n=6,r=.5,sh=.70):
    g=np.arange(n)/n*2*PI;V=[(np.cos(a)*r*.80,np.sin(a)*r*.80,-.12) for a in g]+[(np.cos(a)*r,np.sin(a)*r,sh*(1+.06*np.cos(a*2+1))) for a in g]+[(.06,.03,1.)];Fc=[]
    for k in range(n): j=(k+1)%n;Fc+=[(k,j,n+j),(k,n+j,n+k),(n+k,n+j,2*n)]
    return np.array(V,float),np.array(Fc)
def p_cr(cols,sd):
    def f(q,N,Nw,ao,cv):
        a=np.arctan2(q[:,1],q[:,0]);z=q[:,2];s=a/(2*PI)*6;e=np.minimum(s%1,1-s%1);face=np.random.default_rng(sd).random(6)[np.floor((a/(2*PI)*6)%6).astype(int)%6]
        L=.16+.46*np.clip(z,0,1)+.24*(face-.5)+.14*ss(.35,.0,np.abs(((z*1.0+face*.7)%1)-.5))+.12*(noise(q,.25,sd)-.5);c=ramp(L,*cols);tip=ss(.70,.76,z-.03*np.cos(a*2+1));c=mix(c,ramp(L+.22,*cols),tip*.7);return mix(c,'#fff0fa',np.maximum(ss(.10,.03,e)*.65*ss(.05,.3,z),ss(.035,.0,np.abs(z-.72))*.6))
    return f
CR={n:[] for n in('p','k','l')}
def put_(kind,o,d,L,r,b,spin=0): M=onto(np.array(o,float),d,1.,spin,hint=(.3,1,.2));CR[kind].append((M@sc3(r*2,r*2,L),b))
# ---- the two halves of the boulder
OP={'L':about(HG,rot('z',TH)),'R':about(MIR[:3,:3]@HG,rot('z',-TH))}
def f_half(p):
    q=p-A(*C);r=ln(q);d=r-R0-.085*(fbm(p,.62,3)-.5)*2-.05*(noise(p,.20,5)-.5);g=np.random.default_rng(4)
    for i in range(26): v=g.normal(size=3);v/=np.linalg.norm(v);d=np.maximum(d,q@A(*v)-R0*g.uniform(.885,.96))
    d=smax(d,-(r-1.11-.03*(noise(p,.2,8)-.5)),.03);return np.maximum(d,-(p[:,0]-.015-.035*np.sin(p[:,2]*5+p[:,1]*4)))
def p_half(q,N,Nw,ao,cv):
    v=q-A(*C);r=ln(v);n_=v/r[:,None];out=(N*n_).sum(1);cut=(q[:,0]<.10)&(N[:,0]<-.5)&(r>1.05)
    L=.40+.24*n_[:,2]+.10*n_[:,0]+.55*np.clip(cv,0,.6)+.5*np.clip(cv,-.6,0)+(fbm(q,.35,2)-.5)*.35;c=ramp(L,*RK);mo=ss(.55,.68,fbm(q,.32,9)+.12*n_[:,2]);c=mix(c,ramp(L+.05,'#123a3a','#23705a','#6aad6a','#cfe49a'),mo*.55);cr=np.abs(noise(q,.42,12)-.5);c=mix(c,'#ff5ad0',ss(.022,.007,cr)*ss(-.5,.3,out)*.9)
    t=np.clip((r-1.10)/.37+.10*(noise(q,.25,4)-.5),0,.999)*7.99;i=t.astype(int);band=np.stack([hexc(x) for x in AG])[np.minimum(i,7)];f=np.abs(t-i-.5)*2;band=mix(band*.92,'#3a1450',ss(.80,1.,f)*.5);c=np.where(cut[:,None],band*(.80+.25*N[:,2:3]),c);ins=(r<1.22)&(~cut);ci=ramp(.44+.34*(noise(q,.18,7)-.3)-.06*N[:,1],*PK);return np.where(ins[:,None],ci,c)
part('half',f_half,((-.12,-1.7,.35),(1.7,1.7,3.7)),.042,1350,f_half,p_half,[(OP['L'],'shellL'),(MIR@OP['L'],'shellR')],1.25,ao=False)
g=np.random.default_rng(6);pts=[]
while len(pts)<27:   # the lining
    v=g.normal(size=3);v/=np.linalg.norm(v)
    if v[0]<.10 or any(np.linalg.norm(v-a)<.33 for a in pts): continue
    pts.append(v)
for i,v in enumerate(pts):
    big=.5+.5*np.exp(-((v[0]-.62)/.35)**2);L=g.uniform(.34,.56)*(.70+.65*big);r=L*g.uniform(.20,.27);d=-v+g.normal(size=3)*.20;k='pkl'[i%3];M=onto(C+v*1.15,d,1.,g.uniform(0,60),hint=(.3,1,.2))@sc3(r*2,r*2,L)
    CR[k]+=[(OP['L']@M,'shellL'),(MIR@OP['L']@M,'shellR')]
# crystals that broke through the crust
for v,L in(((.72,.25,.75),.62),((.92,.10,.30),.42),((.60,.75,.45),.50),((.45,-.10,.95),.46),((.85,.52,-.05),.34),((.86,-.35,.55),.36)):
    v=np.array(v);v/=np.linalg.norm(v)
    for j,(dv,s) in enumerate((((0,0,0),1),((.18,-.12,.1),.62),((-.1,.16,-.14),.55))):
        d=v+np.array(dv)*1.6;M=onto(C+(v+np.array(dv)*.7)/np.linalg.norm(v+np.array(dv)*.7)*1.36,d,1.,j*20,hint=(.3,1,.2))@sc3(L*s*.40,L*s*.40,L*s*1.15);CR['pkl'[(j+int(L*50))%3]]+=[(OP['L']@M,'shellL'),(MIR@OP['L']@M,'shellR')]
# a great ridge of crystals down the back, where the halves are hinged
for i,(z,L,t) in enumerate(((3.18,.95,1.0),(2.86,1.15,.62),(2.48,1.20,.22),(2.08,1.05,-.12),(1.70,.80,-.45))):
    y=.92+.34*np.sin((3.4-z)/1.9*PI)
    for x,dx,s in((0,0,1),(.24,.62,.72),(-.24,-.62,.72),(.40,1.15,.46),(-.40,-1.15,.46)): M=onto(np.array([x,y-.05*abs(dx),z+.05*(x!=0)]),(dx,1.,t),1.,i*17+x*40,hint=(.3,1,.2))@sc3(L*s*.36,L*s*.36,L*s);CR['pkl'[(i+int(abs(x)*10))%3]].append((M,'core'))
# ---- the crystal king inside
def gem(p,c,R,n,seed,sq): return facets(p,c,R,seed,n,sq,.1)
def f_torso(p):
    d=facets(p,(0,-.02,2.05),.56,3,8,(1.05,.80,1.05),.25);d=np.minimum(d,facets(p,(0,.02,1.52),.44,5,7,(1.,.85,.95),.0));x=np.abs(p[:,0]);q=np.stack([x,p[:,1],p[:,2]],1);d=np.minimum(d,facets(q,(.46,-.08,2.36),.27,7,7,(1,1,1),.2));return smax(d,-ell(p,(0,-.52,2.0),(.24,.22,.26)),.03)
def p_gem(cols,sd,z0,z1):
    def f(q,N,Nw,ao,cv):
        L=.30+.30*N[:,2]-.16*N[:,1]+.14*np.abs(N[:,0])+.16*ss(z0,z1,q[:,2])+.6*np.clip(cv,0,.5)+(noise(q,.3,sd)-.5)*.18;c=ramp(L,*cols);c=mix(c,'#fff0fa',ss(.16,.42,cv)*.7);r=((q[:,0]*2+q[:,2]*3+q[:,1])%1);return mix(c,ramp(L+.25,*cols),ss(.12,.0,np.abs(r-.5))*.4)
    return f
part('torso',f_torso,((-.85,-.65,1.0),(.85,.6,2.8)),.026,620,None,p_gem(PU,3,1.2,2.6),w=1.1,ao=False,skin=[('hips',(0,.05,1.1),(0,.05,1.3),.3),('chest',(0,0,1.7),(0,0,2.4),.5)])
part('heart',mesh=moved(crys(6,.5,.5),tr(0,-.34,1.78)@sc3(.34,.34,.46)),bone='heart',mat='heart',ao=False)
def f_head(p):
    d=facets(p,(0,-.24,2.90),.47,9,9,(1.02,.92,.98),.15);d=smax(d,-ell(p,(0,-.70,2.92),(.30,.22,.27)),.03);return d
part('head',f_head,((-.65,-.85,2.3),(.65,.35,3.45)),.022,460,None,p_gem(PK,5,2.5,3.3),bone='head',w=1.3,ao=False)
part('eye',lambda p:sphere(p,(0,-.46,2.92),.265),((-.3,-.8,2.6),(.3,-.15,3.22)),.03,220,None,(lambda e:lambda q,N,Nw,ao,cv:e((q-A(0,-.46,2.92))/.265,N,Nw,ao,cv))(eyeball(('#062a4a','#0fa0a8','#5cffe4'),('#c08ab4','#f6dcec','#fff4fa'),(0,-1,.05),50,20)),bone='head',w=1.9,ao=False)
bones2('lid','head',(0,-.46,2.92));AXIS['lidL']=AXIS['lidR']=np.eye(4)
part('lid',mesh=patch(lambda u,v:(lambda a,e:((np.array([0,-.46,2.92])+np.array([np.sin(a)*np.cos(e),-np.cos(a)*np.cos(e),np.sin(e)])*.305),np.array([np.sin(a)*np.cos(e),-np.cos(a)*np.cos(e),np.sin(e)])))((-1.15+2.3*u),(.38+.10*abs(2*u-1)+.75*v)),8,4,.04),paint=painter(RK,.06,6,.05),bone='head',w=.9,ao=False)
part('lens',mesh=moved(lathe([(.30*np.sin(t),-.30*np.cos(t)) for t in np.linspace(.001,PI-.001,9)],14),tr(0,-.58,2.92)),bone='lens',mat='lens',ao=False)
# brow and crown of crystals, stone jaw
for s in(1,-1):
    for x,z,d,L,k in((.10,3.14,(.35,-.62,.62),.30,'l'),(.26,3.18,(.9,-.35,.85),.42,'k'),(.40,3.06,(1.3,.0,.65),.46,'p'),(.44,2.84,(1.3,.15,.1),.34,'l')): put_(k,(s*x,-.42+abs(x)*.5,z),(s*d[0],d[1],d[2]),L,L*.21,'head')
for x,y,d,L,k in((0,-.12,(0,-.06,1),.92,'k'),(.20,-.06,(.34,.0,1),.70,'l'),(-.20,-.06,(-.34,.0,1),.70,'l'),(.13,.10,(.22,.45,1),.60,'p'),(-.13,.10,(-.22,.45,1),.60,'p'),(.33,.06,(.8,.3,1),.48,'k'),(-.33,.06,(-.8,.3,1),.48,'k')): put_(k,(x,y,3.16),d,L,L*.19,'head')
def f_jaw(p): return facets(p,(0,-.42,2.50),.30,12,8,(1.15,.85,.62),.0)
part('jaw',f_jaw,((-.45,-.8,2.25),(.45,0,2.75)),.02,150,None,painter(RK,.06,8,.08,.2),bone='jaw',w=.9,ao=False)
for x in(-.17,0,.17): put_('l',(x,-.66+abs(x)*.4,2.58),(x*.6,-.25,1),.17,.045,'jaw')
# ---- arms: stone sleeves, great stone fists, crystal knuckles
def f_arm(p):
    d=np.minimum(facets(p,(.88,-.22,2.16),.30,14,8,(1.25,1,1),.1),facets(p,(1.36,-.50,1.72),.36,15,8,(1,1.05,1.1),.1));return smin(d,cone(p,SH,EL,.15,.17),.05)
part('arm',f_arm,((.35,-1.0,1.2),(1.95,.2,2.65)),.034,320,None,painter(RK,.04,9,.12,.3,over=lambda c,q,N,L,ao,cv:mix(c,'#ff5ad0',ss(.03,.01,np.abs(noise(q,.30,12)-.5))*.8)),[(I,None),(MIR,'mirror')],.95,ao=False,skin=[('armL',SH,(1.12,-.29,2.03),.25),('foreL',(1.36,-.40,1.84),(1.35,-.75,1.5),.25)])
def f_fist(p):
    d=facets(p,(1.38,-1.16,1.02),.46,17,9,(1.0,1.0,.92),.05)
    for i in range(3): d=np.minimum(d,facets(p,(1.14+.24*i,-1.50,.86),.155,20+i,7,(1,1.1,1.15),.0))
    return np.minimum(d,facets(p,(1.00,-1.24,.92),.15,24,7,(1,1.2,1.),.0))
part('fist',f_fist,((.7,-1.85,.4),(2.0,-.6,1.6)),.032,420,None,painter(RK,.06,10,.12,.3,over=lambda c,q,N,L,ao,cv:mix(c,ramp(L+.05,'#123a3a','#23705a','#6aad6a','#cfe49a'),ss(.60,.72,fbm(q,.3,9))*.5)),both(I,'hand'),1.,ao=False)
for i,(x,y,z,d,L) in enumerate(((1.20,-1.42,1.24,(-.2,-.7,.9),.44),(1.42,-1.42,1.30,(.05,-.55,1),.58),(1.64,-1.36,1.20,(.5,-.5,.9),.44),(1.58,-1.10,1.38,(.6,.1,1),.40))):
    M=onto(np.array([x,y,z]),d,1.,i*15,hint=(.3,1,.2))@sc3(L*.42,L*.42,L);CR['kplk'[i]]+=[(M,'handL'),(MIR@M,'handR')]
# ---- stump legs
part('leg',lambda p:np.minimum(facets(p,(.52,.02,.86),.30,30,8,(1,1,1.05),.1),facets(p,(.58,-.02,.46),.27,31,8,(1,1,1.05),.1)),((.1,-.45,.1),(1.0,.5,1.35)),.036,170,None,painter(RK,-.02,11,.1,.3),[(I,None),(MIR,'mirror')],.7,ao=False,skin=[('legL',HP,KN,.3),('shinL',KN,AN,.3)])
part('foot',lambda p:np.maximum(np.minimum(facets(p,(.58,-.10,.20),.36,32,9,(1.05,1.3,.75),.2),facets(p,(.74,-.50,.13),.15,33,7,(1,1,1),.2)),-p[:,2]+.005),((.1,-.8,-.05),(1.1,.5,.6)),.034,190,None,painter(RK,.0,12,.1,.3),both(I,'foot'),.8,ao=False)
for x,y,L in((.42,-.52,.26),(.62,-.58,.30)):
    M=onto(np.array([x,y,.16]),(0,-.9,.75),1.,10,hint=(.3,1,.2))@sc3(L*.46,L*.46,L);CR['l']+=[(M,'footL'),(MIR@M,'footR')]
# loose prisms that float round him
for i in range(5): a=i/5*2*PI;CR['pklkl'[i]].append((tr(np.sin(a)*1.75,.2-np.cos(a)*1.75,3.25+.22*(-1)**i)@rot('x',20*np.cos(a))@rot('y',20*np.sin(a))@sc3(.17,.17,.36),'orbit'))
for k,cols,sd in(('p',PU,1),('k',PK,2),('l',LI,3)): part('cr_'+k,mesh=crys(),paint=p_cr(cols,sd),inst=CR[k],w=1.6 if k!='p' else 1.6,sharp=20,ao=False)
CFG['face']=.62
# ================================================================ CLIPS
W2=2*PI;Z=(0,0,0);SHUT=(0,0,-TH)
def orb(f,n,k=1): return {'orbit':(0,0,72*k*f/n),'lens.s':(.02,)*3}   # five prisms: a fifth of a turn loops
def mrg(*ds):
    o={}
    for d in ds:
        for k,v in d.items(): o[k]=np.asarray(o[k],float)+np.asarray(v,float) if k in o else v
    return o
def idle(f):
    n=96;w=W2*f/n;s=np.sin;b=s(2*w);return mrg(orb(f,n),{'hips.t':(.03*s(w),0,.03*b-.01),'chest':(2*b,0,3*s(w)),'head':(-2*b,3*s(w),9*s(w-.6)),'jaw':(3+3*s(2*w),0,0),'shell*':(0,0,4*s(2*w-.5)-2),'heart.s':(1+.14*s(4*w),)*3,'hand*.w':(.03*s(w),0,.06*s(2*w-.8)),'orbit.t':(0,0,.06*s(2*w))})
clip('idle',96,fn=idle,loop=True,note='the two halves open and close a little as he breathes')
def walk(f):
    n=36;w=W2*f/n;s=np.sin;o=mrg(orb(f,n),{'hips.t':(.12*s(w),0,.08*np.cos(2*w)-.04),'hips':(5,8*s(w),6*np.cos(w)),'chest':(4,-4*s(w),-11*np.cos(w)),'head':(-6+3*s(2*w),-3*s(w),5*np.cos(w)),'shellL':(0,0,-16+9*s(2*w-1)),'shellR':(0,0,16-9*s(2*w-1)),'handL.w':(0,-.40*np.cos(w),.12+.14*s(w)),'handR.w':(0,.40*np.cos(w),.12-.14*s(w))})
    for k,p in(('L',0),('R',.5)):
        a=(f/n+p)%1;st=.58
        if a<st: o['foot'+k+'.w']=(0,-.24+.48*a/st,0);o['foot'+k]=Z
        else: u=(a-st)/(1-st);e=u*u*(3-2*u);o['foot'+k+'.w']=(0,.24-.48*e,.24*s(PI*u));o['foot'+k]=(16*s(PI*u)*(1-1.6*u),0,0)
    return o
clip('walk',36,fn=walk,loop=True,note='heavy stomp, the shells clap softly')
clip('attack',44,{'chest':[(0,Z),(11,(-8,0,24)),(17,(12,0,-20)),(24,(-4,0,-30)),(30,(14,0,22)),(44,Z)],'hips.t':[(0,Z),(11,(0,.12,.04)),(17,(0,-.14,-.10)),(24,(0,.0,.0)),(30,(0,-.18,-.12)),(44,Z)],'handL.w':[(0,Z),(11,(.10,.55,.95)),(17,(-.55,-.85,-.20)),(22,(-.4,-.6,.0)),(44,Z)],'handR.w':[(0,Z),(14,(-.1,.25,.3)),(24,(-.10,.55,1.0)),(30,(.55,-.85,-.20)),(35,(.4,-.6,.0)),(44,Z)],'handL':[(0,Z),(11,(-60,0,0)),(17,(20,0,-20)),(44,Z)],'handR':[(0,Z),(24,(-60,0,0)),(30,(20,0,20)),(44,Z)],'head':[(0,Z),(11,(0,0,-20)),(17,(-6,0,16)),(30,(-8,0,-16)),(44,Z)],'shell*':[(0,Z),(11,(0,0,14)),(17,(0,0,-14)),(24,(0,0,12)),(30,(0,0,-14)),(44,Z)],'jaw':[(0,Z),(15,(18,0,0)),(30,(22,0,0)),(44,Z)]},fn=lambda f:orb(f,44),hit=17,note='left, right: hits at 0.57 and 1.0 s')
clip('ricochet_shards',60,{'chest':[(0,Z),(14,(10,0,0)),(24,(-16,0,0)),(28,(16,0,0)),(40,(10,0,0)),(60,Z)],'hips.t':[(0,Z),(14,(0,.05,-.22)),(24,(0,.1,.08)),(28,(0,-.18,-.12)),(60,Z)],'handL.w':[(0,Z),(14,(-.75,.05,.55)),(24,(-.35,.35,1.5)),(28,(.55,-.75,.70)),(40,(.50,-.60,.55)),(60,Z)],'handR.w':[(0,Z),(14,(.75,.05,.55)),(24,(.35,.35,1.5)),(28,(-.55,-.75,.70)),(40,(-.50,-.60,.55)),(60,Z)],'hand*':[(0,Z),(14,(-10,0,-40)),(24,(-80,0,0)),(28,(-25,0,35)),(40,(-20,0,30)),(60,Z)],'shell*':[(0,Z),(14,(0,0,-34)),(24,(0,0,-30)),(28,(0,0,34)),(40,(0,0,22)),(60,Z)],'head':[(0,Z),(14,(8,0,0)),(28,(-12,0,0)),(60,Z)],'jaw':[(0,Z),(26,(6,0,0)),(29,(28,0,0)),(42,(8,0,0)),(60,Z)],
 'orbit.s':[(0,(1,)*3),(14,(.55,)*3),(24,(.55,)*3),(32,(2.3,)*3),(36,(2.6,)*3),(37,(.05,)*3),(46,(.05,)*3),(60,(1,)*3)]},fn=lambda f:mrg(orb(f,60),{'orbit':(0,0,360*float(ss(8,34,np.array([f]))[0]))}),hit=28,note='gathers the floating prisms, then flings them out: 0.93 s')
def beam(f):
    k=float(ss(24,32,np.array([f]))[0]*ss(150,140,np.array([f]))[0]);c=float(ss(4,28,np.array([f]))[0]*ss(150,140,np.array([f]))[0]);return {'orbit':(0,0,432*f/160),'lens.s':(.02+c*(.70+.45*k+.10*np.sin(f*1.9)*k),)*3,'head':(1.0*np.sin(f*2.7)*k,0,0),'heart.s':(1+.5*k+.2*np.sin(f*1.3)*k,)*3,'hand*.w':(0,0,.05*np.sin(f*.3)*k)}
clip('prism_beam',160,{'root':[(0,Z),(30,Z),(142,(0,0,360)),(160,(0,0,360))],'chest':[(0,Z),(18,(-10,0,0)),(32,(4,0,0)),(142,(4,0,0)),(160,Z)],'head':[(0,Z),(18,(-10,0,0)),(32,(4,0,0)),(142,(4,0,0)),(160,Z)],'hips.t':[(0,Z),(18,(0,.05,-.10)),(32,(0,0,-.16)),(142,(0,0,-.16)),(160,Z)],'hand*.w':[(0,Z),(18,(-.25,.10,.55)),(32,(.30,.35,.60)),(142,(.30,.35,.55)),(160,Z)],'hand*':[(0,Z),(32,(-40,0,40)),(142,(-40,0,40)),(160,Z)],'shell*':[(0,Z),(18,(0,0,-20)),(32,(0,0,26)),(142,(0,0,26)),(160,Z)],'jaw':[(0,Z),(32,(12,0,0)),(142,(12,0,0)),(160,Z)]},fn=beam,hit=32,note='the eye charges for 1 s, then one slow full turn (1.0 to 4.7 s). The clip turns him itself')
clip('mirror_clones',64,{'root':[(0,Z),(12,(0,0,-30)),(34,(0,0,1080)),(64,(0,0,1080))],'shell*':[(0,Z),(12,(0,0,18)),(18,SHUT),(33,SHUT),(40,(0,0,30)),(64,Z)],'chest':[(0,Z),(12,(-6,0,0)),(18,(14,0,0)),(33,(14,0,0)),(40,(-14,0,0)),(64,Z)],'hips.t':[(0,Z),(12,(0,0,.08)),(18,(0,0,-.20)),(33,(0,0,.45)),(39,(0,0,-.10)),(64,Z)],'hand*.w':[(0,Z),(12,(.3,.2,.6)),(18,(-.95,.45,.60)),(33,(-.95,.45,.60)),(40,(.45,.1,.95)),(64,Z)],'fore*.p':[(0,Z),(12,Z),(18,(-.6,.6,-1.2)),(33,(-.6,.6,-1.2)),(40,Z),(64,Z)],'foot*.w':[(0,Z),(18,(0,0,0)),(28,(-.05,.05,.40)),(33,(-.05,.05,.45)),(39,Z),(64,Z)],'head.t':[(0,Z),(18,(0,.1,-.25)),(33,(0,.1,-.25)),(40,Z),(64,Z)],'orbit.s':[(0,(1,)*3),(18,(.6,)*3),(34,(1.9,)*3),(64,(1,)*3)]},fn=lambda f:mrg(orb(f,64),{'root.t':(.10*np.sin(f*2.6)*(20<f<36),0,0)}),hit=34,note='snaps shut, spins, and bursts open: the copies appear at 1.13 s')
def storm(f): k=float(ss(26,36,np.array([f]))[0]*ss(112,100,np.array([f]))[0]);return {'orbit':(0,0,1080*f/124),'lens.s':(.02+.55*k,)*3,'shell*':(0,0,3*np.sin(f*1.7)*k),'chest':(1.2*np.sin(f*2.3)*k,0,0),'heart.s':(1+1.1*k+.3*np.sin(f*1.1)*k,)*3,'hips.t':(0,0,.05*np.sin(f*.25)*k)}
clip('prism_storm',124,{'hips.t':[(0,Z),(18,(0,0,-.30)),(34,(0,0,.75)),(100,(0,0,.75)),(110,(0,0,-.15)),(124,Z)],'chest':[(0,Z),(18,(18,0,0)),(34,(-14,0,0)),(100,(-12,0,0)),(110,(10,0,0)),(124,Z)],'head':[(0,Z),(18,(14,0,0)),(34,(-16,0,0)),(100,(-14,0,0)),(124,Z)],'shell*':[(0,Z),(18,(0,0,-TH+6)),(34,(0,0,52)),(100,(0,0,52)),(110,(0,0,-10)),(124,Z)],'hand*.w':[(0,Z),(18,(-.55,.10,.15)),(34,(.35,.25,1.75)),(100,(.35,.25,1.65)),(110,(.05,-.2,-.1)),(124,Z)],'hand*':[(0,Z),(34,(-80,0,30)),(100,(-80,0,30)),(110,Z),(124,Z)],'foot*.w':[(0,Z),(22,Z),(34,(.0,.10,.62)),(100,(.0,.10,.62)),(109,Z),(124,Z)],'foot*':[(0,Z),(22,Z),(34,(26,0,0)),(100,(26,0,0)),(109,Z),(124,Z)],'jaw':[(0,Z),(34,(26,0,0)),(100,(22,0,0)),(124,Z)],'orbit.s':[(0,(1,)*3),(18,(.6,)*3),(36,(2.0,)*3),(100,(2.1,)*3),(124,(1,)*3)],'orbit.t':[(0,Z),(34,(0,0,.5)),(100,(0,0,.5)),(124,Z)]},fn=storm,hit=36,note='ultimate: rises off the ground, both halves thrown wide, every crystal lit (1.2 to 3.4 s)')
SH_=dict(shell=SHUT,hand=(-.95,.45,.60),pole=(-.6,.6,-1.2),head=(0,.1,-.25),hips=(0,0,-.50),foot=(-.12,.0,.0))
clip('geode_shell',40,{'shell*':[(0,Z),(8,(0,0,20)),(16,SHUT),(19,(0,0,-TH+5)),(23,SHUT),(40,SHUT)],'hand*.w':[(0,Z),(8,(.1,.05,.4)),(15,SH_['hand']),(40,SH_['hand'])],'fore*.p':[(0,Z),(8,Z),(15,SH_['pole']),(40,SH_['pole'])],'head.t':[(0,Z),(15,SH_['head']),(40,SH_['head'])],'chest':[(0,Z),(8,(-8,0,0)),(16,(12,0,0)),(40,(10,0,0))],'hips.t':[(0,Z),(8,(0,0,.10)),(18,SH_['hips']),(22,(0,0,-.44)),(26,SH_['hips']),(40,SH_['hips'])],'foot*.w':[(0,Z),(18,SH_['foot']),(40,SH_['foot'])],'orbit.s':[(0,(1,)*3),(16,(.02,)*3),(40,(.02,)*3)]},fn=lambda f:orb(f,40),hit=16,note='slams shut and stays a boulder (hold the last frame, or play shell_idle)')
def shi(f): w=W2*f/60;j=bump(f,20,24)-bump(f,24,28)+bump(f,28,32);return mrg(orb(f,60,0),{'shell*':(0,0,-TH+1.5+1.5*np.sin(2*w)),'hand*.w':SH_['hand'],'fore*.p':SH_['pole'],'head.t':SH_['head'],'chest':(10,3*j,0),'hips.t':(.03*j,0,-.50+.02*np.sin(2*w)),'hips':(0,3*j,0),'foot*.w':SH_['foot'],'orbit.s':(.02,)*3,'heart.s':(1.2+.3*np.sin(2*w),)*3})
clip('shell_idle',60,fn=shi,loop=True,note='a boulder that rattles now and then; cannot be hurt')
clip('shell_open',44,{'shell*':[(0,(0,0,-TH+1.5)),(8,(0,0,-TH+8)),(11,SHUT),(18,(0,0,40)),(26,(0,0,10)),(44,Z)],'hand*.w':[(0,SH_['hand']),(12,SH_['hand']),(20,(.45,.15,1.0)),(44,Z)],'fore*.p':[(0,SH_['pole']),(12,SH_['pole']),(18,Z),(44,Z)],'head.t':[(0,SH_['head']),(12,SH_['head']),(18,(0,0,.05)),(44,Z)],'chest':[(0,(10,0,0)),(12,(14,0,0)),(19,(-18,0,0)),(44,Z)],'hips.t':[(0,(0,0,-.50)),(12,(0,0,-.55)),(19,(0,0,.12)),(26,(0,0,-.06)),(44,Z)],'foot*.w':[(0,SH_['foot']),(14,SH_['foot']),(22,Z),(44,Z)],'orbit.s':[(0,(.02,)*3),(14,(.02,)*3),(22,(1.4,)*3),(44,(1,)*3)],'jaw':[(0,Z),(16,(4,0,0)),(20,(26,0,0)),(34,(6,0,0)),(44,Z)]},fn=lambda f:orb(f,44),hit=18,note='the shell is broken: bursts open')
clip('roar',96,{'shell*':[(0,SHUT),(14,SHUT),(17,(0,0,-TH+8)),(20,SHUT),(26,(0,0,-TH+12)),(29,SHUT),(38,(0,0,44)),(74,(0,0,38)),(96,Z)],'hand*.w':[(0,SH_['hand']),(30,SH_['hand']),(39,(.45,.15,1.15)),(74,(.45,.15,1.05)),(96,Z)],'fore*.p':[(0,SH_['pole']),(30,SH_['pole']),(36,Z),(96,Z)],'hand*':[(0,Z),(30,Z),(39,(-70,0,20)),(74,(-70,0,20)),(96,Z)],'head.t':[(0,SH_['head']),(30,SH_['head']),(38,Z),(96,Z)],'chest':[(0,(10,0,0)),(30,(14,0,0)),(39,(-18,0,0)),(74,(-15,0,0)),(96,Z)],'hips.t':[(0,(0,0,-.50)),(30,(0,0,-.55)),(39,(0,0,.12)),(74,(0,0,.05)),(96,Z)],'foot*.w':[(0,SH_['foot']),(31,SH_['foot']),(40,Z),(96,Z)],'orbit.s':[(0,(.02,)*3),(32,(.02,)*3),(42,(1.7,)*3),(74,(1.5,)*3),(96,(1,)*3)],'jaw':[(0,Z),(34,Z),(40,(30,0,0)),(74,(26,0,0)),(90,Z),(96,Z)]},fn=lambda f:mrg(orb(f,96,2),{'head':(0,0,8*np.sin(f*.4)*(40<f<74)),'heart.s':(1+.6*(38<f<76),)*3}),hit=38,note='entrance: just a boulder, it rattles twice, then opens')
def stun(f):
    w=W2*f/60;s=np.sin;return mrg(orb(f,60),{'hips.t':(.12*s(w),0,-.16+.03*np.cos(2*w)),'hips':(4,7*s(w),0),'chest':(18,7*s(w-.4),6*np.cos(w)),'head':(14+6*np.cos(w-.9),20*s(w-.8),6*s(w)),'jaw':(16+4*s(2*w),0,0),'shellL':(0,8*s(w-1),-14+8*s(w)),'shellR':(0,8*s(w-1),-2+8*s(w)),'hand*.w':(.05,-.08,-.12),'handL':(12,0,0),'handR':(12,0,0),'heart.s':(.6+.2*s(4*w),)*3,'orbit.t':(0,0,-.25),'orbit':(10*s(w),10*np.cos(w),0),'footL.w':(.08,0,0),'footR.w':(-.08,.05,0)})
clip('stunned',60,fn=stun,loop=True,note='reeling, prisms wobbling round his head')
