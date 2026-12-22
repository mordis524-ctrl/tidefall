from rigx import *
C=Model('drowned_gunner',1.95);part=C.part
C.mat('ember','#ff7a1a',1.25)
COAT=('#0c1c38','#0f4a52','#1c8468','#5cc08a','#c8eaa8');SKN=('#1e2858','#3d6f94','#7fbfb4','#cfeecb','#fbfde0');PLUM=('#160c2c','#38204e','#6a3a74','#a86a92','#e0a8b0')
HIP=(.11,.06,.74);KN=(.15,-.05,.44);AN=(.17,.06,.14)
# ---------------------------------------------------------------- the coat: a droopy bell on a beanpole
def f_coat(p):
    x=np.abs(p[:,0]);q=np.stack([x,p[:,1],p[:,2]],1)
    d=cone(p,(0,-.02,1.26),(0,.05,.86),.145,.205);d=smin(d,cone(p,(0,.05,.86),(0,.07,.66),.20,.265),.08);d=smin(d,cone(q,(0,-.02,1.27),(.17,-.01,1.23),.12,.105),.06)
    return smax(d,-(p[:,2]-.60),.03)
def p_coat(q,N,Nw,ao,cv):
    c=skin(q,N,Nw,ao,cv,COAT,base=.05,seed=2,mot=.12);L,_=light(Nw,ao,cv,q,3);f=q[:,1]<0;x=q[:,0]+.02
    op=ss(.055,.045,np.abs(x)-.16*ss(1.0,.6,q[:,2]))*f;c=mix(c,ramp(L+.04,'#2a1030','#7a4a56','#d8a884','#f8e0b0'),op)       # pale shirt in the gap
    ed=ss(.022,.014,np.abs(np.abs(x)-.16*ss(1.0,.6,q[:,2])-.062))*f;c=mix(c,brass(q,N,Nw,ao,cv,base=.05,verd=1),ed)
    for z in(1.12,1.0,.88): c=mix(c,brass(q,N,Nw,ao,cv,base=.25,verd=1),ss(.030,.024,np.hypot(np.abs(x)-.12-.10*ss(1.0,.6,z),q[:,2]-z))*f)
    c=mix(c,brass(q,N,Nw,ao,cv,base=.05,verd=1),ss(.030,.022,np.abs(q[:,2]-.635)));b=ss(.045,.037,np.abs(q[:,2]-.80-.03*x));return mix(c,ramp(L+.02,'#2a0f22','#6a2c2a','#b0592f','#e39a52'),b)
part('coat',f_coat,((-.45,-.36,.5),(.45,.45,1.5)),.022,330,None,p_coat,[(I4,segw([('hips',(0,.04,.62),(0,.04,.86)),('chest',(0,0,1.02),(0,0,1.3))],4))],1.)
# coat tails: two pointed flaps that swing
def tails():
    V=[];Fc=[];o=0
    for s in(-1,1):
        rows=[(.88,.0,.20,.235),(.66,.0,.21,.33),(.46,.02,.17,.41),(.27,.06,.03,.47)];W=[]
        for z,x0,w,y in rows:
            for k,(xx,dy) in enumerate(((x0*s+.0*s,.0),(x0*s+w*.5*s,.035),(x0*s+w*s,-.05*(z>.4)-.02))): W.append((xx+s*.012,y+dy,z))
        n=len(rows);b=[(x,y-.035,z) for x,y,z in W];V+=W+b;m=len(W)
        for i in range(n-1):
            for k in range(2):
                a=i*3+k;q=[(a,a+1,a+4),(a,a+4,a+3)]
                for t in q: t=t if s<0 else t[::-1];Fc.append(tuple(v+o for v in t[::-1]));Fc.append(tuple(v+o+m for v in t))
            for k in(0,2):
                a=i*3+k;c_1=(a,a+3,a+3+m);c_2=(a,a+3+m,a+m);fl=(k==0)==(s<0)
                for t in(c_1,c_2): Fc.append(tuple(v+o for v in(t[::-1] if fl else t)))
        o+=2*m
    return np.array(V),np.array(Fc)
