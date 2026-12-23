# UI SAMPLES (Blender as a Python module, pip install bpy): helpers: ink outlines, painted materials, pads. Writes to /tmp/uisamples/bl/ (make it first).
import bpy, math, random, sys, json
from mathutils import Vector, Matrix
from bpy_extras.object_utils import world_to_camera_view
def rgb(h,a=1):
    h=h.lstrip('#');c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c)+(a,)
def reset(w=1920,h=1080,spp=64,transparent=False,scale=100):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=spp;s.cycles.use_adaptive_sampling=True;s.cycles.adaptive_threshold=.03
    s.cycles.use_denoising=True;s.cycles.max_bounces=8;s.cycles.transparent_max_bounces=16;s.cycles.caustics_reflective=False;s.cycles.caustics_refractive=False;s.cycles.sample_clamp_indirect=4
    s.render.resolution_x=w;s.render.resolution_y=h;s.render.resolution_percentage=scale;s.render.film_transparent=transparent
    s.view_settings.view_transform='Standard';s.view_settings.look='None';s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA' if transparent else 'RGB'
    s.render.threads_mode='FIXED';s.render.threads=2
    wd=bpy.data.worlds.new('w');s.world=wd;wd.use_nodes=True;return s
def world(col,st=1):
    b=bpy.context.scene.world.node_tree.nodes['Background'];b.inputs[0].default_value=rgb(col);b.inputs[1].default_value=st
_m={}
GLOSS=[True]
def mat(name,col,rough=.6,col2=None,scale=3,stretch=(1,1,1),metal=0,emit=None,est=0,alpha=1,trans=0,ior=1.45,bump=0,detail=4,sheen=0,sss=0):
    if name in bpy.data.materials: return bpy.data.materials[name]
    m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=rgb(col);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal;b.inputs['Alpha'].default_value=alpha
    b.inputs['Transmission Weight'].default_value=trans;b.inputs['IOR'].default_value=ior
    if sss: b.inputs['Subsurface Weight'].default_value=sss;b.inputs['Subsurface Radius'].default_value=(.3,.2,.1)
    if emit: b.inputs['Emission Color'].default_value=rgb(emit);b.inputs['Emission Strength'].default_value=est
    if col2 or bump:
        tc=nt.nodes.new('ShaderNodeTexCoord');mp=nt.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=stretch
        n=nt.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=scale;n.inputs['Detail'].default_value=detail
        nt.links.new(tc.outputs['Object'],mp.inputs[0]);nt.links.new(mp.outputs[0],n.inputs['Vector'])
        if col2:
            r=nt.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.36;r.color_ramp.elements[1].position=.64
            r.color_ramp.elements[0].color=rgb(col);r.color_ramp.elements[1].color=rgb(col2)
            nt.links.new(n.outputs[0],r.inputs[0]);nt.links.new(r.outputs[0],b.inputs['Base Color'])
        if bump:
            bp=nt.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=bump;bp.inputs['Distance'].default_value=.05
            nt.links.new(n.outputs[0],bp.inputs['Height']);nt.links.new(bp.outputs[0],b.inputs['Normal'])
    return m
def emi(name,col,st=1,alpha=1):
    if name in bpy.data.materials: return bpy.data.materials[name]
    m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree;nt.nodes.clear();o=nt.nodes.new('ShaderNodeOutputMaterial');e=nt.nodes.new('ShaderNodeEmission')
    e.inputs[0].default_value=rgb(col);e.inputs[1].default_value=st
    if alpha<1:
        t=nt.nodes.new('ShaderNodeBsdfTransparent');mx=nt.nodes.new('ShaderNodeMixShader');mx.inputs[0].default_value=alpha
        nt.links.new(t.outputs[0],mx.inputs[1]);nt.links.new(e.outputs[0],mx.inputs[2]);nt.links.new(mx.outputs[0],o.inputs[0])
    else: nt.links.new(e.outputs[0],o.inputs[0])
    return m
def inkmat():
    if 'INK' in bpy.data.materials: return bpy.data.materials['INK']
    m=bpy.data.materials.new('INK');m.use_nodes=True;nt=m.node_tree;nt.nodes.clear();o=nt.nodes.new('ShaderNodeOutputMaterial');e=nt.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=rgb('#0b0a1c')
    t=nt.nodes.new('ShaderNodeBsdfTransparent');mx=nt.nodes.new('ShaderNodeMixShader');g=nt.nodes.new('ShaderNodeNewGeometry');lp=nt.nodes.new('ShaderNodeLightPath')
    # only camera rays that hit the inside of the shell see the ink
    a=nt.nodes.new('ShaderNodeMath');a.operation='MULTIPLY';nt.links.new(g.outputs['Backfacing'],a.inputs[0]);nt.links.new(lp.outputs['Is Camera Ray'],a.inputs[1])
    nt.links.new(a.outputs[0],mx.inputs[0]);nt.links.new(t.outputs[0],mx.inputs[1]);nt.links.new(e.outputs[0],mx.inputs[2]);nt.links.new(mx.outputs[0],o.inputs[0]);return m
