# THE PICK-ME-NOT. Big idea: a black flower that uses its petals as the fingers of a hand. It stands alone until you come too close, then the stalk
# bends down, the tips touch the ground, and it gets up and walks on them, dragging its root behind it with a thorn at the end.
# 1 unit = 3.5 m. Built in the walking pose (that is what the bones rest in); standing is a clip. It looks down -Y. Own bones solver at the bottom of the file's
# first half: petals are fingers with a target on the ground or in the flower, stalk and root are one line through five points.
import sys,os
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../redmoon'))
from stonekit import *
from scipy.interpolate import CubicSpline
g=np.random.default_rng(13)
WINE=('#08040e','#170a1a','#2c1228','#573048','#a87890');THROAT=('#0a0208','#24040f','#5c0a1e','#c02238','#ff7a70');STEM=('#0a0e16','#141f26','#26383a','#4c5e58','#9aa08c');ROOT=('#160a18','#38202c','#6a4440','#a0785c','#d8b890');THORN=('#1a0814','#4a1024','#a83a3c','#f4d0a8');BONE_=('#5a2a3c','#b08a78','#f0dcc0')
glow('heart','#ff2f4f',.95,1.,.35);glow('ember','#ff5a5a',.7,1.,.4)
B=bone
CC=np.array([0,0,1.16]);OPEN=np.array([0,-.5,-.866]);E2=np.cross(OPEN,(1.,0,0));E2/=np.linalg.norm(E2)          # E2 = the way "front" lies inside the flower
if E2[1]>0: E2=-E2
FING=dict(f=0.,aL=66.,aR=-66.,bL=136.,bR=-136.);FOOT=dict(f=1.62,aL=1.58,aR=1.58,bL=1.42,bR=1.42)
def radial(k,cup=False): a=np.radians(FING[k]);return np.sin(a)*np.array([1.,0,0])+np.cos(a)*(E2 if cup else np.array([0,-1.,0]))
GEO={}
for k in FING:
    b=CC+radial(k,True)*.30+OPEN*.05;r=radial(k);kn=np.array([0,0,1.62])+r*.98;tip=r*FOOT[k];GEO[k]=(b,kn,tip,r)
B('root',None,(0,0,0));B('cup','root',CC);B('heart','cup',CC+OPEN*.02)
for k,(b,kn,tip,r) in GEO.items(): B('up'+k,'cup',b);B('lo'+k,'up'+k,kn);B('end'+k,'lo'+k,kn+(tip-kn)*.80)
# ---- the line of stalk and root: P0 on the back of the flower, then five points
NST=15;LEN=4.55;REST=[(0,.72,1.98),(0,1.50,1.50),(0,1.98,.50),(0,2.70,.12),(0,3.70,.14)];SB=np.linspace(0,LEN,NST+1)[:-1]
def line(D,pts,n=160):   # -> dense points along the line, by length, starting at the cup
    p0=(D@np.array([*(CC-OPEN*.24),1]))[:3];d0=(D[:3,:3]@(-OPEN));P=np.vstack([p0,p0+d0*.22,np.array(pts,float)]);t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1)**.6)];c=CubicSpline(t,P)(np.linspace(0,t[-1],n));L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(c,axis=0),axis=1))]
    if L[-1]<LEN+.05: e=(c[-1]-c[-2]);e/=np.linalg.norm(e);k=np.linspace(0,1,12)[1:,None];c=np.vstack([c,c[-1]+e*k*(LEN+.05-L[-1])]);L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(c,axis=0),axis=1))]
    return c,L
def frames(D,pts,s):   # frames (z along the line) at the lengths s, carried without twist from the cup
    c,L=line(D,pts);at=lambda u:np.array([np.interp(u,L,c[:,i]) for i in range(3)]).T;u0=D[:3,:3]@np.array([1.,0,0]);o=[];fine=np.linspace(0,LEN,120);p=at(fine);T_=np.gradient(p,axis=0);T_/=np.linalg.norm(T_,axis=1)[:,None]+1e-9;X=[];u=u0/np.linalg.norm(u0)
    for t in T_: u=u-t*(u@t);u/=np.linalg.norm(u)+1e-9;X.append(u)
    X=np.array(X)
    for q in np.atleast_1d(s): t=np.array([np.interp(q,fine,T_[:,i]) for i in range(3)]);t/=np.linalg.norm(t);x=np.array([np.interp(q,fine,X[:,i]) for i in range(3)]);x-=t*(x@t);x/=np.linalg.norm(x);m=np.eye(4);m[:3,0]=x;m[:3,1]=np.cross(t,x);m[:3,2]=t;m[:3,3]=at(np.array([q]))[0];o.append(m)
    return o
