"""Bellwake Vale: sea green enamel letters set in gold, with bells and blossom, over the pink valley in long evening light."""
from green import *
G0=-3.1; PINK='7a1258 b8246c ec4a86 ff86ab ffbccb fff1ec'; WHITE='a04a90 d886b4 f5b4c8 ffd9d8 fff0e6 fffdf8'; GRASS='113a50 1b6458 3f9a58 86c558 cfe370 fff2ac'
def build(samples,bells=True,apart=0):          # bells=False: the redesigned Vale's own card (place_newvale.py). apart = how far the two big trees step aside
    begin(33,(0,-.85),(0,.12),samples=samples)
    world(even('ffd9a8 ffcfa0 ffb7a8 f59ac2 b98be0 7f8fe8 5f86e0'),1.0,('b9b4f0',.85))
    add_ramp('meadow',GRASS); add_ramp('dusk','3a1a5c 6a3390 9a55b4 cf83c0 f7b4bc ffe6c8')
    LT=words([dict(text='Bellwake',font='berkshire-swash',width=12.3,y=.62,arc=.16,jig=.014,gap=.035,kern={6:-.12},grow={0:1.10},seed=2),dict(text='Vale',font='berkshire-swash',width=7.0,y=-2.50,jig=.012,gap=.03,grow={0:1.10},seed=5)])
    fat=.03; q=Sheet(LT); din=np.maximum(q.sd+fat,0); n=q.noise(1.2,3,seed=3); f=q.noise(5,3,seed=5,sx=.6,sy=1.5)
    v=np.clip(.45+.42*(q.v-.4)+.26*(n-.5)+.12*(f-.5)-.10*np.exp(-(din/.06)**2),0,1); c=ramp(v,even('0a2d6e 0b5c94 0f97a8 39d0b8 a4f3d0 f4ffe8'))
    ph=q.y*7.5+1.5*np.sin(q.x*1.7+q.y*.8)+.9*np.sin(q.x*3.1-1); wind=np.exp(-(np.sin(ph)/.13)**2)*step(.50,.62,q.noise(.9,2,seed=9))*step(.05,.10,din)      # thin gold lines of wind
    pet=np.zeros((q.h,q.w),np.float32); core=pet.copy(); rg=np.random.default_rng(8)
    for _ in range(150):
        x,y,r,a0=rg.uniform(-6.6,6.6),rg.uniform(-3.2,3.6),rg.uniform(.07,.13),rg.random()*6; X,Y=(x+8)*q.PX,(4.5-y)*q.PX
        for j in range(5): a=a0+j*tau/5; cv2.ellipse(pet,((float(X+cos(a)*r*.62*q.PX),float(Y+sin(a)*r*.62*q.PX)),(float(r*1.02*q.PX),float(r*.72*q.PX)),float(degrees(a))),1.,-1,cv2.LINE_AA)
        cv2.circle(core,(int(X),int(Y)),int(r*.26*q.PX),1.,-1,cv2.LINE_AA)
    pet*=step(.03,.05,din); core*=step(.03,.05,din); pk=ramp(np.clip(.5+.5*(q.v-.4)+.5*(f-.5),0,1),even('e2558c ff8fb4 ffc3d2 fff0ec')); wind*=1-pet; c=c*(1-pet[...,None])+pk*pet[...,None]; gold_=ramp(np.clip(.6+.5*(f-.5),0,1),even('b45a28 f0a63c ffdc78 fff6c8')); line=np.clip(np.maximum(wind,core),0,1); c=c*(1-line[...,None])+gold_*line[...,None]
    face=sheet_mat('enamel',c,pillow(q,.2)*.8+.02*pet+.03*line+.006*f,rough=np.clip(.14+.12*f,0,1),spec=.6,metal=np.clip(line*.8,0,1),bump=.8,coat=.7)
    g=np.clip(.60+.45*(q.noise(2.6,3,seed=6)-.5)+.25*(q.v-.4),0,1); rim=sheet_mat('gold',ramp(g,even('8a3a2c d2782c f7ae3c ffd468 fff0a8 fffbe0')),.012*q.noise(6,2,seed=8),rough=.22,spec=.6,metal=.5,bump=.6)
    back,t,p=mat('back',.4,.5); p.inputs['Base Color'].default_value=L('5a1450')
    obs=[solid('front',q,-.10,.27,.03,face,fat),solid('rim',q,-.44,.26,.085,rim,fat+.075),solid('back',q,-1.0,-.2,.07,back,fat+.21)]
    leafm=paint_mat(.7,.2,.05,name='leaf'); pm=paint_mat(.6,.2,.05,name='petal')
    E=edges(LT,q,True,.06,.55); w=kit.noise(np.c_[E[:,0]*.75,E[:,1]*.75,0*E[:,0]+8]); P,N,y0,r2=garland(E[(w>.585)&(E[:,4]!=11)],7,5,.10); k=len(P)
    obs.append(petals('bunch',P,N,.125,cols(.45+(P[:,1]-y0)*2.2+r2.random(k)*.35,PINK),pm,2)); P,N,y0,r2=garland(E[(w>.57)&(E[:,4]!=11)],2,6,.14); obs.append(leafy('sprig',P,N,.11,cols(.35+r2.random(len(P))*.5,'0e4a4c 1d7a52 4fae52 9bd45a def08a ffffd8'),leafm,3,1.9))
    if bells: kit.start('bells'); low=lambda i:(LT[i]['box'][0]+LT[i]['box'][2])/2
    for x,y,s0,ro in () if not bells else ((low(0)-.35,.36,.44,.06),(low(7)+.1,.36,.40,-.08)): kit.tube([(x,y+.35,.05),(x+.02,y-.05,.1),(x,y-.1-.35*s0,.12)],'rose',.03,6,.6); bell((x,y-.28-s0*.72,.12),s0,roll=ro)
    if bells: obs.append(piece(paint_mat(.2,.7,.05,name='brass')))
    f_=ground_y(G0,1.5,4,.055); meadow(f_,'meadow',.52); dn=lambda x,z:np.clip(1-np.exp(-((x-.2*z)/(1.0+.18*np.clip(z+5,0,20)))**2)*1.2,0,1)
    P,g_=spots(f_,36000,1,(-11,11),(-9,6.2),dn); blades('grass',P,.26,GRASS,leafm,g_)
    P,g_=spots(f_,1900,2,(-10.5,10.5),(-8,5.6),lambda x,z:dn(x,z)*step(.45,.62,kit.noise(np.c_[x*.6,0*x,z*.6]))); k=len(P); P[:,1]+=.2+.12*g_.random(k); u=g_.random(k)[:,None]; t_=g_.random(k)*.4+.5
    petals('flowers',P,np.c_[g_.normal(size=(k,2))*.25+[0,.8],np.full(k,.7)],.085,np.where(u<.45,cols(t_,PINK),np.where(u<.75,cols(t_,'5a6ad0 8a9cf0 c0d0ff f0f6ff'),cols(t_,'f0a03c ffd06a fff0b0 fffbe6'))),pm,4)
    P,g_=spots(f_,900,7,(-9,9),(-7,4.4)); P[:,1]+=.06; petals('fallen',P,np.tile([0,1,.4],(len(P),1))+g_.normal(size=(len(P),3))*.3,.06,cols(.5+.5*g_.random(len(P)),'e2407c ff7fa8 ffb0c4 ffd9dc'),pm,5)
    bloomtree((-9.9-apart,f_(-9.9-apart,-5.4),-5.4),2.05,1,PINK,.135,4200,m=pm); bloomtree((10.1+apart,f_(10.1+apart,-5.6),-5.6),2.08,2,PINK,.135,4200,m=pm)
    for i,(x,z,s_,c_) in enumerate([(-6.6,-11,1.35,WHITE),(3.2,-24,1.5,WHITE),(-11.5,-10,1.9,PINK),(12.5,-12,2.0,PINK),(-3.6,-19,1.5,PINK),(9.0,-22,1.9,PINK),(-9.0,-22,1.8,WHITE),(1.8,-30,1.9,WHITE),(-15,-26,2.4,PINK),(16,-28,2.4,PINK),(-6,-36,2.3,PINK),(12,-40,2.6,WHITE)]): bloomtree((x,f_(x,z),z),s_,20+i,c_,.21 if z>-15 else .42,1300 if z>-15 else 300,m=pm)
    kit.start('bellhouse')
    def house(x,z,s_):
        with kit.at(x,float(f_(x,z))-.1,z,s=s_):
            kit.lathe([(-.4,2.3,.3),(.25,2.25,.5),(.35,2.05,.75),(.36,.02,.7)],'dusk',8,False)
            for i in range(8): a=(i+.5)*tau/8; kit.tube([(1.7*sin(a),.3,1.7*cos(a)),(1.62*sin(a),3.0,1.62*cos(a))],'rose',.12,8,.5)
            with kit.at(0,2.95,0): kit.tiles_cone(2.6,1.7,'teal',6,26,flare=.35,bell=.15,seed=3); kit.lathe([(-.05,2.75,.4),(.05,2.8,.85),(.12,2.6,.5)],'gold',24)
            with kit.at(0,4.3,0): kit.lathe([(0,.85,.4),(.55,.8,.6)],'dusk',8,False)
            with kit.at(0,4.75,0): kit.tiles_cone(1.35,1.5,'teal',4,16,flare=.35,bell=.15,seed=4); kit.lathe([(1.4,.12,.5),(1.6,.18,.9),(1.75,.05,.7),(2.2,.02,.9)],'gold',10)
            if bells: bell((0,2.1,0),1.05)
            kit.light((0,1.2,1.2),(1,.6,.25),8,.4)
    house(8.9,-13.5,1.0); house(-10.6,-19,1.0); house(1.0,-30,1.2); piece()
    kit.start('ribbons')
    def ribbon(p,L_,w_,pal,sd):
        t_=np.linspace(0,1,40); X=p[0]+L_*t_; Yy=p[1]+.45*np.sin(t_*7+sd)*(.3+t_)+.5*t_; Z=p[2]+.4*np.cos(t_*6+sd); hw=w_*np.abs(np.sin(np.pi*np.clip(t_*1.05+.02,0,1)))**.5
        for a,dz,fl in ((1,0,0),(-1,.045,0)): kit.grid(np.array([np.c_[X,Yy+a*hw,Z+dz],np.c_[X,Yy-a*hw,Z+dz]]),(.55+.28*np.sin(t_*13+sd))[None],pal,False,True)
    ribbon((-9.8,3.1,-5.4),4.6,.10,'gold',2.3); ribbon((4.2,3.5,-6),6.2,.14,'teal',3); ribbon((5.6,2.8,-6.2),5.2,.10,'gold',4.2); piece(paint_mat(.6,.3,.05,.3,'silk'))
    sun('key',(-.6,.55,.65),'ffe2b4',3.5,.08); sun('back',(.55,.35,-.8),'ffb0c8',2.4,.15); area('front',(0,3,9),(0,0,0),'cfe6ff',160,8)
    return dict(sheet=q,obs=obs,fog=('ffc2c4',7.5,66,.68),aura=('5a1a62',.55,.35),exposure=.95,sweep=sweep)
