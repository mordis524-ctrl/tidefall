"""Under the bell: the old well shaft where the moon's rope is tied. Round room, floor y=0, radius 13, free to walk to radius 11 (the post in the middle aside).
The rope comes down through a hole in the roof in a beam of red moonlight and is tied round a stone post in ONE knot as big as a cottage; then it runs
on along the floor into black water, where Josiah stands. The post stays when the knot is gone: you can run round it to get untied.
Nodes: knot, rope_down, rope_low (hide all three when the Hitch gets up), first_loop, loop_shine (hidden: the last loop, pulled so tight that it shines),
roof (hidden: for low cameras and films), ray (light beam). Clips: breathe (knot, 8 s), drip. Run: knot_cave.py"""
import sys
from room_kit import *
rng.seed(100);R=13.;RED='#ff4a38';GREEN_='#2fe8ad'
WARM=(.30,.235,.37);DEEP=(.42,.3,.5)
def wall_h(a):                                              # a = angle, 0 south. High in the north, knee high at the camera
    t=.5-.5*cos(a);return .75+8.4*max(0,(t-.13)/.87)**1.15
def rough(a,y):return .34*sin(a*7+y*.8)+.22*sin(a*13-y*1.7+1)+.13*sin(a*29+y*3.1)
def pol(r,a,y=0.):return V((r*sin(a),y,r*cos(a)))
PZ=-R-.35                                                   # the pool in its alcove, half under the north wall
ALC=lambda a:abs(((a-pi+pi)%tau)-pi)<.265
# ---- floor: rings of old paving, wet, hollowed where a hundred years of rope went over it
node('floor');disc(0,0,R+.9,-.07,'trim',lambda u,v:(u*4,v*4),44,3,(.16,.09,.2))
rr=[1.55,2.55,3.7,4.9,6.2,7.5,8.8,10.0,11.1,12.2,R+.7]
for k,(r0,r1) in enumerate(zip(rr,rr[1:])):
    n=[9,14,18,22,26,31,35,39,42,46][k]
    for i in range(n):
        a0,a1=tau*(i+.5*(k%2))/n,tau*(i+1+.5*(k%2))/n;g_=.028/((r0+r1)/2)*1.2;am=(a0+a1)/2
        if r1>R-.9 and ALC(am) and k==9:continue
        c=mul(tone(.13),(.125-.005*k,.105-.004*k,.235-.008*k));lift=rng.uniform(-.015,.02);e=.03;mat='wet'
        P=[pol(r0+e,a0+g_,lift),pol(r1-e,a0+g_,lift),pol(r1-e,am,lift),pol(r1-e,a1-g_,lift),pol(r0+e,a1-g_,lift)];nn=(P[1]-P[0]).cross(P[2]-P[1]);P=P if nn.y>0 else P[::-1];add(mat,P,None,c)
