"""The creatures of the checkroom, as bodies with bones (no clips: js/dungeons/checkBodies.js moves the bones, so every blow is timed by the rules).
check_hanger, check_umbrella, check_porter, check_head_porter, check_moth, check_string, check_trunk, check_lettuce. Nobody here has a face. Front is +z, feet on y 0.
The color that changes from one to the next is the material `shutter`."""
from checkroom_kit import *
ONLY=sys.argv[1:];want=lambda n:not ONLY or n in ONLY
def bones(B):
    for k,(p,q) in B.items():NODES[k]=tuple(p);PARENT.update({k:q} if q else {})
def out(name,height,**x):
    for f in faces:
        if f['m'] in('ray','lit'):f['ao']=0
    finish(name,ground=False,floor=False,reach=.3,rig=True,extra=dict(rig=True,creature=True,height=height,**x))
def cloth(rows,pal,v,mat='shutter',fold=.05,sm=True,inside=True,bn=None):
    """A sleeve or a coat from rings: (center, rx, rz, shade[, bone]). Folds run down it."""
    n=14;R=[]
    for i,(c,rx,rz,dv,*b) in enumerate(rows):
        t=i/(len(rows)-1);R.append([(Vector(c)+Vector((sin(tau*k/n)*rx*(1+fold*t*sin(k*2.6+1)),.0,cos(tau*k/n)*rz*(1+fold*t*sin(k*2.6+1)))),tint(pal,v+dv+.13*cos(tau*k/n-.5)+.07*sin(k*2.6+1)*t),b[0] if b else NODE[0]) for k in range(n)])
    for A,B in zip(R,R[1:]):
        for k in range(n):
            j=(k+1)%n;q=[B[k],B[j],A[j],A[k]];P=[a for a,_,_ in q];c=(Vector(rows[0][0])+Vector(rows[-1][0]))/2;N=(P[1]-P[0]).cross(P[2]-P[0]);m=sum(P,Vector((0,0,0)))/4;ax=(Vector(rows[-1][0])-Vector(rows[0][0])).normalized();o=(m-Vector(rows[0][0]));o-=ax*o.dot(ax)
            if N.dot(o)<0:q=q[::-1]
            add([a for a,_,_ in q],mat,[a for _,a,_ in q],reg='cloth',sm=sm,bn=[a for _,_,a in q])
    return R
def hole(R,pal='deep',v=.05,dy=0):
    """The dark inside of something with nobody in it."""
    c=sum((p for p,_,_ in R),Vector((0,0,0)))/len(R)+UP*dy
    for a,b in zip(R,R[1:]+R[:1]):
        q=[a[0],b[0],c];q=q if (q[1]-q[0]).cross(q[2]-q[0]).dot(UP if dy<=0 else -UP)>0 else q[::-1];add(q,'paint',tint(pal,v),reg='plain',ao=0,bn=[a[2],b[2],a[2]])
