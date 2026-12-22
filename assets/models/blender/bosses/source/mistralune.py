# MISTRALUNE. Big idea: a stag whose antlers are one great crescent, carrying the moon. Night sky below, moonlit mist above.
from bk import *
MIST=('#1c1450','#403c98','#6f80cc','#a9bce6','#eadfd6');NIGHT=('#080726','#141250','#2b2288','#5038b4','#8a6ad8');ANT=('#4a2350','#a06a5e','#e2b468','#ffe3a0','#fff4d2')
glow('moon','#ffe09c',.74);glow('moonspot','#f3b56c',.60);glow('star','#ffc648',.95);glow('eye','#8af0ff',1.1)
B=lambda n,p,v:bone(n,p,v)
B('root',None,(0,0,0));B('body','root',(0,.62,1.62));B('chest','body',(0,-.15,1.72));B('neck1','chest',(0,-.68,1.98));B('neck2','neck1',(0,-.95,2.42));B('head','neck2',(0,-1.12,2.84));B('jaw','head',(0,-1.28,2.76))
MC=np.array([0,-.86,3.98]);AT=rot('x',-24);B('moon','head',MC);B('halo','moon',MC);B('orbit','moon',MC);AXIS['orbit']=AT;AXIS['halo']=AT
bones2('ear','head',(.22,-1.08,3.08));AS=(.30,-.52,1.55);AK=(.31,-.62,.92);AF=(.31,-.52,.30);HS=(.31,.62,1.58);HK=(.33,.98,.86);HF=(.33,.80,.28)
bones2('fu','chest',AS);bones2('fl','fu',AK,True);bones2('ff','fl',AF,True);bones2('hu','body',HS);bones2('hl','hu',HK,True);bones2('hf','hl',HF,True)
for k in 'LR': ik('fu'+k,'fl'+k,'ff'+k,(0,-1,.05));ik('hu'+k,'hl'+k,'hf'+k,(0,1,.1))
TL=[(0,.98,1.92),(0,1.30,2.02),(0,1.66,1.86),(0,2.02,1.98)]
for i in range(3): B(f'tail{i+1}','body' if i==0 else f'tail{i}',TL[i]);spring(f'tail{i+1}',TL[i+1],1.5+.3*i,.16,40)
# ---- body
def f_body(p):
    x=np.abs(p[:,0]);q=np.stack([x,p[:,1],p[:,2]],1)
    d=smin(ell(p,(0,-.50,1.74),(.54,.60,.60)),ell(p,(0,.10,1.70),(.47,.72,.46)),.22);d=smin(d,ell(p,(0,.64,1.74),(.50,.50,.50)),.2)
    d=smin(d,ell(q,(.26,.66,1.46),(.21,.30,.42)),.14);d=smin(d,ell(q,(.27,-.52,1.50),(.18,.25,.40)),.14)
    d=smin(d,cone(p,(0,-.62,1.95),(0,-.95,2.45),.44,.31),.20);d=smin(d,cone(p,(0,-.95,2.45),(0,-1.12,2.88),.30,.24),.12);return smin(d,ell(p,(0,-.80,1.62),(.26,.30,.36)),.18)
def sky(q,N,L,seed=1):   # the night sky, painted
    n=fbm(q,.42,seed);c=ramp(L*.62+(n-.5)*.9+.12,*NIGHT);c=mix(c,'#c2409c',ss(.56,.72,fbm(q,.30,seed+4))*.55);c=mix(c,'#1a86a8',ss(.58,.74,fbm(q,.33,seed+9))*.5)
    s=np.maximum(stars(q,N,.21,.020,.105,seed),spots(q,.075,.003,.011,seed+2)*.9);return mix(c,'#ffe9a8',s)
def coat(hi,lo,seed):   # pale mist above, night below, with a curling edge
    def f(c,q,N,L,ao,cv):
        t=(q[:,2]-lo)/(hi-lo)+.10*N[:,2]+.42*(fbm(q,.36,seed+3)-.5)+.10*np.sin(q[:,1]*7+3*noise(q,.4,seed));m=ss(.44,.56,t);k=mix(sky(q,N,L,seed),'#6a78e0',ss(.30,.47,t)*.55);c=c*m[:,None]+k*(1-m)[:,None];return mix(c,'#fff0d0',ss(.10,.0,np.abs(t-.53))*.55)
    return f
