from rig import *
import json,struct,os
reset();ob,inst=mesh();ar,acts=rig(ob,inst);bpy.context.scene.frame_set(0)
img=bpy.data.images['atlas.png'];Q=int(sys.argv[1]) if len(sys.argv)>1 else 82;out=sys.argv[2] if len(sys.argv)>2 else W_+'lighthouse_crab.glb'
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_image_format='WEBP',export_image_quality=Q,export_animation_mode='ACTIONS',export_optimize_animation_size=True,export_optimize_animation_keep_anim_armature=False,export_force_sampling=True,export_yup=True,export_apply=False,export_skins=True,export_influence_nb=4,export_tangents=False)
# squeeze: animation turns and normals stored as small whole numbers, constant tracks dropped
b=open(out,'rb').read();l=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+l]);bn=b[28+l:]
CT={5120:('i1',1),5121:('u1',1),5122:('<i2',2),5123:('<u2',2),5125:('<u4',4),5126:('<f4',4)};NC=dict(SCALAR=1,VEC2=2,VEC3=3,VEC4=4,MAT4=16)
def rd(i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];t=CT[a['componentType']];n=NC[a['type']];return np.frombuffer(bn,t[0],a['count']*n,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,n)
nb=bytearray();bvs=[];acc=[];mp={}
def put(arr,ty,ct,norm=False,mm=False,target=None):
    while len(nb)%4: nb.append(0)
    raw=arr.tobytes();bv=dict(buffer=0,byteOffset=len(nb),byteLength=len(raw))
    if target: bv['target']=target
    if target==34962 and arr.dtype.itemsize*arr.shape[1]%4: raise SystemExit('stride')
    nb.extend(raw);bvs.append(bv);a=dict(bufferView=len(bvs)-1,componentType=ct,count=len(arr),type=ty)
    if norm: a['normalized']=True
    if mm: a['min']=[float(x) for x in arr.min(0)];a['max']=[float(x) for x in arr.max(0)]
    acc.append(a);return len(acc)-1
def pad(a): return np.hstack([a,np.zeros((len(a),4-a.shape[1]),a.dtype)])
def putstr(a,ty,ct,norm):   # padded vertex data with a stride
    i=put(pad(a),ty,ct,norm,target=34962);bvs[acc[i]['bufferView']]['byteStride']=4*a.dtype.itemsize;return i
for m in j['meshes']:
    for p in m['primitives']:
        at=p['attributes'];n={}
        n['POSITION']=put(rd(at['POSITION']).copy(),'VEC3',5126,mm=True,target=34962)
        n['NORMAL']=putstr(np.round(rd(at['NORMAL'])*127).astype('i1'),'VEC3',5120,True)
        if 'TEXCOORD_0' in at and p['material']==0: n['TEXCOORD_0']=put(np.round(np.clip(rd(at['TEXCOORD_0']),0,1)*65535).astype('<u2'),'VEC2',5123,True,target=34962)
        n['JOINTS_0']=put(rd(at['JOINTS_0']).astype('u1'),'VEC4',5121,target=34962)
        w=np.round(rd(at['WEIGHTS_0']).astype('f8')*(1 if j['accessors'][at['WEIGHTS_0']]['componentType']==5126 else 1/255)*255).astype(int);w[np.arange(len(w)),w.argmax(1)]+=255-w.sum(1);n['WEIGHTS_0']=put(w.astype('u1'),'VEC4',5121,True,target=34962)
        p['attributes']=n;p['indices']=put(rd(p['indices']).astype('<u2'),'SCALAR',5123,target=34963)
for s in j['skins']: s['inverseBindMatrices']=put(rd(s['inverseBindMatrices']).copy(),'MAT4',5126)
tc={}
for a in j['animations']:
    ch=[];sm=[]
    for c in a['channels']:
        s=a['samplers'][c['sampler']];v=rd(s['output']);nd=j['nodes'][c['target']['node']];pth=c['target']['path']
        if pth=='scale' or (pth=='translation' and nd.get('name')!='body'): continue
        t=rd(s['input']);k=t.tobytes()
        if k not in tc: tc[k]=put(t.copy(),'SCALAR',5126,mm=True)
        o=put(np.round(np.clip(v,-1,1)*32767).astype('<i2'),'VEC4',5122,True) if pth=='rotation' else put(v.copy(),'VEC3',5126)
        sm.append(dict(input=tc[k],output=o,interpolation='LINEAR'));ch.append(dict(sampler=len(sm)-1,target=c['target']))
    a['channels']=ch;a['samplers']=sm
for i in j['images']:
    v=j['bufferViews'][i['bufferView']];raw=np.frombuffer(bn,'u1',v['byteLength'],v.get('byteOffset',0));
    while len(nb)%4: nb.append(0)
    bvs.append(dict(buffer=0,byteOffset=len(nb),byteLength=len(raw)));nb.extend(raw.tobytes());i['bufferView']=len(bvs)-1;print('texture KB',len(raw)//1024)
while len(nb)%4: nb.append(0)
j['bufferViews']=bvs;j['accessors']=acc;j['buffers']=[dict(byteLength=len(nb))]
js=json.dumps(j,separators=(',',':')).encode();js+=b' '*(-len(js)%4)
open(out,'wb').write(struct.pack('<4sII',b'glTF',2,20+len(js)+8+len(nb))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(nb),b'BIN\0')+bytes(nb))
print('GLB KB',os.path.getsize(out)//1024,[ (a['name'],len(a['channels'])) for a in j['animations']],'mats',[m['name'] for m in j['materials']],'joints',len(j['skins'][0]['joints']),'ext',j.get('extensionsUsed'))