if want('hanger'):
    # ---------------------------------------------------------------- a coat with nobody in it. The hanger is still inside
    fresh();seed(21);bones({'root':((0,0,0),None),'coat':((0,.62,0),'root'),'top':((0,1.0,0),'coat'),'hemF':((0,.62,.05),'coat'),'hemB':((0,.62,-.05),'coat'),'armL':((.27,1.17,0),'top'),'armL2':((.40,.86,.02),'armL'),'armR':((-.27,1.17,0),'top'),'armR2':((-.40,.86,.02),'armR'),'hook':((0,1.26,0),'top'),'buttons':((0,.98,.26),'top'),'tails':((0,.66,-.2),'coat')})
    n=16;ys=[(1.265,.115,.10,'top',.10),(1.22,.24,.135,'top',.08),(1.13,.315,.18,'top',.04),(.98,.30,.21,'top',.0),(.82,.27,.205,'coat',-.03),(.68,.275,.215,'coat',-.02),(.48,.35,.28,None,-.04),(.26,.43,.35,None,-.07),(.05,.52,.43,None,-.12)]
    def pt(i,k):
        y,rx,rz,b,dv=ys[i];a=tau*k/n+pi/n;t=max(0,(.82-y)/.8);f=1+.10*t*sin(k*2.75+.6);p=Vector((sin(a)*rx*f,y+.03*t*sin(k*1.7),cos(a)*rz*f));bb=b or ('hemF' if cos(a)>0 else 'hemB');return p,tint('tint',.56+dv+.17*cos(a-.6)+.09*t*sin(k*2.75+.6)),bb
    with node('coat'):
        for i in range(len(ys)-1):
            for k in range(n):
                q=[pt(i+1,k),pt(i+1,k+1),pt(i,k+1),pt(i,k)];add([a for a,_,_ in q],'shutter',[a for _,a,_ in q],reg='cloth',sm=True,bn=[a for _,_,a in q])
        R=[pt(1,k) for k in range(n)];hole([(a,b,'top') for a,b,_ in R],'deep',.03,-.10)
        for z,sx in((.0,1),):                                             # down the front: one side lies over the other
            P=[(y,rz*(1+.012)) for y,_,rz,_,_ in ys[2:]]
            for (y0,z0),(y1,z1) in zip(P,P[1:]):b0='top' if y0>.9 else 'coat' if y0>.6 else 'hemF';b1='top' if y1>.9 else 'coat' if y1>.6 else 'hemF';add([(-.035-.03*(1-y1),y1,z1+.02),(.11+.05*(1-y1),y1,z1+.012),(.11+.05*(1-y0),y0,z0+.012),(-.035-.03*(1-y0),y0,z0+.02)],'shutter',[tint('tint',.62)]*2+[tint('tint',.70)]*2,reg='cloth',bn=[b1,b1,b0,b0])
    with node('top'):
        for sd in(-1,1):                                                  # a wide collar, turned up at the back, and lapels
            add([(sd*.03,1.0,.235),(sd*.20,1.10,.215),(sd*.23,1.22,.14),(sd*.10,1.25,.14)][::sd],'shutter',[tint('tint',.62),tint('tint',.78),tint('tint',.86),tint('tint',.7)],reg='cloth')
            A=[(0,1.24,-.16),(sd*.15,1.24,-.12),(sd*.25,1.22,.02),(sd*.215,1.21,.13)];Bb=[(0,1.45,-.17),(sd*.17,1.43,-.14),(sd*.30,1.36,.02),(sd*.27,1.25,.17)]
            for i in range(3):q=[A[i],A[i+1],Bb[i+1],Bb[i]];add(q[::-1] if sd>0 else q,'shutter',[tint('tint',.58)]*2+[tint('tint',.86)]*2,reg='cloth');add([Vector(p)+Vector((0,0,.012)) for p in(q if sd>0 else q[::-1])],'paint',[tint('cream',.5)]*2+[tint('cream',.74)]*2,reg='cloth')
        cut([(.10,.96),(.21,.98),(.205,1.02),(.10,1.0)],.232,.245,pal='cream',v=.85);tag((-.18,1.02,.225),1.15,l=.05)
    with node('coat'):
        for sd in(-1,1):cut([(sd*.12,.70),(sd*.25,.69),(sd*.255,.62),(sd*.12,.625)],.21 if sd<0 else .205,.245,mat='shutter',pal='tint',v=.78,reg='cloth')
        bar((-.27,.70,-.205),(.27,.70,-.205),.07,.02,mat='shutter',pal='tint',v=.78,reg='cloth')
    with node('hook'):tube([(0,1.2,0),(0,1.40,0),(.05,1.47,0),(.09,1.53,0),(.055,1.60,0),(-.02,1.59,0)],.017,pal='brass',v=.75,n=5);tube([(-.22,1.215,0),(0,1.29,0),(.22,1.215,0)],.018,pal='wood',v=.62,n=5)
    with node('buttons'):
        for x,y,r_ in((-.085,1.08,.050),(.085,1.08,.050)):cut(oval(x,y,r_,r_,10),.20,.245,pal='brass',v=.72);dot((x,y,.25),r_*.66,n=7,m=4)
        for y in(.90,.76):cut(oval(.03,y,.034,.034,8),.215,.24,pal='brass',v=.8)
    for nm,sd in(('L',1),('R',-1)):
        with node('arm'+nm):R0=cloth([((sd*.235,1.17,0),.085,.10,.06),((sd*.32,1.05,.0),.095,.105,.02),((sd*.40,.87,.02),.085,.09,-.03)],'tint',.58,inside=False)
        with node('arm'+nm+'2'):
            R1=cloth([((sd*.40,.88,.02),.087,.092,-.02),((sd*.44,.72,.05),.10,.10,-.02),((sd*.48,.56,.09),.128,.12,-.04)],'tint',.58);R2=cloth([((sd*.462,.64,.072),.128,.125,.14),((sd*.485,.545,.093),.142,.135,.2)],'tint',.62);hole([(a,b,c) for a,b,c in R1[-1]],'deep',.03,.06)
    out('check_hanger',1.5)
