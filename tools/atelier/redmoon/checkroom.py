"""The chambers of "Just for Now", one GLB each: python3 checkroom.py 1 2 porch nook1 3 4 nook2 5 under_t 6 (no names = all)."""
from checkroom_kit import *
ONLY=sys.argv[1:];want=lambda n:not ONLY or n in ONLY
SEEN=[]
def blk(p):return [*p['at'],*p['size']]
def props(room,what):return [p for p in DATA[room]['props'] if p['what']==what]
def stand(at,n=6):
    """An umbrella stand. The best umbrella in the building is in one of these."""
    x,z=at;turn([(0,.3,.4),(.05,.34,.6),(.5,.3,.42),(.55,.35,.66),(.6,.33,.76),(.52,.27,.12)],pal='brass',n=11,at=(x,0,z))
    for i in range(n):a=tau*i/n+.3;p,v=pick(CLOTHS[:8]);umbrella((x+cos(a)*.1,.1,z+sin(a)*.1),(x+cos(a)*.26,1.0+J(.1),z+sin(a)*.24),p,v)
    return [x,z,.7,.7]
if want('1'):
    begin(1001);r=DATA['counter'];X,Z=8,6;SEEN=[]
    def fl():
        floorboards(16,12,worn=[(0,6,0,.8),(-4.4,.7,4.4,.7),(0,4,-7.4,2),(3,1.2,6,.6),(-4.5,-1.6,4.5,-1.6)])
        for i in range(7):z0,z1=-6-2.2*i,-6-2.2*(i+1);c=lambda z:blend(tint('oak',.40),(.045,.085,.21),smooth(-5.5,-17,z));[add([(-8+16*k/4,0,z0),(-8+16*(k+1)/4,0,z0),(-8+16*(k+1)/4,0,z1),(-8+16*k/4,0,z1)],'paint',[c(z0)]*2+[c(z1)]*2,reg='wood',ao=0,along=(0,0,1)) for k in range(4)]
    P=shell('counter',2.6,fl,north=False,south_gaps=[0])
    # the canyons: shelves that go back so far that they get blue
    with node('shell'):
        k0=len(faces)
        for row,x in enumerate((-7.6,-4.55,-1.55,1.55,4.55,7.6)):
            hh=3.0+.5*(row%2);D=1.0;ln=13.5
            for sd in(-1,1):
                add([(x+sd*D/2,0,-6.3),(x+sd*D/2,0,-6.3-ln),(x+sd*D/2,hh,-6.3-ln),(x+sd*D/2,hh,-6.3)][::sd],'paint',tint('oak',.12),reg='wood',ao=0)
                for j in range(4):
                    y=.08+hh*j/4;bar((x+sd*D/2,y,-6.3),(x+sd*D/2,y,-6.3-ln),.2,.07,pal='oak',v=.5,ends=False);z=-6.5
                    while z>-6.3-ln+.6:
                        l=rng.uniform(.4,.85);q=rng.uniform(.3,.58);p,v=pick(LEATHER);xo=x+sd*(D/2+.07);z0,z1=z,z-l;c=[tint(p,v-.08),tint(p,v+.1)];Q=[(xo,y+.04,z0),(xo,y+.04,z1),(xo,y+q,z1),(xo,y+q,z0)][::sd];add(Q,'paint',[c[0],c[0],c[1],c[1]] if sd>0 else [c[1],c[1],c[0],c[0]],reg='plain',ao=0);add([(xo,y+q,z0),(xo-sd*.3,y+q,z0),(xo-sd*.3,y+q,z1),(xo,y+q,z1)][::-sd],'paint',tint(p,v+.16),reg='plain',ao=0)
                        if rng.random()<.35:zt=(z0+z1)/2;add([(xo+sd*.02,y+q*.3,zt+.05),(xo+sd*.02,y+q*.3,zt-.05),(xo+sd*.02,y+q*.3+.15,zt-.05),(xo+sd*.02,y+q*.3+.15,zt+.05)][::sd],'paint',tint('cream',.9),reg='plain',ao=0)
                        z-=l+rng.uniform(.03,.3)
            add([(x-D/2,0,-6.28),(x+D/2,0,-6.28),(x+D/2,hh,-6.28),(x-D/2,hh,-6.28)],'paint',[tint('oak',.34)]*2+[tint('oak',.5)]*2,reg='wood',ao=0);z=-6.4
            while z>-6.3-ln:l=rng.uniform(.5,1.0);p,v=pick(LEATHER);q=rng.uniform(.2,.5);w_=rng.uniform(.6,.9);rock((x+J(.08),hh,z-l/2),(w_,q,l*.92),'paint',p,v,.04,reg='plain',jit=.01,sides='sew');z-=l+rng.uniform(.0,.5)
            with place((x,0,-6.27)):rect(-.2,.2,1.5,1.98,.01,'paint','brass',.6);rect(-.15,.15,1.55,1.93,.02,'paint','leaf',.24);cut([(-.07+.0,1.62),(.07,1.62),(.0,1.86)] if row%3==0 else oval(0,1.74,.08,.1,8) if row%3==1 else [(-.08,1.64),(.08,1.64),(.08,1.7),(-.08,1.84)],.02,.035,pal='brass',v=.8)
        dk=np.array((.045,.085,.21))
        for f in faces[k0:]:
            f['c']=[blend(c,dk,smooth(-6.0,-16.5,p.z)*.96) for c,p in zip(f['c'],f['P'])]
        for x,z,s in((-3.05,-9,.05),(0,-11.5,.05),(3.05,-10,.05),(-6.1,-13,.045),(6.1,-14.5,.045),(0,-16.5,.04),(3.05,-17,.035)):dot((x,2.3,z),s*1.6,n=6,m=4);lamps((x,2.2,z),2.6,1.1)
    B=[]
    for p,lv in zip(props('counter','shelf'),(('room','snow'),('train','garden'))):shelf2(p['at'],p['size'],2.15,3,SEEN,lives=lv);B.append(blk(p))
    # the counter: ten meters of brass and green, worn in one place by a hundred years of elbows
    def counter(x0,x1,flap=False):
        w=x1-x0;m=(x0+x1)/2
        if not flap:
            c=Wall((x0,0,.05),w,1.02);c.back('oak',.4)
            for i in range(max(1,round(w/1.0))):n=max(1,round(w/1.0));a,b=x0+w*i/n+.06,x0+w*(i+1)/n-.06;rect(a,b,.16,.9,.075,'paint','oak',.5);rect(a+.07,b-.07,.23,.83,.085,'paint','leaf',.27);rect(a+.16,b-.16,.33,.73,.095,'paint','leaf',.34)
            bar((x0,.07,.1),(x1,.07,.1),.12,.14,pal='brass',v=.5,reg='plain');rock((m,0,-.42),(w,1.02,.9),'paint','oak',.3,.01,reg='wood',jit=0,sides='new')
            tube([(x0+.1+(w-.2)*i/6,.22,.32) for i in range(7)],.035,pal='brass',v=.66,n=6)
        for i in range(4):bar((x0-.0,1.05,-.8+.27*i),(x1+.0,1.05,-.8+.27*i),.262,.09,pal='oak',v=.62+J(.04)+(.1 if i==3 else 0))
        bar((x0,1.05,.17),(x1,1.05,.17),.05,.11,pal='brass',v=.66,reg='plain',ends=False)
    counter(-5,5);counter(-8,-5.02);counter(7.02,8);B+=[[0,-.4,10,1],[-6.5,-.4,3,1],[7.5,-.4,1,1]]
    with node('gate_flap',(7.0,1.06,-.4)):counter(5.02,7.0,True);bar((5.06,1.02,-.4),(5.06,.1,-.4),.07,.5,pal='brass',v=.5,reg='plain');tag((5.3,1.04,.22),1.4)
    MOVES['gate_flap']=dict(turnZ=-1.5)
    with place((6,0,-.5)):                                              # behind the flap one goes straight into a shelf
        rect(-.72,.72,0,2.1,.012,'paint','oak',.36);add([(-.52,0,.02),(.52,0,.02),(.52,1.55,.02),(.3,1.85,.02),(-.3,1.85,.02),(-.52,1.55,.02)],'lit',[tint('deep',.10)]*2+[tint('deep',.03)]*4,reg='plain',ao=0);tube([(-.55,0,.05),(-.55,1.57,.05),(-.32,1.9,.05),(.32,1.9,.05),(.55,1.57,.05),(.55,0,.05)],.05,pal='brass',v=.62,n=5);dot((.2,1.3,.04),.04);lamps((0,1.2,.6),2.0,.9)
        rect(-.72,.72,1.95,2.12,.03,'paint','brass',.55)
    T=1.1                                                               # on the counter
    bx=props('counter','bell')[0]['at'][0]
    with node('bell',(bx,T,-.25)):turn([(0,.13,.4),(.03,.14,.62),(.05,.1,.5),(.055,.115,.6),(.12,.09,.8),(.15,.03,.9),(.185,.022,.7)],n=12,at=(bx,T,-.25))
    with place((-1.9,T,-.35)):turn([(0,.17,.4),(.04,.18,.65),(.08,.05,.5),(.36,.028,.6)],pal='brass',n=9);turn([(.34,.27,.32),(.37,.28,.6),(.5,.17,.5),(.56,.05,.7)],pal='leaf',n=12);dot((0,.31,0),.06);lamps((0,.5,.5),4.6,1.9);light((0,.4,.4),r=6.5)
    with place((.2,T,-.22),turn=.05):                                   # nine thousand and four lines, in a very neat hand
        rock((0,0,0),(.95,.07,.6),'paint','leaf',.3,.015,reg='plain',jit=0)
        for sd in(-1,1):
            add([(0,.10,.28),(sd*.45,.075,.28),(sd*.45,.075,-.28),(0,.10,-.28)][::sd],'paint',[tint('cream',.76),tint('cream',.95),tint('cream',.95),tint('cream',.76)],reg='plain')
            for i in range(8):y=-.22+.063*i;add([(sd*.23-.17,.105-.0*i,y+.008),(sd*.23+.15+J(.03),.105,y+.008),(sd*.23+.15,.105,y-.008),(sd*.23-.17,.105,y-.008)],'paint',tint('deep',.24),reg='plain')
    for i in range(5):turn([(.0+.03*i,.075,.6+.06*(i%2)),(.028+.03*i,.075,.76)],pal='cream',n=9,at=(-.75,T,-.45),reg='plain')
    with place((-3.4,T,-.32),turn=.1):life('sea')
    with place((3.4,T,-.35),turn=-.12):life('night')
    with place((2.35,T,-.45)):case(.62,.42,.24,'leaf',.3);tag((.1,.4,.16),1.4)
    with place((-4.5,T,-.4)):cage(.9)
    with place((4.55,T,-.42)):hatbox()
    with place((-6.0,T,-.42),turn=.15):stack(3)
    with place((-7.1,T,-.4)):dress()
    # the bench, and who waits on it
    p=props('counter','bench')[0];x,z=p['at'];B.append(blk(p))
    for i in range(3):bar((x-1.45,.46,z-.3+.24*i),(x+1.45,.46,z-.3+.24*i),.22,.07,pal='oak',v=.6+J(.05))
    for i in range(2):bar((x-1.45,.78+.2*i,z-.45),(x+1.45,.78+.2*i,z-.45),.05,.17,pal='oak',v=.62)
    for q in(-1.3,0,1.3):rock((x+q,0,z-.08),(.12,.42,.66),'paint','brass',.46,.02,reg='plain',jit=0);bar((x+q,.42,z-.42),(x+q,1.06,z-.47),.07,pal='brass',v=.5,reg='plain')
    with place((x-.95,.5,z-.12),turn=.25):bear()
    with place((x+.1,.5,z-.1)):goose()
    with place((x+.95,.5,z-.1),turn=-.2):tophat()
    for p in props('counter','lamp'):B.append(glamp(p['at']))
    lamps((0,2.4,2.2),5,.6)
    flat([(-1.1,-.6),(1.1,-.6),(1.1,.6),(-1.1,.6)],.02,'paint','leaf',.26,c=(0,5.1));flat([(-.98,-.48),(.98,-.48),(.98,.48),(-.98,.48)],.026,'paint','brass',.46,c=(0,5.1))
    for i in range(5):flat(oval(0,0,.09,.09,8),.03,'paint','leaf',.3,c=(-.7+.35*i,5.1))
    # luggage that came this evening
    for x,z,f,t in((-7.2,5.0,lambda:stack(4,back=True),.3),(6.9,4.9,lambda:trunk(),-.35),(5.7,5.3,lambda:case(.7,.46,.24,'sea',.4),.1),(7.3,3.6,lambda:(sled()),1.2)):
        with place((x,0,z),turn=t):f()
    B+=[[-7.2,5.0,1,.7],[6.9,4.9,1.1,.8],[7.3,3.6,.6,1]]
    loose('counter',P,32+12+5.6,32+12+12-.6);loose('counter',P,16.6,16+8.4)
    for a,b in zip([Vector((x,.62,.2)) for x in(-4.9,-3,-1,1,3,4.9)],[Vector((x,.62,.2)) for x in(-3,-1,1,3,4.9)]):rope(hang(a,b,.14,5),.042,.6)
    for x in(-4.9,-3,-1,1,3,4.9):ball((x,.64,.17),.055,v=.8,n=6,m=4)
    an={'live':(40.0,motes(15,10))}
    done('checkroom_1','counter',B,{'latch':[0,-1.6,0],'bell':[bx,.7,3.14],'bench':[-5.4,5.0,3.14],'ledger':[.2,.7,3.14],'flap':[6,.8,3.14]},an,exits={'out':[0,6]},reachable=dict(behind=[0,-1.6]))
