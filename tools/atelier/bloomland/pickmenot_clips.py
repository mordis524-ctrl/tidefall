# Clips of the Pick-Me-Not. 30 frames a second. 1 unit = 3.5 m. What the channels mean: the solver in pickmenot.py.
from bk import *
W2=2*PI;z3=(0,0,0);FN=('f','aL','aR','bL','bR')
REST=[(0,.72,1.98),(0,1.50,1.50),(0,1.98,.50),(0,2.70,.12),(0,3.70,.14)]
def ln5(*p): return {f'_c{i+1}':tuple(np.array(q)-np.array(REST[i])) for i,q in enumerate(p)}
def every(**k): return {f'{n}.{c}':v for c,v in k.items() for n in FN}
def P_(*ds,**k): o={}; [o.update(d) for d in ds]; o.update(k); return o
HALF=(1.86,.74,0);SHUT=(2.12,.12,0);WIDE=(.45,2.33,0);CUPD=(1.50,1.30,0);FLARE=(1.05,1.85,0)
def keysof(*rows):
    ch=set(k for _,d in rows for k in d);dl=lambda k:HALF if k.endswith('.o') else (1,)*3 if k.endswith('.s') else z3
    return {k:[(f,d.get(k,dl(k))) for f,d in rows] for k in ch}
STEM_UP=ln5((.12,.10,1.20),(-.10,.03,.62),(0,0,0),(0,0,-1.1),(0,0,-2.4))
STAND=P_({'cup.t':(0,-.06,.88),'cup':(-134,0,0)},STEM_UP,every(m=(1,0,0),o=HALF,c=(26,0,0)))
TALLP=STAND
def sway(f,n=180):
    w=W2*f/n;return {'cup.t':(.035*np.sin(w),.02*np.sin(2*w+1),0),'cup':(1.5*np.sin(w),2.*np.sin(w+.6),0),'_c1':(.030*np.sin(w-.5),0,0),'_c2':(.012*np.sin(w-1),0,0),'f.o':(0,.03*np.sin(w),0),'a*.o':(0,.03*np.sin(w+1),0),'b*.o':(0,.03*np.sin(w+2),0)}
clip('asleep',180,keysof((0,STAND)),fn=sway,loop=True,note='a black flower on a bare hill. It only stands there')
GR=every(m=(0,0,0))
LAG={'_lag':(1,0,0)}
def tipat(k,x,y,z=0.):   # .g shift that brings a tip to a place on the ground
    a=np.radians(dict(f=0.,aL=66.,aR=-66.,bL=136.,bR=-136.)[k]);r=dict(f=1.62,aL=1.58,aR=1.58,bL=1.42,bR=1.42)[k];return (x-np.sin(a)*r,y+np.cos(a)*r,z)