def p_tail(q,N,Nw,ao,cv):
    z=q[:,2];c=skin(q,N,Nw,np.maximum(ao,.3),cv,COAT,base=.02+.10*ss(.8,.3,z)-.05,seed=4,mot=.2);x=np.abs(q[:,0]);w=np.interp(z,[.27,.46,.66,.88],[.09,.19,.21,.20]);inn=N[:,1]<-.05
    c=mix(c,ramp(.35+.4*(z<.5)+.2*noise(q,.1),'#4a0f33','#a02a44','#e05a48'),inn);return mix(c,brass(q,N,Nw,ao,cv,base=.05,verd=1),np.maximum(ss(.035,.022,w-x),ss(.05,.03,z-.27))*(~inn))
part('tails',mesh=tails(),paint=p_tail,inst=[(I4,lambda V:{'hips':ss(.70,.86,V[:,2]),'tail':1-ss(.70,.86,V[:,2])})],w=.9,sharp=60,ao=False)
# ---------------------------------------------------------------- spindly legs, big bucket boots
part('leg',lambda p:limb(p,HIP,KN,(AN[0],AN[1],.24),.095,.075,.075),(*[None]*0,) or bbx(HIP,KN,AN,m=.14),.018,90,None,lambda q,N,Nw,ao,cv:mix(skin(q,N,Nw,np.maximum(ao,.2),cv,PLUM,seed=5),ramp(.6+.2*Nw[:,2],'#6a3a4a','#e8b48a','#fff0c0'),ss(.35,.45,np.abs((q[:,2]/.13)%1-.5)*2)*ss(.5,.45,q[:,2])),[(I4,segw([('leg1L',HIP,KN),('leg2L',KN,AN)],5)),(MIR,segw([('leg1R',mx(HIP),mx(KN)),('leg2R',mx(KN),mx(AN))],5))],.7)
def f_boot(p):
    d=smin(ell(p,(AN[0]+.01,-.06,.085),(.115,.215,.10)),cone(p,(AN[0],.06,.08),(AN[0],.06,.27),.10,.115),.05);d=smin(d,smax(ln((p-A(AN[0],.06,.29))*A(1,1,1.5))-.165,np.abs(p[:,2]-.29)-.055,.02),.02);return smax(d,-p[:,2],.02)
def p_boot(q,N,Nw,ao,cv):
    L,_=light(Nw,np.maximum(ao,.3),cv,q,6);c=ramp(L+.10,'#24102c','#54283a','#8f5040','#c8845a','#f0c088');return mix(c,brass(q,N,Nw,ao,cv,base=.1,verd=1),ss(.04,.03,np.hypot((q[:,0]-AN[0]),(q[:,2]-.17)*1.1))*(q[:,1]<-.02)*ss(.4,.7,-N[:,1]+.5))
part('boot',f_boot,((-.02,-.32,-.03),(.38,.28,.40)),.016,150,None,p_boot,[(I4,'footL'),(MIR,'footR')],.8)
# ---------------------------------------------------------------- head: long droopy nose, seaweed beard
HD=np.array((0,-.12,1.50))
def f_head(p):
    x=np.abs(p[:,0]);q=np.stack([x,p[:,1],p[:,2]],1);d=ell(p,HD,(.165,.185,.205));d=smin(d,cone(p,(0,-.02,1.26),(0,-.09,1.40),.075,.085),.06)
    d=smin(d,horn(p,[(0,-.28,1.52),(0,-.42,1.52),(0,-.46,1.40),(0,-.455,1.33)],.062,.052,5,.03),.05);d=smin(d,ell(q,(.105,-.25,1.43),(.07,.06,.05)),.05);d=smin(d,cone(q,(.15,-.09,1.50),(.27,-.03,1.56),.04,.012),.04)
    return smax(d,-ell(q,(.075,-.325,1.535),(.052,.06,.045)),.02)
