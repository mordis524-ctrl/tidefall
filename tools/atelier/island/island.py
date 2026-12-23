"""Blender 4.3.2. Build a stem with blender -b -t 4 -P tools/atelier/island/<stem>.py."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'shore'))
import harbor
from harbor import *

# Color ramps have separate rows in the shared paint atlas. One neutral light
# ramp modulates the emission color of all lit parts, independently of the paint.
def export_model(stem,animated):
    if glow:
        img=bpy.data.images.new('Glow falloff',128,128,alpha=False)
        pixels=np.ones((128,128,4),np.float32)
        v=np.linspace(0,1,128)
        pixels[:,:,:3]=(.69+.31*np.sin(v*1.97)**2)[None,:,None]
        img.pixels.foreach_set(pixels.ravel())
        img.pack()
        for name in glow:
            m=bpy.data.materials.get(name)
            if not m:continue
            tree=m.node_tree
            node=tree.nodes.new('ShaderNodeTexImage')
            node.image=img
            multiply=tree.nodes.new('ShaderNodeMixRGB')
            multiply.blend_type='MULTIPLY'
            multiply.inputs[0].default_value=1
            multiply.inputs[2].default_value=(*glow[name][0],1)
            tree.links.new(node.outputs[0],multiply.inputs[1])
            tree.links.new(multiply.outputs[0],tree.nodes['Principled BSDF'].inputs['Emission Color'])
    save(stem,animated)

def deliver(name,stand,blocks,clips=None,motion=None,weights=None,shore=False,water=False,**extra):
    folder='shore' if shore else 'island'
    harbor.HERE=OUT/folder
    harbor.HERE.mkdir(exist_ok=True)
    # Keep the bind pose on the sand. For aquatic pieces lower by waterline
    # when placing, before applying the optional extra float.
    low=min(p[1] for parts in groups.values() for ps,*_ in parts for p in ps)
    for k,parts in groups.items():
        groups[k]=[([(x,y-low,z) for x,y,z in ps],*rest) for ps,*rest in parts]
    for k,((x,y,z),parent) in bones.items():
        bones[k]=((x,y-low,z),parent)
    if water:extra['waterline']=round(-low,6)
    harbor.save=lambda _,animated:export_model(folder+'/'+name,animated)
    harbor.finish_shore(name,clips,motion,weights)
    path=harbor.HERE/(name+'.json')
    data=json.loads(path.read_text()) if clips else {'clips':{}}
    data.update(stand=stand,blocks=blocks,**extra)
    path.write_text(json.dumps(data,indent=2)+'\n')
