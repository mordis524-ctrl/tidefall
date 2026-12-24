from kit import *
W=GLOW['warrior'];C=math.cos;S=math.sin;PI=math.pi
def steel(lift=.05,self=.26,band=.17):return paint('steel',STEEL,.30,.2,edge='#ffffff',noise=.035,scale=5,band=band,lift=lift,self=self)
def gold():return paint('gold',GOLD,.28,.35,edge='#fff6cf',noise=.05)
def hot(name,path,off,rad,s=1.5):
    """a thin white-hot line along a cutting edge"""
    tube(name,[Vector(p)+Vector(o) for p,o in zip(path,off)],rad,glow(name,'#fff0bd',s),8,line=0)
def hide():return paint('hide',LEATHER,.6,noise=.16,scale=14)
def hilt(o,d,s=1.,grip=.36,guard=.23):
    """guard, wrapped grip and pommel. o = where the blade starts, d = the way the blade points"""
    o=Vector(o);d=Vector(d).normalized();x=d.cross(Vector((0,0,1))).normalized();g=gold()
    n=13;pa=[o+x*guard*s*t+d*(.07*abs(t)**2.2-.01)*s for t in np.linspace(-1,1,n)]
    tube('guard',pa,[(.052+.030*abs(t)**3)*s for t in np.linspace(-1,1,n)],g,8,smooth=False,bevel=.008)
    ball('jewel',o+Vector((0,0,.075*s))+d*.0,.055*s,paint('ruby',RED,.12,edge='#ffd9c0'),line=.01)
    e=o-d*grip*s;tube('grip',[o-d*.03*s,o-d*grip*.5*s,e],[.046*s,.054*s,.046*s],hide(),14)
    for i in range(5):
        c=o-d*(.07+i*(grip-.08)/5)*s;tube(f'wrap{i}',[c-d*.014*s-x*.0,c+d*.014*s],[.062*s]*2,hide(),14,line=.006)
    ball('pommel',e-d*.055*s,.082*s,g)
def cleave():
    studio();back(at=(.22,-.05))
    a=math.radians(47);d=Vector((C(a),S(a),0));o=Vector((-.33,-.36,.14));L=1.36
    side=Vector((S(a),-C(a),0))
    tn=[*np.linspace(0,.80,9),.85,.89,.92,.945,.965,.985,1.0];pts=[o+d*L*t for t in tn]
    def w(i):                      # nearly parallel edges, then a clean point
        t=tn[int(round(i*(len(tn)-1)))];p=max(0,(t-.80)/.20);return (.112-.020*t)*(1-p**1.55)+.0015
    blade('blade',pts,w,.055,steel(.07),sec=FULLER,thin=.07,line=.016)
    n=len(tn)-1;hot('edge',pts,[side*w(q/n) for q in range(n+1)],[.010]*(n+1),1.35)
    hilt(o,d,1.02,.36,.29)
    def arc(r0,r1,a0,a1,z,cx=-.16,cy=.08):
        def f(u,v):
            t=math.radians(a0+(a1-a0)*u);th=(math.sin(PI*min(1,u*.93)**1.7)**.8)*(r1-r0)
            r=r1-(1-v)*th;return (cx+r*C(t),cy+r*S(t),z-.22*(1-u))
        return f
    sweep('slash',arc(.60,1.02,-122,42,-.05),W,strength=1.12,fade=(.02,.40,.98,1.06),streak=9)
    sweep('slash2',arc(.92,1.05,-100,41,-.02),(W[0],W[0],W[1]),strength=1.25,fade=(.10,.55,.98,1.06),streak=4,seed=3)
    shards([((.66*C(t)-.02,.66*S(t)-.02,.1),(-S(t)*1+C(t)*.5,C(t)+S(t)*.5,0),l,.022) for t,l in ((-1.5,.13),(-1.05,.18),(-.62,.12),(-.12,.15),(-1.9,.1))],glow('sp',W[0],1.4))
