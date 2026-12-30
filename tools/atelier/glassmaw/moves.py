# All nine moves for the bigger Glassmaw. Body bones by hand (or from ChatGPT's clip), legs solved so the feet stay on the ground.
import numpy as np,pickle
from scipy.interpolate import PchipInterpolator as PC
FPS=24
ORIG,OB=pickle.load(open('acts.pkl','rb')); ORDER=[]
def _o(n):
    if n in ORDER: return
    p=OB[n][0]
    if p: _o(p)
    ORDER.append(n)
for n in OB: _o(n)
PAR={n:OB[n][0] for n in OB}; H0={n:np.array(OB[n][1]) for n in OB}; H1=None
LEGS=['-1F','1F','-1H','1H']
def E(x=0,y=0,z=0):
    x,y,z=np.radians([x,y,z]); cx,sx,cy,sy,cz,sz=np.cos(x),np.sin(x),np.cos(y),np.sin(y),np.cos(z),np.sin(z)
    return np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])@np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])
def fk(H,pose):
    W={}
    for n in ORDER:
        l,R,s=pose[n]; p=PAR[n]
        if p is None: W[n]=(H[n]+l,R@np.diag(s))
        else: t,M=W[p]; W[n]=(t+M@(H[n]-H[p]+l),M@R@np.diag(s))
    return W
def frame(a,n):
    a=a/np.linalg.norm(a); n=n-a*(n@a); n/=np.linalg.norm(n); return np.stack([a,n,np.cross(a,n)],1)
def legs(pose,feet):
    """feet: {leg:(pos,Rworld)}"""
    W=fk(H1,pose); st,SM=W['Spine']; slack=0
    for g in LEGS:
        U,S,F='Upper'+g,'Shin'+g,'Foot'+g; h=st+SM@(H1[U]-H1['Spine']); u0=H1[S]-H1[U]; s0=H1[F]-H1[S]; L1,L2=np.linalg.norm(u0),np.linalg.norm(s0)
        f,FR=feet[g]; d=f-h; D=np.linalg.norm(d); m=.992*(L1+L2)
        if D>m: slack=max(slack,D-m); f=h+d*m/D; d=f-h; D=m
        D=max(D,abs(L1-L2)+.05); ax=d/np.linalg.norm(d); f=h+ax*D
        r0=H1[F]-H1[U]; mid=u0-r0*(u0@r0)/(r0@r0); pole=SM@mid; pole=pole-ax*(pole@ax); pole/=np.linalg.norm(pole)
        ca=(L1*L1+D*D-L2*L2)/(2*L1*D); e=h+ax*L1*ca+pole*L1*np.sqrt(max(0,1-ca*ca))
        n0=np.cross(r0,mid); n1=np.cross(ax,pole)
        RU=frame(e-h,n1)@frame(u0,n0).T; RS=frame(f-e,n1)@frame(s0,n0).T; o=np.ones(3); z=np.zeros(3)
        pose[U]=(z,SM.T@RU,o); pose[S]=(z,RU.T@RS,o); pose[F]=(z,RS.T@FR,o)
    return slack
def rest(): return {n:(np.zeros(3),np.eye(3),np.ones(3)) for n in ORDER}
def footrest(): return {g:(H1['Foot'+g].copy(),np.eye(3)) for g in LEGS}
def key(*kv): t,v=zip(*kv); return PC(t,v,extrapolate=False)
def ev(c,t): 
    if callable(c): return float(np.nan_to_num(c(np.clip(t,c.x[0],c.x[-1]))))
    return c
TAIL=['Tail.1','Tail.2','Tail.3','Tail.4']
def kept(name,drop=lambda t:0,step=1.15,extra=None):
    out=[];sl=0
    for i,o in enumerate(ORIG[name]):
        t=i/FPS; p={n:(o[n][0].copy(),o[n][1].copy(),o[n][2].copy()) for n in ORDER}; w=fk(H0,o); feet={}
        for g in LEGS:
            f,M=w['Foot'+g]; dl=(f-H0['Foot'+g])*np.array([step,step,1.5]); dl[2]=max(dl[2],0) if dl[2]>.012 or dl[2]<0 else 0
            feet[g]=(H1['Foot'+g]+dl,M)
        l,R,s=p['Spine']; p['Spine']=(l*np.array([1.2,1.2,1.5])+np.array([0,0,drop(t)]),R,s)
        for n in ORDER:
            if n.startswith(('Erupt','Splinter')): l,R,s=p[n]; p[n]=(l*np.array([1.,1.,1.]),R,s*1.35)
        if extra: extra(t,p,feet)
        sl=max(sl,legs(p,feet)); out.append(p)
    print(name,len(out),'reach over',round(sl,3)); return out
