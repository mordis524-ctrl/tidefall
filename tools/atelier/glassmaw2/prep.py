"""the full Meshy body (branch originals, bosses/glassmaw/meshy/glassmaw_body.glb) -> hi.npz, t0.jpg t1.png t2.png, hi_col.npz, and who is gold and who is crystal (m0.npz): python3 prep.py glassmaw_body.glb"""
import sys,struct,json,numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
b=open(sys.argv[1],'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);o=20+n+8;bv=j['bufferViews']
def acc(i):
    a=j['accessors'][i];v=bv[a['bufferView']];t={5126:'f4',5125:'u4',5123:'u2'}[a['componentType']];k={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']];r=np.frombuffer(b,t,a['count']*k,o+v.get('byteOffset',0)+a.get('byteOffset',0));return r.reshape(-1,k) if k>1 else r
p=j['meshes'][0]['primitives'][0];A=p['attributes'];V,N,U=(acc(A[k]) for k in('POSITION','NORMAL','TEXCOORD_0'));T=acc(p['indices']).reshape(-1,3).astype(int)
_,f,w=np.unique(np.round(V,6),axis=0,return_index=True,return_inverse=True);np.savez('hi.npz',v=V,n=N,uv=U,t=T,w=w.ravel(),f=f)
for k,i in enumerate(j['images']): v=bv[i['bufferView']];open(f't{k}.'+i['mimeType'].split('/')[1].replace('jpeg','jpg'),'wb').write(b[o+v['byteOffset']:o+v['byteOffset']+v['byteLength']])
def s(n): a=np.asarray(Image.open(n).convert('RGB'));k=a.shape[0];return a[np.clip((U[:,1]*k).astype(int),0,k-1),np.clip((U[:,0]*k).astype(int),0,k-1)]/255.
np.savez('hi_col.npz',c=s('t0.jpg').astype('f4'),o=s('t1.png').astype('f4'))
from seg import *
y=P[:,1];gold=smooth((H>28)&(H<58)&(S>.28)&(S<.72)&(B>.42)&(y>.02),3)>.5
cr=smooth((((H>75)&(H<175)&(S>.3)|((H<38)&(S>.62)&(B>.3)))&(y>-.02))|gold,8)>.5;np.savez('m0.npz',gold=gold,cr=cr);print([len(q) for q in parts(gold,300)],int(cr.sum()))
