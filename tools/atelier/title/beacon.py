"""The lighthouse on its rock: the title's hero piece."""
from kit import *
from layout import *
H=14.2
def rad(h): t=h/H; return 3.05-1.25*t+.42*max(0,1-t*4.5)**2+.05*sin(t*pi)
def build():
    p=start('lighthouse'); X,Z=LIGHT; T=LIGHT_TOP
    def edge(a,r=6.4): k=1+.1*sin(a*2+.6)+.06*sin(a*5+2)+.03*sin(a*9); return r*1.12*k*sin(a),r*.92*k*cos(a)
    with at(X,0,Z):
        boulders(lambda a:edge(a,6.0),.6,T-.05,17,103,(1.5,2.3),3,v=.5,inset=.55)
        boulders(lambda a:edge(a,7.4),-1,2.9,18,105,(1.3,2.2),3,v=.45,inset=.5)
        boulders(lambda a:edge(a,9.2),-.9,1.0,17,108,(.7,1.4),2,v=.42,inset=.5)
        A=np.linspace(0,tau,120,endpoint=False); q=np.array([edge(a,6.35) for a in A]); rows=[];vv=[]
        for f,dy,d in [(.02,.4,0),(.25,.4,0),(.45,.38,0),(.62,.33,0),(.76,.26,0),(.87,.18,.0),(.95,.06,.03),(1.0,-.12,.06),(1.03,-.36,.0),(1.02,-.6,-.12),(.98,-.8,-.28)]:
            rag=.3*np.sin(A*19+1)*np.sin(A*7)-.2*np.sin(A*31); rows.append(np.c_[q[:,0]*f,T+dy+rag*(dy<-.3),q[:,1]*f]); vv.append(.54+d+0*A)
        P=np.array(rows); N=fbm(P.reshape(-1,3)*.9,3).reshape(P.shape[:2]); grid(P,np.array(vv)+.4*(N-.5),'grass',True,True)
        for i in range(70): a=i*tau/70; x,z=edge(a,6.45); leaves((x,T+.0,z),.34,18,'ivy',500+i,.15,.5)
        with at(-.2,T+.3,-.3):
            # stone foot, then the tower: big hand laid blocks in white and coral bands with thin gold lines
            with at(0,-.3,0): drum((1.5,lambda h:3.95-.18*h),'keep',.5,24,1,.1,.5)
            lathe([(1.12,3.72,.3),(1.2,3.86,.6),(1.36,3.86,.88),(1.44,3.5,.6)],'trim',36)
            bands=7; bh=(H-1.3)/bands
            for b in range(bands):
                y=1.35+b*bh; f=lambda t,y=y:rad(y+t)
                with at(0,y,0):
                    drum((bh,f),'plaster' if b%2==0 else 'coral',bh/4,22-b,200+b,.055,.6 if b%2==0 else .55,-.26)
                    if b: lathe([(-.07,rad(y)+.02,.3),(-.05,rad(y)+.09,.65),(.05,rad(y)+.09,.9),(.07,rad(y)+.02,.6)],'gold',40)
            # deep arched windows, each with a sill box of flowers, climbing round the tower
            for i,(y,a) in enumerate([(4.7,-.42),(7.0,.38),(9.3,-.3),(11.6,.42)]):
                with onwall(rad(y)-.02,a,y,-.08):
                    window(.78,1.45,'trim','warm',.17,.22,point=.15,lit=14)
                    box((0,-.28,.34),(1.15,.3,.36),'wood',.55,.05); leaves((0,-.05,.38),.42,46,'ivy',600+i,.11,.5,(1.35,.55,.6)); leaves((0,.05,.44),.4,34,'blossom',620+i,.1,.62,(1.35,.5,.6))
                    for s in (-1,1): box((s*.72,.72,.08),(.36,1.3,.09),'teal',.5,.03); box((s*.72,.45,.13),(.3,.06,.05),'teal',.75,.02); box((s*.72,1.0,.13),(.3,.06,.05),'teal',.75,.02)
            # door with a tiled porch
            with onwall(3.62,.12,.25):
                window(1.35,2.35,'trim','warm',.2,.26,point=.12,sill=False,bars=False,glow=.0)
                add(np.c_[arch_pts(1.3,2.3,8,.12),np.full(13,.09)],[(0,i+2,i+1) for i in range(11)],.45+.2*(np.arange(13)%2),'wood')
                for i in range(5): box((-.5+.25*i,1.05,.12),(.2,2.0,.06),'wood',.5+.08*sin(i*3),.02)
                window(.42,.55,'gold','warm',.05,.2,lit=0,sill=False) if 0 else None
                with at(0,1.35,.08): window(.4,.6,'gold','warm',.06,.12,point=0,sill=False,lit=4)
                ball((.42,1.0,.2),.07,'gold',.85,8,6)
                for s in (-1,1): tube([(s*1.05,0,1.1),(s*1.05,2.3,1.1)],'wood',.09,7,.5); tube([(s*1.05,1.7,1.1),(s*.7,2.3,1.1)],'wood',.06,5,.5)
                tiles_plane((-1.45,2.35,1.55),(0,2.35+.0,1.55),(0,3.3,0),(-1.3,3.3,0),'teal',4,4,9,.55,.07); tiles_plane((0,2.35,1.55),(1.45,2.35,1.55),(1.3,3.3,0),(0,3.3,0),'teal',4,4,10,.55,.07)
                box((0,2.28,1.5),(2.9,.12,.12),'gold',.65,.03)
                for i in range(4): box((0,-.05-.16*i,.6+.42*i),(2.5+.25*i,.2,.6),'path',.6+.05*sin(i*4),.05)
                lantern((-1.05,1.75,1.45),.72,12); lantern((1.05,1.75,1.45),.72,12)
            # ivy climbing the shaded foot of the tower
            for i in range(26):
                a=-1.25+.5*sin(i*1.7); y=.4+i*.24; leaves((rad(max(y,1.4))*1.01*sin(a),y,rad(max(y,1.4))*1.01*cos(a)),.42-.008*i,34,'ivy',700+i,.12,.46,(.9,1,.5))
            # gallery: corbels, a wide stone ring, gold rail with turned posts
            y=H+.05; R=rad(H)
            for i in range(18):
                with onwall(R,i*tau/18,y-.95):
                    box((0,.2,.1),(.24,.5,.3),'trim',.5,.05); box((0,.52,.22),(.27,.35,.55),'trim',.6,.05); box((0,.82,.38),(.3,.3,.86),'trim',.68,.05)
            lathe([(y-.03,R,.2),(y,R+1.0,.32),(y+.06,R+1.12,.6),(y+.24,R+1.12,.9),(y+.3,R+1.0,.8),(y+.3,.4,.7)],'plaster',44)
            lathe([(y+.08,R+1.12,.5),(y+.12,R+1.17,.8),(y+.2,R+1.17,.9),(y+.24,R+1.12,.6)],'gold',44)
            for i in range(22):
                a=i*tau/22
                with at((R+.98)*sin(a),y+.3,(R+.98)*cos(a)): lathe([(0,.06,.4),(.12,.045,.5),(.3,.085,.8),(.5,.045,.6),(.86,.05,.7)],'iron',6)
            for yy,r in ((y+.55,.035),(y+1.16,.065)): tube([((R+.98)*sin(a),yy,(R+.98)*cos(a)) for a in np.linspace(0,tau,45)],'gold',r,6,.65)
            for i in range(8):
                a=i*tau/8+.2; lantern(((R+1.05)*sin(a),y-.42,(R+1.05)*cos(a)),.5,5) if i in (0,1,2,5,6,7) else None
            # the lamp room: painted base, eight gold ribs, a big glass lens glowing inside
            g=y+.3; LR=1.42; LH=2.5
            drum((.62,lambda h:LR+.12),'coral',.31,14,400,.04,.58) if 0 else None
            with at(0,g,0): drum((.6,lambda h:LR+.1),'coral',.3,14,400,.04,.6)
            lathe([(g+.58,LR+.1,.4),(g+.62,LR+.2,.7),(g+.74,LR+.2,.95),(g+.78,LR,.6)],'gold',30)
            for i in range(10):
                a=(i+.5)*tau/10; tube([(LR*sin(a),g+.7,LR*cos(a)),(LR*sin(a),g+LH+.7,LR*cos(a))],'iron',.055,5,.5)
                b=a+tau/10; 
                for q in (.36,.68): tube([(LR*sin(a),g+.7+LH*q,LR*cos(a)),(LR*sin(b),g+.7+LH*q,LR*cos(b))],'iron',.03,4,.5)
            m=g+.7+LH/2
            lens=[(-1.05,.3,.2)]+[k for j in range(9) for k in ((-1.0+j*.22,.42+.36*cos((j-4)*.33),.45),(-.9+j*.22,.52+.36*cos((j-4)*.33),1.))]+[(1.08,.3,.4)]
            with at(0,m,0): lathe([(a,b*.92,.55+.45*c) for a,b,c in lens],'warm',16,False,glow=1); lathe([(-1.25,.6,.3),(-1.05,.5,.7)],'gold',14); lathe([(1.05,.5,.4),(1.25,.62,.8)],'gold',14)
            p.places['lamp']=list(world((0,m,0))); light((0,m,0),(1,.72,.36),420,.5)
            # dome: ribbed teal copper with gold seams, ball and a fish weather vane
            d=g+.7+LH
            lathe([(d-.05,LR,.2),(d,LR+.5,.3),(d+.08,LR+.62,.65),(d+.2,LR+.6,.95),(d+.26,LR+.42,.6)],'gold',36)
            prof=[(d+.24+1.75*sin(t*pi/2)**.92,(LR+.42)*cos(t*pi/2)**.8+.12*(t>.95),.42+.26*t) for t in np.linspace(0,.97,12)]
            lathe(prof,'teal',40)
            for i in range(10):
                a=i*tau/10; tube([((r+.02)*sin(a),yy,(r+.02)*cos(a)) for yy,r,_ in prof],'gold',.05,5,.6)
            top=d+2.0
            for i in range(6):
                a=i*tau/6+.35
                with onwall(LR+.3,a,d+.62,-.45): window(.3,.45,'gold','warm',.06,.14,point=0,sill=False,bars=False)
            lathe([(top-.15,.36,.4),(top,.4,.7),(top+.1,.2,.6),(top+.22,.14,.5),(top+.34,.32,.75),(top+.6,.36,.9),(top+.84,.2,.95),(top+.9,.05,.8),(top+2.1,.03,.8)],'gold',14)
            yv=top+1.45; tube([(-.55,yv,0),(.55,yv,0)],'gold',.028,5,.7)
            f=[(-.62,.0),(-.3,.2),(.1,.24),(.42,.1),(.72,.27),(.62,.0),(.72,-.27),(.42,-.1),(.1,-.2),(-.3,-.17)]; fv=np.array([(a,yv+.42+b,.03) for a,b in f]); FI=[(0,8,1) if 0 else (0,9,1),(1,9,2),(9,8,2),(8,7,2),(7,3,2),(7,5,3),(3,5,4),(7,6,5)]
            add(fv,FI,.8,'gold'); add(fv-[0,0,.06],[t[::-1] for t in FI],.6,'gold')
        # the keeper's cottage, leaning a little
        with at(-4.35,T+.22,1.25,.34,.94):
            w,dp,h=1.55,1.25,1.75
            for yaw,L,z in ((0,w*2,dp),(pi/2,dp*2,w),(-pi/2,dp*2,w)):
                with at(z*sin(yaw),0,z*cos(yaw),yaw): flatwall(L,h,'plaster',.36,.62,int(800+yaw*9),.04,.56); flatwall(L,.4,'keep',.4,.5,820,.12,.5)
            with at(0,h,dp):
                for j in range(5):
                    with at(0,j*.3,0): flatwall(2*w*(1-(j+.5)/5.4),.3,'plaster',.3,.5,830+j,.04,.58)
            with at(0,0,-dp): grid([[(w,0,0),(-w,0,0)],[(w,h,0),(-w,h,0)]],.3,'plaster')
            for s in (-1,1): box((s*w,h/2,dp),(.2,h,.2),'wood',.5,.04)
            tiles_plane((-w-.4,h-.32,dp+.4),(-w-.4,h-.32,-dp-.3),(0,h+1.72,-dp-.3),(0,h+1.72,dp+.4),'rose',7,8,51,.52,.08); tiles_plane((w+.4,h-.32,-dp-.3),(w+.4,h-.32,dp+.4),(0,h+1.72,dp+.4),(0,h+1.72,-dp-.3),'rose',7,8,52,.52,.08)
            for s in (-1,1): tube([(s*(w+.44),h-.36,dp+.42),(0,h+1.76,dp+.42)],'wood',.075,6,.55)
            with at(-.72,.55,dp+.04): window(.62,.85,'wood','warm',.1,.12,point=0,lit=10)
            with at(0,h+.42,dp+.04): window(.4,.55,'wood','warm',.08,.1,point=0,lit=4)
            with at(.62,0,dp+.04): window(.72,1.45,'wood','coral',.12,.12,point=0,bars=False,sill=False,glow=0); ball((.2,.7,.12),.045,'gold',.9,6,5)
            with at(w+.02,.6,-.1,pi/2): window(.55,.8,'wood','warm',.1,.1,point=0,lit=8)
            box((.75,h+1.45,-.35),(.55,1.5,.55),'keep',.5,.07); box((.75,h+2.22,-.35),(.72,.18,.72),'trim',.65,.05); p.places['chimney']=list(world((.75,h+2.35,-.35)))
            lantern((1.32,1.25,dp+.3),.62,8); leaves((-.72,.42,dp+.24),.34,40,'blossom',840,.09,.6,(1.3,.5,.6)); leaves((-1.7,.15,dp+.2),.5,70,'ivy',841,.12,.5); leaves((1.75,.12,dp),.45,60,'ivy',842,.12,.5)
        # path, steps cut down the rock to a tiny landing, fence, garden
        for i in range(13):
            t=i/12; x=.35-1.2*t+.35*sin(t*6); z=4.0+1.5*t; 
            if z<5.4: box((x,T+.42-.12*t,z),(1.15,.12,.36),'path',.6+.07*sin(i*5),.05,.2*sin(i*2))
        for i in range(12): t=i/11; box((-.9-2.6*t,T-.02-4.3*t,6.0+1.55*sin(t*2.2)),(1.05,.3,.7),'path',.6+.06*sin(i*4),.06,-.5+.1*sin(i*3))
        for i in range(12):
            t=i/11; x,y,z=-.4-2.6*t,T+.12-4.3*t,6.45+1.55*sin(t*2.2)
            if i%2==0: tube([(x,y-.4,z),(x,y+.75,z)],'wood',.06,5,.5); ball((x,y+.8,z),.09,'gold',.8,6,5)
        tube([(-.4-2.6*t,T+.76-4.3*t+.0-.09*abs(sin(t*5*pi)),6.45+1.55*sin(t*2.2)) for t in np.linspace(0,.91,26)],'trim',.03,4,.6)
        for i in range(7): box((-5.6-.0*i+.46*i-1.0,.42,7.6),(.42,.13,1.5),'wood',.5+.08*sin(i*4),.03)
        for x in (-6.7,-3.9):
            for z in (6.95,8.25): tube([(x,-.8,z),(x,.95,z)],'wood',.12,7,.45)
        lamppost((-6.55,.45,6.95),1.5,0,.8,16); 
        for i in range(15):
            a=.75+i*.13; x,z=edge(a,5.75); 
            with at(x,T+.12,z,a): box((0,.42,0),(.14,.85,.1),'trim',.55,.03,roll=.1*sin(i*7)); box((0,.92,0),(.1,.14,.08),'trim',.8,.03); box((.36,.55,0),(.75,.08,.05),'trim',.6,.02); box((.36,.28,0),(.75,.08,.05),'trim',.5,.02)
        for i in range(26):
            a=.5+i*.11; x,z=edge(a,5.2-.6*(i%3)); leaves((x,T+.32,z),.34,44,['ivy','blossom','ivy','gold'][i%4],900+i,.1,.56,(1.1,.7,1))
        tree((4.4,T+.2,-1.8),.6,71)
        lamppost((2.6,T+.3,3.6),1.7,.0,.8,18)
        for i,(x,z,s) in enumerate([(10.8,3.5,.9),(-11,4.5,.8),(-8.8,8.6,.55),(7.5,8.2,.7),(12.5,-1,1.2)]): rock((x,.1,z),(s*1.3,s*.9,s),1300+i,3,v=.42)
    return p