if want('umbrella'):
    # ---------------------------------------------------------------- open it's a shield, shut it's a spear
    fresh();seed(22);N_=8;Rr=.86;CY=1.22;B={'root':((0,0,0),None),'pole':((0,.62,0),'root')}
    def rp(i,k,dr=0):a=tau*i/N_;r_,d=((.03,0),(.50,.115),(.80,.33),(Rr,.47))[k];return Vector((sin(a)*(r_+dr),CY-d,cos(a)*(r_+dr)))
    for i in range(N_):B[f'rib{i}']=((sin(tau*i/N_)*.03,CY,cos(tau*i/N_)*.03),'pole');B[f'tip{i}']=(tuple(rp(i,1)),f'rib{i}')
    bones(B)
    with node('pole'):
        for i in range(N_):
            j=(i+1)%N_;am=tau*(i+.5)/N_
            for k in range(3):
                sh=lambda ii,kk:tint('tint',.62-.12*kk+.18*cos(tau*ii/N_-.7)+.08*(i%2));bn_=lambda ii,kk:'pole' if kk==0 else f'rib{ii}' if kk==1 else f'tip{ii}'
                P=[rp(i,k+1),rp(j,k+1),rp(j,k),rp(i,k)];add(P,'shutter',[sh(i,k+1),sh(j,k+1),sh(j,k),sh(i,k)],reg='cloth',bn=[bn_(i,k+1),bn_(j,k+1),bn_(j,k),bn_(i,k)],ao=.5)
            e0,e1=rp(i,3),rp(j,3);m=(e0+e1)/2;m=Vector((m.x*.93,m.y+.035,m.z*.93));add([e0+UP*.004,e1+UP*.004,e1-UP*.045,m-UP*.05,e0-UP*.045][::-1],'shutter',tint('tint',.86),reg='cloth',bn=[f'tip{i}',f'tip{j}',f'tip{j}',f'tip{i}',f'tip{i}'][::-1],ao=.3)
        tube([(0,.16,0),(0,CY+.17,0)],.024,pal='wood',v=.62,n=6);turn([(CY-.02,.06,.5),(CY+.03,.055,.75),(CY+.05,.028,.6),(CY+.17,.02,.7),(CY+.21,.004,.9)],n=8)
        tube([(0,.2,0,.032),(0,.10,0,.034),(.03,.03,0,.034),(.10,.012,0,.034),(.165,.05,0,.033),(.17,.13,0,.03),(.165,.17,0,.022)],.032,pal='wood',v=.58,n=7);turn([(.2,.036,.6),(.24,.04,.8),(.26,.03,.6)],n=8);turn([(.74,.045,.5),(.80,.05,.75),(.82,.03,.6)],n=8);tag((.03,.36,.03),1.5,l=.06)
    for i in range(N_):
        with node(f'rib{i}'):bar(rp(i,0)-UP*.03,rp(i,1)-UP*.02,.014,pal='brass',v=.7,ends=False,reg='plain');q=rp(i,1);bar(q-UP*.02,Vector((q.x*.1,.80,q.z*.1)).lerp(q,.45),.011,pal='brass',v=.56,ends=False,reg='plain')
        with node(f'tip{i}'):bar(rp(i,1)-UP*.02,rp(i,2)-UP*.02,.013,pal='brass',v=.7,ends=False,reg='plain');bar(rp(i,2)-UP*.02,rp(i,3)-UP*.02,.012,pal='brass',v=.7,ends=False,reg='plain');ball(rp(i,3)+Vector((0,-.02,0)),.024,v=.85,n=5,m=3)
    out('check_umbrella',1.45,ribs=N_)
