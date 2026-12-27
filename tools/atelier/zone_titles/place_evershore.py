"""EVERSHORE, the game's own name: nine letters, nine islands, on a sunrise sea with more islands fading into the distance. The owner's idea, Dec 27.
The letters live in evershore_letters.py. The castle far out is the real model (unpack.mjs: MODS=<folder with node_modules>).
python3 tools/atelier/zone_titles/make.py evershore <raw folder> --mem 6 --out <folder>      not in the game until the owner says so"""
from evershore_letters import *
CAMY,LOOKY,FOV=.95,-.10,33
def seen(x,y,z):
    """Where a place lands in the picture (0..1)."""
    d=H0/2/tan(radians(FOV/2)); p=Vector((0,CAMY,d)); f=(Vector((0,LOOKY,0))-p).normalized(); r=Vector((1,0,0)); u=r.cross(f); v=Vector((x,y,z))-p; k=1/(2*tan(radians(FOV/2))*v.dot(f)); return .5+v.dot(r)*k*9/16,.5-v.dot(u)*k
def sea(FEET):
    """One sheet of water: clear turquoise and rings of foam round every island, a long golden road under the sun."""
    x=np.r_[-np.geomspace(150,9.2,60),np.linspace(-9.1,9.1,560),np.geomspace(9.2,150,60)]; z=np.r_[np.linspace(7.4,-3.5,360),-3.5-np.geomspace(.04,400,170)]; X,Z=np.meshgrid(x,z); f=lambda a,b_,s,o=3:kit.fbm(np.c_[X.ravel()*a+s,0*X.ravel()+s,Z.ravel()*b_],o).reshape(X.shape)
    w=np.clip(1-(-Z-3)/25,0,1); n=f(.5,1.1,3); n2=f(2.2,4.0,9); fine=f(5,8,5,2); Y=SEA+(.16*(n-.5)+.07*(n2-.5))*w; d=np.full(X.shape,9.)
    for a,b_,rx,rz in FEET: q=np.hypot((X-a)/rx,(Z-b_)/rz); d=np.minimum(d,(q-1)*(rx+rz)/2)
    d=d+.30*(n2-.5)+.10*(fine-.5); shal=np.exp(-np.clip(d,0,9)/.75); ring=np.maximum.reduce([np.exp(-((d-.05)/.055)**2),.85*np.exp(-((d-.36)/.035)**2)*step(.35,.55,n),.55*np.exp(-((d-.72)/.028)**2)*step(.45,.62,n2)]); crest=step(.665,.72,n2*.6+n*.4+.05*(fine-.5))*w*.55
    deep=cols((.35+.55*(n-.5)+.3*(n2-.5)).ravel(),'063a80 0a5aa4 0f7cbc 22a0cc 5cc8dc').reshape(*X.shape,3); c=deep*(1-shal[...,None])+cols((.55+.5*(n2-.5)).ravel(),'0a9cc0 1cc4cc 5ce4d4 b4fae4').reshape(*X.shape,3)*shal[...,None]; k=np.clip(ring+crest,0,1)[...,None]; c=c*(1-k)+k*np.array([1,.98,.95])
    I=np.arange(X.size).reshape(X.shape); F=np.stack([I[:-1,:-1],I[1:,:-1],I[1:,1:],I[:-1,1:]],-1).reshape(-1,4)
    m,t,p=mat('sea',.13,.5); a=node(t,'ShaderNodeVertexColor',layer_name='paint'); t.links.new(a.outputs[0],p.inputs['Base Color']); g=node(t,'ShaderNodeNewGeometry'); mp=node(t,'ShaderNodeMapping'); mp.inputs[3].default_value=(1,2.1,1); t.links.new(g.outputs['Position'],mp.inputs[0]); no=node(t,'ShaderNodeTexNoise'); no.inputs['Scale'].default_value=1.7; no.inputs['Detail'].default_value=3; t.links.new(mp.outputs[0],no.inputs['Vector']); bu=node(t,'ShaderNodeBump'); bu.inputs['Strength'].default_value=.55; bu.inputs['Distance'].default_value=.14; t.links.new(no.outputs[0],bu.inputs['Height']); t.links.new(bu.outputs[0],p.inputs['Normal'])
    return mesh('sea',np.stack([X,Y,Z],-1).reshape(-1,3),F,c.reshape(-1,3),m,True)
