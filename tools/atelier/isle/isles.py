"""Small islands far out to the north, seen only when the camera looks up at the lighthouse."""
from land import *
from kit import *
import kit
W=PLAN['water']
def lobe(x,z,R,h,seed,sq=.7,dome=.35,cols=1.):
    """One hump: columns of uneven height round a rounded, sloping back of grass."""
    r=np.random.default_rng(seed); sl=(r.random()-.5)*.5; e=lambda a,q=1:(R*q*(1+.20*sin(a*2+seed)+.10*sin(a*3+seed*2)+.06*sin(a*7))*sin(a),R*q*sq*(1+.15*sin(a*3+seed))*cos(a))
    H=lambda a,q:h*(1+sl*sin(a)*q)+R*dome*.5*(1-q*q)
    with kit.at(x,W,z):
        n=int(9+R*2.2*cols)
        for i in range(n):
            a=i*tau/n+r.random()*.3; b=e(a,.90); hh=H(a,.9)*(.72+.34*r.random()); s_=R*(.11+.12*r.random()); rock((b[0],hh/2-.4,b[1]),(s_,hh/2+.5,s_),seed*50+i,2,'crag',.50+.12*r.random(),yaw=a)
        for i in range(int(n*.8)): a=r.random()*tau; b=e(a,1.05+.35*r.random()); s_=R*(.05+.09*r.random()); rock((b[0],s_*.3,b[1]),(s_,s_*(.7+r.random()),s_),seed*50+99+i,2,'crag',.5,yaw=a)
        A=np.linspace(0,tau,56,endpoint=False); fs=(.02,.3,.55,.75,.88,.96,1.0); g=np.array([[(e(a,f)[0],H(a,f)-(f>.95)*R*.07*(1+sin(a*9+seed))-(f>.9)*.1*R*.3,e(a,f)[1]) for a in A] for f in fs]); grid(g,np.array([.72,.70,.66,.60,.54,.46,.34])[:,None]+.26*(fbm(g.reshape(-1,3)*.5,3).reshape(len(fs),56)-.5),'grass',True,True,flip=True)
    return e,H
def trees(e,H,x,z,L,seed):
    for i,(a,q,s) in enumerate(L): b=e(a,q); tree((x+b[0],W+H(a,q)-.2,z+b[1]),s,seed+i)
def build():
    p=start('isles')
    # a long low back with a tall broken tooth at its end
    e,H=lobe(-40,-96,12,2.6,31,.6,.55); trees(e,H,-40,-96,[(1.2,.3,1.0),(4.6,.55,.8)],310); lobe(-52,-99,4.6,9.5,32,.9,.3); lobe(-29,-93,4,1.2,52,.6,.5)
    # two steps, like a stair for giants
    lobe(-13,-150,11,12.5,33,.8,.35); e,H=lobe(1,-146,12,6,34,.7,.4); trees(e,H,1,-146,[(1.5,.5,1.3)],330); lobe(15,-143,7,2.4,35,.7,.5)
    # needles
    for i,(x,z,R,h) in enumerate([(33,-112,3.0,13),(38,-108,2.4,8),(28.5,-109,2.0,5),(44,-114,3.4,3.2)]): lobe(x,z,R,h,60+i,.9,.5,2.2)
    # a round green hill with a grove, a flat skerry in front of it
    e,H=lobe(64,-92,9,1.6,37,.75,1.25); trees(e,H,64,-92,[(.4,.35,1.1),(2.4,.5,.85),(5.2,.55,.95),(3.6,.2,1.2)],370); lobe(52,-86,4,.7,38,.5,.4)
    lobe(-84,-150,20,8,41,.5,.8); lobe(-104,-140,7,17,42,.9,.3); lobe(98,-170,22,5,43,.5,1.0); lobe(84,-175,8,15,44,.9,.3)
    # a natural arch out in the open water
    with kit.at(-14,W,-112):
        for i,t in enumerate(np.linspace(0,pi,13)): rock((7.4*cos(t),8.2*sin(t)**.8-.4,0),(2.0+.5*sin(i*3),1.8,2.0),800+i,2,'crag',.56,yaw=i)
        for i in range(9): leaves((-3.4+.85*i,9.2+.35*sin(i*2)-.09*(i-4)**2,.3),.95,60,'ivy',820+i,.35,.56,(1.2,.5,1))
        tree((1.0,9.1,0),.8,99)
    return p
