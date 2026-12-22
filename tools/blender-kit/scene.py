import bpy,pickle,numpy as np,math,os
NAME=os.environ.get('NAME','LighthouseCrab');OUT=os.environ.get('OUT','crab');W_=os.path.dirname(os.path.abspath(__file__))+'/'
from mathutils import Matrix,Vector
D=pickle.load(open(W_+OUT+'.pkl','rb'))
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True);import addon_utils;addon_utils.enable('cycles')
def nodes(m): m.use_nodes=True;return m.node_tree.nodes,m.node_tree.links
def mats(tex=W_+('atlas.png' if OUT=='crab' else OUT+'_atlas.png')):
    o={};m=bpy.data.materials.new('Crab');n,l=nodes(m);b=n['Principled BSDF'];t=n.new('ShaderNodeTexImage');t.image=bpy.data.images.load(tex);l.new(t.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.62;b.inputs['Metallic'].default_value=0;o['atlas']=m
    for k,name,c,e in(('lamp','LampCore',(1,.70,.26),5.),('glass','LampGlass',(1,.45,.10),1.6)):
        m=bpy.data.materials.new(name);n,l=nodes(m);b=n['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=e;b.inputs['Roughness'].default_value=.4;o[k]=m
    return o
def mesh():
    M=mats();order=['atlas','lamp','glass'];V=[];N=[];F=[];UV=[];MI=[];inst=[];o=0
    for n,e in D.items():
        for i in e['inst']:
            V.append(i['V']);N.append(i['N']);F.append(np.asarray(i['F']).astype(int)+o);UV.append(e['uv']);MI.append(np.full(len(i['F']),order.index(e['mat'])));inst.append((n,i['bone'],o,o+len(i['V']),i['t']));o+=len(i['V'])
    V=np.vstack(V);N=np.nan_to_num(np.vstack(N));F=np.vstack(F);UV=np.vstack(UV);MI=np.concatenate(MI)
    me=bpy.data.meshes.new(NAME);me.from_pydata(V.tolist(),[],F.tolist());
    for k in order: me.materials.append(M[k])
    me.polygons.foreach_set('material_index',MI.astype(np.int32));me.polygons.foreach_set('use_smooth',np.ones(len(F),bool))
    uv=me.uv_layers.new(name='UVMap');li=np.empty(len(me.loops),np.int32);me.loops.foreach_get('vertex_index',li);u=UV[li].copy();u[:,1]=1-u[:,1];uv.data.foreach_set('uv',u.astype(np.float32).ravel())
    me.normals_split_custom_set_from_vertices(N.tolist());me.update();print('BAD MESH' if me.validate(verbose=False) else 'mesh ok')
    ob=bpy.data.objects.new(NAME,me);bpy.context.scene.collection.objects.link(ob);return ob,inst
def look(ob,t): ob.rotation_euler=(Vector(t)-ob.location).to_track_quat('-Z','Y').to_euler()
def light(kind,loc,target,power,col,size=2.):
    l=bpy.data.lights.new(kind,kind);l.energy=power;l.color=col
    if kind=='AREA': l.size=size
    if kind=='POINT': l.shadow_soft_size=size
    o=bpy.data.objects.new(kind,l);o.location=loc;bpy.context.scene.collection.objects.link(o);look(o,target);return o
def stage(floor=True):
    s=bpy.context.scene;w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;nt=w.node_tree;bg=nt.nodes['Background'];bg.inputs[0].default_value=(.17,.14,.36,1);bg.inputs[1].default_value=.95
    if floor:
        me=bpy.data.meshes.new('floor');n=96;vs=[(0,0,-.005)]+[(9*math.cos(2*math.pi*i/n),9*math.sin(2*math.pi*i/n),-.005) for i in range(n)];me.from_pydata(vs,[],[(0,1+i,1+(i+1)%n) for i in range(n)]);o=bpy.data.objects.new('floor',me);s.collection.objects.link(o)
        m=bpy.data.materials.new('floor');nn,l=nodes(m);b=nn['Principled BSDF'];b.inputs['Roughness'].default_value=.45
        vo=nn.new('ShaderNodeTexVoronoi');vo.inputs['Scale'].default_value=1.1;vo.feature='DISTANCE_TO_EDGE';v2=nn.new('ShaderNodeTexVoronoi');v2.inputs['Scale'].default_value=1.1;tc=nn.new('ShaderNodeTexCoord');l.new(tc.outputs['Object'],vo.inputs['Vector']);l.new(tc.outputs['Object'],v2.inputs['Vector'])
        r=nn.new('ShaderNodeValToRGB');r.color_ramp.elements[0].color=(.05,.05,.12,1);r.color_ramp.elements[1].color=(.11,.10,.21,1);l.new(v2.outputs['Color'],r.inputs[0])
        r2=nn.new('ShaderNodeValToRGB');r2.color_ramp.elements[0].position=.01;r2.color_ramp.elements[1].position=.05;r2.color_ramp.elements[0].color=(.35,.35,.4,1);l.new(vo.outputs['Distance'],r2.inputs[0])
        mx=nn.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1;l.new(r.outputs[0],mx.inputs[6]);l.new(r2.outputs[0],mx.inputs[7]);l.new(mx.outputs[2],b.inputs['Base Color']);me.materials.append(m)
    light('AREA',(-4.5,-5,7),(0,0,1.4),760,(1,.86,.68),3.);light('AREA',(5,-4,3.5),(0,0,1.4),330,(.55,.62,1),4.);light('AREA',(2.5,6,5.5),(0,0,1.8),560,(1,.45,.62),2.5)
def camera(loc,t,fov=35):
    c=bpy.data.cameras.new('c');c.lens_unit='FOV';c.angle=math.radians(fov);o=bpy.data.objects.new('cam',c);o.location=loc;bpy.context.scene.collection.objects.link(o);look(o,t);bpy.context.scene.camera=o;return o
def setup(w,h,spp):
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=spp;s.cycles.use_denoising=True;s.cycles.max_bounces=4;s.render.resolution_x=w;s.render.resolution_y=h;s.render.resolution_percentage=100;s.view_settings.view_transform='Standard';s.view_settings.look='None';s.render.image_settings.file_format='PNG';s.cycles.use_adaptive_sampling=True;s.render.use_persistent_data=True
def bloom(path,out=None,k=.55):
    import cv2;a=cv2.imread(path).astype(np.float32)/255;b=np.clip(a-.93,0,1)*2.6*np.array([.6,1.,1.6],np.float32);h,w=b.shape[:2];acc=0
    for s in(8,24,60): acc=acc+cv2.GaussianBlur(b,(0,0),s*h/1000)*(1.6 if s<60 else 2.6)
    cv2.imwrite(out or path,(np.clip(1-(1-a)*(1-np.clip(acc*k,0,1)),0,1)*255+.5).astype(np.uint8))
VIEWS=dict(film=((4.3,-9.6,4.6),(-.05,-.45,1.72),29),front=((-.0,-10.2,3.0),(-.05,0,1.92),26),side=((10.2,-1.2,3.0),(0,-.75,1.92),28),game=((0,-8.6,11.5),(0,-.45,1.40),25.5),hero=((-4.6,-8.4,3.6),(-.1,-.4,1.90),27),back=((4.,9.4,3.6),(0,0,1.7),25))
