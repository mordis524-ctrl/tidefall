# UI SAMPLES (Blender as a Python module, pip install bpy): lantern sprites (abil_on abil_off oil gem red_on red_off). Writes to /tmp/uisamples/bl/ (make it first).
# sprites: ability lantern (front window for the icon), lit and dark; big oil lantern; small gem lantern; red paper lantern
import sys;sys.path.insert(0,__import__('os').path.dirname(__file__));from lib import *
which=sys.argv[1];scale=int(sys.argv[2]);out='/tmp/uisamples/bl/'
def setup(w,h,ortho,cz):
    reset(w,h,96,True,scale);world('#6a78c8',.55)
    camera((0,-10,cz+1.1),(0,0,cz),ortho=ortho)
    light('AREA',(-3,-5,5),420,'#ffe6c4',3,to=(0,0,0));light('AREA',(4,2,3),380,'#8fb4ff',2,to=(0,0,0))
def M():
    return dict(roof=mat('roof','#1f8f94',.45,'#35b5ad',2.4),wood=mat('wood','#7a4430',.65,'#9c5b3a',2.2,(1,1,5)),brass=mat('brass','#e2a63c',.32,'#ffcf66',3,metal=.55),dark=mat('dk','#241a3a',.7))
def roof(z,r,m,h=.55,n=6):
    # hexagonal curled roof, like the game's lantern posts
    lathe((0,0,z),[(r*1.12,-.02),(r*1.16,.05),(r*.86,.16),(r*.5,.36),(r*.2,h),(.0,h+.02)],m['roof'],n,.022,rot=(0,0,math.pi/6),bevel=.02)
    for i in range(n):
        a=math.pi/6+i/n*2*math.pi;ball((r*1.17*math.cos(a),r*1.17*math.sin(a),z+.04),.05,m['brass'],ink=.014)
    ball((0,0,z+h+.05),.09,m['brass'],ink=.016);tor((0,0,z+h+.24),.115,.032,m['brass'],(math.pi/2,0,0),.016)
if which in('abil_on','abil_off'):
    setup(420,520,3.12,.14);m=M();on=which=='abil_on'
    ball((0,0,0),1.06,mat('paper','#ffb545' if on else '#4a4468',.6,'#ffd27a' if on else '#5a5480',2.2,emit='#ff9a2a' if on else None,est=1.25 if on else 0),(1.02,.8,.92),.026,48)
    # paper ribs
    for z in(-.62,-.32,0.32,.62):
        k=math.sqrt(1-(z/.92)**2);o=tor((0,0,z),1,.014,mat('rib','#a8541c' if on else '#2c2748',.7),ink=0);o.scale=(1.03*k,.81*k,1)
    # the window ring that holds the ability picture
    tor((0,-.72,0),.86,.075,m['brass'],(math.pi/2,0,0),.02,64)
    roof(.86,.66,m,.42);lathe((0,0,-1.02),[(0,-.02),(.42,-.02),(.5,.08),(.46,.17),(0,.17)],m['wood'],6,.022,rot=(0,0,math.pi/6))
    tube([(0,-.02,-1.02),(0,-.02,-1.2)],.03,m['brass'],.014);ball((0,0,-1.24),.075,mat('tas','#e0445e',.6),ink=.014)
if which=='oil':
    setup(560,680,3.55,.1);m=M()
    g=mat('glass','#cfe6ff',.04,alpha=.05)
    lathe((0,0,-.95),[(.78,0),(1.0,.25),(1.08,.75),(1.0,1.3),(.74,1.62)],g,40,0)
    for i in range(6):
        a=i/6*2*math.pi+math.pi/6
        if i in(3,4,5) and i==4: continue
        P=[((r)*math.cos(a),(r)*math.sin(a),z-.95) for r,z in[(.8,0),(1.06,.28),(1.13,.75),(1.06,1.3),(.78,1.64)]];tube(P,.042,m['brass'],.018)
    lathe((0,0,-1.32),[(0,0),(1.02,0),(1.08,.1),(.96,.2),(.9,.4),(0,.4)],m['wood'],6,.024,rot=(0,0,math.pi/6),bevel=.02)
    tor((0,0,-.93),.86,.05,m['brass'],ink=.018);tor((0,0,.68),.78,.05,m['brass'],ink=.018)
    roof(.72,.92,m,.6)
if which=='gem':
    setup(260,320,2.6,.1);m=M()
    lathe((0,0,-.62),[(.5,0),(.72,.3),(.72,.8),(.5,1.1)],mat('glass2','#cfe6ff',.05,alpha=.12),6,.0,rot=(0,0,0))
    for i in range(6):
        a=i/6*2*math.pi;P=[(r*math.cos(a),r*math.sin(a),z-.62) for r,z in[(.5,0),(.74,.3),(.74,.8),(.5,1.1)]];
        if math.sin(a)<-.5 and False:continue
        tube(P,.03,m['brass'],.018)
    lathe((0,0,-.86),[(0,0),(.55,0),(.6,.1),(.5,.24),(0,.24)],m['wood'],6,.024,bevel=.02);roof(.5,.58,m,.4)
if which in('red_on','red_off'):
    setup(200,230,2.7,-.02);m=M();on=which=='red_on'
    ball((0,0,0),1,mat('paper','#ff4d4d' if on else '#3a3154',.6,'#ff7a4a' if on else '#463c62',2.2,emit='#ff3a2a' if on else None,est=.55 if on else 0),(1,.9,.86),.045,40)
    for z in(-.5,-.17,.17,.5):
        k=math.sqrt(1-(z/.86)**2);o=tor((0,0,z),1,.02,mat('rib','#8a1530' if on else '#241d3c',.7),ink=0);o.scale=(1.01*k,.91*k,1)
    for z in(.86,-.86): cyl((0,0,z),.4,.16,m['brass'],ink=.04)
    ball((0,0,-1.12),.1,m['brass'],ink=.03);tor((0,0,1.08),.13,.04,m['brass'],(math.pi/2,0,0),.03)
render(out+which+'.png')
