# Clips of Clockmane. 30 frames a second. 1 unit = 1.6 m. +x turn = nose down.
from bk import *
W2=2*PI;z3=(0,0,0);SHUT=78
def keysof(*rows):   # [(frame, pose)] -> channel keys; a channel a pose leaves out is at rest there
    ch=set(k for _,d in rows for k in d);dl=lambda k:(1,)*3 if k.endswith('.s') else ((0,) if k.endswith('.h') else z3)
    return {k:[(f,d.get(k,dl(k))) for f,d in rows] for k in ch}
def P_(*ds,**k): o={}; [o.update(d) for d in ds]; o.update(k); return o
JAW=(-9,0,0)                                             # mouth shut
UP={'jaw':JAW,'lid*':(8,0,0)}
ANGRY={'brow*':(0,-16,0),'lid*':(20,0,0)}
# ---- asleep: he sits in the sun with his eyes shut and his face turned up to it, like any flower
SIT={'hips.t':(0,.10,-.82),'hips':(-36,0,0),'chest':(-24,0,0),'neck':(22,0,0),'head':(16,0,0),'paw*.w':(-.14,.62,0),'foot*.w':(.16,-.42,0),'foot*':(0,0,12),'lid*':(SHUT,0,0),'brow*':(0,10,0),'jaw':JAW,'tail1':(70,0,30),'tail2':(6,0,34),'tail3':(0,0,36),'tail4':(0,0,30),'tail5':(-20,0,20)}
def breathe(f,n=150):
    w=W2*f/n;b=np.sin(w);return {'chest':(-1.6*b,0,0),'head':(-2.2*np.sin(w-.6),0,1.6*np.sin(w)),'hips.t':(0,0,.018*b),'jaw':(1.8*max(0,b),0,0),'tail4':(0,0,5*np.sin(w+1)),'tail5':(0,0,9*np.sin(w+.4)),'earL':(0,0,14*bump(f,96,106)),'nose':z3} if 0 else {'chest':(-1.6*b,0,0),'head':(-2.2*np.sin(w-.6),0,1.6*np.sin(w)),'hips.t':(0,0,.018*b),'jaw':(1.8*max(0,b),0,0),'tail4':(0,0,5*np.sin(w+1)),'tail5':(0,0,9*np.sin(w+.4)),'earL':(0,0,14*bump(f,96,106))}
clip('asleep',150,keysof((0,SIT)),fn=breathe,loop=True,note='sits on his hill with his eyes shut and his face in the sun, like any other flower')
clip('wake',102,keysof((0,SIT),(12,{**SIT,'lidL':(20,0,0),'lidR':(SHUT,0,0)}),(22,{**SIT,'lidL':(16,0,0),'lidR':(SHUT,0,0),'neck':(26,0,0),'head':(22,0,10)}),(30,{**SIT,'lid*':(12,0,0),'neck':(28,0,0),'head':(26,0,0)}),
 (44,P_(UP,{'hips.t':(0,.0,-.12),'hips':(6,0,0),'neck':(16,0,0),'head':(16,0,0),'paw*.w':(0,0,0)},ANGRY)),(54,P_(UP,{'hips.t':(0,.05,-.10),'neck':(18,0,0),'head':(14,0,0)},ANGRY)),(66,P_(ANGRY,{'hips.t':(0,-.10,.02),'hips':(-6,0,0),'chest':(-8,0,0),'neck':(-18,0,0),'head':(-16,0,0),'jaw':(34,0,0),'tail1':(30,0,0),'tail3':(20,0,0)})),(86,P_(ANGRY,{'hips.t':(0,-.10,.0),'hips':(-5,0,0),'chest':(-6,0,0),'neck':(-14,0,0),'head':(-12,0,0),'jaw':(30,0,0),'tail1':(26,0,0),'tail3':(16,0,0)})),(102,UP)),
 fn=lambda f:{'head':(0,16*np.sin((f-42)*1.05)*bump(f,40,60),0),'neck':(0,8*np.sin((f-42)*1.05-.5)*bump(f,40,60),0),'jaw':(3*np.sin(f*1.9)*(64<f<88),0,0)},hit=64,note='one eye, the other eye, gets up, shakes his mane and roars (2.1 s)')
