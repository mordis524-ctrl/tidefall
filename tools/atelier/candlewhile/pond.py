"""The black pond of Candlewhile: houses on stilts, bridges, and what floats. Run: pond.py [names]
y = 0 is the street. The planks lie at y = .12, the water at y = -.9 (JSON `water`), the posts go down to -1.7.
pond_house_a  the lantern house: its whole top is one big paper lantern, and somebody is still up.
pond_house_b  two thin houses that lean on each other. If one moved out, both would fall over.
bridge (4 m, repeats along x, `gap` = where a rail is missing), bridge_hump (8 m, over the deep part), plank_square (7 m, eight sides, open in the four directions)
bank (4 m of shore, repeats), lily_patch, punt (a flat boat, clip rock), float_lantern (clip bob), reeds
stoop (three steps and a bench, for a house without a porch), street_run (4 m of crooked paving), street_arch (a gate of two trees that grew into each other)"""
import sys,subprocess
ALL=['pond_house_a','pond_house_b','bridge','bridge_hump','plank_square','bank','lily_patch','punt','float_lantern','reeds','stoop','street_run','street_arch']
which=sys.argv[1:]
if len(which)!=1:
    for w in which or ALL:
        if subprocess.run([sys.executable,__file__,w]).returncode:sys.exit(1)
    sys.exit()
from candle import *
which=which[0];rng.seed(21+ALL.index(which)*4);DY=.12;WY=-.9;BOT=-1.7;WET=(.16,.30,.34)
def stilt(x,z,top=DY-.1,r=.11,lean=.12,seed=0):
    a=seed*2.4;sweep([(x+lean*sin(a),BOT,z+lean*cos(a),r*1.25),(x+lean*.4*sin(a),WY-.05,z+lean*.4*cos(a),r*1.2),(x,WY+.12,z,r*.95),(x,top,z,r)],'wood',6,mul(DARKW,1.25));lathe([(r*1.5,WY-.02),(r*1.45,WY+.1),(r*1.05,WY+.16)],'trim',6,(x+lean*.3*sin(a),0,z+lean*.3*cos(a)),tint=WET)
def deck(x0,z0,x1,z1,along='x',st=.42,t=1.75,y=DY,skip=None,jit=.07):
    """Planks lying across the way (`along` = the way you walk), no two the same."""
    a0,a1,b0,b1=(x0,x1,z0,z1) if along=='x' else (z0,z1,x0,x1);n=max(1,round((a1-a0)/st))
    for i in range(n):
        a=a0+(a1-a0)*(i+.5)/n
        if skip and skip(a):continue
        w=(a1-a0)/n-.035;l=b1-b0+rng.uniform(-jit,jit*1.6);c=(b0+b1)/2+rng.uniform(-jit,jit)*.6;y_=y-.1+rng.uniform(-.012,.012);col=mul(DARKW,t*rng.uniform(.78,1.22));tw=rng.uniform(-.02,.02)
        box((a,y_,c),(w,.1,l),'wood',tw,.014,col) if along=='x' else box((c,y_,a),(l,.1,w),'wood',tw,.014,col)
def railing(P,h=.92,lam=(),t=CREAM,sag=.13,balls=True):
    """Crooked posts with a rope between them. lam = numbers of the posts that carry a lantern."""
    top=[]
    for i,(x,z) in enumerate(P):
        k=.05*sin(i*2.1);hh=h+(1.15 if i in lam else 0)+.05*sin(i*1.7);sweep([(x,DY-.35,z,.075),(x+k,DY+h*.6,z,.065),(x+k*1.4,DY+hh,z,.055)],'wood',6,mul(t,.62));top.append(V((x+k*1.2,DY+h*.88,z)))
        if i in lam:
            s=lam[i] if isinstance(lam,dict) else (0,1);q=V((x+k*1.4,DY+hh,z));e=q+V((s[0]*.42,.06,s[1]*.42));sweep([(*(q-V((0,.12,0))),.04),(*(q+V((s[0]*.2,.07,s[1]*.2))),.035),(*e,.025)],'wood',5,mul(t,.62));lantern(tuple(e),.82,True,1.1,4.6,i%3)
        elif balls:ball((x+k*1.4,DY+hh+.05,z),.085,'skin' if i%2 else 'trim',7,4)
    for a,b in zip(top,top[1:]):
        for dy,r in((0,.035),(-.38,.028)):sweep([(*(a.lerp(b,u)+V((0,dy-sag*4*u*(1-u),0))),r) for u in np.linspace(0,1,6)],'straw',4,(1.0,.85,.65),False)

