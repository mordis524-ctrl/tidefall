from parts import *
P.clear()
AOBOX=(.05,A(-1.6,-1.3,-.15),np.array([64,52,44]));GROUND=True;TONE=(1.2,1.34,1.28)
E_=np.eye(4);HZ=.88;HY=.62                      # hinge height and depth
WOOD=('#250a26','#4c1c30','#7c3a30','#a8603a','#d6924f','#f7c680');GOLD=('#3a0f30','#87322a','#c96f1c','#f2a51f','#ffd048','#fff2a0');NAVY=('#0c0d38','#1b2a78','#2f55b8','#5f9be8')
def rbox(p,c,b,r): return box(p,c,b,r)
def tap(p): k=1+.10*(.45-p[:,2])/.45*-1;k=1/np.clip(1+.13*(p[:,2]-.45),.8,1.2);bul=1-.045*np.cos(np.clip(p[:,0],-1,1)*PI/2);q=p.copy();q[:,0]*=k;q[:,1]*=k*bul;return q
def bout(p,o=0.): return box(tap(p),(0,0,.47),(.96+o,.62+o,.37+o*.6),.07)
def bin_(p): return box(p,(0,0,.75),(.84,.50,.53),.05)
def f_bwood(p): return smax(bout(p),-bin_(p),.02)
def f_bmetal(p):
    x=np.abs(p[:,0]);y=np.abs(p[:,1]);z=p[:,2];sh=bout(p,.065);side=y<.50*(1+.13*(z-.45))
    u=np.where(side&(x>.8),y+.22,x)                                   # distance along the wall, on the front or on the ends
    rim=.70-z;bot=z-.21;cor=np.where(side&(x>.8),.42-y,.80-x);cb=np.minimum(ln(np.stack([np.where(side&(x>.8),y-.62,x-1.0),z-.10],1))-.36,ln(np.stack([np.where(side&(x>.8),y-.62,x-1.0),z-.80],1))-.30)
    st=np.where(side&(x>.8),9.,np.abs(x-.47)-.088);reg=smin(smin(smin(rim,bot,.06),smin(cor,cb,.06),.06),st,.06)
    return smax(smax(sh,reg*.9,.03),-np.maximum(bout(p,-.045),z-.795),.02)*1. if 0 else smax(smax(smax(sh,reg*.9,.03),-np.maximum(bout(p,-.045),z-.795),.02),-bin_(p),.015)
def lid2(p,o=0.):   # half barrel: ellipse in y/z, swelling a little in the middle, ends capped
    z=p[:,2]-HZ;sw=1+.05*np.cos(np.clip(p[:,0],-1,1)*PI/2);ry,rz=(.68+o)*sw,(.60+o)*sw;y=p[:,1];k0=np.hypot(y/ry,z/rz);k1=np.hypot(y/ry**2,z/rz**2)+1e-6;e=k0*(k0-1)/k1;return smax(e,np.abs(p[:,0])-1.0-o,.09)
def lin(p): return np.maximum(lid2(p,-.13),-9)
def f_lwood(p): return smax(smax(lid2(p),-(p[:,2]-HZ-.02),.02),-lin(p),.02)
def ang(p): return np.arctan2(p[:,2]-HZ,-p[:,1])          # 0 = front, pi/2 = top
def f_lmetal(p):
    x=np.abs(p[:,0]);a=ang(p);sh=lid2(p,.065);h=p[:,2]-HZ
    end=.80-x;cb=ln(np.stack([x-1.0,np.minimum(a,PI-a)*.64-.10],1))-.36;ct=ln(np.stack([x-1.0,(a-PI/2)*.62],1))-.30
    st=np.abs(x-.47)-.088;md=ln(np.stack([x-.47,(a-PI*.5)*.62],1))-.14;rim=h-.14
    reg=smin(smin(smin(end,smin(cb,ct,.05),.05),smin(st,md,.05),.05),rim,.06)
    rr=np.hypot(p[:,1]/.68,h/.60);reg=np.where(x>.95,np.minimum(-(rr-.70)*.6,rim),reg)
    return smax(smax(smax(sh,reg*.9,.03),-(h-.015),.02),-np.maximum(lid2(p,-.045),-(h-.07)),.02)*1. if 0 else smax(smax(smax(smax(sh,reg*.9,.03),-(h-.015),.02),-np.maximum(lid2(p,-.045),-(h-.07)),.02),-lin(p),.015)
