"""Ice Caverns: cut ice letters with snow on their shoulders and icicles below, in a violet cave lit by magenta and cyan crystals."""
from stage import *
FLOOR=-3.25
def build(samples):
    begin(34,(0,-.75),(0,.1),samples=samples)
    world(even('1b1a78 4a3fc4 7fd8ff c7fbff 8f7dff 4a2bb8 1d1270'),1.15,('7f86f0',.6))
    add_ramp('frost','170a4c 2e1682 4a2fb0 5a64d8 8fbcf6 f0feff'); add_ramp('cyan','0a3fa8 0f7fe0 25c4ff 7af0ff c9ffff ffffff'); add_ramp('pink','5a12a8 a024d8 ea3fe6 ff7af0 ffbdfb ffffff')
    LT=words([dict(text='Ice',font='germania-one',width=4.75,y=.86,jig=.02,gap=.11,grow={0:1.05},seed=2),dict(text='Caverns',font='germania-one',width=11.6,x=-.1,y=-2.78,arc=.10,jig=.016,gap=.085,grow={0:1.12},seed=6)])
    fat=.07; q=Sheet(LT); m=np.clip((q.sd+fat)*q.PX+.5,0,1); din=np.maximum(q.sd+fat,0)
    e,i,dx,dy,n=q.cells(.62,5,1,1.25); rng=np.random.default_rng(7); tx,ty,tn=(rng.normal(size=n)*.5)[i],(rng.normal(size=n)*.5)[i],rng.random(n)[i]; e2,i2,_,_,n2=q.cells(.23,9,1,1.6); t2=rng.random(n2)[i2]
    fine=q.noise(6,3,sx=.5,sy=1.4,seed=3); big=q.noise(1.1,3,seed=8); edge=np.exp(-(din/.05)**2); lines=np.exp(-(e/.013)**2)
    v=.44+.52*(q.v-.38)+.34*(tn-.5)+.14*(ty+tx*.6)+.10*(t2-.5)+.16*(fine-.5)+.10*(big-.5); v=v+.34*lines*(.4+.6*t2)+.32*edge
    c=ramp(np.clip(v,0,1),even('1c1f9c 2a55d8 2fa5f2 6fe0fb c6fbff ffffff')); vio=step(.62,.95,rng.random(n)[i])*.55*(1-.5*q.v); c=c*(1-vio[...,None])+ramp(np.clip(v,0,1),even('3a1496 6a30d8 a765f5 d8a4ff f6dcff ffffff'))*vio[...,None]
    H=pillow(q,.18)*.4+(tx*dx+ty*dy)*.20*step(0,.05,e)+.012*fine
    H=cv2.GaussianBlur(H,(0,0),1.7)
    inner=step(.05,.45,din)*(.16+.5*(1-q.v))*(.55+.9*big)
    face=sheet_mat('ice',c,H,rough=np.clip(.10+.35*step(.5,.75,big)+.1*fine,.05,.6),spec=.7,glow=np.clip(inner*.75,0,1),bump=.85,coat=.6)
    r=ramp(np.clip(.72+.5*(fine-.5)+.2*(q.v-.5),0,1),even('2a55d8 49b4f5 8fe6ff d6fcff ffffff ffffff')); rim=sheet_mat('rimice',r,.03*fine,rough=.18,spec=.7,bump=.8,coat=.5)
    back,t,p=mat('back',.35,.6); p.inputs['Base Color'].default_value=L('1d1478')
    obs=[solid('front',q,-.12,.32,.03,face,fat,1,.004),solid('rim',q,-.46,.20,.07,rim,fat+.055,1,.006),solid('back',q,-1.05,-.2,.06,back,fat+.19,2)]
    # snow on every shoulder, icicles under every foot
    E=edges(LT,q,True,.075,.62); r2=np.random.default_rng(3); w=kit.noise(np.c_[E[:,0]*1.6,E[:,1]*1.6,0*E[:,0]+5]); P=[];R=[]
    for (x,y,nx,ny,_),k in zip(E,w):
        if k<.42: continue
        h=.03+.12*k
        for z in (-.22,.02,.26): P.append((x+r2.normal()*.02,y+fat+.02+r2.normal()*.012,z+r2.normal()*.03)); R.append((h*1.25,h*(.8+.5*r2.random()),h*1.25))
        if r2.random()<.16*k*2: P.append((x,y+fat-.10,.31)); R.append((.075,.16+.1*r2.random(),.07))
    sm,t,p=mat('snow',.8,.2); p.inputs['Base Color'].default_value=L('eef6ff'); p.inputs['Emission Color'].default_value=L('9fc4ff'); p.inputs['Emission Strength'].default_value=.10; p.inputs['Subsurface Weight'].default_value=.25; p.inputs['Subsurface Scale'].default_value=.12
    obs.append(snow('snow',P,R,.024,sm))
    E=edges(LT,q,False,.075,.7); kit.start('icicles')
    for x,y,nx,ny,_ in E:
        if r2.random()<.40:
            ln=.10+.62*r2.random()**2.6; kit.lathe([(y-fat+.05,.05+.05*ln,.75),(y-fat-ln*.4,.034+.03*ln,.72),(y-fat-ln,.002,.98)],'cyan',6,False) if 0 else spike(x,y-fat+.04,r2.uniform(-.2,.25),ln,.035+.055*ln)
    cl=paint_mat(.12,.8,.05,1.,'clear'); obs.append(piece(cl))
    # the cave: rock frame, hanging spikes, floor, drifts
    from kit import rock
    kit.start('cave'); g=np.random.default_rng(12)
    for k in range(15):
        t_=k/14; a=pi*(1.10-1.20*t_); x,y=10.4*cos(a),-1.2+6.9*sin(a); rock((x,y,-3-3*g.random()),(2.0+g.random(),2.0+g.random(),2.2),200+k,3,'frost',.36)
    for k in range(17):
        t_=k/16; a=pi*(1.08-1.16*t_); x,y=11.6*cos(a),-1.6+7.8*sin(a); rock((x*1.12,y,-12-5*g.random()),(2.6+g.random(),2.6+g.random(),2.2),230+k,3,'frost',.50)
    for k in range(13): x=-9+18*g.random(); z=-3-8*g.random(); ln=.8+2.2*g.random()**1.5*(.4+abs(x)/9); kit.lathe([(5.6-.25*abs(x)*.4,.42,.4),(5.2-ln*.5,.22,.55),(4.9-ln,.02,.85)],'frost',7,False) if 0 else spike(x,5.3-.03*x*x*.5,z,ln+1.2,.34,'frost',.45)
    for k,(x,z,s_) in enumerate([(-8.6,-1,1.1),(8.8,-1.2,1.2),(-9.4,2.6,.9),(9.3,2.8,.9),(-3,-17,1.8),(4,-19,2.4)]): rock((x,FLOOR+.1,z),(1.2*s_,.8*s_,s_),260+k,3,'frost',.45)
    piece(paint_mat(.3,.55,.22,name='caverock',cracks=.5))
    kit.start('gems')
    def bunch(x,z,s_,pal,seed,n_=9,y=FLOOR-.1,lean=.0):
        h=np.random.default_rng(seed)
        for j in range(n_): a=h.random()*tau; o=h.random()**.6; crystal((x+.45*s_*o*cos(a),y,z+.4*s_*o*sin(a)),(.75*o*cos(a)+lean,1.25,.5*o*sin(a)+.1),s_*(1.9-1.05*o)*(.8+.35*h.random()),.21*s_*(1.15-.4*o),.08,.46,pal,glow=.30,seed=seed*31+j)
        lamp((x,FLOOR+1.1*s_,z+1.0*s_),{'pink':'ff4fe6','cyan':'35d6ff'}[pal],12*s_*s_,.4)
    bunch(-7.0,-1.9,1.55,'pink',1,11,lean=-.1); bunch(7.15,-2.0,1.6,'cyan',2,11,lean=.1); bunch(-5.2,-6,1.2,'cyan',3); bunch(5.0,-6.5,1.3,'pink',4); bunch(-8.2,1.6,.75,'cyan',5,8); bunch(8.1,1.7,.75,'pink',6,8); bunch(-1.6,-13,1.7,'pink',7); bunch(2.6,-15,1.9,'cyan',8)
    piece(paint_mat(.15,.8,.05,1.3,'gem'))
    P=[];R=[]; g=np.random.default_rng(4)
    for l in LT:
        if l['line']==1:
            for j in range(9): P.append((g.uniform(l['box'][0]-.1,l['box'][2]+.1),FLOOR+.02,g.uniform(-.6,.45))); s_=g.uniform(.22,.5); R.append((s_*1.5,s_*.8,s_*.9))
    for j in range(60): x=g.choice([-1,1])*g.uniform(5.6,10); P.append((x,FLOOR-.08,g.uniform(-3.5,3.2))); s_=g.uniform(.3,.85); R.append((s_*1.6,s_*.5,s_*1.1))
    snow('drift',P,R,.06,sm); floor(sm)
    model('blender/enemies/snowglobe_imp.glb',(-5.95,FLOOR+.05,1.9),1.35,yaw=.45); model('blender/enemies/icicle_lobber.glb',(6.35,FLOOR+.05,1.7),1.65,yaw=-.45)
    sun('key',(-.45,.8,.75),'eaf6ff',3.1,.15); area('behind',(0,2.5,-3.5),(0,-.2,0),'7fe8ff',700,9,4); area('left',(-9,1,4),(0,0,0),'ff6af0',170,4); area('right',(9,1,4),(0,0,0),'38c8ff',170,4)
    return dict(sheet=q,obs=obs,fog=('8f9cff',5,40,.62),aura=('140c5c',.72,.35),exposure=.95,sweep=sweep)
