"""The land around the city: vineyard_row (4 m, repeats along x), lemon_tree, old_villa, wayshrine, moor_stone_a, moor_stone_b,
windbent_tree, ruined_arch. Run: wilds.py [names]"""
import sys,subprocess
ALL=['vineyard_row','lemon_tree','old_villa','wayshrine','moor_stone_a','moor_stone_b','windbent_tree','ruined_arch']
which=sys.argv[1:]
if len(which)!=1:
    for w in which or ALL:
        if subprocess.run([sys.executable,__file__,w]).returncode:sys.exit(1)
    sys.exit()
import grand as g
from grand import *
which=which[0];D=math.radians;rng.seed(31+ALL.index(which))
LEMON=(1.45,1.42,.2);MOSS=(.42,.62,.3)
def clump(c,r,n,col=(1,1,1),size=1.,f=0,low=.42,top=1.1,kind=1):
    """Leaf crown with its own hue: dark belly, lit top."""
    c=V(c);r=V(r)
    for i in range(n):
        z=1-1.5*(i+.5)/n;a=i*2.39996+rng.uniform(-.2,.2);q=sqrt(max(0,1-z*z));d=V((q*cos(a),z,q*sin(a)));p=c+V((d.x*r.x,d.y*r.y,d.z*r.z))*rng.uniform(.7,1.03);k=low+(top-low)*min(1,max(0,.48+.42*d.y+.18*d.z+rng.uniform(-.12,.12)))
        card(p,d+V((0,.6,.35)),size*rng.uniform(.8,1.2),0 if rng.random()<f else kind,mul(col,k))
def boulder(pts,mat='stone',n=11,tint=1.,wob=.08,lean=(0,0),moss=None):
    """Standing stone: (radius x, radius z, height) rings with corners rubbed off by weather."""
    s=SCALE[mat];rows=[]
    ph=[rng.uniform(-wob,wob) for _ in range(n)]
    for j,(rx,rz,y) in enumerate(pts):
        rows.append([V((lean[0]*y+rx*(1+ph[i%n]+rng.uniform(-wob,wob)*.35)*sin(tau*i/n)*(1.1 if i%2 else 1),y+rng.uniform(-.05,.05)*(0<j<len(pts)-1),lean[1]*y+rz*(1+ph[i%n])*cos(tau*i/n))) for i in range(n)])
    for j,(a,b) in enumerate(zip(rows,rows[1:])):
        for i in range(n):
            k=(i+1)%n;q=[a[i],a[k],b[k],b[i]];t=tint;y=sum(p.y for p in q)/4;add(mat,q,None,mul(t,1.+.05*((i*3+j)%3-1)))
    add(mat,rows[-1],None,mul(tint,1.08));return rows
def mosscap(rows,c=MOSS,h=.07):
    top=rows[-1];m=sum(top,V((0,0,0)))/len(top);n=len(top);ring=[p+(p-m)*.06+V((0,-.12-rng.uniform(0,.14),0)) for p in top];up=[p+(m-p)*.12+V((0,h,0)) for p in top]
    for i in range(n):k=(i+1)%n;add('trim',[ring[i],ring[k],up[k],up[i]],None,mul(c,.85));add('trim',[up[i],up[k],m+V((0,h*1.7,0))],None,mul(c,1.2))
def heather(r0,r1,n,a0=0,a1=tau,size=.6):
    for i in range(n):
        a=rng.uniform(a0,a1);r=rng.uniform(r0,r1);s=size*rng.uniform(.7,1.2);t=rng.uniform(.65,1.05);card((r*sin(a),s*.32,r*cos(a)),(sin(a)*.5,.75,cos(a)*.5+.3),s,3 if i%3 else 1,mul((.78,.62,1.25) if i%3 else (.8,.85,.7),t))
