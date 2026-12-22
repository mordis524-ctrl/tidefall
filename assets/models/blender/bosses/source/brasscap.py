# BRASSCAP THE BURROWER. Big idea: a mole who IS a drill. Star nose under the brim, porthole eyes in the brass.
from bk import *
FUR=('#0d0726','#24144d','#443085','#6f55b8','#a48de4');BR=('#3a1030','#80352a','#c07524','#f2b438','#ffe48c');PK=('#4a0f3c','#a22a5a','#e8587c','#ff93a0','#ffd0c0');CL=('#5a2840','#a86a5c','#e6b684','#fbe2b0','#fff3d4')
glow('hot','#ff7a1a',1.7)
HM=tr(0,-.36,1.66)@rot('x',22);DR=HM@tr(0,0,.60)
bone('root',None,(0,0,0));bone('hips','root',(0,.08,.62));bone('chest','hips',(0,.08,1.05));bone('head','chest',(0,-.20,1.50));bone('drill','head',DR[:3,3]);AXIS['drill']=DR[:3,:3]
bone('nose','head',(0,-1.18,1.27));bone('jaw','head',(0,-.80,1.20))
SH=(.74,-.06,1.34);EL=(1.34,.04,1.02);WR=(1.22,-.66,.66)
bones2('arm','chest',SH);bones2('fore','arm',EL,True);bones2('hand','fore',WR,True)
HP=(.40,.10,.55);KN=(.60,-.22,.40);AN=(.50,.0,.17)
bones2('thigh','hips',HP);bones2('shin','thigh',KN,True);bones2('foot','shin',AN,True)
for k,s in(('L',1),('R',-1)): ik('arm'+k,'fore'+k,'hand'+k,(s*.9,.75,-.1));ik('thigh'+k,'shin'+k,'foot'+k,(s*.4,-1,.2))
bone('tail1','hips',(0,.86,.55));bone('tail2','tail1',(0,1.12,.44));spring('tail1',(0,1.12,.44),2.2,.2,25);spring('tail2',(0,1.42,.42),2.6,.2,35)
for i in range(4): pass
# ---- body
def f_body(p):
    x=np.abs(p[:,0]);q=np.stack([x,p[:,1],p[:,2]],1)
    d=smin(ell(p,(0,.12,.98),(.90,.86,.90)),ell(p,(0,-.02,1.30),(.80,.70,.52)),.25);d=smin(d,ell(p,(0,-.40,1.55),(.62,.56,.50)),.25)
    d=smin(d,cone(p,(0,-.70,1.38),(0,-1.17,1.27),.36,.22),.18);d=smin(d,ell(q,(.24,-.80,1.28),(.20,.20,.17)),.10)
    return smin(d,ell(q,(.40,.14,.60),(.40,.42,.34)),.18)
def fd_body(p): return f_body(p)+.018*(noise(p*A(1,1,.35),.09,2)-.5)
def o_body(c,q,N,L,ao,cv):
    m=ss(.10,-.25,q[:,1]+.45*np.abs(q[:,0])**1.6+.09*(noise(q,.08,4)-.5)-.10*(q[:,2]<1.2))*ss(1.18,1.0,q[:,2]+.10*noise(q,.07,5));c=mix(c,ramp(L+.10,'#7a3a55','#c98468','#f2bd84','#ffe0ac'),m*.95)
    f=ss(-.72,-.98,q[:,1]+.06*noise(q,.05))*ss(1.05,1.15,q[:,2]);return mix(c,ramp(L+.05,*PK),f*.9)
part('body',f_body,((-1.05,-1.5,.15),(1.05,1.1,2.15)),.034,1900,fd_body,painter(FUR,.0,2,.10,.2,furL(.075,.34,1),aomin=.62,over=o_body),skin=[('hips',(0,.15,.45),(0,.12,.80),.42),('chest',(0,.06,1.05),(0,0,1.40),.42),('head',(0,-.35,1.62),(0,-1.1,1.34),.42)])
# ---- star nose: pink petals around a soft bulb
def nosemesh():
    ms=[];C=np.array([0,-1.32,1.27]);ax=rot('x',14)
    for i in range(11):
        a=(i+.5)/11*2*PI;d=np.array([np.sin(a),0,np.cos(a)]);d=ax[:3,:3]@d;o=C+d*.10;L=(.34,.25,.30,.38,.27,.31,.31,.27,.38,.30,.25)[i];fw=np.array([0,-1.,0])
        ms.append(tube([o,o+d*L*.40+fw*.05,o+d*L*.78+fw*.13,o+d*L+fw*.24],[.062,.066,.050,.014],6))
    return join(ms)
