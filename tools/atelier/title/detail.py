"""Brush detail for the two near banks, one tile that repeats: red = carved stone (blocks, cracks, pale edge strokes), green = turf and moss.
Mid grey changes nothing; darker and lighter push the baked paint. Writes assets/models/blender/title/bank_detail.webp."""
import numpy as np, cv2
from pathlib import Path
N=512; OUT=Path(__file__).resolve().parents[3]/'assets/models/blender/title/bank_detail.webp'; rng=np.random.default_rng(7); yy,xx=np.mgrid[:N,:N].astype(np.float32)
def blur(a,s): p=int(s*4)+2; return cv2.GaussianBlur(cv2.copyMakeBorder(a.astype(np.float32),p,p,p,p,cv2.BORDER_WRAP),(0,0),s)[p:-p,p:-p]
def soft(s): a=blur(rng.standard_normal((N,N)),s); return a/a.std()
# stone: warped cells, taller than wide
wx,wy=xx+soft(22)*7+soft(7)*2,yy+soft(22)*7+soft(7)*2; n=17; P=rng.random((n,2))*N; T=rng.random(n); D=[]
for px,py in P: dx=(wx-px+N/2)%N-N/2; dy=(wy-py+N/2)%N-N/2; D.append((np.hypot(dx*1.25,dy*.85),dx,dy))
R=np.stack([d[0] for d in D]); o=np.argsort(R,0); f1=np.take_along_axis(R,o[:1],0)[0]; f2=np.take_along_axis(R,o[1:2],0)[0]; g=f2-f1; i=o[0]
lx=np.take_along_axis(np.stack([d[1] for d in D]),o[:1],0)[0]; ly=np.take_along_axis(np.stack([d[2] for d in D]),o[:1],0)[0]
s=.5+(T[i]-.5)*.20-.0016*ly-.0007*lx                                   # each block: its own tone, lit from above
s+=.05*np.sin((ly+soft(14)*5)*.42)*np.clip(g/30,0,1)*(soft(9)>.1)      # flat brush strokes
rim=np.exp(-((g-13+soft(5)*2.2)/4.2)**2)*np.clip(.55-ly/70-lx/140,0,1)*(soft(8)>-.7); s+=.34*blur(rim,.7)      # pale broken strokes on the upper edges
s-=.36*np.exp(-(g/4.5)**2)                                             # cracks
for _ in range(7):   # hairline cracks
    x,y,a=rng.random()*N,rng.random()*N,rng.random()*6.3; m=np.zeros((N,N),np.uint8)
    for k in range(9): x2,y2=x+13*np.cos(a),y+13*np.sin(a); [cv2.line(m,(int(x+u),int(y+v)),(int(x2+u),int(y2+v)),255,2,cv2.LINE_AA) for u in (-N,0,N) for v in (-N,0,N)]; x,y=x2,y2; a+=rng.normal()*.6
    s-=.16*m/255
s+=.022*soft(2.2)+.03*soft(12)
# turf: overlapping hanging blades, dark root to light tip, row over row
t=np.full((N,N),.3,np.float32); rows=11
for r in range(rows*2):
    y0=(rows*2-1-r)*N/(rows*2)
    for k in range(44):
        x=k*N/44+rng.normal()*4+(r%2)*6; L=54+rng.random()*30; w=5+rng.random()*3.4; bend=rng.normal()*11; tone=rng.normal()*.07
        for u in (-N,0,N):
            for v in (-N,0,N):
                if x+u<-40 or x+u>N+40 or y0+v>N or y0+v+L<0: continue
                for q in range(6): a,b=q/6,(q+1)/6; W=w*(1-a**1.7); c=.20+.62*a**1.15+tone; cv2.fillPoly(t,[np.array([(x+u+bend*a*a-W,y0+v+L*a),(x+u+bend*a*a+W,y0+v+L*a),(x+u+bend*b*b+w*(1-b**1.7),y0+v+L*b),(x+u+bend*b*b-w*(1-b**1.7),y0+v+L*b)],np.float32).round().astype(np.int32)],float(c),cv2.LINE_AA)
w=np.exp(-(np.minimum(yy,N-yy)/34)**4); t=t*(1-w)+np.roll(t,(N//2,37),(0,1))*w; t+=.05*soft(16)     # no seam from tile to tile
cv2.imwrite(str(OUT),np.dstack([np.full((N,N),128.),t*255,s*255]).clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,86]); print(OUT.stat().st_size)
