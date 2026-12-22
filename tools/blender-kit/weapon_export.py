# Export a weapon that build.py made (OUT=<name>): 10 tall in its own units becomes 1 tall, centered, blade up.
from scene import *
import subprocess
reset();ob,inst=mesh();me=ob.data;me.transform(Matrix.Translation((0,0,-.5))@Matrix.Scale(.1,4))
for n,c,e in(('LampCore',(1,.58,.15),2.0),('LampGlass',(1,.34,.04),1.15)):
    b=bpy.data.materials[n].node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(c[0]*.35,c[1]*.35,c[2]*.35,1);b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=e
out=W_+OUT+'.glb'
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_image_format='WEBP',export_image_quality=84,export_animations=False,export_yup=True)