def over(c,d,xx,yy,m,k):
    f=1 if k=='full' else .4; c=sky_clouds(c,d,xx,yy,[(0,.50,.40,.66,.9,0),(1,.10,.36,.5,.8,1),(2,.92,.34,.52,.8,0),(3,.36,.09,.42,.5,1),(1,.78,.10,.36,.5,0)],'8a6ad0 c98ad6 f7a8c0 ffc8b4 ffe6c0 fff9e6',f)
    c=c+lin(hexc('ffcf8a'))*(np.exp(-(((xx-.2)/.35)**2+((yy-.42)/.28)**2))*.22*f*step(24,29,d))[...,None]; c=rays(c,xx,yy,(-.06,.02),'ffe2a8',.36*f,5,mask=step(24,40,d)*.95+.05); return drift(c,m,46,6,('ff9fbe','ffe0e4'),1 if k=='full' else .4)
def drift(c,m,n,seed,cs,f):
    """Petals in the air."""
    rng=np.random.default_rng(seed); h,w=m.shape
    for i in range(n):
        x,y,r,a=rng.random()*w,rng.random()*h,rng.uniform(4,10)*w/1920,rng.random()*180; pad=int(r*3)+2; x0,y0=int(x)-pad,int(y)-pad
        if x0<0 or y0<0 or x0+2*pad>=w or y0+2*pad>=h: continue
        s=np.zeros((2*pad,2*pad),np.float32); cv2.ellipse(s,((pad,pad),(r*2,r*1.1),a),1.,-1,cv2.LINE_AA); s=s*(1-.85*m[y0:y0+2*pad,x0:x0+2*pad]); q=c[y0:y0+2*pad,x0:x0+2*pad]; q[:]=q*(1-s[...,None])+lin(hexc(cs[i%len(cs)]))*f*s[...,None]
    return c
def sweep():
    for n in ('key','back','front'): LIGHTS[n].hide_render=True
    area('beam',(3,3.4,7),(0,-.2,0),'fff0c0',1500,1.5)
