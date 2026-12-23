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
                    v=.42+J(.07)+.10*max(0,1-min(abs(cx-r['cleats'][0]['at'][0])+abs(cz-3.6),abs(cz-.2)*1.2,abs(cx+8)*1.2)/2.2)-.06*smooth(8,11,abs(cx));g=.02;k=.05;P_=[(x+g+k,z+dd-g),(x+w_-g-k,z+dd-g),(x+w_-g,z+dd-g-k),(x+w_-g,z+g+k),(x+w_-g-k,z+g),(x+g+k,z+g),(x+g,z+g+k),(x+g,z+dd-g-k)];slab([(a,J(.006),b) for a,b in P_],v+.03,'paint',.05,.04,pal='pave',warm=pick([(.90,.86,.74),(.86,.84,.78),(.94,.86,.72),(.80,.82,.80)]),skirt=False)
                x+=w_
            z+=dd
        add([(-X,-.06,Z),(X,-.06,Z),(X,-.06,-Z),(-X,-.06,-Z)],'paint',tint('soil',.12),reg='plain',ao=0)
        band((PX,PZ),2.28,2.62,.014,'paint','oak',.4,n=22,reg='stone')
        for i in range(20):                                              # the hole: a shaft with a glow far down
            a,b=tau*i/20,tau*(i+1)/20;p=lambda t,y,q=2.28:(PX+sin(t)*q,y,PZ+cos(t)*q);add([p(b,-2.6,1.9),p(a,-2.6,1.9),p(a,.0),p(b,.0)],'paint',[tint('oak',.05)]*2+[tint('oak',.36)]*2,reg='wood',ao=0);add([(PX,-2.6,PZ),p(a,-2.6,1.9),p(b,-2.6,1.9)],'paint',[tint('brass',.5),tint('oak',.12),tint('oak',.12)],reg='wood',ao=0)
    P=shell('heavy',2.9,fl,stones=.55)
    MOVES['gate_S2']=dict(y=-2.5,hide=True)
    with node('gate_S2',(PX,0,PZ)):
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
        f,hh,sc=LOADS[l['what']];x,z=l['at'];UPY=4.6;PY=8.6;nm='load_'+l['id'];cx,cz=l['cord'];top_=UPY+hh*sc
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
        rock((x,PY-.02,z),(.34,.3,.2),'paint','oak',.4,.03,jit=0,reg='wood');wheel_((x,PY+.02,z),'z',.2);tube([(x,PY+.2,z),(x,11.5,z)],.03,pal='iron',v=.4,n=4)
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
    tr=motes(21,14,66)                                                    # the code turns the loads itself (js/dungeons/checkroom.js)
    done('checkroom_3','heavy',B,{l['id']:[*l['at'],0] for l in r['loads']},{'live':(40.0,tr)},cords=CORDS,hidden=['cracks'],hole=dict(node='gate_S2',at=[PX,PZ],r=2.2))
if want('5'):
    begin(1006);SEEN=[];B=[];r=DATA['longTerm'];X,Z=12,9
    def fl():
        floorboards(24,18,.42,worn=[(0,9,0,7),(-9.5,6.8,9.5,6.8),(-9,4.6,-9,2.8),(-9.5,2.8,9,2.7),(9,.8,9,-1),(9.4,-1.1,-9,-1.1),(-9,-3,-9,-5),(-8,-6,8,-6)],L=(2.0,4.2))
        for w in r['walls']:                                              # brass rails, let into the boards
            for dz in(-.27,.27):z=w['z']+dz;add([(-X,.012,z+.05),(X,.012,z+.05),(X,.012,z-.05),(-X,.012,z-.05)],'paint',tint('brass',.5),reg='plain',ao=.4);add([(-X,.016,z+.018),(X,.016,z+.018),(X,.016,z-.018),(-X,.016,z-.018)],'paint',tint('brass',.82),reg='plain',ao=.3)
            for i in range(24):x=-X+.5+i;add([(x-.09,.009,w['z']+.42),(x+.09,.009,w['z']+.42),(x+.09,.009,w['z']-.42),(x-.09,.009,w['z']-.42)],'paint',tint('oak',.22),reg='wood',ao=.3)
    P=shell('longTerm',1.0,fl)
    WAS=dict(E=(1.44,('sea','supper','night','garden'),('dress','cello')),F=(1.40,('room','stage','snow','train'),('sled','horn')),G=(1.44,('stairs','night','sea','room'),('dress','globe')))
    for w in r['walls']:
        z=w['z'];sg=1 if w['gap']<0 else -1;hh,lv,mu=WAS[w['id']]         # it rolls toward sg. One end stays: a tall cupboard that swallows the shelf
        x0,x1=sorted((w['gap']+-sg*1.3,sg*9.5));L=x1-x0;m=(x0+x1)/2
        with node('wall_'+w['id'],(0,0,z)):
            with place((m,.16,z)):
                k0=len(faces);shelf(L,hh,2,.78,.34,seen=SEEN,lives=lv,must=mu,tophmax=.5,v=.42)
                rect(-L/2,L/2,-.02,.1,.42,'paint','brass',.44)             # the wagon under it
                for i in range(7):q=-L/2+.5+(L-1)*i/6;cut(oval(q,-.04,.13,.13,10),.36,.44,pal='iron',v=.5);cut(oval(q,-.04,.05,.05,7),.44,.46,pal='brass',v=.8)
            for e in(x0,x1):                                              # its two ends: green, with a brass plate
                s=1 if e==x1 else -1;q=[(e+s*.012,.1,z+.42),(e+s*.012,.1,z-.42),(e+s*.012,hh+.2,z-.42),(e+s*.012,hh+.2,z+.42)];add(q if s>0 else q[::-1],'paint',[tint('leaf',.22)]*2+[tint('leaf',.34)]*2,reg='wood')
            e=x0 if sg>0 else x1;bar((e,hh+.16,z),(e,.1,z),.1,.9,pal='brass',v=.5,reg='plain');tube([(e-sg*.07,.6,z+.2),(e-sg*.16,.7,z+.2),(e-sg*.16,1.1,z+.2),(e-sg*.07,1.2,z+.2)],.03,pal='brass',v=.78,n=5)
        with node('ends_'+w['id'],(0,0,z)):
            a,b=sorted((sg*9.32,sg*12));mm=(a+b)/2;h2=2.5
            with place((mm,0,z)):                                         # the cupboard
                W=b-a;add([(-W/2,0,.56),(W/2,0,.56),(W/2,h2,.56),(-W/2,h2,.56)],'paint',[tint('leaf',.18)]*2+[tint('leaf',.30)]*2,reg='wood',along=(0,1,0));add([(-W/2,h2,.6),(W/2,h2,.6),(W/2,h2,-.6),(-W/2,h2,-.6)],'paint',tint('oak',.6),reg='wood');q=[(-sg*W/2,0,.56),(-sg*W/2,0,.46),(-sg*W/2,h2,.46),(-sg*W/2,h2,.56)]
                for u in(-W/2+.09,W/2-.09):bar((u,0,.59),(u,h2,.59),.18,.08,pal='oak',v=.5)
                for y in(.12,h2-.12):bar((-W/2,y,.6),(W/2,y,.6),.08,.22,pal='oak',v=.54)
                cut([(-.55,.75),(.55,.75),(.55,1.75),(0,2.1),(-.55,1.75)],.56,.6,pal='brass',v=.58);L_=w['id'];cut([(-.42,.88),(.42,.88),(.42,1.68),(0,1.95),(-.42,1.68)],.6,.605,pal='leaf',v=.2)
                for k in range({'E':1,'F':2,'G':3}[w['id']]):n_={'E':1,'F':2,'G':3}[w['id']];cx=(k-(n_-1)/2)*.24;cut([(cx-.06,1.02),(cx+.06,1.02),(cx+.06,1.6),(cx-.06,1.6)],.605,.63,pal='brass',v=.8)        # one, two or three brass bars: which shelf it is
                s_=-sg;yb=hh+.75;q=[(s_*W/2,yb,.56),(s_*W/2,yb,-.56),(s_*W/2,h2,-.56),(s_*W/2,h2,.56)];add(q if s_>0 else q[::-1],'paint',tint('leaf',.3),reg='wood');q=[(s_*(W/2-.02),0,.5),(s_*(W/2-.02),0,-.5),(s_*(W/2-.02),yb,-.5),(s_*(W/2-.02),yb,.5)];add(q if s_>0 else q[::-1],'paint',tint('deep',.05),reg='plain',ao=0)
                filler(-W/2+.2,W/2-.2,h2+.004,.1,.6,.5,.6,SEEN)
            wheel_((sg*9.6,2.72,z+.2),'x',.15)
            a,b=sorted((-sg*12,w['gap']-sg*1.36))                         # and on the other side of the gap, a piece that stands still
            with place(((a+b)/2,0,z)):shelf(b-a,hh+.16,2,.8,.5,seen=SEEN,must=('cello',),tophmax=.55,v=.42)
    # the hooks and their ropes: from the post up to a wheel on the cupboard that pulls the shelf in
    for c in r['cleats']:
        w=next(q for q in r['walls'] if q['cleat']==(c.get('same') or c['id']));sg=1 if w['gap']<0 else -1;x,z=c['at'];a,b=hook(c);end=Vector((sg*9.6,2.86,w['z']+.2));B.append([x,z,.5,.5])
        far_=abs(x-end.x)>4;way=[]
        if far_:
            n=3
            for i in range(1,n+1):q=Vector((x+(end.x-x)*(i-.4)/n,3.45,z-.1));way.append(q);tube([q+UP*.2,q+UP*5],.018,pal='iron',v=.42,n=3)
        line(c['id'],way,a,b,end)
    for p in props('longTerm','lamp'):B.append(glamp(p['at']))
    # the last lane: the archive. Drawers and boxes to the ceiling, his desk, and a place for his hat
    for x,L,must in((-8.0,7.4,('ladder','cello','dummy')),(8.0,7.4,('dummy','ladder','cello')),(-3.05,2.0,()),(3.05,2.0,())):
        with place((x,0,-8.66)):shelf(L,3.2,3,.56,.34,seen=SEEN,must=must,tophmax=.7)
        B.append([x,-8.66,L,.6])
    x,z=props('longTerm','desk')[0]['at'];B.append([x,z,3,1.2])
    for sd in(-1,1):rock((x+sd*1.05,0,z),(.8,.86,1.0),'paint','oak',.42,.02,reg='wood',jit=0);[rect(x+sd*1.05-.3,x+sd*1.05+.3,.1+.25*k,.31+.25*k,z+.512,'paint','leaf',.3) or ball((x+sd*1.05,.2+.25*k,z+.54),.03,v=.8,n=5,m=3) for k in range(3)]
    for i in range(4):bar((x-1.5,.9,z-.42+.28*i),(x+1.5,.9,z-.42+.28*i),.27,.09,pal='oak',v=.62+J(.04))
    with place((x-.9,.95,z)):turn([(0,.15,.4),(.04,.16,.65),(.08,.04,.5),(.34,.025,.6)],pal='brass',n=9);turn([(.32,.24,.32),(.35,.25,.6),(.46,.15,.5),(.52,.05,.7)],pal='leaf',n=11);dot((0,.29,0),.05);lamps((0,.5,.6),4.6,1.8);light((0,.4,.6),r=6)
    with place((x+.1,.95,z+.05),turn=.1):rock((0,0,0),(.8,.06,.5),'paint','leaf',.3,.01,jit=0);[add([(0,.09,.24),(sd*.38,.066,.24),(sd*.38,.066,-.24),(0,.09,-.24)][::sd],'paint',tint('cream',.88),reg='plain') for sd in(-1,1)]
    with place((x+1.0,.95,z),turn=-.2):goose()
    with place((x+2.1,0,z-.1)):stool((0,0,0),.6,.3)
    # small things along the front, and the marks on the wall where the shelves have been
    for q,zz,f,t in((-4.6,8.35,lambda:stack(3,back=True),.2),(-6.3,8.3,lambda:trunk(),-.1),(4.4,8.35,lambda:cradle(),.15),(6.4,8.3,lambda:life('garden'),-.12),(8.2,8.35,lambda:stack(4,back=True),.3)):
        with place((q,0,zz),turn=t):f()
        B.append([q,zz,1.0,.7])
    done('checkroom_5','longTerm',B,{'desk':[-4.6,-6.0,3.14],'headPorter':[0,-5.6,0]},{'live':(40.0,motes(23,16,66))})