def idle(f):
    w=W2*f/96;bl=bump(f,40,47);return {'hips.t':(.02*np.sin(w),0,-.02+.022*np.sin(2*w)),'chest':(1.2*np.sin(2*w),0,1.5*np.sin(w)),'neck':(2+2*np.sin(2*w-.5),0,2*np.sin(w-.4)),'head':(2.5*np.sin(2*w-.9),2*np.sin(w),4*np.sin(w-.7)),'jaw':(JAW[0]+2.5*max(0,np.sin(2*w)),0,0),'lid*':(9+68*bl,0,0),'eye*':(0,0,10*np.sin(w-.2)),'brow*':(0,-4,0),'tail1':(4*np.sin(w),0,12*np.sin(w)),'tail2':(0,0,14*np.sin(w-.6)),'tail3':(0,0,16*np.sin(w-1.2)),'tail4':(0,0,18*np.sin(w-1.8)),'tail5':(10,0,22*np.sin(w-2.4)),'earR':(0,0,16*bump(f,60,69))}
clip('idle',96,fn=idle,loop=True,note='breathing, tail swaying')
LEGS=('pawL','pawR','footL','footR')
def walk(f):
    n=36;w=W2*f/n;o={'hips.t':(.05*np.sin(w),0,-.05+.035*np.cos(2*w)),'hips':(1.5*np.sin(2*w),3.5*np.sin(w),4*np.cos(w)),'chest':(0,-5*np.sin(w),-6*np.cos(w)),'neck':(5+3*np.sin(2*w-.6),0,3*np.cos(w)),'head':(2*np.sin(2*w-1.2),3*np.sin(w-.5),0),'jaw':JAW,'lid*':(18,0,0),'brow*':(0,-10,0),'tail1':(6,0,10*np.sin(w)),'tail2':(0,0,12*np.sin(w-.6)),'tail3':(0,0,14*np.sin(w-1.2)),'tail4':(0,0,16*np.sin(w-1.8)),'tail5':(8,0,18*np.sin(w-2.4))}
    quad(o,f,n,.95,.62,.30,ph=(0,.5,.78,.28),legs=LEGS);return o
clip('walk',36,fn=walk,loop=True,note='a heavy, rolling stroll. Covers 2 m a second')
def run(f):
    n=20;w=W2*f/n;o={'hips.t':(0,0,.10+.14*np.sin(w)),'hips':(13*np.sin(w-.7),0,0),'chest':(-17*np.sin(w-.4),0,0),'neck':(14+9*np.sin(w-.4),0,0),'head':(-2+6*np.sin(w-1.),0,0),'jaw':(14+8*np.sin(w),0,0),'lid*':(16,0,0),'brow*':(0,-20,0),'tail1':(18+14*np.sin(w-1),0,0),'tail2':(10*np.sin(w-1.6),0,0),'tail3':(12*np.sin(w-2.2),0,0),'tail4':(14*np.sin(w-2.8),0,0)}
    quad(o,f,n,1.55,.42,.42,ph=(0,.10,.52,.60),legs=LEGS,turn=-46);return o
clip('run',20,fn=run,loop=True,note='full gallop. Covers 7 m a second')
def swipe(s):   # s=1: his left paw
    a,b=('L','R') if s>0 else ('R','L');m=lambda v:(v[0],v[1]*s,v[2]*s);w=lambda v:(v[0]*s,v[1],v[2])
    return keysof((0,UP),(13,P_(ANGRY,{'hips.t':w((-.14,.14,-.10)),'chest':m((-10,-8,20)),'neck':m((8,0,10)),'head':m((4,0,6)),f'paw{a}.w':w((.42,.36,.95)),f'paw{a}':(-60,0,0),'jaw':(6,0,0),'tail1':m((10,0,-30)),'tail3':m((0,0,-26))})),(26,P_(ANGRY,{'hips.t':w((-.18,.18,-.12)),'chest':m((-13,-10,27)),'neck':m((10,0,12)),'head':m((6,0,8)),f'paw{a}.w':w((.56,.42,1.22)),f'paw{a}':(-74,0,0),'jaw':(14,0,0),'tail1':m((12,0,-36)),'tail3':m((0,0,-30))})),
     (30,P_(ANGRY,{'hips.t':w((.02,-.20,-.16)),'chest':m((8,6,-24)),'neck':m((8,0,-12)),'head':m((0,0,-8)),f'paw{a}.w':w((-.50,-.86,.16)),f'paw{a}':(6,0,0),'jaw':(26,0,0),'tail1':m((4,0,24)),'tail3':m((0,0,30))})),(34,P_(ANGRY,{'hips.t':w((.04,-.18,-.16)),'chest':m((8,8,-34)),'neck':m((6,0,-14)),'head':m((0,0,-8)),f'paw{a}.w':w((-1.0,-.52,.04)),f'paw{a}':(0,0,0),'jaw':(20,0,0),'tail1':m((4,0,30)),'tail3':m((0,0,34))})),(54,UP))
