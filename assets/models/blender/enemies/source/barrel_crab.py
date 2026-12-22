from rigx import *
C=Model('barrel_crab',2.0);part=C.part
C.mat('gold','#ffb52e',1.3)
CR=('#2c062c','#6c0f34','#a81c36','#dc3c36','#ff8248','#ffd294');CREAM=('#6e2c4a','#c87c74','#f2bc94','#ffe6c0');WOOD=('#2c1230','#6a3238','#a8623a','#dc9c54','#ffd892');IRON=('#141640','#33467c','#6c98b8','#d0ecdc')
TIPC=('#6a2448','#d08468','#ffd49c','#fff2d0')
# ---------------------------------------------------------------- body
def f_body(p):
    x=np.abs(p[:,0]);q=np.stack([x,p[:,1],p[:,2]],1);d=ell(p,(0,-.02,.50),(.60,.53,.27));d=smin(d,ell(p,(0,-.36,.56),(.40,.24,.22)),.12);d=smin(d,ell(q,(.24,-.46,.70),(.13,.12,.10)),.09)
    for y in(-.30,-.10,.12): d=smin(d,cone(q,(.52,y,.52),(.72,y-.04,.62),.065,.016),.05)
    return smax(d,-ell(p,(0,-.62,.46),(.17,.11,.075)),.05)
def belly(q):   # painted plates, a heart, seen when he is on his back
    x,y=q[:,0],q[:,1];return x,y
def p_body(q,N,Nw,ao,cv):
    c=skin(q,N,Nw,ao,cv,CR,base=.0,seed=2,spots=.9);z=q[:,2]+.03*(noise(q,.1)-.5);un=ss(.44,.38,z);x,y=q[:,0],q[:,1]
    L=.52+.25*np.exp(-(x/.30)**2)+.10*(fbm(q,.12)-.5);pl=np.abs(((y+.55+.10*x*x)/.155)%1-.5)*2;L=L-.30*ss(.82,.97,pl)+.10*ss(.5,.1,pl);L=L-.22*ss(.30,.42,np.abs(x));b=ramp(L,*CREAM);b=mix(b,'#ff8a78',ss(.10,.0,np.abs(np.hypot(np.abs(x)-.34,y+.25)-.02))*.55)
    # a heart tattoo with an arrow of brass across it
    hx=np.abs(x)/.30;hy=(y+.17)/.30+.0      # a proper heart, its point toward his mouth
    d1=np.hypot(hx-.25,hy-.75)-.3535;d2=np.sqrt(np.minimum(hx**2+(hy-1)**2,(hx-.5*np.maximum(hx+hy,0))**2+(hy-.5*np.maximum(hx+hy,0))**2))*np.sign(hx-hy);h=np.where(hx+hy>1,d1,d2)
    b=mix(b,'#5a1238',ss(.10,.06,h));b=mix(b,ramp(.40+.35*hy-.15*hx,'#8a0f38','#e02c4c','#ff7a7c'),ss(.015,-.02,h));b=mix(b,'#ffe0cc',ss(.085,.06,np.hypot((x/.30+.24)*1.5,(hy-.80)))*.9)
    c=mix(c,b,un);m=ss(1.05,.8,ln((q-A(0,-.60,.46))/A(.19,.15,.095)));return mix(c,'#3a0a2c',m*.9)
