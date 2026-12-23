# UI SAMPLES: turns the black and white pictures from hero-turn.mjs into see-through ones (run it in their folder).
import numpy as np
from PIL import Image
ims=[]
for i in range(24):
    b=np.asarray(Image.open(f'h_{i}b.png').convert('RGB')).astype(np.float32);w=np.asarray(Image.open(f'h_{i}w.png').convert('RGB')).astype(np.float32)
    a=np.clip(1-(w-b).mean(2)/255,0,1);a[a<.02]=0
    c=np.where(a[...,None]>0,b/np.maximum(a[...,None],.02),0).clip(0,255)
    ims.append(np.dstack([c,a*255]).round().astype(np.uint8))
u=np.max([m[...,3] for m in ims],0);ys,xs=np.where(u>8);cx=960
hw=max(cx-xs.min(),xs.max()-cx)+6;y0,y1=ys.min()-6,ys.max()+6
print(hw,y0,y1)
for i,m in enumerate(ims): Image.fromarray(m[y0:y1,cx-hw:cx+hw]).save(f'hero_{i:02d}.png')
