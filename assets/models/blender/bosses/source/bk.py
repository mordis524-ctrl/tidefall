# BOSS KIT: shapes, paint, bones, skin and clips for Tidefall bosses. Built on the Tidefall Blender kit's sdf.py.
# A boss file does `from bk import *`, then calls part(...), bone(...), ik(...), spring(...), glow(...) and clip(...).
# Blender space: Z up, the boss looks down -Y, feet at z=0. Units are free; the exporter sets the height.
from sdf import *
from scipy.interpolate import PchipInterpolator
PI=np.pi;I=np.eye(4);MIR=np.diag([-1.,1,1,1]);UP=np.array([0,0,1.])
P={};BONES=[];GLOW={};IKS={};SPR=[];CLIPS={};CFG={}
FPS=30
# ---------------------------------------------------------------- shapes made by hand
def lathe(prof,seg,sq=None):   # profile of (radius, z) turned around z; sq=power for a squarer ring
    V=[]
    for r,z in prof:
        for k in range(seg): a=2*PI*k/seg;V.append((r*np.sin(a),-r*np.cos(a),z))
    Fc=[]
    for i in range(len(prof)-1):
        for k in range(seg): a=i*seg+k;b=i*seg+(k+1)%seg;Fc+=[(a,b,b+seg),(a,b+seg,a+seg)]
    return np.array(V,float),np.array(Fc)
def tube(pts,r,seg=6,cap=True,closed=False,flat=1.):
    pts=np.array(pts,float);n=len(pts);r=np.broadcast_to(r,n)
    T=np.roll(pts,-1,0)-np.roll(pts,1,0) if closed else np.gradient(pts,axis=0);T/=np.linalg.norm(T,axis=1)[:,None]+1e-12
    u=np.cross(T[0],(0,0,1.));u=u if np.linalg.norm(u)>.1 else np.cross(T[0],(1.,0,0));V=[]
    for i in range(n):
        u=u-T[i]*(u@T[i]);u/=np.linalg.norm(u);w=np.cross(T[i],u)
        for k in range(seg): a=2*PI*k/seg;V.append(pts[i]+r[i]*(np.cos(a)*u+np.sin(a)*w*flat))
    Fc=[]
    for i in range(n if closed else n-1):
        for k in range(seg):
            a=i*seg+k;b=i*seg+(k+1)%seg;c=(i+1)%n*seg+k;d=(i+1)%n*seg+(k+1)%seg;Fc+=[(a,b,d),(a,d,c)]
    if cap and not closed:
        for i,o in((0,-1),(n-1,1)):
            V.append(pts[i]+T[i]*o*r[i]*.6);c=len(V)-1
            for k in range(seg): a=i*seg+k;b=i*seg+(k+1)%seg;Fc.append((c,b,a) if o<0 else (c,a,b))
    return np.array(V),np.array(Fc)
def join(ms):
    V=[];Fc=[];o=0
    for v,f in ms: V.append(v);Fc.append(np.asarray(f)+o);o+=len(v)
    return np.vstack(V),np.vstack(Fc)
def moved(m,M): V=np.asarray(m[0],float)@M[:3,:3].T+M[:3,3];return V,(np.asarray(m[1])[:,::-1] if np.linalg.det(M[:3,:3])<0 else m[1])
def ring(R,r,seg=24,sides=6,z=0): a=np.arange(seg)/seg*2*PI;return tube(np.stack([np.sin(a)*R,-np.cos(a)*R,a*0+z],1),r,sides,closed=True)
def slab(outline,t,bevel=.0,z=0):   # flat outline (xy) made thick along z, with an optional bevel
    o=np.array(outline,float);n=len(o);c=o.mean(0);_a=o-c;_b=np.roll(o,-1,0)-c;ar=(_a[:,0]*_b[:,1]-_a[:,1]*_b[:,0]).sum();o=o if ar>0 else o[::-1]
    e=np.roll(o,-1,0)-np.roll(o,1,0);nr=np.stack([e[:,1],-e[:,0]],1);nr/=np.linalg.norm(nr,axis=1)[:,None]+1e-9;ins=o-nr*bevel
    L=[(ins,-t/2),(o,-t/2+bevel),(o,t/2-bevel),(ins,t/2)] if bevel else [(o,-t/2),(o,t/2)]
    V=np.vstack([np.c_[q,np.full(n,z+h)] for q,h in L]);Fc=[]
    for i in range(len(L)-1):
        for k in range(n): a=i*n+k;b=i*n+(k+1)%n;Fc+=[(a,b,b+n),(a,b+n,a+n)]
    import mapbox_earcut as me
    T=me.triangulate_float64(ins,np.array([n],np.uint32)).reshape(-1,3).astype(int)
    _u,_v=(ins[T[0,1]]-ins[T[0,0]],ins[T[0,2]]-ins[T[0,0]]) if len(T) else (np.zeros(2),np.zeros(2))
    if _u[0]*_v[1]-_u[1]*_v[0]<0: T=T[:,::-1]
    Fc+=[tuple(t_[::-1]) for t_ in T]+[tuple(t_+(len(L)-1)*n) for t_ in T];return V,np.array(Fc)