def p_head(q,N,Nw,ao,cv):
    c=skin(q,N,Nw,np.maximum(ao,.45),cv,SKN,base=.10,seed=7,spots=.8,mot=.05);n=ss(-.36,-.44,q[:,1]);c=mix(c,'#c8506a',n*.55);x=np.abs(q[:,0]);return mix(c,'#1a1038',ss(1.15,.8,ln((np.stack([x,q[:,1],q[:,2]],1)-A(.075,-.29,1.535))/A(.062,.08,.055)))*.95)
part('head',f_head,((-.33,-.56,1.12),(.33,.12,1.76)),.016,430,None,p_head,[(I4,'head')],1.1)
part('eyes',mesh=join([mv(frame_z((s*.077,-.292,1.532),(s*.12,-1,.10)),disc(.047,.006,8,.016)) for s in(1,-1)]),inst=[(I4,'head')],mat='ember',ao=False)
def strands():
    m=[];
    for x,l,w,dx in((-.13,.20,.045,-.06),(-.05,.33,.05,-.02),(.045,.30,.05,.03),(.13,.18,.045,.07)):
        m.append(tube(bez([(x,-.24,1.39),(x+dx*.4,-.33,1.33),(x+dx,-.33,1.36-l*.6),(x+dx*1.2,-.29,1.38-l)],6),np.array([.8,1,.95,.8,.55,.12])*w,5,True,.5))
    return join(m)
part('beard',mesh=strands(),paint=lambda q,N,Nw,ao,cv:ramp(.25+.9*(1.42-q[:,2])/.36*.7+.25*Nw[:,2]+.2*(noise(q*A(3,1,1),.09)-.5),'#0c3340','#14684f','#3fae4c','#a6dc4e','#f0f59a'),inst=[(I4,lambda V:{'head':ss(1.30,1.38,V[:,2]),'beard':1-ss(1.30,1.38,V[:,2])})],w=.7,ao=False)
# ---------------------------------------------------------------- tricorn hat
HT=tr(0,-.10,1.62)@rot('x',-9)
def hat():
    seg=21;rows=[]
    def rr(th,k): c=np.cos(3*th);R=.44+.115*c;up=.21*(1-c)/2+.02;return R,up      # front corner at th=0
    th=2*PI*np.arange(seg)/seg;R=.455+.105*np.cos(3*th);U=.27*((1-np.cos(3*th))/2)**1.2
    def row(a,b): r=.2+(R-.2)*a*(1-.22*U/.27*b);z=U*b-.015*np.cos(3*th)*b;return np.stack([r*np.sin(th),-r*np.cos(th),z],1)
    def cir(r,z): return np.stack([r*np.sin(th),-r*np.cos(th),0*th+z],1)
    def nrm(a,b,e=.05): t=row(a,b)-row(a-e,b-e*(1.6));g=np.roll(row(a,b),-1,0)-np.roll(row(a,b),1,0);n=np.cross(g,t);n/=np.linalg.norm(n,axis=1)[:,None];return n*np.sign(-n[:,2:3]+1e-9)*1.
    global EDGE;EDGE=row(1.,1.);out=np.stack([np.sin(th),-np.cos(th),-.35+0*th],1);out/=np.linalg.norm(out,axis=1)[:,None];st=(U/.27)[:,None];dn=np.array([[0,0,-1.]])*(1-st)+out*st
    rows=[cir(.001,.215),cir(.10,.21),cir(.175,.15),cir(.197,.02),row(.30,.0),row(.72,.35),row(1.,1.),row(.98,.93)+dn*.034,row(.70,.32)+dn*.05,cir(.2,-.035),cir(.001,-.035)];prof=rows;V=[tuple(v) for q in rows for v in q]
    Fc=[]
    for i in range(len(prof)-1):
        for k in range(seg): a=i*seg+k;b=i*seg+(k+1)%seg;Fc+=[(a,b+seg,b),(a,a+seg,b+seg)]
    return np.array(V),np.array(Fc)
