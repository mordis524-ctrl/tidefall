"""The nine letters of EVERSHORE, each one its own island (used by place_evershore.py).
All nine share one shape, one gold rim and one navy back. paint() makes the flat pictures on their fronts, the functions below it grow the 3D things on them."""
from green import *
from place_dandle import quads,tufts,DOWN
from place_ice import spike
from place_ember import shine
ZF=.24; FAT=.03; RIM=.075; BASE=-1.74; SEA=-2.46
GOLD='a8420c e07a10 ffa91c ffc930 ffe35e fff7b4'; GREEN='0f5a3a 1f8a42 4fb944 93dc50 cdf278 fbffc4'; PINK='8a1258 cc2a74 f55a94 ff92b6 ffc4d6 fff4f2'
def ramps():
    for k,s in dict(meadow=GREEN,stalk='3a5a1c 6a8a2c 98b840 c4d860 e6f08c fbffc8',down=DOWN,sand='a8683a d89a58 f2c480 ffe0a4 fff0c8 fffbe8',palm='0c4a3a 14784a 35a850 7fd058 c8f07a f8ffc0',
        castle='2c2a4a 4c4a70 7a7898 a8a6ba d4d0d6 fff6e6',cyan='0a3fa8 0f7fe0 25c4ff 7af0ff c9ffff ffffff',gemp='5a12a8 a024d8 ea3fe6 ff7af0 ffbdfb ffffff',geode='1c1238 34225c 56408a 8468b4 b8a0da eee0ff',
        basalt='0c0718 1b1030 32204a 543460 8a5a72 ffb884',skyrock='4a2a5c 7c466c b8707a e8a08a ffd0a4 fff0d2',bolt='7a86ff a8b4ff e0e4ff ffffff ffffff ffffff',ice='1a6ac0 4aa8e8 8ad8f8 c4f2ff ecfcff ffffff',wreck='2a1622 54301f 86502c b87a44 deaa70 ffe0b0').items(): add_ramp(k,s)
def lettering():
    LT=words([dict(text='EVERSHORE',font='lilita-one',width=14.75,y=0,arc=.17,jig=.012,gap=.105,seed=3)]); k=1.22
    for l in LT:
        for c in l['c']: c[:,1]=c[:,1]*k+BASE
        x0,y0,x1,y1=l['box']; l['box']=(x0,y0*k+BASE,x1,y1*k+BASE)
    return LT
def mixin(a,b_,k): return a*(1-k[...,None])+b_*k[...,None]
def below(q):
    """How far every point lies under the top edge of its own stroke."""
    out=np.zeros_like(q.din); run=np.zeros(q.w,np.float32); on=q.m>127
    for y in range(q.h): run=(run+1)*on[y]; out[y]=run/q.PX
    return out
def river(q,LT):
    """The sky island's stream: down the stem, along the foot, over the edge."""
    x0,y0,x1,y1=LT[8]['box']; w=x1-x0; P=np.array([(x0+.17*w,y1-.02),(x0+.20*w,y1-.5),(x0+.13*w,y1-1.0),(x0+.22*w,y0+.75),(x0+.20*w,y0+.42),(x0+.42*w,y0+.27),(x0+.62*w,y0+.25),(x0+.68*w,y0-.12)])
    from scipy.interpolate import splprep,splev
    t,_=splprep(P.T,s=0); X=np.array(splev(np.linspace(0,1,160),t)).T; return X