BOW={'cup.t':(0,-1.20,.42),'cup':(-34,0,0)};BL=ln5((.05,-.30,1.95),(0,-.02,1.0),(0,0,0),(0,0,-1.1),(0,0,-2.4))
off=lambda y:{k+'.g':(0,y,0) for k in FN}
RIP=ln5((0,-.05,2.15),(0,.75,1.75),(0,1.25,.95),(.1,1.70,.55),(.2,2.5,.70))
clip('wake',150,keysof((0,STAND),(16,P_(STAND,every(o=SHUT,c=(0,0,0)))),(34,P_(STAND,{'cup.t':(0,-.10,.80),'cup':(-120,0,0)},every(o=CUPD,c=(0,0,0)))),(52,P_({'cup.t':(0,-.75,.95),'cup':(-70,0,0)},ln5((.05,.02,1.75),(0,.02,.85),(0,0,0),(0,0,-1.1),(0,0,-2.4)),every(o=FLARE,m=(1,0,0)))),
 (66,P_(BOW,BL,off(-1.20),every(m=(.75,0,0),o=FLARE),{'f.m':(0,0,0)})),(76,P_(BOW,BL,off(-1.20),every(m=(0,0,0),o=FLARE),{'b*.m':(.6,0,0)})),(86,P_(BOW,BL,off(-1.20),{'cup.t':(0,-1.20,.10),'cup':(-20,0,0)})),(98,P_(BL,off(-1.20),{'cup.t':(0,-1.25,.34),'cup':(-24,0,0)})),(104,P_(RIP,off(-1.20),{'cup.t':(0,-1.30,.05),'cup':(6,0,0)})),(112,P_(off(-1.20),ln5((0,-.35,2.2),(0,.55,2.0),(0,1.25,1.25),(0,1.95,.70),(0,2.8,.75)),{'cup.t':(0,-1.1,.10)})),
 (124,P_({'cup.t':(0,-.62,.02),'f.g':(0,-.3,.0),'a*.g':(0,-.8,.25),'b*.g':(0,-.9,0)},ln5((0,.10,2.05),(0,.95,1.55),(0,1.50,.55),(0,2.2,.12),(0,3.2,.12)))),(138,P_({'cup.t':(0,-.12,.0),'f.g':(0,0,0),'a*.g':(0,0,0),'b*.g':(0,-.2,.2)})),(150,{})),hit=104,note='opens, bends down, sets its tips on the ground one after another, and tears its root out (3.47 s)')
def idle(f):
    w=W2*f/108;tap=lambda a,b:.16*bump(f,a,b);return {'cup.t':(.04*np.sin(w),0,.03*np.sin(2*w)),'cup':(2.5*np.sin(2*w-.5),2*np.sin(w),4*np.sin(w-.4)),'f.g':(0,0,tap(10,18)),'aL.g':(0,0,tap(14,22)),'aR.g':(0,0,tap(6,14)),'_c1':(.05*np.sin(w-.6),0,.02*np.sin(2*w)),'_c2':(.12*np.sin(w-1.),0,0),'_c3':(.16*np.sin(w-1.5),0,0),'_c4':(.22*np.sin(w-2.),0,.03),'_c5':(.38*np.sin(w-2.6),0,.12+.10*np.sin(2*w))}
clip('idle',108,fn=idle,loop=True,note='waits, drumming its fingers')
def walk(f):
    n=48;w=W2*f/n;o={'cup.t':(.05*np.sin(w),0,.05*np.sin(2*w)),'cup':(3*np.sin(2*w),3*np.sin(w),4*np.cos(w)),'_c1':(.06*np.sin(w-.6),0,.05*np.sin(2*w-1)),'_c2':(.12*np.sin(w-1.),0,.05*np.sin(2*w-1.5)),'_c3':(.14*np.sin(w-1.6),0,.03*np.sin(2*w-2)),'_c4':(.16*np.sin(w-2.2),0,.02),'_c5':(.24*np.sin(w-2.8),0,.02)}
    for k,p in zip(('f','aL','bR','aR','bL'),(0,.2,.4,.6,.8)):
        a=(f/n+p)%1;st=.70;L=.62
        if a<st: y=-L/2+L*a/st;z=0;c=0
        else: u=(a-st)/(1-st);y=L/2-L*u*u*(3-2*u);z=.42*np.sin(PI*u)**.8;c=34*np.sin(PI*u)
        o[k+'.g']=(0,y,z);o[k+'.c']=(c,0,0)
    return o