def p_hat(q,N,Nw,ao,cv):
    th=np.arctan2(q[:,0],-q[:,1]);rh=np.hypot(q[:,0],q[:,1]);R=.455+.105*np.cos(3*th);U=((1-np.cos(3*th))/2)**1.2;Rm=.2+(R-.2)*(1-.22*U);c=skin(q,N,Nw,np.maximum(ao,.3),cv,PLUM,base=.0,seed=8,mot=.2,up=.24)
    d,_i=cKDTree(np.vstack([EDGE*(1-k)+np.roll(EDGE,-1,0)*k for k in np.linspace(0,1,9)[:-1]])).query(q);e=ss(.050,.040,d);c=mix(c,brass(q,N,Nw,ao,cv,base=.12,verd=.7),e);return mix(c,ramp(.5+.3*Nw[:,2],'#5a1030','#b02a3a','#ee6240'),ss(.035,.028,np.abs(q[:,2]-.055))*ss(.215,.205,rh)*(rh>.15))
part('hat',mesh=hat(),paint=p_hat,inst=[(HT,'head')],w=1.05)
# a fish-bone badge on the raised brim, seen from the front
# ---------------------------------------------------------------- the pufferfish (its own space: mouth toward -y)
FC=np.array((-.03,-.56,1.03));FI=tr3(FC)@rot('x',-10);PR=.33
PUF=('#5a1430','#b8422c','#f08a2a','#ffc648','#fff0a0');CRM=('#7a3a50','#d08a78','#f6cfa0','#fff2d0')
def f_puf(p):
    x=np.abs(p[:,0]);q=np.stack([x,p[:,1],p[:,2]],1);d=ell(p,(0,0,0),(PR*1.03,PR*1.0,PR*.95));d=smin(d,cone(p,(0,.24,.0),(0,.42,.03),.12,.05),.10);d=smin(d,cone(p,(0,-.26,-.02),(0,-.37,-.02),.16,.125),.08);d=smin(d,ell(q,(.165,-.235,.185),(.115,.10,.105)),.05);return smax(d,-cone(p,(0,-.36,-.02),(0,-.60,-.02),.075,.10),.02)
def p_puf(q,N,Nw,ao,cv):
    L,_=light(N,np.maximum(ao,.45),cv,q,9);z=q[:,2]+.03*(noise(q,.09)-.5);c=skin(q,N,N,np.maximum(ao,.45),cv,PUF,base=.02+.10*z,seed=9,spots=0);dk=np.random.default_rng(3);pts=dk.normal(size=(34,3));pts/=ln(pts)[:,None];pts=pts[(pts[:,2]>.15)&(pts[:,1]>-.55)]*PR;d,i=cKDTree(pts).query(q);c=mix(c,'#8a2a30',ss(.055,.045,d-.012*(i%3))*.75*(z>.06))
    c=mix(c,ramp(L+.08,*CRM),ss(.0,-.05,z));lip=ss(.150,.135,np.hypot(q[:,0],q[:,2]+.02))*ss(-.33,-.36,q[:,1]);c=mix(c,ramp(L+.12,'#8a1c3c','#e0506a','#ff9a8c','#ffd0b8'),lip);return mix(c,'#4a0c24',ss(.088,.075,np.hypot(q[:,0],q[:,2]+.02))*ss(-.33,-.36,q[:,1]))
part('puf',f_puf,((-.42,-.58,-.4),(.42,.52,.42)),.02,520,None,p_puf,[(FI,'puff')],1.25,ao=False)
part('maw',mesh=mv(frame_z((0,-.345,-.02),(0,-1,0)),disc(.10,.0,9,-.02)),inst=[(FI,'puff')],mat='ember',ao=False)
def spikes():
    n=46;m=[];g=PI*(3-5**.5)
    for i in range(n):
        z=1-2*(i+.5)/n;r=np.sqrt(1-z*z);v=np.array((r*np.cos(i*g),r*np.sin(i*g),z))
        if v[1]<-.62 or (v[1]>.80) or (v[1]<-.35 and v[2]>.15) : continue
        m.append(mv(frame_z(v*A(1.03,1,.95)*(PR-.012),v),lathe([(.038,0),(.001,.125)],4)))
    return join(m)