FR0=frames(np.eye(4),REST,SB);IF0=[np.linalg.inv(m) for m in FR0]
for i in range(NST): B(f'st{i}','root' if i==0 else f'st{i-1}',FR0[i][:3,3])
def on(s,a=0.,r=0.): m=frames(np.eye(4),REST,[s])[0];return m@rot('z',a)@tr(r,0,0)
def stw(V):   # weights along the line
    s=np.linspace(0,LEN,200);p=np.array([m[:3,3] for m in frames(np.eye(4),REST,s)]);_,k=cKDTree(p).query(V);u=s[k]/(LEN/NST);i=np.clip(np.floor(u).astype(int),0,NST-1);f=np.clip(u-i,0,1);W={}
    for j in range(NST): w=np.where(i==j,1-f,0)+np.where(i+1==j,f,0)+(np.where(i==NST-1,f,0) if j==NST-1 else 0);W[f'st{j}']=w
    return W
# ---- petals
def center(k,v):   # the middle of the blade, base to tip, round at the knuckle
    b,kn,tip,r=GEO[k];v=np.clip(v,0,1);a=.31;h=.16
    if v<a-h: return b+(kn-b)*(v/a)
    if v>a+h: return kn+(tip-kn)*((v-a)/(1-a))
    p0=b+(kn-b)*((a-h)/a);p2=kn+(tip-kn)*(h/(1-a));t=(v-a+h)/(2*h);return p0*(1-t)**2+kn*2*t*(1-t)+p2*t*t
WID=lambda v:np.interp(v,[0,.10,.30,.52,.72,.88,.96,1.],[.14,.23,.385,.430,.320,.15,.06,.02])
def blade(k,j,nu=8,nv=30):
    h=np.random.default_rng(j+3);nl,nr=h.normal(size=(2,nv+1))*.045;b,kn,tip,r=GEO[k];side=np.cross(r,(0,0,1.));side/=np.linalg.norm(side)
    def fn(u,v):
        c=center(k,v);d=center(k,v+.01)-center(k,v-.01);d/=np.linalg.norm(d);n=np.cross(side,d);n=n if n@(r+np.array([0,0,1.]))>0 else -n;x=2*u-1;w=WID(v)*(1+(nl if x<0 else nr)[int(round(v*nv))]*min(1,4*(1-v)))
        return c+side*x*w-n*(.30*w*x*x+.03*np.sin(v*17+j+x*2)*x*x)+n*.035*np.exp(-(x/.16)**2)*(1-v),n
    return patch(fn,nu,nv,lambda u,v:.030*(1-.7*abs(2*u-1))+.012)
VEIN=lambda x,v:np.minimum(np.abs(x),np.abs(((v*9-np.abs(x)*2.1)%1)-.5)*.9+.06)
def p_petal(k):
    b,kn,tip,r=GEO[k];side=np.cross(r,(0,0,1.));side/=np.linalg.norm(side);vs=np.linspace(0,1,120);cs=np.array([center(k,v) for v in vs]);tree=cKDTree(cs)
    def f(q,N,Nw,ao,cv):
        _,i=tree.query(q);v=vs[i];x=((q-cs[i])@side)/WID(v);nout=np.array([0,0,1.])*.6+r;out=ss(-.15,.25,(Nw@(nout/np.linalg.norm(nout)))+0*x);d=VEIN(x,v)
        L=.30+.30*Nw[:,2]+.20*(noise(q*A(1,1,1),.06,4)-.5)+.22*(fbm(q,.28,6)-.5)+.08*np.abs(x);co=ramp(L,*WINE);co=mix(co,'#8a1c38',ss(.085,.02,d)*(.75-.45*v));co=mix(co,'#b88098',ss(.88,.99,np.abs(x))*.6)
        Li=.10+.10*Nw[:,2]+.36*np.clip(1-v*2.2,0,1)+.16*(noise(q,.07,9)-.5);ci=ramp(Li,*THROAT);ci=mix(ci,ramp(Li*.6+.10,*WINE),ss(.18,.62,v));ci=mix(ci,'#d02844',ss(.10,.015,d)*(1-.65*v)*.85);ci=mix(ci,'#8a4a62',ss(.88,.99,np.abs(x))*.6)
        return mix(ci,co,out)
    return f