def feet(LT,q,leaf,pm,sw):
    """The little island under every letter. Gives back their outlines for the foam."""
    o=[]; mid=lambda i:(LT[i]['box'][0]+LT[i]['box'][2])/2; wd=lambda i:(LT[i]['box'][2]-LT[i]['box'][0])/2; g=np.random.default_rng(2); F=[]; y=SEA; bot=lambda i:LT[i]['box'][1]-FAT-RIM
    def dome(x,z,rx,ry,rz,pal,v=.55): kit.ball((x,y-.05,z),(rx,ry,rz),pal,v,40,20)
    kit.start('foot0'); h=bot(0)-y+.16; dome(mid(0)-.02,.15,wd(0)+.22,h,1.15,'sand',.60); F.append((mid(0)-.02,.15,wd(0)+.20,1.12)); o.append(piece(paint_mat(.95,.1,.12,name='dune')))
    for i,c in ((1,GREEN),(3,GREEN)):
        kit.start('foot'); h=bot(i)-y+.16; dome(mid(i),0,wd(i)+.12,h,.95,'meadow',.5); [kit.rock((mid(i)+a*(wd(i)+.02),y+.02,b_),(.24,.17,.20),300+i*9+j,3,'skyrock',.62) for j,(a,b_) in enumerate(((-.8,.62),(.85,.55),(.15,.98),(-.3,.95)))]; o.append(piece(paint_mat(.9,.1,.1,name='knoll'))); F.append((mid(i),0,wd(i)+.14,1.02)); n=1500; a=g.random(n)*tau; r=np.sqrt(g.random(n))*.93; P=np.c_[mid(i)+np.cos(a)*r*(wd(i)+.12),y-.05+h*np.sqrt(1-r*r),np.sin(a)*r*.95]; o.append(blades('kgrass',P,.12,c,leaf,g,.5,.016)); f=P[(g.random(n)<.10)&(P[:,2]>.2)]+[0,.09,0]; o.append(petals('kflowers',f,np.c_[g.normal(size=(len(f),2))*.3+[0,.7],np.ones(len(f))],.055,cols(.45+.5*g.random(len(f)),GOLD if i==1 else PINK),pm,4))
    P=[(mid(2)+u*(wd(2)+.02),y+.03,z) for u,z in ((-.7,.1),(-.2,.3),(.3,.2),(.75,.0),(0,-.3),(.1,.6))]; o.append(snow('floe',P,[(.42,bot(2)-y+.02,.42)]*6,.035,sw)); kit.start('floeice'); [shard((mid(2)+u*wd(2),y-.12,z),(u*.35,1,.35),.34+.12*g.random(),.13,'ice',.55,6,210+j,.2) for j,(u,z) in enumerate(((-1.0,.45),(-.45,.85),(.35,.90),(.95,.5)))]; o.append(piece(paint_mat(.15,.7,.05,.6,'floeice'))); F.append((mid(2),.1,wd(2)+.18,1.0))
    P=[(mid(4)+g.uniform(-1,1)*wd(4),y+.08+.30*g.random(),g.uniform(-.4,.4)) for _ in range(60)]; o.append(puffs('lowcloud',P,[(s*1.25,s*.8,s) for s in .13+.15*g.random(60)],bpy.context.scene.objects['stormcloud'].data.materials[0])); F.append((mid(4),0,wd(4)+.05,.7))
    for i,pal,v in ((5,'castle',.50),(6,'geode',.50),(7,'basalt',.52)):
        kit.start('foot'+str(i)); h=bot(i)-y
        for u,z,s in ((-.62,-.05,1),(0,.05,1.05),(.62,-.05,1),(-.95,.38,.55),(-.35,.62,.62),(.40,.64,.58),(.95,.36,.52)): kit.rock((mid(i)+u*wd(i),y+h*.32*s-.03,z),(.44*s,h*.72*s,.44*s),400+i*20+int(u*30),3,pal,v+.06*g.normal())
        if i==5: [kit.box((mid(5)-.2+.02*k,y+h*.9-.10*k,.62+.13*k),(.46,.10,.16),'castle',.72-.03*k,.02) for k in range(4)]
        if i==6:
            for k,(u,z) in enumerate(((-1.0,.55),(-.72,.72),(.85,.70),(1.05,.5),(.1,.95))): crystal((mid(6)+u*wd(6),y-.04,z),(u*.4,1,.3),.26+.22*g.random(),.075,.25,.62,'cyan' if k%2 else 'gemp',6,.42,500+k)
        o.append(piece(paint_mat(.6 if i==7 else .85,.25,.15,1.2,name='rockfoot'+str(i)))); F.append((mid(i),.1,wd(i)+.12,1.0))
    x=mid(7); o.append(drops([(x-.50,y+.42,.40,.06),(x+.42,y+.44,.44,.07),(x+.0,y+.38,.32,.05)],.72,k=.9)); lamp((x,y+.25,1.35),'ff7020',9,.3); X=river(q,LT); F.append((X[-1][0],.5,.24,.24)); F.append((LT[0]['box'][0]+.80,1.25,.66,.32)); return o,F
