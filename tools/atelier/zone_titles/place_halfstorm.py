"""Halfstorm (the redesigned first island, switch newBellwake): the upper half lies under the castle's storm, the lower half blooms.
The letters do the same: cloud and lightning on top, rose enamel and blossoms at their feet. The owner's idea, Dec 26."""
from green import *
import subprocess,tempfile,re
PINK='7a1258 b8246c ec4a86 ff86ab ffbccb fff1ec'; WHITE='a04a90 d886b4 f5b4c8 ffd9d8 fff0e6 fffdf8'; GRASS='113a50 1b6458 3f9a58 86c558 cfe370 fff2ac'; BLOOD='2a0618 5c0a28 9a1830 cc3438 ee6a50 ffb080'
G0=-3.35; BASE=-2.28; HALF=.66; HILL=(0,-27); TOPY=1.9
def castle(p,h,yaw):
    out=Path(tempfile.gettempdir())/'halfstorm_castle.json'
    if not out.exists(): subprocess.run(['node',str(HERE/'unpack.mjs'),str(ROOT/'assets/models/blender/newvale/castle.glb'),'castle',str(out)],check=True)
    d=json.load(open(out)); V=np.array(d['V']).reshape(-1,3); K=np.array(d['K']).reshape(-1,3); F=np.array(d['F']).reshape(-1,3); k=h/np.ptp(V[:,1]); V=(V-[0,V[:,1].min(),0])*k; c,s=cos(yaw),sin(yaw); V=np.c_[V[:,0]*c+V[:,2]*s,V[:,1],-V[:,0]*s+V[:,2]*c]
    pal=json.loads(subprocess.run(['node','--input-type=module','-e',"import { CASTLE, TINTS } from '"+(ROOT/'js/data/land/newvale/buildings.js').as_uri()+"'; process.stdout.write(JSON.stringify("+json.dumps(re.findall(r"'(\w+)'",re.search(r'const SLOTS = \[(.*?)\]',(ROOT/'js/land/newvale/masonry.js').read_text(),re.S)[1]))+".map(k => CASTLE.tints[k] || TINTS[k])))"],capture_output=True,check=True).stdout)          # the game's own colors: green = which one, red = soft shade
    slot=np.clip(np.round(K[:,1]*255/8-.35).astype(int),0,len(pal)-1); q=lin(np.array([hexc(x[1:]) for x in pal])[slot]); q=q*(.45+1.5*K[:,:1])*np.array([1.0,.98,1.30])*(.42+.42*V[:,1:2]/h)
    return mesh('castle',V+np.array(p),F,q,paint_mat(.8,.2,.12,name='castle'),False),k
def cliff():
    """The high rock the castle stands on: violet under the storm, rose where the sun still reaches it."""
    x=np.linspace(-1,1,150); X=x*15.5; t=np.linspace(0,1,46); R=[]
    for q in t:
        n=kit.fbm(np.c_[X*.34,np.full(150,q*3.2),0*X],4)-.5; led=.55*np.floor(q*4+.25*n)/4; R.append(np.c_[X*(1+.10*(1-q)),G0-.6+(TOPY-G0+.6)*q+.25*n*(q>.9),HILL[1]+7.5-2.6*q-led+3.4*n-np.abs(x)**3*7])
    kit.start('cliff'); P=np.array(R); T=t[:,None]; band=.16*np.exp(-((np.mod(T*3.1+.04*np.sin(X*.5),1)-.5)/.13)**2); v=.30+.30*(1-T)+band+.34*(kit.fbm(np.c_[P[...,0].ravel()*.9,P[...,1].ravel()*.9,P[...,2].ravel()*.4],4).reshape(P.shape[:2])-.5); kit.grid(P,v,'rock_rose',False,True)
    top=np.array([np.c_[X*(1-.02*j),np.full(150,TOPY+.02*j)+.25*(kit.noise(np.c_[X*.4,0*X+j,0*X])-.5),HILL[1]+4.4-j*2.2-np.abs(x)**3*7] for j in range(8)]); kit.grid(top,.30,'dusk',False,True); piece(paint_mat(.9,.1,.16,name='cliff',cracks=.55))
