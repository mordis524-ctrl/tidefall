"""The Redmoon Coast's own creatures (docs/design/redmoon-creatures.md), as bodies with bones and no clips: js/land/foes/bodies.js moves the bones.
wild_grapes, wild_straw, wild_spout, wild_gate, wild_stack, wild_coat, and what comes off them: wild_grape, wild_bird, wild_stone.
python3 tools/atelier/redmoon/wild_bodies.py [grapes straw ...]      Front is +z, feet on y 0. The terraces are playful, the gorge and the moor are not.
Two materials shine: `ember` (solid, in its own color) and `ray` (added on top, black = nothing). bodies.js gives every creature its own copy, so each can pulse."""
import sys
MINE=['grapes','straw','spout','gate','stack','coat','grape','bird','stone'];ONLY_=sys.argv[1:] or MINE;sys.argv[1:]=ONLY_
from check_bodies import *
FACTOR['ember']='#ffffff'
_out,_finish=out,finish
def moonlight(k):LAMPS.append((Vector((-2.5,7,6)),26,k))                  # some light of their own from the upper left, so nobody drowns in the dark grass (the kit's lantern light, js/kit/stairwater.js)
def out(name,height,light=.62,**x):moonlight(light);_out(name,height,**x)
def finish(name,**x):
    if not LAMPS:moonlight(.62)
    _finish(name,**x)
C=lambda h:np.array(list(bytes.fromhex(h)))/255
def give(k0,**kw):
    """Change faces built since number k0."""
    for f in faces[k0:]:f.update(kw)
def shine(k0,mat,col):
    """Faces since k0 shine. col = a color or a function of the point."""
    for f in faces[k0:]:f['m']=mat;f['ao']=0;f['c']=[np.array(col(p) if callable(col) else col,float) for p in f['P']]
def boulder(at,size,pal='iron',v=.3,n=9,rows=((0,.72,-.12),(.18,.96,-.04),(.62,1,.06),(.88,.84,.2),(1,.60,.3)),jit=.09,lift=.2,yaw=0,sm=False,warm=None):
    """A rough stone, broken in flat faces. at = middle of its underside, size = (w, h, d). Returns its rings."""
    w,h,d=size;x,y,z=at;R=[];a0=yaw+J(.3);wob=[1+J(jit) for _ in range(n)]
    for t,k,dv in rows:
        R.append([(Vector((x+sin(a0+tau*i/n)*w/2*k*(wob[i]+J(jit*.4)),y+h*t+J(h*.05)*(0<t<1),z+cos(a0+tau*i/n)*d/2*k*(wob[i]+J(jit*.4)))),tint(pal,v+dv+J(.035)+.07*cos(a0+tau*i/n-2.6))) for i in range(n)])
    loft(R,'paint','stone',(True,False),sm=sm);T=R[-1];c=sum((p for p,_ in T),Vector((0,0,0)))/n+UP*h*.03
    for i in range(n):j=(i+1)%n;add([T[i][0],T[j][0],c],'paint',[T[i][1],T[j][1],tint(pal,v+lift+.1)],reg='stone')
    return R
def spear(at,r,h,pal='iron',v=.5,n=4,d=1,ph=pi/4):
    """A point like a tooth, up (d=1) or down (d=-1)."""
    x,y,z=at;rows=[(0,r*.7,v-.1),(h*.18,r*1.55,v+.14),(h,.004,v+.20)];rows=[(d*a,b,c) for a,b,c in rows]
    turn(rows if d>0 else rows[::-1],pal=pal,n=n,at=at,sm=False,phase=ph,caps=(False,False))
def halo(R0,R1,y,c0,c1,mat='ray',c=(0,0)):
    """A ring of light lying flat: bright inside, nothing outside. R = lists of (x, z)."""
    n=len(R0)
    for i in range(n):
        j=(i+1)%n;P=[(R0[i][0],y,R0[i][1]),(R1[i][0],y,R1[i][1]),(R1[j][0],y,R1[j][1]),(R0[j][0],y,R0[j][1])];P=[Vector(p) for p in P];col=[c0,c1,c1,c0]
        if (P[1]-P[0]).cross(P[2]-P[0]).y<0:P=P[::-1];col=col[::-1]
        add(P,mat,[np.array(q,float) for q in col],reg='plain',ao=0)
circle=lambda rx,rz,n,c=(0,0),ph=0:[(c[0]+sin(tau*i/n+ph)*rx,c[1]+cos(tau*i/n+ph)*rz) for i in range(n)]
MOON,MOON0=C('ff3a22'),C('000000')

