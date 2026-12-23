"""Bake the title's moonlight and lamplight into vertex colors and write a compact GLB per piece.
  python3 tools/atelier/title/bake.py <raw folder> [samples] [pieces]     then grade.py <raw folder>, then pack.mjs (bpy 5.x; about 15 minutes)
The light is baked, so the game draws each piece once, unlit, with no shadow map."""
import sys,json,time
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
import bpy
import numpy as np
from math import *
import kit,layout
RAW=Path(sys.argv[1]); SAMPLES=int(sys.argv[2]) if len(sys.argv)>2 else 96
RAW.mkdir(exist_ok=True,parents=True)
only=sys.argv[3].split(',') if len(sys.argv)>3 else None
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene; S.render.engine='CYCLES'; S.cycles.device='CPU'; S.cycles.samples=SAMPLES; S.cycles.max_bounces=3; S.cycles.diffuse_bounces=2
S.cycles.sample_clamp_indirect=4; S.render.bake.margin=0; S.render.bake.target='VERTEX_COLORS'; S.render.bake.use_clear=True
S.render.threads_mode='FIXED'; S.render.threads=2
B=lambda p:np.stack([p[...,0],-p[...,2],p[...,1]],-1)
def material(name):
    m=bpy.data.materials.new(name); m.use_nodes=True; t=m.node_tree; b=t.nodes['Principled BSDF']; a=t.nodes.new('ShaderNodeVertexColor'); a.layer_name='paint'
    t.links.new(a.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=1; b.inputs['Specular IOR Level'].default_value=0; return m
M=material('paint'); pieces={}
import keep,beacon,shores,boat
for mod in (keep,beacon,shores,boat):
    p=mod.build(); V,F,val,pal,glow,smooth=kit.collect(p)
    # brush strokes: two sizes of soft noise pushed through the ramp, so the paint never looks flat
    v=val+.15*(kit.fbm(V*np.array([1.3,2.2,1.3])+5,3)-.5)*(glow<.5); base=kit.ramp(pal,v)
    if hasattr(p,'ready'):   # a finished model joins with its own colors
        a,b,c,g=p.ready; F=np.vstack([F,b+len(V)]); V=np.vstack([V,a]); base=np.vstack([base,c]); base[len(glow):][g>0]=kit.lin(np.array([1,.8,.42])); glow=np.r_[glow,g]; smooth=np.r_[smooth,np.zeros(len(a),bool)]; pal=np.r_[pal,np.full(len(a),-1)]; v=np.r_[v,np.zeros(len(a))]
    me=bpy.data.meshes.new(p.name); me.vertices.add(len(V)); me.vertices.foreach_set('co',B(V).astype('f').ravel())
    me.loops.add(len(F)*3); me.loops.foreach_set('vertex_index',F.astype('i').ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start',np.arange(0,len(F)*3,3,dtype='i'))
    me.polygons.foreach_set('use_smooth',smooth[F[:,0]]); me.update(); 
    c=me.color_attributes.new('paint','FLOAT_COLOR','POINT'); c.data.foreach_set('color',np.c_[base,np.ones(len(V))].astype('f').ravel())
    k=me.color_attributes.new('bake','FLOAT_COLOR','CORNER'); me.color_attributes.active_color=k; me.color_attributes.render_color_index=1
    me.materials.append(M); ob=bpy.data.objects.new(p.name,me); bpy.context.collection.objects.link(ob); pieces[p.name]=(p,ob,V,F,base,glow,pal,v)
    print(p.name,len(V),'verts',len(F),'tris',flush=True)
# stand-ins for the live blossom trees: they throw shade and a little pink
for x,y,z,s in json.loads((Path(__file__).parent/'trees.json').read_text()):
    m=bpy.data.materials.get('petal') or bpy.data.materials.new('petal'); m.use_nodes=True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.8,.12,.35,1)
    for dx,dy,dz,r in [(-2.6,4.7,.6,1.9),(0,5.4,-1.8,2.1),(2.5,4.8,-1,1.9),(-.4,5.2,.2,1.7),(-2.8,5,-1.6,1.6)]:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=8,radius=1,location=(x+dx*s,-(z+dz*s),y+dy*s)); o=bpy.context.object; o.scale=(r*s,r*s*.8,r*s*.6); o.data.materials.append(m)
    bpy.ops.mesh.primitive_cylinder_add(radius=.6*s,depth=5*s,location=(x-.2*s,-z,y+2.5*s))
# light: cool key from the upper left front, strong rim from the moon, violet sky
def sun(d,rgb,e,ang):
    l=bpy.data.lights.new('sun','SUN'); l.energy=e; l.color=rgb; l.angle=ang; o=bpy.data.objects.new('sun',l); bpy.context.collection.objects.link(o)
    from mathutils import Vector; o.rotation_euler=Vector((d[0],-d[2],d[1])).to_track_quat('Z','Y').to_euler(); return o
cool=[sun((-.62,.62,.62),(.66,.76,1),3.1,.25),sun((layout.MOON[0]-.25,.5,-.8),(.7,.82,1),4.2,.12)]
W=bpy.data.worlds.new('sky'); S.world=W; W.use_nodes=True; wt=W.node_tree; bg=wt.nodes['Background']; bg.inputs[0].default_value=(.27,.30,.78,1); bg.inputs[1].default_value=.95
warm=[]
for p,*_ in pieces.values():
    for (x,y,z),rgb,e,r in p.lights:
        l=bpy.data.lights.new('w','POINT'); l.energy=e*10; l.color=rgb; l.shadow_soft_size=float(r); o=bpy.data.objects.new('w',l); o.location=(x,-z,y); bpy.context.collection.objects.link(o); warm.append(o)
for x,y,z,s in json.loads((Path(__file__).parent/'trees.json').read_text()):   # their paper lanterns
    for dx in (-2,1.6):
        l=bpy.data.lights.new('w','POINT'); l.energy=130*s*s; l.color=(1,.5,.16); l.shadow_soft_size=.3; o=bpy.data.objects.new('w',l); o.location=(x+dx*s,-(z+1.1*s),y+2.7*s); bpy.context.collection.objects.link(o); warm.append(o)
S.render.bake.use_pass_direct=True; S.render.bake.use_pass_indirect=True; S.render.bake.use_pass_color=False
def bake(ob,n):
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active=ob; bpy.ops.object.bake(type='DIFFUSE')
    a=np.zeros(n*4,'f'); ob.data.color_attributes['bake'].data.foreach_get('color',a); return a.reshape(-1,4)[:,:3]
def pervert(c,F,n):   # average the corners of a shared point: smooth and free of grain
    o=np.zeros((n,3)); w=np.zeros(n); f=F.ravel(); np.add.at(o,f,c); np.add.at(w,f,1); return o/np.maximum(w,1)[:,None]
for name,(p,ob,V,F,base,glow,pal,v) in pieces.items():
    if only and name not in only: continue
    t=time.time(); out={}
    for key,on,off in (('cool',cool,warm),('warm',warm,cool)):
        for o in on:o.hide_render=False
        for o in off:o.hide_render=True
        bg.inputs[1].default_value=.95 if key=='cool' else 0
        out[key]=pervert(bake(ob,len(F)*3),F,len(V))
    np.savez(RAW/(name+'.npz'),V=V.astype('f'),F=F.astype('i4'),base=base.astype('f'),glow=glow.astype('f'),pal=pal.astype('i1'),val=v.astype('f'),**{k:a.astype('f') for k,a in out.items()})
    (RAW/(name+'.places.json')).write_text(json.dumps(p.places)); print(name,'baked',round(time.time()-t,1),'s',flush=True)
