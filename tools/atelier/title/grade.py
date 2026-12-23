"""Turn the raw bake into finished paint: colors, shore map, places. Quick to run again after changing a number.
  python3 tools/atelier/title/grade.py <raw folder>"""
import sys,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
import numpy as np, cv2, kit, layout
RAW=Path(sys.argv[1]); OUT=Path(__file__).resolve().parents[3]/'assets/models/blender/title'; OUT.mkdir(exist_ok=True,parents=True)
COOL=np.array([1.0,1.06,1.22])*.98; WARM=np.array([1.12,.92,.72])*1.0; FLOOR=np.array([.05,.045,.13])
places={'trees':json.loads((Path(__file__).parent/'trees.json').read_text())}; segs=[]
for f in sorted(RAW.glob('*.npz')):
    d=np.load(f); V,F,base,glow,pal,val,cool,warm=[d[k].astype(float) if k!='F' else d[k] for k in ('V','F','base','glow','pal','val','cool','warm')]
    lum=(cool.sum(1)+warm.sum(1)); 
    L=cool*COOL; warm=warm*WARM; w=warm/(1+.28*warm.max(1,keepdims=True))            # lamplight rolls off softly, never a white blot
    green=np.isin(pal,[kit.PAL.index(k) for k in ('grass','ivy')]); stone=pal==kit.PAL.index('cliff'); mixg=(.62*green+.42*stone)[:,None]; g0=L@np.array([.35,.5,.15]); L=L*(1-mixg)+g0[:,None]*np.array([.93,1.04,1.10])*mixg   # greens stay green and the cliffs keep their rose in blue light
    c=base*(L+w)+base**.6*FLOOR                                                         # the floor keeps the darkest shade a rich violet
    t=np.clip((kit.fbm(V*np.array([.16,.30,.16])+40,2)-.5)*3.2+.5+.12*(V[:,1]>3),0,1)[:,None]; c=np.where(stone[:,None],c*((1-t)*np.array([.74,1.02,1.10])+t*np.array([1.24,.96,.94])),c)   # cool and rosy patches in the rock
    c=c*1.12; m=c.max(1,keepdims=True); c=np.where(m>.62,c*(.62+(1-.62)*np.tanh((m-.62)/(1-.62)))/np.maximum(m,1e-6),c)
    g=c@np.array([.25,.6,.15]); c=np.clip(g[:,None]+(c-g[:,None])*1.14,0,1)              # a little more color
    if f.stem in ('shores','lighthouse'):   # worn, paler edges on the near stones, found from the shape: points that stick out of their neighbours
        E=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]); a,b,q=V[F[:,0]],V[F[:,1]],V[F[:,2]]; fn=np.cross(b-a,q-a); vn=np.zeros_like(V); [np.add.at(vn,F[:,i],fn) for i in range(3)]; vn/=np.maximum(np.linalg.norm(vn,axis=1,keepdims=True),1e-9)
        lap=np.zeros_like(V); cnt=np.zeros(len(V)); ln=np.zeros(len(V)); dv=V[E[:,1]]-V[E[:,0]]; np.add.at(lap,E[:,0],dv); np.add.at(cnt,E[:,0],1); np.add.at(ln,E[:,0],np.linalg.norm(dv,axis=1))
        k=-(lap*vn).sum(1)/np.maximum(ln,1e-6); up=np.clip(.55+.6*vn[:,1],.1,1); w=np.clip((k-.09)/.16,0,1)*up*stone*np.clip(V[:,1]/.6,0,1); c=c+w[:,None]*(c*.55+np.array([.10,.075,.115]))
    # the glowing horizon behind everything catches the edges that turn away from the viewer: mint and teal on the right, rose on the left
    a,b,q=V[F[:,0]],V[F[:,1]],V[F[:,2]]; fn=np.cross(b-a,q-a); rn=np.zeros_like(V); [np.add.at(rn,F[:,i],fn) for i in range(3)]; rn/=np.maximum(np.linalg.norm(rn,axis=1,keepdims=True),1e-9)
    vw=np.array([0,6,46.])-V; vw/=np.linalg.norm(vw,axis=1,keepdims=True); face=(rn*vw).sum(1); edge=np.clip(1-np.abs(face),0,1)**2.6; sea=np.clip(-rn[:,1]*.5+.35,0,.6)*np.exp(-np.maximum(V[:,1],0)/7)
    sidew=np.clip((V[:,0]/np.maximum(46-V[:,2],1)+.42)/.44,0,1)[:,None]; hue=np.array([1.,.42,.52])*(1-sidew)+np.array([.30,.92,.88])*sidew; openx=np.clip(cool.mean(1)/.5,.15,1); turn=np.clip(.55+.45*np.where(sidew[:,0]>.5,rn[:,0],-rn[:,0]),.1,1)
    if f.stem!='boat': c=c+hue*((edge*turn*.34+sea*.07*stone)*openx)[:,None]
    s=kit.srgb(np.clip(c,0,1)); gl=glow>0
    s[gl]=np.where(pal[gl][:,None]<0,kit.srgb(base[gl]),kit.srgb(kit.ramp(np.maximum(pal[gl].astype(int),0),val[gl])))
    lens=(glow>0)&(glow<.9); s[lens]=s[lens]**1.35*np.array([1,.88,.66])       # the big lamp keeps its glass rings
    keep=(lum[F].max(1)>.012)|(glow[F].max(1)>0); keep&=V[F][:,:,1].max(1)>-.12; F=F[keep]
    # backs that can never face the title camera (kept safe for 40 m around it) are left out
    a,b,c=V[F[:,0]],V[F[:,1]],V[F[:,2]]; N=np.cross(b-a,c-a); card=np.isin(pal[F[:,0]],[kit.PAL.index(k) for k in ('ivy','blossom')]); see=np.zeros(len(F),bool)
    for e in ((0,6,46),(-40,6,46),(40,6,46),(0,40,46),(0,6,10),(-40,30,20),(40,30,20),(0,-6,46),(-40,-6,46),(40,-6,46)): see|=((np.array(e)-a)*N).sum(1)>0
    F=F[see|card]
    q=np.minimum(np.round(np.c_[s,glow]*63.75)*4,255).astype(np.uint8); used,inv=np.unique(F,return_inverse=True); V2=V[used];q=q[used];F=inv.reshape(-1,3)
    lo,hi=V2.min(0),V2.max(0); ctr=(lo+hi)/2; sc=float((hi-lo).max()/2); P=np.round((V2-ctr)/sc*32767).astype(np.int16)
    key=np.c_[P.astype(np.int64),q.astype(np.int64)]; u,i,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); P,q,F=P[i],q[i],inv.ravel()[F]
    F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])]
    n=f.stem; np.c_[P,np.zeros(len(P),np.int16)].astype(np.int16).tofile(RAW/(n+'.pos')); q.tofile(RAW/(n+'.col')); F.astype(np.uint32).tofile(RAW/(n+'.idx'))
    (RAW/(n+'.meta.json')).write_text(json.dumps({'name':n,'center':ctr.tolist(),'scale':sc})); places.update({k:v for k,v in json.loads((RAW/(n+'.places.json')).read_text()).items() if v})
    print(n,len(P),'verts',len(F),'tris')
    T=V[d['F']]; y=T[:,:,1]-.08; hit=(y.min(1)<0)&(y.max(1)>0); T=T[hit];y=y[hit]
    for a in ((0,1),(1,2),(2,0)):
        pass
    for t,h in zip(T,y):
        e=[]
        for a,b in ((0,1),(1,2),(2,0)):
            if h[a]*h[b]<0: k=h[a]/(h[a]-h[b]); e.append(t[a]*(1-k)+t[b]*k)
        if len(e)==2: segs.append((e[0][0],e[0][2],e[1][0],e[1][2]))
