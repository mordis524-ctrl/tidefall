# HER ARMS, worked out after the clips: the sword says where the hand is, the hand holds the handle ACROSS its fist, and the arm comes after it with a wrist that bends like a real one.
# For every frame it tries many ways to hold the same sword (how far the hand is turned around the blade, where the elbow is) and takes the smoothest row of comfortable ones.
# Channels of a clip it reads: handR.h (1 = holds the sword, 0 = let go), handR.w + handR.a + handR.n (a hand that has let go: where, where its fingers point, where its back looks), swordR.f (a loose sword: where its edge looks), foreR.p (moves the elbow)
import numpy as np,bk,bones as B,hands as HA
PIV={n:np.array(v) for n,_,v in B.bones()};TB=np.array([[1,0,0],[0,0,-1],[0,1,0.]])           # the sculpture's axes to Blender's
S5=B.S;C=HA.HOLD*HA.BIG*S5;th=np.radians(90-HA.TILT);ct,st=np.cos(th),np.sin(th);MIR=np.diag([-1.,1,1]);unit=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12)
H0=TB@HA.R;SW0=np.c_[TB@HA.BLADE,TB@HA.FLAT,np.cross(TB@HA.BLADE,TB@HA.FLAT)]                        # hand and sword (blade, edge, flat) at rest, right side
S0,K0,W0,G0=[PIV[n+'R'] for n in('up','fore','hand','sword')];L1,L2=np.linalg.norm(K0-S0),np.linalg.norm(W0-K0);POLE=np.array([-.75,.55,-.35])
FULL=.975
def frame(x,pole):   # like bk._fr, many at once
    y=unit(np.cross(pole,x));return np.stack([x,y,np.cross(x,y)],-1)
def signed(a,b,ax): return np.arctan2((np.cross(a,b)*ax).sum(-1),(a*b).sum(-1))
def arm(S,G,d,e1,e2,pole,phi,psi):      # all arrays broadcast; -> everything about this way to hold it
    u=np.cos(phi)[...,None]*e1+np.sin(phi)[...,None]*e2;a=ct*d+st*u;y=unit(d-ct*a);z=np.cross(a,y);W=G-(a*C[0]+y*C[1]+z*C[2]);return reach(S,W,a,y,z,pole,psi)
def reach(S,W,a,y,z,pole,psi):
    v=W-S;dist=np.linalg.norm(v,axis=-1);far=np.minimum(dist,FULL*(L1+L2));far=np.maximum(far,.42);n=v/dist[...,None];sh=(far-dist)[...,None]*n;W=W+sh;pl=pole-n*(pole*n).sum(-1,keepdims=True);pl=unit(pl);pl=pl*np.cos(psi)[...,None]+np.cross(n,pl)*np.sin(psi)[...,None]
    q=(L1*L1-L2*L2+far*far)/(2*far);h=np.sqrt(np.maximum(L1*L1-q*q,0));K=S+n*q[...,None]+pl*h[...,None];f=unit(W-K);x,yy,zz=(f*a).sum(-1),(f*y).sum(-1),(f*z).sum(-1);side=np.degrees(np.arctan2(yy,x));flex=np.degrees(np.arctan2(zz,np.hypot(x,yy)))      # side + : bent toward the little finger    flex + : palm toward the arm... or away
    back=-(pl-f*(pl*f).sum(-1,keepdims=True));back=unit(back);thumb=y-f*(y*f).sum(-1,keepdims=True);twist=np.degrees(signed(back,unit(thumb),f));return dict(W=W,K=K,f=f,a=a,y=y,z=z,shift=sh,side=side,flex=flex,twist=twist,pl=pl)
over=lambda v,lim:np.maximum(np.abs(v)-lim,0)
def price(r,psi): s=r['side'];lim=np.where(s>0,42,28);return (np.where(s>0,s/44,s/30))**2*.8+(r['flex']/42)**2*.8+(over(s,lim)/6)**2+(over(r['flex'],52)/6)**2+(r['twist']/75)**2*.7+(over(r['twist'],88)/9)**2+(psi/1.0)**2*.3+6*(r['shift']**2).sum(-1)
def chan(clip,name,f,default):
    v=None;ks=clip['_k'];c=clip['fn'](f) if clip['fn'] else {}
    if name in ks: v=np.asarray(ks[name](f),float)
    if name in c: v=(0 if v is None else v)+np.asarray(c[name],float)
    return np.asarray(default,float) if v is None else v
