"""The lighthouse on the knoll: the title's tower (tools/atelier/title/beacon.py), smaller, whole all the way round."""
from land import *
from kit import *
import kit
AT=(12.6,-18.6); H=9.8; T=PLAN['knoll']['top']
def rad(h): t=h/H; return 2.32-.92*t+.34*max(0,1-t*4.5)**2+.04*sin(t*pi)
def build():
    p=start('light')
    with kit.at(AT[0],T-.06,AT[1]):
        drum((1.15,lambda h:3.02-.16*h),'keep',.4,22,1,.09,.52)
        lathe([(.86,2.8,.3),(.92,2.92,.6),(1.05,2.92,.88),(1.12,2.66,.6)],'trim',36)
        bands=7; y0=1.05; bh=(H-y0)/bands
        for b in range(bands):
            y=y0+b*bh; f=lambda t,y=y:rad(y+t)
            with kit.at(0,y,0):
                drum((bh,f),'plaster' if b%2==0 else 'coral',bh/3,20-b,200+b,.05,.6 if b%2==0 else .55,-.26)
                if b: lathe([(-.06,rad(y)+.02,.3),(-.04,rad(y)+.075,.65),(.04,rad(y)+.075,.9),(.06,rad(y)+.02,.6)],'gold',40)
        for i,(y,a) in enumerate([(3.55,-.5),(5.2,.42),(6.9,-.34),(8.45,.45),(4.4,pi-.3),(7.4,pi+.4),(5.9,pi/2),(6.3,-pi/2)]):
            with onwall(rad(y)-.02,a,y,-.08):
                window(.66,1.2,'trim','warm',.15,.2,point=.15)
                box((0,-.24,.3),(1.0,.26,.32),'wood',.55,.05); leaves((0,-.04,.33),.36,46,'ivy',600+i,.10,.5,(1.35,.55,.6)); leaves((0,.05,.38),.35,38,'blossom',620+i,.095,.62,(1.35,.5,.6))
                for s in (-1,1): box((s*.61,.6,.07),(.31,1.08,.08),'teal',.52,.03); box((s*.61,.38,.12),(.25,.055,.05),'teal',.78,.02); box((s*.61,.84,.12),(.25,.055,.05),'teal',.78,.02)
        with onwall(2.86,-.10,.14):      # the door, hero sized, under a tiled porch
            window(1.3,2.3,'trim','warm',.2,.26,point=.12,sill=False,bars=False,glow=.0)
            add(np.c_[arch_pts(1.26,2.26,8,.12),np.full(13,.09)],[(0,i+2,i+1) for i in range(11)],.45+.2*(np.arange(13)%2),'teal')
            for i in range(5): box((-.5+.25*i,1.05,.12),(.2,2.0,.06),'teal',.5+.08*sin(i*3),.02)
            with kit.at(0,1.35,.08): window(.4,.56,'gold','warm',.06,.12,point=0,sill=False)
            ball((.42,1.0,.2),.07,'gold',.85,8,6)
            for i in range(2): box((0,.0-.10*i,.55+.45*i),(2.3+.25*i,.16,.6),'path',.66+.05*sin(i*4),.05)
        for i in range(30):
            a=-1.35+.55*sin(i*1.7); y=.4+i*.17; q=rad(max(y,1.0))*1.02+(.62-.4*y if y<1.1 else 0); leaves((q*sin(a),y,q*cos(a)),.36-.006*i,40,'ivy',700+i,.10,.5,(.9,1,.5))
            if i%4==1: leaves((q*1.05*sin(a),y+.1,q*1.05*cos(a)),.22,22,'blossom',760+i,.09,.6,(.9,1,.5))
        y=H+.04; R=rad(H); G=.80
        for i in range(16):
            with onwall(R,i*tau/16,y-.8): box((0,.18,.08),(.2,.42,.26),'trim',.5,.04); box((0,.45,.18),(.23,.3,.46),'trim',.6,.04); box((0,.69,.31),(.25,.25,.7),'trim',.7,.04)
        lathe([(y-.03,R,.2),(y,R+G,.32),(y+.05,R+G+.1,.6),(y+.2,R+G+.1,.9),(y+.25,R+G,.8),(y+.25,.3,.7)],'plaster',44)
        lathe([(y+.07,R+G+.1,.5),(y+.1,R+G+.14,.8),(y+.16,R+G+.14,.9),(y+.2,R+G+.1,.6)],'gold',44)
        for i in range(20):
            a=i*tau/20
            with kit.at((R+G-.03)*sin(a),y+.25,(R+G-.03)*cos(a)): lathe([(0,.05,.4),(.1,.038,.5),(.25,.07,.8),(.42,.038,.6),(.74,.042,.7)],'iron',6)
        for yy,r in ((y+.47,.03),(y+.98,.055)): tube([((R+G-.03)*sin(a),yy,(R+G-.03)*cos(a)) for a in np.linspace(0,tau,45)],'gold',r,6,.65)
        # lamp room
        g=y+.25; LR=.98; LH=1.95
        lathe([(g,LR+.12,.35),(g+.3,LR+.12,.7),(g+.36,LR+.02,.8)],'teal',30)
        for i in range(10): a=(i+.5)*tau/10; tube([(LR*sin(a),g+.3,LR*cos(a)),(LR*sin(a),g+LH,LR*cos(a))],'iron',.045,5,.6)
        lathe([(g+.4,.4,.45),(g+.7,.62,.66),(g+1.05,.7,.92),(g+1.4,.62,.7),(g+1.72,.38,.5)],'warm',18,False,glow=.5)
        for q in (.42,1.72): lathe([(g+q-.05,.44,.4),(g+q+.03,.5,.8)],'gold',16)
        p.places['lamp']=list(world((0,g+1.05,0)))
        d=g+LH
        lathe([(d-.05,LR,.2),(d,LR+.36,.3),(d+.07,LR+.45,.65),(d+.16,LR+.43,.95),(d+.21,LR+.3,.6)],'gold',36)
        prof=[(d+.2+1.32*sin(t*pi/2)**.92,(LR+.3)*cos(t*pi/2)**.8+.09*(t>.95),.44+.28*t) for t in np.linspace(0,.97,12)]
        lathe(prof,'teal',40)
        for i in range(10): a=i*tau/10; tube([((r+.02)*sin(a),yy,(r+.02)*cos(a)) for yy,r,_ in prof],'gold',.04,5,.6)
        top=d+1.5
        lathe([(top-.12,.27,.4),(top,.3,.7),(top+.08,.15,.6),(top+.17,.1,.5),(top+.26,.24,.75),(top+.45,.27,.9),(top+.64,.15,.95),(top+.7,.04,.8),(top+1.6,.025,.8)],'gold',14)
        yv=top+1.1; tube([(-.42,yv,0),(.42,yv,0)],'gold',.022,5,.7)
        f=[(-.62,.0),(-.3,.2),(.1,.24),(.42,.1),(.72,.27),(.62,.0),(.72,-.27),(.42,-.1),(.1,-.2),(-.3,-.17)]; fv=np.array([(a*.8,yv+.34+b*.8,.03) for a,b in f]); FI=[(0,9,1),(1,9,2),(9,8,2),(8,7,2),(7,3,2),(7,5,3),(3,5,4),(7,6,5)]
        add(fv,FI,.8,'gold'); add(fv-[0,0,.06],[t[::-1] for t in FI],.6,'gold')
    SOL.append([*AT,3.1,0])
    # a low white fence round the knoll's rim, open at the steps, and a bench that looks out
    K=PLAN['knoll']; S=PLAN['steps']; last=None
    for i in range(44):
        a=i*tau/44; c,s=cos(a),sin(a); q=1/hypot(c/K['r'][0],s/K['r'][1])*(1+.05*sin(a*3+1)+.035*sin(a*5))-.62; x,z=K['at'][0]+c*q,K['at'][1]+s*q
        gap=hypot(x-S['to'][0],z-S['to'][1])<1.9
        if not gap:
            box((x,T+.36,z),(.17,.86,.17),'plaster',.66,.03,a,roll=.07*sin(i*7)); ball((x,T+.8,z),.085,'gold',.8,8,5)
            if last is not None:
                for h in (.28,.56): tube([(last[0]+(x-last[0])*u,T+h+.02*sin(i)*(1-u),last[1]+(z-last[1])*u) for u in (.09,.12,.5,.88,.91)],'plaster',.055,6,.7)   # the ends stop short of the post's middle, or they would bake black
        last=None if gap else (x,z)
    return p
SOL=[]
def porch():
    p=start('porch')
    with kit.at(AT[0],T-.06,AT[1]):
        with onwall(2.86,-.10,.14):
            for s in (-1,1): tube([(s*1.0,0,1.05),(s*1.0,2.3,1.05)],'wood',.085,7,.5); tube([(s*1.0,1.7,1.05),(s*.66,2.3,1.05)],'wood',.055,5,.5); SOL.append(list(world((s*1.0,0,1.05)))[::2]+[.16,0])
            tiles_plane((-1.4,2.32,1.5),(0,2.32,1.5),(0,3.2,0),(-1.25,3.2,0),'teal',5,5,9,.55,.07); tiles_plane((0,2.32,1.5),(1.4,2.32,1.5),(1.25,3.2,0),(0,3.2,0),'teal',5,5,10,.55,.07)
            box((0,2.26,1.45),(2.8,.12,.12),'gold',.65,.03)
            lantern((-1.0,1.75,1.4),.7,0); lantern((1.0,1.75,1.4),.7,0)
    return p