if which=='bridge':
    deck(-2,-1.1,2,1.1);[sweep([(-2,-.02,s*.85,.075),(2,-.02,s*.85,.075)],'wood',5,.7) for s in(-1,1)]
    for i,(x,s) in enumerate(((-1.0,-1),(-1.0,1),(1.0,-1),(1.0,1))):stilt(x,s*.92,seed=i)
    sweep([(-1.0,WY+.2,-.92,.05),(-1.0,-.1,.92,.05)],'wood',5,.8);railing([(-1.95,-1.12),(0,-1.12),(1.95,-1.12)],lam={1:(0,1)});railing([(-1.95,1.12),(0,1.12),(1.95,1.12)])
    [card((rng.uniform(-1.9,1.9),DY+.02,rng.uniform(-.9,.9)),(0,1,.05),.34,0,.9) for _ in range(5)]
    deliver('bridge',[[0,-1.18,4,.2],[0,1.18,4,.2]],[0,0],None,dict(water=WY,deck=DY,repeat=4),ao=1.0,rays=14,ground=False,max_lights=2)
if which=='bridge_hump':
    f=lambda x:1.25*cos(pi*x/8.4)**1.2
    N=20
    for i in range(N):
        a,b=-4+8*i/N,-4+8*(i+1)/N;x=(a+b)/2;ya,yb=f(a),f(b);L=hypot(b-a,yb-ya);with_=at(x,DY+(ya+yb)/2,0,0,1,atan2(yb-ya,b-a))
        with with_:box((0,-.1,rng.uniform(-.04,.04)),(L-.03,.1,2.3+rng.uniform(-.08,.12)),'wood',0,.014,mul(DARKW,1.75*rng.uniform(.8,1.2)))
    for s in(-1,1):
        sweep([(x,f(x)-.06,s*.95,.10) for x in np.linspace(-4,4,13)],'wood',6,.75);sweep([(x,-1.25+1.75*cos(pi*x/7.4),s*.95,.09) for x in np.linspace(-3.5,3.5,11)],'wood',6,.62);[sweep([(x,f(x)-.1,s*.95,.05),(x*.93,-1.25+1.75*cos(pi*x*.93/7.4),s*.95,.05)],'wood',4,.7) for x in(-2.6,-1.3,0,1.3,2.6)]
        T_=[]
        for i,x in enumerate((-3.9,-2.6,-1.3,0,1.3,2.6,3.9)):
            y=f(x)+DY;la=i in((1,5) if s<0 else (3,));h=2.1 if la else .95;sweep([(x,y-.2,s*1.12,.075),(x+.03,y+h*.5,s*1.16,.065),(x,y+h,s*1.14,.05)],'wood',6,mul(CREAM,.62));T_.append(V((x,y+.88,s*1.15)))
            if la:sweep([(x,y+h-.08,s*1.14,.04),(x,y+h+.1,s*.9,.03),(x,y+h+.05,s*.72,.025)],'wood',5,mul(CREAM,.62));lantern((x,y+h+.05,s*.72),.95,True,1.2,5.2,i%3)
            else:ball((x,y+h+.06,s*1.14),.09,'skin',7,4)
        for dy,r in((0,.05),(-.4,.03)):sweep([(p.x,p.y+dy,p.z,r) for p in T_],'wood',5,mul(CREAM,.8))
    [stilt(s*3.6,q*.95,f(3.6),.13,seed=s+q) for s in(-1,1) for q in(-1,1)]
    deliver('bridge_hump',[[0,-1.2,8,.22],[0,1.2,8,.22]],[0,0],None,dict(water=WY,deck=[[x,round(float(DY+f(x)),2)] for x in(-4,-3,-2,-1,0,1,2,3,4)]),ao=1.2,rays=16,ground=False,max_lights=3)
