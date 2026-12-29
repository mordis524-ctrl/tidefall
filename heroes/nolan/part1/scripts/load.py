import json,struct,io,numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
def glb(f):
    b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];g=json.loads(b[20:20+n]);o=28+n
    def acc(i):
        a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']];t={5126:'<f4',5125:'<u4',5123:'<u2'}[a['componentType']]
        return np.frombuffer(b,t,a['count']*k,o+v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,k)
    def img(i):
        v=g['bufferViews'][g['images'][i]['bufferView']];return Image.open(io.BytesIO(b[o+v['byteOffset']:o+v['byteOffset']+v['byteLength']]))
    return g,acc,img
if __name__=='__main__':
    g,acc,img=glb('src/nolan_meshy_3.glb');p=g['meshes'][0]['primitives'][0];print(p,g['nodes'],g['materials'],g['textures'])
    v=acc(p['attributes']['POSITION']);uv=acc(p['attributes']['TEXCOORD_0']);t=acc(p['indices']).reshape(-1,3).astype(int);nn=acc(p['attributes']['NORMAL'])
    np.savez('hi.npz',v=v,uv=uv,t=t,n=nn)
    for i in range(3): im=img(i);im.convert('RGB').save(f'tex{i}.png');print(im.size,im.mode)
    im=[Image.open(f'tex{i}.png').resize((900,900)) for i in range(3)];c=Image.new('RGB',(2700,900));[c.paste(x,(900*i,0)) for i,x in enumerate(im)];c.save('tex.png')