part('body',f_body,((-.82,-.75,.12),(.82,.62,.92)),.026,620,None,p_body,[(I4,'body')],1.25)
def f_jaw(p): return horn(p,[(.05,-.60,.52),(.16,-.70,.48),(.12,-.72,.36),(.03,-.70,.33)],.055,.022,5,.03)
part('jaw',f_jaw,((-.06,-.82,.24),(.28,-.50,.62)),.014,80,None,lambda q,N,Nw,ao,cv:skin(q,N,Nw,np.maximum(ao,.5),cv,CR,base=.16,seed=3),[(I4,'jawL'),(MIR,'jawR')],.8,ao=False)
# ---------------------------------------------------------------- eyes on stalks, one with a patch
ER=.150;EL_=np.array((.21,-.56,1.02))
def f_stk(p): return smin(horn(p,[(.21,-.46,.72),(.22,-.50,.84),EL_-(0,0,.07)],.07,.055,5,.03),sphere(p,EL_-(0,-.02,.08),.085),.05)
part('stalk',f_stk,((.06,-.72,.60),(.38,-.34,1.12)),.016,110,None,lambda q,N,Nw,ao,cv:mix(skin(q,N,Nw,np.maximum(ao,.4),cv,CR,base=.06,seed=4),'#ffd9a0',ss(.3,.6,np.sin(q[:,2]*46))*.45),[(I4,'eyeL'),(MIR,'eyeR')],.7,ao=False)
def p_eye(q,N,Nw,ao,cv):
    v=q/ln(q)[:,None];g=A(-.14,-1,.42);g/=np.linalg.norm(g);a=np.degrees(np.arccos(np.clip(v@g,-1,1)));c=ramp(.5+.5*v[:,2],'#c98a86','#f3d9bd','#fffbe9');c=mix(c,ramp(.5-.5*v[:,2]+.1*np.sin(np.arctan2(v[:,0],v[:,2])*15),'#7a3a08','#f0a020','#ffe070'),ss(47,44,a));c=mix(c,'#1a0a28',np.maximum(ss(28,25,a),ss(49,47,a)*ss(43,45,a)*.9));h=A(.20,-1,.80);h/=np.linalg.norm(h);c=mix(c,'#ffffff',ss(13,11,np.degrees(np.arccos(np.clip(v@h,-1,1)))))
    lid=v[:,2]-(.60-.55*v[:,0]);return mix(c,ramp(.55+.35*v[:,2],*CR),ss(-.02,.02,lid)) if 1 else c
part('eye',mesh=ball(ER,12,8),paint=p_eye,inst=[(tr3(EL_),'eyeL')],w=1.3,ao=False)
def p_patch(q,N,Nw,ao,cv):
    v=q/ln(q)[:,None];g=A(.05,-1,.30);g/=np.linalg.norm(g);a=np.degrees(np.arccos(np.clip(v@g,-1,1)));c=ramp(.52+.35*v[:,2],*CR)
    pn=A(.35,.0,1.);st=np.abs(v@(pn/np.linalg.norm(pn))-.16);c=mix(c,'#241038',ss(.10,.07,st));pc=ramp(.35+.4*v[:,2]+.1*(noise(q,.05)-.5),'#160a28','#3a2050','#6c4478');c=mix(c,pc,ss(58,55,a));c=mix(c,'#e8c89a',ss(.06,.03,np.abs((a-49)/20))*ss(.3,.5,np.abs((np.arctan2(v[:,0],v[:,2])*3.4)%1-.5)*2));vx=v[:,0]-g[0];vz=v[:,2]-g[2];return mix(c,'#fff0cc',np.maximum(ss(.13,.09,np.abs(vx-vz)),ss(.13,.09,np.abs(vx+vz)))*ss(29,26,a)*(v[:,1]<0))
part('patch',mesh=ball(ER,12,8),paint=p_patch,inst=[(tr3(mx(EL_)),'eyeR')],w=1.2,ao=False)
# ---------------------------------------------------------------- legs
HIP={1:(.44,-.26,.42),2:(.48,.0,.42),3:(.42,.26,.42)};TIP={1:(1.02,-.52,0),2:(1.16,.04,0),3:(1.0,.58,0)};LL=(.50,.62)
KNE={k:reach(HIP[k],TIP[k],*LL,(0,0,1)) for k in HIP}
def leg(k):
    H,K,T_=[np.array(v,float) for v in(HIP[k],KNE[k],TIP[k])];md=K+(T_-K)*.5+np.array((.05,0,.03))
    f=lambda p:smin(smin(cone(p,H,K,.085,.085),horn(p,[K,md,T_],.080,.014,5,.03,.9),.05),cone(p,K-(0,0,.02),K+(.02,0,.10),.05,.014),.04)
    def pa(q,N,Nw,ao,cv):
        c=skin(q,N,Nw,np.maximum(ao,.35),cv,CR,base=.02,seed=5+k,spots=1.);t=((q-K)@((T_-K)/np.linalg.norm(T_-K)))/LL[1];L,_=light(Nw,np.maximum(ao,.4),cv,q,6);far=q[:,0]>K[0]-.02;c=mix(c,ramp(L+.1,*TIPC),ss(.38,.48,t+.06*(noise(q,.06)-.5))*far);return mix(c,'#4a1a44',ss(.80,.90,t)*far*.8)
    part(f'leg{k}',f,bbx(H,K,T_,m=.13),.02,104,None,pa,[(I4,segw([(f'legA{k}L',H,K),(f'legB{k}L',K,T_)],6)),(MIR,segw([(f'legA{k}R',mx(H),mx(K)),(f'legB{k}R',mx(K),mx(T_))],6))],.62)