for j,k in enumerate(FING):
    b,kn,tip,r=GEO[k]
    def sk(V,k=k):
        vs=np.linspace(0,1,160);cs=np.array([center(k,v) for v in vs]);_,i=cKDTree(cs).query(V);v=vs[i];lo=ss(.31-.17,.31+.17,v);en=ss(.76,.92,v);cu=ss(.10,.0,v)*.6;return {'cup':cu,'up'+k:(1-lo)*(1-cu),'lo'+k:lo*(1-en),'end'+k:lo*en}
    part('petal_'+k,mesh=blade(k,j),paint=p_petal(k),skin=sk,w=.95,ao=False)
    d=(tip-kn)/np.linalg.norm(tip-kn);part('claw_'+k,mesh=tube(bez([tip-d*.26,tip-d*.12+r*.05,tip+np.array([0,0,.0])],6),np.array([.030,.052,.046,.034,.018,.003]),6),paint=lambda q,N,Nw,ao,cv:ramp(.80-1.7*q[:,2]+.2*(Nw[:,2]),*THORN),bone='end'+k,w=.7,ao=False)
# ---- the cup: a green-black calyx, a throat, a ring of threads, one red light deep inside
CF=np.eye(4);CF[:3,0]=(1,0,0);CF[:3,2]=OPEN;CF[:3,1]=np.cross(OPEN,(1.,0,0));CF[:3,3]=CC
part('calyx',mesh=moved(lathe([(.001,-.34),(.13,-.32),(.24,-.24),(.36,-.10),(.40,.02),(.37,.12),(.30,.13),(.24,.02),(.16,-.08),(.001,-.10)],20),CF),paint=lambda q,N,Nw,ao,cv:(lambda t:mix(ramp(.40+.34*Nw[:,2]+.3*(noise(q,.07)-.5),*STEM),ramp(.40+.25*(noise(q,.05)-.5),*THROAT),t))(ss(-.1,.4,N@A(*OPEN))),bone='cup',w=1.1,ao=False)
def sepal(L=.62,w=.12): t=np.linspace(0,1,6);V=[];[V.extend([(-w*np.sin(PI*(.18+.82*u)),L*u,.10*np.sin(u*3.)-.22*u*u),(0,L*u,.10*np.sin(u*3.)-.22*u*u+.035*(1-u)),(w*np.sin(PI*(.18+.82*u)),L*u,.10*np.sin(u*3.)-.22*u*u)]) for u in t];Fc=[];[Fc.extend([(i*3+a,i*3+a+1,i*3+a+4),(i*3+a,i*3+a+4,i*3+a+3),(i*3+a+1,i*3+a,i*3+a+3),(i*3+a+1,i*3+a+3,i*3+a+4)][:2]) for i in range(5) for a in(0,1)];V=np.array(V,float);lo=V-[0,0,.02];n=len(V);F_=np.array(Fc);return np.vstack([V,lo]),np.vstack([F_,F_[:,::-1]+n])
part('sepals',mesh=sepal(),paint=lambda q,N,Nw,ao,cv:mix(ramp(.36+.32*Nw[:,2]+.3*(noise(q,.06)-.5)+.4*q[:,1],*STEM),'#8a2a48',ss(.35,.60,q[:,1])*.7),inst=[(CF@rot('z',36+72*i)@tr(0,.34,-.06)@rot('x',-22),'cup') for i in range(5)],w=.9,ao=False)
part('threads',mesh=join([moved(tube(bez([(0,.17,-.06),(0,.21,.16),(0,.25,.34)],5),np.array([.016,.014,.012,.010,.006]),4),rot('z',i*30+g.normal()*6)) for i in range(12)]),paint=lambda q,N,Nw,ao,cv:ramp(.25+1.6*q[:,2],*THROAT),inst=[(CF,'cup')],w=.7,ao=False)
part('drops',mesh=join([moved(lathe([(.001,-.030),(.028,0),(.001,.045)],5),rot('z',i*30)@tr(0,.25,.35)) for i in range(0,12,2)]),inst=[(CF,'cup')],mat='ember',ao=False)
part('heart',mesh=lathe([(.001,-.13),(.09,-.09),(.125,0),(.09,.09),(.001,.13)],12),inst=[(CF@tr(0,0,.02),'heart')],mat='heart',ao=False)
def jawp(L=.62,W=.17,nu=6,nv=12):
    def fn(u,v): x=2*u-1;w=W*np.sin(PI*(.22+.78*v)**1.25)**.8+.004;a=v*1.75;y=.20+.16*np.sin(a*1.1);z=-.04+L*v;return np.array([x*w,y-.22*v*v+.10*w*x*x*0,z]),np.array([x*.5,1.,.15])
    return patch(fn,nu,nv,.014)