def spin():
    studio();back(at=(0,0),hr=.7,hk=.55);R=.585
    a0=math.radians(236);span=math.radians(286)
    def P(u,r=R,z=.0):t=a0-span*u;return Vector((r*C(t),r*S(t),z))
    pts=[P(u) for u in np.linspace(0,1,64)]
    def w(t):
        p=max(0,(t-.70)/.30);k=(1-.12*t)*(1-p**1.7);return (.088*k+.001,.108*k+.001)   # outer, inner
    blade('ring',pts,w,.055,steel(.07),sec=FULLER,thin=.06,line=.013);hot('edge',pts,[-(Vector((p.x,p.y,0)).normalized())*-w(q)[0] for p,q in zip(pts,np.linspace(0,1,64))],[.010*(1-.5*q) for q in np.linspace(0,1,64)]);d=(pts[1]-pts[0]).normalized();hilt(pts[0]+Vector((0,0,.03)),d,1.0,.27,.21)
    def arc(r0,r1,a,b,z):
        def f(u,v):
            t=math.radians(a+(b-a)*u);th=math.sin(PI*u**1.5)**.8*(r1-r0);r=r1-(1-v)*th;return (r*C(t),r*S(t),z)
        return f
    for i,(a,b) in enumerate(((235,105),(115,-15),(-5,-135))):
        sweep(f's{i}',arc(.70,.90-.0*i,a,b,-.10+i*.02),W,strength=1.12,streak=7,seed=i,fade=(0,.45,.95,1.0))
        def arm(u,v,i=i):
            r=.05+.31*u**.8-(1-v)*.10*math.sin(PI*u)**.8;q=math.radians(i*120+40-200*u);return (r*C(q),r*S(q),-.16)
        sweep(f'i{i}',arm,W,strength=1.05,streak=4,seed=i+5,fade=(0,.35,.9,1.0),dens=.95)
    shards([((.86*C(t),.86*S(t),.12),(S(t),-C(t),0),l,.02) for t,l in ((.05,.16),(2.15,.16),(4.15,.14))],glow('sp',W[0],1.4))
def loft(name,secs,mat,seg=40,p=2.4,keel=0,**k):
    """secs: (center, side half width, up half height, forward tilt in degrees of the up direction)"""
    v=[];f=[]
    for c,a,b,t in secs:
        u=Vector((C(math.radians(t)),S(math.radians(t)),0));z=Vector((0,0,1))
        for j in range(seg):
            q=2*PI*j/seg;x=abs(C(q))**(2/p)*(1 if C(q)>=0 else -1);y=abs(S(q))**(2/p)*(1 if S(q)>=0 else -1);y*=1+keel*max(0,S(q))**9;x*=1-.35*(keel>0)*max(0,S(q))**3;v.append(Vector(c)+z*x*a+u*y*b)
    n=len(secs)
    for i in range(n-1):
        for j in range(seg):f.append((i*seg+j,i*seg+(j+1)%seg,(i+1)*seg+(j+1)%seg,(i+1)*seg+j))
    f+=[tuple(range(seg))[::-1],tuple(range((n-1)*seg,n*seg))];return obj(name,v,f,mat,True,**k)
