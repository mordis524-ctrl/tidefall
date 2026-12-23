"""Street pieces: street_lamp, balustrade, planter, flower_arch, market_stall, laundry_line, fountain, bench, crates_and_fish, cat."""
from stone import *
ONLY=sys.argv[1:]
def want(n):
    if ONLY and n not in ONLY:return False
    fresh();seed(sum(map(ord,n)));return True

if want('street_lamp'):
    # a stone foot, a twisted iron stem with a brass collar, two curling arms: one lantern each way
    rock((0,0,0),(.72,.16,.72),v=.66,bevel=.05,cut=.14);rock((0,.16,0),(.5,.2,.5),v=.76,bevel=.05,cut=.1)
    turn([(0,.17,.4),(.08,.2,.7),(.2,.1,.5),(.32,.075,.5),(.42,.12,.8),(.5,.07,.5)],pal='brass',n=10,at=(0,.36,0))
    rows=[]
    for i in range(12):
        t=i/11;y=.84+2.35*t;w=.075-.022*t;a=t*5.2;bx=.05*sin(t*3)
        rows.append([((bx+cos(a+tau*k/6)*w*(1.25 if k%2 else .85),y,sin(a+tau*k/6)*w*(1.25 if k%2 else .85)),tint('iron',.42+.22*(k%2)+.12*cos(a+tau*k/6+2)+.1*t)) for k in range(6)][::-1])
    loft(rows,'paint','plain');bx=.05*sin(3)
    turn([(0,.09,.45),(.06,.14,.8),(.14,.08,.6),(.24,.05,.6),(.3,.11,.8),(.42,.09,.8),(.52,.015,.9)],pal='brass',n=9,at=(bx,3.15,0))
    for sd,L,s in((1,.72,1.12),(-1,.58,.9)):
        y0=2.7 if sd>0 else 2.38;C=[(bx,y0,0),(bx+sd*L*.35,y0+.34,0),(bx+sd*L*.8,y0+.42,0),(bx+sd*L,y0+.2,0),(bx+sd*L*.86,y0+.08,0),(bx+sd*L*.74,y0+.18,0)]
        P=[]
        for i in range(len(C)-1):
            a,b,c,d=(Vector(C[max(0,min(len(C)-1,i+k))]) for k in(-1,0,1,2))
            for j in range(3):t=j/3;P.append(b+.5*t*((c-a)+t*((2*a-5*b+4*c-d)+t*(-a+3*b-3*c+d))))
        P.append(Vector(C[-1]));tube([(*p,.038-.018*i/len(P)) for i,p in enumerate(P)],.03,pal='iron',v=.55,n=5)
        tube([(bx,y0-.38,0),(bx+sd*L*.22,y0-.1,0),(bx+sd*L*.42,y0+.3,0)],.022,pal='iron',v=.5,n=4);ball((bx+sd*L,y0+.2,0),.045,n=6,m=3)
        x=bx+sd*L;yy=y0-.16-.55*s;tube([(x,y0+.18,0),(x,yy+.55*s,0)],.014,v=.6,n=3,caps=False);lantern((x,yy,0),s*1.12,lamp=1.6,r=4.2)
    light((bx+.5,2.0,0),r=7)
    vine([(.1,.35,.12,.08),(-.05,1.1,.13,.12),(.08,1.9,.12,.13),(.0,2.5,.12,.16)],n=26,size=.42,out=(0,.2,1),trail=.1);petals((0,.35),(.6,.35),4,size=.42)
    for p in((-.34,0,.3),(.36,0,.2)):grass(p,.32,3)
    WARP[0]=lambda x,y,z:(x+.03*y,y,z)
    finish('street_lamp',blocks=[[0,0,.6,.6]])

def baluster(x,y,z,h,v=.72):
    turn([(0,.13,v-.25),(h*.1,.13,v),(h*.16,.075,v-.12),(h*.36,.135,v+.04),(h*.5,.12,v+.06),(h*.74,.06,v-.02),(h*.84,.11,v+.08),(h,.12,v+.05)],mat='stone',pal='stone',n=8,at=(x,y,z),wob=.03,caps=(False,False))
