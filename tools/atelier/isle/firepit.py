"""The beach fire for the opening, seen from close by: a ring of stones, burnt logs leaning together, two old trunks to sit on.
Its middle is 0,0,0 and it is baked out in the open light. js/opening/flame.js puts the flames in and hides the simple fire of the shore kit."""
from land import *
from kit import *
import kit
from math import *
def trunk(a,b,r,seed,sag=.06):
    """A trunk with bark in long ridges, knots, a moss coat on top and cut ends with rings."""
    a,b=np.array(a,float),np.array(b,float); L=np.linalg.norm(b-a); d=(b-a)/L; side=np.cross(d,[0,1.,0]); side/=np.linalg.norm(side); up=np.cross(side,d); n,m=72,64; P=np.zeros((n,m,3)); val=np.zeros((n,m)); o=seed*7.7
    knots=[(.22,2.2,.30),(.47,.7,.34),(.78,1.9,.26)]; U=np.linspace(0,1,n); A=np.arange(m)*tau/m
    for i,u in enumerate(U):
        c=a+(b-a)*u+up*sag*sin(u*pi)+side*.05*sin(u*5+seed); R=r*(1.03-.12*u)*(1+.05*sin(u*9+seed))+.05*r*(np.exp(-u*18)+np.exp(-(1-u)*18))
        for j,t in enumerate(A):
            q=np.array([[cos(t)*2.2+o,sin(t)*2.2,u*L*.55]]); ridge=fbm(np.array([[cos(t)*4.6+o,sin(t)*4.6,u*L*.8+.4*sin(t*2)]]),3)[0]-.5; big=fbm(q,2)[0]-.5; k=0
            for ku,kt,kr in knots: e=hypot((u-ku)*L,(((t-kt+pi)%tau)-pi)*r)/kr; k+=.075*np.exp(-(e*2.0)**2)-.10*np.exp(-(e*5.0)**2)
            rr=R*(1+.26*ridge+.14*big)+k; P[i,j]=c+(side*cos(t)+up*sin(t))*rr; val[i,j]=.50+.72*ridge+.12*sin(t)-1.6*max(0,-k)
    moss=np.array([[sin(t)+.55*(fbm(np.array([[cos(t)*2+o,u*L*1.6,sin(t)*2]]),3)[0]-.5)*2 for t in A] for u in U]); grid(P,np.clip(val,.1,.95),'wood',True,True)
    # the moss is a coat of its own, a finger thick, only where it lies on top
    Q=P.copy(); ok=moss>.80
    for i in range(n): 
        c=P[i].mean(0); Q[i]=c+(P[i]-c)*(1+np.where(ok[i],.045,-.02))[:,None]
    I=np.arange(n*m).reshape(n,m); F=[]
    for i in range(n-1):
        for j in range(m):
            k=(j+1)%m
            if ok[i,j] and ok[i+1,j] and ok[i,k] and ok[i+1,k]: F+=[(I[i,j],I[i,k],I[i+1,k]),(I[i,j],I[i+1,k],I[i+1,j])]
    if F: add(Q.reshape(-1,3),F,np.clip(.50+.9*(moss-.95).ravel(),.25,.9),'ivy',True)
    for e,c0,s in ((0,P[0].mean(0),-1),(n-1,P[-1].mean(0),1)):     # the cut: a pale, even face with rings, set a little into the bark
        rad=np.linalg.norm(P[e]-c0,axis=1).mean()*.90; K=22; al=A; rows=[]; vv=[]
        for k in range(K+1):
            q=1-k/K; wob=1+.05*np.sin(al*3+seed)*q+.02*np.sin(al*7)*q; rows.append(np.array([c0+(side*cos(t)+up*sin(t))*rad*q*w_+d*s*(.035 if k else -.02) for t,w_ in zip(al,wob)])); ring=.5+.5*np.sin(q*9.5*tau/2+.5*np.sin(al*2+seed)); vv.append(.92-.34*ring**3-.20*(q>.94)-.18*(q<.10)-.40*np.exp(-(((al-1.2+pi)%tau-pi)*q*7)**2)*(q>.15)*(q<.93))
        grid(np.array(rows),np.array(vv),'drift',True,True,0,s<0)
