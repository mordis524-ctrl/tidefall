"""THE NIBBLER, small folk of Glimmerhollow: eats light, and can't bear it. A round plum bundle, two big lamps of eyes, two front teeth, long ears,
crumbs of crystal on its back.  python3 build.py nibbler 1024 512; python3 export.py nibbler 82"""
from rigx import *
import geode as g
C=Model('nibbler',1.15); part=C.part; C.sat=1.16; C.tone=(1.3,1.42,1.36)
FUR=('#0c041c','#26104a','#4a2278','#7c40a0','#bc76c6','#f4c8ee'); BEL=('#3a1a50','#8a4a86','#dc9ab8','#ffdcd0','#fff6ea'); EAR=('#4a0a3c','#b02c72','#ff7aa0','#ffd0c8')
C.mat('eye','#ffe24a',1.35)
BC=(0,0,.50)
def f_body(p):
    d=ell(p,(0,.02,.47),(.42,.40,.42)); d=smin(d,ell(p,(0,-.20,.60),(.31,.24,.25)),.14); d=smin(d,ell(p,(0,-.36,.50),(.17,.12,.12)),.08)
    d=d+.018*(noise(p*A(1,1,.4),.075,3)-.5)*2; e=np.abs(p[:,0]); q=np.stack([e,p[:,1],p[:,2]],1); return smax(d,-sphere(q,(.150,-.425,.70),.105),.03)
def p_body(q,N,Nw,ao,cv):
    c=skin(q,N,Nw,ao,cv,FUR,base=.0,seed=2,spots=.55,mot=.16,ms=.12); L,_=light(Nw,np.maximum(ao,.25),cv,q,3); b=ss(.34,.20,np.hypot(q[:,0]*.95,(q[:,2]-.34)*.9))*ss(.02,-.16,q[:,1]); c=mix(c,ramp(L+.12,*BEL),b)
    mz=ss(.17,.12,np.hypot(q[:,0]*.9,(q[:,2]-.49)*1.15))*ss(-.30,-.36,q[:,1]); c=mix(c,ramp(L+.18,*BEL),mz); st=np.abs(((np.arctan2(q[:,0],q[:,1])*3.2)%1)-.5); c=mix(c,ramp(L-.16,*FUR),ss(.12,.04,st)*ss(.45,.62,q[:,2])*ss(-.05,.12,q[:,1])*.8); return c