def dustman(sc=1.0,big=False):
    """A tall man of gray dust, bent from carrying. Under his cap there's only dark. sc = size."""
    S=lambda x,y,z:Vector((x*sc,y*sc,z*sc));k0=len(faces);DV=.60
    with node('hips'):cloth([(S(0,.96,-.05),.20*sc,.16*sc,.0),(S(0,.80,-.06),.24*sc,.19*sc,-.04),(S(0,.66,-.05),.27*sc,.20*sc,-.10)],'leaf',.34,mat='paint',fold=.1)
    with node('chest'):
        R=cloth([(S(0,1.72,.10),.12*sc,.11*sc,.10),(S(0,1.66,.05),.27*sc,.17*sc,.06),(S(0,1.48,-.02),.32*sc,.23*sc,.02),(S(0,1.22,-.09),.27*sc,.22*sc,-.02),(S(0,.95,-.06),.225*sc,.18*sc,-.06)],'leaf',.38,mat='paint',fold=.05)      # his waistcoat
        for sd in(-1,1):tube([S(sd*.19,1.67,.12),S(sd*.23,1.46,.215),S(sd*.18,1.15,.165),S(sd*.17,.98,.13)],.024*sc,pal='wood',v=.42,n=4);tube([S(sd*.19,1.67,.12),S(sd*.22,1.60,-.12),S(sd*.12,1.25,-.30),S(sd*.12,.98,-.23)],.024*sc,pal='wood',v=.42,n=4)
        for y,z in((1.45,.215),(1.27,.145),(1.1,.13)):ball(S(0,y,z),.026*sc,v=.8,n=6,m=3)
        cloth([(S(0,1.80,.17),.085*sc,.085*sc,.12),(S(0,1.68,.10),.12*sc,.11*sc,.05)],'dust',DV,mat='paint',fold=0)
    with node('head'):                                                    # no face: a long soft shape, and the shade of the peak
        c=S(0,1.93,.26);rows=[]
        for t,rx,rz in((-.17,.07,.08),(-.11,.125,.13),(0,.145,.155),(.10,.13,.14)):rows.append([(c+Vector((sin(tau*i/11)*rx*sc,t*sc,cos(tau*i/11)*rz*sc)),tint('deep',.05) if t>-.13 and cos(tau*i/11)>.45 else tint('dust',DV+.02+t*.8+.12*cos(tau*i/11-.8))) for i in range(11)])
        loft(rows,'paint','cloth')
        for sd in(-1,1):ball(c+Vector((sd*.145*sc,-.01*sc,-.01*sc)),(.03*sc,.05*sc,.035*sc),pal='dust',v=DV,n=6,m=4)
        cy=c.y+.075*sc;turn([(0,.158*sc,.3),(.02*sc,.166*sc,.62),(.085*sc,.168*sc,.44),(.15*sc,.178*sc,.62),(.17*sc,.15*sc,.74),(.18*sc,.02*sc,.7)],pal='leaf',n=13,at=(c.x,cy,c.z-.01*sc),reg='cloth');turn([(.022*sc,.171*sc,.6),(.055*sc,.173*sc,.78)],n=13,at=(c.x,cy,c.z-.01*sc),caps=(False,False))
        P=[(sin(a)*.17*sc,cos(a)*.17*sc) for a in np.linspace(-1.15,1.15,9)];Q_=[(sin(a)*.235*sc,cos(a)*.285*sc) for a in np.linspace(-1.0,1.0,9)]
        for i in range(8):y=cy+.012*sc;add([(c.x+Q_[i][0],y-.05*sc,c.z+Q_[i][1]),(c.x+Q_[i+1][0],y-.05*sc,c.z+Q_[i+1][1]),(c.x+P[i+1][0],y,c.z+P[i+1][1]),(c.x+P[i][0],y,c.z+P[i][1])],'paint',[tint('iron',.5)]*2+[tint('iron',.3)]*2,reg='plain')
        cut([(-.055,.0),(.055,.0),(.055,.06),(0,.095),(-.055,.06)] if not big else oval(0,.045,.062,.062,8),0,.02,pal='brass',v=.85)
        for f in faces[-(8 if not big else 14):]:f['P']=[Vector((p.x*sc,p.y*sc+cy+.055*sc,p.z*sc+c.z+.165*sc)) for p in f['P']]
    for nm,sd in(('L',1),('R',-1)):
        with node('arm'+nm):cloth([(S(sd*.27,1.63,.05),.105*sc,.105*sc,.1),(S(sd*.355,1.45,.05),.10*sc,.10*sc,.04),(S(sd*.40,1.18,.02),.075*sc,.08*sc,-.02)],'dust',DV,mat='paint',fold=.05)
        with node('arm'+nm+'2'):
            cloth([(S(sd*.40,1.20,.02),.078*sc,.082*sc,.0),(S(sd*.395,1.02,.20),.07*sc,.07*sc,.0),(S(sd*.37,.90,.36),.055*sc,.055*sc,-.04)],'dust',DV,mat='paint',fold=.03);cloth([(S(sd*.375,.92,.34),.075*sc,.07*sc,.1),(S(sd*.368,.895,.38),.08*sc,.075*sc,.16)],'leaf',.42,mat='paint',fold=0)
            ball(S(sd*.355,.87,.45),(.07*sc,.05*sc,.09*sc),pal='cream',v=.72,n=8,m=5);[tube([S(sd*(.38-.035*i),.86,.50),S(sd*(.35-.035*i),.845,.585),S(sd*(.30-.035*i),.86,.62)],.021*sc,pal='cream',v=.78,n=4) for i in range(3)]      # white gloves, very large
        with node('leg'+nm):cloth([(S(sd*.125,.74,-.05),.125*sc,.13*sc,-.02),(S(sd*.14,.56,-.03),.105*sc,.11*sc,-.02),(S(sd*.14,.40,-.03),.09*sc,.095*sc,-.05)],'dust',DV-.08,mat='paint',fold=.05)
        with node('leg'+nm+'2'):
            cloth([(S(sd*.14,.41,-.03),.092*sc,.097*sc,-.04),(S(sd*.145,.22,-.05),.085*sc,.09*sc,-.05),(S(sd*.145,.09,-.05),.10*sc,.105*sc,-.10)],'dust',DV-.08,mat='paint',fold=.08);rows=[]
            for z,w_,h_ in((-.15,.055,.08),(-.10,.075,.115),(.02,.085,.12),(.13,.098,.095),(.20,.08,.075),(.235,.035,.04)):rows.append([(S(sd*.145+x*w_,max(0,y*h_),z),tint('wood',.30+.24*y+.08*(z>.1))) for x,y in((-1,0),(-1,.55),(-.6,.95),(.6,.95),(1,.55),(1,0),(0,0))])
            loft(rows,'paint','plain',(True,True))
    return k0
