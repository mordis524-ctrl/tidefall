"""Reads the ground that dump.mjs wrote."""
import sys,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'title'))
import numpy as np
RAW=Path(sys.argv[1]); J=json.loads((RAW/'plan.json').read_text()); PLAN,BOX,NX,NZ=J['PLAN'],J['BOX'],J['nx'],J['nz']
F={k:np.fromfile(RAW/f'f_{k}.f32','f4').reshape(NZ,NX) for k in ('h','coast','lawn','path','knoll')}
def ground(k,x,z):
    u=np.clip((np.asarray(x,float)-BOX['x0'])/BOX['step'],0,NX-1.001); v=np.clip((np.asarray(z,float)-BOX['z0'])/BOX['step'],0,NZ-1.001); i=u.astype(int);j=v.astype(int);a=u-i;b=v-j;f=F[k]
    return (f[j,i]*(1-a)+f[j,i+1]*a)*(1-b)+(f[j+1,i]*(1-a)+f[j+1,i+1]*a)*b
# Three more ramps for the island: warm cut stone, rosy crag, dark garden soil
import kit
for k,s in {'slab':'5b4a78 8d7599 bfa0ae e6c6b4 fbe3c4 fff6e0','drift':'3a2a3c 634650 93705f bf9a7c e2c8a2 fff0d2','ash':'1a1630 2e2847 4a4263 6f6682 9d93a6 d3c8c8','crag':'2a2350 4a4280 756a9e a093b8 d2bcc8 fbe4d0','soil':'2c1a2e 4a2c36 6e4338 93603f b98450 e0b277'}.items():
    if k not in kit.RAMPS: kit.RAMPS[k]=s; kit.PAL.append(k); kit.TABLE=np.vstack([kit.TABLE,[[kit.lin(np.array(list(bytes.fromhex(q)))/255) for q in s.split()]]])