part('body',f_body,((-.55,-.62,.0),(.55,.55,1.02)),.022,620,None,p_body,[(I4,'body')],1.2)
part('nose',mesh=mv(tr(0,-.485,.545),ball(.052,8,5,(1.25,.8,.85))),paint=lambda q,N,Nw,ao,cv:ramp(.4+.4*Nw[:,2],*EAR),inst=[(I4,'body')],w=.7,ao=False)
part('eye',mesh=ball(.098,12,8,(1,.72,1.)),inst=[(tr(.150,-.392,.70),'eyeL'),(tr(-.150,-.392,.70),'eyeR')],mat='eye',ao=False)
def pupil(): return mv(rot('x',90),lathe([(.001,.0),(.030,.0),(.026,.010),(.001,.014)],8))
part('pupil',mesh=pupil(),paint=lambda q,N,Nw,ao,cv:ramp(q[:,0]*0+.02,'#12041e','#12041e'),inst=[(tr(.140,-.455,.705)@np.diag([.8,1,1.7,1]),'eyeL'),(tr(-.140,-.455,.705)@np.diag([.8,1,1.7,1]),'eyeR')],w=.4,ao=False)
part('teeth',mesh=join([mv(tr(x,-.455,.405)@rot('x',-8),lathe([(.030,-.075),(.036,-.02),(.034,.045),(.001,.05)],6)) for x in(.036,-.036)]),paint=lambda q,N,Nw,ao,cv:ramp(.75+.25*Nw[:,2],'#a87898','#ffe9c8','#fffdf4'),inst=[(I4,'jaw')],w=.7,ao=False,sharp=40)
def f_ear(p): return smax(horn(p,[(.16,.02,.82),(.26,.06,1.06),(.44,.16,1.16),(.60,.26,.98)],.085,.020,7,.03,1.1),-horn(p,[(.18,-.055,.86),(.27,-.02,1.05),(.42,.08,1.14)],.045,.012,5,.02),.02)
part('ear',f_ear,((.02,-.15,.70),(.72,.38,1.30)),.016,170,None,lambda q,N,Nw,ao,cv:mix(skin(q,N,Nw,np.maximum(ao,.4),cv,FUR,base=.05,seed=6),ramp(.55+.3*Nw[:,2],*EAR),ss(-.05,-.35,N[:,1])*ss(.80,.9,q[:,2])),[(I4,'earL'),(MIR,'earR')],.8,ao=False)
SH=(.30,-.18,.44); HA=(.24,-.46,.34)
part('arm',lambda p:smin(cone(p,SH,HA,.075,.050),sphere(p,HA,.062),.03),bbx(SH,HA,m=.12),.016,90,None,lambda q,N,Nw,ao,cv:mix(skin(q,N,Nw,np.maximum(ao,.4),cv,FUR,base=.03,seed=7),ramp(.55+.3*Nw[:,2],*BEL),ss(-.40,-.46,q[:,1])),[(I4,'armL'),(MIR,'armR')],.6,ao=False)
part('foot',lambda p:np.maximum(ell(p,(.19,-.14,.05),(.105,.20,.075)),-p[:,2]),((.05,-.40,-.02),(.33,.1,.16)),.016,90,None,lambda q,N,Nw,ao,cv:mix(skin(q,N,Nw,np.maximum(ao,.4),cv,FUR,base=.04,seed=8),ramp(.5+.3*Nw[:,2],*BEL),ss(-.24,-.32,q[:,1])),[(I4,'footL'),(MIR,'footR')],.6,ao=False)
part('tail',lambda p:sphere(p,(0,.44,.30),.105)+.015*(noise(p,.05)-.5)*2,((-.14,.30,.15),(.14,.60,.45)),.018,70,None,lambda q,N,Nw,ao,cv:ramp(.55+.35*Nw[:,2],*BEL),[(I4,'body')],.5,ao=False)
CR=[]; r=np.random.default_rng(5)
for i,(x,y,z) in enumerate(((.0,.16,.90),(.16,.24,.80),(-.17,.22,.80),(.05,.38,.62),(-.12,.37,.60),(.10,.06,.92))): n=np.array((x*1.4,y,z-.42)); L=(.26,.20,.22,.17,.15,.14)[i]; CR.append((frame_z((x,y,z),n+r.normal(size=3)*.12)@np.diag([L*.52,L*.52,L*1.25,1.]),'body'))
part('crumb',mesh=g.crys(),paint=g.p_cr(g.PK,2),inst=CR,w=.35,ao=False,sharp=25)
b=C.bone; b('root',None,(0,0,0)); b('body','root',(0,0,.30)); b('jaw','body',(0,-.30,.46))
for s,k in((1,'L'),(-1,'R')): b('eye'+k,'body',(s*.150,-.392,.70)); b('ear'+k,'body',(s*.16,.02,.84)); b('arm'+k,'body',(s*.30,-.18,.44)); b('foot'+k,'root',(s*.19,-.08,.05))
C.spr=[('earL',(.55,.22,1.02),2.6,.20,24),('earR',(-.55,.22,1.02),2.6,.20,24)]
def P(pos=(0,0,0),r=(0,0,0),jaw=0,aL=(0,0,0),aR=(0,0,0),fL=((0,0,0),0),fR=((0,0,0),0),ear=0,eye=1.,sq=1.):
    w=1/np.sqrt(max(sq,.2)); return {'body':dict(t=pos,r=r,s=(w,w,sq)),'jaw':dict(t=(0,0,-.05*jaw),r=(14*jaw,0,0)),'armL':aL,'armR':aR,'footL':dict(t=fL[0],r=(fL[1],0,0)),'footR':dict(t=fR[0],r=(fR[1],0,0)),'earL':(ear,0,0),'earR':(ear,0,0),'eyeL':dict(s=(1,1,eye)),'eyeR':dict(s=(1,1,eye))}
def idle(f,n=60):   # chews, politely. Blinks once
    u=f/n; w=w_*u; ch=max(0,s_(w*6))*(1-bump(u,.62,.80)); return P((0,0,.012*s_(2*w)),(2*s_(2*w),0,5*s_(w)),ch*.8,(-30+16*ch,0,-14),(-30+16*ch,0,14),ear=6*s_(w),eye=1-.92*float(bump(u,.68,.76)),sq=1+.02*s_(2*w))
def hop(f,n,h,st):
    u=f/n; a=np.sin(PI*u)**1.1; k=c_(w_*u); return P((0,0,h*a),(-10*np.sin(w_*u),0,0),.15,(-20-30*a,0,-20),(-20-30*a,0,20),((0,st*k,h*a*.9),24*np.sin(w_*u)),((0,st*c_(w_*u+.5),h*a*.9),24*np.sin(w_*u)),ear=-26*a+10,sq=1+.16*a-.16*float(bump(u,-.18,.16))-.12*float(bump(u,.84,1.18)))
def attack(f):
    t=np.float64(f); wd=float(ss(0,7,t)*(1-ss(8,11,t))); go=float(ss(8,11,t)*(1-ss(17,27,t))); return P((0,.12*wd-.34*go,-.05*wd+.16*float(bump(f,7,15))),(-20*wd+22*go,0,0),1.25*wd*1.+.0*go+.9*float(bump(f,6,11)),(-70*wd-46*go,0,-30*wd),(-70*wd-46*go,0,30*wd),ear=-34*go+16*wd,sq=1-.14*wd+.10*go)
def cower(f,n=20):   # paws over its eyes, shaking
    u=f/n; s=s_(w_*u*3); return P((.012*s,.05,-.09),(16,0,3*s),.1,(-104,0,26),(-104,0,-26),ear=46,eye=.22,sq=.86)
C.clips={'idle':(idle,60,True),'walking':(lambda f:hop(f,16,.14,.12),16,True),'running':(lambda f:hop(f,12,.26,.20),12,True),'attack':(attack,30,False),'cower':(cower,20,True)}
