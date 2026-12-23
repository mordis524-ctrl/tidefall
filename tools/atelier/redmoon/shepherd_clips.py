# Clips of the Shepherd of No Sheep. 30 frames a second. 1 unit = 2.27 m (he stands 9 m).
from bk import *
W2=2*PI;WR=np.array((-.85,-.42,2.38));REST_R=(.42,-.465,-.44);SL=1.35;LOW={'handR':('weapon',tuple(WR-[0,0,SL]),(0,-1,0))};NT=7
def squat(d,o=None): o=dict(o or {});o['hips.t']=(0,0,-d);o.update({f'tier{i+1}.t':(0,0,d/NT) for i in range(NT)});return o
def grip(H,d,s=SL): d=np.array(d,float);d/=np.linalg.norm(d);return {'weapon.d':tuple(d),'weapon.w':tuple(np.array(H)-WR+s*d)}
L0={'handL.w':(-.60,-.34,-.72),'handL':(0,64,-25)};CR={'weapon.d':(0,0,1),'weapon.w':(0,0,0),'weapon.f':(0,-1,0)}
def P(*a):
    o={**L0,**CR}
    for x in a: o.update(x)
    return o
def keysof(*rows):
    ch=set(k for _,d in rows for k in d);dl=lambda k:(1,1,1) if k.endswith('.s') else ((1,) if k.endswith('.h') else (CR[k] if k in CR else (0,0,0)));return {k:[(f,d.get(k,dl(k))) for f,d in rows] for k in ch}
sway=lambda w,a=1.:{f'tier{i+1}':(a*.45*np.sin(w-.5*i),a*.55*np.sin(w-.5*i+1),0) for i in range(NT)}
def add2(o,b):
    for k,v in b.items(): o[k]=tuple(np.array(o.get(k,(0,0,0)))+v)
    return o
BOW=P(squat(.10),{'head':(24,0,0),'chest':(7,0,0)})
clip('asleep',150,fn=lambda f:add2(dict(BOW),{**sway(W2*f/150,1.2),'hips.t':(0,0,.02*np.sin(W2*f/75)),'head':(2*np.sin(W2*f/150),0,0),'_wind':(.018*np.sin(W2*f/150),.012*np.sin(W2*f/150+1),0)}),loop=True,note='stands with his head down, waiting for something')
clip('wake',84,keysof((0,BOW),(20,BOW),(34,P({'head':(10,8,-22)})),(46,P({'head':(6,-10,24)})),(56,P({'head':(-6,0,0),'chest':(-3,0,0),'hips.t':(0,0,.05),'flame.s':(1.12,)*3,'soul.s':(1.8,)*3})),(66,P({'head':(6,0,0),'chest':(3,0,0),'flame.s':(1.12,)*3,'soul.s':(1.3,)*3})),(84,P())),hit=56,note='he heard you: listens left, listens right, then the light in the hood looks straight at you')
def idle(f):
    w=W2*f/150;t=keyed([(0,(0,0)),(16,(0,0)),(34,(30,13)),(70,(30,13)),(90,(-28,-13)),(124,(-28,-13)),(142,(0,0)),(150,(0,0))])(f)
    return _id(w,t,f)
def _id(w,t,f):
    o=add2(P(),{**sway(w*2,1.),'hips.t':(0,0,-.02+.02*np.sin(2*w)),'chest':(1.2*np.sin(2*w-.6),0,t[0]*.25),'head':(3+1.5*np.sin(2*w),t[1],t[0]),'handL':(4*np.sin(2*w-1),0,0),'handL.w':(0,.02*np.sin(2*w),.02*np.sin(2*w-.8)),'weapon.d':(.012*np.sin(w),.012*np.cos(w),0)});o['flame.s']=(1+.07*np.sin(5*w)+.04*np.sin(9*w),)*3;return o