part('body',f_body,((-.68,-1.6,.9),(.68,1.28,3.2)),.032,1900,lambda p:f_body(p)+.010*(noise(p*A(1,1,.5),.12)-.5),painter(MIST,-.02,2,.10,.3,aomin=.5,over=coat(2.95,1.75,3)),
     skin=[('body',(0,.75,1.70),(0,.25,1.70),.45),('chest',(0,-.10,1.72),(0,-.62,1.80),.45),('neck1',(0,-.72,2.02),(0,-.92,2.36),.34),('neck2',(0,-.97,2.48),(0,-1.08,2.78),.28)])
# ---- head
def f_head(p):
    x=np.abs(p[:,0]);q=np.stack([x,p[:,1],p[:,2]],1);d=ell(p,(0,-1.18,2.92),(.255,.31,.27));d=smin(d,cone(p,(0,-1.32,2.86),(0,-1.70,2.62),.20,.125),.12);d=smin(d,ell(p,(0,-1.75,2.60),(.13,.09,.10)),.05)
    d=smin(d,ell(q,(.16,-1.34,2.97),(.10,.13,.07)),.06);return smax(d,-ell(q,(.245,-1.36,2.875),(.065,.12,.055)),.04)
def o_head(c,q,N,L,ao,cv):
    x=np.abs(q[:,0]);k=sky(q,N,L,7);t=ss(.05,.12,x-.075-.28*ss(-1.45,-1.1,q[:,1])*0+.03*(noise(q,.1)-.5))*ss(3.02,2.90,q[:,2]+.10*noise(q,.12));m=ss(2.78,2.70,q[:,2]+.25*(q[:,1]+1.5))
    c=mix(c,'#28206e',np.clip(t*.9,0,1)*ss(.12,.20,x)*.85);c=mix(c,'#241c62',ss(-1.66,-1.72,q[:,1])*.85);dm=np.abs(x)+np.abs(q[:,2]-3.02)*.7;c=mix(c,'#ffd76a',ss(.075,.060,dm)*(q[:,1]<-1.3));return c
HB=tr(0,-1.12,2.90)@sc(1.22)@tr(0,1.12,-2.90)
part('head',f_head,((-.36,-1.95,2.4),(.36,-.8,3.25)),.022,900,None,painter(MIST,.05,5,.06,.2,over=o_head),inst=[(HB,'head')],w=1.4)
part('eye',lambda p:ell(p,(.215,-1.37,2.885),(.055,.095,.050)),((.1,-1.5,2.8),(.3,-1.2,2.98)),.012,90,None,None,[(HB,'head'),(MIR@HB,'head')],mat='eye',ao=False)
part('lids',mesh=tube([(.17,-1.50,2.90),(.245,-1.43,2.955),(.275,-1.33,2.965),(.27,-1.22,2.92)],[.012,.030,.030,.010],5),paint=painter(('#120c3c','#2b2288','#5038b4'),.0,5,.02),inst=[(HB,'head'),(MIR@HB,'head')],w=.6,ao=False)
def f_ear(p): d=ell(p,(.42,-1.02,3.06),(.24,.055,.10));return smax(d,-ell(p,(.44,-1.09,3.07),(.17,.05,.055)),.03)
part('ear',f_ear,((.12,-1.2,2.9),(.72,-.9,3.25)),.018,150,None,painter(MIST,.02,6,.05,over=lambda c,q,N,L,ao,cv:mix(c,'#c05aa8',ss(-.2,-.8,N[:,1])*.55)),[(tr(.24,.02,3.12)@rot('y',-18)@sc(1.15)@tr(-.20,0,-3.03),'earL'),(MIR@tr(.24,.02,3.12)@rot('y',-18)@sc(1.15)@tr(-.20,0,-3.03),'earR')],1.)
# ---- the crescent antlers
R0=.90
def ap(a,r=R0,y=0): v=np.array([np.sin(a)*r,y,-np.cos(a)*r]);return MC+AT[:3,:3]@v
def antler():
    ms=[];n=17;A_=np.linspace(.10,2.62,n);rr=[.055+.115*np.sin(PI*min(1,(i/(n-1))*1.03))**.8*(1-.35*i/(n-1)) for i in range(n)];rr[-1]=.008
    ms.append(tube([ap(a) for a in A_],rr,7,flat=.72));ms.append(tube([(.10,-1.10,3.02),(.12,-1.02,3.16),ap(.13)+np.array([0,.0,.02])],[.10,.085,.07],7))
    for a,L,b in((.72,.34,.35),(1.18,.42,.30),(1.62,.40,.25),(2.05,.30,.2)): ms.append(tube([ap(a),ap(a+b*.35,R0+L*.55),ap(a+b,R0+L)],[.085,.060,.006],6))
    ms.append(tube([ap(.30),ap(.36,R0-.05,-.18),ap(.52,R0+.02,-.40)],[.07,.05,.006],6));return join(ms)