ringband(0,0,11.1,11.42,-.02,.045,60,'brass',bevel=.012)     # an old brass ring: do not stand past this when she pulls
for i in range(41):a=pi+.27+(tau-.54)*(i+.5)/41;p=pol(11.75,a,.03);box(tuple(p),(.24,.02,.13),'brass',a,.005,mul(1.,rng.uniform(.6,1.2)))   # one plate for every man who pulled. Forty, and one more
# ---- the wall: cut stone below, the hill's own rock above
node('walls');n=66
for i in range(n):
    a0,a1=tau*i/n,tau*(i+1)/n;am=(a0+a1)/2;h0,h1=wall_h(a0),wall_h(a1)
    lo=3.3 if ALC(am) else 0.
    if max(h0,h1)<=lo:continue
    cut=lambda a:min(wall_h(a),3.1+.35*sin(a*5))
    if lo==0:
        m=max(1,round(max(cut(a0),cut(a1))/1.05))
        for j in range(m):f=lambda a,q:pol(R+.05*sin(a*31),a,cut(a)*q);q=[f(a1,j/m),f(a0,j/m),f(a0,(j+1)/m),f(a1,(j+1)/m)];add('stone',q,[(-t*R/5,-p.y/5) for t,p in zip((a1,a0,a0,a1),q)],mul(WARM,1.))
    m=max(1,round((max(h0,h1)-3)/1.15))
    for j in range(m):
        def f(a,q):y0=max(cut(a),lo);y=y0+(wall_h(a)-y0)*q;return pol(R-.25-.10*max(0,y-3)+rough(a,y)*min(1,(y-2.6)*.6)*.8,a,y)
        q=[f(a1,j/m),f(a0,j/m),f(a0,(j+1)/m),f(a1,(j+1)/m)]
        if (q[2]-q[1]).length>.05 or (q[3]-q[0]).length>.05:add('trim',q,None,mul((.155,.10,.25),rng.uniform(.78,1.2)),True)
    P=lambda a,o,dy:pol(R-.25-.10*max(0,wall_h(a)-3)+o,a,wall_h(a)+dy);q=[P(a0,-.25,.0),P(a1,-.25,.0),P(a1,1.5,.12),P(a0,1.5,.12)];nn=(q[1]-q[0]).cross(q[2]-q[1]);add('trim',q if nn.y>0 else q[::-1],None,(.2,.12,.27))
    q=[P(a0,1.5,.12),P(a1,1.5,.12),pol(R+1.5,a1,-.7),pol(R+1.5,a0,-.7)];nn=(q[1]-q[0]).cross(q[2]-q[1]);add('trim',q if nn.dot(pol(1,am))>0 else q[::-1],None,(.16,.09,.22))
for a in (D(112),D(142),D(-142),D(-112),D(-84)):              # ribs of masonry that hold the tower up
    h=wall_h(a)+.1
    for j in range(int(h/.78)):y=.78*j;w=1.15+.14*(j%2);box(tuple(pol(R-.32-.055*y,a,y)),(w,.76,1.0),'trim' if j%3 else 'stone',a,.07,mul(tone(.07),mul(WARM,.95)))
node()
# a leaning fringe of rock teeth and roots along the top edge breaks the silhouette
for i in range(22):
    a=pi+(i-10.5)*.17;h=wall_h(a)
    if h<4:continue
    p=pol(R-.7-.1*(h-3),a,h-.15);l=rng.uniform(.5,1.5);sweep([(*p,rng.uniform(.2,.34)),(p.x*.97,p.y-l*.55,p.z*.97,.13),(p.x*.965,p.y-l,p.z*.965,.012)],'trim',5,(.13,.085,.22),False,True)
# ---- the alcove and the black water under it
Ma=flat((0,0,-R+.35));voussoirs(Ma,6.1,3.9,.72,-.9,.42,13,legs=3,bevel=.08)
q=archline(6.1,3.9,12);add('trim',[(p[0],p[1],-R-2.6) for p in q],None,(.035,.02,.05));[add('trim',[(a[0],a[1],-R+.3),(b[0],b[1],-R+.3),(b[0],b[1],-R-2.6),(a[0],a[1],-R-2.6)],None,(.17,.09,.18)) for a,b in zip(q[1:],q[2:]+q[:1])]
W_=2.9
for i in range(28):a,b=tau*i/28,tau*(i+1)/28;add('trim',[(0,-.02,PZ),(W_*sin(a),-.02,PZ+2.15*cos(a)),(W_*sin(b),-.02,PZ+2.15*cos(b))],None,(.012,.02,.045))
for k in range(4):
    for i in range(30):a,b=tau*i/30,tau*(i+1)/30;r=.45+.62*k;w=.022;f=lambda r,t:(r*sin(t),-.008,PZ+.74*r*cos(t));add('glow',[f(r,a),f(r+w,a),f(r+w,b),f(r,b)],[SEA(.3,.75-.12*k)]*4)