# grass and flowers for the near meadows, standing on the baked ground: x, y, z in cm, moonlight and lamplight 0..255
import shores
d=np.load(RAW/'shores.npz'); V,F,pal,cool,warm=d['V'],d['F'],d['pal'],d['cool'],d['warm']; rng=np.random.default_rng(5); T=F[pal[F[:,0]]==kit.PAL.index('grass')]; tufts=[]
for (cx,cz),edge,n in ((shores.RIGHT,shores.edgeR,1700),(shores.LEFT,shores.edgeL,1300)):
    a,b,c=V[T[:,0]],V[T[:,1]],V[T[:,2]]; m=(a+b+c)/3; N=np.cross(b-a,c-a); ar=np.linalg.norm(N,axis=1)/2; up=N[:,1]/np.maximum(ar*2,1e-9)
    lx,lz=m[:,0]-cx,m[:,2]-cz; an=np.arctan2(lx,lz); lim=np.array([np.hypot(*edge(q)) for q in an]); ok=(np.hypot(lx,lz)<lim*.965)&(up>.7)&(m[:,2]<43); dist=np.hypot(m[:,0],m[:,2]-46)
    seen=np.abs(m[:,0])/np.maximum(46-m[:,2],1)<.95; w=ar*ok*seen; w/=w.sum(); i=rng.choice(len(T),n,p=w); r=rng.random((n,2)); f=r.sum(1)>1; r[f]=1-r[f]; P=a[i]+(b[i]-a[i])*r[:,:1]+(c[i]-a[i])*r[:,1:]
    if cx>0:   # keep the stone path clear
        t=np.linspace(0,1,60); path=np.c_[-1.0-4.6*t+np.sin(t*5)+cx,6.6-8.2*t+cz]; near=np.min(np.hypot(P[:,None,0]-path[None,:,0],P[:,None,2]-path[None,:,1]),1); k=near>.62; P=P[k];i=i[k]
    l=np.clip(cool[T[i]].mean(1)@np.array([.3,.5,.2])/1.7,0,1); w=np.clip(warm[T[i]].mean(1).max(1)/2.2,0,1)
    o=np.argsort(P[:,2]); tufts+=np.c_[np.round(P*100),np.round(l*255),np.round(w*255)].astype(int)[o].ravel().tolist()
