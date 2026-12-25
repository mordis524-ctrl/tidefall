"""The Summoner's four buttons. python3 summoner.py briarlash,packsignal,guardianbond,wildheartbloom 1024 56   then marble.py as in the README."""
from ranger import *
W=GLOW['summoner'];VINE=['#0c3a34','#17705a','#35b083','#8ff0b4','#eaffd8']
def grove(at=(0,0),halo='#1fae86',hk=.50,hr=.9):back('#1d4a56','#102a3c','#070f1c',halo,at,hk,hr)
def vein():return paint('vine',VINE,.5,noise=.12,scale=7,rim='#c8ffe8',edge='#f0ffe0',self=.34,lift=.04)
def leaf2(name,o,ang,L,wd,z,mat,tilt=0.):
    t=math.radians(ang);d=Vector((C(t),S(t),0));x=Vector((-S(t),C(t),0));o=Vector((*o,z))
    leafshape(name,[o,o+d*L*.35+x*L*.06+Vector((0,0,.04)),o+d*L*.7+x*L*.05+Vector((0,0,.03+tilt)),o+d*L+Vector((0,0,tilt))],wd,mat,.013,.035)
def briarlash():
    studio('#a0ffd8');back('#24406a','#121f44','#080d20','#1c8f8a',(.1,.0),.45,.95);vm=paint('vine',['#1f6a1c','#4fae28','#98e03c','#dcff7a','#ffffdc'],.45,noise=.12,scale=7,rim='#a0ffe0',edge='#ffffe0',self=.40,lift=.06);th=paint('thorn',['#5a1238','#a82a54','#f0607a','#ffb8a8','#fff4e8'],.35,edge='#ffffff',self=.42,noise=.05);lf=paint('leaf',['#3f8a1e','#7cc428','#b8ec3e','#e8ff7a','#ffffdc'],.45,noise=.06,edge='#ffffe0',rim='#f0ffb0',self=.38)
    # a whip of briar: thick at the hand, one big loop, then the tip cracks up and out
    P=smooth([(-.60,-.60,.0),(-.34,-.56,.02),(.02,-.62,.04),(.40,-.50,.08),(.56,-.12,.16),(.38,.24,.28),(.0,.30,.36),(-.26,.06,.36),(-.14,-.22,.28),(.14,-.24,.16),(.24,.02,.0),(.14,.36,-.12),(.20,.64,-.14),(.44,.74,-.10),(.62,.58,-.05)],180)
    n=len(P);rad=[(.098*(1-(i/(n-1))**1.5)+.016) for i in range(n)];tube('vine',P,rad,vm,20,line=.018)
    # a leather grip on the hand end
    h=paint('grip',LEATHER,.6,noise=.16,scale=14);g=paint('gold',GOLD,.28,.35,edge='#fff6cf',noise=.05);d0=(P[4]-P[0]).normalized()
    tube('grip',[P[0]-d0*.02,P[5],P[13]],[.128,.136,.134],h,18,line=.016)
    for i in range(1,12,3):tube(f'gw{i}',[P[i],P[i+1]],[.146]*2,h,18,line=.007)
    tube('ring',[P[13],P[15]],[.152]*2,g,18,line=.012);ball('pom',P[0]-d0*.04,.130,g,line=.014)
    k=0
    for i in range(24,n-10,9):
        d=(P[i+1]-P[i-1]).normalized();x=d.cross(Vector((0,0,1))).normalized();q=1 if k%2 else -1;k+=1;r=rad[i]
        o=P[i]+x*q*r*.72+Vector((0,0,r*.25));L=.085+r*1.25
        tube(f'th{i}',smooth([o,o+x*q*L*.55+d*L*.12,o+x*q*L+d*L*.50],8),[r*.50*(1-t)**.9+.002 for t in np.linspace(0,1,8)],th,12,line=.011)
    for i,(k_,a_,L) in enumerate(((60,0,.27),(92,130,.24),(146,190,.22))):leaf2(f'lf{i}',tuple(P[k_][:2]),a_,L,.070,P[k_].z+.06,lf)
    def crack(u,v):t=math.radians(150-150*u);r=.20+.10*v*S(PI*u);return (.56+r*C(t)*1.0,.56+r*S(t),-.2)
    sweep('crack',crack,W,strength=1.1,streak=4,fade=(0,.3,.8,1.02),n=60)
    shards([((px,py,.4),(dx,dy,0),l,.022) for px,py,dx,dy,l in ((.80,.44,1,-.5,.12),(.62,.86,.3,1,.10),(-.52,.10,1,.6,.12),(.76,-.44,.6,-1,.12),(-.30,-.80,1,.1,.12))],glow('sp',W[0],1.3))
