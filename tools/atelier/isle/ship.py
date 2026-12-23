"""The broken front of a ship, heeled over and half buried in the beach."""
from land import *
from kit import *
import kit
AT=(-16.6,13.6); SOL=[[-19.4,13.4,1.7,0],[-17.2,13.5,1.9,0],[-14.9,13.3,1.55,0],[-13.0,13.0,.95,0],[-20.9,15.4,.5,0]]
L=8.4
def sec(s):   # half width, keel height, rail height, along x
    return 2.35*max(0,1-s**2.7)**.72*(.93+.07*s), .02+1.75*s**5, 2.35+2.1*s**2.3, -4.6+L*s+.55*s**3
def hull(s,u):   # u 0 keel .. 1 rail
    w,k,t,x=sec(s); b=w*(1-(1-u)**2.2)**.62; return np.array([x+.55*u*s**4,k+(t-k)*u**1.25,b])
def strip(s0,s1,u0,u1,side,pal,v,out=.0,th=.09,n=16,seed=0):
    r=np.random.default_rng(abs(seed)); A=[]; vv=[]
    for i,s in enumerate(np.linspace(s0,s1,n)):
        j=.012*sin(s*31+seed); p0,p1=hull(s,u0+.006),hull(s,u1-.006); nrm=np.array([0,-.35,1.]); q=[p0*[1,1,1]-nrm*th,p0+nrm*out,p0*.8+p1*.2+nrm*(out+.03+j),p0*.2+p1*.8+nrm*(out+.03+j),p1+nrm*out,p1-nrm*th]
        A.append([[a,b,c*side] for a,b,c in q]); g=.07*sin(s*17+seed*2.1)+.05*sin(s*41+seed); vv.append([v-.32,v-.10,v+g,v+.08+g,v+.20,v-.2])
    grid(np.array(A),np.array(vv),pal,False,False)