if which=='vineyard_row':
    for x in(-2,0):
        sweep([(x,-.1,0,.085),(x+.04,.8,.02,.075),(x,1.75,0,.07)],'wood',6,1.);ball((x,1.78,0),.08,'wood',6,3)
    for y in(.8,1.45):sweep([(-2,y,0,.016),(-1,y-.05,0,.016),(0,y,0,.016),(1,y-.05,0,.016),(2,y,0,.016)],'iron',3,2.,False)
    for x in(-1.05,.95):
        sweep([(*p,r) for p,r in zip(curve([(x+.1,-.1,.02),(x-.1,.3,.08),(x+.12,.6,-.04),(x,.95,.02)],3),np.linspace(.13,.06,10))],'wood',6,.85)
        for s in(-1,1):sweep([(*p,r) for p,r in zip(curve([(x,.9,.02),(x+s*.4,1.15,.06),(x+s*.95,1.3,0)],3),np.linspace(.055,.02,7))],'wood',5,.85)
    for i in range(74):
        x=-1.95+3.9*(i+.5)/74;y=1.18+.42*sin(i*2.4)+rng.uniform(-.1,.1);z=.24*(1 if i%2 else -1)*rng.uniform(.4,1.1);k=.55+.5*(y-.75)/.95+(.08 if z>0 else 0);card((x,y,z),(rng.uniform(-.4,.4),.75,.9 if z>0 else -.6),rng.uniform(.55,.8),1,mul((1.2,1.12,.62) if i%5 else (1.6,.8,.45),k))
    for i in range(9):                                      # grapes, dusty violet, lit from behind
        x=-1.75+.44*i+rng.uniform(-.1,.1);y=.98+rng.uniform(-.12,.12);z=.3
        for j,(a,b,c,r) in enumerate(((0,0,0,.075),(.08,-.02,.02,.07),(-.07,-.03,.03,.07),(.03,-.1,.05,.07),(-.02,-.17,.03,.06),(.01,-.23,.02,.045))):ball((x+a,y+b,z+c),r,'trim',5,3,mul((.5,.2,.62),1.15 if j%2 else .9))
    bush((-1.9,.2,.35),(.35,.3,.3),10,None,.9,.55)            # a rose at the end of each row, to catch sickness first
    deliver('vineyard_row',[[0,0,4,.7]],[0,1.6],None,dict(repeat=4),ao=1.2,rays=24)
if which=='lemon_tree':

    T0=[(0,-.1,0),(.12,.7,.08),(-.08,1.35,.02),(.1,1.95,-.02)];sweep([(*p,r) for p,r in zip(curve(T0,3),np.linspace(.26,.15,10))],'wood',8,1.05)
    for i in range(6):a=i*tau/6+.3;sweep([(0,.22,0,.13),(.32*sin(a),.06,.32*cos(a),.1),(.62*sin(a),-.05,.62*cos(a),.03)],'wood',5,.9)
    for q in([(.05,1.7,0),(.6,2.2,.25),(1.0,2.7,.3)],[(.0,1.6,0),(-.55,2.15,.3),(-.95,2.6,.45)],[(.05,1.8,0),(.05,2.5,-.4),(.1,3.0,-.5)]):sweep([(*p,r) for p,r in zip(curve(q,3),np.linspace(.12,.04,7))],'wood',5,1.)
    C=[((.95,2.85,.25),(1.0,.75,.9)),((-.95,2.75,.4),(1.0,.75,.9)),((0,3.45,-.25),(1.15,.85,1.0)),((.05,2.75,.95),(.85,.6,.6))]
    for c,r in C:clump(c,r,66,(1.3,1.3,.85),.95,.0,.5,1.25)
    for i in range(24):                                     # lemons, a ramp in each: they are the lamps of the terraces
        c,r=C[i%4];a=rng.uniform(-1.5,1.5);b=rng.uniform(-.75,.35);d=V((sin(a)*cos(b),sin(b),cos(a)*cos(b)));p=V(c)+V((d.x*r[0],d.y*r[1],d.z*r[2]))*1.06;lathe([(0,-.21),(.05,-.17),(.135,-.05),(.14,.05),(.07,.14),(0,.17)],'trim',7,tuple(p),tint=LEMON)
    for i in range(5):a=rng.uniform(-1.4,1.4);r=rng.uniform(.7,1.4);ball((r*sin(a),.08,r*cos(a)),.095,'trim',6,4,LEMON,(1.3,.9,.9))
    for i in range(7):c,r=C[i%4];a=rng.uniform(-1,1);card((c[0]+r[0]*sin(a),c[1]+.3,c[2]+r[2]*cos(a)),(sin(a),.7,cos(a)),.45,0,(1.5,1.5,1.4))
    deliver('lemon_tree',[[0,0,.8,.8]],[0,1.6],None,None,ao=1.2,rays=20)