clip('idle',150,fn=idle,loop=True,note='turns his head and tilts it, listening for bells')
NW=68;ST=.60;SW=1.05
def walk(f):
    w=W2*f/NW;o=P();e={}
    for k,ph in(('L',0),('R',.5)):
        a=(f/NW+ph)%1
        if a<ST: y=-SW/2+SW*a/ST;z=0;r=0
        else: u=(a-ST)/(1-ST);y=SW/2-SW*ss(0,1,u);z=.20*np.sin(PI*u);r=20*np.sin(PI*u)*(1-1.6*u)
        e['foot'+k+'.t']=(0,y,z);e['foot'+k]=(r,0,0)
    a=(f/NW+.42)%1                       # the crook: planted for most of a stride, then lifted ahead
    if a<.68: cy=-.36+.72*a/.68;cz=0;tl=.16-.32*a/.68
    else: u=(a-.68)/.32;cy=.36-.72*ss(0,1,u);cz=.24*np.sin(PI*u);tl=-.16+.32*ss(0,1,u)
    e.update({'hips.t':(.06*np.sin(w),0,.05*np.cos(2*w+.4)-.05),'hips':(5,2.4*np.sin(w),3*np.cos(w)),'chest':(4+1.5*np.cos(2*w),-2*np.sin(w),-4*np.cos(w)),'head':(2-2*np.cos(2*w),0,2*np.cos(w)),'weapon.w':(.02,cy*.62,cz),'weapon.d':(0,-tl,0),'handL.w':(0,.24*np.cos(w),.04*np.cos(2*w)),'handL':(14*np.cos(w),0,0)})
    for i in range(NT): e[f'tier{i+1}']=(-1.6-1.2*np.cos(2*w-.45*i),1.5*np.sin(w-.45*i),0)
    return add2(o,e)
clip('walk',NW,fn=walk,loop=True,note=f'very slow, long steps, the crook planted once a stride. Covers {SW*2.27/ST/(NW/30):.2f} m a second')
clip('whistle',72,keysof((0,P()),(12,P({'head':(8,0,0),'chest':(4,0,0),'handL.w':(-.8,-.42,-.35),'handL':(0,-10,-95)})),(22,P({'head':(-4,0,-6),'chest':(-4,0,0),'handL.w':(-1.16,-.36,.22),'handL':(0,-20,-168),'soul.s':(1.2,)*3})),(30,P({'head':(-14,0,-8),'chest':(-7,0,0),'hips.t':(0,0,.08),'handL.w':(-1.12,-.34,.28),'handL':(0,-20,-168),'soul.s':(1.9,)*3})),(52,P({'head':(-13,0,10),'chest':(-6,0,0),'hips.t':(0,0,.06),'handL.w':(-1.10,-.34,.27),'handL':(0,-20,-168),'soul.s':(1.7,)*3})),(72,P())),hit=30,note='two fingers to where a mouth would be. The flock comes')
RS=P({'handR.h':(0,),'handR.w':REST_R})
A1=grip((-.62,-.30,2.42),(-.80,.62,.42));A2=grip((-.66,-.24,2.46),(-.78,.75,.46));A3=grip((-.10,-.78,2.05),(-.45,-1,-.26));A4=grip((.18,-.74,2.0),(.80,-.72,-.27));A5=grip((.22,-.66,2.02),(1.,-.35,-.22))
clip('sweep',72,keysof((0,RS),(14,P(A1,{'handR.h':(1,),'chest':(0,0,-20),'hips':(0,0,-14),'head':(0,0,28),'weapon.f':(.6,.5,.4),'handR.w':REST_R})),(26,P(A2,{'chest':(0,0,-26),'hips':(0,0,-18),'head':(0,0,36),'weapon.f':(.6,.5,.4)})),(35,P(A3,{'chest':(8,0,4),'hips':(3,0,4),'head':(-4,0,-4),'weapon.f':(1,-.3,0),'hips.t':(0,-.05,-.18)})),(40,P(A4,{'chest':(8,0,26),'hips':(3,0,16),'head':(-4,0,-30),'weapon.f':(.7,.7,0),'hips.t':(0,-.05,-.20)})),(48,P(A5,{'chest':(6,0,30),'hips':(2,0,18),'head':(-2,0,-32),'weapon.f':(.4,.9,0),'hips.t':(0,-.03,-.14)})),(60,P({'weapon.w':(.1,-.1,.35),'handR.h':(0,),'handR.w':(.52,-.565,-.09),'weapon.d':(.05,-.05,1)})),(72,RS)),
 fn=lambda f:{'handL.w':(.22*ss(14,26,f)-.35*ss(30,40,f)+.13*ss(48,66,f),.30*ss(14,26,f)*ss(60,34,f),.40*ss(8,26,f)*ss(66,44,f))},hit=36,hold=LOW,note='the crook mows the moor from his right to his left')
