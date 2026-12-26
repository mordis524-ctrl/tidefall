"""Clockmane's STILL COPY for the switch nearFoes: python3 tools/atelier/bloomland/clockmane_far_near.py -> clockmane_far_near.glb      (needs bpy, scipy, opencv)
Made from the finished clockmane.glb and his second picture, so it can't drift away from the live one: first picture of the clip `asleep`, neck and head bowed as js/boss/clockmane.js bows them
(`face` in js/data/nearFoes.js), gold mane, colors on the points. Run it again after clockmane_near.py, a new `asleep` clip or another bow. Same size and place as clockmane_far.glb."""
import sys,json,struct,re,numpy as np,cv2,bpy
from pathlib import Path
from scipy.spatial import cKDTree
from scipy.spatial.transform import Rotation as Ro
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
ROOT=Path(__file__).resolve().parents[3];DIR=ROOT/'assets/models/blender/bloomland';KEEP=int(sys.argv[1]) if len(sys.argv)>1 else 2000
b=(DIR/'clockmane.glb').read_bytes();l=struct.unpack('<I',b[12:16])[0];J=json.loads(b[20:20+l]);bn=b[28+l:]
CT={5120:('i1',1,127),5121:('u1',1,255),5122:('<i2',2,32767),5123:('<u2',2,65535),5125:('<u4',4,1),5126:('<f4',4,1)};NC=dict(SCALAR=1,VEC2=2,VEC3=3,VEC4=4,MAT4=16)
def rd(i):
    a=J['accessors'][i];v=J['bufferViews'][a['bufferView']];t,sz,mx=CT[a['componentType']];n=NC[a['type']];st=v.get('byteStride',sz*n);o=v.get('byteOffset',0)+a.get('byteOffset',0)
    x=np.lib.stride_tricks.as_strided(np.frombuffer(bn,'u1',st*(a['count']-1)+sz*n,o),(a['count'],sz*n),(st,1)).copy().view(t).reshape(-1,n);return x.astype(float)/mx if a.get('normalized') else x
face=[float(x) for x in re.search(r'clockmane:.*?face: \[([^\]]+)\]',(ROOT/'js/data/nearFoes.js').read_text()).group(1).split(',')]
seed=None;nodes=J['nodes'];at={n.get('name'):i for i,n in enumerate(nodes)};par={c:i for i,n in enumerate(nodes) for c in n.get('children',[])}
loc={i:dict(t=np.array(n.get('translation',[0,0,0]),float),r=np.array(n.get('rotation',[0,0,0,1]),float),s=np.array(n.get('scale',[1,1,1]),float)) for i,n in enumerate(nodes)}
an=next(a for a in J['animations'] if a['name']=='asleep')
for c in an['channels']:loc[c['target']['node']][{'translation':'t','rotation':'r','scale':'s'}[c['target']['path']]]=rd(an['samplers'][c['sampler']]['output'])[0]
for n,a in zip(('neck','head'),face):i=at[n];loc[i]['r']=(Ro.from_quat(loc[i]['r'])*Ro.from_rotvec([a,0,0])).as_quat()
def world(i,M={}):
    if i in M:return M[i]
    m=np.eye(4);m[:3,:3]=Ro.from_quat(loc[i]['r']).as_matrix()*loc[i]['s'];m[:3,3]=loc[i]['t'];M[i]=world(par[i])@m if i in par else m;return M[i]
sk=J['skins'][0];IB=rd(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1);BM=np.stack([world(j)@IB[k] for k,j in enumerate(sk['joints'])]);names=[nodes[j].get('name','') for j in sk['joints']]
pic=cv2.cvtColor(cv2.imread(str(DIR/'clockmane_near.webp')),cv2.COLOR_BGR2RGB).astype(np.float32)/255;pic=np.where(pic>.04045,((pic+.055)/1.055)**2.4,pic/12.92);pic=cv2.blur(pic,(7,7));S=pic.shape[0]
P=[];C=[];F=[];lo=1e9;hi=-1e9;n0=0
for m in J['meshes']:
    for p in m['primitives']:
        A=p['attributes'];v=rd(A['POSITION']).astype(float);lo=min(lo,v[:,1].min());hi=max(hi,v[:,1].max());w=rd(A['WEIGHTS_0']);w=w/w.sum(1,keepdims=True);j=rd(A['JOINTS_0']).astype(int);f=rd(p['indices']).reshape(-1,3).astype(int);h=np.c_[v,np.ones(len(v))];q=sum(np.einsum('nij,nj->ni',BM[j[:,k]],h)[:,:3]*w[:,k:k+1] for k in range(w.shape[1]))
        white=np.array([names[k].startswith('tuft') for k in j[np.arange(len(j)),w.argmax(1)]]);f=f[~white[f].any(1)]
        mat=J['materials'][p['material']];tex='baseColorTexture' in mat.get('pbrMetallicRoughness',{});print(mat['name'],len(f),'textured' if tex else mat.get('pbrMetallicRoughness',{}).get('baseColorFactor'))
        if not len(f):continue
        if tex:uv=np.clip((rd(A['TEXCOORD_0'])*S).astype(int),0,S-1);c=pic[uv[:,1],uv[:,0]]
        else:c=np.tile(np.array(mat['pbrMetallicRoughness'].get('baseColorFactor',[1,1,1,1])[:3],float),(len(v),1))
        P.append(q);C.append(c);F.append(f+n0);n0+=len(v)
