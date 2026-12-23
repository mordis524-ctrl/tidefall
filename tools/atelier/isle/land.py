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
for k,s in {'slab':'5b4a78 8d7599 bfa0ae e6c6b4 fbe3c4 fff6e0','crag':'2c1f58 4a3a86 7560a8 a48cc2 d6b6cc fbe0cc','soil':'2c1a2e 4a2c36 6e4338 93603f b98450 e0b277'}.items():
    if k not in kit.RAMPS: kit.RAMPS[k]=s; kit.PAL.append(k); kit.TABLE=np.vstack([kit.TABLE,[[kit.lin(np.array(list(bytes.fromhex(q)))/255) for q in s.split()]]])