if which=='plank_square':
    R=3.6;c_=R*.4142
    for i in range(17):                                     # planks, cut to the eight sides
        x=-R+2*R*(i+.5)/17;h=R if abs(x)<c_ else R-(abs(x)-c_);box((x,DY-.1+rng.uniform(-.012,.012),rng.uniform(-.03,.03)),(2*R/17-.03,.1,2*h-.04+rng.uniform(-.05,.05)),'wood',rng.uniform(-.008,.008),.014,mul(DARKW,1.75*rng.uniform(.78,1.2)))
    E_=[(R*sin(pi/8+i*pi/4)/cos(pi/8),R*cos(pi/8+i*pi/4)/cos(pi/8)) for i in range(8)]
    for i,(x,z) in enumerate(E_):stilt(x*.95,z*.95,r=.13,seed=i)
    [stilt(x,z,seed=i) for i,(x,z) in enumerate(((-1.2,-1.2),(1.2,1.2)))]
    for i in(0,2,4,6):a,b=V((E_[i][0],0,E_[i][1])),V((E_[(i+1)%8][0],0,E_[(i+1)%8][1]));railing([tuple(a.lerp(b,u)[k] for k in(0,2)) for u in(.0,.5,1.)],lam={1:tuple(-V((E_[i][0]+E_[(i+1)%8][0],0,E_[i][1]+E_[(i+1)%8][1])).normalized()[k] for k in(0,2))} if i in(2,6) else {})
    # a painted moon in the middle, stepped on for ninety years
    n=26;[add('trim',[(r1*sin(tau*i/n),DY+.012,r1*cos(tau*i/n)),(r1*sin(tau*(i+1)/n),DY+.012,r1*cos(tau*(i+1)/n)),(r0*sin(tau*(i+1)/n),DY+.012,r0*cos(tau*(i+1)/n)),(r0*sin(tau*i/n),DY+.012,r0*cos(tau*i/n))],None,mul(c,rng.uniform(.75,1.05))) for r0,r1,c in((1.45,1.62,EMBER),(.0,1.2,(.9,.72,.38))) for i in range(n) if rng.random()>.10]
    [add('trim',[(.45+.2*s,DY+.016,-.3),(.1+.2*s,DY+.016,-.05),(.45+.2*s,DY+.016,.2)],None,mul(PLUM,1.3)) for s in(-2.2,0)]
    leaves(0,0,3.0,12,DY)
    deliver('plank_square',[],[0,1.5],None,dict(water=WY,deck=DY,open=[[0,R],[R,0],[0,-R],[-R,0]],sides=8,r=R),ao=1.0,rays=16,ground=False,max_lights=2)