def jump():
    studio();back(at=(.1,-.35),hr=.9,hk=.55)
    from scipy.spatial import Voronoi
    G=pivot((26,0,0),(0,-.565,-.06));rng=np.random.default_rng(11)
    pts=[(0,0)]
    for r,n,j in ((.27,6,.1),(.56,9,.13),(.82,13,.12)):
        for i in range(n):
            a=2*PI*(i+rng.uniform(-.34,.34))/n;q=r+rng.uniform(-.06,.06)*1.;pts.append((q*C(a),q*S(a)))
    far=[(1.14*C(a),1.14*S(a)) for a in np.linspace(0,2*PI,20)[:-1]];V=Voronoi(np.array(pts+far));st=paint('stone',['#0d0920','#1f1a3c','#3a3360','#5f5680','#9a8fa8'],.8,noise=.12,scale=9)
    for i,(x,y) in enumerate(pts):
        reg=V.regions[V.point_region[i]]
        if -1 in reg or not reg:continue
        q=np.array([V.vertices[k] for k in reg]);c=q.mean(0);a=np.arctan2(*(q-c).T[::-1]);q=q[np.argsort(a)]
        rr=np.linalg.norm(q,axis=1);q=q*np.minimum(1,.93/np.maximum(rr,1e-6))[:,None];r=math.hypot(*c)
        q=c+(q-c)*(1-.040/max(.08,np.linalg.norm(q-c,axis=1).mean()))
        bk=max(0,c[1])*1.;up=max(0,.24-abs(r-.62))*(.25+1.9*bk);lift=up*rng.uniform(.7,1.1)-.05*max(0,1-r/.35);dirn=np.array([c[0],c[1]])/(r+1e-6);tilt=up*2.0
        h=.07;v=[];m=len(q)
        for top in (0,1):
            for a in q:
                s=np.dot(a-c,dirn);v.append((a[0]+(dirn[0]*up*.05),(lift+s*tilt+(0 if top else -h)),-(a[1]+dirn[1]*up*.05)))
        f=[tuple(range(m)),tuple(range(m,2*m))]+[(k,(k+1)%m,m+(k+1)%m,m+k) for k in range(m)]
        obj(f'slab{i}',v,f,st,par=G,bevel=.016,line=.012)
    lava=N('under');co=lava.n('TexCoord').outputs['Object'];l=lava.n('VectorMath',operation='LENGTH',ins={0:co}).outputs['Value']
    m=lava.end(lava.n('Emission',ins={'Color':lava.ramp(l,[(0,W[0]),(.45,W[1]),(.8,W[2]),(1,'#7a1f0a')]),'Strength':1.25}).outputs[0])
    n=40;obj('under',[(0,-.055,0)]+[(.92*C(2*PI*i/n),-.055,.92*S(2*PI*i/n)) for i in range(n)],[(0,1+i,1+(i+1)%n) for i in range(n)],m,par=G,line=0)
    # the boot: one true side outline (shin and instep in front, calf, heel and sole behind), every plate is a slice of it
    B=pivot((0,0,0),(-.21,-.13,.10),1.30);B.rotation_mode='YXZ';B.rotation_euler=(math.radians(20),math.radians(-27),math.radians(-3))
    s=steel(.05,.30,.05);g=gold();h=hide()
    #        front x,y      back x,y      half width
    SEC=[(( .165,1.00),(-.270, .97),.205),(( .125, .82),(-.265, .80),.195),(( .085, .62),(-.262, .58),.190),(( .055, .42),(-.235, .38),.168),
         (( .045, .25),(-.195, .20),.140),(( .065, .12),(-.180, .04),.130),(( .130, .02),(-.205,-.10),.140),(( .235,-.055),(-.190,-.215),.155),
         (( .350,-.105),(-.030,-.235),.172),(( .465,-.140),( .170,-.235),.182),(( .570,-.168),( .370,-.235),.165),(( .660,-.195),( .540,-.235),.115),(( .715,-.220),( .690,-.236),.035)]
    sh=lambda y:.25+(y-.25)*.66 if y>.25 else y                      # a shorter leg, so the foot is what you see
    SEC=[((a_[0],sh(a_[1])),(b_[0],sh(b_[1])),w_) for a_,b_,w_ in SEC]
    def at(k):
        k=max(0,min(len(SEC)-1.0001,k));n=int(k);f=k-n;p=[SEC[max(0,min(len(SEC)-1,n+d))] for d in (-1,0,1,2)]
        cr=lambda a,b,c,d:b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)))
        v=[cr(*[w_ for w_ in z]) for z in zip(*[(*x[0],*x[1],x[2]) for x in p])];return Vector((v[0],v[1],0)),Vector((v[2],v[3],0)),max(.02,v[4])
    def plate(name,k0,k1,off,mat,lip=0.,n=9,keel=.10,line=.013,seg=44):
        """a slice of the outline from k0 to k1, pushed out by off; lip flares its lower edge"""
        v=[];f=[]
        for r in range(n):
            u=r/(n-1);F,K,w=at(k0+(k1-k0)*u);o_=off+lip*max(0,(u-.55)/.45)**2;c=(F+K)/2;d=(F-K)/2;L=d.length;dn=d/max(L,1e-6)
            for m in range(seg):
                q_=2*PI*m/seg;cs,sn=C(q_),S(q_);fr=max(0,sn)
                x=abs(cs)**.86*(1 if cs>=0 else -1)*(w+o_)*(1-.16*fr**2);y=sn*(L+o_)+keel*L*fr**10
                v.append(c+dn*y+Vector((0,0,x)))
        for r in range(n-1):
            for m in range(seg):f.append((r*seg+m,r*seg+(m+1)%seg,(r+1)*seg+(m+1)%seg,(r+1)*seg+m))
        f+=[tuple(range(seg))[::-1],tuple(range((n-1)*seg,n*seg))];return obj(name,v,f,mat,True,par=B,line=line)
    plate('under',.1,11.6,-.004,h,n=30,line=0)
    plate('greave',.55,4.05,.022,s,lip=.018,n=16,keel=.16)
    plate('calf_edge',3.93,4.10,.040,g,n=4,keel=.16,line=.010)
    plate('cuff',-.0,.95,.040,s,lip=.012,n=8,keel=.20,line=.016)
    plate('cuff_top',-.0,.16,.062,g,n=4,keel=.20,line=.011);plate('cuff_low',.84,1.00,.062,g,n=4,keel=.20,line=.011)
    plate('hole',.0,.02,.018,paint('in',['#0d0720','#1d1033','#2d1a40'],.8),n=2,keel=.2,line=0)
    plate('strap',2.30,2.62,.050,h,n=4,keel=.16,line=.011)
    F,K,w=at(2.46);ball('buckle',(F+K)/2+Vector((.03,0,w+.045)),.040,g,par=B,line=.009)
    for n_,(k0,k1) in enumerate(((4.20,5.20),(5.00,6.05),(5.85,6.95))):                       # ankle: three small plates that let it bend
        plate(f'ank{n_}',k0,k1,.016+.005*n_,s,lip=.020,keel=.10,line=.012)
    for n_,(k0,k1) in enumerate(((6.75,7.95),(7.75,8.85),(8.65,9.75))):                        # top of the foot
        plate(f'foot{n_}',k0,k1,.030-.004*n_,s,lip=.016,keel=.14,line=.012);plate(f'fg{n_}',k1-.16,k1+.02,.050-.004*n_,g,n=4,keel=.14,line=.009)
    plate('toe',9.6,11.95,.016,s,n=12,keel=.16,line=.013)
    # a thick sole with a heel, flat on the ground
    out=[(-.235,-.215),(-.245,-.330),(-.020,-.330),(.010,-.285),(.300,-.290),(.560,-.285),(.730,-.250),(.735,-.215),(.45,-.205),(.0,-.205)]
    wd=lambda x:float(np.interp(x,[-.245,-.18,0,.2,.42,.58,.70,.735],[.10,.165,.165,.185,.200,.165,.07,.03]))
    xs=np.linspace(-.244,.733,34);top=[-.212]*34;bot=[float(np.interp(x,[-.245,-.03,.005,.30,.56,.735],[-.330,-.330,-.285,-.290,-.285,-.245])) for x in xs]
    loft('sole',[((x,(y0+y1)/2,0),wd(x),(y0-y1)/2,90) for x,y0,y1 in zip(xs,top,bot)],h,par=B,p=5,line=.014)
    F,K,w=at(.52);ball('gem',(F+K)/2+Vector((.02,0,w+.045)),.050,paint('ruby',RED,.12,edge='#ffd9c0'),par=B,line=.012)
    F,K,w=at(5.6);ball('hinge',(F+K)/2+Vector((-.01,.0,w+.030)),.040,g,par=B,line=.010)
    # speed lines falling with it
    def fall(x,wd,y0,y1,z):
        return lambda u,v:(x+(v-.5)*wd*(1-.6*(1-u))+.10*(1-u),y0+(y1-y0)*u,z)
    for i,(x,wd,y0,y1,z) in enumerate(((-.70,.13,.70,.14,-.25),(.40,.19,.95,.30,-.25),(.60,.09,.75,.36,-.2))):
        sweep(f'fall{i}',fall(x,wd,y0,y1,z),W,strength=1.05,streak=5,seed=i,fade=(0,.75,.9,1),hard=.22,n=50,dens=.9)
    # dust ring and stones in the air
    def ring(r0,r1,z,a0,a1):
        def f(u,v):
            t=math.radians(a0+(a1-a0)*u);r=r0+(r1-r0)*v;p=Vector((r*C(t),0,r*S(t)));p.rotate(Euler((math.radians(27),0,0)));return p+Vector((0,-.44,z))
        return f
    for i,(x,y,sz) in enumerate(((-.68,.02,.085),(.70,.08,.10),(.56,.40,.055),(-.80,.28,.045))):
        q=np.random.default_rng(i+3).normal(size=(9,3));q/=np.linalg.norm(q,axis=1)[:,None]
        from scipy.spatial import ConvexHull
        obj(f'fly{i}',q*sz*[1,.8,.9]+[x,y,.15],[tuple(int(a) for a in t) for t in ConvexHull(q).simplices],st,line=.012)
    # light bursting out from under the foot
    for k_,(a_,l_,w_) in enumerate(((176,.92,.15),(160,.84,.13),(143,.72,.10),(4,.94,.15),(20,.92,.14),(35,.80,.12),(50,.62,.09))):
        r_=math.radians(a_);dx,dy=C(r_),S(r_)
        def ray(u,v,dx=dx,dy=dy,l_=l_,w_=w_):
            z=(v-.5)*w_*(.25+u)*(1-u**4)*1.8;p=.22+(l_-.22)*u;return (-.02+dx*p-dy*z,-.36+dy*p+dx*z,-.32)
        sweep(f'ray{k_}',ray,W,strength=1.3,streak=3,seed=k_,fade=(-.2,.0,.55,1.0),hard=.1,n=30)
    shards([((x,y,.2),(x*1.2,1,0),l,.02) for x,y,l in ((-.42,-.02,.17),(.36,-.06,.18),(-.30,.2,.10),(.62,-.10,.14),(-.72,.08,.12),(.30,.24,.1))],glow('sp',W[0],1.4))