def mul(p,n,R): l,A,s=p[n]; p[n]=(l,A@R,s)
def add(p,n,v): l,A,s=p[n]; p[n]=(l+np.array(v),A,s)
def bite():
    T=2.0; k=lambda *a:key(*a); out=[];sl=0
    y=k((0,0),(.30,.20),(.60,.36),(.76,.38),(.90,-.62),(1.0,-.70),(1.4,-.62),(1.8,-.08),(2.0,0)); z=k((0,0),(.35,-.08),(.62,-.17),(.76,-.18),(.86,.05),(.98,-.10),(1.4,-.05),(2.0,0))
    sp=k((0,0),(.6,-5),(.76,-6),(.92,7),(1.1,4),(1.5,2),(2.0,0)); nk=k((0,0),(.35,-8),(.62,-17),(.76,-18),(.91,7),(1.05,4),(1.5,0),(2.0,0)); sk=k((0,1),(.35,-10),(.62,-24),(.76,-25),(.91,8),(1.0,5),(1.5,1),(2.0,1))
    jw=k((0,4),(.25,14),(.60,43),(.80,47),(.905,-3),(1.35,-2),(1.6,8),(2.0,4)); sh=k((0,0),(.92,0),(1.0,1),(1.28,.8),(1.45,0),(2.0,0)); side=k((0,0),(.6,7),(.76,8),(.9,0),(2.,0)); tl=k((0,0),(.6,1),(.95,-1),(1.4,-.3),(2.0,0))
    for i in range(int(T*FPS)+1):
        t=i/FPS; p=rest(); f=footrest(); a=ev(sh,t); w=np.sin((t-.95)*2*np.pi/.23)
        p['Spine']=(np.array([a*w*.05,ev(y,t),ev(z,t)]),E(ev(sp,t),a*w*5,a*w*-4+ev(side,t)*.3),np.ones(3)); mul(p,'Neck',E(ev(nk,t),a*w*7,a*w*13+ev(side,t))); mul(p,'Skull',E(ev(sk,t),a*w*9,a*w*9+ev(side,t)*.6)); mul(p,'Jaw',E(ev(jw,t)))
        for j,n in enumerate(TAIL): mul(p,n,E([-5,3,3,3][j]*max(0,ev(tl,t-.04*j)),0,ev(tl,max(0,t-.06*j))*(9+3*j)+4*np.sin(t*2*np.pi/T-j*.7)))
        for g,d0,b0 in(('-1F',.76,1.42),('1F',.79,1.62)):
            fw=k((0,0),(d0,0),(d0+.15,1),(b0,1),(b0+.28,0),(2.0,0)); up=k((0,0),(d0,0),(d0+.07,1),(d0+.15,0),(b0,0),(b0+.14,.7),(b0+.28,0),(2.0,0)); q=ev(fw,t); u=ev(up,t)
            f[g]=(f[g][0]+np.array([0,-.62*q,.34*u]),E(-22*u,0,0))
        for g in('-1H','1H'):
            pu=k((0,0),(.78,0),(.92,1),(1.4,.8),(1.75,0),(2.0,0)); q=ev(pu,t); f[g]=(f[g][0]+np.array([0,-.10*q,.18*q]),E(16*q,0,0))
        sl=max(sl,legs(p,f)); out.append(p)
    print('Attack1',len(out),'reach over',round(sl,3)); return out