def p_petal(q,N,Nw,ao,cv):
    r=ln((q-A(0,-1.32,1.27))*A(1,0,1));return ramp(.30+.22*N[:,2]-.22*N[:,1]+1.0*r+.08*(noise(q,.05)-.5),*PK)
part('petals',mesh=nosemesh(),paint=p_petal,bone='nose',w=1.1,ao=False)
part('snout',lambda p:ell(p,(0,-1.30,1.27),(.16,.14,.15)),((-.22,-1.5,1.05),(.22,-1.1,1.48)),.02,120,None,painter(('#7a1438','#d83a62','#ff7f92','#ffd2c8'),.12,5,.03),bone='nose',w=1.3)
def f_teeth(p): x=np.abs(p[:,0]);return box(np.stack([x,p[:,1],p[:,2]],1),(.068,-1.10,.99),(.058,.04,.15),.025)
part('teeth',f_teeth,((-.17,-1.2,.78),(.17,-1.0,1.2)),.012,90,None,painter(CL,.20,6,.04),bone='jaw',w=1.)
# ---- helmet
def dents(p): return np.minimum(sphere(p,(.46,.30,.62),.20),np.minimum(sphere(p,(-.62,-.02,.46),.17),sphere(p,(.10,.66,.42),.18)))
def f_helm(p):
    rh=np.hypot(p[:,0],p[:,1]);s=ell(p,(0,0,.02),(.71,.74,.70));d=np.maximum(s,-p[:,2]);d=smax(d,-(dents(p)),.05)
    rim=np.maximum(np.abs(p[:,2]-.02+.10*ss(.7,.95,rh))-.045,rh-(.90+.05*np.cos(3*np.arctan2(p[:,0],-p[:,1]))))
    d=smin(d,rim-.012,.05);d=np.minimum(d,np.maximum(np.abs(rh-.735)-.05,np.abs(p[:,2]-.10)-.055)-.01)
    d=np.minimum(d,smax(np.abs(p[:,0])-.075,np.abs(s-.02)-.035,.02)*1.+np.where(p[:,2]<.02,1,0))
    return smin(d,np.maximum(rh-(.46-.25*(p[:,2]-.60)),np.abs(p[:,2]-.66)-.09)-.02,.03)
def o_helm(c,q,N,L,ao,cv):
    rh=np.hypot(q[:,0],q[:,1]);th=np.arctan2(q[:,0],-q[:,1]);u=((th/(2*PI)*14)%1-.5)*2*PI/14*.79
    rv=ss(.036,.028,np.hypot(u,q[:,2]-.10))*(np.abs(rh-.76)<.09);c=mix(c,ramp(.55+.5*N[:,2]+4*(q[:,2]-.10),'#6a1f2a','#ffd873','#fff6c8'),rv);c=mix(c,'#5a1a2c',ss(.050,.040,np.hypot(u,q[:,2]-.10))*(1-rv)*(np.abs(rh-.76)<.09)*.8)
    c=mix(c,'#5a1a30',ss(.03,-.03,dents(q))*.45);pt=ss(.60,.72,fbm(q,.16,8)+.10*(1-ao));c=mix(c,ramp(L+.1,'#0d3a4a','#1f8a86','#6fdcb4'),pt*.80)
    g=q[:,2]>.55;hot=ss(.62,.80,q[:,2])*ss(.55,.35,rh);return add(c,'#ff7a1a',hot*.35)
part('helm',f_helm,((-1.05,-1.05,-.18),(1.05,1.05,.86)),.028,1500,None,METAL(BR,.02,7,o_helm),[(HM,'head')],1.1)
# ---- drill: a spiral with hot grooves
DL=1.40;DRb=.50
def drill(rows=46,seg=16,inner=False):
    V=[];Fc=[]
    for i in range(rows+1):
        t=i/rows;z=.10+DL*t;R=DRb*(1-t)**.95+.012
        for k in range(seg):
            a=2*PI*k/seg;fr=(k/seg-t*4.6+10)%1;rg=min(1,fr/.12) if fr<.62 else max(0,1-(fr-.62)/.14)
            r=R*(.80 if inner else .70+.32*rg);V.append((np.sin(a)*r,-np.cos(a)*r,z))
    for i in range(rows):
        for k in range(seg): a=i*seg+k;b=i*seg+(k+1)%seg;Fc+=[(a,b,b+seg),(a,b+seg,a+seg)]
    n=len(V);V.append((0,0,.10+DL+.05));Fc+=[(rows*seg+k,rows*seg+(k+1)%seg,n) for k in range(seg)];return np.array(V),np.array(Fc)