if which in('pond_house_a','pond_house_b'):
    def windowsround(cx,cz,r,L):
        for a,v,w,h,k in L:win(flat((cx+r*cos(pi/8)*sin(a),0,cz+r*cos(pi/8)*cos(a)),a),0,v,w,h,k,frame=.11)
    if which=='pond_house_a':
        # platform, eight-sided room, balcony, and the lantern
        for i in range(15):x=-3.3+6.6*(i+.5)/15;h=sqrt(max(0,3.45**2-x*x));box((x,DY-.1+rng.uniform(-.01,.01),.1),(.41,.1,2*h),'wood',0,.014,mul(DARKW,1.75*rng.uniform(.8,1.2)))
        [stilt(3.0*sin(a),.1+3.0*cos(a),r=.16,lean=.2,seed=i) for i,a in enumerate(np.linspace(0,tau,9)[:-1])];[sweep([(3.0*sin(a),WY+.15,.1+3.0*cos(a),.06),(3.0*sin(a+tau/8),-.12,.1+3.0*cos(a+tau/8),.06)],'wood',5,.8) for a in np.linspace(0,tau,9)[:-1]]
        r=2.15;t=PLUM;cz=-.25;P8=lambda r_,k:(r_*sin(pi/8+k*pi/4),cz+r_*cos(pi/8+k*pi/4))
        def ring(r0,y0,r1,y1,mat,tn,uvh=1):
            for k in range(8):a,b,c,d=P8(r0,k),P8(r0,k+1),P8(r1,k+1),P8(r1,k);w=2*r0*sin(pi/8);add(mat,[(a[0],y0,a[1]),(b[0],y0,b[1]),(c[0],y1,c[1]),(d[0],y1,d[1])],[(k*.35,0),(k*.35+w/5,0),(k*.35+w/5,-(y1-y0)/5),(k*.35,-(y1-y0)/5)],mul(tn,1.12 if k%2 else .95))
        ring(r,DY,r*.97,1.5,'stone',mul(t,1.5));ring(r*.97,1.5,r,3.0,'stone',mul(t,1.7));[sweep([(*(P8(r+.02,k)[0],y,P8(r+.02,k)[1]),.09) for y in(DY,1.5,3.05)],'trim',5,CREAM) for k in range(8)]
        ring(r+.12,DY,r+.1,.34,'trim',CREAM);ring(r+.08,2.95,r+.55,3.15,'trim',mul(CREAM,.9));ring(r+.55,3.15,r+.5,3.28,'trim',CREAM);ring(r+.5,3.28,1.75,3.42,'wood',.8)
        Mf=flat((0,0,cz+r*cos(pi/8)));door(Mf,0,DY,1.05,2.0,1,TEAL);windowsround(0,cz,r,[(pi/4,1.0,.85,1.15,0),(-pi/4,1.0,.85,1.15,2),(pi/2,1.0,.85,1.15,1),(-pi/2,1.0,.85,1.15,0)])
        # the big lantern: ribs of wood, paper between them, a shadow of somebody walking up and down
        pr=[(1.55,3.4),(2.05,3.95),(2.32,4.7),(2.2,5.5),(1.72,6.2),(1.05,6.65)];n=16;lx=lambda y:.10*max(0,y-3.4)**1.3
        for a,b in zip(pr,pr[1:]):
            for i in range(n):
                t0,t1=tau*i/n,tau*(i+1)/n;q=[(a[0]*sin(t0)+lx(a[1]),a[1],cz+a[0]*cos(t0)),(a[0]*sin(t1)+lx(a[1]),a[1],cz+a[0]*cos(t1)),(b[0]*sin(t1)+lx(b[1]),b[1],cz+b[0]*cos(t1)),(b[0]*sin(t0)+lx(b[1]),b[1],cz+b[0]*cos(t0))];v0,v1=(a[1]-3.4)/3.4,(b[1]-3.4)/3.4;u=(.02,.16) if i%2 else (.84,.98);add('glow',q,[GLASS(u[0],1-v0),GLASS(u[1],1-v0),GLASS(u[1],1-v1),GLASS(u[0],1-v1)])
        for i in range(0,n,2):sweep([((rr+.03)*sin(tau*i/n)+lx(y),y,cz+(rr+.03)*cos(tau*i/n),.05) for rr,y in pr],'wood',4,mul(CREAM,.55))
        for rr,y in pr[1:-1]:sweep([((rr+.04)*sin(q)+lx(y),y,cz+(rr+.04)*cos(q),.035) for q in np.linspace(0,tau,n+1)],'wood',4,mul(EMBER,.7),False)
        # somebody is still up, and walks in circles: a shadow on the paper, in small pieces so that it bends with it
        rr_=lambda y:np.interp(y,[p[1] for p in pr],[p[0] for p in pr])+.035;S_=lambda a,y:(rr_(y)*sin(a)+lx(y),y,cz+rr_(y)*cos(a))
        side=[(3.7,-.20,.16),(3.95,-.21,.17),(4.3,-.17,.13),(4.6,-.15,.13),(4.72,-.05,.05),(4.8,-.09,.10),(4.95,-.11,.12),(5.1,-.10,.10),(5.14,-.19,.18),(5.2,-.19,.18),(5.22,-.09,.09),(5.5,-.07,.08)]
        for (y0,l0,r0),(y1,l1,r1) in zip(side,side[1:]):
            for k in range(3):q=[S_(.42+(l0+(r0-l0)*k/3)*.9,y0),S_(.42+(l0+(r0-l0)*(k+1)/3)*.9,y0),S_(.42+(l1+(r1-l1)*(k+1)/3)*.9,y1),S_(.42+(l1+(r1-l1)*k/3)*.9,y1)];add('trim',q,None,(.42,.13,.05))
        ty=lx(6.6);tiles(lambda a,b:((1.45*(1-b)**.8+.03)*sin(tau*a-pi)+ty+.5*b*b,6.55+1.7*b,cz+(1.45*(1-b)**.8+.03)*cos(tau*a-pi)),11,5,6.5,2.2,.08,tint=(1.1,.7,.6));e=V((ty+.5,8.25,cz));sweep([(*e,.09),(e.x+.12,e.y+.35,e.z,.05),(e.x+.02,e.y+.6,e.z,.02)],'brass',6);lathe([(1.5,6.5),(1.55,6.6),(1.2,6.62)],'trim',16,(ty,0,cz),tint=CREAM)
        # balcony rail, washing line with five masks drying, a rowboat ladder
        for k in range(8):
            if k==0 or k==7:pass
            a,b=P8(r+.5,k),P8(r+.5,k+1);sweep([(a[0],3.25,a[1],.045),(a[0],3.95,a[1],.04)],'trim',5,CREAM);sweep([(a[0],3.92,a[1],.04),(b[0],3.92,b[1],.04)],'trim',4,CREAM)
        railing([(-3.0,-1.5),(-3.35,.2),(-2.9,1.75),(-1.7,2.95)],lam={2:(.4,.9)});railing([(2.75,2.05),(1.7,2.95)],lam={1:(0,1)})
        with at(-.95,DY+2.62,cz+r*cos(pi/8)+.35):pass
        lantern((.75,2.95,cz+r+.28),.9,True,1.2,5,0);vine(flat((P8(r,0)[0]-.8,0,cz+r*.93)),[(1.35,DY),(1.4,1.4),(1.2,2.7)],.2,.18,.6,.4)
        sweep([(-3.2,3.6,1.9,.012),(-1.9,3.25,2.5,.012),(-.4,3.5,2.35,.012)],'iron',3,1.4,False)
        for i,(x,y,z) in enumerate(((-2.7,3.42,2.15),(-2.05,3.24,2.44),(-1.35,3.3,2.45),(-.8,3.42,2.4))):
            F=flat((x,y-.36,z));p=[(.17*cos(q)*(1+.1*sin(3*q)),.24*sin(q)) for q in np.linspace(0,tau,11)[:-1]];prism(F,p,0,.05,'trim',.03,[(1.3,1.15,.95),EMBER,(.4,.75,.75),MUST][i]);[add('trim',[F(s*.07-.035,.05,.055),F(s*.07+.035,.05,.055),F(s*.07+.02,.1+.02*(i%2),.055),F(s*.07-.02,.1,.055)],None,(.05,.03,.06)) for s in(-1,1)];add('trim',[F(-.07,-.09+.03*(i%2),.055),F(.07,-.09+.03*(i%2),.055),F(0,-.13+.05*(i%2),.055)],None,(.05,.03,.06))
        bl=[[0,cz,4.4,3.6]];st=[0,3.3];sm=[ty+.5,8.8,cz];w=(7.2,)
    else:
        for i in range(17):x=-3.7+7.4*(i+.5)/17;box((x,DY-.1+rng.uniform(-.01,.01),.05),(.41,.1,5.6+rng.uniform(-.25,.25)),'wood',rng.uniform(-.01,.01),.014,mul(DARKW,1.75*rng.uniform(.78,1.2)))
        [stilt(x,z,r=.15,lean=.18,seed=int(x*3+z)) for x in(-3.4,-1.1,1.1,3.4) for z in(-2.4,2.5)]
        def thin(cx,t,lean,h1,h2,rt,door_,seed):
            with xf(lambda p:V((p.x+lean*max(0,p.y-DY)+.03*sin(p.y*1.4+seed),p.y,p.z))):
                y1=DY+h1
                for yaw,a,b,o in((0,2.3,3.0,1.5),(pi/2,3.0,2.3,1.15),(-pi/2,3.0,2.3,1.15),(pi,2.3,3.0,1.5)):
                    M=flat((cx+o*sin(yaw),0,-.5+o*cos(yaw)),yaw);boards(M,-a/2,DY,a/2,y1,t,1.2);prism(M,rect(-a/2-.05,DY-.04,a/2+.05,DY+.18),0,.09,'trim',.03,CREAM);prism(M,rect(-a/2-.08,DY+2.55,a/2+.08,DY+2.75),0,.1,'trim',.03,CREAM)
                for sx in(-1,1):
                    for sz in(-1,1):box((cx+sx*1.15,DY,-.5+sz*1.5),(.22,h1,.22),'trim',0,.04,CREAM)
                M=flat((cx,0,1.0));under(cx,-.5,2.3,3.0,y1+.05,.4);saddle(cx,-.5,2.3,3.0,y1,h2,.42,4,8,.35,1.3,tint=rt,ridge=.2);gable(M,2.3,h2-.15,y1,mul(t,1.2),7,1.3);gable(flat((cx,0,-2.0),pi),2.3,h2-.15,y1,t,7,1.3)
                if door_:door(M,0,DY,1.0,2.0,seed,EMBER)
                else:win(M,0,DY+.75,1.15,1.35,1,box_=True)
                win(M,-.05,DY+3.15,.85,1.2,seed,shutter=mul(EMBER,.75) if door_ else (.16,.5,.52));win(M,0,y1+.7,.6,.85,0)
                win(flat((cx+(1.15 if cx>0 else -1.15),0,-.5),pi/2 if cx>0 else -pi/2),0,DY+1.0,.8,1.15,2);win(flat((cx+(1.15 if cx>0 else -1.15),0,-.5),pi/2 if cx>0 else -pi/2),.1,DY+3.2,.75,1.1,0)
        thin(-1.75,mul(TEAL,1.1),.17,4.7,3.4,1.0,True,1);thin(1.75,mul(MUST,.95),-.15,4.2,2.9,(1.25,.7,.55),False,2)
        # what they've done about it: a wedge of cushions where they touch, and one shared chimney
        [ball((.02+.1*sin(i*2),DY+3.6+.33*i,.55-.05*i),.3,'cloth' if i%2 else 'trim',8,5,1.1 if i%2 else (.8,.25,.3),(.9,.6,1.1)) for i in range(4)]
        sm=chimney(.0,-1.5,3.2,8.6,.72,.16);sweep([(-.75,5.9,1.05,.012),(0,5.55,1.2,.012),(.7,5.75,1.05,.012)],'iron',3,1.4,False);lantern((0,5.55,1.2),1.15,True,1.3,6,2);lantern((-2.55,2.95,1.35),.95,True,1.2,5,0)
        box((-2.62,2.95,1.15),(.08,.08,.5),'wood',0,.01,.8)
        railing([(-3.6,1.6),(-3.6,2.75),(-2.5,2.85)],lam={1:(.7,.7)});railing([(-.6,2.88),(1.0,2.9),(2.4,2.85),(3.62,2.75),(3.72,.2),(3.65,-2.3)],lam={3:(-.7,.7)})
        box((1.75,DY,1.75),(1.5,.08,.42),'wood',.05,.02,mul(DARKW,2.2));[box((1.75+s*.6,DY,1.75),(.1,.4,.36),'wood',0,.02,.9) for s in(-1,1)];box((1.75,DY+.38,1.75),(1.5,.08,.44),'wood',.02,.02,mul(DARKW,2.3));ball((1.35,DY+.56,1.75),.17,'skin',9,5,1.,(1,.8,1))
        bl=[[0,-.5,6.0,3.2]];st=[-1.6,2.1];w=(8,)
    deliver(which,bl,st,None,dict(water=WY,deck=DY,platform=[7.0,6.8] if which=='pond_house_a' else [7.5,5.7],smoke=[round(float(v),2) for v in sm]),ao=2.4,rays=20,ground=False,max_lights=6)