if which=='wayshrine':
    box((0,-.1,0),(1.5,.4,1.3),'trim',.05,.08);box((0,.3,0),(1.1,.22,.95),'trim',-.04,.06);box((0,.5,0),(.72,1.0,.62),'stone',.02,.06,taper=.9);box((0,1.48,0),(1.05,.16,.85),'trim',0,.05)
    M=flat((0,1.64,.3));arcade(M,-.45,.45,0,1.15,[(0,.6,.85)],.5,back=False,n=8);voussoirs(M,.6,.85,.13,-.02,.1,7,legs=2,bevel=.02)
    for s in(-1,1):grid(flat((s*.45,1.64,-.05),s*pi/2),-.35,0,.35,1.15,step=.7)
    grid(flat((0,1.64,-.4),pi),-.45,0,.45,1.15,step=.9);add('stone',[M(-.4,0,-.5),M(.4,0,-.5),M(.4,1,-.5),M(-.4,1,-.5)],None,.8);add('trim',[(-.45,1.645,.3),(.45,1.645,.3),(.45,1.645,-.3),(-.45,1.645,-.3)],None,.9)
    for s in(1,-1):tiles((lambda a,b,s=s:(-.72*s+1.44*a*s,2.72+.55*b,-.05+s*.66*(1-b))),3,3,1.44,.9,.06)
    for z in(.33,-.43):add('stone',([(-.45,2.75,z),(.45,2.75,z),(0,3.2,z)] if z>0 else [(.45,2.75,z),(-.45,2.75,z),(0,3.2,z)]),None,.95)
    sweep([(-.75,3.28,-.05,.07),(.75,3.28,-.05,.07)],'trim',6);ball((0,3.42,-.05),.09,'brass',7,4)
    lamp((0,1.86,.02),.62,1.2,radius=4.2)                   # the light, and what people leave: a knot, a boat, a lemon, one shoe
    rope([(-.62,1.75,.42),(-.4,1.58,.5),(-.1,1.52,.52),(.12,1.6,.55),(.02,1.72,.56),(-.08,1.58,.58),(.2,1.5,.55),(.5,1.6,.5),(.62,1.8,.4)],.04,6,3);rope([(.02,1.62,.57),(.05,1.4,.56),(.02,1.15,.52)],.035,6,3,fray=True)
    ball((.36,1.7,.2),.06,'trim',6,4,LEMON,(1.3,1,1));add('trim',[(-.4,1.7,.16),(-.18,1.7,.16),(-.29,1.66,.25)],None,1.2);box((.3,.52,.55),(.12,.08,.26),'wood',.5,.02,1.2);box((.3,.6,.48),(.11,.09,.1),'wood',.5,.02,1.1)
    for x,z,h in((-.36,.5,.17),(-.24,.56,.11),(-.46,.4,.23)):lathe([(.04,0),(.04,h)],'trim',6,(x,.52,z),tint=1.25);add('glow',[(x-.025,.53+h,z),(x+.025,.53+h,z),(x,.62+h,z+.005)],[GLASS(.4,.3),GLASS(.6,.3),GLASS(.5,.6)]);
    LIGHTS.append([-.35,.85,.6,'#ffa23c',1.6,.8]);bush((-.85,.2,.35),(.4,.35,.4),20,None,.8,.55);bush((.85,.18,.4),(.35,.3,.35),16,None,.7,.5);heather(.9,1.3,10,-1.4,1.4,.45)
    vine(flat((.37,0,.0),pi/2),[(0,.1),(.1,1.2),(-.05,2.2)],.18,.13,.45,.8);deliver('wayshrine',[[0,0,1.5,1.3]],[0,1.6],None,None,ao=.9,rays=24)