def paint(LT,q):
    din=np.maximum(q.sd+FAT,0); n=q.noise(1.2,3,seed=3); f=q.noise(5,3,seed=5); big=q.noise(.8,3,seed=8); v=q.v; dt=below(q); hw=(q.h,q.w)
    C=np.zeros((*hw,3),np.float32); H=pillow(q,.16)*.7; R=np.full(hw,.5,np.float32); G=np.zeros(hw,np.float32); GC=np.zeros((*hw,3),np.float32); box=[l['box'] for l in LT]
    def put(i,c,h=0,r=.5,g=None,gc=None):
        k=q.near==i; C[k]=c[k]; H[k]+=(h[k] if not np.isscalar(h) else h); R[k]=r[k] if not np.isscalar(r) else r
        if g is not None: G[k]=np.clip(g,0,1)[k]; GC[k]=(c if gc is None else gc)[k]
    # 0 beach: dry sand, wet sand, two lines of foam, clear shallow water over the foot
    rip=np.sin(q.y*34+5*q.noise(1.6,2,seed=14)*3+q.x*4); wl=box[0][1]+.88+.09*np.sin(q.x*4.2+.5)+.16*(n-.5); d=q.y-wl
    sand=ramp(np.clip(.55+.34*(n-.5)+.07*rip+.24*(v-.6)+.18*(f-.5)-.38*step(.20,.0,d),0,1),even('b8743a dea05a f4c680 ffe0a2 fff2c8')); sea=ramp(np.clip(.78+d*.95+.30*(f-.5)+.10*np.sin(q.x*9+q.y*16+6*n),0,1),even('0672b0 0ca0c8 26cbd2 78eedc d4fff0'))
    foam=np.maximum(np.exp(-((d+.012*rip)/.035)**2),.75*np.exp(-((d+.16+.05*(f-.5))/.022)**2)*step(.35,.55,n)); under=step(.01,-.01,d); put(0,mixin(mixin(sand,sea,under),np.ones(3),np.clip(foam,0,1)),.010*rip*(1-under)+.03*foam-.03*under,.8-.68*under)
    # 1 meadow bed and 3 blossom bed (nearly all of it is covered)
    put(1,ramp(np.clip(.30+.40*(v-.3)+.4*(n-.5),0,1),even(GREEN)),0,.8); put(3,ramp(np.clip(.22+.40*(v-.3)+.3*(n-.5),0,1),even(PINK)),0,.8)
    # 2 ice: slanted cut all round, planes of old breaks inside, snow lying on the shoulders
    sm=cv2.GaussianBlur(q.sd,(0,0),2.2); gy,gx=np.gradient(sm); gl=np.hypot(gx,gy)+1e-6; lit=-gx/gl*-.55+gy/gl*.83; CH=.11; cut=step(CH+.012,CH-.012,din); ridge=np.exp(-((din-CH)/.016)**2)
    def planes(size,rot,seed): r_=np.random.default_rng(seed).random(400); t=(q.x*cos(rot)+q.y*sin(rot)+(q.noise(.5,2,seed=seed)-.5)*.5)/size; k=np.floor(t).astype(int); return r_[(k+200)%400],(t-k)*size
    a,fa=planes(.55,.55,3); a2,fb=planes(.8,-.75,9); hair=np.maximum(np.exp(-(fa/.010)**2),np.exp(-(fb/.010)**2)*(a2>.4)); core=np.clip(.30+.42*v+.30*(a-.5)+.22*(a2-.5)+.45*np.exp(-fa/.14)*(a>.35)+.10*(f-.5),0,1)
    ice=mixin(ramp(core,even('0c78cc 1fa4ea 50d0f8 98eeff dcfdff ffffff')),ramp(np.clip(.5+.42*lit,0,1),even('1467c8 2fa4ea 7cdcf8 c2f7ff ffffff')),cut); ice=mixin(ice,np.ones(3),np.clip(.7*ridge+.75*hair*(1-cut),0,1)); put(2,ice,np.minimum(din,CH)*.5-pillow(q,.16)*.7+.016*(a-.5),.14,.10+.18*(1-cut)*v+.2*ridge)
    # 4 the dark under the storm clouds
    put(4,ramp(np.clip(.3+.5*(n-.5),0,1),even('14123a 2c2a66 4c4a90')),0,.8)
    # 5 castle stone in courses, moss at the foot
    rh=.245; bw=.40; rng=np.random.default_rng(5); y_=(q.y-box[5][1])/rh+.10*(big-.5); row=np.floor(y_).astype(int); sh=rng.random(60)[row%60]; x_=(q.x-box[5][0])/bw+.5*(row%2)+.25*sh; col=np.floor(x_).astype(int); fx,fy=x_-col,y_-row; e=np.minimum(np.minimum(fx,1-fx)*bw,np.minimum(fy,1-fy)*rh)+.018*(f-.5); tn=rng.random((60,60))[row%60,col%60]; hue=rng.random((60,60))[row%60,col%60]
    st=ramp(np.clip(.60+.34*(tn-.5)+.34*(f-.5)+.20*(v-.5)+.22*np.exp(-((e-.040)/.014)**2)*(fy>.5)-.16*(fy<.25),0,1),even('3a3658 625e84 928ea8 bcb6c2 e6dcd6 fff6e6')); st=mixin(st,st*np.array([1.06,.94,.84]),(hue>.6).astype(np.float32)); mor=step(.026,.010,e); st=mixin(st,hexc('2a2646'),mor*.92); moss=step(.56,.66,q.noise(2.2,3,seed=17)+.34*(.30-v)); st=mixin(st,ramp(np.clip(.4+.9*(f-.5)+.2*v,0,1),even(GREEN)),moss*.8); put(5,st,.055*step(.0,.05,e)+.02*(tn-.5)+.012*f,.75)
    # 6 geode: a rough shell, cream and violet bands, a shining heart
    m=np.zeros(hw,np.uint8); c=max(LT[6]['c'],key=lambda p:np.ptp(p[:,0])); cv2.fillPoly(m,[np.round(np.c_[(c[:,0]+W0/2)*q.PX,(H0/2-c[:,1])*q.PX]).astype(np.int32)],255); do=cv2.distanceTransform(m,cv2.DIST_L2,5)/q.PX; jag=q.noise(3.4,2,seed=22)-.5; do_=do+.14*jag; q.shell=do_
    ang=np.arctan2(q.y-(box[6][1]+box[6][3])/2,q.x-(box[6][0]+box[6][2])/2); shell=ramp(np.clip(.42+.8*(f-.5)+.3*(v-.5)+.25*(n-.5),0,1),even('221440 3e2a6c 644e98 9880c4 d2c0ec')); hot=mixin(ramp(np.clip((do_-.20)/.30,0,1),even('ff9cf0 f04af0 b44aff 5a9cff 4ae8ff e0ffff')),hexc('ffffff'),np.exp(-((do_-.205)/.014)**2)); crk=np.zeros(hw,np.float32); rr=np.random.default_rng(8)
    for a0 in (.62,2.05,3.6,4.35,5.6):
        r_=np.linspace(0,1,9); cx,cy=(box[6][0]+box[6][2])/2,(box[6][1]+box[6][3])/2; aa=a0+np.cumsum(rr.normal(size=9))*.045; P=np.c_[cx+np.cos(aa)*(.52+.50*r_)*(box[6][2]-box[6][0])/2*1.05,cy+np.sin(aa)*(.52+.50*r_)*(box[6][3]-box[6][1])/2*1.05]; cv2.polylines(crk,[np.round(np.c_[(P[:,0]+W0/2)*q.PX,(H0/2-P[:,1])*q.PX]*16).astype(np.int32)],False,1.,4,cv2.LINE_AA,4)
    crh=cv2.GaussianBlur(crk,(0,0),5)*2.2; inn=step(.19,.21,do_); g6=np.clip(np.maximum(inn*(.55+.3*n),np.maximum(crk,crh*.6)),0,1); hot=mixin(hot,hexc('c8fbff'),np.clip(crk*(1-inn),0,1)); hot=mixin(hot,hexc('b86aff'),np.clip(crh*(1-inn)*(1-crk),0,1)*.9); put(6,mixin(shell,hot,np.clip(np.maximum(inn,np.maximum(crk,crh)),0,1)),.07*(1-inn)+.03*f*(1-inn)-.03*crk,.35,g6*.9,hot)
    # 7 volcano: plates of basalt with lava between them, hotter towards the foot
    e,i,dx,dy,N=q.cells(.44,8,1,1.15); tn=np.random.default_rng(3).random(N)[i]; e=e+.05*(f-.5); wd=(.007+.024*np.clip(1-v,0,1)**1.3)*(.35+1.3*step(.32,.62,n)); hotl=step(wd*1.6,wd*.55,e); lava=ramp(np.clip(.95-e/wd*.55+.25*(n-.5),0,1),even('b81606 e83408 fb5c0e ff8a1c ffb436 ffdc70')); rock_=ramp(np.clip(.36+.5*(tn-.5)+.6*(f-.5)+.40*np.exp(-((e-wd*1.6-.02)/.018)**2)+.15*(v-.5),0,1),even('120a20 281a38 463050 6c4a62 a47070 f0a878')); near_=np.exp(-np.clip(e-wd,0,1)/.05)*(1-hotl)*np.clip(wd/.02,0,1); rock_=mixin(rock_,hexc('e8380e'),near_*.42); put(7,mixin(rock_,lava,hotl),.07*step(wd,wd+.06,e)+.02*f,.55,np.clip(hotl*.95+near_*.12,0,1),lava)
    # 8 sky island: warm layers of rock, turf hanging over every ledge, a stream
    yy=(q.y+.10*np.sin(q.x*3)+.16*(n-.5))*4.6; ly=yy-np.floor(yy); lt=np.random.default_rng(12).random(80)[(np.floor(yy).astype(int)+40)%80]; rk=ramp(np.clip(.50+.40*(lt-.5)+.42*(f-.5)+.20*step(.75,.95,ly)-.24*step(.18,.0,ly)+.12*(v-.5),0,1),even('6a3a66 a05a74 d88880 f8b48c ffdcac fff2d6')); hang=.15+.13*(q.noise(3.2,2,seed=31,sy=.05)-.3)+.05*np.sin(q.x*17)*np.sin(q.x*7+1); gr=step(hang+.012,hang-.012,dt); grs=ramp(np.clip(.78-dt*1.6+.35*(f-.5),0,1),even(GREEN)); shade=np.exp(-np.clip(dt-hang,0,9)/.05)*(1-gr); c=mixin(rk*(1-.45*shade[...,None]),grs,gr)
    X=river(q,LT); w=np.zeros(hw,np.float32); pts=np.round(np.c_[(X[:,0]+W0/2)*q.PX,(H0/2-X[:,1])*q.PX]*16).astype(np.int32); cv2.polylines(w,[pts],False,1.,int(.21*q.PX),cv2.LINE_AA,4); bank=w.copy(); cv2.polylines(bank,[pts],False,1.,int(.29*q.PX),cv2.LINE_AA,4); from scipy.spatial import cKDTree
    dd,ii=cKDTree(X).query(np.c_[q.x[::4,::4].ravel(),q.y[::4,::4].ravel()]); dd=cv2.resize(dd.reshape(q.x[::4,::4].shape).astype(np.float32),(q.w,q.h)); s=np.sin(dd*95+q.noise(3,2,seed=41,sx=1.4,sy=.7)*14); wat=ramp(np.clip(.55+.22*s+.35*(f-.5)-.25*(dd/.1-.5),0,1),even('0a78d8 22a8f0 5ed4ff b4f2ff ffffff')); c=mixin(c,ramp(np.clip(.65+.8*(f-.5),0,1),even(GREEN)),bank); c=mixin(c,wat,w); put(8,c,.05*gr+.03*step(0,.3,ly)*(1-gr)-.05*w,np.clip(.8-.65*w,0,1),w*.22,wat)
    return sheet_mat('islands',C,H.astype(np.float32),rough=R,spec=.5,glow=G,glow_col=GC,bump=.9,coat=.12)
