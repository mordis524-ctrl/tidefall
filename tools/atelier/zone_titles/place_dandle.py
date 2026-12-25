"""The Dandledown: the word is one long dandelion. It starts as the yellow flower, every letter covered in golden petals, turns white on the way,
and at its last letters the seeds let go and fly off with the wind. Behind it the striped hills, the tall clocks and the coral arch.
python3 tools/atelier/zone_titles/make.py dandle <raw folder> --mem 5"""
from green import *
G0=-3.15; GRASS='1d6a3c 3d9a44 74c84a a6de58 d8f07a fbffc0'; GOLD='a8420c e07a10 ffa91c ffc930 ffe35e fff7b4'; DOWN='8f7cc4 c0aee4 e2d6f4 f8f0fa ffffff ffffff'
def quads(name,rows,C,m,glow=0):
    """rows = list of (n,3) corner lists in strips of four; C the colors of the same corners."""
    n=len(rows[0]); V=np.concatenate(rows); I=np.arange(n)[:,None]; F=[]
    for k in range(0,len(rows),4): F.append(np.hstack([I+(k+j)*n for j in range(4)]))
    return mesh(name,V,np.concatenate(F),np.clip(np.concatenate(C),0,1),m,False,np.full(len(V),float(glow)))
def tufts(name,P,N,r,shade,m,seed=0,rays=13,cup=.30,stem=0,wide=.040,warm=None,glow=.30):
    """Parachutes of a dandelion clock: a wheel of fine rays that look along N. shade 0..1 = how bright each one is."""
    g=np.random.default_rng(seed); n=len(P); N=N/np.linalg.norm(N,axis=1)[:,None]; u=np.cross(N,g.normal(size=(n,3))); u/=np.linalg.norm(u,axis=1)[:,None]; w=np.cross(N,u); R=(r*(.8+.4*g.random(n)))[:,None]; rows=[];C=[]
    lo,mid,hi=cols(shade*.55+.06,DOWN),cols(shade*.75+.14,DOWN),cols(shade*.75+.30,DOWN); heart=cols(np.full(n,.72),GOLD)
    if warm is not None: hw=warm[:,None]; hi=hi*(1-hw)+hi*lin(hexc('ffdf9a'))*hw; mid=mid*(1-hw)+mid*lin(hexc('ffc866'))*hw
    for i in range(rays):
        a=tau*i/rays+g.random(n)*.25; d=u*np.cos(a)[:,None]+w*np.sin(a)[:,None]; e=np.cross(N,d)*R*wide; t=P+d*R*(.86+.2*g.random(n))[:,None]+N*R*cup; rows+=[P-e*.35,P+e*.35,t+e*1.5,t-e*1.5]; C+=[heart*.7+lo*.3,heart*.7+lo*.3,hi,hi]
        for sg in (-1,1): q=P+(t-P)*.62; f=q+(d*.42+sg*np.cross(N,d)*.26)*R+N*R*cup*.4; rows+=[q-e*.5,q+e*.5,f+e,f-e]; C+=[mid,mid,hi,hi]
    if stem: q=P-N*stem; e=u*R*.05; rows+=[P-e,P+e,q+e,q-e]; C+=[lo,lo,heart*.5,heart*.5]; e=u*R*.13; k=q-N*R*.42; rows+=[q-e*.4,q+e*.4,k+e,k-e]; C+=[lin(hexc('7a4a1c'))*np.ones((n,1))]*4
    return quads(name,rows,C,m,glow)
def clock(c,r,n,seed,m,h=None,x0=None):
    """A white head, and its stalk down to the ground."""
    g=np.random.default_rng(seed); i=np.arange(n)+.5; y=1-2*i/n; a=i*2.39996; q=np.sqrt(1-y*y); D=np.c_[q*np.cos(a),y,q*np.sin(a)]; D+=g.normal(size=(n,3))*.04; D/=np.linalg.norm(D,axis=1)[:,None]; keep=D[:,2]>-.55; D=D[keep]
    L=np.clip(.46+.34*D[:,1]-.16*D[:,0]+.14*D[:,2],0,1); tufts('clock',np.array(c)+D*r*.93+g.normal(size=(len(D),3))*r*.03,D+g.normal(size=(len(D),3))*.12,r*.25,L,m,seed,13 if r>1 else 10,.22,wide=.034,warm=np.clip(D[:,2]-.15,0,1)**2.2*.55,glow=.26); kit.start('heart'); kit.ball(c,r*.80,'down',.34,20,14,.12); kit.ball(c,r*.30,'gold',.7,12,8)
    if h is not None: x=c[0] if x0 is None else x0; b_=(x-c[0])*.35; kit.tube([(x,h-.3,c[2]),(x-b_*.6,(h+c[1])/2-.4,c[2]),(c[0],c[1]-r*.55,c[2])],'stalk',[.16*r+.03,.12*r+.02,.10*r+.02],8,.55)
    piece(paint_mat(.7,.15,.05,name='heart'))
