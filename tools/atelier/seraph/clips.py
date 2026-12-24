# HOW SHE MOVES. 30 frames a second, metres, Blender's axes (she looks down -y, z up). Turns are degrees: chest and head +x = forward, +z = to her left.
# 'x*' = both sides, given for her left. The swords lead: .o = where the grip is, seen from that shoulder, .d = where the blade should point, .p of the forearm moves the elbow. arms.py finds the hand, the wrist and the arm that fit. Feet hang from her hips.
# HOLDS (at the end) says where a blade may point along her arm (a stab), where it is stuck in the floor, and where the written direction counts more.
# Wings, her left one: w1/w2/w3 = shoulder, elbow, wrist. +z folds it back, -y lifts it, +x tips its front edge down. The feathers (f1 to f4) are springs: they always come late.
# The cloak is not in here: js/boss/seraph/cloak.js hangs it. Traveling is the fight's job, too: a clip stays over one spot.
import os,sys;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../assets/models/blender/bosses/source'))
import bk
from bk import *
import bones as B
_m=bk.mirv
bk.mirv=lambda ch,v:np.asarray(v,float)*(-1,1,1) if ch.endswith('.d') else _m(ch,v)      # a direction mirrors like a place
W2=2*PI;S_=np.sin;ss1=lambda a,b,x:float(ss(a,b,np.array([x]))[0])
for n,p,v in B.bones(): bone(n,p,v)
at={n:np.array(v) for n,_,v in BONES}
for k,s in(('R',1),('L',-1)):
    d=B.BLADE*[s,1,1];d=np.array([d[0],-d[2],d[1]]);f=B.HA.FLAT*[s,1,1];f=np.array([f[0],-f[2],f[1]]);held('sword'+k,d,f)
    bk.HOLD['hand'+k]=('sword'+k,at['hand'+k]);ik('up'+k,'fore'+k,'hand'+k,(-.75*s,.55,-.35))
    bk.FOLLOW['foot'+k]='hips';bk.STICK.add('foot'+k);ik('thigh'+k,'shin'+k,'foot'+k,(-.10*s,-1,.1))
    for w,tip,fr,dm,li in(('f1',(-.17,-.03,-.02),2.3,.42,13),('f2',(-.44,.05,-.13),2.0,.40,14),('f3',(-.72,.20,-.17),1.8,.38,15),('f4',(-.90,.36,-.19),1.7,.38,15)): t=B.to_b(B.wing((tip[0],tip[1],tip[2]))*[s,1,1]);spring(w+k,t,fr,dm,li)
for n_,(ax_,_) in B.HA.OPENS.items():      # the joints of her fingers: + opens them
    for k,s in(('R',1),('L',-1)):
        x=np.array([ax_[0]*s,-ax_[2],ax_[1]])*s;x=x/np.linalg.norm(x);y=np.cross((0,0,1.) if abs(x[2])<.9 else (1.,0,0),x);y/=np.linalg.norm(y);bk.AXIS[n_+k]=np.stack([x,y,np.cross(x,y)],1)
def fingers(s,k,more=0.): return {n+s:(a*k+more*(1 if n[2]!='3' else .5),0,0) for n,(_,a) in B.HA.OPENS.items()}      # 0 = around the handle, 1 = limp and half open
def lay(s,p,a,n): return {'hand%s.w'%s:tuple(np.array(p,float)-at['hand'+s]),'hand%s.a'%s:a,'hand%s.n'%s:n}      # a hand that has let go: where the wrist is, where the fingers point, where the back of the hand looks (the world, not her body)
def P(*a):
    o={}
    for x in a: o.update(x)
    return o
def plus(o,b,k=1.):
    o=dict(o)
    for n,v in b.items(): o[n]=tuple(np.array(o.get(n,(0,0,0)),float)+np.array(v,float)*k)
    return o
def keysof(*rows):
    names=sorted({k for _,d in rows for k in d})
    for k in names: assert k.endswith('.d')==False or all(k in d for _,d in rows),k
    return {k:[(f,d.get(k,(0,0,0))) for f,d in rows] for k in names}
def wings(lift=0,back=0,close=0,tip=0):   # lift: up, back: swept behind her, close: elbow and wrist drawn in
    return {'w1*':(tip,-lift,back),'w2*':(0,-lift*.25+close*.10,close*.45),'w3*':(0,-lift*.15+close*.55,close*.75)}
