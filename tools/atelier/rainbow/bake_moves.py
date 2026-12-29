import sys,numpy as np,time
from pose import *
from moves import MOVES
for n in sys.argv[1]:
    rig=Rig(n);out={}
    for k,fn in MOVES[n].items():
        if len(sys.argv)>2 and k not in sys.argv[2].split(','): continue
        T,loop,f,wind=fn();rig.spinloop=k=='spin';rig.stretch=0;fr=rig.frames(f,None,None) if False else rig.frames(f,T,loop,wind)
        A=np.array([[np.c_[R,t] for R,t in G] for G,_ in fr]);g=np.array([s for _,s in fr]);out[k]=A;out[k+'__g']=g
        lo=[ (A[:,rig.ix['skate'+l],:,:3]@(-rig.foot[l]['ank'])+A[:,rig.ix['skate'+l],:,3])[:,1].min() for l in LEGS];print(n,k,A.shape[0],'frames, legs pulled',round(rig.stretch,3),'lowest skate',np.round(min(lo),3))
    np.savez(f'{n}_moves.npz',**out)
