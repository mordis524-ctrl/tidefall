"""Nine moves for the Meshy body of Glassmaw. A pose is a handful of numbers (degrees, meters); legs reach for their feet, feet stay where they stand, nothing sinks into the ground. -> moves.npz
+p nose down, +y to his left, +l leans so that his left side goes up. Jaw: 0 = as sculpted (open), -13 closed, + wider."""
import numpy as np
from scipy.interpolate import PchipInterpolator as PC
FPS=30;d=np.load('rig.npz');names=[str(k) for k in d['names']];ix={k:i for i,k in enumerate(names)};pos=d['pos'];par=d['parent'];NB=len(names)
SH=7;ang=np.radians([-62,-40,-19,2,22,43,64]);rad=[1.75,2.2,1.9,2.45,2.0,2.3,1.8];SHP=np.array([[np.sin(a)*r,0,2.75+np.cos(a)*r*.75] for a,r in zip(ang,rad)])
def Rx(a):a=np.radians(a);c,s=np.cos(a),np.sin(a);return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def Ry(a):a=np.radians(a);c,s=np.cos(a),np.sin(a);return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def Rz(a):a=np.radians(a);c,s=np.cos(a),np.sin(a);return np.array([[c,-s,0],[s,c,0],[0,0,1]])
def tl(p=0,y=0,l=0): return Ry(y)@Rx(p)@Rz(l)
def key(*kv): t,v=zip(*kv);f=PC(t,v);return lambda q:float(f(np.clip(q,t[0],t[-1])))
def ss(a,b,q): k=np.clip((q-a)/(b-a),0,1);return k*k*(3-2*k)
class Pose(dict):
    def __missing__(s,k): return 0.
LEGS=('FL','FR','HL','HR');GROW=('sword','wheel','crownL','crownR')
def frame(a,n): a=a/np.linalg.norm(a);n=n-a*(n@a);n/=np.linalg.norm(n);return np.stack([a,n,np.cross(a,n)],1)
J=lambda k:pos[ix[k]]
slack=0
def solve(p,feet):
    """feet[leg]=(x,y,z moved from home, yaw, heel, roll)"""
    global slack
    G=[None]*NB;g=np.ones(NB+SH)
    def put(k,R,at=None):
        i=ix[k];q=par[i]
        if q<0: G[i]=(R,pos[i]+(at if at is not None else 0));return
        Rp,Tp=G[q];G[i]=(Rp@R,Rp@(pos[i]-pos[q])+Tp+(at if at is not None else 0))
    put('root',Ry(p['rootYaw']),np.array([p['rx'],0,p['rz']]))
    put('body',tl(p['bp'],p['by'],p['bl']),G[0][0]@np.array([p['px'],p['py'],p['pz']]))
    put('hips',tl(p['hp'],p['hy'],p['hl']));put('chest',tl(p['cp'],p['cy'],p['cl']));put('neck',tl(p['np'],p['ny'],p['nl']));put('head',tl(p['Hp'],p['Hy'],p['Hl']));put('jaw',tl(p['jaw'],p['jy']))
    for i in range(1,7): put(f'tail{i}',tl(p[f'tp{i}'],p[f'ty{i}'],p[f'tl{i}']))
    for k in GROW: put(k,tl(p[k+'p'],0,p[k+'l']));g[ix[k]]=1+p['surge']+p[k+'g']
    R0,T0=G[0];T0=T0-R0@pos[0]
    for L in LEGS:
        x,y,z,yw,hl,rl=feet[L];s=1 if L[1]=='L' else -1;U,S,F,T=('up'+L,'lo'+L,'ft'+L,'to'+L)
        Rw=R0@Ry(yw)@Rx(hl)@Rz(rl);pv=np.array([J(T)[0],0,J(T)[2]+(.16 if hl>0 else -.5)]);a0=J(F)   # the heel comes up around the toes
        ank=R0@(Ry(yw)@(Rx(hl)@Rz(rl)@(a0-pv)+(pv-a0))+a0+np.array([x,y,z]))+T0
        q=ix['chest' if L[0]=='F' else 'hips'];Rp,Tp=G[q];h=Rp@(J(U)-pos[q])+Tp;u0=J(S)-J(U);s0=J(F)-J(S);L1,L2=np.linalg.norm(u0),np.linalg.norm(s0)
        v=ank-h;D=np.linalg.norm(v);m=.985*(L1+L2)
        if D>m: slack=max(slack,D-m);h=h+v/D*min(D-m,.10);ank=h+v/D*m;D=m
        D=max(D,abs(L1-L2)+.06);ax=v/np.linalg.norm(v);ank=h+ax*D;r0=J(F)-J(U);mid=u0-r0*(u0@r0)/(r0@r0);pole=Rp@mid+R0@np.array([.10*s,.05,0]);pole=pole-ax*(pole@ax);pole/=np.linalg.norm(pole)
        ca=(L1*L1+D*D-L2*L2)/(2*L1*D);e=h+ax*L1*ca+pole*L1*np.sqrt(max(0,1-ca*ca));n0=np.cross(r0,mid);n1=np.cross(ax,pole)
        G[ix[U]]=(frame(e-h,n1)@frame(u0,n0).T,h);G[ix[S]]=(frame(ank-e,n1)@frame(s0,n0).T,e);G[ix[F]]=(Rw,ank);G[ix[T]]=(R0@Ry(yw)@Rx(hl*.25 if hl>0 else hl)@Rz(rl),Rw@(J(T)-a0)+ank)
    return G,g