if want('balustrade'):
    L=4.0
    for i in range(5):rock((-L/2+L*(i+.5)/5,0,0),(L/5-.015,.22,.5),v=.66+J(.08),bevel=.05,jit=.01)
    for i in range(9):baluster(-L/2+.62+i*(L-1.24)/8,.21,0,.6,.74+J(.06))
    for i in range(4):rock((-L/2+.3+(L-.6)*(i+.5)/4,.8,0),((L-.6)/4-.015,.17,.44),v=.84+J(.06),bevel=.05,jit=.01)
    for sd in(-1,1):
        x=sd*(L/2-.24);rock((x,.2,0),(.46,.74,.46),v=.76,bevel=.05,jit=.01);rock((x,.94,0),(.6,.13,.6),v=.88,bevel=.05,jit=.01);
    ball((-L/2+.24,1.27,0),(.2,.21,.2),'stone','stone',.78,10,6);pot((L/2-.24,1.06,0),.72,n=14,trail=3)
    vine([(-1.35,.95,.12,.2),(-.9,1.02,.16,.28),(-.3,.98,.14,.2)],n=16,size=.56,out=(0,.7,.7),stem=False);card((-1.0,.95,.3),.75,'sprig',.6,face=(0,.2,1),hang=True,aspect=1.2,spread=.1);card((-.45,.92,.3),.6,'sprig',.66,face=(0,.2,1),hang=True,aspect=1.2,spread=.1)
    finish('balustrade',blocks=[[0,0,4,.55]],extra=dict(run=4))
if want('planter'):
    n=6
    for i in range(n):
        x=-.85+1.7*(i+.5)/n;rock((x,0,.32),(1.7/n-.012,.5,.18),v=.72+J(.1),bevel=.045,jit=.01);
        if i%2:rock((x-.14,0,-.32),(1.7/n*2-.012,.5,.18),v=.6+J(.08),bevel=.045,jit=.01)
    for sd in(-1,1):rock((sd*.82,0,0),(.2,.5,.48),v=.72,bevel=.045,jit=.01)
    w=Wall((-.72,0,.405),1.44,.5);w.tiles(0,1.44,.14,size=.24,d=.03)
    add([(-.8,.42,.3),(.8,.42,.3),(.8,.42,-.3),(-.8,.42,-.3)],'paint',tint('soil',.4),reg='plain')
    for x,k,r in((-.55,15,.34),(.05,18,.4),(.6,14,.32)):clump((x,.66,0),(r,.3,.34),k,.62,trail=1)
    for x in(-.3,.35):card((x,.62,.36),.6,'sprig',.68,face=(0,.3,1),hang=True,aspect=1.1,spread=.1)
    petals((0,.65),(.8,.2),4,size=.4);finish('planter',blocks=[[0,0,1.9,.85]])
