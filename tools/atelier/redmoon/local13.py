"""local13_hall: the hall of Things That Go Bump, Local 13. It stands on the floor of the bay, dry inside. No roof, the south wall is cut low.
Inside x -9..9, z -6.5..6.5. One clip, `live` (16 s): fish, the big fish who looks in, the thing in the bathtub, the coat rack, candles."""
from room import *
seed(1313)
X,Z0,Z1,H=9.0,-6.5,6.5,4.7
WX,WY,WR=0.0,2.55,1.72                                             # the round window
mark('the bay floor around it, shining by itse')
# ---------------------------------------------------------------- the bay floor around it, shining by itself
def sand(x,z):return -.25+.22*sin(x*.9+z*.6)+.16*sin(z*1.7-x*.5)+.5*smooth(-9,-13,z)
def sea(x,z):
    d=max(abs(x)-X,(-z)-6.5,z-Z1,0);near=1-smooth(.5,5.5,d);w=.5*max(0,1-abs(x)/6)*(z<-6);r=.09*sin(x*2.6+z*1.3)*sin(z*2.9-x*.8);return .08+.42*near+.3*w*near+r*near
gx=[-15,-13.2,-11.8,-10.6,-9.6]+[-8+2*i for i in range(9)]+[9.6,10.6,11.8,13.2,15];gz=[-13.4,-12.2,-11.1,-10.1,-9.2,-8.4,-6.9]+[-5+2*i for i in range(6)]+[6.9,8.6,10.2]
with node('shell'):
    for a,b in zip(gx,gx[1:]):
        for c,d in zip(gz,gz[1:]):
            if abs((a+b)/2)<9.3 and -6.6<(c+d)/2<6.4:continue
            P=[(a,d),(b,d),(b,c),(a,c)];add([(x,sand(x,z),z) for x,z in P],'lit',[tint('deep',sea(x,z)) for x,z in P],reg='pave',sm=True,ao=0,along=(1,0,0))
    # ---------------------------------------------------------------- floor
    def fl(x,z):return .06*max(0,1-math.hypot(x,z+1.5)/7)-.10*smooth(6.5,9,abs(x))
    planks(-X,X,Z0,Z1,w=.5,v=.56,shade=fl)
    # ---------------------------------------------------------------- north wall
    w=Wall((-X,0,Z0),2*X,H);w.back(v=.84)
    cu=X+WX;w.hole(cu-WR-.42,cu+WR+.42,WY-WR-.42,WY+WR+.42)
    # the hole in the wall: back() is one sheet, so leave the round part open
    k=[f for f in faces if f['m']=='stone' and all(abs(p.z-Z0)<1e-6 for p in f['P'])]
    for f in k:
        if any(abs(p.x-WX)<WR+.7 and abs(p.y-WY)<WR+.7 for p in f['P']):faces.remove(f)
    n=28
    for i in range(n):                                             # plaster from the circle out to a square
        a0,a1=tau*i/n,tau*(i+1)/n;q=lambda a,r:w.at(cu+cos(a)*r,WY+sin(a)*r);S=lambda a:3.4/max(abs(cos(a)),abs(sin(a)))
        def out(a):x,y=cos(a)*S(a),sin(a)*S(a);return w.at(cu+min(2.95,max(-2.95,x)),min(H,max(0,WY+y)))
        add([q(a0,WR),out(a0),out(a1),q(a1,WR)],'stone',[tint('stone',.8)]*4,reg='plaster')
    n=18
    for i in range(n):                                             # ring of big stones, a brass ring inside
        a0,a1=tau*i/n+.018,tau*(i+1)/n-.018;R1=WR+rng.uniform(.34,.46);v=.80+J(.1);m=(a0+a1)/2;pt=lambda r,a,d:w.at(cu+cos(a)*r,WY+sin(a)*r,d)
        f=[pt(WR+.1,a0+.02,.3),pt(R1-.04,a0+.02,.3),pt(R1-.04,a1-.02,.3),pt(WR+.1,a1-.02,.3)];b=[pt(WR+.02,a0,-.1),pt(R1,a0,0),pt(R1,a1,0),pt(WR+.02,a1,-.1)]
        for j in range(4):l=(j+1)%4;add([b[j],b[l],f[l],f[j]],'stone',[tint('stone',v-.3)]*2+[tint('stone',v+.14*sin(m)*(1 if j==1 else -1 if j==3 else 0)+.03)]*2)
        add(f,'stone',[tint('stone',v+.07*sin(m)) for _ in f])
    tube([w.at(cu+cos(tau*i/28)*(WR+.03),WY+sin(tau*i/28)*(WR+.03),.26) for i in range(29)],.085,pal='brass',v=.6,n=5,caps=False)
    for i in range(12):a=tau*(i+.5)/12;ball(w.at(cu+cos(a)*(WR+.04),WY+sin(a)*(WR+.04),.36),.05,pal='brass',v=.8,n=5,m=3)
    for a in(.0,tau/3,2*tau/3):
        A=a+pi/2;tube([w.at(cu+cos(A)*.52,WY+sin(A)*.52,.12),w.at(cu+cos(A)*WR,WY+sin(A)*WR,.12)],.042,pal='brass',v=.55,n=5,caps=False)
    tube([w.at(cu+cos(tau*i/18)*.52,WY+sin(tau*i/18)*.52,.12) for i in range(19)],.042,pal='brass',v=.62,n=5,caps=False)
    # wainscot of old painted boards, the door, stones showing through the plaster
    DU=2.05;w.hole(DU-.95,DU+.95,0,2.9);w.hole(12.0,15.0,1.35,3.55)
    boards(w,0,2*X,.0,1.12,step=.34,v=.6,skip=lambda u:abs(u-DU)<.95)
    w.hole(0,2*X,0,1.24)
    w.blocks(cell=(.52,.4),v=.76,deep=.08,wide=(1,3),tall=(1,1),cut=False,keep=lambda u,v:.85 if v>4.1 else .30)
    w.arch(DU,.36,1.3,2.25,ring=.28,deep=.24,n=7);w.door(DU,.36,1.3,2.25,d=.05,mat='cloth',pal='cloth',v=.66,planks=5,reg='slat')
    # ship's ribs hold the wall up
    for x in(-8.75,-3.55,3.45,8.75):
        for y0,y1,d0,d1 in((0,2.4,.22,.2),(2.4,3.7,.2,.34),(3.7,4.62,.34,.86)):bar((x,y0,Z0+d0),(x,y1,Z0+d1),.3,.34,v=.48+J(.05),upv=(0,0,1))
        rock((x,0,Z0+.3),(.46,.22,.5),v=.7,bevel=.05)
    bar((-X,3.86,Z0+.14),(-WR-.75,3.86,Z0+.14),.14,.16,v=.5);bar((WR+.75,3.86,Z0+.14),(X,3.86,Z0+.14),.14,.16,v=.5)
    # side walls step down toward the south
    top=lambda z:.62+(H-.62)*(1-smooth(-5.4,3.4,z))
    for sd in(-1,1):
        e=Wall((-X,0,Z1),Z1-Z0,H,90,top=lambda u:top(Z1-u)-.1) if sd<0 else Wall((X,0,Z0),Z1-Z0,H,270,top=lambda u:top(Z0+u)-.1)
        e.back(v=.72);boards(e,0,13,.0,.62,step=.4,v=.54,cap=False);e.hole(0,13,0,.62);e.blocks(cell=(.55,.42),v=.7,deep=.07,wide=(1,3),tall=(1,1),cut=False,keep=lambda u,v:.5)
        z=Z0
        while z<Z1-.05:
            L=min(rng.uniform(.75,1.1),Z1-z);L=Z1-z if Z1-z-L<.4 else L;h=top(z+L/2);rock((sd*(X+.33),h-.34,z+L/2),(.72,.36,L-.02),v=.78+J(.1),bevel=.07,jit=.02)
            xo=sd*(X+.62);q=[(xo,-.4,z+L*(sd>0)),(xo,-.4,z+L*(sd<0)),(xo,h-.3,z+L*(sd<0)),(xo,h-.3,z+L*(sd>0))];add(q,'stone',[tint('stone',.14)]*2+[tint('stone',.42+J(.05))]*2,reg='stone')
            z+=L
    x=-X-.7
    while x<X+.7-.05:                                              # low south wall
        L=min(rng.uniform(.8,1.3),X+.7-x);L=X+.7-x if X+.7-x-L<.5 else L;rock((x+L/2,-.35,Z1+.3),(L-.02,.62+J(.05),.62),v=.72+J(.1),bevel=.08,jit=.02);x+=L
    x=-X-.7
    while x<X+.65:                                                 # top of the north wall, thick, with barnacles and weed on it
        L=min(rng.uniform(.8,1.3),X+.7-x);L=X+.7-x if X+.7-x-L<.5 else L;rock((x+L/2,H-.3,Z0-.24),(L-.02,.36+J(.03),.96),v=.8+J(.1),bevel=.08,jit=.02);x+=L
    for i in range(9):
        x=rng.uniform(-9.4,9.4);z=Z0-.24+J(.36);r=rng.uniform(.04,.085);turn([(0,r,.5),(r*.9,r*.55,.86),(r*.8,r*.35,.2)],pal=rng.choice(['cream','cream','bloom']),n=5,at=(x,H+.04,z),caps=(False,True))
    for x,z in((-6.2,Z0-.2),(5.6,Z0-.3)):                           # a starfish, waving at nobody
        t=rng.random();P=[(cos(tau*i/10+t)*(.34 if i%2 else .13),sin(tau*i/10+t)*(.34 if i%2 else .13)) for i in range(10)]
        for i in range(10):j=(i+1)%10;add([(x,H+.17,z),(x+P[j][0],H+.07,z+P[j][1]),(x+P[i][0],H+.07,z+P[i][1])],'paint',[tint('reef',.75),tint('reef',.52),tint('reef',.52)],reg='plain')
