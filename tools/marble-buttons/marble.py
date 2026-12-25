"""Turns a finished button picture into a half marble: the picture lies under a real glass dome. python3 marble.py cleave_1024.png out.png shine(0..1)"""
from kit import *
import cv2
def marble(src,out,shine=1.,px=768,samples=96,H=.56,zoom=1.24,tint=('#f07a1e','#5a2a86')):
    reset()
    k=N('pic');co=k.n('TexCoord').outputs['Object'];mp=k.n('Mapping',ins={'Vector':co,'Location':(.5,.5,0),'Scale':(.5*zoom,.5*zoom,1)}).outputs[0]
    im=k.n('TexImage',extension='EXTEND',ins={'Vector':mp});im.image=bpy.data.images.load(os.path.abspath(src))
    r=k.n('VectorMath',operation='LENGTH',ins={0:co}).outputs['Value']
    # light gathers low on the far side of a marble, across from the lamp
    q=k.n('VectorMath',operation='LENGTH',ins={0:k.n('VectorMath',operation='SUBTRACT',ins={0:co,1:(-.16,.20,0)}).outputs[0]}).outputs['Value']
    cres=k.math('MULTIPLY',k.ramp(q,[(.84,(0,0,0,1)),(1.0,(1,1,1,1))],'EASE'),k.ramp(k.math('DIVIDE',r,1.2),[(.66,(1,1,1,1)),(.86,(0,0,0,1))],'EASE'))
    c=k.mix(k.math('MULTIPLY',cres,.86 if tint[0]=='#fff9ea' else .62),im.outputs[0],tint[0],'SCREEN')
    c=k.mix(k.ramp(k.math('DIVIDE',r,1.6),[(.47,(0,0,0,1)),(.60,(1,1,1,1))],'EASE'),c,'#0b0618')
    n=64;obj('floor',[(0,0,0)]+[(2.4*C(2*PI*i/n),2.4*S(2*PI*i/n),0) for i in range(n)],[(0,1+i,1+(i+1)%n) for i in range(n)],k.end(k.n('Emission',ins={'Color':c}).outputs[0]),line=0)
    R=.965;prof=[(.0001,.015),(R*.97,.015),(R,.05)]+[(R*math.cos(a)**.92,.05+H*math.sin(a)) for a in np.linspace(.03,PI/2-.002,60)]
    g=N('glass');gl=g.end(g.n('BsdfGlass',ins={'Color':(1,.985,.97,1),'Roughness':0.,'IOR':1.42}).outputs[0])
    d=lathe('dome',prof,gl,(0,0,0),(0,0,1),160,line=0,caps=True)
    def soft(col,e,w,h):
        q=N('soft');u=q.n('SeparateXYZ',ins={0:q.n('TexCoord').outputs['Object']});a=[q.math('POWER',q.math('ABSOLUTE',q.math('DIVIDE',u.outputs[i],s_)),3.) for i,s_ in ((0,w),(1,h))]
        f=q.ramp(q.math('ADD',a[0],a[1]),[(.25,(1,1,1,1)),(1.,(0,0,0,1))],'EASE');return q.end(q.n('Emission',ins={'Color':lin(col),'Strength':q.math('MULTIPLY',f,e)}).outputs[0])
    # lamps seen only as reflections on the glass
    def card(at,w,h,e,col,rnd=.35,aim=(0,0,.3),roll=0):
        pts=[];m=10
        for sx,sy,a0 in ((1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)):
            for i in range(m+1):
                a=math.radians(a0+90*i/m);pts.append((sx*(w-rnd*w)+rnd*w*C(a),sy*(h-rnd*w)+rnd*w*S(a),0))
        o=obj('card',pts,[tuple(range(len(pts)))],soft(col,e,w,h),line=0)
        o.location=at;o.rotation_euler=((Vector(aim)-Vector(at)).to_track_quat('-Z','Y')@Euler((0,0,math.radians(roll))).to_quaternion()).to_euler()
        o.visible_camera=o.visible_transmission=o.visible_diffuse=o.visible_shadow=False
    if shine>0:
        card((-3.7,4.5,4.4),3.0,1.15,27*shine,'#fffaf0',.5)      # the main curved shine, upper left
        card((-5.6,1.2,4.6),.42,.42,24*shine,'#fffaf0',.9)       # a small spot trailing it
        card((3.6,-4.4,1.7),3.2,.50,7*shine,'#ffc98a',.5)       # warm light along the lower rim
        card((-1,1.5,12),10,10,.55*shine,'#b9c4ff',.9)           # faint sky over the whole top
    w=bpy.data.worlds.new('w');bpy.context.scene.world=w;w.use_nodes=True
    b=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground');b.inputs[0].default_value=lin('#1a1230');b.inputs[1].default_value=.5
    cd=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',cd);bpy.context.collection.objects.link(o);o.location=(0,0,9);cd.sensor_width=36;cd.lens=36*9/2.;bpy.context.scene.camera=o
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=samples;s.cycles.use_denoising=True;s.cycles.max_bounces=12;s.cycles.transmission_bounces=12;s.cycles.glossy_bounces=6
    s.render.resolution_x=s.render.resolution_y=px;s.view_settings.view_transform='Standard';s.render.filepath=os.path.abspath(out);bpy.ops.render.render(write_still=True)
if __name__=='__main__':
    C=math.cos;S=math.sin;PI=math.pi;
    SETS={('#8f4dff','#2c1866'):'firebolt frostnova arcstep stormfall',('#ff6aa6','#4a1030'):'twinstrike venomcloud shadowstep nightfall',('#86c81e','#284a12'):'piercingshot arrowrain quickstep starvolley',
        ('#0fc79a','#0c4a33'):'briarlash packsignal guardianbond wildheartbloom',('#fff9ea','#2a3a30'):'raiseskeleton bonerush bonearmor armyofthedead',('#2f7ff0','#1a2a86'):'dodge'}
    T={n:c for c,v in SETS.items() for n in v.split()};t=next((v for k,v in T.items() if k in sys.argv[1]),('#f07a1e','#5a2a86'))
    marble(sys.argv[1],sys.argv[2],float(sys.argv[3]),*([int(sys.argv[4]),int(sys.argv[5])] if len(sys.argv)>5 else [768,96]),tint=t)