HOVER=.46
LEGS={'footL.w':(-.05,.78,.62),'footR.w':(.04,.10,.06)}                       # one leg straight, one drawn up behind her
def grip(s,yaw,o,d,elbow=(0,0,0)):      # one sword: o = from her shoulder to the grip, d = the blade; x = outward (-) or inward (+), y = behind her (+), z = up; both turned by yaw degrees to her left
    a=np.radians(yaw);R=np.array([[np.cos(a),-np.sin(a),0],[np.sin(a),np.cos(a),0],[0,0,1.]]);k=np.array([1,1,1.]) if s=='R' else np.array([-1,1,1.]);return {'sword%s.o'%s:tuple(R@(np.array(o,float)*k)),'sword%s.d'%s:tuple(R@(np.array(d,float)*k/np.linalg.norm(d))),'fore%s.p'%s:tuple(np.array(elbow,float)*k)}
SW=lambda o,d,elbow=(0,0,0):{**grip('R',0,o,d,elbow),**grip('L',0,o,d,elbow)}
STAND=P({'hips.t':(0,.10,HOVER),'hips':(8,0,0),'chest':(17,0,0),'spine':(9,0,0),'neck':(2,0,0),'head':(-6,0,0)},LEGS,grip('R',0,(-.46,-.26,-.92),(-.34,-.92,-.18)),grip('L',0,(-.52,.02,-.92),(-.62,-.74,-.26)),wings(20,10,10,-4))
def beat(f,n,big,ph=0.):   # one stroke of the wings: down is quick and heavy, up is slow. The body answers: it rises after the down stroke
    a=(f/n+ph)%1;y=np.cos(PI*a/.42) if a<.42 else -np.cos(PI*(a-.42)/.58);lag=lambda q:(lambda b:np.cos(PI*b/.42) if b<.42 else -np.cos(PI*(b-.42)/.58))((f/n+ph-q)%1)
    return {'w1*':(5*big*S_(W2*a),-15*big*y,-5*big*y),'w2*':(0,-7*big*lag(.09),3*big*lag(.12)),'w3*':(0,-10*big*lag(.17),6*big*lag(.17))},y
N1=108
def idle(f):
    b,y=beat(f,54,1.);w=W2*f/N1;h=.10*S_(W2*((f/54)%1)-1.9);look=keyed([(0,0),(40,0),(54,1),(80,1),(96,0),(N1,0)])(f)[0]
    o=plus(STAND,b);o=plus(o,{'hips.t':(.05*S_(w),0,h),'swordR.o':(-.02*S_(w-.8),.02*S_(w),.03*S_(2*w-1.)),'swordL.o':(.02*S_(w-.8),.02*S_(w),.03*S_(2*w-1.4)),'chest':(1.6*S_(2*w-1.4),0,0),'hips':(-1.5*S_(2*w-1.),0,0),'footL.w':(0,.05*S_(2*w-2.2),.05*S_(2*w-2.4)),'footR.w':(0,.06*S_(2*w-2.6),.02*S_(2*w-2.6))})
    return plus(o,{'head':(3*look,0,0),'neck':(0,0,0)}) if 0 else plus(o,{'head':(2*look,9*look,-5*look)})
