"""Ice Caverns: letters carved from clear pale ice with a white frosted rim, in a calm dark cave of big ice splinters; northern light far behind."""
from stage import *
FLOOR=-3.25
def build(samples):
    begin(34,(0,-.75),(0,.1),samples=samples)
    world(even('16205e 1c2c78 27449a 2a4a9c 1c2a78 121a54 0a0f38'),1.0,('6a78d8',.50))
    add_ramp('cave','080a2c 101446 1b2464 2c4189 4a74b8 a4d4f2'); add_ramp('cyan','0a3fa8 0f7fe0 25c4ff 7af0ff c9ffff ffffff'); add_ramp('pink','5a12a8 a024d8 ea3fe6 ff7af0 ffbdfb ffffff')
    LT=words([dict(text='Ice',font='germania-one',width=4.75,y=.86,jig=.02,gap=.13,grow={0:1.05},seed=2),dict(text='Caverns',font='germania-one',width=11.6,x=-.1,y=-2.78,arc=.10,jig=.016,gap=.10,grow={0:1.12},seed=6)])
    fat=.07; q=Sheet(LT); din=np.maximum(q.sd+fat,0); CH=.135      # CH = width of the slanted cut round every letter
    sm=cv2.GaussianBlur(q.sd,(0,0),2.2); gy,gx=np.gradient(sm); gl=np.hypot(gx,gy)+1e-6; nx,ny=-gx/gl,gy/gl      # which way each cut faces
    lit=nx*-.55+ny*.83; cut=step(CH+.012,CH-.012,din); ridge=np.exp(-((din-CH)/.016)**2)*step(.5,.9,gl*q.PX)
    # inside: long soft planes running down the ice, a few hairline cracks, tiny bubbles
    def planes(size,rot,seed):
        rng=np.random.default_rng(seed); w=(q.noise(.5,2,seed=seed)-.5)*.5; t=(q.x*cos(rot)+q.y*sin(rot)+w)/size; k=np.floor(t).astype(int); f=t-k; r_=rng.random(400)
        return r_[(k+200)%400],f*size
    a,fa=planes(1.05,.55,3); a2,fb=planes(1.7,-.75,9); hair=np.maximum(np.exp(-(fa/.010)**2)*(a>.35),np.exp(-(fb/.009)**2)*(a2>.45))*step(.40,.62,q.noise(1.3,2,seed=4))
    feather=np.exp(-fa/.26)*(a>.35)*.8+np.exp(-fb/.34)*(a2>.45)*.7; second=np.exp(-((din-CH-.075)/.016)**2)      # planes of old breaks, bright at one side; and the back edge seen through the ice
    big=q.noise(.9,3,seed=8); fine=q.noise(6,3,sx=.5,sy=1.6,seed=3); bub=np.zeros((q.h,q.w),np.float32); g=np.random.default_rng(2)
    for _ in range(420): cv2.circle(bub,(int(g.uniform(.05,.95)*q.w),int(g.uniform(.05,.95)*q.h)),int(g.integers(1,4)),float(g.uniform(.25,.8)),-1,cv2.LINE_AA)
    bub*=step(.18,.24,din)
    core=step(CH,CH+.16,din); v=.31+.48*q.v+.20*(a-.5)+.15*(a2-.5)+.16*(big-.5)+.05*(fine-.5)-.13*core+.21*feather; inside=ramp(np.clip(v,0,1),even('0f86d2 25aeea 55d3f7 92edfd d4fcff ffffff'))
    cv=.50+.42*lit+.16*(q.v-.5)+.05*(fine-.5); cuts=ramp(np.clip(cv,0,1),even('1467c8 2fa4ea 7cdcf8 c2f7ff f2feff ffffff'))
    c=inside*(1-cut[...,None])+cuts*cut[...,None]; w=np.clip(ridge*.75+hair*.8*(1-cut)+bub*.6+second*.22*(1-cut),0,1)[...,None]; c=c*(1-w)+w
    H=np.minimum(din,CH)*.62+.018*(a-.5)*(1-cut)+.014*(a2-.5)*(1-cut)+.004*fine; H=cv2.GaussianBlur(H.astype(np.float32),(0,0),1.6)
    glow=np.clip(.10+.20*(1-cut)*(.4+.6*q.v)+.25*ridge,0,1)
    face=sheet_mat('ice',c,H,rough=np.clip(.10+.22*step(.5,.75,big)+.06*fine,.05,.5),spec=.6,glow=glow,bump=.8,coat=.5)
    r=ramp(np.clip(.80+.25*(fine-.5)+.30*(q.v-.5),0,1),even('4f9ae6 86cdf6 b4e8fc d6f6ff ecfcff ffffff')); rim=sheet_mat('rimice',r,.02*fine,rough=.35,spec=.5,glow=np.full((q.h,q.w),.16,np.float32),bump=.6,coat=.3)
    back,t,p=mat('back',.35,.5); p.inputs['Base Color'].default_value=L('0c1350')
    obs=[solid('front',q,-.12,.30,.03,face,fat,1,.004),solid('rim',q,-.46,.25,.075,rim,fat+.07,2,.006),solid('back',q,-1.05,-.2,.06,back,fat+.195,2)]
    # thin snow, only where nothing of the same letter stands above it
    E=edges(LT,q,True,.06,.60); r2=np.random.default_rng(3); P=[];R=[]; w=kit.noise(np.c_[E[:,0]*1.3,E[:,1]*1.3,0*E[:,0]+5])
    for (x,y,nx_,ny_,li),k in zip(E,w):
        ix=int((x+W0/2)*q.PX); col=np.where((q.m[:,ix]>127)&(q.id[:,ix]==int(li)))[0]
        if k<.36 or len(col)==0 or y<H0/2-col[0]/q.PX-.07: continue
        h=.05+.085*(k-.36)/.4
        for z in (-.24,-.04,.15): P.append((x,y+fat+.065+r2.normal()*.006,z)); R.append((h*1.7,h*(.9+.35*r2.random()),h*1.5))
    sw,t,p=mat('snow',.85,.15); p.inputs['Base Color'].default_value=L('f2f8ff'); p.inputs['Emission Color'].default_value=L('b8d6ff'); p.inputs['Emission Strength'].default_value=.10; p.inputs['Subsurface Weight'].default_value=.2; p.inputs['Subsurface Scale'].default_value=.1
    obs.append(snow('snow',P,R,.022,sw))
    E=edges(LT,q,False,.075,.8); kit.start('icicles'); used=[]
    for j in r2.permutation(len(E)):
        x,y=E[j][:2]
        if y<-2.3 or any(abs(x-u)<.13 and abs(y-v_)<.4 for u,v_ in used) or r2.random()<.12: continue
        used.append((x,y)); ln=.18+.5*r2.random()**2; spike(x,y-fat-.04,r2.uniform(-.1,.15),ln,.035+.06*ln)
    obs.append(piece(paint_mat(.12,.8,.05,.8,'clear')))
    cave(); gems(LT,sw)
    model('blender/enemies/snowglobe_imp.glb',(-6.0,FLOOR+.05,1.9),1.35,yaw=.45); model('blender/enemies/icicle_lobber.glb',(6.3,FLOOR+.05,1.7),1.65,yaw=-.45)
    sun('key',(-.45,.8,.75),'f0f8ff',3.0,.15); area('behind',(0,2.2,-3.5),(0,-.2,0),'6fd8ff',420,9,4); area('left',(-9,1,4),(0,0,0),'b06aff',110,4); area('right',(9,1,4),(0,0,0),'38b8ff',110,4)
    for s_ in (-1,1): area('glint'+str(s_),(s_*2.2,1.5,-6.5),(s_*9,1.6,-3),'48e8e0' if s_>0 else '9a7cff',520,3,6)      # northern light on the inner sides of the cave
    return dict(sheet=q,obs=obs,fog=('2f55b0',4,34,.72),aura=('070b38',.80,.35),exposure=.98,sweep=sweep)