def fin(o,m,bevel=.02,ink=.012,smooth=True,seg=2):
    o.data.materials.clear();o.data.materials.append(m)
    if bevel: b=o.modifiers.new('b','BEVEL');b.width=bevel;b.segments=seg;b.limit_method='ANGLE';b.angle_limit=math.radians(40)
    if smooth:
        for p in o.data.polygons:p.use_smooth=True
        w=o.modifiers.new('wn','WEIGHTED_NORMAL')
    if ink:
        c=o.copy();c.data=o.data.copy();bpy.context.collection.objects.link(c);c.data.materials.clear();c.data.materials.append(inkmat())
        for md in list(c.modifiers):
            if md.type=='WEIGHTED_NORMAL':c.modifiers.remove(md)
        s=c.modifiers.new('d','DISPLACE');s.strength=ink;s.mid_level=0;c.visible_shadow=False;c.visible_diffuse=False;c.visible_glossy=False;c.visible_transmission=False
        o['ink']=c.name;c.parent=o;c.matrix_parent_inverse=o.matrix_world.inverted() if False else Matrix();c.location=(0,0,0);c.rotation_euler=(0,0,0);c.scale=(1,1,1)
    return o
def add(kind,loc=(0,0,0),rot=(0,0,0),**k):
    getattr(bpy.ops.mesh,'primitive_'+kind+'_add')(location=loc,rotation=rot,**k);return bpy.context.active_object
def box(loc,size,m,rot=(0,0,0),bevel=.02,ink=.012,jag=0):
    o=add('cube',loc,rot,size=1)
    for v in o.data.vertices: v.co=Vector((v.co.x*size[0],v.co.y*size[1],v.co.z*size[2]))+Vector([random.uniform(-jag,jag) for _ in range(3)])
    return fin(o,m,bevel,ink)
def cyl(loc,r,h,m,rot=(0,0,0),v=24,r2=None,bevel=.015,ink=.012):
    o=add('cone',loc,rot,vertices=v,radius1=r,radius2=r if r2 is None else r2,depth=h);return fin(o,m,bevel,ink)
def ball(loc,r,m,scale=(1,1,1),ink=.012,seg=32):
    o=add('uv_sphere',loc,radius=r,segments=seg,ring_count=seg//2)
    for v in o.data.vertices: v.co=Vector((v.co.x*scale[0],v.co.y*scale[1],v.co.z*scale[2]))
    return fin(o,m,0,ink)
def tor(loc,R,r,m,rot=(0,0,0),ink=.01,seg=48):
    o=add('torus',loc,rot,major_radius=R,minor_radius=r,major_segments=seg,minor_segments=10);return fin(o,m,0,ink)
def lathe(loc,prof,m,seg=32,ink=.012,rot=(0,0,0),bevel=0):
    vs=[];fs=[]
    for r,z in prof:
        for i in range(seg):
            a=i/seg*2*math.pi;vs.append((r*math.cos(a),r*math.sin(a),z))
    n=len(prof)
    for j in range(n-1):
        for i in range(seg):
            fs.append((j*seg+i,j*seg+(i+1)%seg,(j+1)*seg+(i+1)%seg,(j+1)*seg+i))
    me=bpy.data.meshes.new('l');me.from_pydata(vs,[],fs);me.update();o=bpy.data.objects.new('l',me);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=rot;return fin(o,m,bevel,ink)
def mesh(vs,fs,m,loc=(0,0,0),ink=.012,bevel=0,smooth=True,solid=0):
    me=bpy.data.meshes.new('m');me.from_pydata(vs,[],fs);me.update();o=bpy.data.objects.new('m',me);bpy.context.collection.objects.link(o);o.location=loc
    if solid: s=o.modifiers.new('s','SOLIDIFY');s.thickness=solid
    return fin(o,m,bevel,ink,smooth)
def tube(pts,r,m,ink=.008,taper=None):
    cu=bpy.data.curves.new('c','CURVE');cu.dimensions='3D';sp=cu.splines.new('NURBS');sp.points.add(len(pts)-1);sp.use_endpoint_u=True;sp.order_u=min(4,len(pts))
    for i,p in enumerate(pts): sp.points[i].co=(*p,1);sp.points[i].radius=1 if not taper else taper(i/(len(pts)-1))
    cu.bevel_depth=r;cu.bevel_resolution=3;cu.resolution_u=6;o=bpy.data.objects.new('c',cu);bpy.context.collection.objects.link(o)
    dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));bpy.data.objects.remove(o);o=bpy.data.objects.new('t',me);bpy.context.collection.objects.link(o);return fin(o,m,0,ink)
def light(kind,loc,energy,col='#ffffff',size=1,rot=None,to=None):
    l=bpy.data.lights.new('L',kind);l.energy=energy;l.color=rgb(col)[:3]
    if kind=='AREA': l.size=size
    elif kind=='SUN': l.angle=size
    else: l.shadow_soft_size=size
    o=bpy.data.objects.new('L',l);o.visible_glossy=GLOSS[0];bpy.context.collection.objects.link(o);o.location=loc
    if to is not None:o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    elif rot:o.rotation_euler=rot
    return o
def camera(loc,to,fov=None,ortho=None):
    c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    if ortho:c.type='ORTHO';c.ortho_scale=ortho
    else:c.angle=math.radians(fov)
    bpy.context.scene.camera=o;return o
def proj(p):
    s=bpy.context.scene;bpy.context.view_layer.update();v=world_to_camera_view(s,s.camera,Vector(p));return [round(v.x*1920,1),round((1-v.y)*1080,1)]
def render(path):
    bpy.context.scene.render.filepath=path;bpy.ops.render.render(write_still=True)