part('spikes',mesh=spikes(),paint=lambda q,N,Nw,ao,cv:ramp(ss(PR,PR+.10,ln(q)),'#d8642c','#ffc060','#fff0c4'),inst=[(FI,'puff')],w=.45,ao=False,sharp=50)
def eyeb(q,N,Nw,ao,cv):   # grumpy eye: heavy slanted lid painted on
    v=q/ln(q)[:,None];g=A(.12,-1,.30);g/=np.linalg.norm(g);a=np.degrees(np.arccos(np.clip(v@g,-1,1)));c=ramp(.5+.5*v[:,2],'#c98a86','#f3d9bd','#fffbe9');c=mix(c,ramp(.5-.5*v[:,2],'#0a3d55','#1c9a9a'),ss(45,42,a));c=mix(c,'#0b1330',ss(31,28,a));h=A(.32,-1,.52);h/=np.linalg.norm(h);c=mix(c,'#ffffff',ss(10,8,np.degrees(np.arccos(np.clip(v@h,-1,1)))))
    lid=v[:,2]-(.34+.62*v[:,0]);c=mix(c,ramp(.45+.4*v[:,2],*PUF),ss(-.02,.02,lid));return mix(c,'#5a1430',ss(.07,.03,np.abs(lid+.0)))
part('eyeb',mesh=mv(I4,ball(.108,10,7)),paint=eyeb,inst=[(FI@tr(.172,-.275,.20),'puff'),(FI@tr(-.172,-.275,.20)@MIR,'puff')],w=1.2,ao=False)
def fin(): return prism([(0,-.05),(.09,-.13),(.17,-.10),(.20,.0),(.17,.10),(.09,.13),(0,.05)],-.014,.014)
def p_fin(q,N,Nw,ao,cv): return ramp(.30+.9*np.hypot(q[:,0],q[:,1])/.22*.6+.16*np.sin(np.arctan2(q[:,1],q[:,0]+.05)*14),'#a8302c','#f08a2a','#ffd060','#fff2b0')
FL=FI@frame_z((.30,-.02,-.02),(.25,-.9,.35),up=(-.3,.2,1))@rot('z',0)
part('fin',mesh=fin(),paint=p_fin,inst=[(FL,'finL'),(FI@MIR@np.linalg.inv(FI)@FL,'finR')],w=.7,ao=False,sharp=50)
part('tailfin',mesh=mv(tr(0,.40,.03)@rot('y',90)@rot('z',90),prism([(0,-.04),(.13,-.15),(.19,-.12),(.15,.0),(.19,.12),(.13,.15),(0,.04)],-.016,.016)),paint=lambda q,N,Nw,ao,cv:p_fin(np.stack([q[:,1]-.40,q[:,2],q[:,0]],1),N,Nw,ao,cv),inst=[(FI,'puff')],w=.7,ao=False,sharp=50)
# ---------------------------------------------------------------- arms hugging the fish
SHL=(.19,-.02,1.23);WL=tuple(xf(FI,np.array([[.235,.02,-.235]]))[0]);SHR=(-.19,-.02,1.23);WR=tuple(xf(FI,np.array([[-.15,.34,.07]]))[0]);LA=(.33,.33)
EL=reach(SHL,WL,*LA,(.8,.5,-.3));ER=reach(SHR,WR,*LA,(-1,.5,.35))
def arm(S,E,W,nm):
    S,E,W=[np.array(v,float) for v in(S,E,W)];cuff=E+(W-E)*.72
    f=lambda p:smin(limb(p,S,E,cuff,.10,.085,.105,.04),cone(p,E+(W-E)*.6,W,.045,.045),.02)
    def pa(q,N,Nw,ao,cv):
        c=skin(q,N,Nw,np.maximum(ao,.3),cv,COAT,base=.03,seed=10,mot=.14);d=(W-E)/np.linalg.norm(W-E);t=((q-E)@d)/np.linalg.norm(W-E);far=ln(q-S)>.22;c=mix(c,brass(q,N,Nw,ao,cv,base=.12,verd=1),ss(.09,.06,np.abs(t-.88))*far);return mix(c,skin(q,N,Nw,np.maximum(ao,.4),cv,SKN,seed=11),ss(.94,.98,t)*far)
    part('arm'+nm,f,bbx(S,E,W,m=.16),.018,140,None,pa,[(I4,segw([('arm1'+nm,S,E),('arm2'+nm,E,W)],5))],.8)