if want('grapes'):
    # ---------------------------------------------------------------- harvest was called off a hundred years ago, and they've never gotten over it
    fresh();seed(31);B={'root':((0,0,0),None),'bunch':((0,.52,0),'root'),'low':((0,.42,0),'bunch'),'leafT':((0,1.02,-.02),'bunch'),'brow':((0,.88,.30),'bunch')}
    LEG=[(sx,sz) for sx in(-1,1) for sz in(1,-1)]
    for i,(sx,sz) in enumerate(LEG):B[f'leg{i}']=((sx*.16,.98,sz*.12),'root');B[f'leg{i}2']=((sx*.60,.78,sz*.42),f'leg{i}')
    bones(B)
    rowsG=[(1.02,.17,4,.8),(.88,.33,8,.0),(.68,.37,8,.39),(.49,.30,7,.0),(.32,.18,4,.4),(.18,.03,1,.0)];k=0
    for y,r_,n,ph in rowsG:
        for i in range(n):
            a=tau*i/n+ph;p=(sin(a)*r_,y+J(.025),cos(a)*r_);eye=False;q=rng.uniform(.125,.16) if y>.3 else .115
            if y in(.88,.68) and cos(a)>.80:continue                                                                # the face goes here
            with node('low' if y<.55 else 'bunch'):
                pal,v=(('plum',.62+J(.09)) if k%3 else ('cloth',.42+J(.05)));ball(p,q,pal=pal,v=v+(y-.6)*.22,n=7 if cos(a)>-.3 else 6,m=4)
                o=Vector((-.35,.75,.55)).normalized();s=Vector((1,.3,0)).normalized();c=Vector(p)+o*(q+.004);u=o.cross(s).normalized();add([c-s*.028-u*.012,c+s*.022-u*.02,c+s*.03+u*.014,c-s*.018+u*.022],'paint',tint('plum',.98),reg='plain',ao=0);k+=1
    with node('bunch'):
        ball((0,.70,0),(.25,.32,.25),pal='plum',v=.16,n=8,m=5)                                                      # the dark between them
        for sd in(-1,1):                                                                                            # two darker grapes that frown
            ball((sd*.145,.80,.36),(.135,.145,.10),pal='plum',v=.05,n=8,m=5);kk=len(faces);ball((sd*.125,.795,.455),(.046,.054,.022),pal='cream',v=1,n=6,m=3);shine(kk,'ember',C('f0b4ff'))
    with node('brow'):
        for sd in(-1,1):tube([(sd*.02,.865,.475,.036),(sd*.12,.915,.47,.050),(sd*.285,1.00,.36,.028)],.03,pal='leaf',v=.34,n=5)
    with node('leafT'):                                                                                             # a leaf for a collar, a stem for a hat
        tube([(0,.98,0,.05),(.01,1.14,-.02,.045),(.07,1.26,-.05,.05),(.10,1.30,-.06,.06)],.05,pal='wood',v=.52,n=6)
        for a,s_,v in((1.25,.86,.62),(3.14,.92,.5),(5.03,.86,.56)):
            L=[(0,.0),(.16,.04),(.20,.17),(.36,.20),(.27,.32),(.34,.46),(.18,.42),(.0,.62),(-.18,.42),(-.34,.46),(-.27,.32),(-.36,.20),(-.20,.17),(-.16,.04)];ca,sa=cos(a),sin(a)
            W=lambda x,z:Vector(((x*ca+z*sa)*s_,1.10+.05*sin(z*5)-.42*z*z-.32*x*x,(-x*sa+z*ca)*s_));P=[W(x,z) for x,z in L];m=W(0,.26)+UP*.02
            for i in range(len(P)):
                j=(i+1)%len(P);sh=lambda q,e:tint('leaf',v+e-.25*max(0,1.05-q.y)+.05*(i%2));add([P[i],P[j],m],'paint',[sh(P[i],-.12),sh(P[j],-.12),sh(m,.14)],reg='cloth',ao=.3);add([P[j]-UP*.012,P[i]-UP*.012,m-UP*.012],'paint',tint('leaf',.2),reg='cloth',ao=.3)
            tube([W(0,.02)+UP*.02,W(0,.3)+UP*.028,W(0,.56)+UP*.012],.012,pal='leaf',v=.85,n=3)
    for i,(sx,sz) in enumerate(LEG):                                                                                # four curly tendrils
        with node(f'leg{i}'):tube([(sx*.06,1.00,sz*.05,.052),(sx*.26,1.14,sz*.18,.050),(sx*.48,1.05,sz*.33,.046),(sx*.60,.78,sz*.42,.042)],.04,pal='leaf',v=.44,n=5,caps=False)
        with node(f'leg{i}2'):
            tube([(sx*.60,.79,sz*.42,.042),(sx*.66,.50,sz*.46,.040),(sx*.62,.22,sz*.44,.038),(sx*.66,.05,sz*.47,.038),(sx*.78,.035,sz*.55,.034),(sx*.86,.12,sz*.60,.028),(sx*.81,.20,sz*.57,.018),(sx*.745,.15,sz*.52,.012)],.03,pal='leaf',v=.50,n=5)
    out('wild_grapes',1.3,.95)
if want('grape'):
    fresh();seed(32);ball((0,.15,0),.15,pal='plum',v=.55,n=9,m=6);c=Vector((-.05,.27,.08));add([c+Vector((-.035,-.01,.0)),c+Vector((.02,-.02,.03)),c+Vector((.03,.0,-.01)),c+Vector((-.02,.01,-.03))],'paint',tint('plum',1),reg='plain',ao=0)
    tube([(0,.29,0),(.02,.36,-.01)],.014,pal='leaf',v=.6,n=4);finish('wild_grape',ground=False,floor=False,reach=.2)

def bird(o,s=1,sit=True,wings=True):
    """A small black bird with a yellow beak. He works here now."""
    P=lambda x,y,z:(o[0]+x*s,o[1]+y*s,o[2]+z*s)
    rows=[]
    for z,r_,y in((.20,.035,.17),(.13,.075,.16),(.02,.10,.12),(-.10,.075,.09),(-.17,.035,.08)):rows.append([(Vector(P(sin(tau*k/7)*r_,y+cos(tau*k/7)*r_,z)),tint('deep' if r_>.05 else 'iron',.16+.26*max(0,cos(tau*k/7-.4)))) for k in range(7)])
    loft(rows,'paint','cloth',(True,True));ball(P(0,.235,.17),.072*s,pal='iron',v=.26,n=7,m=4)
    q=[P(-.022,.235,.235),P(.022,.235,.235),P(0,.215,.33)];add(q,'paint',tint('brass',.8),reg='plain',ao=0);add([P(-.022,.235,.235),P(0,.215,.33),P(0,.262,.235)],'paint',tint('brass',.86),reg='plain',ao=0);add([P(0,.262,.235),P(0,.215,.33),P(.022,.235,.235)],'paint',tint('brass',.86),reg='plain',ao=0)
    add([P(-.03,.10,-.14),P(.03,.10,-.14),P(.06,.075,-.33),P(-.06,.075,-.33)],'paint',tint('iron',.3),reg='plain',ao=0)
    for sd in(-1,1):ball(P(sd*.055,.25,.20),.014*s,pal='cream',v=1,n=4,m=3)
    if wings:
        for sd in(-1,1):q=[P(sd*.075,.18,.08),P(sd*.115,.12,-.02),P(sd*.07,.08,-.20),P(sd*.05,.17,-.06)];add(q if sd<0 else q[::-1],'paint',tint('iron',.42),reg='cloth',ao=0)
if want('bird'):
    fresh();seed(33);bones({'root':((0,0,0),None),'wingL':((.05,.17,.03),'root'),'wingR':((-.05,.17,.03),'root')});s=1.5
    with node('root'):bird((0,-.02,0),s,wings=False)
    for nm,sd in(('L',1),('R',-1)):
        with node('wing'+nm):
            q=[(.05,.10),(.30,.17),(.50,.08),(.46,-.02),(.36,-.06),(.30,-.02),(.24,-.12),(.17,-.05),(.05,-.09)];P=[Vector((sd*x*s,(.17+.03*x)*s,z*s)) for x,z in q];m=Vector((sd*.2*s,.19*s,.05*s))
            for i in range(len(P)):j=(i+1)%len(P);t_=[P[i],P[j],m];t_=t_ if (t_[1]-t_[0]).cross(t_[2]-t_[0]).y>0 else t_[::-1];add(t_,'paint',[tint('iron',.2+.35*abs(p.x)/(.5*s)) for p in t_],reg='cloth',ao=0)
    out('wild_bird',.5)
