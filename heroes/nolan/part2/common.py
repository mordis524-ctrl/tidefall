import json,struct,io,numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
def load_glb(p):
    b=open(p,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); bin_=b[28+n:]
    def acc(i):
        a=j['accessors'][i]; bv=j['bufferViews'][a['bufferView']]; dt={5126:np.float32,5125:np.uint32,5123:np.uint16,5121:np.uint8}[a['componentType']]
        nc={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]; off=bv.get('byteOffset',0)+a.get('byteOffset',0); st=bv.get('byteStride')
        if st and st!=nc*dt().itemsize: return np.stack([np.frombuffer(bin_,dt,nc,off+k*st) for k in range(a['count'])])
        return np.frombuffer(bin_,dt,a['count']*nc,off).reshape(a['count'],nc)
    def img(i):
        bv=j['bufferViews'][j['images'][i]['bufferView']]; return Image.open(io.BytesIO(bin_[bv.get('byteOffset',0):][:bv['byteLength']]))
    p=j['meshes'][0]['primitives'][0]
    return dict(v=acc(p['attributes']['POSITION']).astype(float),n=acc(p['attributes']['NORMAL']).astype(float),uv=acc(p['attributes']['TEXCOORD_0']).astype(float),t=acc(p['indices']).astype(np.int64).reshape(-1,3)),img
