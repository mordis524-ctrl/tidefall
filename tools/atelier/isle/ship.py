"""The broken front of a ship, heeled over and half buried in the beach."""
from land import *
from kit import *
import kit
AT=(-16.9,13.2); SOL=[[-20.2,13.5,2.0,0],[-18.0,13.3,2.1,0],[-15.6,12.9,1.95,0],[-13.4,12.5,1.4,0],[-11.9,12.2,.6,0],[-21.8,15.2,.5,0]]
L=9.6
def sec(s):   # half width, keel height, rail height, along x
    return 2.45*max(0,1-s**2.7)**.72*(.93+.07*s), .02+1.75*s**5, 3.15+1.75*s**2.1, -5.2+L*s+.55*s**3
def hull(s,u):   # u 0 keel .. 1 rail
    w,k,t,x=sec(s); b=w*(1-(1-u)**2.2)**.62; return np.array([x+.55*u*s**4,k+(t-k)*u**1.25,b])
def strip(s0,s1,u0,u1,side,pal,v,out=.0,th=.09,n=16,seed=0):
    r=np.random.default_rng(abs(seed)); A=[]; vv=[]
    for i,s in enumerate(np.linspace(s0,s1,n)):
        j=.012*sin(s*31+seed); p0,p1=hull(s,u0+.006),hull(s,u1-.006); nrm=np.array([0,-.35,1.]); q=[p0*[1,1,1]-nrm*th,p0+nrm*out,p0*.8+p1*.2+nrm*(out+.03+j),p0*.2+p1*.8+nrm*(out+.03+j),p1+nrm*out,p1-nrm*th]
        A.append([[a,b,c*side] for a,b,c in q]); g=.07*sin(s*17+seed*2.1)+.05*sin(s*41+seed); vv.append([v-.32,v-.10,v+g,v+.08+g,v+.20,v-.2])
    grid(np.array(A),np.array(vv),pal,False,False)
def plank(x,y,z,l,w,a,tilt,seed):
    # sun bleached board: long grain, a crack or two, splintered ends, rusty nail heads
    r=np.random.default_rng(seed); nu,nv=34,13; u=np.linspace(-.5,.5,nu); v=np.linspace(-.5,.5,nv); g0,g1=r.random(nv)*.32,r.random(nv)*tau
    e0,e1=[(.05+.16*r.random(nv)*(1 if r.random()<.8 else .2)) for _ in (0,1)]; bow=.05*(r.random()-.3)
    with kit.at(x,y,z,a,1,0,tilt):
        P=np.zeros((nu,nv,3)); C=np.zeros((nu,nv)); crack=int(3+r.random()*7)
        for i in range(nu):
            for j in range(nv):
                q=-.5*l+e0[j]*w+(l-(e0[j]+e1[j])*w)*(u[i]+.5); edge=abs(v[j])*2; P[i,j]=(q,.075-.035*edge**6+bow*(1-4*u[i]**2)-(.022 if j==crack and u[i]>-.1 else 0),v[j]*w*(1+.04*sin(u[i]*9+seed)))
                C[i,j]=.50+.34*(g0[j]-.16)*2+.10*sin(u[i]*l*5+g1[j])+.10*(edge>.85)-(.30 if j==crack and u[i]>-.1 else 0)-.18*(abs(u[i])>.47)
        for k in range(2):   # knots
            ci,cj=int(6+r.random()*22),int(2+r.random()*9)
            for i in range(nu):
                for j in range(nv): d=hypot((i-ci)/2.2,(j-cj)/1.5); C[i,j]+=-.26*exp_(-d*d)+.12*exp_(-(d-1.5)**2*3)
        grid(P,C,'drift',False,True); S=P.copy(); S[:,:,1]-=.13
        for row in (P[:,0],P[:,-1]): grid(np.array([row,row-[0,.13,0]]),np.array([[.42],[.16]]),'drift',False,False)
        for row in (P[0],P[-1]): grid(np.array([row,row-[0,.13,0]]),np.array([[.60],[.22]]),'drift',False,False)
        for q in (-.36,.38):
            for t in (-.27,.27): ball((q*l,.09+bow*(1-4*q*q),t*w),(.03,.018,.03),'coral',.30,7,4)
