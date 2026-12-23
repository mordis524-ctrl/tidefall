"""seventeen: the brass man who runs the Mendery. Repaired so often that he is on his seventeenth everything, every part from another maker.
1.9 m tall, front to +Z, feet on y 0. One skinned mesh, every metal part rigid on its bone. His left is +x.
What he is made of: a kettle for a head, a doorbell for a left ear, the wheel of a tap for a right one, a scrubbing brush for a mustache, a thimble
for a nose, two eyes from two lamps, a clock case for a chest with his music drum behind glass, one copper hand, one tin hand, a leg from a bed."""
from room import *
seed(17)
LI=Vector((-.42,.72,.55)).normalized()
def shine(n,v,k=1):d=n.normalized().dot(LI);return v-.17+k*(.24*d+.40*max(0,d)**10+.10*max(0,n.normalized().dot(Vector((.8,.1,.45)).normalized()))**6)
def lathe(prof,a,b,pal='brass',v=.5,n=12,mat='paint',reg='plain',k=1,caps=(True,True),flat_=1,face=(0,0,1),sm=True,turn_=0):
    """A turned metal part from a to b. prof = [(share of the way, radius[, shade change[, palette]])]. Its painted highlight always sits up and to the left."""
    a,b=Vector(a),Vector(b);d=(b-a);L=d.length;d/=L;f=Vector(face);f=(f-d*f.dot(d)).normalized();s=f.cross(d).normalized();rows=[];last=None
    for i,p in enumerate(prof):
        t,r=p[0],p[1];dv=p[2] if len(p)>2 else 0;R=[]
        for j in range(n):A=tau*j/n+turn_;nn=s*sin(A)+f*cos(A)*flat_;R.append((a+d*(L*t)+nn*r,(nn.normalized(),dv)))
        rows.append(R)
    col=lambda q,pl:tint(pl,shine(q[0],v+q[1],k))
    cur=pal
    for i in range(len(rows)-1):
        if len(prof[i])>3:cur=prof[i][3]
        loft([[(p,col(q,cur)) for p,q in rows[i]],[(p,col(q,cur)) for p,q in rows[i+1]]],mat,reg,(caps[0] and i==0,caps[1] and i==len(rows)-2),sm)
def orb(c,r,pal='brass',v=.55,n=10,m=7,mat='paint',sq=(1,1,1)):
    c=Vector(c);rows=[]
    for j in range(m+1):
        b=(j/m-.5)*pi;rows.append([(c+Vector((sin(tau*i/n)*cos(b)*r*sq[0],sin(b)*r*sq[1],cos(tau*i/n)*cos(b)*r*sq[2])),tint(pal,shine(Vector((sin(tau*i/n)*cos(b),sin(b),cos(tau*i/n)*cos(b)+1e-4)),v))) for i in range(n)])
    loft(rows,mat,'plain',(False,False))
def rivet(p,r=.013,pal='brass',v=.8):ball(p,r*1.15,pal=pal,v=v,n=4,m=2)
def hoop(c,ax,r,w=.014,pal='brass',v=.5,n=12,k=4,flat_=1):
    c=Vector(c);ax=Vector(ax).normalized();g=UP if abs(ax.y)<.9 else Vector((0,0,1));s=g.cross(ax).normalized();u=ax.cross(s);tube([c+(s*cos(tau*i/n)+u*sin(tau*i/n)*flat_)*r for i in range(n+1)],w,pal=pal,v=v,n=k,caps=False)
def on(c,r,az,el,h=0):
    """A point on a ball."""
    return Vector(c)+Vector((sin(az)*cos(el),sin(el),cos(az)*cos(el)))*(r+h)
B={'root':((0,0,0),None),'hips':((0,.66,0),'root'),'torso':((0,.76,0),'hips'),'drum':((0,1.055,.262),'torso'),'door':((.145,1.055,.285),'torso'),'key':((0,1.04,-.27),'torso'),'apron':((0,.80,.24),'hips'),
 'head':((0,1.37,-.01),'torso'),'jaw':((0,1.50,.07),'head'),'stache':((0,1.565,.235),'head'),'eyeL':((.098,1.665,.175),'head'),'eyeR':((-.098,1.665,.175),'head'),'lidL':((.098,1.665,.175),'head'),'lidR':((-.098,1.665,.175),'head'),
 'browL':((.10,1.775,.2),'head'),'browR':((-.10,1.765,.2),'head'),'bell':((.25,1.63,.0),'head'),'tap':((-.25,1.63,0),'head'),'scarf':((.12,1.33,.17),'torso'),
 'armL':((.335,1.225,0),'torso'),'armL2':((.36,.945,0),'armL'),'handL':((.365,.70,0),'armL2'),'armR':((-.335,1.225,0),'torso'),'armR2':((-.36,.945,0),'armR'),'handR':((-.365,.70,0),'armR2'),'index':((-.40,.625,.045),'handR'),'fingers':((-.385,.625,0),'handR'),'tool':((-.33,.60,.05),'handR'),
 'legL':((.135,.66,0),'hips'),'legL2':((.14,.38,0),'legL'),'footL':((.14,.10,0),'legL2'),'legR':((-.135,.66,0),'hips'),'legR2':((-.14,.38,0),'legR'),'footR':((-.14,.10,0),'legR2')}