def cave():
    """Big splinters: tall at the sides, hanging from the roof, two paler rows far behind."""
    kit.start('cave'); g=np.random.default_rng(21)
    for s in (-1,1):
        for k,(x,z,h,r,ln) in enumerate([(8.4,-2.6,6.6,1.25,.10),(10.2,-1.8,8.6,1.6,.06),(7.2,-4.4,4.4,.95,.16),(9.2,-5.2,8.8,1.5,-.02),(11.8,-4,9.5,1.9,0),(9.6,.6,2.6,.8,.22)]): shard((s*x,FLOOR-.6,z),(-s*ln*(.6+.8*g.random())*-1,1,.03),h*(.92+.16*g.random()),r,'cave',.40,6,int(60+k*2+s),.26)
        for k,(x,z,h,r) in enumerate([(4.6,-3.4,2.2,.62),(6.2,-2.6,3.3,.85),(8.2,-2.2,4.4,1.15),(10.2,-1.6,5.4,1.5),(7.2,-5.0,4.0,1.1),(9.6,-4.4,5.6,1.5)]): shard((s*x+.2*g.normal(),7.0,z),(-s*.05,-1,.02),h*(.95+.3*g.random()),r,'cave',.36,6,int(90+k*2+s),.26,taper=.72,point=.62)
    for k,(x,h,r) in enumerate([(-2.9,1.15,.55),(-1.5,.9,.5),(.1,1.0,.55),(1.6,.85,.5),(3.0,1.2,.6)]): shard((x,6.9,-3.8),(0,-1,0),h+1.0,r*1.15,'cave',.34,6,120+k,.24,taper=.72,point=.62)
    for x in np.arange(-13,13.1,2.0): shard((x+g.normal()*.4,9.2,-11-2*g.random()),(0,-1,0),2.2+.34*abs(x)+1.0*g.random(),1.0+.05*abs(x),'cave',.46,6,int(200+x*7),.2,taper=.7,point=.65)
    for x in np.arange(-15,15.1,2.0):
        if abs(x)>5.2: shard((x+g.normal()*.4,FLOOR-.5,-12-3*g.random()),(-.03*np.sign(x),1,0),1.2+.62*(abs(x)-4)+1.2*g.random(),1.1+.04*abs(x),'cave',.46,6,int(300+x*7),.24)
    for x in np.arange(-26,26.1,3.1): shard((x+g.normal(),FLOOR-.5,-30-4*g.random()),(0,1,0),1.6+.42*abs(x)+2*g.random(),2.2,'cave',.55,6,int(400+x*5),.2)
    m=paint_mat(.42,.45,.08,name='caveice'); next(n for n in m.node_tree.nodes if n.type=='BUMP').inputs['Strength'].default_value=.05; piece(m)
