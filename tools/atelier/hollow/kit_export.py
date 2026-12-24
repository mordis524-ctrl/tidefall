"""python3 kit_export.py <module> <scale> <out.glb> [webp quality] : one node per piece (named like its bone), all on one painted picture."""
import sys,importlib,pickle,bpy,numpy as np
C=importlib.import_module(sys.argv[1]).C; K=float(sys.argv[2]); OUT='/home/claude/work/job13/out/'+C.name
bpy.ops.wm.read_factory_settings(use_empty=True); O=pickle.load(open(OUT+'.pkl','rb')); at={n:np.array(v) for n,_,v in C.B}
img=bpy.data.images.load(OUT+'_atlas.png'); m=bpy.data.materials.new('paint'); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; t=m.node_tree.nodes.new('ShaderNodeTexImage'); t.image=img; m.node_tree.links.new(t.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.9
by={}
for e in O: by.setdefault(max(e['W'],key=lambda k:e['W'][k].mean()),[]).append(e)
for n,L in by.items():
    V=[];N=[];F=[];U=[];o=0
    for e in L: V.append((e['V']-at[n])*K); N.append(e['N']); F.append(np.asarray(e['F'])+o); U.append(e['uv']); o+=len(e['V'])
    V=np.vstack(V); N=np.vstack(N); F=np.vstack(F); U=np.vstack(U); me=bpy.data.meshes.new(n); me.from_pydata(V.tolist(),[],F.tolist()); uv=me.uv_layers.new(name='UV'); li=np.empty(len(me.loops),int); me.loops.foreach_get('vertex_index',li); q=U[li].copy(); q[:,1]=1-q[:,1]; uv.data.foreach_set('uv',q.astype('f').ravel())
    me.normals_split_custom_set_from_vertices(np.nan_to_num(N).tolist()); me.materials.append(m); ob=bpy.data.objects.new(n,me); bpy.context.scene.collection.objects.link(ob); print(n,len(F),V.min(0).round(2),V.max(0).round(2))
bpy.ops.export_scene.gltf(filepath=sys.argv[3],export_format='GLB',export_image_format='WEBP',export_image_quality=int(sys.argv[4]) if len(sys.argv)>4 else 82,export_yup=True,export_animations=False)
import os; print('KB',os.path.getsize(sys.argv[3])//1024)
