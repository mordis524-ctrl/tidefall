"""Blender: body, glass, bones, every move -> Glassmaw_meshy_rig.blend and the raw game file (after tools/atelier/rainbow/build.py)"""
import bpy,os,numpy as np
from bpy_extras import anim_utils
from scipy.spatial.transform import Rotation as Ro
import moves as mv
NAME='Glassmaw';d=np.load('rig.npz');M=np.load('moves.npz');names=list(mv.names)+[f'shard{i+1}' for i in range(mv.SH)];pos=np.vstack([d['pos'],mv.SHP]);par=list(d['parent'])+[0]*mv.SH;ix={k:i for i,k in enumerate(names)}
V,N,U,T,ji,jw,gl=(d[k] for k in('v','n','uv','t','ji','jw','glass'));bone=ji[:,0]
# crystals that break out of the ground: six-sided, every side painted with one of the biggest triangles of his own glass
import cv2
gi=cv2.imread('g_glow.png')[:,:,::-1].astype(float);tc=gi[np.clip((U[T].mean(1)[:,1]*2048).astype(int),0,2047),np.clip((U[T].mean(1)[:,0]*2048).astype(int),0,2047)]
ua=np.abs((lambda a,b:a[:,0]*b[:,1]-a[:,1]*b[:,0])(U[T][:,1]-U[T][:,0],U[T][:,2]-U[T][:,0]));cand=[np.where(gl&q)[0] for q in((tc[:,0]>tc[:,1]*1.6)&(tc[:,0]>60)&(tc[:,0]<150),(tc[:,1]>tc[:,0]*1.6)&(tc[:,1]>45))];cand=[q[np.argsort(-ua[q])[:10]] for q in cand]
bright=lambda uv:gi[np.clip((uv[:,1]*2048).astype(int),0,2047),np.clip((uv[:,0]*2048).astype(int),0,2047)].sum(1)
sv=[];rng=np.random.default_rng(5)   # everything in the measures of moves.py; BIG makes the finished animal bigger
for i in range(mv.SH):
    h=[1.25,1.05,1.5,1.2,1.6,1.1,1.3][i];r=h*.23;out=mv.SHP[i]-[0,0,2.0];az=np.sort(np.arange(6)*60+rng.uniform(-11,11,6));ring=lambda y,k,tw=0:np.array([[np.sin(np.radians(a+tw))*r*k*(1+.16*np.sin(a*1.7+i)),y+.10*h*np.cos(np.radians(a*1.0+40*i))*(y>h*.3),np.cos(np.radians(a+tw))*r*k*(1+.16*np.cos(a*2.3+i))] for a in az])
    A=ring(-.25*h,.82);B=ring(h*.55,1.06);tp=np.array([rng.uniform(-.3,.3)*r,h,rng.uniform(-.3,.3)*r]);ln=mv.Rz(-np.degrees(np.arctan(out[0]*.22)))@mv.Rx(np.degrees(np.arctan(out[2]*.14)));P_=[];Q_=[];X_=[];N_=[]
    for k in range(6):
        j=(k+1)%6;f=cand[i%2][rng.integers(len(cand[0]))];w=U[T[f]];w=w.mean(0)+(w-w.mean(0))*.82;w=w[np.argsort(-bright(w))]   # the brightest corner goes to the ground
        for tri,u in(((A[k],A[j],B[j]),(w[0],w[0]*.7+w[1]*.3,w[0]*.35+w[1]*.65)),((A[k],B[j],B[k]),(w[0],w[0]*.35+w[1]*.65,w[0]*.35+w[2]*.65)),((B[k],B[j],tp),(w[0]*.35+w[2]*.65,w[0]*.35+w[1]*.65,w[1]*.5+w[2]*.5))):
            t=np.array(tri)@ln.T;n=np.cross(t[1]-t[0],t[2]-t[0]);n/=np.linalg.norm(n);P_+=list(t+mv.SHP[i]);Q_+=list(u);N_+=[n]*3
    sv.append((np.array(P_),np.array(N_),np.array(Q_),np.arange(len(P_)).reshape(-1,3),i))