def death():
    T=5.0; k=key; out=[];sl=0
    z=k((0,0),(.25,-.06),(.7,.10),(1.2,.02),(1.7,.03),(2.05,-.20),(2.35,-.27),(2.62,-.43),(2.75,-.385),(2.95,-.43),(3.6,-.41),(4.3,-.435),(5,-.435)); y=k((0,0),(.25,.12),(.7,.10),(1.2,.0),(1.7,-.1),(2.1,-.24),(2.62,-.30),(3.,-.32),(5,-.32)); x=k((0,0),(.7,.0),(1.05,.17),(1.55,-.15),(2.1,-.03),(2.62,.05),(5,.06))
    pit=k((0,0),(.25,3),(.7,-9),(1.2,-2),(1.7,-3),(2.05,9),(2.35,8),(2.62,0),(2.75,-1.5),(2.95,0),(5,0)); rol=k((0,0),(.7,0),(1.05,5),(1.55,-6),(2.1,-3),(2.62,5),(2.85,11.5),(3.15,10),(5,10)); yaw=k((0,0),(1.05,4),(1.55,-4),(2.62,3),(5,3))
    nk=k((0,0),(.25,8),(.7,-20),(1.2,-8),(1.7,-10),(2.1,-14),(2.62,-6),(2.95,3.),(3.1,1.5),(3.3,3.),(5,3.)); sk=k((0,1),(.25,10),(.7,-26),(1.2,-10),(1.7,-12),(2.1,-16),(2.62,-12),(2.95,1),(3.1,-2),(3.3,1),(5,1)); jw=k((0,4),(.3,6),(.7,42),(1.15,30),(1.6,12),(2.1,20),(2.62,26),(2.95,5),(3.15,12),(3.7,17),(5,17)); sr=k((0,0),(1.05,8),(1.55,-10),(2.62,0),(2.95,18),(3.3,23),(5,23)); sy=k((0,0),(1.05,10),(1.55,-12),(2.62,8),(3.2,18),(5,18))
    ey=k((0,1),(.9,1),(1.3,.55),(1.7,.9),(2.7,.75),(3.4,.4),(3.95,.02),(5,.02)); tl=k((0,0),(.7,1),(2.2,1),(3.3,.25),(4.2,0),(5,0)); td=k((0,0),(.7,-7),(2.0,-6),(2.8,2.5),(5,2.5)); ed=k((0,0),(1.8,0),(3.0,1),(5,1))
    for i in range(int(T*FPS)+1):
        t=i/FPS; p=rest(); f=footrest(); br=.008*np.sin(t*5)*np.clip(1-abs(t-3.7),0,1)
        p['Spine']=(np.array([ev(x,t),ev(y,t),ev(z,t)+br]),E(ev(pit,t),ev(rol,t),ev(yaw,t)),np.ones(3)); mul(p,'Neck',E(ev(nk,t),ev(sr,t)*.4,ev(sy,t)*.6)); mul(p,'Skull',E(ev(sk,t),ev(sr,t),ev(sy,t)*.5)); mul(p,'Jaw',E(ev(jw,t)))
        for j,n in enumerate(TAIL): mul(p,n,E(ev(td,max(0,t-.09*j))*(1 if j==0 else .35),0,ev(tl,max(0,t-.05*j))*(8+4*j)*np.sin(t*2*np.pi/1.15-j*.8)+ev(ed,t)*[3,7,9,10][j]))
        s=ev(ey,t)
        for g in('-1','1'): O=ORIG['Death'][-1]['Eye'+g]; p['Eye'+g]=(O[0]*(1-s)*1.05,np.eye(3),np.full(3,s))
        for g,sx,st,en,dx,dy,yw in(('-1F',-1,1.90,2.55,.42,-.42,26),('1F',1,1.98,2.62,.36,.10,46),('-1H',-1,2.25,2.70,.22,.26,-20),('1H',1,2.2,2.70,.30,.18,-28)):
            sl_=k((0,0),(st,0),(en,1),(5,1)); q=ev(sl_,t); a,b,c={'1F':(.95,1.2,.12),'-1F':(1.4,1.68,-.12),'1H':(1.15,1.42,.1),'-1H':(.7,.95,-.05)}[g]
            ss=ev(k((0,0),(a,0),(b,1),(5,1)),t); lf=ev(k((0,0),(a,0),((a+b)/2,1),(b,0),(5,0)),t)
            f[g]=(f[g][0]+np.array([sx*dx*q+c*ss*(1-q),dy*q,.16*lf]),E(-10*lf,0,sx*yw*q*(1)))
        sl=max(sl,legs(p,f)); out.append(p)
    print('Death',len(out),'reach over',round(sl,3)); return out
