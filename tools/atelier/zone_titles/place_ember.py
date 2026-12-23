"""Ember Depths: letters of molten gold in a thick basalt rim, on a dark basalt shore; lava pours off the cliffs left and right."""
from stage import *
LAVA=-3.35
FALLS=((-10.1,-10,1.15,4.6),(10.5,-10.5,1.25,5.2),(-15.5,-22,1.5,7.6),(14.6,-24,1.4,7.2))      # x, z, half width, height of the lip
SLIT=[(.215,.05),(.215,.565),(.305,.565),(.305,.05)]      # closes the old-style double stroke in E and D
def build(samples):
    begin(33,(0,-1.0),(0,.05),samples=samples)
    world(even('7a2a3a 5c2044 3c1a4c 281548 1a1038 100a28 0a0618'),1.0,('6a4a9c',.50))
    add_ramp('basalt','0c0718 1b1030 32204a 543460 8a5a72 ffb884')
    LT=words([dict(text='Ember',font='grenze-gotisch',width=9.4,y=.60,arc=.12,jig=.02,gap=.065,grow={0:1.12},patch={0:[SLIT]},seed=2),dict(text='Depths',font='grenze-gotisch',width=11.0,y=-2.62,jig=.016,gap=.065,grow={0:1.12},patch={0:[SLIT]},foot={4:0.},seed=5)])
    q=Sheet(LT); n=q.noise(1.0,3,seed=2); f=q.noise(4.5,3,seed=5); flow=q.noise(1.5,3,seed=11,sx=1.9,sy=.75); up=q.v; edge=np.exp(-(q.din/.075)**2)
    # molten metal: pale gold at the feet, deep orange at the shoulders, slow swirls in it
    sw=np.abs(np.sin(flow*17+q.y*1.2)); sw=np.exp(-(sw/.30)**2)*step(.42,.62,n)
    hot=np.clip(.86-.52*up+.24*(n-.5)-.08*(f-.5)-.17*sw*(.4+.6*up)-.20*edge*up,0,1); lava=ramp(hot,even('e0300c f85c0e ff8a16 ffb41e ffdc48 fff4a4'))
    # a few plates of cooled crust, only on the shoulders
    e,i,dx,dy,N=q.cells(.55,8,1,1.15); rng=np.random.default_rng(3); tn=rng.random(N)[i]; ok=q.m>127; high=(np.bincount(i[ok],up[ok],N)/np.maximum(np.bincount(i[ok],None,N),1))[i]; crust=((high+.5*(tn-.5)>.80)&(tn>np.where(np.array([l['i']==0 for l in LT])[q.near],9,.45)))*step(.022,.05,e)*step(.03,.06,q.din); crust=cv2.GaussianBlur(crust.astype(np.float32),(0,0),1.3); k=crust[...,None]
    cv=np.clip(.30+.4*(tn-.7)+.4*(f-.5)+.35*np.exp(-((e-.06)/.02)**2),0,1); rock_=ramp(cv,even('240a1c 45142a 74263a a84038 e87a3c ffc070'))
    H=pillow(q,.2)*.7+crust*.05+.02*f*crust+.02*n-.012*sw
    face=sheet_mat('molten',rock_*k+lava*(1-k)*.22,H,rough=np.clip(.30+.3*crust,0,1),spec=.5,glow=np.clip((1-crust)*(.78+.2*hot),0,1),glow_col=lava,bump=.9,coat=.15)
    rn=q.noise(3.2,4,seed=7); e2,i2,ex,ey,n2=q.cells(.34,4); r3=np.random.default_rng(9); t2=r3.random(n2)[i2]; tx,ty=(r3.normal(size=n2)*.5)[i2],(r3.normal(size=n2)*.5)[i2]; hotline=np.exp(-(q.dout/.026)**2)
    rv=np.clip(.40+.26*(t2-.5)+.25*(rn-.5)+.16*(ty+tx*-.5)+.10*(q.v-.5),0,1); rc=ramp(rv,even('150a26 2a1840 46305e 6e4a72 a87c86 f2c49a')); rc=rc*(1-hotline[...,None])+hexc('ff7a1a')*hotline[...,None]
    rim=sheet_mat('basaltrim',rc,.05*step(0,.04,e2)+(tx*ex+ty*ey)*.22+.015*rn,rough=.42,spec=.55,glow=np.clip(hotline*.9,0,1),bump=1.)
    back,t,p=mat('back',.5,.4); p.inputs['Base Color'].default_value=L('0e0620')
    obs=[solid('front',q,-.10,.27,.04,face,0,3,.008),solid('rim',q,-.44,.22,.085,rim,.115,2,.006),solid('back',q,-1.05,-.2,.07,back,.27,2,.008)]
    obs.append(drips(LT,q)); shore(); falls(); lava_sea()
    model('blender/cinder_snail_game.glb',(6.0,LAVA+.18,2.0),1.35,yaw=-.75); model('blender/enemies/basalt_brute.glb',(-6.15,LAVA+.18,1.7),1.75,yaw=.5)
    sun('key',(-.5,.8,.7),'ffe2c4',2.5,.15); area('low',(0,LAVA+.15,3.2),(0,.6,0),'ff6a1a',36,13,1.6); area('behind',(0,2.4,-4),(0,.4,0),'ff7a28',200,11,3); area('gleam',(-3.2,3.6,7),(0,-.2,0),'ffe0b0',110,1.5); area('cool',(-8,5,3),(0,0,0),'8a7aff',190,4); area('cool2',(8,5,3),(0,0,0),'8a7aff',120,4)
    return dict(sheet=q,obs=obs,fog=('5c1f4a',5,40,.62),aura=('12061f',.86,.35),exposure=.95,sweep=sweep)
