"""The palace face of Bell Court: 40 m wide, 17 high, in four pieces that share one origin (put them all at the same spot).
palace_center, palace_west, palace_east, palace_steps. The rose window turns, very slowly, like a clock with no numbers.
The court floor is y=0, the terrace in front of the doors y=1.8 (terrace z 0..3, steps z 3..8.4). Run: palace.py [center west east steps]"""
import sys,subprocess
from pathlib import Path
which=sys.argv[1:]
if len(which)!=1:
    for w in which or ['center','west','east','steps']:
        r=subprocess.run([sys.executable,__file__,w])
        if r.returncode:sys.exit(1)
    sys.exit()
import grand as g
from grand import *
which=which[0];D=math.radians;TY=1.8;rng.seed(len(which)*7+1)
F=flat((0,0,0))
def terrace(u0,u1,rail=True):
    M=flat((0,0,3));grid(M,u0,0,u1,TY-.2,'stone',1.4);prism(M,rect(u0,TY-.22,u1,TY),-.5,.14,'trim',.06,tint=1.)
    for i in range(round((u1-u0)/1.5)):                      # floor slabs
        a=u0+(u1-u0)*i/round((u1-u0)/1.5);b=u0+(u1-u0)*(i+1)/round((u1-u0)/1.5)
        for j in range(3):
            z0,z1=j*.95+.0,(j+1)*.95;c=tone(.07);add('trim',[(a+.02,TY,z1-.02),(b-.02,TY,z1-.02),(b-.02,TY,z0+.02),(a+.02,TY,z0+.02)],None,mul(c,.96))
    add('stone',[(u0,TY-.16,3),(u1,TY-.16,3),(u1,TY-.16,-.5),(u0,TY-.16,-.5)],None,.6)
    if rail:balustrade(M,u0+.3,u1-.3,TY,-.25)
    n=round((u1-u0)/2.6)                                      # drains with a green lamp behind: the hill's own water light
    for i in range(n):
        c=u0+(i+.5)*(u1-u0)/n;p=[(c+x*.62,y*.62+.25) for x,y in archline(1.,1.45,7)]
        add('glow',[M(*q,.02) for q in p],[SEA((q[0]-c)/.62+.5,(q[1]-.25)/.9) for q in p]);voussoirs((lambda a,b,w=0,c=c:M(c+a,.25+b,w)),.62,.9,.17,0,.16,5,legs=1,bevel=0,key=False)
        LIGHTS.append([c,.6,3.5,'#2fe8ad',2.4,.8])
def quoins(M,u,v0,v1,s,w=.12,size=.62):
    n=round((v1-v0)/.62)
    for i in range(n):
        a=v0+(v1-v0)*i/n;b=v0+(v1-v0)*(i+1)/n;l=size*(1.25 if i%2 else .8);prism(M,rect(min(u,u-s*l),a+.015,max(u,u-s*l),b-.015),-.02,w,'trim',.04)
def course(M,u0,u1,v,h=.32,w=.22):prism(M,rect(u0,v,u1,v+h),-.05,w,'trim',.06,tint=1.02)

