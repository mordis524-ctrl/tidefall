# THE FORGE TYRANT'S HAMMER. Big idea: a royal seal. Both faces are red-hot crowns, so every blow brands the floor.
from bk import *
IR=('#0e0818','#2a1c36','#54405a','#8c6e78','#d0b0a0');GO=('#43152f','#93452a','#d98a26','#f8c245','#ffeba0');RED=('#30083a','#7a1236','#c22a3c','#f06a54','#ffb890');CO=('#3a1030','#80352a','#c06a3a','#eaa262','#ffdcae')
glow('hot','#ff4a0a',1.7,1.,.25);glow('core','#ffc23a',1.9,1.,.4)
HZ=8.1
def f_head(p):
    q=p-A(0,0,HZ);x=np.abs(q[:,0]);d=box(q,(0,0,0),(1.65,1.02,1.12),.16);d=np.maximum(d,(np.abs(q[:,1])+np.abs(q[:,2]))*.7071-1.22);e=np.stack([x-1.95,q[:,1],q[:,2]],1);f=box(e,(0,0,0),(.52,1.28,1.36),.12);f=np.maximum(f,(np.abs(q[:,1])+np.abs(q[:,2]))*.7071-1.55);return np.minimum(smin(d,f,.12),box(q,(0,0,-1.35),(.55,.55,.35),.1))
def o_iron(c,q,N,L,ao,cv):
    z=q[:,2]-HZ;x=np.abs(q[:,0]);g=((np.abs(x-1.35)<.13)+(np.abs(x)<.16))>0;c=mix(c,ramp(L+.18,*GO),g*1.);c=mix(c,'#ffe2c0',ss(.25,.5,cv)*.4)
    side=np.abs(N[:,1])>.6;u=x-.75;d=np.maximum(np.abs(u),np.abs(z+.02))-.0;gem=np.abs(u)+np.abs(z);c=mix(c,ramp(L+.2,*GO),ss(.40,.37,gem)*side);c=mix(c,'#ff6a20',ss(.27,.24,gem)*side);h=ss(2.15,2.55,x);return add(c,'#ff5a1a',h*.55)
part('head',f_head,((-2.7,-1.5,6.2),(2.7,1.5,9.7)),.075,900,None,painter(IR,.0,2,.10,.8,over=o_iron),w=1.1)
def crownface(s):   # raised crown on the striking face, plane x = const
    o=[(-.72,-.50),(.72,-.50),(.86,.42),(.42,.02),(0,.66),(-.42,.02),(-.86,.42)];return moved(slab(o,.26,.05),tr(s*2.47,0,HZ)@rot('z',90*s)@rot('x',90))
part('brand',mesh=join([crownface(1),crownface(-1)]),mat='hot',ao=False)
part('stack',mesh=join([moved(lathe([(.55,0),(.46,.25),(.42,.75),(.60,.90),(.60,1.08),(.34,1.08),(.30,.80),(.001,.75)],12),tr(0,0,HZ+1.0))]),paint=METAL(CO,.0,4,lambda c,q,N,L,ao,cv:mix(c,'#3aa08a',ss(.60,.70,fbm(q,.5,3))*.7)),w=.8,ao=False)
def flame(o,h,r,b=0): o=np.array(o,float);return tube([o,o+np.array([b*.3,0,h*.30]),o+np.array([-b*.4,0,h*.62]),o+np.array([b,0,h])],[r*.7,r,r*.6,.01],6)
part('fl',mesh=join([flame((0,0,HZ+1.75),1.15,.40,.18),flame((.2,.1,HZ+1.75),.7,.24,.3),flame((-.2,-.1,HZ+1.75),.75,.24,-.28)]),mat='hot',ao=False)
part('shaft',mesh=lathe([(.001,.55),(.30,.60),(.31,2.2),(.29,4.2),(.33,6.3),(.42,6.9),(.001,7.0)],10),paint=lambda q,N,Nw,ao,cv:mix(ramp(.36+.28*N[:,2]-.12*N[:,1]+.16*N[:,0]+.25*(1-np.abs((((q[:,2]*2.2+np.arctan2(q[:,0],q[:,1])/(2*PI))%1)-.5)*2)**3),*RED),ramp(.40+.3*N[:,0]-.15*N[:,1],*IR),((q[:,2]>3.6)*1.)),w=.9,ao=False)
part('rings',mesh=join([lathe([(.30,z-.16),(.48,z-.08),(.48,z+.08),(.30,z+.16)],10) for z in(1.15,3.6,5.2,6.55)]+[lathe([(.001,.0),(.32,.05),(.50,.30),(.32,.58),(.001,.62)],8)]),paint=METAL(GO,.06,5),w=.7,sharp=40,ao=False)
CFG['fit']=(.1,(0,0,-.5));CFG['ground']=False;CFG['json']=dict(grip=-.5+.235,fxFrom=.18,fxTo=.5,hold='haft')