def strata(V,c):
    """The land's own rock: soft layers of rose, coral, peach and cream (grass stays grass)."""
    red=(c[:,0]>c[:,1]*1.05)[:,None]; y=V[:,1]*.85+.9*np.sin(V[:,0]*.35+V[:,2]*.2)+.5*kit.noise(V*.5); f=y-np.floor(y); k=np.floor(y).astype(int)%4; tone_=np.array([lin(hexc(q)) for q in ('d8606a','f08a6a','ffc79a','f6a27c')])[k]; edge=(.72+.34*step(0,.22,f)+.10*step(.78,.95,f))[:,None]; lum=(c.mean(1)/max(1e-6,c.mean())).clip(.45,1.5)[:,None]; return np.where(red,tone_*edge*lum,c)
def build(samples):
    begin(33,(0,-.75),(0,.22),samples=samples)
    world(even('fff6de dff2f6 a4dcf8 5fb8f4 2f8fe6 1c6ed0 1558b4'),1.0,('bcd8f8',.95))
    add_ramp('meadow',GRASS); add_ramp('stalk','3a5a1c 6a8a2c 98b840 c4d860 e6f08c fbffc8'); add_ramp('down',DOWN); add_ramp('rock2','5a2448 a03c50 dc6a58 f79a74 ffc79a fff0d2')
    LT=words([dict(text='The',font='lilita-one',width=3.3,y=1.86,jig=.03,gap=.08,seed=2),dict(text='Dandledown',font='lilita-one',width=14.3,y=-1.42,arc=.42,fan=.05,jig=.02,gap=.115,hop=.03,grow={0:1.16},seed=6)])
    q=Sheet(LT); n=q.noise(1.1,3,seed=3); g=np.random.default_rng(4); big=np.array([l['line'] for l in LT])[q.near]
    turn=lambda x,b:np.where(b,step(.5,3.3,x),0.)                    # 0 = yellow flower, 1 = white clock
    T=turn(q.x+(n-.5)*2.6,big==1)[...,None]; din=np.maximum(q.din,0)
    T=step(.4,.6,T); c=ramp(np.clip(.26+.30*(q.v-.4)+.3*(n-.5),0,1),even(GOLD))*(1-T)+ramp(np.clip(.0+.16*(q.v-.4)+.12*(n-.5),0,1),even(DOWN))*T
    face=sheet_mat('bed',c,pillow(q,.2)*.6,rough=.8,spec=.1); rim=sheet_mat('collar',ramp(np.clip(.52+.5*(q.noise(3.2,3,seed=8,sx=1.6,sy=.5)-.5)+.25*(q.v-.5),0,1),even('1c5a34 2f8a3a 5cb843 94d650 d4f07c ffffc8')),.02*q.noise(5,2,seed=9),rough=.5,spec=.3,bump=.8)
    back,t,p=mat('back',.5,.3); p.inputs['Base Color'].default_value=L('123a4e')
    obs=[solid('front',q,-.10,.18,.05,face,-.02),solid('rim',q,-.42,.12,.085,rim,.075),solid('back',q,-1.0,-.2,.08,back,.18)]
    # ---- petals and down on the letters: they lie outward from the middle of every stroke, the innermost ones on top
    sm=cv2.GaussianBlur(q.sd,(0,0),6); gy,gx=np.gradient(sm); ys,xs=np.where(q.din>.035); pick=g.choice(len(ys),46000,replace=False); ys,xs=ys[pick],xs[pick]; X,Y=q.x[ys,xs],q.y[ys,xs]; dn=q.din[ys,xs]; O=np.c_[-gx[ys,xs],gy[ys,xs]]; ln=np.linalg.norm(O,axis=1); w_=np.clip(ln/.9*q.PX/1.0,0,1)[:,None]; rnd=g.normal(size=(len(X),2)); O=O/np.maximum(ln,1e-6)[:,None]*np.clip(ln*q.PX*1.4,0,1)[:,None]+rnd*.34; O/=np.linalg.norm(O,axis=1)[:,None]
    wide=np.array([(l['box'][3]-l['box'][1]) for l in LT])[q.near[ys,xs]]; k=np.where(big[ys,xs]==1,1.,.62); t_=turn(X+(n[ys,xs]-.5)*2.6+g.normal(size=len(X))*.12,big[ys,xs]==1); yellow=t_<.5; vv=q.v[ys,xs]
    z=.15+.30*np.sqrt(np.clip(1-(1-np.clip(dn/.34,0,1))**2,0,1))*k
    a=yellow&(g.random(len(X))<np.where(big[ys,xs]==1,.62,.9)); P=np.c_[X,Y,z][a]; o=np.c_[O,0*X][a]; up=np.clip(dn[a]/.30,0,1); Ln=((.20+.07*g.random(a.sum()))*k[a]*np.clip(.40+dn[a]*3.6,0,1))[:,None]; tip=P+o*Ln*(1-.45*up[:,None])+np.array([0,0,1])*Ln*(.10+.62*up[:,None]); e=np.c_[-o[:,1],o[:,0],0*up]*(.036*k[a])[:,None]; mid=(P+tip)/2+np.array([0,0,.02]); s=.30+.30*(vv[a]-.4)+.16*g.normal(size=a.sum())*.6+.10*up
    pm=paint_mat(.55,.2,.05,name='petal'); dm=paint_mat(.8,.1,.02,1.,name='down'); A,B_,C_=cols(s-.10,GOLD),cols(s+.14,GOLD),cols(s+.42,GOLD); obs.append(quads('petals',[P-e*.6,P+e*.6,mid+e*1.25,mid-e*1.25,mid-e*1.25,mid+e*1.25,tip+e*.55,tip-e*.55],[A,A,B_,B_,B_,B_,C_,C_],pm))
    a=~yellow&(g.random(len(X))<.30)&(dn>.085); N=np.c_[O*(.95-.7*np.clip(dn/.3,0,1))[:,None],np.full(len(X),.75)][a]; obs.append(tufts('fluff',np.c_[X,Y,z+.02][a],N,.135,np.clip(.40+.95*(vv[a]-.42)+.55*(dn[a]-.18)+.24*g.normal(size=a.sum()),0,1),dm,5,12,.34,wide=.045,glow=.05,warm=np.clip(1-abs(X[a]-1.9)/1.4,0,1)*.5))
    # ---- the seeds that let go: they rise from the last letters and drift off over the sky
    k=120; t_=g.random(k)**.8; x=3.2+4.3*t_+g.normal(size=k)*.7; y=-.1+3.3*t_**1.3+g.normal(size=k)*(.5+.6*t_); fly=np.c_[x,y,.5+g.random(k)*1.3-1.6*t_]; obs2=tufts('seeds',fly,np.c_[g.normal(size=k)*.35+.35,np.full(k,.95),.45+g.normal(size=k)*.3],.17,.75+.25*g.random(k),dm,7,13,.42,stem=.22,wide=.05)
    k=46; tufts('seeds2',np.c_[g.uniform(-8.2,8.2,k),g.uniform(-1.5,4.2,k),g.uniform(-6,-2,k)],np.c_[g.normal(size=k)*.4+.3,np.full(k,.9),.5+g.normal(size=k)*.3],.16,.7+.3*g.random(k),dm,8,11,.42,stem=.2,wide=.06)
    # ---- the land: striped hills
    f_=ground_y(G0,2.1,6,.075); meadow(f_,'meadow',.60); leafm=paint_mat(.7,.2,.05,name='leaf'); lane=lambda x,z:np.clip(1-np.exp(-((x+.3+.5*np.sin(z*.3))/(.85+.10*np.clip(z+5,0,20)))**2)*1.3,0,1)
    P,g_=spots(f_,38000,1,(-11,11),(-9,6.4),lane); blades('grass',P,.24,GRASS,leafm,g_)
    BANDS=['c0141e f03a3a ff7a5a ffc0a0','e0600c ff9a2c ffc860 fff0b0','c8a8d8 f4ecf8 ffffff ffffff','2a4cc8 4f8cff 9cc0ff e0f0ff','c01a78 ff4fa0 ff9ac8 ffe0f0']
    P,g_=spots(f_,64000,2,(-26,26),(-34,5.2)); band=(P[:,2]*.42+1.5*np.sin(P[:,0]*.16+P[:,2]*.05)+.20*P[:,0]); ph=band-np.floor(band); keep=(ph<.60)&(lane(P[:,0],P[:,2])>g_.random(len(P)))&(g_.random(len(P))<np.where(P[:,2]>-9,.55,1)); P,band=P[keep],band[keep]; far=np.clip(-P[:,2]/14,0,2.2); P[:,1]+=.13+.10*g_.random(len(P)); idx=np.floor(band).astype(int)%5; t_=.35+.5*g_.random(len(P)); cc=np.zeros((len(P),3))
    for i,b_ in enumerate(BANDS): cc[idx==i]=cols(t_[idx==i],b_)
    for lo,hi,sz in ((-1,.35,.115),(.35,1.0,.18),(1.0,3,.30)):
        a=(far>=lo)&(far<hi); petals('ribbon'+str(sz),P[a],np.c_[g_.normal(size=(a.sum(),2))*.25+[0,.85],np.full(a.sum(),.65)],sz,cc[a],pm,int(sz*100),5 if sz<.2 else 4)
    # ---- the tall clocks
    for i,(x,y,z,r,x0) in enumerate([(-7.6,2.0,-3.2,1.45,-8.5),(8.15,2.55,-4.6,1.0,8.9),(-5.0,3.55,-9,1.35,-4.6),(-10.6,4.6,-13,1.9,-10.2),(-14.5,6.0,-24,2.3,-14),(12.6,7.0,-26,2.1,12.3),(-7.0,6.4,-28,1.7,-6.8),(7.4,-2.05,2.0,.42,7.5),(-7.3,-1.9,2.2,.5,-7.2),(-6.5,-2.35,2.9,.34,-6.55),(6.6,-2.4,3.0,.33,6.6)]): clock((x,y,z),r,620 if r>1.25 and z>-12 else 330,40+i,dm,float(f_(x0,z)),x0)
    # ---- the coral arch, and stone that floats in the sky
    kit.start('arch'); g=np.random.default_rng(11); AX,AZ=17.0,-46
    for i,a in enumerate(np.linspace(-.10,pi+.10,21)): r=16.4+.8*sin(a*3); s_=2.5+1.5*abs(cos(a))**2+.5*g.random(); kit.rock((AX+r*cos(a),-3+r*sin(a)*1.06,AZ+g.normal()*.5),(s_*1.05,s_*1.15,s_*.9),700+i,3,'rock2',.60,16,26,g.random()*3)
    for a in np.linspace(.55,pi-.45,9): r=18.8+.8*sin(a*3); kit.rock((AX+r*cos(a),-3.2+r*sin(a)*1.10,AZ),(2.2,.7,2.2),760+int(a*10),2,'meadow',.62,12,26)
    for i,(x,y,z,s_) in enumerate([(-13.5,8.4,-44,2.7),(-22,5.2,-52,3.6),(-7.5,11.6,-60,2.6)]):
        for j in range(4): kit.rock((x+g.normal()*.3*s_,y-j*s_*.62,z),(s_*(1.25-.27*j),s_*.62,s_*(1.1-.25*j)),800+i*9+j,3,'rock2',.62-.05*j,14,26,g.random()*3)
        kit.rock((x,y+s_*.42,z),(s_*1.28,s_*.28,s_*1.1),860+i,3,'meadow',.62,14,26)
    piece(paint_mat(.85,.15,.10,name='stone'),tint=strata); 
    kit.start('stones')
    for i,(x,z,s_) in enumerate([(-8.4,1.2,.55),(8.5,1.0,.6),(5.6,3.4,.24),(-4.9,3.6,.2)]): kit.rock((x,float(f_(x,z))+.1,z),(s_*1.4,s_*.9,s_),620+i,3,'rock2',.58)
    piece(paint_mat(.85,.15,.10,name='stone2'),tint=strata)
    sun('key',(-.55,.72,.65),'fff0cc',3.6,.08); sun('back',(.55,.45,-.75),'ffe6b0',2.3,.15); area('front',(0,3,9),(0,0,0),'dcecff',150,8)
    return dict(sheet=q,obs=obs,fog=('bfe2fa',12,72,.50),aura=('0e3a6a',.62,.40),exposure=.93,sweep=sweep)
def over(c,d,xx,yy,m,k):
    f=1 if k=='full' else .4; c=sky_clouds(c,d,xx,yy,[(0,.44,.40,.70,.95,0),(1,.08,.36,.5,.9,1),(2,.92,.36,.55,.9,0),(1,.26,.10,.36,.7,1)],'7fa8e8 a8ccf4 d4e8fa f6f4f0 fffaf0 ffffff',f); return rays(c,xx,yy,(-.06,-.05),'fff2b8',.17*f,5,mask=step(24,40,d)*.95+.05)
def sweep():
    for n in ('key','back','front'): LIGHTS[n].hide_render=True
    area('beam',(3,3.4,7),(0,-.2,0),'fff4d0',1500,1.5)
GRADE=dict(q=74)          # so many fine petals: at 84 the picture is over the size limit (tools/check-titles.mjs)