clip('walk',48,fn=walk,loop=True,note='walks on five fingers, one at a time, and drags its root. Covers 2 m a second')
H=(33,44,55)
def drum(order):
    rows=[(0,{}),(12,{'cup.t':(0,.18,.10),'cup':(-10,0,0)}),(26,P_({'cup.t':(0,.30,.36),'cup':(-30,0,0),'f.g':(0,.1,1.9),'a*.g':(.0,-.1,1.8),'f.c':(-30,0,0),'a*.c':(-30,0,0),'b*.g':(.1,.1,0)}))]
    st=dict(rows[-1][1])
    for i,(k,h) in enumerate(zip(order,H)):
        up=dict(st);up[k+'.g']=tuple(np.array(st.get(k+'.g',st.get('a*.g',z3)))*np.array([1,1,1.06]));rows.append((h-5,up));st=dict(up);st[k+'.g']=(0,-.55,-.0) if k=='f' else ((.25 if k=='aL' else -.25),-.42,0);st[k+'.c']=(0,0,0);st['cup.t']=(0,.30-.22*(i+1),.36-.12*(i+1));st['cup']=(-30+12*(i+1),0,0);rows.append((h,dict(st)))
    rows=[(f,{q:v for k,v in d.items() for q,v in ([(k,v)] if '*' not in k else [(k.replace('*','L'),v),(k.replace('*','R'),(-v[0],v[1],v[2]) if k.endswith('.g') else v)]) if '*' not in k or k.replace('*',q.split('.')[0][-1]) not in d}) for f,d in rows]
    return keysof(*rows,(66,{k:v for k,v in rows[-1][1].items()}),(86,{}))
clip('drum',86,drum(('aL','f','aR')),hit=H[0],note='three fingers up, then down one after another: 1.1, 1.47, 1.83 s');clip('drum2',86,drum(('aR','f','aL')),hit=H[0],note='the same from the other side')
OP={'cup.t':(0,0,.62),'cup':(28,0,0),**{k+'.g':(0,0,0) for k in ()}}
def spread(r,z): 
    o={}
    for k,a in dict(f=0.,aL=66.,aR=-66.,bL=136.,bR=-136.).items(): R=dict(f=1.62,aL=1.58,aR=1.58,bL=1.42,bR=1.42)[k];d=r-R;o[k+'.g']=(np.sin(np.radians(a))*d,-np.cos(np.radians(a))*d,z)
    return o
cv=lambda c:{k+'.c':(c,0,0) for k in FN}
SR=ln5((0,.55,2.75),(0,1.35,2.3),(0,1.95,1.05),(0,2.6,.30),(0,3.5,.2))
clip('grab',112,keysof((0,{}),(14,P_(spread(1.45,0),{'cup.t':(0,0,-.14)})),(26,P_(spread(1.95,1.35),cv(-20),SR,{'cup.t':(0,0,.80),'cup':(28,0,0)})),(43,P_(spread(2.05,1.55),cv(-26),SR,{'cup.t':(0,0,.92),'cup':(30,0,0)})),(48,P_(spread(.30,0),cv(8),SR,{'cup.t':(0,0,.52),'cup':(30,0,0)})),(52,P_(spread(.34,0),cv(14),SR,{'cup.t':(0,0,.60),'cup':(30,0,0)})),(80,P_(spread(.30,0),cv(14),SR,{'cup.t':(0,0,.56),'cup':(30,0,0)})),(94,P_(spread(1.5,.25),{'cup.t':(0,0,.15)})),(112,{})),
 fn=lambda f:{'cup.t':(.03*np.sin(f*2.1)*bump(f,48,82),0,0),'cup':(0,0,5*np.sin(f*1.3)*bump(f,48,82))},hit=48,note='rises over you with every petal spread, and shuts them at 1.6 s')
