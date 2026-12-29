"""Blender: body, bones, weights, every move -> the .blend and the game file. python3 build.py r|u"""
import bpy,sys,numpy as np
from mathutils import Matrix
from bpy_extras import anim_utils
n=sys.argv[1];NAME={'r':'razzmatazz','u':'unwrapped'}[n];d=np.load(f'{n}_rig.npz');M=np.load(f'{n}_moves.npz');names=[str(k) for k in d['names']];pos=d['pos'];par=d['parent'];ix={k:i for i,k in enumerate(names)}
C=np.array([[1,0,0],[0,0,-1],[0,1,0.]])
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.render.fps=30
arm=bpy.data.armatures.new(NAME+'_bones');ao=bpy.data.objects.new(NAME,arm);sc.collection.objects.link(ao);bpy.context.view_layer.objects.active=ao;bpy.ops.object.mode_set(mode='EDIT')
kids={i:[j for j in range(len(names)) if par[j]==i] for i in range(len(names))}
for i,k in enumerate(names):
    b=arm.edit_bones.new(k);h=C@pos[i];b.head=h;c=[j for j in kids[i] if names[j][:-1]==k[:-1] or (k[:2]=='up' and names[j][:2]=='lo') or (k[:2]=='lo' and names[j][:2]=='sk') or names[j]=={'body':'spine','spine':'chest','chest':'neck1','neck3':'head'}.get(k)]
    t=C@pos[c[0]] if c and np.linalg.norm(pos[c[0]]-pos[i])>.02 else h+(C@(pos[i]-pos[par[i]]))/max(np.linalg.norm(pos[i]-pos[par[i]]),1e-6)*.06 if k[-1] in '2345b' and k[:5]!='wheel' else h+np.array([0,0,.05]);b.tail=t
    if par[i]>=0: b.parent=arm.edit_bones[names[par[i]]]
bpy.ops.object.mode_set(mode='OBJECT')
def img(k,q,size=None,non=False):
    i=bpy.data.images.load(f'/home/claude/work/{n}_{k}.png')
    if size: i.scale(size,size)
    if non: i.colorspace_settings.name='Non-Color'
    i.name=f'{NAME}_{k}';i.pack();return i