def drips(LT,q):
    """A few thick drops that run over the rim and hang from the lowest places."""
    low=lambda x:np.where(q.m[:int((H0/2-.2)*q.PX),int((x+W0/2)*q.PX)]>127)[0].max()      # the lowest place of the upper word in this column
    r=np.random.default_rng(7); E=edges(LT,q,False,.05,.88); V=[];C=[];F=[]; o=0; used=[]
    for j in r.permutation(len(E)):
        x,y,_,_,li=E[j]
        if y<.2 or y>.95 or (H0/2-y)*q.PX<low(x)-12 or q.sd[int((H0/2-y+.12)*q.PX),int((x+W0/2)*q.PX)]>-.02 or any(abs(x-a)<1.05 for a,b_ in used): continue
        if min(q.din[int((H0/2-y-.12)*q.PX)-6,max(0,int((x+W0/2+s)*q.PX))] for s in (-.09,.09))<=0: continue
        used.append((x,y)); ln=.16+.44*r.random()**1.3; w=.085+.045*r.random(); T=np.linspace(0,1,22); A=np.linspace(0,tau,16,endpoint=False)
        rad=w*(1.9*np.exp(-(T/.10)**2)+.62+.10*np.sin(T*5)); bulb=np.sqrt(np.clip(1-((T-.80)/.20)**2,0,1))*w*1.12; rad=np.where(T>.80,bulb,np.maximum(rad*(T<.99),bulb))*np.sqrt(np.clip(1-np.clip(1-T/.12,0,1)**2,0,1)); top=y+.10; yy=top-(ln+.30)*T
        P=np.stack([x+rad[:,None]*np.sin(A)[None],yy[:,None]+0*A[None],.25+rad[:,None]*.75*np.cos(A)[None]],-1); v=.80-.26*T[:,None]+.12*np.cos(A)[None]-.10*np.sin(A)[None]+.22*np.exp(-((T-.86)/.07)**2)[:,None]
        c=lin(ramp(np.clip(np.broadcast_to(v,P.shape[:2]),0,1),even('e2480a f8700e ff951a ffb826 ffd23c ffe878')).astype(float)); I=np.arange(22*16).reshape(22,16)+o; J=np.c_[I,I[:,:1]]; V.append(P.reshape(-1,3)); C.append(c.reshape(-1,3)); F.append(np.stack([J[1:,:-1],J[1:,1:],J[:-1,1:],J[:-1,:-1]],-1).reshape(-1,4)); o+=22*16
    return mesh('drips',np.concatenate(V),np.concatenate(F),np.concatenate(C),shine('drip',.92,.14,.7),True,np.ones(o))