if want('2'):
    begin(1002);SEEN=[];B=[]
    P=shell('small',4.9,lambda:floorboards(20,16,worn=[(7,8,7,5),(7,5,6.6,-5),(0,5.8,0,-7),(-7,5.6,7,5.8),(-6.6,5,-6.6,-4),(-6.6,-3.8,6.6,-3.9)]))
    for p,lv in zip(props('small','shelf'),(('stage','stairs','sea'),('supper','room','night'))):shelf2(p['at'],p['size'],2.2,3,SEEN,lives=lv);B.append(blk(p))
    for x,L,must in((-5.9,7.6,('cello','dummy','ladder')),(5.7,7.0,('ladder','dummy','cello'))):
        with place((x,0,-7.66)):shelf(L,3.15,3 if x<0 else 3,.56,.5,seen=SEEN,must=must,tophmax=.75)
        B.append([x,-7.66,L,.6])
    for z,L,sd in((-2.0,5.4,-1),(1.4,5.2,1)):                              # along the side walls
        with place((sd*9.68,0,z),turn=-sd*pi/2):shelf(L,2.3,3,.52,.5,seen=SEEN)
        B.append([sd*9.68,z,.6,L])
    for p in props('small','umbrellaStand'):B.append(stand(p['at']))
    for p in props('small','lamp'):B.append(glamp(p['at']))
    # the coat rail. Four of these coats are only pretending
    x,z=props('small','coatRail')[0]['at'];B.append([x,z,5.2,.7])
    for sd in(-1,1):
        rock((x+sd*2.55,0,z),(.3,.1,.8),'paint','brass',.5,.02,reg='plain',jit=0);tube([(x+sd*2.55,.08,z),(x+sd*2.55,1.9,z)],.04,pal='brass',v=.62,n=6);ball((x+sd*2.55,1.95,z),.075,v=.8,n=7,m=4)
    tube([(x-2.55,1.82,z),(x+2.55,1.82,z)],.035,pal='brass',v=.66,n=6)
    CO=[('leaf',.34),('sea',.42),('oak',.52),('plum',.40),('iron',.42),('leaf',.24),('cream',.56),('deep',.34),('oak',.38)]
    for i,(p,v) in enumerate(CO):
        q=(x-2.1+.52*i,1.8,z+J(.03))
        if i in(1,3,5,7):
            with node(f'coat{(i-1)//2}',q):coat(q,1.2,p,v,turn_=.5+J(.2))
        else:coat(q,1.05+J(.12),p,v,turn_=.5+J(.2))
    with place((x-1.0,1.86,z)):tophat()
    for i in range(4):
        with place((x-1.7+1.1*i,0,z+.1),turn=.4):boots()
    rig_line('small',P,'a','A');rig_line('small',P,'s','S1')
    SIGNS.append(dict(at=[-8.6,2.35,6.45],w=1.7,h=.5,turn=0,tilt=-.5,text='PLEASE DO NOT UNHOOK'))
    with place((-8.6,0,6.45)):bar((-.7,1.2,-.05),(-.7,2.15,-.05),.05,pal='oak',v=.4);bar((.7,1.2,-.05),(.7,2.15,-.05),.05,pal='oak',v=.4)
    B+=[[7.6,-5.6,.6,.6],[-8.6,6.6,.6,.6]]
    # what fell off
    for x,z,f,t in((-9.3,-5.0,lambda:trunk(),1.4),(9.2,-4.4,lambda:stack(3,back=True),-1.2),(-1.2,7.2,lambda:stack(3),.2),(.2,7.3,lambda:life('train'),-.1),(1.5,7.25,lambda:case(.7,.46,.24,'plum',.36),-.2),(-5.4,7.2,lambda:cradle(),.3),(9.2,7.0,lambda:trunk(pal='sea',v=.4),-.5)):
        with place((x,0,z),turn=t):f()
        B.append([x,z,1.0,.7])
    an={'live':(40.0,motes(19,14,66))}
    done('checkroom_2','small',B,{'umbrella':[-7,3.6,3.14],'coats':[[round(-2.1+.52*i,2),-4.6,0] for i in(1,3,5,7)]},an,hanging=['coat0','coat1','coat2','coat3'])
