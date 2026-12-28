"""The title logo: the same Fraunces word in gold, now with a soft bevel, one dark outline round the whole word and a tiny
lighthouse top for the dot of the i. Writes assets/art/logo-night.webp.
   python3 logo.py                the old name          python3 logo.py Evershore logo-evershore.webp          the demo's: no i in it, so the lighthouse stands on the h"""
import sys, numpy as np, cv2
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
ROOT=Path(__file__).resolve().parents[3]; S=880; PAD=150; WORD=sys.argv[1] if len(sys.argv)>1 else 'Tidefall'; FILE=sys.argv[2] if len(sys.argv)>2 else 'logo-night.webp'; TOP=0 if 'i' in WORD else 130      # drawn at double size, then halved
f=ImageFont.truetype(str(ROOT/'assets/fonts/Fraunces_700Bold.ttf'),S); W=int(f.getlength(WORD)*1.0); im=Image.new('L',(W+2*PAD,int(S*1.18)+PAD+TOP),0); x=PAD; mask=np.zeros((im.height,im.width),np.uint8)
word=WORD; ibox=None
for k,ch in enumerate(word):
    g=Image.new('L',im.size,0); ImageDraw.Draw(g).text((x,PAD*.55+TOP),ch,font=f,fill=255); a=np.array(g)
    if ch=='i':   # take the dot off
        n,lab,st,ce=cv2.connectedComponentsWithStats((a>127).astype(np.uint8)); parts=sorted(range(1,n),key=lambda q:st[q][1]); d=parts[0]; ibox=st[d][:4]; stem=st[parts[-1]][:4]; a[cv2.dilate((lab==d).astype(np.uint8),np.ones((5,5)))>0]=0
    mask=np.maximum(mask,a); x+=f.getlength(word[k:k+2])-f.getlength(word[k+1:k+2])-.055*S if k<len(word)-1 else 0
if ibox is None:   # on top of the h: the middle of its tall stem
    k=word.index('h'); g=Image.new('L',im.size,0); X=PAD+sum(f.getlength(word[j:j+2])-f.getlength(word[j+1:j+2])-.055*S for j in range(k)); ImageDraw.Draw(g).text((X,PAD*.55+TOP),'h',font=f,fill=255); a=np.array(g); top=np.where(a.max(1)>127)[0][0]; cols=np.where(a[top+150]>127)[0]; ibox=(int(cols.mean()-73),top-138,146,146)
H,W=mask.shape; bx,by,bw,bh=ibox; cx=bx+bw/2; base=by+bh*1.02; u=bw/100.                     # u = one hundredth of the old dot
def poly(pts): m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[np.round(np.array([(cx+a*u,base-b*u) for a,b in pts])*16).astype(np.int32)],255,cv2.LINE_AA,4); return m
t=np.linspace(0,np.pi,30)
gallery=poly([(-45,-2),(47,-2),(50,12),(-48,12)]); room=poly([(-34,12),(34,12),(34,58),(-34,58)]); cap=poly([(-46,58)]+[(-46*np.cos(q),66+44*np.sin(q)**.9) for q in t]+[(46,58)]); knob=poly([(9*np.cos(q),118+11*np.sin(q)) for q in np.linspace(0,6.28,24)])
gold=np.maximum.reduce([mask,gallery,knob]); solid=np.maximum.reduce([gold,room,cap])
def bevel(m,w):
    d=cv2.distanceTransform((m>127).astype(np.uint8),cv2.DIST_L2,5); q=np.clip(d/w,0,1); h=np.sqrt(np.clip(1-(1-q)**2,0,1)).astype(np.float32)*w; h=cv2.GaussianBlur(h,(0,0),w*.16)
    gx=cv2.Sobel(h,cv2.CV_32F,1,0,ksize=3)/8; gy=cv2.Sobel(h,cv2.CV_32F,0,1,ksize=3)/8; n=np.sqrt(gx*gx+gy*gy+1); L=np.array([-.42,-.74,.53]); L/=np.linalg.norm(L)
    lit=(-gx*L[0]-gy*L[1]+L[2])/n; return lit,L[2]