clip('idle',N1,fn=idle,loop=True,note='hangs in the air, two wing strokes, once she tilts her head at you')
G0=P({'hips.t':(0,.10,.36),'hips':(20,0,0),'spine':(6,0,0),'chest':(6,0,0),'neck':(-10,0,0),'head':(-14,0,0),'footL.w':(-.04,1.05,.62),'footR.w':(.04,.72,.20)},SW((-.50,.66,-.55),(-.86,.48,.10)),wings(8,30,26))
def glide(f): b,y=beat(f,42,1.35);w=W2*f/42;h=.09*S_(w-1.9);return plus(plus(G0,b),{'hips.t':(0,0,h),'swordR.o':(0,.03*S_(w-2.2),.03*S_(w-2.4)),'swordL.o':(0,.03*S_(w-2.2),.03*S_(w-2.4)),'chest':(2*S_(w-1.5),0,0),'footL.w':(0,0,.05*S_(w-2.6)),'footR.w':(0,0,.05*S_(w-3.))})
clip('glide',42,fn=glide,loop=True,note='low over the ground, leaning in, one heavy stroke every 1.4 s')
# the slam: up, a long look down with everything open, then all of it at once
EL=(-.25,-.35,1.25)      # elbows out and high: she stabs downward
C0=P(STAND,{'hips.t':(0,.05,.10),'chest':(16,0,0),'spine':(6,0,0),'head':(-8,0,0),'footL.w':(-.04,.40,.75),'footR.w':(.04,-.10,.45)},SW((-.55,.12,-.85),(-.80,-.45,-.30)),wings(46,14,8,-6))
C1=P(STAND,{'hips.t':(0,.10,2.55),'hips':(-8,0,0),'chest':(-14,0,0),'spine':(-6,0,0),'neck':(10,0,0),'head':(22,0,0),'footL.w':(-.05,.75,.75),'footR.w':(.04,.35,.20)},{'cap*':(0,-34,0),'cap*.t':(-.02,.04,.05)},SW((-.36,-.22,.60),(.06,-.80,-.60),EL),wings(-10,2,0,8))
C2=P(C1,{'hips.t':(0,.16,2.85),'chest':(-20,0,0)},{'cap*':(0,-40,0),'cap*.t':(-.03,.05,.07)},SW((-.42,.06,.68),(.06,-.76,-.64),EL),wings(17,-16,-24,-8))
C3=P(C1,{'hips.t':(0,-.10,1.35),'hips':(18,0,0),'chest':(14,0,0),'spine':(8,0,0),'head':(-6,0,0),'footL.w':(-.04,.70,.60),'footR.w':(.04,.70,.45)},{'cap*':(0,-16,0)},SW((-.06,-.80,.18),(.04,-.42,-.90),EL),wings(52,34,6,10))
K=P({'hips.t':(0,.18,-1.42),'hips':(10,0,0),'spine':(16,0,0),'chest':(24,0,0),'neck':(-10,0,0),'head':(-16,0,0),'footL.w':(.24,-.80,1.10),'footL':(-58,0,0),'footR.w':(-.10,1.28,.80),'footR':(-4,0,0)},SW((-.10,-.82,-.10),(.02,-.24,-.97),EL))
C4=P(K,{'hips.t':(0,.10,-1.56),'chest':(32,0,0)},wings(-34,-22,-6,16));C5=P(K,wings(-26,-8,4,10));C6=P(K,{'chest':(18,0,0),'head':(-20,0,0)},wings(4,30,30))
clip('slam',104,keysof((0,STAND),(9,C0),(20,C1),(27,C2),(33,C2),(37,C3),(40,C4),(46,C5),(60,C6),(78,P(K,{'hips.t':(0,.16,-1.30),'chest':(12,0,0)},wings(30,18,10))),(90,P(STAND,{'hips.t':(0,.06,HOVER+.22)},wings(-14,14,22))),(104,STAND)),fn=lambda f:{'w1*':(0,2.*S_(f*1.1)*bump(f,18,36),0),'chest':(.5*S_(f*2.4)*bump(f,20,36),0,0)},hit=40,note='rises, hangs there with everything open (1.1 s), then dives. The swords are stuck until 2.5 s')

# ---------------------------------------------------------------- THE FIGHT (second visit). 
hold1=grip
def wing1(s,lift=0,back=0,close=0,tip=0): k=1 if s=='L' else -1;return {n+s:(v[0],v[1]*k,v[2]*k) for n,v in(('w1',(tip,-lift,back)),('w2',(0,-lift*.25+close*.10,close*.45)),('w3',(0,-lift*.15+close*.55,close*.75)))}
def wingsof(d): return P(*({n[:-1]+s:tuple(np.array(v)*([1,1,1] if s=='L' else [1,-1,-1])) for n,v in d.items() if n[0]=='w' and n.endswith('*')} for s in 'RL'))
def sided(d): return P({k:v for k,v in d.items() if '*' not in k or k[:3]=='cap'},wingsof(d))      # the same pose, both sides written out, so one of them can do something else
ST=sided(STAND)
def body(yaw=0,lean=0,h=HOVER,y=0,x=0,head=0,nod=0,roll=0): return {'hips.t':(x,y,h),'hips':(lean*.4,roll,yaw*.42),'spine':(lean*.25,0,yaw*.20),'chest':(lean*.35,0,yaw*.38),'neck':(-lean*.25,0,-yaw*.25),'head':(-lean*.35+nod,0,-yaw*.35+head)}
LEGB={'footL.w':(-.05,.95,.80),'footR.w':(.04,.45,.25)};LEGC={'footL.w':(-.05,1.25,1.45),'footR.w':(.04,.95,1.05)}      # LEGC: low over the floor, both legs trailing