def isle(x,z,r,h,seed,pal,top='meadow',flat=.0):
    """A far island: a few big carved stones with a green (or white) crown."""
    g=np.random.default_rng(seed)
    for k in range(6): a=k*tau/6+g.random(); kit.rock((x+r*.62*cos(a),SEA+h*.28,z+r*.4*sin(a)),(r*(.42+.15*g.random()),h*(.42+.25*g.random()),r*.45),seed*31+k,3,pal,.56)
    kit.rock((x,SEA+h*.45,z),(r*.58,h*.60,r*.55),seed*31+9,3,pal,.58)
    if top: kit.rock((x,SEA+h*.86,z+.1),(r*.62,h*.24,r*.6),seed*31+10,3,top,.62); [kit.rock((x+r*.62*cos(a),SEA+h*.58,z+r*.4*sin(a)),(r*.46,h*.15,r*.46),seed*31+20+int(a*3),2,top,.62) for a in (.3,1.6,2.9,4.4,5.5)]
def far(leaf,pm):
    kit.start('far'); isle(-13.2,-21,3.6,2.7,1,'skyrock'); isle(-24,-44,7,7,2,'skyrock'); isle(-1.6,-62,4.6,3.0,5,'skyrock'); isle(-46,-85,14,9,6,'skyrock'); isle(50,-95,14,10,7,'skyrock'); isle(-7,-100,9,5,8,'skyrock'); isle(17,-110,10,7,9,'skyrock'); piece(paint_mat(.9,.1,.12,name='farrock'))
    kit.start('snowpeak')      # an ice mountain
    for x,h,r,s in ((-15.5,12.5,5.2,1),(-19.5,8.5,4,2),(-11.5,7.6,3.6,3)):
        n=26; t=np.linspace(0,1,16)[:,None]; A=np.arange(n)*tau/n; rr=r*(1-t)**1.15*(1+.35*(kit.noise(np.stack([np.cos(A)*2+s*5,0*A,np.sin(A)*2],1))[None]-.5)+.12*np.sin(A*5+t*6)); P=np.stack([x+rr*np.sin(A),np.broadcast_to(SEA+h*t,rr.shape),-58+rr*np.cos(A)],-1); kit.grid(P,.34+.55*step(.25,.5,t+.10*np.sin(A*4+s))+.10*np.cos(A*5),'ice',True,False)
    piece(paint_mat(.7,.2,.1,name='farice'))
    kit.start('farfire'); A=np.arange(24)*tau/24; t=np.linspace(0,1,14)[:,None]; vx,vz,vh=28.5,-54,11.5; rr=1.15+5.4*(1-t)**1.7*(1+.10*np.sin(A*4+1)+.05*np.sin(A*9)); kit.grid(np.stack([vx+rr*np.sin(A),np.broadcast_to(SEA+vh*t,rr.shape),vz+rr*np.cos(A)],-1),.42+.14*np.sin(A*6)+.12*t,'basalt',True,False); piece(paint_mat(.8,.2,.15,name='farbasalt'))
    kit.start('farlava'); kit.ball((vx,SEA+vh,vz),(1.05,.35,1.05),'warm',.6,14,8,1)
    for a,ln in ((-.25,.75),(.35,.5),(.02,.40)): T=np.linspace(0,ln,14); kit.tube([(vx+(1.2+5.4*u**1.7)*sin(a+.15*sin(u*9))*1.0,SEA+vh*(1-u)+.05,vz+(1.25+5.4*u**1.7)*cos(a)) for u in T],'warm',[.30*(1-.5*u/ln) for u in T],6,.35,glow=1)
    piece(shine('farlavam',1.2)); g=np.random.default_rng(3); H=np.linspace(0,1,22); snow('farsmoke',[(vx+.8+4.6*h**1.3+g.normal()*.3,SEA+vh+1+4.6*h,vz) for h in H],[((.7+1.5*h)*1.15,.7+1.3*h,.7+1.3*h) for h in H],.22,puff_mat('farsmokem','6a4a78 a8708c e8a08c ffd0a0 ffeccc',.12))
    kit.start('lighthouse'); lx,lz=-1.6,-62; ly=SEA+3.2      # a small white and red lighthouse under the sun
    with kit.at(lx,ly,lz,s=1.15):
        for k in range(5): kit.lathe([(k*.9,.80-.07*k,.55),((k+1)*.9,.80-.07*(k+1),.62)],'coral' if k%2 else 'plaster',18)
        kit.lathe([(4.5,.72,.4),(4.65,.74,.8),(4.68,.4,.6)],'trim',18); kit.lathe([(4.66,.34,.9),(5.35,.34,.9)],'warm',14,glow=1); kit.lathe([(5.35,.60,.4),(5.9,.10,.7),(6.1,.02,.8)],'coral',16)
    piece(paint_mat(.7,.2,.05,4,name='lightm'))
    kit.start('flying')      # islands that float in the sky
    for i,(x,y,z,s) in enumerate(((-6.2,6.7,-34,1.25),(6.6,10.2,-60,1.5),(31,17,-90,3.0))):
        for j in range(4): kit.rock((x+.2*s*sin(i+j*2),y-j*s*.55,z),(s*(1.25-.30*j),s*.55,s*(1.1-.26*j)),900+i*9+j,3,'skyrock',.62)
        kit.rock((x,y+s*.38,z),(s*1.32,s*.26,s*1.15),960+i,3,'meadow',.66)
    piece(paint_mat(.85,.15,.1,name='flyrock')); m=paint_mat(.3,.4,.03,.45,'farfall')
    for x,y,z,s in ((-6.7,6.95,-32.7,1.25),(6.0,10.5,-58.4,1.5)): nu,nv=8,30; A,T=np.meshgrid(np.linspace(-1,1,nu),np.linspace(0,1,nv)); I=np.arange(nu*nv).reshape(nv,nu); F=np.stack([I[1:,:-1],I[1:,1:],I[:-1,1:],I[:-1,:-1]],-1).reshape(-1,4); mesh('farfall',np.stack([x+A*.16*s*(1+T),y+.1*s-T*2.9*s,z+.3*np.minimum(T*4,1)+.05*np.sin(A*6)],-1).reshape(-1,3),F,cols((.6+.3*np.sin(A*7)+.2*T).ravel(),'5cc4f4 b4ecff ffffff ffffff'),m,True,np.ones(nu*nv))
    f=lambda x,z:0
    for i,(x,y,z,s,c) in enumerate(((-13.4,.55,-20,.62,PINK),(-15.0,.15,-20.4,.50,GREEN),(-12.0,.1,-19.8,.42,PINK),(-6.5,7.2,-34,.32,PINK),(-5.5,7.15,-34,.24,GREEN),(7.0,10.8,-60,.36,PINK),(-22.5,4.6,-43,1.0,GREEN),(-25.5,4.2,-43,1.1,GREEN),(31,18.2,-90,.8,GREEN))): bloomtree((x,y,z),s,60+i,c,.27 if s<.7 else .33,500,m=pm if c==PINK else leaf,leaf=c==GREEN)
    try:
        from place_halfstorm import castle
        kit.start('castlerock'); isle(12.6,-36,4.6,3.4,3,'skyrock'); piece(paint_mat(.9,.1,.12,name='castlerock')); o,_=castle((12.6,SEA+3.2,-36),6.6,-.25); a=o.data.color_attributes['paint']; n=np.zeros(len(a.data)*4,'f'); a.data.foreach_get('color',n); n=n.reshape(-1,4); n[:,:3]=np.clip(n[:,:3]*np.array([3.0,2.5,2.1]),0,1); a.data.foreach_set('color',n.ravel())
    except Exception as e: print('no castle:',e)