def tuft(at,d,n=7,l=.3,r=.10,pal='brass',v=.62):
    """Straw that sticks out."""
    d=Vector(d).normalized();s=d.orthogonal().normalized();u=d.cross(s);at=Vector(at)
    for i in range(n):
        a=tau*i/n+J(.3);o=(s*cos(a)+u*sin(a));p=at+o*r*.5;e=at+d*l*rng.uniform(.7,1.15)+o*r*rng.uniform(1.1,2.0);w=d.cross(o).normalized()*.028;add([p-w,p+w,e],'paint',[tint(pal,v-.14)]*2+[tint(pal,v+.26+J(.08))],reg='plain',ao=.3);add([p+w,p-w,e],'paint',[tint(pal,v-.2)]*2+[tint(pal,v+.1)],reg='plain',ao=.3)
if want('straw'):
    # ---------------------------------------------------------------- he was put up to scare the birds. Now they do the work and he gives the orders
    fresh();seed(34);bones({'root':((0,0,0),None),'post':((0,.02,0),'root'),'coat':((0,.92,0),'post'),'hem':((0,.98,0),'coat'),'chest':((0,1.12,0),'coat'),'armL':((.14,1.50,0),'chest'),'armR':((-.14,1.50,0),'chest'),'lamp':((-1.30,1.49,.02),'armR'),'head':((0,1.60,.02),'chest'),'hat':((0,1.83,0),'head'),'bird0':((.62,1.55,.0),'armL'),'bird1':((-.70,1.55,.0),'armR'),'bird2':((.10,1.90,-.46),'hat')})
    with node('post'):tube([(0,.0,0,.035),(.0,.16,0,.075),(.015,.62,0,.07),(0,1.1,0,.065)],.07,pal='oak',v=.52,n=7);[bar((0,.30,0),(.17,.42,.05),.045,pal='oak',v=.6)]
    n=13
    def ringC(y,rx,rz,dv,b,t=0):return [(Vector((sin(tau*k/n)*rx*(1+.16*t*sin(k*2.7)),y+.05*t*cos(k*2.1),cos(tau*k/n)*rz*(1+.16*t*sin(k*2.7)))),tint('clay',.40+dv+.12*cos(tau*k/n-.6)+.06*sin(k*2.7)*t),b) for k in range(n)]
    R=[ringC(1.62,.13,.12,.22,'chest'),ringC(1.55,.27,.18,.16,'chest'),ringC(1.34,.31,.23,.05,'chest'),ringC(1.10,.27,.21,-.06,'coat'),ringC(.90,.36,.29,-.04,'hem',.5),ringC(.66,.50,.42,-.17,'hem',1)]
    for A,Bb in zip(R,R[1:]):
        for k in range(n):j=(k+1)%n;q=[Bb[k],Bb[j],A[j],A[k]];add([a for a,_,_ in q],'paint',[a for _,a,_ in q],reg='cloth',sm=True,bn=[a for _,_,a in q])
    hole(R[-1],'clay',.06,.10)
    with node('coat'):
        tube([(sin(a)*.285,1.10,cos(a)*.225) for a in np.linspace(0,tau,11)],.035,pal='brass',v=.72,n=4,caps=False);tuft((0,1.10,.24),(0,-.4,1),6,.22,.06)
        for x,y,w,h,p,v in((.13,.96,.17,.17,'mint',.56),(-.18,.86,.15,.19,'brass',.60),(.15,1.36,.12,.13,'plum',.55)):cut([(x-w/2,y-h/2),(x+w/2,y-h/2+.02),(x+w/2-.01,y+h/2),(x-w/2+.02,y+h/2-.01)],.30,.335,pal=p,v=v)
    with node('hem'):[tuft((sin(a)*.36,.68,cos(a)*.30),(sin(a)*.5,-1,cos(a)*.5),4,.26,.08) for a in(.5,1.9,3.3,4.7,5.8)]
    with node('chest'):
        for y in(1.44,1.29,1.15):ball((.01,y,.235 if y<1.4 else .215),.034,pal='cream',v=.85,n=6,m=3)
        tuft((0,1.62,.06),(0,.35,1),8,.20,.10)
    for nm,sd in(('L',1),('R',-1)):
        with node('arm'+nm):
            tube([(sd*.02,1.50,0),(sd*1.36,1.52,0)],.046,pal='oak',v=.56,n=6)
            cloth([((sd*.16,1.50,0),.13,.13,.08),((sd*.42,1.455,0),.13,.125,.02),((sd*.72,1.42,0),.155,.14,-.03)],'clay',.44,mat='paint',fold=.10)if 0 else None
            m_=7;S_=[]
            for x,r_,dy,dv in((.12,.16,.0,.08),(.48,.15,-.02,.04),(.82,.17,-.04,.0),(1.02,.225,-.07,-.06)):S_.append([(Vector((sd*x,1.50+dy+cos(tau*k/9)*r_*(1.0 if cos(tau*k/9)>0 else 1.25),sin(tau*k/9)*r_)),tint('clay',.42+dv+.20*cos(tau*k/9-.4))) for k in range(9)])
            loft(S_,'paint','cloth',(False,False));cut(oval(0,0,.01,.01,3),0,.001,pal='clay',v=.1)
            tuft((sd*.98,1.45,0),(sd,-.15,0),11,.40,.15)
            tube([(sd*.88,1.46,.17),(sd*.89,1.62,.05),(sd*.88,1.52,-.15),(sd*.88,1.32,-.08),(sd*.88,1.30,.10),(sd*.88,1.46,.17)],.022,pal='cream',v=.72,n=4,caps=False)
    with node('lamp'):                                                    # candle gold: the one light he has
        tube([(-1.30,1.50,.02),(-1.30,1.26,.02)],.014,pal='iron',v=.5,n=4);turn([(.86,.10,.3),(.89,.115,.55),(.90,.085,.4)],pal='brass',n=6,at=(-1.30,0,.02),sm=False);turn([(1.10,.115,.45),(1.14,.10,.62),(1.24,.02,.85)],pal='brass',n=6,at=(-1.30,0,.02),sm=False)
        k0=len(faces);turn([(.90,.075,.8),(1.0,.088,.9),(1.10,.075,.8)],pal='brass',n=6,at=(-1.30,0,.02),sm=False,caps=(False,False));shine(k0,'ember',lambda p:C('ffd76a') if .95<p.y<1.05 else C('ff9a2c'))
        for i in range(6):a=tau*i/6+pi/6*0;bar((-1.30+sin(a)*.088,.89,.02+cos(a)*.088),(-1.30+sin(a)*.088,1.11,.02+cos(a)*.088),.018,pal='iron',v=.3,ends=False,reg='plain')
    with node('head'):                                                    # a sack, sewn shut. He's never had to raise his voice
        turn([(-.15,.10,.40),(-.06,.17,.52),(.07,.185,.62),(.18,.15,.6),(.24,.09,.5)],pal='cream',n=10,at=(0,1.72,.03),reg='cloth',v=-.06);tube([(sin(a)*.115,1.585,.03+cos(a)*.115) for a in np.linspace(0,tau,8)],.022,pal='brass',v=.6,n=4,caps=False)
        for sd in(-1,1):k0=len(faces);cut(oval(sd*.07,1.745,.034,.040,7),.19,.208,pal='cream',v=1);shine(k0,'ember',C('ffc24a'));tube([(sd*.025,1.80,.205),(sd*.125,1.815,.17)],.014,pal='clay',v=.2,n=4)
        P=[(-.085,1.645,.18),(-.03,1.63,.20),(.03,1.635,.20),(.09,1.655,.18)];tube(P,.010,pal='clay',v=.12,n=3);[tube([(x,1.61,.205),(x+.008,1.665,.205)],.008,pal='clay',v=.12,n=3) for x in(-.055,0,.055)]
    with node('hat'):                                                     # much too large. It was the farmer's, and the farmer had a large head
        N_=14;br=lambda a,t:.05*max(0,cos(a))*t+.05*sin(2*a+.7)*t+.03*sin(5*a)*t-.05*t*t;rr=[(.23,.0),(.34,.3),(.46,.62),(.58,.9),(.69,1.0)];sh=[.40,.60,.50,.66,.56]
        for i in range(len(rr)-1):
            for k in range(N_):
                a,b=tau*k/N_,tau*(k+1)/N_;pt=lambda q,j:Vector((sin(q)*rr[j][0]*(1+.05*sin(3*q)*rr[j][1]),1.84+br(q,rr[j][1]),cos(q)*rr[j][0]*(1+.05*sin(3*q)*rr[j][1])));P=[pt(a,i+1),pt(b,i+1),pt(b,i),pt(a,i)];v=sh[i]+.08*(k%2)
                add(P,'paint',[tint('brass',v+.06),tint('brass',v+.06),tint('brass',v-.06),tint('brass',v-.06)],reg='cloth',ao=.5);add([p-UP*.03 for p in P[::-1]],'paint',tint('clay',.22),reg='cloth',ao=.2)
        ed=[Vector((sin(a)*.70*(1+.05*sin(3*a)),1.835+br(a,1),cos(a)*.70*(1+.05*sin(3*a)))) for a in np.linspace(0,tau,N_+1)];tube(ed,.022,pal='brass',v=.72,n=4,caps=False)
        turn([(0,.255,.40),(.10,.25,.50),(.27,.225,.60),(.36,.22,.72)],pal='brass',n=12,at=(0,1.83,0),reg='cloth',caps=(False,False));turn([(.0,.265,.30),(.045,.268,.52),(.115,.260,.62)],pal='mint',n=12,at=(0,1.845,0),reg='cloth',caps=(False,False))
        for k in range(3):                                                # the nest in it, and what keeps it warm
            r_,y=(.225,.25,.21)[k],(2.17,2.205,2.245)[k];tube([(sin(a+k)*r_*(1+.06*sin(4*a)),y+.018*sin(5*a+k),cos(a+k)*r_*(1+.06*sin(4*a))) for a in np.linspace(0,tau,9)],.036,pal=('wood','oak','wood')[k],v=(.45,.58,.70)[k],n=4,caps=False)
        for i in range(9):a=i*2.4;bar((sin(a)*.17,2.20,cos(a)*.17),(sin(a+.5)*.36,2.25+J(.05),cos(a+.5)*.36),.018,pal='oak',v=.6,ends=False,reg='plain')
        k0=len(faces);ball((0,2.12,0),(.20,.06,.20),pal='brass',v=.8,n=8,m=3);shine(k0,'ember',C('c8641a'))
        for x,z in((-.075,.045),(.08,.05),(.0,-.085)):k0=len(faces);ball((x,2.20,z),(.068,.085,.068),pal='brass',v=.8,n=7,m=5);shine(k0,'ember',lambda p,x=x,z=z:C('fff0b0') if p.y>2.23 else C('ffc24a') if p.y>2.17 else C('f08a2a'))
    for i,(p,t_) in enumerate((((.62,1.58,.0),.5),((-.70,1.58,.0),-.7),((.12,1.86,-.44),2.6))):
        with node(f'bird{i}'):
            with place(p,turn=t_):bird((0,-.03,0),1.15)
    out('wild_straw',2.3,.55)
