# UI SAMPLES (Blender as a Python module, pip install bpy): Look 2 Bag scene. Writes to /tmp/uisamples/bl/ (make it first).
import sys;sys.path.insert(0,__import__('os').path.dirname(__file__));from lib import *
scale=int(sys.argv[1]);random.seed(5);s=reset(1920,1080,int(sys.argv[2]),False,scale);world('#8a7fc0',.35)
camera((0,0,20),(0,0,0),ortho=19.2)
def X(px):return (px-960)/100
def Y(py):return (540-py)/100
wood=[mat('w%d'%i,c,.55,d,1.1,(.35,3.5,1),bump=.2) for i,(c,d) in enumerate([('#2b3f63','#3a5680'),('#263858','#345075'),('#30466c','#3f5e8a')])]
for i in range(8): box((0,-5.4+1.35*i+.6,-.3),(20,1.32,.3),wood[i%3],bevel=.04,ink=.02)
leather=mat('lea','#0f6a70',.5,'#168a88',3,bump=.25);gold=mat('gold','#e6a93a',.3,'#ffd677',2.5,metal=.45);page=mat('page','#f3d9a0',.9,'#f8e4b6',1.0,detail=6,bump=.05)
edge=mat('edge','#d9b374',.9,'#f0d398',14,(1,.02,1) )
# cover
x0,x1,y0,y1=176,1744,128,1026
box((0,(Y(y0)+Y(y1))/2,.1),((x1-x0)/100+.84,(y1-y0)/100+.80,.22),leather,bevel=.12,ink=.035)
# page block edges: several sheets, each a little smaller
for k in range(5):
    e=.20-.045*k;box((0,(Y(y0)+Y(y1))/2,.26+.05*k),((x1-x0)/100+2*e-.1,(y1-y0)/100+e*.9-.05,.05),mat('sh%d'%(k%2),['#e2bf80','#f1d59a'][k%2],.9),bevel=.01,ink=.012)
# the two open pages, curved toward the gutter
def pg(sd):
    n=40;vs=[];fs=[];W=(x1-x0)/200-.02;H=(y1-y0)/200-.02;cy=(Y(y0)+Y(y1))/2
    for i in range(n+1):
        t=(i/n)**1.8;x=W*t;z=.50+.34*math.exp(-((t-.03)/.17)**2)-.62*math.exp(-(t/.022)**1.6)+.05*math.sin(t*3.1)
        for y in(-H,H): vs.append((sd*x,cy+y,z))
    for i in range(n): b=2*i;fs.append((b,b+2,b+3,b+1) if sd>0 else (b,b+1,b+3,b+2))
    mesh(vs,fs,page,ink=.0,smooth=True)
    P=[(sd*W,cy-H,.57),(sd*W,cy+H,.57)];tube(P,.012,mat('ink2','#5a3a24',.9),0)
pg(1);pg(-1)
# gold corners on the cover
for sx in(-1,1):
    for sy in(-1,1):
        cx=sx*((x1-x0)/200+.40);cy=(Y(y0)+Y(y1))/2+sy*((y1-y0)/200+.38)
        mesh([(cx,cy,.23),(cx-sx*.95,cy,.23),(cx-sx*.55,cy-sy*.28,.23),(cx-sx*.28,cy-sy*.55,.23),(cx,cy-sy*.95,.23)],[(0,1,2,3,4) if sx*sy<0 else (4,3,2,1,0)],gold,solid=.09,bevel=.03,ink=.02,smooth=False)
        ball((cx-sx*.2,cy-sy*.2,.36),.075,gold,ink=.014)
# cloth tabs along the top of the book (tucked under the pages)
pos={'tabs':[]};cols=[('#d8475e','#e8627a'),('#e08a2e','#f0a648'),('#7a56b8','#9270cc'),('#2f9a72','#44b488'),('#2f78b8','#4a94d0'),('#c2549a','#d873b0')]
for i in range(6):
    px=355+i*242;m=mat('tab%d'%i,cols[i][0],.8,cols[i][1],3,(1,4,1),bump=.15);w=1.06
    o=mesh([(-w,-1.0,0),(w,-1.0,0),(w,.36,0),(w*.86,.50,0),(-w*.86,.50,0),(-w,.36,0)],[(0,1,2,3,4,5)],m,(X(px),Y(88),.36),solid=.05,bevel=.02,ink=.022);o.rotation_euler=(0,0,random.uniform(-.02,.02));pos['tabs'].append([px,80])
    tube([(X(px)-w*.88,Y(88)+.40,.43),(X(px)+w*.88,Y(88)+.40,.43)],.012,mat('thr','#ffe7b0',.8),0)
