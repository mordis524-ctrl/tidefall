"""The Rogue's four buttons. python3 rogue.py twinstrike,venomcloud,shadowstep,nightfall 1024 56   then marble.py as in the README."""
from mage import *
W=GLOW['rogue']
def night(at=(0,0),halo='#d0407c',hk=.55,hr=.9):back('#3f1c4c','#210e33','#0c0619',halo,at,hk,hr)
def dagger(o,ang,L,z,s=.8):
    """slim, straight, with a long point"""
    a=math.radians(ang);d=Vector((C(a),S(a),0));o=Vector((*o,z));side=Vector((S(a),-C(a),0))
    tn=[*np.linspace(0,.60,8),.68,.76,.84,.90,.95,.98,1.0];pts=[o+d*L*float(t) for t in tn]
    def w(i):t=tn[int(round(i*(len(tn)-1)))];p=max(0,(t-.55)/.45);return (.080-.012*t)*(1-p**1.7)+.0012
    blade('blade',pts,w,.05,paint('steel',['#1a0f33','#4a3a80','#8f8cc8','#d6d6f4','#ffffff'],.28,.2,edge='#ffffff',noise=.035,band=.15,lift=.07,rim='#ff8fb8',self=.30),sec=FULLER,thin=.06,line=.015)
    n=len(tn)-1;tube('edge',[p+side*w(q/n) for q,p in enumerate(pts)],[.008]*(n+1),glow('edge','#ffe0ec',1.2),8,line=0)
    g=paint('gold',GOLD,.28,.35,edge='#fff6cf',noise=.05);h=paint('wrap',['#200a2a','#4a1746','#8a2f6a','#c8609a','#ffb0d0'],.6,noise=.16,scale=14);x=side
    tube('guard',[o+x*.19*s*t-d*(.10*abs(t)**2)*s for t in np.linspace(-1,1,13).tolist()],[(.050-.022*abs(t)**2)*s for t in np.linspace(-1,1,13)],g,10,bevel=0,line=.013)
    ball('jewel',o+Vector((0,0,.07*s)),.056*s,paint('gem',['#4a0a30','#a01858','#f0508c','#ffa8c8','#ffffff'],.12,edge='#ffffff',self=.5),line=.010)
    e=o-d*.38*s;tube('grip',[o-d*.03*s,o-d*.2*s,e],[.044*s,.052*s,.042*s],h,14,line=.013)
    for i in range(5):c=o-d*(.075+i*.066)*s;tube(f'wr{i}',[c-d*.013*s,c+d*.013*s],[.060*s]*2,h,14,line=.006)
    ball('pommel',e-d*.045*s,.070*s,g,line=.013)
def twinstrike():
    studio('#ff8fb8');night((.1,.05),'#a83070',.42,.85)
    def arc(r0,r1,a0,a1,z,cx,cy):
        def f(u,v):
            t=math.radians(a0+(a1-a0)*u);th=(math.sin(PI*min(1,u*.93)**1.7)**.8)*(r1-r0);r=r1-(1-v)*th;return (cx+r*C(t),cy+r*S(t),z)
        return f
    sweep('s1',arc(.66,.94,-150,28,-.30,-.02,.02),W,strength=1.08,fade=(.02,.40,.98,1.06),streak=8)
    sweep('s2',arc(.62,.88,-60,92,-.38,-.02,.0),(W[1],W[2],'#8a2060'),strength=1.,fade=(.02,.45,.98,1.06),streak=8,seed=4,dens=.9)
    dagger((.235,-.375),108,1.13,-.02,.95);dagger((-.36,-.31),37,1.15,.22,.95)
    shards([((px,py,.4),(dx,dy,0),l,.022) for px,py,dx,dy,l in ((.70,-.30,.5,1,.15),(.44,-.70,1,.6,.13),(-.62,.02,.5,1,.12),(.02,-.76,1,.1,.12))],glow('sp',W[0],1.3))
