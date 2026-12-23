# step 1: opens the Meshy body (path below) and writes its corners, colors and skin weights to shep.npz
import bpy,numpy as np
from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath='/home/claude/work/shepherd/rigged.glb')
o=[o for o in bpy.data.objects if o.type=='MESH' and len(o.data.polygons)>1000][0];me=o.data;V=np.array([o.matrix_world@v.co for v in me.vertices]);F=np.array([p.vertices[:] for p in me.polygons]);uv=np.empty(len(me.loops)*2);me.uv_layers[0].data.foreach_get('uv',uv);uv=uv.reshape(-1,3,2)
im=bpy.data.images[0];W,H=im.size;px=np.empty(W*H*4,np.float32);im.pixels.foreach_get(px);px=px.reshape(H,W,4)[...,:3];print('colorspace',im.colorspace_settings.name)
names=[g.name for g in o.vertex_groups];WT=np.zeros((len(V),len(names)),np.float32)
for v in me.vertices:
    for g in v.groups: WT[v.index,g.group]=g.weight
Vr,iv=np.unique(np.round(V,5),axis=0,return_inverse=True);iv=iv.ravel();Fw=iv[F];W2=np.zeros((len(Vr),len(names)),np.float32);W2[iv]=WT
c=uv.mean(1);col=px[(np.clip(c[:,1],0,.9999)*H).astype(int),(np.clip(c[:,0],0,.9999)*W).astype(int)]
n,l=connected_components(coo_matrix((np.ones(len(Fw)*2),(np.r_[Fw[:,0],Fw[:,1]],np.r_[Fw[:,1],Fw[:,2]])),shape=(len(Vr),)*2),directed=False);fl=l[Fw[:,0]];cnt=np.bincount(fl);print('verts',len(Vr),'components',n)
for i in np.argsort(-cnt)[:40]:
    m=fl==i;q=Vr[Fw[m]].reshape(-1,3);print(cnt[i],q.min(0).round(2),q.max(0).round(2),(col[m].mean(0)*255).astype(int))
np.savez('shep.npz',V=Vr,F=Fw,uv=uv,W=W2,names=names,px=(px*255).astype(np.uint8))