if which=='bank':
    for i in range(7):x=-1.75+.58*i;box((x,-1.5,.12*sin(i*2.3)),(.66,1.42+.12*sin(i*1.7),.62),'rock',.12*sin(i*3),.09,rng.uniform(.75,1.05))
    for i in range(5):x=-1.6+.8*i;box((x,-1.6,.55+.1*sin(i*3)),(.7,.85+.14*sin(i*2.2),.5),'rock',.3*sin(i*4),.09,mul(WET,2.2))
    for x,l in((-1.1,.5),(.6,.7),(1.5,.45)):sweep([(x,.02,-.2,.06),(x+.1,-.05,.4,.05),(x+.05,-.45,.62,.04),(x+.12*l,-.95,.8,.02)],'wood',5,.7)
    [card((rng.uniform(-1.9,1.9),.03,rng.uniform(-.45,.35)),(0,1,.2),.5,1 if i%3 else 0,rng.uniform(.6,.95)) for i in range(12)]
    deliver('bank',[[0,.5,4,1.2]],[0,-1.4],None,dict(water=WY,repeat=4),ao=.9,rays=12,ground=False)
if which=='lily_patch':
    for i in range(13):
        a=i*2.4;r=.36*sqrt(i)*1.25;x,z=r*sin(a)*1.25,r*cos(a);R=rng.uniform(.26,.52);m=9;cut_=rng.uniform(0,tau);c=[(.10,.36,.30),(.16,.46,.32),(.34,.20,.30),(.12,.30,.38)][i%4]
        for k in range(m):q=lambda j,s:(x+R*s*sin(cut_+.25+(tau-.5)*j/m),WY+.03+.006*(i%3)+(.035 if s==1 else 0),z+R*s*cos(cut_+.25+(tau-.5)*j/m));add('trim',[(x,WY+.03+.006*(i%3),z),q(k,1),q(k+1,1)],None,mul(c,1.15 if k%2 else .9))
        if i in(1,5,9):
            for l,(n,rr,h,t) in enumerate(((8,.2,.10,(1.25,.75,.35)),(6,.13,.17,(1.35,1.05,.6)))):
                for k in range(n):b=tau*k/n+l*.3;p=lambda s,o,y:(x+s*sin(b+o),WY+y,z+s*cos(b+o));two([p(.03,0,.06),p(rr*.7,.34,.06+h*.5),p(rr*1.15,0,.06+h),p(rr*.7,-.34,.06+h*.5)],'trim',t)
            ball((x,WY+.15,z),.05,'glow' if False else 'brass',6,4,1.3)
    [card((rng.uniform(-2,2),WY+.025,rng.uniform(-1.6,1.6)),(0,1,0),.36,0,.95) for _ in range(9)]
    deliver('lily_patch',[],[0,2],None,dict(water=WY),ao=.3,rays=6,ground=False)