for k,(p,q) in B.items():NODES[k]=p;PARENT.update({k:q} if q else {})
O=(0,0,0)
# ---------------------------------------------------------------- chest: a clock case, belted, with a round glass door
with node('hips'):lathe([(0,.10,-.2),(.35,.19,-.05),(.8,.215,.05),(1,.20,-.1)],(0,.60,0),(0,.80,0),'copper',.42,14,flat_=.86)
C_=[(0,.20,-.18,'copper'),(.05,.255,-.02,'copper'),(.17,.300,.04,'copper'),(.205,.302,.1,'brass'),(.225,.318,.16,'brass'),(.26,.318,.0,'brass'),(.28,.303,-.12,'brass'),(.46,.300,.02,'brass'),(.64,.275,.05,'brass'),(.76,.238,.04,'tin'),(.785,.246,.14,'tin'),(.83,.232,-.04,'tin'),(.92,.165,.08,'tin'),(1,.10,.0,'tin')]
with node('torso'):
    lathe(C_,(0,.73,0),(0,1.36,0),'copper',.50,16,flat_=.88)
    for i in range(10):a=tau*(i+.5)/10;rivet((sin(a)*.322,.884,cos(a)*.322*.88),.014)
    # patches, every one in a color that shows
    def panel(az,y,w_,h_,r,pal,v,rv=True):
        P=[]
        for sx,sy in((-1,-1),(1,-1),(1,1),(-1,1)):a=az+sx*w_/2/r;P.append(Vector((sin(a)*(r+.008),y+sy*h_/2,cos(a)*(r+.008)*.88)))
        c=sum(P,Vector((0,0,0)))/4;add(P,'paint',[tint(pal,shine(Vector((p.x,.2,p.z)),v)) for p in P],reg='plain')
        if rv:
            for p in P:rivet(p.lerp(c,.2)+Vector((sin(az),0,cos(az)))*.004,.011,'brass' if pal!='brass' else 'iron',.8)
    panel(.95,1.03,.13,.15,.302,'tin',.62);panel(-1.12,.95,.12,.11,.303,'sea',.55);panel(2.3,1.02,.16,.13,.302,'copper',.6);panel(-2.2,.98,.13,.16,.303,'mint',.55);panel(1.05,.81,.13,.09,.294,'brass',.6)
    # the glass door's frame, the lit inside, the comb
    c=(0,1.055,.21);lathe([(0,.175,-.25),(.55,.178,.0),(1,.168,.1)],(0,1.055,.18),(0,1.055,.282),'brass',.55,18,caps=(False,False),face=(0,1,0))
    n=16;Q=lambda r,z:[(sin(tau*i/n)*r,1.055+cos(tau*i/n)*r,z) for i in range(n)][::-1]
    add(Q(.168,.225),'glow',(1,1,1),uv=[px('round',.5+.36*sin(tau*i/n),.62-.36*cos(tau*i/n),GLOW) for i in range(n)],ao=0)
    for i in range(9):x=-.088+.022*i;add([(x-.007,.955,.262),(x+.007,.955,.262),(x+.006,1.005+.003*i,.268),(x-.006,1.005+.003*i,.268)],'paint',tint('tin',.62+.04*(i%2)),reg='plain')
    lathe([(0,.012),(1,.012)],(-.15,1.055,.262),(.15,1.055,.262),'iron',.5,5)
    # bellows neck
    lathe([(0,.085,-.1),(.15,.105,.1),(.3,.08,-.15),(.45,.10,.1),(.6,.078,-.15),(.75,.095,.1),(1,.075,-.1)],(0,1.30,-.005),(0,1.44,-.005),'brass',.5,10)
with node('drum'):
    lathe([(0,.040,-.1),(.04,.062,.1),(.96,.062,.1),(1,.040,-.1)],(-.105,1.055,.262),(.105,1.055,.262),'brass',.62,12,face=(0,1,0))
    for i in range(26):   # half of the pins are gone
        if i in(4,5,9,13,14,15,20,23):continue
        a=i*2.03;x=-.09+.18*((i*.618)%1);ball((x,1.055+cos(a)*.064,.262+sin(a)*.064),.0085,pal='cream',v=.98,n=4,m=2)
with node('door'):
    hoop((0,1.055,.288),(0,0,1),.158,.020,'brass',.66,18,6);ball((-.168,1.055,.302),.018,pal='copper',v=.7,n=6,m=4);lathe([(0,.013),(1,.013)],(.172,1.005,.288),(.172,1.105,.288),'copper',.6,6)
    for a0,a1,r0,r1,k in((2.0,2.95,.10,.125,.62),(3.05,3.3,.10,.125,.5),(5.2,5.7,.115,.128,.35)):      # light on the glass
        for j in range(4):a,b=a0+(a1-a0)*j/4,a0+(a1-a0)*(j+1)/4;add([(cos(a)*r0,1.055+sin(a)*r0,.296),(cos(a)*r1,1.055+sin(a)*r1,.296),(cos(b)*r1,1.055+sin(b)*r1,.296),(cos(b)*r0,1.055+sin(b)*r0,.296)],'ray',np.array((.9,.92,.85))*k,reg='plain',ao=0)
with node('key'):
    lathe([(0,.03),(.2,.034,.1),(.25,.02),(1,.02)],(0,1.04,-.25),(0,1.04,-.42),'iron',.55,7)
    for sd in(-1,1):tube([(sd*(.02+.105*(1-cos(tau*i/10))*.72),1.04+.085*sin(tau*i/10),-.435) for i in range(11)],.021,pal='brass',v=.66,n=5,caps=False)
    ball((0,1.04,-.435),.034,pal='brass',v=.75,n=7,m=4)
# ---------------------------------------------------------------- leather apron with bright patches and a full pocket
def apr(a,t):
    r=.312+.05*t-.03*(t>.0)*(1-t);return Vector((sin(a)*r,.865-.43*t+.03*abs(a)*t,cos(a)*r*.9+.012))