def venomcloud():
    studio('#ff8fb8');night((.05,.0),'#3f8a3a',.55,.9)
    P=pivot((0,0,-16),(-.03,-.10,.12),1.16);G=['#0c3a2a','#1f7a34','#5cc93a','#b8f25a','#f4ffc0']
    fume=paint('fume',G,.9,noise=.10,scale=3,rim='#ffa0c8',edge='#f4ffc0',self=.34,lift=.0);fumb=paint('fumb',G,.9,noise=.10,scale=3,rim='#ff8fb8',self=.22,lift=-.20)
    GAS=['#0f4a2c','#2c8f36','#74d63e','#c8f86a','#f6ffc8']
    for i,(x,y,r) in enumerate(((-.52,-.26,.32),(.54,-.20,.33),(-.28,-.40,.34),(.32,-.36,.36))):mist(f'b{i}',(x,y,-.55+.01*i),r,GAS[:4],.85,i+1.,1.2)
    # vial: liquid, glass skin, neck, lip
    prof=[(.02,-.40),(.17,-.385),(.29,-.30),(.355,-.17),(.365,-.05),(.32,.07),(.22,.165),(.125,.225),(.105,.30),(.105,.42)]
    hs=np.array([h for r,h in prof]);rs=np.array([r for r,h in prof]);from scipy.interpolate import PchipInterpolator as PI_
    tt=np.arange(len(hs));T_=np.linspace(0,len(hs)-1,60);prof=[(float(a),float(b)) for a,b in zip(PI_(tt,rs)(T_),PI_(tt,hs)(T_))]
    liq=[(max(r-.03,.002),h) for r,h in prof if h<.0]+[(.325,.0),(.002,.005)]
    k=N('liquid');co=k.n('TexCoord').outputs['Object'];lw=k.n('LayerWeight',ins={'Blend':.5}).outputs['Facing'];y=k.n('SeparateXYZ',ins={0:co}).outputs[1]
    no=k.n('TexNoise',ins={'Vector':co,'Scale':3.2,'Detail':2.,'Distortion':1.4}).outputs[0]
    f=k.math('ADD',k.math('MULTIPLY',lw,.75),k.math('ADD',k.math('MULTIPLY',y,-.35),k.math('MULTIPLY',k.math('SUBTRACT',no,.5),.55)))
    m=k.end(k.n('Emission',ins={'Color':k.ramp(f,[(.05,'#f2ffb0'),(.30,'#a8f03c'),(.58,'#3cae2e'),(.95,'#0d5a34')]),'Strength':.95}).outputs[0])
    lathe('liquid',liq,m,(0,0,0),(0,1,0),64,par=P,line=0,caps=False)
    q=N('skin');fw=q.n('LayerWeight',ins={'Blend':.35}).outputs['Facing'];sk=q.end(q.n('MixShader',ins={0:q.ramp(fw,[(.30,(.05,.05,.05,1)),(.95,(.85,.85,.85,1))],'EASE'),1:q.n('BsdfTransparent').outputs[0],2:q.n('Emission',ins={'Color':lin('#e8d8ff'),'Strength':.8}).outputs[0]}).outputs[0])
    INK.append(INK[0]);o=lathe('glass',prof,sk,(0,0,0),(0,1,0),64,par=P,line=.018,caps=False)
    g=paint('gold',GOLD,.28,.35,edge='#fff6cf',noise=.05)
    lathe('lip',[(.10,.40),(.15,.40),(.165,.44),(.15,.48),(.10,.48)],g,(0,0,0),(0,1,0),40,par=P,line=.013)
    lathe('band',[(.105,.24),(.135,.24),(.135,.29),(.105,.29)],g,(0,0,0),(0,1,0),40,par=P,line=.012)
    for i,(x,yy,r) in enumerate(((-.12,-.10,.040),(.10,-.20,.055),(.02,-.05,.028),(-.05,-.27,.032),(.17,-.06,.024))):ball(f'bub{i}',(x,yy,.36),r,glow('bub','#f2ffc0',.95),par=P,line=0)
    # the poison boils out of the neck and lies around the foot
    for i,(x,y,r) in enumerate(((.13,.47,.15),(.24,.60,.20),(.42,.66,.24),(.56,.52,.22),(.63,.33,.18))):mist(f'n{i}',(x,y,.30+.01*i),r,GAS[1:],1.,i+11.,1.1,.6)
    for i,(x,y,r) in enumerate(((-.52,-.50,.25),(-.26,-.58,.28),(.06,-.60,.29),(.36,-.55,.28),(.58,-.40,.21))):mist(f'f{i}',(x,y,.55+.01*i),r,GAS[1:],.95,i+21.,1.25,.6)
def rosy(at,r0,r1,z=-.9,s=.82):
    """a rose glow for a dark shape to stand against"""
    k=N('sky');co=k.n('TexCoord').outputs['Object'];r=k.n('VectorMath',operation='LENGTH',ins={0:k.n('VectorMath',operation='SUBTRACT',ins={0:co,1:(*at,z)}).outputs[0]}).outputs['Value']
    m=k.end(k.n('MixShader',ins={0:k.ramp(r,[(r0,(1,1,1,1)),(r1,(0,0,0,1))],'EASE'),1:k.n('BsdfTransparent').outputs[0],2:k.n('Emission',ins={'Color':k.ramp(r,[(0,'#ffd6e6'),(.30,'#ff9cc2'),(.62,'#d8407e')]),'Strength':s}).outputs[0]}).outputs[0])
    obj('sky',[(-1.2,-1.2,z),(1.2,-1.2,z),(1.2,1.2,z),(-1.2,1.2,z)],[(0,1,2,3)],m,line=0)