H1=grip((-.55,-.20,2.55),(-.15,.55,.90));H2=grip((-.50,-.10,2.60),(-.12,.75,.85));H3=grip((-.28,-1.02,2.05),(.05,-1,-.30));H4=grip((-.55,.02,2.35),(.02,-1,.05))
clip('hook',78,keysof((0,RS),(14,P(H1,{'handR.h':(1,),'chest':(-5,0,-14),'head':(4,0,14),'weapon.f':(0,-1,.4)})),(24,P(H2,{'chest':(-8,0,-18),'head':(6,0,18),'hips.t':(0,.05,-.06),'weapon.f':(0,-1,.4)})),(31,P(H3,{'chest':(20,0,8),'hips':(8,0,0),'head':(-16,0,-6),'hips.t':(0,-.20,-.20),'weapon.f':(0,-.2,-1),'footR.t':(0,-.42,0)})),(36,P(H3,{'chest':(19,0,8),'hips':(8,0,0),'head':(-16,0,-6),'hips.t':(0,-.20,-.20),'weapon.f':(0,-.2,-1),'footR.t':(0,-.42,0)})),(46,P(H4,{'chest':(-12,0,-16),'hips':(-3,0,0),'head':(10,0,12),'hips.t':(0,.10,-.10),'weapon.f':(0,-.2,-1)})),(56,P(H4,{'chest':(-9,0,-12),'head':(8,0,10),'weapon.f':(0,-.4,-1)})),(66,P({'weapon.w':(.05,.05,.35),'handR.h':(0,),'handR.w':(.47,-.415,-.09)})),(78,RS)),
 fn=lambda f:{'handL.w':(.10*bump(f,8,40),-.30*bump(f,22,50),.55*bump(f,14,60))},hit=31,hold=LOW,note='reaches out with the hook (1.03 s), holds, and pulls you in (1.2 to 1.5 s)')
UPL={'weapon.w':(.16,-.10,.62),'weapon.d':(.06,-.10,1),'hips.t':(0,0,.10),'chest':(-9,0,0),'head':(-14,0,0),'handL.w':(-.35,-.10,.42),'handL':(0,-35,0),'flame.s':(1.12,)*3,'soul.s':(1.9,)*3}
clip('lantern',126,keysof((0,P()),(18,P(squat(.34),{'head':(20,0,0),'chest':(10,0,0),'weapon.w':(0,0,0),'flame.s':(.5,)*3})),(50,P(UPL)),(92,P(UPL,{'flame.s':(1.12,)*3})),(100,P(squat(.42),{'head':(16,0,0),'chest':(12,0,0),'weapon.w':(.02,-.04,.0),'flame.s':(1.12,)*3})),(110,P(squat(.36),{'head':(14,0,0),'chest':(10,0,0),'flame.s':(.35,)*3,'soul.s':(.5,)*3})),(126,P())),
 fn=lambda f:{'weapon.d':(.02*np.sin(f*1.4)*(50<f<94),.02*np.sin(f*1.9)*(50<f<94),0),**{f'tier{i+1}':(2.5*np.sin(f*.5-.6*i)*(44<f<96),2.5*np.cos(f*.42-.6*i)*(44<f<96),0) for i in range(NT)}},hit=97,note='the ultimate: lantern high from 1.7 s, brought down at 3.23 s')
