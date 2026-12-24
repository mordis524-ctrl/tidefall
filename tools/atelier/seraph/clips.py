# HOW SHE MOVES. 30 frames a second, metres, Blender's axes (she looks down -y, z up). Turns are degrees: chest and head +x = forward, +z = to her left.
# 'x*' = both sides, given for her left. The swords lead: .w = where the grip goes, .d = where the blade points, the hands follow. Feet hang from her hips.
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
    d=B.BLADE*[s,1,1];d=np.array([d[0],-d[2],d[1]]);f=np.array([.415*s,.586,-.695]);held('sword'+k,d,f)
    bk.HOLD['hand'+k]=('sword'+k,at['hand'+k]);ik('up'+k,'fore'+k,'hand'+k,(-.75*s,.55,-.35))
    bk.FOLLOW['foot'+k]='hips';bk.STICK.add('foot'+k);ik('thigh'+k,'shin'+k,'foot'+k,(-.10*s,-1,.1))
    for w,tip,fr,dm,li in(('f1',(-.17,-.03,-.02),2.3,.42,13),('f2',(-.44,.05,-.13),2.0,.40,14),('f3',(-.72,.20,-.17),1.8,.38,15),('f4',(-.90,.36,-.19),1.7,.38,15)): t=B.to_b(B.wing((tip[0],tip[1],tip[2]))*[s,1,1]);spring(w+k,t,fr,dm,li)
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
SW=lambda g,d:{'sword*.w':g,'sword*.d':d}
STAND=P({'hips.t':(0,.10,HOVER),'hips':(8,0,0),'chest':(17,0,0),'spine':(9,0,0),'neck':(2,0,0),'head':(-6,0,0)},LEGS,SW((.06,-.42,HOVER+.12),(.50,-.60,-.62)),wings(20,10,10,-4))
def beat(f,n,big,ph=0.):   # one stroke of the wings: down is quick and heavy, up is slow. The body answers: it rises after the down stroke
    a=(f/n+ph)%1;y=np.cos(PI*a/.42) if a<.42 else -np.cos(PI*(a-.42)/.58);lag=lambda q:(lambda b:np.cos(PI*b/.42) if b<.42 else -np.cos(PI*(b-.42)/.58))((f/n+ph-q)%1)
    return {'w1*':(5*big*S_(W2*a),-15*big*y,-5*big*y),'w2*':(0,-7*big*lag(.09),3*big*lag(.12)),'w3*':(0,-10*big*lag(.17),6*big*lag(.17))},y
N1=108
def idle(f):
    b,y=beat(f,54,1.);w=W2*f/N1;h=.10*S_(W2*((f/54)%1)-1.9);look=keyed([(0,0),(40,0),(54,1),(80,1),(96,0),(N1,0)])(f)[0]
    o=plus(STAND,b);o=plus(o,{'hips.t':(.05*S_(w),0,h),'sword*.w':(.03*S_(w-.8),.03*S_(w),h*.85+.03*S_(2*w-1.)),'chest':(1.6*S_(2*w-1.4),0,0),'hips':(-1.5*S_(2*w-1.),0,0),'footL.w':(0,.05*S_(2*w-2.2),.05*S_(2*w-2.4)),'footR.w':(0,.06*S_(2*w-2.6),.02*S_(2*w-2.6))})
    return plus(o,{'head':(3*look,0,0),'neck':(0,0,0)}) if 0 else plus(o,{'head':(2*look,9*look,-5*look),'sword*.d':(0,0,0)})
