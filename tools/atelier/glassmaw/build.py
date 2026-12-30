import bpy,sys,numpy as np
sys.path.insert(0,'.'); import shape
bpy.ops.wm.open_mainfile(filepath='Glassmaw_v2.blend',use_scripts=False)
arm=bpy.data.objects['Glassmaw'];o=bpy.data.objects['Glassmaw • volcanic hide'];me=o.data
print('custom normals',me.has_custom_normals, 'smooth',sum(p.use_smooth for p in me.polygons),len(me.polygons),[a.name for a in me.attributes])
names=[g.name for g in o.vertex_groups];n=len(me.vertices)
P=np.array([v.co[:] for v in me.vertices]);W=np.zeros((n,len(names)))
for v in me.vertices:
    for g in v.groups: W[v.index,g.group]=g.weight
heads={b.name:tuple(b.head_local) for b in arm.data.bones}
isl=shape.islands(n,[e.vertices[:] for e in me.edges])
mat=np.zeros(isl.max()+1,int)
for p in me.polygons: mat[isl[p.vertices[0]]]=p.material_index
Q,H1=shape.reshape(P,W,names,heads,isl,mat)
np.savez('rest.npz',P=P,Q=Q,W=W,isl=isl,mat=mat,names=names)
me.vertices.foreach_set('co',Q.ravel()); 

# paint: neutral rock, purple on the flanks and under the plates, warm near the belly, lighter on top edges
from mathutils import noise,Vector
me.update(); N=np.array([v.normal[:] for v in me.vertices]); rockisl=np.isin(mat[isl],[0])
Bp=shape.body(P); y=P[:,1]; c=shape.smooth(y,shape.C0)+shape.smooth(y,shape.LIFT); hr=(Q[:,2]-c)/(.5*shape.smooth(y,shape.SZ)*np.interp(y,[-2.8,-1.4,-.8,1,2.4,4.2],[.55,.8,1,.95,.6,.3]))
nz=np.array([noise.noise(Vector(q*1.5)+Vector((3,7,1))) for q in Q]); n2=np.array([noise.noise(Vector(q*4.2)) for q in Q])
band=np.exp(-((hr-.05)/.62)**2); pu=np.clip(band*(.36+1.5*nz+.5*n2)+.05,0,1)
gray=np.array([.47,.45,.50]); purple=np.array([.60,.21,.55]); warm=np.array([1.,.44,.28]); top=np.array([.78,.76,.86])
C=gray+(purple-gray)*pu[:,None]; leg=np.array([W[:,j] for j,x in enumerate(names) if x[:4] in('Uppe','Shin','Foot')]).sum(0)
wa=(1-.88*leg)[:,None]*np.clip((-hr-.45)*1.1,0,.75)[:,None]; C=C+(warm-C)*wa
up=np.clip(N[:,2]*.9-.25,0,1)[:,None]*np.clip(hr[:,None]+.2,0,1); C=C+(top-C)*up*.55; C[~rockisl]=1
ca=me.color_attributes.new('Tint','FLOAT_COLOR','POINT'); ca.data.foreach_set('color',np.c_[C,np.ones(n)].ravel()); me.color_attributes.active_color=ca; me.color_attributes.render_color_index=0
for nm in('Obsidian','Caldera'):
    im=bpy.data.images[nm+'.png']; new=bpy.data.images.load(f'{nm}2.png'); new.colorspace_settings.name=im.colorspace_settings.name
    for m in me.materials:
        for nd in m.node_tree.nodes:
            if nd.type=='TEX_IMAGE' and nd.image==im: nd.image=new
for m in me.materials:
    for nd in m.node_tree.nodes:
        if nd.type=='BSDF_PRINCIPLED':
            if m.name.startswith('Basalt'): nd.inputs['Emission Strength'].default_value=1.35; nd.inputs['Roughness'].default_value=.58
            if m.name=='Firelight': nd.inputs['Emission Strength'].default_value=1.7
bpy.context.view_layer.objects.active=arm; arm.select_set(True); bpy.ops.object.mode_set(mode='EDIT')
for b in arm.data.edit_bones: h=H1[b.name]; b.head=h; b.tail=h+np.array([0,.12,0]); b.roll=0
bpy.ops.object.mode_set(mode='OBJECT'); me.update()
print('size',Q.min(0),Q.max(0))

import moves
from mathutils import Matrix
from bpy_extras import anim_utils
A=moves.everything({k:np.array(v) for k,v in H1.items()})
moves.floor(A,Q,W,names)
# how deep does anything go into the ground
big=np.where((np.array([names[j].startswith(('Erupt','Splinter')) for j in W.argmax(1)])==0))[0][::2]
for nm,fr in A.items():
    lo=[]
    for p in fr[::3]:
        w=moves.fk(moves.H1,p); z=np.zeros(len(big))
        for j,b in enumerate(names):
            t,M=w[b]; z+=W[big,j]*((Q[big]-moves.H1[b])@M.T+t)[:,2]
        z/=W[big].sum(1); k=z.argmin(); lo.append((round(float(z[k]),2),names[W[big[k]].argmax()]))
    print('ground',nm,min(lo),'end',lo[-1])

arm.animation_data_clear()
for a in list(bpy.data.actions): bpy.data.actions.remove(a)
arm.animation_data_create()
for nm,fr in A.items():
    act=bpy.data.actions.new(nm); act.use_fake_user=True; slot=act.slots.new('OBJECT','Glassmaw'); cb=anim_utils.action_ensure_channelbag_for_slot(act,slot); m=len(fr); T_=np.arange(1,m+1)
    for b in arm.pose.bones:
        b.rotation_mode='QUATERNION'; L=np.array([f[b.name][0] for f in fr]); S=np.array([f[b.name][2] for f in fr]); R=[Matrix(f[b.name][1]).to_quaternion() for f in fr]
        for k in range(1,m):
            if R[k].dot(R[k-1])<0: R[k].negate()
        for path,V in(('location',L),('rotation_quaternion',np.array([q[:] for q in R])),('scale',S)):
            if np.ptp(V,0).max()<1e-6 and (path!='scale' or abs(V-1).max()<1e-6) and abs(V[0]-({'location':0,'scale':1}.get(path,np.array([1,0,0,0])))).max()<1e-6 and b.name!='Root': continue
            for c_ in range(V.shape[1]):
                fc=cb.fcurves.new(f'pose.bones["{b.name}"].{path}',index=c_); fc.keyframe_points.add(m); fc.keyframe_points.foreach_set('co',np.c_[T_,V[:,c_]].ravel()); fc.keyframe_points.foreach_set('interpolation',[1]*m); fc.update()
arm.animation_data.action=bpy.data.actions['Idle']; arm.animation_data.action_slot=bpy.data.actions['Idle'].slots[0]
for im in list(bpy.data.images):
    if im.users==0: bpy.data.images.remove(im)
    elif im.name.endswith('2.png'): im.pack()
bpy.ops.wm.save_as_mainfile(filepath='Glassmaw_v3.blend')
bpy.ops.export_scene.gltf(filepath='Glassmaw_v3.glb',export_animations=True,export_animation_mode='ACTIONS',export_vertex_color='ACTIVE',export_image_format='AUTO',export_force_sampling=True,export_optimize_animation_size=True)