if want('spout'):
    # ---------------------------------------------------------------- a stone waterspout that climbed down. All mouth, and a jaw that opens much too far
    fresh();seed(35);OY,OZ=.78,-.02;bones({'root':((0,0,0),None),'body':((0,.34,-.25),'root'),'head':((0,.80,-.18),'body'),'jaw':((0,.66,-.06),'body'),'water':((0,.74,.02),'body'),'cheekL':((.42,.80,.22),'body'),'cheekR':((-.42,.80,.22),'body'),'legL':((.50,.34,-.16),'root'),'legR':((-.50,.34,-.16),'root'),'nubL':((.52,.62,.0),'body'),'nubR':((-.52,.62,.0),'body')})
    BK=.25
    with node('body'):                                                    # a hunched block that somebody once carved very carefully
        n=14;prof=((.12,.50,.52,-.10),(.30,.64,.66,-.04),(.58,.70,.72,.0),(.86,.62,.64,.05),(1.08,.46,.46,.12),(1.20,.28,.28,.2));R=[]
        for y,rx,rz,dv in prof:R.append([(Vector((sin(tau*k/n)*rx*(1+J(.03)+.05*(k%2)),y+J(.02),-.36+cos(tau*k/n)*rz*(1+J(.03)+.05*(k%2))*(.36 if cos(tau*k/n)>0 else 1))),tint('iron',BK+dv+J(.03)+.05*(k%2)+.06*cos(tau*k/n-2.6))) for k in range(n)])
        loft(R,'paint','stone',(True,True),sm=False)
        for a,y,s_ in((pi-.5,1.07,.30),(pi+.35,.98,.36),(pi+.9,.80,.26),(pi-1.1,.74,.24)):  # moss, where nobody ever looked
            r_=.62 if y<.95 else .50;p=(sin(a)*r_,y,-.36+cos(a)*r_);ball(p,(s_*.62,s_*.40,s_*.62),pal='leaf',v=.26,n=7,m=4)
        for i in range(4):y=.36+.18*i;tube([(sin(a)*(.705-.03*abs(i-1)),y,-.36+cos(a)*(.725-.03*abs(i-1))) for a in np.linspace(pi*.62,pi*1.38,7)],.030,pal='iron',v=BK+.16,n=4)
        rock((0,1.06,-.64),(.46,.17,.62),'paint','iron',BK+.12,.04,rot=(.32,0,0),jit=.02,reg='stone')                    # the end of a gutter, broken off
        add([(-.13,1.31,-.46),(.13,1.31,-.46),(.13,1.10,-.92),(-.13,1.10,-.92)],'paint',tint('iron',.05),reg='plain')
    # the mouth: a wide stone trumpet, cut in an upper and a lower half
    SEC=[(-.10,.20,.17),(.24,.31,.27),(.60,.37,.33),(.94,.52,.45),(1.16,.70,.58)]
    def mouth(a,k,out_=0.0,up=0):
        z,rx,ry=SEC[k];sq=(abs(cos(a))**2.6+abs(sin(a))**2.6)**(-1/2.6);t=.40;x=cos(a)*(rx+out_)*sq;y=sin(a)*(ry+out_)*sq;return Vector((x,OY+y*cos(t)*1.0+z*sin(t),OZ+z*cos(t)-y*sin(t)*.55))
    GREEN=C('4dffc0')
    for nm,a0,a1 in(('head',0,pi),('jaw',pi,tau)):
        with node(nm):
            m_=9;A=np.linspace(a0+.0,a1-.0,m_)
            for k in range(1,len(SEC)):
                th=lambda q:.105 if q<len(SEC)-1 else .085
                for i in range(m_-1):
                    a,b=A[i],A[i+1];f_=.10*(i%2)+J(.02);sh=lambda q,e=0:tint('iron',BK+.04+.10*q/4+(.20*max(0,sin((a+b)/2))-.08*max(0,-sin((a+b)/2)))+f_+e)
                    P=[mouth(a,k-1,th(k-1)),mouth(b,k-1,th(k-1)),mouth(b,k,th(k)),mouth(a,k,th(k))];N=(P[1]-P[0]).cross(P[2]-P[0]);c=(P[0]+P[2])/2-Vector((0,OY+SEC[k][0]*.35,OZ+SEC[k][0]));q=P if N.dot(c)>0 else P[::-1];col=[sh(k-1)]*2+[sh(k,.05)]*2;add(q,'paint',col if q is P else col[::-1],reg='stone')
                    I=[mouth(a,k-1),mouth(b,k-1),mouth(b,k),mouth(a,k)];I=I[::-1] if N.dot(c)>0 else I;dk=lambda p:tint('deep',.04+.05*k);add(I,'paint',[dk(p) for p in I],reg='plain',ao=.2)
                    if k<4:gl=lambda j:GREEN*(.95,.50,.17,.0,.0)[j];G=[mouth(a,k-1,-.008),mouth(b,k-1,-.008),mouth(b,k,-.008),mouth(a,k,-.008)];gc=[gl(k-1),gl(k-1),gl(k),gl(k)];add(G[::-1] if N.dot(c)>0 else G,'ray',gc[::-1] if N.dot(c)>0 else gc,reg='plain',ao=0)
            k=len(SEC)-1                                                  # the lip: worn, chipped, wet
            for i in range(m_-1):
                a,b=A[i],A[i+1];o=.085;P=[mouth(a,k),mouth(b,k),mouth(b,k,o),mouth(a,k,o)];f=Vector((0,sin(.40),cos(.40)))*.05;P2=[p+f for p in P];q=P2 if (P2[1]-P2[0]).cross(P2[2]-P2[0]).z>0 else P2[::-1];add(q,'paint',tint('iron',BK+.34+.08*(i%2)+.10*max(0,sin((a+b)/2))),reg='stone')
                for u,w in((0,1),(2,3)):q=[P[u],P[w],P2[w],P2[u]];c=(P[u]+P[w])/2-Vector((0,OY+.29,OZ+1.05));N=(q[1]-q[0]).cross(q[2]-q[0]);s=1 if u==2 else -1;add(q if N.dot(c)*s>0 else q[::-1],'paint',tint('iron',BK+.22),reg='stone')
            for i in range(m_-1):                                         # broken stone, like teeth. Nobody carved those
                if (i%2==0)==(nm=='head') and 0<i<m_-1 or i in(2,5):
                    a=(A[i]+A[i+1])/2;s=.10+.05*(i%3);c=mouth(a,k,.01)+Vector((0,.02,.05));d_=(Vector((0,OY+.44,OZ+1.10))-c);d_=(d_.normalized()*.8+Vector((0,.1,.35))).normalized();u=Vector((-sin(a),cos(a),0))*.062;w=d_.cross(u).normalized()*.05;T=c+d_*s*1.25
                    B3=[c-u,c+w,c+u,c-w]
                    for j in range(4):q=[B3[j],B3[(j+1)%4],T];N=(q[1]-q[0]).cross(q[2]-q[0]);q=q if N.dot((q[0]+q[1])/2-c)>0 else q[::-1];add(q,'paint',[tint('iron',.50),tint('iron',.50),tint('iron',.92)] if q[2] is T else tint('iron',.6),reg='stone',ao=0)
    with node('head'):                                                    # a brow and two holes where a mason meant to put eyes
        for sd in(-1,1):
            with place((sd*.22,1.37,.16),tilt=(.34,sd*-.30)):rock((0,0,0),(.30,.12,.30),'paint','iron',BK+.20,.03,jit=.03,reg='stone');cut(oval(0,-.005,.08,.04,7),.15,.165,pal='iron',v=.0)
        for i in range(3):rock((0,1.24-.03*i,.10-.22*i),(.13,.17-.02*i,.17),'paint','iron',BK+.26,.03,rot=(.3,0,0),jit=.02,reg='stone')
    with node('body'):k0=len(faces);ball((0,.80,-.06),(.40,.36,.10),pal='mint',v=.3,n=10,m=5);shine(k0,'ember',lambda p:C('0a5a50') if p.z>-.02 else C('04302e'))     # the dark green at the very back
    with node('water'):k0=len(faces);ball((0,.74,.0),(.30,.24,.20),pal='mint',v=.8,n=10,m=5);shine(k0,'ember',lambda p:C('a8ffe0') if p.z>.12 else C('2fe0a0') if p.z>.02 else C('0c7a68'))
    for nm,sd in(('L',1),('R',-1)):
        with node('cheek'+nm):[boulder((sd*(.47-.02*i),.62+.02*i,.30-.21*i),(.20,.40-.04*i,.16),v=BK+.05+.03*(i%2),n=6) for i in range(3)]
        with node('nub'+nm):boulder((sd*.60,.44,.10),(.22,.30,.26),v=BK+.06,n=6)
        with node('leg'+nm):boulder((sd*.56,.0,-.14),(.44,.42,.62),v=BK+.02,n=7);[ball((sd*.58+x,.07,.18),(.075,.07,.09),pal='iron',v=BK+.22,n=5,m=3) for x in(-.13,0,.13)]
    out('wild_spout',1.5,.20)