def manbones(sc=1.0):
    S=lambda x,y,z:(x*sc,y*sc,z*sc);B={'root':((0,0,0),None),'hips':(S(0,.80,-.05),'root'),'chest':(S(0,.98,-.06),'hips'),'head':(S(0,1.74,.14),'chest')}
    for nm,sd in(('L',1),('R',-1)):B.update({'arm'+nm:(S(sd*.28,1.62,.05),'chest'),'arm'+nm+'2':(S(sd*.40,1.19,.02),'arm'+nm),'leg'+nm:(S(sd*.13,.74,-.05),'hips'),'leg'+nm+'2':(S(sd*.14,.40,-.03),'leg'+nm)})
    return B
TR=[('wood',.56),('sea',.46),('plum',.44),('oak',.56),('leaf',.34),('brass',.52),('mint',.46)]
def luggage(w,h,d,p,v,k=0):
    if k%3==1:trunk(w,h*.72,d,p,v)
    else:case(w,h,d,p,v,straps=k%2==0,back=True);[rect(*sorted((sx*w/2,sx*(w/2-.07))),y0,y1,d/2+.012,'paint','brass',.62) for sx in(-1,1) for y0,y1 in((.0,.07),(h-.07,h))]
if want('porter'):
    # ---------------------------------------------------------------- the porter, and seven trunks that come off one by one
    fresh();seed(23);B=manbones();n=7;y=.97;Y=[]
    for i in range(n):h=(.30,.27,.24,.27,.22,.25,.20)[i];Y.append((y,h));y+=h+.012
    for i in range(n):B[f'trunk{i}']=((0,Y[i][0],.42),'root')
    bones(B);dustman()
    for i,(y,h) in enumerate(Y):
        w=(1.0,.86,.92,.74,.80,.62,.66)[i];p,v=TR[i]
        with node(f'trunk{i}'):
            with place((J(.05),y,.46+J(.02)),turn=J(.13)):FINE[0]=.8;luggage(w,h,.52-.03*(i%3),p,v,i);FINE[0]=1.0;[tag((J(w*.3),h*.55,.31),1.4,l=.07) for _ in range(1)]
    out('check_porter',2.3,trunks=n)