clip('swipe_l',54,swipe(1),hit=30,note='winds up his left paw and swats across (1.0 s)');clip('swipe_r',54,swipe(-1),hit=30,note='the same with his right')
CR={'hips.t':(0,.34,-.46),'hips':(9,0,0),'chest':(10,0,0),'neck':(-6,0,0),'head':(-8,0,0),'jaw':(4,0,0),'paw*.w':(.10,-.16,0),'foot*.w':(.04,.0,0),'tail1':(34,0,0),'tail3':(10,0,0)}
clip('pounce',84,keysof((0,UP),(14,P_(ANGRY,CR)),(32,P_(ANGRY,CR,{'hips.t':(0,.40,-.52)})),(37,P_(ANGRY,{'hips.t':(0,-.1,.5),'hips':(-30,0,0),'chest':(-6,0,0),'neck':(16,0,0),'jaw':(34,0,0),'paw*.w':(.14,-.6,1.5),'paw*':(-50,0,0),'foot*.w':(0,.42,.30),'foot*':(50,0,0),'tail1':(-20,0,0)})),(46,P_(ANGRY,{'hips.t':(0,0,1.75),'hips':(2,0,0),'chest':(6,0,0),'neck':(10,0,0),'jaw':(38,0,0),'paw*.w':(.20,-.66,1.75),'paw*':(-34,0,0),'foot*.w':(0,.70,1.45),'foot*':(60,0,0),'tail1':(14,0,0),'tail3':(20,0,0)})),
 (54,P_(ANGRY,{'hips.t':(0,-.06,-.16),'hips':(16,0,0),'chest':(6,0,0),'neck':(-6,0,0),'head':(-8,0,0),'jaw':(26,0,0),'paw*.w':(.16,-.30,0),'foot*.w':(.06,.20,.22),'foot*':(20,0,0),'tail1':(40,0,0),'tail3':(24,0,0)})),(58,P_(ANGRY,{'hips.t':(0,0,-.50),'hips':(5,0,0),'chest':(9,0,0),'neck':(-4,0,0),'head':(-6,0,0),'jaw':(10,0,0),'paw*.w':(.18,-.30,0),'foot*.w':(.08,0,0),'tail1':(10,0,0)})),(70,P_(UP,{'hips.t':(0,0,-.30),'chest':(5,0,0),'paw*.w':(.14,-.2,0)})),(84,UP)),
 fn=lambda f:{'hips':(0,0,11*np.sin(f*1.15)*bump(f,12,36)),'tail2':(0,0,26*np.sin(f*1.15-.8)*bump(f,10,38)),'tail4':(0,0,30*np.sin(f*1.15-1.6)*bump(f,10,38))},hit=54,note='crouches, wiggles his behind, leaps at 1.13 s and lands at 1.8 s')