C=np.array([[1,0,0],[0,0,-1],[0,1,0.]]);BIG=1.15;pos=pos*BIG
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.render.fps=30
arm=bpy.data.armatures.new(NAME+' bones');ao=bpy.data.objects.new(NAME,arm);sc.collection.objects.link(ao);bpy.context.view_layer.objects.active=ao;bpy.ops.object.mode_set(mode='EDIT')
NEXT={'body':'chest','chest':'neck','neck':'head',**{f'tail{i}':f'tail{i+1}' for i in range(1,6)},**{a+L:b_+L for L in mv.LEGS for a,b_ in(('up','lo'),('lo','ft'),('ft','to'))}}
for i,k in enumerate(names):
    e=arm.edit_bones.new(k);h=C@pos[i];e.head=h;e.tail=C@pos[ix[NEXT[k]]] if k in NEXT else h+C@(np.array({'head':(0,0,.9),'jaw':(0,-.15,.8),'hips':(0,0,-.4),'tail6':(0,-.1,-.5)}.get(k,(0,0,.18) if k[:2]=='to' else (0,.4,0))))
    if par[i]>=0: e.parent=arm.edit_bones[names[par[i]]]
bpy.ops.object.mode_set(mode='OBJECT')
def img(k,non=False):
    i=bpy.data.images.load(os.path.abspath(f'g_{k}.png'),check_existing=True);i.name=f'{NAME}_{k}'
    if non: i.colorspace_settings.name='Non-Color'
    i.pack();return i