def cloth_(a0,a1,t0,t1,pal,v,d=0,n=6,m=3,mat='paint'):
    for i in range(n):
        for j in range(m):
            A,Bb=a0+(a1-a0)*i/n,a0+(a1-a0)*(i+1)/n;T0,T1=t0+(t1-t0)*j/m,t0+(t1-t0)*(j+1)/m;f=lambda a,t:apr(a,t)+Vector((sin(a),0,cos(a)))*(d+.008*sin(a*9)*t);q=[(A,T1),(Bb,T1),(Bb,T0),(A,T0)];add([f(*p) for p in q],mat,[tint(pal,v+.10*sin(p[0]*9+1)-.10*p[0]+.12*(1-p[1])) for p in q],reg='cloth',sm=True)
with node('apron'):
    cloth_(-1.25,1.25,0,1,'wood',.46,n=9,m=3);cloth_(-.42,.22,.32,.68,'wood',.62,.018,4,2);cloth_(.42,.86,.50,.82,'cloth',.62,.012,3,2,'cloth');cloth_(-1.0,-.62,.60,.90,'mint',.62,.012,3,2);cloth_(-.40,.20,.30,.35,'cream',.85,.022,4,1)
    for a,t0,p,v,h in((-.30,.32,'tin',.7,.10),(-.17,.32,'wood',.75,.13),(.0,.32,'brass',.7,.09),(.12,.32,'reef',.62,.12)):o=apr(a,.45)+Vector((0,0,.012));lathe([(0,.011),(.55,.011),(.6,.018,.1),(1,.012,.1)],o,o+Vector((sin(a)*.03,h+.055,.01)),p,v,5)
with node('hips'):
    P=[apr(a,0)+Vector((sin(a),0,cos(a)))*.008 for a in(tau*i/20 for i in range(21))][::1];tube(P,.017,mat='cloth',pal='cloth',v=.6,n=4,caps=False,reg='cloth')
# ---------------------------------------------------------------- head: a kettle
HC=(0,1.63,0)
with node('head'):
    lathe([(0,.11,-.25,'copper'),(.10,.175,-.1,'copper'),(.22,.218,.0,'copper'),(.30,.232,.08,'brass'),(.33,.246,.18,'brass'),(.37,.246,.0,'brass'),(.40,.236,-.1,'brass'),(.60,.236,.03,'brass'),(.76,.205,.08,'brass'),(.845,.165,.08,'brass'),(.86,.178,.2,'tin'),(.90,.172,.02,'tin'),(.965,.10,.12,'tin'),(1,.03,.15,'tin')],(0,1.415,0),(0,1.90,0),'brass',.52,16,flat_=.96)
    lathe([(0,.026,-.1),(.25,.018,0),(.55,.040,.1),(.85,.036,.15),(1,.012,.1)],(0,1.89,0),(0,1.975,0),'wood',.6,8)
    for i in range(10):
        a=tau*(i+.5)/10
        if abs(sin(a))<.8 or cos(a)<0:rivet((sin(a)*.250,1.575,cos(a)*.24),.012)
    # a patch on his forehead, an enamel one behind the ear
    for az,el,w_,h_,p,v in((-.62,.62,.13,.10,'copper',.66),(2.4,.2,.14,.12,'sea',.55),(-2.0,.35,.12,.13,'tin',.62)):
        P=[on(HC,.243,az+sx*w_/2/.2,el+sy*h_/2/.24) for sx,sy in((-1,-1),(1,-1),(1,1),(-1,1))];c=sum(P,Vector((0,0,0)))/4;add(P,'paint',[tint(p,shine(q-Vector(HC),v)) for q in P],reg='plain');[rivet(q.lerp(c,.2),.010) for q in P]
    # eye sockets: a watch and a ship's lamp
    for sd,r,p,v in((1,.092,'brass',.62),(-1,.080,'tin',.66)):
        c=Vector((sd*.098,1.665,.175));lathe([(0,r*1.06,-.3),(.5,r*1.10,.0),(1,r*1.02,.12)],c-Vector((sd*.0,0,.06)),c+Vector((sd*.012,.004,.045)),p,v,14,caps=(False,False),face=(0,1,0));hoop(c+Vector((sd*.012,.004,.045)),(sd*.12,.05,1),r*1.02,.014,p,v+.12,14,5)
        disc_=[c+Vector((sin(tau*i/14)*r*1.02,cos(tau*i/14)*r*1.02,.0)) for i in range(14)][::-1];add(disc_,'paint',tint('soil',.1),reg='plain',ao=0)
    lathe([(0,.045,-.1),(.3,.043,.0),(.75,.037,.05),(.95,.026,.12),(1,.014,.15)],(0,1.615,.205),(0,1.608,.305),'brass',.62,9)      # the thimble
    for i in range(6):a=tau*i/6;rivet((sin(a)*.036,1.612+cos(a)*.036,.27),.006,'copper',.35)
    lathe([(0,.10,-.1),(.3,.10,.1),(.7,.062,.1),(1,.02,.1)],(.215,1.63,0),(.262,1.632,0),'brass',.6,12,face=(0,1,0))                 # doorbell plate
    lathe([(0,.045),(.6,.05,.1),(1,.03,.1)],(-.215,1.63,0),(-.255,1.63,0),'copper',.55,9,face=(0,1,0))
with node('bell'):lathe([(0,.034,-.05),(.6,.034,.1),(1,.018,.15)],(.262,1.632,0),(.292,1.634,0),'cream',.86,9,face=(0,1,0));hoop((.265,1.632,0),(1,0,0),.05,.010,'copper',.62,12,4)
with node('tap'):
    lathe([(0,.016),(1,.016)],(-.25,1.63,0),(-.30,1.63,0),'brass',.6,6);hoop((-.30,1.63,0),(1,0,0),.062,.015,'reef',.55,12,5)
    for a in(.5,2.594,4.69):tube([(-.30,1.63,0),(-.30,1.63+cos(a)*.062,sin(a)*.062)],.011,pal='reef',v=.6,n=4,caps=False)