def L_(N,ao,cv,q,s,up=.24): return light(N,np.maximum(ao,.12),cv,q,s,up=up)[0]
def p_wood(ax):
    def f(q,N,Nw,ao,cv):
        if ax=='b': u=q[:,2]/.17+.3;s=q[:,0];w=np.where(np.abs(N[:,0])>.7,q[:,1]+3,s)
        else: a=ang(q);u=a/(PI/7);w=q[:,0]
        r=np.floor(u);e=np.minimum(u-r,1-(u-r));seg=np.random.default_rng(2).random(64);L=L_(Nw,ao,cv,q,3)+(seg[(r.astype(int)*7+3)%64]-.5)*.22
        g=noise(np.stack([w*1.3,u*5.5,r*3],1).astype(F),1.,2)-.5;g2=noise(np.stack([w*3.,u*16,r*3],1).astype(F),1.,5)-.5
        kn=np.hypot((w-np.sin(r*2.1)*.65)/.10,(u-r-.5)/.36);ring=np.sin(kn*7)*ss(1.6,.4,kn)
        c=ramp(L+.04+g*.26+g2*.14+ring*.09,*WOOD);c=mix(c,'#23071f',ss(.075,.02,e)*.85);c=mix(c,'#ffd79a',ss(.10,.14,e)*ss(.24,.16,e)*(L>.4)*.35);return c
    return f
def p_gold(q,N,Nw,ao,cv):
    x=np.abs(q[:,0]);L=L_(Nw,ao,cv,q,5,.26);c=ramp(L+.04+(fbm(q,.16,3)-.5)*.16+np.clip(cv,-.4,.5)*.45,*GOLD);lid=q[:,2]>HZ;z=q[:,2]
    # blue enamel set into the rims, and round rivets
    a=np.where(lid,ang(q),0);front=np.abs(N[:,0])<.6
    h=np.where(lid,z-HZ-.075,z-.785);band=ss(.034,.024,np.abs(h))*front*(np.abs(q[:,1])>.45);k=(q[:,0]/.135)%1-.5;di=ss(.40,.33,np.abs(k)+np.abs(h)*7);c=mix(c,ramp(L+.12,*NAVY),band*(1-di)*.95);c=mix(c,ramp(L+.35,*GOLD),band*di)
    v=np.where(lid,a*.64/.20,z/.20);r=np.hypot((v-np.floor(v)-.5)*.20,x-.47)
    stp=(np.abs(x-.47)<.1)*(~((np.abs(h)<.05)));c=mix(c,'#5a1a30',ss(.040,.033,r)*ss(.024,.030,r)*stp*.8);c=mix(c,'#fff4b8',ss(.028,.020,r)*stp*.8)
    return mix(c,'#4a1230',ss(-.02,-.25,cv)*.35)
def inner(fn):
    def f(q,N,Nw,ao,cv):
        c=fn(q,N,Nw,ao,cv);B=q[:,2]<.888;lip=ss(.80,.815,q[:,2])*B*ss(.5,.8,N[:,2])+ss(HZ+.05,HZ+.035,q[:,2])*(~B)*ss(.5,.8,-N[:,2]);eo=np.where(B,-bout(q,.065),-lid2(q,.065));ei=np.where(B,bin_(q),lin(q));ln_=ss(.035,.022,np.abs(np.minimum(eo,ei)-.045));gl=.60+.10*(fbm(q,.3,2)-.5)-.26*ln_+.22*ss(.026,.0,np.minimum(eo,ei));c=mix(c,ramp(gl,*GOLD),np.clip(lip,0,1));ins=ss(.035,.0,np.where(B,bin_(q),lin(q)));t=np.where(B,(q[:,2]-.3)/.6,.9-(q[:,2]-HZ)*.6);u=np.minimum((q[:,0]*5)%1,1-(q[:,0]*5)%1);lin_=ramp(t*.7+.1+.12*ss(.0,.2,u),'#220a33','#4b1a5c','#7d3a86','#b973b0');return mix(c,lin_,ins)
    return f