if want('head_porter'):
    # ---------------------------------------------------------------- the biggest of them, and on his back there's a whole room
    fresh();seed(24);sc=1.62;B=manbones(sc);bx,by,bz=0,1.62*sc,-.36*sc
    B.update({'room':((0,1.0*sc,-.30*sc),'chest'),'wall':((0,1.56,-1.52),'room'),'bed':((0,2.1,-1.05),'chest'),'cat':((.45,2.72,-1.0),'bed'),'lamp':((1.02,2.0,-1.0),'room'),'lampOn':((1.02,3.35,-1.0),'lamp')});bones(B);dustman(sc,True)
    with node('chest'):                                                   # straps, a brass badge he's very proud of, a watch chain
        for sd in(-1,1):tube([(sd*.30*sc,1.66*sc,.16),(sd*.30*sc,1.45*sc,.27*sc),(sd*.24*sc,1.12*sc,.20*sc),(sd*.32*sc,1.05*sc,-.2)],.055,pal='wood',v=.48,n=5);[ball((sd*.30*sc,1.45*sc,.30*sc),.05,v=.8,n=6,m=3)]
        with place((-.16*sc,1.50*sc,.245*sc),tilt=(-.25,0)):cut([(-.13,.0),(.13,.0),(.13,.13),(0,.21),(-.13,.13)],0,.035,pal='brass',v=.86);cut(oval(0,.08,.05,.05,8),.035,.045,pal='leaf',v=.3)
        tube([(.02,1.22*sc,.17*sc),(.12,1.16*sc,.19*sc),(.24,1.24*sc,.185*sc)],.012,v=.85,n=4);[ball((sd*.30*sc,1.70*sc,.04*sc),(.13,.05,.15),pal='brass',v=.75,n=8,m=4) for sd in(-1,1)]
    with node('room'):                                                    # the floor of the room he carries
        for i in range(5):bar((-1.35,1.96,-1.58+.24*i),(1.35,1.96,-1.58+.24*i),.235,.10,pal='oak',v=.55+J(.05))
        for x in(-1.1,1.1):bar((x,1.88,-1.6),(x,1.88,-.45),.14,.10,pal='oak',v=.4)
        for sd in(-1,1):tube([(sd*.95,1.86,-.45),(sd*.34*sc,1.66*sc,-.12*sc)],.045,pal='wood',v=.5,n=5);tube([(sd*.95,1.86,-1.4),(sd*.2*sc,1.0*sc,-.24*sc)],.045,pal='wood',v=.45,n=5)
    with node('wall'):                                                    # wallpaper with stripes, a picture of the sea, two hats on hooks, a window with somebody's evening in it
        cut([(-1.38,2.0),(1.38,2.0),(1.38,3.72),(1.2,3.86),(.75,3.80),(.3,3.95),(-.4,3.86),(-.9,3.98),(-1.38,3.80)],-1.64,-1.54,pal='mint',v=.44,reg='cloth',rim='wood',back=True);z=-1.535
        for i in range(8):x=-1.22+.35*i;rect(x-.045,x+.045,2.02,3.78,z,'paint','cream',.72,'cloth');[ball((x+.175,2.35+.42*k,z),(.045,.045,.01),pal='brass',v=.78,n=6,m=2) for k in range(4)]
        rect(-1.38,1.38,2.0,2.2,z+.012,'paint','oak',.5,'wood')
        with place((-.72,2.85,z+.03)):painting(0)
        cut([(.28,2.75),(.92,2.75),(.92,3.35),(.6,3.55),(.28,3.35)],z,z+.05,pal='wood',v=.56,reg='wood');q=[(.35,2.82),(.85,2.82),(.85,3.31),(.6,3.46),(.35,3.31)];add([(x,y,z+.056) for x,y in q],'glow',(1,1,1),uv=[px('pane',(x-.35)/.5,1-(y-2.82)/.64,GLOW) for x,y in q],ao=0);bar((.6,2.82,z+.07),(.6,3.46,z+.07),.03,pal='wood',v=.6);bar((.35,3.1,z+.07),(.85,3.1,z+.07),.03,pal='wood',v=.6);lamps((.6,3.1,z+.5),1.8,1)
    with node('bed'):                                                     # it was only a bed
        for x,h_ in((-1.02,1.02),(1.0,.62)):
            for zz in(-1.42,-.62):turn([(2.02,.05,.4),(2.05+h_*.9,.045,.6),(2.05+h_,.07,.8)],n=7,at=(x,0,zz))
            rock((x,2.12,-1.02),(.07,h_*.82,.8),'paint','wood',.52,.03,reg='wood',jit=0,along=(0,0,1))
        rock((0,2.18,-1.02),(2.0,.16,.82),'paint','cream',.62,.04,reg='cloth',jit=0);soft((.14,2.33,-1.02),(1.55,.20,.92),'paint','plum',.5);soft((-.70,2.34,-1.02),(.42,.18,.66),'paint','cream',.92)
        for i in range(5):x=-.42+.29*i;m,p,v=[('paint','brass',.66),('paint','mint',.62),('paint','cream',.86),('paint','sea',.55)][i%4];rect(x,x+.27,2.22,2.40,-.548,m,p,v,'cloth');add([(x,2.535,-.6),(x+.27,2.535,-.6),(x+.27,2.55,-1.4),(x,2.55,-1.4)],m,tint(p,v+.06),reg='cloth')
    with node('cat'):                                                     # stuffed. It's all right
        ball((.45,2.63,-1.0),(.24,.13,.17),pal='brass',v=.6,n=10,m=6);ball((.25,2.70,-.95),(.105,.095,.10),pal='brass',v=.66,n=9,m=6);[add([(.25+sd*.03-.035,2.77,-.95),(.25+sd*.07+.02,2.75,-.95),(.25+sd*.07,2.86,-.95)],'paint',tint('brass',.55),reg='plain') for sd in(-1,1)];tube([(.66,2.62,-1.0),(.76,2.66,-.88),(.66,2.68,-.78)],.035,pal='brass',v=.6,n=5);tag((.3,2.66,-.84),1.0,l=.02);[tube([(.21+.08*i,2.715,-.855),(.235+.08*i,2.705,-.85)],.008,pal='iron',v=.1,n=3) for i in(0,1)]
    with node('lamp'):turn([(2.01,.2,.4),(2.06,.21,.65),(2.1,.05,.5),(3.2,.035,.6)],n=9,at=(1.02,0,-1.0));turn([(3.12,.32,.34),(3.16,.33,.62),(3.36,.2,.5),(3.44,.06,.75)],pal='leaf',n=12,at=(1.02,0,-1.0))
    with node('lampOn'):dot((1.02,3.10,-1.0),.09,n=7,m=4);lamps((1.02,3.0,-.8),2.4,1.4)
    out('check_head_porter',3.4)