exp_=lambda v:float(np.exp(v))
def build():
    p=start('ship'); r=np.random.default_rng(8)
    with kit.at(AT[0],-1.72,AT[1],yaw=.16,pitch=-.27,roll=.12):
        rows=9; M=kit.stack[-1].copy()
        for side in (1,-1):
            for j in range(rows):
                u0,u1=j/rows,(j+1)/rows; ragged=.02+.17*abs(sin(j*2.7+side))+.05*r.random()
                pal='teal' if j in (6,7) else 'coral' if j==3 else 'wood'; v=.52+.05*sin(j*3) if pal=='wood' else .50
                gaps=[]
                if side>0 and j in (1,2): gaps=[(.20+.05*j,.40+.03*j)]
                if side>0 and j==0: gaps=[(.28,.36)]
                s=ragged
                for a,b in gaps+[(1,1)]:
                    if a-s>.03: strip(s,min(a,.995),u0,u1,side,pal,v+.05*(r.random()-.5),seed=j*7+int(side*3),n=max(5,int(20*(a-s))))
                    s=b
            for q,rr,pal in ((1.0,.115,'gold'),(.655,.06,'gold')):
                tube([hull(s,q)*[1,1,side]+[0,.02,.07*side] for s in np.linspace(.07 if q==1 else .16,.99,26)],pal,rr,7,.62)
        # ribs: a row inside, the last ones bare past the broken planks
        for i,s in enumerate(np.linspace(-.16,.86,11)):
            for side in (1,-1):
                top=[.55,.8,.95,1,1,1,1,1,1,1,1][i] if side>0 else [.7,.5,1,1,1,1,1,1,1,1,1][i]
                pts=[(hull(max(s,0),u)-[0,0,.16])*[1,1,side]+[L*min(s,0),0,0] for u in np.linspace(.02,top,9)]; tube(pts,'wood',[.13]*7+[.11,.03 if top<1 else .1],6,.40)
        tube([(-7,-.02,0),(-4.6,.0,0),(.4,.05,0),(2.9,.35,0),(4.1,1.3,0),(4.85,2.7,0),(5.25,4.2,0),(5.35,5.3,0),(5.0,5.9,0),(4.45,5.85,0),(4.3,5.45,0),(4.55,5.2,0)],'wood',[.2,.2,.2,.21,.22,.22,.21,.19,.17,.14,.11,.08],9,.5)   # keel and curled stem
        tube([hull(1,u)+[.20,0,0] for u in np.linspace(.3,1,8)],'gold',.07,6,.7)
        # a gold star on each cheek of the bow
        for side in (1,-1):
            c=hull(.83,.80)*[1,1,side]+[0,0,.16*side]; P=[]; 
            for k in range(10): a=k*tau/10; q=.42 if k%2==0 else .18; P.append((c[0]+q*sin(a),c[1]+q*cos(a),c[2]-.16*q*sin(a)*side))
            add(np.array(P+[tuple(c+[0,0,.12*side])]),[(10,(k+1)%10,k) if side>0 else (10,k,(k+1)%10) for k in range(10)],[.55 if k%2 else .75 for k in range(10)]+[.9],'gold')
        # deck: planks across the bow, broken off toward the stern
        for i in range(17):
            s=.30+i*.040; w,k,t,x=sec(s); u=.70; b=hull(s,u); z1=b[2]-.12; a0,a1=-z1,z1
            if i<4: a1=z1*(-.1+.35*r.random()+i*.1)
            if i in (7,): a0=-z1*.2
            if z1>.12: box((b[0],b[1]+.02*sin(i*5),(a0+a1)/2),(.30,.10,abs(a1-a0)),'wood',.62+.07*sin(i*4.3),.03,0,0,.03*sin(i*3))
        # hatch, a snapped mast with its yard and what is left of the sail hanging to the sand
        m=np.array([-.75,2.45,-.1]); tube([m+[0,-1.5,0],m,m+[-.10,1.6,.05],m+[-.28,3.3,.12]],'wood',[.27,.26,.23,.2],9,.55)
        for k in range(6): a=k*tau/6; tube([m+[-.28+.12*cos(a),3.0,.12+.12*sin(a)],m+[-.32+.17*cos(a),3.35+.32*r.random(),.13+.17*sin(a)]],'wood',.075,5,.72,.01)
        for y in (.35,2.2): lathe([(0,.3,.5),(.08,.32,.8),(.16,.3,.6)],'gold',12) if 0 else tube([m+[-.05*y+.29*cos(a),y,.29*sin(a)] for a in np.linspace(0,tau,14)],'gold',.05,5,.6)
        y0=m+[-.2,2.35,.25]; yard=[y0+[-1.9,.55,.9],y0,y0+[1.7,-.52,-.75]]; tube(yard,'wood',[.09,.13,.08],7,.55)
        NT,NS=71,45; A=np.zeros((NT,NS,3)); vv=np.zeros((NT,NS)); pp=np.zeros((NT,NS),int)
        for i in range(NT):
            t=i/(NT-1); y=[np.array(q) for q in yard]; top=y[0]*(1-2*t)+y[1]*2*t if t<.5 else y[1]*(2-2*t)+y[2]*(2*t-1)
            tear=.80*np.exp(-((t-.55)/.05)**2)+.35*np.exp(-((t-.2)/.03)**2)
            for j in range(NS):
                s=j/(NS-1); ln=(2.7-1.0*t-tear+.10*sin(t*37)+.06*sin(t*71))*s; fold=.13*sin(t*24+s*1.6)*(.25+s)+.05*sin(t*51)*s
                A[i,j]=top+np.array([-.08*ln*sin(t*6),-ln*(.94-.08*s),.50*ln**.9*(.8+.25*sin(t*7+s*2))+fold]); vv[i,j]=.70+.16*cos(t*24+s*1.6)-.10*s; pp[i,j]=kit.PAL.index('coral' if int(t*7+.02*sin(s*20))%2==0 else 'plaster')
        grid(A,vv,'plaster',False,True); c=kit.cur.c[-1]; kit.cur.c[-1]=(c[0],c[1],c[2],pp.ravel(),c[4],c[5])
        # ropes from the mast to the rail and the stem, a rope coil, a barrel and a chest wedged by the rail
        for a,b in ((m+[-.25,2.9,.1],np.array([5.1,5.2,0])),(m+[-.2,2.7,.1],hull(.45,1)*[1,1,-1]),(m+[-.2,2.7,.1],hull(.2,1)*[1,1,-1])): tube([a*(1-u)+b*u-[0,.35*sin(u*pi),0] for u in np.linspace(0,1,10)],'trim',.035,5,.6)
        b=hull(.52,.70)+[0,.08,-.55]
        with kit.at(*b): lathe([(0,.27,.35),(.2,.34,.55),(.42,.37,.62),(.64,.34,.6),(.84,.27,.5)],'wood',12); [lathe([(h-.04,.30+.05*(h>.2 and h<.7),.4),(h,.37-.05*abs(h-.42),.8),(h+.04,.30+.05*(h>.2 and h<.7),.5)],'gold',12) for h in (.16,.68)]; disc(.8,.26,'wood',.7,12)
        for q in range(4): tube([(2.3+(.34-.02*q)*cos(a),3.02+.07*q,.35+(.34-.02*q)*sin(a)) for a in np.linspace(0,tau,16)],'trim',.05,5,.62)
        # bowsprit with a lantern still burning under it: one heavy spar, lashed to the stem, with two ropes that hold it
        spar=[np.array([3.2,3.55,0.]),np.array([4.4,4.12,0]),np.array([5.6,4.68,0]),np.array([6.9,5.26,0]),np.array([7.9,5.70,0])]
        tube(spar,'wood',[.23,.23,.21,.18,.14],10,.58); ball((7.95,5.72,0),.19,'gold',.8,10,7)
        for x,y in ((5.75,4.74),(5.95,4.83),(7.15,5.36)): tube([(x-.10*sin(a),y+.225*sin(a)*.9,.225*cos(a)) for a in np.linspace(0,tau,14)],'gold',.05,5,.7)
        for k in range(5): x=4.95+.09*k; y=4.38+.042*k; tube([(x-.11*sin(a),y+.26*sin(a)*.9,.26*cos(a)) for a in np.linspace(0,tau,14)],'trim',.045,5,.62)
        tube([(6.55,4.95,0),(6.55,4.62,0),(6.55,4.42,0)],'iron',.045,6,.6); tube([(6.55+.11*sin(a),4.40+.11*cos(a),0) for a in np.linspace(0,tau,12)],'gold',.035,5,.7)
        p.places['shiplamp']=list(world((6.55,3.80,0))); lantern((6.55,3.80,0),1.45,0)
        for side in (1,-1):
            e=hull(.90,.86)*[1,1,side]+[0,0,.06*side]; tube([np.array([7.15,5.30,.08*side])*(1-u)+e*u-[0,.12*sin(u*pi),0] for u in np.linspace(0,1,9)],'trim',.045,6,.64); ball(tuple(e+[0,0,.02*side]),(.13,.13,.08),'gold',.72,9,6)
        # a second rail on turned posts, gunports with their lids up, a rail across the raised deck
        for side in (1,-1):
            top=[hull(s,1)*[1,1,side]+[0,.62,.05*side] for s in np.linspace(.26,.97,20)]; tube(top,'gold',.085,7,.66)
            for s in np.linspace(.26,.95,13): a=hull(s,1)*[1,1,side]; tube([a,a+[0,.30,.05*side],a+[0,.62,.05*side]],'wood',[.05,.075,.05],6,.62)
            for s in (.30,.47,.64):
                a,b=hull(s-.030,.50),hull(s+.030,.50); c,d=hull(s-.030,.655),hull(s+.030,.655); o=np.array([0,-.03,.10]); f=[1,1,side]; Q=[(a+o)*f,(b+o)*f,(d+o)*f,(c+o)*f]; add(np.array(Q),[(0,1,2),(0,2,3)] if side>0 else [(0,2,1),(0,3,2)],.12,'iron')
                for u,v in ((0,1),(1,2),(2,3),(3,0)): tube([Q[u],Q[v]],'gold',.05,5,.66)
                l=[Q[3],Q[2],Q[2]+np.array([0,.12,.50*side]),Q[3]+np.array([0,.12,.50*side])]; add(np.array(l),[(0,1,2),(0,2,3)] if side>0 else [(0,2,1),(0,3,2)],.62,'coral'); add(np.array(l)-[0,.04,0],[(0,2,1),(0,3,2)] if side>0 else [(0,1,2),(0,2,3)],.35,'coral')
    # washed ashore round it: planks, moss and weed on the hull, sand banked against the planks
    G=lambda x,z:float(kit_h(x,z))
    for i,(x,z,l,w,a,tilt,up) in enumerate([(-22.0,15.9,2.5,.36,.42,.03,.03),(-21.1,16.7,1.5,.30,-.55,-.05,.10),(-22.9,13.2,1.3,.33,1.35,.10,.0),(-12.6,17.0,1.7,.38,.95,.06,.02),(-18.9,17.9,.8,.28,.1,-.04,.01),(-7.0,18.6,1.1,.30,-.75,.12,-.02),(-14.6,18.2,.55,.24,1.9,.0,.01),(9.9,16.2,1.4,.32,.25,.07,-.01)]): plank(x,G(x,z)+.05+up,z,l,w,a,tilt,40+i)
    for i in range(46):
        s_=.03+.80*i/45; best=None
        if sin(i*.9+1)*sin(i*.37)<-.12: continue
        for u in np.linspace(.02,.7,40):
            q=(M@np.append(hull(s_,u),1))[:3]; e=abs(q[1]-G(q[0],q[2])-.05)
            if best is None or e<best[0]: best=(e,q)
        q=best[1]; k=.6+.4*abs(sin(i*1.7)); leaves((q[0],q[1]+.02,q[2]+.16),.27*k,int(34*k),'ivy' if i%6 else 'gold',300+i,.11,.46,(1.25,.6,.9))
    return p
def kit_h(x,z): return ground('h',x,z)