[leg(k) for k in HIP]
# ---------------------------------------------------------------- claws (claw space: +x out along the claw, opens in x-z)
def f_palm(p):
    d=ell(p,(.36,0,-.01),(.40,.225,.33));d=smin(d,sphere(p,(.03,0,0),.115),.10);d=smin(d,horn(p,[(.50,0,-.16),(.78,0,-.28),(1.02,0,-.22),(1.10,0,.03)],.19,.028,7,.06,.9),.08)
    for x,z,r_ in((.78,-.055,.045),(.90,-.06,.045)): d=smin(d,sphere(p,(x,0,z),r_),.025)
    for x,z in((.20,.30),(.40,.34)): d=smin(d,cone(p,(x,0,z-.05),(x-.03,0,z+.06),.055,.016),.04)
    return smax(d,-sphere(p,(.60,0,.22),.12),.05)
def tipmix(c,L,t): return mix(c,ramp(L+.1,*TIPC),t)
def p_palm(q,N,Nw,ao,cv): c=skin(q,N,Nw,ao,cv,CR,base=.0,seed=11,spots=1.1);L,_=light(Nw,ao,cv,q,12);return tipmix(c,L,ss(.74,.86,q[:,0]+.05*(noise(q,.07)-.5)))
def f_fing(p): return smin(horn(p,[(0,0,0),(.20,0,.22),(.46,0,.20),(.54,0,-.09)],.145,.024,7,.05,.9),sphere(p,(.33,.0,.03),.045),.03)
def p_fing(q,N,Nw,ao,cv): c=skin(q,N,Nw,ao,cv,CR,base=.02,seed=13,spots=1.);L,_=light(Nw,ao,cv,q,14);return tipmix(c,L,ss(.22,.34,q[:,0]+.05*(noise(q,.07)-.5)))
SR=(-.42,-.40,.56);WR=(-.80,-.62,.58);AR_=(.36,.36);ERb=reach(SR,WR,*AR_,(-.6,.6,.5))
SL=(.42,-.40,.56);WL=(.66,-.66,.50);ELb=reach(SL,WL,.30,.30,(.7,.6,.4))
CRR=frame(WR,(-.56,-1.7,.58))@rot('x',-34)@sc(.74);CLL=frame(WL,(.54,-1.4,.60))@rot('x',40)@sc(.34)
FG=tr(.56,0,.18)@rot('y',-10)
part('palm',f_palm,((-.14,-.28,-.46),(1.22,.28,.48)),.022,430,None,p_palm,[(CRR,'clawR')],1.2)
part('palmL',f_palm,((-.14,-.28,-.46),(1.22,.28,.48)),.03,190,None,p_palm,[(CLL@np.diag([1.,-1,1,1]),'clawL')],.8,ao=False)
part('fing',f_fing,((-.2,-.2,-.2),(.68,.2,.42)),.018,190,None,p_fing,[(CRR@FG,'fingR')],1.1)
def arm(S,E,W,nm,r):
    S,E,W=[np.array(v,float) for v in(S,E,W)];part('arm'+nm,lambda p:limb(p,S,E,W,r,r*1.02,r*.85),bbx(S,E,W,m=.17),.02,96,None,lambda q,N,Nw,ao,cv:skin(q,N,Nw,np.maximum(ao,.3),cv,CR,base=.02,seed=15,spots=1.),[(I4,segw([('arm1'+nm,S,E),('arm2'+nm,E,W)],5))],.7)