if which=='center':
    H=7.4;E=10.4
    # the gable: a scroll, not a triangle
    prof=[(7.4,TY),(7.4,E),(7.75,E+.05),(7.75,E+.45),(7.1,E+.55),(6.5,E+1.05),(5.6,E+1.9),(4.4,E+2.6),(3.55,E+3.1),(3.2,E+3.75),(2.6,E+4.25),(1.75,E+4.95),(.95,E+5.45),(.0,E+5.65)]
    def half(y):
        for (a,b),(c,d) in zip(prof,prof[1:]):
            if b<=y<=d and d>b:return a+(c-a)*(y-b)/(d-b)
        return 0
    RY,RR=10.2,2.75
    ys=[TY,3.2,4.6,6.0,7.4]+[7.4+i*.62 for i in range(1,14)]+[15.7,16.02]
    ys=[y for y in ys if y<=E+5.65]+[]
    nu=12
    for y0,y1 in zip(ys,ys[1:]):
        w0,w1=half(y0) or 7.4,half(y1) or .02
        for i in range(nu):
            a,b=i/nu*2-1,(i+1)/nu*2-1;q=[(a*w0,y0),(b*w0,y0),(b*w1,y1),(a*w1,y1)]
            add('stone',[F(*p) for p in q],[(p[0]/5,-p[1]/5) for p in q])
    cop=[p for p in prof[1:]]
    for s in(-1,1):                                          # thick rolled coping, brass balls where it turns
        P=[(s*a,b) for a,b in cop];pts=[]
        for a,b in P:pts.append((a,b,-.1,.3))
        sweep([(p[0],p[1]+.06,.0,.27) for p in curve([(a,b,0) for a,b in P[2:]],2)],'trim',7,1.05)
        for k in(2,8):ball((P[k][0]*1.0,P[k][1]+.55,0),.34,'brass',9,6);box((P[k][0],P[k][1]+.05,0),(.55,.28,.55),'trim')
    lathe([(.5,E+5.6),(.55,E+5.8),(.25,E+5.95),(.35,E+6.2),(.42,E+6.45),(.3,E+6.7),(.08,E+6.9),(.05,E+7.4),(0,E+7.7)],'brass',10)
    for i in range(8):                                       # a brass star behind the ball
        a=i*pi/4;sweep([(0,E+6.45,-.05,.07),(sin(a)*(1.05 if i%2==0 else .7),E+6.45+cos(a)*(1.05 if i%2==0 else .7),-.05,.015)],'brass',4)
    grid(flat((-7.4,0,-4.5),-pi/2),-4.5,0,4.5,E,step=2.2);grid(flat((7.4,0,-4.5),pi/2),-4.5,0,4.5,E,step=2.2);grid(flat((0,0,-9),pi),-7.4,0,7.4,E,step=3)
    for s in(-1,1):                                          # big roof behind the gable
        def rf(a,b,s=s):
            z=-9.4+9.3*(a if s>0 else 1-a);x=s*(8.0-7.9*b);y=E+.15+5.1*b**.9-.35*sin(b*pi);return (x,y,z)
        tiles((lambda a,b,s=s:rf(1-a,b,s)),6,9,9.3,9.4,.13)
    add('stone',[(-7.4,E,-9),(0,E+5.1,-9),(7.4,E,-9)],None,.8);sweep([(0,E+5.35,-9.4,.24),(0,E+5.35,-.1,.24)],'trim',6)
    course(F,-7.5,7.5,6.55);quoins(F,-7.4,TY,E,-1);quoins(F,7.4,TY,E,1)
    # rose window: carved rings, twelve ribs, glass that turns
    R0=lambda u,v,w=0:F(u,RY+v,w)
    for r0,r1,w,n in((RR,RR+.5,.42,24),(RR+.5,RR+.78,.26,24)):
        for i in range(n):
            a,b=tau*i/n,tau*(i+1)/n;t=(a+b)/2;P=lambda r,a:(r*cos(a),r*sin(a));gp=.006
            prism(R0,[P(r0,a+gp),P(r1,a+gp),P(r1*1.004,t),P(r1,b-gp),P(r0,b-gp),P(r0,t)],0,w+.05*(i%2),'trim',.05 if w>.3 else .03)
    for i in range(12):
        a=tau*(i+.5)/12;sweep([(*R0(1.02*cos(a),1.02*sin(a),.2),.07),(*R0(RR*cos(a),RR*sin(a),.2),.07)],'trim',5)
        c=(2.36*cos(a+pi/12),2.36*sin(a+pi/12))
    for i in range(24):
        a,b=tau*i/24,tau*(i+1)/24;prism(R0,[(.86*cos(a),.86*sin(a)),(1.03*cos(a),1.03*sin(a)),(1.03*cos(b),1.03*sin(b)),(.86*cos(b),.86*sin(b))],.05,.3,'brass',.03)
    node('rose',tuple(R0(0,0,.09)))
    for i in range(24):
        a,b=tau*i/24,tau*(i+1)/24;U=lambda r,a:(.5+.5*r*cos(a),.5-.5*r*sin(a));add('rose',[R0(0,0,.09),R0((RR+.05)*cos(a),(RR+.05)*sin(a),.09),R0((RR+.05)*cos(b),(RR+.05)*sin(b),.09)],[U(0,0),U(1,a),U(1,b)])
    node();LIGHTS.append([0,RY,2.2,'#36ecb4',6.5,1.6])
    # porch with a balcony on its back
    PW,PH,PD=4.2,4.3,1.7;Fp=flat((0,TY,PD));top=4.95
    arcade(Fp,-3.3,3.3,0,top,[(0,3.3,PH)],.75,n=10);voussoirs(Fp,3.3,PH,.62,-.02,.3,11,legs=4,bevel=.06)
    for s in(-1,1):
        Ms=flat((s*3.3,TY,PD/2),s*pi/2);grid(Ms,-PD/2,0,PD/2,top,step=1.6)
        c=(s*2.75,TY,PD+.32);lathe([(.46,0),(.46,.3),(.34,.45),(.3,.7),(.27,3.3),(.36,3.5),(.5,3.9),(.5,4.15)],'trim',10,c);lathe([(.29,3.3),(.36,3.38),(.29,3.46)],'brass',10,c)
        lamp(bracket((s*3.32,TY+3.7,PD-.2),(s,0,.5),1.1),1.25,1.3,radius=7)
        box((s*4.3,TY,2.35),(.95,.85,.95),'trim',0,.07);lathe([(.3,0),(.42,.12),(.55,.45),(.62,.62),(.5,.62)],'brass',10,(s*4.3,TY+.85,2.35));bush((s*4.3,TY+1.75,2.35),.62,26,None,.75,.8)
    prism(flat((0,TY+top-.05,0)),[(-3.75,0),(3.75,0),(3.75,.32),(-3.75,.32)],-.1,PD+.95,'trim',.07)
    Mb=flat((0,0,PD+.7));balustrade(Mb,-3.45,3.45,TY+top+.27)
    for s in(-1,1):balustrade(flat((s*3.45,0,(PD+.7)/2),s*pi/2),-(PD+.3)/2,(PD+.3)/2,TY+top+.27,posts=False)
    for i in range(9):card((-3.2+i*.8,TY+top+1.2+rng.uniform(-.1,.12),PD+.95),(0,.6,1),.95,rng.choice([0,2,3,0]),rng.uniform(.85,1.05))
    vine(Mb,[(-3.4,TY+top+1.1),(-2.2,TY+top+.8),(-2.0,TY+top-.2)],.3,.18,.8,.8);vine(Mb,[(3.4,TY+top+1.1),(2.5,TY+top+.9),(2.6,TY+top-.5)],.3,.18,.8,.8)
    # the doors stand open and the light walks out
    Md=flat((0,TY,.02));q=archline(3.1,4.1,9);add('glow',[Md(*p,.02) for p in q],[GLASS(p[0]/3.1*.9+.5,1-.56*p[1]/4.1) for p in q])
    for i in range(3):                                       # stairs seen inside, dark against the light
        prism(Md,rect(-1.0+.18*i,.0+.28*i,1.0-.18*i,.28*(i+1)),.03,.06+.02*(2-i),'wood',0,(.5,.3,.35))
    for s in(-1,1):
        hinge=Md(s*1.52,0,.1);yaw=s*D(-68)
        Mh=flat(tuple(hinge),yaw);leafp=[(p[0],p[1]) for p in archline(3.0,4.0,9) if p[0]*s>=-1e-6];leafp=[(p[0]-s*1.5,p[1]) for p in leafp]
        prism(Mh,leafp,-.08,.08,'wood',.03,(.6,1.02,1.02),back=True)
        for h in(.7,2.3):prism(Mh,rect(min(0,-s*1.35),h,max(0,-s*1.35),h+.2),.07,.14,'brass',.02);prism(Mh,rect(min(0,-s*1.35),h,max(0,-s*1.35),h+.2),-.07,-.14,'brass',.02)
    LIGHTS.append([0,TY+1.8,1.2,'#ffb04a',6.5,1.6]);LIGHTS.append([0,TY+1.2,3.4,'#ffb04a',6,1.1])
    for s in(-1,1):
        window(F,s*5.15,TY+.95,1.25,2.6,th=.32,n=9,box_=True);banner(F,s*5.2,E+.5,1.55,3.9,.42)
    window(F,0,13.35,.95,1.5,th=.26,n=7,sill=False)
    # two turrets that lean in to hear what is said on the balcony
    for x,r,y1,h,l in((-8.35,1.85,11.7,5.6,(.9,.25)),(8.35,1.7,10.3,5.0,(-.8,.3))):
        Mt=turret(x,-.3,r,0,y1,h,.62,l,18,(TY+.1,6.75,y1-2.4),nu=12,rows=8);z=lambda u,v,w=0,M=Mt:M(u,v,w)
        for v,a in((3.0,0),(7.9,0),(7.4,1.9)):window(z,a*(1 if x>0 else -1) if a else (.35 if x<0 else -.35),v,.85,1.7,th=.24,n=7,box_=v<4)
        lamp(bracket(tuple(z(0,6.1,-.05)),(0,0,1),1.),1.1,1.,radius=6)
        vine(z,[(-1.6 if x<0 else 1.6,TY),(-1.1 if x<0 else 1.3,3.6),(-.9 if x<0 else 1.5,5.4)],.45,.17,.9,.72)
    terrace(-9.5,-6.2);terrace(6.2,9.5);terrace(-6.2,6.2,False)
    g.warp=lambda p:(p[0]*(1+.012*sin(p[1]*.5)),p[1]+.06*sin(p[0]*.45),p[2])
    spin=lambda q:(cos(q*pi),0,0,sin(-q*pi))
    deliver('palace_center',[[0,-4.4,18.6,8.9],[-3,1.0,1.1,1.9],[3,1.0,1.1,1.9]],[0,4.5],{'sway':SWAY(),'rose':(60,{('rose','rotation'):spin},.5,True)},dict(origin='palace',terrace=dict(y=TY,z=[0,3]),doors=[0,TY,.4]),max_lights=6,ao=3,rays=20)