if which=='punt':
    node('boat',(0,WY,0));L=1.9
    def hull(u,v):q=2*u-1;w=.62*(1-abs(q)**3.2*.45);return (L*q,WY-.12+.42*(1 if v in(0,1) else 0)+.16*abs(q)**3,w*(2*v-1) if v in(0,1) else w*.78*(4*v-2)*.5*2)
    for i in range(8):
        a,b=i/8,(i+1)/8;P=[[hull(u,v) for v in(0,.25,.75,1)] for u in(a,b)]
        for k in range(3):q=[P[0][k],P[1][k],P[1][k+1],P[0][k+1]];add('wood',q,None,mul((.42,.62,.66) if k!=1 else DARKW,1.3 if i%2 else 1.15));add('wood',[(p[0],p[1]-.02,p[2]*1.03) for p in q][::-1],None,mul((.20,.34,.40),1.))
    for s in(-1,1):sweep([(*(V(hull(u,(s+1)/2))+V((0,.02,0))),.045) for u in np.linspace(0,1,9)],'trim',5,CREAM)
    for s in(-1,1):x=s*L;sweep([(x,WY+.3,-.36,.05),(x*1.02,WY+.5,0,.06),(x,WY+.3,.36,.05)],'trim',5,CREAM)
    box((-.6,WY+.16,0),(.28,.05,1.05),'wood',0,.01,mul(DARKW,2));box((.7,WY+.16,0),(.28,.05,1.05),'wood',0,.01,mul(DARKW,2))
    sweep([(1.62,WY+.2,0,.04),(1.66,WY+1.5,0,.035),(1.4,WY+1.75,0,.03),(1.2,WY+1.7,0,.02)],'wood',5,.8);lantern((1.2,WY+1.7,0),.8,True,1.1,4.6,0);sweep([(-1.5,WY+.3,.5,.03),(.9,WY+.42,-.55,.028)],'wood',5,1.2)
    pumpkin((-.1,WY+.0,.12),.26,tint=1.);box((.15,WY+.0,-.25),(.4,.22,.34),'cloth',.4,.06);node()
    deliver('punt',[[0,0,3.8,1.2]],[0,1.6],{'rock':(5,{('boat','rotation'):lambda t:(.035*sin(tau*t),0,.012*sin(tau*t+1)),('boat','translation'):lambda t:(0,.02*sin(tau*2*t),0)},8,True)},dict(water=WY),ao=.8,rays=12,ground=False,max_lights=1)