if want('porch'):
    begin(1003);SEEN=[];B=[]
    P=shell('porch',1.0,lambda:floorboards(5,5,worn=[(0,2.5,0,-2.5)],L=(1.2,2.4)),stones=.6)
    for p in props('porch','lamp'):B.append(glamp(p['at'],2.1,.9))
    rig_line('porch',P,'b','B');rig_line('porch',P,'a2','A2');B+=[[1.9,-1.4,.5,.5],[1.9,1.6,.5,.5]]
    with place((-2.2,0,.7),turn=pi/2):stack(3);tag((.2,.5,.26),1.3)
    with place((-2.15,0,1.75),turn=1.3):case(.66,.44,.24,'sea',.42)
    B+=[[-2.2,.7,.5,.8],[-2.2,1.75,.5,.7]]
    with place((-2.46,1.7,.2),turn=pi/2):painting(0)
    done('checkroom_porch','porch',B,{},{'live':(40.0,motes(4.4,4.4,18,2))})
if want('nook1'):
    begin(1004);SEEN=[];B=[]
    P=shell('nook1',1.9,lambda:floorboards(5,5,L=(1.2,2.4),worn=[(2.5,0,-1,0)]),stones=.5)
    def brolly(c,r,pal,v,up=(0,1,0),n=8,hd=True):                         # an open one
        c=Vector(c);u=Vector(up).normalized();s=u.cross(Vector((.13,.2,1))).normalized();t=u.cross(s);p=lambda a,k,d:c+(s*cos(a)+t*sin(a))*r*k-u*d
        for i in range(n):
            a,b=tau*i/n,tau*(i+1)/n;m=(a+b)/2
            for (k0,d0),(k1,d1) in(((0,0),(.55,r*.14)),((.55,r*.14),(1,r*.46))):
                q=[p(a,k1,d1),p(m,k1*.93,d1*.93),p(b,k1,d1),p(b,k0,d0),p(a,k0,d0)];w_=(q[2]-q[0]).cross(q[-1]-q[0]);q=q if w_.dot(u)>0 else q[::-1];add(q,'paint',[tint(pal,v+.08*(i%2)+.05*(k0==0))]*5,reg='cloth',ao=.6);add([x-u*.012 for x in q[::-1]],'paint',tint(pal,v-.2),reg='cloth',ao=.6)
        tube([c+u*.12,c-u*r*1.0],.014,pal='wood',v=.6,n=4)
        if hd:e=c-u*r*1.0;tube([e,e-u*.06+s*.04,e-u*.03+s*.1],.016,pal='wood',v=.66,n=4)
    C=[('leaf',.36),('sea',.5),('plum',.42),('brass',.6),('mint',.56),('iron',.44),('cream',.7),('deep',.4)]
    for i,(x,y,z,r,u) in enumerate(((-1.6,2.9,-1.7,.62,(0,-1,.35)),(-.3,3.25,-1.8,.55,(.1,-1,.3)),(1.0,2.85,-1.7,.6,(-.1,-1,.35)),(-2.0,2.6,-.4,.55,(.3,-1,.2)),(1.9,.42,1.7,.7,(-.2,.9,.4)),(-1.9,.42,1.8,.72,(.25,.9,.35)),(.35,.4,-1.8,.6,(.1,.75,.65)))):
        brolly((x,y,z),r,*C[i],up=u)
        if y>2:tube([(x,y+.1,z),(x,4.0,z-.3)],.008,pal='cream',v=.6,n=3,caps=False)
    B+=[[1.9,1.7,.9,.9],[-1.9,1.8,.9,.9],[.35,-1.9,1,.8],stand((-2.0,-1.9),7),stand((1.8,-1.75),6)]
    chest(props('nook1','chest')[0]['at'],pi/2-.25);B.append([-1.4,0,.8,1.2]);lantern((-.2,2.15,-2.1),.8,lamp=1.8,r=4.6);tube([(-.2,2.65,-2.1),(-.2,2.85,-2.4)],.02,v=.5,n=3);light((-.2,1.9,-1.8),r=5)
    loose('nook1',P,.4,4.6,.3)
    done('checkroom_nook1','nook1',B,{'chest':[-.4,0,-1.57]},{'live':(40.0,motes(4.4,4.4,18,2))})