def p_drill(q,N,Nw,ao,cv):
    rh=np.hypot(q[:,0],q[:,1]);t=np.clip((q[:,2]-.10)/DL,0,1);R=DRb*(1-t)**.95+.012;k=np.clip((rh/R-.74)/.28,0,1)
    th=np.arctan2(q[:,0],-q[:,1]);fr=(th/(2*PI)-t*4.6+10)%1;L=.20+.34*N[:,2]-.16*N[:,1]+.22*np.sin(th*3+t*9)**2+.12*(noise(q*A(1,1,.3),.06)-.5)
    c=ramp(L,'#0b1030','#1b2a5c','#35528c','#6289b4','#b4d2dc');e=ss(.10,.05,np.abs(fr-.07))+ss(.10,.05,np.abs(fr-.60));c=mix(c,'#e8d2b0',e*.55*ss(.5,.9,k));c=mix(c,'#c23a1a',ss(.55,.15,k)*.85);return add(c,'#ff7a1a',ss(.3,.0,k)*.5+ss(.84,1.,t)*.7)
part('drill',mesh=drill(),paint=p_drill,inst=[(DR,'drill')],w=1.1,sharp=38,ao=False);part('drillhot',mesh=drill(14,12,True),inst=[(DR,'drill')],mat='hot',ao=False)
# ---- porthole eyes
def eyeM(s): a=s*.46;e=.36;n=np.array([np.sin(a)*np.cos(e),-np.cos(a)*np.cos(e),np.sin(e)]);return HM@onto(n*.70*np.array([1,1.02,.98]),n,1.,0,(0,0,1))@rot('x',90)
EM=eyeM(1);ER=.205   # in this frame the eye looks down -Y... turned so that +z of `onto` becomes -Y
EM=np.eye(4);_n=np.array([np.sin(.46)*np.cos(.36),-np.cos(.46)*np.cos(.36),np.sin(.36)]);_x=np.cross((0,0,1),_n);_x/=np.linalg.norm(_x);EM[:3,1]=-_n;EM[:3,0]=_x;EM[:3,2]=np.cross(EM[:3,0],EM[:3,1]);EM[:3,3]=_n*np.array([.70,.72,.69]);EM=HM@EM
bone('eyeL','head',EM[:3,3]);bone('eyeR','head',(MIR@EM)[:3,3]);bone('lidL','head',EM[:3,3]);bone('lidR','head',(MIR@EM)[:3,3]);AXIS['lidL']=EM[:3,:3];_m=(MIR@EM@MIR);AXIS['lidR']=_m[:3,:3]
part('eye',lambda p:sphere(p,(0,0,0),ER),((-.24,)*3,(.24,)*3),.03,200,None,eyeball(('#08324a','#0f93a0','#59f0cc'),('#b98a8e','#ffe9c8','#fffdf0'),(-.10,-1,.02),46,21,(.24,-1,.42)),both(EM,'eye'),2.0)
def f_ering(p): rh=np.hypot(p[:,0],p[:,2]);return ln(np.stack([rh-.225,p[:,1]+.02],1))-.052
def o_ring(c,q,N,L,ao,cv):
    th=np.arctan2(q[:,0],q[:,2]);u=((th/(2*PI)*7)%1-.5)*2*PI/7*.23;rh=np.hypot(q[:,0],q[:,2]);return mix(c,'#fff0b8',ss(.026,.018,np.hypot(u,rh-.225))*(q[:,1]<-.03))
part('ering',f_ering,((-.30,-.10,-.30),(.30,.06,.30)),.015,260,None,METAL(BR,.06,9,o_ring),both(EM,'head'),1.)
def f_lid(p):
    n=A(-.50,.26,.82);n/=np.linalg.norm(n);return smax(np.abs(ln(p)-(ER+.016))-.018,-(p@n)+.050,.015)
part('lid',f_lid,((-.26,)*3,(.26,)*3),.014,190,None,METAL(BR,-.04,10),both(EM,'lid'),1.)
# ---- brass shell over the back, hot between the plates
BC=np.array([0,.12,.98])
def bs(a,e,off):   # a = around (0 = spine), e = along the spine: 0 rump low .. 1 nape
    ph=-.55+e*1.95;y=np.cos(ph);z=np.sin(ph);n=np.array([np.sin(a),np.cos(a)*y,z*(.55+.45*np.cos(a)) if z>0 else z]);n/=np.linalg.norm(n)
    p0=BC+n*.9;q=np.array([p0],F)
    for _ in range(5): q=q-grad(f_body,q,.03)*f_body(q)[:,None]*.9
    return q[0].astype(float)+n*off,n