def crag(at,w,d,h,lean=(0,0),turn=0,top=.62,tilt=.5,tint=(.60,.72,1.3),cap=True,cuts=6):
    """A split slab of moor rock: broad face, narrow sides, an off-level top, flat facets with pale worn edges."""
    n=8;ang=[D(a) for a in(22,62,118,158,202,242,298,338)];lv=[-.12,.16,.42,.66,.86,1.];X,Y,Z_=at;rows=[];ct,st_=cos(turn),sin(turn)
    jit=[rng.uniform(.93,1.07) for _ in range(n)]
    for j,t in enumerate(lv):
        k=(1-(1-top)*max(0,t)**1.6)*(1+.07*sin(t*7+X))*(.86 if j==len(lv)-1 else 1);R=[]
        for i,a in enumerate(ang):
            x,z=w*k*sin(a)*jit[i]*rng.uniform(.96,1.04),d*k*cos(a)*jit[i]*rng.uniform(.95,1.05);y=t*h+(tilt*x if j>=len(lv)-2 else 0)*(1 if j==len(lv)-1 else .7)
            x+=lean[0]*max(0,y);z+=lean[1]*max(0,y);R.append(V((X+x*ct+z*st_,Y+y,Z_-x*st_+z*ct)))
        rows.append(R)
    for j,(a,b) in enumerate(zip(rows,rows[1:])):
        for i in range(n):
            k=(i+1)%n;q=[a[i],a[k],b[k],b[i]];c=sum(q,V((0,0,0)))/4;nn=(q[1]-q[0]).cross(q[3]-q[0]).normalized();e=.045
            inn=[p+(c-p).normalized()*min(.13,(c-p).length*.3)+nn*.05 for p in q];sh=mul(tint,rng.uniform(.88,1.1)*(1.1 if nn.z>.3 else .92)+.1*nn.y)
            add('trim',inn,None,sh,True)
            for m in range(4):add('trim',[q[m],q[(m+1)%4],inn[(m+1)%4],inn[m]],None,mul(tint,1.32),True)
    m=sum(rows[-1],V((0,0,0)))/n
    for i in range(n):add('trim',[rows[-1][i],rows[-1][(i+1)%n],m+V((0,.06,0))],None,mul(tint,1.35),True)
    if cap:                                                   # turf that slid down over one shoulder, with heather growing in it
        T=rows[-1];dr=[rng.uniform(.1,.24)+(.5 if i in(cuts%n,(cuts+1)%n) else 0) for i in range(n)]
        def down(i,q):a,b=rows[-1][i],rows[-2][i];l=(b-a).length;p=a+(b-a)*min(1,q/l);o=V((p.x-m.x,0,p.z-m.z)).normalized();return p+o*.17
        for i in range(n):
            k=(i+1)%n;u0,u1=T[i]+(m-T[i])*.1+V((0,.15,0)),T[k]+(m-T[k])*.1+V((0,.15,0));mid=(down(i,dr[i])+down(k,dr[k]))/2+V((0,-.16,0))
            add('trim',[down(i,dr[i]),mid,down(k,dr[k]),u1,u0],None,mul((.42,.78,.36),rng.uniform(.8,1.)));add('trim',[u0,u1,m+V((0,.26,0))],None,(.62,1.1,.42))
        for i in range(9):p=T[i%n]+(m-T[i%n])*rng.uniform(.1,.9)+V((0,.3,0));card(p,(rng.uniform(-.4,.4),.7,.6),rng.uniform(.38,.6),3 if i%3 else 1,mul((.82,.62,1.3) if i%3 else (1,1.05,.8),rng.uniform(.8,1.05)))
    return rows,m
def stones(n,r0,r1):
    for i in range(n):
        a=rng.uniform(0,tau);r=rng.uniform(r0,r1);s=rng.uniform(.25,.5);box((r*sin(a),-.1,r*cos(a)),(s*1.4,s*.9,s*1.1),'trim',rng.random()*3,.07,(.56,.68,1.2),taper=.7,roll=rng.uniform(-.2,.2))
