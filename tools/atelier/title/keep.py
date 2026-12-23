"""The castle on its sea cliff."""
from kit import *
from layout import *

def tower(x,z,y0,r,h,rh,roof,seed,wins=(),n=16,course=.62,crown=True,flag=None,taper=.1,pal='keep',v=.52,tide=False,ledge=()):
    with at(x,y0,z):
        fn=lambda t:r*(1-taper*t/h)+.22*r*max(0,1-t/(.9*r))**2
        drum((h,fn),pal,course,n,seed,.05+.02*r,v,vfun=lambda t,a:.1*t-.05)
        for q in ledge: lathe([(q-.12,fn(q)+.02,.3),(q-.05,fn(q)+.16,.6),(q+.1,fn(q)+.16,.85),(q+.18,fn(q),.7)],'trim',n+8)
        R=fn(h)
        if crown:   # corbels, a wider top ring with small windows, gold rim
            for i in range(n):
                a=i*tau/n
                with onwall(R,a,h-.55): box((0,.12,.14),(R*.2,.42,.34),'trim',.5,.05); box((0,.38,.2),(R*.24,.18,.5),'trim',.62,.04)
            lathe([(h-.08,R*1.02,.2),(h,R*1.2,.45),(h+.1,R*1.22,.75)],'trim',n+8)
            with at(0,h+.08,0): drum((1.05*r**.5,lambda t:R*1.16),pal,.5,n,seed+5,.05,v+.06)
            for i in range(5 if r>1.5 else 3):
                a=(i-(2 if r>1.5 else 1))*.62
                with onwall(R*1.17,a,h+.22): window(R*.2,.62*r**.5,'trim','warm',.05,.07,bars=False,lit=2 if i%2==0 else 0)
            top=h+.08+1.05*r**.5; e=R*1.42
            lathe([(top-.08,R*1.15,.25),(top,e*.98,.4),(top+.09,e,.8)],'gold',n+8)
        else: top=h; e=R*1.3
        with at(0,top,0):
            tiles_cone(e,rh,roof,max(6,int(rh/.55)),max(10,int(e*9)),seed=seed)
            for q in (.33,.62): 
                rr=e*((1-q)**1.448*.95+.05)+.04; lathe([(rh*q-.05,rr*1.06,.4),(rh*q,rr*1.12,.75),(rh*q+.06,rr*1.03,.9)],'gold',14)
            lathe([(rh-.25,.05*e+.03,.4),(rh,.09*e+.05,.7),(rh+.1,.05,.6),(rh+.2,.13*r**.5,.8),(rh+.36,.12*r**.5,.9),(rh+.46,.03,.7),(rh+.95,.008,.95)],'gold',9)
            if flag: pennant((0,rh+.4,0),1.5,flag[1],flag[0],seed,flag[2] if len(flag)>2 else -1)
        for (yy,a,w,hh,*o) in wins:
            with onwall(fn(yy),a,yy): window(w,hh,'trim','warm',.1,.13,lit=5 if not o else o[0])

def dormer(r,a,y,w,roof):
    with onwall(r,a,y):
        box((0,.3,-.2),(w,.9,.9),'keep',.55,.04)
        with at(0,-.05,.26): window(w*.55,.62,'trim','warm',.06,.06,lit=2,bars=False)
        for s in (-1,1): 
            tiles_plane(*( [(-w*.75,.62,.42),(-w*.75,.62,-.7),(0,1.35,-.7),(0,1.35,.42)] if s<0 else [(w*.75,.62,-.7),(w*.75,.62,.42),(0,1.35,.42),(0,1.35,-.7)] ),roof,3,3,3,.55,.05)
def rampart(x0,z0,x1,z1,y,h,seed,th=.8):
    L=hypot(x1-x0,z1-z0); yaw=atan2(-(z1-z0),x1-x0)
    with at((x0+x1)/2,y,(z0+z1)/2,yaw):
        with at(0,0,th/2): flatwall(L,h,'keep',.55,.85,seed,.07,.5)
        with at(0,0,-th/2,pi): flatwall(L,h,'keep',.7,1.2,seed+1,.05,.45)
        box((0,h+.05,0),(L,.2,th+.35),'trim',.62,.05)
        k=int(L/.85)
        for i in range(k): box((-L/2+(i+.5)*L/k,h+.45,th/2-.02),(L/k*.56,.7,.32),'keep',.62+.04*sin(i*4),.06)
        for i in range(k): box((-L/2+(i+.5)*L/k,h-.18,th/2+.08),(.18,.3,.3),'trim',.45,.04)