clip('idle',N1,fn=idle,loop=True,note='hangs in the air, two wing strokes, once she tilts her head at you')
G0=P({'hips.t':(0,.10,.36),'hips':(20,0,0),'spine':(6,0,0),'chest':(6,0,0),'neck':(-10,0,0),'head':(-14,0,0),'footL.w':(-.04,1.05,.62),'footR.w':(.04,.72,.20)},SW((.22,.62,.42),(.50,.74,-.42)),wings(8,30,26))
def glide(f): b,y=beat(f,42,1.35);w=W2*f/42;h=.09*S_(w-1.9);return plus(plus(G0,b),{'hips.t':(0,0,h),'sword*.w':(0,.04*S_(w-2.2),h+.02*S_(w-2.4)),'chest':(2*S_(w-1.5),0,0),'footL.w':(0,0,.05*S_(w-2.6)),'footR.w':(0,0,.05*S_(w-3.))})
clip('glide',42,fn=glide,loop=True,note='low over the ground, leaning in, one heavy stroke every 1.4 s')
# the slam: up, a long look down with everything open, then all of it at once
C0=P(STAND,{'hips.t':(0,.05,.10),'chest':(16,0,0),'spine':(6,0,0),'head':(-8,0,0),'footL.w':(-.04,.40,.75),'footR.w':(.04,-.10,.45)},SW((.25,.25,-.05),(.55,.35,-.76)),wings(46,14,8,-6))
C1=P(STAND,{'hips.t':(0,.10,2.55),'hips':(-8,0,0),'chest':(-14,0,0),'spine':(-6,0,0),'neck':(10,0,0),'head':(22,0,0),'footL.w':(-.05,.75,.75),'footR.w':(.04,.35,.20)},{'cap*':(0,-34,0),'cap*.t':(-.02,.04,.05)},SW((-.42,.05,4.35),(.30,.55,.78)),wings(-10,2,0,8))
C2=P(C1,{'hips.t':(0,.16,2.85),'chest':(-20,0,0)},{'cap*':(0,-40,0),'cap*.t':(-.03,.05,.07)},SW((-.46,.16,4.72),(.20,.80,.56)),wings(17,-16,-24,-8))
C3=P(C1,{'hips.t':(0,-.10,1.35),'hips':(18,0,0),'chest':(14,0,0),'spine':(8,0,0),'head':(-6,0,0),'footL.w':(-.04,.70,.60),'footR.w':(.04,.70,.45)},{'cap*':(0,-16,0)},SW((-.40,-1.00,2.60),(.10,-.60,-.40)),wings(52,34,6,10))
K=P({'hips.t':(0,.18,-1.42),'hips':(10,0,0),'spine':(16,0,0),'chest':(24,0,0),'neck':(-10,0,0),'head':(-16,0,0),'footL.w':(.24,-.80,1.10),'footL':(-58,0,0),'footR.w':(-.10,1.28,.80),'footR':(-4,0,0)},SW((-.55,-.82,-1.22),(.06,-.52,-.85)))
C4=P(K,{'hips.t':(0,.10,-1.56),'chest':(32,0,0)},wings(-34,-22,-6,16));C5=P(K,wings(-26,-8,4,10));C6=P(K,{'chest':(18,0,0),'head':(-20,0,0)},wings(4,30,30))
clip('slam',104,keysof((0,STAND),(9,C0),(20,C1),(27,C2),(33,C2),(37,C3),(40,C4),(46,C5),(60,C6),(78,P(K,{'hips.t':(0,.16,-1.30),'chest':(12,0,0)},wings(30,18,10))),(90,P(STAND,{'hips.t':(0,.06,HOVER+.22)},wings(-14,14,22))),(104,STAND)),fn=lambda f:{'w1*':(0,2.*S_(f*1.1)*bump(f,18,36),0),'chest':(.5*S_(f*2.4)*bump(f,20,36),0,0)},hit=40,note='rises, hangs there with everything open (1.1 s), then dives. The swords are stuck until 2.5 s')

# ---------------------------------------------------------------- THE FIGHT (second visit). Places for the swords are given the way she stands, then turned with her:
GR={'R':at['swordR'],'L':at['swordL']}
def hold1(s,yaw,p,d,up=0.):      # her hand at p (x = her left, y = behind her, z = height while her feet hang at 0), blade along d, all turned by yaw degrees to her left
    a=np.radians(yaw);R=np.array([[np.cos(a),-np.sin(a),0],[np.sin(a),np.cos(a),0],[0,0,1.]]);q=R@np.array(p,float)+[0,0,up]-GR[s];return {'sword%s.w'%s:tuple(q),'sword%s.d'%s:tuple(R@(np.array(d,float)/np.linalg.norm(d)))}