P=np.vstack(P);C=np.vstack(C);F=np.vstack(F);bone=None
_,first,inv=np.unique(np.round(P,4),axis=0,return_index=True,return_inverse=True);inv=inv.ravel();W=inv[F];ok=(W[:,0]!=W[:,1])&(W[:,1]!=W[:,2])&(W[:,0]!=W[:,2]);F=F[ok];W=W[ok];n=len(first)
_,lab=connected_components(coo_matrix((np.ones(len(W)*2),(np.r_[W[:,0],W[:,1]],np.r_[W[:,1],W[:,2]])),(n,n)),directed=False);L=lab[W[:,0]];Q=P[first]
area=lambda T:np.linalg.norm(np.cross(Q[T[:,1]]-Q[T[:,0]],Q[T[:,2]]-Q[T[:,0]]),axis=1).sum()/2
ids=np.unique(L);ar=np.array([area(W[L==i]) for i in ids]);share=ar**.52;share/=share.sum();VV=[];NN=[];CC=[];FF=[];n0=0
for i,a,s in zip(ids,ar,share):                                          # every part keeps triangles by its size; specks go
    T=W[L==i];want=int(KEEP*s*1.12)
    if want<5:continue
    u,g=np.unique(T,return_inverse=True);g=g.reshape(-1,3);me=bpy.data.meshes.new('d');me.from_pydata(Q[u].tolist(),[],g.tolist());ob=bpy.data.objects.new('d',me);bpy.context.scene.collection.objects.link(ob);m=ob.modifiers.new('d','DECIMATE');m.ratio=min(1,want/len(T));m.use_collapse_triangulate=True
    e=ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();e.calc_loop_triangles();v=np.array([x.co[:] for x in e.vertices],float);f=np.array([t.vertices[:] for t in e.loop_triangles],int).reshape(-1,3);bpy.data.objects.remove(ob)
    if not len(f):continue
    src=np.unique(F[L==i]);_,k=cKDTree(P[src]).query(v,k=min(7,len(src)));c=C[src][k].mean(1) if k.ndim>1 else C[src][k];nn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);N=np.zeros_like(v);[np.add.at(N,f[:,q],nn) for q in range(3)];N/=np.linalg.norm(N,axis=1)[:,None]+1e-9
    VV.append(v);NN.append(N);CC.append(c);FF.append(f+n0);n0+=len(v)
V=np.vstack(VV)-[0,lo,0];N=np.vstack(NN);C=np.vstack(CC);Fc=np.vstack(FF);buf=bytearray();vw=[];ac=[]
def put(a,ty,ct,tg,norm=False,mm=False):
    while len(buf)%4:buf.append(0)
    r=a.tobytes();vw.append(dict(buffer=0,byteOffset=len(buf),byteLength=len(r),target=tg));buf.extend(r);x=dict(bufferView=len(vw)-1,componentType=ct,count=len(a),type=ty)
    if norm:x['normalized']=True;vw[-1]['byteStride']=4
    if mm:x['min']=[float(q) for q in a.min(0)];x['max']=[float(q) for q in a.max(0)]
    ac.append(x);return len(ac)-1
four=lambda a,t,k:np.hstack([a,np.full((len(a),1),k,t)]).astype(t)
A=dict(POSITION=put(V.astype('<f4'),'VEC3',5126,34962,mm=True),NORMAL=put(four(np.round(N*127),'i1',0),'VEC3',5120,34962,True),COLOR_0=put(four(np.round(np.clip(C,0,1)*255),'u1',255),'VEC4',5121,34962,True));ix=put(Fc.astype('<u2').ravel(),'SCALAR',5123,34963)
while len(buf)%4:buf.append(0)
js=json.dumps(dict(asset=dict(version='2.0'),scene=0,scenes=[dict(nodes=[0])],nodes=[dict(mesh=0,name='clockmane_far_near')],meshes=[dict(primitives=[dict(attributes=A,indices=ix,material=0)])],materials=[dict(name='far_near',doubleSided=True,pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=.7))],buffers=[dict(byteLength=len(buf))],bufferViews=vw,accessors=ac),separators=(',',':')).encode();js+=b' '*(-len(js)%4)
o=DIR/'clockmane_far_near.glb';o.write_bytes(struct.pack('<4sII',b'glTF',2,20+len(js)+8+len(buf))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(buf),b'BIN\0')+bytes(buf))
ob=(DIR/'clockmane_far.glb').read_bytes();ol=struct.unpack('<I',ob[12:16])[0];OJ=json.loads(ob[20:20+ol]);oa=OJ['accessors'];pr=OJ['meshes'][0]['primitives'][0];q=oa[pr['attributes']['POSITION']]
print('triangles',len(Fc),'was',oa[pr['indices']]['count']//3,'box',V.min(0).round(2),V.max(0).round(2),'old box',np.round(q['min'],2),np.round(q['max'],2),'KB',o.stat().st_size//1024,'rest',round(hi-lo,3))
