"""house_c: a wide corner house. Long wing at the back, short wing toward the street, a round stair tower with a pointed roof in the elbow."""
from stone import *
seed(37)
PITCH=.66;sl=sqrt(1+PITCH**2);H=4.5
# back wing: x -4..4, z -3..0.4   front wing: x -4..-0.6, z .4..3
BX=4.0;BZ0,BZ1=-3.0,.4;AX0,AX1,AZ=-4.0,-.7,2.9
RZ=(BZ0+BZ1)/2;OV=.42;EZ=BZ1+OV;EY=H-.05;main=lambda z:EY+(EZ-z)*PITCH if z>RZ else EY+(z-(BZ0-OV))*PITCH
GX=(AX0+AX1)/2;GH=(AX1-AX0)/2+OV;GY=EY+.2+GH*.74;gab=lambda x:GY-abs(x-GX)*.74
TX,TZ,TR=.35,.95,1.12                                         # the tower
def opening(w,u,v,ww,h,sh=True,rich=True,box=False,r=2.4):
    if rich:w.arch(u,v,ww,h,ring=.2,n=5,sill=True)
    else:w.arch(u,v,ww,h,ring=.2,n=4,key=False,jamb=1,plain=True,sill=True)
    w.glass(u,v,ww,h,r=r)
    if sh:w.shutters(u,v+.03,ww,h-.3,open_=(1-rng.random()*.12,1-rng.random()*.12),slats=4)
    if box:flowerbox(w,u,v-.23,wide=ww+.15,d=.34,n=12)
# back wing, the part right of the tower
s=Wall((1.3,0,BZ1),BX-1.3,H);s.back(v=.88)
s.arch(1.45,0,1.15,2.1,ring=.25,n=7);s.door(1.45,0,1.15,2.1,mat='shutter',pal='shutter',v=.7)
opening(s,1.42,2.95,.9,1.2,box=True);s.blocks(cell=(.38,.35),v=.74,cut=False,keep=lambda u,v:1 if v<1.0 else .5);s.corner(s.w,h=H-.2,v=.8)
s.tiles(0,s.w,2.45,size=.33,d=.1)
# front wing: a wide shop-like arch below, two windows above, round window in the gable
f=Wall((AX0,0,AZ),AX1-AX0,H);f.back(v=.88)
f.arch(1.65,.75,1.7,1.65,ring=.26,n=7,sill=True);f.glass(1.65,.75,1.7,1.65,lead=(3,3));flowerbox(f,1.65,.5,wide=1.9,d=.38,n=20)
f.tiles(-.05,f.w+.05,2.72,size=.33,d=.1)
opening(f,.9,3.12,.75,1.12,sh=False);opening(f,2.4,3.12,.75,1.12,sh=False);f.shutters(1.65,3.15,.62,.8,open_=(1,1),slats=5) if False else None
f.blocks(cell=(.38,.35),v=.74,cut=False,keep=lambda u,v:1 if v<1.0 else .5);f.corner(0,h=H-.2,v=.8);f.corner(f.w,h=H-.2,v=.8)
g=Wall((AX0,H,AZ),AX1-AX0,1.5,top=lambda u:max(0,(1.65-abs(u-1.65))*.74+.32));g.back(v=.88);R=.27
add([g.at(1.65+cos(a)*R,.62+sin(a)*R,.05) for a in(tau*i/12 for i in range(12))],'glow',(1,1,1),uv=[px('round',.5+.48*cos(tau*i/12),.5-.48*sin(tau*i/12),GLOW) for i in range(12)],ao=0)
for i in range(9):a=tau*i/9;rock(g.at(1.65+cos(a)*(R+.09),.62+sin(a)*(R+.09)),(.22,.1,.17),rot=(0,0,a-pi/2),v=.8+J(.08),bevel=.03,jit=.01)
g.hole(1.2,2.1,.2,1.05);g.blocks(cell=(.28,.26),v=.8,deep=.06,tall=(1,2),wide=(1,3));lamps(g.at(1.65,.62,.5),1.6,.7)
# sides and back
e=Wall((AX1,0,AZ),AZ-BZ1,H,90);e.back(v=.88);opening(e,.95,3.0,.75,1.12,rich=False);e.blocks(cell=(.5,.45),v=.76,cut=False,wide=(1,2),tall=(1,1),keep=lambda u,v:.5)
t=lambda z:main(z)-.12
w=Wall((AX0,0,BZ0),AZ-BZ0,6.5,270,top=lambda u:t(BZ0+u) if BZ0+u<BZ1 else H);w.back(v=.88)
opening(w,1.7,.9,.8,1.2,rich=False);opening(w,2.4,3.0,.8,1.15,rich=False);
w.blocks(cell=(.7,.55),v=.74,deep=.06,cut=False,wide=(1,2),tall=(1,1),keep=lambda u,v:.9 if v<1.2 else .3)
r_=Wall((BX,0,BZ1),BZ1-BZ0,6.5,90,top=lambda u:t(BZ1-u));r_.back(v=.88);opening(r_,1.6,.9,.8,1.2,rich=False);opening(r_,1.6,3.0,.8,1.15,rich=False)
r_.blocks(cell=(.7,.55),v=.74,deep=.06,cut=False,wide=(1,2),tall=(1,1),keep=lambda u,v:.9 if v<1.2 else .3)
n=Wall((BX,0,BZ0),2*BX,H,180);n.back();n.blocks(cell=(1,.9),cut=False,wide=(1,2),tall=(1,1),keep=lambda u,v:.4)
# round tower: courses of curved stones, a slit window on the stair, lit door hood
TH=5.9
def ringwall(y0,y1,k,off,v):
    for i in range(k):
        a0,a1=tau*(i+off)/k,tau*(i+1+off)/k;m=(a0+a1)/2
        if cos(m)<-.35:continue
        rr=TR+rng.uniform(.0,.05);g_=.018;P=lambda a,y,q:(TX+sin(a)*q,y,TZ+cos(a)*q);da=.03;vv=v+rng.choice([-.14,-.06,0,.06,.12]);c=np.array(rng.choice([(1,1,1),(1,.92,.86),(1,.9,.9),(.95,.94,1)]))
        o=[P(a0+.012,y0+g_,TR-.05),P(a1-.012,y0+g_,TR-.05),P(a1-.012,y1-g_,TR-.05),P(a0+.012,y1-g_,TR-.05)];I=[P(a0+da,y0+.05,rr),P(a1-da,y0+.05,rr),P(a1-da,y1-.05,rr),P(a0+da,y1-.05,rr)]
        for j in range(4):q=(j+1)%4;add([o[j],o[q],I[q],I[j]],'stone',[tint('stone',vv-.28)*c]*2+[tint('stone',vv+(.2 if j==2 else 0))*c]*2)
        add(I,'stone',[tint('stone',vv-.03)*c]*2+[tint('stone',vv+.1)*c]*2)