def plate(i):
    e0=i*.245;e1=e0+.29;w=1.28-.10*i
    return patch(lambda u,v:bs((u*2-1)*(w-.12*abs(v*2-1)**2),e0+(e1-e0)*(v-.06*(1-(u*2-1)**2)),.045+.10*v+.035*np.cos((u*2-1)*PI/2)),10,3,.07)
def p_plate(q,N,Nw,ao,cv):
    a=np.arctan2(q[:,0],q[:,1]-BC[1]);L,_=light(Nw,np.maximum(ao,.4),cv,q,11,.34);L=L+.03+(fbm(q,.25,3)-.5)*.14+.14*np.exp(-((np.abs(a)-.0)/.10)**2)
    c=ramp(L,*BR);pt=ss(.60,.72,fbm(q,.18,18));c=mix(c,ramp(L+.1,'#0d3a4a','#1f8a86','#6fdcb4'),pt*.7);s=((a*5.2)%1-.5)/5.2*.85;return c
part('plates',mesh=join([plate(i) for i in range(4)]),paint=p_plate,w=1.05,sharp=55,ao=False,skin=[('hips',(0,.6,.40),(0,.75,.85),.4),('chest',(0,.65,1.15),(0,.3,1.6),.4)])
part('seams',mesh=patch(lambda u,v:bs((u*2-1)*1.06,.10+.78*v,.035),8,8,.02),mat='hot',ao=False,skin=[('hips',(0,.6,.40),(0,.75,.85),.4),('chest',(0,.65,1.15),(0,.3,1.6),.4)])
def rivs():
    ms=[]
    for i in range(4):
        w=1.28-.10*i
        for u in(-.80,-.40,.40,.80): p,n=bs(u*w,i*.245+.29*.72,.115+.03*np.cos(u*PI/2));ms.append(moved(lathe([(.062,-.03),(.058,.01),(.035,.035),(.001,.042)],7),onto(p,n)))
    return join(ms)
part('rivets',mesh=rivs(),paint=METAL(('#87352a','#f8b03c','#ffe9a0','#fff8d8'),.12,12),w=.8,ao=False,skin=[('hips',(0,.6,.40),(0,.75,.85),.4),('chest',(0,.65,1.15),(0,.3,1.6),.4)])
# ---- arms: huge digging hands
def f_arm(p):
    d=smin(sphere(p,SH,.40),cone(p,SH,EL,.34,.30),.12);d=smin(d,cone(p,EL,WR,.33,.29),.12)
    return d
part('arm',f_arm,((.25,-1.05,.25),(1.85,.55,1.85)),.034,520,lambda p:f_arm(p)+.016*(noise(p*A(1,1,.35),.09,2)-.5),painter(FUR,.02,13,.10,.2,furL(.075,.34,1),aomin=.62),[(I,None),(MIR,'mirror')],1.,skin=[('armL',SH,(1.18,.02,1.12),.28),('foreL',(1.36,.0,.98),(1.24,-.52,.74),.28)])
part('cuff',lambda p:np.maximum(np.maximum(np.hypot(p[:,1],p[:,2])-.385,-(np.hypot(p[:,1],p[:,2])-.24)),np.abs(p[:,0])-.115)-.022,((-.16,-.45,-.45),(.16,.45,.45)),.025,240,None,METAL(BR,.04,14,lambda c,q,N,L,ao,cv:mix(c,'#fff0b8',ss(.05,.035,np.hypot((((np.arctan2(q[:,1],q[:,2])/(2*PI)*7)%1)-.5)*.30,q[:,0]))*.9)),both(frame(WR,2*np.array(WR)-EL)@tr(-.10,0,0),'fore'),.9)
HD=frame(WR,np.array(WR)+(-.04,-.80,-.42))@sc(1.16)
def f_hand(p):   # x out along the hand, z up = back of the hand
    d=ell(p,(.34,0,.0),(.42,.46,.21));d=smin(d,sphere(p,(.0,0,0),.23),.12)
    for y in(-.36,-.13,.11,.34): d=smin(d,ell(p,(.62-.35*abs(y),y,.02),(.18,.135,.15)),.05)
    return smin(d,ell(p,(.22,-.44,-.02),(.17,.13,.13)),.07)