if want('flower_arch'):
    # a stone arch across an alley, buried in flowers, a lantern in its middle. 4 m wide opening 2.7
    for sd in(-1,1):
        y=0
        for i in range(5):
            h=.5+J(.05);rock((sd*1.7+J(.02),y,0),(.66-.03*i,h-.02,.74-.03*i),v=.62+.05*i+J(.08),bevel=.06,jit=.02);y+=h
        rock((sd*1.68,y,0),(.8,.16,.84),v=.86,bevel=.05)
    y0=2.62;n=11;R0,R1=1.34,1.86
    for i in range(n):
        a0,a1=pi*i/n+.012,pi*(i+1)/n-.012;d=.33+J(.02)+(.05 if i==5 else 0);R=R1+(.14 if i==5 else J(.05));v=.76+J(.1)
        P=lambda r,a,z:(cos(a)*r,y0+sin(a)*r*.86,z);f=[P(R0,a1,d),P(R0,a0,d),P(R,a0,d),P(R,a1,d)][::-1];b=[P(R0,a1,-d),P(R0,a0,-d),P(R,a0,-d),P(R,a1,-d)]
        add(f,'stone',[tint('stone',v+J(.03)) for _ in f]);add(b,'stone',tint('stone',v-.2))
        add([P(R,a0,d),P(R,a0,-d),P(R,a1,-d),P(R,a1,d)],'stone',tint('stone',v+.16));add([P(R0,a1,d),P(R0,a1,-d),P(R0,a0,-d),P(R0,a0,d)],'stone',tint('stone',v-.26))
        for a in(a0,a1):q=[P(R0,a,d),P(R,a,d),P(R,a,-d),P(R0,a,-d)];add(q if a==a1 else q[::-1],'stone',tint('stone',v-.3))
    lantern((0,y0+.42,0),1.15,lamp=1.7,r=4.4);tube([(0,y0+1.02,0),(0,y0+1.3,0)],.018,v=.5,n=3);light((0,2.3,.2),r=6)
    arc=lambda t,r=1.95:(cos(pi*t)*r,y0+sin(pi*t)*r*.86,.12)
    vine([(-2.05,.1,.3,.2),(-2.05,1.3,.36,.32),(-1.98,2.4,.35,.4)]+[(*arc(1-t),.42) for t in(.12,.28,.42)],n=84,size=.76,out=(-.1,.45,1));vine([(*arc(t),.42) for t in(.3,.18,.05)]+[(2.0,2.3,.32,.36),(2.0,1.5,.34,.26)],n=58,size=.76,out=(.1,.45,1),stem=False)
    for t in(.2,.33,.62,.78):p=arc(t,1.5);card((p[0],p[1],.34),.85,'sprig',.62+J(.1),face=(0,.2,1),hang=True,aspect=1.3,spread=.15)
    petals((-1.2,.8),(1,.4),6);petals((1.4,.7),(.8,.3),5)
    for p in((-2.0,0,.5),(2.05,0,.5)):grass(p)
    WARP[0]=lambda x,y,z:(x+.03*y,y,z+.03*sin(y+x))
    finish('flower_arch',blocks=[[-1.7,0,.75,.8],[1.7,0,.75,.8]])
def stall(name,second,goods):
    if not want(name):return
    P=[(-1.45,.75),(1.45,.75),(-1.45,-.75),(1.45,-.75)]
    for i,(x,z) in enumerate(P):h=2.35 if z>0 else 2.8;bar((x,0,z),(x+J(.05),h,z),.11,v=.5+J(.05))
    awning((-1.65,2.92,-.86),(1.65,2.92,-.86),(0,0,1.5),.62,cols=8,cloth2=second,sag=.1,scallop=.26)
    bar((-1.6,2.9,-.86),(1.6,2.9,-.86),.09,v=.55)
    for i in range(3):bar((-1.55,.86,.28+.3*i),(1.55,.86,.28+.3*i),.29,.08,v=.64+J(.06))
    for i in range(7):x=-1.38+i*.46;rock((x,.06,.92),(.44,.76,.06),'paint','wood',.52+J(.08),.01,reg='slat',jit=.01,along=(0,1,0))
    for x in(-1.55,1.55):bar((x*.98,.45,-.7),(x*.98,.45,.85),.07,.1,v=.45)
    # a runner of cloth over the front
    add([(-.5,.62,1.0),(0,.44,1.01),(.5,.62,1.0),(.5,.92,.99),(-.5,.92,.99)],'cloth',[tint('cloth',.5),tint('cloth',.44),tint('cloth',.5),tint('cloth',.72),tint('cloth',.72)],reg='cloth');add([(-.5,.92,.99),(.5,.92,.99),(.5,.915,.2),(-.5,.915,.2)],'cloth',tint('cloth',.75),reg='cloth')
    ball((0,.7,1.02),(.09,.09,.02),pal='brass',v=.7,n=8,m=4)
    goods();lantern((-1.1,1.98,.62),.75,lamp=1.4,r=3.4);lantern((1.05,1.94,.62),.68,lamp=1.3,r=3.2);light((0,1.6,1.2),r=6)
    clump((-1.66,2.3,.66),(.3,.2,.26),10,.56,trail=2);petals((.9,1.25),(.6,.2),4)
    for x,h in((1.95,.42),(-1.95,.38)):turn([(0,.24,.3),(h*.4,.3,.6),(h*.75,.27,.5),(h,.3,.75),(h*.8,.2,.2)],pal='wood',n=9,at=(x,0,.55),reg='wood')
    WARP[0]=lambda x,y,z:(x+.04*max(0,y-.8),y+.015*x*min(1,y),z)
    finish(name,blocks=[[0,.1,3.4,1.8]],stand=[0,-.3])
