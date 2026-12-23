"""The Late Room of the Evening Class, 17 x 12.6 m. The lesson began a hundred years ago and has not stopped: forty seats, four rows, inherited.
Nodes: board_text (the sentence that stops), after_what (hidden until somebody writes it), slate_a, dill_chalk (as big as a pea),
new_chalk, new_chalk_paper (hidden), your_seat. Clips: idle (books and paper birds in the air). Run: late_room.py"""
from room_kit import *
rng.seed(41);X,ZN,ZS=8.5,-6.3,6.3;VIOLET=(.2,.17,.62);OAK=(1.05,.85,.75);CR=(1.25,1.15,1.)
SC=lambda x0,y0,x1,y1:(lambda u,v:((x0+(x1-x0)*u)/1024,(y0+(y1-y0)*v)/1024))
def panel(M,u0,v0,u1,v1,w,uv,nu=1,nv=1,t=1.,mat='school'):
    for i in range(nu):
        for j in range(nv):a,b,c,d=i/nu,(i+1)/nu,j/nv,(j+1)/nv;Q=lambda p,q:M(u0+(u1-u0)*p,v1-(v1-v0)*q,w);add(mat,[Q(a,d),Q(b,d),Q(b,c),Q(a,c)],[uv(a,d),uv(b,d),uv(b,c),uv(a,c)],t)
node('floor');planks(-X,ZN,X,ZS,0,tint=(.4,.36,.66))
node('walls');M=north_wall(X,ZN,6.2,'trim',VIOLET);prism(M,rect(-X,0,X,.9),0,.12,'wood',.04,(.6,.45,.6));prism(M,rect(-X,.86,X,1.0),0,.2,'wood',.04,1.1);prism(M,rect(-X,5.5,X,5.8),0,.3,'wood',.06,1.)
for x in(-X+.15,-4.05,4.05,X-.15):box((x,0,ZN+.2),(.36,5.9,.4),'wood',0,.06,.9)
for s in(-1,1):
    side_wall(s,X,ZN,ZS,0,'trim',VIOLET,H=6.2);W=flat((s*X,0,0),-s*pi/2)
    for z in(-6.0,-3.0,.2,3.2):box((s*(X-.16),0,z),(.34,side_h(z,6.2)+.1,.36),'wood',0,.05,.9)
    for z in(-4.5,-1.4):                                     # tall evening windows; the moon is somewhere to the left
        h=2.5 if z<-3 else 1.7;window(flat((s*X,1.25,z),-s*pi/2),0,0,1.25,h,light=lambda a,b:((2.5-.42+.84*a)/3,(.5+.42-.84*b)/2),th=.24,n=7,pane='signs');LIGHTS.append([s*(X-1.2),2.0,z,'#7f6cff',3.0,.6])