def packsignal():
    studio('#a0ffd8');grove((.0,-.05),'#2fe0a8',.70,.95)
    JD=['#0b5a55','#14a07e','#3fe0a0','#b0ffd0','#ffffff'];sp=paint('spirit',JD,.35,noise=.10,scale=3,rim='#e0fff2',rimk=1.,edge='#ffffff',self=.55,lift=.06)
    # flames of the spirit rising behind the print
    fl=grad('sf',(0,-.7,0),(0,.95,0),[(0,'#0f7a68'),(.45,'#1fb890'),(.8,'#7dffbf'),(1,'#e8fff2')],.72);o=[orb('fb',(0,-.20,-.55),.56,fl,line=0),orb('fb2',(-.30,-.34,-.55),.36,fl,line=0),orb('fb3',(.30,-.34,-.55),.36,fl,line=0)]
    for i,(x0,x1,x2,y2,r) in enumerate(((-.40,-.62,-.52,.50,.20),(-.20,-.30,-.12,.86,.22),(.10,.02,.18,.93,.22),(.34,.50,.40,.72,.20),(.46,.72,.72,.34,.15))):o.append(tongue(f'f{i}',[(x0,-.30,-.55),(x1,.05,-.55),((x1+x2)/2+.05,(y2)*.62,-.55),(x2,y2,-.55)],r,fl,line=0,pw=.9))
    fuse('spiritfire',o,fl,.0145,.016,6)
    def bean(name,at,rx,ry,rz,rot=0.,m=sp):
        a=math.radians(rot);v=[];f=[];n=26;sg=48
        for i in range(n+1):
            for j in range(sg):
                p=PI*i/n;q=2*PI*j/sg;x=rx*S(p)*C(q);y=ry*C(p)*1.;z=rz*S(p)*S(q);x*=1-.18*(y/ry);v.append((at[0]+x*C(a)-y*S(a),at[1]+x*S(a)+y*C(a),at[2]+z))
        for i in range(n):
            for j in range(sg):f.append((i*sg+j,i*sg+(j+1)%sg,(i+1)*sg+(j+1)%sg,(i+1)*sg+j))
        return obj(name,v,f,m,True,line=0)
    def solo(o):return fuse(o.name+'x',[o],sp,.0125,.020,2)
    for i,(x,y,rx,ry,r) in enumerate(((-.50,.00,.135,.195,24),(-.185,.30,.150,.215,8),(.185,.30,.150,.215,-8),(.50,.00,.135,.195,-24))):
        solo(bean(f'toe{i}',(x,y,.12),rx,ry,.12,r));a=math.radians(90+r);o_=Vector((x+(ry+.035)*C(a),y+(ry+.035)*S(a),.12));d=Vector((C(a),S(a),0))
        crystal(f'claw{i}',o_-d*.015,d,.165,.046,paint('claw',['#5a9a8a','#a8e0c8','#e8fff0','#ffffff','#ffffff'],.3,self=.45,edge='#ffffff'),0,.012)
    pad=[bean('p0',(0,-.36,.14),.27,.25,.16),bean('p1',(-.20,-.46,.12),.185,.165,.14,20),bean('p2',(.20,-.46,.12),.185,.165,.14,-20),bean('p3',(0,-.26,.13),.20,.19,.15)];fuse('pad',pad,sp,.0125,.020,8)
    shards([((px,py,.4),(0,1,0),l,.022) for px,py,l in ((-.72,-.34,.13),(.74,-.36,.14),(.62,.52,.12),(.0,.70,.12))],glow('sp',W[0],1.3))
