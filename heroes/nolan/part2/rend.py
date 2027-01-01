"""rend(meshes, cams, out): meshes = list of dict(v,t,uv?,tex?,over?(n,4),n?,rough) in glTF space; cams = list of (yaw,pitch,target(3),size)"""
import bpy,math,numpy as np
from mathutils import Vector
from PIL import Image
def mesh(k,d):
    v=np.asarray(d['v'],float);t=np.asarray(d['t']);z=np.stack([v[:,0],-v[:,2],v[:,1]],1)
    me=bpy.data.meshes.new(k);me.vertices.add(len(z));me.vertices.foreach_set('co',z.astype('f').ravel());me.loops.add(t.size);me.loops.foreach_set('vertex_index',t.astype('i').ravel())
    me.polygons.add(len(t));me.polygons.foreach_set('loop_start',np.arange(0,t.size,3,'i'));me.update(calc_edges=True)
    me.polygons.foreach_set('use_smooth',np.ones(len(t),bool))
    if d.get('n') is not None:
        n=d['n'];me.normals_split_custom_set_from_vertices(np.stack([n[:,0],-n[:,2],n[:,1]],1).tolist())
    m=bpy.data.materials.new(k);m.use_nodes=True;N=m.node_tree;b=N.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=d.get('rough',.75);b.inputs['Specular IOR Level'].default_value=.3
    col=None
    if d.get('tex') is not None:
        uv=me.uv_layers.new(name='uv');u=np.asarray(d['uv'])[t.ravel()].copy();u[:,1]=1-u[:,1];uv.data.foreach_set('uv',u.astype('f').ravel())
        i=N.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(d['tex'],check_existing=True);col=i.outputs[0]
    if d.get('ntex'):
        i=N.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(d['ntex']);i.image.colorspace_settings.name='Non-Color';q=N.nodes.new('ShaderNodeNormalMap');N.links.new(i.outputs[0],q.inputs['Color']);N.links.new(q.outputs[0],b.inputs['Normal'])
    if d.get('over') is not None:
        a=me.color_attributes.new('over','FLOAT_COLOR','POINT');a.data.foreach_set('color',np.asarray(d['over'],'f').ravel());c=N.nodes.new('ShaderNodeVertexColor');c.layer_name='over'
        if col is None: col=c.outputs[0]
        else:
            x=N.nodes.new('ShaderNodeMix');x.data_type='RGBA';N.links.new(c.outputs['Alpha'],x.inputs['Factor']);N.links.new(col,x.inputs[6]);N.links.new(c.outputs['Color'],x.inputs[7]);col=x.outputs[2]
    if col is not None: N.links.new(col,b.inputs['Base Color'])
    me.materials.append(m);o=bpy.data.objects.new(k,me);bpy.context.collection.objects.link(o)
def rend(ms,cams,out,w=700,h=700,samples=20,cols=None,wire=False):
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene
    for i,d in enumerate(ms): mesh(f'm{i}',d)
    s.render.engine='CYCLES';s.cycles.samples=samples;s.cycles.use_denoising=True;s.view_settings.view_transform='Standard';s.cycles.max_bounces=3
    W=bpy.data.worlds.new('w');s.world=W;W.use_nodes=True;W.node_tree.nodes['Background'].inputs[0].default_value=(.62,.64,.70,1)
    c=bpy.data.objects.new('c',bpy.data.cameras.new('c'));s.collection.objects.link(c);s.camera=c;c.data.type='ORTHO';c.data.clip_start=.001
    L=bpy.data.objects.new('s',bpy.data.lights.new('s','SUN'));s.collection.objects.link(L);L.data.energy=2.4;L.data.angle=.3
    s.render.resolution_x=w;s.render.resolution_y=h;I=[]
    for k,(y,p,T,size) in enumerate(cams):
        a=math.radians(y);q=math.radians(p);d=Vector((math.sin(a)*math.cos(q),-math.cos(a)*math.cos(q),math.sin(q)));c.location=Vector((T[0],-T[2],T[1]))+d*4;c.rotation_euler=(math.pi/2-q,0,a);c.data.ortho_scale=size
        L.rotation_euler=(math.radians(45),0,a-.6);s.render.filepath=f'/tmp/r{k}.png';bpy.ops.render.render(write_still=True);I.append(Image.open(f'/tmp/r{k}.png').convert('RGB'))
    cols=cols or len(I);R=Image.new('RGB',(w*cols,h*((len(I)+cols-1)//cols)))
    for k,i in enumerate(I): R.paste(i,(w*(k%cols),h*(k//cols)))
    R.save(out)