clip('tail',58,keysof((0,UP),(14,P_(ANGRY,{'hips':(4,0,26),'hips.t':(.10,0,-.12),'chest':(0,0,-18),'neck':(4,0,-14),'head':(0,0,-14),'tail1':(6,0,44),'tail2':(6,0,30),'tail3':(0,0,26),'tail4':(0,0,20)})),(25,P_(ANGRY,{'hips':(5,0,32),'hips.t':(.12,0,-.14),'chest':(0,0,-22),'neck':(4,0,-16),'head':(0,0,-16),'tail1':(4,0,54),'tail2':(8,0,36),'tail3':(4,0,30),'tail4':(0,0,24)})),(30,P_(ANGRY,{'hips':(2,0,0),'hips.t':(0,-.06,-.16),'tail1':(-24,0,0),'tail2':(-8,0,26),'tail3':(0,0,34),'tail4':(0,0,34),'jaw':(14,0,0)})),(36,P_(ANGRY,{'hips':(2,0,-32),'hips.t':(-.12,0,-.14),'chest':(0,0,22),'neck':(4,0,14),'tail1':(-20,0,-56),'tail2':(-6,0,-34),'tail3':(0,0,-20),'tail4':(0,0,-10),'jaw':(8,0,0)})),(58,UP)),hit=31,note='coils to one side and lashes his tail low across everything behind him (1.03 s)')
clip('gust',104,keysof((0,UP),(12,P_(ANGRY,{'hips.t':(0,.05,-.05),'chest':(-6,0,0),'neck':(-10,0,0),'head':(-10,0,0),'jaw':(10,0,0)})),(28,P_({'hips.t':(0,.16,-.02),'hips':(-7,0,0),'chest':(-14,0,0),'chest.s':(1.10,)*3,'neck':(-16,0,0),'head':(-14,0,0),'jaw':(22,0,0),'lid*':(46,0,0),'brow*':(0,14,0)})),(33,P_(ANGRY,{'hips.t':(0,-.16,-.14),'hips':(4,0,0),'chest':(8,0,0),'neck':(14,0,0),'head':(-4,0,0),'jaw':(8,0,0),'paw*.w':(.10,-.12,0),'tail1':(30,0,0),'tail3':(16,0,0)})),
 (80,P_(ANGRY,{'hips.t':(0,-.14,-.16),'hips':(4,0,0),'chest':(8,0,0),'neck':(15,0,0),'head':(-3,0,0),'jaw':(8,0,0),'paw*.w':(.10,-.12,0),'tail1':(30,0,0),'tail3':(16,0,0)})),(104,UP)),fn=lambda f:{'head':(1.6*np.sin(f*2.3)*(33<f<80),0,0),'jaw':(2*np.sin(f*1.7)*(33<f<80),0,0)},hit=33,note='breathes in until he is round, then blows from 1.1 to 2.7 s')
clip('roar',96,keysof((0,UP),(16,P_(ANGRY,{'hips.t':(0,.16,-.16),'chest':(8,0,0),'neck':(20,0,0),'head':(18,0,0)})),(24,P_(ANGRY,{'hips.t':(0,-.12,.03),'hips':(-7,0,0),'chest':(-9,0,0),'neck':(-10,0,0),'head':(-12,0,0),'jaw':(38,0,0),'paw*.w':(.10,0,0),'tail1':(30,0,0),'tail3':(24,0,0)})),(74,P_(ANGRY,{'hips.t':(0,-.12,.01),'hips':(-6,0,0),'chest':(-8,0,0),'neck':(-8,0,0),'head':(-10,0,0),'jaw':(34,0,0),'paw*.w':(.10,0,0),'tail1':(26,0,0),'tail3':(20,0,0)})),(96,UP)),fn=lambda f:{'head':(2.2*np.sin(f*2.1)*(24<f<74),0,3*np.sin(f*.35)*(24<f<74)),'jaw':(3*np.sin(f*1.9)*(24<f<74),0,0),'chest':(0,0,1.2*np.sin(f*2.4)*(24<f<74))},hit=24,note='roars from 0.8 to 2.5 s, one ring after another')
TALL={'hips.t':(0,.42,.06),'hips':(-62,0,0),'chest':(-10,0,0),'neck':(38,0,0),'head':(30,0,0),'paw*.w':(.10,.10,2.10),'paw*':(-70,0,0),'foot*.w':(.10,-.28,0),'tail1':(66,0,0),'tail2':(18,0,0),'tail3':(14,0,0)}
clip('hour',150,keysof((0,UP),(14,P_(ANGRY,{'hips.t':(0,.24,-.34),'hips':(-4,0,0),'chest':(6,0,0),'neck':(10,0,0)})),(34,P_(ANGRY,TALL,{'jaw':(10,0,0)})),(88,P_(ANGRY,TALL,{'jaw':(16,0,0),'hips.t':(0,.44,.10),'paw*.w':(.16,.06,2.30)})),(96,P_(ANGRY,TALL,{'jaw':(34,0,0),'hips':(-68,0,0),'hips.t':(0,.46,.16),'paw*.w':(.18,.16,2.44)})),
 (102,P_(ANGRY,{'hips.t':(0,-.16,-.30),'hips':(14,0,0),'chest':(10,0,0),'neck':(-8,0,0),'head':(-10,0,0),'jaw':(38,0,0),'paw*.w':(.18,-.34,0),'tail1':(44,0,0),'tail3':(30,0,0)})),(108,P_(ANGRY,{'hips.t':(0,-.12,-.44),'hips':(8,0,0),'chest':(10,0,0),'neck':(0,0,0),'jaw':(20,0,0),'paw*.w':(.18,-.34,0)})),(126,P_(UP,{'hips.t':(0,-.05,-.40),'hips':(7,0,0),'chest':(10,0,0),'neck':(16,0,0),'head':(16,0,0),'jaw':(6,0,0),'paw*.w':(.16,-.3,0)})),(150,P_(UP,{'hips.t':(0,-.02,-.40),'hips':(7,0,0),'chest':(10,0,0),'neck':(20,0,0),'head':(18,0,0),'jaw':(8,0,0),'paw*.w':(.16,-.3,0)}))),
 fn=lambda f:{'hips':(0,0,2.5*np.sin(f*W2/18)*bump(f,34,98)),'head':(0,5*np.sin(f*W2/18)*bump(f,34,98),0)},hit=102,note='climbs up on his hind legs, twelve strokes, and comes down at 3.4 s')