def guardianbond():
    studio('#a0ffd8');grove((.0,.0),'#22b890',.60,.95)
    wd=paint('wood',['#5a2a1c','#a0602c','#d8974a','#f6cf86','#fff2c8'],.6,noise=.20,scale=4,stretch=(3.2,.7,1),self=.40,lift=.10,rim='#a0ffd8');br=paint('bark',['#2a1418','#5a321e','#8a5426','#c08a40','#f0cc84'],.75,noise=.24,scale=9,self=.28,lift=.02,rim='#a0ffd8');lf=paint('leaf',['#1f7a3a','#3fb84a','#8ee44e','#d8ff7a','#ffffdc'],.45,noise=.06,edge='#ffffe0',rim='#f0ffb0',self=.38,lift=.03);vm=vein()
    P=pivot((6,-8,5),(.02,-.02,.05),1.0)
    def edge(t,k=1.):                       # heater shield: flat top with a small peak, sides drawing in to a point
        t%=1.;Q=[(0,.62),(.22,.56),(.50,.60),(.55,.30),(.50,-.06),(.30,-.44),(0,-.74),(-.30,-.44),(-.50,-.06),(-.55,.30),(-.50,.60),(-.22,.56)]
        m=len(Q);u=t*m;i=int(u);f=u-i;a,b,c,d=(Vector((*Q[(i+q)%m],0)) for q in (-1,0,1,2));p=b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)));return p*k
    n=96;R=12;v=[Vector((0,-.02,.20))];f=[]
    for r in range(1,R+1):
        for i in range(n):p=edge(i/n,r/R*.97);v.append(Vector((p.x,p.y,.20*(1-(r/R)**2.2))))
    f=[(0,1+i,1+(i+1)%n) for i in range(n)]+[(1+(r-1)*n+i,1+r*n+i,1+r*n+(i+1)%n,1+(r-1)*n+(i+1)%n) for r in range(1,R) for i in range(n)]
    m=len(v);v+=[Vector((p.x,p.y,p.z-.09)) for p in v];ed=[1+(R-1)*n+i for i in range(n)];f+=[tuple(m+q for q in g[::-1]) for g in f]+[(ed[i],m+ed[i],m+ed[(i+1)%n],ed[(i+1)%n]) for i in range(n)]
    obj('board',v,f,wd,True,par=P,line=.018)
    ln=glow('seam','#2a1018',1.)
    for x in (-.27,-.09,.10,.28):
        ys=[y for y in np.linspace(-.7,.6,60) if any(True for _ in [0]) and abs(x)<np.interp(y,[-.74,-.44,-.06,.30,.60],[0,.30,.50,.55,.50])*.95]
        zq=lambda x,y:.205*(1-min(1,(abs(x)/max(1e-3,np.interp(y,[-.74,-.44,-.06,.30,.60],[.01,.30,.50,.55,.50]))))**2.2)
        tube(f'seam{x}',[(x+.012*S(y*9+x*20),y,float(min(zq(x,y),.20*(1-(abs(y+.02)/(.62 if y>0 else .72))**2.2)))+.004) for y in ys],.0075,ln,8,par=P,line=0)
    tube('rim',[edge(i/n)+Vector((0,0,.0)) for i in range(n+1)],[.062+.012*S(i*1.3)+.006*S(i*2.9) for i in range(n+1)],br,16,caps=False,par=P,line=.017)
    # the heart of the tree: an amber-green stone held by roots
    gem=paint('gem',['#0c6a5a','#18b48a','#5cf0b4','#d0ffe0','#ffffff'],.12,edge='#ffffff',self=.65,lift=.08);ball('gem',(0,.04,.26),.185,gem,par=P,line=.016)
    for i in range(7):
        a=2*PI*i/7+.3;q=Vector((C(a),S(a),0));x=Vector((-S(a),C(a),0));L=.33+.05*(i%2);w=1 if i%2 else -1
        tube(f'root{i}',smooth([Vector((0,.04,.21))+q*.17,Vector((0,.04,.235))+q*.25+x*.03*w,Vector((0,.04,.175))+q*.32-x*.02*w,Vector((0,.04,.07))+q*(L+.05)+x*.03*w],16),[.036*(1-.8*t)+.003 for t in np.linspace(0,1,16)],br,12,par=P,line=.010)
    mist('gemglow',(.02,.02,.62),.30,['#c8ffe0','#d8ffe8'],.40,1.,1.,.1)
    # living leaves sprouting from the rim
    for i,(t,a_,L,w_) in enumerate(((.955,112,.30,.085),(.045,66,.30,.085),(.0,90,.36,.095),(.21,20,.30,.085),(.30,-8,.26,.075),(.40,-40,.28,.080),(.79,160,.28,.080),(.70,190,.26,.075),(.60,218,.28,.080))):
        p=edge(t);leaf2(f'sp{i}',(p.x,p.y+.0),a_,L*1.0,w_,.10+.01*i,lf,.03)
    shards([((px,py,.5),(0,1,0),l,.022) for px,py,l in ((-.76,-.42,.13),(.74,-.46,.13),(.44,-.72,.11))],glow('sp',W[0],1.3))