lathe([(W_+.55,-.05),(W_+.52,.2),(W_+.1,.24),(W_-.04,.12),(W_-.04,-.2)],'trim',34,(0,0,PZ),tint=mul(WARM,.9),ratio=.77);LIGHTS.append([0,.7,PZ+1.0,GREEN_,3.6,.8])
for i in range(9):a=rng.uniform(-1.3,1.3);sweep([(2.7*sin(a)*1.0,-.05,PZ+2.*cos(a),.03),(2.8*sin(a),.3+.2*rng.random(),PZ+2.1*cos(a),.012)],'trim',3,(.1,.35,.2))
# a hat, floating, and six more pegs with six coats: the First Shift took them off before they went down
lathe([(.3,.0),(.31,.02),(.17,.05),(.15,.2),(.01,.22)],'trim',10,(1.5,-.01,PZ+.8),tint=(.2,.06,.08))
for i in range(6):
    a=D(163)-i*.062 if i<3 else D(-163)+(i-3)*.062;p=pol(R-.28,a,2.35);d=-pol(1,a);sweep([(*(p-d*.1),.03),(*(p+d*.18+V((0,.06,0))),.03)],'brass',4);t=[(.16,.04,.07),(.05,.07,.2),(.24,.12,.05)][i%3];sweep([(*(p+d*.14),.07),(*(p+d*.17+V((0,-.3,0))),.2),(*(p+d*.17+V((0,-1.1,0))),.23),(*(p+d*.17+V((0,-1.5,0))),.27)],'trim',7,t)
# ---- the stair comes down along the west wall out of the dark, with the red rope on rings beside it
A0,A1=D(-50),D(-103);NS=15
for i in range(NS):
    a0,a1=A0+(A1-A0)*i/NS,A0+(A1-A0)*(i+1)/NS;y=.27*(i+1);r0,r1=R-2.0,R+.05;am=(a0+a1)/2;c=mul(tone(.07),mul(WARM,.98))
    q=[pol(r0,a0,y),pol(r0,a1,y),pol(r1,a1,y),pol(r1,a0,y)];nn=(q[1]-q[0]).cross(q[2]-q[1]);add('wet',q if nn.y>0 else q[::-1],None,c);q=[pol(r0,a0,y-.27),pol(r1,a0,y-.27),pol(r1,a0,y),pol(r0,a0,y)];nn=(q[1]-q[0]).cross(q[2]-q[1]);add('trim',q if nn.dot(pol(1,am+pi/2))>0 else q[::-1],None,mul(c,.7))
    for j in range(max(1,round(y/1.1))):m=max(1,round(y/1.1));q=[pol(r0,a0,y*j/m),pol(r0,a1,y*j/m),pol(r0,a1,y*(j+1)/m),pol(r0,a0,y*(j+1)/m)];nn=(q[1]-q[0]).cross(q[2]-q[1]);add('stone',q if nn.dot(pol(1,am))<0 else q[::-1],None,mul(WARM,.95))
p=pol(R-.2,A1-.07,.27*NS);Md=flat(tuple(p),A1-.07+pi);q=archline(1.7,2.7,8);add('trim',[Md(*a,-.1) for a in q],None,(.03,.015,.05));voussoirs(Md,1.7,2.7,.38,-.2,.32,9,legs=3);LIGHTS.append([*(p-pol(1.2,A1)+V((0,1.7,0))),'#ffa23c',5,1.2]);lamp(bracket(tuple(Md(1.45,2.5,.0)),tuple(M_normal(Md)),.9),.9,1.2,radius=6.5)
rope([tuple(pol(R-.32,A0+(A1-A0)*t,1.0+.27*NS*t+.07*sin(t*22))) for t in np.linspace(-.02,1,16)],.07,6,1)
# lamps, drips of green light in the cracks, things people brought
for a,y in((D(66),1.75),(D(100),2.4),(D(153),4.7),(D(-153),4.7),(D(-128),2.6)):Mw=flat(tuple(pol(R-.3-.06*y,a,y)),a+pi);lamp(bracket(tuple(Mw(0,.6,0)),tuple(M_normal(Mw)),1.),1.15,1.25,radius=8)
for i in range(7):
    a=[D(125),D(131),D(-124),D(-133),D(84),D(172),D(-172)][i];y=[4.6,5.6,5.0,6.2,3.6,6.3,6.6][i];P=[pol(R-.42-.1*max(0,v-3)+rough(a+.03*sin(v*4+i),v)*.5-.16,a+.03*sin(v*4+i),v) for v in np.linspace(y,.1,7)];seep([V(p)-pol(.10,a) for p in curve(P,3)],.055);LIGHTS.append([*(P[3]-pol(.9,a)),GREEN_,3.2,.7])