def shine(name,k,rough=.5,spec=.2,base='3a0c08'):
    """Shines in its own corner colors; other lamps only add a gloss, so it never turns pale or pink."""
    m=paint_mat(rough,spec,.03,k,name); t=m.node_tree; p=t.nodes['Principled BSDF']; t.links.remove(p.inputs['Base Color'].links[0]); p.inputs['Base Color'].default_value=L(base); return m
def hexcol(g,x,z,h,r,v=.40):
    with kit.at(x,LAVA-.6,z,yaw=pi/6+.1*g.normal()):
        j=(g.random()-.5)*.18; kit.lathe([(0,r*.98,v-.18+j),(h*.55,r*.97,v+j),(h-.09*r-.04,r*.965,v+.06+j),(h,r*.86,v+.36+j)],'basalt',6,False); kit.disc(h,r*.86,'basalt',v+.17+j,6)
def shore():
    kit.start('columns'); g=np.random.default_rng(5); R=.62      # six sided basalt: tall at the sides, low steps under the letters
    for gx in range(-14,15):
        for gz in range(-9,4):
            x=gx*R*1.80+(gz%2)*R*.9; z=gz*R*1.56-.2; a=abs(x)
            if z>-1.0 and a<6.3:
                if a<6.0 and -.6<z<.9: hexcol(g,x,z,.62+.10*g.random(),R)
                continue
            t_=np.clip((a-6.0)/4,0,1); h=.5+t_**1.1*4.2*(1-.05*abs(z+3))+g.random()*(.4+1.1*t_)
            for fx,fz,fw,_ in FALLS[:2]:      # keep the foot of the near falls open
                if z<.5 and abs(x/(15.2-z)-fx/(15.2-fz))<(fw*1.5+.4)/(15.2-fz): h=min(h,.6+max(.08,2.35-2.35*(15.2-z)/(15.2-fz)-.25))
            if a>6.1+.5*max(z,0): hexcol(g,x,z,max(h,.5),R)
    # cliffs of the same columns, bundled like organ pipes; a gap with a lip where the lava comes over
    for fx,fz,fw,top in FALLS:
        k=1 if fz>-15 else 1.6; r=.62*k; H=top-LAVA+.6; s=np.sign(fx)
        for ix in range(-7,8):
            for iz in range(0,5):
                x=fx+ix*r*1.80+(iz%2)*r*.9; z=fz-.2-iz*r*1.56; a=abs(x-fx); 
                if a<fw+r*.75: hexcol(g,x,z-r*1.2,H-.10*k+.08*g.random()*k+.1*iz,r,.36); continue
                out=(x-fx)*s; far=max(0,a-fw-r); h=H+k*(.9+1.5*g.random()+.35*iz)-(far*.55 if out>0 else far*1.15); hexcol(g,x,z+(.55*r if a<fw+2.2*r and iz==0 else 0),max(h,.8),r,.38)
    for k in range(30): x=g.uniform(-26,26); hexcol(g,x,g.uniform(-44,-32),1.4+abs(x)*.24+1.8*g.random(),g.uniform(1.2,1.9),.46)
    piece(paint_mat(.5,.4,.16,name='basalt'))