def fruitgoods():
    for x,c,v in((-1.2,'brass',.7),(-.78,'clay',.66),(.8,'leaf',.62),(1.22,'clay',.5)):
        turn([(0,.17,.4),(.07,.2,.6),(.13,.21,.8),(.1,.18,.2)],pal='wood',n=9,at=(x,.9,.6),reg='wood')
        for i in range(8):a=i*2.4;q=.16*sqrt(i/8);ball((x+cos(a)*q,1.03+.05*(1-q/.16),.6+sin(a)*q),.068,pal=c,v=v+J(.06),n=6,m=3)
    for x,p,v in((-.2,'leaf',.5),(.22,'leaf',.62)):ball((x,1.04,.62),(.19,.15,.16),pal=p,v=v,n=9,m=6)
    for x,c in((1.95,'clay'),(-1.95,'brass')):
        for i in range(7):a=i*2.4;q=.2*sqrt(i/7);ball((x+cos(a)*q,.42+.06*(1-q/.2),.55+sin(a)*q),.08,pal=c,v=.66+J(.07),n=6,m=3)
def fishgoods():
    rock((0,.9,.58),(2.5,.06,.62),'paint','sea',.7,.02,reg='wood',jit=.005)
    for i in range(26):ball((-1.15+2.3*(i*.618%1),.97,.36+.46*(i*.37%1)),(.06,.04,.06),pal='cream',v=.92+J(.05),n=5,m=3)
    for i in range(9):fish((-1.05+.27*i,1.0+.015*(i%2),.58+J(.05)),pi/2+J(.25),*(('sea',.62),('clay',.7),('sea',.75),('brass',.68))[i%4],L=.46)
    for x in(1.95,-1.95):
        for i in range(4):fish((x+J(.06),.36+.03*i,.55+J(.06)),J(.9),'sea',.6+.05*i,L=.38,tip=.2)
