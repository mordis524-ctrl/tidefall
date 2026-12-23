"""The Monster Guild's door and the six guild signs.
monster_door: round, red, half under the tide line (water at y=1.3), an eye slot that opens (clip `peek`, 5 s), a ledge for a doorman at JSON `doorman`.
sign_*: hanging signs, one shared bracket, picture only. Origin = the point on the wall; the wall is behind (z<0). Clip `creak`. Run: guilds.py [names]"""
import sys,subprocess
S=['fighters','thieves','mages','dark','monsters','keepers'];ALL=['monster_door']+['sign_'+s for s in S]
which=sys.argv[1:]
if len(which)!=1:
    for w in which or ALL:
        if subprocess.run([sys.executable,__file__,w]).returncode:sys.exit(1)
    sys.exit()
import grand as g
from grand import *
which=which[0];D=math.radians;rng.seed(11)
circ=lambda r,n,cx=0,cy=0,a0=0:[(cx+r*cos(a0+tau*i/n),cy+r*sin(a0+tau*i/n)) for i in range(n)]
if which=='monster_door':
    CY=2.05;R=1.75;M=flat((0,0,0));F=lambda u,v,w=0:M(u,CY+v,w);WL=1.3
    wet=lambda y:(.62,.86,.82) if y<WL+.15 else 1.
    # the quay wall round it, stepped back in a ring
    n=26
    for i in range(n):
        a,b=tau*i/n,tau*(i+1)/n
        for j in range(3):
            def E(t,k):                                       # ring point: from the round frame out to a 6.4 x 4.8 slab
                c,s_=cos(t),sin(t);m=min(3.2/max(1e-3,abs(c)),(2.75 if s_>0 else CY+.6)/max(1e-3,abs(s_)));r=(R+.35)+(m-R-.35)*k/3;return (r*c,r*s_)
            q=[E(a,j),E(a,j+1),E(b,j+1),E(b,j)];add('stone',[F(*p) for p in q],[(p[0]/5,-p[1]/5) for p in q],wet(CY+q[0][1]))
    prism(M,rect(-3.25,CY+2.7,3.25,CY+3.05),-1.2,.35,'trim',.07);add('trim',[(-3.2,CY+3.02,0),(3.2,CY+3.02,0),(3.2,CY+3.02,-1.2),(-3.2,CY+3.02,-1.2)],None)
    for i in range(18):                                       # frame stones, fat and uneven like teeth
        a,b=tau*i/18,tau*(i+1)/18;th=.5+.13*(i%2)+(.16 if i==4 else 0);P=lambda r,t:(r*cos(t),r*sin(t));q=[P(R,a+.012),P(R+th,a+.012),P((R+th)*1.01,(a+b)/2),P(R+th,b-.012),P(R,b-.012)];prism(F,q,-.4,.34+.09*(i%2),'trim',.08,mul(tone(.05),wet(CY+(R+.3)*sin((a+b)/2))))
    # the door: red planks, brass rim, a big dish of rivets
    red=lambda y:(1.02,.13,.12) if y>WL else (.62,.12,.17)
    for i in range(9):
        x0,x1=-R+2*R*i/9,-R+2*R*(i+1)/9;m=6;ch=lambda x:sqrt(max(0,R*R-x*x))
        for y0,y1 in((-9,WL-CY),(WL-CY,9)):
            lo=lambda x:max(-ch(x),y0);hi=lambda x:min(ch(x),y1)
            if hi((x0+x1)/2)-lo((x0+x1)/2)<.02:continue
            q=[(x0+.012,lo(x0+.012)),(x1-.012,lo(x1-.012)),(x1-.012,hi(x1-.012)),(x0+.012,hi(x0+.012))]
            if q[2][1]-q[1][1]<.005:q.pop(2)
            if q[-1][1]-q[0][1]<.005:q.pop(-1)
            if len(q)>2:prism(F,q,-.3,.03+.02*(i%2),'trim',.02,mul(tone(.06),red(CY+(y0 if y0>-5 else y1-.1)+(.1 if y0>-5 else 0))))
    for i in range(26):a,b=tau*i/26,tau*(i+1)/26;P=lambda r,t:(r*cos(t),r*sin(t));prism(F,[P(R-.17,a),P(R+.01,a),P(R+.01,b),P(R-.17,b)],0,.12,'brass',.03,1. if sin(a)*R+CY>WL else (.55,.9,.72))
    for i in range(13):a=tau*(i+.5)/13;ball(tuple(F((R-.085)*cos(a),(R-.085)*sin(a),.12)),.055,'brass',6,3,1.15)
    for y,h in((.98,.2),(-.62,.2)):c=sqrt(R*R-(y+.1)**2)-.1;prism(F,rect(-c,y,c,y+h),.03,.13,'iron',.03,2.2);[ball(tuple(F(x*c*.8,y+h/2,.13)),.05,'brass',6,3) for x in(-1,-.5,.5,1)]
    # knockers at three heights, for three sizes of caller
    for x,y,r in((.62,.62,.13),(.72,-.05,.19),(-.72,-.3,.09)):
        lathe([(0,-.03),(.075,0),(0,.05)],'brass',7,tuple(F(x,y+r,.1)));t=np.linspace(0,tau,13);sweep([(*F(x+r*sin(a),y+r*cos(a),.12+.03*(1-cos(a))),.03) for a in t],'brass',5,1.1,caps=False)
    # the eye slot: iron frame, glow behind, two eyes, a sliding shutter
    SY=.42;prism(F,rect(-.6,SY-.2,.6,SY+.2),.05,.1,'iron',.02,.8);q=rect(-.52,SY-.13,.52,SY+.13);add('glow',[F(*p,.108) for p in q],[SEA(p[0]+.5,(p[1]-SY)/.26*.5+.35) for p in q])
    for a,b,c,d in((-.62,SY+.13,.62,SY+.23),(-.62,SY-.23,.62,SY-.13),(-.62,SY-.2,-.5,SY+.2),(.5,SY-.2,.62,SY+.2)):prism(F,rect(a,b,c,d),.05,.2,'iron',.025,2.3)
    node('eyes',tuple(F(0,SY,.11)))
    for x,r in((-.19,.125),(.17,.14)):
        ball(tuple(F(x,SY,.07)),r,'trim',9,6,1.35,(1,.92,.7));ball(tuple(F(x+.015,SY-.005,.07+r*.62)),r*.45,'iron',7,4,.7,(.75,1.1,.5));ball(tuple(F(x+.045,SY+.035,.07+r*.84)),.02,'trim',4,3,1.6)
    node('shutter',tuple(F(0,SY,.14)));prism(F,rect(-.52,SY-.135,.52,SY+.135),.13,.17,'iron',.02,2.6);ball(tuple(F(.38,SY,.19)),.04,'brass',6,4);node('lid',tuple(F(0,SY+.12,.12)))
    node()
    # a lintel lamp shaped by barnacles, and the sea having its way with everything
    lamp(bracket(tuple(F(0,2.55,.1)),(0,0,1),1.15),1.2,1.4,radius=6.5)
    def barn(x,y,w,r):
        p=F(x,y,w);n=6;d=V((x*.25,.15,1)).normalized();u=d.orthogonal().normalized();v=d.cross(u);A=[p+(u*cos(tau*i/n)+v*sin(tau*i/n))*r for i in range(n)];B=[p+d*r*1.05+(u*cos(tau*i/n)+v*sin(tau*i/n))*r*.52 for i in range(n)]
        for i in range(n):j=(i+1)%n;q=[A[i],A[j],B[j],B[i]];q=q if (q[1]-q[0]).cross(q[2]-q[1]).dot((q[0]+q[2])/2-p)>0 else q[::-1];add('trim',q,None,(1.12 if i%2 else .98))
        add('iron',B if (B[1]-B[0]).cross(B[2]-B[1]).dot(d)>0 else B[::-1],None,.8)
    for i in range(66):
        a=rng.uniform(pi*.92,tau*1.08) if i%4 else rng.uniform(0,tau);rr=R+rng.uniform(.03,1.1);barn(rr*cos(a),max(-1.95,rr*sin(a)),(.42 if rr<R+.55 else .02),rng.uniform(.05,.13))
    for i in range(20):barn(rng.uniform(-1.4,1.4),rng.uniform(-1.4,-.7),.05,rng.uniform(.035,.08)) if i%2 else None
    for i in range(24):a=rng.uniform(pi,tau);rr=rng.uniform(R+.2,R+1.3);card(F(rr*cos(a),max(-1.9,rr*sin(a)),.45 if rr<R+.6 else .15),(cos(a)*.4,.3,1),rng.uniform(.5,.9),1,(.5,.98,.85) if i%3 else (.95,.6,.75))
    # doorman's ledge, worn doormat, umbrella stand full of the wrong things
    prism(flat((2.35,1.55,.0)),rect(-.75,0,.75,.24),-.1,1.25,'trim',.06,1.02);prism(flat((2.35,1.05,.0)),[(-.2,0),(.2,0),(.45,.5),(-.45,.5)],-.05,.9,'trim',.05,wet(1.))
    prism(flat((0,.0,0)),rect(-1.5,0,1.5,.3),.0,1.4,'trim',.07,(.62,.86,.82));prism(flat((0,-.3,0)),rect(-2.0,0,2.0,.34),.0,2.0,'trim',.07,(.6,.84,.82))
    prism(flat((0,.3,1.2),0,-pi/2+.001),rect(-.7,-.1,.7,.55),0,.045,'rope',.01,.8)
    lathe([(.17,0),(.2,.1),(.19,.62),(.23,.66)],'brass',9,(-2.25,1.72,.55));prism(flat((-2.25,1.48,.0)),rect(-.45,0,.45,.24),-.1,.95,'trim',.06)
    sweep([(-2.3,1.8,.55,.03),(-2.42,2.75,.5,.03),(-2.5,2.85,.5,.03),(-2.58,2.75,.5,.03)],'wood',5);sweep([(-2.2,1.8,.55,.05),(-2.1,2.55,.6,.07),(-2.0,2.85,.75,.05),(-1.95,2.8,.95,.02)],'cloth',6,(.9,.6,1.1));box((-2.25,2.2,.62),(.07,.9,.07),'trim',.4,.01,1.,roll=.18)
    ears=0
    def peek(t):
        T=t*5;sm=lambda a,b:max(0,min(1,(T-a)/(b-a)));k=sm(.2,.55)-sm(4.2,4.55);k=k*k*(3-2*k);return (-.98*k*0,.0,0),k
    def shut(t):k=peek(t)[1];return (0,.27*k,.005)
    def look(t):
        T=t*5;return (0,(-.34*(1 if .9<T<1.7 else 0)+.36*(1 if 1.8<T<2.7 else 0)) if .9<T<2.7 else 0,0)
    def eyes(t):
        T=t*5;x=0
        if .9<T<=1.7:x=-.09
        elif 1.7<T<=2.6:x=.1
        b=.12 if any(abs(T-q)<.09 for q in(.85,2.75,2.98)) else 1.;return x,b
    clip=(5,{('shutter','translation'):shut,('eyes','translation'):lambda t:(eyes(t)[0],0,0),('eyes','scale'):lambda t:(1,eyes(t)[1],1)},16,False)
    LIGHTS.append([0,CY+SY,1.0,'#2fe8ad',2.4,1.]);LIGHTS.append([0,.9,1.8,'#2fe8ad',3.4,.7])
    deliver('monster_door',[[0,-.6,6.5,1.4]],[0,2.8],{'peek':clip},dict(water=WL,doorman=dict(at=[2.35,1.79,.65],face=[0,1])),ao=1.5,rays=24)