for nm,sd,r,iris in(('L',1,.080,'deep'),('R',-1,.069,'leaf')):
    c=Vector((sd*.098,1.665,.175));f=Vector((sd*.17,.06,1)).normalized()
    with node('eye'+nm):
        k0=len(faces);orb(c+f*.004,r*.95,'cream',1.02,10,6);s=UP.cross(f).normalized();u=f.cross(s)
        for rr,p,v,dd in((.56,iris,.55,.93),(.33,'iron',.06,.965)):P=[c+f*(r*dd+.006)+(s*sin(tau*i/12)+u*cos(tau*i/12))*r*rr for i in range(12)][::-1];ct=c+f*(r*(dd+.09)+.006);[add([P[i],P[(i+1)%12],ct],'paint',[tint(p,v),tint(p,v),tint(p,v+.25*(p!='iron'))],reg='plain') for i in range(12)]
        ball(c+f*r*1.06+s*-r*.2+u*r*.24,r*.13,pal='cream',v=1,n=5,m=3);ball(c+f*r*1.05+s*r*.2+u*-r*.2,r*.07,pal='cream',v=.95,n=4,m=2)
        for f_ in faces[k0:]:f_['ao']=.25
    with node('lid'+nm):                                             # kind, a little heavy
        R=r*1.03;E=[.66+(1.80-.66)*j/3 for j in range(4)];rows=[]
        for e in E:rows.append([(c+f*(sin(a+pi/2)*cos(e)*R)+s*(cos(a+pi/2)*-cos(e)*R)+u*sin(e)*R,tint('copper',shine(f*(cos(a)*cos(e))+u*sin(e)+s*(sin(a)*cos(e)),.56))) for a in(-1.55+3.1*i/8 for i in range(9))])
        for A,Bb in zip(rows,rows[1:]):
            for i in range(8):q=[A[i],A[i+1],Bb[i+1],Bb[i]];P=[p for p,_ in q];nn=(P[1]-P[0]).cross(P[2]-P[0]);q=q if nn.dot(P[0]-c)>0 else q[::-1];add([p for p,_ in q],'paint',[t for _,t in q],reg='plain',sm=True,ao=.4)
        tube([p+f*.004 for p,_ in rows[0]],.007,pal='copper',v=.75,n=4,caps=False)
    with node('brow'+nm):                                            # the handles of two spoons
        P=[(sd*.045,1.770,.224,.012),(sd*.095,1.797,.214,.019),(sd*.15,1.786,.182,.017),(sd*.185,1.757,.146,.010)];tube([(x,y+(.0 if sd>0 else -.006),z+.012,w_) for x,y,z,w_ in P],.015,pal='tin' if sd>0 else 'copper',v=.66,n=6)
with node('stache'):                                                 # half a scrubbing brush
    lathe([(0,.012),(.5,.021,.05),(1,.012)],(-.125,1.563,.238),(.125,1.563,.238),'wood',.55,6)
    for sd in(-1,1):
        for i in range(8):
            t=i/7;x=sd*(.012+.128*t);l=.105-.022*abs(t-.45)+.012*(i%2);o=Vector((x,1.560,.245-.05*t*t));d=Vector((sd*(.10+.75*t),-1,.35-.2*t)).normalized();q=d.cross(Vector((0,0,1))).normalized()*.017
            for w_,z_,v in((1,.012,.86+.07*(i%2)),):
                a=o+Vector((0,0,z_));add([a-q*.8,a+q*.8,a+d*l+q*1.15,a+d*(l+.016),a+d*l-q*1.15] if (q.cross(d)).z>0 else [a+q*.8,a-q*.8,a+d*l-q*1.15,a+d*(l+.016),a+d*l+q*1.15],'paint',[tint('cream',v-.32)]*2+[tint('cream',v+.06)]*3,reg='wood',along=d,ao=.4)
with node('jaw'):lathe([(0,.075,-.2),(.4,.13,-.05),(.85,.165,.08),(1,.155,.15)],(0,1.425,.045),(0,1.525,.075),'tin',.55,14);rivet((.165,1.512,.075),.016);rivet((-.165,1.512,.075),.016)
# ---------------------------------------------------------------- the scarf Pim knitted, too fast
SCARF=[('cloth','cloth',.62),('paint','cream',.86),('paint','mint',.62),('cloth','cloth',.7),('paint','brass',.7)]
with node('torso'):
    n=15
    for i in range(n):
        a,b=tau*i/n,tau*(i+1)/n;m,p,v=SCARF[i%5];q=lambda A:Vector((sin(A)*.158,1.345+.018*sin(A*2+1),cos(A)*.150+.012))
        R=[[(q(A)+Vector((sin(A)*cos(t),sin(t)*1.05,cos(A)*cos(t)))*(.052+.006*sin(A*5)),tint(p,v+.20*sin(t)+.06*cos(t))) for t in(tau*k/6 for k in range(6))] for A in(a,b)];loft(R,m,'cloth')
    orb((.125,1.32,.165),.056,'cloth',.72,7,4,mat='cloth')
with node('scarf'):
    for l,x0,dz in((.40,.10,.0),(.30,.17,-.012)):
        for i in range(5):
            m,p,v=SCARF[(i+int(x0*30))%5];y0,y1=1.31-l*i/5,1.31-l*(i+1)/5;z=lambda y:.205+.095*smooth(1.32,1.0,y)+.012*sin(y*30)+dz;w0,w1=.030+.006*i,.036+.006*i;sx=x0+.05*i/5;add([(sx-w1,y1,z(y1)),(sx+w1,y1,z(y1)-.02),(sx+w0,y0,z(y0)-.02),(sx-w0,y0,z(y0))],m,[tint(p,v-.08),tint(p,v-.14),tint(p,v+.02),tint(p,v+.08)],reg='cloth')
        for k in range(4):y=1.31-l;add([(sx-.05+.03*k,y,z(y)),(sx-.03+.03*k,y,z(y)),(sx-.04+.03*k,y-.045,z(y)+.004)],m,tint(p,v),reg='cloth')