def build():
    p=start('ship'); r=np.random.default_rng(8)
    with kit.at(AT[0],-1.45,AT[1],yaw=.20,pitch=.30,roll=.13):
        rows=9
        for side in (1,-1):
            for j in range(rows):
                u0,u1=j/rows,(j+1)/rows; ragged=.02+.17*abs(sin(j*2.7+side))+.05*r.random()
                pal='teal' if j in (6,7) else 'wood'; v=.52+.05*sin(j*3) if pal=='wood' else .50
                gaps=[]
                if side>0 and j in (3,4): gaps=[(.30+.05*j,.46+.03*j)]
                if side>0 and j==5: gaps=[(.62,.70)]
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
        tube([(-6.4,-.02,0),(-4,.0,0),(0,.05,0),(2.4,.35,0),(3.5,1.3,0),(4.15,2.7,0),(4.55,4.2,0),(4.6,5.0,0),(4.25,5.5,0),(3.75,5.45,0),(3.62,5.1,0),(3.85,4.9,0)],'wood',[.2,.2,.2,.21,.22,.22,.21,.19,.17,.14,.11,.08],9,.5)   # keel and curled stem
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
        m=np.array([-.55,1.75,-.1]); tube([m+[0,-1.5,0],m,m+[-.10,1.5,.05],m+[-.28,3.1,.12]],'wood',[.27,.26,.23,.2],9,.55)
        for k in range(6): a=k*tau/6; tube([m+[-.28+.12*cos(a),3.0,.12+.12*sin(a)],m+[-.32+.17*cos(a),3.35+.32*r.random(),.13+.17*sin(a)]],'wood',.075,5,.72,.01)
        for y in (.35,2.2): lathe([(0,.3,.5),(.08,.32,.8),(.16,.3,.6)],'gold',12) if 0 else tube([m+[-.05*y+.29*cos(a),y,.29*sin(a)] for a in np.linspace(0,tau,14)],'gold',.05,5,.6)
        y0=m+[-.2,2.35,.25]; yard=[y0+[-1.9,.55,.9],y0,y0+[1.7,-.52,-.75]]; tube(yard,'wood',[.09,.13,.08],7,.55)
        rows_=[]; vv=[]
        for i in range(15):
            t=i/14; row=[]; q=[]
            for j in range(13):
                s=j/12; top=np.array(yard[0])*(1-t)+np.array(yard[2])*t if 0 else (np.array(yard[0])*(1-2*t)+np.array(yard[1])*2*t if t<.5 else np.array(yard[1])*(2-2*t)+np.array(yard[2])*(2*t-1))
                ln=(2.7-1.1*t+.55*sin(t*19)*(s>.7)-(.9 if .42<t<.60 else 0))*s; d=top+np.array([-.10*ln*sin(t*8),-ln*(.93-.10*s),.55*ln**.9*(.75+.4*sin(t*11+s*2))+.16*sin(t*14)]); row.append(d); q.append((.70 if int(t*7)%2 else .42)+.18*sin(t*22+s*3)-.12*s)
            rows_.append(row); vv.append(q)
        A=np.array(rows_); vv=np.array(vv)
        for i in range(14): grid(A[i:i+2],np.clip(vv[i:i+2]*0+(.66+.16*np.sin(np.arange(13)*.9+i*1.3)[None]),0,1),'plaster' if (i//2)%2 else 'coral',False,True)
        # ropes from the mast to the rail and the stem, a rope coil, a barrel and a chest wedged by the rail
        for a,b in ((m+[-.25,2.9,.1],np.array([4.45,4.9,0])),(m+[-.2,2.7,.1],hull(.45,1)*[1,1,-1]),(m+[-.2,2.7,.1],hull(.2,1)*[1,1,-1])): tube([a*(1-u)+b*u-[0,.35*sin(u*pi),0] for u in np.linspace(0,1,10)],'trim',.035,5,.6)
        b=hull(.52,.70)+[0,.08,-.55]
        with kit.at(*b): lathe([(0,.27,.35),(.2,.34,.55),(.42,.37,.62),(.64,.34,.6),(.84,.27,.5)],'wood',12); [lathe([(h-.04,.30+.05*(h>.2 and h<.7),.4),(h,.37-.05*abs(h-.42),.8),(h+.04,.30+.05*(h>.2 and h<.7),.5)],'gold',12) for h in (.16,.68)]; disc(.8,.26,'wood',.7,12)
        for q in range(4): tube([(1.9+(.34-.02*q)*cos(a),2.42+.07*q,.35+(.34-.02*q)*sin(a)) for a in np.linspace(0,tau,16)],'trim',.05,5,.62)
        # bowsprit with a lantern still burning under it
        tube([(3.4,3.35,0),(4.7,4.05,0),(6.6,4.9,.0)],'wood',[.19,.17,.10],8,.55); ball((6.66,4.94,0),.15,'gold',.8,9,6)
        for x,y in ((5.2,4.27),(5.95,4.6)): tube([(x+.02*cos(a),y+.17*sin(a),.17*cos(a)) for a in np.linspace(0,tau,12)],'gold',.04,5,.7)
        tube([(5.6,4.42,0),(5.6,4.05,0)],'iron',.03,5,.5); p.places['shiplamp']=list(world((5.6,3.55,0))); lantern((5.6,3.55,0),1.25,0)
        tube([(6.5,4.85,0),(5.6,3.0,.0),(4.4,2.2,0)],'iron',.035,5,.55)
    # washed ashore round it: planks, moss and weed on the hull, sand banked against the planks
    G=lambda x,z:float(kit_h(x,z))
    for i,(x,z,l,a) in enumerate([(-21.8,15.6,2.4,.5),(-20.6,16.7,1.7,-.35),(-22.4,13.6,1.5,1.2),(-13.4,16.6,1.3,.8),(-19.2,17.3,1.1,.1)]): box((x,G(x,z)+.06,z),(l,.12,.34),'wood',.62+.06*sin(i*3),.03,a,0,.04)
    for i in range(34):
        t=i/33; x=-20.9+8.3*t; z=15.45-1.4*t+.25*sin(i*2.1); leaves((x,G(x,z)+.12+.10*sin(i),z),.30+.14*abs(sin(i*1.7)),34,'ivy' if i%5 else 'gold',300+i,.12,.46,(1.2,.55,.9))
    return p
def kit_h(x,z): return ground('h',x,z)