bb=((-1.15,-.85,.0),(1.15,.85,.98));lb=((-1.15,-.85,.85),(1.15,.85,1.62))
part('bwood',f_bwood,bb,.028,560,None,inner(p_wood('b')),[(E_,'base')],1.)
part('bmetal',f_bmetal,bb,.0185,1500,None,inner(p_gold),[(E_,'base')],1.2)
part('lwood',f_lwood,lb,.028,480,None,inner(p_wood('l')),[(E_,'lid')],1.)
part('lmetal',f_lmetal,lb,.0185,1400,None,inner(p_gold),[(E_,'lid')],1.2)
def f_foot(p): return smin(smin(ell(p,(0,0,.10),(.17,.17,.12)),sphere(p,(.05,-.05,.17),.12),.06),horn(p,[(.06,-.06,.10),(.20,-.20,.04),(.26,-.26,.16),(.18,-.18,.19)],.085,.035,7,.03),.05)
P4=[(tr(sx*.80,sy*.44,0)@np.diag([sx,-sy,1.,1]),'base') for sx in(1,-1) for sy in(1,-1)]
def p_g2(q,N,Nw,ao,cv): L=L_(Nw,np.maximum(ao,.6),cv,q,8,.30);return ramp(L+.12+(fbm(q,.12,3)-.5)*.2,*GOLD)
part('foot',f_foot,((-.2,-.4,-.05),(.4,.2,.34)),.022,170,None,p_g2,P4,1.)
def f_ball(p): return smin(sphere(p,(0,0,.06),.085),cone(p,(0,0,.10),(0,0,.24),.05,.012),.04)
part('knob',f_ball,((-.12,-.12,-.05),(.12,.12,.3)),.018,90,None,p_g2,[(tr(sx*.90,0,HZ+.60),'lid') for sx in(1,-1)],1.,ao=False)
rg=tube([(1.10,np.sin(a)*.19,.50-np.cos(a)*.17-.02) for a in np.linspace(-PI*.78,PI*.78,13)],.036,6)
part('ring',mesh=join([rg,tube([(1.0,-.15,.63),(1.13,-.15,.63)],.055,6),tube([(1.0,.15,.63),(1.13,.15,.63)],.055,6)]),paint=p_g2,inst=[(E_,'base'),(MIR,'base')],w=.8,ao=False)
# the compass star lock, riding on the front of the lid
A0_=.34;FM=np.eye(4);_n=np.array([0,-np.cos(A0_)*.60,np.sin(A0_)*.68]);_n/=np.linalg.norm(_n);_o=np.array([0,-np.cos(A0_)*.755,HZ+np.sin(A0_)*.67])
_x=np.array([1.,0,0]);_y=np.cross(_n,_x);FM[:3,0]=_x;FM[:3,1]=_y;FM[:3,2]=_n;FM[:3,3]=_o
def f_star4(p):
    d=np.maximum(ln(p*A(1,1,0))-.205,np.abs(p[:,2])-.05)
    for i in range(8):
        a=i*PI/4+PI/2;l=(.46 if i%4==2 else .40 if i%2==0 else .27);w=.105 if i%2==0 else .075;u=p[:,0]*np.cos(a)+p[:,1]*np.sin(a);v=np.abs(-p[:,0]*np.sin(a)+p[:,1]*np.cos(a));t=np.clip(u/l,0,1);hw=w*(1-t)
        e=np.maximum(np.maximum((v-hw)*.9,-u),np.abs(p[:,2])+v*.55-(.085 if i%2==0 else .055)*(1-t*.75));d=np.minimum(d,e)
    ring=np.hypot(ln(p*A(1,1,0))-.185,p[:,2]-.045)-.038;return np.minimum(d,ring)
