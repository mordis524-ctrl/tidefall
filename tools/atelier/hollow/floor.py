"""THE PAINTED GROUND OF GLIMMERHOLLOW.  node dump.mjs (writes layout.json), then  python3 floor.py layout.json <out folder>
  floor.webp  the whole cave from above, colors only (BOX, PX pixels a meter): worn trails, moss, dust under the crystals, dark rims
  vein.webp   gray: where light runs through the ground (it glows by itself)
  slab.webp   one tile of 6 m: red = light and shade of broken slabs, green = the joints, blue = one number per slab
BOX must match FLOOR in js/data/hollowLook.js."""
import sys,json,numpy as np,cv2
from scipy.ndimage import distance_transform_edt as edt
from scipy.spatial import cKDTree
L=json.load(open(sys.argv[1])); OUT=sys.argv[2]; BOX=(-56,-39,20,65); PX=24; W=int((BOX[2]-BOX[0])*PX); H=int((BOX[3]-BOX[1])*PX); F=np.float32
rng=np.random.default_rng(3)
def hexc(h): h=h.lstrip('#'); return np.array([int(h[i:i+2],16)/255 for i in(0,2,4)],F)
def ramp(t,*c): c=np.stack([hexc(x) for x in c]); t=np.clip(t,0,1)*(len(c)-1); i=np.minimum(t.astype(int),len(c)-2); f=(t-i)[...,None]; return c[i]*(1-f)+c[i+1]*f
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def mix(a,b,t): t=np.clip(t,0,1)[...,None]; return a*(1-t)+(hexc(b) if isinstance(b,str) else b)*t
def nz(cell,seed,h=H,w=W,wrap=False):   # soft noise, `cell` pixels wide
    r=np.random.default_rng(seed); a=int(np.ceil(h/cell))+(0 if wrap else 3); b=int(np.ceil(w/cell))+(0 if wrap else 3); g=r.random((a,b)).astype(F)
    if wrap: g=np.pad(g,3,mode='wrap'); big=cv2.resize(g,None,fx=cell,fy=cell,interpolation=cv2.INTER_CUBIC); o=int(3*cell); return big[o:o+h,o:o+w]
    return cv2.resize(g,None,fx=cell,fy=cell,interpolation=cv2.INTER_CUBIC)[int(cell):int(cell)+h,int(cell):int(cell)+w]
fb=lambda c,s:nz(c,s)*.55+nz(max(2,c/2.1),s+7)*.3+nz(max(2,c/4.3),s+13)*.15
P=lambda p:np.array([[(x-BOX[0])*PX,(z-BOX[1])*PX] for x,z in p],np.int32)
def dabs(img,size,seed):   # flat strokes of a brush: every point takes the color of the stroke it lies on
    r=np.random.default_rng(seed); n=int(H*W/size**2*1.4); pt=r.random((n,2))*[W,H]; X,Y=np.meshgrid(np.arange(W),np.arange(H)); a=.6; q=np.stack([X*np.cos(a)+Y*np.sin(a),(-X*np.sin(a)+Y*np.cos(a))*1.9],-1).reshape(-1,2); p2=np.stack([pt[:,0]*np.cos(a)+pt[:,1]*np.sin(a),(-pt[:,0]*np.sin(a)+pt[:,1]*np.cos(a))*1.9],1)
    _,i=cKDTree(p2).query(q,workers=2); c=img[np.clip(pt[i,1].astype(int),0,H-1),np.clip(pt[i,0].astype(int),0,W-1)]; return c.reshape(img.shape)
# ---------- masks ----------
m=np.zeros((H,W),np.uint8)
for r in L['rooms']: cv2.fillPoly(m,[P(r['poly'])],1)
for p in L['paths']:
    for q in p['polys']: cv2.fillPoly(m,[P(q)],1)
inn=edt(m).astype(F)/PX; out=edt(1-m).astype(F)/PX
trail=np.zeros((H,W),np.uint8); C={r['id']:r['c'] for r in L['rooms']}; ends={'hush':('dawn','small'),'drip':('small','crab'),'bright':('crab','bend'),'final':('bend','end'),'gap':('bend','dawn'),'unlit':()}
for p in L['paths']:
    if p['secret']: continue
    a,b=ends[p['id']]; pts=[C[a]]+p['mid']+[C[b]]; cv2.polylines(trail,[P(pts)],False,1,int(1.5*PX),cv2.LINE_AA)