def wing1(s,lift=0,back=0,close=0,tip=0): k=1 if s=='L' else -1;return {n+s:(v[0],v[1]*k,v[2]*k) for n,v in(('w1',(tip,-lift,back)),('w2',(0,-lift*.25+close*.10,close*.45)),('w3',(0,-lift*.15+close*.55,close*.75)))}
def swordsof(d): return P(*(({'sword%s.w'%s:tuple(np.array(d['sword*.w'])*([1,1,1] if s=='L' else [-1,1,1])),'sword%s.d'%s:tuple(np.array(d['sword*.d'])*([1,1,1] if s=='L' else [-1,1,1]))}) for s in 'RL'))
def wingsof(d): return P(*({n[:-1]+s:tuple(np.array(v)*([1,1,1] if s=='L' else [1,-1,-1])) for n,v in d.items() if n[0]=='w' and n.endswith('*')} for s in 'RL'))
def sided(d): return P({k:v for k,v in d.items() if '*' not in k or k[:3]=='cap'},swordsof(d),wingsof(d))      # the same pose, both sides written out, so one of them can do something else
ST=sided(STAND)
def body(yaw=0,lean=0,h=HOVER,y=0,x=0,head=0,nod=0,roll=0): return {'hips.t':(x,y,h),'hips':(lean*.4,roll,yaw*.42),'spine':(lean*.25,0,yaw*.20),'chest':(lean*.35,0,yaw*.38),'neck':(-lean*.25,0,-yaw*.25),'head':(-lean*.35+nod,0,-yaw*.35+head)}
LEGB={'footL.w':(-.05,.95,.80),'footR.w':(.04,.45,.25)};LEGC={'footL.w':(-.05,1.25,1.45),'footR.w':(.04,.95,1.05)}      # LEGC: low over the floor, both legs trailing

# SWEEP: she coils to her right, then the right sword and the whole right wing go round low over the floor
def sweep():
    A0=P(ST,body(-55,8,.30),LEGS,hold1('R',-62,(-.95,.25,3.05),(-.45,.85,.25),.2),hold1('L',-30,(.75,-.55,3.05),(.45,-.75,-.35),.2),wing1('R',34,34,6,-6),wing1('L',4,34,40))
    A1=P(ST,body(-88,22,.02,y=.20),LEGS,hold1('R',-84,(-.90,.45,3.20),(-.35,.90,.32),.05),hold1('L',-40,(.62,-.70,3.05),(.40,-.80,-.30),.1),wing1('R',44,40,-6,-10),wing1('L',2,38,44))
    B0=P(ST,body(-14,40,-.62),LEGC,hold1('R',-22,(-.80,-.72,2.20),(-.45,-.82,-.36),-.2),hold1('L',0,(.95,.20,2.75),(.60,.55,-.40),0),wing1('R',-34,-16,-22,14),wing1('L',22,30,30))
    B1=P(ST,body(42,54,-.88,y=.0),LEGC,hold1('R',42,(-.45,-1.00,2.05),(.10,-.92,-.38),-.2),hold1('L',30,(1.0,.45,2.80),(.50,.75,-.20),0),wing1('R',-46,-48,-24,18),wing1('L',30,24,18))
    B2=P(ST,body(98,42,-.74,y=.0),LEGC,hold1('R',92,(-.10,-1.02,2.25),(.55,-.80,-.18),-.1),hold1('L',60,(1.0,.50,2.90),(.35,.90,.05),0),wing1('R',-34,-62,-10,12),wing1('L',34,14,6))
    B3=P(ST,body(74,10,.10),LEGS,hold1('R',84,(-.12,-.98,2.90),(.60,-.70,-.25),0),hold1('L',52,(1.0,.35,2.80),(.45,.80,-.25),0),wing1('R',-14,-44,16,6),wing1('L',18,18,22))
    return keysof((0,ST),(11,A0),(22,A1),(26,A1),(29,B0),(31,B1),(35,B2),(46,B3),(66,ST))
