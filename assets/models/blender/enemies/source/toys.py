# shared parts for the Larkglass wind-up soldiers: one hand, one key, one kind of face
from rigx import *
JADE=('#0a1c3c','#0f5468','#168a8c','#4cc8b0','#c4f4d4');SUN=('#4a1838','#a04a24','#e09024','#ffcc4a','#fff2b4');ROSE=('#3c0a34','#931a4c','#e0386a','#ff8a94','#ffd8cc');IVO=('#5a3a56','#b08a80','#ecd0a4','#fff0c8','#fffae4');NAVY=('#0e0a2a','#2a2458','#483a88','#7a6cb8','#c4b8e8');HEM=('#2e0828','#6c1444','#a82866','#e05a90','#ffb0c0');GOLD=('#3c1530','#8c4226','#d8882c','#ffc848','#fff0a8')
AT=np.clip
def lac(q,N,Nw,ao,cv,cols,seed=1,base=0.,gloss=1.,mot=.06,chip=0.):   # lacquer: smooth light, one hard shine, a few chips showing wood
    L,_=light(Nw,np.maximum(ao,.25),cv,q,seed,up=.27,var=.03);c=ramp(L+.04+base+(fbm(q,.25,seed)-.5)*mot,*cols);h=A(-.42,-.62,.66);h/=np.linalg.norm(h);s=Nw@h;c=mix(c,'#fff6e0',ss(.945,.972,s)*.55*gloss)
    if chip: n=fbm(q,.09,seed+3);c=mix(c,'#fff0c8',ss(.66,.675,n)*.6*chip);c=mix(c,ramp(L,'#3a1534','#8a4a36','#d08a54'),ss(.68,.695,n)*chip)
    return c
def gold(q,N,Nw,ao,cv,base=.10,seed=33): 
    L,_=light(Nw,np.maximum(ao,.45),cv,q,seed,.24,var=.03);c=ramp(L+base,*GOLD);h=A(-.42,-.62,.66);h/=np.linalg.norm(h);return mix(c,'#fffbe0',ss(.93,.965,Nw@h)*.6)
def rod(prof,a,b,seg=8):   # prof in (radius, 0..1 along a->b)
    a=np.array(a,float);b=np.array(b,float);l=np.linalg.norm(b-a);return mv(frame_z(a,b-a),lathe([(r,t*l) for r,t in prof],seg))
LIMB=[(.001,-.16),(.80,-.10),(1.,.0),(.80,.12),(.92,.16),(1.05,.45),(.92,.84),(.70,.90)]
def limb2(C,nm,S,E,W,r,cols,b1,b2,mirror=None,cuff=None,seg=8,w=.7):
    """two stiff rods with round gold joints"""
    S,E,W=[np.array(v,float) for v in(S,E,W)]
    def pa(a,b,last):
        d=(b-a);l=np.linalg.norm(d);d=d/l
        def f(q,N,Nw,ao,cv):
            t=((q-a)@d)/l;c=lac(q,N,Nw,ao,cv,cols,seed=5);c=mix(c,gold(q,N,Nw,ao,cv),ss(.17,.14,t))
            if last and cuff: c=mix(c,lac(q,N,Nw,ao,cv,cuff,seed=6),ss(.58,.62,t));c=mix(c,gold(q,N,Nw,ao,cv),ss(.045,.035,np.abs(t-.60)))
            return c
        return f
    for k,(a,b,bn) in enumerate(((S,E,b1),(E,W,b2))):
        inst=[(I4,bn[0])]+([(MIR,bn[1])] if len(bn)>1 else [])
        C.part(nm+'AB'[k],mesh=rod([(r*x*(1 if k==0 else .95),t) for x,t in LIMB],a,b,seg),paint=pa(a,b,k==1),inst=inst,w=w,ao=False)
def glove(C,nm,M,bone,cols=IVO,s=1.):
    def f(p):
        d=ell(p,(.075,0,0),(.105,.09,.095));return smin(d,cone(p,(.05,-.04,.05),(.11,-.09,.10),.038,.032),.03)
    C.part(nm,f,((-.06,-.16,-.13),(.22,.12,.17)),.014,90,None,lambda q,N,Nw,ao,cv:mix(lac(q,N,Nw,ao*0+1,cv,cols,seed=7,gloss=0,base=.05),'#7a4a5a',ss(.010,.004,np.abs(np.abs(q[:,2])-.03))*ss(.08,.12,q[:,0])*.6),[(M@sc(s),bone)],.7,ao=False)
def keymesh():   # stands on z=0, axis up +z, wings along x
    m=[lathe([(.001,-.10),(.055,-.10),(.055,.10),(.085,.12),(.085,.17),(.05,.19),(.05,.26),(.001,.27)],8)]
    for s in(1,-1): m.append(mv(tr(s*.165,0,.32)@rot('x',90),ring(.125,.046,12,5,1.,.3)))
    m.append(mv(tr(0,0,.32),ball(.065,8,5)));return join(m)
