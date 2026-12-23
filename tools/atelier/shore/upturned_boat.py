import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from harbor import *

sections=[(-1.69,.45,.44),(-1.46,.69,.52),(-.8,.855,.643),(0,.89,.69),(.71,.776,.66),(1.33,.46,.594),(1.69,.168,.47),(1.83,.036,.3)]
for s in [-1,1]:
    for i,k in enumerate(['cedar','linen','lagoon','lagoon','lagoon','depth']):
        rows=[]
        for j,(z,w,h) in enumerate(sections):
            row=[]
            for f,dr,dv in [(0,-.056,-.22),(0,0,-.14),(.81,.01,.12),(1,0,.24),(1,-.056,-.03)]:
                a=(i+f)*pi/12
                pos=(s*(w+dr)*cos(a),.076+(h+dr)*sin(a),z*(1-.053*sin(a)))
                row.append((pos,.351+i*.042+dv+.051*sin(j*3+i),j/8))
            rows.append(row)
        loft(rows,k,False)
    sweep([(s*w,.073,z,.074) for z,w,h in sections],'cedar',8)
    for z,w,h in sections[1:-1]:
        stud(s*(w-.003),.076+h*.137,z,.031)
    sweep([(s*.422*cos(a),.066+.431*sin(a),-1.681,.052) for a in np.linspace(0,pi*.5,7)],'salt',7)
    for j in range(5):
        a=j*.281
        face([(0,.053,-1.658),(s*.44*cos(a),.054+.438*sin(a),-1.658),(s*.44*cos(a+.281),.054+.438*sin(a+.281),-1.658)],'cedar',[.2,.6,.53])
sweep([(0,h+.095,z*.946,.064) for z,w,h in sections],'salt',9)
for i in range(3):
    z=.5+i*.096
    sweep([((.873-.16*z)*cos(a),.063+.724*sin(a)+.078*sin(a)**24,z,.045) for a in np.linspace(0,pi,17)],'linen',6)
# A paddle on the sand.
rod((-.89,.079,-1.51),(-1.12,.08,.76),.046,'salt',8)
box((-1.139,.064,.925),(.391,.105,.804),'berry',.049,(0,-.1,0))
box((-1.166,.063,1.177),(.397,.115,.091),'linen',.03,(0,-.1,0))
star(-1.131,.121,.94,.142,'gold')
rod((-.997,.075,-1.461),(-.78,.075,-1.448),.067,'cedar')
for j in range(4):
    ball(.78+j*.104,.077,-.72+.178*j,.114,.077,.137,'rock',8,5)
star(.952,.156,-.48,.192,'berry',n=5)
# Set the lowest point of the resting prop on the sand.
base=min(p[1] for pts,*_ in groups['body'] for p in pts)
groups['body']=[([(x,y-base,z) for x,y,z in pts],*rest) for pts,*rest in groups['body']]
finish_shore('upturned_boat')
