"""The gate over the Lantern Steps and the things that carry the red rope down them.
city_gate: two towers that lean together like old friends, an arch 9 m clear between them, lantern chains. The street climbs
to the north, so both feet reach 3 m below y=0. rope_post, rope_ring: hold the red rope at hip height (rope at y 1.0; JSON `rope`).
brass_line: the old tide line, a brass strip 9 m wide let into one step. lamp_boat: a paper lamp on a leaf of wood, very light.
Run: gate.py [city_gate rope_post rope_ring brass_line lamp_boat]"""
import sys,subprocess
which=sys.argv[1:]
if len(which)!=1:
    for w in which or ['city_gate','rope_post','rope_ring','brass_line','lamp_boat']:
        if subprocess.run([sys.executable,__file__,w]).returncode:sys.exit(1)
    sys.exit()
import grand as g
from grand import *
which=which[0];D=math.radians
if which=='city_gate':
    rng.seed(3);X0=7.15
    for s,H,h in((-1,11.4,5.2),(1,9.6,4.7)):
        x=s*X0;r=2.25;M=turret(x,0,r,-3,H,h,.85,(-s*1.5,.25),20,(.1,5.2,H-2.7),flare=.35,nu=14,rows=9)
        lathe([(r+.35,-3),(r+.35,.1),(r+.22,.35)],'stone',20,(x,0,0))
        for v,u,hh in((1.1,0,2.1),(6.3,0,2.0),(H-2.2 if s<0 else H-2.3,0,1.25)):window(M,u,v,1.0 if hh>1.5 else .8,hh,th=.27,n=7,box_=hh>2.05,shutters=5<v<8)
        window(M,-s*2.6,6.4,.8,1.5,n=5,bevel=0);window(M,s*2.9,2.2,.8,1.6,n=5,bevel=0)
        # a guard's balcony hangs on the outer shoulder
        for i in range(9):
            a=D(-60+15*i);p=(x+(r+.72)*sin(a),5.4,(r+.72)*cos(a));lathe([(.08,0),(.14,.2),(.07,.44),(.11,.62)],'trim',5,p)
        lathe([(r,4.7),(r+.6,5.05),(r+.95,5.15),(r+.98,5.38),(r,5.42)],'trim',9,(x,0,0),D(-64),D(64))
        lathe([(r+.55,6.02),(r+.55,6.2),(r+.9,6.2),(r+.9,6.02),(r+.55,6.02)][::-1],'trim',9,(x,0,0),D(-64),D(64))
        for i in range(7):a=D(-54+18*i);card((x+(r+.88)*sin(a),6.12,(r+.88)*cos(a)),(sin(a),.7,cos(a)),.9,rng.choice([0,2,3,0]),.98)
        for k in(-1,1):lamp(bracket(tuple(M(k*1.25,4.2,-.05)),tuple(M_normal(M,k*1.25,4.2)),1.05),1.15,1.15,radius=7)
        vine(M,[(s*2.3,0),(s*1.9,2.4),(s*2.2,4.2),(s*2.0,6.8)],.42,.17,.95,.72)
        for c in((s*10.2,.35,1.0),(s*9.9,.3,2.6)):bush(c,(.9,.7,.8),30,None,.65,.85)
    # the arch: two rings of stone, a gallery of little arches over it, a tiled ridge, and the keystone bell-less yoke
    A=flat((0,0,.95));r=4.62;hs=3.6;n=16;arc=[(r*cos(pi*i/n),hs+r*.92*sin(pi*i/n)) for i in range(n+1)];top=10.15
    tp=lambda x:top+.55*cos(x/5*pi/2)
    for w,sg,b in((0,1,A),(0,-1,flat((0,0,-.95)))):
        f=(lambda p,sg=sg:V((p[0],p[1],.95*sg)))
        for a,b_ in zip(arc,arc[1:]):
            for k in range(2):
                ya,yb=a[1]+(tp(a[0])-a[1])*k/2,b_[1]+(tp(b_[0])-b_[1])*k/2;yc,yd=a[1]+(tp(a[0])-a[1])*(k+1)/2,b_[1]+(tp(b_[0])-b_[1])*(k+1)/2
                q=[(b_[0],yb),(a[0],ya),(a[0],yc),(b_[0],yd)];add('stone',[f(p) for p in (q if sg>0 else q[::-1])],[(p[0]/5,-p[1]/5) for p in (q if sg>0 else q[::-1])])
    for a,b in zip(arc,arc[1:]):add('trim',[(b[0],b[1],.95),(b[0],b[1],-.95),(a[0],a[1],-.95),(a[0],a[1],.95)],None,.92)
    P=lambda R,t:(R*cos(t),hs+R*.92*sin(t));nv=19
    for i in range(nv):
        a,b=pi*i/nv,pi*(i+1)/nv;k=.08*(i%2);mid=i==nv//2;th=(.78 if not mid else 1.25)+.1*(i%2)
        for M,w1 in((A,.32),(flat((0,0,-.95),pi),.2)):
            if w1==.2 and i%2:continue
            prism(M,[P(r-.03,a+.004),P(r+th,a+.004),P((r+th)*1.004,(a+b)/2),P(r+th,b-.004),P(r-.03,b-.004)],-.1,w1+k+(.16 if mid else 0),'trim',.06)
    # the keystone holds a brass bell with a loop of red rope round it, tied shut
    Mk=lambda u,v,w=0:A(u,hs+4.62*.92+.6+v,.58+w)
    b=[(.0,.52),(.13,.5),(.26,.36),(.32,.05),(.42,-.25),(.58,-.42)];prism(Mk,[(-x,y) for x,y in b[::-1]]+b[1:],0,.2,'brass',.07,1.05);ball(tuple(Mk(0,-.5,.1)),.13,'brass',7,4)
    for y in(.12,-.02):rope([Mk(-.46,y-.02,.0),Mk(-.4,y,.2),Mk(0,y-.04,.3),Mk(.4,y,.2),Mk(.46,y-.02,.0)],.075,6,2,1.1)
    rope([Mk(.05,.05,.3),Mk(.28,.2,.42),Mk(.2,-.1,.42),Mk(-.1,.02,.4),Mk(-.16,-.3,.36),Mk(-.1,-.62,.34)],.07,6,3,1.15)
    # walk on top, roofed
    for sg in(1,-1):
        M=flat((0,0,.95*sg),0 if sg>0 else pi)
        for i in range(12):a,b=-4.7+9.4*i/12,-4.7+9.4*(i+1)/12;prism(M,[(a,tp(a)-.02),(b,tp(b)-.02),(b,tp(b)+.3),(a,tp(a)+.3)],-.1,.3,'trim',.05)
    for i in range(7):
        x=-3.9+1.3*i;y=tp(x)+.3
        for z in(.85,-.85):lathe([(.22,0),(.22,.12),(.13,.25),(.12,1.15),(.24,1.42),(.24,1.5)],'trim',7,(x,y,z))
    for i in range(6):
        x=-3.25+1.3*i;y=tp(x)+.3
        if i%2==0:lamp((x,y+.35,0),.95,.8,radius=4.5)
    ry=lambda x:top+2.35+.55*cos(x/5*pi/2)
    for s in(1,-1):
        tiles((lambda a,b,s=s:((-4.75+9.5*a)*s,ry((-4.75+9.5*a))+1.15*b-.12*sin(b*pi),s*(1.55-1.5*b))),8,4,9.5,1.9,.11)
        for i in range(8):a,b=-4.7+9.4*i/8,-4.7+9.4*(i+1)/8;add('wood',[(a,ry(a)-.22,s*1.4),(b,ry(b)-.22,s*1.4),(b,ry(b)+.02,s*1.52),(a,ry(a)+.02,s*1.52)][::s],None,.85);add('wood',[(b,ry(b)-.2,s*1.4),(a,ry(a)-.2,s*1.4),(a,ry(a)-.05,0),(b,ry(b)-.05,0)][::s],None,.6)
    sweep([(x,ry(x)+1.2,0,.19) for x in np.linspace(-4.8,4.8,9)],'trim',6,1.05)
    # lantern chains: three swags, low in the middle, that sway together
    node('chains',(0,8.2,1.5),None,None)
    def swag(p,q,drop,cnt,sc,z):
        P=[(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t-drop*4*t*(1-t),z+.0) for t in np.linspace(0,1,13)];sweep([(*x,.045) for x in P],'iron',4,2.)
        for i in range(cnt):
            t=(i+1)/(cnt+1);x,y=p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t-drop*4*t*(1-t);lamp((x,y-1.12*sc-.12,z),sc,.95,radius=6.5);sweep([(x,y,z,.02),(x,y-.2,z,.02)],'iron',3)
    swag((-4.75,8.1),(4.75,7.6),1.5,5,1.05,1.75)
    swag((-4.9,6.3),(-2.6,8.55),.35,1,.8,1.9);swag((4.9,5.9),(2.7,8.45),.35,1,.8,1.9)
    node()
    for s,y in((-1,8.35),(1,7.6)):banner(round_(2.25,0,s*X0,0),-s*1.45,y+.6,1.0,2.9,.4)
    g.warp=lambda p:(p[0]-(1 if p[0]>0 else -1)*.055*max(0,p[1]-1)**1.15*min(1,abs(p[0])/6)+.0,p[1]+.05*sin(p[0]*.8),p[2])
    deliver('city_gate',[[-7.15,0,5.2,5.0],[7.15,0,5.2,5.0]],[0,4.5],{'sway':(4,{('cloth','weights'):lambda t:(sin(tau*t),cos(tau*t)),('chains','rotation'):lambda t:(.05*sin(tau*t),0,.012*sin(tau*t+1))},8,True)},dict(clear=9,sunk=3),max_lights=8,ao=3,rays=20)
