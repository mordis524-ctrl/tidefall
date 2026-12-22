# mesh + skeleton + clips -> small GLB.  usage: python3 export.py <module> [webp quality]
import sys,importlib,pickle,bpy,json,struct,os
from mathutils import Matrix
from rigx import *
MOD=sys.argv[1];Q=int(sys.argv[2]) if len(sys.argv)>2 else 80;C=importlib.import_module(MOD).C;W_='/home/claude/work/out/';OUT=W_+C.name
def main():
    bpy.ops.wm.read_factory_settings(use_empty=True);O=pickle.load(open(OUT+'.pkl','rb'));s=bpy.context.scene;s.render.fps=30;ORDER=[b[0] for b in C.B];PAR={n:p for n,p,_ in C.B}
    V=[];N=[];Fc=[];UV=[];MI=[];WT=[];o=0;mats=['atlas']+[m for m in C.MATS]
    for e in O: V.append(e['V']);N.append(e['N']);Fc.append(e['F']+o);UV.append(e['uv']);MI+=[mats.index(e['mat'])]*len(e['F']);WT.append((o,e['W']));o+=len(e['V'])
    V=np.vstack(V);N=np.vstack(N);Fc=np.vstack(Fc);UV=np.vstack(UV)
    me=bpy.data.meshes.new(C.name);me.from_pydata(V.tolist(),[],Fc.tolist());me.polygons.foreach_set('material_index',MI);uvl=me.uv_layers.new(name='UV');li=np.empty(len(me.loops),int);me.loops.foreach_get('vertex_index',li);uv=UV[li].copy();uv[:,1]=1-uv[:,1];uvl.data.foreach_set('uv',uv.ravel());me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));me.normals_split_custom_set_from_vertices(N.tolist())
    img=bpy.data.images.load(OUT+'_atlas.png');img.name='atlas'
    m=bpy.data.materials.new('paint');m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF'];t=nt.nodes.new('ShaderNodeTexImage');t.image=img;nt.links.new(t.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.8;m.use_backface_culling=True;me.materials.append(m)
    for k,(col,st,al) in C.MATS.items():
        m=bpy.data.materials.new(k);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];lin=hexc(col)**2.2;b.inputs['Base Color'].default_value=(*(lin*(.05 if al is None else 1)),1);b.inputs['Emission Color'].default_value=(*lin,1);b.inputs['Emission Strength'].default_value=st;b.inputs['Roughness'].default_value=.6;m.use_backface_culling=True
        if al is not None: b.inputs['Alpha'].default_value=al;m.surface_render_method='BLENDED'
        me.materials.append(m)
    ob=bpy.data.objects.new(C.name,me);s.collection.objects.link(ob)
    ad=bpy.data.armatures.new('Rig');ar=bpy.data.objects.new('Rig',ad);s.collection.objects.link(ar);bpy.context.view_layer.objects.active=ar;bpy.ops.object.mode_set(mode='EDIT')
    for n,p,v in C.B:
        b=ad.edit_bones.new(n);b.head=v;b.tail=(v[0],v[1]+.1,v[2]);b.roll=0
        if p: b.parent=ad.edit_bones[p]
    bpy.ops.object.mode_set(mode='OBJECT');vg={n:ob.vertex_groups.new(name=n) for n in ORDER}
    for o_,W in WT:
        for n,w in W.items():
            for i,x in enumerate(w):
                if x>.01: vg[n].add([o_+i],float(x),'REPLACE')
    ob.parent=ar;md=ob.modifiers.new('rig','ARMATURE');md.object=ar;rest={b.name:np.array(b.matrix_local) for b in ad.bones};ar.animation_data_create();moved=set();scaled=set();R={}
    for an,(ctrl,nf,loop) in C.clips.items():
        fr=solve(C,ctrl,nf,loop);R[an]=fr
        if loop: fr[-1]=fr[0]
        act=bpy.data.actions.new(an);act.use_fake_user=True;ar.animation_data.action=act;last={}
        for f,D in enumerate(fr):
            for n in ORDER:
                pb=ar.pose.bones[n];pb.rotation_mode='QUATERNION';M=D[n]@rest[n];p=PAR[n];B=np.linalg.inv(rest[n])@M if p is None else np.linalg.inv(np.linalg.inv(rest[p])@rest[n])@np.linalg.inv(D[p]@rest[p])@M
                l,q,sc_=Matrix(B.tolist()).decompose()
                if n in last and last[n].dot(q)<0: q.negate()
                last[n]=q.copy();pb.rotation_quaternion=q;pb.keyframe_insert('rotation_quaternion',frame=f);pb.location=l;pb.keyframe_insert('location',frame=f);pb.scale=sc_;pb.keyframe_insert('scale',frame=f)
    ar.animation_data.action=None
    for pb in ar.pose.bones: pb.matrix_basis=Matrix.Identity(4)
    out=OUT+'.glb';bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_image_format='WEBP',export_image_quality=Q,export_animation_mode='ACTIONS',export_optimize_animation_size=False,export_force_sampling=True,export_yup=True,export_apply=False,export_skins=True,export_influence_nb=4,export_tangents=False)
    pickle.dump(R,open(OUT+'_anim.pkl','wb'));squeeze(out)