def gems(LT,sw):
    kit.start('gems')
    def bunch(x,z,s_,pal,seed,n_=8,y=FLOOR-.1,lean=.0):
        h=np.random.default_rng(seed)
        for j in range(n_): a=h.random()*tau; o=h.random()**.6; crystal((x+.45*s_*o*cos(a),y,z+.4*s_*o*sin(a)),(.75*o*cos(a)+lean,1.25,.5*o*sin(a)+.1),s_*(1.9-1.05*o)*(.8+.35*h.random()),.21*s_*(1.15-.4*o),.08,.46,pal,glow=.30,seed=seed*31+j)
        lamp((x,FLOOR+1.1*s_,z+1.0*s_),{'pink':'ff4fe6','cyan':'35d6ff'}[pal],9*s_*s_,.4)
    bunch(-7.35,-1.5,1.45,'pink',1,9,lean=-.1); bunch(7.45,-1.6,1.35,'pink',2,9,lean=.1); bunch(-5.6,-9,1.2,'cyan',3); bunch(6.0,-10,1.3,'cyan',4)
    piece(paint_mat(.15,.8,.05,1.2,'gem'))
    P=[];R=[]; g=np.random.default_rng(4)
    for l in LT:
        if l['line']==1:
            for j in range(9): P.append((g.uniform(l['box'][0]-.15,l['box'][2]+.15),FLOOR-.02,g.uniform(-.5,.35))); s_=g.uniform(.2,.36); R.append((s_*1.9,s_*.62,s_*.9))
    for j in range(46): x=g.choice([-1,1])*g.uniform(6.0,10); P.append((x,FLOOR-.1,g.uniform(-3.5,2.6))); s_=g.uniform(.3,.8); R.append((s_*1.7,s_*.42,s_*1.1))
    snow('drift',P,R,.06,sw); floor()
def spike(x,y,z,ln,r,pal='cyan',v=.62):
    n=7; A=np.arange(n)*tau/n; ring=lambda yy,k:np.c_[x+r*k*np.sin(A),0*A+yy,z+r*k*np.cos(A)]; kit.grid(np.array([ring(y-ln,.02),ring(y-ln*.62,.42),ring(y-ln*.2,.8),ring(y,1.05)]),np.array([[v+.35],[v+.12],[v],[v+.2]])+.1*np.sin(A+1)[None],pal,True,True)
