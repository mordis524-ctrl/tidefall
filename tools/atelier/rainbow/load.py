import json,struct,io,sys,numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
for n in ['razzmatazz','unwrapped']:
    f=open(f'/home/claude/src/{n}_body.glb','rb');f.read(12);l,_=struct.unpack('<II',f.read(8));j=json.loads(f.read(l));l,_=struct.unpack('<II',f.read(8));B=f.read(l)
    def acc(i):
        a=j['accessors'][i];b=j['bufferViews'][a['bufferView']];c={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']];ty={5126:'f4',5125:'u4',5123:'u2'}[a['componentType']]
        return np.frombuffer(B,ty,a['count']*c,b.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,c)
    p=j['meshes'][0]['primitives'][0];A=p['attributes'];v,nn,uv=acc(A['POSITION']),acc(A['NORMAL']),acc(A['TEXCOORD_0']);t=acc(p['indices']).reshape(-1,3).astype(int)
    _,w=np.unique(v,axis=0,return_inverse=True)
    for k,i in enumerate(j['images']):
        b=j['bufferViews'][i['bufferView']];im=Image.open(io.BytesIO(B[b.get('byteOffset',0):][:b['byteLength']])).convert('RGB');print(im.size)
        im.save(f'{n[0]}_t{k}.png',compress_level=1)
    np.savez(f'{n[0]}0.npz',v=v,n=nn,uv=uv,t=t,w=w.ravel());print(n,len(v),w.max()+1,len(t))
    # symmetry yaw
    from scipy.spatial import cKDTree
    V=v[np.random.default_rng(0).choice(len(v),40000,replace=False)].astype(float);T=cKDTree(V);best=[]
    for deg in np.arange(0,180,3):
        a=np.radians(deg);m=np.array([np.cos(a),0,np.sin(a)]);
        s=V[::8]
        for off in np.arange(-.12,.121,.03):
            q=s-2*((s@m)-off)[:,None]*m;best.append((np.minimum(T.query(q)[0],.05).mean(),deg,off))
    best.sort();print(best[:4])