arm(SR,ERb,WR,'R',.115);arm(SL,ELb,WL,'L',.085)
# ---------------------------------------------------------------- the barrel lid, used as a shield
SHM=frame_z((.50,-.98,.52),(.10,-1,.50));SHR_=.42
def p_lid(q,N,Nw,ao,cv,M=SHM):
    p=xf(np.linalg.inv(M),q);x,y=p[:,0],p[:,1];rh=np.hypot(x,y);k=np.floor(x/.135+.5);r=np.random.default_rng(6).random(20)[(k+10).astype(int)%20];L=.50+.12*Nw[:,2]+(r-.5)*.30+.18*(fbm(np.stack([x*5,y,x*0+k],1).astype(F),.16)-.5);c=ramp(L,*WOOD);c=mix(c,'#2c1230',ss(.10,.03,np.abs((x/.135+.5)%1-.0)*1.)+ss(.90,.97,(x/.135+.5)%1));L2,_=light(Nw,ao*0+1,cv,q,17)
    c=mix(c,ramp(L2+.05,*IRON),np.maximum(ss(.335,.345,rh),ss(.055,.047,np.abs(y))*(rh<.36)));th=np.arctan2(y,x);u=(th/(2*PI)*10)%1;d=np.hypot((u-.5)*2*PI/10*rh,rh-.372);c=mix(c,'#fff0b0',ss(.026,.02,d));return c
def lidmesh():
    m=lathe([(.001,-.035),(.40,-.035),(SHR_,-.02),(SHR_,.035),(.39,.05),(.35,.032),(.001,.045)],14);b=mv(tr(0,0,.03),lathe([(.12,0),(.115,.03),(.075,.075),(.001,.095)],8));return join([m,b])
def p_lid2(q,N,Nw,ao,cv): c=p_lid(q,N,Nw,ao,cv);p=xf(np.linalg.inv(SHM),q);return mix(c,brass(q,N,Nw,ao,cv,base=.14,verd=.7),ss(.125,.118,np.hypot(p[:,0],p[:,1]))*(p[:,2]>.0))
part('lid',mesh=mv(SHM,lidmesh()),paint=p_lid2,inst=[(I4,'clawL')],w=1.0,sharp=50,ao=False)
# ---------------------------------------------------------------- the barrel (local z up)
BM=tr(0,.13,.70)@rot('x',-7)@rot('y',5);BH=.92
BR=lambda z:.40+.115*np.sin(PI*np.clip(z/BH,0,1))
def barrel():
    rows=[(.001,.0)];h=.018
    for z in(0,.07,.085,.18,.195,.33,.60,.73,.745,.84,.855,BH):
        hoop=(z<=.07) or (.085<=z<=.18 and 0) or (.745<=z<=.84);rows.append((float(BR(z)),z))
    out=[(.001,.0)];
    def add(z,o=0): out.append((float(BR(z))+o,z))
    add(0,.02);add(.09,.022);add(.092,0);add(.235,0);add(.237,.024);add(.315,.024);add(.317,0);add(.46,0);add(.605,0);add(.607,.024);add(.685,.024);add(.687,0);add(.83,0);add(.832,.022);add(BH,.02);out.append((BR(BH)-.055,BH));out.append((BR(BH)-.06,BH-.12));out.append((.001,BH-.12));return lathe(out,14)