part('hand',f_hand,((-.3,-.75,-.35),(.95,.6,.35)),.026,420,None,painter(PK,-.02,15,.10,.15,lambda q,N:.30*np.clip(-N[:,2],0,1),.22,.70),both(HD,'hand'),1.1)
def claws():
    ms=[]
    for y,L in((-.38,.62),(-.13,.76),(.12,.74),(.37,.60)): x=.70-.35*abs(y);ms.append(tube([(x,y,.04),(x+L*.35,y*1.10,.12),(x+L*.72,y*1.16,.06),(x+L,y*1.16,-.12)],[.135,.155,.115,.012],6,True,flat=.85))
    ms.append(tube([(.30,-.52,0),(.46,-.68,.05),(.64,-.74,-.03)],[.11,.10,.012],6));return join(ms)
def p_claw(q,N,Nw,ao,cv): t=ss(.72,1.45,q[:,0]);return mix(ramp(.50+.12*Nw[:,2]-.08*Nw[:,1]+.12*(noise(q*A(.3,1,1),.05)-.5)+.10*t,*CL),'#ff9a3a',ss(.80,.62,q[:,0])*.35)
part('claws',mesh=claws(),paint=p_claw,inst=both(HD,'hand'),w=1.05,ao=False)
# ---- legs, tail
part('leg',lambda p:smin(cone(p,HP,KN,.27,.21),cone(p,KN,AN,.20,.15),.08),((.05,-.6,-.05),(.95,.5,.9)),.034,150,None,painter(FUR,-.03,16,.1,.2,furL(.075,.3,1)),[(I,None),(MIR,'mirror')],.8,skin=[('thighL',HP,KN,.2),('shinL',KN,AN,.2)])
def f_foot(p):
    d=smin(ell(p,(.50,-.22,.13),(.23,.36,.13)),sphere(p,AN,.17),.1)
    for x in(-.14,0,.14): d=smin(d,sphere(p,(.50+x*1.1,-.52+.3*abs(x),.11),.095),.04)
    return smax(d,-p[:,2]+.005,.03)
part('foot',f_foot,((.15,-.75,-.05),(.85,.25,.4)),.026,220,None,painter(PK,-.06,17,.08,.15),both(I,'foot'),.8)
part('toes',mesh=join([tube([(.50+x*1.1,-.58+.3*abs(x),.13),(.50+x*1.3,-.74+.3*abs(x),.13),(.50+x*1.4,-.86+.3*abs(x),.03)],[.06,.055,.008],5) for x in(-.14,0,.14)]),paint=painter(CL,.08,18,.05),inst=both(I,'foot'),w=.6,ao=False)
part('tail',mesh=tube([(0,.80,.58),(0,1.0,.48),(0,1.18,.43),(0,1.42,.44),(0,1.58,.52)],[.13,.12,.10,.07,.015],7),paint=painter(PK,-.02,19,.06),w=.6,ao=False,skin=[('hips',(0,.6,.6),(0,.8,.58),.1),('tail1',(0,.95,.5),(0,1.08,.45),.1),('tail2',(0,1.2,.43),(0,1.5,.47),.1)])
_c=[(s*x,y,z) for s in(1,-1) for x,y,z in((.62,-.42,1.42),(.60,-.55,1.28),(.52,-.70,1.20),(.70,-.25,1.30),(.40,-.78,1.10))]
part('ruff',mesh=tufts(f_body,_c,.26,.085,.9,3,.8),paint=painter(FUR,.10,20,.05,.2,lambda q,N:.25*(1.4-q[:,2])),bone='chest',w=.7,ao=False)
# ================================================================ CLIPS
W2=2*PI
def idle(f):
    w=W2*f/80;b=np.sin(2*w);n=max(bump(f,8,20),bump(f,16,28),bump(f,52,64));bl=bump(f,34,42)+bump(f,70,77)
    return {'hips.t':(0,0,.03*b-.01),'chest':(2*b,0,2*np.sin(w)),'head':(3*np.sin(2*w-.9)-5*n,0,7*np.sin(w-.4)),'drill':(0,0,-f/80*360),'nose':(10*n*np.sin(f*1.7),0,8*n*np.sin(f*2.1)),'nose.s':(1+.10*n,)*3,
     'hand*.w':(.02*np.sin(w),0,.05*np.sin(2*w-.7)),'hand*':(6*np.sin(2*w-1.2),0,0),'lid*':(6*np.sin(w)-52*bl,0,0)}
