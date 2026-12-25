"""Finished paint from the raw bake (quick to run again):  python3 tools/atelier/isle/grade.py <raw>"""
from land import *
import cv2, kit
FLOOR=np.array([.050,.034,.105]); out={'places':{}}
for f in sorted(RAW.glob('*.npz')):
    d=np.load(f); V,Fc,base,glow,pal,val,L=[d[k].astype(float) if k!='F' else d[k] for k in ('V','F','base','glow','pal','val','light')]
    stone=np.isin(pal,[kit.PAL.index('cliff'),kit.PAL.index('crag')]); green=np.isin(pal,[kit.PAL.index(k) for k in ('grass','ivy')]); lum=L.sum(1)
    c=base*L*1.02+base**.6*FLOOR
    t=np.clip((kit.fbm(V*np.array([.22,.4,.22])+40,2)-.5)*3.2+.5,0,1)[:,None]; c=np.where(stone[:,None],c*((1-t)*np.array([.86,1.0,1.10])+t*np.array([1.14,.98,.94])),c)
    E=np.vstack([Fc[:,[0,1]],Fc[:,[1,2]],Fc[:,[2,0]]]); a,b,q=V[Fc[:,0]],V[Fc[:,1]],V[Fc[:,2]]; fn=np.cross(b-a,q-a); vn=np.zeros_like(V); [np.add.at(vn,Fc[:,i],fn) for i in range(3)]; vn/=np.maximum(np.linalg.norm(vn,axis=1,keepdims=True),1e-9)
    lap=np.zeros_like(V); cnt=np.zeros(len(V)); ln=cnt.copy(); dv=V[E[:,1]]-V[E[:,0]]; np.add.at(lap,E[:,0],dv); np.add.at(cnt,E[:,0],1); np.add.at(ln,E[:,0],np.linalg.norm(dv,axis=1)); k=-(lap*vn).sum(1)/np.maximum(ln,1e-6); w=np.clip((k-.09)/.16,0,1)*np.clip(.55+.6*vn[:,1],.1,1)*stone; c=c+w[:,None]*(c*.45+np.array([.12,.075,.08]))
    if f.stem in ('rocks','isles'):   # (moss is drawn live, js/island/paint.js) a dark wet foot at the water, never one plain color
        wet=np.exp(-np.maximum(V[:,1]-PLAN['water'],0)/.22)*stone; c=c*(1-.5*wet[:,None])+np.array([.02,.10,.14])*wet[:,None]*.6
    c=c*1.02; m=c.max(1,keepdims=True); c=np.where(m>.62,c*(.62+.38*np.tanh((m-.62)/.38))/np.maximum(m,1e-6),c); g=c@np.array([.25,.6,.15]); c=np.clip(g[:,None]+(c-g[:,None])*1.12,0,1)
    if f.stem=='isles': q=np.clip((-V[:,2]-60)/190,.12,.62)[:,None]; c=c*(1-q)+np.array([.62,.72,.92])*q
    s=kit.srgb(np.clip(c,0,1)); gl=glow>0; s[gl]=kit.srgb(kit.ramp(pal[gl].astype(int),val[gl]))
    keep=(lum[Fc].max(1)>.02)|(glow[Fc].max(1)>0)
    if f.stem not in ('light','porch','wendell','ship','firepit'):   # the camera always stands to the south and above: backs it can never see are left out
        a,b,q=V[Fc[:,0]],V[Fc[:,1]],V[Fc[:,2]]; N=np.cross(b-a,q-a); N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9); card=np.isin(pal[Fc[:,0]],[kit.PAL.index(x) for x in ('ivy','blossom','plaster','coral')]); keep&=card|(np.maximum(N[:,2]*.98,0)+np.abs(N[:,0])*.72+N[:,1]*.9>-.05)
    Fc=Fc[keep]; r=np.minimum(np.round(np.c_[s,glow]*63.75)*4,255).astype(np.uint8); used,inv=np.unique(Fc,return_inverse=True); V2=V[used]; r=r[used]; Fc=inv.reshape(-1,3)
    lo,hi=V2.min(0),V2.max(0); ctr=(lo+hi)/2; sc=float((hi-lo).max()/2); P=np.round((V2-ctr)/sc*32767).astype(np.int16); key=np.c_[P.astype(np.int64),r.astype(np.int64)]; u,i,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); P,r,Fc=P[i],r[i],inv.ravel()[Fc]; Fc=Fc[(Fc[:,0]!=Fc[:,1])&(Fc[:,1]!=Fc[:,2])&(Fc[:,0]!=Fc[:,2])]
    n=f.stem; np.c_[P,np.zeros(len(P),np.int16)].astype(np.int16).tofile(RAW/(n+'.pos')); r.tofile(RAW/(n+'.col')); Fc.astype(np.uint32).tofile(RAW/(n+'.idx')); (RAW/(n+'.meta.json')).write_text(json.dumps({'name':n,'center':ctr.tolist(),'scale':sc})); out['places'].update({k:[round(x,3) for x in v] for k,v in json.loads((RAW/(n+'.places.json')).read_text()).items()}); print(n,len(P),len(Fc))
out['solid']=json.loads((RAW/'solid.json').read_text()); out['solid']['pockets']=[[19,-21.8,.5,0],[22,-15.9,1.0,0],[25.6,-.2,.5,0]]   # gaps between rocks nobody could walk out of
OUT=Path(__file__).resolve().parents[3]/'js/data/startIslandSolid.js'; was=OUT.read_text()   # pieces that were not baked this time keep what they had: without this the boulders once lost their collision
old=lambda k:json.loads(was.split('export const '+k+' = ')[1].split(';\n')[0]); out['solid']={**old('SOLID'),**{k:v for k,v in out['solid'].items() if v}}; out['places']={**old('PLACES'),**out['places']}
OUT.write_text('// Written by tools/atelier/isle/grade.py: what blocks the way on the start island ([x, z, radius, 1 = stands in water]) and where its lamps hang.\nexport const SOLID = '+json.dumps(out['solid'],separators=(',',':')).replace('],[','], [')+';\nexport const PLACES = '+json.dumps(out['places'])+';\n')