if which=='rope_post':
    rng.seed(2);lathe([(.24,-.35),(.24,.1),(.17,.2)],'trim',8);lathe([(.12,.1),(.1,.3),(.085,.8),(.12,1.12)],'iron',7,tint=1.8)
    lathe([(.0,1.42),(.1,1.38),(.14,1.28),(.1,1.17),(.13,1.1)][::-1],'brass',8)
    t=np.linspace(0,tau,13);sweep([(.0,1.0+.13*sin(a),.17+.13*cos(a),.028) for a in t],'brass',5,caps=False)
    rope([(-.32,1.0,.17),(-.1,1.0,.17),(.1,1.0,.17),(.32,1.0,.17)],.062,6,1,caps=True)
    lathe([(.13,.55),(.16,.6),(.13,.65)],'brass',7)
    deliver('rope_post',[[0,0,.5,.5]],[0,1],None,dict(rope=dict(at=[0,1.0,.17],radius=.062)),ao=1,rays=32)
if which=='rope_ring':
    prism(flat((0,1.0,0)),[(.17*cos(tau*i/8),.17*sin(tau*i/8)) for i in range(8)],0,.07,'iron',.03,1.8)
    for a in(.8,2.4,4.0,5.6):ball((.11*cos(a),1+.11*sin(a),.075),.022,'brass',5,3)
    t=np.linspace(0,tau,13);sweep([(0,1.0+.14*sin(a),.18+.14*cos(a),.03) for a in t],'brass',5,caps=False);rope([(-.3,1.0,.2),(-.1,1.0,.2),(.1,1.0,.2),(.3,1.0,.2)],.062,6,1)
    deliver('rope_ring',[],[0,1],None,dict(rope=dict(at=[0,1.0,.2],radius=.062),wall=True),ao=1,rays=32,ground=False)
