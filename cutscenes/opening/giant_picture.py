# start picture of shot 8: python3 giant_picture.py   the picture from Flow, the giant pushed far away with haze and mist -> pictures/8_giant_start.png
import cv2, numpy as np
im=cv2.imread('pictures/8_giant_flow.png').astype(np.float32)/255; H,W=im.shape[:2]
M=(cv2.imread('pictures/8_giant_mask.png',0)>0).astype(np.uint8)
# sky that slipped into the mask: warm (red well over blue) and bright
warm=(im[...,2]-im[...,0]); sk=((warm>.13)&(im.mean(2)>.70)).astype(np.uint8)
z=np.zeros((H,W),np.uint8)
for x0,y0,x1,y1 in [(848,175,985,232),(735,318,800,480),(300,335,412,410),(535,372,560,495),(640,100,690,150),(395,135,520,215)]: z[y0:y1,x0:x1]=1
M[(sk>0)&(z>0)]=0
M=cv2.morphologyEx(M,cv2.MORPH_OPEN,np.ones((2,2),np.uint8))
bush=((im.mean(2)<.62)&(im[...,1]>im[...,0]+.06)).astype(np.uint8); bz=np.zeros((H,W),np.uint8); bz[200:238,745:800]=1
M=np.maximum(M,cv2.dilate(bush*bz,np.ones((3,3),np.uint8)))
a=cv2.GaussianBlur(M.astype(np.float32),(0,0),1.3)[...,None]
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
def ss(x,p,q): t=np.clip((x-p)/(q-p),0,1); return t*t*(3-2*t)
def fbm(sx,sy,seed):
    r=np.random.default_rng(seed); o=np.zeros((H,W),np.float32); amp=1;t=0
    for k in range(6):
        g=r.random((int(H/sy)+4,int(W/sx)+4)).astype(np.float32)
        o+=amp*cv2.resize(g,(W,H),interpolation=cv2.INTER_CUBIC); t+=amp; amp*=.52; sx=max(sx/2,3); sy=max(sy/2,3)
    return o/t
# haze colours, BGR
top=np.array([.80,.74,.86],np.float32); low=np.array([.80,.86,.97],np.float32)
v=ss(yy,120,480)[...,None]; col=top*(1-v)+low*v
g=im.mean(2,keepdims=True)
cr=im*.62+g*.38                                   # less colour with distance
cr=cr*np.array([1.06,.99,.97],np.float32)
k=.32+.20*ss(yy,230,490)[...,None]
soft=cv2.GaussianBlur(cr,(0,0),.9)*.6+cr*.4
cr=soft*(1-k)+col*k
out=im*(1-a)+cr*a
# forest in front stays in front
hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV); lum=im.mean(2)
f=((yy>455)&((lum<.56)|(hsv[...,1]>.42))&(a[...,0]<.5)).astype(np.uint8)
f[:, :]=cv2.morphologyEx(f,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))
n,l,s,_=cv2.connectedComponentsWithStats(f); f=(l==1+np.argmax(s[1:,4])).astype(np.uint8)
f[560:]=1
side=((xx<275)|(xx>1062)).astype(np.float32)
f=cv2.GaussianBlur(np.maximum(f.astype(np.float32),0),(0,0),1.3)
# mist: thick at the feet, thin strips across the belly
n1=fbm(330,46,5); n2=fbm(260,30,11)
inx=ss(xx,150,330)*(1-ss(xx,1040,1200))
m1=ss(yy,385,500)*(.44+.9*(n1-.35))
m2=np.exp(-((yy-335-26*np.sin(xx/170))/26)**2)*ss(n2,.46,.66)*.62
m3=np.exp(-((yy-428-14*np.sin(xx/120+1))/22)**2)*ss(n1,.42,.62)*.42
m=np.clip(1-(1-np.clip(m1,0,.93))*(1-m2)*(1-m3),0,.93)*inx*(1-f)
m=cv2.GaussianBlur(m,(0,0),2)[...,None]
mc=np.array([.86,.90,.985],np.float32)*(1-.10*(1-n1[...,None]))
out=out*(1-m)+mc*m
# a little of it creeps over the first treetops
c=(np.exp(-((yy-512)/20)**2)*ss(fbm(210,26,3),.47,.68)*.55*inx)[...,None]
out=out*(1-c)+mc*c
# the birds and the eye come back
b=cv2.imread('pictures/8_giant_flow.png').astype(np.float32)/255
bw=np.zeros((H,W),np.float32); bw[280:348,550:680]=1
bw*=ss(b.min(2)-cv2.GaussianBlur(b.min(2),(0,0),6),.12,.25); out=out*(1-bw[...,None])+bw[...,None]*.99
e=np.exp(-(((xx-977)/9)**2+((yy-261)/7)**2))[...,None]
out=out*(1-e*.8)+b*e*.8; out+=np.exp(-(((xx-977)/13)**2+((yy-261)/11)**2))[...,None]*np.array([.05,.16,.24])
r=np.random.default_rng(1); out+=r.normal(0,.004,(H,W,1))
cv2.imwrite('pictures/8_giant_start.png',(np.clip(out,0,1)*255+.5).astype(np.uint8))
