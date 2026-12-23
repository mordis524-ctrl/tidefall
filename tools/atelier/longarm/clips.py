# How the Long Arm moves. 30 frames a second, metres. The chain, the fist, the cloak, the heart and the short chains are not in here: the game moves those (js/boss/longArm/body.js).
# Turns are degrees: chest/head +x = forward, +y = toward his left, +z = turns to his left. upR +x = the arm goes back and up over the top (180 = straight up, 270 = forward), +y = out to the side.
from bk import *
W2=2*PI;S_=np.sin
def keysof(*rows):
    ch=set(k for _,d in rows for k in d);one=lambda k:(1,) if k.endswith('.s') else (0,0,0);return {k:[(f,d.get(k,one(k))) for f,d in rows] for k in ch}
def P(*a):
    o={}
    for x in a: o.update(x)
    return o
def add2(o,b):
    o=dict(o)
    for k,v in b.items(): o[k]=tuple(np.array(o.get(k,(0,0,0)),float)+v)
    return o
def breath(f,n,k=1.): w=W2*f/n;return {'chest':(1.3*k*S_(w),0,0),'pauldron':(0,-1.5*k*S_(w-.3),0),'pauldron.t':(0,0,.035*k*S_(w-.2)),'capL':(0,1.8*k*S_(w-.3),0),'capL.t':(0,0,.025*k*S_(w-.2)),'neck':(-.8*k*S_(w-.5),0,0),'upR':(.8*k*S_(w-.6),1.*k*S_(w-.4),0),'handL.w':(0,0,.03*k*S_(w-.5))}
def claw(a,b=None): b=a if b is None else b;return {'fingL1':(0,0,0),**CL(a,b)}
def CL(a,b): return {'fingL2':(a,0,0),'fingL3':(b,0,0),'thumbL':(a*.4,0,0)}
def idle(f):
    w=W2*f/180;o=add2(breath(f,90),{'hips.t':(.05*S_(w),0,-.02+.015*S_(2*w)),'chest':(0,-1.6*S_(w),1.2*S_(w-.5)),'head':(1.5*S_(w-1),2.5*S_(w-.8),5.*keyed([(0,0),(60,0),(76,1),(120,1),(140,-.4),(180,0)])(f)[0])})
    t=keyed([(0,0),(70,0),(84,1),(96,.1),(108,.9),(124,0),(180,0)])(f)[0];return add2(o,{'fingL1':(-10*t,0,0),'fingL2':(-24*t,0,0),'fingL3':(-20*t,0,0),'thumbL':(-14*t,0,0)})
clip('idle',180,fn=idle,loop=True,note='breathes through the shoulders, counts on his fingers')
BOW=P({'chest':(13,0,0),'neck':(10,0,0),'head':(26,0,0),'hips.t':(0,0,-.10),'handL.w':(-.10,-.15,-.16),'upR':(-6,-4,0),'pauldron':(4,0,0)})
clip('asleep',180,fn=lambda f:add2(BOW,breath(f,180,.35)),loop=True,note='stands bowed, dark')
clip('wake',96,keysof((0,BOW),(24,BOW),(44,P(BOW,{'chest':(16,0,0),'pauldron.t':(0,0,-.05)})),(60,P({'chest':(-7,0,0),'neck':(-6,0,0),'head':(-14,0,0),'pauldron.t':(0,0,.14),'capL.t':(0,0,.12),'handL.w':(.22,.10,.24),'upR':(10,14,0),'fingL2':(28,0,0),'fingL3':(20,0,0),'hips.t':(0,.05,.03)})),(74,P({'chest':(-4,0,0),'head':(4,0,-8),'pauldron.t':(0,0,.08),'capL.t':(0,0,.07),'handL.w':(.18,.02,.18),'upR':(6,8,0),'fingL2':(22,0,0),'fingL3':(16,0,0)})),(96,{})),
 fn=lambda f:{'head':(0,0,3.5*S_(f*2.1)*bump(f,56,80)),'chest':(0,1.2*S_(f*1.7)*bump(f,56,80),0)},hit=56,note='the slit opens. He looks at you')