FLAT={'hips.t':(0,.04,-1.02),'hips':(2,0,0),'chest':(4,0,0),'neck':(26,0,0),'head':(-8,0,0),'jaw':(12,0,0),'lid*':(50,0,0),'brow*':(0,16,0),'paw*.w':(.26,-.52,0),'foot*.w':(.34,-.34,0),'foot*':(0,0,26),'ear*':(0,30,0),'tail1':(-52,0,0),'tail2':(30,0,0),'tail3':(20,0,0)}
clip('slump',34,keysof((0,P_(UP,{'hips.t':(0,-.02,-.40),'hips':(7,0,0),'chest':(10,0,0),'neck':(20,0,0),'head':(18,0,0),'jaw':(8,0,0),'paw*.w':(.16,-.3,0)})),(12,P_(FLAT,{'hips.t':(0,.04,-1.08)})),(18,P_(FLAT,{'hips.t':(0,.04,-.96),'neck':(20,0,0)})),(34,FLAT)),hit=12,note='his legs give out')
def tired(f): w=W2*f/60;b=np.sin(w);return {'chest':(-2*b,0,0),'chest.s':(1+.03*b,)*3 if 0 else (0,0,0),'neck':(3*np.sin(w-.5),0,0),'head':(3*np.sin(w-.9),0,3*np.sin(w/1.)),'jaw':(6+6*b,0,0),'eye*':(0,0,12*np.sin(w))}
def tired(f): w=W2*f/60;b=np.sin(w);return {'chest':(-2*b,0,0),'neck':(3*np.sin(w-.5),0,0),'head':(3*np.sin(w-.9),0,3*np.sin(w)),'jaw':(6+6*b,0,0),'eye*':(0,0,12*np.sin(w))}
clip('slumped',60,keysof((0,FLAT)),fn=tired,loop=True,note='flat on his belly, out of breath: the opening')
clip('getup',36,keysof((0,FLAT),(10,P_(ANGRY,FLAT,{'neck':(6,0,0),'lid*':(20,0,0)})),(24,P_(ANGRY,{'hips.t':(0,.1,-.2),'neck':(6,0,0),'jaw':JAW})),(36,UP)),note='back on his feet')
clip('bald',112,keysof((0,P_(UP,{'hips.t':(0,0,-.05)})),(14,P_(UP,{'lid*':(-6,0,0),'brow*':(0,20,0),'neck':(6,0,0),'head':(4,0,0),'ear*':(0,-10,0)})),(28,P_({'hips.t':(0,.44,-.62),'hips':(-30,0,0),'chest':(-22,0,0),'neck':(34,0,0),'head':(16,0,-6),'pawR.w':(.1,.5,0),'pawL.w':(-.20,.10,1.95),'pawL':(-150,0,-30),'foot*.w':(.12,-.3,0),'lid*':(-8,0,0),'brow*':(0,22,0),'jaw':(2,0,0)})),
 (52,P_({'hips.t':(0,.44,-.62),'hips':(-30,0,0),'chest':(-22,0,0),'neck':(34,0,0),'head':(16,0,6),'pawR.w':(.1,.5,0),'pawL.w':(-.26,.12,2.0),'pawL':(-150,0,-30),'foot*.w':(.12,-.3,0),'lid*':(-8,0,0),'brow*':(0,22,0),'jaw':(6,0,0)})),(64,P_(ANGRY,{'hips.t':(0,.1,-.24),'neck':(20,0,0),'head':(16,0,0),'jaw':(-4,0,0),'brow*':(0,-26,0)})),(74,P_(ANGRY,{'hips.t':(0,-.12,.05),'hips':(-9,0,0),'chest':(-10,0,0),'neck':(-14,0,0),'head':(-12,0,0),'jaw':(40,0,0),'brow*':(0,-28,0),'tail1':(34,0,0),'tail3':(26,0,0)})),(98,P_(ANGRY,{'hips.t':(0,-.12,.03),'hips':(-8,0,0),'chest':(-9,0,0),'neck':(-12,0,0),'head':(-10,0,0),'jaw':(36,0,0),'brow*':(0,-28,0),'tail1':(30,0,0),'tail3':(20,0,0)})),(112,UP)),
 fn=lambda f:{'pawL.w':(.12*np.sin(f*.7)*bump(f,28,56),0,.05*np.sin(f*1.4)*bump(f,28,56)),'jaw':(3*np.sin(f*1.9)*(74<f<98),0,0),'head':(2.5*np.sin(f*2.2)*(74<f<98),0,0)},hit=74,note='feels the top of his head. Nothing there. Then he is furious (2.47 s)')