if which=='brass_line':
    # brass worn bright in the middle, dull at the walls, with a hundred years of small scratches: the marks of who stood where
    rng.seed(9);N=22
    for i in range(N):
        a,b=-4.5+9*i/N,-4.5+9*(i+1)/N;m=(a+b)/2;w=.075+.012*sin(i*2.1);t=.75+.4*math.exp(-(m/2.2)**2)+rng.uniform(-.06,.06)
        P=[(a+.01,-.02),(b-.01,-.02)]
        for (z0,y0),(z1,y1),k in(((w,-.03),(w-.02,.022),.8),((w-.02,.022),(-w+.02,.022),1.1),((-w+.02,.022),(-w,-.03),.6)):
            add('brass',[(a+.006,y0,z0),(b-.006,y0,z0),(b-.006,y1,z1),(a+.006,y1,z1)],None,t*k)
        if i%3==1:ball((m,.022,0),.026,'brass',6,3,1.25,(1,.5,1))
    for i in range(46):
        x=rng.uniform(-4.2,4.2);z=rng.uniform(-.045,.045);l=rng.uniform(.04,.11);a=rng.uniform(-.5,.5)+(pi/2 if i%4==0 else 0);w=.004
        dx,dz=cos(a)*l/2,sin(a)*l/2;add('iron',[(x-dx+dz*.08,.0245,z-dz-w),(x-dx-dz*.08,.0245,z-dz+w),(x+dx,.0245,z+dz+w),(x+dx,.0245,z+dz-w)],None,1.6)
    for i in range(9):                                       # tally marks somebody kept beside it
        x=1.4+.07*i;add('iron',[(x,.0245,.04),(x+.012,.0245,.04),(x+.02,.0245,-.035),(x+.008,.0245,-.035)],None,1.2)
    deliver('brass_line',[],[0,1],None,dict(width=9),ao=.5,rays=8,ground=False)