def build(samples):
    begin(FOV,(0,CAMY),(0,LOOKY),samples=samples); world(even('ffd48a ffc890 ffb494 ff9eae d88cc8 8f8ae0 5a86e4'),1.0,('d4ccf4',.80)); ramps()
    t=bpy.context.scene.world.node_tree; lp=next(n for n in t.nodes if n.type=='LIGHT_PATH'); mx=next(n for n in t.nodes if n.type=='MIX_SHADER'); a=t.nodes.new('ShaderNodeMath'); a.operation='MAXIMUM'; t.links.new(lp.outputs['Is Camera Ray'],a.inputs[0]); t.links.new(lp.outputs['Is Glossy Ray'],a.inputs[1]); t.links.new(a.outputs[0],mx.inputs[0])      # the water mirrors the real sky
    LT=lettering(); q=Sheet(LT); face=paint(LT,q); n=q.noise(2.6,3,seed=6)
    rim=sheet_mat('gold',ramp(np.clip(.58+.40*(n-.5)+.30*(q.v-.4),0,1),even('a8501c e88a1c ffb830 ffd860 fff0a0 fffbe0')),.012*q.noise(6,2,seed=8),rough=.22,spec=.6,metal=.35,bump=.5,coat=.3); back,t,p=mat('back',.4,.5); p.inputs['Base Color'].default_value=L('12265e')
    obs=[solid('front',q,-.10,ZF,.03,face,FAT),solid('rim',q,-.46,ZF-.01,.075,rim,FAT+RIM),solid('back',q,-1.0,-.2,.07,back,FAT+RIM+.115)]
    leaf=paint_mat(.7,.2,.05,name='leaf'); pm=paint_mat(.6,.2,.05,name='petal'); dm=paint_mat(.8,.1,.02,1.,name='down'); sw=snow_mat()
    for f in (lambda:beach(LT,q,leaf),lambda:dandelions(LT,q,leaf,pm,dm),lambda:ice(LT,q,sw),lambda:blossoms(LT,q,leaf,pm),lambda:storm(LT,q),lambda:castle_(LT,q,leaf),lambda:geode(LT,q),lambda:volcano(LT,q),lambda:skyisle(LT,q,leaf,pm)): obs+=f()
    o,F=feet(LT,q,leaf,pm,sw); obs+=o; sea(F); far(leaf,pm)
    sun('key',(-.50,.70,.75),'fff0d8',3.1,.08); sun('back',(.10,.22,-.95),'ffc080',2.6,.10); area('front',(0,3,9),(0,0,0),'dfe6ff',150,8)
    return dict(sheet=q,obs=obs,fog=('ffc0a6',8,105,.74),aura=('1a2a6a',.55,.35),exposure=.95,sweep=sweep)