# SWEEP: she coils to her right, then the right sword and the whole right wing go round low over the floor
def sweep():
    A0=P(ST,body(-55,8,.30),LEGS,grip('R',-62,(-.55,.45,-.35),(-.30,.75,.55)),grip('L',-30,(.25,-.65,-.45),(-.35,-.55,.75)),wing1('R',34,34,6,-6),wing1('L',4,34,40))
    A1=P(ST,body(-88,22,.02,y=.20),LEGS,grip('R',-84,(-.50,.65,-.15),(-.15,.80,.58)),grip('L',-40,(.28,-.65,-.40),(-.35,-.50,.78)),wing1('R',44,40,-6,-10),wing1('L',2,38,44))
    B0=P(ST,body(-14,40,-.62),LEGC,grip('R',-22,(-.80,-.42,-.58),(-.62,.62,-.46)),grip('L',0,(-.65,.45,-.35),(-.55,.65,.50)),wing1('R',-34,-16,-22,14),wing1('L',22,30,30))
    B1=P(ST,body(42,54,-.88,y=.0),LEGC,grip('R',20,(-.10,-.72,-.88),(-.80,-.55,-.23)),grip('L',30,(-.65,.45,-.35),(-.55,.65,.50)),wing1('R',-46,-48,-24,18),wing1('L',30,24,18))
    B2=P(ST,body(98,42,-.74,y=.0),LEGC,grip('R',84,(.14,-.74,-.85),(-.55,-.80,-.23)),grip('L',60,(-.65,.40,-.30),(-.55,.60,.55)),wing1('R',-34,-62,-10,12),wing1('L',34,14,6))
    B3=P(ST,body(74,10,.10),LEGS,grip('R',104,(.20,-.85,-.52),(-.45,-.88,.10)),grip('L',52,(-.60,.20,-.65),(-.60,.40,.60)),wing1('R',-14,-44,16,6),wing1('L',18,18,22))
    return keysof((0,ST),(11,A0),(22,A1),(26,A1),(29,B0),(31,B1),(35,B2),(46,B3),(66,ST))
clip('sweep',66,sweep(),hit=30,note='coils 0.9 s, then one sword and one wing go round, low over the floor')

# TWO QUICK CUTS and THREE. The second blade is already on its way when the first one lands
def cuts(three):
    A=P(ST,body(-46,-14,.62,y=.22),LEGS,grip('R',-30,(-.35,.25,.72),(.25,.80,.45)),grip('L',-26,(-.45,-.35,-.80),(-.45,-.80,.20)),wing1('R',26,30,14),wing1('L',10,36,36))
    A2=P(ST,body(-66,-24,.74,y=.40,nod=8),LEGS,grip('R',-38,(-.28,.38,.78),(.35,.92,.10)),grip('L',-34,(-.45,-.35,-.80),(-.45,-.75,.35)),wing1('R',52,44,-6,-8),wing1('L',6,-18,20,6))
    H1=P(ST,body(20,60,-.86,y=.10),LEGC,grip('R',2,(.14,-.76,-.80),(-.50,-.82,-.29)),grip('L',10,(-.50,.05,-.80),(-.45,-.65,.60)),wing1('R',-22,6,10,10),wing1('L',24,34,20))
    M=P(ST,body(58,50,-.90,y=.05),LEGC,grip('R',30,(.42,-.62,-.82),(-.10,-.95,-.25)),grip('L',44,(-.35,.30,.60),(.30,.85,.35)),wing1('R',-26,14,22,8),wing1('L',36,30,8))
    H2=P(ST,body(-26,62,-.90,y=.0),LEGC,grip('L',-14,(.14,-.76,-.80),(-.50,-.82,-.29)),grip('R',-6,(-.45,-.20,-.85),(-.45,-.75,.45)),wing1('L',-30,-10,-6,14),wing1('R',14,34,26))
    E2=P(ST,body(-74,46,-.80,y=.0),LEGC,grip('L',-42,(.42,-.62,-.82),(-.10,-.95,-.25)),grip('R',-40,(-.50,.05,-.82),(-.50,-.60,.60)),wing1('L',-20,-26,2,10),wing1('R',20,36,26))
    if not three: return keysof((0,ST),(9,A),(14,A2),(19,A2),(22,H1),(26,M),(30,M),(33,H2),(38,E2),(44,E2),(52,P(E2,body(-36,8,.14))),(66,ST))
    U=P(ST,body(0,-26,.80,y=.30),LEGS,grip('R',0,(-.22,.22,.80),(.15,.93,.25)),grip('L',0,(-.22,.22,.80),(.15,.93,.25)),wing1('R',44,8,-10,-8),wing1('L',44,8,-10,-8))
    XV=P(ST,body(0,34,-.42,y=.15),LEGC,grip('R',0,(-.02,-1.0,-.12),(-.04,-.52,.85)),grip('L',0,(-.02,-1.0,-.12),(-.04,-.52,.85)),wing1('R',6,-8,-12,4),wing1('L',6,-8,-12,4))
    X=P(ST,body(0,60,-1.22,y=.1),LEGC,grip('R',0,(-.04,-.34,-1.12),(-.10,-.88,-.47)),grip('L',0,(-.04,-.34,-1.12),(-.10,-.88,-.47)),wing1('R',-32,-22,-14,16),wing1('L',-32,-22,-14,16))
    X2=P(X,body(0,64,-1.34,y=.1),grip('R',0,(-.14,-.32,-1.12),(-.34,-.82,-.46)),grip('L',0,(-.14,-.32,-1.12),(-.34,-.82,-.46)),wing1('R',-24,2,6,12),wing1('L',-24,2,6,12))
    return keysof((0,ST),(9,A),(14,A2),(19,A2),(22,H1),(26,M),(30,M),(33,H2),(38,E2),(48,U),(54,U),(56,XV),(58,X),(63,X2),(76,X2),(96,ST))