KN=squat(1.05,{'chest':(16,0,0),'head':(20,0,0),'hips':(4,0,0),'weapon.w':(.10,-.14,0),'weapon.d':(.02,.05,1),'handL.w':(-.72,-.52,-1.05),'handL':(0,58,-40),'flame.s':(.7,)*3})
clip('kneel',40,keysof((0,P()),(8,P({'chest':(-6,0,0),'head':(-8,0,0),'hips.t':(0,0,.05)})),(22,P(KN)),(27,P(KN,squat(.98))),(40,P(KN))),hit=22,note='folds down like a paper lantern. Goes into kneeling')
clip('kneeling',90,fn=lambda f:add2(P(KN),{**sway(W2*f/90,1.6),'chest':(2*np.sin(W2*f/45),0,0),'head':(4*np.sin(W2*f/45-.8),5*np.sin(W2*f/90),6*np.sin(W2*f/90)),'hips.t':(0,0,.02*np.sin(W2*f/45))}),loop=True,note='on his knees, holding on to the crook: the opening')
clip('rise',44,keysof((0,P(KN)),(10,P(KN,{'chest':(22,0,0)})),(32,P({'chest':(-3,0,0),'head':(-4,0,0),'hips.t':(0,0,.05)})),(44,P())),note='back up')
def stun(f):
    w=W2*f/96;return add2(P({'handL.w':(-1.0,-.12,.52),'handL':(0,-40,-150)}),{'hips.t':(.13*np.sin(w),.05*np.cos(w),-.16),'hips':(2*np.cos(w),6*np.sin(w-.2),0),'chest':(6+3*np.cos(w),-5*np.sin(w-.6),6*np.cos(w)),'head':(10+6*np.cos(w-.9),12*np.sin(w-1),0),'hat':(4,10*np.sin(w-1.5),0),'weapon.d':(.06*np.sin(w-.4),.05*np.cos(w),0),**{f'tier{i+1}':(2*np.cos(w-.5*i),-3*np.sin(w-.5*i),0) for i in range(NT)},'footL.t':(.06,0,0),'footR.t':(-.06,.05,0)})
clip('stunned',96,fn=stun,loop=True,note='sways like a bell, one mitten on his hat')
GO=squat(1.5,{'head':(14,0,0),'chest':(6,0,0),'root.t':(0,0,-4.5),'weapon.w':(0,0,0)})
clip('vanish',42,keysof((0,P()),(8,P({'hips.t':(0,0,.10),'head':(-8,0,0)})),(20,P(squat(1.45),{'head':(12,0,0),'root.t':(0,0,-.3)})),(38,P(GO)),(42,P(GO))),fn=lambda f:{'root':(0,0,150*ss(6,38,f))},hit=34,note='folds up and goes into the ground like a stone into water')
clip('appear',40,keysof((0,P(GO)),(16,P(squat(1.2),{'root.t':(0,0,.12),'head':(10,0,0)})),(27,P({'hips.t':(0,0,.14),'head':(-12,0,0),'chest':(-5,0,0),'flame.s':(1.12,)*3})),(40,P())),fn=lambda f:{'root':(0,0,-160*ss(20,0,f))},hit=16,note='comes up hat first')
SIT=squat(1.42,{'hips':(-4,0,0),'chest':(14,0,0),'head':(34,0,0),'handL.w':(-.78,-.62,-1.70),'handL':(0,40,-60),'hat':(8,0,0)})
clip('death',170,keysof((0,P()),(14,P({'chest':(-8,0,0),'head':(-14,0,10),'hips.t':(0,.05,0)})),(34,P({'chest':(6,3,0),'head':(10,0,-12),'hips.t':(.08,0,-.10)})),(58,P({'chest':(0,-3,0),'head':(4,0,14),'hips.t':(-.05,0,-.14)})),(96,P(SIT,{'weapon.w':(.06,-.10,-.02),'head':(10,0,0)})),(112,P(SIT,{'weapon.w':(.10,-.10,-.02),'weapon.d':(.10,-.04,1),'head':(14,0,-16)})),(132,P(SIT,{'weapon.w':(.10,-.10,-.02),'weapon.d':(.10,-.04,1),'head':(30,0,0),'flame.s':(.5,)*3,'soul.s':(.8,)*3})),(148,P(SIT,{'weapon.w':(.10,-.10,-.02),'weapon.d':(.10,-.04,1),'flame.s':(.03,)*3,'soul.s':(.5,)*3})),(162,P(SIT,{'weapon.w':(.10,-.10,-.02),'weapon.d':(.10,-.04,1),'flame.s':(.03,)*3,'soul.s':(.02,)*3})),(170,P(SIT,{'weapon.w':(.10,-.10,-.02),'weapon.d':(.10,-.04,1),'flame.s':(.03,)*3,'soul.s':(.02,)*3}))),
 fn=lambda f:{f'tier{i+1}':(3*np.sin(f*.2-.5*i)*ss(150,60,f),3*np.cos(f*.17-.5*i)*ss(150,60,f),0) for i in range(NT)},hit=96,note='he sits down (3.2 s), looks once to the side, the lantern goes out (4.9 s), then the light in the hood. The bells go quiet')
