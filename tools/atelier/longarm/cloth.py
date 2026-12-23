# the cloak's cloth and the night floor.  python3 cloth.py
import numpy as np,cv2,os
from bk import *
OUT=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../assets/models/blender/longarm/'))+'/'
NS=11;H=1024;Wc=128;g=np.random.default_rng(11);img=np.zeros((H,Wc*NS,4),F)      # one column per strip, v runs down
def P3(x,y,z=0.): return np.stack([x.ravel(),y.ravel(),np.full(x.size,z)],1).astype(F)
for s in range(NS):
    X,Y=np.meshgrid((np.arange(Wc)+.5)/Wc*2-1,(np.arange(H)+.5)/H);q=P3(X*.22,Y*3.2,s*3.7);n=lambda sz,o=0:noise(q,sz,o+s).reshape(H,Wc);fb=lambda sz,o=0:fbm(q,sz,o+s).reshape(H,Wc)
    fold=.5+.5*np.sin(X*(5.5+g.uniform(-1,1))+g.uniform(0,6)+1.8*(fb(.5,3)-.5)*4);L=.16+.42*fold+(fb(.35)-.5)*.5-(.22*Y)+.10*(1-Y)
    c=ramp(np.clip(L,0,1).ravel(),'#0b0308','#22070e','#400c13','#5e1418','#7a2620').reshape(H,Wc,3)
    wv=noise(q*A(1,.22,1),.012,5).reshape(H,Wc)*.5+noise(q*A(.22,1,1),.012,9).reshape(H,Wc)*.5;c*=(.80+.40*wv)[...,None]
    dirt=ss(.45,1.,Y+(fb(.25,7)-.5)*.6)[...,None];c=c*(1-.55*dirt)+np.array([.055,.040,.052])*.55*dirt
    stain=ss(.62,.72,fb(.4,12))[...,None];c=c*(1-.5*stain)
    # edges: whole near the top, chewed further down, ends in threads
    cut=.10+.22*g.random();e=.97-(.10+.55*ss(cut,1.,Y)**1.4)*(.35+.65*fb(.22,20))-.20*ss(.35,1.,Y)*np.abs(noise(q*A(1,.35,1),.05,31).reshape(H,Wc)-.3);th=noise(q*A(1,.03,1),.010,40).reshape(H,Wc);end=1-.16*fb(.09,50)-.22*th*ss(.0,1.,Y)-.10*np.abs(X+g.uniform(-.4,.4))
    a=ss(-.02,.02,e-np.abs(X)+.05*(th-.5))*ss(-.004,.004,end-Y);hole=ss(.70,.74,fb(.17,60)+.12*ss(.3,1,Y)-.04);a=a*(1-hole);burn=np.clip(1-np.minimum((e-np.abs(X))/.16,(end-Y)/.05),0,1)[...,None];c=c*(1-.55*burn)+np.array([.03,.02,.03])*.55*burn
    img[:,s*Wc:(s+1)*Wc,:3]=np.clip(c,0,1);img[:,s*Wc:(s+1)*Wc,3]=a
cv2.imwrite(OUT+'cloth.webp',(img[:,:,[2,1,0,3]]*255+.5).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,86])
# ---- the floor: old flagstones at night, 8 m a tile, no seam
N=1024;n=11;pt=(np.stack(np.meshgrid(np.arange(n),np.arange(n),indexing='ij'),-1).reshape(-1,2)+.5+g.uniform(-.34,.34,(n*n,2)))/n;t=cKDTree(pt,boxsize=1.);X,Y=np.meshgrid((np.arange(N)+.5)/N,(np.arange(N)+.5)/N);q2=np.stack([X.ravel(),Y.ravel()],1)
per=lambda s,o:(lambda k:noise(np.stack([q2[:,0]*48/ (48/k) ,q2[:,1]*k,np.full(len(q2),o)],1).astype(F),1.,0.))(s)
def pn(k,o): return noise(np.stack([q2[:,0]*k,q2[:,1]*k,np.full(len(q2),o*1.7)],1).astype(F),k/48.*1. if 0 else 1.,0.) if 48%k==0 else None
def tile(k,seed):
    a=np.random.default_rng(seed).random((k,k));a=np.pad(a,1,mode='wrap')[:, :];return cv2.resize(a.astype(F),None,fx=N/k,fy=N/k,interpolation=cv2.INTER_CUBIC)[int(N/k):int(N/k)+N,int(N/k):int(N/k)+N].ravel()
w=np.stack([tile(16,1)-.5,tile(16,2)-.5],1)*.018+np.stack([tile(64,3)-.5,tile(64,4)-.5],1)*.006;d,i=t.query((q2+w)%1.,k=2,workers=-1);edge=(d[:,1]-d[:,0])*n;tone=g.random(n*n)[i[:,0]];hue=g.random(n*n)[i[:,0]]
b=.5*tile(8,5)+.3*tile(32,6)+.2*tile(128,7);L=.30+.30*(tone-.5)+.50*(b-.5)+.16*ss(.05,.28,edge)*ss(.5,.25,edge);c=ramp(np.clip(L,0,1),'#1d1b38','#34345a','#4d4f78','#6b6e96','#9296b4');c=mix(c,'#5c4a70',hue*.35);c=mix(c,'#0b0a1f',ss(.15,.03,edge)*.92);c=mix(c,'#1f4a4a',ss(.60,.72,tile(24,8)*.6+tile(96,9)*.4)*ss(.30,.08,edge)*.8)
c=c*(.90+.2*tile(256,10))[:,None];cv2.imwrite(OUT+'floor.webp',(c.reshape(N,N,3)[:,:,::-1]*255).clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,82]);cv2.imwrite('/tmp/cl.png',cv2.resize(np.dstack([img[:,:,2],img[:,:,1],img[:,:,0]])*img[:,:,3:]*255+60*(1-img[:,:,3:]),(1100,800)))
print({f:os.path.getsize(OUT+f)//1024 for f in os.listdir(OUT)})