# ---------------------------------------------------------------- left arm (+x): stovepipe, the leg of a chair, a tin hand
with node('armL'):
    orb((.325,1.235,0),.098,'brass',.58,12,7);hoop((.345,1.17,0),(.1,-1,0),.076,.013,'copper',.6,12,5)
    lathe([(0,.060),(.14,.066,.1),(.2,.054,-.15),(.34,.066,.1),(.4,.054,-.15),(.54,.066,.1),(.6,.054,-.15),(.74,.066,.1),(.8,.052,-.1),(1,.055,.05)],(.34,1.18,0),(.36,.955,0),'tin',.56,10);orb((.36,.945,0),.062,'iron',.5,8,5)
with node('armL2'):lathe([(0,.040,-.1),(.12,.056,.1),(.2,.034,-.12),(.38,.060,.06),(.62,.052,.04),(.72,.032,-.12),(.8,.052,.1),(.86,.036,-.1),(1,.040,.05)],(.36,.92,0),(.365,.715,0),'wood',.62,10,reg='wood');lathe([(0,.045),(.4,.052,.12),(1,.046)],(.365,.735,0),(.365,.695,0),'brass',.62,10)
def soften(c,size,pal,v,M=None):
    k=len(faces);soft((0,0,0),size,'paint',pal,v,reg='plain',n=10,puff=.35);T=M or Euler((0,0,0)).to_matrix()
    for f in faces[k:]:f['P']=[Vector(c)+T@p for p in f['P']]
with node('handL'):                                                  # like a big kind mitten with joints
    soften((.365,.565,.0),(.095,.135,.150),'tin',.58)
    for i,z in enumerate((-.048,.004,.056)):lathe([(0,.031),(.45,.034,.08),(.5,.026,-.15),(.55,.033,.08),(1,.021,.05)],(.370,.590,z),(.350,.462+.008*abs(i-1),z*1.12),'tin',.62,6)
    lathe([(0,.030),(.5,.033,.08),(1,.021)],(.355,.66,.06),(.325,.565,.125),'tin',.64,6);rivet((.405,.64,.03),.012);rivet((.405,.64,-.03),.012);rivet((.40,.60,0),.012)
    hoop((.330,.590,.112),(-.3,-1,.5),.036,.008,'brass',.8,8,4)      # a thimble on his thumb
# ---------------------------------------------------------------- right arm (-x): copper, a coil, and a fine copper hand
with node('armR'):
    lathe([(0,.115,-.15),(.3,.120,.08),(.75,.075,.12),(1,.03,.15)],(-.330,1.205,0),(-.350,1.325,0),'sea',.56,12);ball((-.352,1.34,0),.027,pal='brass',v=.75,n=7,m=4);orb((-.33,1.21,0),.085,'copper',.5,8,5)
    lathe([(0,.055,-.05),(.1,.066,.1),(.16,.056),(.9,.050,.02),(1,.058,.1)],(-.34,1.18,0),(-.36,.96,0),'copper',.58,10);orb((-.36,.945,0),.060,'brass',.56,8,5)
with node('armR2'):
    lathe([(0,.036),(1,.036)],(-.36,.93,0),(-.365,.71,0),'iron',.5,7);[hoop((-.361,.905-.027*i,0),(0,1,.1*(-1)**i),.050,.0145,'copper',.50+.06*(i%2),9,4) for i in range(6)];lathe([(0,.044),(.3,.058,.12),(.8,.052),(1,.040)],(-.365,.755,0),(-.365,.69,0),'copper',.62,10)
with node('handR'):
    soften((-.365,.600,.0),(.075,.105,.130),'copper',.6);lathe([(0,.022),(.5,.023,.08),(.55,.017,-.15),(.6,.021,.06),(1,.013)],(-.352,.665,.052),(-.325,.565,.108),'copper',.66,7)
with node('fingers'):
    for z,l in((.006,.135),(-.034,.120)):lathe([(0,.024),(.42,.025,.1),(.48,.018,-.2),(.54,.023,.08),(.84,.020,.05),(1,.011)],(-.368,.622,z),(-.352,.622-l,z*1.25),'copper',.64,6)