def wildheartbloom():
    studio('#a0ffd8');grove((.0,.0),'#2fe0a8',.75,1.0)
    PK=['#7a1a5a','#d83a86','#ff7ab0','#ffc0d8','#ffffff'];p1=paint('pet',PK,.45,noise=.07,scale=4,edge='#ffffff',rim='#ffe0f0',self=.38,lift=.05);p2=paint('pet2',PK,.5,noise=.07,scale=4,edge='#ffe0f0',rim='#ff9ac8',self=.28,lift=-.12);lf=paint('leaf',['#0f5a3a','#1f9a54','#5cd86a','#c0ff8a','#ffffdc'],.45,noise=.06,edge='#ffffe0',rim='#c0ffe0',self=.36)
    def petal(name,a,r0,r1,wd,z0,z1,mat,cup=.10):
        """a broad petal with a soft notch, cupped toward you"""
        t=math.radians(a);d=Vector((C(t),S(t),0));x=Vector((-S(t),C(t),0));v=[];f=[];n=22;m=14
        for i in range(n+1):
            u=i/n;w=wd*(S(PI*min(1,(u*.90+.06)**.80))**.75);
            for j in range(m+1):q=j/m*2-1;L=r0+(r1-r0)*(u-.055*(1-abs(q))**2*u**6+ -.10*abs(q)**2.4*u**2);v.append(d*L+x*q*w+Vector((0,0,z0+(z1-z0)*u**1.5+cup*abs(q)**2-.03*(1-abs(q))**3)))
        for i in range(n):
            for j in range(m):k=i*(m+1)+j;f.append((k,k+1,k+m+2,k+m+1))
        N_=len(v);F=f+[tuple(N_+q for q in g[::-1]) for g in f];ed=[i*(m+1) for i in range(n+1)]+[n*(m+1)+j for j in range(1,m+1)]+[i*(m+1)+m for i in range(n-1,-1,-1)]+[j for j in range(m-1,0,-1)]
        F+=[(ed[i],ed[(i+1)%len(ed)],N_+ed[(i+1)%len(ed)],N_+ed[i]) for i in range(len(ed))];obj(name,v+[p-Vector((0,0,.03)) for p in v],F,mat,True,line=.015)
    for i in range(6):a=60*i+30;leaf2(f'l{i}',(.30*C(math.radians(a)),.30*S(math.radians(a))),a,.60,.13,-.45,lf)
    for i in range(7):petal(f'o{i}',360*i/7+12,.10,.80,.250,-.20,-.02,p2)
    for i in range(6):petal(f'm{i}',60*i+38,.06,.56,.200,.02,.24,p1)
    for i in range(5):petal(f'n{i}',72*i+10,.03,.32,.130,.14,.42,p1)
    g=paint('heart',['#c8601a','#f8a01e','#ffd23e','#fff0a0','#ffffff'],.3,self=.70,lift=.12,edge='#ffffff',noise=.05);ball('heart',(0,0,.34),.105,g,line=.014)
    for i in range(10):
        t=2*PI*i/10+.2;tube(f'st{i}',[(.07*C(t),.07*S(t),.38),(.17*C(t),.17*S(t),.50)],[.010,.007],g,8,line=.006);ball(f'an{i}',(.18*C(t),.18*S(t),.51),.024,g,line=.008)
    mist('glow',(0,0,.60),.34,['#fff6c0','#fff6c0'],.35,1.,1.,.1)
    shards([((r*C(t),r*S(t),.5),(C(t),S(t),0),l,.022) for r,t,l in ((.86,.62,.13),(.86,3.5,.13),(.86,5.5,.13),(.88,1.45,.11))],glow('sp',W[0],1.3))
if __name__=='__main__':run(globals())