def p_barrel(q,N,Nw,ao,cv):
    z=q[:,2];th=np.arctan2(q[:,0],-q[:,1]);rh=np.hypot(q[:,0],q[:,1]);n=14;u=th/(2*PI)*n;k=np.floor(u);r=np.random.default_rng(8).random(40)[(k+20).astype(int)];L,_=light(Nw,np.maximum(ao,.2),cv,q,18,up=.2);s=u-k;gr=fbm(np.stack([th*9,z*1.2,k],1).astype(F),.5)
    c=ramp(L+.02+(r-.5)*.24+(gr-.5)*.25,*WOOD);c=mix(c,'#2c1230',np.maximum(ss(.09,.03,s),ss(.91,.97,s))*.9);c=mix(c,'#ffe0a0',ss(.16,.11,s)*ss(.08,.11,s)*.4)
    hoop=np.zeros(len(q),bool)
    for a,b in((-.01,.0915),(.2365,.316),(.6065,.686),(.8315,BH+.01)): hoop|=(z>a)&(z<b)
    out=rh>BR(z)-.02;ic=ramp(L+.06+(fbm(q,.1,3)-.5)*.2,*IRON);ic=mix(ic,ramp(L+.05,'#4a1c2a','#a04c30','#e09048'),ss(.58,.66,fbm(q,.12,9))*.85);c=mix(c,ic,(hoop&out)*1.);d=np.hypot((s-.5)*2*PI/n*rh*1.,np.minimum(np.abs(z-.276),np.abs(z-.646)));c=mix(c,'#ffe9b0',ss(.022,.016,d)*(k%2==0)*out)
    # a big red X, like on a treasure map
    x=th*.5;y=z-.46;X=np.minimum(np.abs(x-y*1.),np.abs(x+y*1.));m=ss(.044,.036,X+.012*(noise(q,.04)-.5))*ss(.145,.135,np.maximum(np.abs(x),np.abs(y)));c=mix(c,'#d8203c',m*(1-hoop)*out);c=mix(c,'#fff0d0',ss(.056,.046,X)*(1-ss(.044,.038,X))*ss(.155,.145,np.maximum(np.abs(x),np.abs(y)))*(1-hoop)*out*.55)
    return mix(c,'#5a2838',(rh<BR(BH)-.02)*(z<BH-.01)*1.)
part('barrel',mesh=barrel(),paint=p_barrel,inst=[(BM,'shell')],w=1.05,sharp=45)
part('glow',mesh=mv(BM@tr(0,0,BH-.05),disc(.35,.0,12,.10)),inst=[(I4,'shell')],mat='gold',ao=False)
def heap():
    r=np.random.default_rng(5);m=[]
    for i in range(22):
        a=i*2.4;R=.34*np.sqrt((i+.5)/22);z=BH-.03+.15*(1-(R/.36)**2);n=(np.sin(a)*R*2.2+r.normal()*.35,-np.cos(a)*R*2.2+r.normal()*.35,1.);m.append(mv(frame_z((np.sin(a)*R,-np.cos(a)*R,z),n),lathe([(.090,-.016),(.090,.014),(.001,.018)],7)))
    return join(m)