if want('6'):
    begin(1007);SEEN=[];B=[];r=DATA['hoist'];Rr=12.0;MX,MZ=0,-2.4
    Q=lambda t,q,y=0:Vector((sin(t)*q,y,-cos(t)*q))                      # t = angle clockwise from the north
    top=lambda t:.62+(H-.62)*(1-smooth(1.75,2.72,abs(t)))
    with node('shell'):
        k=48                                                              # floor: boards in rings, brass between them, one big turning track
        rings=[(0,.6)]+[(.6+.572*i,.6+.572*(i+1)) for i in range(20)]
        for a,b in rings:
            n=max(8,round(tau*(a+b)/2/2.4));o=rng.random()
            for i in range(n):
                t0,t1=tau*(i+o)/n,tau*(i+1+o)/n;m=max(1,math.ceil((t1-t0)/.2));v=.50+J(.07);g=.012/max(b,.5);c=np.array(rng.choice([(1,1,1),(1,.95,.9),(.94,.94,1)]))
                for j in range(m):p0,p1=t0+g+(t1-t0-2*g)*j/m,t0+g+(t1-t0-2*g)*(j+1)/m;q=[Q(p0,b-.012),Q(p1,b-.012),Q(p1,a+.012),Q(p0,a+.012)];N=(q[1]-q[0]).cross(q[2]-q[0]);q=q if N.y>0 else q[::-1];add(q if a>0 else q[:4],'paint',tint('oak',v)*c,reg='wood',along=Vector((cos(t0),0,sin(t0))),ao=.35)
        disc((0,0),12.0,-.03,'paint','soil',.1,n=30,reg='plain')
        for a0,a1,p_,v_ in((10.15,11.0,'leaf',.30),(10.05,10.15,'brass',.66),(11.0,11.1,'brass',.66),(3.0,3.08,'brass',.62)):band((0,0),a0,a1,.010,'paint',p_,v_,n=56,reg='cloth' if p_=='leaf' else 'plain')
        for i in range(24):                                               # numbers all around, for things that were never picked up
            a=tau*(i+.5)/24;c=(sin(a)*10.58,cos(a)*10.58);flat(oval(0,0,.30,.22,10),.016,'paint','brass',.7,c=c,t=-a);flat(oval(0,0,.24,.17,10),.020,'paint','leaf',.2,c=c,t=-a);[flat([(-.13+.09*k,-.09),(-.09+.09*k,-.09),(-.09+.09*k,.09),(-.13+.09*k,.09)],.024,'paint','brass',.85,c=c,t=-a) for k in range(1+i%3)]
        for i in range(8):                                                # worn ways to the desk
            a=tau*i/8+.2;add([(sin(a-.02)*9.9,.006,cos(a-.02)*9.9),(sin(a+.02)*9.9,.006,cos(a+.02)*9.9),(sin(a+.05)*3.2,.006,cos(a+.05)*3.2),(sin(a-.05)*3.2,.006,cos(a-.05)*3.2)],'paint',[tint('oak',.50)]*2+[tint('oak',.72)]*2,reg='wood',ao=.3)
        for q0,q1,v in((6.42,6.78,.42),(6.50,6.54,.8),(6.66,6.70,.8)):band((MX,MZ),q0,q1,.014+.002*(v>.5),'paint','brass' if v>.5 else 'oak',v if v>.5 else .26,n=44,reg='plain')
        for i in range(48):a=tau*i/48;c=(MX+sin(a)*6.6,MZ+cos(a)*6.6);d=Vector((cos(a),0,-sin(a)))*.05;e=Vector((sin(a),0,cos(a)))*.24;p=Vector((c[0],.013,c[1]));add([p-d+e,p+d+e,p+d-e,p-d-e] if ((p+d+e)-(p-d+e)).cross((p+d-e)-(p-d+e)).y>0 else [p-d-e,p+d-e,p+d+e,p-d+e],'paint',tint('oak',.18),reg='plain',ao=.3)
        n=36                                                              # the round wall
        for i in range(n):
            t0,t1=-pi+tau*i/n,-pi+tau*(i+1)/n;tm=(t0+t1)/2
            if abs(abs(tm)-pi)<.16:continue                               # the way in, at the bottom
            hh=top(tm);o=Q(t0,Rr);w=Wall(tuple(o),(Q(t1,Rr)-o).length,hh,math.degrees(-tm),top=lambda u,hh=hh:hh-.1)
            if hh>1.0:w.back(v=.62);boards(w,0,w.w,0,min(1.25,hh-.3),step=.35,mat='paint',pal='leaf',v=.25,cap=hh>1.7);w.hole(0,w.w,0,1.36);w.blocks(cell=(.56,.42),v=.6,deep=.08,wide=(1,3),tall=(1,1),cut=False,keep=lambda u,v:.4)
            out=Vector((sin(tm),0,-cos(tm)));c=Q(tm,Rr)+out*.36;rock((c.x,hh-.34,c.z),(w.w*1.05,.36,.84),v=.64+J(.09),bevel=.07,jit=.02,rot=(0,-tm,0));e0,e1=Q(t0,Rr+.72),Q(t1,Rr+.72);q=[Vector((e0.x,-.5,e0.z)),Vector((e1.x,-.5,e1.z)),Vector((e1.x,hh-.3,e1.z)),Vector((e0.x,hh-.3,e0.z))];N=(q[1]-q[0]).cross(q[2]-q[0]);ok=N.dot(out)>0;add(q if ok else q[::-1],'stone',[tint('stone',.08)]*2+[tint('stone',.3)]*2 if ok else [tint('stone',.3)]*2+[tint('stone',.08)]*2,reg='stone')
        for i in range(3):z0,z1=12+.8*i,12+.8*(i+1);k0,k1=i/3,(i+1)/3;c=lambda k:blend(tint('oak',.5),(.05,.08,.18),k);add([(-1.6,.0,z1),(1.6,.0,z1),(1.6,.0,z0),(-1.6,.0,z0)],'paint',[c(k1)]*2+[c(k0)]*2,reg='wood',ao=.3)
    gate(r['gates'][0],pi,south=True)
    # all around: shelves, and walls made of nothing but suitcases
    slots=[-1.70+.243*i for i in range(15)]
    for i,t in enumerate(slots):
        c=Q(t,11.52)
        with place((c.x,0,c.z),turn=-t):
            if i%2==0:shelf(2.62,3.15,3,.56,.34,seen=SEEN,must=(('cello',),('ladder',),('dummy',))[i//2%3],tophmax=.7)
            else:
                y=0;row=0
                while y<2.7:
                    hh=rng.uniform(.40,.50);x=-1.25+(row%2)*.2
                    while x<1.0:
                        w_=min(rng.uniform(.5,.78),1.27-x);p,v=pick(LEATHER)
                        with place((x+w_/2,y,J(.04))):FINE[0]=.6;case(w_*.97,hh*.98,.42,p,v,straps=rng.random()<.7);FINE[0]=1.0
                        if rng.random()<.2:tag((x+w_/2,y+hh*.6,.27),1.4)
                        x+=w_
                    y+=hh;row+=1
                if i in(1,7,13):
                    with place((0,y,.0)):life(('sea','night','stage')[(i-1)//6])
                else:filler(-1.1,1.1,y,0,.6,.7,.6,SEEN,fine=.8)
        B.append([round(c.x,2),round(c.z,2),2.2*abs(cos(t))+.7,2.2*abs(sin(t))+.7])
    for p in props('hoist','lamp'):B.append(glamp(p['at'],2.4,1.1))
    # Mr. Latch's desk, on a tower of a hundred years of luggage
    B.append([MX,MZ,3.3,3.3]);y=0
    for row in range(5):
        hh=.5;n=4-(row>3)
        for sd,(dx,dz,tn) in enumerate(((0,1,0),(1,0,pi/2),(-1,0,-pi/2),(0,-1,pi))):
            if sd==3 and row<4:continue
            for i in range(n):
                p,v=pick(LEATHER);w_=2.9/n;off=1.22-.03*row+J(.04);u=-1.45+w_*(i+.5)+(row%2)*.06
                if row in(1,2) and sd==0 and i in(1,2):continue                # room for one big drawer
                with place((MX+(u if dz else dx*off),y,MZ+(dz*off if dz else -u*dx)),turn=tn+J(.03)):
                    if rng.random()<.8:FINE[0]=.7;case(w_*.98,hh*.985,.6,p,v,straps=rng.random()<.7);FINE[0]=1.0
                    else:trunk(w_*.96,hh*.8,.55,p,v,lid=False);
                    if rng.random()<.35:tag((J(.15),hh*.6,.36),1.7)
        y+=hh
    rock((MX,0,MZ),(2.0,2.5,2.0),'paint','oak',.12,.02,reg='wood',jit=0)
    with node('drawer',(MX,.52,MZ+1.3)):                                    # the drawer with your name on it
        rock((MX,.52,MZ+.75),(1.42,.96,1.2),'paint','oak',.5,.03,reg='wood',jit=0,along=(1,0,0))
        with place((MX,.52,MZ+1.36)):rect(-.62,.62,.09,.87,.01,'paint','leaf',.3);tube([(-.2,.3,.03),(-.14,.22,.12),(.14,.22,.12),(.2,.3,.03)],.035,pal='brass',v=.72,n=5);rect(-.4,.4,.52,.76,.03,'paint','brass',.66);rect(-.35,.35,.555,.725,.04,'paint','cream',.9);[rect(-.28+.16*i,-.18+.16*i,.63,.655,.045,'paint','deep',.2) for i in range(4)];tag((.45,.5,.05),1.8)
    MOVES['drawer']=dict(z=.75)
    T=2.5
    for i in range(6):bar((MX-1.72,T+.04,MZ-1.4+.56*i),(MX+1.72,T+.04,MZ-1.4+.56*i),.55,.1,pal='oak',v=.56+J(.05))
    for sd in(-1,1):tube([(MX+sd*1.62,T+.08,MZ+1.5),(MX+sd*1.62,T+.62,MZ+1.5),(MX+sd*1.62,T+.62,MZ-1.5),(MX+sd*1.62,T+.08,MZ-1.5)],.035,pal='brass',v=.66,n=5)
    with place((MX,T+.09,MZ+.75)):                                          # the desk itself, facing the camera
        for sd in(-1,1):rock((sd*.85,0,0),(.55,.72,.7),'paint','oak',.44,.02,reg='wood',jit=0);rect(sd*.85-.2,sd*.85+.2,.1,.6,.36,'paint','leaf',.3)
        for i in range(3):bar((-1.2,.76,-.24+.25*i),(1.2,.76,-.24+.25*i),.245,.08,pal='oak',v=.64+J(.04))
        turn([(.8,.12,.4),(.83,.13,.62),(.86,.09,.55),(.92,.08,.8),(.95,.02,.9)],n=11,at=(.35,0,.1))
        with place((-.8,.8,-.02)):turn([(0,.14,.4),(.04,.15,.65),(.08,.04,.5),(.36,.025,.6)],pal='brass',n=9);turn([(.34,.25,.32),(.37,.26,.6),(.48,.16,.5),(.54,.05,.7)],pal='leaf',n=11);dot((0,.31,0),.06);lamps((0,.4,.9),6.0,1.8);light((0,.3,.8),r=8)
        for i in range(3):turn([(.8+.03*i,.07,.6),(.828+.03*i,.07,.76)],pal='cream',n=8,at=(.75,0,.1),reg='plain')
        with place((0,.8,.05)):rock((0,0,0),(.62,.05,.4),'paint','leaf',.3,.01,jit=0);add([(-.28,.056,.18),(.28,.056,.18),(.28,.056,-.18),(-.28,.056,-.18)],'paint',tint('cream',.92),reg='plain')
    with place((MX+1.2,T+.09,MZ-.55),turn=-.5):                             # the barrel organ. The same eight bars
        rock((0,.2,0),(.72,.62,.5),'paint','oak',.5,.03,reg='wood',jit=0);[bar((x,0,z),(x,.22,z),.05,pal='brass',v=.6,ends=False) for x in(-.28,.28) for z in(-.18,.18)];[cut([(-.28+.08*i,.36),(-.22+.08*i,.36),(-.22+.08*i,.52+.05*i*(i<4)+.05*(7-i)*(i>=4)),(-.28+.08*i,.52+.05*i*(i<4)+.05*(7-i)*(i>=4))],.25,.29,pal='brass',v=.72) for i in range(8)]
        pv=world((.38,.5,0))
        with node('organ',tuple(pv)):tube([(.36,.5,0),(.46,.5,0),(.46,.68,.04),(.56,.68,.04)],.025,pal='brass',v=.75,n=5);ball((.6,.68,.04),.045,pal='wood',v=.62,n=6,m=4)
    with place((MX-1.15,T+.09,MZ-.7)):stack(2,back=True);tag((.2,.4,.26),1.4)
    for i in range(9):y=.18+.29*i;bar((MX+1.52+.0,y,MZ+1.62),(MX+1.96,y,MZ+1.62),.05,pal='oak',v=.62)      # his ladder
    for x in(1.50,1.98):bar((MX+x,0,MZ+1.62),(MX+x,T+.75,MZ+1.62),.07,pal='oak',v=.55)
    lamps((0,5.5,4),11,.55);lamps((-7,3.5,3),7,.5);lamps((7,3.5,3),7,.5)
    # every rope in the building comes together above his desk
    ends=[Q(t,11.3,3.6) for t in(-1.55,-1.05,-.55,-.05,.45,.95,1.5)]
    for e in ends:wheel_(e,'z',.13)
    hub=Vector((MX,6.35,MZ))
    with node('web_tight'):
        for e in ends:rope([e,hub+(e-hub).normalized()*.55],.05,.7)
        for sd in(-1,1):rope([hub+Vector((sd*.3,-.1,.2)),Vector((MX+sd*.34,T+1.35,MZ+.32))],.04,.7,4)
    with node('web_slack'):
        for e in ends:rope([e,e+Vector((0,-1.2,0)),e+Vector((.05,-3.2,.1)),e+Vector((.4,-3.54,.5)),e+Vector((.7,-3.54,.3))],.05,.5)
        rope([(MX+cos(i*.8)*(.5+.02*i),T+.14+.012*i,MZ+.05+sin(i*.8)*(.42+.02*i)) for i in range(26)],.05,.56,4)
    # the crane: turned by the code around its own middle
    with node('crane',(MX,0,MZ)):
        tube([(MX,6.7,MZ),(MX,13,MZ)],.2,pal='iron',v=.5,n=8);turn([(6.1,.12,.4),(6.25,.42,.6),(6.5,.5,.5),(6.62,.92,.62),(6.82,.95,.8),(6.9,.5,.6),(7.7,.42,.5),(7.8,.6,.75),(7.95,.3,.6)],pal='brass',n=16,at=(MX,0,MZ),caps=(True,True))
        for i in range(18):a=tau*i/18;c=Vector((MX+sin(a)*1.0,6.62,MZ+cos(a)*1.0));rock(tuple(c),(.17,.2,.2),'paint','brass',.6,.02,rot=(0,a,0),reg='plain',jit=0)
        for i in range(4):
            a=i*pi/2;d=Vector((sin(a),0,cos(a)));s=Vector((cos(a),0,-sin(a)));O=Vector((MX,0,MZ))
            for sd in(-1,1):bar(O+d*.5+s*sd*.26+UP*7.5,O+d*7.0+s*sd*.12+UP*7.5,.12,.16,pal='oak',v=.6)
            bar(O+d*.4+UP*8.15,O+d*7.0+UP*7.56,.1,.12,pal='oak',v=.54);u=1.1
            while u<6.4:q0,q1=u,u+.75;w0,w1=.26-.14*(q0/7),.26-.14*(q1/7);bar(O+d*q0+s*w0+UP*7.5,O+d*q1-s*w1+UP*7.5,.06,pal='oak',v=.5,ends=False);bar(O+d*q0+UP*(8.12-.09*q0),O+d*q1+UP*7.5,.05,pal='iron',v=.5,ends=False,reg='plain');u+=.75
            wheel_(O+d*6.6+UP*7.42,'x' if i%2==0 else 'z',.24);p=O+d*3.6;lantern((p.x,6.75,p.z),.95,lamp=1.2,r=5.0);tube([(p.x,7.25,p.z),(p.x,7.45,p.z)],.02,v=.5,n=3);p=O+d*7.05+UP*7.5;ball(p,.13,v=.75,n=7,m=4)
    # what hangs from it. Built standing on the floor: the code lifts them (js/dungeons/checkBosses.js)
    HID=['web_slack']
    for l in r['loads']:
        f,hh,sc=LOADS[l['what']];x,z=l['at'];sc*=1.12;nm='load_'+l['id'];HID.append(nm);k=.45 if l['what']=='grandfatherClock' else 1
        with node(nm,(x,0,z)):
            with place((x,0,z),scale=sc):
                f()
                for q in(-.55,.55):rope([(q*k,hh*.96,0),(q*k*.4,hh+.3,0),(0,hh+.55,0)],.034,.8,4,'paint','cream')
                if l['what']!='bathtub':[tube([(q*k-.02,.02,.42),(q*k,hh*.98,.42 if l['what']!='piano' else .2)],.026,pal='cream',v=.76,n=4) for q in(-.55,.55)]
                tag((.3,hh*.62,.5),2.6,l=.3);tag((-.35,hh*.5,.5),2.2,l=.2)
    tr=motes(20,18,66);tr['organ']=[(i/24,None,quat(tau*4*i/24-(tau if (tau*4*i/24)%(2*tau)>=tau else 0),0,0),None) for i in range(25)]
    k=tr['organ']
    for i in range(1,len(k)):
        if sum(a*b for a,b in zip(k[i-1][2],k[i][2]))<0:k[i]=(k[i][0],None,tuple(-c for c in k[i][2]),None)
    done('checkroom_6','hoist',B,{'latch':[MX,T+.1,MZ+.12,0],'tibby':[2.6,9.6,3.0],'trunk':[0,3.4,3.14]},{'live':(8.0,{**{a:[(q[0],q[1],q[2],tuple(c*.4 for c in q[3])) for q in b] for a,b in tr.items() if a!='organ'},'organ':tr['organ']})},hidden=HID,walkRound=11.95)
def smallcage(s=1.0,pal='brass',v=.6,bird=False,op=1.9):
    """One of a hundred, and its door is open."""
    w,h=.17*s,.34*s;rock((0,0,0),(w*2.12,.055*s,w*2.12),'paint',pal,v-.06,.0,jit=0,reg='plain',sides='sew');b=.0125
    for i in range(12):
        a,q=divmod(i,3);u=-w+w*2*(q+.5)/3
        if a==0 and q==1:continue
        P={0:(u,w),1:(w,-u),2:(-u,-w),3:(-w,u)}[a];x,z=P;add([(x-b,.03,z),(x+b,.03,z),(x*.96+b,h,z*.96),(x*.96-b,h,z*.96)] if a%2==0 else [(x,.03,z-b),(x,.03,z+b),(x*.96,h,z*.96+b),(x*.96,h,z*.96-b)],'paint',[tint(pal,v-.1)]*2+[tint(pal,v+.12)]*2,reg='plain',ao=.4)
    c=[(-w,h,w),(w,h,w),(w,h,-w),(-w,h,-w)];t=(0,h+.13*s,0)
    add([(-w*.92,.06*s,w*.92),(w*.92,.06*s,w*.92),(w*.92,.06*s,-w*.92),(-w*.92,.06*s,-w*.92)],'paint',tint('cream',.60+J(.06)),reg='cloth',ao=.3)      # straw
    for i in range(4):                                                    # the top is bars, too, so one looks right in from above
        a_,b_=Vector(c[i]),Vector(c[(i+1)%4]);d_=(b_-a_).normalized()*b*1.3;o_=Vector((0,1,0))*b*2.4;add([a_-o_,b_-o_,b_+o_*.6,a_+o_*.6],'paint',tint(pal,v+.16),reg='plain',ao=.3);T_=Vector(t)
        for p_ in(a_,a_.lerp(b_,.5)):s_=(T_-p_).cross(UP).normalized()*b*1.2;q=[p_-s_,p_+s_,T_+s_*.6,T_-s_*.6];q=q if (q[1]-q[0]).cross(q[2]-q[0]).y>0 else q[::-1];add(q,'paint',[tint(pal,v+.12)]*2+[tint(pal,v+.26)]*2,reg='plain',ao=.3)
    ball((0,h+.15*s,0),.025*s,pal=pal,v=.8,n=4,m=2);q=Vector((cos(op),0,sin(op)));a=Vector((-w*.6,0,w));e=a+q*w*1.2      # the little door
    for y in(.07,.17,.27):y*=s/1.0;add([a+UP*(y-.008),e+UP*(y-.008),e+UP*(y+.008),a+UP*(y+.008)],'paint',tint(pal,v+.12),reg='plain',ao=.3)
    for u in(0,.5,1):p=a.lerp(e,u);add([p+UP*.05-q*b,p+UP*.05+q*b,p+UP*.3*s+q*b,p+UP*.3*s-q*b],'paint',tint(pal,v+.12),reg='plain',ao=.3)
    if bird:c_=pick([('brass',.78),('sea',.62),('mint',.72),('cream',.92),('leaf',.6)]);y=h+.17*s;ball((0,y+.05,0),(.05,.05,.075),pal=c_[0],v=c_[1],n=7,m=4);ball((0,y+.105,.05),.034,pal=c_[0],v=c_[1]+.08,n=6,m=4);add([(-.012,y+.105,.08),(.012,y+.105,.08),(0,y+.1,.115)],'paint',tint('brass',.7),reg='plain')
def bowl(at,s=1):
    x,y,z=at;turn([(0,.045*s,.6),(.045*s,.075*s,.86),(.035*s,.06*s,.7)],pal='cream',n=7,at=at,caps=(False,False));disc((x,z),.062*s,y+.036*s,'lit','deep',.66,n=7,reg='plain')
if want('4'):
    begin(1008);SEEN=[];B=[];r=DATA['animals'];X,Z=9,7
    P=shell('animals',2.0,lambda:floorboards(18,14,.5,worn=[(-9,0,-4,0),(-4,0,0,-3),(0,-3,0,-7),(-4,7,-4,0),(2,-1,6.8,1),(-1,-4.6,6,-4.6)]),v=.64,stones=.45)
    N=0
    def rack(at,L,tn):
        """Three steps of cages, like a small theater, a bowl of fresh water in front of each."""
        global N
        with place((at[0],0,at[1]),turn=tn):
            for k in range(3):
                y=.12+.62*k;z=.44-.44*k;bar((-L/2,y-.03,z),(L/2,y-.03,z),.46,.07,pal='oak',v=.56);rect(-L/2,L/2,max(0,y-.62),y-.06,z+.2,'paint','leaf',.24,reg='slat');n=round(L/.54)
                for i in range(n):
                    x=-L/2+L*(i+.5)/n
                    with place((x+J(.03),y+.005,z-.04),turn=J(.12)):smallcage(rng.uniform(1.0,1.2),*pick([('brass',.62),('brass',.5),('iron',.6),('mint',.6),('leaf',.45)]),bird=rng.random()<.12,op=1.9+J(.35))
                    bowl((x+.13,y+.006,z+.16),1.0);N+=1
                    if rng.random()<.3:tag((x-.1,y-.02,z+.24),1.0)
            for sd in(-1,1):bar((sd*L/2,0,.6),(sd*L/2,1.9,-.62),.09,.1,pal='oak',v=.5)
    for p in props('animals','cages'):w,d=p['size'];rack(p['at'],max(w,d),0 if w>d else -pi/2);B.append(blk(p))
    for i in range(6):                                                    # and the bigger ones stand on the floor
        with place(((-7.9,-7.2,-8.3,8.2,7.4,-1.3)[i],0,(-4.6,-5.4,-5.6,-4.3,6.2,6.3)[i]),turn=J(.5)):smallcage(1.7+.3*(i%2),'brass',.56,bird=i in(1,4),op=2.1);bowl((.3,.0,.5),1.5)
    B+=[[-7.8,-5.2,1.4,1.4],[8.2,-4.3,.7,.7],[7.4,6.2,.7,.7],[-1.3,6.3,.7,.7]]
    x,z=props('animals','stove')[0]['at']
    with place((x,0,z)):
        stove_(True);turn([(.92,.17,.3),(1.0,.22,.55),(1.16,.2,.66),(1.26,.09,.8),(1.31,.04,.9)],pal='mint',n=11,at=(-.26,0,.02));tube([(-.06,1.06,.02),(.08,1.12,.02),(.14,1.24,.02)],.03,pal='mint',v=.7,n=5);tube([(-.46,1.16,.02),(-.4,1.42,.02),(-.12,1.42,.02),(-.06,1.16,.02)],.02,pal='brass',v=.7,n=4);tube([(.3,.9,-.2),(.3,2.6,-.2),(.3,3.4,-.5)],.11,pal='iron',v=.46,n=7);turn([(.92,.16,.3),(1.06,.2,.5),(1.1,.19,.7),(1.08,.15,.3)],pal='iron',n=10,at=(.24,0,.1));disc((.24,.1),.15,1.07,'paint','reef',.62,n=8,reg='plain')       # there's soup
    B.append([x,z,1.4,1.0]);light((x,.6,z+.8),r=5)
    flat(oval(0,0,1.5,.8,18),.012,'paint','leaf',.34,c=(x,z+1.35));flat(oval(0,0,1.3,.64,18),.018,'paint','brass',.48,c=(x,z+1.35));flat(oval(0,0,1.0,.46,16),.024,'paint','leaf',.44,c=(x,z+1.35))
    p=props('animals','bench')[0];x,z=p['at'];B.append(blk(p))
    for i in range(3):bar((x-1.25,.44,z-.28+.22*i),(x+1.25,.44,z-.28+.22*i),.2,.07,pal='oak',v=.6+J(.05))
    for i in range(2):bar((x-1.25,.74+.2*i,z-.42),(x+1.25,.74+.2*i,z-.42),.05,.16,pal='oak',v=.62)
    for q in(-1.1,1.1):bar((x+q,.42,z-.4),(x+q,1.0,z-.44),.07,pal='oak',v=.5);rock((x+q,0,z-.06),(.1,.4,.56),'paint','oak',.46,.02,reg='wood',jit=0)
    soft((x-.6,.48,z-.05),(.9,.13,.5),'paint','mint',.62)
    with place((x+.7,.48,z-.05),turn=-.2):bear()
    # Tibby's corner: a suitcase for a bed, drawings, one hook without a hat, and how tall she was every year
    with place((-7.4,0,4.3),turn=1.25):
        f,L_=lined(1.5,.85,.24,'leaf',.32,'cream',.62,lid=.62);soft((0,f,0),(1.36,.16,.7),'paint','sea',.5);soft((-.48,f+.13,0),(.34,.12,.5),'paint','cream',.92);soft((.2,f+.12,.0),(.9,.12,.72),'paint','brass',.6)
        with place((-.2,f+.22,.1),turn=.4,scale=.7):goose()
    B.append([-7.4,4.3,1.3,1.7]);w=Wall((-X,0,Z),14,3.0,90)
    for i,(u,v,k) in enumerate(((2.0,1.55,0),(2.55,1.75,1),(3.1,1.5,2),(3.6,1.8,3))):
        pic=[[([(-.35,-.1),(.35,-.1),(.35,-.03),(-.35,-.03)],'sea',.5),([(-.05,0),(.05,0),(.04,.3),(-.04,.3)],'cream',.6)],[([(cos(tau*q/8)*.2,.05+sin(tau*q/8)*.2) for q in range(8)],'brass',.7)],[([(-.25,-.3),(-.1,-.3),(-.1,.0),(-.25,.0)],'leaf',.5),([(.05,-.3),(.3,-.3),(.3,.25),(.05,.25)],'plum',.5)],[([(cos(tau*q/8)*.28,-.05+sin(tau*q/8)*.16) for q in range(8)],'leaf',.5),([(.2,-.05),(.4,.0),(.4,.12),(.22,.1)],'leaf',.6)]][k];note(w,u,v,(.42,.36),'cream',.92,J(.12),.1,pic)
    bar(w.at(4.6,.0,.1),w.at(4.6,2.0,.1),.16,.05,pal='oak',v=.62)
    for i in range(13):y=1.02+J(.012);add([w.at(4.53,y,.135),w.at(4.53+.05+.05*rng.random(),y,.135),w.at(4.6,y+.012,.135),w.at(4.53,y+.012,.135)],'paint',tint('soil',.1),reg='plain')      # a hundred marks, all at the same height
    for sd,(u,has) in enumerate(((5.1,False),(5.5,True))):ball(w.at(u,1.35,.14),.04,pal='brass',v=.75,n=6,m=3)
    q=w.at(5.5,1.33,.2);loft([[((q.x+cos(tau*i/7)*r_*.5,q.y-y,q.z+sin(tau*i/7)*r_),tint('brass',.6-.2*y+.08*(i%2))) for i in range(7)] for y,r_ in((0,.05),(.12,.15),(.55,.24))],'paint','cloth')
    turn([(0,.17,.4),(.05,.19,.6),(.3,.17,.62),(.33,.19,.76)],pal='sea',n=10,at=(1.3,0,-2.1));tube([(1.48,.1,-2.1),(1.72,.34,-2.02),(1.78,.36,-2.0)],.028,pal='sea',v=.66,n=5);tube([(1.14,.1,-2.1),(1.02,.3,-2.1),(1.2,.42,-2.1),(1.32,.32,-2.1)],.022,pal='sea',v=.6,n=4)       # the watering can
    # the tortoise, in the middle of the way
    x,z=props('animals','tortoise')[0]['at'];B.append([x,z,1.2,1.3])
    with node('egg',(x-.05,0,z-.1)):ball((x-.05,.2,z-.1),(.17,.22,.17),pal='mint',v=.78,n=11,m=8);[ball((x-.05+sin(a)*.15,.2+h_,z-.1+cos(a)*.15),(.035,.035,.02),pal='brass',v=.8,n=5,m=3) for a,h_ in((.2,.05),(1.0,-.06),(-.7,.0),(.0,-.12),(-.2,.13))]
    with node('tortoise',(x,0,z)):
        with place((x,0,z),turn=-.45):
            def sh(a,b):return Vector((sin(a)*cos(b)*.62,.16+max(0,sin(b))*.62,cos(a)*cos(b)*.74))
            turn([(.08,.55,.24),(.14,.68,.42),(.2,.66,.5)],pal='wood',n=14,squash=1.18);n=14
            ball((0,.2,0),(.6,.55,.71),pal='leaf',v=.3,n=14,m=8)
            C=[(0,1.35,.24)]+[(tau*i/6+.0,.72,.25) for i in range(6)]+[(tau*i/10,.26,.17) for i in range(10)]          # plates, each with a pale ring
            for i,(a,b,rr) in enumerate(C):
                c=sh(a,b);N_=Vector((c.x/.38,(c.y-.16)/.38,c.z/.55)).normalized();s=N_.cross(UP);s=(s.normalized() if s.length>.1 else Vector((1,0,0)));u=s.cross(N_);m=6
                for r_,d_,p_,v_ in((1,.0,'brass',.5),(.74,.03,'leaf',.42),(.4,.05,'leaf',.54)):K=[c+N_*(.012+d_)+(s*cos(tau*j/m+.5)+u*sin(tau*j/m+.5))*rr*r_ for j in range(m)];o=c+N_*(.03+d_);[add([K[j],K[(j+1)%m],o] if (K[(j+1)%m]-K[j]).cross(o-K[j]).dot(N_)>0 else [K[(j+1)%m],K[j],o],'paint',tint(p_,v_+.10*N_.y),reg='plain',ao=.5) for j in range(m)]
            for sx,sz in((-1,1),(1,1),(-1,-1),(1,-1)):ball((sx*.52,.12,sz*.46),(.15,.13,.19),pal='mint',v=.44,n=8,m=5);[ball((sx*.55+.07*(q-1),.045,sz*.46+.17),.028,pal='cream',v=.8,n=4,m=2) for q in range(3)]
            tube([(0,.16,-.72,.06),(.03,.1,-.86,.03),(.06,.07,-.95,.01)],.05,pal='mint',v=.44,n=5);tag((.3,.3,.66),1.8,l=.08)
            pv=world((0,.3,.6))
            with node('tortoise_head',tuple(pv)):
                tube([(0,.24,.55,.12),(0,.33,.74,.105),(0,.42,.86,.1)],.1,pal='mint',v=.48,n=8);ball((0,.47,.95),(.14,.125,.17),pal='mint',v=.55,n=11,m=7)
                for sd in(-1,1):ball((sd*.095,.51,1.0),.04,pal='cream',v=.95,n=7,m=4);ball((sd*.105,.51,1.03),.022,pal='iron',v=.05,n=5,m=3);tube([(sd*.05,.565,1.03),(sd*.1,.565,1.02),(sd*.14,.53,.98)],.02,pal='mint',v=.36,n=4)
                tube([(-.08,.42,1.07),(0,.40,1.12),(.08,.42,1.07)],.01,pal='leaf',v=.12,n=3)
                turn([(.58,.1,.4),(.6,.11,.6),(.61,.07,.4),(.7,.07,.5),(.71,.06,.6)],pal='iron',n=8,at=(0,0,.9))                      # his hat. Somebody left it
    MOVES['tortoise']=dict(y=.34)
    with place((x+.25,0,z+1.25)):bowl((0,0,0),2.4);[card((J(.12),.1,.35+J(.08)),.3,'leaf',.72) for _ in range(4)]
    for p in props('animals','lamp'):B.append(glamp(p['at']))
    rig_line('animals',P,'c2','C2');B.append([-7.6,-3,.6,.6])
    for i in range(16):x,z=rng.choice([(rng.uniform(-8.6,8.6),-6.6),(8.6,rng.uniform(-6,6)),(-8.6,rng.uniform(2,6.4)),(rng.uniform(-8,8),6.6)]);grass((x,0,z),.34,2)
    for x,z,f,t in((4.2,6.3,lambda:stack(3,back=True),.2),(5.4,6.3,lambda:life('garden'),-.1),(2.6,6.35,lambda:cradle(),.1)):
        with place((x,0,z),turn=t):f()
        B.append([x,z,1.0,.7])
    print('   cages',N+6);x,z=3.6,.4
    done('checkroom_4','animals',B,{'tibby':[2,-1,.2],'tortoise':[2.9,2.1,2.7],'bench':[-4.6,4.6,3.14],'stove':[-2,4.4,3.14]},{'live':(40.0,{**motes(17,12,48),'tortoise_head':key(lambda t:(None,quat(.10*sin(tau*2*t)-.05,.42*sin(tau*t)+.1*sin(tau*3*t),0),(0,.02*sin(tau*2*t),.05*sin(tau*t))),40)})},hidden=['egg'])
if want('under_t'):
    begin(1009);B=[];r=DATA['underT'];X,Z=3,8
    P=shell('underT',6.6,lambda:floorboards(6,16,.44,worn=[(0,8,0,-8),(-1,-1,0,-1)],L=(1.4,2.8)),stones=.5)
    PALD=[('oak',.42),('oak',.5),('wood',.4),('leaf',.30),('oak',.58),('leaf',.24)];HD=3.0;rows=7;hh=(HD-.12)/rows;TT=props('underT','drawerT')[0]['at'];rowT=2;ncol=20
    def pict(k,o,ax,n,s):
        """A small brass picture over a row: what's in these drawers."""
        S=[[oval(0,0,.5,.36,8),[(.4,.0),(.8,.3),(.7,.35),(.35,.15)]],[[(-.45,.5),(.45,.5),(.4,-.1),(.22,-.6),(.08,-.1),(-.08,-.1),(-.22,-.6),(-.4,-.1)]],[[(-.7,.3),(.7,.3),(.7,.12),(-.7,.12)],[(-.6,.12),(-.45,.12),(-.45,-.6),(-.6,-.6)],[(.45,.12),(.6,.12),(.6,-.6),(.45,-.6)]],[[(-.7,.4),(.7,.4),(.7,-.4),(-.7,-.4)]],[oval(0,.1,.45,.45,8),[(-.1,-.3),(.1,-.3),(.1,-.75),(-.1,-.75)]],[[(-.6,-.5),(.6,-.5),(0,.6)]],[[(-.1,.7),(.1,.7),(.1,-.7),(-.1,-.7)],[(-.5,.25),(.5,.25),(.5,.05),(-.5,.05)]]][k%7]
        for P_ in S:
            for t in tessellate_polygon([[Vector((a,b,0)) for a,b in P_]]):q=[o+ax*P_[i][0]*s+UP*P_[i][1]*s+n*.012 for i in t];add(q if (q[1]-q[0]).cross(q[2]-q[0]).dot(n)>0 else q[::-1],'paint',tint('brass',.82),reg='plain',ao=.3)
    for sd in(-1,1):
        n=Vector((-sd,0,0));ax=Vector((0,0,sd)) if sd<0 else Vector((0,0,1));ax=n.cross(UP)*-1;x0=sd*2.05;B.append([sd*2.5,0,.9,14])
        for z in(-7,7):bar((sd*2.5,0,z),(sd*2.5,HD+.1,z),.96,.1,pal='oak',v=.4,upv=(0,0,1));
        add([(sd*2.05,HD,7),(sd*2.95,HD,7),(sd*2.95,HD,-7),(sd*2.05,HD,-7)][::1 if sd>0 else -1],'paint',tint('oak',.6),reg='wood');q=[(sd*2.98,0,7.05),(sd*2.04,0,7.05),(sd*2.04,HD,7.05),(sd*2.98,HD,7.05)];add(q if sd<0 else q[::-1],'paint',[tint('oak',.3)]*2+[tint('oak',.46)]*2,reg='wood')
        add([(x0,0,-7*sd*-1),(x0,0,7*sd*-1),(x0,HD,7*sd*-1),(x0,HD,-7*sd*-1)],'paint',tint('oak',.1),reg='wood')
        for r_ in range(rows):
            for c in range(ncol):
                z=-7+14*(c+.5)/ncol
                if sd<0 and r_ in(rowT,) and abs(z-TT[1])<.36:continue
                w_=14/ncol;o=Vector((x0,.1+hh*r_,z))-ax*w_/2;p,v=pick(PALD);g=.018;e=.035;pl=lambda a,b,d:o+ax*a+UP*b+n*d;A=[pl(g,g,0),pl(w_-g,g,0),pl(w_-g,hh-g,0),pl(g,hh-g,0)];Bb=[pl(g+e,g+e,.035),pl(w_-g-e,g+e,.035),pl(w_-g-e,hh-g-e,.035),pl(g+e,hh-g-e,.035)];v+=J(.05)
                for j,dv in enumerate((-.2,-.06,.16,-.02)):m=(j+1)%4;add([A[j],A[m],Bb[m],Bb[j]],'paint',tint(p,v+dv),reg='wood')
                add(Bb,'paint',[tint(p,v-.04)]*2+[tint(p,v+.05)]*2,reg='wood',along=ax);k=pl(w_/2,hh*.36,.05);ball(k,.028,v=.8,n=5,m=2);a,b=w_*.28,hh*.56;add([pl(a,b,.04),pl(w_-a,b,.04),pl(w_-a,b+.11,.04),pl(a,b+.11,.04)],'paint',tint('cream',.82+J(.06)),reg='plain',ao=.4)
                if rng.random()<.10:tag(tuple(pl(w_*.7,hh*.3,.06)),1.0,l=.05)
        for c in range(0,ncol,4):pict(c//4+(sd>0)*3,Vector((x0,HD-.0,-7+14*(c+2)/ncol))+UP*.17+n*-.05,ax,n,.13);
        bar((x0-n.x*.08,HD+.12,-7),(x0-n.x*.08,HD+.12,7),.06,.32,pal='oak',v=.46);tube([(x0+n.x*.12,HD-.02,-6.9),(x0+n.x*.12,HD-.02,6.9)],.025,pal='brass',v=.7,n=5)
        for k in range(8):
            z=-6.2+1.75*k+J(.2)
            with place((sd*2.55,HD+.02,z),turn=-sd*pi/2+J(.15)):FINE[0]=.7;ITEMS[pick(['case','stack2','hatbox','parcel','books','trunk','jar','smallcase'])][2]();FINE[0]=1.0
    # the drawer that sticks a little, as if it isn't used to being opened
    zt=TT[1];o=Vector((-2.05,.1+hh*rowT,zt));pv=(-2.05,.1+hh*(rowT+.5),zt)
    q=[(-2.045,o.y+.02,zt+.33),(-2.045,o.y+.02,zt-.33),(-2.045,o.y+hh-.02,zt-.33),(-2.045,o.y+hh-.02,zt+.33)];add(q,'paint',tint('deep',.04),reg='plain',ao=0)
    with node('drawerT',pv):
        w2,d2=.31,.62;y0=o.y+.03;y1=o.y+hh-.05
        for z0,z1 in((-w2,w2),):
            add([(-2.0,y0,zt+w2),(-2.0,y0,zt-w2),(-2.0,y1,zt-w2),(-2.0,y1,zt+w2)],'paint',[tint('leaf',.36)]*2+[tint('leaf',.48)]*2,reg='wood');add([(-2.03,y0,zt-w2),(-2.03,y0,zt+w2),(-2.03,y1,zt+w2),(-2.03,y1,zt-w2)],'paint',tint('oak',.5),reg='wood')
            for s_ in(-1,1):q=[(-2.0,y0,zt+s_*w2),(-2.0-d2,y0,zt+s_*w2),(-2.0-d2,y1-.04,zt+s_*w2),(-2.0,y1-.04,zt+s_*w2)];add(q if s_<0 else q[::-1],'paint',tint('oak',.44),reg='wood')
            add([(-2.0,y0+.02,zt+w2),(-2.0,y0+.02,zt-w2),(-2.0-d2,y0+.02,zt-w2),(-2.0-d2,y0+.02,zt+w2)][::-1],'paint',tint('oak',.6),reg='wood')
        ball((-1.95,y0+.1,zt),.034,v=.9,n=7,m=4);add([(-1.985,y1-.13,zt+.13),(-1.985,y1-.13,zt-.13),(-1.985,y1-.02,zt-.13),(-1.985,y1-.02,zt+.13)],'paint',tint('cream',.96),reg='plain',ao=.2);[add([(-1.98,y1-.09,zt+.09-.06*i),(-1.98,y1-.09,zt+.05-.06*i),(-1.98,y1-.06,zt+.05-.06*i),(-1.98,y1-.06,zt+.09-.06*i)],'paint',tint('deep',.2),reg='plain',ao=.2) for i in range(3)]
        with place((-2.32,y0+.02,zt+.05)):                                 # a child's hat, knitted, with flaps for the ears
            turn([(0,.115,.5),(.05,.13,.62),(.12,.115,.7),(.18,.06,.82),(.2,.02,.9)],pal='sea',n=10,reg='cloth');turn([(.01,.128,.74),(.05,.138,.9)],pal='cream',n=10,caps=(False,False),reg='cloth');ball((0,.22,0),.04,pal='cream',v=.95,n=6,m=4);[ball((.02,.0+.02,s_*.13),(.05,.03,.07),pal='sea',v=.6,n=6,m=3) for s_ in(-1,1)];ball((.1,.12,.04),(.02,.03,.03),pal='mint',v=.75,n=5,m=3)       # the place where it's been darned
        add([(-2.13,y0+.05,zt-.06),(-2.13,y0+.05,zt-.24),(-2.24,y0+.06,zt-.24),(-2.24,y0+.06,zt-.06)][::-1],'paint',tint('cream',.98),reg='plain',ao=0);add([(-2.15,y0+.062,zt-.09),(-2.15,y0+.062,zt-.13),(-2.22,y0+.066,zt-.13),(-2.22,y0+.066,zt-.09)][::-1],'paint',tint('deep',.24),reg='plain',ao=0)
        lamps((-2.2,y1+.2,zt),.8,1.2)
    MOVES['drawerT']=dict(x=.5)
    # the ladder that runs along the drawers
    with place((1.62,0,1.7),turn=-pi/2):
        for x in(-.22,.22):bar((x,0,.42),(x,3.05,-.32),.06,.08,pal='oak',v=.62)
        for i in range(9):y=.25+.31*i;bar((-.22,y,.42-.74*y/3.05),(.22,y,.42-.74*y/3.05),.05,pal='oak',v=.7)
        for x in(-.22,.22):cut(oval(x,.08,.08,.08,8),.38,.46,pal='brass',v=.7)
    B.append([1.75,1.7,.7,.6])
    for i,p in enumerate(props('underT','lamp')):                            # the two lamps hang here: the hall is too narrow for a foot
        x,z=p['at'];k=LAMPN[0];LAMPN[0]+=1;tube([(x,2.95,z),(x,9,z)],.018,pal='brass',v=.6,n=4);turn([(2.6,.34,.34),(2.63,.35,.62),(2.78,.24,.5),(2.88,.1,.66),(2.95,.05,.8)],pal='leaf',n=12,at=(x,0,z))
        with node(f'lamp{k}_on',(x,2.6,z)):
            dot((x,2.55,z),.085,n=7,m=4);c=np.array((.40,.26,.09))
            for q in range(14):a,b=tau*q/14,tau*(q+1)/14;add([(x,.022,z),(x+sin(a)*1.9,.022,z+cos(a)*1.9),(x+sin(b)*1.9,.022,z+cos(b)*1.9)],'ray',[c*.8,c*0,c*0],reg='plain',ao=0)
        lamps((x,2.3,z),5.2,1.9);light((x,2.2,z),r=7)
    # the last door: four ropes, all of them tight, and it's shut because they pull. Around it the stone is worn, and there's a line of dust
    g=r['gates'][1]
    for i,c in enumerate(r['cleats']):
        x,z=c['at'];a,b=hook(c);B.append([x,z,.5,.5]);sd=1 if x>0 else -1;w1=Vector((sd*(1.18 if i<2 else .72),3.62,-7.62));line(c['id'],[],a,b,w1);wheel_(w1,'z',.13)
    for i in range(26):x=J(1.5);z=-7.55+rng.random()*.35;q=rng.uniform(.05,.14);flat(oval(0,0,q,q*.5,7),.012+.0003*i,'paint','cream',.55+J(.05),c=(x,z))
    done('checkroom_under_t','underT',B,{'drawerT':[-1.15,-1,-1.57],'door':[0,6.6,3.14],'lastDoor':[0,-5.9,3.14]},{'live':(40.0,motes(4,15,40))})
if want('nook2'):
    begin(1010);SEEN=[];B=[];P=shell('nook2',2.0,lambda:floorboards(8,8,.5,L=(1.4,2.8)),stones=.45);N_=props('nook2','chest')[0]['at']
    chest(N_,0,1.0,'plum',.34);B.append([*N_,1.3,.8])
    # a bar for four, one floor below the piano. Somebody kept it nice
    for sd,x in((-1,-2.75),(1,2.75)):
        with place((x,0,-3.62)):shelf(1.9,2.9,3,.5,.3,seen=SEEN,must=('horn',),tophmax=.7)
        B.append([x,-3.62,2.1,.6])
    c=Wall((-2.62,0,2.0),3.9,1.0,90);c.back('oak',.4)
    for i in range(4):a,b=3.9*i/4+.06,3.9*(i+1)/4-.06;add([c.at(a,.14,.03),c.at(b,.14,.03),c.at(b,.86,.03),c.at(a,.86,.03)],'paint',[tint('leaf',.26)]*2+[tint('leaf',.36)]*2,reg='slat');add([c.at(a+.15,.3,.045),c.at(b-.15,.3,.045),c.at(b-.15,.7,.045),c.at(a+.15,.7,.045)],'paint',tint('plum',.4),reg='slat')
    for i in range(2):bar((-2.95+.28*i,1.05,2.05),(-2.95+.28*i,1.05,-1.95),.29,.09,pal='oak',v=.64)
    tube([(-2.48,.24,1.9),(-2.48,.24,-1.8)],.035,pal='brass',v=.68,n=6);B.append([-2.95,.05,.9,4.1])
    for i in range(4):stool((-2.05,0,1.45-.95*i),.7,.21,cloth=('paint','mint'));B.append([-2.05,1.45-.95*i,.4,.4])
    for i,(p,v,h_) in enumerate((('leaf',.5,.4),('brass',.6,.34),('sea',.5,.44),('plum',.5,.36),('mint',.6,.4))):turn([(0,.055,.35),(.02,.066,v),(h_*.55,.066,v+.1),(h_*.72,.024,v+.1),(h_,.028,.85)],pal=p,n=7,at=(-3.02,1.1,1.6-.24*i))
    mug((-2.75,1.1,.2),.9,'cream',.86);mug((-2.72,1.1,-.8),.9,'mint',.62);turn([(0,.12,.4),(.05,.04,.5),(.34,.025,.6)],pal='brass',n=8,at=(-2.95,1.1,-1.5));turn([(.32,.2,.32),(.35,.21,.6),(.46,.12,.5),(.5,.04,.7)],pal='leaf',n=11,at=(-2.95,1.1,-1.5));dot((-2.95,1.38,-1.5),.05);lamps((-2.5,1.6,-1.2),4.2,1.8);light((-2.4,1.5,-1.2),r=5)
    with place((0,.10,.05),turn=-.3,tilt=(.05,.12)):                         # the piano. It came through the ceiling, and it still plays
        piano()
        for j in(4,5,11):x=-.78+1.56*(j+.5)/18;ball((x,.9,.5),(.03,.01,.12),pal='cream',v=.95,n=4,m=2)
    pv=(0,.85,.35)
    with node('keys',pv):
        with place((0,.10,.05),turn=-.3,tilt=(.05,.12)):
            for j in(2,6,9,13):a=-.78+1.56*j/18;add([(a,.742,.36),(a+.08,.742,.36),(a+.08,.742,.08),(a,.742,.08)],'paint',tint('brass',.82),reg='plain',ao=0)
    B.append([0,.05,2.2,1.5])
    for i in range(13):a=i*2.4;q=1.0+.09*i;x,z=cos(a)*q,.2+sin(a)*q*.8;bar((x,.04,z),(x+cos(a*3)*.6,.05+J(.03),z+sin(a*3)*.4),.12,.04,pal='oak',v=.5+J(.08))
    c_=np.array((.34,.30,.18))                                             # light through the hole it made
    for q in range(12):
        a,b=tau*q/12,tau*(q+1)/12
        if cos((a+b)/2)<-.35:continue
        p=lambda t,r_,y:(sin(t)*r_,y,.1+cos(t)*r_);add([p(a,1.6,.05),p(b,1.6,.05),p(b,1.1,4.6),p(a,1.1,4.6)],'ray',[c_*0]*2+[c_*.5]*2,reg='plain',ao=0)
    for q in range(14):a,b=tau*q/14,tau*(q+1)/14;add([(0,.02,.1),(sin(a)*2.0,.02,.1+cos(a)*2.0),(sin(b)*2.0,.02,.1+cos(b)*2.0)],'ray',[c_*.8,c_*0,c_*0],reg='plain',ao=0)
    lamps((0,3.2,.6),4.5,1.4)
    gx,gz=DATA['nook2']['gates'][0]['at']                                   # the way back up: a ladder with a rope rail
    with place((gx,0,gz),turn=-.35):
        for x in(-.32,.32):bar((x,0,.32),(x,3.9,-.62),.08,.1,pal='oak',v=.6)
        for i in range(10):y=.3+.36*i;bar((-.32,y,.32-.94*y/3.9),(.32,y,.32-.94*y/3.9),.07,.05,pal='oak',v=.7)
    B.append([3.35,2.75,.9,.6]);lantern((3.6,2.1,1.2),.8,lamp=1.7,r=4.2);tube([(3.6,2.62,1.2),(3.85,2.8,1.2)],.02,v=.5,n=3);light((3.4,1.9,1.4),r=5)
    flat(oval(0,0,1.0,1.0,16),.012,'paint','plum',.36,c=(1.9,1.9));flat(oval(0,0,.82,.82,16),.018,'paint','brass',.5,c=(1.9,1.9));flat(oval(0,0,.66,.66,16),.024,'paint','plum',.44,c=(1.9,1.9))
    with place((3.3,0,-1.6),turn=-.6):cello();tag((.1,.5,.2),1.4)
    B.append([3.3,-1.6,.6,.5])
    done('checkroom_nook2','nook2',B,{'chest':[0,-1.5,3.14],'piano':[0,1.4,3.14],'stools':[[-1.6,round(1.45-.95*i,2),-1.57] for i in range(4)]},{'live':(8.0,{**{a:[(q[0],q[1],q[2],tuple(c*.4 for c in q[3])) for q in b] for a,b in motes(7,7,24,2).items()},'keys':key(lambda t:(None,None,(0,-.018*(.5+.5*sin(tau*9*t))*(.5+.5*sin(tau*4*t+1)),0)),72)})})