mark('weed and coral outside, seen over the wa')
# ---------------------------------------------------------------- weed and coral outside, seen over the walls and through the window
def weed(x,z,h,s=.16,pal='kelp',v=.5):
    y=sand(x,z);n=5;b=J(.5);P=[(x+b*sin(i*.9)*.35,y+h*i/n,z+.12*sin(i*1.7+x)) for i in range(n+1)]
    for i in range(n):
        s0,s1=s*(1-(i/n)**2*.8),s*(1-((i+1)/n)**2*.95);a,c=Vector(P[i]),Vector(P[i+1]);add([a-Vector((s0,0,-.04)),a+Vector((s0,0,.04)),c+Vector((s1,0,.04)),c-Vector((s1,0,-.04))],'lit',[tint(pal,v-.25+.5*i/n)]*2+[tint(pal,v-.25+.5*(i+1)/n)]*2,reg='cloth',ao=0)
        if i in(1,2,3):
            for sd in(-1,1):p=a.lerp(c,.4);add([p,p+Vector((sd*s*3.2,.34,.1)),p+Vector((sd*s*1.2,.34,.05))][::sd],'lit',[tint(pal,v-.1),tint(pal,v+.3),tint(pal,v+.1)],reg='cloth',ao=0)
for x,z,h in((-9.9,-8.0,4.8),(-8.4,-8.6,5.6),(-7.6,-8.2,4.6),(-3.2,-8.3,3.4),(-2.0,-9.4,2.4),(3.6,-8.4,3.8),(5.2,-8.9,5.2),(6.4,-8.3,4.6),(9.8,-8.2,4.6),(-10.8,-4.5,3.6),(10.9,-4.8,3.8),(11.3,-1.5,2.6),(10.9,3.3,1.8),(-11.3,5.6,1.2),(11.2,6.4,1.3)):weed(x,z,h,v=.46+J(.08))
def coral(x,z,s,pal,v):
    y=sand(x,z)
    for i in range(4):a=tau*i/4+J(.4);l=s*rng.uniform(.7,1.2);tube([(x,y,z,.09*s),(x+cos(a)*.2*s,y+l*.5,z+sin(a)*.2*s,.075*s),(x+cos(a+.4)*.42*s,y+l,z+sin(a+.4)*.42*s,.055*s)],.07*s,mat='lit',pal=pal,v=v,n=4)
for x,z,s,p in((-1.2,-8.0,.95,'reef'),(1.3,-8.2,1.1,'plum'),(.2,-9.3,1.3,'reef'),(-10.4,.4,1.1,'reef'),(10.6,.9,1.2,'plum'),(-5.8,-8.0,1.4,'plum'),(7.4,-7.9,1.2,'reef'),(-10.6,5.0,.9,'plum'),(10.7,5.2,.9,'reef')):coral(x,z,s,p,.6)
for x,z,r in((-.5,-8.7,.34),(.8,-7.8,.24),(-10.2,-1.0,.5),(10.4,-3,.45),(1.9,-8.6,.4)):ball((x,sand(x,z)+r*.3,z),(r,r*.7,r),mat='lit',pal='deep',v=.36,n=8,m=5)
for f in faces:
    if f['m']=='lit':f['ao']=0
# a sunken anchor nobody came back for, seen in the window
tube([(-.95,.1,-8.9),(-.75,1.5,-8.7)],.07,mat='lit',pal='deep',v=.3,n=6);tube([(-1.5,.55,-8.75),(-1.3,.15,-8.8),(-.95,.0,-8.85),(-.55,.1,-8.8),(-.3,.45,-8.7)],.08,mat='lit',pal='deep',v=.3,n=6)
# fish
def fishy(at,L,pal,v,face=1,mat='lit',fin='reef'):
    """A cheerful round fish looking along +x (face=1)."""
    x,y,z=at;rows=[]
    for u,h in((-.5,.05),(-.34,.13),(-.1,.27),(.15,.31),(.36,.22),(.5,.07)):rows.append([((x+u*L*face,y+sin(tau*k/7)*h*L,z+cos(tau*k/7)*h*L*.5),tint(pal,v+.24*sin(tau*k/7))) for k in range(7)])
    loft(rows,mat,'plain',(True,True));f=face
    for sd in(1,-1):
        add([(x-.46*L*f,y,z),(x-.8*L*f,y+.26*L,z),(x-.68*L*f,y,z),(x-.8*L*f,y-.26*L,z)][::sd],mat,[tint(fin,.6),tint(fin,.8),tint(fin,.6),tint(fin,.8)],reg='plain')
        add([(x-.16*L*f,y+.26*L,z),(x+.2*L*f,y+.28*L,z),(x-.1*L*f,y+.48*L,z)][::sd],mat,[tint(fin,.55),tint(fin,.6),tint(fin,.85)],reg='plain')
        e=(x+.32*L*f,y+.08*L,z+sd*.115*L);ball(e,.06*L,mat=mat,pal='cream',v=.95,n=5,m=3);ball((e[0]+.01*L*f,e[1],e[2]+sd*.035*L),.034*L,mat=mat,pal='iron',v=.05,n=4,m=2)