def smooth(a,loop,sg):
    n=len(a)-1 if loop else len(a);r=int(4*sg)+1;k=np.exp(-.5*(np.arange(-r,r+1)/sg)**2);k/=k.sum();i=np.arange(n)[:,None]+np.arange(-r,r+1);i=i%n if loop else np.clip(i,0,n-1);o=(a[i]*k).sum(1);return np.r_[o,o[:1]] if loop else o
# ---- the blades: a clip says where a blade should point (swordR.d). tune() looks for the nearest direction that a real wrist can do and that is never a straight continuation of her arm (LEAST), pose by pose, then the blade runs smoothly through them
LEAST=58.          # keep = {frame: how much the written direction counts there, 1 = as usual}, stab = [(from, to)]: there she may point it at you. Both in clips.py, HOLDS
_g=np.arange(700)+.5;_p=np.arccos(1-2*_g/700);_t=np.pi*(1+5**.5)*_g;BALL=np.stack([np.cos(_t)*np.sin(_p),np.sin(_t)*np.sin(_p),np.cos(_p)],1)
def tune(clip,S,G,d,pole,h,fs,s,soft):
    NP,NS=36,5;A,Bz=[q.ravel() for q in np.meshgrid(np.arange(NP)/NP*2*np.pi,np.radians([-50,-25,0,25,50]),indexing='ij')];can=[]
    for f in fs:
        keep=soft.get(f,(clip.get('keep') or {}).get(f,1.));stab=clip.get('stab') and any(a<=f<=b for a,b in clip['stab']);D_=np.vstack([d[f][None],BALL[(BALL@d[f])>np.cos(np.radians(100))]]);x=np.where(np.abs(D_[:,2:])<.9,np.array([[0,0,1.]]),np.array([[1.,0,0]]));e1=unit(np.cross(D_,x));e2=np.cross(D_,e1)
        r=arm(S[f],G[f],D_[:,None],e1[:,None],e2[:,None],pole[f],A[None],np.broadcast_to(Bz,(len(D_),len(A))));al=np.degrees(np.arccos(np.clip((r['f']*D_[:,None]).sum(-1),-1,1)));c=price(r,Bz[None])+(np.maximum((38. if stab else LEAST)-al,0)/4.5)**2+keep*(np.degrees(np.arccos(np.clip(D_@d[f],-1,1)))[:,None]/40)**2
        j=c.argmin(1);i=np.arange(len(D_));o=np.argsort(c[i,j])[:160];can.append((D_[o],c[i,j][o],np.stack([r['a'][i,j],r['y'][i,j]],-1)[o]))
    V=can[0][1];back=[]
    for i in range(1,len(fs)):
        Ha,Hb=can[i-1][2],can[i][2];t=np.einsum('aik,bik->ab',Ha,Hb)+np.einsum('aj,bj->ab',np.cross(Ha[:,:,0],Ha[:,:,1]),np.cross(Hb[:,:,0],Hb[:,:,1]));ang=np.degrees(np.arccos(np.clip((t-1)/2,-1,1)));w=V[:,None]+(ang/70)**2*.6+(np.maximum(ang-130,0)/12)**2;b=w.argmin(0);back.append(b);V=w[b,np.arange(len(b))]+can[i][1]
    j=V.argmin();p=[j]
    for b in back[::-1]: j=b[j];p.append(j)
    p=p[::-1];return [can[i][0][p[i]] for i in range(len(fs))]