# ---- beaten. He turns as he staggers, so that he lies ACROSS the way he looked: whoever stood before him sees belly, face and all four paws.
# (Until Dec 25 he rolled to one side while his paws were sent to the other: the legs lay folded behind his back, and he looked as if he had none.)
from scipy.spatial.transform import Rotation as _Ro
def _eu(toe,top):   # a paw: where its toes point and where its upper side looks -> degrees
    t=np.array(toe,float);t/=np.linalg.norm(t);z=np.array(top,float);z=z-t*(z@t);z/=np.linalg.norm(z);return tuple(_Ro.from_matrix(np.stack([np.cross(-t,z),-t,z],1)).as_euler('xyz',degrees=True))
_PV={n:np.array(v) for n,_,v in BONES};PAWS=('pawL','pawR','footL','footR')
def stand(yaw,x=0.,y=0.,z=0.,feet=None):   # all of him turned on the spot. feet: how far each paw has turned already
    r=lambda a,p:(rot('z',a)@np.array([*p,1.]))[:3];h=_PV['hips'];o={'hips.t':tuple(r(yaw,h)-h+(x,y,z)),'hips':(0,0,yaw)}
    for k in PAWS: a=(feet or {}).get(k,yaw);p=_PV[k];o[k+'.w']=tuple(r(a,p)-p+((x,y,0) if a else (0,0,0)));o[k]=(0,0,a)
    return o
def put(k,at): return {k+'.w':tuple(np.array(at,float)-_PV[k])}
LIE=P_({'hips.t':(-1.00,-.74,-.75),'hips':(0,78,102),'chest':(14,7,2),'neck':(34,-14,-8),'head':(28,-14,-14),'jaw':(6,0,0),'lid*':(SHUT,0,0),'brow*':(0,10,0),'tail1':(-6,0,-24),'tail2':(-24,0,10),'tail3':(-30,0,16),'tail4':(-34,0,14),'tail5':(-34,0,10)},
 put('pawL',(.86,-1.02,.30)),put('pawR',(.30,-.92,.36)),put('footL',(-1.30,-.98,.28)),put('footR',(-.72,-.92,.34)),
 {'pawL':_eu((.30,-1,.10),(.8,.2,.62)),'pawR':_eu((.10,-1,.02),(.75,.1,.75)),'footL':_eu((.15,-1,.12),(.8,.2,.62)),'footR':_eu((.25,-1,.05),(.75,.1,.75))})