arm(SHL,EL,WL,'L');arm(SHR,ER,WR,'R')
def f_hand(p):
    d=ell(p,(.05,0,0),(.085,.075,.075))
    for k in(-1,0,1): d=smin(d,horn(p,[(.09,0,k*.05),(.17,.0,k*.065),(.20,-.05,k*.06)],.034,.026,4,.015),.025)
    return smin(d,cone(p,(.04,-.03,.05),(.11,-.08,.10),.034,.026),.025)
part('hand',f_hand,((-.07,-.16,-.14),(.28,.13,.17)),.012,150,None,lambda q,N,Nw,ao,cv:skin(q,N,Nw,np.maximum(ao,.4),cv,SKN,base=.05,seed=12),[(frame(WL,xf(FI,np.array([[.08,-.12,-.36]]))[0],up=(0,-1,0)),'handL'),(frame(WR,xf(FI,np.array([[.02,.40,.05]]))[0],up=(0,0,1)),'handR')],.75,ao=False)
part('barn',mesh=barnacle(),paint=p_barn,inst=[(HT@frame_z((-.15,.02,.17),(-.7,.1,.8),s=.07),'head'),(HT@frame_z((-.10,.12,.19),(-.4,.6,.8),s=.05),'head')],w=.16,ao=False)
# ================================================================ bones
b=C.bone;b('root',None,(0,0,0));b('hips','root',(0,.05,.74));b('tail','hips',(0,.30,.80));b('chest','hips',(0,.04,.92));b('head','chest',(0,-.06,1.32));b('beard','head',(0,-.27,1.38))
b('fish','chest',FC);b('puff','fish',FC);b('finL','fish',FL[:3,3]);b('finR','fish',mx(FL[:3,3]-FC*np.array((1,0,0)))+FC*np.array((1,0,0)))
for s,S,E,W in(('L',SHL,EL,WL),('R',SHR,ER,WR)): b('arm1'+s,'chest',S);b('arm2'+s,'arm1'+s,E);b('hand'+s,'arm2'+s,W)
for s,f in(('L',lambda v:v),('R',mx)): b('leg1'+s,'hips',f(HIP));b('leg2'+s,'leg1'+s,f(KN));b('foot'+s,'leg2'+s,f(AN))
C.ik={'L':('leg1L','leg2L','footL',(.25,-1,0)),'R':('leg1R','leg2R','footR',(-.25,-1,0)),'AL':('arm1L','arm2L','handL',(.8,.5,-.3)),'AR':('arm1R','arm2R','handR',(-1,.5,.35))};C.hold={'AL':'puff','AR':'puff'}
C.spr=[('tail',(0,.42,.40),2.0,.2,38),('beard',(0,-.32,1.10),2.6,.22,34)]
def pose(hip,chest,head,fish,pf,fin,foot,ft=(0,0,0)): return {'hips':dict(t=hip[:3],r=hip[3:]),'chest':chest,'head':head,'fish':dict(t=ft,r=fish),'puff':dict(s=pf),'finL':(0,fin,0),'finR':(0,-fin,0),'foot':foot}
def idle(f,n=66):
    u=f/n;w=w_*u;br=s_(2*w);gl=bump(u,.42,.62)
    return pose((.02*s_(w),0,-.02+.012*br,0,2*s_(w),0),(5+2*br,0,2*s_(w)),(4-2*br+10*gl,-3*s_(w),8*s_(w)-6*gl),(-2*br,3*s_(w),3*s_(w)),1+.045*s_(2*w-1)+.05*gl,16*s_(6*w),{'L':((0,0,0),0),'R':((0,0,0),0)})