def p_ant(q,N,Nw,ao,cv):
    v=(q-MC)@AT[:3,:3];r=np.hypot(v[:,0],v[:,2]);L=.42+.22*N[:,2]-.10*N[:,1]+.45*ss(1.05,.72,r)*ss(.2,-.5,((v/ (ln(v)[:,None]+1e-6))*(N@AT[:3,:3])).sum(1))+.16*(noise(q*A(1,1,1),.09)-.5)+.12*(r-1.);c=ramp(L,*ANT)
    a=np.arctan2(v[:,0],-v[:,2]);return mix(c,'#8a4a6a',ss(.85,1.,np.sin(a*22+2*noise(q,.2)))*.35*ss(1.0,.9,r))
part('antler',mesh=antler(),paint=p_ant,inst=[(I,'head'),(MIR,'head')],w=1.05,ao=False)
# ---- moon, halo, little stars
MR=.46;part('moon',mesh=lathe([(MR*np.sin(t),-MR*np.cos(t)) for t in np.linspace(.001,PI-.001,12)],18),inst=[(tr(*MC),'moon')],mat='moon',ao=False)
def crater(d,r): d=np.array(d,float);d/=np.linalg.norm(d);return moved((np.vstack([[0,0,.012+0]]+[[np.cos(a)*r*(1+.12*np.sin(3*a)),np.sin(a)*r,.004-r*r*.9] for a in np.arange(9)/9*2*PI]),np.array([(0,1+i,1+(i+1)%9) for i in range(9)])),onto(MC+d*MR,d))
part('craters',mesh=join([crater(d,r) for d,r in(((.35,-.8,.55),.13),((-.45,-.8,.25),.095),((.05,-1,-.15),.075),((-.15,-.55,.85),.10),((.62,-.7,-.05),.06),((-.5,-.3,.8),.07),((.5,.6,.6),.12),((-.4,.8,.3),.1))]),inst=[(I,'moon')],mat='moonspot',ao=False)
part('halo',mesh=moved(ring(.64,.020,36,5),tr(*MC)@AT@rot('x',90)),inst=[(I,'halo')],mat='star',ao=False)
def st4(s,t=.35): V=[(0,0,s*1.25),(s*.26,0,s*.26),(s,0,0),(s*.26,0,-s*.26),(0,0,-s*1.25),(-s*.26,0,-s*.26),(-s,0,0),(-s*.26,0,s*.26),(0,-s*t,0),(0,s*t,0)];return np.array(V,float),np.array([(i,(i+1)%8,8) for i in range(8)]+[((i+1)%8,i,9) for i in range(8)])
part('stars',mesh=join([moved(st4(s),tr(*ap(a,r,y))@AT) for a,r,y,s in((.0,1.02,-.42,.10),(1.25,1.45,-.10,.13),(2.4,1.38,.12,.09),(3.5,1.12,-.05,.14),(4.4,1.44,.1,.10),(5.4,1.40,-.15,.12))]),inst=[(I,'orbit')],mat='star',ao=False)
# ---- legs
def leg(a,b,c,r): return lambda p:smin(smin(cone(p,a,b,r[0],r[1]),sphere(p,b,r[1]*1.12),.05),cone(p,b,c,r[1]*.92,r[2]),.05)
for n,pts,r,bb in(('f',(AS,AK,AF),(.215,.125,.095),((.0,-.95,.1),(.62,-.2,1.85))),('h',(HS,HK,HF),(.265,.125,.095),((.0,.3,.1),(.7,1.25,1.9)))):
    k=n;part(k+'leg',leg(*pts,r),bb,.026,300,None,painter(MIST,-.02,8,.08,.3,aomin=.55,over=coat(2.95,1.75,11)),[(I,None),(MIR,'mirror')],.95,skin=[(k+'uL',pts[0],pts[1],.16),(k+'lL',pts[1],pts[2],.12)])