def falls():
    """Lava that rolls over a lip, falls in thick strands and boils up at the foot. The color sits on a fine mesh."""
    m=shine('fall',1.0)
    for no,(x,z,w,top) in enumerate(FALLS):
        nu,nv=90,150; a=np.linspace(-1,1,nu); t=np.linspace(0,1,nv); A,T=np.meshgrid(a,t); r=.75*w; back=np.clip((.14-T)/.14,0,1); down=np.clip((T-.14)/.86,0,1)
        wide=1-.10*np.sin(np.clip(down*3,0,1)*pi/2)+.34*down**4; ln_=top+.12-LAVA
        n1=kit.fbm(np.c_[(A*w*2.3).ravel(),(T*2.2).ravel(),0*A.ravel()+no*7],3).reshape(A.shape); n2=kit.fbm(np.c_[(A*w*6).ravel(),(T*3.4-.5*np.abs(A)).ravel(),0*A.ravel()+no*7+3],3).reshape(A.shape)
        strand=.5+.5*np.sin(A*w*7.5/ (1 if z>-15 else 1.4)+n1*9+no); round_=np.sqrt(np.clip(1-A**2,0,1))
        X=x+A*w*wide+.10*w*(n1-.5)*down; Y=top+.12+.10*round_-(1-np.sqrt(np.clip(1-np.clip((T-.04)/.14,0,1)**2,0,1)))*.35*(T<.18)-down*ln_*(1-0*T); Y=np.where(T<.14,top+.12+.16*round_-.35*(1-np.sqrt(np.clip(1-(T/.14)**2,0,1))),top+.12-.35+.16*round_*(1-down)-down*(ln_-.35))
        Z=z-back*2.2+np.where(T<.14,0,.35*np.minimum(down*5,1)**.6)+round_*r*(.75+.45*down)+.20*w*(strand-.5)*np.minimum(down*4,1)
        v=.20+.42*round_**1.2+.42*(strand-.5)+.70*(n2-.5)+.25*(n1-.5)+.10*down**5+.12*np.exp(-((T-.13)/.05)**2); col=lin(ramp(np.clip(v,0,1),even('a81808 e23a0a fc6a10 ff9c1c ffcf40 fff4b0')).astype(float)); I=np.arange(nu*nv).reshape(nv,nu); F=np.stack([I[1:,:-1],I[1:,1:],I[:-1,1:],I[:-1,:-1]],-1).reshape(-1,4)
        mesh('fall',np.stack([X,Y,Z],-1).reshape(-1,3),F,col.reshape(-1,3),m,True,np.clip(.62+.45*v,0,1.05).ravel())
        g=np.random.default_rng(40+no); kit_=[]; P=[];R=[]      # froth at the foot
        for j in range(46): u=g.normal()*.62; P.append((x+u*w*1.35,LAVA+.02+.16*g.random()*np.exp(-u*u),z+r*1.55+g.uniform(-.25,.75)*w)); s=(.13+.24*g.random()**2)*w*np.exp(-.35*u*u); R.append((s*1.25,s*.8,s))
        fm,t_,p=mat('froth',.5,.2); p.inputs['Base Color'].default_value=L('8a2a0c'); p.inputs['Emission Color'].default_value=L('ffb436'); p.inputs['Emission Strength'].default_value=.85; snow('froth',P,R,.05*(1 if z>-15 else 1.8),fm)
        lamp((x,LAVA+1.0,z+r+2.2),'ff7a20',420,.8); lamp((x,top-1.2,z+r+1.6),'ff8a2a',150,.6)
