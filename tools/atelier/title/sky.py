"""The painted night sky: one wide picture of our own, all from noise and color ramps (no photo in it).
  python3 tools/atelier/title/sky.py [preview.jpg]      about a minute; writes assets/models/blender/title/sky.webp
Across: -52..52 degrees from straight ahead. Up: -1..44 degrees. The sharp stars and the moon are drawn live (js/title/night/sky.js)."""
import sys, numpy as np, cv2
from pathlib import Path
OUT=Path(__file__).resolve().parents[3]/'assets/models/blender/title/sky.webp'
W,H=4096,1792; A0,A1,E0,E1=-52.,52.,-1.,44.; PPD=W/(A1-A0)
az=np.linspace(A0,A1,W,dtype=np.float32)[None].repeat(H,0); el=np.linspace(E1,E0,H,dtype=np.float32)[:,None].repeat(W,1)
def step(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def lattice(seed,cx,cy):
    """smooth noise 0..1 with bumps of cx by cy degrees"""
    r=np.random.default_rng(seed); w,h=int(104/cx)+5,int(45/cy)+5; g=r.random((h,w)).astype(np.float32); X=((az-A0)/cx+1.5); Y=((E1-el)/cy+1.5); return cv2.remap(g,X,Y,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
def fbm(seed,size,octaves,stretch=1.,gain=.5,ridge=False):
    s=0;k=1;n=0
    for o in range(octaves):
        v=lattice(seed*31+o,size*stretch/2**o,size/2**o); v=1-np.abs(2*v-1)*1.25 if ridge else v; s=s+k*v;n+=k;k*=gain
    return s/n
def warp(img,dx,dy): X=(az-A0+dx)*PPD; Y=(E1-el+dy)*PPD; return cv2.remap(img,X,Y,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
def turn(img,deg):   # tilt a layer so its strokes run along the star band
    M=cv2.getRotationMatrix2D((W*.5,H*.6),deg,1); return cv2.warpAffine(img,M,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
C=lambda s:np.array(list(bytes.fromhex(s)),np.float32)/255
def ramp(v,stops): xs=[a for a,_ in stops]; cs=np.array([C(b) for _,b in stops]); return np.stack([np.interp(v,xs,cs[:,i]).astype(np.float32) for i in range(3)],-1)
mix=lambda a,b,t:a+(b-a)*(t[...,None] if np.ndim(t)==2 else t)
blur=lambda a,s:cv2.GaussianBlur(a,(0,0),s*PPD) if s*PPD<30 else cv2.resize(cv2.GaussianBlur(cv2.resize(a,(W//8,H//8),interpolation=cv2.INTER_AREA),(0,0),s*PPD/8),(W,H),interpolation=cv2.INTER_CUBIC)

# ---- the air: mint and teal on the right, peach and rose on the left, clear blue, indigo at the top
w1=fbm(1,14,5)-.5; w2=fbm(2,18,4,1.6)-.5
e=el+w1*7*step(0,8,el)
side=step(-17,9,az+w2*20-el*.30)
left=ramp(e,[(-1,'ffe2c0'),(2,'ffc4a6'),(5,'ff9a9c'),(8.5,'fb7fae'),(12,'bd68c6'),(15.5,'6a4eb4'),(20,'33348a'),(26,'1a1f60'),(33,'10123f'),(44,'090a2a')])
right=ramp(e,[(-1,'dffbe4'),(2,'b2f3da'),(5.2,'76e2d2'),(8.6,'41bdd2'),(12,'2a8bd0'),(15.5,'2462b6'),(20,'1f3f92'),(26,'182463'),(33,'101440'),(44,'090a2a')])
sky=mix(left,right,side); sky=mix(sky,C('ffe9dc'),4*side*(1-side)*step(9,0,el)*.80); del left,right,e,w1
wash=fbm(3,16,5); sky=mix(sky,C('4a2a92'),step(.40,.85,wash)*.45*step(9,18,el)); sky=mix(sky,C('1c7fc0'),step(.40,.85,fbm(4,15,5))*.40*step(7,14,el)*(1-step(20,32,el)))

# ---- the star band: s runs along it, d across it (degrees); it arches a little
B0=(-7.6,9.2); T=float(np.deg2rad(17.5)); co,si=float(np.cos(T)),float(np.sin(T)); s=(az-B0[0])*co+(el-B0[1])*si; d=-(az-B0[0])*si+(el-B0[1])*co
d=d+.0042*(s-20)**2-1.2; wx,wy=(fbm(5,9,6)-.5)*9,(fbm(6,9,6)-.5)*9
norm=lambda q:(q-q.mean())/q.std()
dw=d+(fbm(7,12,6,1,.55)-.5)*6; wide=3.7+1.6*step(10,34,s)+1.0*step(6,-8,s)
prof=np.exp(-(dw/wide)**2); halo=np.exp(-(np.where(d<0,d*.72,d)/(wide*2.0))**2)
fade=step(-25,-7,s)*step(1.5,9,el+w2*6)*(1-.34*step(10,15,s)*(1-step(20,27,s)))     # quieter behind the castle and the lighthouse, gone before the buttons
big=norm(warp(turn(fbm(9,7.5,9,1.8,.60),17.5),wx*.6,wy*.6)); puff=norm(warp(turn(fbm(8,3.0,9,1.3,.68),17.5),wx*.5,wy*.5)); wisps=norm(warp(turn(fbm(10,3.4,9,3.6,.70,True),17.5),wx*.8,wy*.8))
billow=puff; rose=step(18,-12,s+w2*24)
# how bright the band is: a wide range, from a breath of haze to a glowing heart
glow=fade*(halo*.30+prof*.52+prof*.72*np.exp(big*.50+puff*.44+wisps*.24-.12))
lx=blur(glow,.12); up=np.roll(lx,(-int(.45*PPD),int(.18*PPD)),(0,1)); shade=np.clip((lx-up)*1.5,-.6,.8); glow=glow*(1+shade*.75)       # each cloud lit from below, by the horizon
# dust: thin veils and thick torn lanes in front of the light; it swallows blue first, so its edges go warm
r1=norm(warp(turn(fbm(11,8,9,2.4,.62,True),17.5),wx*.8,wy*.8)); r2=norm(warp(turn(fbm(12,3.4,9,2.4,.66,True),17.5),wx,wy)); blob=norm(warp(turn(fbm(13,4.6,9,1.5,.62),17.5),wx*.7,wy*.7))
lane=np.exp(-((dw-.35)/(wide*.50))**2); near=np.exp(-((dw-.35)/(wide*1.05))**2); thick=np.exp(np.clip(r1*.70+blob*.80+lane*1.35-1.55,-6,2.2))*near+np.exp(np.clip(r2*1.15+blob*.4-1.7,-6,1.2))*prof*.8
thick=np.clip(thick,0,4)*fade; soft=halo*fade
lit=glow[...,None]*np.exp(-thick[...,None]*np.array([.62,.86,1.0],np.float32)*1.15); L=lit.mean(-1); dens=np.clip(L,0,1)
cool=ramp(np.clip(L/1.9,0,1),[(0,'2f56b8'),(.14,'5f86de'),(.30,'93aaf0'),(.48,'cfc3ee'),(.66,'f6dccf'),(.84,'fff1d6'),(1,'fffbf0')]); warmc=ramp(np.clip(L/1.9,0,1),[(0,'7a3fa6'),(.14,'a968cc'),(.30,'d790cf'),(.48,'f6b2c0'),(.66,'ffd2bd'),(.84,'ffead0'),(1,'fffaf0')]); band=mix(cool,warmc,rose); del cool,warmc
tone=lit/np.maximum(L,1e-4)[...,None]; band=band*(.45+.55*np.clip(tone,.6,1.35)); cover=1-np.exp(-L*1.55)
ink=mix(mix(C('18235c'),C('40246c'),rose),C('6a3a68'),np.clip(.18+blob*.18,0,.5)); veil=(1-np.exp(-thick*.95))*np.clip(prof*1.2+.1,0,1)*fade
sky=mix(sky,ink,veil*.80); sky=mix(sky,band,cover*.96); dust=veil; del tone,lit
# ---- small pink nebulas
def nebula(a,b,r,seed,tilt):
    global sky
    x,y=(az-a),(el-b); c_,s_=float(np.cos(tilt)),float(np.sin(tilt)); u=(x*c_+y*s_)/r; v=(-x*s_+y*c_)/(r*.55); q=np.hypot(u+wisps*.16,v+billow*.22)+(billow*.16+wisps*.20); m=np.clip(1.05-q,0,1)
    sky=1-(1-sky)*(1-C('ff5f9e')*np.clip(m*.95,0,1)[...,None])*(1-C('ffd9b8')*np.clip(m-.45,0,1)[...,None]*1.5); sky=1-(1-sky)*(1-C('8a4fe0')*(np.exp(-(q/1.5)**2)*.30)[...,None])
for n in ((9.8,20.8,1.7,1,.9),(-15.6,13.4,1.15,2,-.5),(34,25,1.6,3,.4),(3,32.4,1.9,4,2.2)): nebula(*n)
# ---- brush: a small Kuwahara filter flattens the noise into little strokes with clean edges
def brush(im,r):
    k=r+1; f=im.astype(np.float32); f2=(f*f).sum(-1); best=out=None
    for a in ((0,0),(r,0),(0,r),(r,r)):
        m=cv2.blur(f,(k,k),anchor=a,borderType=cv2.BORDER_REFLECT); q=cv2.blur(f2,(k,k),anchor=a,borderType=cv2.BORDER_REFLECT)-(m*m).sum(-1)
        if out is None: best,out=q,m
        else: w=q<best; best[w]=q[w]; out[w]=m[w]
    return out
sky=np.clip(sky,0,1); sky=brush(sky,3)*.45+sky*.55; sky=np.clip(sky+(sky-cv2.GaussianBlur(sky,(0,0),2.2))*.75*np.clip(halo*1.4,0,1)[...,None],0,1)     # crisp strokes inside the band
# ---- star dust, thick inside the band
r=np.random.default_rng(3); star=np.zeros((H,W,3),np.float32); want=np.clip(.22+dens*.35+soft*.45-dust*.40,.04,1)*step(3,13,el)
n=60000; X=r.integers(2,W-2,n); Y=r.integers(2,H-2,n); ok=r.random(n)<want[Y,X]; X,Y=X[ok],Y[ok]; t=np.array([C(k) for k in ('dfe9ff','ffffff','ffe3c4','a9ccff','ffc9d8')])[r.integers(0,5,len(X))]; star[Y,X]=t*(.25+.75*r.random((len(X),1))**2)
star=cv2.GaussianBlur(star,(0,0),.75)*4.2; sky=1-(1-sky)*(1-np.clip(star,0,1)*.8)
# keep the brightest clouds just under pure white, so their color stays and nothing glares
m=sky.max(-1,keepdims=True); top=(.90+.07*step(9,3,el))[...,None]; sky=sky*np.where(m>.70,.70+(top-.70)*np.tanh((m-.70)/(top-.70)),m)/np.maximum(m,1e-4)
sky=np.clip(sky,0,1); im=(sky[:,:,::-1]*255+r.random((H,W,1))*.9).astype(np.uint8)
for q in (94,91,88,84,80,76,72,66,60,54,48):
    cv2.imwrite(str(OUT),im,[cv2.IMWRITE_WEBP_QUALITY,q])
    if OUT.stat().st_size<690000: break
print('quality',q,OUT.stat().st_size)
if len(sys.argv)>1: cv2.imwrite(sys.argv[1],cv2.resize(im,(1600,700),interpolation=cv2.INTER_AREA))