def f_puff(p):   # mist billowing round the hoof, built around the ankle
    d=ell(p,(0,0,-.03),(.15,.16,.13))
    for i in range(7): a=i/7*2*PI;d=smin(d,horn(p,[(np.sin(a)*.10,-np.cos(a)*.10,.02),(np.sin(a+.3)*.24,-np.cos(a+.3)*.24+.02,-.03),(np.sin(a+.6)*.27,-np.cos(a+.6)*.27+.06,-.16),(np.sin(a+1.1)*.34,-np.cos(a+1.1)*.34+.05,-.10+.05*(i%2))],.085,.012,6,.02),.045)
    return d
part('puff',f_puff,((-.42,-.42,-.3),(.42,.45,.2)),.022,300,None,painter(('#2a2a90','#5c70d0','#90b0ea','#c6daf0','#f6e8d2'),.06,9,.06,.2,aomin=.55),both(tr(*AF),'ff')+both(tr(*HF),'hf'),.75)
part('hoof',mesh=lathe([(.001,0),(.155,.0),(.165,.03),(.115,.20),(.001,.22)],9),paint=painter(ANT,.0,10,.05),inst=both(tr(AF[0],AF[1]-.05,0),'ff')+both(tr(HF[0],HF[1]-.05,0),'hf'),w=.6,sharp=50,ao=False)
# ---- mist: mane, beard, tail, wisps along the back
p_mist=lambda sd,k=0.:painter(('#1e1a68','#4149b4','#7389dc','#adc4ee','#f2e4d2'),-.03+k,sd,.05,.25,lambda q,N:.18*np.sin(q[:,2]*16+q[:,0]*9+q[:,1]*7),aomin=.6)
def lock(a,dirs,L,r,curl=.25,s=1):   # one curling strand
    a=np.array(a,float);d=np.array(dirs,float);d/=np.linalg.norm(d);up=np.array([0,0,1.]);return tube(bez([a,a+d*L*.4+up*.10*L,a+d*L*.75-up*.12*L,a+d*L+up*curl*L],8),[r*.7,r,r*1.02,r*.95,r*.78,r*.55,r*.30,.006],6,flat=.62)
g=np.random.default_rng(4);M_=[('a',(0,-.98,3.02),'head'),('b',(0,-.80,2.72),'neck2'),('c',(0,-.62,2.40),'neck1'),('d',(0,-.36,2.16),'chest')]
for i,(k,o,pa) in enumerate(M_):
    o=np.array(o);B('mane_'+k,pa,o);tip=o+np.array([0,.62,-.05]);spring('mane_'+k,tip,1.5+.12*i,.17,34);ms=[]
    for s in(-1,1):
        for j in range(3): ms.append(lock(o+np.array([s*(.05+.07*j),-.02+.03*j,-.02-.09*j]),(s*(.30+.42*j)+g.normal()*.08,1.0-.1*j,.10-.38*j),(.70,.62,.52)[j]*(1+.10*i),.115,.30))
    ms.append(lock(o,(0,1,.35),.72,.13,.35));part('mane_'+k,mesh=join(ms),paint=p_mist(20+i),bone='mane_'+k,w=.75,ao=False)
