import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G, median_filter
A=np.asarray(Image.open('Obsidian.png').convert('RGBA'))[...,3:]
B=np.asarray(Image.open('Obsidian.png').convert('RGB')).astype(float)/255; E=np.asarray(Image.open('Caldera.png').convert('RGB')).astype(float)/255
nb,ne=B.copy(),E.copy(); T=256
def tile(a,r,c): return a[r*T:(r+1)*T,c*T:(c+1)*T]
def wrap(a,s): return np.stack([G(a[...,k],s,mode='nearest') for k in range(3)],-1) if a.ndim==3 else G(a,s,mode='nearest')
def rock(t):
    lum=t.mean(-1); soft=median_filter(lum[::2,::2],25).repeat(2,0).repeat(2,1); over=np.clip(lum-soft-.03,0,1); keep=(soft+.03*(over>0)+over*.38)/np.maximum(lum,1e-3); k=np.where(over>0,keep,1.)
    o=t*k[...,None]; o=np.clip((o-.02)*1.9,0,1); m=o.mean(-1,keepdims=True); return np.clip(m+(o-m)*.55,0,1)
stops=np.array([0,.18,.4,.65,1.]); ramp=np.array([[0,0,0],[.30,.055,.012],[.78,.22,.03],[.98,.36,.05],[1.,.56,.13]])
def heat(v): return np.stack([np.interp(v,stops,ramp[:,k]) for k in range(3)],-1)
for r in range(3,8):
    for c in range(8):
        if r==3 and c==7: continue
        src=rock(tile(B,7,c)) if not(r==3 and c<4) and r!=7 else rock(tile(B,r,c))
        L=tile(E,r,c).max(-1); g=0
        if L.max()>.05:
            v=np.clip(.50*L**1.6+1.05*wrap(L,9)*.75+.55*wrap(L,26),0,.92); g=heat(v)
            yy=np.linspace(0,1,T)[:,None,None]; g=g*(.42+.5*yy if r in(5,6) else .68)
            src=np.clip(src*(1-.45*v[...,None])+g*.55,0,1); tile(ne,r,c)[:]=g
        tile(nb,r,c)[:]=src
for a,n in((nb,'Obsidian2.png'),(ne,'Caldera2.png')): a=(np.clip(a,0,1)*255).round().astype('uint8'); Image.fromarray(np.concatenate([a,A],-1) if n[0]=='O' else a).save(n)