NW=66;ST=.62;SW=1.40
def walk(f):
    w=W2*f/NW;o={}
    for k,ph,sw,lift in(('L',0,1.,.30),('R',.5,.92,.20)):      # the right leg does less: it has more to pull
        a=(f/NW+ph)%1
        if a<ST: y=(-SW/2+SW*a/ST)*sw;z=0;r=0
        else: u=(a-ST)/(1-ST);y=(SW/2-SW*ss(0,1,u))*sw;z=lift*np.sin(PI*u)**.8;r=30*np.sin(PI*min(u*1.4,1))*(1-1.25*u)
        o['foot'+k+'.w']=(0,y,z);o['foot'+k]=(r,0,0)
    o['hips.t']=(.09*S_(w+.3),-.04,-.11+.055*np.cos(2*w+.5));o['hips']=(3,3*S_(w),6*np.cos(w));o['spine']=(3,-2*S_(w),-3*np.cos(w));o['chest']=(8+2.5*np.cos(2*w+.9),4-3*S_(w-.2),-7*np.cos(w-.3))
    o['neck']=(-3-1.2*np.cos(2*w+.5),0,2*np.cos(w));o['head']=(-3-2*np.cos(2*w+.3),-2,3.5*np.cos(w-.2));o['pauldron.t']=(0,0,.05*np.cos(2*w+.2));o['pauldron']=(0,3*S_(w-.5),0);o['capL.t']=(0,0,.04*np.cos(2*w+.2))
    o['upR']=(16+7*np.cos(w-.4),6,0);o['handL.w']=(-.05,-.10-.42*np.cos(w),.05+.05*np.cos(2*w));o['handL']=(10*np.cos(w),0,0);o['fingL1']=(6*np.cos(w-.7),0,0);return o
clip('walk',NW,fn=walk,loop=True,note=f'slow, the right side drags. Covers {SW/ST/(NW/30):.2f} m a second')
FWD=lambda s,x,y=0,z=0:{('foot'+s+'.w'):(x,y,z)}
Q0=P({'hips.t':(.04,.22,-.14),'hips':(-4,0,-10),'spine':(-6,0,-6),'chest':(-15,4,-20),'neck':(4,0,8),'head':(10,0,18),'upR':(96,20,0),'pauldron':(26,0,0),'pauldron.t':(0,.06,.08),'handL.w':(.10,-.62,.72),'handL':(-50,0,0),'fingL2':(24,0,0),'fingL3':(14,0,0),'footL.w':(.06,-.30,0)})
Q1=P(Q0,{'hips.t':(.04,.30,-.18),'chest':(-19,5,-26),'upR':(122,18,0),'head':(14,0,24),'handL.w':(.12,-.72,.84)})
Q2=P({'hips.t':(-.06,-.24,-.46),'hips':(12,0,10),'spine':(14,0,6),'chest':(30,-4,20),'neck':(-8,0,-6),'head':(-20,0,-12),'upR':(272,6,0),'pauldron':(-22,0,0),'pauldron.t':(0,-.08,-.02),'handL.w':(.22,.55,.10),'handL':(35,0,0),'footL.w':(.06,-.30,0),'footR.w':(0,.10,0),'footR':(14,0,0)})
clip('overdue',62,keysof((0,{}),(16,Q0),(33,Q1),(37,P(Q1,{'upR':(176,10,0),'chest':(-4,3,-6),'hips.t':(0,.08,-.16)})),(41,Q2),(45,P(Q2,{'hips.t':(-.06,-.26,-.54),'chest':(34,-4,22)})),(54,P(Q2,{'hips.t':(-.06,-.22,-.42)})),(62,P(Q2,{'hips.t':(-.06,-.22,-.42)}))),
 fn=lambda f:{'upR':(1.5*S_(f*2.3)*bump(f,18,38),0,0),'chest':(.6*S_(f*2.6)*bump(f,18,38),0,0)},hit=41,note='leans back against the tight chain (1.1 s), then everything he has comes over the top')