def over(c,d,xx,yy,m,k):
    f=1 if k=='full' else .4; h,w=m.shape; sx,sy=.5,.215; r=np.hypot((xx-sx),(yy-sy)*.5625); sky=cv2.GaussianBlur((d>800).astype(np.float32),(0,0),.7)
    c=c+lin(hexc('ffd890'))*(np.exp(-r/.10)*.75*f*step(17,60,d))[...,None]+lin(hexc('ffb070'))*(np.exp(-r/.30)*.30*f*step(17,60,d))[...,None]
    c=sky_clouds(c,d,xx,yy,[(0,.15,.20,.52,.85,0),(1,.86,.17,.50,.85,1),(2,.36,.10,.46,.7,0),(3,.66,.07,.46,.7,1),(1,.02,.05,.5,.8,0),(3,.99,.04,.5,.8,0),(2,.30,.33,.36,.7,1),(0,.71,.33,.34,.7,0)],'9a6ac4 d884c0 ff9cae ffbe9c ffe0b0 fff8e0',f)
    disc=step(.034,.032,r)*sky; c=c*(1-disc[...,None])+lin(hexc('fff2c0'))*2.6*f*disc[...,None]
    c=rays(c,xx,yy,(sx,sy),'ffe2a0',.16*f,5,mask=step(24,60,d)*.95+.03)
    t_=tan(radians(FOV/2)); dd=H0/2/t_; tilt=atan2(LOOKY-CAMY,dd); a_,b_=(xx-.5)*2*t_*16/9,(.5-yy)*2*t_; vy=sin(tilt)+b_*cos(tilt); far_=np.where(vy<-1e-3,(SEA-CAMY)/np.minimum(vy,-1e-3)*np.sqrt(1+a_**2+b_**2),1e4); wet=step(.9,.5,abs(d-far_)/np.maximum(1,far_/18)); wet=cv2.GaussianBlur(cv2.erode(wet.astype(np.float32),np.ones((5,5))),(0,0),1.5)
    g=np.random.default_rng(4); s=np.zeros((h,w),np.float32); hz=seen(0,SEA,-400)[1]      # sparks of sun on the water
    for _ in range(520):
        u=g.random()**1.9; y=hz+.004+u*(1-hz); x=sx+g.normal()*(.035+.11*u); l=(.0008+.0020*u)*g.uniform(.5,1.4); cv2.line(s,(int((x-l)*w*8),int(y*h*8)),(int((x+l)*w*8),int(y*h*8)),float(g.uniform(.3,1)),1,cv2.LINE_AA,3)
    return c+lin(hexc('ffe4a0'))*(cv2.GaussianBlur(s,(0,0),w/1500)*wet*1.7*f)[...,None]
def sweep():
    for n in ('key','back','front'): LIGHTS[n].hide_render=True
    area('beam',(3,3.4,7),(0,-.4,0),'fff0d0',1500,1.5)
GRADE=dict(q=80,contrast=.06,corner='1a1c5a',vignette=.26)