with node('index'):lathe([(0,.024),(.42,.025,.1),(.48,.018,-.2),(.54,.023,.08),(.84,.020,.05),(1,.011)],(-.368,.622,.045),(-.350,.492,.056),'copper',.66,6)
with node('tool'):lathe([(0,.010,.1,'wood'),(.06,.022,.1,'wood'),(.36,.020,.0,'wood'),(.42,.009,.0,'tin'),(.95,.008,.1,'tin'),(1,.012,.2,'tin')],(-.345,.60,-.02),(-.345,.52,.22),'wood',.66,6)
# ---------------------------------------------------------------- legs: a bedpost, and a drainpipe in an iron boot
with node('legL'):orb((.135,.655,0),.082,'brass',.5,7,4);lathe([(0,.050,-.1),(.15,.070,.1),(.26,.046,-.12),(.5,.076,.06),(.78,.060),(.86,.040,-.12),(.94,.062,.1),(1,.05)],(.135,.63,0),(.14,.39,0),'wood',.6,11,reg='wood')
with node('legL2'):orb((.14,.38,.0),.056,'brass',.56,8,5);lathe([(0,.040,-.1),(.14,.060,.1),(.24,.038,-.12),(.45,.062,.05),(.75,.050),(1,.046,.05)],(.14,.365,0),(.14,.11,0),'wood',.62,11,reg='wood')
with node('footL'):lathe([(0,.050,.05),(.35,.062,.1),(.6,.060,-.05),(.72,.100,.05),(.9,.112,.1),(1,.100,-.2)],(.14,.13,.0),(.14,.0,.0),'brass',.56,12);ball((.14,.035,.10),.034,pal='brass',v=.62,n=7,m=4);ball((.075,.035,.075),.028,pal='brass',v=.6,n=7,m=4);ball((.205,.035,.075),.028,pal='brass',v=.6,n=7,m=4)
with node('legR'):orb((-.135,.655,0),.082,'copper',.5,7,4);lathe([(0,.064),(.08,.074,.12),(.16,.062),(.88,.060),(.94,.072,.12),(1,.060)],(-.135,.63,0),(-.14,.39,0),'sea',.55,11);ball((-.105,.52,.052),.014,pal='cream',v=.95,n=5,m=3);ball((-.155,.47,.055),.011,pal='cream',v=.95,n=5,m=3);ball((-.175,.57,.04),.012,pal='cream',v=.95,n=5,m=3)
with node('legR2'):
    orb((-.14,.38,.0),.060,'tin',.56,8,5);lathe([(0,.034),(1,.034)],(-.14,.37,0),(-.14,.12,0),'iron',.5,7);[hoop((-.14,.335-.033*i,0),(0,1,.12*(-1)**i),.052,.0145,'tin',.46+.06*(i%2),9,4) for i in range(5)];lathe([(0,.058),(.5,.076,.1),(1,.070)],(-.14,.19,0),(-.14,.10,0),'iron',.56,11)
with node('footR'):
    rows=[]
    for z,w_,h in((-.085,.060,.085),(-.05,.074,.115),(.02,.078,.118),(.09,.084,.095),(.155,.084,.085),(.20,.062,.066),(.222,.03,.045)):rows.append([((-.14+x*w_,max(0,y*h),z),tint('iron',shine(Vector((x,y,.25+z*2)),.52))) for x,y in((-1,.0),(-1,.55),(-.7,.92),(0,1.05),(.7,.92),(1,.55),(1,.0),(0,0))])
    loft(rows,'paint','plain',(True,True));tube([(-.222,.03,-.08),(-.226,.03,.14),(-.14,.03,.226),(-.054,.03,.14),(-.058,.03,-.08)],.014,pal='copper',v=.6,n=4);rivet((-.10,.092,.15),.013);rivet((-.18,.092,.15),.013)
print('triangles so far',sum(len(f['P'])-2 for f in faces))
# ---------------------------------------------------------------- how he moves. A pose = {bone:(turn x,y,z[, move x,y,z])}; forward swing and elbows are minus x, knees plus x.
def base():return {'armL':[0,0,.20],'armL2':[-.32,0,.04],'armR':[0,0,-.20],'armR2':[-.32,0,-.04],'head':[-.10,0,0],'hips':[0]*3,'torso':[0]*3,'handL':[0,0,-.12],'handR':[0,0,.12],'fingers':[-.0,0,-.25],'index':[0,0,-.2],
 'legL':[0]*3,'legL2':[0]*3,'footL':[0]*3,'legR':[0]*3,'legR2':[0]*3,'footR':[0]*3,'drum':[0]*3,'key':[0]*3,'scarf':[0]*3,'apron':[0]*3,'jaw':[0]*3,'stache':[0]*3,'eyeL':[0]*3,'eyeR':[0]*3,'lidL':[0]*3,'lidR':[0]*3,'browL':[0]*3,'browR':[0]*3,'bell':[0]*3,'tap':[0]*3,'root':[0]*3,'door':[0]*3}
def mixp(a,b,k):
    o={}
    for q in set(a)|set(b):x=list(a.get(q,(0,0,0)));y=list(b.get(q,(0,0,0)));n=max(len(x),len(y));x+=[0]*(n-len(x));y+=[0]*(n-len(y));o[q]=[u*(1-k)+w_*k for u,w_ in zip(x,y)]
    return o
def clip(sec,fn,fps=20,loop=True,tool=False):
    n=round(sec*fps);P=[fn(i/n) for i in range(n+1)];tr={}
    for b in B:
        q=[p.get(b,(0,0,0)) for p in P];mv=any(len(x)>3 and any(abs(v)>1e-5 for v in x[3:]) for x in q)
        keys=[(i/n,None if b!='tool' else ((1,1,1) if tool else (.001,)*3),quat(*x[:3]),(tuple(x[3:]) if len(x)>3 else (0,0,0)) if mv else None) for i,x in enumerate(q)]
        if not mv and all(max(abs(u-w_) for u,w_ in zip(x[:3],q[0][:3]))<1e-6 for x in q):keys=[keys[0],keys[-1]]          # a still bone needs two keys
        # turns must take the short way round
        for i in range(1,len(keys)):
            if sum(u*w_ for u,w_ in zip(keys[i-1][2],keys[i][2]))<0:keys[i]=(keys[i][0],keys[i][1],tuple(-u for u in keys[i][2]),keys[i][3])
        tr[b]=keys
    return (sec,tr,loop)
def blink(p,k,k2=None):
    p['lidL'][0]+=1.36*k;p['lidR'][0]+=1.36*(k if k2 is None else k2)
