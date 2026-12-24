# bones, clips and pictures into assets/models/seraph/.   python3 ship.py [1 = the pictures, too]
import bpy,sys,os,pickle,json,cv2,time,numpy as np
import clips,bk,bones as B
import scene as S
WK=os.environ.get('WK','/tmp/sw/');OUT=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../assets/models/seraph'))+'/';os.makedirs(OUT,exist_ok=True)
FLIP=np.array([-1.,1,1])
def gather():
    D=pickle.load(open(WK+'low.pkl','rb'));V=[];N=[];Fc=[];U=[];M=[];W={};o=0;order=['body','wing']
    for name,q in D.items():
        w=B.hold(name,q['V'])
        for side in('R','L'):
            v=q['V'] if side=='R' else q['V']*FLIP;n=q['N'] if side=='R' else q['N']*FLIP;f=q['F'] if side=='R' else q['F'][:,::-1]
            V.append(B.to_b(v));N.append(np.stack([n[:,0],-n[:,2],n[:,1]],1));Fc.append(f+o);U.append(q['uv']);M.append(np.full(len(f),order.index(q['mat'])))
            for b,x in w.items(): W.setdefault(b if b in B.ONCE else b+side,[]).append((o,np.asarray(x,float)))
            o+=len(v)
    V,N,Fc,U,M=np.vstack(V),np.vstack(N),np.vstack(Fc),np.vstack(U),np.concatenate(M);m=np.abs(V[:,0])<1e-6;N[m,0]=0;N/=np.linalg.norm(N,axis=1)[:,None]+1e-9;return V,N,Fc,U,M,W
if __name__=='__main__':
    t=time.time();bpy.ops.wm.read_factory_settings(use_empty=True);V,N,Fc,U,M,W=gather();me=bpy.data.meshes.new('seraph');me.from_pydata(V.tolist(),[],Fc.tolist())
    for k in('body','wing'): m=bpy.data.materials.new(k);m.use_nodes=True;me.materials.append(m)
    me.polygons.foreach_set('material_index',M.astype(np.int32));me.polygons.foreach_set('use_smooth',np.ones(len(Fc),bool));uv=me.uv_layers.new(name='UVMap');li=np.empty(len(me.loops),np.int32);me.loops.foreach_get('vertex_index',li);u=U[li].copy();u[:,1]=1-u[:,1];uv.data.foreach_set('uv',u.astype(np.float32).ravel())
    me.normals_split_custom_set_from_vertices(N.tolist());me.update();ob=bpy.data.objects.new('seraph',me);bpy.context.scene.collection.objects.link(ob)
    R={k:bk.solve(c) for k,c in bk.CLIPS.items()};print('clips solved',round(time.time()-t,1),flush=True);S.rig(ob,W,bk.BONES,R);bpy.context.scene.frame_set(0);o=OUT+'seraph.glb'
    bpy.ops.export_scene.gltf(filepath=o,export_format='GLB',export_image_format='NONE',export_animation_mode='ACTIONS',export_optimize_animation_size=True,export_optimize_animation_keep_anim_armature=False,export_force_sampling=True,export_yup=True,export_apply=False,export_skins=True,export_animations=True,export_influence_nb=4,export_tangents=False)
    S.squeeze(o,bk.CLIPS);y=lambda v:[round(float(v[0]),4),round(float(v[2]),4),round(float(-v[1]),4)]
    json.dump(dict(height=4.3,points={n:y(v) for n,_,v in bk.BONES},blade={k:y(np.array(dict((n,v) for n,_,v in bk.BONES)['sword'+k])+np.array(bk.HELD['sword'+k][0])*2.62) for k in 'RL'},clips={k:{'seconds':round(c['n']/30,2),'loop':c['loop'],**({'hit':round(c['hit']/30,3)} if c['hit'] else {}),'note':c['note']} for k,c in bk.CLIPS.items()}),open(OUT+'seraph.json','w'),indent=1)
    if len(sys.argv)>1:
        for p in('body','wing'):
            for n,q in(('paint',88),('normal',86)): cv2.imwrite(OUT+f'{p}_{n}.webp',cv2.imread(WK+f'{p}_{n}.png'),[cv2.IMWRITE_WEBP_QUALITY,q])
    print({f:os.path.getsize(OUT+f)//1024 for f in os.listdir(OUT)},round(time.time()-t,1))
