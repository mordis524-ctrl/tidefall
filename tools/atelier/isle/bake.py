"""Morning light baked into the island's still pieces (vertex colors), then finished paint and compact numbers for pack.mjs.
  node tools/atelier/isle/dump.mjs <raw>; python3 tools/atelier/isle/bake.py <raw> [samples] [pieces]; node tools/atelier/isle/pack.mjs <raw> <folder with node_modules/meshoptimizer>
Same method as tools/atelier/title/bake.py. bpy 5.x. The sun must match `sun.dir` of startIsland in js/data/zoneLooks.js."""
import sys,json,time
from pathlib import Path
from land import *
import bpy, kit
from math import *
SUN=(-.56,.62,.46)
SAMPLES=int(sys.argv[2]) if len(sys.argv)>2 else 48; only=sys.argv[3].split(',') if len(sys.argv)>3 else None
import rocks,light,ship,plots,isles,wendell,firepit
MAKE={'rocks':rocks.build,'light':light.build,'porch':light.porch,'ship':ship.build,'plots':plots.build,'pegs':plots.pegs,'garden':plots.garden,'isles':isles.build,'wendell':wendell.build,'firepit':firepit.whole}
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene; S.render.engine='CYCLES'; S.cycles.device='CPU'; S.cycles.samples=SAMPLES; S.cycles.max_bounces=3; S.cycles.diffuse_bounces=2; S.cycles.sample_clamp_indirect=4
S.render.bake.margin=0; S.render.bake.target='VERTEX_COLORS'; S.render.bake.use_clear=True; S.render.threads_mode='FIXED'; S.render.threads=2
B=lambda p:np.stack([p[...,0],-p[...,2],p[...,1]],-1)
def paint(name,rgb=None):
    m=bpy.data.materials.new(name); m.use_nodes=True; t=m.node_tree; b=t.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=1; b.inputs['Specular IOR Level'].default_value=0
    if rgb: b.inputs['Base Color'].default_value=(*rgb,1)
    else: a=t.nodes.new('ShaderNodeVertexColor'); a.layer_name='paint'; t.links.new(a.outputs[0],b.inputs['Base Color'])
    return m
M=paint('paint')
def mesh(name,V,F,col,smooth,mat):
    me=bpy.data.meshes.new(name); me.vertices.add(len(V)); me.vertices.foreach_set('co',B(V).astype('f').ravel()); me.loops.add(len(F)*3); me.loops.foreach_set('vertex_index',F.astype('i').ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start',np.arange(0,len(F)*3,3,dtype='i')); me.polygons.foreach_set('use_smooth',smooth[F[:,0]]); me.update()
    c=me.color_attributes.new('paint','FLOAT_COLOR','POINT'); c.data.foreach_set('color',np.c_[col,np.ones(len(V))].astype('f').ravel()); k=me.color_attributes.new('bake','FLOAT_COLOR','CORNER'); me.color_attributes.active_color=k; me.color_attributes.render_color_index=1
    me.materials.append(mat); o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o); return o
P={}; SM={}
for n,f in MAKE.items():
    if only and n not in only: continue
    p=f(); V,Fc,val,pal,glow,sm=kit.collect(p); v=val+.15*(kit.fbm(V*np.array([1.3,2.2,1.3])+5,3)-.5)*(glow<.5); base=kit.ramp(pal,v); SM[n]=sm; o=mesh(n,V,Fc,base,sm,M); P[n]=(p,o,V,Fc,base,glow,pal,v); print(n,len(V),len(Fc),flush=True)
    if n=='firepit': o.location=(-3.4,-14.6,-.55)   # on the beach, where it stands
    if n=='wendell': o.location=(PLAN['dock']['x']+3,-60,0)   # painted out in the open light, away from everything
# the ground itself throws and catches light, but is not baked
st=2; xs=BOX['x0']+np.arange(0,NX,st)*BOX['step']; zs=BOX['z0']+np.arange(0,NZ,st)*BOX['step']; X,Z=np.meshgrid(xs,zs); H=F['h'][::st,::st]; V=np.stack([X,np.maximum(H,PLAN['water'])-.02,Z],-1).reshape(-1,3); n=len(xs); I=np.arange(len(V)).reshape(len(zs),n); Fg=np.r_[np.c_[I[:-1,:-1].ravel(),I[1:,:-1].ravel(),I[1:,1:].ravel()],np.c_[I[:-1,:-1].ravel(),I[1:,1:].ravel(),I[:-1,1:].ravel()]]
c=np.where((F['lawn'][::st,::st]>0).reshape(-1,1),[[.16,.42,.20]],np.where((F['coast'][::st,::st]>0).reshape(-1,1),[[.85,.62,.42]],[[.10,.45,.55]])); mesh('ground',V,Fg,c,np.ones(len(V),bool),M)
from mathutils import Vector
def sun(d,rgb,e,ang): l=bpy.data.lights.new('sun','SUN'); l.energy=e; l.color=rgb; l.angle=ang; o=bpy.data.objects.new('sun',l); bpy.context.collection.objects.link(o); o.rotation_euler=Vector((d[0],-d[2],d[1])).to_track_quat('Z','Y').to_euler()
sun(SUN,(1,.86,.66),3.4,.05); sun((.7,.35,-.5),(1,.62,.72),.55,.4)      # the morning sun and a rosy glow from the far side
Wd=bpy.data.worlds.new('sky'); S.world=Wd; Wd.use_nodes=True; bg=Wd.node_tree.nodes['Background']; bg.inputs[0].default_value=(.52,.56,.98,1); bg.inputs[1].default_value=.95
S.render.bake.use_pass_direct=True; S.render.bake.use_pass_indirect=True; S.render.bake.use_pass_color=False
places={}; solid={}
for n,(p,ob,V,Fc,base,glow,pal,v) in P.items():
    t=time.time(); bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active=ob; bpy.ops.object.bake(type='DIFFUSE')
    def read():
        a=np.zeros(len(Fc)*12,'f'); ob.data.color_attributes['bake'].data.foreach_get('color',a); a=a.reshape(-1,4)[:,:3]; o=np.zeros((len(V),3)); w=np.zeros(len(V)); np.add.at(o,Fc.ravel(),a); np.add.at(w,Fc.ravel(),1); return o/np.maximum(w,1)[:,None]
    o=read(); dark=o[Fc].sum(2).max(1)<.02      # faces that look inwards caught no light: turn them round and bake once more
    if dark.any():
        Fc=Fc.copy(); Fc[dark]=Fc[dark][:,::-1]; old=ob; ob=mesh(n+'2',V,Fc,base,SM[n],M); ob.location=old.location; bpy.data.objects.remove(old); bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active=ob; bpy.ops.object.bake(type='DIFFUSE'); o=np.maximum(o,read())
    np.savez(RAW/(n+'.npz'),V=V.astype('f'),F=Fc.astype('i4'),base=base.astype('f'),glow=glow.astype('f'),pal=pal.astype('i1'),val=v.astype('f'),light=o.astype('f')); (RAW/(n+'.places.json')).write_text(json.dumps(p.places)); print(n,'baked',round(time.time()-t,1),flush=True)
q=RAW/'solid.json'; old=json.loads(q.read_text()) if q.exists() else {}; new={'rocks':rocks.SOLID if not only or 'rocks' in only else [],'steps':rocks.STEPS,'light':light.SOL,'ship':ship.SOL,**plots.SOL}; q.write_text(json.dumps({k:v or old.get(k,[]) for k,v in new.items()}))