def beat(t,times,w_=.018):return sum(max(0,1-abs(t-x)/w_) for x in times)
TUNE=[0/16,1/16,2/16,3.5/16,4/16,5/16,6/16,6.5/16,7/16]                 # nine notes, then he starts again because he likes it
def hum(p,t,k=1,cyc=1):
    """The tune in the whole body. t runs 0..1 over the clip, the nine notes sound `cyc` times."""
    u=(t*cyc*2)%2;a=t*tau*cyc*2;p['torso'][2]+=.030*k*sin(a);p['torso'][1]+=.045*k*sin(a+.6);p['hips']=[0,0,-.012*k*sin(a),.012*k*sin(a),-.004*k*(1-cos(a*4)),0];p['head'][2]+=-.075*k*sin(a-.5);p['head'][0]+=.035*k*cos(a*2);p['legL'][2]+=.012*k*sin(a);p['legR'][2]+=.012*k*sin(a)
    j=beat((t*cyc)%1,TUNE,.022);p['jaw'][0]+=.07*k*j;p['stache'][0]+=-.05*k*j;p['browL'][0]+=0;p['drum'][0]+=-tau*2*t*cyc*(1 if k else 0);p['key'][2]+=-tau*t*cyc
    p['scarf'][0]+=.03*sin(a+1);p['armL'][0]+=.05*k*sin(a+1.2);p['armR'][0]+=-.04*k*sin(a+1.2);return p
def look(p,head,eyes_):p['head'][1]+=head;[p[e].__setitem__(1,p[e][1]+eyes_) for e in('eyeL','eyeR')]
def lids(p,t,at_=(.18,.52,.80),w_=.016):
    b=sum(max(0,1-abs(t-x)/w_)**.6 for x in at_);b2=sum(max(0,1-abs(t-x-.012)/w_)**.6 for x in at_);blink(p,b,b2)          # one lid is a little late
def idle(t):
    p=hum(base(),t);p['armR']=[-.30,0,-.30];p['armR2']=[-1.42,.95,-.10];p['handR']=[.1,0,.25];p['fingers']=[-.25,0,-.2]                     # hand on his chest, a finger keeps time
    p['index']=[-.50+.62*min(1,beat(t,[x for x in TUNE]+[.5+x for x in(0/16,1/16,2/16,3.5/16,4/16,5/16)],.014)),0,-.1]
    h=.38*bump(t,.30,.36,.46,.53)-.30*bump(t,.62,.68,.76,.83);e=.42*bump(t,.335,.38,.50,.55)-.34*bump(t,.66,.70,.80,.85);look(p,h,e-h*.5);lids(p,t,(.10,.33,.57,.65,.90));p['browL'][3:]=[0,.010*bump(t,.33,.38,.46,.5),0];p['browR'][3:]=[0,.010*bump(t,.33,.38,.46,.5),0];return p
def walk(t):
    p=base();a=tau*t;s=sin(a);c=cos(a)                                  # the bedpost leg barely bends: he limps over it
    p['legR']=[-.42*s,0,0];p['legR2']=[.10+.62*max(0,cos(a+.25))**1.5,0,0];p['footR']=[.18*s-.25*max(0,cos(a+.4)),0,0]
    p['legL']=[.34*s,0,-.10*max(0,-c)];p['legL2']=[.05+.10*max(0,-c),0,0];p['footL']=[-.12*s,0,0]
    p['hips']=[.02,.10*s,.055*c+.02,-.030*c,-.022+.030*abs(c)+.018*max(0,-c),0];p['torso']=[.05,-.16*s,-.075*c-.02];p['head']=[-.14+.03*cos(2*a),.07*s,.045*c]
    p['armL']=[-.38*s,0,.20];p['armL2']=[-.42-.16*max(0,s),0,.04];p['armR']=[.36*s,0,-.20];p['armR2']=[-.42-.16*max(0,-s),0,-.04]
    p['drum'][0]=-tau*t;p['key'][2]=-tau*t;p['scarf'][0]=-.10+.10*cos(2*a+.6);p['apron'][0]=-.10*abs(s);p['jaw'][0]=.05*max(0,cos(2*a));p['stache'][0]=.03*cos(2*a);lids(p,t,(.6,),.05);return p
def wave(t):
    k=bump(t,.05,.20,.80,.97);p=hum(base(),t,1-k*.6,.5);q=base();w_=sin(tau*t*4.2)*bump(t,.20,.26,.74,.82);q['armR']=[-.30,0,-1.62];q['armR2']=[-.25,0,-1.18+.40*w_];q['handR']=[0,0,-.05+.24*w_];q['fingers']=[.05,0,-.05];q['index']=[.05,0,-.05];q['torso']=[-.04,-.10,.09];q['head']=[-.24,.02,-.17+.03*w_];q['armL']=[-.10,0,.30];q['armL2']=[-1.0,-.6,0]
    p2=mixp(p,q,k);p2['drum'],p2['key'],p2['hips']=p['drum'],p['key'],p['hips'];r=bump(t,.12,.14,.24,.32);p2['bell']=[0,0,0,.010*r*sin(t*300),.010*r*cos(t*270),0];p2['browL'][3:]=[0,.020*k,0];p2['browR'][3:]=[0,.020*k,0];p2['jaw'][0]+=.16*k*(.6+.4*sin(tau*t*6));p2['stache'][0]-=.12*k;blink(p2,.38*bump(t,.3,.36,.7,.78));lids(p2,t,(.9,));return p2
def work(t):
    p=hum(base(),t,.45,.5);p['torso']=[.24,0,.01*sin(tau*t)];p['head']=[.20,.10*sin(tau*t),-.10+.05*sin(tau*2*t)];tw=sin(tau*6*t)*bump(t,.02,.06,.40,.46)+sin(tau*6*t)*bump(t,.58,.62,.92,.97)
    lift_=bump(t,.44,.49,.53,.58);p['armL']=[-.62,0,.12];p['armL2']=[-1.0,-.42,0];p['handL']=[-.15,.1*sin(tau*2*t),-.1];p['armR']=[-.66-.12*lift_,0,-.14];p['armR2']=[-.98-.42*lift_,.40,0];p['handR']=[-.1,.65*tw,.1];p['fingers']=[-1.0,0,-.1];p['index']=[-.7,0,-.1]
    p['head'][0]-=.22*lift_;blink(p,.30*(1-lift_)+.45*bump(t,.46,.47,.52,.54),.18*(1-lift_));p['eyeL'][0]=p['eyeR'][0]=.28*(1-lift_);p['browL'][3:]=[0,.016*lift_-.006,0];p['browR'][3:]=[0,.016*lift_-.006,0];lids(p,t,(.25,.75));return p