clip('sweep',66,sweep(),hit=30,note='coils 0.9 s, then one sword and one wing go round, low over the floor')

# TWO QUICK CUTS and THREE. The second blade is already on its way when the first one lands
def cuts(three):
    A=P(ST,body(-46,-14,.62,y=.22),LEGS,hold1('R',-30,(-.62,.12,4.30),(-.18,.70,.70),.3),hold1('L',-26,(.95,.10,2.85),(.62,.45,-.40),.3),wing1('R',26,30,14),wing1('L',10,36,36))
    A2=P(ST,body(-66,-24,.74,y=.40,nod=8),LEGS,hold1('R',-38,(-.62,.25,4.42),(-.10,.80,.60),.3),hold1('L',-34,(.92,.20,2.90),(.60,.55,-.30),.3),wing1('R',52,44,-6,-8),wing1('L',6,-18,20,6))
    H1=P(ST,body(20,60,-.86,y=.10),LEGC,hold1('R',2,(-.35,-1.10,2.05),(.05,-.90,-.44),0),hold1('L',10,(.98,.30,3.00),(.62,.70,-.05),0),wing1('R',-22,6,10,10),wing1('L',24,34,20))
    M=P(ST,body(58,50,-.90,y=.05),LEGC,hold1('R',30,(.10,-1.02,1.95),(.62,-.62,-.46),0),hold1('L',44,(.92,.42,3.30),(.45,.86,.12),0),wing1('R',-26,14,22,8),wing1('L',36,30,8))
    H2=P(ST,body(-26,62,-.90,y=.0),LEGC,hold1('L',-14,(.42,-1.10,2.00),(-.05,-.90,-.42),0),hold1('R',-6,(-.55,-.55,2.55),(-.10,-.50,-.86),0),wing1('L',-30,-10,-6,14),wing1('R',14,34,26))
    E2=P(ST,body(-74,46,-.80,y=.0),LEGC,hold1('L',-52,(.05,-1.02,2.05),(-.70,-.66,-.25),0),hold1('R',-40,(-.85,-.10,2.70),(-.55,.20,-.80),0),wing1('L',-20,-26,2,10),wing1('R',20,36,26))
    if not three: return keysof((0,ST),(9,A),(14,A2),(19,A2),(22,H1),(26,M),(30,M),(33,H2),(38,E2),(44,E2),(52,P(E2,body(-36,8,.14))),(66,ST))
    U=P(ST,body(0,-26,.80,y=.30),LEGS,hold1('R',0,(-.50,.10,4.55),(.16,.80,.58),.75),hold1('L',0,(.50,.10,4.55),(-.16,.80,.58),.75),wing1('R',44,8,-10,-8),wing1('L',44,8,-10,-8))
    X=P(ST,body(0,60,-1.02,y=.1),LEGC,hold1('R',0,(.22,-1.05,2.35),(.42,-.80,-.42),-.55),hold1('L',0,(-.22,-1.11,2.25),(-.42,-.80,-.42),-.55),wing1('R',-32,-22,-14,16),wing1('L',-32,-22,-14,16))
    X2=P(X,body(0,64,-1.12,y=.1),hold1('R',0,(.62,-.95,2.10),(.76,-.45,-.40),-.60),hold1('L',0,(-.62,-1.0,2.02),(-.76,-.45,-.40),-.60),wing1('R',-24,2,6,12),wing1('L',-24,2,6,12))
    return keysof((0,ST),(9,A),(14,A2),(19,A2),(22,H1),(26,M),(30,M),(33,H2),(38,E2),(48,U),(55,U),(58,X),(63,X2),(76,X2),(96,ST))
clip('cut2',66,cuts(False),hit=[22,33],note='right blade, left blade')
clip('cut3',96,cuts(True),hit=[22,33,58],note='right, left, a jump, both at once. Then she hangs low for a second')