stall('market_stall_fruit','cream',fruitgoods);stall('market_stall_fish','sea',fishgoods)
if want('laundry_line'):
    # 6 m between two walls, hung high. Hooks at both ends; y 0 is the street
    f=lambda t:Vector((-3+6*t,4.1-.55*sin(pi*t)*1.0,0));tube([f(i/14) for i in range(15)],.018,pal='cream',v=.7,n=3)
    for t in(0,1):ball(f(t),.07,pal='iron',v=.5,n=6,m=4)
    def cloth(t0,t1,L,mat,pal,v,cut=0,stripe=None):
        n=4
        for i in range(n):
            a,b=t0+(t1-t0)*i/n,t0+(t1-t0)*(i+1)/n
            for j in range(3):
                q=lambda t,k:f(t)+Vector((0,-L*k/3-(.05*sin((t-t0)/(t1-t0)*pi) if k==0 else 0),.07*sin(t*60+k*1.1)*(.4+k/3)));s0,s1=.5+.5*sin(a*60+j),.5+.5*sin(b*60+j)
                pp,mm=(stripe,'paint') if stripe and j==1 else (pal,mat)
                add([q(a,j+1),q(b,j+1),q(b,j),q(a,j)],mm,[tint(pp,v-.14+.16*s0),tint(pp,v-.14+.16*s1),tint(pp,v+.16*s1),tint(pp,v+.16*s0)],reg='cloth',sm=True)
        for t in(t0+.006,t1-.006):p=f(t);bar(p-UP*.05,p+UP*.07,.03,.03,v=.75,ends=False)
    def shirt(t,mat,pal,v,s=1):
        c=f(t);w=.34*s;h=.72*s;S=[(-w,0),(-w*.35,0),(0,-.07*s),(w*.35,0),(w,0),(w*1.75,-.3*s),(w*1.4,-.44*s),(w*.92,-.27*s),(w*1.0,-h),(-w*1.0,-h),(-w*.92,-.27*s),(-w*1.4,-.44*s),(-w*1.75,-.3*s)]
        Z=lambda x,y:.06*sin(x*9+y*5);V=lambda p:tint(pal,v+.12*sin(p[0]*9)+.1*p[1])
        for q in((9,8,7,4,3),(9,3,2,1),(9,1,0,10),(4,7,6,5),(0,12,11,10)):
            pts=[S[k] for k in q];ar=sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(pts,pts[1:]+pts[:1]));pts=pts if ar>0 else pts[::-1];add([c+Vector((x,y,Z(x,y))) for x,y in pts],mat,[V(p) for p in pts],reg='cloth')
        for x in(-w*.8,w*.8):bar(c+Vector((x,-.05,0)),c+Vector((x,.08,0)),.03,.03,v=.75,ends=False)
    cloth(.08,.25,.95,'cloth','cloth',.62);shirt(.35,'paint','cream',.86);cloth(.45,.58,.7,'paint','sea',.62,stripe='cream');shirt(.67,'cloth','cloth',.7,.8);cloth(.76,.92,.85,'paint','cream',.86,stripe='clay')
    finish('laundry_line',floor=False,ground=False,extra=dict(hooks=[[-3,4.1,0],[3,4.1,0]]))
if want('bench'):
    for x in(-.72,.72):
        rock((x,0,0),(.22,.36,.5),v=.74,bevel=.04,jit=.01);tube([(x,.36,-.2),(x,.75,-.27),(x,1.02,-.36)],.035,pal='iron',v=.5,n=4);tube([(x,.4,.2),(x+.03,.62,.24),(x,.7,.05),(x,.66,-.2)],.028,pal='iron',v=.55,n=4);ball((x,.71,.06),.045,n=6,m=3)
    for i in range(3):bar((-.95,.41,-.15+i*.17),(.95,.41+J(.01),-.15+i*.17),.155,.07,v=.64+J(.06))
    for i in range(2):bar((-.92,.68+.2*i,-.25-.06*i),(.92,.7+.2*i,-.25-.06*i),.05,.16,v=.62+J(.05))
    rock((-.42,.45,.02),(.42,.13,.4),'cloth','cloth',.7,.05,rot=(0,.15,0),reg='cloth',jit=.02,sm=True)
    clump((.86,.52,.1),(.2,.14,.18),8,.42,trail=1);petals((.3,.45),(.6,.2),4,size=.42);finish('bench',blocks=[[0,-.05,1.9,.6]],stand=[-.1,.55])