S0=P(Q2,{'hips.t':(-.06,-.22,-.42)})
clip('stuck',48,fn=lambda f:add2(S0,(lambda t:{'hips.t':(.03*t,.16*t,.04*t),'chest':(-12*t,3*t,-8*t),'upR':(8*t,0,0),'head':(6*t,0,3*t),'handL.w':(0,-.2*t,.15*t),'pauldron.t':(0,.05*t,.05*t)})(max(0,S_(W2*f/48))**1.5)),loop=True,note='pulls at a fist that will not come out: hit it')
clip('wrench',34,keysof((0,S0),(8,P(S0,{'hips.t':(-.06,-.28,-.56)})),(18,P({'hips.t':(.05,.20,-.05),'chest':(-14,4,-14),'upR':(318,12,0),'head':(6,0,10),'handL.w':(.15,-.1,.3),'footL.w':(.06,-.30,0)})),(34,{'upR':(360,0,0)})),hit=14,note='out it comes')
# around the house: the arm goes up and round. The game turns the fist, so the body only leans against it: phase 0 when the fist is in front of him, first round from frame 30, one round is 33 frames, the next 27
PL_=P({'hips.t':(0,.04,-.30),'footL.w':(.18,-.10,0),'footR.w':(-.16,.10,0),'handL.w':(.20,.10,.35),'fingL2':(20,0,0),'fingL3':(12,0,0)})
def hs(f): return W2*(f-30)/33 if f<63 else W2*(1+(f-63)/27)
clip('house',112,keysof((0,{}),(10,P(PL_,{'chest':(10,0,-22),'upR':(20,30,0),'hips.t':(0,.04,-.36)})),(26,P(PL_,{'chest':(-3,6,-10),'upR':(-150,20,0),'head':(4,0,6)})),(90,P(PL_,{'chest':(-3,6,0),'upR':(-150,20,0),'head':(4,0,0)})),(98,P(PL_,{'chest':(12,0,10),'upR':(-60,20,0)})),(112,{})),
 fn=lambda f:(lambda k,a:{'chest':(-15*k*np.cos(a),13*k*S_(a),10*k*S_(a+.6)),'upR':(30*k*np.cos(a),-38*k*S_(a),0),'hips.t':(.10*k*S_(a),.10*k*np.cos(a)*-1,0),'head':(8*k*np.cos(a),-8*k*S_(a),14*k*S_(a)),'pauldron':(0,10*k*S_(a),0)})(float(ss(22,34,f)*ss(94,84,f)),hs(np.clip(f,30,90))),hit=30,note='two rounds. The fist passes in front of him at frames 30, 63 and 90')
