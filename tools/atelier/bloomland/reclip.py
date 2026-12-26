"""Puts clips anew into a finished giant, without sculpting or painting him again: body, bones, picture and all other clips stay byte for byte what they were.
  python3 tools/atelier/bloomland/reclip.py clockmane death nap        (no bpy, no xatlas needed: numpy, scipy)
Reads tools/atelier/bloomland/<giant>_clips.py, writes the glb and the times in the json. --check compares a clip that is already inside with a fresh one."""
import sys,json,struct,numpy as np
from pathlib import Path
HERE=Path(__file__).resolve().parent;ROOT=HERE.parents[2];sys.path[:0]=[str(HERE),str(HERE.parent/'redmoon'),str(ROOT/'assets/models/blender/bosses/source')]
who,*names=[a for a in sys.argv[1:] if a!='--check'];check='--check' in sys.argv
import bk,importlib;importlib.import_module(who)
from scipy.spatial.transform import Rotation as Ro
OUT=ROOT/f'assets/models/blender/bloomland/{who}.glb';b=OUT.read_bytes();l=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+l]);bn=bytearray(b[28+l:]);nodes=j['nodes'];at={n.get('name'):i for i,n in enumerate(nodes)}
YUP=np.array([[1,0,0,0],[0,0,1,0],[0,-1,0,0],[0,0,0,1.]]);nm=lambda n:'pelvis' if n=='hips' else n;PIV={n:np.array(v,float) for n,_,v in bk.BONES}
def thin(v,tol):   # as in scene.py: only the keys a straight line cannot rebuild
    n=len(v);keep=np.zeros(n,bool);keep[[0,n-1]]=True;st=[(0,n-1)]
    while st:
        a,c=st.pop()
        if c-a<2: continue
        t=(np.arange(a+1,c)-a)[:,None]/(c-a);e=np.abs(v[a+1:c]-(v[a]*(1-t)+v[c]*t)).max(1);i=e.argmax()
        if e[i]>tol: k=a+1+i;keep[k]=True;st+=[(a,k),(k,c)]
    return keep
def tracks(clip):   # {node: {translation, rotation, scale}} a frame at a time
    fr=bk.solve(clip);o={}
    for n,p,v in bk.BONES:
        T=np.empty((len(fr),3));Q=np.empty((len(fr),4));S=np.empty((len(fr),3));last=None
        for f,D in enumerate(fr):
            G=D[n]@bk.tr(*v);L=(YUP@G) if p is None else np.linalg.inv(D[p]@bk.tr(*PIV[p]))@G;k=abs(np.linalg.det(L[:3,:3]))**(1/3);q=Ro.from_matrix(L[:3,:3]/k).as_quat()
            if last is not None and last@q<0: q=-q
            last=q;T[f]=L[:3,3];Q[f]=q;S[f]=k
        o[nm(n)]=dict(translation=T,rotation=Q,scale=S)
    return o
def put(arr,ty,ct,norm=False,mm=False):
    while len(bn)%4: bn.append(0)
    raw=arr.tobytes();j['bufferViews'].append(dict(buffer=0,byteOffset=len(bn),byteLength=len(raw)));bn.extend(raw);a=dict(bufferView=len(j['bufferViews'])-1,componentType=ct,count=len(arr),type=ty)
    if norm: a['normalized']=True
    if mm: a['min']=[float(x) for x in arr.min(0)];a['max']=[float(x) for x in arr.max(0)]
    j['accessors'].append(a);return len(j['accessors'])-1