if which in('west','east'):
    S=-1 if which=='west' else 1;X=lambda a:S*a;lo,hi=lambda a,b:min(X(a),X(b)),lambda a,b:max(X(a),X(b))
    U0,U1=lo(9.4,16.2),hi(9.4,16.2);E=9.7;Fw=flat((0,TY,0));am=(9.4+16.2)/2
    arc=sorted((X(am+d),1.72,3.45) for d in(-2.2,0,2.2))
    arcade(Fw,U0,U1,0,4.5,arc,.75,back=True)
    for c,w,h in arc:
        voussoirs((lambda u,v,w_=0,c=c:Fw(c+u,v,w_)),w,h,.3,-.02,.22,7,legs=3,bevel=.04)
        lamp((c,TY+2.35,.42-.75),.95,1.0,radius=5.5);sweep([(c,TY+3.35,-.33,.02),(c,TY+3.5,-.33,.02)],'iron',3)
    for d in(-3.3,-1.1,1.1,3.3):
        c=(X(am+d),TY,.16);lathe([(.32,0),(.32,.25),(.22,.4),(.2,2.35),(.3,2.6),(.36,2.85),(.36,3.0)],'trim',8,c)
    B=flat((0,TY,-2.9));grid(B,U0,0,U1,4.5,step=1.3);add('trim',[(U0,TY,-.6),(U1,TY,-.6),(U1,TY,-2.9),(U0,TY,-2.9)],None,.9);add('wood',[(U0,TY+4.45,-2.9),(U1,TY+4.45,-2.9),(U1,TY+4.45,0),(U0,TY+4.45,0)],None,.7)
    window(B,X(am-2.2),.7,1.1,2.0,n=7);window(B,X(am+2.2),.7,1.1,2.0,n=7)
    q=archline(1.3,2.7,7);prism((lambda u,v,w=0:B(X(am)+u,v,w)),q,0,.08,'wood',.02,(.55,1.0,1.02));voussoirs((lambda u,v,w=0:B(X(am)+u,v,w)),1.3,2.7,.26,0,.22,7,legs=2,bevel=0)
    grid(F,U0,TY+4.5,U1,E,step=1.3);course(F,U0-.05,U1+.05,TY+4.45,.36,.3);course(F,U0-.05,U1+.05,E-.3,.34,.4)
    for i in range(12):M=flat((U0+(i+.5)*(U1-U0)/12,E-.78,0));prism(M,[(-.13,0),(.13,0),(.18,.5),(-.18,.5)],-.05,.34,'trim',.05)
    # upper floor: a long balcony with an awning in the middle, shutters either side
    prism(flat((X(am),TY+4.62,0)),rect(-1.55,0,1.55,.24),-.05,1.35,'trim',.06)
    for s in(-1,1):M=flat((X(am)+s*1.2,TY+4.65,0));prism(flat((X(am)+s*1.2,TY+4.65,0)),[(-.14,-.8),(.14,-.8),(.14,0),(-.14,0)],-.05,.35,'trim',.05);prism(flat((X(am)+s*1.2,TY+4.65,0)),[(-.14,-.4),(.14,-.4),(.14,0),(-.14,0)],.3,.95,'trim',.05)
    Mb=flat((X(am),0,1.18));balustrade(Mb,-1.45,1.45,TY+4.86,h=.8,step=.42)
    for s in(-1,1):balustrade(flat((X(am)+s*1.45,0,.6),s*pi/2),-.5,.5,TY+4.86,h=.8,posts=False)
    window(F,X(am),TY+4.9,1.3,2.15,n=7,sill=False,th=.26);awning(F,X(am)-1.35,X(am)+1.35,TY+7.65,1.5,.75)
    for d in(-2.35,2.35):window(F,X(am+d),TY+5.25,.95,1.7,shutters=True,box_=True)
    for i in range(6):card((X(am)-1.3+i*.52,TY+5.72+rng.uniform(-.1,.1),1.42),(0,.6,1),.8,rng.choice([0,2,0,3]),rng.uniform(.85,1.05))
    vine(F,[(X(9.8),TY),(X(9.75),4.4),(X(10.1),6.6),(X(11.0),7.6)],.42,.16,.95,.75)
    # roof with two lit dormers
    def rf(a,b):return (U0-.0+(U1-U0)*a,E+.05+3.5*b-.45*sin(b*pi),.75-4.6*b)
    tiles(rf,5,8,U1-U0,5.8,.13);add('stone',[(U0,E,-3.9),(U0,E+3.6,-3.9),(U0,E,.4)],None,.8)
    def rb(a,b):return (U1-(U1-U0)*a,E+.05+3.5*b,-8.4+4.6*b)
    tiles(rb,3,4,U1-U0,5.8,.13);sweep([(U0,E+3.6,-3.85,.2),(U1,E+3.6,-3.85,.2)],'trim',6)
    grid(flat((0,0,-8),pi),-max(U0,U1),0,-min(U0,U1),E,step=3)
    for d in(-1.6,1.6):
        M=flat((X(am+d),E+.75,-.35));p=archline(1.1,1.55,7);prism(M,p,-1.8,.1,'stone',.04);window((lambda u,v,w=0,M=M:M(u,v,w+.08)),0,.15,.66,1.1,sill=False,th=.15,n=5,out=.12,bevel=0)
        for q in range(6):
            a0,a1=pi*q/6,pi*(q+1)/6;R=.74;h=1.0
            add('roof',[M(R*cos(a0),h+R*sin(a0),.3),M(R*cos(a0),h+R*sin(a0),-2),M(R*cos(a1),h+R*sin(a1),-2),M(R*cos(a1),h+R*sin(a1),.3)],[(q/7,0),(q/7,1),((q+1)/7,1),((q+1)/7,0)],1.)
            add('trim',[M(.55*cos(a0),h+.55*sin(a0),.3),M(R*cos(a0),h+R*sin(a0),.3),M(R*cos(a1),h+R*sin(a1),.3),M(.55*cos(a1),h+.55*sin(a1),.3)],None,1.05)
    if which=='west':
        # square tower with an open top room and a bent cap
        cx,cz,hw=-18.0,-1.3,2.15;TE=12.9
        for k in range(4):
            a=k*pi/2;M=flat((cx+hw*sin(a),0,cz+hw*cos(a)),a)
            grid(M,-hw,0,hw,9.6,step=1.45);arcade((lambda u,v,w=0,M=M:M(u,9.6+v,w)),-hw,hw,0,TE-9.6,[(-.88,1.25,2.35),(.88,1.25,2.35)],.4,n=6)
            course(M,-hw-.1,hw+.1,TY+4.45,.36,.22);course(M,-hw-.12,hw+.12,9.35,.34,.3)
            if k in(0,1,3):
                quoins(M,-hw,.0,9.3,-1);quoins(M,hw,.0,9.3,1);balustrade((lambda u,v,w=0,M=M:M(u,v,w)),-1.6,1.6,9.66,-.2,.7,.5,posts=False)
                for u in(-.88,.88):voussoirs((lambda u_,v,w=0,M=M,u=u:M(u+u_,9.6+v,w)),1.25,2.35,.22,0,.14,5,jambs=False,bevel=0)
        M=flat((cx,0,cz+hw));window(M,0,TY+.9,1.35,2.5,th=.32,n=9,box_=True);window(M,0,TY+5.2,1.2,1.9,th=.28,n=7,shutters=True)
        window(flat((cx-hw,0,cz),-pi/2),0,TY+5.2,1.1,1.9);window(flat((cx-hw,0,cz),-pi/2),0,TY+1,1.1,1.9)
        LIGHTS.append([cx,10.9,cz,'#ffb050',5.5,1.3]);lamp((cx,10.7,cz),1.2,.8);sweep([(cx,11.95,cz,.03),(cx,TE,cz,.03)],'iron',4)
        lathe([(3.2,TE-.12),(.1,TE-.08)][::-1],'wood',4,(cx,0,cz),a0=pi/4,a1=tau+pi/4,tint=.7)
        pr=np.array([(p[0],p[1]) for p in curve([(2.95,TE-.1,0),(2.35,TE+.45,0),(1.6,TE+1.55,0),(.85,TE+3.0,0),(.05,TE+4.6,0)],5)])
        for k in range(4):
            def f(a,b,k=k):
                q=b*(len(pr)-1);i=min(int(q),len(pr)-2);r,y=pr[i]+(pr[i+1]-pr[i])*(q-i);a0=k*pi/2-pi/4;l=.28*abs(2*a-1)**3*(1-b)**2;t=max(0,(y-TE)/4.6)**1.7
                p0=V((sin(a0),0,cos(a0)))*r*sqrt(2);p1=V((sin(a0+pi/2),0,cos(a0+pi/2)))*r*sqrt(2);p=p0*(1-a)+p1*a;return (cx+p.x+1.0*t,y+l,cz+p.z+.2*t)
            tiles(f,4,9,5.9,5.6,.12);sweep([(*(V(f(0,b))+V((0,.1,0))),.15-.05*b) for b in np.linspace(0,1,8)],'trim',5,1.08);c=f(0,0);ball((c[0],c[1]+.2,c[2]),.22,'brass',7,4)
        lathe([(.18,-.2),(.24,0),(.1,.15),(.22,.36),(.24,.5),(.1,.68),(.04,1.2),(0,1.5)],'brass',8,(cx+1.0,TE+4.6,cz+.2))
        lamp(bracket((cx,6.0,cz+hw-.05),(0,0,1),1.05),1.15,1.1,radius=6)
        for s in(-1,1):lamp((cx+s*2.6,TE-1.45,cz+2.55),.9,.7,radius=4)
        blocks=[[-12.8,-4.2,7.4,8.4],[-18,-1.3,4.6,4.6]];vine(M,[(-2.0,TY),(-1.75,4.2),(-1.9,6.4)],.4,.17,.95,.7)
    else:
        # fat round tower under a hat two sizes too big, with a ring balcony
        cx,cz,r=18.15,-1.1,2.35;Mt=turret(cx,cz,r,0,11.0,5.3,1.15,(-1.3,.5),22,(TY+.05,),nu=16,rows=9)
        lathe([(r,7.0),(r+.5,7.35),(r+1.0,7.5),(r+1.05,7.75),(r,7.78)],'trim',22,(cx,0,cz))
        nb=30
        for i in range(nb):
            a=tau*i/nb;lathe([(.08,0),(.14,.2),(.07,.44),(.11,.62)],'trim',5,(cx+(r+.82)*sin(a),7.76,cz+(r+.82)*cos(a)))
        lathe([(r+.66,8.36),(r+.66,8.56),(r+1.0,8.56),(r+1.0,8.36),(r+.66,8.36)][::-1],'trim',22,(cx,0,cz))
        for i in range(12):a=tau*i/12;card((cx+(r+1.0)*sin(a),8.5,cz+(r+1.0)*cos(a)),(sin(a),.6,cos(a)),.95,rng.choice([0,2,3,0]),.95)
        for k in range(5):a=(k-2)*.98;window(Mt,a*r,7.95,1.0 if k==2 else .85,1.95,th=.22,n=7,sill=False,bevel=.03 if abs(k-2)<2 else 0)
        window(Mt,0,TY+.95,1.35,2.5,th=.32,n=9,box_=True);window(Mt,2.6,TY+1.2,.9,1.7);
        for s in(-1,1):lamp(bracket(tuple(Mt(s*1.35,5.7,-.05)),tuple(M_normal(Mt,s*1.35,5.7)),1.),1.1,1.1,radius=6)
        for k in range(8):
            a=tau*(k+.5)/8;p=(cx+(r+.95)*sin(a),9.35,cz+(r+.95)*cos(a));sweep([(p[0],p[1]+.95,p[2],.02),(p[0],p[1]+1.5,p[2],.02)],'iron',3);lamp(p,.85,.7,radius=4)
        blocks=[[12.8,-4.2,7.4,8.4],[18.15,-1.1,4.8,4.8]];vine(Mt,[(1.9,TY),(1.5,4.0),(1.75,6.4)],.4,.17,.95,.7)
    terrace(lo(9.5,20.3),hi(9.5,20.3))
    for a in(10.6,14.9):box((X(a),TY,2.2),(1.5,.55,.7),'trim',0,.06);bush((X(a),TY+.75,2.2),(.85,.5,.5),26,None,.7,.75)
    grid(flat((X(20.3),0,1.2),S*pi/2),-1.8,0,1.8,TY,step=1.5)
    g.warp=lambda p:(p[0]+S*.02*max(0,p[1]-6),p[1]+.07*sin(p[0]*.6),p[2])
    deliver('palace_'+which,blocks,[X(am),5],None,dict(origin='palace',terrace=dict(y=TY,z=[0,3])),max_lights=6,ao=3,rays=20)