c=lambda s:np.array(list(bytes.fromhex(s)),np.float32)
def ramp(v,stops): xs=[a for a,_ in stops]; cs=np.array([c(b) for _,b in stops]); return np.stack([np.interp(v,xs,cs[:,i]) for i in range(3)],-1).astype(np.float32)
yy=np.mgrid[:H,:W][0].astype(np.float32); ys=np.where(mask.max(1)>127)[0]; v=(yy-ys[0])/(ys[-1]-ys[0])
lit,flat=bevel(gold,23); face=ramp(v,[(0,'fff6d2'),(.38,'ffdf94'),(.70,'f2ae4b'),(1,'cf7f2e')]); e=lit-flat
img=face*(1+np.clip(e,-1,0)[...,None]*np.array([.62,.86,1.05]))+np.clip(e,0,1)[...,None]*np.array([150,170,190])*1.15
lc,fl=bevel(cap,20); teal=ramp(np.clip((yy-(base-112*u))/(56*u),0,1),[(0,'7ff0e6'),(.5,'1fa9c4'),(1,'12608f')]); ec=(lc-fl)[...,None]; teal=teal*(1+np.clip(ec,-1,0)*.8)+np.clip(ec,0,1)*150
A=lambda m:(m.astype(np.float32)/255)[...,None]
img=img*(1-A(cap))+teal*A(cap); xx=np.mgrid[:H,:W][1]; q=np.hypot((xx-cx)/(34*u),(yy-(base-35*u))/(30*u)); glow=ramp(q,[(0,'ffffff'),(.55,'fff3b8'),(1.2,'ffb347')]); bars=(np.abs(xx-cx+17*u)<2.6*u)|(np.abs(xx-cx-17*u)<2.6*u); glow[bars]=c('8a4a20'); img=img*(1-A(room))+glow*A(room)
# one outline round everything
grow=lambda r:np.clip(r-cv2.distanceTransform((solid<128).astype(np.uint8),cv2.DIST_L2,5)+.5,0,1)
o1=grow(15); line=ramp(v,[(0,'6b2f35'),(1,'3a1232')]); al=A(solid); out=line*(1-al)+np.clip(img,0,255)*al; a1=np.maximum(o1,al[...,0])
sh=cv2.GaussianBlur(np.roll(a1,14,0),(0,0),16)*.62; aa=a1+sh*(1-a1); rgb=(out*a1[...,None]+c('060a36')*(sh*(1-a1))[...,None])/np.maximum(aa,1e-4)[...,None]
# a short soft beam to each side of the little lamp, over the sky only
dx=np.abs(xx-cx)/(230*u); dy=np.abs(yy-(base-36*u)+ (xx-cx)*.10)/(u*(9+dx*46)); ray=np.clip(1-dx,0,1)**1.5*np.clip(1-dy,0,1)**1.2*.75*(1-a1); a2=aa+ray*(1-aa); rgb=(rgb*(aa*(1-ray))[...,None]+c('ffe7a0')*ray[...,None])/np.maximum(a2,1e-4)[...,None]*1.0
a2=np.clip(aa*(1-ray)+ray,0,1)
F=np.dstack([rgb*a2[...,None],a2*255]); r=np.where(a2.max(1)>.02)[0]; q=np.where(a2.max(0)>.02)[0]; F=F[r[0]:r[-1]+1,q[0]:q[-1]+1]; F=cv2.resize(F,(1560,round(F.shape[0]*1560/F.shape[1])),interpolation=cv2.INTER_AREA)
k=np.maximum(F[:,:,3:]/255,1e-4); F[:,:,:3]/=k; Image.fromarray(F.clip(0,255).astype(np.uint8),'RGBA').save(ROOT/'assets/art'/FILE,quality=88,method=6); print(F.shape,(ROOT/'assets/art'/FILE).stat().st_size)
b=np.zeros((*F.shape[:2],3))+np.array([60,58,150]); al=F[:,:,3:]/255; Image.fromarray((b*(1-al)+F[:,:,:3]*al).clip(0,255).astype(np.uint8)).save('/tmp/logo.jpg')