def walk(f,n=32):
    u=f/n;w=w_*u;a=gait(u,.20,.14);b_=gait(u+.5,.20,.14);r=s_(w+.9)
    return pose((-.03*r,0,-.02+.03*c_(2*w+2.2),4,-4*r,7*c_(w)),(8,3*s_(w),-8*c_(w)),(-3+4*s_(2*w+.4),5*s_(w),2*c_(w)),(4*s_(2*w+.8),5*s_(w+.6),0),1+.05*s_(2*w),20*s_(4*w),{'L':((0,a[0],a[1]),a[2]),'R':((0,b_[0],b_[1]),b_[2])})
def run(f,n=18):
    u=f/n;w=w_*u;a=gait(u,.33,.26,.42,40);b_=gait(u+.5,.33,.26,.42,40);r=s_(w+1.)
    return pose((-.03*r,-.03,-.02+.06*c_(2*w+1.9),10,-5*r,10*c_(w)),(12,4*s_(w),-13*c_(w)),(-14+6*s_(2*w+.6),6*s_(w),3*c_(w)),(-8+7*s_(2*w+1.),8*s_(w+.6),3*s_(w)),1+.08*s_(2*w+.4),34*s_(4*w),{'L':((0,a[0],a[1]),a[2]),'R':((0,b_[0],b_[1]),b_[2])},(0,0,.03*s_(2*w+1.2)))
FIRE=30;N_=50
_p=pw((0,1.),(6,.94),(12,1.12),(18,1.20),(24,1.36),(28,1.46),(FIRE,1.50),(FIRE+1.5,.70),(34,.66),(38,.84),(42,1.10),(46,.97),(N_,1.))
_h=pw(  # hips xyz rxyz, chest rx rz, head rx, fish rx, fish y z
 (0,0,0,-.02,0,0,0,5,0,4,0,0,0),(8,0,.03,-.05,-2,0,-6,2,-4,6,-6,0,.02),(20,0,.06,-.06,-5,0,-8,-3,-6,8,-12,.0,.05),(FIRE-1,0,.09,-.08,-8,0,-8,-8,-6,14,-14,-.02,.08),(FIRE+2,0,.20,-.02,-14,0,4,-20,3,-18,10,-.10,.02),(36,0,.14,-.06,-6,0,2,-6,2,-6,12,-.03,-.04),(44,0,.02,-.03,1,0,0,7,0,6,2,0,0),(N_,0,0,-.02,0,0,0,5,0,4,0,0,0))
def attack(f):
    h=_h(f);p=float(_p(f)[0]);sh=ss(10,28,np.float64(f))*(f<FIRE)*1.;k=ss(FIRE,FIRE+3,np.float64(f))*(1-ss(36,44,np.float64(f)));y=s_(f*2.9)
    sc_=(p*(1-.0*k),p*(1+.35*k*(p<.95)),p)
    return pose(tuple(h[:6]),(h[6]+.8*sh*y,0,h[7]),(h[8],0,1.5*sh*y),(h[9]+1.5*sh*y,2.5*sh*s_(f*3.7),0),sc_,30*s_(f*1.6)*(.3+sh)+35*k,{'L':((0,-.10*ss(2,9,np.float64(f))*(1-ss(40,48,np.float64(f))),0),-14*k),'R':((0,.12*ss(4,12,np.float64(f))*(1-ss(40,48,np.float64(f))),0),0)},(0,h[10],h[11]))
C.clips={'idle':(idle,66,True),'walking':(walk,32,True),'running':(run,18,True),'attack':(attack,N_,False)}