B('beard','neck1',(0,-1.02,2.15));spring('beard',(0,-1.12,1.55),1.6,.18,26)
part('beard',mesh=join([lock((x,-.98+.05*abs(x)*4,2.22-.14*j-.3*abs(x)),(x*1.4,-.45,-1),.62-.06*j,.12,.10) for j in range(3) for x in((-.16,.16) if j%2 else (-.26,0,.26))]),paint=p_mist(26),bone='beard',w=.75,ao=False)
part('tail',mesh=join([tube(bez([(s*.03,.92,1.90),(s*.12,1.30,2.16+.06*s),(s*.20,1.62,1.62+.14*abs(s)),(s*.26,2.05,1.84+.2*(s==0)),(s*.16,2.25,2.14+.1*s)],10),[.10,.16,.20,.22,.21,.18,.14,.09,.05,.006],6,flat=.7) for s in(-1,0,1)]),paint=p_mist(27),w=.8,ao=False,skin=[('body',(0,.7,1.8),(0,.9,1.88),.08),('tail1',(0,1.0,1.94),(0,1.26,2.0),.14),('tail2',(0,1.34,1.98),(0,1.62,1.86),.14),('tail3',(0,1.70,1.86),(0,2.2,2.05),.14)])
part('wisps',mesh=join([lock((s*x,y,2.06-.10*x),(s*.55,.9,.25),.42,.085,.35) for y,x in((-.10,.16),(.20,.10),(.46,.18),(.70,.10)) for s in(-1,1)]),paint=p_mist(28),w=.7,ao=False,skin=[('body',(0,.75,1.9),(0,.25,1.9),.4),('chest',(0,-.10,1.95),(0,-.5,2.),.4)])
CFG['face']=.62
# ================================================================ CLIPS
W2=2*PI;Z=(0,0,0)
def orb(f,k=1.): return (0,f*k,0)
def idle(f):
    n=96;w=W2*f/n;s=np.sin;e=bump(f,20,28)+bump(f,31,38);e2=bump(f,66,74)
    return {'body.t':(.02*s(w),0,.025*s(2*w)-.01),'chest':(.8*s(2*w),0,0),'neck1':(2.5*s(2*w-.5),0,3*s(w)),'neck2':(2*s(2*w-.9),0,4*s(w-.3)),'head':(-2*s(2*w-1.2),3*s(w),7*s(w-.6)),'earL':(0,0,-26*e+4*s(3*w)),'earR':(0,0,26*e2),
     'moon.t':(0,0,.045*s(2*w)),'orbit':(0,60*f/n,0),'halo.s':(1+.05*s(2*w),)*3,'_wind':(.10*s(w),.08*s(2*w),.05*s(w+1))}
clip('idle',96,fn=idle,loop=True,note='breathing mist, the moon bobbing in its cradle')
def walk(f):
    n=36;w=W2*f/n;s=np.sin;o={'body.t':(.03*s(w),0,.035*np.cos(2*w)),'body':(1.5*s(2*w),2.5*s(w),2*np.cos(w)),'chest':(-1.5*s(2*w+.5),-2*s(w),-3*np.cos(w)),'neck1':(5+4*s(2*w+.4),0,2*np.cos(w)),'neck2':(-3*s(2*w+.1),0,1*np.cos(w)),'head':(-3*s(2*w-.4),0,0),'moon.t':(0,.03*s(2*w),.04*s(2*w-1)),'orbit':(0,60*f/n,0),'_wind':(0,.25,.02)}
    quad(o,f,n,.72,.60,.34,ph=(0,.5,.72,.22));return o
clip('walk',36,fn=walk,loop=True,note='slow royal stride')
T4=lambda a,*r:[(f,v) for f,v in((a,Z),)+r]
clip('attack',38,{'body':[(0,Z),(11,(3,0,8)),(17,(-2,0,-10)),(38,Z)],'body.t':[(0,Z),(11,(0,.16,-.05)),(17,(0,-.30,-.10)),(24,(0,-.25,-.06)),(38,Z)],'neck1':[(0,Z),(11,(-14,0,18)),(17,(34,0,-20)),(24,(30,0,-26)),(38,Z)],'neck2':[(0,Z),(11,(-10,0,16)),(17,(24,0,-22)),(24,(22,0,-28)),(38,Z)],'head':[(0,Z),(11,(14,-14,14)),(17,(26,24,-16)),(24,(24,28,-24)),(38,Z)],
 'ffR.w':[(0,Z),(9,(0,0,.05)),(13,(0,-.25,.35)),(17,(0,-.42,0)),(28,(0,-.42,0)),(33,(0,-.2,.12)),(38,Z)],'moon.t':[(0,Z),(11,(0,.08,.05)),(17,(0,-.14,0)),(26,(0,.05,0)),(38,Z)],'orbit':[(0,Z),(17,(0,120,0)),(38,(0,240,0))]},hit=16,note='sweeps the crescent antlers')