# FEATHERS: she wraps herself up, then throws both wings open. RIP: she reaches out and pulls everything back
WRAP=P(ST,body(0,30,.02),LEGS,hold1('R',0,(-.50,-.80,2.65),(.30,-.30,-.90),0),hold1('L',0,(.50,-.86,2.60),(-.30,-.30,-.90),0),wing1('R',-14,-58,26,6),wing1('L',-14,-58,26,6))
WRAP2=P(WRAP,body(0,38,-.10),wing1('R',-22,-70,34,8),wing1('L',-22,-70,34,8))
OPEN=P(ST,body(0,-26,.55),LEGS,hold1('R',0,(-1.18,.20,3.90),(-.80,.10,.50),.25),hold1('L',0,(1.18,.20,3.90),(.80,.10,.50),.25),wing1('R',36,-6,-24,-8),wing1('L',36,-6,-24,-8),{'capR':(0,24,0),'capL':(0,-24,0)})
OPEN2=P(OPEN,body(0,-20,.48),wing1('R',24,2,-14,-4),wing1('L',24,2,-14,-4))
CALL=P(ST,body(0,22,.30,nod=-4),LEGS,hold1('R',0,(-.95,-.62,3.45),(-.38,-.90,.12),.3),hold1('L',0,(.95,-.62,3.45),(.38,-.90,.12),.3),wing1('R',26,12,6),wing1('L',26,12,6))
hang=lambda f,a:{'hips.t':(0,0,.05*S_(f*.12)*a),'w1R':(0,5*S_(f*.12+1)*a,0),'w1L':(0,-5*S_(f*.12+1)*a,0),'w3R':(0,5*S_(f*.12)*a,0),'w3L':(0,-5*S_(f*.12)*a,0),'swordR.w':(0,0,.05*S_(f*.12-.4)*a),'swordL.w':(0,0,.05*S_(f*.12-.4)*a)}
clip('feathers',150,keysof((0,ST),(12,WRAP),(23,WRAP2),(27,OPEN),(34,OPEN),(48,OPEN2),(66,CALL),(150,CALL)),fn=lambda f:hang(f,ss1(60,72,f)),hit=27,note='wraps herself in her wings, throws them open (0.9 s), then hangs with both blades held out until the rip')
REACH=P(ST,body(0,24,.50,nod=8),LEGS,hold1('R',0,(-.62,-1.00,3.55),(-.10,-.99,-.05),.25),hold1('L',0,(.62,-1.00,3.55),(.10,-.99,-.05),.25),wing1('R',16,-24,-10,4),wing1('L',16,-24,-10,4))
YANK=P(ST,body(0,-34,.50,y=.35,nod=14),LEGB,hold1('R',0,(-.98,.62,3.00),(-.42,.62,.66),.1),hold1('L',0,(.98,.62,3.00),(.42,.62,.66),.1),wing1('R',4,54,6,-4),wing1('L',4,54,6,-4))
clip('rip',58,keysof((0,CALL),(14,REACH),(20,REACH),(24,YANK),(34,P(YANK,body(0,-18,.54))),(58,ST)),hit=22,note='reaches out, then pulls')

# UP: one stroke and she is gone. ALOFT: flat on the air, face down, seen from far below
CR=P(ST,body(0,26,-.55),{'footL.w':(-.04,.45,.95),'footR.w':(.04,.02,.62)},hold1('R',0,(-.95,-.10,2.35),(-.62,.10,-.78),-.5),hold1('L',0,(.95,-.10,2.35),(.62,.10,-.78),-.5),wing1('R',52,8,-6,-6),wing1('L',52,8,-6,-6))
UP=P(ST,body(0,-10,1.6),{'footL.w':(-.05,.20,.05),'footR.w':(.04,.05,-.05)},hold1('R',0,(-.92,.20,2.75),(-.40,.25,-.88),1.45),hold1('L',0,(.92,.20,2.75),(.40,.25,-.88),1.45),wing1('R',-46,16,10,8),wing1('L',-46,16,10,8))
UP2=P(UP,body(0,-14,1.9),wing1('R',46,6,-14,-6),wing1('L',46,6,-14,-6))
clip('rise',52,keysof((0,ST),(11,CR),(15,CR),(20,UP),(32,UP2),(40,UP),(52,UP2)),hit=17,note='crouches in the air, one stroke, gone. The fight carries her up')
FLAT=P(ST,{'hips.t':(0,0,.6),'hips':(64,0,0),'spine':(4,0,0),'chest':(4,0,0),'neck':(-6,0,0),'head':(-6,0,0),'footL.w':(-.02,.25,-.10),'footR.w':(.02,.25,-.10)},{'swordR.w':(-.12,-1.05,.60),'swordL.w':(.12,-1.05,.60),'swordR.d':(-.92,-.30,-.2),'swordL.d':(.92,-.30,-.2)},wing1('R',8,-10,-22),wing1('L',8,-10,-22))
clip('aloft',60,fn=lambda f:plus(FLAT,{'w1R':(0,9*S_(W2*f/60),0),'w1L':(0,-9*S_(W2*f/60),0),'w3R':(0,7*S_(W2*f/60-1),0),'w3L':(0,-7*S_(W2*f/60-1),0),'hips.t':(0,0,.10*S_(W2*f/60-1.6)),'swordR.w':(0,0,.10*S_(W2*f/60-1.6)),'swordL.w':(0,0,.10*S_(W2*f/60-1.6))}),loop=True,note='hangs high up, flat on the air')