y=0;i=0
while y<TH-.05:
    h=min(rng.uniform(.5,.72),TH-y);ringwall(y,y+h,8,(i%2)*.5+J(.08),.7+.12*(y/TH));y+=h;i+=1
def tw(a,v,ww,h):   # a window on the tower: a flat Wall turned to the angle a, just proud of the curve
    q=Wall((TX+sin(a)*(TR+.03)-cos(a)*.8,0,TZ+cos(a)*(TR+.03)+sin(a)*.8),1.6,TH,math.degrees(a));q.arch(.8,v,ww,h,ring=.17,deep=.16,n=5,sill=True);q.glass(.8,v,ww,h,lead=(1,2));return q
tw(.25,1.0,.55,1.05);tw(.62,3.0,.6,1.15);q=tw(-.05,4.35,.62,1.15)
clump((TX+.0,4.2,TZ+TR+.18),(.5,.18,.2),12,.56,trail=2)
for i in range(4,21):
    a=tau*i/12-tau*.5
    if cos(a)<-.3 or i>15:continue
    rock((TX+sin(a)*(TR+.08),TH-.16,TZ+cos(a)*(TR+.08)),(.62,.2,.3),rot=(0,a,0),v=.84+J(.06),bevel=.04)
cone((TX,TH+.02,TZ),TR+.5,2.0,rings=5,n=13)
turn([(0,.14,.5),(.12,.2,.7),(.3,.08,.6),(.5,.05,.7),(.62,.12,.85),(.78,.1,.8),(.95,.01,.9)],at=(TX,TH+1.95,TZ),n=8)
# roofs
upS=(0,PITCH/sl,-1/sl);upN=(0,PITCH/sl,1/sl);RY=main(RZ);L=(EZ-RZ)*sl
hide=lambda p:(p.z>-2.2 and abs(p.x-GX)<GH and p.y<gab(p.x)-.02) or (p.x-TX)**2+(p.z-TZ)**2<(TR+.05)**2
roof((-BX-OV,EY,EZ),(1,0,0),upS,2*BX+2*OV,L,skip=hide,tw=.56,tl=.64)
roof((BX+OV,EY,BZ0-OV),(-1,0,0),upN,2*BX+2*OV,L,lip=False,seg=2,tw=.85,tl=.95)
ridge((-BX-OV-.03,RY+.02,RZ),(BX+OV+.03,RY+.02,RZ),r=.24,step=.55)
gl=sqrt(1+.74**2);GZ=AZ+.5;back=-1.6;under=lambda p:p.y<main(p.z)-.02 or (p.x-TX)**2+(p.z-TZ)**2<(TR+.05)**2
roof((GX-GH,GY-GH*.74,back),(0,0,1),(1/gl,.74/gl,0),GZ-back,GH*gl,skip=under,tw=.56,tl=.64)
roof((GX+GH,GY-GH*.74,GZ),(0,0,-1),(-1/gl,.74/gl,0),GZ-back,GH*gl,skip=under,tw=.56,tl=.64)
ridge((GX,GY+.02,GZ+.04),(GX,GY+.02,back+.3),r=.22,step=.5);ball((GX,GY+.33,GZ-.02),(.1,.15,.1))
for sd in(-1,1):bar((GX+sd*(GH-.02),GY-GH*.74-.08,GZ-.08),(GX,GY-.08,GZ-.08),.09,.22,mat='shutter',pal='shutter',v=.62,reg='slat')
bar((GX+GH,EY-.09,EZ-.06),(BX+OV,EY-.09,EZ-.06),.09,.16,v=.45)
for x in(-BX-OV,BX+OV):bar((x,EY-.1,EZ),(x,RY-.1,RZ),.1,.2,v=.5);bar((x,EY-.1,BZ0-OV),(x,RY-.1,RZ),.1,.2,v=.4)
with place((2.9,RY-.75,RZ+.5),turn=.1,tilt=(0,.05)):
    for i in range(3):rock((0,.36*i,0),(.78-.03*i,.35,.7-.03*i),v=.7+J(.1),bevel=.05)
    rock((0,1.08,0),(.96,.14,.9),v=.85,bevel=.05)
    for x in(-.22,.22):turn([(0,.17,.4),(.34,.14,.6),(.36,.18,.75),(.42,.17,.6)],pal='clay',n=7,at=(x,1.2,0),reg='roof')