tr=cv2.GaussianBlur((trail>0).astype(F),(0,0),PX*.55)
# ---------- color ----------
n1=fb(PX*4.2,1); n2=fb(PX*1.5,2); n3=fb(PX*.5,3)
val=.40+(n1-.5)*.42+(n2-.5)*.26+.13*tr-.30*ss(1.9,.1,inn)
c=ramp(val,'#170a3a','#2f1a68','#543498','#7e58bf','#ab86de','#d6b8f4')
c=mix(c,ramp(val+.05,'#2a0d44','#5a2274','#93459c','#c877b6','#f0b4d4'),ss(.50,.72,fb(PX*6,21))*.55)                 # rosy stretches
c=mix(c,ramp(val+.12,'#2c1c52','#6a4a90','#a883c0','#dcb8d8','#f8e0e6'),tr*.62*ss(.25,.6,n2+.3))                      # where many feet went
teal=ramp(.22+n3*.75-.12*ss(.0,1.,inn),'#052a3a','#0b5866','#1b9890','#66dcb8'); mo=ss(.44,.60,fb(PX*1.1,31)-.02+.26*ss(2.2,.2,inn)-.35*tr); c=mix(c,teal,mo*.80)   # moss from the rims
c=dabs(c,PX*.30,5)*.62+c*.38
def spot(x,z): return P([(x,z)])[0]
X,Y=np.meshgrid(np.arange(W,dtype=F),np.arange(H,dtype=F)); HUE={'pink':'#ff8ae0','blue':'#8fc0ff','violet':'#c090ff','gold':'#ffd890'}
def dust(x,z,hue,R):   # chips and dust of a crystal
    global c
    px,py=spot(x,z); d=np.hypot(X-px,(Y-py)*1.1)/PX; c=mix(c,HUE[hue],ss(R,R*.2,d+.9*(n3-.5))*.30)
    for i in range(int(R*26)):
        a=rng.random()*6.28; q=R*rng.random()**.7; s=(.03+rng.random()*.09)*PX; o=np.array([px+np.cos(a)*q*PX,py+np.sin(a)*q*PX]); t=rng.random()*3.14; pol=np.array([o+s*np.array([np.cos(t+k),np.sin(t+k)])*(1.7 if k_%2 else .8) for k_,k in enumerate(np.arange(4)*1.571)],np.int32); col=hexc(HUE[hue])*rng.uniform(.55,1.05); cv2.fillPoly(c,[pol],np.clip(col,0,1).tolist(),cv2.LINE_AA)
for r in L['rooms']:
    x,z=r['c']
    for k in r['def'].get('crystals',[]): dust(x+k['at'][0],z+k['at'][1],k['hue'],2.6)
    if r['id']=='bend':
        for k in L['map']['beam']['crystals'].values(): dust(x+k['at'][0],z+k['at'][1],k['hue'],1.9)
