"""Ember Depths: molten letters breaking out of their own dark crust, on a basalt shore of the lava sea."""
from stage import *
LAVA=-3.35
def build(samples):
    begin(33,(0,-1.0),(0,.05),samples=samples)
    world(even('ffb03a ff8a2a e2431f 8c1c36 4a1240 260a34 160626'),1.0,('8a3a8c',.55))
    add_ramp('basalt','14061f 2c0f38 4d1d52 7a3164 b4566a ffb27a')
    add_ramp('fire_','7a1020 c22418 f04a14 ff7a14 ffa81e ffd850')
    LT=words([dict(text='Ember',font='grenze-gotisch',width=9.4,y=.60,arc=.12,jig=.02,gap=.05,grow={0:1.12},seed=2),dict(text='Depths',font='grenze-gotisch',width=11.0,y=-2.62,jig=.016,gap=.05,grow={0:1.12},seed=5)])
    q=Sheet(LT); n=q.noise(1.05,4,seed=2,sx=1,sy=.8); f=q.noise(4.5,3,seed=5); e,i,dx,dy,N=q.cells(.36,8,1,1.1); rng=np.random.default_rng(3); tn=rng.random(N)[i]
    up=q.v; crust=step(.485,.54,n*.62+.20*up+.18*tn+.06*(f-.5)); crust*=step(.035,.075,q.din)*step(.016,.05,e); crust=cv2.GaussianBlur(crust,(0,0),1.)
    hot=np.clip(.92-.50*up+.34*(n-.5)-.22*(f-.5)+.10*np.exp(-(q.din/.07)**2),0,1); lava=ramp(hot,even('b81226 ee3a14 ff7a14 ffae22 ffd84a fff6b0'))
    cv=np.clip(.22+.42*(tn-.5)+.5*(f-.5)+.28*up+.35*np.exp(-((e-.05)/.02)**2),0,1); rock_=ramp(cv,even('1c0828 3a1444 63265a 95405f d0705f ffc08a')); near_=np.clip(cv2.GaussianBlur(1-crust,(0,0),5),0,1)[...,None]; rock_=rock_*(1-near_*.6)+rock_*near_*.6*np.array([2.2,.9,.6])+near_*.22*np.array([1,.25,.05])
    k=crust[...,None]; c=lava*(1-k)+np.clip(rock_,0,1)*k; H=pillow(q,.18)*.5+crust*.06+.025*f*crust+.02*n*(1-crust)
    face=sheet_mat('molten',c*k+lava*(1-k)*.12,H,rough=np.clip(.28+.45*crust,0,1),spec=.45,glow=np.clip((1-crust)*(.80+.2*hot),0,1),glow_col=lava,bump=.9)
    rn=q.noise(3.2,4,seed=7); e2,i2,_,_,n2=q.cells(.30,4); t2=rng.random(n2)[i2]; rv=np.clip(.46+.40*(t2-.5)+.45*(rn-.5)+.14*(q.v-.5),0,1); hotline=np.exp(-(q.dout/.022)**2)
    rc=ramp(rv,even('1c0828 3d1546 6d2a5c a24a62 e08a62 ffdc9a')); rc=rc*(1-hotline[...,None])+hexc('ff9a2a')*hotline[...,None]
    rim=sheet_mat('basaltrim',rc,.05*step(.0,.05,e2)+.05*t2+.02*rn,rough=.42,spec=.55,glow=np.clip(hotline*.9,0,1),bump=1.)
    back,t,p=mat('back',.45,.5); p.inputs['Base Color'].default_value=L('1a0620')
    obs=[solid('front',q,-.10,.26,.04,face,0,3,.008),solid('rim',q,-.44,.21,.08,rim,.085,2,.006),solid('back',q,-1.05,-.2,.07,back,.24,2,.008)]
    r2=np.random.default_rng(4); E=edges(LT,q,False,.08,.75); kit.start('drips')     # lava dripping off the feet
    for x,y,nx,ny,_ in E:
        if r2.random()<.11 and y>-2.2: ln=.12+.42*r2.random()**2; kit.tube([(x,y-.02,.2),(x,y-.09-ln*.5,.2),(x+.01,y-.09-ln,.2)],'fire_',[.055,.028,.04],7,.55,smooth=True,glow=1); kit.ball((x+.01,y-.11-ln,.2),(.05,.07,.05),'fire_',.6,8,6,1)
    wet=paint_mat(.12,.8,.05,.55,'drip'); wt=wet.node_tree; wp=wt.nodes['Principled BSDF']; wt.links.remove(wp.inputs['Base Color'].links[0]); wp.inputs['Base Color'].default_value=L('d8481a'); obs.append(piece(wet))
    kit.start('columns'); g=np.random.default_rng(5); R=.62      # six sided basalt: tall at the sides, low steps under the letters
    def hexcol(x,z,h,r,v=.42):
        with kit.at(x,LAVA-.6,z,yaw=pi/6):
            j=(g.random()-.5)*.16; kit.lathe([(0,r*.97,v-.1+j),(h*.5,r*.965,v+j),(h-.10,r*.96,v+.10+j),(h,r*.86,v+.34+j)],'basalt',6,False); kit.disc(h,r*.86,'basalt',v+.16+j,6)
    for gx in range(-14,15):
        for gz in range(-9,4):
            x=gx*R*1.80+(gz%2)*R*.9; z=gz*R*1.56-.2; a=abs(x)
            if z>-1.0 and a<6.3:
                if a<6.0 and -.6<z<.9: hexcol(x,z,.62+.10*g.random(),R,.40)
                elif g.random()<.35 and z>1.2 and a>1.5: hexcol(x,z,.55+.05*g.random(),R,.36)
                continue
            t_=np.clip((a-6.0)/4,0,1); h=.5+t_**1.1*4.6*(1-.05*abs(z+3))+g.random()*(.5+1.2*t_)
            if a>6.1+.5*max(z,0): hexcol(x,z,max(h,.5),R)
    for k in range(34): x=g.uniform(-22,22); hexcol(x,g.uniform(-34,-16),g.uniform(2.5,5)+abs(x)*.36,g.uniform(1.0,1.7),.44)
    piece(paint_mat(.5,.4,.22,name='basalt',cracks=.55)); falls(); lava_sea()
    model('blender/cinder_snail_game.glb',(6.0,LAVA+.18,2.0),1.3,yaw=-.75); model('blender/enemies/basalt_brute.glb',(-6.35,LAVA+.18,1.7),2.0,yaw=.5)
    sun('key',(-.5,.8,.7),'ffd9b0',2.3,.15); area('low',(0,LAVA+.15,3.2),(0,.6,0),'ff6a1a',40,13,1.6); area('behind',(0,1.5,-4),(0,0,0),'ff8a30',320,11,4); area('gleam',(-3.2,3.6,7),(0,-.2,0),'ffd9a0',420,1.5); area('cool',(-8,5,3),(0,0,0),'a66aff',150,4)
    return dict(sheet=q,obs=obs,fog=('8a2436',6,42,.55),aura=('2a0620',.80,.35),exposure=.95,sweep=sweep)