def fold(out,low=.05):   # petals that would stick in the ground bend back along it
    m=_PV['sock_mane'];n0=np.cross(_PV['petal3']-m,_PV['petal12']-m);n0/=np.linalg.norm(n0);A=np.zeros((len(out),13));tips={}
    for h in range(1,13): b=np.array(_PV[f'petal{h}']);d=b-m;d/=np.linalg.norm(d);t=np.cross(n0,d);tips[h]=(b,d,t,[b+d*l+t*w for l,w in((.84,0),(.80,.30),(.80,-.30),(.4,.34),(.4,-.34),(.02,.2),(.02,-.2))])
    for f,D in enumerate(out):
        for h,(b,d,t,q) in tips.items():
            M=D[f'petal{h}'];a=0
            while a<104 and min((M@about(b,raa(t,np.radians(a)))@np.array([*x,1.]))[2] for x in q)<low: a+=4
            A[f,h]=a
    from scipy.ndimage import gaussian_filter1d,maximum_filter1d
    A=gaussian_filter1d(maximum_filter1d(A,3,0),1.6,axis=0) if len(out)>6 else A
    for f,D in enumerate(out):
        for h,(b,d,t,q) in tips.items(): D[f'petal{h}']=D[f'petal{h}']@about(b,raa(t,np.radians(A[f,h])))
    return out
DIZZY={'jaw':(8,0,0),'brow*':(0,16,0)}
clip('death',138,keysof((0,P_(UP,stand(0))),(12,P_(stand(0,0,.06,-.06),{'chest':(-8,0,0),'neck':(-16,0,0),'head':(-14,0,0),'jaw':(32,0,0),'lid*':(-4,0,0),'brow*':(0,18,0)})),
 (22,P_(DIZZY,stand(12,.06,0,-.18,dict(pawL=26,pawR=0,footL=0,footR=14)),{'neck':(12,0,10),'head':(10,10,6),'lid*':(34,0,0)})),(34,P_(DIZZY,stand(30,-.05,0,-.24,dict(pawL=26,pawR=40,footL=34,footR=14)),{'neck':(16,0,-10),'head':(12,-10,-8),'lid*':(46,0,0)})),(46,P_(DIZZY,stand(44,.08,0,-.30,dict(pawL=52,pawR=40,footL=34,footR=46)),{'chest':(4,8,0),'neck':(18,0,8),'head':(14,8,6),'lid*':(56,0,0),'tail1':(16,0,0)})),
 (66,P_(LIE,{'lid*':(52,0,0)})),(72,P_(LIE,{'hips.t':(-1.00,-.74,-.66),'neck':(24,-12,-4),'lid*':(58,0,0)})),(82,P_(LIE,{'lid*':(56,0,0)})),(104,P_(LIE,{'jaw':(24,0,0),'neck':(26,-14,-12),'lid*':(62,0,0)})),(120,P_(LIE,{'jaw':(-2,0,0)})),(138,LIE)),
 fn=lambda f:{'pawL.w':(0,0,.22*bump(f,13,22)+.2*bump(f,35,46)),'footR.w':(0,0,.16*bump(f,13,22)+.16*bump(f,35,46)),'pawR.w':(0,0,.22*bump(f,23,34)+.5*bump(f,48,66)),'footL.w':(0,0,.16*bump(f,23,34)),'tail2':(0,0,8*np.sin(f*.3)*(f<48))},hit=66,note='staggers and turns, flops down on his side (2.2 s) with all four legs stretched out, yawns, and sleeps')
def doze(f): w=W2*f/132;b=np.sin(w);return {'chest':(-1.6*b,0,0),'neck':(1.4*np.sin(w-.5),0,0),'jaw':(3*max(0,b),0,0),'pawR.w':(0,0,.02*b),'tail5':(0,0,6*np.sin(w)),'earR':(0,0,14*bump(f,70,80)),'pawR':(7*bump(f,88,98)+7*bump(f,98,108),0,0)}
clip('nap',132,keysof((0,LIE)),fn=doze,loop=True,note='fast asleep on his side: breathes, an ear twitches, a paw dreams')
for k in('death','nap'): CLIPS[k]['after']=fold