def material(nm,glass,two=False):
    m=bpy.data.materials.new(nm);m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF'];m.use_backface_culling=not two
    def tex(i): t=nt.nodes.new('ShaderNodeTexImage');t.image=i;return t.outputs
    c=tex(img('color'));nt.links.new(c[0],b.inputs['Base Color']);s=nt.nodes.new('ShaderNodeSeparateColor');nt.links.new(tex(img('orm',True))[0],s.inputs[0]);nt.links.new(s.outputs[1],b.inputs['Roughness']);nt.links.new(s.outputs[2],b.inputs['Metallic'])
    q=nt.nodes.new('ShaderNodeNormalMap');nt.links.new(tex(img('normal',True))[0],q.inputs['Color']);nt.links.new(q.outputs[0],b.inputs['Normal']);nt.links.new(tex(img('glow'))[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=1.
    if glass: nt.links.new(c[1],b.inputs['Alpha']);m.surface_render_method='BLENDED'
    return m
mats=[material('Hide and lava',False),material('Lit glass',False),material('Clear glass',True,True),material('Treasure',False,True)];tg=d['tag']
vv=[V];nn=[N];uu=[U];tt=[T];jj=[ji];ww=[jw];mm=[np.where((tg>0)&(tg<5),2,np.where((tg>=5)&(tg<9),3,gl.astype(int)))];n0=len(V)
for w,n,u,t,i in sv: vv.append(w);nn.append(n);uu.append(u);tt.append(t+n0);n0+=len(w);jj.append(np.tile([ix[f'shard{i+1}'],0,0,0],(len(w),1)));ww.append(np.tile([1.,0,0,0],(len(w),1)));mm.append(np.ones(len(t),int))
V,N,U,T,ji,jw,mat=(np.concatenate(q) for q in(vv,nn,uu,tt,jj,ww,mm));V=V*BIG
me=bpy.data.meshes.new(NAME);z=V@C.T;me.vertices.add(len(z));me.vertices.foreach_set('co',z.astype('f').ravel());me.loops.add(T.size);me.loops.foreach_set('vertex_index',T.astype('i').ravel());me.polygons.add(len(T));me.polygons.foreach_set('loop_start',np.arange(0,T.size,3,'i'));me.update(calc_edges=True);me.polygons.foreach_set('use_smooth',np.ones(len(T),bool))
for m in mats: me.materials.append(m)
me.polygons.foreach_set('material_index',mat.astype('i'));uv=me.uv_layers.new(name='uv');u=U[T.ravel()].copy();u[:,1]=1-u[:,1];uv.data.foreach_set('uv',u.astype('f').ravel());me.normals_split_custom_set_from_vertices((N@C.T).tolist())
o=bpy.data.objects.new(NAME+' body',me);sc.collection.objects.link(o);o.parent=ao;md=o.modifiers.new('bones','ARMATURE');md.object=ao
for b_ in np.unique(ji[jw>0]):
    g=o.vertex_groups.new(name=names[b_]);v,c=np.where((ji==b_)&(jw>0))
    for a,w in zip(v,jw[v,c]): g.add([int(a)],float(w),'REPLACE')
Br=np.array([np.array(arm.bones[k].matrix_local) for k in names]);Bi=np.linalg.inv(Br);C4=np.eye(4);C4[:3,:3]=C
ao.animation_data_create()
for bn in names: ao.pose.bones[bn].rotation_mode='QUATERNION'
for k in [k for k in M.files if not k.endswith('__g')]:
    A=M[k].copy();A[:,:,:,3]*=BIG;F=len(A);S=M[k+'__g'];W=np.tile(np.eye(4),(F,len(names),1,1));W[:,:,:3,:]=A;Bo=Br.copy();Bo[:,:3,3]=0;P=np.einsum('fiab,ibc->fiac',np.einsum('ab,fibc,cd->fiad',C4,W,C4.T),Bo)
    act=bpy.data.actions.new(k);act.use_fake_user=True;slot=act.slots.new(id_type='OBJECT',name=NAME);bag=anim_utils.action_ensure_channelbag_for_slot(act,slot);fr=np.arange(F,dtype=float)
    def curve(path,i,v,g):
        c=bag.fcurves.new(path,index=i,group_name=g);c.keyframe_points.add(F);c.keyframe_points.foreach_set('co',np.c_[fr,v].astype('f').ravel());c.keyframe_points.foreach_set('interpolation',np.ones(F,'i'));c.update()
    for i,bn in enumerate(names):
        p=par[i];rl=Br[i] if p<0 else Bi[p]@Br[i];q=P[:,i] if p<0 else np.linalg.inv(P[:,p])@P[:,i];L=np.linalg.inv(rl)@q
        r=Ro.from_matrix(L[:,:3,:3]).as_quat()[:,[3,0,1,2]]
        for f in range(1,F):
            if r[f]@r[f-1]<0: r[f]*=-1
        for c in range(4): curve(f'pose.bones["{bn}"].rotation_quaternion',c,r[:,c],bn)
        lo=L[:,:3,3]
        if np.abs(lo).max()>2e-4 or bn[:2] in('up',) or bn=='body':
            for c in range(3): curve(f'pose.bones["{bn}"].location',c,lo[:,c],bn)
        if bn in mv.GROW or bn[:5]=='shard':
            for c in range(3): curve(f'pose.bones["{bn}"].scale',c,S[:,i]**(1. if bn[:5]=='shard' or c==1 else .5),bn)
    ao.animation_data.action=act;ao.animation_data.action_slot=slot
ao.animation_data.action=bpy.data.actions['Idle'];ao.animation_data.action_slot=bpy.data.actions['Idle'].slots[0];sc.frame_end=120
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('Glassmaw_meshy_rig.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath='raw.glb',export_format='GLB',export_yup=True,export_animations=True,export_animation_mode='ACTIONS',export_force_sampling=True,export_optimize_animation_size=True,export_skins=True,export_def_bones=False,export_rest_position_armature=True,export_normals=True,export_tangents=False)
print('triangles',len(T),'by material',np.bincount(mat),os.path.getsize('raw.glb')/1e6,'MB')