def bare(p,s,seed):
    g=np.random.default_rng(seed)
    def arm(a,d,l,w,n):
        d=d/np.linalg.norm(d); m=a+d*l*.5+g.normal(size=3)*l*.09; e=a+d*l+g.normal(size=3)*l*.08; kit.tube([tuple(a),tuple(m),tuple(e)],'dusk',[w,w*.8,w*.5],5,.12)
        if n:
            for _ in range(3 if n>1 else 2): arm(e,d+g.normal(size=3)*[.75,.45,.5]+[0,.15,0],l*.66,w*.5,n-1)
    arm(np.array(p,float),np.array([g.normal()*.2,1,0]),1.15*s,.12*s,3)
def build(samples):
    begin(33,(0,-.85),(0,.12),samples=samples)
    world(even('ffd6a6 ffc09a ff9fb0 c47ac0 6a559c 332c62 1c1a40'),1.0,('a89ae0',.70))
    add_ramp('meadow',GRASS); add_ramp('dusk','120d28 221a42 3a3062 5a4e88 8a7cb4 c8bce4'); add_ramp('rock_rose','2a1a50 543078 8a4a92 c0749e e8a4a6 ffdcc0')
    LT=words([dict(text='Halfstorm',font='berkshire-swash',width=14.3,y=BASE,arc=.22,jig=.012,gap=.04,grow={0:1.12},seed=4)]); fat=.03; q=Sheet(LT); din=np.maximum(q.sd+fat,0); n=q.noise(1.2,3,seed=3); f=q.noise(5,3,seed=5,sx=.6,sy=1.5)
    y=q.y-BASE-.22*(1-(q.x/7.15)**2); wave=HALF+.13*np.sin(q.x*1.5+.6)+.07*np.sin(q.x*3.7+2)+.34*(q.noise(1.9,3,seed=12)-.5); up=step(-.035,.035,y-wave); edge=np.exp(-((y-wave)/.045)**2)*step(.03,.07,din)      # where the storm ends
    puff=q.noise(1.5,4,seed=21,sx=.8,sy=1.5); sv=np.clip(.36+1.5*(puff-.45)+.16*(q.v-.5)+.30*np.exp(-((y-wave)/.22)**2),0,1); storm=ramp(sv,even('1a1640 352f6a 5a5298 8a82c2 bdb6e2 ece6fa'))
    a=q.noise(.85,3,seed=31,sx=1.3,sy=.8); b_=q.noise(2.3,3,seed=33); vein=np.abs(a-.5+.10*(b_-.5)); bolt=np.exp(-(vein/.012)**2)*step(.30,.46,q.noise(.55,2,seed=35))*step(.05,.10,din)*up; halo=np.exp(-(vein/.035)**2)*step(.30,.46,q.noise(.55,2,seed=35))*up*step(.02,.08,din)
    pv=np.clip(.52+.30*(y/.8-.5)+.26*(n-.5)+.12*(f-.5)-.12*np.exp(-(din/.06)**2),0,1); rose=ramp(pv,even('8e1458 d02c74 f95a90 ff93b2 ffc6cf fff0ea'))
    pet=np.zeros((q.h,q.w),np.float32); core=pet.copy(); rg=np.random.default_rng(8)
    for _ in range(170):
        px,py,r,a0=rg.uniform(-7.2,7.2),rg.uniform(BASE-.4,BASE+.75),rg.uniform(.06,.115),rg.random()*6; X,Y=(px+8)*q.PX,(4.5-py)*q.PX
        for j in range(5): t=a0+j*tau/5; cv2.ellipse(pet,((float(X+cos(t)*r*.62*q.PX),float(Y+sin(t)*r*.62*q.PX)),(float(r*1.02*q.PX),float(r*.72*q.PX)),float(degrees(t))),1.,-1,cv2.LINE_AA)
        cv2.circle(core,(int(X),int(Y)),int(r*.26*q.PX),1.,-1,cv2.LINE_AA)
    low=(1-up)*step(.03,.05,din); pet*=low; core*=low; pk=ramp(np.clip(.6+.4*(q.v-.4)+.5*(f-.5),0,1),even('ffb0c6 ffd6dc fff2ee ffffff')); rose=rose*(1-pet[...,None])+pk*pet[...,None]; rose=rose*(1-core[...,None])+hexc('ffcf5a')*core[...,None]
    c=rose*(1-up[...,None])+storm*up[...,None]; c=c*(1-edge[...,None]*.9)+hexc('ffe6b8')*edge[...,None]*.9; glow=np.clip(bolt+.42*halo,0,1); gc=hexc('fff6c8')*bolt[...,None]+hexc('8fb4ff')*(1-bolt[...,None]); c=c*(1-bolt[...,None])+hexc('fffbe0')*bolt[...,None]
    face=sheet_mat('half',c,pillow(q,.2)*.8+.05*up*(puff-.5)*step(.04,.2,din)+.02*pet+.03*edge+.006*f,rough=np.clip(.16+.22*up+.12*f,0,1),spec=.6,metal=0,bump=.8,coat=.5,glow=np.clip(glow*2.6,0,1),glow_col=gc)
    g=np.clip(.58+.45*(q.noise(2.6,3,seed=6)-.5)+.25*(q.v-.4),0,1); mixr=step(-.16,.16,y-wave)[...,None]; rim=sheet_mat('rim',ramp(g,even('8a3a2c d2782c f7ae3c ffd468 fff0a8 fffbe0'))*(1-mixr)+ramp(g,even('231d44 453c70 746aa0 aca2cc dcd6ee ffffff'))*mixr,.012*q.noise(6,2,seed=8),rough=.24,spec=.6,metal=.45,bump=.6)
    back,t,p=mat('back',.4,.5); p.inputs['Base Color'].default_value=L('2a1048')
    obs=[solid('front',q,-.10,.27,.03,face,fat),solid('rim',q,-.44,.26,.085,rim,fat+.075),solid('back',q,-1.0,-.2,.07,back,fat+.21)]
    leafm=paint_mat(.7,.2,.05,name='leaf'); pm=paint_mat(.6,.2,.05,name='petal')
    E=edges(LT,q,False,.05,.45); w=kit.noise(np.c_[E[:,0]*.8,E[:,1]*.8,0*E[:,0]+4]); E=E[(E[:,1]<BASE+.45)&(w>.46)]; P,N,y0,r2=garland(E,8,5,.12); P[:,1]-=.02; k=len(P); obs.append(petals('bunch',P,N,.125,cols(.42+r2.random(k)*.5,PINK),pm,2)); P,N,y0,r2=garland(E,2,6,.17); obs.append(leafy('sprig',P,N,.11,cols(.35+r2.random(len(P))*.5,'0e4a4c 1d7a52 4fae52 9bd45a def08a ffffd8'),leafm,3,1.9))
    f_=ground_y(G0,1.1,4,.035); meadow(f_,'meadow',.52); dn=lambda x,z:np.clip(1-np.exp(-((x-.2*z)/(1.0+.18*np.clip(z+5,0,20)))**2)*1.2,0,1)
    P,g_=spots(f_,36000,1,(-11,11),(-9,6.2),dn); blades('grass',P,.26,GRASS,leafm,g_)
    P,g_=spots(f_,2600,2,(-10.5,10.5),(-9,5.6),lambda x,z:dn(x,z)*step(.42,.60,kit.noise(np.c_[x*.6,0*x,z*.6]))); k=len(P); P[:,1]+=.2+.12*g_.random(k); u=g_.random(k)[:,None]; t_=g_.random(k)*.4+.5
    petals('flowers',P,np.c_[g_.normal(size=(k,2))*.25+[0,.8],np.full(k,.7)],.085,np.where(u<.5,cols(t_,PINK),np.where(u<.75,cols(t_,WHITE),cols(t_,'f0a03c ffd06a fff0b0 fffbe6'))),pm,4)
    bloomtree((-10.3,f_(-10.3,-5.6),-5.6),1.25,1,PINK,.15,4200,m=pm); bloomtree((10.5,f_(10.5,-5.8),-5.8),1.25,2,PINK,.15,4200,m=pm)
    for i,(x,z,s_,c_) in enumerate([(-13.4,-13,1.25,WHITE),(14.2,-13.5,1.25,WHITE),(-9.0,-16,.8,PINK),(9.4,-16.5,.8,WHITE),(-17,-19,1.5,PINK),(18,-19.5,1.5,PINK),(-4.2,-17.5,.62,WHITE),(4.6,-17.5,.62,PINK)]): bloomtree((x,f_(x,z),z),s_,20+i,c_,.21 if z>-15 else .34,1300 if z>-15 else 500,m=pm)
    cliff(); _,k=castle((0,TOPY-.1,HILL[1]-2.4),10.4,0.); lit=(-8.5*k,TOPY-.1+45.5*k,HILL[1]-2.4+1.2)
    kit.start('window'); kit.box(lit,(.34,.62,.1),'warm',.95,.02,glow=1) if 'glow' in kit.box.__code__.co_varnames else kit.ball(lit,.24,'warm',.95); piece(paint_mat(.5,.1,.0,9,'lit')); lamp((lit[0],lit[1],lit[2]+.8),'ffb050',60,.2)
    kit.start('bare'); [bare((x,TOPY-.1,z),s_,40+i) for i,(x,z,s_) in enumerate([(-10.2,-24.5,1.5),(-12.6,-26,1.2),(-8.2,-25.5,1.0),(9.6,-24.5,1.4),(11.8,-26,1.6),(13.6,-27,1.1)])]; piece(paint_mat(.9,.1,.1,name='bare'))
    for i,(x,z) in enumerate(((-11.4,-25),(10.6,-25.2))): P,N,v=crown((x,TOPY+2.4,z),1.5,260,70+i); petals('rags',P,N,.34,cols(v,BLOOD),pm,9)
    sun('key',(-.6,.30,.75),'ffd6b0',3.2,.08); sun('back',(.55,.35,-.8),'ff9cc4',1.8,.15); area('front',(0,3,9),(0,0,0),'cfd8ff',170,8); area('storm',(0,13,-16),(0,3,-27),'8f8cff',900,8)
    return dict(sheet=q,obs=obs,fog=('b070b0',12,80,.30),aura=('2a1048',.55,.35),exposure=.95,sweep=sweep)