else:
    k=which[5:]
    # ---- shared bracket: an iron wave that carries a brass ring
    prism(flat((0,0,0)),[(-.14,-.42),(.14,-.42),(.17,.4),(0,.52),(-.17,.4)],0,.07,'iron',.02,2.2);[ball((0,y,.08),.035,'brass',6,3) for y in(-.32,.36)]
    sweep([(*p,.045) for p in curve([(0,.28,.05),(0,.36,.5),(0,.34,1.0),(0,.28,1.4),(0,.36,1.62),(0,.5,1.58),(0,.48,1.42)],3)],'iron',6,2.3)
    sweep([(*p,.035) for p in curve([(0,-.3,.05),(0,-.22,.45),(0,.02,.72),(0,.3,.86)],3)],'iron',5,2.3);sweep([(*p,.028) for p in curve([(0,-.05,.62),(0,-.16,.7),(0,-.12,.82),(0,-.02,.78)],3)],'iron',5,2.3)
    ball((0,.5,1.62),.06,'brass',7,4)
    # the disc turns to the camera side: it hangs along z, so give it a face each way; the street sees it from the south, so it is set at an angle
    node('sign',(0,.3,.86));C=V((0,-.62,.86));yaw=D(0);A=flat(tuple(C),yaw);RS=.66
    for u in(-.3,.3):sweep([(*A(u*.2,.92,0),.02),(*A(u,.56,0),.02)],'iron',4,2.3)
    N=24
    for i in range(N):a,b=tau*i/N,tau*(i+1)/N;P=lambda r,t:(r*cos(t),r*sin(t));prism(A,[P(RS-.07,a),P(RS+.04,a),P(RS+.04,b),P(RS-.07,b)],-.07,.07,'iron',.02,2.3,back=True)
    # glass behind the picture, lit from within, painted for each guild
    ci=['fighters','thieves','mages','monsters','dark','keepers'].index(k);f=lambda u,v:((ci%3+.5+.48*u)/3,(ci//3+.5-.48*v)/2)
    for w,s in((.012,1),(-.012,-1)):
        for i in range(N):a,b=tau*i/N,tau*(i+1)/N;q=[(0,0),(.6*cos(a),.6*sin(a)),(.6*cos(b),.6*sin(b))];add('signs',[A(*p,w) for p in (q if s>0 else q[::-1])],[f(p[0]/.6,p[1]/.6) for p in (q if s>0 else q[::-1])])
    LIGHTS.append([0,-.62,1.35,'#ffa23c',2.4 if k!='dark' else 1.3,.8])
    both=lambda poly,mat,t=1.,w=.02,h=.06,b=.015:(prism(A,poly,w,w+h,mat,b,t),prism(flat(tuple(C),pi),[(x,y) for x,y in poly],w,w+h,mat,b,t))
    def bothsweep(pts,mat,t=1.,n=5):                          # pts (u,v,w,r)
        for M,s in((A,1),(flat(tuple(C),pi),1)):sweep([(*M(u,v,w),r) for u,v,w,r in pts],mat,n,t)
    def bothball(u,v,w,r,mat,t=1.,sq=(1,1,1)):
        for M in(A,flat(tuple(C),pi)):ball(tuple(M(u,v,w)),r,mat,8,5,t,sq)
    if k=='fighters':                                         # a nine wound out of bandage
        pts=[(.17*cos(a)-.0,.16+.17*sin(a),.07,.075) for a in np.linspace(-.35,tau-.55,13)]+[(.19,.02,.09,.075),(.16,-.16,.08,.075),(.06,-.32,.08,.07),(-.1,-.41,.08,.06)];pts=[(*p,.078) for p in [q[:3] for q in curve([(a,b,c) for a,b,c,_ in pts],1)]]
        bothsweep(pts,'trim',1.35,7)
        for i in range(1,len(pts)-1,1):                       # wraps
            a,b=V(pts[i][:3]),V(pts[i+1][:3]);d=(b-a).normalized();o=V((-d.y,d.x,0))*.085;q=[(a.x+o.x*s+d.x*.03*s,a.y+o.y*s+d.y*.03*s,.145-.075*abs(s)**2+.012,.009) for s in(-1,-.4,.4,1)];bothsweep(q,'trim',.62,3)
        bothsweep([(-.1,-.41,.09,.03),(-.2,-.38,.1,.045),(-.27,-.45,.09,.05),(-.33,-.42,.08,.01)],'trim',1.3,5);bothsweep([(.2,.26,.15,.03),(.12,.33,.155,.03)],'cloth',1.1,4)
    if k=='thieves':                                          # a button with one hole
        n=18
        for M in(A,flat(tuple(C),pi)):
            for r0,r1,w,t in((.27,.36,.13,1.25),(.09,.27,.085,1.1)):
                for i in range(n):a,b=tau*i/n,tau*(i+1)/n;P=lambda r,t_:(r*cos(t_),r*sin(t_));prism(M,[P(r0,a),P(r1,a),P(r1,b),P(r0,b)],.02,w,'trim',.0 if r0<.2 else .025,(.95*t,.78*t,.86*t))
            sweep([(*M(.0,.0,.03),.02),(*M(.1,.12,.12),.02),(*M(.24,.34,.16),.018),(*M(.33,.4,.1),.016),(*M(.45,.28,.08),.014),(*M(.41,.13,.1),.004)],'cloth',5,1.2)
    if k=='mages':                                            # a school desk with one candle
        both([(-.38,.02),(.38,.06),(.38,.15),(-.38,.11)],'wood',1.25);both([(-.31,.02),(-.24,.02),(-.29,-.4),(-.37,-.4)],'wood',1.1);both([(.26,.05),(.33,.05),(.4,-.4),(.31,-.4)],'wood',1.1);both(rect(-.28,-.1,.29,.03),'wood',.9,.02,.04);both([(-.34,-.26),(.36,-.26),(.36,-.2),(-.34,-.2)],'wood',1.)
        both(rect(.06,.15,.17,.34),'trim',1.3,.03,.08);both([(.02,.14),(.21,.14),(.19,.18),(.04,.18)],'brass',1.1,.02,.1)
        for M in(A,flat(tuple(C),pi)):q=[(.115+x,.35+y) for x,y in((0,0),(.055,.07),(.04,.15),(0,.24),(-.045,.13),(-.05,.06))];add('glow',[M(*p,.1) for p in q],[GLASS(.5+(p[0]-.115)*3,.35+(p[1]-.35)*1.5) for p in q])
        both([(-.3,.115),(-.06,.127),(-.06,.17),(-.18,.15),(-.3,.16)],'trim',1.4,.03,.06);bothsweep([(-.2,.17,.1,.01),(-.12,.33,.12,.02),(-.05,.42,.12,.003)],'cloth',1.3,4)
    if k=='dark':                                             # a candle just gone out, one curl of smoke
        both([(-.1,-.38),(.1,-.38),(.1,-.0),(.05,.04),(-.03,.0),(-.1,.03)],'trim',1.35,.02,.1,.03);both([(.1,-.02),(.13,-.06),(.12,-.2),(.095,-.22)],'trim',1.4,.03,.09);both([(-.26,-.44),(.26,-.44),(.2,-.36),(-.2,-.36)],'brass',.9,.02,.13);bothsweep([(0,.02,.08,.014),(.01,.09,.08,.011)],'iron',1.2,4);bothball(.012,.095,.08,.02,'cloth',2.)
        s=[(.02,.13,.05,.012),(.08,.22,.06,.022),(.0,.32,.06,.028),(-.1,.36,.06,.028),(-.15,.29,.06,.025),(-.1,.23,.07,.02),(-.05,.27,.08,.012),(-.075,.305,.08,.004)];s=[tuple(p) for p in np.array([np.array(q) for q in s])];c_=curve([p[:3] for p in s],3);bothsweep([(*p,float(np.interp(i/(len(c_)-1),np.linspace(0,1,len(s)),[q[3] for q in s]))) for i,p in enumerate(c_)],'trim',(1.1,1.1,1.35),6)
    if k=='monsters':                                         # a claw holding a mug
        both(rect(-.05,-.2,.27,.2),'trim',(1.25,1.12,.95),.02,.14,.04);both(rect(-.07,.1,.29,.15),'brass',1.05,.03,.15,.01);both(rect(-.07,-.17,.29,-.12),'brass',1.05,.03,.15,.01);bothsweep([(.27,.11,.08,.03),(.4,.08,.08,.034),(.42,-.05,.08,.034),(.27,-.12,.08,.03)],'trim',1.2,5)
        for x,y,r in((.0,.22,.07),(.1,.26,.085),(.21,.22,.07),(.26,.25,.045)):bothball(x,y,.09,r,'trim',1.6)
        cl=(1.35,.42,.36);bothsweep([(-.62,-.42,.06,.09),(-.47,-.36,.09,.12),(-.33,-.2,.1,.15)],'cloth',1.25,7);bothball(-.29,-.13,.1,.17,'cloth',1.3,(1.1,1,.75))
        c1=curve([(-.32,-.05,.13),(-.3,.16,.17),(-.13,.24,.22),(.04,.1,.24)],3);bothsweep([(*p,.115*(1-i/(len(c1)-1))**.7+.006) for i,p in enumerate(c1)],'cloth',1.35,6);c2=curve([(-.24,-.2,.14),(-.1,-.33,.2),(.1,-.3,.23),(.2,-.16,.23)],3);bothsweep([(*p,.09*(1-i/(len(c2)-1))**.7+.005) for i,p in enumerate(c2)],'cloth',1.3,6)
        for i,(x,y) in enumerate(((-.12,.17),(-.05,.12),(.0,-.24),(.07,-.21))):bothball(x,y,.22,.022,'trim',1.4)
    if k=='keepers':                                          # a cup with a crack you can see, mended in gold
        cup=[(-.3,.22),(-.27,-.02),(-.17,-.22),(-.08,-.28),(.08,-.28),(.17,-.22),(.27,-.02),(.3,.22)];both(cup[::1],'trim',(1.0,1.2,1.25),.02,.13,.045);both([(-.32,.2),(.32,.2),(.31,.27),(-.31,.27)],'trim',(1.2,1.35,1.35),.02,.16,.02);both([(-.32,-.38),(.32,-.38),(.24,-.29),(-.24,-.29)],'trim',(1.0,1.2,1.25),.02,.15,.02);bothsweep([(.28,.15,.08,.035),(.42,.15,.08,.04),(.44,-.0,.08,.04),(.26,-.09,.08,.035)],'trim',(1.0,1.2,1.25),6)
        bothsweep([(-.1,.26,.17,.022),(-.03,.13,.165,.026),(-.12,.04,.165,.024),(.0,-.07,.165,.026),(-.05,-.17,.165,.022),(.02,-.27,.15,.016)],'brass',1.4,5);bothsweep([(-.03,.13,.165,.02),(.08,.1,.165,.016),(.14,.14,.165,.006)],'brass',1.4,4)
    node()
    deliver(which,[],[0,2],{'creak':(4,{('sign','rotation'):lambda t:(.1*sin(tau*t),0,.0)},8,True)},dict(mount='wall',hang=[0,-.62,.86]),ao=.7,rays=20,ground=False,max_lights=1)