def spike(x,y,z,ln,r,pal='cyan',v=.62):
    n=7; A=np.arange(n)*tau/n; ring=lambda yy,k:np.c_[x+r*k*np.sin(A),0*A+yy,z+r*k*np.cos(A)]; kit.grid(np.array([ring(y-ln,.02),ring(y-ln*.62,.42),ring(y-ln*.2,.8),ring(y,1.05)]),np.array([[v+.35],[v+.12],[v],[v+.2]])+.1*np.sin(A+1)[None],pal,True,True)
def floor(sm):
    m,t,p=mat('floor',.1,.6); g=node(t,'ShaderNodeNewGeometry'); n=node(t,'ShaderNodeTexNoise'); n.inputs['Scale'].default_value=.55; n.inputs['Detail'].default_value=4; n.inputs['Distortion'].default_value=1.5; t.links.new(g.outputs['Position'],n.inputs['Vector'])
    v=node(t,'ShaderNodeTexVoronoi',feature='DISTANCE_TO_EDGE'); v.inputs['Scale'].default_value=.55; mv=node(t,'ShaderNodeVectorMath',operation='MULTIPLY_ADD'); mv.inputs[1].default_value=(.7,.7,.7); t.links.new(n.outputs[1],mv.inputs[0]); t.links.new(g.outputs['Position'],mv.inputs[2]); t.links.new(mv.outputs[0],v.inputs['Vector'])
    r=node(t,'ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=.28; e[0].color=L('2a1f9a'); e[1].position=.72; e[1].color=L('b8e6ff'); a=e.new(.5); a.color=L('3f63dc'); t.links.new(n.outputs[0],r.inputs[0])
    k=node(t,'ShaderNodeValToRGB'); e=k.color_ramp.elements; e[0].position=0; e[0].color=(1,1,1,1); e[1].position=.035; e[1].color=(0,0,0,1); t.links.new(v.outputs[0],k.inputs[0]); mx=node(t,'ShaderNodeMix',data_type='RGBA'); t.links.new(k.outputs[0],mx.inputs[0]); t.links.new(r.outputs[0],mx.inputs[6]); mx.inputs[7].default_value=L('d8fbff'); t.links.new(mx.outputs[2],p.inputs['Base Color'])
    mr=node(t,'ShaderNodeMapRange'); mr.inputs[1].default_value=.4; mr.inputs[2].default_value=.7; mr.inputs[3].default_value=.06; mr.inputs[4].default_value=.55; t.links.new(n.outputs[0],mr.inputs[0]); t.links.new(mr.outputs[0],p.inputs['Roughness'])
    mesh('floor',[(-60,FLOOR,30),(60,FLOOR,30),(60,FLOOR,-80),(-60,FLOOR,-80)],[(0,1,2,3)],None,m)
def over(c,d,xx,yy,m,k):
    f=1 if k=='full' else .4
    sky=(d>800).astype(np.float32); wv=.50+.022*np.sin(xx*13+.6)+.012*np.sin(xx*31+2); curl=lambda y0,h,ph:np.where(yy<wv+y0,np.exp(-((wv+y0-yy)/h)),np.exp(-((yy-wv-y0)/.008)))*(.55+.45*np.sin(xx*95+ph+5*np.sin(xx*17)))      # curtains of northern light in the cave mouth
    c=c*(1-.45*sky*f**0)[...,None]+c*lin(hexc('8f8cff'))*(.55*sky)[...,None]; c=c+lin(hexc('4affd0'))*(sky*curl(.03,.07,0)*.75*f)[...,None]+lin(hexc('d86aff'))*(sky*curl(-.02,.09,2)*.7*f)[...,None]
    rng=np.random.default_rng(3); s=np.zeros(xx.shape,np.float32); h,w=s.shape
    for i in range(170): x,y,r=rng.random()*w,rng.random()*h,(.4+1.5*rng.random()**3)*w/960; cv2.circle(s,(int(x*8),int(y*8)),int(r*8),float(.35+.65*rng.random()),-1,cv2.LINE_AA,3)
    return c+lin(hexc('dff6ff'))*(cv2.GaussianBlur(s,(0,0),w/1900)*(1-.75*m)*.8*f)[...,None]
def sweep():
    for n in ('key','behind','left','right'): LIGHTS[n].hide_render=True
    for n in ('behind',): LIGHTS[n].hide_render=False; LIGHTS[n].data.energy*=.5
    area('beam',(2.5,3.6,7),(0,-.2,0),'e9fbff',1300,1.4)
GRADE=dict(sat=1.13,contrast=.15)