# STUCK after a dive, and out of it again
KS=sided(P(K,wings(-6,16,22)))
KN=lambda f:{'chest':(3.5*S_(W2*f/45),0,0),'spine':(1.5*S_(W2*f/45),0,0),'head':(-2*S_(W2*f/45-.6),5*S_(W2*f/90),0),'w1R':(0,-5*S_(W2*f/45-.5),0),'w1L':(0,5*S_(W2*f/45-.5),0),'hips.t':(0,-.10*bump(f%45,4,20),.05*bump(f%45,4,20))}
clip('kneel',90,fn=lambda f:plus(KS,KN(f)),loop=True,note='on one knee, both swords in the stone, pulling. Hit her now')
clip('free',40,keysof((0,KS),(10,P(KS,body(0,34,-1.52),{'footL.w':KS['footL.w'],'footR.w':KS['footR.w']},wing1('R',34,20,10),wing1('L',34,20,10))),(16,P(ST,body(0,-14,.30),LEGS,hold1('R',0,(-.85,-.55,3.25),(-.30,-.65,.68),0),hold1('L',0,(.85,-.55,3.25),(.30,-.65,.68),0),wing1('R',-30,14,10),wing1('L',-30,14,10))),(40,ST)),hit=14,note='tears the swords out and is in the air again')