def shadowstep():
    studio('#ff9ac4');night((.1,.1),'#e04a86',.55,.9);rosy((.14,.18),.30,.74,s=.72)
    CL=['#140722','#2f1040','#5f2468','#ad4f92','#ffb8d8'];cl=paint('cloth',CL,.8,noise=.07,scale=3,rim='#ffb0d0',rimk=1.1,edge='#ffd0e4',self=.28,lift=-.10)
    c=Vector((.16,.26,0));parts=[];n=40;sg=64;v=[];f=[]
    # the cowl: a peak that tips back, full sides, a neck
    for i in range(n+1):
        u=i/n;r=float(np.interp(u,[0,.05,.15,.32,.50,.68,.84,1],[.004,.085,.215,.335,.375,.355,.31,.29]));y=float(np.interp(u,[0,1],[.55,-.40]));lx=-.12*(1-u)**2.4
        for j in range(sg):t=2*PI*j/sg;v.append((c.x+lx+r*C(t),c.y+y,r*S(t)*.80-.05))
    for i in range(n):
        for j in range(sg):f.append((i*sg+j,i*sg+(j+1)%sg,(i+1)*sg+(j+1)%sg,(i+1)*sg+j))
    f+=[tuple(range(sg)),tuple(range(n*sg,(n+1)*sg))[::-1]];parts.append(obj('shell',v,f,cl,True,line=0))
    # the cloak: one piece of cloth that sweeps down and away, with deep folds and a torn hem
    path=[Vector(p) for p in ((c.x,c.y-.22,-.04),(c.x-.01,c.y-.40,-.04),(c.x-.08,c.y-.60,-.02),(c.x-.22,c.y-.80,.0),(c.x-.42,c.y-.97,.0))]
    def cr(t):
        t=float(t)*(len(path)-1);i=min(int(t),len(path)-2);f_=t-i;a,b,c_,d=(path[max(0,min(len(path)-1,i+q))] for q in (-1,0,1,2));return b+.5*f_*(c_-a+f_*(2*a-5*b+4*c_-d+f_*(3*(b-c_)+d-a)))
    n=46;sg=120;v=[];f=[]
    for i in range(n+1):
        u=i/n;p=cr(u);d=(cr(min(1,u+.02))-cr(max(0,u-.02))).normalized();s_=Vector((-d.y,d.x,0));w=float(np.interp(u,[0,.10,.30,.55,.80,1],[.27,.34,.45,.49,.49,.46]));dp=float(np.interp(u,[0,.2,1],[.24,.30,.26]))
        for j in range(sg):
            t=2*PI*j/sg;fo=1+.17*min(1,u*1.6)*C(t*11+1.5*S(u*3)+.6);tr=abs(((t*11/(2*PI)*1.0+.1)%1)*2-1);hem=(.34*tr-.10)*max(0,(u-.55)/.45)**1.2*(1+.45*S(t*3+1))
            v.append(p+s_*w*C(t)*(1+.03*C(t*11))+Vector((0,0,1))*dp*S(t)*fo+d*hem)
    for i in range(n):
        for j in range(sg):f.append((i*sg+j,i*sg+(j+1)%sg,(i+1)*sg+(j+1)%sg,(i+1)*sg+j))
    f+=[tuple(range(sg)),tuple(range(n*sg,(n+1)*sg))[::-1]];parts.append(obj('cape',v,f,cl,True,line=0))
    fuse('cloak',parts,cl,.0115,.020,4)
    SM=['#2a0c38','#6a2a6e','#c25a98','#ffb0d0']
    for i,(x,y,r) in enumerate(((-.58,-.50,.28),(-.38,-.64,.28),(-.08,-.74,.25),(-.68,-.24,.20))):mist(f'm{i}',(x,y,.50+.01*i),r,SM,.92,i+3.,1.2,.7)
    for i,(x,y,r) in enumerate(((-.62,-.18,.30),(.60,-.50,.30))):mist(f'mb{i}',(x,y,-.6+.01*i),r,SM,.7,i+9.,1.3,.7)
    def al(t,k=1.):
        x=.245*k*S(t);y=.335*k*C(t);x*=1-.34*max(0,C(t))**1.4;return x,(y*1.10 if y>0 else y*.92)
    zf=lambda x,y:.335-.62*x*x-.16*y*y-.10*max(0,y)
    ox,oy=c.x+.015,c.y-.02
    hole=N('hole');yy=hole.math('ADD',hole.n('SeparateXYZ',ins={0:hole.n('TexCoord').outputs['Object']}).outputs[1],-c.y);hm=hole.end(hole.n('Emission',ins={'Color':hole.ramp(hole.math('ADD',hole.math('MULTIPLY',yy,1.4),.55),[(.02,'#a02a68'),(.32,'#3a1038'),(.62,'#0c0416')])}).outputs[0])
    obj('hole',[(ox+x,oy+y,zf(x,y)) for x,y in [al(2*PI*i/64) for i in range(64)]],[tuple(range(64))],hm,line=.012)
    fold=paint('fold',['#5f2468','#a8408a','#e070ac','#ffb0d0','#ffe6f0'],.8,noise=.06,scale=3,rim='#ffb0d0',edge='#ffffff',self=.40,lift=.05)
    tube('brim',[(ox+x,oy+y,zf(x,y)) for x,y in [al(2*PI*(i+.0)/64+PI,1.02) for i in range(65)]],.034,fold,14,caps=False,line=.012)
    g=paint('gold',GOLD,.28,.35,edge='#fff6cf',noise=.05);ball('clasp',(ox,oy-.35,.36),.066,g,line=.013);ball('claspgem',(ox,oy-.35,.42),.036,paint('gem',['#4a0a30','#a01858','#f0508c','#ffa8c8','#ffffff'],.12,edge='#ffffff',self=.6),line=0)
    shards([((px,py,.3),(1,.25,0),l,.020) for px,py,l in ((-.62,.10,.14),(-.34,-.86,.12),(.66,-.34,.13),(-.86,-.30,.10))],glow('sp',W[0],1.3))