for a,r in((D(70),12.1),(D(-160),11.9),(D(152),11.9)):
    p=pol(r,a);k=rng.randint(4,6)
    for i in range(k):b=i*2.4;s_=.13*sqrt(i);h=.16+.09*((i*5)%4);x,z=p.x+s_*sin(b)*1.6,p.z+s_*cos(b)*1.6;lathe([(.055,0),(.06,h),(.01,h)],'trim',6,(x,0,z),tint=(1.25,1.05,.85));add('glow',[(x-.03,h+.0,z),(x+.03,h,z),(x,h+.14,z+.01)],[GLASS(.4,.4),GLASS(.6,.4),GLASS(.5,.7)])
    LIGHTS.append([p.x,.5,p.z,'#ffa23c',2.4,.9])
box(tuple(pol(12.0,D(92))),(1.3,.5,.75),'wood',D(92),.05,.8);lathe([(.2,0),(.26,.3),(.25,.3)],'brass',10,tuple(pol(11.9,D(80))));barrel(*pol(12.1,D(74))[::2],0,.42,.9,(.8,.7,.75))
# ---- the post
lathe([(1.5,-.05),(1.5,.22),(1.22,.32),(1.02,.55),(.92,1.2),(.86,2.4),(.92,3.0),(1.18,3.25),(1.3,3.5),(1.22,3.85),(.8,4.1),(.0,4.2)],'trim',22,(0,0,0),tint=mul(WARM,.92),wob=.02);lathe([(1.31,3.42),(1.38,3.52),(1.3,3.62)],'brass',22,(0,0,0))
for k in range(3):y=1.0+.62*k;lathe([(.93,y-.2),(.8,y),(.93,y+.2)],'trim',20,(0,0,0),tint=(.7,.42,.4))                                                            # grooves the rope has eaten
# ---- THE KNOT: a five-petaled ring of rope woven round the post, over, under, over, and then the parts that make no sense
KR,KA,KB,rk=2.5,1.16,.36,.37;RT=(.62,.55,.6)
def braid(t):
    rho=KR+KA*cos(5*t);h=1.5-.62*(rho-KR)-.05*(rho-KR)**2+KB*sin(10*t);return V((rho*sin(3*t+.0),h,rho*cos(3*t+.0)))
