import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from village import *

for s in [-1,1]:
    x=s*1.032
    for j in [-1,1]:
        z=.341*j
        rod((x,.055,z),(x-.104*s,.787,z-.063*j),.104,'cedar',8,.114)
        stone(x,.073,z,.257,.146,.242)
    box((x,.69,0),(.202,.204,.891),'cedar')
    sweep([(x,.639,-.29,.108),(x,1.116,-.361,.091),(x,1.461,-.411,.092)],'cedar')
    rod((x,.823,.327),(x,1.069,.367),.079,'cedar')
    sweep([(x,1.098,-.413,.092),(x,1.172,.092,.103),(x,1.14,.399,.107),(x,1.078,.461,.068)],'salt',8)
    stud(x,1.084,.483,.066,'brass')
for j in [-1,0,1]:
    box((0,.824,.311*j),(2.87,.135,.294),'salt',.039,v=.441+.042*j)
    grain(0,.891,.311*j,2.716,side=1)
# Bent back boards and a central carved flower.
for i in range(2):
    rows=[]
    for j in range(11):
        u=j/5-1
        y=1.046+.296*i+.109*(1-u*u)
        z=-.369-.154*(1-u*u)
        rows.append([((u*1.435,y+h,z+d),v,j/10) for h,d,v in
                    [(-.127,-.05,.21),(-.127,.06,.371),(.098,.071,.593),(.144,.029,.746),(.132,-.066,.526)]])
    loft(rows,'salt',False)
star(0,1.318,-.409,.198,'brass','z',5)
stud(0,1.317,-.357,.064,'rose')
for s in [-1,1]:
    box((s*.428,.968,.057),(.809,.198,.668),'wine',.082,v=.572)
    for x in [-.154,.154]:stud(s*.428+x,1.062,.057,.035,'gold')
    sweep([(s*.428-.363,.976,.367,.016),(s*.428-.309,.979,.393,.017),(s*.428+.31,.979,.393,.017),(s*.428+.362,.977,.367,.014)],"brass",5)
    for h in [1.073,1.379]:stud(s*1.031,h,-.338,.041,'brass')
sprig(-1.134,.318,.198)
patch(.926,.418,.156)
groups['body']=[([(x,max(0,y),z) for x,y,z in ps],*rest) for ps,*rest in groups['body']]
finish('town_bench',[0,.998],[[0,0,2.89,1]])