def floor():
    """A dark frozen lake that mirrors the letters, with a few long pale cracks."""
    m,t,p=mat('floor',.1,.7); g=node(t,'ShaderNodeNewGeometry'); n=node(t,'ShaderNodeTexNoise'); n.inputs['Scale'].default_value=.4; n.inputs['Detail'].default_value=3; n.inputs['Distortion'].default_value=1.2; t.links.new(g.outputs['Position'],n.inputs['Vector'])
    v=node(t,'ShaderNodeTexVoronoi',feature='DISTANCE_TO_EDGE'); v.inputs['Scale'].default_value=.34; mv=node(t,'ShaderNodeVectorMath',operation='MULTIPLY_ADD'); mv.inputs[1].default_value=(.8,.8,.8); t.links.new(n.outputs[1],mv.inputs[0]); t.links.new(g.outputs['Position'],mv.inputs[2]); t.links.new(mv.outputs[0],v.inputs['Vector'])
    r=node(t,'ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=.3; e[0].color=L('141c66'); e[1].position=.75; e[1].color=L('3f78c8'); a=e.new(.52); a.color=L('1f3a94'); t.links.new(n.outputs[0],r.inputs[0])
    k=node(t,'ShaderNodeValToRGB'); e=k.color_ramp.elements; e[0].position=0; e[0].color=(.7,.7,.7,1); e[1].position=.014; e[1].color=(0,0,0,1); t.links.new(v.outputs[0],k.inputs[0]); mx=node(t,'ShaderNodeMix',data_type='RGBA'); t.links.new(k.outputs[0],mx.inputs[0]); t.links.new(r.outputs[0],mx.inputs[6]); mx.inputs[7].default_value=L('bfeaff'); t.links.new(mx.outputs[2],p.inputs['Base Color'])
    mr=node(t,'ShaderNodeMapRange'); mr.inputs[1].default_value=.4; mr.inputs[2].default_value=.7; mr.inputs[3].default_value=.05; mr.inputs[4].default_value=.35; t.links.new(n.outputs[0],mr.inputs[0]); t.links.new(mr.outputs[0],p.inputs['Roughness'])
    mesh('floor',[(-60,FLOOR,30),(60,FLOOR,30),(60,FLOOR,-80),(-60,FLOOR,-80)],[(0,1,2,3)],None,m)
def over(c,d,xx,yy,m,k):
    f=1 if k=='full' else .4
    sky=(cv2.erode(d,np.ones((3,3)))>100).astype(np.float32); sky=cv2.GaussianBlur(sky,(0,0),max(.8,d.shape[1]/1600)); wv=.44+.030*np.sin(xx*9+.6)+.012*np.sin(xx*23+2); curl=lambda y0,h,ph:np.where(yy<wv+y0,np.exp(-((wv+y0-yy)/h)),np.exp(-((yy-wv-y0)/.012)))*(.7+.3*np.sin(xx*70+ph+4*np.sin(xx*13)))      # northern light, only in the open sky far behind
    c=c+lin(hexc('3ff0c8'))*(sky*curl(.02,.10,0)*.34*f)[...,None]+lin(hexc('a070ff'))*(sky*curl(-.05,.13,2)*.34*f)[...,None]
    rng=np.random.default_rng(3); s=np.zeros(xx.shape,np.float32); h,w=s.shape
    for i in range(120): x,y,r=rng.random()*w,rng.random()*h,(.4+1.4*rng.random()**3)*w/960; cv2.circle(s,(int(x*8),int(y*8)),int(r*8),float(.3+.6*rng.random()),-1,cv2.LINE_AA,3)
    return c+lin(hexc('dff6ff'))*(cv2.GaussianBlur(s,(0,0),w/1900)*(1-.85*m)*.7*f)[...,None]
def sweep():
    for n in ('key','behind','left','right'): LIGHTS[n].hide_render=True
    for n in ('behind',): LIGHTS[n].hide_render=False; LIGHTS[n].data.energy*=.5
    area('beam',(2.5,3.6,7),(0,-.2,0),'e9fbff',1300,1.4)
GRADE=dict(sat=1.10,contrast=.12,corner='060a30')