# ribbon bookmark
tube([(X(1010),Y(990),.6),(X(1012),Y(1040),.6),(X(1004),Y(1078),.3)],.001,gold,0)
mesh([(X(1690),Y(1000),.62),(X(1734),Y(1000),.62),(X(1740),Y(1085),.5),(X(1714),Y(1068),.5),(X(1688),Y(1085),.5)],[(0,1,2,3,4)],mat('bm','#d8475e',.7),solid=.02,ink=.018)
# things on the desk
def shell(px,py,r,c,c2):
    x,y=X(px),Y(py)
    for i in range(7):
        a=math.radians(-60+20*i)+.5;tube([(x,y,.05),(x+r*.55*math.cos(a),y+r*.55*math.sin(a),.2),(x+r*math.cos(a),y+r*math.sin(a),.06)],r*.14,mat('sl'+c+str(i%2),[c,c2][i%2],.5),.018,taper=lambda t:.35+.9*t)
shell(70,985,.62,'#ff9d86','#ffd0b8');shell(1862,300,.5,'#ffd59a','#fff0cc')
lathe((X(66),Y(210),0),[(.0,0),(.48,0),(.52,.3),(.36,.62),(.42,.7),(.30,.7),(.27,.5),(0,.45)],mat('ip','#1f8f94',.2,'#2fb0a8',3),32,.024);ball((X(66),Y(210),.47),.27,mat('ik','#160f30',.1),(1,1,.15),ink=0)
tor((X(66),Y(210),.7),.36,.04,gold,ink=.016)
# quill
tube([(X(40),Y(640),.1),(X(62),Y(480),.35),(X(96),Y(330),.3)],.022,mat('qs','#fff2d8',.6),.012)
for i in range(26):
    t=i/25;cx=X(47+36*t**1.2);cy=Y(600-250*t);L=.36*math.sin(math.pi*min(1,.12+t*.9))
    for sd in(-1,1): tube([(cx,cy,.3),(cx+sd*L*.7,cy+.14,.33),(cx+sd*L,cy+.36,.3)],.035,mat('qf%d'%(i%2),['#ff8f7a','#ffb09a'][i%2],.8),.012 if i%3==0 else 0)
for i in range(34):
    a=random.random();px,py=random.choice([(random.uniform(0,130),random.uniform(0,1080)),(random.uniform(1795,1920),random.uniform(0,1080)),(random.uniform(0,1920),random.uniform(4,40))]);o=ball((X(px),Y(py),.05),random.uniform(.07,.12),mat('pt%d'%(i%2),['#ff8fb8','#ffc0d8'][i%2],.7),(1,.62,.22),ink=.012,seg=12);o.rotation_euler=(0,0,random.uniform(0,6))
# candle glow at the right
lathe((X(1866),Y(820),0),[(0,0),(.55,0),(.6,.12),(.3,.16),(0,.16)],gold,32,.022);cyl((X(1866),Y(820),.5),.24,.75,mat('wax','#fff0d0',.6,emit='#ffcf88',est=.25),ink=.02);ball((X(1866),Y(820),1.05),.1,emi('fl','#ffd070',9),(1,1,1.8),ink=0)
light('POINT',(X(1840),Y(820),2.2),190,'#ffa850',.3);GLOSS[0]=False
light('AREA',(10,6,12),700,'#ffe2c4',6,to=(2,0,0));light('AREA',(-9,7,11),1750,'#fff0dc',5,to=(0,0,0));light('POINT',(X(20),Y(80),3),60,'#ffa850',.3)
json.dump(pos,open('/tmp/uisamples/bl/book.json','w'))
render('/tmp/uisamples/bl/book.png')
