"""Small goods for any shop, stall or table. Each stands on y 0 and is about half a meter wide.
goods_fruit, goods_bread, goods_fish, goods_bottles, goods_cloth, goods_lanterns, goods_books, goods_shells"""
from stone import *
def basket(r=.24,h=.17,pal='wood',v=.6):
    turn([(0,r*.78,v-.25),(h*.35,r*.92,v),(h*.7,r*.97,v-.1),(h,r*1.06,v+.2),(h*1.12,r*1.02,v+.25),(h*.8,r*.86,.15)],pal=pal,n=11,reg='wood',caps=(False,True),wob=.02)
def pile(r,y,n,size,pal,v,sq=1,leaf=0):
    for i in range(n):
        a=i*2.4;t=i/n;q=r*sqrt(1-t)*.92;ball((cos(a)*q,y+t*r*.75,sin(a)*q),(size*rng.uniform(.9,1.1),size*sq,size*rng.uniform(.9,1.1)),pal=pal if isinstance(pal,str) else pal[i%len(pal)],v=v+J(.07),n=7,m=5)
def done(n,power=1.0):finish(n,reach=.4)
fresh();seed(1);basket();pile(.2,.2,13,.075,['brass','clay','brass'],.68)
for a in(.4,2.6,4.6):card((cos(a)*.2,.27,sin(a)*.2),.22,'leaf',.7)
done('goods_fruit')
fresh();seed(2);basket(.25,.13)
for i in range(4):
    with place((-.14+.1*i,.2+.02*(i%2),.0),turn=.25+J(.12)):loft([[((cos(tau*k/8)*w,.055+sin(tau*k/8)*w*.8,z),tint('wood',.72+.16*sin(tau*k/8)+(.12 if j%2 else 0))) for k in range(8)] for j,(z,w) in enumerate(((-.24,.012),(-.18,.055),(-.06,.075),(.06,.075),(.18,.055),(.24,.012)))],'paint','plain')
ball((.17,.27,.12),(.1,.075,.1),pal='wood',v=.76,n=9,m=5);ball((-.15,.27,.15),(.1,.075,.1),pal='wood',v=.7,n=9,m=5)
done('goods_bread')
fresh();seed(3)
rock((0,0,0),(.62,.12,.44),'paint','wood',.55,.02,reg='wood',jit=.008)
for i in range(16):a=i*2.4;q=sqrt((i+.5)/16);ball((cos(a)*q*.27,.13,sin(a)*q*.18),(.055,.035,.055),pal='tint',v=.86+J(.06),n=5,m=3)
for i,(p,v) in enumerate((('sea',.62),('clay',.72),('sea',.72),('brass',.66))):fish((-.04+J(.03),.155+.01*(i%2),-.15+.1*i),J(.12),p,v)
done('goods_fish')
fresh();seed(4)
for x,z,p,h,k in((-.17,.02,'clay',.42,1.2),(0,-.07,'leaf',.5,1.25),(.17,.0,'brass',.38,1.3),(-.07,.13,'sea',.32,1.3),(.1,.14,'clay',.34,1.1)):
    turn([(0,.055*k,.3),(.02,.068*k,.5),(h*.5,.068*k,.62),(h*.7,.026*k,.7),(h*.9,.026*k,.6),(h*.92,.036*k,.8),(h,.03*k,.9)],pal=p,n=8,at=(x,0,z));turn([(h,.022*k,.5),(h+.05,.024*k,.7)],pal='wood',n=6,at=(x,0,z))
done('goods_bottles')
fresh();seed(5)
def bolt(y,z,mat,pal,v,L=.56,r=.075):
    rows=[[((x,y+sin(tau*k/9)*r,z+cos(tau*k/9)*r),tint(pal,v+.2*sin(tau*k/9+.4))) for k in range(9)] for x in(-L/2,-L*.17,L*.17,L/2)];loft(rows,mat,'cloth',(True,True))
    for x in(-L/2,L/2):turn([(0,.02,.4),(.05,.02,.7)],pal='wood',n=5,at=(x,y-.02,z))
for i,(y,z,m,p,v) in enumerate(((.08,-.16,'cloth','cloth',.62),(.08,0,'paint','cream',.8),(.08,.16,'paint','sea',.6),(.21,-.08,'paint','brass',.7),(.21,.08,'cloth','cloth',.72),(.34,0,'paint','cream',.86))):bolt(y,z,m,p,v)
add([(-.2,.05,.24),(.16,.05,.25),(.15,.2,.16),(-.2,.21,.16)],'paint',tint('sea',.66),reg='cloth')
done('goods_cloth')
fresh();seed(6);lantern((-.14,.3,-.04),.85,hang=False,lamp=.8,r=1.2);lantern((.15,.24,.06),.66,hang=False,lamp=.6,r=1.0);lantern((.02,.19,-.2),.5,hang=False,lamp=.5,r=.8);light((0,.4,.1),r=2);done('goods_lanterns')
fresh();seed(7)
y=0
for i,(p,v,w) in enumerate((('clay',.45,.44),('sea',.45,.4),('leaf',.55,.42),('brass',.6,.34))):
    with place((-.06+J(.03),y,J(.02)),turn=J(.3)):
        rock((0,0,0),(w,.075,.3),'paint',p,v,.012,reg='cloth',jit=.004);rock((.012,.012,.008),(w,.05,.29),'paint','cream',.8,.004,jit=0)
    y+=.078
with place((.24,0,.1),turn=.4):   # one open on a drawing of the moon
    add([(-.2,.03,.13),(0,.06,.13),(0,.06,-.13),(-.2,.03,-.13)],'paint',tint('cream',.9),reg='plain');add([(0,.06,.13),(.2,.03,.13),(.2,.03,-.13),(0,.06,-.13)],'paint',tint('cream',.8),reg='plain')
    add([(.1+cos(tau*i/9)*.05,.05,sin(tau*i/9)*.05) for i in range(9)][::-1],'paint',tint('clay',.5),reg='plain')
done('goods_books')
fresh();seed(8);basket(.26,.1,v=.7)
for x,z,t,p,k,lean in((-.1,-.08,.3,'bloom',.2,-.75),(.12,-.06,-.35,'sea',.18,-.8),(.0,.1,.05,'clay',.17,-.95)):
    with place((x,.12,z),turn=t,tilt=(lean,0)):      # a fan with raised ribs
        n=8
        for j in range(n):
            a0,a1=.25+(pi-.5)*j/n,.25+(pi-.5)*(j+1)/n;m=(a0+a1)/2;R=lambda a,q,h:(cos(a)*k*q,sin(a)*k*q*1.05,h)
            for q0,q1,h0,h1,v0,v1 in((.12,.6,.02,.07,.5,.66),(.6,1.04,.07,.03,.66,.9)):
                add([R(a1,q0,0),R(m,q0,h0),R(m,q1,h1),R(a1,q1,0)][::-1],'paint',[tint(p,v1-.2),tint(p,v1),tint(p,v0),tint(p,v0-.2)],reg='plain');add([R(m,q0,h0),R(a0,q0,0),R(a0,q1,0),R(m,q1,h1)][::-1],'paint',[tint(p,v1),tint(p,v1-.2),tint(p,v0-.2),tint(p,v0)],reg='plain')
        ball((0,.01,.02),(.05,.03,.03),pal=p,v=.6,n=6,m=3)
for x,z,r in((.04,.2,.05),(-.14,.14,.036),(.17,.13,.04)):ball((x,.14,z),r,pal='cream',v=.86,n=8,m=5)
done('goods_shells')