clip('cut2',66,cuts(False),hit=[22,33],note='right blade, left blade')
clip('cut3',96,cuts(True),hit=[22,33,58],note='right, left, a jump, both at once. Then she hangs low for a second')

# FEATHERS: she wraps herself up, then throws both wings open. RIP: she reaches out and pulls everything back
WRAP=P(ST,body(0,30,.02),LEGS,grip('R',0,(.36,-.55,-.35),(.15,-.25,.95)),grip('L',0,(.36,-.55,-.35),(.15,-.25,.95)),wing1('R',-14,-58,26,6),wing1('L',-14,-58,26,6))
WRAP2=P(WRAP,body(0,38,-.10),wing1('R',-22,-70,34,8),wing1('L',-22,-70,34,8))
OPEN=P(ST,body(0,-26,.55),LEGS,grip('R',0,(-1.0,.15,.30),(-.35,.15,.92)),grip('L',0,(-1.0,.15,.30),(-.35,.15,.92)),wing1('R',36,-6,-24,-8),wing1('L',36,-6,-24,-8),{'capR':(0,24,0),'capL':(0,-24,0)})
OPEN2=P(OPEN,body(0,-20,.48),wing1('R',24,2,-14,-4),wing1('L',24,2,-14,-4))
CALL=P(ST,body(0,22,.30,nod=-4),LEGS,grip('R',0,(-.55,-.75,.15),(-.55,-.35,.75)),grip('L',0,(-.55,-.75,.15),(-.55,-.35,.75)),wing1('R',26,12,6),wing1('L',26,12,6))
hang=lambda f,a:{'hips.t':(0,0,.05*S_(f*.12)*a),'w1R':(0,5*S_(f*.12+1)*a,0),'w1L':(0,-5*S_(f*.12+1)*a,0),'w3R':(0,5*S_(f*.12)*a,0),'w3L':(0,-5*S_(f*.12)*a,0),'swordR.o':(0,0,.04*S_(f*.12-.4)*a),'swordL.o':(0,0,.04*S_(f*.12-.7)*a)}
clip('feathers',150,keysof((0,ST),(12,WRAP),(23,WRAP2),(27,OPEN),(34,OPEN),(48,OPEN2),(66,CALL),(150,CALL)),fn=lambda f:hang(f,ss1(60,72,f)),hit=27,note='wraps herself in her wings, throws them open (0.9 s), then hangs with both blades held out until the rip')
REACH=P(ST,body(0,24,.50,nod=8),LEGS,grip('R',0,(-.15,-1.05,.10),(-.10,-.70,.70)),grip('L',0,(-.15,-1.05,.10),(-.10,-.70,.70)),wing1('R',16,-24,-10,4),wing1('L',16,-24,-10,4))
YANK=P(ST,body(0,-34,.50,y=.35,nod=14),LEGB,grip('R',0,(-.55,.60,-.30),(-.45,-.35,.82)),grip('L',0,(-.55,.60,-.30),(-.45,-.35,.82)),wing1('R',4,54,6,-4),wing1('L',4,54,6,-4))
clip('rip',58,keysof((0,CALL),(14,REACH),(20,REACH),(24,YANK),(34,P(YANK,body(0,-18,.54))),(58,ST)),hit=22,note='reaches out, then pulls')

# UP: one stroke and she is gone. ALOFT: flat on the air, face down, seen from far below
CR=P(ST,body(0,26,-.55),{'footL.w':(-.04,.45,.95),'footR.w':(.04,.02,.62)},grip('R',0,(-.50,.05,-.85),(-.85,-.35,-.35)),grip('L',0,(-.50,.05,-.85),(-.85,-.35,-.35)),wing1('R',52,8,-6,-6),wing1('L',52,8,-6,-6))
UP=P(ST,body(0,-10,1.6),{'footL.w':(-.05,.20,.05),'footR.w':(.04,.05,-.05)},grip('R',0,(-.42,.25,-.90),(-.65,.70,-.25)),grip('L',0,(-.42,.25,-.90),(-.65,.70,-.25)),wing1('R',-46,16,10,8),wing1('L',-46,16,10,8))
UP2=P(UP,body(0,-14,1.9),wing1('R',46,6,-14,-6),wing1('L',46,6,-14,-6))
clip('rise',52,keysof((0,ST),(11,CR),(15,CR),(20,UP),(32,UP2),(40,UP),(52,UP2)),hit=17,note='crouches in the air, one stroke, gone. The fight carries her up')
FLAT=P(ST,{'hips.t':(0,0,.6),'hips':(64,0,0),'spine':(4,0,0),'chest':(4,0,0),'neck':(-6,0,0),'head':(-6,0,0),'footL.w':(-.02,.25,-.10),'footR.w':(.02,.25,-.10)},{**SW((-.55,-.60,-.50),(-.90,.30,-.30))},wing1('R',8,-10,-22),wing1('L',8,-10,-22))
clip('aloft',60,fn=lambda f:plus(FLAT,{'w1R':(0,9*S_(W2*f/60),0),'w1L':(0,-9*S_(W2*f/60),0),'w3R':(0,7*S_(W2*f/60-1),0),'w3L':(0,-7*S_(W2*f/60-1),0),'hips.t':(0,0,.10*S_(W2*f/60-1.6))}),loop=True,note='hangs high up, flat on the air')