if want('crates_and_fish'):
    def crate(at,t,s=(.8,.5,.6),v=.55):
        with place(at,turn=t):
            w,h,d=s
            for y in(.04,h*.38,h*.72):
                for z in(-d/2,d/2):bar((-w/2,y+.07,z),(w/2,y+.07,z),.045,.14,v=v+J(.08))
                for x in(-w/2,w/2):bar((x,y+.07,-d/2),(x,y+.07,d/2),.045,.14,v=v-.06+J(.06))
            for x in(-w/2+.04,w/2-.04):
                for z in(-d/2+.04,d/2-.04):bar((x,0,z),(x,h+.03,z),.07,v=v+.12)
            add([(-w/2,.05,d/2),(w/2,.05,d/2),(w/2,.05,-d/2),(-w/2,.05,-d/2)],'paint',tint('wood',.2),reg='wood')
    crate((-.45,0,0),.12);crate((.5,0,-.1),-.2,(.75,.5,.62),.5);crate((-.4,.56,-.05),-.12,(.68,.34,.52),.62)
    for i in range(6):fish((-.38+J(.12),.8+.035*(i%3),-.05+(i-2.5)*.075),.12+J(.35),*(('sea',.64),('clay',.7),('sea',.74))[i%3],L=.5)
    for i in range(9):a=i*2.4;q=.22*sqrt(i/9);ball((.5+cos(a)*q,.45+.04*(1-q/.22),-.1+sin(a)*q),.09,pal='brass',v=.68+J(.07),n=6,m=4)
    turn([(0,.24,.35),(.2,.31,.55),(.45,.33,.62),(.7,.27,.75),(.66,.22,.3)],pal='wood',n=10,at=(1.18,0,.15),reg='wood')
    for y,r in((.14,.295),(.55,.32)):turn([(-.03,r,.5),(.03,r+.01,.7)],pal='iron',n=10,at=(1.18,y,.15),sm=False,caps=(False,False))
    fish((1.18,.72,.2),.9,'sea',.7,L=.5,tip=.5);fish((1.1,.7,.08),-.6,'clay',.7,L=.46,tip=-.4)
    tube([(.1+cos(a*.9)*(.2+.012*a),.03+.004*a,.62+sin(a*.9)*(.2+.012*a)) for a in range(0,15)],.032,pal='cream',v=.62,n=4)
    finish('crates_and_fish',blocks=[[0,-.05,1.9,.8],[1.18,.15,.6,.6]])
if want('cat'):
    # a round ginger street cat asleep in a curl. The body breathes, an ear flicks, the tail tip lifts.
    pal='clay';FUR=lambda u,v_,a:tint('cream',.86) if (v_<-.35) else tint(pal,.66+.22*v_+(-.2 if sin(u*16)>.55 and v_>-.05 else 0))
    def blob(c,r,n=14,m=9,f=None,bend=None):
        rows=[]
        for j in range(m+1):
            b=(j/m-.5)*pi;row=[]
            for i in range(n):
                a=-tau*i/n;p=Vector((sin(a)*cos(b),sin(b),cos(a)*cos(b)));q=Vector((c[0]+p.x*r[0],c[1]+p.y*r[1],c[2]+p.z*r[2]));q=bend(q) if bend else q;row.append((q,(f or FUR)(a/tau,p.y,a)))
            rows.append(row[::-1])
        loft(rows,'paint','plain')
    with node('body',(0,0,0)):
        blob((0,.165,0),(.36,.19,.27),n=18,m=10)
        T=[(.3,.09,-.02),(.34,.08,.14),(.24,.08,.27),(.06,.08,.32),(-.1,.08,.31)];tube([(*p,.062-.006*i) for i,p in enumerate(T)],.055,pal=pal,v=.62,n=7)
        for x,z in((-.12,.24),(-.02,.27)):ball((x,.045,z),(.075,.045,.06),pal='cream',v=.84,n=8,m=5)
    with node('head',(-.2,.16,.14)):
        blob((-.24,.17,.16),(.17,.135,.15),n=14,m=8);ball((-.3,.125,.27),(.075,.05,.05),pal='cream',v=.88,n=8,m=5);ball((-.3,.15,.318),(.018,.013,.012),pal='bloom',v=.5,n=5,m=3)
        for x in(-.37,-.2):tube([(x+.035*cos(a),.185-.018*sin(a),.295+.012*sin(a)-(.012 if x<-.3 else -.004)) for a in(pi*i/4 for i in range(5))],.008,pal='iron',v=.1,n=3)
        for sx,r0 in((-.33,.3),(-.13,-.3)):
            b=[(sx-.055,.265,.17),(sx+.055,.27,.14),(sx,.255,.08)];tip=(sx-.03 if sx<-.2 else sx+.03,.385,.13)
            for i in range(3):add([b[i],b[(i+1)%3],tip],'paint',[tint(pal,.5),tint(pal,.5),tint(pal,.8)] if i else [tint('bloom',.62),tint('bloom',.62),tint(pal,.8)],reg='plain')
    with node('tail',(-.1,.08,.31)):tube([(-.1,.08,.31,.05),(-.2,.075,.3,.046),(-.28,.07,.33,.04),(-.33,.075,.36,.02)],.04,pal='cream',v=.84,n=7)
    quat=lambda x,y,z:(lambda q:(q.x,q.y,q.z,q.w))(Euler((x,y,z)).to_quaternion())
    K=[i/16 for i in range(17)];br=lambda t:.5-.5*cos(tau*t)
    finish('cat',blocks=[],reach=.35,anim={'sleep':(4.0,{'body':[(t,(1+.022*br(t),1+.075*br(t),1+.03*br(t)),None,None) for t in K],
        'head':[(t,None,quat(.05*br(t),0,.02*br(t)+(.05*sin((t-.6)*tau*6) if .6<t<.77 else 0)),(0,.012*br(t),0)) for t in K],
        'tail':[(t,None,quat(0,.16*sin(tau*t),.22*max(0,sin(tau*(t-.25)))**2),None) for t in K]})})
