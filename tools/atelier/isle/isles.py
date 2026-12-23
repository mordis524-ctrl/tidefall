"""Small islands far out to the north, seen only when the camera looks up at the lighthouse."""
from land import *
from kit import *
import kit
W=PLAN['water']
def isle(x,z,R,h,seed,trees,sq=.6):
    r=np.random.default_rng(seed); e=lambda a,q=1:(R*q*(1+.12*sin(a*2+seed)+.07*sin(a*5))*sin(a),R*q*sq*(1+.1*sin(a*3+seed))*cos(a))
    with kit.at(x,W,z):
        boulders(lambda a:e(a,.86),-.6,h,int(6+R*1.7),seed,(R*.16,R*.24),2,v=.55,inset=.4); boulders(lambda a:e(a,1.08),-.8,h*.45,int(6+R*1.2),seed+1,(R*.10,R*.17),2,v=.52,inset=.4)
        A=np.linspace(0,tau,50,endpoint=False); g=np.array([[(e(a,f)[0],h+dy*R*.09,e(a,f)[1]) for a in A] for f,dy in ((.02,1.2),(.4,1.1),(.7,.7),(.9,.2),(.97,-.5))]); grid(g,np.array([.66,.68,.62,.55,.35])[:,None]+.2*(fbm(g.reshape(-1,3)*.6,2).reshape(5,50)-.5),'grass',True,True,flip=True)
        for i in range(trees): a=r.random()*tau; q=.6*r.random(); tree((e(a,q)[0],h+R*.08,e(a,q)[1]),.8+.35*r.random(),seed*3+i)
def build():
    p=start('isles')
    isle(-34,-92,11,5.2,31,3); isle(-20,-150,17,9,33,3); isle(30,-128,13,6,35,2); isle(58,-88,9,4,37,2); isle(8,-210,24,11,39,0); isle(-70,-120,12,6,41,2)
    # a natural arch out in the open water
    with kit.at(2,W,-104):
        for i,t in enumerate(np.linspace(0,pi,13)): rock((7.4*cos(t),8.2*sin(t)**.8-.4,0),(2.0+.5*sin(i*3),1.8,2.0),800+i,2,'cliff',.56,yaw=i)
        for i in range(9): leaves((-3.4+.85*i,9.2+.35*sin(i*2)-.09*(i-4)**2,.3),.95,60,'ivy',820+i,.35,.56,(1.2,.5,1))
        tree((1.0,9.1,0),.8,99)
    return p