if want('3'):
    begin(1005);SEEN=[];B=[];r=DATA['heavy'];X,Z=11,8;PX,PZ=r['loads'][1]['at']
    def fl():
        # flagstones, with a round place in the middle where they ran out of stone and used boards
        z=-Z
        while z<Z-.05:
            dd=min(rng.uniform(.9,1.2),Z-z);dd=Z-z if Z-z-dd<.5 else dd;x=-X
            while x<X-.05:
                w_=min(rng.uniform(.9,1.7),X-x);w_=X-x if X-x-w_<.5 else w_;cx,cz=x+w_/2,z+dd/2;q=math.hypot(cx-PX,cz-PZ)
                if q>1.75:
                    v=.42+J(.07)+.10*max(0,1-min(abs(cx-r['cleats'][0]['at'][0])+abs(cz-3.6),abs(cz-.2)*1.2,abs(cx+8)*1.2)/2.2)-.06*smooth(8,11,abs(cx));g=.02;k=.05;P_=[(x+g+k,z+dd-g),(x+w_-g-k,z+dd-g),(x+w_-g,z+dd-g-k),(x+w_-g,z+g+k),(x+w_-g-k,z+g),(x+g+k,z+g),(x+g,z+g+k),(x+g,z+dd-g-k)];slab([(a,J(.006),b) for a,b in P_],v,'stone',.05,.04,pal='pave',skirt=False)
                x+=w_
            z+=dd
        add([(-X,-.06,Z),(X,-.06,Z),(X,-.06,-Z),(-X,-.06,-Z)],'paint',tint('soil',.12),reg='plain',ao=0)
        band((PX,PZ),2.28,2.62,.014,'stone','stone',.5,n=22,reg='stone')
        for i in range(20):                                              # the hole: a shaft with a glow far down
            a,b=tau*i/20,tau*(i+1)/20;p=lambda t,y,q=2.28:(PX+sin(t)*q,y,PZ+cos(t)*q);add([p(b,-2.6,1.9),p(a,-2.6,1.9),p(a,.0),p(b,.0)],'paint',[tint('oak',.05)]*2+[tint('oak',.36)]*2,reg='wood',ao=0);add([(PX,-2.6,PZ),p(a,-2.6,1.9),p(b,-2.6,1.9)],'paint',[tint('brass',.5),tint('oak',.12),tint('oak',.12)],reg='wood',ao=0)
    P=shell('heavy',2.9,fl,stones=.55)
    with node('boards',(PX,0,PZ)):
        n=11
        for i in range(n):
            z=PZ-2.3+4.6*(i+.5)/n;l=sqrt(max(.1,2.34**2-(z-PZ)**2));c=PX+J(.4)
            for a,b in((PX-l,c),(c,PX+l)):y=.02+J(.008);v=.5+J(.08);add([(a+.01,y,z+.2),(b-.01,y,z+.2),(b-.01,y,z-.2),(a+.01,y,z-.2)],'paint',tint('oak',v),reg='wood',along=(1,0,0),ao=.5);add([(a+.01,-.08,z+.2),(b-.01,-.08,z+.2),(b-.01,y,z+.2),(a+.01,y,z+.2)],'paint',tint('oak',v-.2),reg='wood',ao=.5);[ball((q,y+.004,z),.024,pal='iron',v=.6,n=4,m=2) for q in(a+.14,b-.14)]
        disc((PX,PZ),1.1,.034,'paint','oak',.72,n=14,rim=.56,reg='wood',rz=.7)
    with node('cracks',(PX,.04,PZ)):                                      # hidden until the piano has come down once
        for i in range(9):
            a=tau*i/9+J(.2);q=[(PX+cos(a+J(.18))*t,.042,PZ+sin(a+J(.18))*t) for t in(.15,.7,1.25,1.8+J(.2))]
            for s,(p0,p1) in enumerate(zip(q,q[1:])):d=Vector((-(p1[2]-p0[2]),0,p1[0]-p0[0])).normalized()*(.06-.016*s);Q=[Vector(p0)-d,Vector(p0)+d,Vector(p1)+d*.6,Vector(p1)-d*.6];Q=Q if (Q[1]-Q[0]).cross(Q[2]-Q[0]).y>0 else Q[::-1];add(Q,'paint',tint('soil',.05),reg='plain',ao=0)
    CORDS={}
    for l in r['loads']:                                                  # what a family couldn't carry
        f,hh,sc=LOADS[l['what']];x,z=l['at'];UPY=4.15 if l['what']!='grandfatherClock' else 3.7;PY=8.0;nm='load_'+l['id'];cx,cz=l['cord'];top_=UPY+hh*sc
        with node(nm,(x,UPY,z)):
            with place((x,UPY,z),turn={'tub':.5,'piano':-.35,'clock':.25,'stove':.3}[l['id']],scale=sc):
                f();s_=hh+.55
                for q in(-.55,.55):
                    if l['what']=='grandfatherClock':q*=.45
                    rope([(q,hh*.96,0),(q*.4,hh+.3,0),(0,s_,0)],.03,.8,4,'paint','cream')
                if l['what']!='bathtub':[tube([(q*(.45 if l['what']=='grandfatherClock' else 1)-.02,.02,.42),(q*(.45 if l['what']=='grandfatherClock' else 1),hh*.98,.42 if l['what']!='piano' else .2)],.024,pal='cream',v=.76,n=4) for q in(-.55,.55)]
                tag((.3,hh*.6,.5),2.4,l=.3)
        with node('cord_'+l['id'],(x,PY,z)):rope([(x,PY,z),(x,top_+.5*sc,z)],.036,.8,5,'paint','cream')
        CORDS[l['id']]=dict(node='cord_'+l['id'],top=PY,length=round(PY-top_-.5*sc,2),up=UPY)
        MOVES[nm]=dict(y=-UPY);rock((x,PY-.02,z),(.34,.3,.2),'paint','oak',.4,.03,jit=0,reg='wood');wheel_((x,PY+.02,z),'z',.2);tube([(x,PY+.2,z),(x,11.5,z)],.03,pal='iron',v=.4,n=4)
        q=Vector((cx,1.35,cz));rope([(x,PY+.05,z),Vector((x,PY,z)).lerp(q,.5)-UP*.15,q],.03,.72,4,'paint','cream')
        rock((cx,0,cz),(.42,.14,.42),v=.55,bevel=.04);turn([(.12,.09,.4),(.9,.07,.55),(1.28,.06,.6),(1.34,.1,.75)],pal='cream',n=8,at=(cx,0,cz));tube([(cx-.2,.98,cz+.14),(cx-.08,.94,cz+.16),(cx+.08,.94,cz+.16),(cx+.2,.98,cz+.14)],.035,pal='iron',v=.6,n=5)
        rope([(cx+cos(k*.9)*.09,.95+.05*sin(k*.9)+.01*(k%3),cz+.16+.03*sin(k*.9)) for k in range(12)],.026,.86,4,'paint','cream');rope([(cx+.1,.9,cz+.16),(cx+.2,.4,cz+.25),(cx+.3,.03,cz+.3),(cx+.6,.03,cz+.2)],.026,.7,4,'paint','cream');B.append([cx,cz,.5,.5])
        a_=24                                                             # chalk round on the floor: don't stand here
        for i in range(a_):
            if i%2:continue
            t0,t1=tau*i/a_,tau*(i+1)/a_;rr=l['r'];add([(x+sin(t0)*(rr-.05),.028,z+cos(t0)*(rr-.05)),(x+sin(t0)*(rr+.05),.028,z+cos(t0)*(rr+.05)),(x+sin(t1)*(rr+.05),.028,z+cos(t1)*(rr+.05)),(x+sin(t1)*(rr-.05),.028,z+cos(t1)*(rr-.05))],'paint',tint('cream',.66),reg='cloth',ao=0)
    # crates, sheets, the furniture of forty families along the walls
    def cratepile(p):
        (x,z),(w,d)=p['at'],p['size'];n=max(1,round(w/1.0));k=w/n
        for i in range(n):
            for j in range(max(1,round(d/1.0))):
                m=max(1,round(d/1.0));q=(x-w/2+k*(i+.5),0,z-d/2+d/m*(j+.5));hh=.8+J(.1)
                with place(q,turn=J(.06)):
                    rock((0,0,0),(k*.94,hh,d/m*.92),'paint','oak',.46+J(.07),.03,reg='wood',jit=.006,along=(1,0,0));zf=d/m*.46+.012;[rect(-k*.46,k*.46,y,y+.09,zf,'paint','oak',.62) for y in(.03,hh-.13)];[rect(a-.05,a+.05,.03,hh-.04,zf+.01,'paint','oak',.66) for a in(-k*.4,k*.4)]
                    if rng.random()<.6:tag((J(.2),hh*.75,zf+.03),1.8)
                    if rng.random()<.62:
                        with place((J(.06),hh,0),turn=J(.2)):
                            f=pick([lambda:stack(2,back=True),lambda:trunk(.86,.36,.5),lambda:horn(),lambda:helmet(),lambda:life(pick(LIVES)),lambda:drum()]);f()
        return blk(p)
    for p in props('heavy','crates'):B.append(cratepile(p))
    def bed():
        for z in(-1.0,1.0):[turn([(0,.05,.4),(.9 if z<0 else .6,.045,.6),(1.0 if z<0 else .7,.07,.8)],pal='brass',n=7,at=(x,0,z)) for x in(-.65,.65)];[tube([(-.65,y,z),(.65,y,z)],.025,pal='brass',v=.62,n=4) for y in((.45,.82) if z<0 else (.32,.55))];[tube([(-.4+.2*i,.35,z),(-.4+.2*i,.82 if z<0 else .55,z)],.014,pal='brass',v=.6,n=3,caps=False) for i in range(5)]
        rock((0,.26,0),(1.3,.16,1.95),'paint','cream',.6,.04,reg='cloth',jit=0);soft((0,.42,.2),(1.32,.16,1.4),'paint','sea',.5);soft((0,.42,-.72),(.9,.16,.4),'paint','cream',.9)
    PUT=[(-4.6,-7.2,0,1.75,.9,lambda:wardrobe()),(-6.9,-7.0,.1,1.9,1.3,lambda:sheet_((0,0,0),(1.7,1.5,1.0))),(7.3,-7.25,0,1.4,.8,lambda:tallclock()),(8.7,-7.2,0,.8,.7,lambda:dummy()),(3.3,-7.3,0,1.6,.7,lambda:sheet_((0,0,0),(1.1,2.1,.7),.74)),
         (-10.2,-2.9,pi/2,.0,0,None),(-10.2,6.6,pi/2+.1,1.0,1.6,lambda:sheet_((0,0,0),(1.4,.9,.9))),(10.2,3.6,-pi/2,.9,1.7,lambda:sheet_((0,0,0),(1.6,1.15,.9),.76)),(10.15,-4.4,-pi/2,1.1,1.9,lambda:wardrobe()),(3.2,7.2,.2,2.2,1.2,None),(-10.1,-1.9,pi/2,1.0,1.6,lambda:carp())]
    def carp():
        for i,(y,z) in enumerate(((0,-.3),(0,.02),(.26,-.14))):
            with place((0,y,z)):carpet()
    for x,z,t,w,d,f in PUT:
        if not f:continue
        with place((x,0,z),turn=t):f()
        B.append([x,z,w,d] )
    with place((2.6,0,7.05),turn=pi/2+.05,scale=.92):bed()
    B.append([2.6,7.05,2.0,1.4])
    with place((-2.6,0,7.3),turn=.1):life('garden')
    with place((-1.2,0,7.35)):trunk()
    B+=[[-2.6,7.3,1.1,.8],[-1.2,7.35,1,.6]]
    for p in props('heavy','lamp'):B.append(glamp(p['at']))
    rig_line('heavy',P,'c','C');rig_line('heavy',P,'b2','B2');B+=[[-10,3.6,.5,.6],[-5.6,7,.6,.6]]
    tr=motes(21,14,66);tr['load_piano']=[(0,None,quat(0,0,0),None),(.25,None,quat(0,pi/2,0),None),(.5,None,quat(0,pi,0),None),(.75,None,quat(0,3*pi/2,0),None),(1,None,tuple(-c for c in quat(0,0,0)),None)]
    for i,k in enumerate(('tub','clock','stove')):tr['load_'+k]=key(lambda t,i=i:(None,quat(.02*sin(tau*2*t+i),.35*sin(tau*t+i*2),.02*sin(tau*3*t)),None),32)
    k=tr['load_piano'];
    for i in range(1,len(k)):
        if sum(a*b for a,b in zip(k[i-1][2],k[i][2]))<0:k[i]=(k[i][0],None,tuple(-c for c in k[i][2]),None)
    done('checkroom_3','heavy',B,{l['id']:[*l['at'],0] for l in r['loads']},{'live':(40.0,tr)},cords=CORDS,hidden=['cracks'],hole=dict(node='boards',at=[PX,PZ],r=2.2),chestUnder='tub')