# yard in the elbow: step, pots, bench stones, vines, lanterns
rock((2.75,0,BZ1+.45),(1.9,.16,.9),v=.76,bevel=.05,jit=.03);rock((2.75,.16,BZ1+.28),(1.5,.13,.5),v=.82,bevel=.05,jit=.03)
pot((1.75,0,BZ1+.75),.9);pot((3.85,0,BZ1+.45),.85,kind='leaf',n=12);pot((-.4,0,AZ+.45),.95);pot((-3.75,0,AZ+.45),.8,n=12)
bracket(s,2.35,2.3,out=.5,s=.9);light((3.6,1.7,BZ1+.6))
bracket(f,.3,2.25,out=.5,s=.85);bracket(f,3.02,2.25,out=.5,s=.85);light((GX,1.6,AZ+.8),r=5.5)
vine([(4.15,.1,.25,.2),(4.2,1.5,.35,.3),(4.15,3.0,.5,.36),(4.05,4.3,.75,.45),(3.6,4.9,.65,.6)],n=58,size=.8,out=(.35,.25,1))
vine([(-.62,.1,2.6,.18),(-.55,1.6,2.75,.26),(-.6,3.2,2.95,.32),(-.7,4.5,3.05,.42)],n=44,size=.74,out=(.5,.2,1))
clump((-3.6,4.75,3.05),(.6,.3,.45),16,.76,trail=2)
petals((2.6,1.7),(1.1,.4),7);petals((-1.6,AZ+.8),(1.4,.35),7)
for p in((-2.4,0,AZ+.25),(1.4,0,1.3),(3.3,0,.6)):grass(p)
def warp(x,y,z):
    q=max(0,1-y/2.6);sag=.22*max(0,1-((x-1.8)/2.6)**2)*min(1,max(0,(y-4.7)/1.2)) if z<.7 else 0
    return x*(1+.03*q*q)+.03*max(0,y-1)*(1 if x>TX-1.7 and x<TX+1.7 and z>-.2 and y>5 else .7),y-sag+.10*(abs(x)/4.4)**3*min(1,max(0,(y-4)/.5)),z*(1+.03*q*q)+.03*sin(x*1.1+y*.6)*min(1,y/2)
WARP[0]=warp
finish('house_c',blocks=[[0,-1.3,8.1,3.5],[-2.35,1.6,3.4,2.7],[.35,.95,2.3,2.3]],stand=[2.7,2.0])