SEATY=.40                                                             # height of a seat he fits (before scaling)
def seated(p):
    dy=SEATY+.10-.66;h=list(p['hips'])+[0]*(6-len(p['hips']));h[4]+=dy;h[5]-=.02;p['hips']=h;p['legL']=[-1.42,-.05,.09];p['legR']=[-1.42,.05,-.09];p['legL2']=[1.36,0,0];p['legR2']=[1.36,0,0];p['footL']=[.06,0,0];p['footR']=[.06,0,0];p['apron'][0]=-1.02;p['torso'][0]-=.10;return p
def sitpose(t,k=1,phase=None):
    p=hum(base(),t,k*.8);p['armL']=[-.42,0,.24];p['armL2']=[-1.02,-.22,.0];p['handL']=[.35,0,-.1];p['armR']=[-.42,0,-.24];p['armR2']=[-1.02,.22,.0];p['handR']=[.35,0,.1];return seated(p)
def sit(t):
    p=sitpose(t);p['index']=[-.35+.55*min(1,beat(t,TUNE+[.5+x for x in TUNE[:6]],.014)),0,-.1];h=.32*bump(t,.30,.38,.50,.58);look(p,h,.18*bump(t,.34,.42,.54,.6)-h*.3);lids(p,t,(.15,.45,.72));return p
def still(p):
    """The last pose: one hand up, as if somebody he likes has just walked in."""
    p['armR']=[-.62,0,-.66];p['armR2']=[-2.12,-.10,.0];p['handR']=[-.12,0,.10];p['fingers']=[.02,0,-.16];p['index']=[.06,0,-.1];p['head']=[-.16,.30,-.14];p['eyeL'][1]=p['eyeR'][1]=.10;p['browL'][3:]=[0,.016,0];p['browR'][3:]=[0,.016,0];p['lidL'][0]=.40;p['lidR'][0]=.46;p['stache'][0]=-.10;p['torso']=[-.10,.08,-.02];return p
import bisect
N_=400;SL=[0]                                                         # his clock runs slower and slower: speed 1 at the start, 0 at 82 %
for i in range(N_):x=(i+.5)/N_;SL.append(SL[-1]+max(0,1-x/.82)**1.25/N_)
def wind(t):
    u=SL[min(N_,round(t*N_))]*12/8;amp=max(0,1-t/.84);p=sitpose(u,amp);p['jaw'][0]*=amp;look(p,.0,.0);lids(p,t,(.08,.21,.36),.02);blink(p,.55*bump(t,.40,.46,.50,.56)+.30*smooth(.5,.62,t)*(1-smooth(.68,.76,t)))
    e=smooth(.60,.86,t);q=still(sitpose(u,0));o=mixp(p,q,e);o['drum'],o['key']=p['drum'],p['key'];tw=bump(t,.915,.922,.926,.95);o['drum'][0]-=.22*smooth(.915,.93,t);o['jaw'][0]+=.05*tw;o['index'][0]+=.10*tw;return o          # one last pin
def stay(t):p=still(sitpose(0,0));u=SL[N_]*12/8;p['drum'][0]=-tau*2*u-.22;p['key'][2]=-tau*u;p['jaw'][0]=0;return p
def strike(t):                                                        # the finished one plays on the hour: only the drum and the key turn
    p=stay(0);k=smooth(0,.05,t)*(1-smooth(.93,1,t));p['drum'][0]-=tau*4*t;p['key'][2]-=tau*2*t;p['jaw'][0]+=0;p['bell'][3:]=[0,0,0];p['stache'][0]+=-.02*k*sin(tau*8*t);return p
def openc(t):                                                         # opens the little door in his own chest, politely
    p=idle(0.0);q=base();q['armL']=[-.62,0,.10];q['armL2']=[-1.45,-.70+.35*smooth(.25,.55,t),0];q['handL']=[0,0,-.1];q['head']=[.16,.08,-.05];q['armR']=[-.12,0,-.22];q['armR2']=[-.45,0,-.04];k=smooth(0,.24,t);o=mixp(hum(base(),t*.5,.6),q,k);d=smooth(.28,.62,t);o['door']=[0,1.95*d,0];r=smooth(.66,.92,t);o=mixp(o,{**o,'armL':[-.30,0,.42],'armL2':[-1.05,.25,0],'head':[-.12,0,.10]},r);h=hum(base(),t*.5,.6);o['drum'],o['key'],o['hips']=h['drum'],h['key'],h['hips'];o['door']=[0,1.95*d,0];lids(o,t,(.2,.7));return o
A={'idle':clip(8,idle),'walk':clip(1.3,walk,30),'wave':clip(2.8,wave,24,False),'work':clip(6,work,20,True,True),'sit':clip(8,sit),'wind_down':clip(12,wind,16,False),'still':clip(1,stay,2),'strike':clip(8,strike,12),'open_chest':clip(3,openc,16,False)}
for f in faces:
    if f['m']=='ray':f['ao']=0
finish('seventeen',blocks=[[0,0,.6,.5]],anim=A,ground=False,floor=False,reach=.22,rig=True,extra=dict(rig=True,height=1.9,speed=dict(walk=.62),seat=SEATY,outline=True,
 notes='loop=false clips hold their last frame: wave ends in the idle pose, wind_down ends in `still`. open_chest leaves the door open (play it backwards to close). sit, wind_down, still and strike are for a seat: put him at seatHeight - seat*scale.'))