S=33
clip('starfall',62,{'body':[(0,Z),(8,(4,0,0)),(20,(-34,0,0)),(28,(-38,0,0)),(S,(7,0,0)),(38,(3,0,0)),(62,Z)],'body.t':[(0,Z),(8,(0,.10,-.12)),(20,(0,.10,.12)),(28,(0,.12,.16)),(S,(0,-.12,-.16)),(40,(0,-.08,-.06)),(62,Z)],'chest':[(0,Z),(20,(-10,0,0)),(28,(-12,0,0)),(S,(6,0,0)),(62,Z)],
 'neck1':[(0,Z),(8,(12,0,0)),(20,(8,0,0)),(28,(-4,0,0)),(S,(18,0,0)),(42,(10,0,0)),(62,Z)],'neck2':[(0,Z),(8,(6,0,0)),(20,(10,0,0)),(28,(0,0,0)),(S,(16,0,0)),(62,Z)],'head':[(0,Z),(8,(8,0,0)),(20,(18,0,0)),(28,(-8,0,0)),(S,(14,0,0)),(62,Z)],
 'ffL.w':[(0,Z),(8,Z),(16,(0,-.25,1.15)),(20,(0,-.42,1.72)),(28,(0,-.30,1.95)),(S,(0,-.22,0)),(50,(0,-.22,0)),(56,(0,-.1,.10)),(62,Z)],'ffR.w':[(0,Z),(8,Z),(16,(0,-.05,.95)),(20,(0,-.15,1.45)),(28,(0,-.48,1.72)),(S,(0,-.22,0)),(44,(0,-.22,0)),(50,(0,-.1,.10)),(56,Z)],'ffL':[(0,Z),(20,(70,0,0)),(28,(50,0,0)),(S,Z)],'ffR':[(0,Z),(20,(80,0,0)),(28,(40,0,0)),(S,Z)],
 'moon.s':[(0,(1,)*3),(8,(.88,)*3),(27,(1.32,)*3),(S,(1.05,)*3),(62,(1,)*3)],'moon.t':[(0,Z),(27,(0,0,.22)),(S,(0,-.05,-.04)),(62,Z)],'orbit.s':[(0,(1,)*3),(8,(.75,)*3),(27,(1.75,)*3),(S,(.65,)*3),(48,(1.,)*3),(62,(1,)*3)],'orbit':[(0,Z),(28,(0,220,0)),(62,(0,420,0))],'halo.s':[(0,(1,)*3),(27,(1.35,)*3),(S,(.8,)*3),(62,(1,)*3)]},hit=S,note='rears up, the moon swells, the hooves call the stars down')
H=42
clip('moon_halo',74,{'body.t':[(0,Z),(14,(0,.06,.03)),(30,(0,.08,.05)),(H-3,(0,.02,.08)),(H,(0,-.10,-.24)),(54,(0,-.08,-.18)),(74,Z)],'body':[(0,Z),(30,(-3,0,0)),(H,(5,0,0)),(54,(4,0,0)),(74,Z)],'neck1':[(0,Z),(16,(-12,0,0)),(H-4,(-16,0,0)),(H,(30,0,0)),(54,(28,0,0)),(74,Z)],'neck2':[(0,Z),(16,(-8,0,0)),(H-4,(-10,0,0)),(H,(22,0,0)),(54,(20,0,0)),(74,Z)],'head':[(0,Z),(16,(-4,0,0)),(H-4,(-8,0,0)),(H,(20,0,0)),(54,(18,0,0)),(74,Z)],
 'moon.s':[(0,(1,)*3),(H-5,(1.30,)*3),(H,(.90,)*3),(60,(1,)*3),(74,(1,)*3)],'halo.s':[(0,(1,)*3),(12,(.72,)*3),(H-6,(2.3,)*3),(H-3,(2.6,)*3),(H,(3.4,)*3),(H+7,(6.4,)*3),(H+10,(.02,)*3),(60,(.02,)*3),(74,(1,)*3)],'orbit':[(0,Z),(H,(0,420,0)),(74,(0,600,0))],'orbit.s':[(0,(1,)*3),(H-4,(1.5,)*3),(H,(.7,)*3),(74,(1,)*3)],'ff*.w':[(0,Z),(74,Z)]},fn=lambda f:{'halo.abs':(ss(H-9,H-1,np.array([f]))[0]*(f<H+10.5),0,0,.14+3.6*(1-ss(H-7,H,np.array([f]))[0]),90)},hit=H,note='the ring around the moon grows, drops and spreads over the ground')