def branch(p,q,r,seed): tube([p,((p[0]+q[0])/2+.03,(p[1]+q[1])/2+.05,(p[2]+q[2])/2),q],'wood',r,9,.55,r*.62); 
def build():
    p=start('firepit'); r=np.random.default_rng(3)
    trunk((-1.62,.25,1.12),(-1.30,.28,-1.18),.285,1); trunk((1.36,.27,1.16),(1.66,.29,-1.10),.295,2)
    branch((-1.55,.45,-.72),(-1.90,.84,-.95),.075,1); branch((1.74,.42,.30),(2.08,.76,.42),.07,2)
    for x,z,s,k,pal in ((-1.86,-1.05,.26,34,'ivy'),(-1.92,.75,.20,26,'ivy'),(1.98,-.72,.24,32,'ivy'),(1.94,1.0,.17,20,'blossom'),(-1.0,-1.32,.16,18,'blossom')): leaves((x,.10,z),s,k*3,pal,int(abs(x*50+z*9)),.066,.52,(1.1,1.1,1.1))
    for x,y,z,s in ((-1.36,.585,-.92,.10),(-1.22,.55,-.78,.075),(-1.50,.565,-.74,.06),(1.54,.60,.86,.085),(1.66,.58,.72,.062)):     # small red caps on the moss
        with kit.at(x,y,z,x*9,1,roll=.12*sin(x*40)): lathe([(-.05,s*.36,.70),(s*.5,s*.28,.85)],'plaster',10); lathe([(s*.42,s*.4,.30),(s*.45,s,.42),(s*.80,s*.86,.60),(s*1.18,s*.46,.72),(s*1.28,.004,.76)],'coral',16); [ball((s*q*sin(t),s*h,s*q*cos(t)),s*.12,'plaster',.92,6,4) for t,q,h in ((0,.62,1.02),(1.9,.70,.92),(3.8,.55,1.08),(5.0,.80,.80))]
    return p
def stones():
    r=np.random.default_rng(5)
    for i in range(13): a=i*tau/13+.10*r.random(); q=.93+.07*r.random(); s=.17+.07*r.random(); rock((q*sin(a),s*.42,q*cos(a)),(s*1.22,s*.92,s),50+i,3,['crag','slab','crag','cliff'][i%4],.56+.10*r.random(),yaw=a)
    for i in range(16): a=i*2.4; q=1.2+.5*r.random(); s=.03+.035*r.random(); rock((q*sin(a),s*.4,q*cos(a)),(s*1.3,s,s),90+i,1,'slab',.6)
def burnt():
    """Logs that lean together, pale below, black above, embers in the cracks (glow goes to vertex alpha)."""
    r=np.random.default_rng(8)
    for i in range(7):
        a=i*tau/7+.35+.2*r.random(); lo=np.array([.80*sin(a),.10,.80*cos(a)]); hi=np.array([.09*sin(a+2.6),.80+.10*r.random(),.09*cos(a+2.6)]); n,m=30,18; R=.098+.018*r.random(); d=hi-lo; d/=np.linalg.norm(d); s=np.cross(d,[0,1.,0]); s/=np.linalg.norm(s); w=np.cross(s,d); P=np.zeros((n,m,3)); T=np.zeros((n,m)); B=np.zeros((n,m)); 
        for k in range(n):
            u=k/(n-1); c=lo+(hi-lo)*u
            for j in range(m):
                t=j*tau/m; g=fbm(np.array([[cos(t)*3+i*5,sin(t)*3,u*2.6]]),3)[0]-.5; P[k,j]=c+(s*cos(t)+w*sin(t))*R*(1-.22*u)*(1+.42*g); T[k,j]=g; B[k,j]=u+.40*(fbm(np.array([[cos(t)*1.6+i*3,sin(t)*1.6,u*3]]),2)[0]-.5)
        I=np.arange(n*m).reshape(n,m)
        for name,lo_,hi_ in (('wood',-9,.40),('ash',.40,9)):
            F=[]
            for k in range(n-1):
                for j in range(m):
                    q=(j+1)%m; b=(B[k,j]+B[k+1,j]+B[k,q]+B[k+1,q])/4
                    if lo_<=b<hi_: F+=[(I[k,j],I[k,q],I[k+1,q]),(I[k,j],I[k+1,q],I[k+1,j])]
            if F: add(P.reshape(-1,3),F,np.clip((.56+.8*T-.5*np.clip((B-.18)/.22,0,1)) if name=='wood' else (.16+.30*T),.05,.9).ravel(),name,True)
        A=np.arange(m)*tau/m; c=lo; add(np.vstack([[c-d*.012],P[0]]),[(0,(j+1)%m+1,j+1) for j in range(m)],[.62]+[.84]*m,'drift')
def whole():
    p=build(); stones(); burnt(); return p