wave=lambda ph:(lambda p:(lambda q,a:(.10*sin(2*a+ph)*p[0]/max(.6,q),.055*sin(3*a+ph*1.0+1),.10*sin(2*a+ph)*p[2]/max(.6,q)))(hypot(p[0],p[2]),atan2(p[0],p[2])))
node('knot',(0,1.7,0),None,[wave(0),wave(pi/2)]);n=200;rope([tuple(braid(pi+tau*i/n)) for i in range(n+1)],rk,10,1,RT,caps=False)
rope([(1.24*sin(a),2.72+.13*a/tau*5,1.24*cos(a)) for a in np.linspace(.2,tau*1.45,34)],rk*.8,9,1,mul(RT,.85),caps=False)      # a turn and a half round the neck of the post
def pt(r,a,y):return tuple(pol(r,D(a),y))
rope([pt(1.3,150,3.2),pt(1.9,128,3.35),pt(2.9,112,2.75),pt(4.0,104,1.5),pt(4.9,100,.5),pt(5.5,90,.36),pt(5.9,76,.38),pt(6.7,70,.36)],rk,10,5,RT,fray=True)                      # one end to the right
rope([pt(1.3,-160,3.4),pt(1.9,-135,3.4),pt(3.0,-116,2.65),pt(4.1,-108,1.3),pt(4.9,-104,.42),pt(5.6,-112,.36),pt(6.0,-124,.38),pt(5.6,-136,.36),pt(4.8,-134,.55),pt(4.4,-122,.95),pt(4.7,-108,1.05),pt(5.6,-100,.75),pt(6.6,-98,.36),pt(7.3,-93,.36)],rk*.95,10,4,mul(RT,.95),fray=True)   # the other to the left, once round itself, for luck
rope([pt(1.2,60,3.35),pt(.7,40,4.2),pt(.35,-30,4.55),pt(.7,-130,4.3),pt(1.3,-125,3.5)],rk*.85,9,5,RT,caps=False)          # and one over the top, like somebody in a hurry
node('first_loop',(0,2.4,1.7));FL=[pt(1.15,-34,3.0),pt(1.75,-30,3.25),pt(2.5,-17,3.05),pt(2.95,0,2.75),pt(2.5,17,3.05),pt(1.75,30,3.25),pt(1.15,34,3.0)];rope(FL,rk*1.0,10,5,(1.15,1.0,.9),caps=False)
node('loop_shine',(0,2.4,1.7))
Pc=[V(p) for p in curve(FL,5)]
for i,(a,b) in enumerate(zip(Pc,Pc[1:])):                    # a skin of light a hair outside the rope
    d=(b-a).normalized();u=d.cross(V((0,1,0))).normalized();v=u.cross(d)
    for k in range(8):f=lambda p,k:p+(u*sin(tau*k/8)+v*cos(tau*k/8))*rk*1.2;add('glow',[f(a,k),f(a,k+1),f(b,k+1),f(b,k)],[GLASS(.35+.3*(k%2),.5+.3*(i%2)),GLASS(.65-.3*(k%2),.5+.3*(i%2)),GLASS(.65-.3*(k%2),.8-.3*(i%2)),GLASS(.35+.3*(k%2),.8-.3*(i%2))])
node('rope_down');rope([(.12,13.5,-1.6),(.1,10.,-1.15),(.05,7.0,-.72),(-.1,5.3,-.55),(-.75,4.2,-1.0),(-1.3,3.35,-1.3),(-1.2,2.7,-1.9),(-.3,2.2,-2.6)],rk*1.08,10,4,mul(RT,1.15),caps=False)
node('rope_low');rope([pt(2.2,176,1.5),pt(3.2,178,.9),pt(4.6,180,.52),pt(7.5,180.6,.44),pt(10.4,180,.45),(0.05,.52,-R+.55),(0,.25,PZ+.9),(0,-.5,PZ+.35)],rk,10,4,mul(RT,.8),caps=False);node()
for i in range(26):a=rng.uniform(0,tau);r=rng.uniform(4.2,6.8);s_=rng.uniform(.08,.24);box((r*sin(a),0,r*cos(a)),(s_*1.3,s_*.7,s_),'stone',rng.random()*3,.02,WARM)                    # what it has eaten off the post
# ---- moonlight
LIGHTS+=[[0,6.6,1.2,RED,10.5,1.5],[0,3.8,3.6,RED,7,1.0]]
node('ray')
for k,(rt,rb,cc) in enumerate(((1.5,3.9,(.055,.010,.008)),(.85,2.3,(.085,.022,.015)))):
    for j in range(6):
        t0,t1=j/6,(j+1)/6;y=lambda t:13.5-13.2*t;f=lambda t:sin(pi*min(1,t*1.15+.08))**.7*(1-.55*t)
        for i in range(28):
            a,b=tau*i/28,tau*(i+1)/28;P=lambda a,t:((rt+(rb-rt)*t)*sin(a),y(t),-1.5*(1-t)+(rt+(rb-rt)*t)*cos(a));add('ray',[P(a,t0),P(b,t0),P(b,t1),P(a,t1)],None,mul(cc,(f(t0)+f(t1))/2))