def bolt_path(p,e,n,seed,j):
    g=np.random.default_rng(seed); P=[np.array(p,float),np.array(e,float)]
    for i in range(n): P=[x for a,b in zip(P,P[1:]) for x in (a,(a+b)/2+g.normal(size=2)*[1,.35]*j/2**i)]+[P[-1]]
    return np.array(P)
def over(c,d,xx,yy,m,k):
    f=1 if k=='full' else .5; h,w=m.shape
    c=sky_clouds(c,d,xx,yy,[(1,.16,.40,.46,.75,0),(2,.86,.39,.48,.75,1),(3,.50,.44,.40,.4,0)],'8a5aa8 d084b8 ffa6b4 ffcbb4 ffe8cc fff6e4',f)
    c=sky_clouds(c,d,xx,yy,[(0,.20,.17,.80,1,0),(1,.80,.16,.84,1,1),(2,.50,.10,.95,1,0),(3,.08,.26,.42,.9,1),(0,.94,.25,.46,.9,0),(1,.50,.02,1.1,1,1),(2,.05,.04,.8,1,0),(2,.95,.03,.8,1,1)],'0d0b22 1a1738 2c2756 484180 7568aa a893cc',f)
    sky=cv2.GaussianBlur((d>800).astype(np.float32),(0,0),.7); line=np.zeros((h,w),np.float32); thin=line.copy(); main=bolt_path((.735,.10),(.775,.415),5,3,.030); pts=lambda P:np.round(P*[w,h]*16).astype(np.int32)[:,None]
    cv2.polylines(line,[pts(main)],False,1.,max(1,round(w/520)),cv2.LINE_AA,4)
    for i,(a,e) in enumerate(((9,(.70,.33)),(15,(.83,.34)),(20,(.735,.37)))): cv2.polylines(thin,[pts(bolt_path(main[a],e,4,7+i,.018))],False,1.,1,cv2.LINE_AA,4)
    l=np.maximum(line,thin*.75); near=cv2.GaussianBlur(l,(0,0),w*.004)*5; far=cv2.GaussianBlur(cv2.resize(l,(w//4,h//4)),(0,0),w/4*.05); far=cv2.resize(far,(w,h))*32; c=c+((lin(hexc('fff4c4'))*l[...,None]*3+lin(hexc('b8b0ff'))*near[...,None]*.7)*sky[...,None]+lin(hexc('8078ff'))*far[...,None]*.28*(.35+.65*sky[...,None]))*f
    return drift(c,m,40,6,('ff9fbe','ffe0e4'),1 if k=='full' else .4)
from place_vale import drift
def sweep():
    for n in ('key','back','front'): LIGHTS[n].hide_render=True
    area('beam',(3,3.4,7),(0,-1.2,0),'e4ecff',1500,1.5)