part('hood',mesh=jawp(),paint=lambda q,N,Nw,ao,cv:(lambda x,v:mix(mix(ramp(.24+.24*Nw[:,2]+.2*(noise(q,.05)-.5)+.12*v,*WINE),ramp(.62-.6*v+.2*(noise(q,.05)-.5),*THROAT),ss(.1,-.2,N[:,1])),'#b02844',ss(.10,.02,VEIN(x*3,v))*(.8-.6*v)))(q[:,0]/.17,(q[:,2]+.04)/.62),inst=[(CF@rot('z',36+72*i),'cup') for i in range(5)],w=.9,ao=False)   # five short petals over the light: it looks out between them
# ---- stalk and root
RAD=lambda s:np.interp(s,[0,.12,.5,1.6,2.02,2.22,2.42,2.70,3.3,4.0,4.35,LEN],[.20,.135,.115,.125,.17,.29,.30,.21,.135,.10,.085,.05])
def stem():
    s=np.unique(np.r_[np.linspace(0,1.9,20),np.linspace(1.9,2.8,11),np.linspace(2.8,4.35,15)]);fr=frames(np.eye(4),REST,s);seg=9;V=[];Fc=[]
    for m,q in zip(fr,s):
        for i in range(seg): a=2*PI*i/seg;r=RAD(q)*(1+.07*np.sin(a*3+q*2.2)+(.06*np.sin(q*21+i*2.4) if q>1.95 else .02*np.sin(q*9)));V.append(m[:3,3]+(m[:3,0]*np.cos(a)+m[:3,1]*np.sin(a))*r)
    for j in range(len(s)-1):
        for i in range(seg): a=j*seg+i;b=j*seg+(i+1)%seg;Fc+=[(a,b,b+seg),(a,b+seg,a+seg)]
    return np.array(V),np.array(Fc)