def add_key(C,o,n,bone='key',s=1.,parent='chest'):
    M=frame_z(o,n,s=s);C.part('key',mesh=keymesh(),paint=lambda q,N,Nw,ao,cv:ramp(.60+.16*N[:,2]+.10*(noise(q,.12)-.5)+.12*ss(.10,.17,np.hypot(np.abs(q[:,0])-.165,q[:,2]-.32)),*GOLD),inst=[(M,bone)],w=1.,ao=False);C.bone(bone,parent,o);C.keyax=M[:3,2]
def keyrot(C,deg):   # spin about the key's own shaft, as x y z turns
    R=raa(C.keyax,np.radians(deg))[:3,:3];return (float(np.degrees(np.arctan2(R[2,1],R[2,2]))),float(np.degrees(np.arcsin(-np.clip(R[2,0],-1,1)))),float(np.degrees(np.arctan2(R[1,0],R[0,0]))))
def add_head(C,HM,bone='head',brow=.5,mous=None,lips=None,hair=None,r=.27,lash=False):
    """painted wooden face in head space: chin at z=0, front -y"""
    C.mat('lamp','#ffa42e',1.5)
    prof=[(.001,-.02),(r*.52,-.01),(r*.86,.06),(r*1.0,.17),(r*1.0,.29),(r*.88,.39),(r*.6,.45),(.001,.47)]
    def pf(q,N,Nw,ao,cv):
        a=np.arctan2(q[:,0],-q[:,1]);x=a*r;ax=np.abs(x);z=q[:,2];c=lac(q,N,Nw,np.maximum(ao,.6),cv,IVO,seed=8,mot=.03);f=np.abs(a)<1.5
        c=mix(c,'#f0506a',ss(.062,.030,np.hypot(ax-.165,z-.145))*.75);e=np.hypot((ax-.098)/1.,(z-.235)*.86);c=mix(c,'#2a1444',ss(.054,.048,e)*f)
        br=np.abs(z-(.322+brow*(ax-.10)));c=mix(c,'#4a1c30',ss(.020,.013,br)*ss(.165,.155,ax)*ss(.040,.050,ax)*f)
        if lash: c=mix(c,'#1c0e34',ss(.012,.006,np.abs(z-(.265+.9*(ax-.15))))*ss(.14,.15,ax)*ss(.205,.195,ax)*f)
        if lips: c=mix(c,lips,ss(.026,.020,np.hypot(x*.62,z-.105-.10*ax))*f)
        else:
            m=np.maximum(ax-.070,np.abs(z-.062)-.022);c=mix(c,'#3a1638',ss(.010,.003,m)*f);c=mix(c,'#fff8e0',ss(-.004,-.009,m)*(np.abs((x/.034)%1-.5)<.42)*f)
            for s in(1,): c=mix(c,'#8a4a50',ss(.007,.003,np.abs(ax-.10))*ss(.10,.09,z)*f*.8)
        if mous:
            t=np.clip(ax/.165,0,1);y0=.128-.030*np.sin(t*PI*.62)+.075*np.clip(t-.62,0,1)/.38;th=.024*np.sin(PI*(.18+.80*t))+.003;c=mix(c,mous,ss(.006,-.002,np.abs(z-y0)-th)*(ax<.172)*f)
        if hair is not None: hc=lac(q,N,Nw,np.maximum(ao,.4),cv,hair,seed=9);c=mix(c,hc,np.maximum(ss(1.32,1.38,np.abs(a)+.10*np.sin(z*40)),ss(.385,.395,z)))
        return c
    C.part('face',mesh=lathe(prof,16),paint=pf,inst=[(HM,bone)],w=1.35,ao=False)
    C.part('nose',mesh=mv(HM@tr(0,-r-.012,.175),ball(.034,7,4)),paint=lambda q,N,Nw,ao,cv:lac(q,N,Nw,ao,cv,('#8a1c3c','#e0506a','#ff9a8c','#ffd0b8')),inst=[(I4,bone)],w=.5,ao=False)
    es=[]
    for s in(1,-1):
        a=s*.098/r;es.append(mv(HM@frame_z((np.sin(a)*(r+.003),-np.cos(a)*(r+.003),.235),(np.sin(a),-np.cos(a),0)),disc(.034,.003,8,.014)))
    C.part('eyes',mesh=join(es),inst=[(I4,bone)],mat='lamp',ao=False)
def tick(u,n,ov=.25):   # clockwork stepping: moves in n little jumps per loop, each one overshoots and settles
    x=u*n;k=np.floor(x);f=x-k;e=1-(1-min(f/.45,1))**3 if f<1 else 1;return (k+min(e+ov*np.sin(min(f/.45,1)*PI)*(1-f),1.4))/n