def onto(o,n,s=1.,spin=0,hint=(0,1,.3)):   # frame on a surface, z along the normal
    n=np.array(n,float);n/=np.linalg.norm(n);x=np.cross(hint,n);x/=np.linalg.norm(x);m=np.eye(4);m[:3,0]=x;m[:3,1]=np.cross(n,x);m[:3,2]=n;m[:3,3]=o;return m@rot('z',spin)@sc(s)
def snap(f,p,it=8):   # slide a point onto a shape; returns point, normal
    p=np.array([p],F)
    for _ in range(it): g=grad(f,p,.02);p=p-g*f(p)[:,None]
    return p[0].astype(float),grad(f,p,.02)[0].astype(float)
def scl(M): return abs(np.linalg.det(M[:3,:3]))**(1/3)
def sc3(x,y,z): return np.diag([x,y,z,1.])
def look_at(o,to,up=(0,0,1)):   # frame at o with +Z toward `to`
    z=np.array(to,float)-o;z/=np.linalg.norm(z);x=np.cross(up,z);x/=np.linalg.norm(x);m=np.eye(4);m[:3,0]=x;m[:3,1]=np.cross(z,x);m[:3,2]=z;m[:3,3]=o;return m
def pol(a,r,z=0): return np.array([np.sin(a)*r,-np.cos(a)*r,z])
def fur(p,f,amp=.03,size=.12,drop=(0,0,-1.),seed=0):   # chunky tufts pressed into a shape
    return f+amp*(noise(p*A(1,1,.45),size,seed)-.5)*2
def tufts(f,pts,ln_=.18,r=.06,down=.8,seed=0,out=.5,sides=4):   # hand-placed fur locks on a shape's surface: cones that lean down
    g=np.random.default_rng(seed);ms=[]
    for p in pts:
        o,n=snap(f,p);d=n*out+np.array([0,0,-down])+g.normal(size=3)*.12;d/=np.linalg.norm(d);L=ln_*g.uniform(.75,1.3);rr=r*g.uniform(.8,1.2)
        ms.append(tube([o-n*rr*.6,o+d*L*.35+n*rr*.35,o+d*L*.75+n*rr*.1,o+d*L],[rr,rr*.85,rr*.4,rr*.06],sides,False))
    return join(ms)