def fs(f):
    o={};t=0
    for k in range(4): t+=bump(f,20+15*k,37+15*k)
    r=ss(0,12,np.array([f]))[0]*ss(92,78,np.array([f]))[0]
    o={'neck1':(-10*r-9*t,0,0),'neck2':(-6*r-7*t,0,8*np.sin(f*.21)*r),'head':(-4*r+20*t,0,0),'body.t':(0,.05*r,.05*r-.12*t),'moon.s':(1+.16*r+.22*t,)*3,'moon.t':(0,0,.06*r+.10*t),'orbit':(0,f*9,0),'orbit.s':(1+.35*r+.35*t,)*3,'halo.s':(1+.3*t,)*3,'_wind':(0,.2*r,.3*r)}
    L='ffL' if int((f-20)//15)%2==0 else 'ffR'
    if 20<f<80: u=((f-20)%15)/15;o[L+'.w']=(0,-.10*np.sin(PI*u),.55*np.sin(PI*u)**1.5);o[L]=(35*np.sin(PI*u),0,0)
    return o
clip('falling_stars',92,fn=fs,hit=30,note='four stamps, four stars: hits at 1.0, 1.5, 2.0 and 2.5 s')
clip('roar',76,{'neck1':[(0,Z),(14,(16,0,0)),(26,(-16,0,0)),(56,(-16,0,0)),(76,Z)],'neck2':[(0,Z),(14,(12,0,0)),(26,(-14,0,0)),(56,(-14,0,0)),(76,Z)],'head':[(0,Z),(14,(10,0,0)),(26,(-26,0,0)),(56,(-26,0,0)),(76,Z)],'body.t':[(0,Z),(14,(0,.08,-.12)),(26,(0,-.06,.05)),(56,(0,-.05,.04)),(76,Z)],'moon.s':[(0,(1,)*3),(14,(.8,)*3),(28,(1.35,)*3),(56,(1.28,)*3),(76,(1,)*3)],'orbit.s':[(0,(1,)*3),(14,(.7,)*3),(28,(1.7,)*3),(56,(1.6,)*3),(76,(1,)*3)],'orbit':[(0,Z),(76,(0,480,0))],'halo.s':[(0,(1,)*3),(14,(.8,)*3),(28,(1.5,)*3),(56,(1.4,)*3),(76,(1,)*3)],'ffR.w':[(0,Z),(26,Z),(33,(0,-.12,.40)),(38,(0,-.10,0)),(44,(0,-.12,.40)),(49,(0,-.10,0)),(70,(0,-.1,0)),(73,(0,-.05,.05)),(76,Z)],'ear*':[(0,Z),(26,(0,0,-30)),(56,(0,0,-30)),(76,Z)]},
 fn=lambda f:{'neck2':(0,0,5*np.sin(f*.3)*(26<f<56)),'_wind':(0,.5*(22<f<58),.2*(22<f<58))},note='entrance: bugles at the sky, moon and stars flare')
def stun(f):
    w=W2*f/64;s=np.sin;return {'body.t':(.09*s(w),0,-.20+.03*np.cos(2*w)),'body':(3,6*s(w),2*s(w)),'chest':(4,-3*s(w),0),'neck1':(26+4*np.cos(w),0,8*s(w-.4)),'neck2':(16,8*s(w-.6),8*s(w-.7)),'head':(6+6*np.cos(w-1),16*s(w-1),0),'ear*':(0,0,24+8*s(2*w)),'moon.t':(.16*s(w-1.4),0,-.14+.04*np.cos(2*w)),'moon.s':(.82,)*3,'orbit.s':(.8,)*3,'orbit':(0,60*f/64,14*s(w)),'halo.s':(.85,)*3,'halo':(18*s(w),0,18*np.cos(w)),'ffL.w':(.14,-.10,0),'ffR.w':(-.14,.06,0),'hfL.w':(.10,.10,0),'hfR.w':(-.10,-.06,0)}
clip('stunned',64,fn=stun,loop=True,note='legs splayed, the moon hangs low and wobbles')