TAILOUT=ln5((0,.80,1.70),(0,1.75,1.05),(0,2.45,.38),(0,3.2,.24),(0,4.0,.26))
clip('whip',84,keysof((0,{}),(16,P_(TAILOUT,{'root':(0,0,-34),'cup.t':(0,0,-.18)})),(30,P_(TAILOUT,{'root':(0,0,-46),'cup.t':(0,0,-.24)})),(50,P_(TAILOUT,{'root':(0,0,330),'cup.t':(0,0,-.10),'a*.g':(.15,0,.10)})),(60,P_(TAILOUT,{'root':(0,0,372),'cup.t':(0,0,-.12)})),(84,{'root':(0,0,360)})),fn=lambda f:{k+'.g':(0,0,.22*abs(np.sin((f-30)*.62+i))*(30<f<52)) for i,k in enumerate(FN)},hit=36,note='spins once round, the root stretched out behind it, from 1.0 to 1.7 s')
UPT=ln5((0,1.05,2.35),(0,1.75,2.55),(0,1.30,3.45),(0,.20,3.75),(0,-.70,3.20))
DN=ln5((0,.75,2.55),(0,.70,3.05),(0,-.45,3.00),(0,-1.75,1.75),(0,-2.55,-.45))
clip('sting',100,keysof((0,{}),(18,P_(ln5((0,.95,2.2),(0,1.9,2.1),(0,2.3,2.7),(0,1.9,3.7),(0,1.2,4.3)),{'cup.t':(0,.05,-.16),'cup':(8,0,0)})),(32,P_(UPT,{'cup.t':(0,.20,-.22),'cup':(10,0,0)})),(37,P_(DN,{'cup.t':(0,-.05,-.30),'cup':(14,0,0)})),(70,P_(DN,{'cup.t':(0,-.03,-.28),'cup':(14,0,0)})),(80,P_(UPT,{'cup.t':(0,.05,0)})),(100,{})),fn=lambda f:{'_c3':(.03*np.sin(f*2.2)*bump(f,38,70),0,0),'_c4':(.03*np.sin(f*2.2+1)*bump(f,38,70),0,0)},hit=37,note='the root comes over the top like a scorpion and drives its thorn into the ground (1.23 s)')
clip('cough',78,keysof((0,{}),(16,P_({'cup.t':(0,.25,.05),'cup':(12,0,0)},cv(0))),(27,P_({'cup.t':(0,.22,.50),'cup':(-46,0,0),'f.g':(0,-.2,1.0),'f.c':(-40,0,0)})),(33,P_({'cup.t':(0,-.28,.30),'cup':(-62,0,0),'f.g':(0,-.3,1.5),'f.c':(-50,0,0)})),(54,P_({'cup.t':(0,-.20,.28),'cup':(-58,0,0),'f.g':(0,-.3,1.4),'f.c':(-46,0,0)})),(78,{})),fn=lambda f:{'cup':(4*np.sin(f*1.9)*bump(f,32,56),0,0)},hit=33,note='lifts a finger out of the way and coughs (1.1 s)')
clip('shriek',84,keysof((0,{}),(14,P_({'cup.t':(0,.10,-.35),'cup':(14,0,0)})),(24,P_({'cup.t':(0,.05,.78),'cup':(-70,0,0),'f.g':(0,-.1,2.3),'a*.g':(.2,-.2,2.0),'b*.g':(.15,.2,0),'f.c':(-40,0,0),'a*.c':(-40,0,0)},ln5((0,.75,2.55),(0,1.45,1.95),(0,1.95,.75),(0,2.7,.8),(0,3.6,1.6)))),(60,P_({'cup.t':(0,.05,.72),'cup':(-68,0,0),'f.g':(0,-.1,2.2),'a*.g':(.2,-.2,1.9),'b*.g':(.15,.2,0),'f.c':(-40,0,0),'a*.c':(-40,0,0)},ln5((0,.75,2.55),(0,1.45,1.95),(0,1.95,.75),(0,2.7,.8),(0,3.6,1.6)))),(84,{})),fn=lambda f:{'cup':(3*np.sin(f*2.2)*(24<f<60),0,3*np.sin(f*1.7)*(24<f<60)),'f.o':z3},hit=24,note='rears up on two fingers and shows the light')
OPENUP=P_({'cup.t':(0,-.12,.90),'cup':(-96,0,0)},ln5((.06,.42,1.62),(-.05,.22,.78),(0,0,0),(0,0,-1.1),(0,0,-2.4)),every(m=(1,0,0),o=WIDE,c=(-14,0,0)))
DIVE=ln5((0,.75,2.2),(0,1.05,2.6),(0,.45,2.3),(0,.05,1.1),(0,0,-.35))
clip('bloom',114,keysof((0,{}),(16,P_(ln5((0,.8,2.3),(0,1.6,2.6),(0,1.2,3.4),(0,.5,3.2),(0,.2,2.3)),{'cup.t':(0,-.3,-.1),'a*.g':(0,-.2,0),'f.g':(0,-.2,0)})),(24,P_(DIVE,off(-.35),{'cup.t':(0,-.45,-.15)})),(48,P_(STEM_UP,{'cup.t':(0,-.30,.60),'cup':(-60,0,0)},every(m=(1,0,0),o=CUPD))),(72,P_(STAND,every(o=SHUT,c=(0,0,0)))),(84,P_(STAND,every(o=(2.0,.2,0),c=(0,0,0)))),(94,OPENUP),(114,OPENUP)),hit=92,note='plants its root, stands up, shuts, and blooms wide open (3.07 s)')
def bl(f): w=W2*f/90;return {'cup.t':(.05*np.sin(w),0,.02*np.sin(2*w)),'cup':(3*np.sin(w),3*np.cos(w),0),'f.o':(.06*np.sin(w),0,0),'a*.o':(.06*np.sin(w+1),0,0),'b*.o':(.06*np.sin(w+2),0,0),'_c1':(.03*np.sin(w-.6),0,0)}
clip('bloomed',90,keysof((0,OPENUP)),fn=bl,loop=True,note='wide open: the weak spot')
clip('fold',84,keysof((0,OPENUP),(14,P_({'cup.t':(0,-.75,.80),'cup':(-60,0,0)},ln5((.05,.02,1.75),(0,.02,.85),(0,0,0),(0,0,-1.1),(0,0,-2.4)),every(o=FLARE,m=(1,0,0)))),(28,P_({'cup.t':(0,-1.0,.20),'cup':(-20,0,0)},ln5((.05,-.15,1.95),(0,.0,1.0),(0,0,0),(0,0,-1.1),(0,0,-2.4)),off(-1.0),GR)),(42,P_({'cup.t':(0,-1.05,.06),'cup':(4,0,0)},RIP,off(-1.0))),(58,P_({'cup.t':(0,-.5,.02),'f.g':(0,-.2,.2),'a*.g':(0,-.7,0),'b*.g':(0,-.6,.2)},ln5((0,.10,2.05),(0,.95,1.55),(0,1.50,.55),(0,2.2,.12),(0,3.2,.12)))),(84,{})),hit=40,note='comes down again and pulls the root out')
DEADL=ln5((.2,.70,.95),(.55,1.35,.35),(.35,1.95,.24),(-.2,2.5,.12),(-.1,3.3,.12))
clip('death',150,keysof((0,{}),(16,P_({'cup.t':(0,.1,.55),'cup':(-50,0,0),'f.g':(0,-.1,1.2),'aR.g':(-.2,-.1,1.4)})),(40,P_({'cup.t':(.1,.05,.30),'cup':(-30,12,0),'aR.g':(-.1,.1,.4)})),(58,P_({'cup.t':(-.12,0,-.10),'cup':(-10,-16,0)})),(74,P_(spread(2.0,0),{'cup.t':(.05,-.05,-.72),'cup':(-34,10,0)},DEADL)),(80,P_(spread(1.98,0),{'cup.t':(.05,-.05,-.64),'cup':(-32,9,0)},DEADL)),(96,P_(spread(1.9,0),{'cup.t':(.05,-.05,-.74),'cup':(-34,10,0)},DEADL)),(124,P_(spread(1.25,0),cv(50),{'cup.t':(.05,-.05,-.80),'cup':(-30,10,0)},DEADL)),(150,P_(spread(1.15,0),cv(58),{'cup.t':(.05,-.05,-.82),'cup':(-28,10,0)},DEADL))),hit=74,note='its fingers give way one by one, it goes down (2.47 s) and curls up like a dead spider')