_s=np.linspace(0,LEN,300);_t=cKDTree(np.array([m[:3,3] for m in frames(np.eye(4),REST,_s)]))
def p_stem(q,N,Nw,ao,cv): s=_s[_t.query(q)[1]];L=.40+.34*Nw[:,2]+.24*(noise(q*A(1,1,1),.05,3)-.5)+.20*(fbm(q,.2,5)-.5);c=ramp(L,*STEM);c=mix(c,ramp(L+.02,*WINE),ss(.55,.72,fbm(q,.16,9))*.8+ss(.35,.0,s)*.6);return mix(c,ramp(L-.02,*ROOT),ss(1.85,2.15,s+.2*(noise(q,.09)-.5)))
part('stem',mesh=stem(),paint=p_stem,skin=stw,w=.85,ao=False)
SP=[]
for i in range(17): s=.22+i*.104;SP.append((on(s,i*137.5,RAD(s)*.86)@rot('y',90-22)@sc(g.uniform(.75,1.25)),f'st{int(round(s/(LEN/NST)))}'))
part('spikes',mesh=tube(bez([(0,0,0),(0,0,.10),(.03,0,.20)],4),np.array([.042,.030,.015,.002]),5),paint=lambda q,N,Nw,ao,cv:ramp(.15+4.*q[:,2],*THORN),inst=SP,w=.7,ao=False)
RT=[]
for i in range(13): s=2.14+.052*i+(.25*(i-8) if i>8 else 0);RT.append((on(s,i*111,RAD(s)*.75)@rot('y',90+34)@sc(1.15-.05*i),f'st{min(NST-1,int(round(s/(LEN/NST))))}'))
part('rootlets',mesh=tube(bez([(0,0,0),(0,.05,.22),(.10,-.06,.40),(.05,.08,.62)],6),np.array([.045,.036,.028,.02,.012,.003]),4),paint=lambda q,N,Nw,ao,cv:ramp(.40+.3*Nw[:,2]+.3*(noise(q,.05)-.5),*ROOT),inst=RT,w=.6,ao=False)
part('thorn',mesh=tube(bez([(0,0,-.30),(0,0,.0),(-.03,0,.26),(.10,0,.56)],9),np.array([.09,.135,.140,.125,.10,.075,.050,.026,.003]),7),paint=lambda q,N,Nw,ao,cv:ramp(.10+.75*ss(-.25,.55,q[:,2])+.22*Nw[:,2]+.2*(noise(q*A(1,1,.2),.03)-.5),*THORN),inst=[(on(LEN-.22),f'st{NST-1}')],w=1.,ao=False)
B('sock_thorn',f'st{NST-1}',(on(LEN-.22)@np.array([.10,0,.56,1]))[:3]);B('sock_heart','cup',CC+OPEN*.25);B('sock_bulb','st7',FR0[7][:3,3])
def oldleaf(L=1.15,W=.24,nv=10):
    def fn(u,v): x=2*u-1;w=W*np.sin(PI*(.10+.90*v)**.8)*(1+.22*np.sin(v*31)*(abs(x)>.6))+.012;return np.array([x*w,L*v,.24*np.sin(v*2.2)-.62*v*v+.35*w*abs(x)]),np.array([0,0,1.])
    return patch(fn,4,nv,.012)