def track(S,G,d,pole,loop):      # the smoothest row of comfortable ways to hold a blade that points along d
    n=len(d);e1=np.zeros((n,3));x=np.cross(d[0],(0,0,1.));x=x if np.linalg.norm(x)>.2 else np.cross(d[0],(1.,0,0));e1[0]=unit(x)
    for f in range(1,n): x=e1[f-1]-d[f]*(e1[f-1]@d[f]);e1[f]=unit(x)
    e2=np.cross(d,e1);NP,NS=48,11;ph=np.arange(NP)/NP*2*np.pi;ps=np.radians(np.linspace(-75,75,NS));A,Bz=[q.ravel() for q in np.meshgrid(ph,ps,indexing='ij')];cost=price(arm(S[:,None],G[:,None],d[:,None],e1[:,None],e2[:,None],pole[:,None],A[None],np.broadcast_to(Bz,(n,len(A)))),Bz[None])
    dp=np.abs(A[:,None]-A[None]);dp=np.minimum(dp,2*np.pi-dp);T=(np.degrees(dp)/11)**2*.25+(np.degrees(np.abs(Bz[:,None]-Bz[None]))/11)**2*.25
    hol=signed(e1[-1],e1[0],d[0]) if loop else 0.;sh_=int(round(hol/(2*np.pi)*NP))%NP;turns=3 if loop else 1;m=n-1 if loop else n;order=np.tile(np.arange(m),turns);V=cost[0].copy();back=[]
    for i in range(1,len(order)):
        U=np.roll(V.reshape(NP,NS),-sh_,0).ravel() if loop and order[i]==0 else V;w=U[:,None]+T;b=w.argmin(0);back.append(b);V=w[b,np.arange(len(A))]+cost[order[i]]
    j=V.argmin();path=[j]
    for i in range(len(order)-1,0,-1):
        j=back[i-1][j]
        if loop and order[i]==0: j=((j//NS+sh_)%NP)*NS+j%NS
        path.append(j)
    path=np.array(path[::-1]);path=path[m:2*m] if loop else path;phi=np.unwrap(A[path]);psi=Bz[path]
    if loop: e=phi[0]+hol;e+=2*np.pi*np.round((phi[-1]-e)/(2*np.pi));phi=np.r_[phi,e];psi=np.r_[psi,psi[0]]
    end=phi[-1]-phi[0]
    for step_ in np.radians((3.5,1.5)):
        for _ in range(3):
            best=None
            for a_ in(-1,0,1):
                for b_ in(-1,0,1):
                    p_,q_=phi+a_*step_,psi+b_*step_;c=price(arm(S,G,d,e1,e2,pole,p_,q_),q_);best=(c,p_,q_) if best is None else (np.minimum(c,best[0]),np.where(c<best[0],p_,best[1]),np.where(c<best[0],q_,best[2]))
            phi,psi=best[1],best[2]
            if loop: ra=np.arange(n)/(n-1)*end;phi=smooth(phi-ra,True,1.3)+ra;psi=smooth(psi,True,1.6)
            else: phi,psi=smooth(phi,False,1.2),smooth(psi,False,1.5)
    r=arm(S,G,d,e1,e2,pole,phi,psi);return e1,e2,phi,psi,r,price(r,psi)
def falling(f,loose,kept,M):      # a sword nobody holds. loose = (last frame in her hand, [(frame, place of the grip, blade, edge, how), ...]) in the world; how: 'fall' speeds up, 'roll' slows down
    from scipy.spatial.transform import Rotation as Ro,Slerp
    f0,(p0,R0)=loose[0],kept
    for f1,p,d,e,how in loose[1]:
        d=unit(M@np.array(d,float));e=M@np.array(e,float);e=unit(e-d*(e@d));R1=np.stack([d,e,np.cross(d,e)],1);p1=M@np.array(p,float)
        if f<=f1: q=(f-f0)/(f1-f0);u=q*q if how=='fall' else 1-(1-q)**2;pos=p0+(p1-p0)*(q if how=='fall' else u);pos[2]=p0[2]+(p1[2]-p0[2])*u;return pos,Slerp([0,1],Ro.from_matrix([R0,R1]))(u if how!='fall' else q**1.5).as_matrix()
        f0,p0,R0=f1,p1,R1
    return p0,R0
def solve(name,fr,quiet=False):
    clip=bk.CLIPS[name];clip['name']=name;clip['_k']={k:bk.keyed(v) for k,v in clip['keys'].items() if '*' not in k};n=len(fr);loop=clip['loop'];rep={};stab=np.zeros(n,bool)
    for a,b in clip.get('stab') or []: stab[a:b+1]=True
    for s in 'RL':
        M=np.eye(3) if s=='R' else MIR;P=lambda D,b,v:M@(D[b]@np.append(v,1.))[:3];Dc=[D['chest'] for D in fr];S=np.array([P(D,'chest',PIV['up'+s]) for D in fr]);G=np.array([P(D,'sword'+s,PIV['sword'+s]) for D in fr]);d=unit(np.array([M@D['sword'+s][:3,:3]@M@SW0[:,0] for D in fr]))
        if 'sword%s.o'%s in clip['_k'] or (clip['fn'] and 'sword%s.o'%s in clip['fn'](0)): G=S+np.array([M@chan(clip,'sword%s.o'%s,f,(0,0,0)) for f in range(n)])
        for a_,b_ in clip.get('stuck') or []:
            if a_<0: continue
            k=np.array([1. if a_<=f<=b_ else 0. for f in range(n)]);k=np.where(np.arange(n)>b_,np.clip(1-(np.arange(n)-b_)/5,0,1)**2,k)[:,None];G=G*(1-k)+(G[a_:a_+1])*k
        cp=[chan(clip,'fore%s.p'%s,f,(0,0,0)) for f in range(n)];pole=np.array([M@Dc[f][:3,:3]@M@(POLE+M@cp[f]) for f in range(n)]);h=np.array([np.clip(chan(clip,'hand%s.h'%s,f,(1,))[0],0,1) for f in range(n)])
        fs=sorted(f for f in ({int(r[0]) for k,v in clip['keys'].items() if k.startswith('sword'+s) for r in v}|{0}) if f<n) if clip['keys'] else [0];want=d;keep={}
        if len(fs)==1: d=np.repeat(np.array(tune(clip,S,G,want,pole,h,fs,s,keep)),n,0);e1,e2,phi,psi,r,c=track(S,G,d,pole,loop)
        else:
            best=None
            for turn in range(7):      # pose by pose, then every place in between that is still bad gets a pose of its own
                new=tune(clip,S,G,want,pole,h,fs,s,keep);new=[want[f] if h[f]<.5 else q for f,q in zip(fs,new)];d=unit(np.array([bk.keyed(list(zip(fs,new)))(f) for f in range(n)]));e1,e2,phi,psi,r,c=track(S,G,d,pole,loop);al=np.degrees(np.arccos(np.clip((r['f']*d).sum(1),-1,1)));bad=(np.maximum(np.where(stab,34,47)-al,0)/4)**2+np.maximum(c-2.5,0);bad=np.where(h>.6,bad,0);score=bad.sum()+bad.max()
                if best is None or score<best[0]: best=(score,d,e1,e2,phi,psi,r)
                add=[f for f in range(n) if bad[f]>.35 and bad[f]>=bad[max(0,f-2):f+3].max() and min(abs(f-q) for q in fs)>=2]
                if not add: break
                for f in add: keep[f]=.25
                fs=sorted(set(fs)|set(add))
            _,d,e1,e2,phi,psi,r=best
        # what is left (a frame or two in the fastest turns): push the blade away from the arm there, softly
        want_=np.where(stab,36.,48.)
        for turn in range(6):
            dot=np.clip((r['f']*d).sum(1),-1,1);al=np.degrees(np.arccos(dot));need=np.where(h>.98,np.maximum(want_-al,0),0)
            if need.max()<1.5: break
            ax=unit(np.cross(r['f'],d));v=ax*np.radians(need*1.25)[:,None];w=smooth(np.ones(n),loop,1.8)
            v=np.stack([smooth(v[:,q],loop,1.8) for q in range(3)],1);peak=np.linalg.norm(v,axis=1).max()+1e-9;v*=min(3.,np.radians(need.max()*1.1)/peak);an=np.linalg.norm(v,axis=1);k=unit(v);d=unit(d*np.cos(an)[:,None]+np.cross(k,d)*np.sin(an)[:,None]+k*((k*d).sum(1)*(1-np.cos(an)))[:,None]);e1,e2,phi,psi,r,c=track(S,G,d,pole,loop)
        al=[];rb=[];R_=r;loose=(clip.get('loose') or {}).get(s);kept=None
        for f,D in enumerate(fr):
            r={k:v[f] for k,v in R_.items()};sword=G[f]+r['shift'];Hm=np.stack([r['a'],r['y'],r['z']],1);W,K,fd,pl=r['W'],r['K'],r['f'],r['pl'];Rs=np.stack([d[f],unit(r['a']-d[f]*(r['a']@d[f])),np.zeros(3)],1);Rs[:,2]=np.cross(Rs[:,0],Rs[:,1])      # the edge looks where her knuckles look
            if h[f]<1:
                k=h[f]*h[f]*(3-2*h[f]);wa=chan(clip,'hand%s.a'%s,f,(-.6*(1 if s=='R' else -1),-.3,-.7));wn=chan(clip,'hand%s.n'%s,f,(-.7*(1 if s=='R' else -1),0,.7));wa=unit(M@wa);wn=M@wn;wn=unit(wn-wa*(wn@wa));Hf=np.stack([wa,np.cross(wn,wa),wn],1);Wf=M@(PIV['hand'+s]+chan(clip,'hand%s.w'%s,f,(0,0,0)));from scipy.spatial.transform import Rotation as Ro,Slerp
                Hm=Slerp([0,1],Ro.from_matrix([Hf,Hm]))(k).as_matrix();r=reach(S[f],Wf*(1-k)+W*k,Hm[:,0],Hm[:,1],Hm[:,2],pole[f],psi[f]*k);W,K,fd,pl=r['W'],r['K'],r['f'],r['pl'];ed=chan(clip,'sword%s.f'%s,f,M@Rs[:,1]);ed=M@ed;ed=unit(ed-d[f]*(ed@d[f]));Rf=np.stack([d[f],ed,np.cross(d[f],ed)],1);Rs=Slerp([0,1],Ro.from_matrix([Rf,Rs]))(k).as_matrix();sword=G[f]+k*(sword-G[f])
            if loose and f==loose[0]: kept=(sword.copy(),Rs.copy())
            if loose and f>loose[0]: sword,Rs=falling(f,loose,kept,M)
            up=unit(K-S[f]);F1=frame(up,pl)@frame(unit(K0-S0),unit(PL0)).T;F2=frame(fd,pl)@frame(unit(W0-K0),unit(PL0)).T;t=np.radians(r['twist']-TW0);t=(t+np.pi)%(2*np.pi)-np.pi;q=bk.raa(fd,float(np.clip(t*.62,-1.05,1.05)))[:3,:3]
            put={'up':(F1,S[f],S0),'fore':(F2,K,K0),'tw':(q@F2,K+F2@(PIV['twR']-K0),PIV['twR']),'hand':(Hm@H0.T,W,W0),'sword':(Rs@SW0.T,sword,G0)};old=D['hand'+s].copy()
            for b,(Rm,p,p0) in put.items(): m4=np.eye(4);m4[:3,:3]=M@Rm@M;m4[:3,3]=M@p-m4[:3,:3]@(M@p0);D[b+s]=m4
            rel=D['hand'+s]@np.linalg.inv(old)
            for b in D:
                if b[-1]==s and b[:-1] in FINGERS: D[b]=rel@D[b]
            al.append(np.degrees(np.arccos(np.clip(fd@d[f],-1,1))) if h[f]>.98 and not(loose and f>loose[0]) else 90.);rb.append((r['side'],r['flex'],r['twist'],np.linalg.norm(r['shift'])))
        rep[s]=(np.array(al),np.array(rb))
        if not quiet: a_,b_=rep[s];i=int(a_.argmin());clip['least']=min(a_.min(),clip.get('least',999));print(f"{name:9s}{s} blade/arm least {a_.min():5.1f} at {i:3d}, under 45: {int((a_<45).sum()):3d} of {n:3d} | wrist to {np.abs(b_[:,0]).max():3.0f}/{np.abs(b_[:,1]).max():3.0f}, twist {np.abs(b_[:,2]).max():3.0f}, moved {b_[:,3].max():.2f} m, poses {len(fs)}")
    return rep
FINGERS=[n for n,_,_ in HA.JOINTS if n!='hand']
_v=unit(W0-S0);PL0=(K0-S0)-_v*((K0-S0)@_v);TW0=0.
_f=unit(W0-K0);_b=unit(-(PL0-_f*(PL0@_f)));_y=H0[:,1];TW0=float(np.degrees(signed(_b,unit(_y-_f*(_y@_f)),_f)))
