"""The two near meadows (left and right of the view) and the small far islands."""
from kit import *
from layout import *
RIGHT=(17.5,20.5); LEFT=(-18,21); RY=2.7; LY=2.3
def edgeR(a): k=1+.13*sin(a*2+2.6)+.07*sin(a*5+.4)+.035*sin(a*11); return 11.4*k*sin(a),8.2*k*cos(a)
def edgeL(a): k=1+.12*sin(a*2+.2)+.08*sin(a*5+1.4)+.035*sin(a*12); return 10.2*k*sin(a),9.0*k*cos(a)
RINGS=[]      # the edge of each bank, for the fringe of grass (grade.py)
def meadow(c,edge,top,seed,path=None):
    n=200; A=np.linspace(0,tau,n,endpoint=False); q=np.array([edge(a) for a in A]); R=[];V=[]
    F=list(np.linspace(.03,.9,22))+[.94,.975,1.0,1.018,1.02,1.005,.98]
    for f in F:
        i=max(0,(f-.9)/.12); drop=[0,-.05,-.16,-.36,-.62,-.85,-1.0][F.index(f)-22+0] if f in F[22:] else 0
        rag=(.28*np.sin(A*31+1)*np.sin(A*9)-.18*np.sin(A*47)) if drop<-.4 else 0
        x,z=q[:,0]*f,q[:,1]*f; roll=.34*(noise(np.c_[x*.2+seed,0*x,z*.2])-.5)+.35*(1-f)
        P=np.c_[x,top+roll+drop+rag,z]; R.append(P)
        val=.5+.5*(fbm(np.c_[x*.75,0*x+seed,z*.75],3)-.5)+(.1 if -.5<drop<0 else 0)-(.22 if drop<-.7 else 0)
        V.append(val)
    R=np.array(R);V=np.array(V); RINGS.append(R[[24,26]]@stack[-1][:3,:3].T+stack[-1][:3,3]); grid(R,V,'grass',True,True,flip=True)
    return lambda x,z:top+.34*(noise(np.array([[x*.2+seed,0,z*.2]]))[0]-.5)+.35*(1-min(1,hypot(x/10,z/8)))
def build():
    p=start('shores')
    p.places['ground']={}
    for name,(cx,cz),edge,top,seed in (('right',RIGHT,edgeR,RY,3),('left',LEFT,edgeL,LY,11)):
        with at(cx,0,cz):
            side=-1 if name=='right' else 1            # fine stone only where the camera sees it
            near=lambda a:4 if sin(a)*side>-.1 and cos(a)>-.75 else 2
            near2=lambda a:3 if sin(a)*side>-.1 and cos(a)>-.75 else 1
            boulders(lambda a:edge(a),-1.0,top-.12,30,seed*7+400,(1.0,1.75),near,v=.5,inset=.75)
            boulders(lambda a:tuple(1.08*k for k in edge(a)),-1.0,1.15,30,seed*7+440,(.7,1.35),near2,v=.44,inset=.6)
            for k,q,v0 in ((.93,26,.44),(.80,18,.4)): boulders(lambda a:tuple(k*w for w in edge(a)),-1.0,top-.3,q,seed*7+470+q,(1.5,2.1),lambda a:3 if near(a)==4 and k>.9 else 2,v=v0,inset=.8)   # no gaps between the front stones
            g=meadow((cx,cz),edge,top,seed)
            for i in range(110): a=i*tau/110; x,z=edge(a); leaves((x*1.0,top-.06,z*1.0),.22,16,'ivy',1500+i+seed*200,.1,.5,(1.2,.8,1.2))
            if name=='right':   # a stone path wandering in from the front to a lamp
                for i in range(15):
                    t=i/14; x=-1.0-4.6*t+1.0*sin(t*5); z=6.6-8.2*t; h=g(x,z)
                    lathe_at=(x,h,z)
                    with at(x,h+.03,z,i*1.3): lathe([(-.1,.42,.2),(.02,.43,.42),(.07,.36,.62),(.08,.02,.5)],'path',9,False,.12,i)
                lamppost((-5.6,g(-5.6,-1.6)-.1,-1.6),2.5,-.5,.95,46)
                for i,(x,z,s) in enumerate([(-8.4,-1.2,.55),(-7.9,-.5,.32),(-3.2,-4.6,.6),(2.5,-5.5,.8)]): rock((x,g(x,z)+.1,z),(s*1.2,s*.8,s),1700+i,3,v=.5)
            else:
                for i,(x,z,s) in enumerate([(6.6,-2.4,.6),(7.3,-1.7,.35),(3.5,-5.6,.7)]): rock((x,g(x,z)+.1,z),(s*1.2,s*.8,s),1720+i,3,v=.5)
                lamppost((5.0,g(5,-3.2)-.1,-3.2),2.2,pi*.9,.9,34)
    # far islands with a little life on them
    for i,(x,z,r,h,t) in enumerate([(-46,-92,6,5,1),(-60,-150,9,9,0),(62,-120,8,9,1),(43,-74,3.4,3.6,1),(-31,-46,2.2,1.5,0),(84,-190,14,15,0),(-14,-190,7,5,0)]):
        with at(x,0,z):
            e=lambda a,r=r,i=i:(r*(1+.12*sin(a*3+i))*sin(a),r*.8*(1+.12*sin(a*2+i))*cos(a))
            boulders(lambda a:e(a),-1,h,10,2000+i*20,(r*.32,r*.5),2,v=.48); boulders(lambda a:tuple(1.3*k for k in e(a)),-1,h*.42,10,2010+i*20,(r*.25,r*.4),2,v=.42)
            A=np.linspace(0,tau,40,endpoint=False); q=np.array([e(a) for a in A]); P=np.array([np.c_[q[:,0]*f,0*A+h+d+(.05*r*np.sin(A*13)*(d<-.2)),q[:,1]*f] for f,d in ((.02,.06*r),(.6,.05*r),(.92,.02*r),(1.04,-.04*r),(1.0,-.14*r))]); grid(P,np.array([[.6],[.58],[.56],[.6],[.3]])+.05*np.sin(A*5)[None],'grass',True,flip=True)
            if t:
                tree((-r*.25,h,0),r*.24,2100+i); tree((r*.35,h,-.1*r),r*.17,2120+i)
    return p
