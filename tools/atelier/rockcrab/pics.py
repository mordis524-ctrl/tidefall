"""A plain beach, a sun and a camera, to look at poses in Blender."""
import bpy,math,os,tempfile
from mathutils import Vector as V
HERE_PICS=tempfile.mkdtemp()
def scene():
  s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=10;s.cycles.device='CPU';s.render.resolution_x=560;s.render.resolution_y=400
  w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.55,.65,.8,1)
  l=bpy.data.objects.new('sun',bpy.data.lights.new('sun','SUN'));l.data.energy=3;l.rotation_euler=(.7,.3,.5);s.collection.objects.link(l)
  me=bpy.data.meshes.new('ground');me.from_pydata([(-40,-40,0),(40,-40,0),(40,40,0),(-40,40,0)],[],[(0,1,2,3)]);s.collection.objects.link(bpy.data.objects.new('ground',me))
  c=bpy.data.objects.new('cam',bpy.data.cameras.new('cam'));s.collection.objects.link(c);s.camera=c;c.data.angle=math.radians(50)
def shot(n,p,t=(0,0,1.5)):
  s=bpy.context.scene;c=s.camera;c.location=p;c.rotation_euler=(V(t)-V(p)).to_track_quat('-Z','Y').to_euler();s.render.filepath=os.path.join(HERE_PICS,n)+'.png';bpy.ops.render.render(write_still=True);return n
def sheet(names,out,cols=2):
  from PIL import Image
  I=[Image.open(os.path.join(HERE_PICS,n+'.png')).convert('RGB') for n in names];w,h=I[0].size;o=Image.new('RGB',(w*cols,h*math.ceil(len(I)/cols)))
  for i,im in enumerate(I):o.paste(im,((i%cols)*w,(i//cols)*h))
  o.save(out,quality=85)