def warcry():
    studio();back(at=(.25,.15),hr=.9,hk=.8)
    P=[];n=46
    for i in range(n):   # mouthpiece bottom left, down and round, the bell opens to the upper right
        t=i/(n-1);b=(1-t)**3,3*t*(1-t)**2,3*t*t*(1-t),t**3
        q=[(-.70,.34,-.10),(-.86,-.62,-.10),(-.16,-.88,-.22),(.13,-.10,.30)];P.append(sum((Vector(a)*w for a,w in zip(q,b)),Vector()))
    r=[.050+.205*(i/(n-1))**1.25+.085*max(0,(i/(n-1)-.86)/.14)**2 for i in range(n)]
    tube('horn',P,r,paint('horn',BONE,.4,noise=.20,scale=7,edge='#ffffff'),36,caps=False,line=.018)
    g=gold();PP,T,_=frames(P)
    def band(i,w,e,m=None):
        c,t=PP[i],T[i];R=r[i];lathe(f'band{i}',[(R*.9,-w),(R+e*.7,-w),(R+e,-w*.5),(R+e,w*.5),(R+e*.7,w),(R*.9,w)],m or g,c,t,36,line=.012)
    band(4,.045,.032);band(15,.035,.030);band(27,.045,.036);band(37,.034,.034)
    ax=(P[-1]-P[-3]).normalized();c=P[-1];R=r[-1]
    lathe('lip',[(R*.90,-.05),(R+.035,-.055),(R+.062,.0),(R+.045,.05),(R*.90,.055)],g,c,ax,40,caps=False)
    lathe('mouth',[(.05,-.10),(.068,-.07),(.078,.0),(.105,.05),(.10,.075),(.0,.06)],g,P[0],-T[0],24)
    k=N('throat');pos=k.n('NewGeometry').outputs['Position']
    cr=k.n('VectorMath',operation='CROSS_PRODUCT',ins={0:k.n('VectorMath',operation='SUBTRACT',ins={0:pos,1:c}).outputs[0],1:ax}).outputs[0]
    q=k.math('DIVIDE',k.n('VectorMath',operation='LENGTH',ins={0:cr}).outputs['Value'],R)
    m=k.end(k.n('Emission',ins={'Color':k.ramp(q,[(0,'#fff3c0'),(.22,'#ffc24a'),(.48,'#c8481a'),(.72,'#571531'),(.92,'#2a0d2c')]),'Strength':1.15}).outputs[0])
    lathe('throat',[(R*.90,.030),(R*.80,.005),(R*.62,-.05),(R*.45,-.12),(R*.001,-.20)],m,c,ax,40,line=0)
    for i,t in ((9,0),(32,0)):pass
    # red cord and tassel
    cord=paint('cord',RED,.6,noise=.1);a,b=PP[15],PP[27]
    pts=[a.lerp(b,t)+Vector((0,-.02-.30*math.sin(PI*t)-.02,.20)) for t in np.linspace(0,1,17)]
    tube('cord',pts,.027,cord,10,line=.010)
    u=ax.orthogonal().normalized();w=ax.cross(u)
    for i,(z,q,th) in enumerate(((.20,.40,.036),(.38,.56,.038),(.56,.73,.036))):
        def f(u_,v_,z=z,q=q,th=th):
            t=2*PI*u_;rr=q+(v_-.5)*th*2.4;return c+ax*(z+.03*v_)+(u*C(t)+w*S(t))*rr
        o=sweep(f'ring{i}',f,W,strength=1.15,streak=2,fade=(-2,-1,2,3),hard=.28,m=8,dens=1-.12*i)
    shards([(c+ax*z+(u*C(t)+w*S(t))*q,ax*1.+(u*C(t)+w*S(t))*.45,l,.022) for z,q,t,l in ((.30,.30,.6,.2),(.42,.26,2.6,.2),(.40,.32,4.4,.2),(.52,.50,.2,.16),(.54,.46,3.4,.16),(.5,.5,5.4,.16))],glow('sp',W[0],1.4))