c=np.clip(c,0,1); c[out>1.2]=hexc('#1a0c3c')
cv2.imwrite(OUT+'/floor.webp',(c[...,::-1]*255+.5).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,84])
# ---------- veins of light ----------
v=np.zeros((H,W),np.uint8)
def vein(x,z,a,n,w,depth=0):
    p=[(x,z)]
    for i in range(n): a+=rng.normal()*.38; s=rng.uniform(.5,1.0); x+=np.cos(a)*s; z+=np.sin(a)*s; p.append((x,z))
    for i in range(n): cv2.line(v,tuple(int(t) for t in spot(*p[i])),tuple(int(t) for t in spot(*p[i+1])),255,max(1,int(round(w*PX*(1-i/n*.85)))),cv2.LINE_AA)
    if depth<2:
        for i in range(2,n,3):
            if rng.random()<.7: vein(*p[i],a+rng.choice([-1,1])*rng.uniform(.6,1.2),max(3,n//2),w*.55,depth+1)
for r in L['rooms']:
    n=5 if r['id']!='end' else 9
    for i in range(n): a=i/n*6.283+rng.random()*.8; vein(r['c'][0]+np.cos(a)*r['rx']*.98,r['c'][1]+np.sin(a)*r['rz']*.98,a+3.14+rng.normal()*.5,int(rng.integers(5,9)),.085)
g=v.astype(F)/255; g=np.maximum(cv2.GaussianBlur(g,(0,0),PX*.03),cv2.GaussianBlur(g,(0,0),PX*.22)*.55)*(.55+.9*n2)*(1-.55*ss(.4,.9,tr)); g[inn<=0]*=.3
cv2.imwrite(OUT+'/vein.webp',(np.clip(cv2.resize(g,(W//2,H//2),interpolation=cv2.INTER_AREA),0,1)*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,80])
# ---------- one tile of broken slabs ----------
S=1024; N=46; r=np.random.default_rng(11); pt=[]
while len(pt)<N:
    q=r.random(2)*S
    if all(np.hypot(*(np.abs((q-p+S/2)%S-S/2)))>S*.098 for p in pt): pt.append(q)
pt=np.array(pt); al=np.concatenate([pt+[a*S,b*S] for a in(-1,0,1) for b in(-1,0,1)]); w1=nz(S/8,41,S,S,True); w2=nz(S/8,42,S,S,True); w3=nz(S/32,43,S,S,True); w4=nz(S/32,44,S,S,True); X,Y=np.meshgrid(np.arange(S),np.arange(S)); q=np.stack([X+(w1-.5)*70+(w3-.5)*22,Y+(w2-.5)*70+(w4-.5)*22],-1).reshape(-1,2)
d,i=cKDTree(al).query(q,k=2,workers=2); near=al[i[:,0]]; far=al[i[:,1]]; e=((d[:,1]**2-d[:,0]**2)/(2*np.linalg.norm(far-near,axis=1))).reshape(S,S).astype(F); idn=(i[:,0]%N).reshape(S,S); nd=((far-near)/np.linalg.norm(far-near,axis=1)[:,None]).reshape(S,S,2)
j=6+9*nz(S/16,45,S,S,True); on=ss(j-2.5,j+3.5,e); lit=-(nd[...,0]*.45+nd[...,1]*.89)      # the light comes from the top of the picture
rr=np.random.default_rng(5).random(N)[idn]; tone=.50+(rr-.5)*.20+(nz(S/16,46,S,S,True)-.5)*.16+(nz(S/64,47,S,S,True)-.5)*.10
bev=ss(26,5,e-j)*on; tone+=bev*np.where(lit>0,lit*.30,lit*.22); edge=ss(5,1.5,np.abs(e-j-4.5))*(lit>.15)*ss(.35,.6,nz(S/32,48,S,S,True)); tone+=edge*.24
off=((q-near).reshape(S,S,2)); tone+=(-off[...,1]*.0011-off[...,0]*.0005)
# cracks and chips inside a slab
cr=np.zeros((S,S),np.uint8); hl=np.zeros((S,S),np.uint8)
for k in range(38):
    x,y=r.random(2)*S; a=r.random()*6.28; pts=[(x,y)]
    for _ in range(r.integers(3,7)): a+=r.normal()*.6; s=r.uniform(14,34); x+=np.cos(a)*s; y+=np.sin(a)*s; pts.append((x,y))
    for ox in(-S,0,S):
        for oy in(-S,0,S):
            p=np.array([(u+ox,w+oy) for u,w in pts],np.int32); cv2.polylines(cr,[p],False,255,int(r.integers(2,5)),cv2.LINE_AA); cv2.polylines(hl,[p+[1,4]],False,255,2,cv2.LINE_AA)
tone+=hl/255*.14*on; tone-=cr/255*.26*on
tone=np.where(on<1,tone*on+(.10+.10*w3)*(1-on),tone); img=np.stack([np.clip(tone,0,1),1-on,rr],-1); cv2.imwrite(OUT+'/slab.webp',(img[...,::-1]*255+.5).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,88])
import os; print({f:os.path.getsize(OUT+'/'+f)//1024 for f in('floor.webp','vein.webp','slab.webp')},W,H)
