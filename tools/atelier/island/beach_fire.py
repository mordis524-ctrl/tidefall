import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from workshop import *

light=shine((1,.261,.018),1.77,'Suncoal')
# Driftwood seats smooth along the top, with little branch stubs and exposed rings.
for s in [-1,1]:
    x=s*1.456
    sweep([(x-.096*s,.253,-1.086,.221),(x,.317,-.81,.277),(x+.094*s,.273,.114,.267),
           (x,.29,.772,.249),(x-.136*s,.311,1.136,.222)],'salt',10)
    for j in [-1,1]:
        sweep([(x+s*.11*j,.536,-.796,.007),(x+s*(.063+.094*j),.551,-.408,.023),
               (x+s*(.089+.071*j),.537,.048,.019),(x+s*.084*j,.524,.666,.006)],'cedar',5)
    hoop(x-.117*s,.312,1.16,.142,.022,'linen',11,axis='z')
    hoop(x-.117*s,.312,1.163,.082,.014,'salt',9,axis='z')
    for z,r in [(-1.086,.207),(1.136,.201)]:
        x1=x-s*(.136 if z>0 else .096)
        y=.311 if z>0 else .253
        turn([(-.013,r,.35),(.011,r,.69),(.024,r*.54,.534),(.028,r*.28,.37)],'cedar',9,(x1,y,z),'z')
    sweep([(x,.23,-.737,.141),(x+.327*s,.417,-.718,.093),(x+.419*s,.622,-.614,.052)],'cedar',7)
    for z in [.781,-.686]:
        rod((x-.368,.099,z),(x+.368,.099,z),.099,'cedar',8)
    for i in range(3):
        sweep([(x+s*.287,.06,-.605,.039),(x+s*.446,.275,-.48-.123*i,.124),
               (x+s*.617,.409+.07*i,-.367-.24*i,.013)],'green',6,.463)
    star(x+.351*s,.053,.629,.169,'berry',n=5,tilt=.615)
for i in range(13):
    a=i*tau/13
    r=.761+.043*sin(i*2)
    ball(r*sin(a),.144,r*cos(a),.223,.145+.035*sin(i*4),.215,'slate' if i%3==0 else 'rock',8,4,.452+.143*sin(i*4))
for i in range(8):
    a=tau*i/8+.131
    rod((.697*sin(a),.223,.697*cos(a)),(.166*sin(a+.452),.664,.166*cos(a+.452)),.112,'cedar',8,.079)
    rod((.716*sin(a),.207,.716*cos(a)),(.69*sin(a),.226,.69*cos(a)),.084,'salt',7)
for i in range(6):
    a=i*tau/6
    ball(.429*sin(a),.201,.429*cos(a),.138,.098,.148,light,7,3)
ball(0,.414,0,.41,.389,.406,light,11,6)
for i in range(5):
    a=tau*i/5
    x,z=.221*sin(a),.221*cos(a)
    joint('tongue'+str(i),(x,.29,z))
    h=.846+.158*sin(i*4)
    sweep([(x,.233,z,.125),(x,.571,z,.246),(x-.084,.811,z,.158),
           (x+.121,.43+h*.865,z-.054,.079),(x+.063,.546+h,z,.003)],'fire',8,light=.664)
    sweep([(1.34*x,.29,1.34*z,.122),(1.527*x,.561,1.527*z,.138),
           (x*1.54-.089,.849,x*.08+1.51*z,.052),(x*1.58,.985,z*1.46,.007)],light,7)
    ball(x*2.046,1.314+.307*sin(i*2),z*2,.026,.046,.026,light,6,3)
    ball(x+.058,1.711+.239*cos(i),z,.032,.066,.029,light,6,3)
def flicker(c,t):
    p={}
    for i in range(5):
        a=tau*t+i*1.537
        p['tongue'+str(i)]=((.102*cos(a*2),0,.162*sin(a*3)),None,(1,1+.185*sin(a*3)+.079*cos(a*5),1))
    return p
build('beach_fire',[0,1.722],[[0,0,1.552,1.552],[-1.456,0,.647,2.222],[1.456,0,.647,2.222]],2,flicker)