def dodge():
    D=GLOW['shared'];studio('#8fd0ff');back('#33407e','#1a1d4d','#0a0a24','#4f8fe0',(0,0),.55,.85)
    q=[Vector(a) for a in ((-.60,-.66,.05),(-.34,-.20,.10),(.02,.42,.10),(.56,.70,.0))]
    def B(t):return q[0]*(1-t)**3+q[1]*3*t*(1-t)**2+q[2]*3*t*t*(1-t)+q[3]*t**3
    def T(t):return (B(min(1,t+.01))-B(max(0,t-.01))).normalized()
    cols=['#1c2470','#2f62bd','#7dbcf0','#d6f0ff','#ffffff'];tip=['#10154f','#1d479f','#2f8ad8','#74cdf6','#d9f6ff']
    va=paint('vane',cols,.5,noise=.04,rim='#7fd0ff',edge='#ffffff',self=.36,lift=.09);vt=paint('tip',tip,.5,noise=.04,rim='#7fd0ff',edge='#ffffff',self=.36,lift=.09)
    vm=paint('mid',[tuple((x+y)/2 for x,y in zip(lin(a),lin(b))) for a,b in zip(cols,tip)],.5,noise=.04,rim='#7fd0ff',edge='#ffffff',self=.36,lift=.09)
    n=17;rng=np.random.default_rng(5)
    for side in (1,-1):
        for i in range(n):
            t=.24+.74*i/(n-1);o=B(t);d=T(t);x=d.cross(Vector((0,0,1))).normalized()*side
            sp=.30*math.sin(PI*min(1,(t-.17)/.86)**.8)**.8*(1. if side>0 else .84)+.03;ang=.95-.45*(i/(n-1))
            dr=(x*C(ang)*1.+d*S(ang)*1.25).normalized();L=sp*1.45*(1+rng.uniform(-.05,.05))
            if (side,i) in ((1,5),(1,11),(-1,8)):L*=.80
            path=[o+dr*L*k+d*(-.10*L*(k**2)) +Vector((0,0,.05*math.sin(PI*k)-.05*k+.004*i)) for k in np.linspace(0,1,7)]
            blade(f'b{side}{i}',path,lambda k:(.056 if i<n-6 else .064)*(1-.75*k**4),.020,vm if i in (n-8,n-7,n-6) else vt if i>n-6 else va,line=.010)
    tube('quill',[B(t)+Vector((0,0,.055)) for t in np.linspace(0,.96,24)],[.032*(1-.75*t) for t in np.linspace(0,1,24)],paint('quill',GOLD,.35,rim='#7fd0ff'),12,line=.010)
    def spiral(a0,a1,r0,r1,th,zf,ty=.42,rot=-32):
        def f(u,v):
            t=math.radians(a0+(a1-a0)*u);r=r0+(r1-r0)*u-(1-v)*th*math.sin(PI*u)**.7
            p=Vector((r*C(t),r*S(t)*ty,-r*S(t)*zf));p.rotate(Euler((0,0,math.radians(rot))));return p+Vector((0,-.02,0))
        return f
    sweep('w1',spiral(150,520,.98,.80,.30,.75),D,strength=1.0,streak=8,fade=(0,.25,.9,1.02),n=200)
    sweep('w2',spiral(-20,300,.72,.60,.18,.75,.46),D,strength=1.05,streak=6,fade=(0,.3,.9,1.02),n=200,seed=4)
    shards([((x,y,.3),(dx,dy,0),l,.018) for x,y,dx,dy,l in ((-.72,.30,1,.5,.15),(-.42,.62,1,.5,.18),(.74,-.18,1,.4,.15),(.30,-.62,1,.5,.18),(-.80,-.10,.8,.6,.1))],glow('sp',D[0],1.3))
if __name__=='__main__':
    a=sys.argv[1:];px=int(a[1]) if len(a)>1 else 512;sm=int(a[2]) if len(a)>2 else 32
    for n in (a[0].split(',') if a else ['cleave','spin','jump','warcry','dodge']):globals()[n]();shoot(n,px,sm);print('done',n,flush=True)