if which=='float_lantern':
    node('float',(0,WY,0));P=[(.27*cos(tau*i/8),.27*sin(tau*i/8)) for i in range(8)];lathe([(.3,WY-.03),(.36,WY+.05),(.3,WY+.07),(.01,WY+.07)],'wood',8,tint=(1.,.8,.6));n=4;h=.42
    for i in range(n):
        a,b=pi/4+tau*i/n,pi/4+tau*(i+1)/n;r=.24;q=[(r*sin(a),WY+.07,r*cos(a)),(r*sin(b),WY+.07,r*cos(b)),(r*1.12*sin(b),WY+h,r*1.12*cos(b)),(r*1.12*sin(a),WY+h,r*1.12*cos(a))];add('glow',q,[GLASS(.25,.95),GLASS(.75,.95),GLASS(.75,.1),GLASS(.25,.1)]);sweep([(*q[0],.016),(*q[3],.016)],'wood',4,.8,False)
    sweep([(.27*sin(pi/4+tau*i/4),WY+h,.27*cos(pi/4+tau*i/4),.016) for i in range(5)],'wood',4,.8,False);LIGHTS.append([0,WY+.3,0,CANDLE,3.4,1.]);node()
    deliver('float_lantern',[],[0,1],{'bob':(4,{('float','translation'):lambda t:(0,.025*sin(tau*t),0),('float','rotation'):lambda t:(.04*sin(tau*t+1),0,.04*sin(tau*t))},6,True)},dict(water=WY),ao=.2,rays=6,ground=False,max_lights=1)
if which=='reeds':
    for i in range(22):
        a=i*2.4;r=.2*sqrt(i);x,z=r*sin(a)*1.6,r*cos(a);h=rng.uniform(.9,1.75);l=rng.uniform(-.3,.3);c=mul([(.16,.40,.32),(.30,.48,.26),(.52,.44,.22)][i%3],rng.uniform(.85,1.15));w=.05;P=[(x-w,WY-.2,z),(x+w,WY-.2,z),(x+l*.45+w*.8,WY+h*.6,z+.05),(x+l*.45-w*.8,WY+h*.6,z+.05)];two(P,'trim',c);two([P[3],P[2],(x+l,WY+h,z+.12)],'trim',mul(c,1.25))
        if i%4==0:sweep([(x+l*.8,WY+h*.95,z,.055),(x+l*.95,WY+h*1.2,z,.05)],'trim',6,(.42,.17,.09));sweep([(x,WY-.2,z,.016),(x+l*.95,WY+h*1.32,z,.01)],'trim',3,(.4,.45,.25),False)
    deliver('reeds',[],[0,1.4],None,dict(water=WY),ao=.6,rays=8,ground=False)
if which=='stoop':
    PF=.55
    for i in range(3):y=PF*(3-i)/3;box((0.02*sin(i*4),0,.45+.38*i),(1.9+.12*i,y,.42+(.5 if i==0 else 0)),'rock',.02*sin(i*5),.05,1.0+.08*i);box((0,y-.0,.45+.38*i),(1.86+.12*i,.07,.46+(.5 if i==0 else 0)),'wood',.02*sin(i*7),.02,mul(DARKW,1.9))
    for s in(-1,1):post(s*1.12,.62,0,1.5,.07);post(s*1.25,1.42,0,1.05,.06);sweep([(s*1.12,1.42,.62,.045),(s*1.25,.98,1.42,.045)],'trim',5,CREAM)
    box((1.95,.36,.5),(1.25,.08,.42),'wood',-.05,.02,mul(DARKW,2.2));[box((1.95+s*.48,0,.5),(.1,.36,.36),'wood',0,.02,.9) for s in(-1,1)];box((1.95,.4,.28),(1.25,.5,.07),'wood',-.05,.02,mul(EMBER,.75));ball((2.3,.54,.5),.15,'cloth',8,5,1.1,(1.3,.7,1))
    sweep([(-1.75,.02,.72,.03),(-1.62,1.35,.3,.028)],'wood',5,1.3);[sweep([(-1.75+.03*k,.32,.70,.02),(-1.77+.09*k,.0,.76,.012)],'straw',3,(1.1,.9,.6)) for k in range(-3,4)]      # a broom
    pumpkin((-1.32,0,1.55),.36,tint=1.);lantern((1.12,1.72,.62),.85,True,1.1,4.8,1);leaves(.2,1.9,.9,10);bush((-1.7,.2,1.1),(.35,.3,.3),8,None,.4,.5)
    deliver('stoop',[[0,.7,2.7,1.6],[1.95,.45,1.3,.6]],[0,2.4],None,dict(porch=PF),ao=1.,rays=14,max_lights=1)
