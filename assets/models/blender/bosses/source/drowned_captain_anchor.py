# THE DROWNED CAPTAIN'S ANCHOR. Big idea: an anchor swung like a great axe, a sea-green pearl caught where the arms meet.
from bk import *
FE=('#07142e','#12395a','#22707c','#52a49c','#b4dcc6');GO=('#43152f','#93452a','#d98a26','#f8c245','#ffeba0');WOOD=('#260b22','#5a2430','#96502f','#cf8c48','#f5cc86');RED=('#30083a','#7a1236','#c22a3c','#f06a54','#ffb890')
glow('pearl','#3af0b8',1.2,1.,.3)
def mir(p): return np.stack([np.abs(p[:,0]),p[:,1],p[:,2]],1)
AR=[(0,0,8.95),(1.5,0,9.25),(2.75,0,8.35),(3.0,0,6.75)]
def f_iron(p):
    q=mir(p);sh=box(p,(0,0,5.0),(.40-.0,.30,3.9),.10)+.018*(p[:,2]-5)*-1;d=smin(sh,sphere(p*A(1,1.35,1),(0,0,8.75),.95),.35);d=smin(d,horn(q,AR,.52,.27,18,.10),.25)
    return d
def f_fluke(p):   # shovel blades, cut with flat faces
    q=mir(p)-A(3.0,0,6.95);a=np.radians(14);u=q[:,0]*np.cos(a)-q[:,2]*np.sin(a);v=q[:,0]*np.sin(a)+q[:,2]*np.cos(a);w=np.maximum(np.abs(q[:,1])*.86+v*.50-.55,-v-1.25);return smax(np.maximum(w,np.abs(u)*1.7+.26*np.abs(q[:,1])-.36),v-.95,.1)
def p_iron(q,N,Nw,ao,cv):
    L=.34+.26*N[:,2]-.08*N[:,1]+.10*N[:,0]+.60*np.clip(cv,0,.6)+.4*np.clip(cv,-.6,0)+(fbm(q,.7,3)-.5)*.32;c=ramp(L,*FE);g=ss(.60,.70,fbm(q,.55,8));c=mix(c,ramp(L+.15,'#0d4a4a','#1f9a80','#8ae8b0'),g*.55)
    b=ss(.62,.52,np.abs(q[:,2]-7.35)*2.2)*(np.abs(q[:,0])<.8);c=mix(c,ramp(L+.22,*GO),b);return mix(c,'#ffe9b8',ss(.30,.55,cv)*.45)
part('iron',f_iron,((-4,-1.1,.9),(4,1.1,10.1)),.085,1050,None,p_iron,w=1.1)
part('fluke',f_fluke,((1.4,-2.0,5.0),(4.6,2.0,8.3)),.07,260,None,p_iron,[(I,None),(np.diag([-1.,1,1,1]),None)],1.1)
part('ring',mesh=moved(ring(.62,.17,16,6),tr(0,0,.72)@rot('x',90)),paint=METAL(GO,.04,4),w=.8,ao=False)
part('stock',mesh=join([tube([(x,0,1.55+.05*abs(x)) for x in(-1.75,-1.1,-.4,.4,1.1,1.75)],[.17,.25,.30,.30,.25,.17],7)]),paint=lambda q,N,Nw,ao,cv:ramp(.32+.26*N[:,2]-.08*N[:,1]+.5*(noise(q*A(.3,1.4,1.4),.25)-.5),*WOOD),w=.8,ao=False)
part('caps',mesh=join([moved(lathe([(.001,-.05),(.26,0),(.30,.12),(.24,.26),(.001,.34)],9),tr(s*1.70,0,1.635)@rot('y',90*s)) for s in(1,-1)]+[ring(.40,.12,12,5,1.18),ring(.42,.12,12,5,2.02)]),paint=METAL(GO,.06,5),w=.7,ao=False)
part('wrap',mesh=tube([pol(a,.40+.03*np.sin(z*9),z) for a,z in zip(np.linspace(0,14*PI,90),np.linspace(2.2,4.6,90))],.17,5),paint=lambda q,N,Nw,ao,cv:ramp(.36+.30*N[:,2]-.12*N[:,1]+.2*(noise(q,.3)-.5),*RED),w=.5,ao=False)
part('pearl',mesh=join([moved(lathe([(.80*np.sin(t),-.80*np.cos(t)) for t in np.linspace(.001,PI-.001,9)],14),tr(0,0,8.85)@sc3(1,1.32,1))]),mat='pearl',ao=False)
part('claws',mesh=join([tube([np.array([0,s*.45,8.85])+np.array([np.sin(a)*r,s*y,np.cos(a)*r]) for r,y in((1.08,-.05),(.98,.32),(.58,.56))],[.17,.14,.03],5) for s in(1,-1) for a in(.5,1.55,2.6,3.65,4.7,5.75)]),paint=METAL(GO,.08,6),w=.7,ao=False)
CFG['fit']=(.1,(0,0,-.5));CFG['ground']=False;CFG['json']=dict(grip=-.5+.32,fxFrom=.12,fxTo=.5,hold='haft')
