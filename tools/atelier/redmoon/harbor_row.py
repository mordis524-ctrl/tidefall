"""Harbor Row. quay_wall (6 m, repeats along x; top at y=0, water at y=-1.6), pier_post, fishing_boat (clip bob), tall_ship (at anchor, far),
harbor_crane, net_pile, breakwater_end. Boats: y=0 is the water line. Run: harbor_row.py [names]"""
import sys,subprocess
ALL=['quay_wall','pier_post','fishing_boat','tall_ship','harbor_crane','net_pile','breakwater_end']
which=sys.argv[1:]
if len(which)!=1:
    for w in which or ALL:
        if subprocess.run([sys.executable,__file__,w]).returncode:sys.exit(1)
    sys.exit()
import grand as g
from grand import *
which=which[0];D=math.radians;rng.seed(ALL.index(which)*5+3)
GREEN=(.45,.9,.72);WET=(.55,.62,.66)
def ropecoil(x,y,z,r,n=3,w=.06,mat='rope'):
    pts=[(x+(r-.0*i)*(.55+.45*((i%14)/14 if i<14 else 1))*sin(i*tau/14),y+w+w*1.7*(i//14),z+r*(.55+.45*(i/14 if i<14 else 1))*cos(i*tau/14)) for i in range(14*n+1)];rope(pts,w,5,1)
def hull(L,Wd,H,sheer,keel=-.5,n=12,mat='wood',tint=1.,inner=True,bands=(),th=.09,floor=.25,aft=.35):
    """Bow toward +x. Returns the gunwale points of the +z side."""
    def sec(t):                                             # t 0 stern .. 1 bow
        x=-L/2+L*t;w=Wd/2*(1-max(0,(t-.45)/.55)**2.2)*(1-aft*max(0,(.35-t)/.35)**1.6);top=H+sheer*(2*t-.9)**2;k=keel+(.55*H)*max(0,(t-.75)/.25)**2*1.4
        return x,max(w,.02),top,k
    prof=[(0.,0.),(.45,.08),(.8,.36),(.95,.68),(1.,1.)]
    def P(t,i,s,in_=0):x,w,top,k=sec(t);u,v=prof[i];rake=.5*max(0,(t-.8)/.2)**2*v*H;return (x+rake-(0 if t>.02 else .12*v),k+(top-k)*v+(floor if in_ and i==0 else 0)*0,s*max(0,w*u-in_*th))
    for s in(1,-1):
        for j in range(n):
            a,b=j/n,(j+1)/n
            for i in range(4):
                q=[P(a,i,s),P(b,i,s),P(b,i+1,s),P(a,i+1,s)];uv=[(a*L/1.2,-prof[i][1]*H*1.3),(b*L/1.2,-prof[i][1]*H*1.3),(b*L/1.2,-prof[i+1][1]*H*1.3),(a*L/1.2,-prof[i+1][1]*H*1.3)]
                uv=[(v,u) for u,v in uv];m,t=(bands[i] if bands else (mat,tint));add(m,q if s>0 else q[::-1],uv if s>0 else uv[::-1],mul(tint if t is None else t,1.+.05*((i+j)%2)))
                if inner and i>0:q=[P(a,i,s,1),P(b,i,s,1),P(b,i+1,s,1),P(a,i+1,s,1)];add('wood',q[::-1] if s>0 else q,(uv[::-1] if s>0 else uv),.75)
    for j in range(n):                                       # keel strip closes the bottom
        a,b=j/n,(j+1)/n
    tr=[P(0,i,1) for i in range(5)]+[P(0,i,-1) for i in range(4,0,-1)];add(bands[3][0] if bands else mat,tr,None,(bands[3][1] if bands else tint) or tint)
    if inner:tr=[(p[0]+th,p[1],p[2]*.93) for p in tr];add('wood',tr[::-1],None,.7)
    return sec,P
if which=='quay_wall':
    M=flat((0,-2.6,0));grid(M,-3,0,3,2.3,step=1.1)
    for i in range(4):
        a,b=-3+1.5*i,-1.5+1.5*i;prism(M,rect(a+.015,2.28,b-.015,2.6),-1.1,.22,'trim',.07,mul(tone(.07),1.02))
        c=tone(.07);add('trim',[(a+.02,.0,-1.1),(b-.02,.0,-1.1),(b-.02,.0,-2.2),(a+.02,.0,-2.2)],None,c)
    add('stone',[(-3,-.03,-1),(3,-.03,-1),(3,-.03,-2.25),(-3,-.03,-2.25)],None,.55)
    prism(M,rect(-3,1.1,3,1.38),-.05,.1,'trim',.04,GREEN)
    for x in(-2.99,2.35):prism(M,rect(x,0,x+.62,2.28),-.05,.14,'stone',.05,.95)
    for i in range(14):x=rng.uniform(-2.9,2.9);v=rng.uniform(.75,1.25);lathe([(.07,0),(.05,.05),(.02,.06)],'trim',5,tuple(M(x,v,.02)),tint=.95)
    for i in range(16):x=rng.uniform(-2.8,2.8);card(M(x,rng.uniform(.75,1.2),.16),(0,.3,1),rng.uniform(.45,.75),1,(.5,.95,.85))
    # an iron ring, a ladder, and a lit drain where the hill's water comes out
    t=np.linspace(0,tau,13);sweep([(*M(1.55+.24*sin(a),1.72+.24*cos(a),.16),.04) for a in t],'iron',5,2.2,caps=False);prism(M,rect(1.4,1.88,1.7,2.12),0,.14,'iron',.03,2.2)
    for u in(-2.05,-1.5):sweep([(*M(u,-.2,.2),.045),(*M(u,2.62,.24),.045),(*M(u,2.95,-.05),.045),(*M(u,2.62,-.4),.045)],'iron',5,2.2)
    for i in range(6):sweep([(*M(-2.05,.25+.42*i,.22),.035),(*M(-1.5,.25+.42*i,.22),.035)],'iron',4,2.2)
    p=[(x*.9,y*.9+.95) for x,y in archline(1,1.05,7)];add('glow',[M(*q,.03) for q in p],[SEA(q[0]/.9+.5,(q[1]-.95)/.95) for q in p]);voussoirs((lambda u,v,w=0:M(u,v+.95,w)),.9,.94,.2,0,.2,7,legs=1,bevel=.03,key=False)
    for i in(-1,0,1):sweep([(*M(i*.22,.95,.12),.025),(*M(i*.22,1.86-.12*abs(i),.12),.025)],'iron',4,2.)
    LIGHTS.append([0,-1.1,.8,'#2fe8ad',2.6,1.]);ropecoil(2.2,.0,-.9,.36)
    deliver('quay_wall',[],[0,-1.5],None,dict(repeat=6,water=-1.6,top=0),ao=1.6,rays=24,ground=False)
if which=='pier_post':
    lathe([(.2,-2.4),(.21,-1.7),(.235,-1.4),(.2,-1.1),(.2,.55),(.24,.7),(.24,.95),(.13,1.03),(0,1.05)],'wood',9);lathe([(.215,-1.95),(.25,-1.7),(.245,-1.35),(.215,-1.2)],'trim',9,tint=GREEN)
    for y in(.62,.88):lathe([(.23,y-.05),(.275,y),(.23,y+.05)],'iron',9,tint=2.2)
    rope([(.27*sin(a)*(1+.02*i),.14+.012*i*1.0,.27*cos(a)) for i,a in enumerate(np.linspace(0,tau*3,25))],.055,5,1);rope([(.2,.45,.2),(.5,.25,.3),(.75,-.3,.25),(.7,-.9,.1)],.05,5,3,fray=True)
    for i in range(9):a=i*2.4;ball((.22*sin(a),-1.5+.1*(i%4),.22*cos(a)),.055,'trim',5,3,1.15)
    deliver('pier_post',[[0,0,.5,.5]],[0,1],None,dict(water=-1.6),ao=1,rays=24,ground=False)
if which=='fishing_boat':
    sec,P=hull(5.4,2.1,.75,.42,-.42,12,bands=(('wood',.75),('trim',(.02,.26,.32)),('trim',(.02,.28,.34)),('trim',(.02,.3,.36))))
    for s in(1,-1):sweep([(*P(j/12,4,s),.075) for j in range(13)],'wood',5,1.15)
    for s in(1,-1):sweep([(*(V(P(j/12,3,s))+V((0,.02,s*.015))),.04) for j in range(13)],'trim',4,1.1)
    # floorboards, two benches, a little cabin with a round window, mast and patched sail furled in red
    fl=[P(j/8,1,1) for j in range(0,8)];
    for a,b in zip(fl,fl[1:]):add('wood',[(a[0],-.02,a[2]*1.35),(b[0],-.02,b[2]*1.35),(b[0],-.02,-b[2]*1.35),(a[0],-.02,-a[2]*1.35)],None,.8)
    for x in(-1.5,.95):box((x,.36,0),(.38,.09,1.75),'wood',0,.03,1.1,True)
    box((-.45,-.02,0),(1.25,1.2,1.15),'wood',0,.05,(.95,1.0,1.02));M=flat((-.45,0,.575))
    for a in(0,):
        n=10;q=[(.2*cos(tau*i/n),.78+.2*sin(tau*i/n)) for i in range(n)];add('glow',[M(*p,.02) for p in q],[HONEY(p[0]/.4+.5,(p[1]-.58)/.4) for p in q])
        for i in range(n):a0,a1=tau*i/n,tau*(i+1)/n;prism(M,[(.18*cos(a0),.78+.18*sin(a0)),(.28*cos(a0),.78+.28*sin(a0)),(.28*cos(a1),.78+.28*sin(a1)),(.18*cos(a1),.78+.18*sin(a1))],0,.08,'brass',0)
    for s in(1,-1):tiles((lambda a,b,s=s:(-.45+s*(a-.5)*1.6,1.12+.34*b,s*.78*(1-b))),2,2,1.6,.85,.06)
    sweep([(.45,-.1,0,.085),(.42,1.8,0,.075),(.34,3.5,0,.05)],'wood',6,1.1);ball((.34,3.56,0),.09,'brass',7,4)
    sweep([(.4,2.25,0,.045),(-1.7,2.65,.0,.035)],'wood',5,1.1)
    R=[(.34,2.2,0,.13),(-.2,2.28,.02,.19),(-.75,2.4,0,.17),(-1.3,2.5,.02,.15),(-1.68,2.58,0,.05)];sweep(R,'cloth',7,1.05)
    for t in(-.1,-.6,-1.1):k_=float(np.interp(-t,[-.34,.2,.75,1.3],[.13,.19,.17,.15]));sweep([(t-.05,2.3-.19*t-.01,0,k_*1.12),(t+.05,2.3-.19*t-.03,0,k_*1.12)],'rope',7,1.)
    lamp((1.05,1.5,0),.95,1.2,radius=4.5);sweep([(.4,2.95,0,.04),(.8,3.05,0,.035),(1.05,2.85,0,.03),(1.05,2.45,0,.02)],'iron',4,2.2)
    ball((-2.1,.28,.3),.24,'brass',8,5,(1.1,.75,.6));ropecoil(1.75,.12,0,.3,2,.045)
    for i in range(7):ball((-1.05+.13*(i%3)+.05*i,.12+.06*(i//3),-.62+.09*(i%2)),.1,'trim',6,4,(.75,.95,1.1),(1.9,.6,.8))
    for i,s in enumerate((1,-1)):t=.34;p=P(t,3,s);lathe([(.0,-.02),(.16,0),(.19,.09),(.1,.17),(0,.18)],'cloth',8,(p[0]+.9*i,p[1]-.2,p[2]+s*.12))
    # an eye painted on the bow: every boat here has one, so it can find its own way home
    for s in(1,-1):
        a,b=V(P(.8,3,s)),V(P(.9,3,s));c=(a+b)/2+V((0,.0,s*.05));d=(b-a).normalized();n=d.cross(V((0,1,0)));n=n if n.z*s>0 else -n;ball(tuple(c),.12,'trim',8,5,1.2,(1.3,1,.45));ball(tuple(c+n*.05),.06,'iron',6,4,1.)
    # hang everything on one node for the bob
    f=nodes['body']['faces'];nodes['body']['faces']=[];node('boat',(0,0,0));nodes['boat']['faces']=f;node()
    B=lambda t:(.045*sin(tau*t),.03*sin(tau*t+.7),.03*sin(2*tau*t));deliver('fishing_boat',[],[0,2],{'bob':(6,{('boat','rotation'):lambda t:(.05*sin(tau*t),.03*sin(tau*t+.8),.03*sin(tau*t+2)),('boat','translation'):lambda t:(0,.06*sin(tau*t+1),0)},6,True)},dict(water=0),ao=1.4,rays=24,ground=False)
if which=='tall_ship':
    # 24 m long, 25 m high. Made to be seen from the shore: fat stern castle full of lit windows, three masts, sails half asleep.
    sec,P=hull(21,6.6,2.6,1.9,-1.6,16,bands=(('wood',.55),('wood',.72),('wood',(.62,.98,1.02)),('wood',(1.0,1.0,1.))),th=.25,aft=.2)
    for s in(1,-1):
        sweep([(*P(j/16,4,s),.2) for j in range(17)],'trim',5,1.05);sweep([(V(P(j/16,3,s))+V((0,.0,s*.06))).to_tuple()+(.12,) for j in range(17)],'brass',5,1.05)
        for j in range(3,13):
            p=V(P(j/16+.03,3,s))+V((0,-.55,s*.02));M=flat(tuple(p),0 if s>0 else pi);prism(M,rect(-.3,-.26,.3,.26),-.1,.1,'wood',.03,(.6,.5,.6));add('glow',[M(-.2,-.17,.12),M(.2,-.17,.12),M(.2,.17,.12),M(-.2,.17,.12)],[PLAIN(0,0),PLAIN(1,0),PLAIN(1,1),PLAIN(0,1)])
    dk=[P(j/12,3,1) for j in range(0,12)]
    for a,b in zip(dk,dk[1:]):add('wood',[(a[0],2.0,a[2]*.98),(b[0],2.0,b[2]*.98),(b[0],2.0,-b[2]*.98),(a[0],2.0,-a[2]*.98)],[(a[2]/1.2,a[0]/1.2),(b[2]/1.2,b[0]/1.2),(-b[2]/1.2,b[0]/1.2),(-a[2]/1.2,a[0]/1.2)],1.05)
    box((-8.3,2.0,0),(4.9,2.9,5.2),'wood',0,.12,(1.,.9,.85),taper=1.06);box((-9.0,4.9,0),(3.7,1.7,4.6),'wood',0,.12,(1.,.9,.85),taper=1.05)
    for y,h,n,x in((2.5,1.7,5,-10.92),(5.15,1.15,4,-10.95)):
        M=flat((x,0,0),-pi/2)
        for i in range(n):u=(i-(n-1)/2)*4.3/n;window(M,u,y,.55,h,sill=False,th=.13,n=5,bevel=0,out=.16)
        prism(M,rect(-2.6,y-.35,2.6,y-.12),-.1,.25,'brass',.05)
    for s in(1,-1):
        M=flat((-8.3,0,s*2.65),0 if s>0 else pi)
        for i in range(3):window(M,(i-1)*1.35,2.75,.65,1.35,sill=False,th=.15,n=5,bevel=0)
        M=flat((-9.0,0,s*2.33),0 if s>0 else pi);window(M,0,5.2,.6,1.1,sill=False,th=.13,n=5,bevel=0)
        balustrade(flat((0,0,s*2.55)),-10.8,-6.0,4.95,h=.7,step=.7);balustrade(flat((0,0,s*2.2)),-10.7,-7.3,6.65,h=.65,step=.8)
        lamp((-11.1,6.9,s*2.0),2.1,1.4,radius=9)
    sweep([(9.6,3.8,0,.28),(12.2,5.0,0,.2),(14.8,6.4,0,.09)],'wood',6)
    lathe([(.0,0),(.5,.3),(.62,.9),(.35,1.5),(.42,1.75),(.3,2.1),(0,2.2)],'brass',9,(10.9,2.6,0))      # a bell for a figurehead
    # masts and sails: each sail a full belly of cloth, two of them rolled
    BR=D(52);turn=lambda x,z,x0:(x0+(x-x0)*cos(BR)+z*sin(BR),-(x-x0)*sin(BR)+z*cos(BR))   # yards braced round, so the shore sees full sails
    def sail(x,y0,y1,w0,w1,belly,tint=1.12):
        def f(a,b):
            w=w0+(w1-w0)*b;q=f0(a,b,w);X,Z=turn(q[0],q[2],x);return (X,q[1],Z)
        def f0(a,b,w):return (x+belly*sin(pi*min(1,.12+.88*b))*(1-(2*a-1)**2*.55),y0+(y1-y0)*b+.35*(1-b)*(2*a-1)**2*0+.4*(1-b)*(1-(2*a-1)**2),(a-.5)*w)
        for i in range(6):
            for j in range(4):
                p=[f(i/6,j/4),f((i+1)/6,j/4),f((i+1)/6,(j+1)/4),f(i/6,(j+1)/4)];q=[(c[2]/2.2,-c[1]/2.2) for c in p];v=[(.70+.1*((c[2]*.13)%1),c[1]*.13) for c in p]
                add('trim',p[::-1],q[::-1],(1.3,1.12,1.0));add('trim',[V(c)+V((-.03*cos(BR),0,.03*sin(BR))) for c in p],q,(1.1,.85,.8))
    for x,h,ls in((5.4,18.5,((6.2,10.8,7.2,6.2,1.3),(11.4,15.2,5.8,4.6,1.0))),(-.6,22.5,((6.6,12.4,8.6,7.4,1.5),(13.0,17.6,7.0,5.4,1.2),(18.0,20.8,4.8,3.6,.8))),(-6.2,17.0,((11.0,14.8,5.6,4.4,.9),))):
        sweep([(x,1.8,0,.34),(x+.1,h*.6,0,.25),(x+.25,h,0,.1)],'wood',7,1.05);ball((x+.25,h+.15,0),.26,'brass',7,5)
        for y0,y1,w0,w1,b in ls:
            sail(x+.3,y0,y1,w0,w1,b)
            for y,w in((y1+.05,w1),(y0-.02,w0)):e=w/2+.35;sweep([(*(lambda c:(c[0],y,c[1]))(turn(x+.25,z,x+.3)),r) for z,r in((-e,.07),(0,.13),(e,.07))],'wood',5,1.05)
        lathe([(.45,0),(.75,.1),(.8,.7),(.72,.7)],'wood',9,(x+.12,h*.8,0))
        for s in(1,-1):
            for k in range(3):sweep([(x-1.2+.9*k,2.9,s*3.0,.035),(x+.1,h*.79,s*.2,.03)],'iron',3,2.,False)
    sweep([(-6.2,8.9,-2.6,.16),(-6.2,9.0,0,.24),(-6.2,8.9,2.6,.16)],'cloth',7,1.05);sweep([(-6.1,5.9,0,.12),(-10.9,8.3,0,.08)],'wood',5)
    for a,b in(((5.65,18.4,0),(14.7,6.45,0)),((5.5,14.5,0),(12.2,5.05,0)),((-.4,22.3,0),(5.6,18.3,0)),((-.4,22.3,0),(-6,16.9,0)),((-6,16.9,0),(-10.9,6.9,0))):
        n=5;L=[V(a).lerp(V(b),i/n)+V((0,-1.6*4*(i/n)*(1-i/n)*.35,0)) for i in range(n+1)];sweep([(*p,.035) for p in L],'iron',3,2.,False)
        for i in(1,2,3,4):lamp((L[i].x,L[i].y-1.2,0),1.05,.5,radius=3,light=i==2)
    for x,h in((-.35,22.7),(5.65,18.7)):add('cloth',[(x,h+.2,.02),(x,h+1.1,.02),(x-2.6,h+.75,.3)],[(.6,.1),(.6,.4),(.7,.2)],1.1);add('cloth',[(x-2.6,h+.75,.28),(x,h+1.1,0),(x,h+.2,0)],[(.7,.2),(.6,.4),(.6,.1)],.9);sweep([(x,h,0,.06),(x,h+1.2,0,.05)],'wood',4)
    sweep([(9.7,1.6,1.0,.06),(10.6,-.5,1.3,.06),(11.4,-2,1.5,.06)],'iron',4,2.2)
    f=nodes['body']['faces'];nodes['body']['faces']=[];node('ship',(0,0,0));nodes['ship']['faces']=f;node()
    deliver('tall_ship',[],[0,5],{'bob':(10,{('ship','rotation'):lambda t:(.022*sin(tau*t),0,.012*sin(tau*t+1.3)),('ship','translation'):lambda t:(0,.09*sin(tau*t+.6),0)},4,True)},dict(water=0),ao=3,rays=18,ground=False,max_lights=4)
if which=='harbor_crane':
    # a treadwheel crane: it is walked, not wound
    lathe([(1.75,-.1),(1.75,.2),(1.5,.35),(1.35,.4)],'stone',12);lathe([(1.35,.4),(1.05,2.6),(1.0,2.9),(1.15,3.0),(1.15,3.2)],'stone',12)
    lathe([(1.0,3.2),(1.02,3.35),(0.01,3.4)],'trim',12);prism(flat((0,.4,1.2)),archline(.8,1.7,6),-.2,.12,'wood',.02,(.55,1.,1.02));voussoirs(flat((0,.4,1.24)),.8,1.7,.22,-.1,.18,7,legs=2)
    for s in(1,-1):
        sweep([(-1.3,3.3,s*.62,.17),(.4,5.1,s*.45,.15),(3.6,7.4,s*.16,.11)],'wood',5,1.05);sweep([(-1.3,3.3,s*.62,.13),(-1.0,5.9,s*.5,.12)],'wood',5);sweep([(-1.0,5.8,s*.5,.1),(1.2,5.75,s*.38,.1)],'wood',5,.95)
        sweep([(.95,3.3,s*.7,.13),(.95,5.5,s*.42,.12)],'wood',5,.95)
    for a,b in(((-1.3,3.35,0),1.6),((3.55,7.35,0),.55),((-1.0,5.85,0),1.2)):sweep([(a[0],a[1],-b/2,.12),(a[0],a[1],b/2,.12)],'wood',6)
    for s in(1,-1):tiles((lambda a,b,s=s:(-1.8+3.2*(a if s>0 else 1-a),6.05+.95*b,s*1.15*(1-b))),4,3,3.2,1.6,.08)
    sweep([(-1.85,7.08,0,.1),(1.45,7.08,0,.1)],'trim',5)
    node('wheel',(-.2,4.55,1.25));c=(-.2,4.55)
    for z in(.85,1.65):
        for i in range(16):
            a,b=tau*i/16,tau*(i+1)/16;prism((lambda u,v,w=0,z=z:V((c[0]+u,c[1]+v,z+w))),[(1.1*cos(a),1.1*sin(a)),(1.28*cos(a),1.28*sin(a)),(1.28*cos(b),1.28*sin(b)),(1.1*cos(b),1.1*sin(b))],-.05,.05,'wood',0,1.1,back=True)
        for i in range(4):a=pi*i/4;sweep([(c[0]+1.15*cos(a),c[1]+1.15*sin(a),z,.05),(c[0]-1.15*cos(a),c[1]-1.15*sin(a),z,.05)],'wood',4,.95)
    for i in range(16):a,b=tau*i/16,tau*(i+1)/16;q=[(c[0]+1.17*cos(x),c[1]+1.17*sin(x),z) for x,z in((a,.85),(b,.85),(b,1.65),(a,1.65))];add('wood',q,None,.8);add('wood',q[::-1],None,1.05)
    sweep([(c[0],c[1],.3,.09),(c[0],c[1],1.8,.09)],'iron',6,2.2);node()
    node('hook',(3.62,7.2,0));rope([(3.62,7.2,0),(3.63,5.5,0),(3.62,3.4,0)],.06,5,2);sweep([(3.62,3.4,0,.07),(3.62,3.15,0,.07),(3.8,2.98,0,.06),(3.66,2.85,0,.05),(3.5,2.95,0,.03)],'iron',5,2.4)
    box((3.64,1.75,0),(1.0,.85,.8),'wood',.3,.05,1.05,True);rope([(3.2,1.8,.25),(3.35,2.65,.15),(3.64,2.95,0),(3.95,2.65,-.15),(4.1,1.8,-.25)],.045,5,2);node()
    lamp(bracket((1.0,5.1,.5),(.9,0,.6),.9),1.1,1.3,radius=6);bush((-1.7,.25,1.0),(.6,.5,.5),18,None,.6,.7)
    deliver('harbor_crane',[[0,0,3.3,3.3]],[0,2.6],{'work':(8,{('wheel','rotation'):lambda t:(0,0,tau*t),('hook','rotation'):lambda t:(.03*sin(tau*2*t),0,.05*sin(tau*2*t+.8))},6,True)},dict(reach=[3.6,0]),ao=1.8,rays=20)
if which=='net_pile':
    # a heap of net: one soft lumpy dome in deep sea green, with the mesh laid over it both ways
    def S(a,q,o=0.):
        r=(1.12+.13*sin(3*a+.6)+.07*sin(5*a))*q;h=.98*(1-q**2.1)*(1+.12*sin(2*a+1.)*q)+.09*sin(4*a+q*5)*q*(1-q)*3;return V((r*sin(a)*(1+o),max(.0,h)+o*.8,r*.86*cos(a)*(1+o)))
    n=16;m=6
    for i in range(n):
        for j in range(m):
            a,b=tau*i/n,tau*(i+1)/n;q0,q1=1-j/m,1-(j+1)/m;Q=[S(a,q0),S(b,q0),S(b,q1),S(a,q1)];Q=Q if j<m-1 else Q[:3];add('trim',Q,None,mul((.035,.13,.14),rng.uniform(.8,1.25)))
    for d in(1,-1):
        for i in range(13):sweep([(*S(tau*i/13+d*1.25*(1-q),q,.03),.024) for q in np.linspace(1.03,.12,8)],'trim',3,(.3,.5,.42) if i%4 else (.55,.42,.2),False)
    rope([tuple(S(.55+2.2*t,.97-.45*t+.05*sin(t*9),.07)) for t in np.linspace(0,1,9)],.05,5,2)
    for x,y,z,c in((.72,.62,.45,1.),(-.55,.78,.42,1.),(.12,.72,.72,1.),(-1.05,.35,.35,1.),(1.12,.25,.1,1.)):lathe([(.0,-.12),(.12,-.09),(.16,0),(.12,.09),(0,.12)],'cloth',8,(x,y,z),tint=c)
    for i in range(5):a=i*1.3+.4;ball((1.4*sin(a),.07,1.12*cos(a)),.09,'trim',6,4,(.35,.6,.85),(2.,.6,.8));lathe([(.0,-.02),(.07,0),(.0,.02)],'trim',3,(1.4*sin(a)-.2,.07,1.12*cos(a)),tint=(.35,.6,.85))
    box((-1.15,0,-.35),(.62,.5,.5),'wood',.4,.04);rope([(.5,.25,.8),(1.0,.05,1.0),(1.4,.05,.7),(1.7,.05,.95)],.05,5,3,fray=True)
    # someone's supper guest: a starfish asleep on top
    for i in range(5):a=tau*i/5;sweep([(.02,1.06,.02,.1),(.02+.17*sin(a),1.05,.02+.17*cos(a),.075),(.02+.33*sin(a),.96,.02+.33*cos(a),.02)],'cloth',5,1.5)
    deliver('net_pile',[[0,0,2.0,1.7]],[0,1.5],None,None,ao=1,rays=24)
if which=='breakwater_end':
    for i in range(46):
        a=i*2.4;r=3.0*sqrt((i+.5)/46);h=max(.2,1.5-r*.62);s=rng.uniform(.75,1.25)
        if r<1.0:continue
        box((r*sin(a)*1.15-.6,-2.2+rng.uniform(-.1,.1),r*cos(a)),(s*1.35,2.2+h*.55+rng.uniform(-.2,.2),s*1.15),'stone' if i%3 else 'trim',rng.random()*3,.16,mul(tone(.09),1. if r<2.1 else (.8,.92,.95)),taper=.72,roll=rng.uniform(-.13,.13))
    for i in range(5):
        for j in range(2):box((-3.0-.9*i,-2.2,-.75+1.5*j),(1.1,2.75+rng.uniform(-.1,.1),1.7),'stone' if (i+j)%2 else 'trim',rng.uniform(-.1,.1),.14,tone(.08),taper=.93)
    lathe([(1.35,.3),(1.35,.75),(1.1,.95),(.92,1.05),(.72,3.3),(.95,3.5),(1.1,3.62),(1.1,3.8)],'stone',14);lathe([(1.12,3.6),(1.18,3.72),(1.1,3.86),(.01,3.9)],'trim',14)
    M=round_(lambda y,a:.92-.2*(y-1.05)/2.25,0,ref=.85);prism(M,[(x,y+1.0) for x,y in archline(.62,1.25,6)],-.05,.05,'wood',.02,(1.4,.35,.4));voussoirs((lambda u,v,w=0:M(u,v+1.0,w)),.62,1.25,.17,0,.14,5,legs=1)
    pr=[(.5,3.9),(.56,4.3),(.5,4.85)]                          # the small light, kept by whoever is awake
    for a,b in zip(pr,pr[1:]):
        for i in range(8):t0,t1=tau*i/8,tau*(i+1)/8;v0,v1=(a[1]-3.9)/.95,(b[1]-3.9)/.95;add('glow',[(a[0]*sin(t0),a[1],a[0]*cos(t0)),(a[0]*sin(t1),a[1],a[0]*cos(t1)),(b[0]*sin(t1),b[1],b[0]*cos(t1)),(b[0]*sin(t0),b[1],b[0]*cos(t0))],[GLASS(.15,v0),GLASS(.85,v0),GLASS(.85,v1),GLASS(.15,v1)])
    for i in range(8):t=tau*i/8;sweep([(.53*sin(t),3.88,.53*cos(t),.04),(.59*sin(t),4.3,.59*cos(t),.04),(.53*sin(t),4.88,.53*cos(t),.04)],'brass',4,.9,False)
    lathe([(.5,4.84),(.85,4.86),(.72,5.0),(.35,5.35),(.14,5.6),(.18,5.72),(.1,5.85),(0,6.05)],'roof',12);ball((0,5.95,0),.14,'brass',7,5);LIGHTS.append([0,4.4,0,'#ffb050',9,1.6])
    LIGHTS.append([.0,3.0,2.4,'#ffa23c',5,.6])
    for i in range(12):a=rng.uniform(0,6.28);r=rng.uniform(2.4,3.2);card((r*sin(a)*1.1-.5,rng.uniform(-.15,.3),r*cos(a)),(sin(a),.8,cos(a)),.7,1,(.5,.95,.85))
    deliver('breakwater_end',[[0,0,2.8,2.8]],[-3.5,0],None,dict(water=-.6,path=dict(y=.45,x=[-7,-1.6])),ao=1.8,rays=20,ground=False)