# ---------------------------------------------------------------- shared little builders
def inside(q,i,n,seed,margin=.03):
    g=np.random.default_rng(seed); ys,xs=np.where((q.id==i)&(q.din>margin)); k=g.choice(len(ys),min(n,len(ys)),replace=False); ys,xs=ys[k],xs[k]; return q.x[ys,xs],q.y[ys,xs],q.din[ys,xs],q.v[ys,xs],g
def outward(q,x,y):
    if not hasattr(q,'gr'): s=cv2.GaussianBlur(q.sd,(0,0),6); gy,gx=np.gradient(s); q.gr=(-gx,gy)
    iy,ix=np.clip(((H0/2-y)*q.PX).astype(int),0,q.h-1),np.clip(((x+W0/2)*q.PX).astype(int),0,q.w-1); o=np.c_[q.gr[0][iy,ix],q.gr[1][iy,ix]]; l=np.linalg.norm(o,axis=1)[:,None]; return o/np.maximum(l,1e-6)*np.clip(l*q.PX*1.4,0,1)
def tops(LT,q,i,up=True,lo=.55,st=.06,only_top=False):
    E=edges(LT,q,up,st,lo); E=E[E[:,4]==i]
    if only_top: E=E[E[:,1]>LT[i]['box'][3]-.22]
    return E