def ramp_node(t,stops):
    r=node(t,'ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position,e[1].position=stops[0][0],stops[-1][0]; e[0].color,e[1].color=L(stops[0][1]),L(stops[-1][1])
    for a,c in stops[1:-1]: q=e.new(a); q.color=L(c)
    return r
def lava_sea():
    m,t,p=mat('lava',.5,.3); g=node(t,'ShaderNodeNewGeometry'); n=node(t,'ShaderNodeTexNoise'); n.inputs['Scale'].default_value=.6; n.inputs['Detail'].default_value=3; t.links.new(g.outputs['Position'],n.inputs['Vector']); mv=node(t,'ShaderNodeVectorMath',operation='MULTIPLY_ADD'); mv.inputs[1].default_value=(1.2,1.2,1.2); t.links.new(n.outputs[1],mv.inputs[0]); t.links.new(g.outputs['Position'],mv.inputs[2])
    v=node(t,'ShaderNodeTexVoronoi',feature='DISTANCE_TO_EDGE'); v.inputs['Scale'].default_value=.50; t.links.new(mv.outputs[0],v.inputs['Vector']); r=ramp_node(t,[(0,'ffd860'),(.04,'ff9e24'),(.09,'f4560f'),(.14,'9c1c18'),(.19,'38102a'),(.42,'170a22')])
    t.links.new(v.outputs[0],r.inputs[0]); p.inputs['Base Color'].default_value=L('1c1028'); t.links.new(r.outputs[0],p.inputs['Emission Color']); s=node(t,'ShaderNodeMapRange'); s.inputs[1].default_value=.09; s.inputs[2].default_value=.19; s.inputs[3].default_value=.88; s.inputs[4].default_value=.5; t.links.new(v.outputs[0],s.inputs[0]); t.links.new(s.outputs[0],p.inputs['Emission Strength'])
    bu=node(t,'ShaderNodeBump'); bu.inputs['Strength'].default_value=.6; bu.inputs['Distance'].default_value=.3; t.links.new(v.outputs[0],bu.inputs['Height']); t.links.new(bu.outputs[0],p.inputs['Normal']); mesh('lava',[(-200,LAVA,40),(200,LAVA,40),(200,LAVA,-250),(-200,LAVA,-250)],[(0,1,2,3)],None,m)
CAM=(0,-1.0,H0/2/tan(radians(16.5)))
def spot(x,y,z):
    """Where a place in the scene lands in the picture (0..1), and how wide one unit is there."""
    p=Vector((CAM[0],CAM[1],CAM[2])); f=(Vector((0,.05,0))-p).normalized(); rt=Vector((1,0,0)); u=rt.cross(f); d=Vector((x,y,z))-p; dz=d.dot(f); k=1/(2*tan(radians(16.5))*dz); return .5+d.dot(rt)*k*9/16,.5-d.dot(u)*k,k
def over(c,d,xx,yy,m,k):
    f=1 if k=='full' else .45; far=(1-m)*step(17.5,21,d)
    for x,z,w,top in FALLS:      # warm air round the falls: a tall soft glow and a wide one at the foot
        a0,b0,k0=spot(x,top,z); a1,b1,k1=spot(x,LAVA+.3,z+1); w_=w*k0*9/16; along=step(b0-.10,b0+.05,yy)*step(b1+.14,b1-.02,yy); near_=1 if z>-15 else .6
        c=c+lin(hexc('ff6a1c'))*(np.exp(-((xx-a0)/(w_*2.1))**2)*along*.20*f*far*near_)[...,None]+lin(hexc('ff9a34'))*(np.exp(-(((xx-a1)/(w_*2.6))**2+((yy-b1)/.05)**2))*.27*f*far*near_)[...,None]
    c=c+lin(hexc('d8401c'))*(np.exp(-(((xx-.5)/.5)**2+((yy-.70)/.10)**2))*.16*f*far)[...,None]
    c=sky_clouds(c,d,xx,yy,[(0,.16,.20,.62,.75,0),(1,.84,.17,.60,.75,1),(2,.50,.09,.55,.55,0)],'150a26 22102f 3a1638 5e2038 8c3434 b85034',.8*f)      # smoke, lit from below
    rng=np.random.default_rng(6); s=np.zeros(xx.shape,np.float32); h,w=s.shape
    for i in range(170): x,y,r=rng.random()*w,h*(1-rng.random()**1.3),(.5+1.7*rng.random()**3)*w/960; a=rng.uniform(-.5,.5); ln=r*rng.uniform(.5,3); cv2.line(s,(int(x*8),int(y*8)),(int((x+ln*a)*8),int((y-ln)*8)),float(.4+.6*rng.random()),max(1,int(r)),cv2.LINE_AA,3)
    s=cv2.GaussianBlur(s,(0,0),w/1900); return c+(lin(hexc('ffb43c'))*1.6*(s*(1-.8*m)*f)[...,None])
def sweep():
    for n in ('key','cool','cool2','gleam'): LIGHTS[n].hide_render=True
    LIGHTS['low'].data.energy*=.6; LIGHTS['behind'].data.energy*=.5; area('beam',(2.5,3.4,7),(0,-.2,0),'ffc26a',1500,1.5)
GRADE=dict(lightk=1.12,contrast=.10,corner='0a0618')