def nightfall():
    studio('#ff8fb8');night((.04,.08),'#ff5a98',.85,.95)
    # a rose glow the dark moon stands against
    k=N('sky');co=k.n('TexCoord').outputs['Object'];r=k.n('VectorMath',operation='LENGTH',ins={0:k.n('VectorMath',operation='SUBTRACT',ins={0:co,1:(.05,.07,-.9)}).outputs[0]}).outputs['Value']
    m=k.end(k.n('MixShader',ins={0:k.ramp(r,[(.50,(1,1,1,1)),(.66,(0,0,0,1))],'EASE'),1:k.n('BsdfTransparent').outputs[0],2:k.n('Emission',ins={'Color':k.ramp(r,[(0,'#ffd6e6'),(.35,'#ff8fb8'),(.62,'#d8407e')]),'Strength':.82}).outputs[0]}).outputs[0])
    obj('sky',[(-1,-1,-.9),(1.1,-1,-.9),(1.1,1.1,-.9),(-1,1.1,-.9)],[(0,1,2,3)],m,line=0)
    D=['#120520','#2c0f3c','#5a2264','#a84a90','#ffb0d4'];dk=paint('moon',D,.45,noise=.10,scale=5,rim='#ffb0d0',rimk=1.1,edge='#ffc8de',self=.30,lift=-.06)
    # crescent, open to the upper right
    n=60;cx,cy,R=-.02,.05,.56;a0,a1=math.radians(68),math.radians(382);v=[];f=[];sg=18;parts=[]
    pts=[];rr=[]
    for i in range(n+1):
        u=i/n;t=a0+(a1-a0)*u;w=.215*math.sin(PI*u)**.72+.003;pts.append(((cx+(R-w*.92+.0)*C(t)),(cy+(R-w*.92)*S(t)),0));rr.append(w)
    parts.append(tube('cres',pts,rr,dk,24,line=0))
    for i,(x,y0,L,r) in enumerate(((-.36,-.26,.40,.095),(-.12,-.40,.52,.125),(.20,-.38,.30,.095))):parts.append(tongue(f'd{i}',[(x,y0+.12,.02),(x,y0-.02,.04),(x+.01,y0-L*.5,.04),(x,y0-L,.02)],r,dk,line=0,pw=.7))
    fuse('moon',parts,dk,.0125,.020,14)
    for i,(x,y,r_) in enumerate(((-.36,-.76,.034),(.20,-.79,.036))):ball(f'drop{i}',(x,y,.05),r_,dk,line=.013)
    def star(x,y,r,z=.2,mt=glow('st','#fff2f8',1.3)):
        p=[];
        for i in range(8):q=r if i%2==0 else r*.26;t=PI*i/4+PI/2;p.append((x+q*C(t),y+q*S(t)))
        slab('star',p,z,.01,mt,line=0,bevel=0)
    star(.22,.20,.17);star(.44,.44,.085);star(.03,.40,.065)
if __name__=='__main__':run(globals())