if which=='street_run':
    # crooked paving, 5 wide, 4 long (along z). Stones are thick only at the rim, and the middle one has a face nobody noticed
    N=0
    for j in range(7):
        z=-2+4*(j+.5)/7;x=-2.45+.2*sin(j*5)
        while x<2.4:
            w=min(rng.uniform(.5,1.0),2.5-x);w=max(w,.35);cx=x+w/2;e=abs(cx)/2.5;y=.05+.02*sin(j*3+cx*4)-.03*e;c=mul([(.42,.50,.58),(.52,.50,.60),(.40,.56,.56),(.60,.52,.54)][(N*7+j)%4],rng.uniform(.8,1.15));box((cx,y-.12,z+rng.uniform(-.03,.03)),(w-.05,.12,.53),'rock',rng.uniform(-.06,.06),.035,mul(c,1.7));x+=w;N+=1
    for s in(-1,1):[box((s*(2.62+.05*sin(i*3)),-.08,-1.75+.58*i),(.26,.24,.52),'rock',.08*sin(i*4),.05,.95) for i in range(7)]
    leaves(-1.9,.3,1.0,7,.05);leaves(2.0,-1.0,.8,6,.05)
    deliver('street_run',[],[0,0],None,dict(repeat=4,width=5),ao=.4,rays=8,ground=False)
if which=='street_arch':
    BK=(.60,.46,.50)
    for s in(-1,1):
        P=curve([(s*3.3,-.3,0),(s*3.15,1.2,.1),(s*3.35,2.6,-.05),(s*2.6,4.1,.05),(s*1.1,5.0,-.05*s),(s*-.6,5.15,.1*s),(s*-1.7,4.7,.18*s)],4);sweep([(*p,r) for p,r in zip(P,np.linspace(.42,.09,len(P)))],'wood',9,BK)
        for a in range(5):q=a*1.25+.4;sweep([(s*3.3,.35,0,.24),(s*3.3+.55*sin(q),.1,.55*cos(q),.16),(s*3.3+1.0*sin(q),-.12,1.0*cos(q),.05)],'wood',6,BK)
        for x,y,z,x2,y2,z2 in((3.35,2.7,0,4.3,3.7,.4),(2.7,4.0,0,3.3,5.2,-.4),(1.4,4.9,0,1.8,5.9,.3)):sweep([(s*x,y,z,.13),(s*(x+x2)/2,(y+y2)/2+.15,(z+z2)/2,.09),(s*x2,y2,z2,.03)],'wood',6,BK)
        for c,r,n in(((4.3,3.9,.4),(.9,.6,.8),34),((3.2,5.3,-.3),(1.0,.65,.85),40),((1.5,5.9,.2),(1.05,.6,.8),40)):ember((s*c[0],c[1],c[2]),r,n,.78)
        # the knot in each trunk is a keyhole
        M=flat((s*3.22,1.55,.36));add('glow',[M(.085*cos(q),.085*sin(q)+.06,.03) for q in np.linspace(0,tau,9)[:-1]],[PLAIN(.5,.5)]*8);add('glow',[M(-.045,.0,.03),M(.045,.0,.03),M(.08,-.2,.03),M(-.08,-.2,.03)],[PLAIN(.5,.5)]*4)
    for x,k,s in((-1.7,0,1.15),(-.55,1,.95),(.6,2,1.25),(1.75,0,1.0)):y=4.75-.12*abs(x);sweep([(x,y,.05,.012),(x,y-.5-.2*(k==1),.05,.012)],'iron',3,1.4,False);lantern((x,y-.5-.2*(k==1),.05),s,True,1.2,5.6,k)
    leaves(-3.2,.9,1.2,16);leaves(3.2,.9,1.2,16);leaves(0,0,2.4,10)
    deliver('street_arch',[[-3.3,0,1.2,1.2],[3.3,0,1.2,1.2]],[0,1.5],None,dict(opening=5.2),ao=1.8,rays=16,max_lights=4)
