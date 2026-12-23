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