if which=='steps':
    n=11
    for i in range(n):                                       # the flight widens as it comes down
        y1=TY*(n-i)/n-.0;y0=y1-TY/n;z0,z1=3+i*.49,3+(i+1)*.49;w0,w1=5.4+.0*i+.022*i*i,5.4+.022*(i+1)**2;k=6
        for j in range(k):
            a,b=j/k*2-1,(j+1)/k*2-1;c=tone(.07);add('trim',[(a*w1,y1,z1),(b*w1,y1,z1),(b*w0,y1,z0),(a*w0,y1,z0)],None,mul(c,1.02));add('trim',[(a*w1,y0-.02,z1),(b*w1,y0-.02,z1),(b*w1,y1-.05,z1),(a*w1,y1-.05,z1)],None,mul(c,.68))
            add('trim',[(a*w1,y1-.05,z1),(b*w1,y1-.05,z1),(b*w1,y1,z1),(a*w1,y1,z1)],None,1.2)
    for s in(-1,1):
        P=[(s*(5.75+.022*i*i),TY*(n-i)/n,3+i*.49) for i in range(n+1)]
        for a,b in zip(P,P[1:]):                               # curling side walls
            for u,v,m in((-.32,.32,'trim'),):
                h=.75;A,B=V(a),V(b);o=V((.34,0,0))
                q=[A-o,B-o,B+o,A+o];top=[p+V((0,h,0)) for p in q]
                add('trim',top[::1] if (top[1]-top[0]).cross(top[2]-top[1]).y>0 else top[::-1],None,1.05)
                for x in(-1,1):
                    f=[V((A.x+x*.34,0,A.z)),V((B.x+x*.34,0,B.z)),B+o*x+V((0,h,0)),A+o*x+V((0,h,0))];add('stone',f if x<0 else f[::-1],None,1.)
        x,z=s*(5.75+.022*n*n)+s*.15,3+n*.49+.1
        lathe([(.95,0),(.95,.3),(.78,.42),(.74,1.15),(.95,1.3),(.98,1.5),(.7,1.55)],'trim',12,(x,0,z));lathe([(.7,1.5),(.76,1.6),(.6,1.7),(.01,1.72)],'brass',12,(x,0,z))
        lamp((x,2.0,z),1.75,1.7,radius=8)
        bush((x+s*1.5,.45,z-.8),(.95,.75,.85),40,None,.7,.85);bush((x+s*1.3,.35,z-2.6),(.8,.6,.8),26,None,.5,.8)
    petals_on_ground(6.5,11,46,0,1.5,-1.2,1.2)
    deliver('palace_steps',[[-6.8,5.8,1.6,5.6],[6.8,5.8,1.6,5.6]],[0,9.6],None,dict(origin='palace',climb=dict(z=[3,8.39],y=[TY,0],half=[5.4,8.0],steps=n)),max_lights=4,ao=2.4,rays=24)