def ramp_node(t,stops):
    r=node(t,'ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position,e[1].position=stops[0][0],stops[-1][0]; e[0].color,e[1].color=L(stops[0][1]),L(stops[-1][1])
    for a,c in stops[1:-1]: q=e.new(a); q.color=L(c)
    return r
def lava_sea():
    m,t,p=mat('lava',.5,.3); g=node(t,'ShaderNodeNewGeometry'); n=node(t,'ShaderNodeTexNoise'); n.inputs['Scale'].default_value=.7; n.inputs['Detail'].default_value=3; t.links.new(g.outputs['Position'],n.inputs['Vector']); mv=node(t,'ShaderNodeVectorMath',operation='MULTIPLY_ADD'); mv.inputs[1].default_value=(1.,1.,1.); t.links.new(n.outputs[1],mv.inputs[0]); t.links.new(g.outputs['Position'],mv.inputs[2])
    v=node(t,'ShaderNodeTexVoronoi',feature='DISTANCE_TO_EDGE'); v.inputs['Scale'].default_value=.62; t.links.new(mv.outputs[0],v.inputs['Vector']); r=ramp_node(t,[(0,'ffe27a'),(.06,'ffb02e'),(.13,'ff6a18'),(.19,'c2261c'),(.24,'4a1130'),(.42,'1e0826')])
    t.links.new(v.outputs[0],r.inputs[0]); p.inputs['Base Color'].default_value=L('24102a'); t.links.new(r.outputs[0],p.inputs['Emission Color']); s=node(t,'ShaderNodeMapRange'); s.inputs[1].default_value=.12; s.inputs[2].default_value=.24; s.inputs[3].default_value=.95; s.inputs[4].default_value=.6; t.links.new(v.outputs[0],s.inputs[0]); t.links.new(s.outputs[0],p.inputs['Emission Strength'])
    bu=node(t,'ShaderNodeBump'); bu.inputs['Strength'].default_value=.6; bu.inputs['Distance'].default_value=.3; t.links.new(v.outputs[0],bu.inputs['Height']); t.links.new(bu.outputs[0],p.inputs['Normal']); mesh('lava',[(-200,LAVA,40),(200,LAVA,40),(200,LAVA,-250),(-200,LAVA,-250)],[(0,1,2,3)],None,m)
def falls():
    m,t,p=mat('fall',.6,.2); g=node(t,'ShaderNodeNewGeometry'); mp=node(t,'ShaderNodeMapping'); mp.inputs[3].default_value=(2.4,1,.22); t.links.new(g.outputs['Position'],mp.inputs[0]); n=node(t,'ShaderNodeTexNoise'); n.inputs['Scale'].default_value=1.1; n.inputs['Detail'].default_value=3; t.links.new(mp.outputs[0],n.inputs['Vector']); r=ramp_node(t,[(.33,'d62a18'),(.5,'ff8a1e'),(.68,'fff0a0')]); t.links.new(n.outputs[0],r.inputs[0]); t.links.new(r.outputs[0],p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value=.8; p.inputs['Base Color'].default_value=L('200808')
    for x,z,w,top in ((-9.2,-15,1.5,7.5),(8.8,-17,1.8,8.5),(-2.4,-32,2.6,10.5),(15,-26,2.2,11),(-17,-27,2.4,11)):
        P=np.array([[(x+a*w*(1.18-.18*yy),LAVA+(top-LAVA)*yy,z+.35*cos(a*pi/2)+.7*(1-yy)) for a in np.linspace(-1,1,12)] for yy in np.linspace(0,1,10)]); mesh('fall',P.reshape(-1,3),[(r_*12+c_,r_*12+c_+1,(r_+1)*12+c_+1,(r_+1)*12+c_) for r_ in range(9) for c_ in range(11)],None,m,True); lamp((x,LAVA+1.2,z+2.5),'ff7a20',500,.8)
        kit.start('lip')
        for s_ in (-1,1): kit.rock((x+s_*(w+1.0),top*.45,z-.3),(1.5,top*.75,1.5),int(500+x*7+s_),3,'basalt',.42)
        kit.rock((x,top+1.3,z-.8),(w*2.0,1.5,1.6),int(540+x*7),3,'basalt',.42); piece(paint_mat(.5,.4,.22,name='basalt',cracks=.55))
def over(c,d,xx,yy,m,k):
    f=1 if k=='full' else .45; c=c+lin(hexc('ff7a1e'))*(np.exp(-(((xx-.5)/.40)**2+((yy-.62)/.22)**2))*.30*f*(d>22))[...,None]
    rng=np.random.default_rng(6); s=np.zeros(xx.shape,np.float32); h,w=s.shape
    for i in range(210): x,y,r=rng.random()*w,h*(1-rng.random()**1.3),(.5+1.7*rng.random()**3)*w/960; a=rng.uniform(-.5,.5); ln=r*rng.uniform(.5,3); cv2.line(s,(int(x*8),int(y*8)),(int((x+ln*a)*8),int((y-ln)*8)),float(.4+.6*rng.random()),max(1,int(r)),cv2.LINE_AA,3)
    s=cv2.GaussianBlur(s,(0,0),w/1900); return c+(lin(hexc('ffb43c'))*1.6*(s*(1-.7*m)*f)[...,None])
def sweep():
    for n in ('key','cool','gleam'): LIGHTS[n].hide_render=True
    LIGHTS['low'].data.energy*=.6; LIGHTS['behind'].data.energy*=.5; area('beam',(2.5,3.4,7),(0,-.2,0),'ffc26a',1500,1.5)
GRADE=dict(lightk=1.12,contrast=.10)
