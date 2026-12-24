# puts the bones, clips and the painted body into assets/models/blender/longarm/.  python3 ship.py [pictures too: 1]
import bpy,sys,os,pickle,json,cv2,numpy as np
from forge import WK,log
import scene as S,bk,long_arm as LA,clips
OUT=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../assets/models/blender/longarm/'))+'/';os.makedirs(OUT,exist_ok=True)
NAME={'atlas':'iron'}
def load(D):
    order=['atlas','heart','link','hook','small'];M=[];
    for k in order: m=bpy.data.materials.new(NAME.get(k,k));m.use_nodes=True;M.append(m)
    V=[];N=[];Fc=[];UV=[];MI=[];W={};o=0
    for n,e in D['parts'].items():
        for i in e['inst']:
            V.append(i['V']);N.append(i['N']);Fc.append(np.asarray(i['F']).astype(int)+o);UV.append(e['uv']);MI.append(np.full(len(i['F']),order.index(e['mat'])))
            for b,w in i['W'].items(): W.setdefault(b,[]).append((o,w))
            o+=len(i['V'])
    V,N,Fc,UV,MI=np.vstack(V),np.nan_to_num(np.vstack(N)),np.vstack(Fc),np.vstack(UV),np.concatenate(MI);me=bpy.data.meshes.new('longarm');me.from_pydata(V.tolist(),[],Fc.tolist())
    for m in M: me.materials.append(m)
    me.polygons.foreach_set('material_index',MI.astype(np.int32));me.polygons.foreach_set('use_smooth',np.ones(len(Fc),bool));uv=me.uv_layers.new(name='UVMap');li=np.empty(len(me.loops),np.int32);me.loops.foreach_get('vertex_index',li);u=UV[li].copy();u[:,1]=1-u[:,1];uv.data.foreach_set('uv',u.astype(np.float32).ravel())
    me.normals_split_custom_set_from_vertices(N.tolist());me.update();ob=bpy.data.objects.new('longarm',me);bpy.context.scene.collection.objects.link(ob);return ob,W
if __name__=='__main__':
    bpy.ops.wm.read_factory_settings(use_empty=True);D=pickle.load(open(WK+'long_arm.pkl','rb'));ob,W=load(D);R={k:bk.solve(c) for k,c in bk.CLIPS.items()};log('clips solved')
    S.rig(ob,W,bk.BONES,R);bpy.context.scene.frame_set(0);o=OUT+'long_arm.glb'
    bpy.ops.export_scene.gltf(filepath=o,export_format='GLB',export_image_format='NONE',export_animation_mode='ACTIONS',export_optimize_animation_size=True,export_optimize_animation_keep_anim_armature=False,export_force_sampling=True,export_yup=True,export_apply=False,export_skins=True,export_animations=True,export_influence_nb=4,export_tangents=False)
    S.squeeze(o,bk.CLIPS);y=lambda v:[round(float(v[0]),4),round(float(v[2]),4),round(float(-v[1]),4)]
    json.dump(dict(height=4.6,points={n:y(v) for n,_,v in bk.BONES},clips={k:{'seconds':round(c['n']/30,2),'loop':c['loop'],**({'hit':round(c['hit']/30,2)} if c['hit'] else {}),'note':c['note']} for k,c in bk.CLIPS.items()}),open(OUT+'long_arm.json','w'),indent=1)
    if len(sys.argv)>1:
        for n,s,q in(('color',2048,86),('normal',2048,88),('metal',1024,88)):
            im=cv2.imread(WK+n+'.png');im=cv2.resize(im,(s,s),interpolation=cv2.INTER_AREA) if im.shape[0]!=s else im;cv2.imwrite(OUT+n+'.webp',im,[cv2.IMWRITE_WEBP_QUALITY,q])
    log({f:os.path.getsize(OUT+f)//1024 for f in os.listdir(OUT)})
