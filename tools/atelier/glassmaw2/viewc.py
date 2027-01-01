"""python3 view.py out.jpg cols w h file.glb 'yaw:pitch:dist:tx:ty:tz' ...   (glTF axes: x his left, y up, z his front; yaw 0 = from the front, 90 = from his left)"""
import bpy,math,sys
from mathutils import Vector
from PIL import Image
out,cols,w,h,f,*L=sys.argv[1:];cols,w,h=int(cols),int(w),int(h)
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=f);
for M in bpy.data.materials:
    M.use_nodes=True;b=M.node_tree.nodes.get('Principled BSDF');v=M.node_tree.nodes.new('ShaderNodeVertexColor');M.node_tree.links.new(v.outputs[0],b.inputs['Base Color']);b.inputs['Metallic'].default_value=0
s=bpy.context.scene
W=bpy.data.worlds.new('w');s.world=W;W.use_nodes=True;n=W.node_tree.nodes['Background'].inputs;n[0].default_value=(.75,.68,.66,1);n[1].default_value=.8
c=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',c);s.collection.objects.link(co);s.camera=co;c.lens=60;c.clip_start=.01
for rx,rz,e in((.7,.6,3),(.8,3.7,1.5)):
    l=bpy.data.lights.new('s','SUN');l.energy=e;l.angle=.3;o=bpy.data.objects.new('s',l);o.rotation_euler=(rx,0,rz);s.collection.objects.link(o)
s.render.engine='CYCLES';s.cycles.samples=16;s.cycles.use_denoising=True;s.render.use_persistent_data=True;s.view_settings.view_transform='Standard';s.render.resolution_x=w;s.render.resolution_y=h
I=Image.new('RGB',(cols*w,-(-len(L)//cols)*h))
for i,k in enumerate(L):
    y,p,d,tx,ty,tz=map(float,k.split(':'));y,p=math.radians(y),math.radians(p);t=Vector((tx,-tz,ty));co.location=t+d*Vector((math.sin(y)*math.cos(p),-math.cos(y)*math.cos(p),math.sin(p)));co.rotation_euler=(t-co.location).to_track_quat('-Z','Y').to_euler()
    s.render.filepath='/tmp/v.png';bpy.ops.render.render(write_still=True);I.paste(Image.open('/tmp/v.png').convert('RGB'),(i%cols*w,i//cols*h))
I.save(out,quality=90)