GOLD=('#4a1530','#9a4822','#e0902a','#ffcc50','#fff0b0')
def p_coin(q,N,Nw,ao,cv): L=.46+.34*N[:,2]-.12*N[:,0]+.30*(noise(q,.09,3)-.5);return ramp(L,*GOLD)
part('coins',mesh=heap(),paint=p_coin,inst=[(BM,'shell')],w=.55,sharp=50,ao=False)
# a goblet and a red gem poking out
part('cup',mesh=mv(tr(-.13,-.10,BH+.10)@rot('y',-24)@rot('x',14),lathe([(.001,-.02),(.075,-.02),(.03,.02),(.028,.08),(.095,.13),(.11,.23),(.09,.235),(.07,.14),(.001,.13)],8)),paint=p_coin,inst=[(BM,'shell')],w=.7,ao=False)
part('gem',mesh=mv(tr(.15,-.13,BH+.12)@rot('y',20)@rot('x',18),lathe([(.001,-.09),(.095,.02),(.06,.07),(.001,.07)],6)),paint=lambda q,N,Nw,ao,cv:ramp(.45+.45*N[:,2]-.3*N[:,0],'#0a2a6a','#1478c8','#40d8f0','#d8fff8'),inst=[(BM,'shell')],w=.8,sharp=20,ao=False)
part('barn',mesh=barnacle(),paint=p_barn,inst=[(BM@frame_z((np.sin(a)*BR(z),-np.cos(a)*BR(z),z),(np.sin(a),-np.cos(a),.1),s=s),'shell') for a,z,s in((1.25,.42,.085),(1.45,.53,.06),(-2.2,.44,.08))],w=.16,ao=False)
# ================================================================ bones
b=C.bone;b('root',None,(0,0,0));b('body','root',(0,0,.48));b('shell','body',(0,.10,.70))
for s,f in(('L',lambda v:tuple(v)),('R',mx)): b('jaw'+s,'body',f((.05,-.58,.52)));b('eye'+s,'body',f((.21,-.46,.74)))
b('arm1R','body',SR);b('arm2R','arm1R',ERb);b('clawR','arm2R',WR);b('fingR','clawR',(CRR@FG)[:3,3]);b('arm1L','body',SL);b('arm2L','arm1L',ELb);b('clawL','arm2L',WL)
C.tips={};C.ik={}
for k in HIP:
    for s,f in(('L',lambda v:tuple(v)),('R',mx)): b(f'legA{k}{s}','body',f(HIP[k]));b(f'legB{k}{s}',f'legA{k}{s}',f(KNE[k]));C.tips[f'tip{k}{s}']=f(TIP[k]);C.ik[f'{k}{s}']=(f'legA{k}{s}',f'legB{k}{s}',f'tip{k}{s}',(0,0,1))
C.ik['AR']=('arm1R','arm2R','clawR',(-.6,.6,.5));C.ik['AL']=('arm1L','arm2L','clawL',(.7,.6,.4))
C.spr=[('shell',(0,.02,1.65),2.6,.20,12)]
KEYS=[(k,s) for k in HIP for s in 'LR']
def pose(pos,rot_,legs,aR,cR,op,aL,cL,eye,jaw=0,shell=(0,0,0)):
    ft={**legs,'AR':(aR,cR),'AL':(aL,cL)};e=eye
    return {'body':dict(t=pos,r=rot_),'foot':ft,'fingR':_fing(op),'eyeL':(e[0],0,e[1]),'eyeR':(e[0]+e[2],0,e[1]),'jawL':(0,jaw,0),'jawR':(0,-jaw,0),'shell':shell}
_ax=CRR[:3,1]/np.linalg.norm(CRR[:3,1])
def _fing(op):   # opening angle about the claw's own hinge, as x y z turns
    R=raa(_ax,-np.radians(op))[:3,:3];ry=np.arcsin(-R[2,0]);return (np.degrees(np.arctan2(R[2,1],R[2,2])),np.degrees(ry),np.degrees(np.arctan2(R[1,0],R[0,0])))
Z={f'{k}{s}':((0,0,0),0) for k,s in KEYS}
def idle(f,n=72):
    u=f/n;w=w_*u;sn=bump(u,.30,.38)+bump(u,.40,.48);lk=ss(.52,.60,u)*(1-ss(.80,.88,u))
    return pose((.015*s_(w),0,-.02+.018*s_(2*w)),(1.2*s_(2*w+.6),1.4*s_(w),0),Z,(.02*s_(w),0,.03*s_(2*w-.6)),(4*s_(2*w-.8),0,4*s_(w)),8+22*sn,(0,0,.025*s_(2*w+.7)),(3*s_(2*w),0,3*s_(w+1)),(5*s_(2*w)+6*lk,18*lk-7*s_(w)*(1-lk),0),5*s_(5*w))
def legs(u,st,h,stance,wob=1.):
    o={}
    for k,s in KEYS:
        ph=0 if (k,s) in((1,'L'),(2,'R'),(3,'L')) else .5;y,z,_=gait(u+ph,st,h,stance);o[f'{k}{s}']=((0,y,z),0)
    return o