if want('moth'):
    # ---------------------------------------------------------------- as big as a dog, in a fur collar that isn't hers
    fresh();seed(25);bones({'root':((0,0,0),None),'body':((0,0,0),'root'),'headM':((0,.05,.26),'body'),'wingL':((.10,.08,.08),'body'),'wingR':((-.10,.08,.08),'body'),'hindL':((.10,.06,-.10),'body'),'hindR':((-.10,.06,-.10),'body'),'legs':((0,-.10,.08),'body')})
    with node('body'):
        rows=[]
        for i,(z,r_,y) in enumerate(((.24,.13,.03),(.12,.20,.03),(-.04,.21,.0),(-.20,.19,-.03),(-.36,.15,-.07),(-.50,.10,-.11),(-.60,.03,-.14))):rows.append([(Vector((sin(tau*k/11)*r_,y+cos(tau*k/11)*r_*.92,z)),tint('cream' if i%2==0 else 'brass',(.70 if i%2==0 else .56)+.18*cos(tau*k/11-.4))) for k in range(11)])
        loft(rows,'paint','cloth',(True,True))
        for i in range(16):a=tau*i/16;c=Vector((sin(a)*.19,.05+cos(a)*.18,.20));o=Vector((sin(a),cos(a),.35)).normalized();s=o.cross(Vector((0,0,1))).normalized()*.062;q=[c-s,c+s,c+o*(.15+.03*(i%2))+Vector((0,0,.03))];N=(q[1]-q[0]).cross(q[2]-q[0]);q=q if N.z>0 else q[::-1];add(q,'paint',[tint('tint',.62)]*2+[tint('tint',.98)],reg='cloth')
        turn([(-.05,.15,.6),(.0,.215,.8),(.05,.215,.92),(.09,.14,.8)],pal='tint',n=12,at=(0,0,0),reg='cloth');
        for f in faces[-60:]:
            if f['m']=='paint' and all(abs(p.y)<.1 and math.hypot(p.x,p.z)<.23 for p in f['P']):f['P']=[Vector((p.x,p.z+.05,.17+p.y)) for p in f['P']]
        tag((.10,-.10,.22),1.3,l=.02)
    with node('headM'):
        ball((0,.08,.36),(.125,.115,.12),pal='cream',v=.72,n=10,m=7)
        for sd in(-1,1):
            ball((sd*.085,.10,.425),.066,pal='deep',v=.16,n=9,m=6);ball((sd*.075,.135,.475),.019,pal='cream',v=1,n=5,m=3)
            A=[Vector((sd*.05,.17,.38)),Vector((sd*.12,.30,.44)),Vector((sd*.24,.38,.46)),Vector((sd*.33,.36,.42))];tube(A,.011,pal='wood',v=.6,n=4)
            for i in range(9):
                t=.2+.09*i;k=min(2,int(t*3));p=A[k].lerp(A[k+1],t*3-k)
                for u in(-1,1):e=p+Vector((sd*.02,.055*u,.05));add([p,p+Vector((sd*.024,0,0)),e],'paint',tint('cream',.82),reg='plain',ao=.3)
    def wing(P,sd,pal,v,rings,dy):
        """A wing cut from cloth, flat, with its pattern sewn on."""
        W=lambda x,z,y=0:(sd*x,dy+y+.04*x,z);c=Vector((sum(p[0] for p in P)/len(P),sum(p[1] for p in P)/len(P),0));L=[W(x,z) for x,z in P]
        for t in tessellate_polygon([[Vector((x,z,0)) for x,z in P]]):q=[Vector(L[i]) for i in t];q=q if (q[1]-q[0]).cross(q[2]-q[0]).y>0 else q[::-1];add(q,'shutter',[tint('tint',.50+.40*min(1,abs(p.x)/.9)) for p in q],reg='cloth',ao=.3)
        n_=len(P)
        for i in range(n_):                                               # a pale hem all around
            a,b=Vector((*P[i],0)),Vector((*P[(i+1)%n_],0));i0,i1=a.lerp(c,.13),b.lerp(c,.13);q=[Vector(W(p.x,p.y,.008)) for p in(a,b,i1,i0)];q=q if (q[1]-q[0]).cross(q[2]-q[0]).y>0 else q[::-1];add(q,'paint',tint('cream',.80-.10*(i%2)),reg='cloth',ao=.3)
        for x,z,r_ in rings:
            for k,(q_,p_,v_) in enumerate(((1,'cream',.86),(.74,'deep',.2),(.40,'brass',.8))):K=[Vector(W(x+cos(tau*j/10)*r_*q_,z+sin(tau*j/10)*r_*q_,.014+.005*k)) for j in range(10)];K=K if (K[1]-K[0]).cross(K[2]-K[0]).y>0 else K[::-1];add(K,'paint',tint(p_,v_),reg='plain',ao=0)
    F_=[(.02,.10),(.16,.30),(.46,.46),(.80,.47),(1.02,.34),(1.0,.14),(.86,.02),(.60,-.06),(.28,-.08),(.04,-.06)];H_=[(.02,.04),(.30,.06),(.62,.0),(.72,-.18),(.64,-.38),(.44,-.50),(.24,-.44),(.10,-.24)]
    for nm,sd in(('L',1),('R',-1)):
        with node('hind'+nm):wing(H_,sd,'tint',.5,[(.44,-.22,.13)],.045)
        with node('wing'+nm):wing(F_,sd,'tint',.5,[(.70,.24,.155),(.36,.20,.07)],.09);tube([(sd*.04,.10,.08),(sd*.42,.13,.41),(sd*.80,.14,.46)],.018,pal='cream',v=.8,n=4)
    with node('legs'):
        for sd in(-1,1):
            for z in(.16,.04,-.08):tube([(sd*.08,-.10,z),(sd*.20,-.18,z+.03),(sd*.17,-.33,z+.05)],.014,pal='wood',v=.45,n=4);ball((sd*.17,-.34,z+.06),.026,pal='cream',v=.8,n=5,m=3)
    out('check_moth',1.1,hover=True)