if want('gate'):
    # ---------------------------------------------------------------- somebody left it open once, and it followed them home
    fresh();seed(36);W_=.86;H_=2.02;bones({'root':((0,0,0),None),'frame':((0,H_,0),'root'),'postL':((W_,H_,0),'frame'),'postR':((-W_,H_,0),'frame'),'leaf':((W_-.10,1.0,0),'frame'),'latch':((-W_+.24,1.10,.07),'leaf'),'chain':((-W_,1.55,.12),'postR')});IR=.24
    with node('frame'):
        A=[(cos(a)*W_,H_+.02+sin(a)*.40,0) for a in np.linspace(0,pi,11)];tube(A,.055,pal='iron',v=IR+.10,n=6);tube([(cos(a)*(W_-.02),H_+.0+sin(a)*.22,0) for a in np.linspace(.0,pi,9)],.034,pal='iron',v=IR+.04,n=5)
        for a,h in((pi/2,.42),(pi/2+.52,.30),(pi/2-.52,.30),(pi/2+1.02,.22),(pi/2-1.02,.22)):spear((cos(a)*W_,H_+.04+sin(a)*.40,0),.052,h,v=IR+.24)
        for sd in(-1,1):tube([(sd*.10,H_+.24,0),(sd*.28,H_+.33,0),(sd*.42,H_+.20,0),(sd*.33,H_+.10,0),(sd*.24,H_+.16,0)],.024,pal='iron',v=IR+.14,n=4)
    for nm,sd in(('L',1),('R',-1)):
        with node('post'+nm):
            bar((sd*W_,.16,0),(sd*W_,H_+.06,0),.17,pal='iron',v=IR,reg='plain')
            for y,s_ in((.50,.22),(1.60,.22),(H_+.02,.25)):rock((sd*W_,y,0),(s_,.09,s_),'paint','iron',IR+.16,.02,jit=.006,reg='plain')
            spear((sd*W_,H_+.10,0),.085,.46,v=IR+.26)
            if sd>0:spear((sd*W_,.22,0),.085,.24,v=IR+.2,d=-1)               # one end is sharp. The other still has its stone on it, and drags
            else:boulder((sd*W_,.0,.02),(.46,.34,.44),pal='iron',v=.36,n=7);ball((sd*W_+.10,.30,.10),(.13,.07,.12),pal='leaf',v=.24,n=6,m=3)
    with node('leaf'):
        xs=[W_-.24-(2*W_-.48)*i/4 for i in range(5)];tp=[1.62,1.80,1.90,1.80,1.62]
        for i,(x,t_) in enumerate(zip(xs,tp)):
            b=.30-.06*(i%2);tube([(x,b,0),(x,(b+t_)/2,.0),(x,t_,0)],.040,pal='iron',v=IR+.08,n=5);spear((x,t_-.02,0),.050,.24,v=IR+.30);spear((x,b+.03,0),.050,.20,v=IR+.26,d=-1)
        for y in(.62,1.44):bar((W_-.10,y,0),(-W_+.18,y,0),.075,pal='iron',v=IR+.12,reg='plain')
        for i in range(4):x=(xs[i]+xs[i+1])/2;tube([(x-.10,1.38,.0),(x-.13,1.22,0),(x,1.12,0),(x+.13,1.22,0),(x+.06,1.32,0)],.020,pal='iron',v=IR+.18,n=4)
        for y in(.62,1.44):turn([(-.09,.062,IR),(.0,.068,IR+.2),(.09,.062,IR+.1)],pal='iron',n=7,at=(W_-.10,y,0))
        bar((W_-.16,.66,.03),(-W_+.26,1.40,.03),.045,pal='iron',v=IR+.02,reg='plain')
    with node('latch'):                                                   # the only light in it
        cut([(-W_+.10,.96),(-W_+.36,.90),(-W_+.38,1.28),(-W_+.12,1.24)],-.05,.05,pal='iron',v=IR+.16,back=True);z=.055
        for s in(1,-1):
            k0=len(faces);ball((-W_+.24,1.10,s*.05),(.075,.075,.045),pal='brass',v=.8,n=9,m=5);shine(k0,'ember',lambda p:C('ffd0a0') if abs(p.z)>.085 else C('ff4a2a') if abs(p.z)>.065 else C('a8140e'))
            c=Vector((-W_+.24,1.10,s*.058))
            for i in range(12):a,b=tau*i/12,tau*(i+1)/12;q=[c,c+Vector((cos(a)*.24,sin(a)*.24,0)),c+Vector((cos(b)*.24,sin(b)*.24,0))];co=[MOON*.75,MOON0,MOON0];add(q if s>0 else q[::-1],'ray',co if s>0 else co[::-1],reg='plain',ao=0)
        tube([(-W_+.30,1.10,.09),(-W_+.10,1.12,.09),(-W_-.02,1.10,.05)],.026,pal='iron',v=.6,n=5)
    with node('chain'):
        for i in range(5):y=1.50-.10*i;tube([(-W_+.03*cos(a)*(1 if i%2 else .3),y+.055*sin(a),.13+.03*cos(a)*(.3 if i%2 else 1)) for a in np.linspace(0,tau,6)],.013,pal='iron',v=.5,n=3,caps=False)
    with node('postL'):                                                   # what grew on it while it waited
        P=[(W_+sin(t*7)*.12,.30+t*1.35,cos(t*7)*.12) for t in np.linspace(0,1,13)];tube([(*p,.026-.012*i/12) for i,p in enumerate(P)],.02,pal='leaf',v=.16,n=4)
        for i in range(1,12):p=Vector(P[i]);o=(p-Vector((W_,p.y,0))).normalized();s=UP*.022;w=o.cross(UP)*.018;T=p+o*.085+UP*.03;[add(q,'paint',[tint('wood',.3)]*2+[tint('wood',.7)],reg='plain',ao=0) for q in([p-s,p+w,T],[p+w,p+s,T],[p+s,p-w,T],[p-w,p-s,T])]
    out('wild_gate',2.4,.24)