# --- the ground: points of every part, tail and head are lifted when they would sink in
V=d['v'];dom=d['ji'][:,0];PT={}
for k in('chest','neck','head','jaw','hips','body')+tuple(f'tail{i}' for i in range(1,7)):
    q=V[dom==ix[k]];PT[k]=q[np.argsort(q[:,1])[:max(40,len(q)//3)]]
def low(G,k): R,T=G[ix[k]];return (PT[k]@R[1]-pos[ix[k]]@R[1]+T[1]).min()
def ground(p,feet,lay=0.):
    p=Pose(p)
    for _ in range(6):
        G,g=solve(p,feet);b=min(low(G,k) for k in('body','hips','chest'))
        if b>=-.012: break
        p['py']-=b
    for _ in range(14):
        G,g=solve(p,feet);b=min(low(G,k) for k in('head','jaw','neck'))
        if b>=.0: break
        e=min(4,np.degrees(-b/1.7)+.2);p['np']-=e*.6;p['Hp']-=e*.4
    for i in range(1,7):
        for _ in range(10):
            G,g=solve(p,feet);b=low(G,f'tail{i}')
            if b>=-.005: break
            p[f'tp{i}']+=min(5,np.degrees(-b/.5)+.2)      # +p turns the tail (it points back) up
        if p['drape'] and i>1:                            # a resting tail comes back down to the ground
            for _ in range(8):
                G,g=solve(p,feet);b=low(G,f'tail{i}')
                if b<.03: break
                p[f'tp{i}']-=min(3,np.degrees(b/.6))
    return solve(p,feet)
def tail(p,t,amp,per,lag=.11,grow=1.25,off=0.,lift=0.):
    for i in range(1,7): p[f'ty{i}']+=off+amp*grow**(i-1)*np.sin(2*np.pi*(t/per-lag*i));p[f'tp{i}']+=lift/6
def feet0(): return {L:np.zeros(6) for L in LEGS}
def steps(t,plan,h=.20):
    """plan: (leg, from, to, x, z, yaw) one after the other"""
    f=feet0()
    for L,a,b,x,z,yw in plan:
        if t<=a: continue
        k=ss(a,b,t);f[L][[0,2,3]]+= (np.array([x,z,yw])-f[L][[0,2,3]])*k
        if t<b: u=(t-a)/(b-a);f[L][1]=h*np.sin(np.pi*u);f[L][4]=16*np.sin(np.pi*min(1,u*1.3))
    return f
TWO=2*np.pi
def idle(t,T=4.):
    a=TWO*t/T;p=Pose(py=.028*np.sin(a)-.02,cp=-1.2*np.sin(a),np=1.6*np.sin(a-.5)-2,ny=5*np.sin(a+.6)*.9,Hp=1.5*np.sin(a-.9)+1,Hy=3.5*np.sin(a+.1),Hl=1.5*np.sin(a+.3),jaw=-7+3.5*np.sin(a-.7)+1.3*np.sin(2*a),by=1.2*np.sin(a+1),bl=1.0*np.sin(a+.4),surge=.012*np.sin(a-.4))
    tail(p,t,2.6,T,.09,1.28);p['drape']=1;return p,feet0()
WT=1.24;DUTY=.64;ST={'F':.80,'H':.72};SP=.76/(DUTY*WT)
def walk(t,T=WT):
    a=TWO*t/T;p=Pose(py=-.035+.022*np.cos(2*a+.5),px=.045*np.sin(a+.3),bl=2.6*np.sin(a+.3),by=3.0*np.sin(a+1.1),cy=5.*np.sin(a+1.1),hy=-5.5*np.sin(a+1.1),cp=1.0*np.sin(2*a),hp=.8*np.sin(2*a+1),ny=-6.5*np.sin(a+.8),np=1.5*np.sin(2*a-.6),Hy=-3.*np.sin(a+.4),Hp=1.5*np.sin(2*a-1.2),Hl=-1.5*np.sin(a),jaw=-8+2.5*np.sin(2*a-1))
    tail(p,t,6.2,T,.135,1.14);p['drape']=1;f=feet0()
    for L,ph in(('FL',0.),('HR',.06),('FR',.5),('HL',.56)):
        u=(t/T+ph)%1;s=.76;z0=.0 if L[0]=='F' else -.02
        if u<DUTY: f[L][2]=z0+s*(.5-u/DUTY);f[L][4]=14*ss(.50,DUTY,u)
        else: v=(u-DUTY)/(1-DUTY);k=v-np.sin(TWO*v)/TWO*.75;f[L][2]=z0+s*(-.5+k);f[L][1]=.17*np.sin(np.pi*v)**1.2;f[L][4]=14*(1-ss(0,.35,v))+18*np.sin(np.pi*min(1,v*1.4))*(v<.72)-9*ss(.55,.85,v)*(1-ss(.9,1,v))
        f[L][0]=.03*np.sin(np.pi*(u-DUTY)/(1-DUTY))*(1 if L[1]=='L' else -1) if u>DUTY else 0
    return p,f
def bite(t,T=2.0):
    k=key;p=Pose();c=k((0,0),(.34,.55),(.66,1),(.78,1.04),(.90,-.75),(1.,-1.),(1.45,-.8),(1.8,-.1),(2,0))(t);sh=k((0,0),(.95,0),(1.02,1),(1.3,.85),(1.46,0),(2,0))(t);w=np.sin(TWO*(t-.95)/.21)
    p.update(pz=-.34*c if c>0 else -.62*c,py=-.10*max(c,0)-.03*max(-c,0),bp=-3.*c,cp=-3.5*c,cy=-5*max(c,0)+sh*w*4,bl=sh*w*3)
    p['np']=k((0,-2),(.35,-9),(.66,-19),(.78,-21),(.91,3),(1.05,2),(1.45,0),(2,-2))(t);p['ny']=-11*max(c,0)+sh*w*9;p['Hp']=k((0,1),(.35,-6),(.66,-15),(.78,-16),(.90,3),(1.0,2),(1.45,1),(2,1))(t);p['Hy']=-6*max(c,0)+sh*w*9;p['Hl']=10*max(c,0)+sh*w*12
    p['jaw']=k((0,-7),(.25,2),(.62,21),(.80,26),(.895,-14),(1.35,-13),(1.55,-4),(2,-7))(t);p['surge']=k((0,0),(.9,0),(.97,.06),(1.2,0),(2,0))(t)
    for i in range(1,7): u=t-.05*i;p[f'ty{i}']=k((0,0),(.6,3),(.95,-4),(1.4,-1),(2,0))(u)*(1+.2*i)*1.4;p[f'tp{i}']=k((0,0),(.75,1.5),(.98,3.5),(1.4,0),(2,0))(u)
    f=steps(t,[('FL',.77,.93,.0,.52,0),('FR',.80,.96,.0,.46,0),('FL',1.46,1.72,0,0,0),('FR',1.66,1.92,0,0,0)],.24)
    h=k((0,0),(.8,0),(.95,1),(1.4,.75),(1.8,0),(2,0))(t);f['HL'][4]+=17*h;f['HR'][4]+=17*h;return p,f
def swipe(t,T=2.4):
    k=key;p=Pose();w=k((0,0),(.35,.45),(.72,1),(.86,1.03),(1.14,-.72),(1.34,-1.),(1.62,-.75),(2.05,-.1),(2.4,0))   # +1 wound up, -1 swept through
    c=w(t);p.update(rootYaw=32*c,rx=.10*c,px=-.10*c,py=-.09*abs(c),bl=-5*c,by=5*c,hy=13*c,hl=-4*c,cy=-12*c,ny=-19*c,Hy=-14*c,np=3*abs(c),Hl=-5*c,Hp=-3*abs(c))
    p['jaw']=k((0,-7),(.7,-11),(1.,12),(1.4,8),(1.9,-5),(2.4,-7))(t)
    for i in range(1,7):
        u=t-.040*i;q=w(u);p[f'ty{i}']=(17+1.6*i)*q if q>0 else (14+1.6*i)*q;p[f'tp{i}']=(k((0,0),(.7,3.5),(.95,1.5),(1.2,1.2),(1.5,0),(2.4,0))(u))*(1 if i<4 else .5)
    hold=np.radians(24*c)
    f=steps(t,[('FR',.10,.34,0,0,0),('FL',.30,.56,0,0,0)],.0);
    # the feet stay where they are on the ground while he turns over them, short steps in between
    def turned(L,y):   # home of that foot after he has turned by y, seen from him now
        a=J('ft'+L);r=Ry(y-32*c)@(a*[1,0,1])-a*[1,0,1];return r[0]+.10*c*0,r[2],y-32*c
    plan={'FL':[(0,0),(.26,0),(.50,27),(.92,27),(1.13,-26),(1.78,-26),(2.0,0),(2.4,0)],'FR':[(0,0),(.10,0),(.34,27),(.99,27),(1.20,-26),(1.62,-26),(1.84,0),(2.4,0)],'HL':[(0,0),(.14,0),(.38,27),(.99,27),(1.20,-26),(1.88,-26),(2.10,0),(2.4,0)],'HR':[(0,0),(.30,0),(.54,27),(.92,27),(1.13,-26),(1.70,-26),(1.92,0),(2.4,0)]}
    for L,q in plan.items():
        y=0;up=0
        for (a,ya),(b,yb) in zip(q,q[1:]):
            if a<=t<=b: y=ya+(yb-ya)*ss(a,b,t);up=np.sin(np.pi*(t-a)/(b-a)) if ya!=yb else 0
        xx,zz,yw=turned(L,y);f[L][:]=[xx,.17*up,zz,yw,14*up,0]
    return p,f
def slam(t,T=2.5):
    k=key;p=Pose();r=k((0,0),(.25,-.15),(.80,1),(1.02,1.05),(1.17,-.12),(1.32,.03),(1.6,0),(2.5,0))(t);im=k((0,0),(1.15,0),(1.2,1),(1.5,.35),(2.,0),(2.5,0))(t);w=np.sin(TWO*(t-1.17)/.12)*im
    p.update(bp=-19*r,cp=-15*r,hp=6*r,py=.40*r-.12*im,pz=-.20*r,bl=w*1.6)
    p['np']=k((0,-2),(.25,4),(.80,-20),(1.02,-24),(1.18,16),(1.4,6),(1.9,-4),(2.5,-2))(t);p['Hp']=k((0,1),(.8,-14),(1.02,-16),(1.18,10),(1.45,2),(2.5,1))(t);p['Hl']=w*3
    p['jaw']=k((0,-7),(.5,10),(.9,24),(1.1,20),(1.2,-9),(1.5,-2),(1.8,14),(2.1,4),(2.5,-7))(t);p['surge']=k((0,0),(.9,.02),(1.16,.0),(1.27,.26),(1.45,.17),(1.8,.15),(2.3,0),(2.5,0))(t)
    for j,n in enumerate(GROW): p[n+'l']=w*3*(1 if j%2 else -1)
    for i in range(1,7): u=t-.04*i;p[f'tp{i}']=k((0,0),(.8,-1.5),(1.1,2),(1.24,6),(1.45,0),(2.5,0))(u);p[f'ty{i}']=2*np.sin(TWO*u/1.2+i*.5)*ss(0,.3,t)*(1-ss(1.9,2.4,t))
    f=feet0()
    for L,dl,s in(('FL',0.,1),('FR',.03,-1)):
        u=t-dl;q=k((0,0),(.30,0),(.72,1),(1.0,1.06),(1.16,0),(2.5,0))(u);f[L][:]=[.05*s*q,.62*q,-.02*q+.10*np.clip(q,0,1)*(t<1.02),0,-22*q,6*s*q]
    p['shards']=t;return p,f
def hit(t,T=1.0):
    k=key;q=k((0,0),(.10,1),(.24,.85),(.5,-.18),(.75,.05),(1,0));c=q(t);p=Pose(pz=-.20*c,py=-.07*c,bl=5*c,by=-4*c,bp=-3*c,cy=-6*c,cl=3*c,jaw=-7+19*max(c,0),surge=.03*c);p['np']=-2-9*c;p['ny']=-13*q(t-.03);p['Hp']=1-7*q(t-.03);p['Hy']=-9*q(t-.05);p['Hl']=13*q(t-.04)
    for i in range(1,7): u=q(t-.05*i);p[f'ty{i}']=7*u;p[f'tp{i}']=2.5*max(u,0)
    f=steps(t,[('FR',.08,.26,-.05,-.20,0),('FR',.55,.80,0,0,0)],.13);p['drape']=ss(.6,.9,t)>.5;return p,f
LOW=-.24
def lying(a): return Pose(py=LOW+.016*np.sin(a),np=15+.7*np.sin(a-.4),Hp=-9,jaw=-13,Hy=5,ny=7,by=-3,cp=-.5*np.sin(a),surge=.01*np.sin(a))
CURL=[3,7,9,10,10,9];FOLD={'FL':(.10,0,.10,14),'FR':(-.10,0,.16,-10),'HL':(.06,0,.02,8),'HR':(-.06,0,.0,-8)}
def hidden(t,T=3.2):
    a=TWO*t/T;p=lying(a);
    for i in range(1,7): p[f'ty{i}']=CURL[i-1]+(.8*np.sin(a-.5*i) if i>3 else 0)
    p['drape']=1;f=feet0()
    for L,(x,_,z,yw) in FOLD.items(): f[L][[0,2,3]]=x,z,yw
    return p,f
def mix(a,b,q): return Pose({k:a[k]*(1-q)+b[k]*q for k in set(a)|set(b)})
def entrance(t,T=4.4):
    k=key;A=lying(0);B,_=idle(0);u=ss(.95,2.0,t)
    for i in range(1,7): A[f'ty{i}']=CURL[i-1]
    for i in(4,5,6): A[f'ty{i}']-=.8*np.sin(.5*i)
    p=mix(A,B,u);tr=k((0,0),(.35,0),(.55,1),(.95,.8),(1.2,0),(4.4,0))(t);ro=k((0,0),(2.1,0),(2.55,1),(3.45,1),(3.95,0),(4.4,0))(t);wi=k((0,0),(1.75,0),(2.15,1),(2.5,0),(4.4,0))(t)
    w=np.sin(TWO*t/.11);p['px']+=.016*w*tr;p['bl']+=1.3*w*tr+1.0*np.sin(TWO*t/.14)*ro;p['surge']+=k((0,0),(.4,0),(.62,.12),(.95,.05),(2.4,.02),(2.62,.24),(3.4,.18),(4.1,0),(4.4,0))(t)
    p['py']+=-.10*wi+.10*ro;p['pz']+=-.14*wi+.16*ro;p['cp']+=5*wi-11*ro;p['bp']+=-3*ro;p['np']+=9*wi-17*ro;p['Hp']+=5*wi-16*ro;p['Hl']+=3*np.sin(TWO*t/.15)*ro;p['ny']+=5*np.sin(TWO*(t-2.5)/1.1)*ro;p['jaw']+=k((0,0),(1.9,0),(2.2,2),(2.5,31),(3.4,29),(3.8,4),(4.4,0))(t)
    for i in range(1,7): r=k((0,0),(2.2,0),(2.6,1),(3.5,1),(4.1,0),(4.4,0))(t-.03*i);p[f'tp{i}']+=(6 if i<3 else 1.5)*r;p[f'ty{i}']+=(5+i)*np.sin(TWO*(t/1.0-.10*i))*r
    p['drape']=(t<2.1) or (t>4.05);f=feet0()
    for L,a,b in(('FL',.95,1.28),('HR',1.15,1.45),('FR',1.32,1.62),('HL',1.5,1.8)):
        x,_,z,yw=FOLD[L];q=ss(a,b,t);f[L][[0,2,3]]=np.array([x,z,yw])*(1-q);f[L][1]=.18*np.sin(np.pi*np.clip((t-a)/(b-a),0,1))
    return p,f
def death(t,T=5.0):
    k=key;p=Pose();st=k((0,0),(.25,-.6),(.75,1),(1.25,-.5),(1.7,.35),(2.1,0),(5,0))(t);dn=k((0,0),(1.5,0),(2.05,.45),(2.45,.62),(2.8,1.0),(2.95,.94),(3.15,1.),(5,1.))(t);rr=k((0,0),(.3,.0),(.8,1),(1.3,.75),(1.9,.1),(5,0))(t);ro=k((0,0),(2.3,0),(2.95,1),(3.2,.92),(3.6,1),(5,1))(t)
    p.update(px=.16*st,bl=6*st-14*ro,by=5*st+4*dn,py=LOW*1.0*dn+.04*rr,pz=-.12*rr-.16*dn,bp=-4*rr+3*k((0,0),(1.6,0),(2.1,1),(2.8,0),(5,0))(t),cp=-7*rr,cl=-4*ro,hy=-4*dn)
    p['np']=k((0,-2),(.25,7),(.8,-20),(1.3,-12),(1.9,-6),(2.4,-10),(2.85,6),(3.05,15),(3.2,13),(3.4,15),(5,15))(t);p['Hp']=k((0,1),(.25,5),(.8,-17),(1.3,-9),(1.9,-4),(2.4,-9),(2.9,-3),(3.1,-6),(5,-6))(t);p['ny']=9*st+15*dn;p['Hy']=7*st+9*dn;p['Hl']=-8*st-16*ro
    p['jaw']=k((0,-7),(.3,-2),(.8,27),(1.25,18),(1.7,2),(2.2,12),(2.8,15),(3.05,-5),(3.3,1),(3.8,3),(5,3))(t);p['surge']=k((0,0),(.8,.10),(1.4,0),(5,0))(t)
    for i in range(1,7): u=t-.06*i;e=k((0,0),(.4,1),(2.4,1),(3.3,.2),(4.,0),(5,0))(t);p[f'ty{i}']=e*(6+1.5*i)*np.sin(TWO*(u/1.15))+k((0,0),(2.0,0),(3.2,1),(5,1))(u)*[2,-5,-8,-9,-9,-8][i-1];p[f'tp{i}']=3.*e*(i<3)
    p['drape']=ss(2.9,3.0,t)>.5;f=steps(t,[('FR',.55,.82,-.14,.05,0),('FL',1.0,1.28,.12,-.05,0),('HR',1.15,1.4,-.06,.0,0),('FL',2.0,2.5,.20,.34,22),('FR',2.1,2.62,-.26,.06,-34),('HL',2.3,2.72,.12,.10,18),('HR',2.35,2.75,-.12,-.05,-22)],.13);return p,f
M={'Idle':(idle,4.,1),'Walk':(walk,WT,1),'Attack1':(bite,2.,0),'Attack2':(swipe,2.4,0),'Attack3':(slam,2.5,0),'Hit':(hit,1.,0),'Hidden':(hidden,3.2,1),'Entrance':(entrance,4.4,0),'Death':(death,5.,0)}
def shard(i,t):
    a=1.20+.035*abs(i-3)+.012*(i%3);up=key((0,.001),(a,.001),(a+.13,1.06),(a+.22,1.),(2.05+.03*i,.98),(2.28+.02*i,.001),(2.6,.001))(t);return max(up,.001)
def bake():
    global slack;out={}
    for n,(fn,T,loop) in M.items():
        F=int(round(T*FPS));slack=0;A=np.zeros((F+1,NB+SH,3,4));S=np.ones((F+1,NB+SH));st=Pose(idle(0)[0]);st.update(drape=0);sf=feet0()
        for f in range(F+1):
            t=f/F*T;p,ft=fn(t%T if loop else t)
            if not loop and n not in('Death','Entrance'):      # starts and ends standing like Idle
                q=min(ss(0,.22,t),1-ss(T-.25,T,t));b=Pose(idle(0)[0]);dr=p['drape'] or q<.5;p=mix(b,p,q);p['drape']=dr
            if n=='Death': q=ss(0,.22,t);dr=p['drape'] or q<.5;p=mix(Pose(idle(0)[0]),p,q);p['drape']=dr
            G,g=ground(p,ft)
            for i in range(NB): A[f,i,:,:3]=G[i][0];A[f,i,:,3]=G[i][1]
            A[f,NB:,:,:3]=np.eye(3)
            for i in range(SH): s=shard(i,t) if n=='Attack3' else .001;A[f,NB+i,:,3]=SHP[i]+[0,(s-1)*.0,0];g[NB+i]=s
            S[f]=g
        # where the ground pass switched a tail joint, soften it
        if loop: A[-1]=A[0];S[-1]=S[0]
        jump=np.abs(np.diff(A[:,:NB,:,3],axis=0)).max((1,2));print(n,F+1,'leg too short by',round(slack,3),'biggest step',round(float(jump.max()),2),'at',round(float(jump.argmax()/FPS),2))
        out[n]=A.astype('f4');out[n+'__g']=S.astype('f4')
    np.savez('moves.npz',**out);print('walk covers',round(SP,2),'m a second')
if __name__=='__main__': bake()