def build():
    p=start('castle'); X,Z=CASTLE; T=CASTLE_TOP
    ph=[1.3,4.2,2.2]
    def edge(a,r=11.6): 
        k=1+.09*sin(a*3+ph[0])+.05*sin(a*5+ph[1])+.03*sin(a*9+ph[2]); return r*k*sin(a),r*.86*k*cos(a)
    with at(X,0,Z):
        # the cliff: a tall broken face, wider at the foot
        boulders(lambda a:edge(a,11.4),6.2,T-.1,34,3,(1.7,2.7),lambda a:3 if cos(a)>-.3 else 1,v=.5)
        boulders(lambda a:edge(a,11.6),2.4,8.6,34,4,(1.9,2.9),lambda a:3 if cos(a)>-.3 else 1,v=.47)
        boulders(lambda a:edge(a,12.9),-1,5.6,30,5,(1.8,2.9),3,v=.45,arc=(-pi*.75,pi*.75))
        boulders(lambda a:edge(a,14.6),-1.2,2.7,26,8,(1.1,2.1),3,v=.4,arc=(-pi*.7,pi*.7))
        boulders(lambda a:edge(a,16.6),-1,.9,12,9,(.8,1.6),2,v=.4,arc=(-pi*.6,pi*.6))
        # grass top with a soft lip over the rock
        A=np.linspace(0,tau,96,endpoint=False); rows=[]; vv=[]
        for f,dy,d in [(.02,.55,0),(.3,.5,0),(.55,.42,0),(.75,.32,0),(.9,.2,.02),(.98,.0,.03),(1.03,-.3,.05),(1.04,-.62,-.12),(1.0,-.85,-.28)]:
            rag=.35*np.sin(A*17+1)*np.sin(A*6)-.25*np.sin(A*29)
            q=np.array([edge(a,11.75) for a in A]); rows.append(np.c_[q[:,0]*f,T+dy+(rag*(dy<-.4)),q[:,1]*f]); vv.append(.56+d+.0*A)
        P=np.array(rows); N=fbm(P.reshape(-1,3)*.55,3).reshape(P.shape[:2]); grid(P,np.array(vv)+.36*(N-.5),'grass',True,True,flip=True)
        for i in range(60):   # tufts along the lip
            a=-pi*.6+1.2*pi*i/60; x,z=edge(a,11.9); leaves((x,T-.05,z),.5,16,'ivy',i,.26,.5)
        with at(0,T+.35,0):
            G='teal';C='rose'
            # the great keep and its cluster of tall towers
            tower(.6,-2.6,0,3.0,12.6,8.2,G,1,[(3.6,-.35,.62,1.5),(3.6,.35,.62,1.5),(6.6,0,.75,1.9),(9.3,-.5,.55,1.3),(9.3,.5,.55,1.3)],20,.7,flag=('rose',2.4),ledge=(5.6,8.8))
            tower(-3.5,-3.6,0,1.55,14.6,5.4,C,2,[(6.4,.1,.5,1.2),(10.2,-.2,.5,1.3),(12.4,.3,.4,.9)],12,.62,flag=('teal',1.7),ledge=(8.8,))
            tower(4.9,-3.2,0,1.75,10.2,5.2,C,3,[(4.6,-.1,.5,1.2),(7.7,.2,.5,1.2)],13,.62,flag=('teal',1.8),ledge=(6.4,))
            tower(3.35,-.4,8.4,.85,4.4,3.1,G,4,[(1.6,.1,.34,.85)],9,.5,ledge=(.4,))      # little turret hung on the keep
            with at(3.35,8.4,-.4): lathe([(-1.75,.03,.3),(-1.6,.12,.5),(-1.45,.1,.2),(-.95,.42,.3),(-.85,.55,.62),(-.75,.5,.25),(-.2,.78,.35),(-.1,.92,.7),(0,.95,.8)],'keep',12)
            tower(-6.9,-1.2,0,1.75,6.6,4.6,G,5,[(2.4,-.2,.5,1.1),(4.6,.25,.5,1.1)],13,.6,flag=('rose',1.5),ledge=(3.7,))
            tower(8.3,-.6,0,1.9,7.6,4.8,G,6,[(2.6,.1,.55,1.2),(5.1,-.3,.55,1.2)],14,.62,flag=('rose',1.6),ledge=(4.1,))
            tower(-1.9,-6.5,0,1.4,17.4,5.2,G,7,[(14.2,.2,.45,1.1),(16,-.4,.4,.9)],11,.65,flag=('rose',1.6))
            tower(6.7,-6,0,1.3,12.8,4.6,C,8,[(10.2,-.1,.45,1.1)],10,.65)
            # great hall in front: steep tiled roof and the glowing round window
            hw,hh,zf=2.55,4.6,3.6
            with at(-2.0,0,0):
                with at(0,0,zf):
                    flatwall(hw*2,hh,'keep',.52,.8,31,.07,.55)
                    for j in range(9):   # gable
                        y=hh+j*.36; w=2*hw*(1-(j+.5)/9.4)
                        with at(0,y,0): flatwall(w,.36,'keep',.36,.7,40+j,.06,.58)
                    with at(0,3.95,.04):
                        A=np.linspace(0,tau,28,endpoint=False); ring=lambda r,z:np.c_[r*np.sin(A),r*np.cos(A),0*A+z]
                        add(np.vstack([[0,0,.03],ring(1.1,.03)]),[(0,(i+1)%28+1,i+1) for i in range(28)],np.r_[.98,np.full(28,.12)],'tide',False,1)
                        grid(np.array([ring(1.1,.03),ring(1.12,.16),ring(1.32,.2),ring(1.42,.08),ring(1.42,-.05)]),np.array([[.3],[.6],[.9],[.55],[.3]]),'gold',True,False)
                        for i in range(8): a=i*tau/8; tube([(.24*sin(a),.24*cos(a),.08),(1.1*sin(a),1.1*cos(a),.08)],'iron',.035,4)
                        grid(np.array([ring(.24,.05),ring(.25,.12),ring(.33,.12),ring(.34,.03)]),np.array([[.3],[.7],[.8],[.4]]),'gold',True,False)
                        light((0,0,1.0),(.1,.75,1),26,.8)
                    for s in (-1,1):
                        box((s*hw,hh/2,.1),(.55,hh+.2,.6),'trim',.55,.08); box((s*hw,hh+.35,.1),(.7,.35,.75),'trim',.7,.08)
                        with at(s*hw,hh+.5,.1): tiles_cone(.42,1.3,'gold',3,7)
                        with at(s*1.75,.7,.06): window(.42,1.35,'trim','warm',.09,.1,lit=5)
                e=.45
                tiles_plane((-hw-e,hh-.35,zf+.35),(-hw-e,hh-.35,-2.5),(0,hh+3.6,-2.5),(0,hh+3.6,zf+.35),'teal',9,11,5,.52,.1)
                tiles_plane((hw+e,hh-.35,-2.5),(hw+e,hh-.35,zf+.35),(0,hh+3.6,zf+.35),(0,hh+3.6,-2.5),'teal',9,11,6,.52,.1)
                for s in (-1,1): tube([(s*(hw+e+.05),hh-.42,zf+.4),(s*.02,hh+3.66,zf+.4)],'gold',.09,6,.6)
                tube([(0,hh+3.68,zf+.45),(0,hh+3.68,-2.4)],'gold',.1,6,.7); ball((0,hh+4.0,zf+.4),.2,'gold',.8); pennant((0,hh+3.7,zf+.4),1.7,1.1,'rose',3,1)
                with at(0,0,zf+.12):   # great door, warm light spilling out
                    window(1.35,2.3,'gold','warm',.16,.2,point=.25,sill=False,bars=False,lit=0); light((0,1,1.3),(1,.5,.18),60,.6)
                    for i in range(4): box((0,.5-.13*i-.35,.55+.36*i),(2.6+.35*i,.16,.5),'path',.65,.03)
            # curtain walls, gate turrets
            rampart(-9.6,4.2,-5.0,6.4,-.3,2.3,51); rampart(1.6,6.6,8.6,4.6,-.3,2.3,53); rampart(8.6,4.6,10.4,-.5,-.3,2.3,55); rampart(-9.6,4.2,-9.4,-1.5,-.3,2.3,56)
            tower(-9.6,4.2,-.4,1.05,3.6,2.8,C,11,[(1.9,-.1,.36,.8,3)],10,.52); tower(-4.7,6.5,-.4,.95,3.5,2.7,G,12,[(1.9,0,.36,.8,3)],9,.52)
            tower(1.3,6.7,-.4,.95,3.5,2.7,G,13,[(1.9,0,.36,.8,3)],9,.52); tower(8.7,4.6,-.4,1.15,4.1,3.1,C,14,[(2.1,-.2,.38,.9,3)],10,.52,flag=('teal',1.1))
            for i in range(9): box((-1.75+.1*sin(i*2),-.02-.0*i,4.9+i*.45),(1.9,.12,.36),'path',.6+.07*sin(i*5),.04,.04*sin(i*3))
            lamppost((-3.4,0,6.9),1.5,pi*.0,.75,14); lamppost((.1,0,7.0),1.5,pi,.75,14)
            dormer(2.6,0,14.8,1.3,G)
            tree((-7.4,-.1,6.5),.62,21); tree((5.0,-.1,7.1),.68,22); tree((10.6,-.2,2.5),.55,23); tree((-10.4,-.2,.6),.5,24)
            for i,(x,y,z,r) in enumerate([(-6.9,.2,5.9,.6),(3.4,.2,6.9,.6),(6.9,.2,5.9,.55),(-3.2,.2,4.4,.5),(2.9,.2,4.0,.7),(-8.6,.1,5.2,.6),(9.9,.1,3.8,.6),(-5.4,.3,1.6,.9),(5.9,.3,1.9,.9)]): leaves((x,y,z),r,90,'ivy',60+i,.17,.5)
            for i,(x,y,z,r) in enumerate([(-2.1,3.4,-1.5,.5),(6.2,2.2,-1.6,.6),(6.4,3.4,-1.9,.45),(8.9,1.4,1.2,.6),(9.2,2.6,1.1,.5),(-7.4,1.2,.4,.6),(-7.7,2.4,.3,.45),(2.6,1.2,.6,.8),(2.9,2.8,.1,.6),(3.0,4.2,-.2,.45)]): leaves((x,y,z),r,80,'ivy',80+i,.15,.45,(1,1.5,.6))
        # a watchtower on its own sea stack, joined by a stone bridge
        sx,sz=-14.9,3.5
        with at(sx,0,sz):
            boulders(lambda a:(1.7*sin(a),1.7*cos(a)),4.4,9.2,8,33,(1.0,1.5),3,v=.5,inset=.4); boulders(lambda a:(2.3*sin(a),2.2*cos(a)),-1,6,10,34,(1.0,1.7),3,v=.45,inset=.4); boulders(lambda a:(4.2*sin(a),3.9*cos(a)),-1,1.2,9,35,(.8,1.4),2,v=.4)
            lathe([(8.7,2.55,.3),(9.05,2.6,.45),(9.35,2.2,.6),(9.45,0.05,.6)],'grass',26,wob=.06)
            tower(0,0,9.2,1.25,4.6,3.6,'rose',15,[(1.7,.3,.42,1.0),(3.3,-.2,.4,.9)],11,.52,flag=('teal',1.4),ledge=(2.5,))
            for i in range(8): a=i*.8; leaves((2.2*sin(a),9.3,2.2*cos(a)),.5,40,'ivy',120+i,.18,.5)
        a=np.array([sx+1.5,9.9,sz]); b=np.array([-9.6,T+.9,3.0]); k=15
        for i in range(k):
            t=(i+.5)/k; c=a*(1-t)+b*t; c[1]+=1.0*sin(pi*t); w=np.linalg.norm(b-a)/k
            sl=atan2((b-a)[1]/k+1.0*(sin(pi*(i+1)/k)-sin(pi*i/k)),w)
            box(c,(w*1.06,.42,1.25),'keep',.55+.06*sin(i*3),.06,roll=sl)
            for s in (-1,1): box(c+[0,.42,s*.58],(w*.62,.5,.2),'trim',.55,.05,roll=sl)
        for t0,t1 in ((.06,.5),(.5,.94)):   # two arches under it
            pts=[]
            for j in range(11):
                t=t0+(t1-t0)*j/10; c=a*(1-t)+b*t; c[1]+=1.0*sin(pi*t)-.35-1.5*(abs(2*j/10-1)**2.4); pts.append(c)
            tube(pts,'trim',.3,6,.5)
        c=a*.5+b*.5; rock((c[0],4.2,c[2]),(.8,5.4,.8),77,3,v=.48)
        for i,(x,z,s) in enumerate([(19.5,6,1.7),(22,1,1.1),(-10,17,1.0),(16,15,.9)]): rock((x,.2,z),(s*1.3,s,s),300+i,2,v=.42)
    # where the water leaves the cliff, for the game: lip, direction, height
    wa=.33; ex,ez=edge(wa,11.9); p.places['fall']=[X+ex,T+.12,Z+ez,sin(wa),cos(wa)]
    return p