if want('stack'):
    # ---------------------------------------------------------------- seven stones, to remember a thing by. Which thing, nobody knows
    fresh();seed(37);ST=[(.0,.44,1.30,1.04,0,0),(.47,.42,.88,.80,.07,.02),(.92,.34,1.30,.80,-.11,.0),(1.31,.40,.70,.66,.05,-.02),(1.74,.30,1.10,.70,.07,.03),(2.09,.34,.62,.58,-.05,.0),(2.46,.44,.56,.54,.0,.01)]
    B={'root':((0,0,0),None)}
    for i,(y,h,w,d,x,z) in enumerate(ST):B[f's{i}']=((x,y,z),'root')
    bones(B)
    for i,(y,h,w,d,x,z) in enumerate(ST):
        with node(f's{i}'):
            top=i==6;rows=((0,.66,-.10),(.14,.94,-.03),(.55,1,.05),(.86,.90,.18),(1,.70,.26)) if not top else ((0,.50,-.08),(.22,.90,-.02),(.55,1,.06),(.84,.74,.2),(1,.34,.32))
            R=boulder((x,y,z),(w,h,d),v=.25+.012*i,n=9 if i<5 else 8,rows=rows,jit=.10,yaw=i*.7)
            T=[p for p,_ in R[-2]]
            for j in range(0,len(T),2):                                   # moonlight on the edges that look up
                a,b=T[j],T[(j+1)%len(T)];m_=a.lerp(b,.5).lerp(R[-1][j][0].lerp(R[-1][(j+1)%len(T)][0],.5),.30);q=[a,b,m_];q=[p+Vector((p.x-x,.35,p.z-z)).normalized()*.006 for p in q];co=[tint('iron',.40),tint('iron',.78+J(.08)),tint('iron',.34)];s_=(q[1]-q[0]).cross(q[2]-q[0]).y>0;add(q if s_ else q[::-1],'paint',co if s_ else co[::-1],reg='stone',ao=0)
            if not top:                                                   # the joint above it glows
                y2,h2,w2,d2,x2,z2=ST[i+1];n=12;yy=y+h+.012;halo(circle(w2*.30,d2*.30,n,(x2,z2)),[(x+max(-w*.36,min(w*.36,x2-x+sin(tau*i_/n)*(w2*.33+.14))),z+max(-d*.36,min(d*.36,z2-z+cos(tau*i_/n)*(d2*.33+.13)))) for i_ in range(n)],yy+.012,MOON*.8,MOON0)
            k0=len(faces)
            if i:turn([(-.045,w*.30,.8),(.05,w*.36,.8)],pal='brass',n=10,at=(x,y,z),squash=d/w,caps=(False,False));shine(k0,'ember',lambda p:C('f04a22') if p.y<y else C('8e120e'))
    for i,a,t_,r_ in((0,.9,.62,.17),(2,-.5,.5,.12),(4,1.5,.5,.10),(1,2.6,.5,.13),(3,-2.2,.5,.11)):      # lichen, the only thing up here that grows
        y,h,w,d,x,z=ST[i]
        with node(f's{i}'):ball((x+sin(a)*w*.445,y+h*(t_+.12),z+cos(a)*d*.445),(r_*1.2,r_*.42,r_*1.2),pal='mint',v=.30,n=7,m=3)
    with node('s0'):                                                      # somebody counted something here once
        for j in range(5):q=[(-.30+.075*j,.13,.545),(-.285+.075*j,.13,.545),(-.27+.075*j,.30,.515),(-.29+.075*j,.30,.515)];q=q if j<4 else [(-.32,.17,.55),(-.30,.15,.55),(.0,.28,.53),(-.02,.30,.53)];add(q,'paint',tint('iron',.7),reg='plain',ao=0)
    with node('s5'):                                                      # a crack in the second stone, on the side it turns to you
        y,h,w,d,x,z=ST[5];P=[(-.20,.17),(-.09,.215),(.0,.18),(.11,.225),(.21,.17),(.10,.150),(.01,.125),(-.10,.150)];c=(0,.175);zz=lambda q:z+d/2*sqrt(max(.1,1-(q/(w/2*1.02))**2))+.035
        k0=len(faces);PP=[Vector((x+a,y+b,zz(a))) for a,b in P];cc=Vector((x,y+.175,zz(0)+.005))
        for a,b in zip(PP,PP[1:]+PP[:1]):q=[a,b,cc];add(q if (b-a).cross(cc-a).z>0 else q[::-1],'paint',tint('iron',1),reg='plain',ao=0)
        shine(k0,'ember',lambda p:C('ffc08a') if (p-cc).length<.02 else C('ff3a20'))
        for a,b in zip(PP,PP[1:]+PP[:1]):A_,B_=[p+(p-cc)*.75+Vector((0,0,.004)) for p in(a,b)];q=[a,A_,B_,b];co=[MOON*.8,MOON0,MOON0,MOON*.8];s=(A_-a).cross(B_-a).z>0;add(q if s else q[::-1],'ray',co if s else co[::-1],reg='plain',ao=0)
    out('wild_stack',2.9,.24)