clip('idle',80,fn=idle,loop=True,note='sniffs the air, drill ticking over')
def walk(f):
    n=30;w=W2*f/n;o={'hips.t':(.07*np.sin(w),0,.06*np.cos(2*w)-.02),'hips':(4,7*np.sin(w),5*np.cos(w)),'chest':(4,-4*np.sin(w),-9*np.cos(w)),'head':(-3+3*np.cos(2*w+.5),-4*np.sin(w),5*np.cos(w)),'drill':(0,0,-f/n*360),'nose':(8*np.sin(2*w),0,0)}
    for k,ph in(('L',0),('R',PI)):
        a=(f/n+ph/W2)%1;st=.55;y,z=(-.24+.48*a/st,0) if a<st else (.24-.48*ss(0,1,(a-st)/(1-st)),.24*np.sin(PI*(a-st)/(1-st)))
        o['foot'+k+'.w']=(0,y,z);o['foot'+k]=(-18*np.sin(PI*(a-st)/(1-st)) if a>st else 0,0,0);s=1 if k=='L' else -1
        o['hand'+k+'.w']=(-s*.06,.34*np.cos(w+ph)-.05,.10+.12*np.sin(w+ph));o['hand'+k]=(22*np.cos(w+ph)-8,0,0)
    return o
clip('walk',30,fn=walk,loop=True,note='heavy waddle, one step cycle is 1 s')
spin=lambda *r:[(f,(0,0,-a)) for f,a in r]
clip('attack',36,{'hips':[(0,(0,0,0)),(10,(-4,0,-22)),(16,(8,0,30)),(24,(6,0,26)),(36,(0,0,0))],'chest':[(0,(0,0,0)),(10,(-6,0,-24)),(16,(8,0,34)),(24,(6,0,28)),(36,(0,0,0))],'head':[(0,(0,0,0)),(10,(4,0,34)),(16,(6,0,-30)),(24,(2,0,-24)),(36,(0,0,0))],
 'handR.w':[(0,(0,0,0)),(10,(-.55,.55,1.05)),(13,(-.35,-.35,.75)),(16,(.75,-1.0,.05)),(20,(1.0,-.80,.02)),(36,(0,0,0))],'handR':[(0,(0,0,0)),(10,(-50,0,-30)),(16,(6,0,40)),(22,(4,0,52)),(36,(0,0,0))],'handL.w':[(0,(0,0,0)),(10,(.05,-.15,.25)),(16,(.25,.35,.2)),(36,(0,0,0))],
 'footR.w':[(0,(0,0,0)),(10,(0,.12,0)),(13,(0,-.05,.14)),(16,(.05,-.30,0)),(28,(.05,-.30,0)),(33,(0,-.1,.08)),(36,(0,0,0))],'hips.t':[(0,(0,0,0)),(10,(0,.10,-.06)),(16,(0,-.18,-.08)),(36,(0,0,0))],'drill':spin((0,0),(36,360)),'lid*':[(0,(0,0,0)),(8,(-16,0,0)),(28,(-16,0,0)),(36,(0,0,0))]},hit=15,note='big claw swipe')
G=39
clip('groundbreak',66,{'hips.t':[(0,(0,0,0)),(12,(0,.08,-.16)),(30,(0,.12,.10)),(G-4,(0,.0,.20)),(G,(0,-.12,-.26)),(G+4,(0,-.10,-.20)),(54,(0,-.05,-.14)),(66,(0,0,0))],
 'hips':[(0,(0,0,0)),(12,(10,0,0)),(30,(-14,0,0)),(G-4,(-16,0,0)),(G,(24,0,0)),(52,(20,0,0)),(66,(0,0,0))],'chest':[(0,(0,0,0)),(12,(8,0,0)),(30,(-20,0,0)),(G-4,(-22,0,0)),(G,(22,0,0)),(52,(18,0,0)),(66,(0,0,0))],'head':[(0,(0,0,0)),(12,(6,0,0)),(30,(-8,0,0)),(G-4,(0,0,0)),(G,(-24,0,0)),(52,(-20,0,0)),(66,(0,0,0))],
 'hand*.w':[(0,(0,0,0)),(12,(.05,.10,-.08)),(24,(.10,-.05,1.1)),(30,(-.25,.45,2.0)),(G-4,(-.35,.40,2.1)),(G-2,(-.45,-.55,1.6)),(G,(-.45,-.62,-.30)),(52,(-.45,-.62,-.28)),(66,(0,0,0))],'hand*':[(0,(0,0,0)),(24,(-60,0,0)),(G-4,(-110,0,0)),(G-2,(-50,0,0)),(G,(22,0,-10)),(52,(20,0,-10)),(66,(0,0,0))],
 'nose.s':[(0,(1,)*3),(30,(1.25,)*3),(G,(.8,)*3),(48,(1.1,)*3),(66,(1,)*3)],'lid*':[(0,(0,0,0)),(12,(-20,0,0)),(30,(14,0,0)),(G,(-46,0,0)),(56,(-20,0,0)),(66,(0,0,0))],'drill':spin((0,0),(20,150),(G,900),(66,1080)),'jaw.t':[(0,(0,0,0)),(28,(0,0,-.10)),(G,(0,0,.02)),(66,(0,0,0))]},hit=G,note='both claws into the ground')