def p_star4(q,N,Nw,ao,cv):
    r=ln(q*A(1,1,0));th=np.arctan2(q[:,1],q[:,0]);L=.42+.36*N[:,2]-.30*N[:,0]*np.sign(1)+.26*N[:,1]+np.clip(cv,-.4,.5)*.35+(fbm(q,.1,3)-.5)*.14;c=ramp(L,*GOLD);c=mix(c,ramp(L+.05,*NAVY),ss(.150,.142,r));return c
part('star4',f_star4,((-.52,-.52,-.12),(.52,.52,.13)),.014,620,None,p_star4,[(FM,'lid')],1.1,ao=False)
def gemm(r,h,seg=8):
    V,Fc=lathe([(.001,h),(r*.52,h*.96),(r,h*.35),(r*.86,0.),(.001,-.02)],seg);return V,Fc
def onM(m,M): V,Fc=m;return V@M[:3,:3].T+M[:3,3],Fc
part('gem',mesh=gemm(.150,.135),inst=[(FM@tr(0,0,.03),'lid')],mat='gem');P['gem']['sharp']=20
# light leaking along the seam
def seam():
    c=[(-.90,-.57),(.90,-.57),(.90,.55),(-.90,.55)];V=[(x,y,z) for z in(.835,.905) for x,y in c];return np.array(V),np.array([f for i in range(4) for f in((i,(i+1)%4,(i+1)%4+4),(i,(i+1)%4+4,i+4))])
part('seam',mesh=seam(),inst=[(E_,'seam')],mat='glow')
# treasure: a glowing bed with coins, gems and a goblet
def mound(x,y): return .52+.20*np.maximum(np.cos(x/.80*PI/2),0)**.8*np.maximum(np.cos(y/.47*PI/2),0)**.8
def grid(n,m,w,d,fz):
    V=[];Fc=[]
    for j in range(m):
        for i in range(n): x=-w+2*w*i/(n-1);y=-d+2*d*j/(m-1);V.append((x,y,fz(x,y,i,j)))
    for j in range(m-1):
        for i in range(n-1): a=j*n+i;Fc+=[(a,a+1,a+n+1),(a,a+n+1,a+n)]
    return np.array(V),np.array(Fc)
part('bed',mesh=grid(2,2,.86,.52,lambda x,y,i,j:.50),inst=[(E_,'loot')],mat='glow')
part('heap',mesh=grid(15,9,.80,.47,lambda x,y,i,j:mound(x,y)-.04*(abs(x)>.79 or abs(y)>.46)+.022*np.sin(i*2.3+j*1.7)),paint=None,inst=[(E_,'loot')],w=1.3,ao=False)
def p_heap(q,N,Nw,ao,cv):   # overlapping painted coins
    rg=np.random.default_rng(3);n=420;pt=np.stack([rg.uniform(-.84,.84,n),rg.uniform(-.5,.5,n)],1);R=rg.uniform(.075,.10,n);c=np.tile(hexc('#5a1a30'),(len(q),1));tn=rg.uniform(-.14,.14,n)
    for k in range(n):
        d=np.hypot(q[:,0]-pt[k,0],(q[:,1]-pt[k,1])*rg.uniform(1,1.5));m=d<R[k]+.014
        if not m.any(): continue
        t=d[m]/R[k];L=.56+tn[k]+.22*((q[m,1]-pt[k,1])-(q[m,0]-pt[k,0]))/R[k]*.6-.20*ss(.62,.70,t)*ss(.80,.74,t)+.12*ss(.8,.9,t);cc=ramp(L,*GOLD);c[m]=np.where((t>1.0)[:,None],hexc('#4a1230'),cc)
    return c