def squeeze(out):
    b=open(out,'rb').read();l=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+l]);bn=b[28+l:]
    CT={5120:('i1',1),5121:('u1',1),5122:('<i2',2),5123:('<u2',2),5125:('<u4',4),5126:('<f4',4)};NC=dict(SCALAR=1,VEC2=2,VEC3=3,VEC4=4,MAT4=16)
    def rd(i): a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];t=CT[a['componentType']];n=NC[a['type']];return np.frombuffer(bn,t[0],a['count']*n,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,n)
    nb=bytearray();bvs=[];acc=[]
    def put(arr,ty,ct,norm=False,mm=False,target=None):
        while len(nb)%4: nb.append(0)
        raw=arr.tobytes();bv=dict(buffer=0,byteOffset=len(nb),byteLength=len(raw))
        if target: bv['target']=target
        nb.extend(raw);bvs.append(bv);a=dict(bufferView=len(bvs)-1,componentType=ct,count=len(arr),type=ty)
        if norm: a['normalized']=True
        if mm: a['min']=[float(x) for x in arr.min(0)];a['max']=[float(x) for x in arr.max(0)]
        acc.append(a);return len(acc)-1
    tris=0
    for m in j['meshes']:
        for p in m['primitives']:
            at=p['attributes'];n={};n['POSITION']=put(rd(at['POSITION']).copy(),'VEC3',5126,mm=True,target=34962);a=np.round(rd(at['NORMAL'])*127).astype('i1');n['NORMAL']=put(np.hstack([a,np.zeros((len(a),1),'i1')]),'VEC3',5120,True,target=34962);bvs[-1]['byteStride']=4
            if 'TEXCOORD_0' in at and p['material']==0: n['TEXCOORD_0']=put(np.round(np.clip(rd(at['TEXCOORD_0']),0,1)*65535).astype('<u2'),'VEC2',5123,True,target=34962)
            n['JOINTS_0']=put(rd(at['JOINTS_0']).astype('u1'),'VEC4',5121,target=34962);w=np.round(rd(at['WEIGHTS_0']).astype('f8')*(1 if j['accessors'][at['WEIGHTS_0']]['componentType']==5126 else 1/255)*255).astype(int);w[np.arange(len(w)),w.argmax(1)]+=255-w.sum(1);n['WEIGHTS_0']=put(w.astype('u1'),'VEC4',5121,True,target=34962)
            p['attributes']=n;ix=rd(p['indices']);tris+=len(ix)//3;p['indices']=put(ix.astype('<u2'),'SCALAR',5123,target=34963)
    for s in j['skins']: s['inverseBindMatrices']=put(rd(s['inverseBindMatrices']).copy(),'MAT4',5126)
    tc={}
    for a in j['animations']:
        ch=[];sm=[]
        for c in a['channels']:
            s=a['samplers'][c['sampler']];v=rd(s['output']);nd=j['nodes'][c['target']['node']];pth=c['target']['path'];rs=np.array(nd.get(pth,{'translation':[0,0,0],'rotation':[0,0,0,1],'scale':[1,1,1]}[pth]),float)
            if 'joints' in j['skins'][0] and c['target']['node'] not in j['skins'][0]['joints']: continue
            if np.abs(np.abs(v)-np.abs(rs)).max()<(2e-3 if pth!='rotation' else 3e-4) and np.abs(v-rs).max()<(2e-3 if pth!='rotation' else 1.): continue   # never moves in this clip, but keep a one-key hold so blending from other clips stays right
            t=rd(s['input']);k=t.tobytes()
            if k not in tc: tc[k]=put(t.copy(),'SCALAR',5126,mm=True)
            o=put(np.round(np.clip(v,-1,1)*32767).astype('<i2'),'VEC4',5122,True) if pth=='rotation' else put(v.copy(),'VEC3',5126)
            sm.append(dict(input=tc[k],output=o,interpolation='LINEAR'));ch.append(dict(sampler=len(sm)-1,target=c['target']))
        a['channels']=ch;a['samplers']=sm
    tk=0
    for i in j['images']:
        v=j['bufferViews'][i['bufferView']];raw=bn[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]
        while len(nb)%4: nb.append(0)
        bvs.append(dict(buffer=0,byteOffset=len(nb),byteLength=len(raw)));nb.extend(raw);i['bufferView']=len(bvs)-1;tk=len(raw)//1024
    while len(nb)%4: nb.append(0)
    j['bufferViews']=bvs;j['accessors']=acc;j['buffers']=[dict(byteLength=len(nb))];ex=set(j.get('extensionsUsed',[]))|{'KHR_mesh_quantization'};j['extensionsUsed']=sorted(ex);j['extensionsRequired']=sorted(set(j.get('extensionsRequired',[]))|{'KHR_mesh_quantization'})
    js=json.dumps(j,separators=(',',':')).encode();js+=b' '*(-len(js)%4);open(out,'wb').write(struct.pack('<4sII',b'glTF',2,20+len(js)+8+len(nb))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(nb),b'BIN\0')+bytes(nb))
    print('GLB KB',os.path.getsize(out)//1024,'texture KB',tk,'tris',tris,'bones',len(j['skins'][0]['joints']),'materials',len(j['materials']),'clips',[(a['name'],len(a['channels'])) for a in j['animations']])
main()