def everything(heads):
    global H1; H1=heads
    low=-.40
    def walk(t,p,f):
        a=t*2*np.pi/(47/24); 
        add(p,'Spine',(.05*np.sin(a+.5),0,.028*np.sin(2*a))); mul(p,'Spine',E(1.2*np.sin(2*a+.6),3.0*np.sin(a+.6),5.*np.sin(a+1.6))); mul(p,'Neck',E(1.5*np.sin(2*a+1.6),-1.5*np.sin(a+.6),-6*np.sin(a+1.4))); mul(p,'Skull',E(1.5*np.sin(2*a+2.2),0,-4*np.sin(a+1.)))
        for j,n in enumerate(TAIL): mul(p,n,E(0,0,(7+2*j)*np.sin(a-.6-j*.85)))
    def idle(t,p,f):
        a=t*2*np.pi/(84/24); add(p,'Spine',(0,0,.018*np.sin(a))); mul(p,'Spine',E(.6*np.sin(a+.5),0,0)); mul(p,'Neck',E(1.2*np.sin(a-.6),0,2.5*np.sin(a+1))); mul(p,'Skull',E(1.2*np.sin(a-1),0,1.5*np.sin(a+.4)))
        for j,n in enumerate(TAIL): mul(p,n,E(0,0,(2+1.5*j)*np.sin(a-j*.8)))
    dr=key((0,low),(1.1,low),(1.9,low*.45),(2.35,.10),(2.9,.08),(3.4,.03),(4.05,0))
    def rise(t,p,f):
        q=ev(key((0,1),(1.1,1),(2.0,0),(4.05,0)),t); mul(p,'Neck',E(-4*q)); mul(p,'Skull',E(0)); mul(p,'Tail.1',E(2.5*q)); sh=ev(key((0,0),(2.2,0),(2.5,1),(3.1,1),(3.5,0),(4.05,0)),t); mul(p,'Skull',E(0,3*sh*np.sin(t*40),2.5*sh*np.sin(t*33))); mul(p,'Spine',E(-5*sh))
    def hide(t,p,f): mul(p,'Neck',E(-4)); mul(p,'Tail.1',E(2.5)); add(p,'Spine',(0,0,.008*np.sin(t*2*np.pi/(64/24))))
    def slam(t,p,f): 
        u=ev(key((0,0),(.35,.4),(.75,1),(.95,1),(1.1,-.6),(1.35,-.3),(1.8,0),(2.3,0)),t); mul(p,'Spine',E(-9*u)); add(p,'Spine',(0,.05*u,.16*max(u,0)+.12*min(u,0))); mul(p,'Jaw',E(22*max(u,0)))
        for g in('-1F','1F'):
            q=np.clip((t-.35)/.4,0,1)*(t<.98); q=q if t<.98 else 0.; q=max(q,0)*(1 if t<.93 else .5); f[g]=(f[g][0]+np.array([0,-.12*q,.55*q*q*(3-2*q)]),f[g][1]@E(-25*q))
    return {'Idle':kept('Idle',extra=idle),'Walk':kept('Walk',step=1.3,extra=walk),'Hit':kept('Hit',step=1.2),'Attack1':bite(),'Attack2':kept('Attack2'),'Attack3':kept('Attack3',extra=slam),'Entrance':kept('Entrance',drop=lambda t:ev(dr,t),extra=rise),'Hidden':kept('Hidden',drop=lambda t:low,extra=hide),'Death':death()}

def floor(A,Q,W,names):
    """nothing sinks into the ground: tail bones lift one after the other, the neck lifts the head, feet stay where they are"""
    dom=W.argmax(1); V={n:Q[np.where(dom==names.index(n))[0]] for n in ('Spine','Neck','Skull','Jaw',*TAIL)}
    def low(p,ns):
        w=fk(H1,p); return min((w[n][0]+(V[n]-H1[n])@w[n][1].T)[:,2].min() for n in ns)
    for nm,fr in A.items():
        up={n:[] for n in ('Neck',*TAIL)}; sp=[]
        for p in fr:
            sp.append(min(0,low(p,['Spine'])+.03))
            back={}
            for n,ns,sg,L in [('Neck',['Neck','Skull','Jaw'],-1,1.6)]+[(t,[t],1,.9) for t in TAIL]:
                tot=0
                for _ in range(8):
                    z=low(p,ns)-.01
                    if z>=0: break
                    d=np.degrees(min(.3,-z/L)); tot+=d; l,R,s=p[n]; p[n]=(l,E(sg*d)@R,s)
                up[n].append(tot)
                if n in TAIL[1:] and tot==0:      # the bones before it went up: this one comes back down to the ground
                    have=sum(up[q][-1] for q in TAIL[:TAIL.index(n)])+sum(min(0,back.get(q,0)) for q in TAIL)
                    for _ in range(8):
                        z=low(p,ns)-.03
                        if z<=.004 or have<=.05: break
                        d=min(np.degrees(min(.3,z/L)),have); have-=d; back[n]=back.get(n,0)-d; l,R,s=p[n]; p[n]=(l,E(-d)@R,s)
        print('  lifted',nm,{k:round(max(v),1) for k,v in up.items()},'belly',round(min(sp),2))