sch=[]
for i,(L,p,v) in enumerate(((.42,'reef',.72),(.36,'brass',.72),(.3,'reef',.62))):
    nm=f'fish{i}';sch.append(nm)
    with node(nm,(0,1.3,-8.0-.25*i)):
        for dx,dy,dz in((0,0,0),(-.7,.22,-.2),(-.55,-.3,.12))[:3-i//2]:fishy((dx,1.3+dy,-8.0-.25*i+dz),L*rng.uniform(.8,1.1),p,v)
# the big one who comes by to look in. It is worried about them.
with node('bigfish',(0,1.75,-8.15)):
    c=Vector((0,1.75,-8.15));rows=[]
    for u,h in((-.62,.06),(-.46,.2),(-.2,.42),(.1,.52),(.34,.46),(.5,.3),(.56,.14)):rows.append([(c+Vector((cos(tau*k/12)*h*1.05,sin(tau*k/12)*h,u*1.15)),tint('plum',.56+.3*sin(tau*k/12)+(.1 if u>.3 else 0))) for k in range(12)])
    loft(rows,'lit','plain',(True,True))
    for sd in(-1,1):
        e=c+Vector((sd*.24,.24,.52));ball(e,.15,mat='lit',pal='cream',v=.97,n=10,m=6);ball(e+Vector((-sd*.02,-.02,.115)),.075,mat='lit',pal='iron',v=.04,n=7,m=4);ball(e+Vector((-.03,.04,.18)),.022,mat='lit',pal='cream',v=1,n=4,m=3)
        tube([e+Vector((-sd*.13,.22,.04)),e+Vector((sd*.0,.19,.1)),e+Vector((sd*.14,.1,.06))],.03,mat='lit',pal='plum',v=.25,n=4)   # brows
        for q in(1,-1):add([c+Vector((sd*.46,-.05,.1)),c+Vector((sd*.92,.1,-.12)),c+Vector((sd*.86,-.22,-.1)),c+Vector((sd*.48,-.2,.0))][::q],'lit',[tint('reef',.5),tint('reef',.8),tint('reef',.8),tint('reef',.5)],reg='plain')
    tube([c+Vector((x,-.16-.05*cos(x*8),.62-abs(x)*.25)) for x in(-.2,-.1,0,.1,.2)],.035,mat='lit',pal='reef',v=.5,n=5)
for f in faces:
    if f['m']=='lit':f['ao']=0
# light of the bay falls into the room
with node('rays'):
    for x0,x1,y,dx,k in((-1.5,-.75,3.5,-.9,.9),(-.55,.05,4.05,-.2,1.2),(.25,.75,3.95,.35,1.0),(.95,1.5,3.4,1.1,.8)):
        c0=np.array((.13,.34,.34))*k**.5;a=[(x0,y,Z0+.2),(x1,y,Z0+.2),(x1+dx+.35,.03,-2.6),(x0+dx-.35,.03,-2.6)]
        m=[(Vector(a[0])+Vector(a[3]))/2,(Vector(a[1])+Vector(a[2]))/2];add([m[0],m[1],a[1],a[0]],'ray',[c0,c0,c0*.12,c0*.12],reg='plain',ao=0);add([a[3],a[2],m[1],m[0]],'ray',[c0*0,c0*0,c0,c0],reg='plain',ao=0)
    for (cx,cz,rx,rz,k) in((0,-3.6,2.7,1.9,.9),(-.7,-3.2,1.0,.5,.7),(.9,-3.9,.9,.45,.7),(.2,-4.5,1.2,.4,.6)):
        c0=np.array((.10,.34,.34))*k**.5
        for i in range(20):a,b=tau*i/20,tau*(i+1)/20;add([(cx,.03,cz),(cx+sin(a)*rx,.03,cz+cos(a)*rz),(cx+sin(b)*rx,.03,cz+cos(b)*rz)],'ray',[c0,c0*0,c0*0],reg='plain',ao=0)
mark("by the door: steps, mat, puddle, Doris's")
# ---------------------------------------------------------------- by the door: steps, mat, puddle, Doris's desk, the coat rack
DX=-X+DU
rock((DX,0,Z0+.42),(2.0,.36,.8),v=.74,bevel=.05);rock((DX,0,Z0+1.02),(2.3,.18,.5),v=.8,bevel=.05)
flat([(-.7,-.36),(.7,-.36),(.7,.36),(-.7,.36)],.02,'paint','clay',.42,c=(DX,Z0+1.85));flat([(-.62,-.28),(.62,-.28),(.62,.28),(-.62,.28)],.025,'paint','wood',.7,c=(DX,Z0+1.85))
for i,(dx,t) in enumerate(((-.4,-.1),(-.12,.1),(.16,-.05),(.44,.12))):    # "wipe your feet": prints of a shoe, a claw, a paw and a flipper
    c=(DX+dx,Z0+1.85)
    if i==0:flat([(cos(a)*.055,sin(a)*.1-.05) for a in(tau*k/9 for k in range(9))],.03,'paint','wood',.3,c=c);flat([(cos(a)*.04,sin(a)*.05+.11) for a in(tau*k/8 for k in range(8))],.03,'paint','wood',.3,c=c)
    if i==1:
        for a in(-.7,0,.7):flat([(-.02,.12),(.02,.12),(.03+sin(a)*.18,.12-cos(a)*.22),(-.03+sin(a)*.18,.12-cos(a)*.22)],.03,'paint','wood',.3,c=c)
    if i==2:
        flat([(cos(a)*.07,sin(a)*.06+.05) for a in(tau*k/9 for k in range(9))],.03,'paint','wood',.3,c=c)
        for a in(-.9,-.3,.3,.9):flat([(sin(a)*.12+cos(b)*.028,.05-cos(a)*.13+sin(b)*.028) for b in(tau*k/6 for k in range(6))],.03,'paint','wood',.3,c=c)
    if i==3:flat([(-.03,.14),(.03,.14),(.12,-.1),(.05,-.06),(0,-.14),(-.05,-.06),(-.12,-.1)],.03,'paint','wood',.3,c=c)
lantern((DX-1.35,2.7,Z0+.5),.95,hang=True,lamp=1.7,r=4.4);tube([(DX-1.35,3.3,Z0+.5),(DX-1.35,3.42,Z0+.3),(DX-1.35,3.3,Z0+.1)],.025,v=.5,n=4);light((DX-.6,2.2,Z0+1.4),r=6)
with place((-4.35,0,-4.75),turn=.12):                              # Doris: front desk, visitors' book, yarn, two needles, a small brass bell
    for x in(-.72,.72):rock((x,0,0),(.34,.84,.62),'paint','wood',.62,.02,reg='slat',jit=.01,along=(0,1,0));[ball((x,.22+.24*i,.33),.03,v=.8,n=5,m=3) for i in range(3)]
    rock((0,.3,-.2),(1.2,.54,.08),'paint','wood',.42,.02,reg='slat',jit=.005,along=(0,1,0))
    for i in range(3):bar((-1.02,.88,-.24+.25*i),(1.02,.88,-.24+.25*i),.24,.08,v=.74+J(.04))
    for sd in(-1,1):add([(0,.95,.2),(sd*.34,.985,.2),(sd*.34,.985,-.2),(0,.95,-.2)][::sd],'paint',[tint('cream',.72),tint('cream',.92),tint('cream',.92),tint('cream',.72)],reg='plain')
    for sd in(-1,1):
        for i in range(5):y=-.13+.065*i;add([(sd*.17-.12,.975,y+.012),(sd*.17+.1+J(.03),.975,y+.012),(sd*.17+.1,.975,y-.012),(sd*.17-.12,.975,y-.012)],'paint',tint('iron',.36),reg='plain')
    turn([(0,.09,.4),(.03,.1,.7),(.08,.07,.85),(.11,.015,.9)],pal='brass',n=9,at=(.55,.92,.18));candle((-.62,.92,-.1),.24,.04)
    ball((.76,1.02,-.08),.13,mat='cloth',pal='cloth',v=.66,n=9,m=6,reg='cloth');tube([(.6,1.1,-.2),(.95,1.18,.05)],.012,pal='cream',v=.8,n=3);tube([(.64,1.17,.06),(.94,1.06,-.22)],.012,pal='cream',v=.8,n=3)
    tube([(.72,.93,.05),(.6,.93,.24),(.75,.91,.36),(.95,.62,.37),(.9,.3,.38)],.012,mat='cloth',pal='cloth',v=.7,n=3)
    soft((0,.42,-.72),(.5,.12,.46),'paint','mint',.62);bar((-.2,0,-.9),(-.2,1.1,-.95),.05,v=.5);bar((.2,0,-.9),(.2,1.1,-.95),.05,v=.5);bar((-.22,.95,-.94),(.22,.95,-.94),.04,.2,v=.6)
# the coat rack, who might be a member
RX,RZ=-8.05,-3.55
tube([(RX,0,RZ,.13),(RX+.05,.7,RZ,.1),(RX-.03,1.4,RZ,.095),(RX+.02,2.05,RZ,.08),(RX,2.35,RZ,.05)],.1,pal='wood',v=.5,n=8,reg='wood')
for a in(.4,2.5,4.6):tube([(RX,.2,RZ,.08),(RX+cos(a)*.26,.1,RZ+sin(a)*.26,.07),(RX+cos(a)*.5,.03,RZ+sin(a)*.5,.05),(RX+cos(a)*.6,.06,RZ+sin(a)*.6,.02)],.06,pal='wood',v=.5,n=6,reg='wood')
for a,y,l in((2.9,1.85,.55),(-1.9,2.1,.42)):tube([(RX,y,RZ,.055),(RX+cos(a)*l*.6,y+.02,RZ-sin(a)*l*.3,.045),(RX+cos(a)*l,y+.24,RZ-sin(a)*l*.3,.025)],.04,pal='wood',v=.55,n=5,reg='wood')
turn([(0,.27,.4),(.02,.3,.55),(.05,.16,.5),(.18,.15,.6),(.24,.1,.7)],pal='plum',n=11,at=(RX,2.3,RZ))             # its best hat
p=(RX-.53,2.05,RZ+.05)                                              # somebody's coat, with five sleeves
for i,(x0,x1,v) in enumerate(((-.26,0,.5),(0,.26,.62))):add([(p[0]+x0,p[1]-1.15,p[2]+.14),(p[0]+x1,p[1]-1.15,p[2]+.14+.08*i),(p[0]+x1*.5,p[1],p[2]+.05),(p[0]+x0*.5,p[1],p[2]+.05)],'paint',[tint('sea',v-.16)]*2+[tint('sea',v+.05)]*2,reg='cloth')
for i in range(5):x=-.26+.13*i;add([(p[0]+x-.05,p[1]-.8-J(.06),p[2]+.24),(p[0]+x+.05,p[1]-.8,p[2]+.24),(p[0]+x*.5+.05,p[1]-.14,p[2]+.13),(p[0]+x*.5-.05,p[1]-.14,p[2]+.13)],'paint',[tint('sea',.44)]*2+[tint('sea',.72)]*2,reg='cloth')
with node('rack_arm',(RX+.06,1.55,RZ+.05)):                          # this arm lifts a small bowler when nobody is looking
    tube([(RX+.06,1.55,RZ+.05,.05),(RX+.38,1.62,RZ+.14,.045),(RX+.62,1.85,RZ+.16,.03)],.04,pal='wood',v=.58,n=5,reg='wood');turn([(0,.17,.4),(.02,.19,.55),(.04,.11,.5),(.12,.11,.6),(.17,.06,.7)],pal='iron',n=9,at=(RX+.62,1.85,RZ+.16))
with node('rack_eyes',(RX,1.5,RZ+.1)):eyes((RX,1.5,RZ+.1),.055,.13,(.25,-.1))
for sd in(-1,1):tube([(RX+sd*.065+cos(a)*.075,1.5+sin(a)*.07,RZ+.1) for a in(tau*i/8 for i in range(9))],.02,pal='wood',v=.36,n=4,caps=False,reg='wood')
mark('the middle: a round rug with the crest, ')
# ---------------------------------------------------------------- the middle: a round rug with the crest, a claw holding a mug
RC=(0,.55)
disc(RC,2.75,.012,'paint','mint',.42,n=36,rim=.36);band(RC,2.5,2.74,.018,'paint','cream',.86,n=36,alt=('cloth','cloth',.6));band(RC,1.9,2.02,.018,'paint','brass',.66,n=36);disc(RC,1.9,.018,'paint','mint',.56,n=30,rim=.5)
claw=[(-.30,1.55),(.26,1.55),(.34,1.12),(.70,.86),(1.02,.42),(1.16,-.10),(1.10,-.66),(.84,-1.18),(.46,-1.46),(.62,-1.06),(.60,-.86),(.70,-.66),(.60,-.50),(.62,-.28),(.46,-.16),(.40,.02),(.16,.10),(-.10,.06),(-.30,-.10),(-.40,-.02),(-.52,-.24),(-.66,-.26),(-.66,-.50),(-.78,-.62),(-.66,-1.06),(-.98,-.78),(-1.14,-.34),(-1.08,.16),(-.80,.62),(-.44,.92)]
flat(claw,.026,'cloth','cloth',.62,c=(RC[0]-.05,RC[1]+.12),s=.95);flat([(.62,.72),(.90,.32),(1.02,-.12),(.96,-.58),(.88,-.16),(.72,.26)],.032,'paint','reef',.62,c=(RC[0]-.05,RC[1]+.12),s=.95);flat([(-.62,.56),(-.90,.10),(-.98,-.34),(-.82,-.02),(-.66,.26)],.032,'paint','reef',.62,c=(RC[0]-.05,RC[1]+.12),s=.95);[flat([(-.28,y),(.24,y),(.24,y-.06),(-.28,y-.06)],.032,'paint','reef',.62,c=(RC[0]-.05,RC[1]+.12),s=.95) for y in(1.42,1.26)]
flat([(-.36,-.95),(.36,-.95),(.32,.02),(-.32,.02)],.034,'paint','cream',.9,c=(RC[0]+.0,RC[1]-.62),s=.86);flat([(-.36,-.95),(.36,-.95),(.35,-.72),(-.35,-.72)],.038,'paint','brass',.72,c=(RC[0]+.0,RC[1]-.62),s=.86)
band((RC[0]+.40,RC[1]-1.02),.15,.25,.034,'paint','cream',.86,n=12)
for i in range(40):a=tau*i/40;add([(RC[0]+sin(a-.03)*2.74,.014,RC[1]+cos(a-.03)*2.74),(RC[0]+sin(a)*2.95,.01,RC[1]+cos(a)*2.95),(RC[0]+sin(a+.03)*2.74,.014,RC[1]+cos(a+.03)*2.74)],'paint',tint('cream',.76),reg='cloth')
# Agnes: her crate, a mug for banging, very small glasses on the minutes
with place((0,0,-3.35)):
    crate((0,0,0),(1.25,.62,.72),.56);crate((-.05,.68,-.02),(.86,.34,.56),.66,t=.07)
    mug((-.26,1.08,.02),1.5,'cloth',.6,t=2.6);add([(0,1.09,.22),(.36,1.09,.2),(.34,1.1,-.16),(-.02,1.1,-.14)],'paint',tint('cream',.92),reg='plain')
    for i in range(4):add([(.04,1.106,.15-.08*i),(.3-.04*(i%2),1.106,.14-.08*i),(.3-.04*(i%2),1.106,.12-.08*i),(.04,1.106,.13-.08*i)],'paint',tint('iron',.36),reg='plain')
    for x in(.13,.22):tube([(x+cos(tau*i/7)*.035,1.12,.03+sin(tau*i/7)*.035) for i in range(8)],.008,pal='brass',v=.75,n=3,caps=False)
    add([(-.4,.52,.375),(.4,.52,.375),(.4,.08,.375),(-.4,.08,.375)][::-1],'cloth',tint('cloth',.55),reg='cloth')
# seats of every kind around the rug: crates, a barrel, a very small stool, a very dented one
crate((-2.75,0,3.0),(.72,.44,.6),.56,t=.5);soft((-2.75,.46,3.0),(.6,.12,.5),'paint','brass',.62,rot=(0,.5,0));stool((-1.35,0,3.75),.2,.15,cloth=('paint','plum'));stool((-.7,0,3.65),.52,.27,cloth=('cloth','cloth'))
crate((.75,0,3.85),(1.15,.4,.85),.5,t=-.1);soft((.75,.4,3.85),(1.05,.16,.78),'paint','sea',.58,rot=(0,-.1,0),sag=.05);turn([(0,.27,.35),(.14,.34,.55),(.4,.34,.6),(.55,.28,.76)],pal='wood',n=11,at=(2.45,0,3.35),reg='wood');[turn([(y-.03,.345,.5),(y+.03,.35,.7)],pal='iron',n=11,at=(2.45,0,3.35),sm=False,caps=(False,False)) for y in(.14,.4)]
# THE CHAIR. One ordinary kitchen chair for a human. They looked at pictures, saved up, and put a bow on it.
CX,CZ=4.35,-.55
turn([(0,1.02,.4),(.1,1.0,.62),(.16,.92,.76)],pal='wood',n=20,at=(CX,0,CZ),reg='wood');disc((CX,CZ),.84,.168,'cloth','cloth',.62,n=20);band((CX,CZ),.72,.8,.174,'paint','brass',.74,n=20)
K=len(faces)
with place((CX,.17,CZ),turn=-.18,scale=1.3):
    for x in(-.25,.25):bar((x,0,.24),(x,.5,.22),.06,v=.9,pal='cream');bar((x,0,-.24),(x,1.22,-.33),.065,v=.9,pal='cream')
    rock((0,.48,0),(.62,.06,.58),'paint','cream',.9,.02,reg='wood',jit=.004);soft((0,.54,.02),(.54,.1,.48),'shutter','shutter',.76)
    for y in(.78,.95,1.12):bar((-.25,y,-.28-.06*(y-.7)),(.25,y,-.28-.06*(y-.7)),.035,.1,v=.94,pal='cream')
    for sd in(-1,1):   # the bow, and the price tag nobody dared to take off
        add([(0,1.24,-.3),(sd*.2,1.15,-.22),(sd*.24,1.36,-.24)][::sd],'cloth',[tint('cloth',.5),tint('cloth',.72),tint('cloth',.8)],reg='cloth');add([(0,1.24,-.3),(sd*.24,1.36,-.27),(sd*.2,1.15,-.27)][::sd],'cloth',tint('cloth',.4),reg='cloth');add([(sd*.02,1.22,-.26),(sd*.05,.95,-.2),(sd*.13,.98,-.2)][::sd],'cloth',tint('cloth',.6),reg='cloth')
    ball((0,1.24,-.27),.055,mat='cloth',pal='cloth',v=.74,n=7,m=4);tube([(.27,.95,-.28),(.4,.8,-.2)],.008,pal='cream',v=.8,n=3);add([(.33,.6,-.17),(.48,.6,-.17),(.48,.78,-.18),(.405,.83,-.18),(.33,.78,-.18)],'paint',tint('cream',.95),reg='plain')
lift(K,.3)
for a in(.5,1.6,2.65,3.7,4.75,5.8):
    x,z=CX+sin(a)*1.2,CZ+cos(a)*1.2;turn([(0,.13,.4),(.04,.1,.6),(.08,.03,.5),(.72,.028,.62),(.76,.06,.8),(.82,.03,.9)],pal='brass',n=6,at=(x,0,z))
for a,b in((1.6,2.65),(2.65,3.7),(3.7,4.75),(4.75,5.8)):P=[Vector((CX+sin(q)*1.2,.7-.24*sin(pi*(q-a)/(b-a)),CZ+cos(q)*1.2)) for q in np.linspace(a,b,6)];tube(P,.032,mat='cloth',pal='cloth',v=.62,n=5,caps=False)
lantern((CX,2.75,CZ-1.6),.9,lamp=2.0,r=4.6);tube([(CX,3.25,CZ-1.6),(CX,4.1,Z0+.9)],.015,v=.5,n=3)
lamps((CX,2.2,CZ+.8),3.4,1.8);light((CX,1.8,CZ),r=5)
mark('the sofa for nine-legged members, nine s')
# ---------------------------------------------------------------- the sofa for nine-legged members, nine seats, nine slippers
SO=(-5.55,1.75)                                                     # the sofa curves around this point
sofa=lambda a,r:(SO[0]+sin(a)*r,SO[1]+cos(a)*r)
A0,A1=pi+1.02,pi-1.02
for i in range(9):
    a=A0+(A1-A0)*(i+.5)/9;x,z=sofa(a,2.75);t=a+pi;pl=[('cloth','cloth',.62),('paint','mint',.56),('cloth','cloth',.56),('paint','brass',.6),('cloth','cloth',.64),('paint','plum',.55),('cloth','cloth',.6),('paint','mint',.6),('cloth','cloth',.62)][i]
    rock((x,.12,z),(.66,.28,.92),'cloth','cloth',.42,.04,rot=(0,t,0),reg='cloth',jit=.004);soft((x+sin(t)*.05,.38,z+cos(t)*.05),(.64,.24,.86),*pl,rot=(0,t,0),sag=.05 if i!=6 else .13)
    x,z=sofa(a,3.18);soft((x,.42,z),(.70,.92+.1*sin(pi*(i+.5)/9),.36),'cloth','cloth',.56+J(.04),rot=(0,t,0),puff=.3)
    x,z=sofa(a,1.75+.05*(i%2))                                     # a slipper for every leg
    with place((x,0,z),turn=t+J(.15)):soft((0,.0,0),(.17,.07,.34),lite=True,*[('paint','plum',.62),('cloth','cloth',.62),('paint','brass',.62)][i%3],n=8);soft((0,.05,.07),(.16,.09,.18),lite=True,*[('paint','plum',.7),('cloth','cloth',.7),('paint','brass',.7)][i%3],n=8);ball((0,.15,.12),.04,pal='cream',v=.92,n=4,m=2)
for a in(A0+.12,A1-.12):x,z=sofa(a,2.8);soft((x,.12,z),(.34,.78,1.06),'cloth','cloth',.62,rot=(0,a+pi,0),puff=.28)
x,z=sofa(pi-.55,2.72);soft((x,.62,z),(.42,.3,.16),'paint','cream',.84,rot=(-.3,.4,.2));x,z=sofa(pi+.75,2.9)
for i in range(4):                                                  # a knitted blanket over the back
    for j in range(3):
        a=pi+.38+.13*i;q=lambda A,k:(*[sofa(A,3.36-.12*k)[0]],[1.40,1.42,1.2,.78][k],sofa(A,3.36-.12*k-(.18 if k>1 else 0))[1]);m,p,v=[('paint','mint',.7),('paint','cream',.86),('paint','reef',.62),('paint','brass',.7)][(i+j)%4];add([q(a+.13,j+1),q(a,j+1),q(a,j),q(a+.13,j)],m,tint(p,v),reg='cloth')
with node('sofa_eyes',(*[sofa(pi+.1,2.2)[0]],.17,sofa(pi+.1,2.2)[1])):x,z=sofa(pi+.1,2.2);[dot((x+sd*.07,.17,z),.035,n=6,m=4) for sd in(-1,1)]
turn([(0,.05,.5),(.5,.04,.5),(.54,.4,.6),(.58,.42,.8)],pal='wood',n=14,at=(-5.5,0,1.35),reg='wood');mug((-5.62,.58,1.28),1.0,'reef',.6,t=1);mug((-5.35,.58,1.2),.6,'brass',.6,t=0);book((-5.45,.58,1.52),pal='plum',t=.4)
mark('the bulletin board, strike signs, the su')
# ---------------------------------------------------------------- the bulletin board, strike signs, the suggestion box (it has teeth)
bu,bv=13.5,2.45
add([w.at(bu-1.36,bv-.92,.11),w.at(bu+1.36,bv-.92,.11),w.at(bu+1.36,bv+.92,.11),w.at(bu-1.36,bv+.92,.11)],'paint',[tint('wood',.62)]*2+[tint('wood',.74)]*2,reg='roof')
for a,b in(((-1.42,-.98),(1.42,-.98)),((-1.42,.98),(1.42,.98)),((-1.42,-.98),(-1.42,.98)),((1.42,-.98),(1.42,.98))):bar(w.at(bu+a[0],bv+a[1],.15),w.at(bu+b[0],bv+b[1],.15),.12,.1,v=.52,upv=(0,0,1))
sailor=[([(-.2,-.4),(.2,-.4),(.16,.0),(-.16,.0)],'sea',.5),([(cos(tau*i/9)*.16,.14+sin(tau*i/9)*.13) for i in range(9)],'cream',.96),([(-.2,.22),(.2,.22),(.12,.36),(-.12,.36)],'iron',.3),([(-.09,.12),(-.03,.12),(-.03,.17),(-.09,.17)],'iron',.1),([(.03,.12),(.09,.12),(.09,.17),(.03,.17)],'iron',.1),([(.16,-.12),(.34,.26),(.28,.28),(.12,-.06)],'brass',.7)]
chairp=[([(-.2,-.3),(-.13,-.3),(-.13,.34),(-.2,.34)],'clay',.5),([(.16,-.3),(.23,-.3),(.23,.0),(.16,.0)],'clay',.5),([(-.2,-.05),(.23,-.05),(.23,.03),(-.2,.03)],'clay',.55)]
moonp=[([(cos(tau*i/12)*.26,.05+sin(tau*i/12)*.2) for i in range(12)],'reef',.62),([(-.3,-.3),(.3,-.3),(.3,-.22),(-.3,-.22)],'sea',.5)]
cakep=[([(-.26,-.3),(.26,-.3),(.26,-.06),(-.26,-.06)],'bloom',.62),([(-.17,-.06),(.17,-.06),(.17,.12),(-.17,.12)],'cream',.7),([(-.02,.12),(.02,.12),(.02,.3),(-.02,.3)],'reef',.7)]
crossp=[([(cos(tau*i/10)*.3,sin(tau*i/10)*.24) for i in range(10)],'brass',.72),([(-.3,-.05),(.3,.0),(.3,.07),(-.3,.02)],'reef',.4)]
note(w,bu-.85,bv+.24,(.62,.82),val=.92,tilt=.04,d=.13,pic=sailor);note(w,bu-.1,bv+.46,(.42,.42),'mint',.86,-.06,.13,chairp);note(w,bu+.48,bv+.5,(.38,.4),'cream',.92,.08,.13,moonp);note(w,bu+1.02,bv+.42,(.4,.44),'brass',.86,-.05,.13,cakep)
for u,v,p,q in((-.18,-.12,'cream',.9),(.28,-.08,'reef',.86),(.72,-.16,'cream',.88),(1.1,-.2,'mint',.9),(-1.05,-.62,'cream',.86),(-.55,-.58,'brass',.9),(-.02,-.62,'cream',.92),(.46,-.6,'cream',.84),(.95,-.66,'plum',.92)):note(w,bu+u,bv+v,(.32+J(.05),.34+J(.05)),p,q,J(.14),.13)
note(w,bu+.02,bv-.34,(.26,.26),'cream',.94,.1,.15,crossp)
for a,b in(((-.85,.6),(-.1,.62)),((-.1,.62),(.48,.66)),((.48,.66),(-.02,-.48))):tube([w.at(bu+a[0],bv+a[1],.17),w.at(bu+b[0],bv+b[1],.17)],.008,mat='cloth',pal='cloth',v=.7,n=3,caps=False)
lantern(tuple(w.at(bu-1.95,3.0,.55)),.8,lamp=1.6,r=4.0);tube([w.at(bu-1.95,3.45,.55),w.at(bu-1.95,3.6,.3),w.at(bu-1.95,3.5,.05)],.024,v=.5,n=4);lamps(w.at(bu+.4,2.6,1.2),3,.9)
for i,(x,t,pic,p) in enumerate(((5.95,.12,chairp,'cream'),(6.45,-.08,moonp,'mint'),(6.95,.1,cakep,'cream'))):
    f=Wall((x-.4,0,Z0+.72-.05*i),.8,3);bar((x,0,Z0+.95),(x+sin(-t)*1.6,1.5,Z0+.55),.055,v=.6);note(f,.4-t*1.5,1.42,(.7,.62),p,.92,t,.0-.02*i,pic)
with place((3.75,0,-5.75)):
    bar((0,0,0),(0,.9,0),.1,v=.5);rock((0,.0,0),(.5,.07,.4),'paint','wood',.5,.02,reg='wood',jit=.005);rock((0,.9,0),(.56,.26,.4),'shutter','shutter',.62,.02,reg='slat',jit=.005);add([(-.27,1.162,.19),(.27,1.162,.19),(.27,1.162,-.19),(-.27,1.162,-.19)],'cloth',tint('cloth',.3),reg='cloth')
    for i in range(6):x=-.22+.088*i;add([(x-.035,1.16,.2),(x+.035,1.16,.2),(x,1.25,.2)],'paint',tint('cream',.94),reg='plain')
with node('box_lid',(3.75,1.2,-5.95)):
    with place((3.75,1.2,-5.95)):
        rock((0,.0,.2),(.6,.14,.44),'shutter','shutter',.74,.03,reg='slat',jit=.004)
        for i in range(5):x=-.18+.09*i;add([(x-.035,.0,.42),(x,-.09,.42),(x+.035,.0,.42)],'paint',tint('cream',.94),reg='plain')
        for sd in(-1,1):ball((sd*.13,.18,.3),.06,pal='cream',v=.95,n=8,m=5);ball((sd*.13,.19,.35),.028,pal='iron',v=.08,n=5,m=3)
mark('the kitchen corner: a stove, a kettle, a')
# ---------------------------------------------------------------- the kitchen corner: a stove, a kettle, a mug for every kind of hand
with place((7.85,0,-5.6)):
    for x in(-.5,.5):
        for z in(-.3,.3):ball((x,.08,z),(.07,.1,.07),pal='iron',v=.5,n=6,m=3)
    rock((0,.14,0),(1.25,.8,.85),'paint','iron',.42,.05,reg='plain',jit=.004,cut=.08);rock((0,.94,0),(1.4,.08,.98),'paint','iron',.6,.03,reg='plain',jit=.004)
    q=[(-.32,.3),(.32,.3),(.32,.66),(0,.8),(-.32,.66)];add([(x,y,.44) for x,y in q],'glow',(1,1,1),uv=[px('sheet',.5+x,1-y,GLOW) for x,y in q],ao=0)
    for x in(-.16,0,.16):bar((x,.28,.46),(x,.78,.46),.035,pal='iron',v=.5,reg='plain')
    tube([(-.34,.28,.47),(-.34,.68,.47),(0,.84,.47),(.34,.68,.47),(.34,.28,.47),(-.34,.28,.47)],.035,pal='brass',v=.66,n=4);lamps((0,.55,.9),2.8,1.5)
    turn([(1.02,.2,.3),(1.1,.27,.55),(1.28,.26,.66),(1.4,.12,.8),(1.46,.05,.9)],pal='mint',n=12,at=(-.25,0,.05));tube([(-.02,1.18,.05),(.16,1.26,.05),(.22,1.4,.05)],.035,pal='mint',v=.7,n=5);tube([(-.5,1.3,.05),(-.42,1.62,.05),(-.08,1.62,.05),(0,1.3,.05)],.025,pal='brass',v=.7,n=4)
    turn([(1.02,.22,.3),(1.2,.27,.5),(1.34,.27,.62),(1.32,.22,.2)],pal='iron',n=12,at=(.36,0,-.05));disc((.36,-.05),.22,1.3,'paint','reef',.6,n=10,reg='plain')
    tube([(.45,1.0,-.38,.15),(.45,2.9,-.4,.15),(.52,3.4,-.42,.15),(.45,4.75,-.5,.14)],.15,pal='iron',v=.5,n=8);[turn([(y-.05,.18,.5),(y+.05,.18,.76)],pal='brass',n=8,at=(.45,0,-.4),caps=(False,False)) for y in(1.35,2.5)]
for y in(2.0,2.62):
    bar((8.9,y,-4.7),(8.9,y,-2.3),.3,.07,v=.6)
for i in range(4):mug((8.82,2.04,-4.4+.6*i),[1.5,.7,1.1,.55,1.9][i],['reef','mint','cream','brass','plum'][i],.62,t=pi*.9)
for i in range(4):mug((8.82,2.66,-4.4+.58*i),[.8,1.3,.6,1.6,1.0][i],['cream','plum','brass','mint','reef'][i],.62,t=pi*1.1)
mark('the bathtub, and what is in it')
# ---------------------------------------------------------------- the bathtub, and what is in it
TX,TZ=6.75,2.55
turn([(0,1.72,.4),(.012,1.7,.42)],pal='mint',n=26,at=(TX,0,TZ),reg='cloth',squash=.62)
with place((TX,0,TZ),turn=.10):
    def oval(k,y,v,pal='cream',w=1.18,d=.64):return [((sin(tau*i/22)*w*k*(1+.05*(sin(tau*i/22)>0)),y+(.12*max(0,sin(tau*i/22))**3 if y>.8 else 0),cos(tau*i/22)*d*k),tint(pal,v+.08*cos(tau*i/22)-.06*sin(tau*i/22))) for i in range(22)]
    loft([oval(.62,.2,.35),oval(.84,.32,.55),oval(.96,.6,.72),oval(1.0,.9,.8),oval(1.07,.95,.96),oval(1.06,1.0,1.0),oval(.97,.98,.9),oval(.93,.8,.6)],'paint','plain')
    disc((0,0),.95,.80,'lit','deep',.66,n=22,rim=.52,rz=.58,reg='pave')
    for sx in(-.72,.72):
        for sz in(-.36,.36):   # its feet are crab claws, naturally
            tube([(sx,.34,sz,.08),(sx*1.12,.2,sz*1.2,.08),(sx*1.18,.1,sz*1.3,.09)],.08,pal='reef',v=.56,n=6)
            for q in(-.35,.35):add([(sx*1.18-.06,.12,sz*1.3),(sx*1.18+.06,.12,sz*1.3),(sx*1.18+sin(q)*.26,.02,sz*1.3+(.24 if sz>0 else -.24))],'paint',tint('reef',.66),reg='plain')
    for i in range(13):
        a=tau*rng.random();q=sqrt(rng.random());x,z=sin(a)*q*.9,cos(a)*q*.52
        if abs(x+.12)<.36 and z>-.5 and z<.3:continue
        r=rng.uniform(.12,.2);ball((x,.82+r*.3,z),(r,r*.8,r),pal='cream',v=.9+J(.05),n=8,m=5)
    tube([(1.22,.0,-.1),(1.26,1.1,-.1),(1.2,1.4,-.1),(1.02,1.42,-.05),(.96,1.28,-.03)],.04,pal='brass',v=.66,n=6);[ball((1.25,1.12,-.1+q),.055,pal='brass',v=.8,n=6,m=4) for q in(-.13,.13)]
MX,MZ=TX-.14,TZ-.02
with node('tub_head',(MX,.8,MZ)),place((MX,.8,MZ),tilt=(-.62,0)),place((-MX,-.8,-MZ)):   # large, lilac, wearing a shower cap with dots
    ball((MX,.98,MZ),(.38,.4,.34),pal='plum',v=.66,n=14,m=9)
    turn([(1.08,.385,.55),(1.13,.42,.8),(1.17,.39,.66),(1.36,.34,.78),(1.5,.2,.88),(1.55,.05,.94)],pal='reef',n=14,at=(MX,0,MZ-.01),v=.05)
    for a,y,r in((.2,1.3,.37),(1.1,1.36,.35),(-.7,1.34,.355),(2.4,1.3,.37),(-2,1.32,.365),(.3,1.48,.24),(-1.4,1.46,.26)):ball((MX+sin(a)*r,y,MZ+cos(a)*r),(.055,.055,.055),pal='cream',v=.96,n=6,m=3)
    eyes((MX,1.0,MZ+.33),.10,.27,(.1,.1));tube([(MX-.12,.84,MZ+.335),(MX-.05,.80,MZ+.35),(MX+.05,.80,MZ+.35),(MX+.12,.84,MZ+.335)],.018,pal='plum',v=.12,n=4)
    for sd in(-1,1):ball((MX+sd*.25,.87,MZ+.26),(.07,.045,.03),pal='bloom',v=.55,n=7,m=3)
def sucker(P,r0):
    n=len(P);tube([(*p,r0*(1-.72*i/(n-1))) for i,p in enumerate(P)],r0,pal='plum',v=.64,n=6)
with node('tub_arm',(TX+.62,.82,TZ+.3)):                              # scrubs its own back, sings
    sucker([(TX+.6,.7,TZ+.32),(TX+.78,1.0,TZ+.36),(TX+.8,1.32,TZ+.34),(TX+.66,1.58,TZ+.3),(TX+.48,1.7,TZ+.26)],.115)
    rock((TX+.4,1.68,TZ+.26),(.4,.07,.13),'paint','wood',.62,.02,rot=(0,.1,.2),reg='wood',jit=.003);rock((TX+.42,1.6,TZ+.26),(.34,.08,.11),'paint','cream',.88,.01,rot=(0,.1,.2),jit=.01)
sucker([(TX-.75,.75,TZ+.3),(TX-.92,1.05,TZ+.5),(TX-1.0,.98,TZ+.75),(TX-1.0,.6,TZ+.85),(TX-.9,.25,TZ+.95),(TX-1.05,.06,TZ+1.15),(TX-1.3,.05,TZ+1.15)],.11)
sucker([(TX-.2,.75,TZ+.5),(TX-.15,1.06,TZ+.68),(TX-.02,.98,TZ+.84),(TX+.04,.75,TZ+.86)],.085)
fishy((TX+.35,.93,TZ+.28),.3,'brass',.74,mat='paint')
for (x,y,z,r) in((TX-.7,1.6,TZ+.1,.06),(TX-.5,1.95,TZ-.1,.045),(TX+.1,2.0,TZ+.2,.07),(TX-.95,1.35,TZ+.3,.04)):ball((x,y,z),r,mat='lit',pal='deep',v=.86,n=7,m=5)
# a folding screen (it is a private bathtub), towel, slippers on hooks
for i in range(3):
    a,b=(8.55-.12*(i%2),.95+.78*i),(8.55-.12*((i+1)%2),.95+.78*(i+1));h=1.75
    add([(a[0],.12,a[1]),(b[0],.12,b[1]),(b[0],h,b[1]),(a[0],h,a[1])][::-1],'paint',[tint('cream',.8)]*2+[tint('cream',.9)]*2,reg='cloth');bar((a[0],0,a[1]),(a[0],h+.08,a[1]),.07,v=.55);bar((a[0],h,a[1]),(b[0],h,b[1]),.05,.07,v=.6);bar((a[0],.12,a[1]),(b[0],.12,b[1]),.05,.07,v=.5)
    m=((a[0]+b[0])/2-.04,1.0,(a[1]+b[1])/2);add([(m[0],m[1]+.24*sin(q),m[2]+.24*cos(q)) for q in(tau*k/12 for k in range(12))],'paint',tint(('reef','mint','brass')[i],.62),reg='plain')
bar((8.43,0,3.29),(8.43,1.83,3.29),.07,v=.55)
mark("the cake. It is somebody's birthday, and")
# ---------------------------------------------------------------- the cake. It is somebody's birthday, and there are forty-one members.
KX,KZ=-6.35,4.75
crate((KX-.72,0,KZ-.05),(1.3,.36,1.5),.52);crate((KX+.7,0,KZ+.02),(1.4,.36,1.45),.56)
turn([(.38,1.42,.6),(.42,1.5,.86),(.46,1.46,.95)],pal='cream',n=26,at=(KX,0,KZ),squash=.8)
CUT=(.35,1.0)                                                       # where a slice is gone (angles)
def tier(y,r,h,frost,fv,sponge=.72,cut=True,n=20):
    ang=[CUT[1]+(tau-(CUT[1]-CUT[0]))*i/n for i in range(n+1)] if cut else [tau*i/n for i in range(n+1)];sq=.82
    P=lambda a,q,Y:(KX+sin(a)*q,Y,KZ+cos(a)*q*sq)
    prof=[(0,1.0,-.14),(h*.12,1.03,.04),(h*.8,1.02,.0),(h*.95,.99,.16),(h,.93,.24)]
    for a,b in zip(ang,ang[1:]):
        for (h0,k0,v0),(h1,k1,v1) in zip(prof,prof[1:]):add([P(a,r*k0,y+h0),P(b,r*k0,y+h0),P(b,r*k1,y+h1),P(a,r*k1,y+h1)],'paint',[tint(frost,fv+v0),tint(frost,fv+v0),tint(frost,fv+v1),tint(frost,fv+v1)],reg='plain',sm=True)
        add([(KX,y+h,KZ),P(a,r*.93,y+h),P(b,r*.93,y+h)],'paint',tint(frost,fv+.26),reg='plain')
        m=(a+b)/2;d=h*rng.uniform(.28,.6);w_=(b-a)*.42                 # icing runs down
        add([P(m-w_,r*1.0,y+h*.97),P(m-w_*.8,r*1.05,y+h-d*.8),P(m,r*1.06,y+h-d),P(m+w_*.8,r*1.05,y+h-d*.8),P(m+w_,r*1.0,y+h*.97)],'paint',[tint('cream',.98),tint('cream',.86),tint('cream',.82),tint('cream',.86),tint('cream',.98)],reg='plain')
        if a in ang[::2]:ball(P(a,r*1.0,y+.06),.1,pal='cream',v=.86,n=5,m=3)
    if cut:
        for a,s in((CUT[0],1),(CUT[1],-1)):
            k=5
            for i in range(k):
                y0,y1=y+h*i/k,y+h*(i+1)/k;p,v=(('wood',sponge),('bloom',.55))[i%2];q=[(KX,y0,KZ),P(a,r*.98,y0),P(a,r*.98,y1),(KX,y1,KZ)];add(q if s<0 else q[::-1],'paint',tint(p,v),reg='stone')
    return P
P1=tier(.46,1.28,.62,'bloom',.34);P2=tier(1.08,.9,.52,'mint',.5);tier(1.6,.55,.42,'reef',.5,cut=False,n=14)
for i in range(11):
    a=1.25+i*.52
    if a>tau+.2:break
    p=P1(a,1.1,1.1);ball((p[0],p[1]+.06,p[2]),.085,mat='cloth',pal='cloth',v=.6,n=7,m=4)
cd=[]
for i in range(7):a=tau*i/7;cd.append((KX+sin(a)*.4,2.02,KZ+cos(a)*.33))
for i in range(4):a=1.5+i*1.35;q=P2(a,.74,1.6);cd.append(q)
for i,p in enumerate(cd):turn([(0,.032,.6),(.3,.03,.8),(.31,.01,.8)],pal=['cream','reef','mint','brass'][i%4],n=6,at=p)
with node('flames',(KX,2.34,KZ)):
    for p in cd:flame((p[0],p[1]+.34,p[2]),1.25)
turn([(0,.09,.6),(.1,.13,.8),(.2,.05,.7)],pal='brass',n=8,at=(KX,2.02,KZ))
P=[(cos(tau*i/10-pi/2)*(.2 if i%2 else .085),sin(tau*i/10-pi/2)*(.2 if i%2 else .085)) for i in range(10)][::-1]
for sd in(1,-1):add([(KX+x,2.42-y,KZ+.03*sd) for x,y in P][::sd],'paint',[tint('brass',.7+.1*(i%2)) for i in range(10)],reg='plain')
lamps((KX,2.7,KZ+.3),3.2,1.7);lamps((KX+.8,1.6,KZ+1.6),2.6,1.0);light((KX,2.2,KZ+.4),r=6)
with place((KX+2.0,0,KZ-.35),turn=pi/2+.12):                    # the ladder you need to cut it
    for x in(-.22,.22):bar((x,0,.0),(x,2.0,-.72),.06,.08,v=.6)
    for i in range(6):y=.25+.3*i;bar((-.22,y,-.72*y/2),(.22,y,-.72*y/2),.05,v=.68)
for i in range(6):turn([(.022*i,.17,.8),(.022*i+.012,.2,.95)],pal='cream' if i%3 else 'mint',n=11,at=(-3.95,.47,5.3))
crate((-3.95,0,5.3),(.7,.42,.6),.52,t=.2);turn([(0,.18,.8),(.014,.2,.95)],pal='cream',n=11,at=(-3.25,.0,4.75))
with place((-3.25,.02,4.75),turn=.6):                                  # the slice, with a fork
    for i in range(5):p,v=(('wood',.74),('bloom',.6))[i%2];q=[(-.0,-.14),(.09,.12),(-.09,.12)];y0,y1=.035*i,.035*(i+1);[add([(a[0],y0,a[1]),(b[0],y0,b[1]),(b[0],y1,b[1]),(a[0],y1,a[1])][::-1],'paint',tint(p,v),reg='plain') for a,b in((q[0],q[1]),(q[1],q[2]),(q[2],q[0]))]
    add([(0,.176,-.14),(-.09,.176,.12),(.09,.176,.12)],'paint',tint('bloom',.86),reg='plain')
mark('window seat, jars, flags, plants, little')
# ---------------------------------------------------------------- window seat, jars, flags, plants, little things
bar((-2.5,.44,-6.0),(2.5,.44,-6.0),.72,.09,v=.62)
for x in(-2.3,-.9,.9,2.3):rock((x,0,-6.05),(.16,.4,.6),'paint','wood',.46,.02,reg='slat',jit=.004,along=(0,1,0))
for x,m,p,v in((-1.85,'cloth','cloth',.62),(-.92,'paint','cream',.82),(0,'paint','mint',.62),(.92,'cloth','cloth',.66),(1.85,'paint','brass',.66)):soft((x,.48,-5.98),(.86,.15,.64),m,p,v)
with place((1.72,.62,-6.0)):pot((0,0,0),.4,kind='leaf',n=8)
bunting((-8.7,4.45,-5.85),(-3.6,4.45,-5.7),11,.55);bunting((-3.6,4.45,-5.7),(3.5,4.45,-5.7),13,.28);bunting((3.5,4.45,-5.7),(8.7,4.45,-5.85),11,.55)
for x,y,z,s,p in((-2.75,3.35,-5.95,1.15,'mint'),(2.72,3.2,-5.95,1.05,'reef'),(-5.2,3.3,-5.95,1.0,'plum'),(7.05,3.4,-5.95,.95,'mint')):jar((x,y,z),s*1.25,p,.8,(x,3.95,-6.2))
def anemone(x,z,s,pal):
    turn([(0,.3*s,.35),(.1*s,.36*s,.55),(.42*s,.34*s,.62),(.46*s,.4*s,.8),(.4*s,.3*s,.2)],pal='clay',n=10,at=(x,0,z),reg='roof');
    for i in range(11):a=i*2.4;q=.24*s*sqrt(i/11);l=rng.uniform(.4,.62)*s;tube([(x+cos(a)*q,.4*s,z+sin(a)*q,.05*s),(x+cos(a)*q*1.7,.4*s+l*.6,z+sin(a)*q*1.7,.045*s),(x+cos(a)*q*2.5,.4*s+l,z+sin(a)*q*2.5,.03*s)],  .04*s,pal=pal,v=.62,n=4);ball((x+cos(a)*q*2.5,.42*s+l,z+sin(a)*q*2.5),.045*s,pal=pal,v=.95,n=5,m=3)
anemone(8.35,5.7,1.15,'bloom');anemone(-8.35,2.6,.95,'reef');
# a wind-up music box corner: a gramophone made from a big shell
with place((4.3,0,4.95),turn=-.3):
    crate((0,0,0),(.9,.5,.7),.5);rock((0,.56,0),(.62,.2,.52),'paint','wood',.62,.02,reg='wood',jit=.004);turn([(.76,.24,.2),(.785,.24,.36)],pal='iron',n=16);disc((0,0),.08,.79,'cloth','cloth',.7,n=8);tube([(.26,.78,-.18),(.24,.92,-.14),(.05,.84,.02)],.016,pal='brass',v=.7,n=4)
    rows=[]
    for i in range(7):
        t=i/6;c=Vector((-.12-.18*sin(t*2.2),.8+.55*t+.12*t*t,-.2+.55*t*t));r=.04+.42*t**1.7;dn=Vector((-.2,.45,.75));s=dn.cross(UP).normalized();u=s.cross(dn).normalized();rows.append([(c+(s*cos(tau*k/11)+u*sin(tau*k/11))*r*(1+.07*(k%2)*t),tint('bloom',.42+.42*t+.08*(k%2))) for k in range(11)])
    loft(rows,'paint','plain')
soft((2.9,.0,5.35),(.8,.22,.7),'paint','plum',.56,rot=(0,.4,0));soft((2.2,0,5.6),(.6,.18,.55),'paint','brass',.6,rot=(0,-.3,0));book((3.0,.21,5.3),pal='sea',v=.55,t=.8)
mark('what moves')
# ---------------------------------------------------------------- what moves
def path(x0,x1,y,z,s=1,ph=0):
    # one long slow swim past the window, from one side to the other, then home far behind the wall
    def f(t):
        t=(t+ph)%1;out=t<.62;u=t/.62 if out else (t-.62)/.38;x=x0+(x1-x0)*u if out else x1+(x0-x1)*u;zz=z if out else z-2.6;yy=y+.22*sin(u*9)-(0 if out else .5)
        k=smooth(.56,.62,t)*(1-smooth(.96,1.0,t));zz=z-2.6*k;return None,quat(0,pi*k+.12*sin(t*tau*3) if s>0 else pi*(1-k),0),(x,yy-1.3,zz-NODES['fish0'][2])
    return f
def fk(name,x0,x1,y,z,ph):
    base=NODES[name];g=path(x0,x1,y,z,1 if x1>x0 else -1,ph);return key(lambda t:(None,g(t)[1],(g(t)[2][0],y-base[1]+.22*sin(t*tau*4),g(t)[2][2]+NODES['fish0'][2]-base[2])),48)
def big(t):
    x=-6+6*smooth(.12,.34,t)+6*smooth(.72,.94,t);turned=bump(t,.28,.36,.66,.74);a=pi/2*(1-turned)
    vis=x;return None,quat(-.12*turned,a,.06*sin(tau*t*4)*turned),(vis*1.05,.10*sin(tau*3*t)+.15*turned,-.2+.28*turned)
def lid(t):o=bump(t,.05,.06,.075,.09)+bump(t,.10,.11,.125,.14)+.7*bump(t,.62,.64,.70,.72);return None,quat(-.62*o,0,0),None
anim={'fish0':fk('fish0',-5.5,5.5,1.55,-7.95,0),'fish1':fk('fish1',5.5,-5.5,1.0,-8.3,.35),'fish2':fk('fish2',-5.5,5.5,2.1,-8.5,.62),'bigfish':key(big,64),
 'tub_head':key(lambda t:(None,quat(.05*sin(tau*2*t),.45*sin(tau*t)*1.0,.06*sin(tau*4*t)),(0,.05*sin(tau*4*t)-.30*bump(t,.44,.48,.56,.62),0)),48),
 'tub_arm':key(lambda t:(None,quat(.05*sin(tau*4*t),0,.16*sin(tau*8*t)*(1-bump(t,.42,.46,.60,.66))+.05*sin(tau*t)),(0,-.5*bump(t,.44,.48,.56,.62),0)),64),
 'rack_eyes':key(lambda t:((1,.06+.94*(bump(t,.30,.315,.52,.535)-bump(t,.40,.405,.41,.415)*.98),.3+.7*bump(t,.30,.315,.52,.535)),quat(0,.5*bump(t,.34,.36,.43,.45)-.3*bump(t,.45,.47,.50,.52),0),None),96),
 'rack_arm':key(lambda t:(None,quat(0,0,.35*bump(t,.36,.385,.45,.48)+.03*sin(tau*t)),(0,.05*bump(t,.36,.385,.45,.48),0)),64),
 'box_lid':key(lid,96),'flames':flame_keys(),
 'sofa_eyes':key(lambda t:((1,max(.03,1-bump(t,.2,.206,.215,.222)-bump(t,.55,.556,.565,.572)-bump(t,.58,.586,.59,.596)),1),None,(.35*smooth(.6,.7,t)*(1-smooth(.9,.98,t)),0,0)),96)}
WARP[0]=None
finish('local13_hall',blocks=[[-7.0,-5.9,2.1,1.0],[-4.35,-4.8,2.1,.9],[-8.05,-3.55,.6,.6],[0,-6.05,5.2,1.0],[0,-3.4,1.3,.8],[3.75,-5.8,.6,.6],[6.5,-6.0,1.7,.9],[7.95,-5.6,1.7,1.4],[8.8,-3.5,.5,2.6],
 [-5.55,-1.05,3.6,1.1],[-7.75,.1,1.1,1.5],[-3.35,.1,1.1,1.5],[-5.5,1.35,.8,.8],[4.35,-.55,2.2,2.2],[6.75,2.55,2.7,1.6],[8.5,2.1,.4,2.5],[-6.35,4.75,3.0,2.6],[-3.95,5.3,.8,.7],
 [-2.75,3.0,.7,.6],[-.7,3.65,.5,.5],[.75,3.85,1.2,.9],[2.45,3.35,.7,.7],[4.3,4.95,.95,.8],[8.35,5.7,.8,.8],[-8.35,2.6,.7,.7]],stand=[-6.95,-3.9],
 anim={'live':(16.0,anim)},ground=False,floor=False,reach=.9,
 extra=dict(room=True,walk=[[-8.75,-6.2],[8.75,-6.2],[8.75,6.3],[-8.75,6.3]],exits={'door':[-6.95,-4.6]},
  spots={'door':[-6.95,-4.0,0],'doris':[-4.45,-5.75,.1],'agnes':[0,-4.6,0],'speaker':[0,-1.6,3.14],'oswin':[2.1,-1.2,-.9],'chair':[4.35,.95,3.14],'grub':[-3.0,1.9,2.2],'moll':[-5.6,.55,3.14],'board':[4.6,-5.0,3.14],'box':[3.75,-4.9,3.14],'tub':[5.0,3.4,1.9],'cake':[-4.4,3.2,-2.4],'window':[0,-5.2,3.14],'rack':[-7.2,-2.8,-2.2],'stove':[7.3,-4.2,2.8],'music':[4.2,5.9,3.0]}))