def puff_mat(name,stops,emit=.12,lo=-.7,hi=.9):
    """Clouds: colored by where each bit of the puff looks (belly dark, crown bright)."""
    m,t,p=mat(name,.9,.1); g=node(t,'ShaderNodeNewGeometry'); d=node(t,'ShaderNodeVectorMath',operation='DOT_PRODUCT'); d.inputs[1].default_value=(-.25,-.30,.92); t.links.new(g.outputs['Normal'],d.inputs[0]); r=node(t,'ShaderNodeMapRange'); r.inputs[1].default_value=lo; r.inputs[2].default_value=hi; t.links.new(d.outputs['Value'],r.inputs[0]); k=node(t,'ShaderNodeValToRGB'); e=k.color_ramp.elements; c=stops.split()
    while len(e)<len(c): e.new(.5)
    for j,(q_,s) in enumerate(zip(e,c)): q_.position=j/(len(c)-1); q_.color=L(s)
    t.links.new(r.outputs[0],k.inputs[0]); t.links.new(k.outputs[0],p.inputs['Base Color']); t.links.new(k.outputs[0],p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value=emit; return m
def puffs(name,P,R,m):
    """Separate round puffs, so a cloud keeps its lobes."""
    V0,F0=kit.ico(3); return mesh(name,np.concatenate([V0*np.array(r)+p for p,r in zip(P,R)]),np.concatenate([F0+i*len(V0) for i in range(len(P))]),None,m,True)
def snow_mat(): return puff_mat('snow','7aa8e8 b4d6fa e8f6ff ffffff',.10)
def palm(p,h,bend,seed,m,L_=.62):
    g=np.random.default_rng(seed); x,y,z=p; top=np.array([x+bend,y+h,z]); T=np.linspace(0,1,14); kit.start('palmtrunk')
    kit.tube([(x+bend*t**1.8,y-.1+(h+.1)*t,z) for t in T],'wreck',[h*(.075-.035*t)*(1.12 if k%2 else .92) for k,t in enumerate(T)],8,.62); [kit.ball(tuple(top+[.07*h*sin(a),-.05*h,.07*h*cos(a)]),.052*h,'wreck',.35,8,6) for a in (0,2.1,4.2)]; o=[piece(paint_mat(.8,.2,.12,name='palmbark'))]
    rows=[];C=[]; n=11
    for k in range(n):
        a=k*tau/n+g.random()*.4; d=np.array([sin(a),0,cos(a)*.8]); lift=.55+.35*g.random(); ln=L_*h*(.85+.3*g.random()); t=np.linspace(.04,1,15); P=top+d*(ln*t)[:,None]+np.array([0,1,0])*(ln*(lift*t-1.05*t**2.1))[:,None]; D=np.gradient(P,axis=0); D/=np.linalg.norm(D,axis=1)[:,None]; side=np.cross(D,[0,1,0]); side/=np.maximum(np.linalg.norm(side,axis=1),1e-6)[:,None]
        w=ln*.34*np.sin(np.clip(t*.93+.07,0,1)*pi)**.6
        for s in (-1,1):
            q0=P-D*ln*.034; q1=P+D*ln*.034; tip=P+side*s*w[:,None]+D*(w*.55)[:,None]-np.array([0,1,0])*(w*.42)[:,None]; rows+=[q0,q1,tip+D*ln*.006,tip-D*ln*.006]; b_=.42+.25*lift*t+.10*s*side[:,0]+.12*g.random(); C+=[cols(b_-.12,'0c4a3a 14784a 35a850 7fd058 c8f07a f8ffc0')]*2+[cols(b_+.2,'0c4a3a 14784a 35a850 7fd058 c8f07a f8ffc0')]*2
    o.append(quads('fronds',rows,C,m)); return o
def wreck(p,s,yaw,roll,pitch=0,seed=0):
    """A little broken ship: ribs, planks with pieces missing, a snapped mast with a rag of sail."""
    g=np.random.default_rng(seed); hull=lambda a,t,sd:np.array([a*(1+.10*t),(1-cos(t*pi/2))*(.52+.26*a*a),sd*.36*(1-abs(a)**2.6)**.8*sin(t*pi/2)**.8]); kit.start('wreck')
    with kit.at(*p,yaw=yaw,roll=roll,pitch=pitch,s=s):
        for sd in (-1,1):
            for k in range(6):
                t0,t1=k/6+.012,(k+1)/6-.012; cuts=[-1,1] if k<2 else ([-1,g.uniform(-.1,.15),g.uniform(.3,.5),1] if sd>0 else [-1,g.uniform(.2,.6)])
                for a,b_ in zip(cuts[::2],cuts[1::2]):
                    A=np.linspace(a,b_,12); v=.55+.25*(g.random()-.5)
                    for off in (0,.03): P=np.array([[hull(x,t,sd)*[1,1,1]+[0,0,-sd*off] for x in A] for t in (t0,t1)]); kit.grid(P,np.array([[v-.10],[v+.12]]),'wreck',False,False,flip=(sd>0)==(off>0))
            for a in np.linspace(-.8,.8,7): kit.tube([tuple(hull(a,t,sd)*[1,1.0,.94]) for t in np.linspace(0,1.12,8)],'wreck',.028,5,.36)
        kit.tube([(-1.1,.9,0),(-.98,.3,0),(-.7,-.01,0),(.7,-.01,0),(.98,.3,0),(1.16,.86,0)],'wreck',.045,6,.5); kit.tube([(1.1,.80,0),(1.55,1.02,0)],'wreck',.03,6,.5)
        kit.tube([(.05,0,0),(.0,.8,0),(-.10,1.45,0)],'wreck',[.055,.05,.04],7,.55); kit.tube([(-.55,1.12,.03),(.42,1.28,.03)],'wreck',.026,6,.6)
        m=9; P=np.zeros((5,m,3))
        for i in range(m):
            for j in range(5): u=i/(m-1); P[j,i]=(-.50+.86*u,1.12+.15*u-.17*j*(1-.35*abs(sin(u*9))*(j==4)),.05+.13*sin(j/4*pi)+.03*sin(u*8))
        kit.grid(P,.86-.05*np.arange(5)[:,None]+.06*np.sin(np.arange(m)*2)[None],'path',False,True); kit.grid(P-[0,0,.012],.6,'path',False,True,flip=True)
    return piece(paint_mat(.8,.2,.18,name='wreckwood'))
def drops(spots_,z=.22,seed=7,k=.92):
    """Lava that runs over the rim and hangs in thick drops. spots_: x, y, length, width."""
    V=[];C=[];F=[]; o=0
    for x,y,ln,w in spots_:
        T=np.linspace(0,1,22); A=np.linspace(0,tau,16,endpoint=False); rad=w*(1.9*np.exp(-(T/.10)**2)+.62+.10*np.sin(T*5)); bulb=np.sqrt(np.clip(1-((T-.80)/.20)**2,0,1))*w*1.12; rad=np.where(T>.80,bulb,np.maximum(rad*(T<.99),bulb))*np.sqrt(np.clip(1-np.clip(1-T/.12,0,1)**2,0,1)); yy=y+.10-(ln+.15)*T
        P=np.stack([x+rad[:,None]*np.sin(A)[None],yy[:,None]+0*A[None],z+rad[:,None]*.75*np.cos(A)[None]],-1); v=.78-.26*T[:,None]+.14*np.cos(A)[None]-.10*np.sin(A)[None]+.24*np.exp(-((T-.86)/.07)**2)[:,None]
        C.append(lin(ramp(np.clip(np.broadcast_to(v,P.shape[:2]),0,1),even('e2480a f8700e ff951a ffb826 ffd23c fff0a0')).astype(float)).reshape(-1,3)); I=np.arange(22*16).reshape(22,16)+o; J=np.c_[I,I[:,:1]]; V.append(P.reshape(-1,3)); F.append(np.stack([J[1:,:-1],J[1:,1:],J[:-1,1:],J[:-1,:-1]],-1).reshape(-1,4)); o+=22*16
    return mesh('drops',np.concatenate(V),np.concatenate(F),np.concatenate(C),shine('drop',k,.14,.7),True,np.ones(o))
def spine(q,i):
    """The middle line of a letter as an ordered path."""
    m=((q.id==i)*255).astype(np.uint8); k=8; s=cv2.ximgproc.thinning(cv2.resize(m,(q.w//k,q.h//k),interpolation=cv2.INTER_AREA)//128*255); P=np.argwhere(s>0); idx={tuple(p):j for j,p in enumerate(P)}
    def far(a):
        D={a:None}; Q=[a]
        for c in Q:
            for dy in (-1,0,1):
                for dx in (-1,0,1):
                    n=(c[0]+dy,c[1]+dx)
                    if n in idx and n not in D: D[n]=c; Q.append(n)
        path=[Q[-1]]
        while D[path[-1]] is not None: path.append(D[path[-1]])
        return path
    p=np.array(far(far(tuple(P[0]))[0]),float); return np.c_[(p[:,1]+.5)*k/q.PX-W0/2,H0/2-(p[:,0]+.5)*k/q.PX]
# ---------------------------------------------------------------- the letters' own things
def beach(LT,q,leaf):
    x0,y0,x1,y1=LT[0]['box']; t=y1+FAT+RIM-.04; o=palm((x0+.38,t,-.12),1.18,-.30,3,leaf)+palm((x0+.62,t,-.02),.86,.34,5,leaf); g=np.random.default_rng(4)
    o.append(wreck((x0+.80,SEA+.13,1.25),.60,.38,.18,.06,3)); kit.start('shells')
    for x,y,r,pal in ((x0+.30,y0+1.25,.115,'coral'),(x1-.28,y1-.27,.09,'rose')):      # starfish
        a=np.arange(10)*tau/10+.3; rr=np.where(np.arange(10)%2,.42,1.)*r; V=np.vstack([[x,y,ZF+.13],np.c_[x+rr*np.sin(a),y+rr*np.cos(a),np.full(10,ZF+.05)]]); kit.add(V,[(0,(i+1)%10+1,i+1) for i in range(10)],np.r_[.85,np.where(np.arange(10)%2,.45,.70)],pal,False)
    for x,y,r in ((x0+.25,y1-.42,.05),(x0+.78,y0+1.36,.045),(x0+.98,y1-.16,.04)): kit.ball((x,y,ZF+.05),(r,r*.8,r*.7),'plaster',.8,9,6)
    o.append(piece(paint_mat(.6,.3,.1,name='shell'))); return o
def dandelions(LT,q,leaf,pm,dm):
    o=[]; x,y,d,v,g=inside(q,1,2600,11,.02); O=outward(q,x,y); P=np.c_[x,y,ZF+.02+.10*np.sqrt(np.clip(d/.25,0,1))]; o.append(leafy('leafage',P,np.c_[O*.6,np.ones(len(x))]+g.normal(size=(len(x),3))*.25,.06,cols(.25+.45*v+.22*g.random(len(x)),GREEN),leaf,3,2.2))
    x,y,d,v,g=inside(q,1,4000,12,.05); keep=[]; 
    for j in range(len(x)):
        if all((x[j]-x[k])**2+(y[j]-y[k])**2>.142**2 for k in keep): keep.append(j)
    x,y,d,v=x[keep],y[keep],d[keep],v[keep]; g=np.random.default_rng(5); white=g.random(len(x))<np.clip((v-.45)*.7,0,.32); O=outward(q,x,y); P=np.c_[x,y,ZF+.15+.05*g.random(len(x))]; N=np.c_[O*.35,np.ones(len(x))]+g.normal(size=(len(x),3))*.12
    for r,k,cup,z,b_ in ((.115,13,.18,0,.42),(.085,11,.5,.012,.58),(.055,9,.9,.02,.72)): a=~white; o.append(petals('dandy',P[a]+[0,0,z],N[a],r,cols(b_+.16*(v[a]-.4)+.12*g.random(a.sum()),GOLD),pm,int(r*1000),k,cup,'ffcf3a',.30))
    W=P[white]; M=[];Q=[]; 
    for p in W: D=g.normal(size=(34,3)); D[:,2]=abs(D[:,2]); D/=np.linalg.norm(D,axis=1)[:,None]; M.append(p+D*.05); Q.append(D)
    x0,y0,x1,y1=LT[1]['box']; t=y1+FAT+RIM; kit.start('stalks')
    for cx,h,r,x in ((x0+.16,.62,.25,x0+.24),(x0+.50,.34,.17,x0+.42),(x1-.20,.80,.29,x1-.28),(x1-.52,.40,.18,x1-.42)):
        kit.tube([(x,t-.15,.0),((x+cx)/2+.03,t+h*.5,.0),(cx,t+h-r*.4,.0)],'stalk',.030,7,.6); kit.ball((cx,t+h,0),r*.32,'gold',.6,10,7); n=int(900*r); D=g.normal(size=(n,3)); D/=np.linalg.norm(D,axis=1)[:,None]; D=D[D[:,2]>-.5]; M.append(np.array([cx,t+h,0])+D*r*.72); Q.append(D)
    o.append(piece(paint_mat(.6,.2,.08,name='stalkm'))); M,Q=map(np.concatenate,(M,Q)); o.append(tufts('clocks',M,Q,.105,np.clip(.50+.48*Q[:,1]-.12*Q[:,0]+.2*(g.random(len(Q))-.5),0,1),dm,3,11,.3,wide=.042,glow=.08))
    k=64; u=g.random(k)**.9; fly=np.c_[x1-.25+2.5*u+g.normal(size=k)*.22,t+.75+1.5*u**.8+g.normal(size=k)*(.18+.36*u),.3+.8*g.random(k)-1.0*u]; tufts('fly',fly,np.c_[g.normal(size=k)*.3+.4,np.full(k,.95),.45+g.normal(size=k)*.3],.105,.75+.25*g.random(k),dm,7,12,.42,stem=.14,wide=.06); return o
def ice(LT,q,sw):
    o=[]; P=[];R=[]; g=np.random.default_rng(3)
    for x,y,_,_,_ in tops(LT,q,2,True,.6,.05):
        h=.055+.05*kit.noise(np.array([[x*2.2,y*2,3.]]))[0]
        for z in (-.26,-.08,.08,.21): P.append((x,y+FAT+RIM*.75+g.normal()*.008,z)); R.append((h*1.5,h*(.9+.4*g.random()),h*1.35))
    o.append(snow('snowcap',P,R,.022,sw)); kit.start('icicles'); used=[]; E=tops(LT,q,2,False,.75,.05)
    for j in g.permutation(len(E)):
        x,y=E[j][:2]
        if any(abs(x-u)<.105 and abs(y-w)<.3 for u,w in used) or y<LT[2]['box'][1]+.2: continue
        used.append((x,y)); ln=.12+.26*g.random()**1.5; spike(x,y-FAT-.02,g.uniform(.02,.22),ln,.034+.07*ln)
    x0,y0,x1,y1=LT[2]['box']
    for k in range(9): x=x0+.1+(x1-x0-.2)*k/8; spike(x,y0-FAT-RIM+.05,g.uniform(.05,.25),.16+.22*g.random(),.05)
    t=y1+.07
    for k,(x,ln,r,a) in enumerate(((x0+.42,.62,.13,-.10),(x0+.66,.40,.10,.25),(x0+.20,.36,.09,-.35))): crystal((x,t-.06,-.05),(a,1,.1),ln,r,.45,.72,'ice',6,.12,30+k)
    o.append(piece(paint_mat(.10,.8,.04,.8,'clearice'))); return o
def blossoms(LT,q,leaf,pm):
    o=[]; x,y,d,v,g=inside(q,3,2300,21,.015); O=outward(q,x,y); u=np.sqrt(np.clip(d/.25,0,1)); P=np.c_[x,y,ZF+.03+.17*u+.05*g.random(len(x))]; big=kit.noise(np.c_[x*3,y*3,0*x]); val=.36+.42*(v-.35)+.55*(big-.5)+.14*u+.16*g.random(len(x)); o.append(petals('bloom',P,np.c_[O*(1.05-u*.6)[:,None],np.ones(len(x))]+g.normal(size=(len(x),3))*.2,.092,cols(val,PINK),pm,2))
    x,y,d,v,g=inside(q,3,150,23,.02); o.append(leafy('leaflets',np.c_[x,y,np.full(len(x),ZF+.20)],np.c_[outward(q,x,y)*.7,np.ones(len(x))],.055,cols(.35+.5*g.random(len(x)),GREEN),leaf,5,2.1))
    x0,y0,x1,y1=LT[3]['box']; t=y1+FAT+RIM; old=set(bpy.context.scene.objects)
    for x,s,seed,c,z in ((x0+.36,.215,3,PINK,-.05),(x0+.92,.165,5,'b8487e e87aa4 ffb0c8 ffdce4 fff6f4 ffffff',.0)): bloomtree((x,t-.02,z),s,seed,c,.27,900,m=pm)
    return o+[a for a in bpy.context.scene.objects if a not in old and a.type=='MESH']
def storm(LT,q):
    o=[]; x,y,d,v,g=inside(q,4,420,31,.03); r=np.clip(d+.03,.05,.19)*g.uniform(.62,1.,len(x)); o.append(puffs('stormcloud',np.c_[x,y,ZF-.03+.13*np.clip(d/.25,0,1)*g.random(len(x))],np.c_[r*1.1,r*.95,r],puff_mat('stormpuff','100d30 211e54 3a3880 625fae a3a4e0',.06,-.5,1.0)))
    x0,y0,x1,y1=LT[4]['box']; g=np.random.default_rng(6); P=[];R=[]
    for k in range(54): a=g.random(); P.append((x0+.05+(x1-x0-.1)*a,y1+.10+.20*sin(a*pi)*g.random(),g.uniform(-.3,.15))); s=.13+.13*g.random()*sin(a*pi); R.append((s*1.25,s,s))
    o.append(puffs('stormtop',P,R,bpy.context.scene.objects['stormcloud'].data.materials[0])); mp=spine(q,4); mp=mp if mp[0,1]>mp[-1,1] else mp[::-1]; n=len(mp); idx=np.linspace(int(n*.03),int(n*.97),19).astype(int); Q=mp[idx]; T=np.gradient(Q,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; Q=Q+np.c_[-T[:,1],T[:,0]]*(np.where(np.arange(len(Q))%2,1,-1)*g.uniform(.05,.115,len(Q)))[:,None]; z=ZF+.36; kit.start('bolt'); B3=[(a,b_,z) for a,b_ in Q]
    def zig(P,r):
        for a,b_ in zip(P,P[1:]): kit.tube([a,b_],'bolt',r,6,.75,glow=1); kit.ball(b_,r,'bolt',.75,6,4,glow=1)
    zig(B3,.026)
    for j,(dx,dy) in ((3,(-.10,-.24)),(7,(.22,.12)),(10,(.05,-.26)),(14,(-.24,.10))): a=np.array(B3[j]); zig([tuple(a),tuple(a+[dx*.5+.05,dy*.5,0]),tuple(a+[dx,dy,0])],.014)
    c=(x0+x1)/2
    for s,xx in ((1,c+.18),(-1,c-.30)): p=[(xx,y0-.02,.30)]; [p.append((p[-1][0]+s*(.10 if k%2 else -.13),p[-1][1]-.11,.32+.04*k)) for k in range(4)]; zig(p,.018)
    o.append(piece(paint_mat(.4,.1,0,7,'boltlight'))); [lamp((*Q[k],ZF+.75),'9aa4ff',5,.1) for k in (2,9,16)]; return o
def castle_(LT,q,leaf):
    o=[]; x0,y0,x1,y1=LT[5]['box']; t=y1+FAT+RIM-.03; w=x1-x0; sx=(x0+w*.17,x1-w*.17); kit.start('keep')
    for k,x in enumerate(sx):
        yt=t-.02
        for s in (-1,0,1): kit.box((x+s*.185,yt+.10,.06),(.125,.21,.40),'castle',.60+.05*s,.02)
        kit.box((x,yt+.0,.03),(.56,.07,.50),'castle',.72,.02)
    with kit.at(sx[1],t,-.12): kit.drum((.62,lambda h:.20),'castle',.11,9,4,.03,.62)
    with kit.at(sx[1],t+.60,-.12): kit.tiles_cone(.34,.58,'rose',5,16,flare=.25,bell=.15,seed=3); kit.pennant((0,.52,0),.30,.34,'gold',2,-1)
    with kit.at(sx[1],t+.22,.085): kit.window(.10,.22,'castle','warm',.03,.04,bars=False,sill=False)
    with kit.at(sx[0],t+.18,-.15): kit.pennant((0,0,0),.62,.42,'rose',1,-1)
    for x in sx:
        for y in (y0+.30,y1-.62): 
            with kit.at(x,y,ZF+.05): kit.window(.19,.36,'castle','warm',.05,.07,point=.25,v=.70)
    o.append(piece(paint_mat(.8,.2,.12,2.6,name='keepstone'))); g=np.random.default_rng(9); P=[]; kit.start('vine')
    for a,b_,am,ph in (((x0+.04,y0-.05),(x0+.30,y1+.02),.10,0),((x1-.06,y0-.05),(x1-.10,y0+1.25),.08,2),((x0+.42,(y0+y1)/2+.24),(x1-.40,(y0+y1)/2+.20),-.05,1)):
        T=np.linspace(0,1,30); V=np.c_[a[0]+(b_[0]-a[0])*T+am*np.sin(T*8+ph),a[1]+(b_[1]-a[1])*T,np.full(30,ZF+.10)]; kit.tube([tuple(v) for v in V],'wood',.018,5,.35); P.append(np.repeat(V,7,0))
    o.append(piece(paint_mat(.8,.1,.1,name='vinewood'))); P=np.concatenate(P); P=P+g.normal(size=P.shape)*[.055,.045,.02]; o.append(leafy('ivyleaf',P,np.c_[g.normal(size=(len(P),2))*.5+[0,.4],np.ones(len(P))],.058,cols(.30+.5*g.random(len(P)),GREEN),leaf,3,1.5)); E=tops(LT,q,5,False,.8); E=E[E[:,1]>y0+.3]; E=np.repeat(E,4,0); hang=g.random(len(E))**1.6*.34
    o.append(leafy('hangvine',np.c_[E[:,0]+g.normal(size=len(E))*.03,E[:,1]-hang,.18+g.normal(size=len(E))*.05],np.c_[g.normal(size=(len(E),2))*.4,np.ones(len(E))],.05,cols(.28+.45*g.random(len(E)),GREEN),leaf,4,1.6)); return o
def geode(LT,q):
    x0,y0,x1,y1=LT[6]['box']; c=np.array([(x0+x1)/2,(y0+y1)/2]); ys,xs=np.where((q.id==6)&(q.shell>.23)&(q.din>.02)); g=np.random.default_rng(6); k=g.permutation(len(ys)); keep=[]; X,Y=q.x[ys,xs],q.y[ys,xs]
    for j in k[:6000]:
        if all((X[j]-X[i])**2+(Y[j]-Y[i])**2>.118**2 for i in keep): keep.append(j)
    kit.start('gems')
    for n,j in enumerate(keep):
        p=np.array([X[j],Y[j]]); d=c-p; l=np.linalg.norm(d); d=d/max(l,1e-6); a=atan2(p[1]-c[1],p[0]-c[0]); pal='cyan' if sin(a*1.0+.6)+.5*(g.random()-.5)>0 else 'gemp'; crystal((p[0],p[1],ZF-.04),(d[0]*.55+g.normal()*.22,d[1]*.55+g.normal()*.22,1),.20+.24*g.random()**1.3,.075+.030*g.random(),.16,.50,pal,6,.30,n)
    t=y1+.06
    for n,(x,ln,r,a,pal) in enumerate(((c[0]-.02,.80,.14,.0,'gemp'),(c[0]+.26,.52,.11,.35,'cyan'),(c[0]-.27,.55,.11,-.35,'cyan'),(c[0]+.46,.30,.08,.7,'gemp'),(c[0]-.46,.30,.08,-.7,'gemp'))): crystal((x,t-.10,-.08),(a,1,.12),ln,r,.20,.60,pal,6,.36,70+n)
    o=[piece(paint_mat(.12,.8,.03,1.3,'gemglow'))]; lamp((c[0],c[1],.7),'e070ff',7,.2); lamp((c[0],t+.4,.7),'60d8ff',4,.2); return o
def volcano(LT,q):
    x0,y0,x1,y1=LT[7]['box']; g=np.random.default_rng(7); E=tops(LT,q,7,False,.8,.05); used=[]
    for j in g.permutation(len(E)):
        x,y=E[j][:2]
        if any(abs(x-u[0])<.19 and abs(y-u[1])<.4 for u in used): continue
        low=y<y0+.25; used.append((x,y-FAT*(not low),(.12 if low else .10)+(.14 if low else .24)*g.random(),.040+.022*g.random()))
    T=tops(LT,q,7,True,.7,.05,True); t=y1+FAT+RIM; cx=x0+.48; run=[(cx-.30,t+.02,.42,.055),(cx-.10,t+.05,.78,.07),(cx+.16,t+.04,.50,.06),(cx+.38,t-.0,.30,.05)]; o=[drops(used),drops(run,.26,k=.95)]
    kit.start('crater'); 
    with kit.at(cx,t,-.10): kit.lathe([(-.05,.60,.18),(.10,.50,.34),(.26,.36,.42),(.42,.24,.60),(.44,.19,.75),(.34,.13,.3)],'basalt',11,False,.10,3)
    o.append(piece(paint_mat(.6,.4,.18,name='crater'))); kit.start('cratefire'); kit.ball((cx,t+.38,-.10),(.18,.09,.18),'warm',.75,12,8,1)
    for k in range(16): a=g.uniform(-.8,.8); h=.25+.75*g.random(); r=.014+.022*g.random(); kit.ball((cx+a*h*.7,t+.45+h*.8,-.1+g.normal()*.1),r,'warm',.4+.4*g.random(),7,5,1)
    o.append(piece(shine('fire',1.3))); V0=[(cx-.08,t+.40,.02)]; o.append(drops([(cx-.02,t+.38,.40,.055),(cx+.13,t+.34,.26,.04)],.10)); lamp((cx,t+.75,.3),'ff8a2a',9,.15); lamp(((x0+x1)/2,y0+.2,.9),'ff7a20',8,.3)
    P=[];R=[]
    for k in range(15): h=k/14; P.append((cx+.08+.30*h+g.normal()*.05,t+.62+.62*h,-.35)); s=.05+.10*h; R.append((s*1.1,s,s))
    o.append(snow('smoke',P,R,.035,puff_mat('smokepuff','3a2040 7a4460 c07a78 f8b490 ffe0b8',.10))); return o
def skyisle(LT,q,leaf,pm):
    o=[]; x0,y0,x1,y1=LT[8]['box']; g=np.random.default_rng(8); E=tops(LT,q,8,True,.6,.04); P=np.repeat(E,16,0); P=np.c_[P[:,0]+g.normal(size=len(P))*.03,P[:,1]+FAT+RIM*.4,g.uniform(-.32,.26,len(P))]; o.append(blades('turf',P,.13,GREEN,leaf,g,.55,.016)); f=P[g.random(len(P))<.07]+[0,.10,0]; o.append(petals('turfflowers',f,np.c_[g.normal(size=(len(f),2))*.3+[0,.6],np.ones(len(f))],.042,cols(.6+.4*g.random(len(f)),'ff6aa0 ffb0c8 ffffff fff0a0'),pm,3))
    old=set(bpy.context.scene.objects); bloomtree((x0+.95,y1+.09,-.08),.235,14,GREEN,.24,700,m=leaf,leaf=True); o+=[a for a in bpy.context.scene.objects if a not in old and a.type=='MESH']
    kit.start('under')          # the rock it hangs on
    for k in range(15): x=x0+.02+(x1-x0-.04)*(k/14); c=1-abs(k/14-.45)*1.75; ln=.18+.62*max(c,0)+.12*g.random(); shard((x,y0-.03,g.uniform(-.40,.02)),(g.normal()*.05-(k/14-.45)*.35,-1,0),ln,.15+.05*g.random(),'skyrock',.42,6,90+k,.2,taper=.6,point=.6)
    for x,y,s in ((x1+.20,y1+.35,.13),(x0-.22,y0-.45,.10),(x1+.10,y0-.75,.12)): kit.rock((x,y,.1),(s*1.2,s*.9,s),int(s*900),2,'skyrock',.6); kit.ball((x,y+s*.62,.1),(s*1.05,s*.35,s*.9),'meadow',.6,12,8)
    o.append(piece(paint_mat(.85,.15,.12,name='skystone'))); X=river(q,LT); cx,cy=X[-1]; nu,nv=30,60; A,T=np.meshgrid(np.linspace(-1,1,nu),np.linspace(0,1,nv)); w=.135; top=cy+.14; bot=SEA+.06
    n1=kit.fbm(np.c_[(A*2.2).ravel(),(T*3).ravel(),0*A.ravel()],3).reshape(A.shape); Y=top-(top-bot)*T**1.15; Xx=cx+A*w*(1+.55*T)+.05*(n1-.5); Z=.27+.20*np.minimum(T*4,1)**.6+.05*np.sqrt(1-A**2)+.03*np.sin(A*9+n1*8); v=np.clip(.58+.30*np.sin(A*11+n1*9)+.5*(n1-.5)+.35*T**3,0,1); I=np.arange(nu*nv).reshape(nv,nu); F=np.stack([I[1:,:-1],I[1:,1:],I[:-1,1:],I[:-1,:-1]],-1).reshape(-1,4); o.append(mesh('waterfall',np.stack([Xx,Y,Z],-1).reshape(-1,3),F,cols(v.ravel(),'1a90e0 4cc4fa 9aeaff e4fcff ffffff'),paint_mat(.2,.6,.03,.35,'fallwater'),True,np.full(nu*nv,1.)))
    P=[(cx+g.normal()*.17,bot+.02+.09*g.random(),.5+g.normal()*.12) for _ in range(26)]; R=[(s*1.3,s,s) for s in .05+.06*g.random(26)]; o.append(snow('mist',P,R,.03,puff_mat('mistpuff','9ad4f4 d8f4ff ffffff ffffff',.2)))
    return o
