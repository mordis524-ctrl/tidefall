# THE DROWNED CAPTAIN'S LANTERN. Big idea: the flame is a glowing jellyfish.
from bk import *
GO=('#43152f','#93452a','#d98a26','#f8c245','#ffeba0');JA=('#06223c','#0c4f66','#158c90','#47c9b8','#b4f0d4')
glow('jelly','#ffb63c',1.9,1.,.3)
def o_v(c,q,N,L,ao,cv): return mix(c,ramp(L+.1,*JA),ss(.58,.68,fbm(q,.9,5))*.75)
part('cap',mesh=lathe([(.001,9.05),(.30,9.0),(.36,8.7),(.55,8.45),(1.35,8.0),(1.75,7.45),(2.35,7.05),(2.55,6.75),(2.30,6.60),(.001,6.65)],14),paint=METAL(('#30083a','#7a1236','#c22a3c','#f06a54','#ffb890'),.04,2,lambda c,q,N,L,ao,cv:mix(c,ramp(L+.15,*GO),np.maximum(ss(7.15,7.0,q[:,2]),ss(8.35,8.5,q[:,2])))),w=1.,ao=False)
part('loop',mesh=moved(ring(.62,.17,14,6),tr(0,0,9.55)@rot('x',90)),paint=METAL(GO,.08,3),w=.7,ao=False)
part('base',mesh=lathe([(.001,.0),(.9,.05),(1.0,.45),(.8,.75),(1.7,1.15),(2.45,1.45),(2.55,1.85),(2.25,2.10),(.001,2.15)],14),paint=METAL(GO,.02,4,o_v),w=1.,ao=False)
part('posts',mesh=join([tube([pol(a,2.15,2.0),pol(a,2.55,3.2),pol(a,2.60,4.6),pol(a,2.45,5.8),pol(a,2.15,6.8)],.20,6) for a in np.arange(6)/6*2*PI+.52]+[ring(2.62,.16,24,5,4.4)]),paint=METAL(GO,.08,5),w=.6,ao=False)
part('bell',mesh=lathe([(1.35*np.sin(t)*(1+.05*(t>1.3)),4.7+1.25*np.cos(t)) for t in np.linspace(.001,1.75,8)]+[(.95,4.55),(.001,4.75)],16),mat='jelly',ao=False)
part('arms',mesh=join([tube([(np.sin(a)*r*(1+.25*np.sin(i*1.9+a*2)),np.cos(a)*r*(1+.25*np.sin(i*1.9+a*2)),4.5-i*.48) for i in range(5)],[.20,.22,.18,.13,.02],5) for a,r in[(k/7*2*PI,.75) for k in range(7)]+[(0,.12)]]),mat='jelly',ao=False)
CFG['fit']=(.1,(0,0,-.5));CFG['ground']=False;CFG['json']=dict(grip=.455,fxFrom=-.29,fxTo=.18)
