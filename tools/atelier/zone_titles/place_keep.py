"""Drowned Keep: castle stone letters standing in the turquoise sea, gold rim, moss on top, the castle's round window in the o."""
from stage import *
import stage as s
from keep import tower
WATER=-2.72
def build(samples):
    begin(33,(0,-.9),(0,.12),samples=samples)
    world(even('0a6f8c 25b8bd 8ff0dc fff0c4 6fd3d6 1d7fb4 124a8f'),1.0,('c4cdea',.85))
    LT=words([dict(text='DROWNED',font='almendra',width=12.9,y=.62,arc=.2,jig=.018,gap=.06,grow={0:1.22,6:1.0},seed=3),dict(text='KEEP',font='almendra',width=9.4,y=-2.98,jig=.016,gap=.07,grow={0:1.2},seed=5)])
    q=Sheet(LT); X,Y=q.x,q.y
    # stone courses, every letter with its own rows
    rng=np.random.default_rng(4); ch=.40; wob=(q.noise(.9,2)-.5)*.10; yy=Y+wob+np.array([rng.random()*.4 for _ in LT])[q.near]; r=np.floor(yy/ch); fy=yy/ch-r; wd=.62; xx=X+(q.noise(1.1,2,seed=4)-.5)*.08+(r%2)*wd*.5+np.sin(r*12.9)*.13; cx=np.floor(xx/wd); fx=xx/wd-cx
    e=np.minimum(np.minimum(fx,1-fx)*wd,np.minimum(fy,1-fy)*ch); joint=step(.012,.045,e); h=np.sin(cx*127.1+r*311.7+q.near*7.7)*43758.5; tone_=h-np.floor(h)
    edge=np.exp(-(q.din/.055)**2); n=q.noise(2.2,4,seed=2); fine=q.noise(7,3,sx=.6,sy=1.6,seed=9)
    v=.60+.24*(tone_-.5)+.34*(n-.5)+.16*(fine-.5)+.20*(q.v-.5)+.14*np.exp(-(e-.06)**2/.0006)*(fy>.45)-.10*(fy<.3)*(1-step(.03,.12,e))
    v=v-.02+.26*(q.v-.45); v=v*joint+.17*(1-joint)+.20*edge
    c=ramp(np.clip(v,0,1),even('3a1850 74386e b85f84 ea9384 ffc890 fff0c4'))
    cool=step(.62,.95,tone_)*.5; c=c*(1-cool[...,None])+ramp(np.clip(v,0,1),even('2a1c5c 523f92 8068b8 b08fcb e0b6cf ffe9da'))*cool[...,None]
    wet=step(.75,-.05,Y-WATER+(n-.5)*.9); alg=ramp(np.clip(v*1.05,0,1),even('07334a 0b5a62 168c7c 4cc08a b4e88e f4ffc4')); c=c*(1-.82*wet[...,None])+alg*.82*wet[...,None]
    H=pillow(q,.2)*.9+joint*.06+.03*n+.012*fine+tone_*.02
    face=sheet_mat('stone',c,H,rough=np.clip(.72-.35*wet-.1*(fine-.5),.2,.9),spec=.4,bump=.9)
    # rim: old gold, sea-green in the low places
    g=np.clip(.62+.5*(q.noise(3,3,seed=5)-.5)+.25*(q.v-.4),0,1); gc=ramp(g,even('7a2a2a c4552a f08a34 ffb84a ffdc86 fff2c4')); pat=step(.56,.72,q.noise(1.7,3,seed=6))*.15*(1-.8*q.v); pat=np.maximum(pat,wet*.6); gc=gc*(1-pat[...,None])+ramp(g,even('0a3f58 0f7480 27ad9f 74dcb9 c9f7d2 ffffff'))*pat[...,None]
    rim=sheet_mat('rim',gc,.02*q.noise(5,3,seed=8),rough=.34,spec=.5,metal=.12,bump=.6)
    back,t,p=mat('back',.6,.4); p.inputs['Base Color'].default_value=L('3a1550')
    obs=[solid('front',q,-.10,.30,.035,face),solid('rim',q,-.42,.25,.085,rim,.075),solid('back',q,-1.0,-.2,.07,back,.20)]
    E=edges(LT,q,True,.05,.6); kit.start('moss'); r2=np.random.default_rng(8)
    # moss cushions and trailing ivy on the tops
    n0=kit.noise(np.c_[E[:,0]*.8,E[:,1]*.8,0*E[:,0]+2]); T=E[n0>.47]; T=np.repeat(T,16,0); P=np.c_[T[:,0]+r2.normal(size=len(T))*.05,T[:,1]+r2.random(len(T))*.09-.03-abs(r2.normal(size=len(T)))*.06,r2.uniform(-.34,.36,len(T))]
    N=np.c_[T[:,2]*.4,np.full(len(T),.7),np.full(len(T),.55)]+r2.normal(size=(len(T),3))*.35; pm=paint_mat(.7,.2,.08,name='leaf'); obs.append(leafy('moss',P,N,.085,cols(.35+.5*(P[:,1]-T[:,1]+.06)/.1*.6+r2.random(len(T))*.3,'0b3f4a 12695a 2f9a58 83cf57 d3ef78 fbffc8'),pm,1,1.5))
    vine=[]
    for k in range(26):
        a=E[r2.integers(len(E))]; ln=r2.uniform(.35,1.25)
        for i in range(int(ln/.055)): vine.append((a[0]+.07*sin(i*.5+k),a[1]+.04-i*.055,.35+.04*r2.random()))
    vine=np.array(vine); obs.append(leafy('vine',vine,np.c_[r2.normal(size=(len(vine),2))*.35,np.ones(len(vine))],.10,cols(.3+r2.random(len(vine))*.5,'0b3f4a 12695a 2f9a58 83cf57 d3ef78 fbffc8'),pm,2,1.5))
    fl=T[r2.integers(len(T),size=46)]; P=np.c_[fl[:,0],fl[:,1]+.05,r2.uniform(.15,.4,len(fl))]; obs.append(petals('bloom',P,np.c_[r2.normal(size=(len(fl),2))*.3+[0,.4],np.ones(len(fl))],.10,cols(.6+r2.random(len(fl))*.4,'ff9a4a ffc56a ffe9a0 fffbe6'),pm,3))
    # the round tide window in the o, small lit windows, a lantern on the K, pennants
    o=[l for l in LT if l['ch']=='O'][0]; ins=min(o['c'],key=lambda c:np.ptp(c[:,0])); cx_,cy_=(ins.max(0)+ins.min(0))/2; rx=np.ptp(ins[:,0])/2; ry=np.ptp(ins[:,1])/2
    kit.start('window')
    with kit.at(cx_,cy_,-.32,s=(rx+.12,ry+.12,1)):
        A=np.linspace(0,tau,32,endpoint=False); ring=lambda r,z:np.c_[r*np.sin(A),r*np.cos(A),0*A+z]
        kit.add(np.vstack([[0,0,0],ring(1,0)]),[(0,(i+1)%32+1,i+1) for i in range(32)],np.r_[.98,np.full(32,.25)],'tide',False,.55)
        for i in range(6): a=i*tau/6; kit.tube([(.2*sin(a),.2*cos(a),.05),(sin(a),cos(a),.05)],'gold',.035,5,.5)
        kit.grid(np.array([ring(.22,.03),ring(.24,.1),ring(.34,.1),ring(.36,.02)]),np.array([[.3],[.7],[.85],[.4]]),'gold',True,False)
    k0=[l for l in LT if l['ch']=='K'][0]; d0=[l for l in LT if l['ch']=='D'][0]
    kit.pennant((k0['box'][0]+.42,k0['box'][3]-.05,-.1),.62,1.0,'rose',2,-1)
    kit.pennant((LT[6]['box'][2]-.30,LT[6]['box'][3]-.05,-.1),.6,1.05,'rose',5,1)
    obs.append(piece())
    lamp((cx_,cy_,.7),'46e6ff',14,.2)
    # sunk towers left and right, the far keep between them
    kit.start('towers')
    for a in [(-9.9,-10,-6,1.9,9.4,4.6,'teal',1,.10),(-6.6,-24,-7,1.8,13.5,5.0,'rose',2,-.05),(9.7,-9,-6,1.75,8.2,4.3,'rose',3,-.13),(6.9,-23,-7,2.0,12.4,5.2,'teal',4,.05),(13.6,-20,-7,2.1,14,5.6,'teal',5,-.04),(-14,-22,-7,2.0,14.6,5.4,'teal',6,.04)]:
        x,z,y0,r,h,rh,roof,sd,lean=a
        with kit.at(x,y0,z,roll=lean): tower(0,0,0,r,h,rh,roof,sd,[(h*.52,-.2*np.sign(x)-.1,.55,1.3,3),(h*.74,.25,.5,1.15,3),(h*.36,.3,.5,1.2,3)],14,.6,ledge=(h*.63,),flag=('rose' if roof=='teal' else 'teal',1.7,-1 if x>0 else 1))
    piece()
    kit.start('stones'); from kit import rock,leaves
    for i,(x,z,d,h) in enumerate([(-7.6,-1.6,1.0,.7),(-6.7,-.4,.55,.42),(7.4,-1.8,1.1,.8),(6.6,-.3,.6,.4),(-9.6,1.2,1.3,.7),(9.5,1.4,1.3,.75),(-5.6,-6,1.2,1.0),(5.2,-7,1.3,1.2),(0,-24,3,1.2),(-3.4,3.6,.5,.2),(8,4.2,.8,.4)]): rock((x,WATER+h*.15,z),(d,h,d*.8),70+i,3,'keep',.5)
    for i,(x,z,s_) in enumerate([(-7.6,-1.6,.8),(7.4,-1.8,.85),(-9.6,1.2,.9),(9.5,1.4,.9)]): leaves((x,WATER+.55*s_,z),.6*s_,260,'ivy',90+i,.12,.55,(1.4,.45,1))
    piece()
    kit.start('lamps')
    for x,z in ((-7.35,-1.35),(7.3,-1.5)): kit.lamppost((x,WATER+.5,z),1.75,0 if x<0 else pi,.8,1.1)
    piece()
    kit.start('perch'); rock((5.6,WATER+.1,2.3),(1.0,.62,.7),91,3,'keep',.5); leaves((6.15,WATER+.5,2.5),.3,120,'ivy',98,.08,.55,(1.4,.45,1)); piece()
    model('blender/enemies/barrel_crab.glb',(5.55,WATER+.62,2.3),1.05,yaw=-.35)
    water(LT,q)
    sun('key',(-.55,.75,.75),'ffe6bc',3.7,.12); sun('rim',(.7,.5,-.7),'c4f0ff',1.6,.2); area('low',(0,WATER+.1,4),(0,1,0),'7af0e0',25,9,2)
    return dict(sheet=q,obs=obs,fog=('6fc4d8',6,60,.62),aura=('0b3a66',.7,.35),exposure=.98,sweep=lambda:sweep(('fff3c8',),1.0))