if want('fountain'):
    # a small round pool. In the middle a stone sea-otter with a snail shell on its back holds up a brass bowl (our own beast: the "shellotter")
    n=12;R=1.55
    for i in range(n):
        a=tau*(i+.5)/n;t=lambda q,y:(sin(a)*q,y,cos(a)*q)
        rock(t(R,0),(tau*R/n-.0,.36,.42),v=.62+J(.08),bevel=.03,rot=(0,a,0),jit=.012);rock(t(R,.36),(tau*(R+.05)/n+.0,.13,.52),v=.84+J(.06),bevel=.05,rot=(0,a,0),jit=.01)
        w=Wall((sin(a)*(R+.215)-cos(a)*.17,0,cos(a)*(R+.215)+sin(a)*.17),.34,.4,math.degrees(a))
        if cos(a)>-.4:w.tiles(.03,.31,.05,size=.28,d=.012,order=((i*3)%8,))
    P=[(sin(tau*i/24)*(R-.2),.34,cos(tau*i/24)*(R-.2)) for i in range(24)];c=(0,.34,0)
    for i in range(24):
        for q0,q1,v0,v1 in((0,.5,.75,.6),(.5,1,.6,.44)):
            a,b=Vector(P[i]),Vector(P[(i+1)%24]);C=Vector(c);add([C.lerp(a,q0),C.lerp(a,q1),C.lerp(b,q1),C.lerp(b,q0)],'wet',[tint('sea',v0+J(.04)),tint('sea',v1+J(.06)),tint('sea',v1+J(.06)),tint('sea',v0+J(.04))],reg='pave')
    turn([(0,.52,.4),(.22,.46,.6),(.5,.36,.6),(.62,.4,.8),(.7,.38,.85)],mat='stone',pal='stone',n=12,at=(0,.2,0),wob=.04)
    turn([(0,.4,.6),(.12,.46,.8),(.2,.4,.86)],mat='stone',pal='stone',n=12,at=(0,.88,0),wob=.03)
    with place((0,.42,-.06),scale=1.42):
        S=lambda c,r,v=.72,n=12,m=8:ball(c,r,'stone','stone',v,n,m)
        S((0,.72,.0),(.25,.34,.22));S((0,.70,.10),(.17,.25,.15),.88,10,6)                    # belly
        S((0,1.17,.05),(.23,.2,.2),.78);S((0,1.10,.215),(.135,.095,.09),.92,10,6);ball((0,1.16,.29),(.042,.032,.028),pal='iron',v=.35,n=7,m=4)
        for sd in(-1,1):
            ball((sd*.095,1.225,.215),(.03,.036,.022),pal='iron',v=.15,n=7,m=4);ball((sd*.088,1.238,.236),.009,pal='cream',v=1,n=4,m=2)
            S((sd*.17,1.33,.0),(.07,.08,.045),.7,8,5);S((sd*.17,.45,.2),(.11,.07,.17),.84,8,5)
            tube([(sd*.2,.9,.04,.075),(sd*.3,.78,.16,.07),(sd*.22,.72,.3,.06)],.07,'stone','stone',.78,7,'stone')
            for k in(-1,0,1):tube([(sd*.1,1.09+k*.022,.27),(sd*.27,1.09+k*.065,.26)],.008,pal='iron',v=.4,n=3,caps=False)
        sp=[]                                                         # the snail shell on its back, painted
        for i in range(20):t=i/19;a=t*tau*1.9;r=.30*(1-t*.86);sp.append((.05+sin(a)*r*1.05,.86+cos(a)*r,-.24-.2*t,.17*(1-t*.8)))
        tube(sp,.1,'shutter','shutter',.74,8,'plain')
        for i in range(3):a=i*2.1+.6;ball((.05+sin(a)*.4,.86+cos(a)*.38,-.27),.035,pal='brass',v=.75,n=6,m=3)
        tube([(.05,.42,-.2,.09),(.32,.42,-.12,.08),(.42,.43,.12,.06),(.34,.44,.3,.03)],.08,'stone','stone',.72,7,'stone')
        for j in range(9):                                            # a big brass scallop held out in both paws
            a0,a1=pi*j/9,pi*(j+1)/9;m=(a0+a1)/2;R=lambda a,q,h:(cos(a)*q,.66+h,.24+sin(a)*q*.9)
            for q0,q1,h0,h1 in((.05,.22,0,.015),(.22,.37,.015,.085)):
                add([R(a0,q0,h0),R(m,q0,h0+.0),R(m,q1,h1+.02),R(a0,q1,h1)][::-1],'paint',[tint('brass',.5),tint('brass',.6),tint('brass',.92),tint('brass',.7)],reg='plain');add([R(m,q0,h0),R(a1,q0,h0),R(a1,q1,h1),R(m,q1,h1+.02)][::-1],'paint',[tint('brass',.6),tint('brass',.5),tint('brass',.7),tint('brass',.92)],reg='plain')
    def ribbon(o,to,w0,w1,n=7,lift=.12):
        o,to=Vector(o),Vector(to);d=to-o;s=Vector((d.z,0,-d.x)).normalized();L=[]
        for i in range(n):t=i/(n-1);w=w0+(w1-w0)*t+.03*(i==n-1);p=Vector((o.x+d.x*t,o.y+lift*4*t*(1-t)*.6+d.y*t*t,o.z+d.z*t));L.append((p-s*w,p+s*w,.92-.2*t+(.2 if i==n-1 else 0)))
        for (a0,b0,v0),(a1,b1,v1) in zip(L,L[1:]):add([a1,b1,b0,a0],'wet',[tint('sea',v1),tint('sea',v1+.1),tint('sea',v0+.1),tint('sea',v0)],reg='cloth',sm=True)
        for r in(.14,.24):tube([(to.x+cos(tau*j/9)*r,to.y+.02,to.z+sin(tau*j/9)*r*.8) for j in range(10)],.014,pal='sea',v=.97,n=3,caps=False)
        for j in range(5):a=j*1.257;ball((to.x+cos(a)*.1,to.y+.05,to.z+sin(a)*.08),.03,pal='sea',v=.95,n=5,m=3)
    ribbon((0,1.46,.72),(0,.36,1.05),.17,.12);ribbon((.42,1.42,.42),(.95,.36,.55),.06,.05);ribbon((-.42,1.42,.42),(-.95,.36,.55),.06,.05)
    for a,k in((2.3,14),(-2.0,16),(.95,9)):clump((sin(a)*1.5,.6,cos(a)*1.5),(.42,.2,.3),k,.6,trail=1)
    petals((.3,.6),(.6,.35),5,y=.37,size=.4);petals((0,2.0),(1.2,.25),5);lamps((0,1.4,1.5),2.6,.9);light((0,1.0,0),'#7ff0dc',4)
    finish('fountain',blocks=[[0,0,3.6,2.2],[0,0,2.2,3.6]])