# STUCK after a dive, and out of it again
KS=sided(P(K,wings(-6,16,22)))
KN=lambda f:{'chest':(3.5*S_(W2*f/45),0,0),'spine':(1.5*S_(W2*f/45),0,0),'head':(-2*S_(W2*f/45-.6),5*S_(W2*f/90),0),'w1R':(0,-5*S_(W2*f/45-.5),0),'w1L':(0,5*S_(W2*f/45-.5),0),'hips.t':(0,-.10*bump(f%45,4,20),.05*bump(f%45,4,20))}
clip('kneel',90,fn=lambda f:plus(KS,KN(f)),loop=True,note='on one knee, both swords in the stone, pulling. Hit her now')
clip('free',40,keysof((0,KS),(10,P(KS,body(0,34,-1.52),{'footL.w':KS['footL.w'],'footR.w':KS['footR.w']},wing1('R',34,20,10),wing1('L',34,20,10))),(16,P(ST,body(0,-14,.30),LEGS,grip('R',0,(-.55,-.50,.35),(-.20,-.55,-.80),EL),grip('L',0,(-.55,-.50,.35),(-.20,-.55,-.80),EL),wing1('R',-30,14,10),wing1('L',-30,14,10))),(40,ST)),hit=14,note='tears the swords out and is in the air again')

# STAGGER, ROAR, DEATH
SG=P(ST,body(16,-34,.10,y=.35,nod=-18),{'footL.w':(-.05,-.10,.45),'footR.w':(.04,-.45,.30)},grip('R',10,(-.80,-.25,.40),(-.25,.70,.67)),grip('L',10,(-.65,.05,.65),(-.10,.92,.38)),wing1('R',10,-44,10,8),wing1('L',26,-36,0,8))
SG2=P(ST,body(-10,26,-.22,y=.30,nod=14),LEGS,grip('R',0,(-.35,-.35,-1.0),(-.35,-.90,-.25)),grip('L',0,(-.35,-.35,-1.0),(-.35,-.90,-.25)),wing1('R',-24,20,34),wing1('L',-10,24,30))
clip('stagger',48,keysof((0,ST),(5,SG),(9,SG),(22,SG2),(32,SG2),(48,ST)),hit=5,note='thrown back, wings over her face, then she hangs there bent')
RC=P(ST,body(0,34,.02,nod=10),LEGS,grip('R',0,(.36,-.55,-.35),(.15,-.25,.95)),grip('L',0,(.36,-.55,-.35),(.15,-.25,.95)),wing1('R',6,40,46),wing1('L',6,40,46))
RO=P(ST,body(0,-24,.50,nod=26),LEGB,grip('R',0,(-.85,.20,-.35),(-.35,-.55,-.76)),grip('L',0,(-.85,.20,-.35),(-.35,-.55,-.76)),wing1('R',22,-12,-28,-8),wing1('L',22,-12,-28,-8),{'capR':(0,30,0),'capL':(0,-30,0)})
RO2=P(ST,body(0,30,.30,nod=-10),LEGB,grip('R',0,(-.90,-.10,-.15),(-.35,-.70,-.62)),grip('L',0,(-.90,-.10,-.15),(-.35,-.70,-.62)),wing1('R',26,-26,-26,-6),wing1('L',26,-26,-26,-6))
clip('roar',84,keysof((0,ST),(12,RC),(19,RC),(24,RO),(34,RO),(42,RO2),(62,RO2),(84,ST)),fn=lambda f:{'head':(1.6*S_(f*2.7)*bump(f,24,64),2.2*S_(f*2.1)*bump(f,24,64),0),'chest':(1.1*S_(f*2.5)*bump(f,24,64),0,0),'w3R':(0,4*S_(f*1.9)*bump(f,24,64),0),'w3L':(0,-4*S_(f*1.9)*bump(f,24,64),0)},hit=24,note='folds up small, then everything at once')
# DEATH: thrown up, the left sword is gone, both knees hit the floor. She holds herself up on the other sword, tries to rise, can't. Her fingers open, the last sword slips away, she sinks onto her side, the open hand lands on the stone and her wing settles over her
def feet(t,rot,L,R):      # both feet given as places in the world
    M=bk.eul(rot)[:3,:3];return {'foot%s.w'%s:tuple(np.array(p,float)-(M@(at['foot'+s]-at['hips'])+at['hips']+np.array(t,float))) for s,p in(('L',L),('R',R))}