if which=='lamp_boat':
    # under 120 triangles: a folded boat of pale paper round one warm light
    L=[(-.3,.15,0),(0,.075,.15),(.3,.15,0),(0,.075,-.15)];K=[(-.12,0,0),(.12,0,0)]
    hull=[((-.33,.17,0),(-.13,0,0),(0,.1,.16)),((-.13,0,0),(.13,0,0),(0,.1,.16)),((.13,0,0),(.33,.17,0),(0,.1,.16)),((-.13,0,0),(-.33,.17,0),(0,.1,-.16)),((.13,0,0),(-.13,0,0),(0,.1,-.16)),((.33,.17,0),(.13,0,0),(0,.1,-.16))]
    for t in hull:add('trim',t,None,1.05,True);add('trim',t[::-1],None,.95,True)
    pr=[(.075,.05),(.115,.13),(.12,.25),(.09,.34)];n=6
    for a,b in zip(pr,pr[1:]):
        for i in range(n):
            t0,t1=tau*i/n,tau*(i+1)/n;v0,v1=(a[1]-.05)/.29,(b[1]-.05)/.29
            add('glow',[(a[0]*sin(t0),a[1],a[0]*cos(t0)),(a[0]*sin(t1),a[1],a[0]*cos(t1)),(b[0]*sin(t1),b[1],b[0]*cos(t1)),(b[0]*sin(t0),b[1],b[0]*cos(t0))],[GLASS(.25,v0),GLASS(.75,v0),GLASS(.75,v1),GLASS(.25,v1)])
    add('glow',[(.09*sin(tau*i/n),.34,.09*cos(tau*i/n)) for i in range(n)],[GLASS(.5+.3*sin(tau*i/n),.45+.3*cos(tau*i/n)) for i in range(n)]);LIGHTS.append([0,.22,0,'#ffa23c',1.2,.8])
    deliver('lamp_boat',[],[0,1],None,dict(waterline=.06,copies='hundreds'),ao=.4,rays=16,ground=False)