DV=44   # comes up at 1.45 s
clip('burrow',78,{'root.t':[(0,(0,0,0)),(7,(0,0,.0)),(11,(0,-.1,.45)),(19,(0,-.30,-2.6)),(21,(0,-.3,-4.4)),(37,(0,0,-4.4)),(DV-2,(0,0,-1.6)),(DV+3,(0,0,1.15)),(DV+8,(0,0,.95)),(DV+15,(0,0,0)),(78,(0,0,0))],
 'root':[(0,(0,0,0)),(7,(-8,0,0)),(12,(70,0,0)),(19,(128,0,0)),(22,(128,0,0)),(30,(0,0,0)),(DV+4,(0,0,-0)),(78,(0,0,0))],'hips.t':[(0,(0,0,0)),(7,(0,.05,-.24)),(11,(0,0,.05)),(DV+15,(0,0,0)),(DV+17,(0,0,-.30)),(DV+24,(0,0,-.10)),(78,(0,0,0))],
 'chest':[(0,(0,0,0)),(7,(16,0,0)),(12,(-6,0,0)),(DV,(-6,0,0)),(DV+5,(-22,0,0)),(DV+16,(18,0,0)),(DV+26,(6,0,0)),(78,(0,0,0))],'head':[(0,(0,0,0)),(7,(10,0,0)),(12,(-10,0,0)),(DV,(-22,0,0)),(DV+6,(-10,0,0)),(DV+16,(8,0,0)),(78,(0,0,0))],
 'hand*.w':[(0,(0,0,0)),(7,(.1,.3,-.05)),(12,(-.35,-.35,1.5)),(19,(-.6,-.3,2.0)),(22,(-.6,-.3,2.0)),(36,(-.55,-.1,2.2)),(DV,(-.4,-.2,2.2)),(DV+6,(.55,.1,1.5)),(DV+16,(.25,-.1,-.12)),(DV+24,(.1,-.05,-.05)),(78,(0,0,0))],'hand*':[(0,(0,0,0)),(12,(-100,0,0)),(DV,(-120,0,0)),(DV+7,(-70,0,20)),(DV+16,(10,0,0)),(78,(0,0,0))],
 'foot*.w':[(0,(0,0,0)),(9,(0,0,0)),(14,(0,.25,-.15)),(DV,(0,.10,-.25)),(DV+8,(.12,.05,-.15)),(DV+15,(0,0,0)),(78,(0,0,0))],'lid*':[(0,(0,0,0)),(8,(-30,0,0)),(DV+4,(20,0,0)),(DV+16,(-24,0,0)),(78,(0,0,0))],'drill':spin((0,0),(8,120),(22,1100),(37,2200),(DV+6,3300),(78,3960)),'nose.s':[(0,(1,)*3),(8,(.7,)*3),(DV,(.7,)*3),(DV+7,(1.3,)*3),(78,(1,)*3)]},hit=DV,note='dives under (gone by 0.7 s), bursts out at 1.45 s. The clip moves him itself')
