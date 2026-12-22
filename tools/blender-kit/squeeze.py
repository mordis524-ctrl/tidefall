# squeeze: animation turns and normals stored as small whole numbers, constant tracks dropped
import json,struct,os,sys,numpy as np
out=sys.argv[1]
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
        if 'TEXCOORD_0' in at: n['TEXCOORD_0']=put(np.round(np.clip(rd(at['TEXCOORD_0']),0,1)*65535).astype('<u2'),'VEC2',5123,True,target=34962)
        if 'COLOR_0' in at:
            co=rd(at['COLOR_0']).astype('f8');co=co if j['accessors'][at['COLOR_0']]['componentType']==5126 else co/(65535 if j['accessors'][at['COLOR_0']]['componentType']==5123 else 255);n['COLOR_0']=put(np.round(np.clip(co,0,1)*255).astype('u1'),'VEC4',5121,True,target=34962)
        if j['materials'][p['material']]['name']=='GlowRays':
            import pickle;e=pickle.load(open('chest.pkl','rb'))['rays'];from scipy.spatial import cKDTree;V=e['inst'][0]['V']-np.array((0,0,.55));pv=rd(at['POSITION']);k=cKDTree(np.stack([V[:,0],V[:,2],-V[:,1]],1)).query(pv)[1];co=np.ones((len(pv),4));co[:,3]=e['alpha'][k];n['COLOR_0']=put(np.round(co*255).astype('u1'),'VEC4',5121,True,target=34962)
        elif 'COLOR_0' in n: del n['COLOR_0']
        if 'JOINTS_0' not in at:
            p['attributes']=n;p['indices']=put(rd(p['indices']).astype('<u2'),'SCALAR',5123,target=34963);continue
        n['JOINTS_0']=put(rd(at['JOINTS_0']).astype('u1'),'VEC4',5121,target=34962)
        w=np.round(rd(at['WEIGHTS_0']).astype('f8')*(1 if j['accessors'][at['WEIGHTS_0']]['componentType']==5126 else 1/255)*255).astype(int);w[np.arange(len(w)),w.argmax(1)]+=255-w.sum(1);n['WEIGHTS_0']=put(w.astype('u1'),'VEC4',5121,True,target=34962)
        p['attributes']=n;p['indices']=put(rd(p['indices']).astype('<u2'),'SCALAR',5123,target=34963)
for s in j.get('skins',[]): s['inverseBindMatrices']=put(rd(s['inverseBindMatrices']).copy(),'MAT4',5126)
tc={}
for a in j.get('animations',[]):
    ch=[];sm=[]
    for c in a['channels']:
        s=a['samplers'][c['sampler']];v=rd(s['output']);nd=j['nodes'][c['target']['node']];pth=c['target']['path']
        if (pth=='scale' or pth=='translation') and ( nd.get('name') not in('body',)+tuple(sys.argv[2:])): continue
        t=rd(s['input']);k=t.tobytes()
        if k not in tc: tc[k]=put(t.copy(),'SCALAR',5126,mm=True)
        o=put(np.round(np.clip(v,-1,1)*32767).astype('<i2'),'VEC4',5122,True) if pth=='rotation' else put(v.copy(),'VEC3',5126)
        sm.append(dict(input=tc[k],output=o,interpolation='LINEAR'));ch.append(dict(sampler=len(sm)-1,target=c['target']))
    a['channels']=ch;a['samplers']=sm
for i in j['images']:
    v=j['bufferViews'][i['bufferView']];raw=np.frombuffer(bn,'u1',v['byteLength'],v.get('byteOffset',0));
    while len(nb)%4: nb.append(0)
    bvs.append(dict(buffer=0,byteOffset=len(nb),byteLength=len(raw)));nb.extend(raw.tobytes());i['bufferView']=len(bvs)-1;print('texture KB',len(raw)//1024)
for m in j['materials']:
    if m['name']=='GlowRays': m['alphaMode']='BLEND';m['doubleSided']=True
while len(nb)%4: nb.append(0)
j['bufferViews']=bvs;j['accessors']=acc;j['buffers']=[dict(byteLength=len(nb))]
js=json.dumps(j,separators=(',',':')).encode();js+=b' '*(-len(js)%4)
open(out,'wb').write(struct.pack('<4sII',b'glTF',2,20+len(js)+8+len(nb))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(nb),b'BIN\0')+bytes(nb))
print('GLB KB',os.path.getsize(out)//1024,[ (a['name'],len(a['channels'])) for a in j.get('animations',[])],'mats',[m['name'] for m in j['materials']],'ext',j.get('extensionsUsed'))