E0=P({'hips.t':(0,.16,-.18),'hips':(0,0,-14),'chest':(-6,3,-24),'head':(10,0,34),'neck':(2,0,8),'upR':(-62,-4,0),'pauldron':(-14,0,0),'handL.w':(.25,.30,.30),'handL':(20,0,0),'footL.w':(.05,-.35,0)})
E1=P({'hips.t':(-.02,-.26,-.30),'hips':(8,0,12),'chest':(18,-3,24),'head':(-12,0,-20),'neck':(-4,0,-4),'upR':(-92,2,0),'pauldron':(-24,0,0),'pauldron.t':(0,-.12,.02),'handL.w':(.20,.55,.25),'handL':(35,0,0),'footL.w':(.05,-.35,0),'footR.w':(0,.12,0)})
E2=P({'hips.t':(.10,.34,-.34),'hips':(-6,0,-20),'chest':(-20,8,-34),'head':(12,0,40),'upR':(18,14,0),'pauldron':(12,0,0),'handL.w':(.10,-.60,.45),'handL':(-40,0,0),'footL.w':(.05,-.35,0),'fingL2':(26,0,0),'fingL3':(20,0,0)})
clip('come',88,keysof((0,{}),(12,E0),(27,P(E0,{'hips.t':(0,.20,-.20)})),(32,E1),(48,P(E1,{'chest':(16,-3,20)})),(58,E2),(70,P(E2,{'hips.t':(.08,.26,-.26)})),(88,{})),hit=29,note='points at you (0.9 s), shoots, and hauls back from 1.6 s to 1.93 s')
R0=P({'hips.t':(0,-.10,-.34),'chest':(26,0,0),'spine':(6,0,0),'head':(22,0,0),'handL.w':(-.92,-.52,1.02),'handL':(-70,0,-40),'upR':(-34,-34,0),'pauldron':(-10,0,0),'fingL2':(-30,0,0),'fingL3':(-30,0,0)})
R1=P({'hips.t':(0,.18,-.22),'chest':(-24,0,0),'spine':(-6,0,0),'neck':(-8,0,0),'head':(-30,0,0),'handL.w':(.55,-.10,1.10),'handL':(-60,0,30),'upR':(-20,58,0),'pauldron.t':(0,0,.12),'pauldron':(0,14,0),'ribL':(0,0,68),'ribR':(0,0,-68),'fingL2':(28,0,0),'fingL3':(18,0,0),'footL.w':(.14,-.12,0),'footR.w':(-.10,.12,0)})
clip('paid',140,keysof((0,{}),(16,R0),(36,P(R0,{'hips.t':(0,-.10,-.40),'chest':(29,0,0),'ribL':(0,0,8),'ribR':(0,0,-8)})),(60,P(R1,{'ribL':(0,0,44),'ribR':(0,0,-44),'chest':(-14,0,0),'head':(-16,0,0)})),(75,R1),(132,P(R1,{'chest':(-26,0,0)})),(140,R1)),fn=lambda f:{'chest':(.8*S_(f*2.2)*ss(16,40,f),.8*S_(f*1.7)*ss(16,40,f),0),'head':(1.2*S_(f*2.7)*ss(30,60,f),0,1.5*S_(f*1.9)*ss(30,60,f))},hit=75,note='pulls his own ribs open (2.5 s). Four waves, 0.6 s apart')
KN={'hips.t':(.02,-.05,-1.02),'footR.w':(0,.62,-.02),'footR':(52,0,0),'footL.w':(.05,-.42,0)}
H0=P(KN,{'hips':(-6,0,0),'chest':(-14,-5,0),'spine':(-12,-3,0),'neck':(-4,16,0),'head':(4,30,34),'upR':(26,22,0),'handL.w':(.30,.72,-.62),'handL':(10,0,0),'ribL':(0,0,84),'ribR':(0,0,-84),'pauldron.t':(0,0,-.10),'capL.t':(0,0,-.05)})
clip('slump',36,keysof((0,R1),(12,P(H0,{'hips.t':(.02,-.05,-1.12),'chest':(14,2,0),'spine':(6,0,0)})),(24,H0),(36,H0)),hit=12,note='burnt out: down on one knee, the heart hangs open')
clip('hang',90,fn=lambda f:add2(H0,{**breath(f,45,2.2),'head':(5*S_(W2*f/45),0,5*S_(W2*f/90)),'ribL':(0,0,4*S_(W2*f/45)),'ribR':(0,0,-4*S_(W2*f/45))}),loop=True,note='the opening: everything counts double')
clip('shut',40,keysof((0,H0),(12,P(H0,{'chest':(18,0,0),'spine':(6,0,0),'head':(10,6,8)})),(24,P({'hips.t':(0,.05,-.10),'chest':(-10,0,0),'head':(-8,0,0),'ribL':(0,0,0),'ribR':(0,0,0),'handL.w':(-.6,-.35,.8)})),(40,{})),hit=22,note='stands up and slams the cage shut')
T0=P({'hips.t':(.10,.06,-.10),'hips':(0,4,0),'chest':(12,8,-16),'head':(20,0,-22),'upR':(-30,20,0),'handL.w':(-1.05,-.75,.55),'handL':(-40,0,-50),'fingL2':(-34,0,0),'fingL3':(-30,0,0)})
T1=P(T0,{'chest':(-14,12,6),'hips.t':(.12,.16,-.06),'upR':(-70,34,0),'handL.w':(-.55,-.30,1.25),'head':(4,0,-10)})
T2=P({'hips.t':(.20,.02,-.02),'hips':(0,8,0),'chest':(-8,12,-10),'head':(24,0,-20),'footR.w':(-.42,-.95,1.05),'footR':(-20,0,0),'upR':(-20,34,0),'handL.w':(.35,.05,.55)})
T3=P({'hips.t':(-.16,-.20,-.34),'hips':(6,-4,0),'chest':(26,-6,-8),'head':(12,0,-14),'footR.w':(-.42,-1.05,.42),'upR':(10,30,0),'handL.w':(.40,.45,.50)})
clip('tear',118,keysof((0,{}),(14,T0),(30,P(T0,{'chest':(16,8,-20)})),(40,T1),(56,P(T1,{'head':(-14,0,0)})),(68,T2),(76,T2),(81,T3),(96,P(T3,{'hips.t':(-.14,-.16,-.28)})),(118,{})),fn=lambda f:{'chest':(1.2*S_(f*2.4)*bump(f,14,42),0,1.*S_(f*2.)*bump(f,14,42))},hit=40,note='tears the fist off at 1.33 s and stamps on it at 2.7 s')
clip('stunned',72,fn=lambda f:(lambda w:add2(P({'chest':(14,0,0),'head':(16,0,0),'hips.t':(0,0,-.34),'handL.w':(.05,-.35,-.05),'footL.w':(.16,-.2,0)}),{'hips.t':(.12*S_(w),.05*np.cos(w),0),'chest':(4*np.cos(w),7*S_(w-.4),6*np.cos(w)),'head':(7*np.cos(w-.9),9*S_(w-1),0),'upR':(5*np.cos(w-.5),7*S_(w-.7),0),'handL.w':(.1*S_(w-.8),0,.08*np.cos(w))}))(W2*f/72),loop=True,note='his own chain hit him')
D1=P({'chest':(-10,-4,8),'head':(-22,0,10),'neck':(-6,0,0),'hips.t':(0,.10,-.05),'handL.w':(.15,-.55,.70),'fingL2':(26,0,0),'fingL3':(20,0,0),'ribL':(0,0,34),'ribR':(0,0,-30)})
D2=P({'hips.t':(.02,.0,-1.14),'footR.w':(0,.66,-.02),'footR':(54,0,0),'footL.w':(.05,.60,-.02),'footL':(54,0,0),'spine':(6,0,0),'chest':(16,0,0),'head':(18,0,0),'handL.w':(-.05,-.45,-.86),'handL':(20,0,0),'ribL':(0,0,40),'ribR':(0,0,-36),'upR':(-4,2,0),'pauldron.t':(0,0,-.10)})
D3=P(D2,{'chest':(34,4,-6),'spine':(12,0,0),'neck':(14,0,0),'head':(36,0,-14),'ribL':(0,0,0),'ribR':(0,0,0),'pauldron.t':(0,0,-.16),'capL.t':(0,0,-.08),'upR':(-26,0,0),'handL.w':(-.12,-.62,-.90)})
clip('death',190,keysof((0,{}),(10,D1),(46,P(D1,{'chest':(-6,-2,4),'head':(-12,0,4)})),(70,P(D2,{'hips.t':(.02,.0,-1.20),'chest':(22,0,0)})),(80,D2),(112,D2),(120,P(D2,{'ribL':(0,0,0),'ribR':(0,0,0),'chest':(18,0,0)})),(150,D3),(190,D3)),hit=70,note='the heart goes out first (0.3 s). He kneels at 2.33 s, the cage falls shut at 4 s, the head sinks')