P['heap']['paint']=p_heap
coin=lathe([(.001,.018),(.070,.018),(.078,.028),(.100,.026),(.104,-.018),(.001,-.02)],9)
def p_coin(q,N,Nw,ao,cv): r=np.hypot(q[:,0],q[:,1]);th=np.arctan2(q[:,1],q[:,0]);s=ss(.052*(.62+.38*np.cos(th*4)),.046*(.62+.38*np.cos(th*4)),r);L=.60+.25*N[:,2]-.2*N[:,0]-.24*ss(.064,.070,r)*ss(.082,.076,r)+.25*s;return ramp(L,*GOLD)
_r=np.random.default_rng(23);ci=[]
for i in range(30):
    x,y=_r.uniform(-.70,.70),_r.uniform(-.40,.38);ci.append((tr(x,y,mound(x,y)+_r.uniform(.005,.05))@rot('z',_r.uniform(0,360))@rot('x',_r.uniform(-42,42))@rot('y',_r.uniform(-30,30))@sc(_r.uniform(.95,1.3)),'loot'))
part('coin',mesh=coin,paint=p_coin,inst=ci,w=2.2,ao=False);P['coin']['sharp']=50
gob=lathe([(.001,.0),(.11,.0),(.10,.03),(.035,.07),(.03,.16),(.06,.20),(.12,.27),(.14,.38),(.15,.42),(.12,.41),(.09,.30),(.001,.26)],12)
part('gob',mesh=gob,paint=p_g2,inst=[(tr(-.40,.05,.64)@rot('y',-24)@rot('x',-10)@sc(1.15),'loot')],w=.9,ao=False)
def p_crown(q,N,Nw,ao,cv): c=p_g2(q,N,Nw,ao,cv);return mix(c,'#c5264a',ss(.035,.028,np.hypot(((np.arctan2(q[:,1],q[:,0])/(2*PI)*6)%1-.5)*.26,q[:,2]-.06)))
def crown():
    seg=24;V=[];Fc=[]
    for r,z,sp in((.215,.0,0),(.225,.11,1),(.195,.11,1),(.19,.0,0)):
        for k in range(seg): a=k/seg*2*PI;h=z+sp*.13*max(0,1-abs((k%4)-2)/1.3 if k%4 in(1,2,3) else 0);V.append((np.cos(a)*r*(1+.12*sp*(h>.15)),np.sin(a)*r*(1+.12*sp*(h>.15)),h))
    for i in range(4):
        for k in range(seg): a=i*seg+k;b=i*seg+(k+1)%seg;c=((i+1)%4)*seg;Fc+=[(a,b,c+(k+1)%seg),(a,c+(k+1)%seg,c+k)]
    return np.array(V),np.array(Fc)
part('crown',mesh=crown(),paint=p_crown,inst=[(tr(.30,-.02,.70)@rot('x',16)@rot('y',14)@sc(1.2),'loot')],w=1.,ao=False)
part('gems',mesh=join([onM(gemm(.125,.13,6),tr(-.05,-.24,.70)@rot('x',25)),onM(gemm(.10,.11,6),tr(.60,-.18,.62)@rot('x',20)@rot('y',20)),onM(gemm(.10,.10,6),tr(-.64,-.20,.61)@rot('y',-25)),onM(gemm(.11,.12,6),tr(.0,.20,.76)@rot('x',-20))]),inst=[(E_,'loot')],mat='gem');P['gems']['sharp']=20
# soft light sheets that fan out of the chest (clear at the top)
def rays():
    V=[];Fc=[];C=[]
    for i,(x,w,l,h) in enumerate(((-.55,.16,-.75,1.5),(-.28,.20,-.38,2.0),(.02,.26,.02,2.35),(.30,.18,.42,1.9),(.58,.15,.80,1.45))):
        y=(-.10,.12,-.02,.14,-.08)[i];o=len(V)
        for t in(0,.5,1.): W=w*(1+1.5*t);cx=x+l*t;cz=.62+h*t;cy=y-.25*t;V+=[(cx-W,cy,cz),(cx,cy-.02,cz),(cx+W,cy,cz)];a=(1-t)**1.2*.55;C+=[0,a,0]
        for r in(0,1):
            for k in(0,1): a=o+r*3+k;Fc+=[(a,a+1,a+4),(a,a+4,a+3)]
    return np.array(V),np.array(Fc),np.array(C)
_v,_f,RAYC=rays();part('rays',mesh=(_v,_f),inst=[(E_,'rays')],mat='rays')