low_wall(X,ZS,(-1.0,1.0),h=.55);prism(flat((0,-.02,ZS+.25),pi,pi/2-.001),rect(-1.,-.1,1.,.95),0,.05,'cloth',.01,.7);node()
# ---- the board
Bd=lambda u,v,w=0:M(u,v,w);prism(M,rect(-3.7,1.2,3.7,4.62),0,.1,'wood',.05,OAK);panel(Bd,-3.55,1.33,3.55,4.5,.105,SC(700,200,1020,500),5,3)
node('board_text',tuple(M(0,3.0,.11)));panel(Bd,-3.5,2.0,2.7,4.46,.115,SC(20,24,1004,448),5,3,1.15);node('after_what',tuple(M(0,1.7,.11)));panel(Bd,.4,1.42,2.9,1.92,.12,SC(526,518,960,604),1,1,1.15);node()
box((0,1.1,ZN+.28),(7.1,.09,.36),'wood',0,.02,OAK);[box((-2.4+.55*i+.1*sin(i*5),1.19,ZN+.3),(.12,.03,.03),'trim',i*.7,0,1.5) for i in range(4)];box((2.6,1.19,ZN+.3),(.34,.1,.16),'cloth',.2,.02,.9)
for u in(-2.6,0,2.6):lamp(bracket(tuple(M(u,5.75,.02)),(0,0,1),.95),.72,1.6,radius=4.6)
# ---- Professor Dill's desk, on the small platform she has been standing on since that evening
box((-1.55,0,-4.7),(4.9,.16,2.6),'wood',0,.04,(1.,.8,.8));DX,DZ=-2.5,-4.35;box((DX,.16,DZ),(2.1,.82,.95),'wood',0,.04,(.7,.45,.5));box((DX,.98,DZ),(2.35,.1,1.15),'wood',0,.03,OAK)
for q in(-.6,.6):prism(flat((DX,.26,DZ+.48)),rect(q-.42,.08,q+.42,.6),0,.04,'wood',.02,1.1);ball((DX+q,.62,DZ+.54),.04,'brass',6,3)
lamp((DX-.85,1.08,DZ-.2),.55,1.4,radius=3.6)
for q in(-1,1):Q=flat((DX+.15,1.09,DZ+.05),0,pi/2-.09);t=q*.02;add('trim',[V((DX+.15+q*.0,1.12,DZ+.36)),V((DX+.15+q*.42,1.1,DZ+.36)),V((DX+.15+q*.42,1.1,DZ-.2)),V((DX+.15,1.12,DZ-.2))][::q],None,1.4);[add('iron',[(DX+.15+q*.08,1.125,DZ-.1+.09*i),(DX+.15+q*.36,1.108,DZ-.1+.09*i),(DX+.15+q*.36,1.108,DZ-.085+.09*i),(DX+.15+q*.08,1.125,DZ-.085+.09*i)][::-q],None,1.4) for i in range(5)]
node('dill_chalk',(DX+.72,1.1,DZ+.3));ball((DX+.72,1.11,DZ+.3),.035,'trim',6,4,1.6);node('new_chalk',(DX+.95,1.1,DZ+.1));box((DX+.95,1.09,DZ+.1),(.3,.06,.06),'trim',.3,.01,1.6);node('new_chalk_paper',(DX+.95,1.1,DZ+.1));box((DX+.95,1.09,DZ+.1),(.34,.09,.1),'trim',.3,.02,(1.1,.8,.5));sweep([(DX+.9,1.19,DZ+.04,.012),(DX+1.0,1.19,DZ+.16,.012)],'rope',4);node()
node('slate_a',(DX-.35,1.08,DZ+.42));A_=flat((DX-.35,1.09,DZ+.42),.1,D(55));prism(A_,rect(-.24,0,.24,.42),-.03,.0,'wood',.02,1.1);panel(A_,-.2,.04,.2,.38,.006,SC(556,760,724,980),t=1.2);node()
sweep([(DX-.2,.16,DZ-1.0,.03),(DX-.2,1.3,DZ-1.05,.035)],'wood',5);box((DX,.62,DZ-.85),(.6,.07,.5),'wood',0,.02,1.);prism(flat((DX,.7,DZ-1.05)),[(-.3,0),(.3,0),(.33,.8),(0,1.0),(-.33,.8)],-.03,.04,'wood',.03,1.05,back=True)
# ---- the chalk circle on the floor, copied by four generations, one mark in it back to front
disc(2.75,-3.25,1.35,.02,'school',(lambda c:lambda u,v:c(.5+.47*u,.5+.47*v))(SC(0,512,512,1024)),30,3,1.1);ringband(2.75,-3.25,1.35,1.47,0,.05,30,'brass',bevel=.01);LIGHTS.append([2.75,.9,-3.25,'#8f7cff',2.8,.9])
# ---- forty seats
SEATS=[];COL=[(.62,.06,.09),(.05,.32,.5),(1.1,.7,.16),(.35,.14,.6),(.2,.45,.14),(1.1,.5,.25)]
ROWZ=[-.7,1.05,2.8,4.55]
for r,z in enumerate(ROWZ):
    for s in(-1,1):
        x0,x1=(-6.0,-.95) if s<0 else (.95,6.0);n=20;zf=lambda a:.5-.5*cos(tau*a*5);h=.47
        surf(lambda a,b:(x0+(x1-x0)*a,h-.075*zf(a)*sin(pi*min(1,.15+.8*b)),z+.26-.5*b),n,3,'wood',lambda a,b:(b*.4,a*2),lambda a,b:mul(OAK,.85+.6*zf(a)*sin(pi*b)));add('wood',[(x0,h-.12,z+.26),(x1,h-.12,z+.26),(x1,h,z+.26),(x0,h,z+.26)],[(0,0),(0,2),(.1,2),(.1,0)],.7)
        for q in(0,.5,1):box((x0+.12+(x1-x0-.24)*q,0,z),(.12,h-.08,.44),'wood',0,.03,.75)
        dz=z-.62;box(((x0+x1)/2,.74,dz),(x1-x0+.1,.07,.46),'wood',0,.02,OAK,True)
        for q in(0,1):box((x0+.1+(x1-x0-.2)*q,0,dz),(.1,.74,.36),'wood',0,.02,.8)
        box(((x0+x1)/2,.42,dz-.14),(x1-x0,.05,.12),'wood',0,.01,.8)
        for i in range(5):
            x=x0+(x1-x0)*(i+.5)/5;k=(r*10+i+(5 if s>0 else 0));SEATS.append([round(x,2),h-.06,z]);t=k%6
            if (r,s,i) in((1,1,1),(1,1,2)):continue            # second bench: his empty place, and the one next to it
            if t in(0,3):q=flat((x,.815,dz+.03),.15*(t-1),pi/2-.1);prism(q,rect(-.17,-.13,.17,.13),-.0,.02,'wood',.01,1.1);add('trim',[q(-.14,-.1,.022),q(.14,-.1,.022),q(.14,.1,.022),q(-.14,.1,.022)],None,(.05,.09,.16));sweep([(*q(-.09,.02,.026),.007),(*q(-.02,.05,.026),.007),(*q(.05,-.0,.026),.007),(*q(.1,.03,.026),.007)],'trim',3,1.5)
            if t==1:box((x,.81,dz),(.3,.06,.22),'trim',.2,.01,COL[k%5]);box((x+.02,.87,dz+.01),(.27,.05,.2),'trim',-.1,.01,COL[(k+2)%6])
            if t==2:lathe([(.07,0),(.08,.05),(.04,.08),(.045,.1)],'trim',7,(x,.81,dz),tint=(.12,.1,.35));sweep([(x,.86,dz,.008),(x+.1,1.12,dz-.02,.03),(x+.15,1.2,dz-.03,.004)],'trim',4,1.4)
            if t==4:lathe([(.05,0),(.05,.16)],'trim',7,(x,.81,dz),tint=1.35);lathe([(.1,0),(.11,.02),(.05,.03)],'brass',8,(x,.81,dz));twoside=[(x-.03,.98,dz),(x+.03,.98,dz),(x+.0,1.12,dz+.01)];add('glow',twoside,[GLASS(.4,.4),GLASS(.6,.4),GLASS(.5,.7)]);LIGHTS.append([x,1.15,dz+.05,'#ffa23c',1.5,.8])
            if t==5:[sweep([(*q,.05) for q in curve([(x-.3,h-.02,z-.1),(x-.05,h+.03,z-.16),(x+.22,h+.0,z-.02),(x+.02,h+.05,z+.12),(x-.12+.14*j,h-.02,z+.3),(x-.14+.16*j,.12+.08*j,z+.33)],2)],'trim',5,mul(COL[(k//6*2+1)%6],1.-.25*j)) for j in(0,1)]     # a scarf left to keep the place warm
node('your_seat',(SEATS[17][0],.47,ROWZ[1]));x=SEATS[17][0];box((x,.42,ROWZ[1]),(.7,.12,.42),'cloth',.06,.05,1.1);node()
# ---- the stove by the third bench
SX,SZ=7.35,2.55;box((SX,0,SZ),(1.3,.1,1.3),'stone',0,.03);lathe([(.38,.1),(.46,.3),(.5,.75),(.44,1.15),(.5,1.2),(.5,1.28),(.2,1.42),(.16,1.5)],'trim',12,(SX,0,SZ),tint=IRON);sweep([(SX,1.45,SZ,.14),(SX,2.3,SZ,.14),(SX+.25,2.6,SZ-.2,.14),(X-.05,2.75,SZ-.5,.14)],'trim',8,IRON);Fd=flat((SX-.4,.35,SZ+.28),-pi/4)
prism(Fd,rect(-.22,0,.22,.42),-.05,.06,'trim',.03,IRON);add('glow',[Fd(-.16,.07,.065),Fd(.16,.07,.065),Fd(.16,.35,.065),Fd(-.16,.35,.065)],[GLASS(.2,.1),GLASS(.8,.1),GLASS(.8,.8),GLASS(.2,.8)]);[sweep([(*Fd(q,.07,.075),.014),(*Fd(q,.35,.075),.014)],'iron',3,1.) for q in(-.06,.06)];LIGHTS.append([SX-.9,.7,SZ+.7,'#ff8a30',3.6,1.5])
lathe([(.16,0),(.2,.08),(.18,.2),(.09,.27),(0,.3)],'brass',9,(SX,1.42,SZ));[box((SX-.2+.13*i,0,SZ+1.15+.05*(i%2)),(.12,.12,.55),'wood',.1*i,.02,(.8,.6,.55)) for i in range(4)]
# ---- books, things that hang, things that ought to hang
def books(M,u0,u1,v,w,seed):
    u=u0;i=seed
    while u<u1-.05:b=.07+.05*((i*7)%4)/3;h=.32+.13*((i*5)%5)/4;prism(M,rect(u,v,min(u1,u+b),v+h),w,w+.26,'trim',.012,mul(COL[(i*5+i//3+seed)%6],.55+.14*((i*2)%4)));u+=b+.008;i+=1
for s in(-1,1):
    c=s*6.25;prism(M,rect(c-1.85,0,c+1.85,.3),0,.52,'wood',.03,.9)
    for y in(.3,1.0,1.75,2.5,3.25,4.0):prism(M,rect(c-1.85,y,c+1.85,y+.07),0,.5,'wood',.02,1.05)
    for q in(-1.88,0,1.82):prism(M,rect(c+q,0,c+q+.08,4.1),0,.52,'wood',.02,.95)
    for k,y in enumerate((.37,1.07,1.82,2.57)):
        books(M,c-1.78,c-.1-.35*(k%2),y,.16,k*3+(s>0)*5);books(M,c+.1,c+1.8-.5*((k+1)%2),y,.16,k*5+2+(s>0))
        if k%2:p=M(c+1.5,y,.3);ball((p.x,p.y+.17,p.z),.16,'glow' if False else 'brass',9,5,1.);sweep([(p.x-.2,p.y+.17,p.z,.012),(p.x,p.y+.24,p.z+.18,.012),(p.x+.2,p.y+.17,p.z,.012)],'iron',4)
    p=M(c-.9*s,3.32,.28);lathe([(.14,0),(.17,.05),(.17,.32),(.1,.4),(.11,.46)],'trim',9,tuple(p),tint=(.2,.25,.6));add('glow',[(p.x+(.12 if i%2==0 else .05)*sin(tau*i/10),p.y+.2+(.12 if i%2==0 else .05)*cos(tau*i/10),p.z+.18) for i in range(10)][::-1],[SEA(.5,.5)]*10)
    p=M(c+.7*s,3.32,.28);lathe([(.2,0),(.22,.04),(.05,.1),(.04,.24)],'brass',9,tuple(p));ball((p.x,p.y+.45,p.z),.24,'trim',10,7,(.1,.35,.6));sweep([(p.x+.27*sin(t),p.y+.45+.27*cos(t),p.z,.018) for t in np.linspace(0,tau,17)],'brass',4,1.,False)

Wl=flat((-X,0,0),pi/2)
for i in range(6):u=-1.05-.42*i+0;v=min(1.7,side_h(-u,6.2)-.35);sweep([(*Wl(u,v,0),.025),(*Wl(u,v+.05,.16),.025)],'brass',4);[sweep([(*Wl(u,v+.03,.13),.06),(*Wl(u+q*.05,v-.35,.15),.075),(*Wl(u+q*.07,v-.75-.1*(i%3),.14),.06)],'trim',5,mul(COL[(i*5+1)%6],1.2 if q>0 else .95)) for q in(-1,1)]     # scarves
node('sky_model',(-4.9,4.9,-2.9));cx,cy,cz=-4.9,3.9,-2.9;sweep([(cx,5.6,cz,.015),(cx,cy,cz,.015)],'iron',3,1.);ball((cx,cy,cz),.2,'brass',9,6,1.2)
for i,(r,t,q) in enumerate(((.5,.6,.09),(.78,2.6,.13),(1.05,4.4,.1))):
    sweep([(cx+r*sin(a),cy+.12*sin(a+i*2),cz+r*cos(a),.014) for a in np.linspace(0,tau,21)],'brass',4,.9,False);ball((cx+r*sin(t),cy+.12*sin(t+i*2),cz+r*cos(t)),q,'trim',8,5,[(.1,.4,.6),(1.0,.16,.1),(.5,.35,1.2)][i])
p0=(cx+.78*sin(2.6),cy+.12*sin(4.6),cz+.78*cos(2.6));node()
for k,(x,y,z,c) in enumerate(((3.6,2.9,-3.4,2),(4.7,2.4,-1.9,0),(5.7,3.1,-3.6,1))):              # three books that never came down from lesson nine
    node(f'book_{k+1}',(x,y,z));K=lambda u,v,w:(x+u*cos(.4*k)+w*sin(.4*k),y+v,z-u*sin(.4*k)+w*cos(.4*k))
    for s in(-1,1):
        q=[K(0,0,.24),K(s*.36,.14,.24),K(s*.36,.14,-.24),K(0,0,-.24)];q=q if s>0 else q[::-1];add('trim',q,None,1.45);add('trim',[(a,b-.03,c_) for a,b,c_ in q[::-1]],None,COL[c]);[sweep([(*K(s*.07,.045,-.15+.09*i),.006),(*K(s*.3,.135,-.15+.09*i),.006)],'iron',3,1.4) for i in range(4)]
    node()
for k,(x,y,z) in enumerate(((-1.6,2.6,-1.6),(.6,3.0,-.4),(-3.4,2.7,1.0))):                       # paper birds: notes passed in class
    node(f'bird_{k+1}',(x,y,z));B=lambda u,v,w:(x+u,y+v,z+w)
    for s in(-1,1):q=[B(0,0,.2),B(s*.32,.14,-.02),B(0,.02,-.16)];q=q if s>0 else q[::-1];add('trim',q,None,1.55);add('trim',q[::-1],None,1.3)
    q=[B(0,0,.2),B(0,.02,-.16),B(0,-.09,0)];add('trim',q,None,1.4);add('trim',q[::-1],None,1.4);node()
clips={'idle':(12,{**{(f'book_{k}','translation'):(lambda t,k=k:(0,.12*sin(tau*2*t+k*2),0)) for k in(1,2,3)},**{(f'book_{k}','rotation'):(lambda t,k=k:(.06*sin(tau*2*t+k),.3*sin(tau*t+k),0)) for k in(1,2,3)},
 **{(f'bird_{k}','translation'):(lambda t,k=k:(1.1*(sin(tau*t+k*2)-sin(k*2)),.2*sin(tau*3*t+k),.7*(cos(tau*t+k*2)-cos(k*2)))) for k in(1,2,3)},**{(f'bird_{k}','rotation'):(lambda t,k=k:(0,tau*t+k*2+pi/2,.2)) for k in(1,2,3)},('sky_model','rotation'):lambda t:(0,tau*t,0)},6,True)}
deliver('late_room',[[-2.5,-4.45,2.5,1.4]]+[[s*3.475,z-.2,5.2,1.35] for z in ROWZ for s in(-1,1)]+[[SX,SZ,1.4,1.4],[-6.2,ZN+.3,4.2,.8],[6.2,ZN+.3,4.2,.8]],[0,-2.4],clips,dict(name='The Late Room',room=True,noShadow=['walls','floor'],hidden=['after_what','new_chalk','new_chalk_paper'],walk=dict(x=[-8.1,8.1],z=[-5.7,6.0]),
 board=dict(says='Tonight you will learn how to hold on, and after that',node='board_text',note='placeholder until the writer decides; SENTENCE in room_paint.py'),
 spots=dict(door=[0,5.9],dill=[-.6,.16,-4.5],board=[1.2,.16,-5.4],circle=[2.75,-3.25],yourSeat=[SEATS[17][0],.47,ROWZ[1]],emptySeat=[SEATS[16][0],.47,ROWZ[1]],otto=SEATS[4],stove=[6.2,2.2],seats=SEATS)),ao=1.8,rays=20,ground=False,max_lights=8)