def rd(i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];t,k={5126:('<f4',1),5122:('<i2',32767)}[a['componentType']];n=dict(SCALAR=1,VEC3=3,VEC4=4)[a['type']];return np.frombuffer(bytes(bn),t,a['count']*n,v.get('byteOffset',0)).reshape(-1,n)/k
REST=dict(translation=[0,0,0],rotation=[0,0,0,1],scale=[1,1,1])
for name in names:
    tr=tracks(bk.CLIPS[name]);old=next((a for a in j['animations'] if a['name']==name),None)
    if check:
        worst={}
        for c in old['channels']:
            s=old['samplers'][c['sampler']];t=rd(s['input'])[:,0];v=rd(s['output']);n=nodes[c['target']['node']]['name'];mine=tr[n][c['target']['path']];i=np.round(t*30).astype(int);m=mine[i];e=np.abs(m-v).max() if c['target']['path']!='rotation' else np.minimum(np.abs(m-v).max(1),np.abs(m+v).max(1)).max();worst[n+'.'+c['target']['path']]=e
        print(name,'largest difference',sorted(worst.items(),key=lambda x:-x[1])[:3]);continue
    ch=[];sm=[];tc={}
    for n,o in tr.items():
        for pth,v in o.items():
            rest=np.array(nodes[at[n]].get(pth,REST[pth]),float)
            if pth=='rotation' and v[0]@rest<0: v=-v
            if np.abs(v-rest).max()<2e-4: continue
            k=thin(v,.0022 if pth=='rotation' else .0025);t=(np.nonzero(k)[0]/30).astype('<f4')[:,None];v=v[k];key=t.tobytes()
            if key not in tc: tc[key]=put(t,'SCALAR',5126,mm=True)
            sm.append(dict(input=tc[key],output=put(np.round(np.clip(v,-1,1)*32767).astype('<i2'),'VEC4',5122,True) if pth=='rotation' else put(v.astype('<f4'),'VEC3',5126),interpolation='LINEAR'));ch.append(dict(sampler=len(sm)-1,target=dict(node=at[n],path=pth)))
    new=dict(channels=ch,samplers=sm,name=name)
    if old: j['animations'][j['animations'].index(old)]=new
    else: j['animations'].append(new)
if check: sys.exit()
# what nobody points at any more goes out
use=set()
for m in j['meshes']:
    for p in m['primitives']: use|=set(p['attributes'].values())|{p['indices']}
use|={s['inverseBindMatrices'] for s in j['skins']}|{s[k] for a in j['animations'] for s in a['samplers'] for k in('input','output')};A=sorted(use);am={a:i for i,a in enumerate(A)};bv=sorted({j['accessors'][a]['bufferView'] for a in A}|{i['bufferView'] for i in j['images']});nb=bytearray();vs=[]
for v in bv:
    o=j['bufferViews'][v]
    while len(nb)%4: nb.append(0)
    raw=bn[o.get('byteOffset',0):o.get('byteOffset',0)+o['byteLength']];vs.append({**o,'byteOffset':len(nb)});nb.extend(raw)
while len(nb)%4: nb.append(0)
vm={v:i for i,v in enumerate(bv)};j['accessors']=[{**j['accessors'][a],'bufferView':vm[j['accessors'][a]['bufferView']]} for a in A];j['bufferViews']=vs;j['buffers']=[dict(byteLength=len(nb))]
for m in j['meshes']:
    for p in m['primitives']: p['attributes']={k:am[v] for k,v in p['attributes'].items()};p['indices']=am[p['indices']]
for s in j['skins']: s['inverseBindMatrices']=am[s['inverseBindMatrices']]
for i in j['images']: i['bufferView']=vm[i['bufferView']]
for a in j['animations']:
    for s in a['samplers']: s['input']=am[s['input']];s['output']=am[s['output']]
js=json.dumps(j,separators=(',',':')).encode();js+=b' '*(-len(js)%4);OUT.write_bytes(struct.pack('<4sII',b'glTF',2,20+len(js)+8+len(nb))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(nb),b'BIN\0')+bytes(nb))
inf=OUT.with_suffix('.json');d=json.loads(inf.read_text())
for k in names: c=bk.CLIPS[k];d['clips'][k]={'seconds':round(c['n']/30,2),'loop':c['loop'],**({'hit':round(c['hit']/30,2)} if c['hit'] else {}),'note':c['note']}
inf.write_text(json.dumps(d,indent=1));print(names,len(b)//1024,'->',OUT.stat().st_size//1024,'KB')