def walk(f,n=26):
    u=f/n;w=w_*u;return pose((.035*s_(w),-.02,.0+.028*c_(2*w-1.2)),(2+2*s_(2*w),3.5*s_(w),3*c_(w)),legs(u,.20,.20,.55),(.02*s_(w),.04*s_(w),.05*c_(2*w-2)),(6*s_(2*w-1),0,3*s_(w)),12+8*s_(2*w),(0,-.03*s_(w),.04*c_(2*w-2)),(4*s_(2*w),0,0),(6*s_(2*w-.8),5*s_(w),0),6*s_(4*w))
def run(f,n=15):
    u=f/n;w=w_*u;return pose((.05*s_(w),-.05,.04+.05*c_(2*w-1.2)),(-6+4*s_(2*w),6*s_(w),5*c_(w)),legs(u,.28,.28,.45),(-.04+.04*s_(w),.02,.22+.08*c_(2*w-2)),(-26+10*s_(2*w-1),0,-6+6*s_(w)),26+16*s_(2*w),(0,-.05*s_(w),.10+.06*c_(2*w-2)),(-8+8*s_(2*w),0,0),(-6+10*s_(2*w-.8),6*s_(w),0),10*s_(4*w))
_B=pw((0,0,0,-.02,0,0,0),(5,.02,.06,-.10,3,2,-5),(8,.03,.11,.05,-14,-3,-8),(9.5,.0,.0,.08,-6,0,0),(11,-.03,-.24,-.12,13,3,9),(14,-.03,-.23,-.10,11,3,9),(20,0,-.06,.02,-2,0,2),(28,0,0,-.02,0,0,0),(32,0,0,-.02,0,0,0))
_R=pw((0,0,0,0,0,0,0,8),(5,-.02,.12,.18,-40,0,-8,30),(8,.05,.26,.62,-95,0,0,44),(9.5,.16,-.10,.60,-60,0,8,40),(11,.24,-.40,-.12,16,0,16,0),(14,.24,-.39,-.08,12,0,16,2),(20,.10,-.12,.06,0,0,6,20),(28,0,0,0,0,0,0,8),(32,0,0,0,0,0,0,8))
_L=pw((0,0,0,0,0,0,0),(6,.05,.10,.10,-10,0,10),(9,.08,.14,.16,-14,0,18),(11,.12,.12,.02,0,0,24),(20,.03,.02,.02,0,0,6),(28,0,0,0,0,0,0),(32,0,0,0,0,0,0))
_E=pw((0,0,0),(8,-16,0),(11,20,4),(16,14,4),(24,-4,0),(32,0,0))
def attack(f):
    B_=_B(f);r=_R(f);l=_L(f);e=_E(f);lg=dict(Z);h=float(bump(f,4,11))
    for s in 'LR': lg['1'+s]=((0,-.16*float(ss(7,11,np.float64(f))*(1-ss(18,26,np.float64(f)))),.16*h),0)
    return pose(tuple(B_[:3]),tuple(B_[3:]),lg,tuple(r[:3]),tuple(r[3:6]),r[6],tuple(l[:3]),tuple(l[3:]),(e[0],e[1],0),14*float(bump(f,6,16)))
def flipped(f,n=24):   # on his back: legs pedal in the air, claws flap, eyes roll. The game turns the body over.
    u=f/n;w=w_*u;lg={}
    for i,(k,s) in enumerate(KEYS): a=w*2+i*1.9;lg[f'{k}{s}']=(((-1 if s=='L' else 1)*(.20+.12*s_(a)),.16*c_(a),.30+.16*s_(a+.8)),0)
    return pose((.02*s_(2*w),0,.0),(4*s_(2*w),7*s_(w),5*c_(w)),lg,(-.02,.10*s_(2*w),.12*c_(2*w)),(18*s_(2*w),0,16*s_(w)),26+22*s_(4*w),(.04,.08*c_(2*w),.10*s_(2*w)),(14*c_(2*w),0,-14*s_(w)),(14*s_(2*w),22*c_(2*w),0),16*s_(4*w))
C.clips={'idle':(idle,72,True),'walking':(walk,26,True),'running':(run,15,True),'attack':(attack,32,False),'flipped':(flipped,24,True)}