# the fringe: two rows of turf hanging over the edge, side by side with no gaps: x, y, z in cm, moonlight, lamplight, angle of the edge, row
import kit as _k
from scipy.spatial import cKDTree
shores.RINGS.clear(); shores.build(); G=np.unique(T); tree=cKDTree(V[G]); fringe=[]
for ring in shores.RINGS:
    for row,(P,gap) in enumerate(zip(ring,(.30,.27))):
        Q=np.vstack([P,P[:1]]); L=np.r_[0,np.cumsum(np.hypot(*np.diff(Q[:,[0,2]],axis=0).T))]; at=np.arange(0,L[-1],gap)+rng.random(int(np.ceil(L[-1]/gap)))*.07
        q=np.stack([np.interp(at,L,Q[:,i]) for i in range(3)],1); e=np.stack([np.interp(at+.25,L,Q[:,i],period=L[-1]) for i in (0,2)],1)-np.stack([np.interp(at-.25,L,Q[:,i],period=L[-1]) for i in (0,2)],1); ang=np.arctan2(e[:,1],e[:,0])
        n=np.stack([-e[:,1],e[:,0]],1); view=np.array([0,46.])-q[:,[0,2]]; ok=(n*view).sum(1)>-.35*np.linalg.norm(n,axis=1)*np.linalg.norm(view,axis=1); ok&=q[:,2]<44
        _,j=tree.query(q,k=6); l=np.clip(cool[G[j]].mean(1)@np.array([.3,.5,.2])/1.7,0,1); w=np.clip(warm[G[j]].mean(1).max(1)/2.2,0,1)
        fringe+=np.c_[np.round(q*100),np.round(l*255),np.round(w*255),np.round(ang*100),np.full(len(q),row)].astype(int)[ok].ravel().tolist()
places['fringe']=fringe
places['tufts']=tufts
# shore map: how far each spot of sea is from the nearest rock (0 = touching, 255 = 8 m or more)
X0,X1,Z0,Z1=-64,64,-104,32; W=1024; H=round(W*(Z1-Z0)/(X1-X0)); im=np.zeros((H,W),np.uint8); s=np.array(segs); px=lambda x:(x-X0)/(X1-X0)*W; pz=lambda z:(z-Z0)/(Z1-Z0)*H
for a,b,c,d in s: cv2.line(im,(int(round(px(a))),int(round(pz(b)))),(int(round(px(c))),int(round(pz(d)))),255,2)
fl=im.copy(); cv2.floodFill(fl,None,(W//2-120,int(pz(8))),128); land=(fl!=128).astype(np.uint8)
dist=cv2.distanceTransform(1-land,cv2.DIST_L2,5)*(X1-X0)/W; m=np.clip(dist/8*255,0,255).astype(np.uint8); m=cv2.GaussianBlur(m,(0,0),1.2)
cv2.imwrite(str(OUT/'shore_map.png'),cv2.resize(m,(512,H//2),interpolation=cv2.INTER_AREA)); places['shore']=[X0,Z0,X1,Z1]
(OUT/'title.json').write_text(json.dumps(places,separators=(',',':'))+'\n'); print('land',land.mean(),{k:v for k,v in places.items() if k not in ('tufts','fringe')})
