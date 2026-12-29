"""low1.npz + textures -> out/nolan_low.glb (1.75 m tall, feet on the ground, no bones yet), dye maps"""
import numpy as np,json,struct,io;from PIL import Image
from scipy.spatial import cKDTree
l=np.load('low1.npz');v=l['v'].copy();n=l['n'].astype('f4');t=l['t'].astype('u4');uv=l['uv'].astype('f4');part=l['part']
kn=np.unique(t[part>0]);bd=np.unique(t[part==0]);col=bd[(v[bd][:,1]<.775)&(v[bd][:,1]>.70)&(v[bd][:,2]<-.108)]
body=v[:,1][bd];lo,hi=body.min(),body.max();s=1.75/(hi-lo);print('scale',s,'knot to collar cm',round(cKDTree(v[col]).query(v[kn])[0].min()*s*100,2))
v=(v-[0,lo,0])*s;v=v.astype('f4');print('box',v.min(0),v.max(0))
def webp(f,size,q):
    b=io.BytesIO();Image.open(f).resize((size,size),Image.LANCZOS).save(b,'WEBP',quality=q,method=6);return b.getvalue()
B=b'';V=[];A=[]
def add(b,tgt=None):
    global B
    while len(B)%4:B+=b'\0'
    V.append({'buffer':0,'byteOffset':len(B),'byteLength':len(b),**({'target':tgt} if tgt else {})});B+=b;return len(V)-1
def acc(a,ty,ct,tgt,mm=False):
    A.append({'bufferView':add(a.tobytes(),tgt),'componentType':ct,'count':a.size if ty=='SCALAR' else len(a),'type':ty,**({'min':a.min(0).tolist(),'max':a.max(0).tolist()} if mm else {})});return len(A)-1
P,N,U=acc(v,'VEC3',5126,34962,True),acc(n,'VEC3',5126,34962),acc(uv,'VEC2',5126,34962);pr=[]
for name,m in(('body',part==0),('knot',part>0)): pr.append((name,acc(t[m].ravel(),'SCALAR',5125,34963)))
im=[add(webp('n_color.png',2048,92)),add(webp('n_normal.png',2048,90)),add(webp('n_orm.png',1024,85))]
g={'asset':{'version':'2.0','generator':'tidefall nolan part 1'},'extensionsUsed':['EXT_texture_webp'],'extensionsRequired':['EXT_texture_webp'],'scene':0,'scenes':[{'nodes':[0,1]}],'nodes':[{'mesh':i,'name':k} for i,(k,_) in enumerate(pr)],
 'meshes':[{'name':k,'primitives':[{'attributes':{'POSITION':P,'NORMAL':N,'TEXCOORD_0':U},'indices':i,'material':0}]} for k,i in pr],
 'materials':[{'name':'nolan','pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicRoughnessTexture':{'index':2}},'normalTexture':{'index':1}}],
 'textures':[{'sampler':0,'extensions':{'EXT_texture_webp':{'source':i}}} for i in range(3)],'samplers':[{'magFilter':9729,'minFilter':9987,'wrapS':33071,'wrapT':33071}],'images':[{'bufferView':i,'mimeType':'image/webp'} for i in im],'accessors':A,'bufferViews':V,'buffers':[{'byteLength':len(B)}]}
j=json.dumps(g,separators=(',',':')).encode();j+=b' '*(-len(j)%4);B+=b'\0'*(-len(B)%4)
open('out/nolan_low.glb','wb').write(struct.pack('<4sII',b'glTF',2,28+len(j)+len(B))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(B),b'BIN\0')+B)
d=np.load('dye_raw.npz');z=np.uint8(255)*np.stack([d['blue'],d['rope'],d['brass']],-1).astype('uint8');Image.fromarray(z).resize((1024,1024),Image.BOX).save('out/nolan_dye.png');Image.fromarray(np.uint8(d['lining'])*255).resize((1024,1024),Image.BOX).save('out/nolan_dye_lining.png')