if want('string'):
    # ---------------------------------------------------------------- a ball of string on tiny legs
    fresh();seed(26);bones({'root':((0,0,0),None),'ball':((0,.44,0),'root'),'eyesS':((0,.50,.27),'root'),'legL':((.12,.20,.02),'root'),'legR':((-.12,.20,.02),'root'),'tail':((0,.60,-.26),'ball')})
    c=Vector((0,.44,0));R_=.285
    with node('ball'):
        ball(c,R_*.96,mat='shutter',pal='tint',v=.40,n=12,m=8,reg='cloth')
        for i in range(14):                                               # wound around and around
            a=Vector((sin(i*2.4)*.9,cos(i*1.7),sin(i*1.1+1))).normalized();s=a.orthogonal().normalized();u=a.cross(s);o=.13*sin(i*3.1);r_=R_*sqrt(max(.2,1-o*o/(R_*R_)*.6));tube([c+a*o+(s*cos(tau*k/11)+u*sin(tau*k/11))*(r_+.008) for k in range(12)],.029,mat='shutter',pal='tint',v=.62+.10*(i%3-1),n=4,caps=False,reg='cloth')
    with node('tail'):tube([(0,.62,-.24),(.05,.72,-.30),(-.02,.78,-.38),(.06,.74,-.46)],.022,mat='shutter',pal='tint',v=.8,n=5,reg='cloth')
    with node('eyesS'):
        for sd in(-1,1):cut(oval(sd*.092,.50,.062,.062,10),.25,.292,pal='cream',v=.92);[cut(oval(sd*.092+dx,.50+dy,.012,.012,5),.292,.296,pal='iron',v=.1) for dx in(-.02,.02) for dy in(-.02,.02)]       # two buttons, sewn on
    for nm,sd in(('L',1),('R',-1)):
        with node('leg'+nm):
            tube([(sd*.12,.24,.02),(sd*.125,.10,.02)],.026,pal='wood',v=.5,n=5);rows=[]
            for z,w_,h_ in((-.05,.035,.05),(.0,.05,.075),(.08,.055,.065),(.125,.03,.035)):rows.append([(Vector((sd*.125+x*w_,max(0,y*h_),z)),tint('wood',.34+.26*y)) for x,y in((-1,0),(-1,.6),(0,1),(1,.6),(1,0))])
            loft(rows,'paint','plain',(True,True))
    out('check_string',.75)
if want('trunk'):
    fresh();seed(27);w,h,d=.86,.46,.52;rock((0,0,0),(w,h,d),'shutter','tint',.6,.03,reg='plain',jit=.004,bottom=True)
    for x in(-.25,.25):
        for z in(d/2+.008,-d/2-.008):q=[(x-.035,.0,z),(x+.035,.0,z),(x+.035,h,z),(x-.035,h,z)];add(q if z>0 else q[::-1],'paint',tint('oak',.36),reg='plain')
        add([(x-.035,h+.008,d/2),(x+.035,h+.008,d/2),(x+.035,h+.008,-d/2),(x-.035,h+.008,-d/2)],'paint',tint('oak',.5),reg='plain');rect(x-.05,x+.05,h*.6,h*.6+.07,d/2+.016,'paint','brass',.8)
    for sx in(-1,1):
        for y0,y1 in((0,.08),(h-.08,h)):rect(*sorted((sx*w/2,sx*(w/2-.09))),y0,y1,d/2+.012,'paint','brass',.66)
    tube([(-.12,h,0),(-.09,h+.07,0),(.09,h+.07,0),(.12,h,0)],.02,pal='wood',v=.45,n=4);tag((.14,h*.5,d/2+.03),1.5,l=.05);finish('check_trunk',ground=False,floor=False,reach=.3)
if want('lettuce'):
    fresh();seed(28);rock((0,0,0),(.46,.26,.36),'paint','cream',.6,.02,reg='plain',jit=.004,bottom=True);[rect(x-.012,x+.012,0,.26,.186,'paint','leaf',.4) for x in(-.1,.1)];tag((.0,.2,.2),2.2,l=.0)
    for i in range(12):a=i*2.4;q=.05+.012*i;card((cos(a)*q,.33+.05*sin(i),sin(a)*q),.26,'leaf',.8-.02*i,face=Vector((cos(a)*.7,.8,sin(a)*.7)))
    ball((0,.33,0),(.12,.10,.12),pal='mint',v=.75,n=8,m=5);finish('check_lettuce',ground=False,floor=False,reach=.3)
