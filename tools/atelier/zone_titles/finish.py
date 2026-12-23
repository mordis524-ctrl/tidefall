"""Paint-over: haze with distance, a dark halo so the letters stand clear, glow, rich tones, soft corners."""
from stage import *
def webp(path,a,q):
    a=(np.clip(a,0,1)*255+.5).astype(np.uint8); a=a[...,[2,1,0]+([3] if a.shape[2]>3 else [])]; cv2.imwrite(str(path),a,[cv2.IMWRITE_WEBP_QUALITY,q]); return path.stat().st_size
def sharpen(a,k=.35): return a+(a-cv2.GaussianBlur(a,(0,0),1.1))*k
def finish(name,id_,RAW,OUT,G,mod):
    out={}; dep=RAW/f'{name}_depth.npy'; D=np.load(dep).astype(np.float32)[...,0]*1000 if dep.exists() else None
    if D is not None: D=D.astype(np.float32); air=D<=.01; rim=(cv2.dilate(air.astype(np.uint8),np.ones((3,3)))>0)&~air; D=np.where(air,900,np.where(rim,cv2.dilate(D,np.ones((5,5))),D)).astype(np.float32)      # edges against the open sky count as the thing in front, or they show as a dotted line
    hook=getattr(mod,'over',None)
    for k in ('full','light'):
        f=RAW/f'{name}_{k}.npy'
        if not f.exists(): continue
        c=np.load(f).astype(np.float32)[...,:3]; h,w=c.shape[:2]; m=cv2.resize(np.load(RAW/f'{name}_mask.npz')['m'],(w,h)).astype(np.float32)/255; yy,xx=np.mgrid[:h,:w].astype(np.float32); xx/=w; yy/=h; dim=1 if k=='full' else G.get('dim',.4)
        fc,f0,f1,fm=G['fog']; cam=16.6
        if D is not None:
            d=cv2.resize(D,(w,h)); a=np.clip((d-cam-f0)/(f1-f0),0,1)**.7*fm*(d<800); c=c*(1-a[...,None])+lin(hexc(fc))*G.get('fogk',1)*a[...,None]*dim
        if hook: c=hook(c,D if D is None else cv2.resize(D,(w,h)),xx,yy,m,k)
        ac,ak,ar=G['aura']; out_=1-np.clip(m*1.0,0,1); near=cv2.resize(cv2.GaussianBlur(cv2.resize(cv2.dilate(m,np.ones((5,5))),(w//4,h//4)),(0,0),w/4*.022),(w,h)); near=np.clip(near*1.5,0,1)*ak; front=1.0 if D is None else step(15,17.5,cv2.resize(D,(w,h))); near=near*front; c=c*(1-near[...,None])+c*lin(hexc(ac))*2.2*near[...,None]
        c=bloom(c,G.get('bloom',.12),G.get('thr',.85)); p=tone(c,G['exposure']*(1 if k=='full' else G.get('lightk',1)),G.get('sat',1.08)); q_=G.get('contrast',0); p=np.clip(p+q_*(p-.52)*4*p.max(-1,keepdims=True)*(1-p.min(-1,keepdims=True))*.6,0,1); r=np.hypot((xx-.5)*1.0,(yy-.5)*.85); vg=1-G.get('vignette',.38)*step(.36,.68,r); p=p*vg[...,None]+hexc(G.get('corner','0a1440'))*(1-vg[...,None])*.5
        p=sharpen(p); out[k]=p
        cv2.imwrite(str(RAW/f'{name}_{k}.png'),(np.clip(p,0,1)*255).astype(np.uint8)[...,::-1]); 
        n=webp(OUT/(id_+('' if k=='full' else '-light')+'.webp'),p,G.get('q',84) if k=='full' else 74); print(k,p.shape,n//1024,'KB')
    f=RAW/f'{name}_small.npy'
    if f.exists():
        c=np.load(f).astype(np.float32); a=np.clip(c[...,3:],0,1); q=np.where(a>1e-3,c[...,:3]/np.maximum(a,1e-3),0); p=tone(q,G['exposure'],G.get('sat',1.08)); p=sharpen(p,.3); A=a[...,0]; h,w=A.shape
        gl=cv2.GaussianBlur(cv2.dilate(A,np.ones((3,3))),(0,0),w*.012)*.75; gl=np.clip(gl,0,1); al=A+gl*(1-A); col=(p*A[...,None]+hexc(ac)*.55*(gl*(1-A))[...,None])/np.maximum(al,1e-3)[...,None]; r=np.where(al.max(1)>.02)[0]; s=np.where(al.max(0)>.02)[0]; o=np.dstack([col,al])[r[0]:r[-1]+1,s[0]:s[-1]+1]
        H,W=o.shape[:2]; pm=o.copy(); pm[...,:3]*=pm[...,3:]; W2=min(W,900); pm=cv2.resize(pm,(W2,round(H*W2/W)),interpolation=cv2.INTER_AREA); pm[...,:3]/=np.maximum(pm[...,3:],1e-3); n=webp(OUT/(id_+'-small.webp'),pm,84); print('small',pm.shape,n//1024,'KB')
        bg=np.zeros((*pm.shape[:2],3))+hexc('6a7fa0'); cv2.imwrite(str(RAW/f'{name}_small.png'),((bg*(1-pm[...,3:])+pm[...,:3]*pm[...,3:]).clip(0,1)*255).astype(np.uint8)[...,::-1])