def water(LT,q):
    m,t,p=mat('sea',.08,.5); g=node(t,'ShaderNodeNewGeometry'); mp=node(t,'ShaderNodeMapping'); mp.inputs[3].default_value=(1,1.7,1); t.links.new(g.outputs['Position'],mp.inputs[0])
    n=node(t,'ShaderNodeTexNoise'); n.inputs['Scale'].default_value=.9; n.inputs['Detail'].default_value=3; n.inputs['Distortion'].default_value=.6; t.links.new(mp.outputs[0],n.inputs['Vector'])
    mv=node(t,'ShaderNodeVectorMath',operation='MULTIPLY_ADD'); mv.inputs[1].default_value=(.9,.9,.9); t.links.new(n.outputs[1],mv.inputs[0]); t.links.new(mp.outputs[0],mv.inputs[2])
    vo=node(t,'ShaderNodeTexVoronoi',feature='DISTANCE_TO_EDGE'); vo.inputs['Scale'].default_value=1.15; t.links.new(mv.outputs[0],vo.inputs['Vector'])
    r=node(t,'ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=0; e[0].color=L('a8f7ea'); e[1].position=.30; e[1].color=L('0b86a4'); a=e.new(.03); a.color=L('4fdcd6'); a=e.new(.08); a.color=L('17a9b8'); t.links.new(vo.outputs[0],r.inputs[0])
    # foam where stone meets the sea, painted from the letters' own footprint
    w_=1600; h_=800; row=int((H0/2-WATER)*q.PX); on=cv2.resize((q.m[row:row+1]>127).astype(np.uint8)*255,(w_,1),interpolation=cv2.INTER_AREA)[0]>90; f=np.ones((h_,w_),np.uint8); z=(np.arange(h_)+.5)/h_*8-4; f[(z>-1.0)&(z<.3)]=1-on.astype(np.uint8); d=cv2.distanceTransform(f,cv2.DIST_L2,5)*16/w_
    xg,zg=np.meshgrid((np.arange(w_)+.5)/w_*16-8,z); nn=kit.fbm(np.c_[xg.ravel()*1.6,zg.ravel()*2.4,0*xg.ravel()],3).reshape(h_,w_); n3=kit.fbm(np.c_[xg.ravel()*4.2+9,zg.ravel()*5.5,0*xg.ravel()+2],3).reshape(h_,w_); foam=np.maximum(.85*step(.17,.02,d+(nn-.5)*.26)*step(.36,.60,n3+.25*step(.05,0,d)),.75*np.exp(-((d-.34-(nn-.5)*.3)/.035)**2)*step(.35,.5,nn)); foam=np.maximum(foam,.45*np.exp(-((d-.62-(nn-.5)*.5)/.03)**2)*step(.45,.6,nn))
    im=image('foam',foam[::-1].astype(np.float32),False); tx=node(t,'ShaderNodeTexImage',image=im,extension='CLIP'); m2=node(t,'ShaderNodeMapping'); m2.inputs[1].default_value=(.5,.5,0); m2.inputs[3].default_value=(1/16,1/8,1); t.links.new(g.outputs['Position'],m2.inputs[0]); t.links.new(m2.outputs[0],tx.inputs[0])
    mx=node(t,'ShaderNodeMix',data_type='RGBA'); t.links.new(tx.outputs[0],mx.inputs[0]); t.links.new(r.outputs[0],mx.inputs[6]); mx.inputs[7].default_value=L('ffffff'); t.links.new(mx.outputs[2],p.inputs['Base Color']); t.links.new(mx.outputs[2],p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value=.30
    bu=node(t,'ShaderNodeBump'); bu.inputs['Strength'].default_value=.35; bu.inputs['Distance'].default_value=.16; t.links.new(n.outputs[0],bu.inputs['Height']); t.links.new(bu.outputs[0],p.inputs['Normal'])
    mesh('sea',[(-300,WATER,40),(300,WATER,40),(300,WATER,-400),(-300,WATER,-400)],[(0,1,2,3)],None,m)
def over(c,d,xx,yy,m,k):
    f=1 if k=='full' else .35
    c=c+lin(hexc('ffd98a'))*(np.exp(-(((xx-.5)/.42)**2+((yy-.6)/.16)**2))*.35*f*(d>30))[...,None]
    c=sky_clouds(c,d,xx,yy,[(0,.5,.47,.62,.95,0),(1,.12,.50,.5,.9,1),(2,.9,.49,.5,.9,0),(3,.47,.10,.5,.55,1),(1,.80,.16,.34,.5,0)],'2f7fb4 59b2cf 93dada d6efd6 ffeec2 fffbe8',f)
    return rays(c,xx,yy,(.62,-.12),'fff3c0',.24*f,3,mask=step(18,42,d)*.9+.1)
def sweep(c,k):
    for n in ('key','rim'): LIGHTS[n].hide_render=True
    bpy.context.scene.world.node_tree.nodes['Background'].inputs[1].default_value*=.25
    area('beam',(3.5,3.2,7.5),(0,-.3,0),'fff0b8',1500,1.6)
