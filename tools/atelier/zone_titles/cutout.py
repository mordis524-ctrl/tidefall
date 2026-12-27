"""The letters alone on a see-through background, at full size, from make.py's <name>_small.npy.   python3 cutout.py <raw folder> <name> <out.png>"""
import sys
from stage import *
raw,name,out=sys.argv[1:4]; import json,importlib
G=json.load(open(f'{raw}/{name}.json')); G.update(getattr(importlib.import_module('place_'+name),'GRADE',{})); c=np.load(f'{raw}/{name}_small.npy').astype(np.float32); a=np.clip(c[...,3],0,1)
q=np.where(a[...,None]>1e-3,c[...,:3]/np.maximum(a,1e-3)[...,None],0); p=tone(q,G['exposure'],G.get('sat',1.08)); k=G.get('contrast',0); p=np.clip(p+k*(p-.52)*4*p.max(-1,keepdims=True)*(1-p.min(-1,keepdims=True))*.6,0,1); r=np.where(a.max(1)>.02)[0]; s=np.where(a.max(0)>.02)[0]; m=12
o=np.pad(np.dstack([p[...,::-1],a])[r[0]:r[-1]+1,s[0]:s[-1]+1],((m,m),(m,m),(0,0))); cv2.imwrite(out,(o*255+.5).clip(0,255).astype(np.uint8)); print(o.shape)
