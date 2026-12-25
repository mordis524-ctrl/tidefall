# THE STILL COPY of a giant, for the land to show from far away: the sleeping pose, few triangles, colors on the points, no bones, no picture.
#   python3 far.py <boss> <out.glb>      after build.py. FAR: triangles kept, or [triangles, color, how much of it]. What is kept comes from FAR in the boss's file. It is saved in the live model's own
# size and place (feet at the same height), so the host scales it exactly like the live one: `rest` in <boss>.json is the live model's height in units.
import sys,os,json,struct,pickle,importlib,numpy as np,cv2
from scipy.spatial import cKDTree
from bk import *
import bk,bpy
name,out=sys.argv[1:3];WK=os.environ['WK'];M_=importlib.import_module(name);D=pickle.load(open(WK+name+'.pkl','rb'));img=cv2.imread(WK+name+'_atlas.png')[:,:,::-1]/255.;S=img.shape[0]
rest=[i['V'][:,2] for p in D['parts'].values() for i in p['inst']];lo=min(r.min() for r in rest);hi=max(r.max() for r in rest)
pose=bk.solve(dict(bk.CLIPS['asleep'],n=1,loop=False) if not getattr(M_,'FAR_WARM',0) else bk.CLIPS['asleep'])[0]
def posed(V,W): o=np.zeros_like(V);[o.__iadd__((V@pose[b][:3,:3].T+pose[b][:3,3])*w[:,None]) for b,w in W.items() if b];return o
def dec(V,Fc,n):
    me=bpy.data.meshes.new('d');me.from_pydata(V.tolist(),[],Fc.tolist());ob=bpy.data.objects.new('d',me);bpy.context.scene.collection.objects.link(ob);w=ob.modifiers.new('w','WELD');w.merge_threshold=1e-4;m=ob.modifiers.new('d','DECIMATE');m.ratio=min(1,n/len(Fc));m.use_collapse_triangulate=True
    e=ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();e.calc_loop_triangles();v=np.array([x.co[:] for x in e.vertices],float);f=np.array([t.vertices[:] for t in e.loop_triangles],int);bpy.data.objects.remove(ob);return v,f
def vn(V,Fc): n=np.cross(V[Fc[:,1]]-V[Fc[:,0]],V[Fc[:,2]]-V[Fc[:,0]]);o=np.zeros_like(V);[np.add.at(o,Fc[:,i],n) for i in range(3)];return o/(np.linalg.norm(o,axis=1)[:,None]+1e-9)
VV=[];NN=[];CC=[];FF=[];n0=0;cnt={}
for pn,how in M_.FAR.items():
    if how is None or pn not in D['parts']: continue
    e=D['parts'][pn];uv=np.clip((e['uv']*S).astype(int),0,S-1);col=img[uv[:,1],uv[:,0]] if e['mat']=='atlas' else np.tile(hexc(D['glow'][e['mat']]['color']),(len(e['V']),1))
    for j,i in enumerate(e['inst']):
        if isinstance(how,tuple):
            _,(v0,f0),nth=how[:3]
            if j%nth: continue
            T_,b=bk.P[pn]['inst'][j];v=posed(np.asarray(v0,float)@T_[:3,:3].T+T_[:3,3],{b:np.ones(len(v0))});f=np.asarray(f0);f=f[:,::-1] if np.linalg.det(T_[:3,:3])<0 else f
            t=cKDTree(e['V']);_,k=t.query(v0,k=6);c=col[k].mean(1);c=c if len(how)<4 else c*.35+hexc(how[3])*.65
        else:
            V=posed(i['V'],i['W']);v,f=dec(V,np.asarray(i['F']).astype(int),how[0] if isinstance(how,list) else how)
            if not len(f): continue
            _,k=cKDTree(V).query(v,k=8);c=col[k].mean(1);c=c*(1-how[2])+hexc(how[1])*how[2] if isinstance(how,list) else c
        VV.append(v);NN.append(vn(v,f));CC.append(c);FF.append(f+n0);n0+=len(v);cnt[pn]=cnt.get(pn,0)+len(f)
V=np.vstack(VV);N=np.vstack(NN);C=np.vstack(CC);Fc=np.vstack(FF)
if getattr(M_,'FAR_CUT',None) is not None:   # leave out what is under the ground
    z=M_.FAR_CUT;Fc=Fc[(V[Fc][:,:,2]>z).any(1)]
V=V-[0,0,lo];yup=lambda v:np.stack([v[:,0],v[:,2],-v[:,1]],1);C=np.where(C>.04045,((C+.055)/1.055)**2.4,C/12.92)
b=bytearray();vw=[];ac=[]
def put(a,ty,ct,tg,norm=False,mm=False):
    while len(b)%4: b.append(0)
    r=a.tobytes();vw.append(dict(buffer=0,byteOffset=len(b),byteLength=len(r),target=tg));b.extend(r);x=dict(bufferView=len(vw)-1,componentType=ct,count=len(a),type=ty)
    if norm: x['normalized']=True;vw[-1]['byteStride']=4
    if mm: x['min']=[float(q) for q in a.min(0)];x['max']=[float(q) for q in a.max(0)]
    ac.append(x);return len(ac)-1
four=lambda a,t,k:np.hstack([a,np.full((len(a),1),k,t)]).astype(t)
at=dict(POSITION=put(yup(V).astype('<f4'),'VEC3',5126,34962,mm=True),NORMAL=put(four(np.round(yup(N)*127),'i1',0),'VEC3',5120,34962,True),COLOR_0=put(four(np.round(np.clip(C,0,1)*255),'u1',255),'VEC4',5121,34962,True));ix=put(Fc.astype('<u2').ravel(),'SCALAR',5123,34963)
while len(b)%4: b.append(0)
js=json.dumps(dict(asset=dict(version='2.0'),scene=0,scenes=[dict(nodes=[0])],nodes=[dict(mesh=0,name=name+'_far')],meshes=[dict(primitives=[dict(attributes=at,indices=ix,material=0)])],materials=[dict(name='far',doubleSided=True,pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=.7))],buffers=[dict(byteLength=len(b))],bufferViews=vw,accessors=ac),separators=(',',':')).encode();js+=b' '*(-len(js)%4)
open(out,'wb').write(struct.pack('<4sII',b'glTF',2,20+len(js)+8+len(b))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(b),b'BIN\0')+bytes(b))
jp=out.replace('_far.glb','.json');j=json.load(open(jp));j['rest']=round(float(hi-lo),4);json.dump(j,open(jp,'w'),indent=1);print('FAR tris',len(Fc),cnt,'KB',os.path.getsize(out)//1024,'rest height',round(float(hi-lo),4),'asleep height',round(float(V[:,2].max()),3))