def patch(fn,nu,nv,t=.05,hole=None):   # a bent plate: fn(u,v in 0..1)->(point, outward normal); gets a thickness and closed rims
    U=np.linspace(0,1,nu+1);W=np.linspace(0,1,nv+1);O=[];Q=[]
    for v in W:
        for u in U: p,n=fn(u,v);n=np.asarray(n,float);n=n/np.linalg.norm(n);O.append(p);Q.append(np.asarray(p)-n*(t(u,v) if callable(t) else t))
    O=np.array(O,float);Q=np.array(Q,float);m=len(O);c=nu+1;Fc=[];ed=[]
    for j in range(nv):
        for i in range(nu): a=j*c+i;b=a+1;d=a+c;e=d+1;Fc+=[(a,b,e),(a,e,d),(m+a,m+e,m+b),(m+a,m+d,m+e)]
    for i in range(nu): ed+=[(i+1,i),(nv*c+i,nv*c+i+1)]
    for j in range(nv): ed+=[(j*c,(j+1)*c),((j+1)*c+nu,j*c+nu)]
    for a,b in ed: Fc+=[(a,b,m+b),(a,m+b,m+a)]
    V=np.vstack([O,Q]);Fc=np.array(Fc);n0=np.asarray(fn(.5,.5)[1],float);f=Fc[(nv//2*nu+nu//2)*4];g=np.cross(V[f[1]]-V[f[0]],V[f[2]]-V[f[0]])
    return V,(Fc if g@n0>0 else Fc[:,::-1])
# ---------------------------------------------------------------- parts, bones
def part(name,f=None,bb=None,h=.02,tris=300,fd=None,paint=None,inst=None,w=1.,mat='atlas',mesh=None,ao=True,skin=None,sharp=None,bone=None,alpha=None):
    inst=list(inst) if inst else [(I,bone)]
    P[name]=dict(name=name,f=f,fd=fd or f,bb=bb,h=h,tris=tris,paint=paint,inst=inst,w=w,mat=mat,mesh=mesh,ao=ao,skin=skin,sharp=sharp,alpha=alpha)
def both(M,b): return [(M,b+'L'),(MIR@M,b+'R')]      # the same part on both sides (built on +X = the boss's left)
def bone(n,p,v): BONES.append((n,p,tuple(float(x) for x in np.asarray(v,float)[:3])))
def bones2(n,p,v,pside=False):
    for s,k in((1,'L'),(-1,'R')): bone(n+k,p+k if pside else p,(s*v[0],v[1],v[2]))
def glow(name,color,strength=1.5,alpha=1.,base=1.): GLOW[name]=dict(color=color,strength=strength,alpha=alpha,base=base)   # base below 1 keeps the color rich once the game's light is added
def ik(up,lo,end,pole,length=None): IKS[up]=dict(up=up,lo=lo,end=end,pole=np.array(pole,float))
def spring(n,tip,freq=1.8,damp=.18,limit=35,grav=0.): SPR.append((n,np.array(tip,float),freq,damp,limit,grav))
def segw(V,segs,p=5.):   # smooth skin weights from bone segments [(bone,a,b,radius)]
    W=np.stack([(r/np.maximum(np.abs(cone(V.astype(F),a,b,0,0)),.004))**p for _,a,b,r in segs],1);W/=W.sum(1)[:,None];W[W<.03]=0;W/=W.sum(1)[:,None]
    o={}
    for i,s in enumerate(segs): o[s[0]]=o.get(s[0],0)+W[:,i]
    return o
# ---------------------------------------------------------------- paint
def light(N,ao,cv,q,seed=0,up=.30,dab=90):
    L=.47+up*N[:,2]-.09*N[:,1]-.05*N[:,0]
    L=L-(1-ao)*.62+np.clip(cv,0,.6)*.42+np.clip(cv,-.6,0)*.55
    n=int(np.clip(len(q)/dab,20,60000));r=np.random.default_rng(seed);i=r.choice(len(q),n,replace=len(q)<n);_,k=cKDTree(q[i]).query(q,workers=-1)
    m=np.bincount(k,L,n)/np.maximum(np.bincount(k,minlength=n),1);rr=r.random(n)-.5
    return L*.55+m[k]*.45+rr[k]*.055,rr[k]
def painter(cols,base=0.,seed=1,var=.12,vs=.22,extra=None,up=.30,aomin=0.,over=None):
    """a paint function: ramp of colors from dark to light. extra(q,N)->added light; over(c,q,N,L,ao,cv)->color"""
    def f(q,N,Nw,ao,cv):
        ao=np.maximum(ao,aomin);L,r=light(Nw,ao,cv,q,seed,up);L=L+base+(fbm(q,vs,seed)-.5)*var*2
        if extra: L=L+extra(q,N)
        c=ramp(L,*cols);return over(c,q,N,L,ao,cv) if over else c
    return f
METAL=lambda cols,base=.05,seed=3,over=None:painter(cols,base,seed,.07,.3,None,.34,.35,over)
def add(c,col,t): return np.clip(c+(hexc(col) if isinstance(col,str) else col)*np.clip(t,0,1)[:,None],0,1)
def spots(q,size,r0,r1,seed=0,dens=1.):   # painted spots: 1 inside, 0 outside
    g=np.random.default_rng(seed);lo=q.min(0);hi=q.max(0);n=int(np.clip(np.prod(hi-lo+size)/size**3*dens,8,30000));pt=(lo+g.random((n,3))*(hi-lo)).astype(F);d,i=cKDTree(pt).query(q,workers=-1);R=(r0+g.random(n)**2*(r1-r0))[i];return ss(R*1.12,R*.88,d)
def eyeball(iris=('#0a3d55','#128a96','#4fe0c4'),white=('#c98a86','#f3d9bd','#fffbe9'),look=(0,-1,.12),ir=40,pu=22,hl=(.22,-1,.62)):   # a painted eye, built around the origin
    def f(q,N,Nw,ao,cv):
        v=q/ln(q)[:,None];g=A(*look);g/=np.linalg.norm(g);a=np.degrees(np.arccos(np.clip(v@g,-1,1)))
        c=ramp(.5+.5*v[:,2],*white);i=ramp(ss(ir+4,18,a)*.7+.3*(.5-.5*v[:,2]),*iris);i=i*(1+.12*np.sin(np.arctan2(v[:,0],v[:,2])*17))[:,None]
        c=mix(c,i,ss(ir,ir-2.5,a));c=mix(c,'#0b1230',np.maximum(ss(ir+2,ir,a)*ss(ir-4,ir-1.5,a)*.9,ss(pu+2,pu,a)))
        h=A(*hl);h/=np.linalg.norm(h);c=mix(c,'#ffffff',ss(12.5,11,np.degrees(np.arccos(np.clip(v@h,-1,1)))))
        h=A(-hl[0]*1.6,-1,-.15);h/=np.linalg.norm(h);return mix(c,'#d9fff6',ss(6,5,np.degrees(np.arccos(np.clip(v@h,-1,1))))*.9)
    return f
def furL(size=.07,amt=.30,seed=0,ln_=.32): return lambda q,N:(noise(q*A(1,1,ln_),size,seed)-.5)*amt+(noise(q*A(1,1,ln_*.8),size*.45,seed+3)-.5)*amt*.6
# ---------------------------------------------------------------- movement
def about(pv,R): return tr(*pv)@R@tr(*(-np.asarray(pv,float)))
def raa(ax,ang):
    ax=np.asarray(ax,float);ax=ax/(np.linalg.norm(ax)+1e-12);K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);m=np.eye(4);m[:3,:3]=np.eye(3)+np.sin(ang)*K+(1-np.cos(ang))*K@K;return m
def between(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);c=np.cross(a,b);s=np.linalg.norm(c);return I.copy() if s<1e-8 else raa(c,np.arctan2(s,a@b))
def eul(v): return rot('z',v[2])@rot('y',v[1])@rot('x',v[0])
def keyed(rows):   # [(frame, value or tuple), ...] -> smooth curve without overshoot
    t=np.array([r[0] for r in rows],float);v=np.array([np.atleast_1d(np.asarray(r[1],float)) for r in rows]);
    if len(t)==1: return lambda x:v[0]
    p=PchipInterpolator(t,v);return lambda x:p(np.clip(x,t[0],t[-1]))
def bump(t,a,b): return float(np.sin(PI*np.clip((t-a)/(b-a),0,1))**2)
def clip(name,n,keys=None,fn=None,loop=False,hit=None,note='',hold=None):
    """keys: {channel: [(frame,(x,y,z)),...]}. channels: 'bone' turn in degrees, 'bone.t' shift, 'bone.s' size, '<ik end>.w' foot or hand shift in the world.
    fn(frame)->{channel:(x,y,z)} is added on top. A channel 'XL'/'XR' pair can be keyed at once as 'X*' (mirrored)."""
    CLIPS[name]=dict(n=n,keys=keys or {},fn=fn,loop=loop,hit=hit,note=note,hold=hold or {})
def _spread(d):
    o={}
    for k,v in d.items():
        if '*' in k:
            for s in 'LR': o[k.replace('*',s)]=(v,s=='R')
        else: o[k]=(v,False)
    return o
def mirv(ch,v): v=np.asarray(v,float);return v*((-1,1,1) if ch.endswith(('.t','.w','.p')) else (1,1,1) if ch.endswith('.s') else (1,-1,-1))
def solve(cl):
    PIV={n:np.array(v) for n,_,v in BONES};PAR={n:p for n,p,_ in BONES};ORD=[n for n,_,_ in BONES];n=cl['n'];loop=cl['loop'];HO={**HOLD,**cl.get('hold',{})}
    K={k:(keyed(v),m) for k,(v,m) in _spread(cl['keys']).items()};lo={i['lo'] for i in IKS.values()};en={i['end'] for i in IKS.values()};S={s[0]:s for s in SPR}
    for i in IKS.values():
        a,b,c=PIV[i['up']],PIV[i['lo']],PIV[i['end']];i['L']=(np.linalg.norm(b-a),np.linalg.norm(c-b));i['F']=(_fr(a,b,i['pole']),_fr(b,c,i['pole']))
    known=set(ORD)
    for k in list(K)+list(_spread(cl['fn'](0)) if cl['fn'] else []):
        b=k.split('.')[0]
        if b not in known and not k.startswith('_'): raise SystemExit(f'unknown bone in clip: {k}')
    sub=4;dt=1/FPS/sub;st={};out=[]
    def pose(t):
        c={k:(mirv(k,f(t)) if m else np.asarray(f(t),float)) for k,(f,m) in K.items()}
        if cl['fn']:
            for k,(v,m) in _spread(cl['fn'](t)).items():
                v=mirv(k,v) if m else np.asarray(v,float);c[k]=c[k]+v if k in c else (v+1 if k.endswith('.s') and 0 else v)
        return c
    warm=n*3 if loop and SPR else 0
    for f in range(-warm if loop else (-15 if SPR else 0),n+1):
        for su in range(sub if SPR else 1):
            if f==n and su: break
            t=f+su/sub;c=pose(t%n if loop else max(t,0));D={}
            for b in ORD:
                if b in lo or (b in en and b in D): continue
                Dp=D[PAR[b]] if PAR[b] else I;pv=PIV[b];M=I
                if b in c: M=_ax(AXIS[b])@eul(c[b])@_ax(AXIS[b]).T if b in AXIS else eul(c[b])
                if b+'.s' in c: s=c[b+'.s'];M=M@sc(float(s[0]))
                M=about(pv,M)
                if b+'.t' in c: M=tr(*c[b+'.t'])@M
                if b in IKS:
                    i=IKS[b];e=i['end'];base=(Dp@np.array([*pv,1]))[:3]
                    if c.get('_free',np.zeros(1))[0]>.5: target=None
                    tg=PIV[e]+c.get(e+'.w',0)
                    H=HO.get(e);hw=float(np.clip(c.get(e+'.h',np.ones(1))[0],0,1)) if H and H[0] in D else 0.
                    if e in FOLLOW: tg=(D[FOLLOW[e]]@np.array([*PIV[e],1]))[:3]+c.get(e+'.w',0)
                    if hw>0: hp=(D[H[0]]@np.array([*H[1],1]))[:3];tg=tg*(1-hw)+hp*hw
                    L1,L2=i['L'];v=tg-base;d=np.linalg.norm(v);m=(L1+L2)*.998*scl(Dp);
                    if d>m: tg=base+v/d*m;d=m
                    L1*=scl(Dp);L2*=scl(Dp);u=v/np.linalg.norm(v);a=(L1*L1-L2*L2+d*d)/(2*d);h=np.sqrt(max(L1*L1-a*a,0));pl=Dp[:3,:3]@i['pole']+c.get(i['lo']+'.p',0);q=pl-u*(pl@u);q/=np.linalg.norm(q)+1e-9;kn=base+u*a+q*h
                    SS=sc(scl(Dp));D[b]=_fr(base,kn,pl)@SS@np.linalg.inv(i['F'][0]);D[i['lo']]=_fr(kn,tg,pl)@SS@np.linalg.inv(i['F'][1])
                    R=eul(c[e]) if e in c else I
                    if hw>0:
                        from scipy.spatial.transform import Rotation as Ro,Slerp
                        B=D[H[0]][:3,:3]/scl(D[H[0]])
                        if len(H)>2: B=B@between(H[2],HELD[H[0]][0])[:3,:3]
                        q=Slerp([0,1],Ro.concatenate([Ro.from_matrix(R[:3,:3]),Ro.from_matrix(B)]))(hw).as_matrix();B=np.eye(4);B[:3,:3]=q*scl(Dp);D[e]=tr(*tg)@B@tr(*(-PIV[e]))
                    elif e in STICK: B=D[i['lo']].copy();B[:3,3]=0;D[e]=tr(*tg)@B@R@tr(*(-PIV[e]))
                    else: D[e]=tr(*tg)@SS@R@tr(*(-PIV[e]))
                    continue
                B=Dp@M
                if b in HELD and b+'.d' in c:
                    d0,f0=HELD[b];B=hframe(c[b+'.d'],c.get(b+'.f',f0))@hframe(d0,f0).T;B=tr(*(pv+c.get(b+'.w',0)))@B@tr(*(-pv))
                if b+'.abs' in c:   # (weight, x, y, z, tilt x): pull this bone to a place in the world, whatever its parent does
                    from scipy.spatial.transform import Rotation as Ro,Slerp
                    a=c[b+'.abs'];wt=float(np.clip(a[0],0,1));k=scl(B);ax=AXIS.get(b,np.eye(4))[:3,:3];r1=Ro.from_matrix(B[:3,:3]/k);r2=Ro.from_matrix(rot('x',a[4])[:3,:3]@ax.T);r=Slerp([0,1],Ro.concatenate([r1,r2]))(wt).as_matrix()*k;ce=(B@np.array([*pv,1]))[:3]*(1-wt)+np.array(a[1:4])*wt;B=np.eye(4);B[:3,:3]=r;B[:3,3]=ce-r@pv
                if b in S:
                    _,q0,fr,dm,lim,gr=S[b];h=lambda x:(B@np.array([*x,1.]))[:3];p=h(pv);r=h(q0)-p;Ln=np.linalg.norm(r)
                    tgt=r/Ln+np.array([0,0,-gr])+(c['_wind'] if '_wind' in c else 0);tgt=p+tgt/np.linalg.norm(tgt)*Ln
                    if b not in st: st[b]=[tgt.copy(),np.zeros(3),p]
                    x,v,pp=st[b]
                    if np.linalg.norm(p-pp)>Ln*2: x=tgt.copy();v=np.zeros(3);pp=p
                    w=2*PI*fr;pv_=(p-pp)/dt;v=v+(w*w*(tgt-x)-2*dm*w*(v-pv_))*dt;x=x+v*dt;d=x-p;d/=np.linalg.norm(d)+1e-9;bd=r/Ln
                    ang=np.degrees(np.arccos(np.clip(d@bd,-1,1)))
                    if ang>lim: ax=np.cross(bd,d);d=(raa(ax,np.radians(lim))@np.array([*bd,0]))[:3];v=v*.6
                    x=p+d*Ln;v=v-d*((v-pv_)@d);st[b]=[x,v,p];B=about(p,between(bd,d))@B
                D[b]=B
        if f>=0: out.append({b:D[b].copy() for b in ORD})
    return cl['after'](out) if cl.get('after') else out   # after: a last look over all pictures of the clip (a mane that must not cut the ground)
HOLD={};FOLLOW={};HELD={};AXIS={};STICK=set()    # HOLD[end]=(bone,point): this hand stays on that bone. FOLLOW[end]=bone: rests with that bone. STICK: the end keeps the forearm's direction
def _fr(a,b,pole):
    x=np.asarray(b,float)-a;x/=np.linalg.norm(x)+1e-12;y=np.cross(pole,x);y/=np.linalg.norm(y)+1e-9;m=np.eye(4);m[:3,0]=x;m[:3,1]=y;m[:3,2]=np.cross(x,y);m[:3,3]=a;return m
def _ax(R): m=np.eye(4);m[:3,:3]=np.asarray(R)[:3,:3]/scl(np.asarray(R));return m
def stars(q,N,size,r0,r1,seed=0,dens=1.,pw=.62):   # painted four-point stars: 1 inside
    g=np.random.default_rng(seed);lo=q.min(0);hi=q.max(0);n=int(np.clip(np.prod(hi-lo+size)/size**3*dens,8,30000));pt=(lo+g.random((n,3))*(hi-lo)).astype(F);d,i=cKDTree(pt).query(q,workers=-1)
    r=q-pt[i];ax=np.abs(N).argmax(1);a=np.where(ax==0,r[:,1],r[:,0]);b=np.where(ax==2,r[:,1],r[:,2]);v=(np.abs(a)**pw+np.abs(b)**pw)**(1/pw);R=(r0+g.random(n)**2.2*(r1-r0))[i];return ss(R*1.15,R*.8,v)
def quad(o,f,n,L=.42,st=.62,lift=.32,ph=(0,.5,.75,.25),legs=('ffL','ffR','hfL','hfR'),turn=-30):   # four-beat walk: writes foot targets into o
    for k,p in zip(legs,ph):
        a=(f/n+p)%1
        if a<st: y=-L/2+L*a/st;z=0;r=0
        else: u=(a-st)/(1-st);e=u*u*(3-2*u);y=L/2-L*e;z=lift*np.sin(PI*u)**.9;r=turn*-np.sin(PI*u)
        o[k+'.w']=(0,y,z);o[k]=(r,0,0)
def aim(rest,to,roll=0.):   # the turn (degrees) that points a held thing's rest direction at `to`
    from scipy.spatial.transform import Rotation as Ro
    to=np.asarray(to,float);to=to/np.linalg.norm(to);M=raa(to,np.radians(roll))@between(np.asarray(rest,float),to);return tuple(Ro.from_matrix(M[:3,:3]).as_euler('xyz',degrees=True))
def aims(rest,*rows):   # [(frame, direction[, roll])] -> keys without spins the long way round
    from scipy.spatial.transform import Rotation as Ro
    out=[];last=np.zeros(3)
    for r in rows:
        e=np.array(aim(rest,r[1],r[2] if len(r)>2 else 0.)) if r[1] is not None else np.zeros(3);alt=np.array([e[0]+180,180-e[1],e[2]+180]);best=None
        for c in(e,alt):
            c=c-360*np.round((c-last)/360);d=np.abs(c-last).sum()
            if best is None or d<best[0]: best=(d,c)
        last=best[1];out.append((r[0],tuple(last)))
    return out
def gear(R,r,n,t,hub=.0):   # flat toothed wheel, facing +Z
    o=[]
    for i in range(n):
        for a,q in((-.32,r),(-.18,R),(.18,R),(.32,r)): b=(i+a)/n*2*PI;o.append((np.sin(b)*q,-np.cos(b)*q))
    return slab(o,t,t*.22)
def hframe(d,f):   # turn with +Z along the shaft and +X toward the striking face
    d=np.asarray(d,float);d=d/np.linalg.norm(d);f=np.asarray(f,float);f=f-d*(f@d)
    if np.linalg.norm(f)<1e-3: f=np.cross(d,(0,0,1.))
    f=f/np.linalg.norm(f);m=np.eye(4);m[:3,0]=f;m[:3,1]=np.cross(d,f);m[:3,2]=d;return m
def held(b,d,f): HELD[b]=(np.array(d,float),np.array(f,float))
def facets(p,c,R,seed,n=9,squash=(1,1,1),up=.2):   # a chipped rock: flat planes around a center
    g=np.random.default_rng(seed);q=(p-A(*c))/A(*squash);d=None
    for i in range(n):
        a=i/n*2*PI+g.uniform(-.25,.25);e=g.uniform(up-.35,up+.45);v=A(np.cos(a)*np.cos(e),np.sin(a)*np.cos(e),np.sin(e));f=q@v-R*g.uniform(.82,1.05);d=f if d is None else np.maximum(d,f)
    return np.maximum(d,-q[:,2]-R)*min(squash)
def peak(p,c,h,r,seed,n=7):   # a mountain peak: sloped flat faces meeting at a tip
    g=np.random.default_rng(seed);q=p-A(*c);d=None
    for i in range(n):
        a=(i+g.uniform(-.28,.28))/n*2*PI;sl=np.arctan2(h,r*g.uniform(.82,1.2));v=A(np.cos(a)*np.sin(sl),np.sin(a)*np.sin(sl),np.cos(sl));f=(q-A(0,0,h))@v;d=f if d is None else np.maximum(d,f)
    return d