part('oldleaves',mesh=oldleaf(),paint=lambda q,N,Nw,ao,cv:(lambda L,x:mix(mix(ramp(L,*STEM),ramp(L+.05,'#241418','#54382e','#94785c'),ss(.5,.75,noise(q,.14)+.25*q[:,1])),'#a89878',ss(.022,.008,x)*.7))(.36+.3*np.abs(N[:,2])*np.sign(Nw[:,2]+.3)+.3*(noise(q,.05)-.5),np.minimum(np.abs(q[:,0]),np.abs(((q[:,1]*7-np.abs(q[:,0])*4)%1)-.5)*.3+.01)),inst=[(on(1.30,-60,.09)@rot('y',90)@rot('z',-90)@rot('x',18),f'st{int(round(1.30/(LEN/NST)))}'),(on(1.72,115,.09)@rot('y',90)@rot('z',-90)@rot('x',10)@sc(.85),f'st{int(round(1.72/(LEN/NST)))}')],w=.9,ao=False)
CFG['tone']=(1.02,1.10,1.10);CFG['cy']=1.;UNIT=3.5;CFG['json']={'unit':UNIT}
# ---- its own solver. Channels: cup.t, cup, root, root.t · <finger>.g shift of the tip on the ground · <finger>.o (how far out of the flower, how wide, turn) · <finger>.m 0 = ground, 1 = flower · <finger>.c curl · _c1.._c5 the line
STATE=dict(half=(1.86,.74,0),shut=(2.10,.10,0),wide=(.46,2.12,0),flat=(-.25,2.20,0),cupd=(1.55,1.25,0))
def solve(cl):
    n=cl['n'];loop=cl['loop'];ch={}
    for k,v in cl['keys'].items():
        for q in ([k.replace('*',s) for s in 'LR'] if '*' in k else [k]): ch[q]=(keyed(v),q!=k and q.split('.')[0].endswith('R'))
    par={k:p for k,p,_ in BONES};piv={k:np.array(v) for k,_,v in BONES}
    def pose(t):
        c={k:np.asarray(f(t),float)*(np.array([-1,1,1]) if m and k.endswith('.g') else 1) for k,(f,m) in ch.items()}
        if cl['fn']:
            for k,v in cl['fn'](t).items():
                for q in ([k.replace('*',s) for s in 'LR'] if '*' in k else [k]): v_=np.asarray(v,float)*(np.array([-1,1,1]) if q!=k and q.split('.')[0].endswith('R') and q.endswith('.g') else 1);c[q]=c[q]+v_ if q in c else v_
        return c
    out=[]
    for f in range(n+1):
        c=pose(f%n if loop else f);z=np.zeros(3);D={};Rt=about(piv['root'],eul(c.get('root',z)));Rt=tr(*c.get('root.t',z))@Rt;D['root']=Rt;C_=tr(*c.get('cup.t',z))@about(CC,eul(c.get('cup',z)));C_=Rt@C_;D['cup']=C_
        for k,(b,kn,tip,r) in GEO.items():
            m=float(np.clip(c.get(k+'.m',z)[0],0,1));g_=(Rt@np.array([*(tip+c.get(k+'.g',z)),1]))[:3];h,wd,tw=c.get(k+'.o',np.array(STATE['half'],float));a=np.radians(FING[k]+tw);rc=np.sin(a)*np.array([1.,0,0])+np.cos(a)*E2;hp=(C_@np.array([*(CC+OPEN*h+rc*wd),1]))[:3]
            tg=g_*(1-m)+hp*m;bs=(C_@np.array([*b,1]))[:3];L1=np.linalg.norm(kn-b);L2=np.linalg.norm(tip-kn);v=tg-bs;d=np.linalg.norm(v);M=(L1+L2)*.995
            if d>M: v=v/d*M;d=M
            d=max(d,L2-L1+.03);u=v/np.linalg.norm(v);pl0=C_[:3,:3]@(radial(k,True)+OPEN*.75);pl=pl0*(.55+.9*m)+np.array([0,0,1.])*(1-m)*1.3+Rt[:3,:3]@r*(1-m)*.4;q=(L1*L1-L2*L2+d*d)/(2*d);hh=np.sqrt(max(L1*L1-q*q,0));o=pl-u*(pl@u);o/=np.linalg.norm(o)+1e-9;K=bs+u*q+o*hh;pr=r+np.array([0,0,1.])
            fix=lambda A_,B_,p_:_fr(A_,B_,p_);D['up'+k]=fix(bs,K,pl)@np.linalg.inv(fix(b,kn,pr));D['lo'+k]=fix(K,bs+u*d,pl)@np.linalg.inv(fix(kn,tip,pr));pe=piv['end'+k];ax=np.cross(pr,(tip-kn));D['end'+k]=D['lo'+k]@about(pe,raa(ax,np.radians(c.get(k+'.c',z)[0])))
        lag=c.get('_lag',np.array([0.,0,0]))
        P5=[]
        for i in range(5):
            t=f-(2.2*(i-1) if i>1 else 0)*lag[0] if lag[0] else f;t=t%n if loop else max(0,t);q=pose(t) if lag[0] and i>1 else c;P5.append((Rt@np.array([*(q.get(f'_c{i+1}',z)+np.array(REST[i])),1]))[:3])
        fr=frames(C_,P5,SB)
        for i in range(NST): D[f'st{i}']=fr[i]@IF0[i]
        for b,p,_ in BONES:
            if b not in D: s=c.get(b+'.s');D[b]=D[p]@(about(piv[b],sc(float(s[0]))) if s is not None else I)
        out.append(D)
    return out
def _fr(a,b,pole):
    x=np.asarray(b,float)-a;x/=np.linalg.norm(x)+1e-12;y=np.cross(pole,x);y/=np.linalg.norm(y)+1e-9;m=np.eye(4);m[:3,0]=x;m[:3,1]=y;m[:3,2]=np.cross(x,y);m[:3,3]=a;return m
import bk as _bk
_bk.solve=solve
_q=lambda pts,w=1.:np.array(pts,float)
FAR=dict(stem=150,thorn=None,calyx=30,heart=16,oldleaves=[40,'#262a24',.75],sepals=None,spikes=('lod',(np.array([(-.05,0,0),(.05,0,0),(.02,0,.24)],float),np.array([(0,1,2)])),1),**{'petal_'+k:[215,'#1a0a16',.38] for k in FING},**{'claw_'+k:8 for k in FING});FAR_CUT=-.12
try: from pickmenot_clips import *
except ImportError as e: print('no clips yet',e)