if want('stone'):
    fresh();seed(39);boulder((0,0,0),(.60,.52,.58),v=.29,n=8,rows=((0,.50,-.08),(.22,.90,-.02),(.55,1,.06),(.84,.74,.2),(1,.34,.32)));k0=len(faces);turn([(-.03,.17,.8),(.03,.20,.8)],pal='brass',n=9,at=(0,0,0),caps=(True,False));shine(k0,'ember',C('f04a22'));moonlight(.24);finish('wild_stone',ground=False,floor=False,reach=.2)
if want('coat'):
    # ---------------------------------------------------------------- a long black mourning coat, nobody in it, the sleeves too long. It doesn't hurry
    fresh();seed(38);BL=.13;BLUE=C('4a9dff');Y0=2.08
    bones({'root':((0,0,0),None),'line':((0,Y0,0),'root'),'lineL':((.62,Y0-.03,0),'line'),'lineR':((-.62,Y0-.03,0),'line'),'top':((0,1.92,0),'root'),'coat':((0,1.35,0),'top'),'low':((0,.80,0),'coat'),'flapL':((.36,1.3,.04),'top'),'flapR':((-.36,1.3,.04),'top'),'flapL2':((.40,.80,.06),'flapL'),'flapR2':((-.40,.80,.06),'flapR'),'armL':((.36,1.78,0),'top'),'armL2':((.62,1.30,.03),'armL'),'armL3':((.72,.86,.06),'armL2'),'armR':((-.36,1.78,0),'top'),'armR2':((-.62,1.30,.03),'armR'),'armR3':((-.72,.86,.06),'armR2')})
    n=18;ys=[(1.98,.13,.12,.10),(1.90,.28,.17,.08),(1.74,.39,.22,.04),(1.50,.36,.24,.0),(1.24,.33,.23,-.02),(.98,.40,.29,-.02),(.68,.50,.37,-.03),(.36,.60,.46,-.05),(.10,.70,.54,-.06)]
    def bn(y,a):
        s='L' if sin(a)>=0 else 'R'
        if y>1.45:return 'top'
        if cos(a)>.42:return 'flap'+s if y>.9 else 'flap'+s+'2'
        return 'coat' if y>.9 else 'low'
    def pt(i,k,q=1.0):
        y,rx,rz,dv=ys[i];a=tau*(k+.5)/n;t=max(0,(1.24-y)/1.14);f=(1+.11*t*sin(k*2.75+.6))*q;hem=-.10*t*(1 if sin(k*1.9)>.2 else 0)*(i==len(ys)-1);return Vector((sin(a)*rx*f,y+hem,cos(a)*rz*f)),a,dv+.13*t*sin(k*2.75+.6)+.10*cos(a-.7),bn(y,a)
    for i in range(len(ys)-1):
        for k in range(n):
            if k==n-1 and i>=3:continue                                   # it opens at the front
            q=[pt(i+1,k),pt(i+1,(k+1)%n),pt(i,(k+1)%n),pt(i,k)];NODE[0]='top';add([p for p,_,_,_ in q],'paint',[tint('iron',BL+d) for _,_,d,_ in q],reg='cloth',sm=True,bn=[b for _,_,_,b in q],ao=.6)
            if i>=1:                                                      # the lining: lamp blue, deeper inside brighter
                g=[pt(i,k,.93),pt(i,(k+1)%n,.93),pt(i+1,(k+1)%n,.93),pt(i+1,k,.93)];lum=lambda p,a:np.array(BLUE)*max(.05,(.62-.30*cos(a))*(.10+.90*min(1,max(0,(p.y-.15)/1.2))**1.4));add([p for p,_,_,_ in g],'ember',[lum(p,a) for p,a,_,_ in g],reg='plain',bn=[b for _,_,_,b in g],ao=0)
    for s,k in((1,0),(-1,n-1)):                                           # satin edges down the front
        for i in range(3,len(ys)-1):
            a,b=pt(i,k),pt(i+1,k);o=Vector((s*.10,0,.014));q=[a[0]+Vector((0,0,.014)),b[0]+Vector((0,0,.014)),b[0]+o,a[0]+o];q=q if (q[1]-q[0]).cross(q[2]-q[0]).z>0 else q[::-1];NODE[0]='top';add(q,'paint',tint('iron',.44-.02*i),reg='cloth',bn=[a[3] if p.y>(a[0].y+b[0].y)/2 else b[3] for p in q],ao=0)
    with node('top'):
        R=[pt(0,k) for k in range(n)];c=Vector((0,1.86,0))
        for a,b in zip(R,R[1:]+R[:1]):add([a[0],c,b[0]][::1] if (c-a[0]).cross(b[0]-a[0]).y>0 else [b[0],c,a[0]],'ember',[BLUE*.55,BLUE*1.0,BLUE*.55],reg='plain',ao=0)
        for lay,(y0,y1,r0,r1,r2) in enumerate(((1.90,1.50,.30,.56,.40),(1.93,1.68,.26,.47,.32))):      # two short capes, one over the other
            m_=16
            for k in range(m_):
                a,b=.32+(tau-.64)*k/m_,.32+(tau-.64)*(k+1)/m_;P=[(sin(b)*r0,y0,cos(b)*r0*.68),(sin(a)*r0,y0,cos(a)*r0*.68),(sin(a)*r1,y1-.05*(k%2),cos(a)*r2*(1+.06*(k%2))),(sin(b)*r1,y1-.05*((k+1)%2),cos(b)*r2*(1+.06*((k+1)%2)))];q=[Vector(p) for p in P];N=(q[1]-q[0]).cross(q[2]-q[0]);q=q if N.y>0 or N.dot(q[2])>0 else q[::-1]
                add(q,'paint',[tint('iron',.36+.05*lay if p.y>y0-.01 else .17+.09*(k%2)+.05*lay) for p in q],reg='cloth',ao=.3);e=[Vector(P[2]),Vector(P[3])];d_=UP*.035;q=[e[0],e[1],e[1]-d_,e[0]-d_];N=(q[1]-q[0]).cross(q[2]-q[0]);q=q if N.dot(Vector((q[0].x,0,q[0].z)))>0 else q[::-1];add(q,'paint',tint('iron',.62),reg='cloth',ao=0)
        for sd in(-1,1):                                                  # a high collar with nobody's neck in it
            A=[(sd*.02,1.93,-.15),(sd*.14,1.93,-.11),(sd*.20,1.92,.02),(sd*.11,1.88,.15)];Bb=[(sd*.02,2.17,-.21),(sd*.19,2.15,-.17),(sd*.29,2.08,.02),(sd*.21,1.95,.20)]
            for i in range(3):q=[A[i],A[i+1],Bb[i+1],Bb[i]];q=[Vector(p) for p in q];N=(q[1]-q[0]).cross(q[2]-q[0]);q=q if N.dot(Vector((q[0].x+q[1].x,0,q[0].z+q[1].z)))>0 else q[::-1];add(q,'paint',[tint('iron',.22 if p.y<2 else .48) for p in q],reg='cloth',ao=.3);add([p*1 for p in q[::-1]],'paint',tint('iron',.10),reg='cloth',ao=.3)
        for y in(1.62,1.46):[ball((sd*.10,y,.245),.032,pal='iron',v=.72,n=6,m=3) for sd in(-1,1)]
    for nm,sd in(('L',1),('R',-1)):
        with node('arm'+nm):cloth([((sd*.31,1.82,0),.12,.13,.10),((sd*.45,1.62,.0),.125,.13,.02),((sd*.62,1.29,.03),.11,.115,-.02)],'iron',BL+.05,mat='paint',fold=.06)
        with node('arm'+nm+'2'):cloth([((sd*.62,1.31,.03),.11,.115,-.02),((sd*.68,1.08,.045),.125,.125,-.02),((sd*.72,.85,.06),.14,.135,-.03)],'iron',BL+.05,mat='paint',fold=.08)
        with node('arm'+nm+'3'):
            R0=cloth([((sd*.72,.87,.06),.14,.135,-.03),((sd*.745,.62,.075),.175,.165,-.03),((sd*.77,.36,.09),.23,.21,-.06)],'iron',BL+.05,mat='paint',fold=.12);cloth([((sd*.755,.50,.082),.215,.20,.18),((sd*.772,.37,.09),.245,.225,.26)],'iron',BL+.10,mat='paint',fold=.12)
            r=[p for p,_,_ in R0[-1]];c=sum(r,Vector((0,0,0)))/len(r)+UP*.16
            for a,b in zip(r,r[1:]+r[:1]):q=[a,b,c];q=q if (b-a).cross(c-a).y<0 else q[::-1];add(q,'ember',[BLUE*.25 if p is not c else BLUE*.9 for p in q],reg='plain',ao=0)
        with node('line'):bar((sd*.24,1.90,.0),(sd*.24,2.16,.0),.055,.045,pal='brass',v=.74);bar((sd*.24,1.93,.04),(sd*.24,2.14,.04),.05,.03,pal='wood',v=.72)          # two pegs
        with node('line'+nm):tube([(sd*.60,Y0-.03,0),(sd*.86,Y0+.0,-.02),(sd*1.08,Y0+.09,-.05),(sd*1.26,Y0+.10,-.10),(sd*1.38,Y0-.04,-.14),(sd*1.42,Y0-.24,-.15)],.024,pal='cream',v=.78,n=5)
    with node('line'):tube([(.62,Y0-.03,0),(.24,Y0-.05,0),(0,Y0-.055,0),(-.24,Y0-.05,0),(-.62,Y0-.03,0)],.024,pal='cream',v=.78,n=5)
    out('wild_coat',2.1,.16)
