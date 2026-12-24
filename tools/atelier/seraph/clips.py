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
STAND=P({'hips.t':(0,0,HOVER),'chest':(5,0,0),'spine':(2,0,0),'neck':(4,0,0),'head':(7,0,0)},LEGS,SW((.04,-.12,HOVER+.16),(.60,-.16,-.78)),wings(8,16,24))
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