A_=41
clip('aftershock',74,{'hips.t':[(0,(0,0,0)),(16,(0,0,-.26)),(26,(0,0,-.22)),(33,(0,0,1.15)),(36,(0,0,1.20)),(A_,(0,-.25,-.10)),(56,(0,-.25,-.12)),(64,(0,-.1,.05)),(74,(0,0,0))],'hips':[(0,(0,0,0)),(16,(-6,0,0)),(28,(-8,0,0)),(35,(30,0,0)),(A_,(62,0,0)),(56,(62,0,0)),(65,(10,0,0)),(74,(0,0,0))],
 'chest':[(0,(0,0,0)),(16,(-12,0,0)),(28,(-14,0,0)),(35,(18,0,0)),(A_,(22,0,0)),(56,(22,0,0)),(66,(0,0,0)),(74,(0,0,0))],'head':[(0,(0,0,0)),(16,(14,0,0)),(28,(-10,0,0)),(35,(16,0,0)),(A_,(34,0,0)),(56,(34,0,0)),(66,(0,0,0)),(74,(0,0,0))],
 'hand*.w':[(0,(0,0,0)),(16,(.35,.25,.35)),(28,(.40,.30,.45)),(35,(.55,.5,1.7)),(A_,(.30,-.55,-.18)),(56,(.30,-.55,-.18)),(66,(.1,-.1,.2)),(74,(0,0,0))],'hand*':[(0,(0,0,0)),(16,(-20,0,24)),(35,(-60,0,40)),(A_,(16,0,14)),(56,(16,0,14)),(74,(0,0,0))],
 'foot*.w':[(0,(0,0,0)),(28,(.05,0,0)),(35,(.05,.35,1.0)),(A_,(.05,.60,.75)),(56,(.05,.60,.70)),(63,(.03,.2,.2)),(67,(0,0,0)),(74,(0,0,0))],'foot*':[(0,(0,0,0)),(30,(0,0,0)),(A_,(70,0,0)),(56,(60,0,0)),(67,(0,0,0)),(74,(0,0,0))],
 'lid*':[(0,(0,0,0)),(16,(-34,0,0)),(35,(10,0,0)),(A_,(-50,0,0)),(60,(-20,0,0)),(74,(0,0,0))],'drill':spin((0,0),(28,600),(A_,1500),(56,2400),(74,2880)),'nose.s':[(0,(1,)*3),(16,(.75,)*3),(35,(1.2,)*3),(A_,(.7,)*3),(74,(1,)*3)]},
 fn=lambda f:{'head.t':(.02*np.sin(f*2.9)*(A_<f<57 or 14<f<30),0,.02*np.sin(f*3.7)*(A_<f<57))},hit=A_,note='leaps and drives the drill straight down')
clip('roar',72,{'hips.t':[(0,(0,0,0)),(12,(0,.08,-.20)),(22,(0,-.05,.12)),(54,(0,-.05,.10)),(72,(0,0,0))],'chest':[(0,(0,0,0)),(12,(14,0,0)),(22,(-22,0,0)),(54,(-20,0,0)),(72,(0,0,0))],'head':[(0,(0,0,0)),(12,(12,0,0)),(22,(-14,0,0)),(54,(-14,0,0)),(72,(0,0,0))],
 'hand*.w':[(0,(0,0,0)),(12,(-.2,-.05,.1)),(22,(.50,.15,1.15)),(54,(.50,.15,1.10)),(72,(0,0,0))],'hand*':[(0,(0,0,0)),(12,(0,0,-10)),(22,(-75,0,25)),(54,(-75,0,25)),(72,(0,0,0))],'nose.s':[(0,(1,)*3),(12,(.7,)*3),(22,(1.45,)*3),(54,(1.4,)*3),(72,(1,)*3)],'lid*':[(0,(0,0,0)),(12,(-40,0,0)),(22,(18,0,0)),(54,(18,0,0)),(72,(0,0,0))],'jaw.t':[(0,(0,0,0)),(20,(0,0,-.12)),(54,(0,0,-.10)),(66,(0,0,0))],'drill':spin((0,0),(12,30),(24,500),(54,2000),(72,2160))},
 fn=lambda f:{'head':(2*np.sin(f*2.2)*(22<f<54),0,4*np.sin(f*.55)*(22<f<54)),'hand*':(6*np.sin(f*1.3)*(22<f<54),0,0),'nose':(0,8*np.sin(f*1.9)*(22<f<54),0)},note='entrance: claws up, star nose flares, drill screams')
def stun(f):
    w=W2*f/60;return {'hips.t':(.08*np.sin(w),0,-.14+.03*np.cos(2*w)),'hips':(6,5*np.sin(w),0),'chest':(14,6*np.sin(w-.4),6*np.cos(w)),'head':(14+7*np.cos(w-.9),14*np.sin(w-.8),0),'hand*.w':(.10,-.10,-.16),'handL':(18,0,4*np.sin(w)),'handR':(18,0,4*np.sin(w)),'lid*':(-44+8*np.sin(2*w),0,0),'nose':(18,0,10*np.sin(w-1.2)),'nose.s':(.85,)*3,'drill':(0,0,-20*np.sin(w)),'eyeL':(0,0,20*np.cos(w)),'eyeR':(0,0,20*np.sin(w))}
clip('stunned',60,fn=stun,loop=True,note='dizzy, drill stopped')