# STAGGER, ROAR, DEATH
SG=P(ST,body(16,-34,.10,y=.35,nod=-18),{'footL.w':(-.05,-.10,.45),'footR.w':(.04,-.45,.30)},hold1('R',10,(-1.10,-.30,3.55),(-.80,-.45,.40),-.2),hold1('L',10,(1.05,-.10,3.90),(.66,.05,.75),-.2),wing1('R',10,-44,10,8),wing1('L',26,-36,0,8))
SG2=P(ST,body(-10,26,-.22,y=.30,nod=14),LEGS,hold1('R',0,(-.80,-.45,2.50),(-.30,-.35,-.88),-.2),hold1('L',0,(.92,-.05,2.55),(.50,-.10,-.86),-.2),wing1('R',-24,20,34),wing1('L',-10,24,30))
clip('stagger',48,keysof((0,ST),(5,SG),(9,SG),(22,SG2),(32,SG2),(48,ST)),hit=5,note='thrown back, wings over her face, then she hangs there bent')
RC=P(ST,body(0,34,.02,nod=10),LEGS,hold1('R',0,(-.45,-.85,2.75),(.45,-.35,-.80),0),hold1('L',0,(.45,-.92,2.70),(-.45,-.35,-.80),0),wing1('R',6,40,46),wing1('L',6,40,46))
RO=P(ST,body(0,-24,.50,nod=26),LEGB,hold1('R',0,(-1.15,.35,3.10),(-.78,.35,-.50),.35),hold1('L',0,(1.15,.35,3.10),(.78,.35,-.50),.35),wing1('R',22,-12,-28,-8),wing1('L',22,-12,-28,-8),{'capR':(0,30,0),'capL':(0,-30,0)})
RO2=P(ST,body(0,30,.30,nod=-10),LEGB,hold1('R',0,(-1.12,-.25,3.15),(-.80,-.30,-.50),.2),hold1('L',0,(1.12,-.25,3.15),(.80,-.30,-.50),.2),wing1('R',26,-26,-26,-6),wing1('L',26,-26,-26,-6))
clip('roar',84,keysof((0,ST),(12,RC),(19,RC),(24,RO),(34,RO),(42,RO2),(62,RO2),(84,ST)),fn=lambda f:{'head':(1.6*S_(f*2.7)*bump(f,24,64),2.2*S_(f*2.1)*bump(f,24,64),0),'chest':(1.1*S_(f*2.5)*bump(f,24,64),0,0),'w3R':(0,4*S_(f*1.9)*bump(f,24,64),0),'w3L':(0,-4*S_(f*1.9)*bump(f,24,64),0)},hit=24,note='folds up small, then everything at once')
KD=sided(P(K,wings(-30,-4,16)))
D_L={'swordL.w':(.35,-.55,-2.47),'swordL.d':(.55,-.83,0.0)};DOWN={'handL.w':(-.52,-.95,-2.45)};LEAN={'handL.w':(-1.33,-1.05,-1.10)}      # her empty left hand: on the floor, then on the other sword
KP=P(KD,hold1('R',0,(-.30,-.98,1.62),(.04,-.22,-.97),0))
D1=P(ST,DOWN,body(12,-36,.30,y=.25,nod=-20),{'footL.w':(-.05,-.10,.45),'footR.w':(.04,-.35,.30)},hold1('R',10,(-1.10,-.10,3.65),(-.78,-.20,.55),-.1),hold1('L',10,(1.10,-.05,3.60),(.80,-.10,.50),-.1),wing1('R',30,-30,-8,6),wing1('L',38,-20,-14,6))
D2=P(ST,DOWN,body(-8,10,-.55),LEGS,hold1('R',0,(-.60,-.55,2.80),(-.05,-.45,-.88),-.8),hold1('L',0,(1.05,.05,2.75),(.70,-.20,-.60),-.8),wing1('R',50,20,14),wing1('L',-40,30,60))
D3=P(KP,DOWN,{'chest':(34,0,0),'head':(4,0,0)},hold1('L',0,(.85,-.40,1.25),(.60,-.75,-.25),0),wing1('R',-30,-14,14,8),wing1('L',-44,10,58,8))
D4=P(KP,DOWN,{'chest':(22,0,0),'head':(10,0,0)},D_L,wing1('R',-14,10,24),wing1('L',-38,20,60))
D5=P(KP,DOWN,{'hips.t':(0,.18,-1.12),'chest':(6,0,0),'spine':(6,0,0),'head':(-18,0,0)},hold1('R',0,(-.30,-.95,1.80),(.04,-.20,-.98),0),D_L,wing1('R',38,4,-6),wing1('L',-6,18,44))
D6=P(KP,LEAN,{'chest':(20,0,0),'head':(-26,0,0),'neck':(-12,0,0)},D_L,wing1('R',-20,4,18),wing1('L',-40,14,52))
D7=P(KP,LEAN,{'hips.t':(0,.18,-1.50),'spine':(26,0,0),'chest':(38,0,0),'neck':(18,0,0),'head':(26,0,0)},hold1('R',0,(-.34,-.98,1.50),(.05,-.26,-.96),0),D_L,wing1('R',-34,-62,22,10),wing1('L',-38,-58,30,10))
def dying(f): h=1-ss1(34,42,f);return {'handL.h':(h,h,h)}
clip('death',186,keysof((0,ST),(6,D1),(12,D1),(26,D2),(33,D3),(48,D4),(62,D4),(78,D5),(86,D5),(98,D4),(114,D6),(134,D6),(166,D7),(186,D7)),fn=dying,hit=33,note='thrown up, one wing gives out, she drops, one sword slides away. She tries to rise, looks at you, and folds her wings over herself')
