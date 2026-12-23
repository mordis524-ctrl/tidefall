"""Applebell Green: apple skin letters (red, then green) rimmed in cream, on a sunny morning in the orchard village."""
from green import *
G0=-3.05; LF='0c4a3c 17784a 3fa844 86cf46 cdee6a fbffc0'; GRASS='0f4048 1a6e4c 3da84a 86d048 cdee62 fff8a8'
def build(samples):
    begin(33,(0,-.85),(0,.12),samples=samples)
    world(even('fff3c8 fff0cc e6f6e0 aee8f4 66c6f2 2f97e6 1f74d0'),1.0,('b6d8f5',.95))
    add_ramp('apple','5a0a24 9a1026 d81f28 f8462e ff8a4a ffe08a'); add_ramp('meadow',GRASS); add_ramp('honey','4a1e2c 7e3a2c b8662e e89a44 ffc876 ffeebc')
    LT=words([dict(text='Applebell',font='gorditas',width=12.6,y=.72,arc=.22,fan=.02,jig=.02,gap=.03,hop=.02,grow={0:1.08},seed=3),dict(text='Green',font='gorditas',width=8.8,y=-2.55,jig=.02,gap=.035,grow={0:1.06},seed=5)])
    q=Sheet(LT); n=q.noise(1.0,3,seed=3); din=q.din; line=np.array([l['line'] for l in LT])[q.near][...,None]
    streak=q.noise(3.2,3,seed=6,sx=3.0,sy=.30); v=np.clip(.44+.34*(q.v-.42)+.30*(streak-.5)+.22*(n-.5)-.16*np.exp(-(din/.05)**2),0,1)
    red=ramp(v,even('6a0a26 b01228 e8262c ff5234 ff9450 ffd884')); grn=ramp(v,even('0e4a34 1f7a30 4fae2c 90d438 cdee5c fbffb0')); blush=(step(.52,.78,n)*.55*(1-q.v*.3))[...,None]; grn=grn*(1-blush*.45)+hexc('ff8a5a')*blush*.45; top=(step(.70,1.05,q.v+(n-.5)*.5)*.45)[...,None]; red=red*(1-top)+hexc('ffd06a')*top; c=red*(1-line)+grn*line
    dots=np.zeros((q.h,q.w),np.float32); g=np.random.default_rng(2)
    for _ in range(1500): cv2.circle(dots,(int(g.uniform(.05,.95)*q.w),int(g.uniform(.05,.95)*q.h)),int(g.integers(1,3)),float(g.uniform(.3,.8)),-1,cv2.LINE_AA)
    dots=(dots*step(.05,.09,din)*.7)[...,None]; c=c*(1-dots)+hexc('fff0b4')*dots
    face=sheet_mat('skin',c,pillow(q,.24)*1.0+.006*n,rough=np.clip(.16+.14*n,0,1),spec=.6,bump=.8,coat=.7)
    gr=q.noise(2.2,3,seed=8,sx=.5,sy=3); rim=sheet_mat('cream',ramp(np.clip(.62+.5*(gr-.5)+.2*(q.v-.5),0,1),even('c98a5a f0c48a ffe9c0 fff7e0 ffffff')),.03*gr,rough=.4,spec=.4,bump=.8)
    dark,t,p=mat('dark',.5,.4); p.inputs['Base Color'].default_value=L('4a1a34')
    obs=[solid('front',q,-.10,.28,.04,face),solid('rim',q,-.40,.24,.075,rim,.07),solid('back',q,-1.0,-.2,.08,dark,.20)]
    leafm=paint_mat(.5,.35,.05,name='leaf'); pm=paint_mat(.6,.2,.05,name='petal')
    E=edges(LT,q,True,.06,.6); w=kit.noise(np.c_[E[:,0]*.8,E[:,1]*.8,0*E[:,0]+3]); P,N,y0,r2=garland(E[w>.57],6,5); obs.append(leafy('garland',P,N,.14,cols(.30+r2.random(len(P))*.55,LF),leafm,3,1.8))
    s_=E[w>.55]; s_=s_[r2.integers(len(s_),size=52)]; P=np.c_[s_[:,0]+r2.normal(size=52)*.1,s_[:,1]+.07+r2.normal(size=52)*.05,r2.uniform(.2,.42,52)]; obs.append(petals('blossom',P,np.c_[r2.normal(size=(52,2))*.3+[0,.4],np.ones(52)],.115,cols(.6+r2.random(52)*.4,'ff8fb0 ffc3d2 ffe9ea ffffff'),pm,4))
    kit.start('fruit'); a_=E[w>.60]; used=[]
    for j in r2.permutation(len(a_)):
        x,y=a_[j][:2]
        if all(hypot(x-u,y-v_)>.9 for u,v_ in used) and len(used)<9: used.append((x,y)); apple((x,y+.08,.32),.155)
    BX=[l['box'] for l in LT]
    for i,y,s0,ro in ((0,.42,.36,.05),(8,.46,.36,-.06)): x=(BX[i][0]+BX[i][2])/2; kit.tube([(x,y+.4,.05),(x,y-.1-.3*s0,.12)],'rose',.03,6,.6); bell((x,y-.26-s0*.7,.12),s0,roll=ro)
    obs.append(piece(gloss()))
    f_=ground_y(G0,1.4,9,.05); meadow(f_,'meadow',.55); cen=lambda z:.5*np.sin(z*.22)*np.clip(-z/6,0,1.5); dn=lambda x,z:1-np.exp(-((x-cen(z))/1.15)**4)
    kit.start('lane'); g=np.random.default_rng(6); pts=[]      # a cobbled lane running back into the village
    for _ in range(9000):
        z=6.2-32*g.random()**1.5; x=cen(z)+g.uniform(-1.25,1.25); r=.13+.10*g.random()
        if len(pts)<700 and all((x-a)**2+(z-b_)**2>((r+c_)*.93)**2 for a,b_,c_ in pts): pts.append((x,z,r))
    for i,(x,z,r) in enumerate(pts):
        with kit.at(x,float(f_(x,z))+.01,z,g.random()*6): kit.lathe([(-.1,r,.25),(.03,r*.97,.48),(.07,r*.75,.66),(.075,.01,.70)],'honey' if i%4 else 'path',8,True,.06,i)
    piece()
    P,g_=spots(f_,36000,1,(-11,11),(-9,6.2),dn); blades('grass',P,.24,GRASS,leafm,g_)
    P,g_=spots(f_,3600,2,(-10.5,10.5),(-9,5.6),lambda x,z:dn(x,z)*step(.45,.6,kit.noise(np.c_[x*.6+4,0*x,z*.6]))); k=len(P); P[:,1]+=.18+.14*g_.random(k); u=g_.random(k)[:,None]; t_=g_.random(k)*.5+.45; petals('flowers',P,np.c_[g_.normal(size=(k,2))*.25+[0,.8],np.full(k,.7)],.09,np.where(u<.35,cols(t_,'d01e5a ff5a86 ffa4bc ffe4e8'),np.where(u<.65,cols(t_,'f09a2c ffd25a fff0a8 fffbe0'),np.where(u<.85,cols(t_,'8a6ae0 b79cff e0d0ff ffffff'),cols(t_,'e0e8f0 ffffff ffffff ffffff')))),pm,4)
    bloomtree((-9.9,f_(-9.9,-5.2),-5.2),2.05,1,LF,.13,5500,130,m=leafm,leaf=True); bloomtree((10.2,f_(10.2,-5.6),-5.6),2.12,2,LF,.13,5500,130,m=leafm,leaf=True)
    for i,(x,z,s_,pk) in enumerate([(-11.8,-9,1.8,0),(12.4,-10,1.9,0),(-3.4,-17,1.5,1),(10.6,-19,1.9,1),(-12,-21,2.0,0),(3.6,-27,1.9,0),(-8,-33,2.2,1),(16,-30,2.6,0),(-18,-30,2.6,0),(9,-40,2.6,1)]): bloomtree((x,f_(x,z),z),s_,30+i,'7a1258 b8246c ec4a86 ff86ab ffbccb fff1ec' if pk else LF,.17 if z>-15 else .34,1600 if z>-15 else 400,0 if pk else 40,m=pm if pk else leafm,leaf=not pk)
    kit.start('village')
    for x,z,s_,yaw,rf,sd in [(-5.9,-8.4,1.12,.45,'rose',1),(5.7,-9.0,1.15,-.45,'teal',2),(-7.2,-18,1.3,.4,'teal',3),(7.0,-19,1.3,-.35,'rose',4),(-.6,-26,1.5,.1,'rose',5)]: cottage((x,float(f_(x,z))-.1,z),s_,yaw,rf,'plaster',sd)
    for x,z,yaw in ((-6.55,-.6,0),(6.6,-.7,pi)): kit.lamppost((x,float(f_(x,z))-.05,z),1.9,yaw,.8,.5)
    for i,(x,z,s_) in enumerate([(-7.2,1.6,.35),(7.4,1.4,.4),(-4.8,3.1,.2)]): kit.rock((x,float(f_(x,z))+.05,z),(s_*1.3,s_*.8,s_),600+i,3,'path',.5)
    piece(); kit.start('basket'); x,z=6.25,1.9
    with kit.at(x,float(f_(x,z)),z):
        kit.lathe([(0,.36,.25),(.08,.40,.45),(.2,.46,.55),(.36,.52,.65),(.42,.56,.85),(.46,.52,.6),(.38,.46,.3)],'honey',18)
        for j in range(4): kit.lathe([(.08+j*.09,.42+j*.04,.3),(.115+j*.09,.455+j*.04,.75),(.15+j*.09,.43+j*.04,.35)],'honey',18)
        for j in range(16): a=j*2.4; r=.36*sqrt((j%9)/9); apple((r*cos(a),.47+.14*(j//9)+.03*sin(j*5),r*sin(a)),.145)
    for dx,dz in ((-.75,.35),(.62,.5),(-.5,.8)): apple((x+dx,float(f_(x+dx,z+dz))+.13,z+dz),.145)
    piece(gloss())
    sun('key',(-.55,.75,.65),'fff0cc',3.7,.08); sun('back',(.6,.4,-.7),'ffe0a0',2.0,.15); area('front',(0,3,9),(0,0,0),'d8ecff',150,8)
    return dict(sheet=q,obs=obs,fog=('d4f0e4',7.5,57,.74),aura=('2a2a58',.50,.35),exposure=.95,sweep=sweep)
def over(c,d,xx,yy,m,k):
    f=1 if k=='full' else .4; c=sky_clouds(c,d,xx,yy,[(0,.50,.36,.66,.95,0),(1,.12,.33,.5,.9,1),(2,.90,.32,.52,.9,0),(3,.40,.08,.40,.7,1),(1,.80,.09,.34,.6,0)],'6fa8e0 a4cdf0 d8ecf4 fff2dc fffaf0 ffffff',f); return rays(c,xx,yy,(-.06,-.05),'fff2b8',.34*f,5,mask=step(24,40,d)*.95+.05)
def sweep():
    for n in ('key','back','front'): LIGHTS[n].hide_render=True
    area('beam',(3,3.4,7),(0,-.2,0),'fff4d0',1500,1.5)
