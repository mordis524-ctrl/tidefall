"""who is tooth, eye and claw on the full model -> q.npz"""
from seg import *
x,y,z=P.T
np.savez('q.npz',tooth=(B>.5)&(S<.35)&(z>.60)&(y<.09),eye=(H>44)&(H<75)&(S>.5)&(B>.4)&(z>.55),claw=(B>.42)&(S<.35)&(y<-.15))