for i in range(28):a=rng.uniform(0,tau);r=rng.uniform(.5,3.0);y=rng.uniform(1,10);s_=.03+.03*rng.random();x,z=r*sin(a),r*cos(a);add('glow',[(x-s_,y,z),(x,y-s_,z),(x+s_,y,z),(x,y+s_,z)],[GLASS(.5,.3)]*4)   # dust, always dust
# ---- roof, only for cameras that look up
node('roof');n=40
for i in range(n):
    a,b=tau*i/n,tau*(i+1)/n
    if cos((a+b)/2)>.75:continue
    for r0,y0,r1,y1 in((2.0,12.6,3.6,12.2),(3.6,12.2,6.6,11.6),(6.6,11.6,10.,10.4),(10.,10.4,R-.9,9.1)):q=[(r0*sin(a),y0,r0*cos(a)-1.5*(r0<3)),(r1*sin(a),y1,r1*cos(a)),(r1*sin(b),y1,r1*cos(b)),(r0*sin(b),y0,r0*cos(b)-1.5*(r0<3))];q=[V(p) for p in q];nn=(q[1]-q[0]).cross(q[2]-q[1]);add('trim',q if nn.y<0 else q[::-1],None,mul((.5,.27,.33),rng.uniform(.8,1.2)),True)
ringband(0,-1.5,1.75,2.3,12.3,13.2,18,'stone',bevel=.05);node()
clips={'breathe':(8,{('knot','weights'):lambda t:(sin(tau*t),cos(tau*t)),('first_loop','scale'):lambda t:(1+.018*sin(tau*t),1+.03*sin(tau*t+.6),1+.018*sin(tau*t)),('loop_shine','scale'):lambda t:(1+.018*sin(tau*t),1+.03*sin(tau*t+.6),1+.018*sin(tau*t))},8,True)}
blocks=[[0, 0, 2.2, 2.2], [0, -12.45, 6.6, 4.2], [0, 0, 6.8, 4.6, 'knot'], [0, 0, 4.6, 6.8, 'knot'], [4.8, -0.2, 2.0, 2.2, 'knot'], [5.9, 1.7, 1.2, 1.6, 'knot'], [-5.2, -2.2, 2.6, 3.4, 'knot'], [-6.8, -0.7, 1.2, 0.8, 'knot'], [0, -6.9, 0.8, 7.0, 'knot']]      # 'knot' = only while the knot is there
deliver('knot_cave',blocks,[0,8.4],clips,dict(name='Under the bell',room=True,noShadow=['walls','floor','ray','roof'],hidden=['loop_shine','roof'],floor=dict(at=[0,0],r=11),post=dict(at=[0,0],r=1.1),round=True,walkRound=11,walk=dict(x=[-11,11],z=[-11,11]),heights=[dict(shape='box',at=[0,-12.8],w=6,d=4.4,y=-.55)],veil=dict(nodes=['rope_down','ray'],north=-2.5,wide=5),   # veil: hidden while the hero stands north of it, or the rope would hang in front of the camera
 knotBlock=dict(r=4.0),
 hitch=dict(hide=['knot','rope_down','rope_low','first_loop']),stair=dict(foot=[round(v,2) for v in pol(R-1,A0)[::2]],top=[round(v,2) for v in pol(R-1,A1)[::2]],y=round(.27*NS,2),width=2.0),
 spots=dict(fight=[3.0,7.4],door=[round(v,2) for v in pol(R-2.6,D(-40))[::2]],josiah=[.75,-12.0],marl=[2.2,6.0],loop=[.6,5.0],crane=[-1.6,5.4],water=[0,-9.6],firstShift=[[round(x,2),round(z,2)] for x,z in((-2.6,-8.8),(-1.6,-9.6),(-.6,-9.9),(.9,-9.9),(1.9,-9.4),(2.8,-8.6))])),ao=2.6,rays=20,ground=False,max_lights=8)