def material(nm):
    m=bpy.data.materials.new(nm);m.use_nodes=True;N=m.node_tree;b=N.nodes['Principled BSDF'];m.use_backface_culling=False
    def tex(i): t=N.nodes.new('ShaderNodeTexImage');t.image=i;return t.outputs[0]
    N.links.new(tex(img('color',0)),b.inputs['Base Color']);s=N.nodes.new('ShaderNodeSeparateColor');N.links.new(tex(img('orm',0,1024,True)),s.inputs[0]);N.links.new(s.outputs[1],b.inputs['Roughness']);N.links.new(s.outputs[2],b.inputs['Metallic'])
    q=N.nodes.new('ShaderNodeNormalMap');N.links.new(tex(img('normal',0,None,True)),q.inputs['Color']);N.links.new(q.outputs[0],b.inputs['Normal'])
    if n=='u': N.links.new(tex(img('glow',0,1024)),b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=1.
    return m
def mesh(nm,V,N,U,T,ji,jw,mat):
    me=bpy.data.meshes.new(nm);z=V@C.T;me.vertices.add(len(z));me.vertices.foreach_set('co',z.astype('f').ravel());me.loops.add(T.size);me.loops.foreach_set('vertex_index',T.astype('i').ravel());me.polygons.add(len(T));me.polygons.foreach_set('loop_start',np.arange(0,T.size,3,'i'));me.update(calc_edges=True);me.polygons.foreach_set('use_smooth',np.ones(len(T),bool))
    if U is not None: uv=me.uv_layers.new(name='uv');u=U[T.ravel()].copy();u[:,1]=1-u[:,1];uv.data.foreach_set('uv',u.astype('f').ravel())
    me.normals_split_custom_set_from_vertices((N@C.T).tolist());me.materials.append(mat);o=bpy.data.objects.new(nm,me);sc.collection.objects.link(o);o.parent=ao;md=o.modifiers.new('bones','ARMATURE');md.object=ao
    for b in np.unique(ji[jw>0]):
        g=o.vertex_groups.new(name=names[b]);v,c=np.where((ji==b)&(jw>0))
        for a,w in zip(v,jw[v,c]): g.add([int(a)],float(w),'REPLACE')
    return o
mesh(NAME+'_body',d['v'],d['n'],d['uv'],d['t'],d['ji'],d['jw'],material(NAME))
if n=='r':   # the gum bubble: its own piece, grows at his lips
    rr=.15;a=np.linspace(0,2*np.pi,19);b=np.linspace(0,np.pi,13);A,B=np.meshgrid(a,b);nn=np.stack([np.sin(B)*np.sin(A),np.cos(B),np.sin(B)*np.cos(A)],-1).reshape(-1,3);dr=np.array([.17,-.20,.96]);dr/=np.linalg.norm(dr);cc=pos[ix['gum']]+dr*rr*.97;V=nn*rr+cc
    k=19;T=[];[T.extend(((i*k+j,(i+1)*k+j,(i+1)*k+j+1),(i*k+j,(i+1)*k+j+1,i*k+j+1))) for i in range(12) for j in range(18)];T=np.array(T);T=T[(np.linalg.norm(V[T[:,0]]-V[T[:,1]],axis=1)>1e-6)&(np.linalg.norm(V[T[:,1]]-V[T[:,2]],axis=1)>1e-6)&(np.linalg.norm(V[T[:,0]]-V[T[:,2]],axis=1)>1e-6)]
    a_=V[T];s=np.einsum('ij,ij->i',np.cross(a_[:,1]-a_[:,0],a_[:,2]-a_[:,0]),nn[T[:,0]]+nn[T[:,1]]+nn[T[:,2]]).sum();T=T if s>0 else T[:,::-1]
    m=bpy.data.materials.new('gum');m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(.90,.13,.42,1);b.inputs['Roughness'].default_value=.12;b.inputs['Alpha'].default_value=.80;m.surface_render_method='BLENDED';m.use_backface_culling=True
    mesh('gum_bubble',V,nn,None,T,np.full((len(V),1),ix['gum']),np.ones((len(V),1)),m)
# moves
Br=np.array([np.array(arm.bones[k].matrix_local) for k in names]);Bi=np.linalg.inv(Br);C4=np.eye(4);C4[:3,:3]=C;Ci=C4.T
from scipy.spatial.transform import Rotation as Ro
ao.animation_data_create()
for bn in names: ao.pose.bones[bn].rotation_mode='QUATERNION'
for k in [k for k in M.files if not k.endswith('__g')]:
    A=M[k];F=len(A);W=np.tile(np.eye(4),(F,len(names),1,1));W[:,:,:3,:]=A;rest=np.tile(np.eye(4),(len(names),1,1))
    # A: turn R and joint place t; matrix of the bone = [R|t]·(rest frame at the joint)
    Bl=np.einsum('ab,fibc,cd->fiad',C4,W,Ci);Bo=Br.copy();Bo[:,:3,3]=0;P=np.einsum('fiab,ibc->fiac',Bl,Bo)
    L=P.copy()
    for i in range(len(names)):
        p=par[i];rl=Br[i] if p<0 else Bi[p]@Br[i];q=P[:,i] if p<0 else np.linalg.inv(P[:,p])@P[:,i];L[:,i]=np.linalg.inv(rl)@q
    act=bpy.data.actions.new(k);act.use_fake_user=True;slot=act.slots.new(id_type='OBJECT',name=NAME);bag=anim_utils.action_ensure_channelbag_for_slot(act,slot);fr=np.arange(F,dtype=float)
    def curve(path,i,v,g):
        c=bag.fcurves.new(path,index=i,group_name=g);c.keyframe_points.add(F);c.keyframe_points.foreach_set('co',np.c_[fr,v].astype('f').ravel());c.keyframe_points.foreach_set('interpolation',np.ones(F,'i'));c.update()
    for i,bn in enumerate(names):
        q=Ro.from_matrix(L[:,i,:3,:3]).as_quat()[:,[3,0,1,2]]
        for f in range(1,F):
            if q[f]@q[f-1]<0: q[f]*=-1
        for c in range(4): curve(f'pose.bones["{bn}"].rotation_quaternion',c,q[:,c],bn)
        lo=L[:,i,:3,3]
        if np.abs(lo).max()>2e-4:
            for c in range(3): curve(f'pose.bones["{bn}"].location',c,lo[:,c],bn)
        if bn=='gum' and n=='r':
            for c in range(3): curve(f'pose.bones["{bn}"].scale',c,M[k+'__g'],bn)
    ao.animation_data.action=act;ao.animation_data.action_slot=slot
ao.animation_data.action=bpy.data.actions['idle'];ao.animation_data.action_slot=bpy.data.actions['idle'].slots[0];sc.frame_end=120
import os
os.makedirs('out',exist_ok=True);bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(f'out/{NAME}_rig.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=f'out/{NAME}.glb',export_format='GLB',export_image_format='WEBP',export_image_quality=84,export_yup=True,export_animations=True,export_animation_mode='ACTIONS',export_force_sampling=True,export_optimize_animation_size=True,export_skins=True,export_def_bones=False,export_rest_position_armature=True,export_normals=True,export_tangents=False)
print(NAME,os.path.getsize(f'out/{NAME}.glb')/1e6,'MB',os.path.getsize(f'out/{NAME}_rig.blend')/1e6)