if which=='moor_stone_a':
    # 4.7 m, leaning like somebody listening at a door. The old marks on it still hold a little light: a tide, this far above the sea
    crag((0,0,0),1.15,.62,4.5,(.17,.0),.12,.6,-.38,cuts=2);LN=[]
    M=lambda u,v:V((.17*v+u*cos(.12),v,.60-.115*max(0,v/4.5)**1.6*2.0-u*sin(.12)+.075))
    def line(P,r=.04):
        sweep([(*(M(*p)+V((0,0,-.02))),r*1.9) for p in P],'iron',4,1.2);sweep([(*(M(*p)+V((0,0,.035))),r) for p in P],'glow',4,1.)
    n0=len(nodes['body']['faces']);line([((.05+.055*t)*cos(t),2.45+(.05+.055*t)*sin(t)) for t in np.linspace(0,9,24)])
    for i in range(3):line([(-.45+.9*j/10+.03*i,1.55-.27*i+.075*sin(j*1.9+i)) for j in range(11)],.034)
    F_=nodes['body']['faces']
    for q in range(n0,len(F_)):
        if F_[q][0]=='glow':F_[q]=('glow',F_[q][1],[SEA(.45+.1*(k%2),.5+.1*(k//2)) for k in range(len(F_[q][1]))],*F_[q][3:])
    LIGHTS.append([.4,2.4,1.3,'#2fe8ad',2.2,.8]);stones(6,1.2,1.9);heather(1.0,2.0,50);deliver('moor_stone_a',[[.1,0,2.3,1.4]],[0,2],None,None,ao=1.4,rays=24)
if which=='moor_stone_b':
    # a family that stands close; the smallest one is leaning on the middle one
    crag((-1.05,0,-.1),.85,.6,3.1,(.12,0),-.25,.62,.35,cuts=5);crag((.75,0,-.45),1.0,.62,3.9,(-.07,.02),.2,.6,-.3,(.55,.67,1.22),cuts=1);crag((.1,0,.85),.55,.42,1.45,(-.1,-.12),.1,.66,.3,(.7,.8,1.35),cuts=3)
    stones(8,1.7,2.4);heather(1.4,2.4,58);deliver('moor_stone_b',[[-.1,.05,3.5,2.3]],[0,2.6],None,None,ao=1.6,rays=24)
if which=='windbent_tree':
    T0=[(-1.1,-.2,0),(-1.0,.9,.05),(-.35,2.0,.15),(.9,2.9,.05),(2.2,3.3,-.05)];P=curve(T0,4);R=np.linspace(.55,.16,len(P));sweep([(*p,r) for p,r in zip(P,R)],'wood',9,.95)
    sweep([(p[0]+.3*sin(i*.7)*r,p[1]+.55*r,p[2]+.6*r*cos(i*.7),r*.42) for i,(p,r) in enumerate(zip(P,R))],'wood',5,1.12)
    for i in range(7):a=i*tau/7;q=1.0 if sin(a)<0 else .7;sweep([(-1.08,.4,0,.24),(-1.08+.55*q*sin(a),.12,.55*q*cos(a),.17),(-1.08+1.25*q*sin(a),-.08,1.15*q*cos(a),.04)],'wood',5,.88)
    B=[([(-.2,2.15,.1),(.5,3.2,.5),(1.8,3.9,.7),(3.0,4.1,.8)],.2),([(.5,2.6,.1),(1.4,3.6,-.5),(2.7,4.0,-.8)],.17),([(1.5,3.1,0),(2.6,3.2,.4),(3.6,3.1,.6)],.13),([(-.55,1.8,.1),(-.6,2.7,.4),(.1,3.5,.6)],.13)]
    for q,r0 in B:sweep([(*p,r) for p,r in zip(curve(q,3),np.linspace(r0,.03,3*(len(q)-1)+1))],'wood',5,1.)
    WINE=(1.5,.42,.62)
    for c,r,n in(((1.6,4.1,.6),(1.5,.5,.9),80),((3.1,4.15,.5),(1.35,.42,.85),66),((2.4,3.95,-.8),(1.5,.45,.8),60),((3.7,3.2,.5),(1.1,.32,.6),40),((.1,3.65,.5),(.95,.38,.65),36)):
        n0=len(nodes['body']['faces']);clump(c,r,n,(1,1,1),1.0,.72,.42,1.08)
    for i in range(26):t=i/26;card((3.6+rng.uniform(-.4,2.0),3.9-1.0*rng.random(),rng.uniform(-.9,1.0)),(-.2,.6,.6),rng.uniform(.3,.55),0,rng.uniform(.75,1.05))
    for i in range(26):card((rng.uniform(.2,4.6),.03+.004*i,rng.uniform(-1.2,1.7)),(0,1,.001),rng.uniform(.28,.48),0,rng.uniform(.75,1.),rng.uniform(0,6))
    heather(1.2,1.9,10);deliver('windbent_tree',[[-1.05,0,1.1,1.1]],[0,2],None,dict(wind=[1,0]),ao=1.6,rays=20)
if which=='ruined_arch':
    A=flat((0,0,.55));r=1.75;hs=2.7;pt=.45
    def P(q,t):return (q*cos(t),hs+(q+r*pt)*sin(t)**.88) if sin(t)>0 else (q*cos(t),hs)
    n=13
    for i in range(n):
        if i in(4,5):continue                                 # the gap
        a,b=pi*i/n,pi*(i+1)/n;th=.62+.12*(i%2)+(.0);q=[P(r,a+.01),P(r+th,a+.01),P((r+th)*1.004,(a+b)/2),P(r+th,b-.01),P(r,b-.01)];prism(A,q,-1.1+.05*(i%2),.05*(i%2),'trim' if i%3 else 'stone',.08,mul(tone(.08),(.93,.9,.95)),back=True)
    for s in(-1,1):
        for i in range(5):
            y0=-.3+i*.6;w=.86+.16*(i%2);x=s*(r+w/2-.03);box((x,y0,0),(w,.59,1.15+.1*(i%2)),'stone' if i%2 else 'trim',rng.uniform(-.03,.03),.08,mul(tone(.08),(.93,.9,.95)))
        box((s*(r+.45),-.3,0),(1.5,.5,1.6),'trim',0,.1,(.9,.87,.93));box((s*(r+.42),hs-.05,0),(1.15,.2,1.35),'trim',0,.06,(.98,.94,.96))
    for i in range(4):box((-r-1.15-.55*i,-.3,-.05),(.95,2.2-.52*i+rng.uniform(-.1,.1),.85),'stone',rng.uniform(-.06,.06),.1,mul(tone(.08),(.93,.9,.95)))
    for x,y,z,s,ro in((.9,-.1,1.5,.75,.4),(1.75,-.12,1.9,.55,-.3),(.1,-.15,1.1,.42,.2),(2.9,-.1,.9,.6,.3)):box((x,y,z),(s*1.25,s,s),'trim',rng.random()*3,.08,(.92,.88,.94),roll=ro)
    vine(A,[(-r-.5,.1),(-r-.4,1.5),(-r-.3,2.9),(-r+.1,4.0),(-.75,4.75)],.36,.13,.85,.6);vine(A,[(r+.5,.1),(r+.35,1.2),(r+.5,2.1)],.3,.14,.7,.5)
    for x,z in((-2.9,.0),(-3.4,-.1),(1.0,1.5)):ball((x,(2.0 if x<-3.1 else 1.42) if x<0 else .62,z),.3,'trim',7,3,MOSS,(1.3,.3,1.)) if x>0 else None
    for i in range(30):a=rng.uniform(0,tau);rr=rng.uniform(.7,1.05);s=.6*rng.uniform(.7,1.2);x=rr*3.6*sin(a)-.4;card((x,s*.3,rr*1.75*cos(a)),(0,.75,.6),s,3 if i%3 else 1,mul((.78,.62,1.25) if i%3 else (.8,.85,.7),rng.uniform(.7,1.05)))
    deliver('ruined_arch',[[-2.5,0,2.9,1.5],[2.2,0,1.5,1.5]],[0,2.6],None,dict(clear=3.5),ao=1.8,rays=24)
if which=='old_villa':
    # nobody lives here. Everything is dusted. Ten windows are dark and one is not.
    Wd,Dp=10.6,7.2;H1,H2=4.0,7.6;FR=Dp/2;pale=(1.0,.92,.93);Fw=flat((0,0,FR));dark=dict(pane='iron')
    n0=0
    for yaw,w,d in((0,Wd,Dp),(pi/2,Dp,Wd),(-pi/2,Dp,Wd),(pi,Wd,Dp)):
        M=flat((d/2*sin(yaw),0,d/2*cos(yaw)),yaw);grid(M,-w/2,0,w/2,H2,step=1.3 if yaw!=pi else 2.6,tint=pale);prism(M,rect(-w/2-.1,-.2,w/2+.1,.5),-.05,.2,'trim',.07,(.9,.88,.92))
        if yaw!=pi:
            prism(M,rect(-w/2-.05,H1-.1,w/2+.05,H1+.2),-.05,.16,'trim',.05);prism(M,rect(-w/2-.1,H2-.35,w/2+.1,H2),-.05,.3,'trim',.06)
            for s in(-1,1):
                for i in range(12):y0=.5+i*.58;l=.72 if i%2 else .46;prism(M,rect(min(s*w/2,s*(w/2-l)),y0+.012,max(s*w/2,s*(w/2-l)),y0+.568),-.02,.12,'trim',.04)
            for i in range(int(w/.62)):x=-w/2+.31+i*.62;prism(M,[(x-.1,H2-.75),(x+.1,H2-.75),(x+.14,H2-.35),(x-.14,H2-.35)],-.03,.24,'trim',0)
    for x,y,h in((-3.9,1.25,2.0),(3.9,1.25,2.0),(-2.15,1.25,2.0),(2.15,1.25,2.0)):window(Fw,x,y,1.05,h,th=.24,n=7,shutters=abs(x)>3,box_=abs(x)<3,**dark)
    for x in(-3.9,-2.0,2.0,3.9):
        lit=x==3.9;window(Fw,x,4.75,1.0,1.85,th=.24,n=7,shutters=abs(x)>3,box_=lit,**({} if lit else dark))
    LIGHTS.append([3.9,5.6,FR+1.0,'#ffb050',4.6,1.7]);LIGHTS.append([3.9,3.2,FR+1.4,'#ffb050',3.2,.5])
    for s in(-1,1):M=flat((s*Wd/2,0,0),s*pi/2);[window(M,u,y,.95,1.8,th=.22,n=5,bevel=0,**dark) for u in(-1.7,1.7) for y in(1.3,4.8)]
    # a porch on four thin columns, wisteria-heavy, with a balcony nobody stands on
    prism(flat((0,0,FR)),rect(-2.1,-.2,2.1,.3),-.1,2.3,'trim',.08,(.95,.92,.94));prism(flat((0,0,FR)),rect(-2.6,-.2,2.6,.12),-.1,2.9,'trim',.08,(.92,.9,.92))
    for x in(-1.75,-.75,.75,1.75):lathe([(.22,.3),(.22,.5),(.14,.62),(.12,3.3),(.2,3.5),(.24,3.72)],'trim',8,(x,0,FR+1.9),tint=pale)
    prism(flat((0,3.7,FR)),rect(-2.15,0,2.15,.3),-.1,2.3,'trim',.07,pale);balustrade(flat((0,0,FR+2.05)),-2.0,2.0,4.0,h=.8)
    for s in(-1,1):balustrade(flat((s*2.0,0,FR+1.05),s*pi/2),-.95,.95,4.0,h=.8,posts=False)
    q=archline(1.35,2.55,7);prism(flat((0,.3,FR)),q,0,.08,'wood',.02,(.45,.95,1.0));voussoirs(flat((0,.3,FR)),1.35,2.55,.27,0,.2,7);ball((.4,1.4,FR+.13),.07,'brass',6,4);window(Fw,0,4.3,1.25,2.35,th=.25,n=7,sill=False,**dark)
    # hipped roof, a few tiles gone, one chimney with no smoke
    ov=.7;X,Z=Wd/2+ov,Dp/2+ov;RX=Wd/2-Dp/2+.3;top=H2+3.0;sag=lambda b:.42*sin(b*pi)
    for fr in(0,1,2,3):
        def f(a,b,fr=fr):
            if fr==0:u=(1-2*a)*-1;return (u*(X+(RX-X)*b),H2+.05+3.0*b-sag(b),Z*(1-b))
            if fr==1:u=1-2*a;return (u*(X+(RX-X)*b),H2+.05+3.0*b-sag(b),-Z*(1-b))
            u=1-2*a
            if fr==2:return (X+(RX-X)*b,H2+.05+3.0*b-sag(b),u*Z*(1-b))
            return (-(X+(RX-X)*b),H2+.05+3.0*b-sag(b),-u*Z*(1-b))
        tiles(f,7 if fr<2 else 5,8,2*X if fr<2 else 2*Z,5.0,.12,tint=(.98,.9,.92))
        if fr<2:continue
        for zz in(1,-1):s=1 if fr==2 else -1;sweep([(s*(X+(RX-X)*b),H2+.2+3.0*b-sag(b),zz*Z*(1-b),.15) for b in np.linspace(0,1,7)],'trim',5,1.02)
    sweep([(-RX,top+.12,0,.17),(RX,top+.12,0,.17)],'trim',6)
    for s in(1,-1):add('wood',[(-X,H2+.02,s*Z),(X,H2+.02,s*Z),(X-ov,H2-.1,s*(Z-ov)),(-X+ov,H2-.1,s*(Z-ov))][::-s],None,.7);add('wood',[(s*X,H2+.02,Z),(s*X,H2+.02,-Z),(s*(X-ov),H2-.1,-(Z-ov)),(s*(X-ov),H2-.1,Z-ov)][::-s],None,.7)
    box((-2.6,H2+.9,-1.2),(.95,2.6,.85),'stone',0,.06);box((-2.6,H2+3.45,-1.2),(1.2,.2,1.1),'trim',0,.05)
    for i in(-1,1):lathe([(.16,0),(.14,.35),(.18,.4)],'roof',7,(-2.6+i*.25,H2+3.65,-1.2))
    # the garden came indoors a little: vines to the roof, a dry fountain is not needed, a bench with a folded blanket is
    vine(Fw,[(-5.0,.2),(-4.95,2.4),(-4.6,3.9),(-3.0,4.15),(-1.8,3.95)],.42,.13,.95,.6);vine(Fw,[(-4.95,3.5),(-5.05,5.4),(-4.75,6.75),(-3.3,6.95)],.42,.13,.95,.6)
    vine(flat((0,0,FR+2.2)),[(-2.2,3.7),(-.8,3.95),(.6,3.75),(2.15,3.95)],.32,.1,.85,.85);vine(flat((0,0,FR+2.25)),[(-1.95,3.7),(-1.8,2.6),(-1.9,1.5)],.2,.14,.7,.85);vine(Fw,[(5.0,.2),(5.05,1.8),(4.9,3.3)],.35,.14,.85,.5)
    for i in range(11):x=-2.0+.4*i;card((x,3.42+rng.uniform(-.1,.1),FR+2.35),(0,.25,1),.85,3,(.95,.8,1.15))
    box((3.6,0,FR+1.4),(1.7,.42,.5),'trim',.0,.06);box((3.35,.42,FR+1.4),(.6,.13,.42),'cloth',.12,.03)
    for x,z,c in((-5.6,FR+.6,30),(5.7,FR+.5,26),(-3.4,FR+1.0,20)):bush((x,.35,z),(.85,.65,.65),c,None,.45,.8)
    petals_on_ground(5.2,8,40,0,1.5,-1.1,1.1)
    g.warp=lambda p:(p[0]+.04*sin(p[1]*.55),p[1]-.05*(p[0]/5.3)**2+.05*sin(p[0]*.7),p[2])
    deliver('old_villa',[[0,0,Wd+.4,Dp+.4],[0,FR+1.1,4.4,2.4]],[0,FR+3.6],None,dict(litWindow=[3.9,5.6,round(FR+.2,2)]),ao=2.6,rays=20)