def kneeling(x,y,z,rot):      # both knees on the floor: the lower she sits, the closer her feet
    h=2.54+z;best=min(np.linspace(.05,1.1,60),key=lambda f:abs((h+.16)/2-np.sqrt(max(.81-((f*f+(h-.16)**2)/4),0))*f/np.hypot(f,h-.16)-.17));return feet((x,y,z),rot,(x+.26,y+best,.16),(x-.26,y+best,.16))
def knees(z=-1.52,y=.25,x=0,lean=0,bow=0,neck=0,head=0,roll=0,turn=0): return {**kneeling(x,y,z,(lean,roll,0)),'hips.t':(x,y,z),'hips':(lean,roll,0),'spine':(bow*.45,roll*.5,0),'chest':(bow*.55,roll*.4,0),'neck':(neck,0,turn*.4),'head':(head,0,turn*.6)}
def wingR(a,b=(0,0,0),c=(0,0,0)): return {'w1R':a,'w2R':b,'w3R':c}
def wingL(a,b=(0,0,0),c=(0,0,0)): return {'w1L':a,'w2L':b,'w3L':c}
OUT_L=lay('L',(1.35,-.10,3.9),(.75,-.15,.65),(.2,.95,-.1));HANG_L=lay('L',(.78,-.42,.95),(.12,-.25,-.96),(.85,-.45,.1));FLOOR_L=lay('L',(.72,-.62,.17),(.25,-.95,-.12),(.15,.1,.98));LAND_L=lay('L',(1.40,-.46,.095),(.78,-.62,.02),(.1,0,-1))
HANG_R=lay('R',(-.55,-.80,.95),(.05,-.55,-.83),(-.75,-.5,.2));FALL_R=lay('R',(.10,-1.02,.75),(.0,-.75,-.60),(-.3,.4,.8));LAND_R=lay('R',(.30,-.98,.095),(-.34,-.94,.04),(0,.05,-1));LAND_R2=lay('R',(.32,-.98,.19),(-.32,-.92,.18),(-.12,.18,-.97))
CRUTCH=lambda o=(.12,-.86,-.02):grip('R',0,o,(.05,-.20,-.98),EL)
OL=grip('L',10,(-.65,.05,.65),(-.10,.92,.38))
SL=dict(fingers('L',1))
def dead(*a): return P(ST,OL,OUT_L,HANG_R,*a)
E1=dead(body(12,-36,.30,y=.25,nod=-20),{'footL.w':(-.05,-.10,.45),'footR.w':(.04,-.35,.30)},grip('R',10,(-.80,-.20,.40),(-.25,.70,.67)),wing1('R',30,-30,-8,6),wing1('L',38,-20,-14,6),fingers('L',1.2))
E2=dead(body(-6,8,-.45),{'footL.w':(.05,.50,.75),'footR.w':(-.05,.45,.75)},grip('R',0,(-.10,-.85,-.10),(.04,-.40,-.92),EL),wing1('R',50,20,14),wing1('L',-40,30,60),SL)
E3=dead(HANG_L,knees(z=-1.60,lean=14,bow=40,neck=6,head=14),CRUTCH((.10,-.80,.05)),wing1('R',-30,-14,14,8),wing1('L',-44,10,58,8),SL)
E4=dead(HANG_L,knees(z=-1.72,lean=10,bow=30,neck=4,head=16),CRUTCH(),wing1('R',-16,14,24),wing1('L',-38,20,60),SL)
E5=dead(HANG_L,knees(z=-1.46,lean=2,bow=6,neck=-8,head=-16,turn=-10),CRUTCH((.10,-.84,-.28)),wing1('R',34,8,-4),wing1('L',-8,22,44),SL)
E6=dead(HANG_L,knees(z=-1.74,lean=8,bow=24,neck=10,head=20,roll=2),CRUTCH((.10,-.86,-.02)),wing1('R',-18,20,26),wing1('L',-36,30,60),SL)
E7=dead(FLOOR_L,HANG_R,knees(z=-1.80,x=-.10,lean=10,bow=30,neck=14,head=24,roll=14),CRUTCH((.10,-.86,-.02)),wing1('R',-8,30,30),wingL((-12,18,56),(0,0,30),(0,0,20)),SL,fingers('R',1.1))
SIDE_={'hips.t':(-.62,.25,-2.26),'hips':(0,86,0),'spine':(13,-7,12),'chest':(18,-6,16),'neck':(8,8,-4),'head':(10,10,-8),**feet((-.62,.25,-2.26),(0,86,0),(-1.76,.42,.20),(-1.50,.02,.48))}
MIDWAY={'hips.t':(-.40,.25,-1.97),'hips':(4,50,0),'spine':(14,4,-3),'chest':(18,4,-4),'neck':(12,4,0),'head':(18,6,0),**feet((-.40,.25,-1.97),(4,50,0),(-1.10,.72,.18),(-1.02,.86,.34))}
OVER=wingR((-40,-24,69),(0,-41,28),(0,-51,-15));FLAT_L=wingL((-32,9,3),(0,-2,28),(0,-5,9))
E8=dead(LAND_L,FALL_R,MIDWAY,CRUTCH((.10,-.86,-.02)),wingR((-22,14,58),(0,-14,26),(0,-28,0)),wingL((-22,2,30),(0,0,28),(0,-2,12)),fingers('L',1),fingers('R',1.15))
E9=dead(LAND_L,LAND_R,SIDE_,CRUTCH((.10,-.86,-.02)),wingR((-38,18,58),(0,-14,18),(0,-26,-10)),FLAT_L,fingers('L',1),fingers('R',1.25))
E9b=P(E9,LAND_R2,{'chest':(15,-6,16)},wingR((-39,14,60),(0,-18,21),(0,-32,-12)),fingers('R',.8))
E10=P(E9,LAND_R,wingR((-40,-16,67),(0,-36,26),(0,-46,-14)),fingers('R',.95));E11=P(E9,LAND_R,OVER,fingers('R',.82),{'chest':(19,-6,16)})
def dying(f): h=1-ss1(6,13,f);r=1-ss1(103,112,f);b=S_((f-150)*.105)*bump(f,150,196);return {'handL.h':(h,h,h),'handR.h':(r,r,r),'chest':(1.4*b,0,0),**fingers('R',.55*ss1(92,104,f)*(1-ss1(104,112,f)))}
clip('death',228,keysof((0,ST),(6,E1),(12,E1),(26,E2),(33,E3),(48,E4),(60,E4),(76,E5),(84,E5),(98,E6),(112,E7),(126,E8),(136,E9),(140,E9b),(146,P(E9,wingR((-39,14,60),(0,-18,21),(0,-32,-12)))),(170,E10),(192,E11),(228,E11)),fn=dying,hit=33,note='both knees, the last sword slips out of her hand, she sinks onto her side, her open hand lands on the stone, her wing settles over her')
bk.CLIPS['death']['loose']={'L':(10,[(30,(1.75,-.35,.12),(.75,-.65,0),(.6,.7,.1),'fall'),(35,(1.95,-.42,.22),(.80,-.58,-.05),(.55,.75,.2),'roll'),(40,(2.10,-.48,.10),(.86,-.50,0),(.5,.86,0),'fall'),(54,(2.30,-.55,.10),(.92,-.38,0),(.38,.92,0),'roll')]),
 'R':(104,[(109,(-.42,-1.12,1.50),(-.05,-.28,-.95),(.3,-.9,.2),'fall'),(121,(-.78,-1.42,.13),(-.72,-.69,.0),(.65,-.75,.1),'fall'),(125,(-.80,-1.46,.22),(-.75,-.66,-.06),(.62,-.76,.15),'roll'),(129,(-.82,-1.48,.10),(-.77,-.63,0),(.63,-.77,0),'fall'),(142,(-.86,-1.52,.10),(-.80,-.60,0),(.6,-.8,0),'roll')])}
# where a blade may point along her arm for a moment, where it is stuck in the floor (it stays there, whatever she does), where the written direction counts more
HOLDS=dict(slam=dict(stab=[(36,41)],stuck=[(40,78)],keep={40:3.,46:3.}),kneel=dict(stuck=[(0,90)],keep={0:3.}),free=dict(stuck=[(0,12)],keep={0:3.,10:3.}),cut2=dict(keep={22:3.,33:3.}),cut3=dict(keep={22:3.,33:3.,58:4.,63:4.,76:3.}),sweep=dict(keep={29:2.,31:4.,35:3.}),death=dict(stuck=[(35,103)],keep={33:3.,48:3.,60:3.,76:3.,84:3.,98:3.}))
for k,v in HOLDS.items(): bk.CLIPS[k].update(v)
