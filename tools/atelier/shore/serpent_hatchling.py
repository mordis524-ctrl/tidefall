import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from shoal import *

# An S-curve running from the throat to a little split caudal fan.
joint('neck',(0,.065,.397))
joint('head',(0,.84,.588),'neck')
joint('bend',(.483,.034,-.407))
joint('tail',(-.294,.038,-1.31),'bend')
joint()
curve=[(0,1.012,.709,.302),(0,.716,.591,.331),(-.137,.352,.673,.357),
       (-.092,.036,.485,.381),(.273,-.057,.128,.341),(.563,.018,-.336,.307),
       (.44,.154,-.741,.261),(-.026,.194,-1.017,.218),(-.412,.037,-1.364,.195),
       (-.483,-.068,-1.707,.15),(-.284,.034,-2.044,.119),(.023,.242,-2.331,.086),(.112,.361,-2.572,.057)]
curl(curve,'lagoon',14,steps=3)
for j in range(5,11):
    x,y,z,r=curve[j]
    sweep([(x,y+r*.72,z,.102),(x+.063,y+r+.123,z-.056,.107),(x+.127,y+r+.237,z-.196,.008)],'fire',8,.6)
for s in [-1,1]:
    for j in [5,6,8,9]:
        x,y,z,r=curve[j]
        ball(x+s*r*.684,y+r*.642,z,.052,.046,.061,'teal',7,4,.764)
    joint('tail')
    sweep([(.096,.357,-2.524,.035),(.125+s*.161,.517,-2.695,.046),(.14+s*.322,.549,-2.861,.009)],'gold',6)
    sweep([(.058,.316,-2.439,.071),(.099+s*.174,.391,-2.63,.159),(.122+s*.32,.453,-2.839,.116),(.135+s*.427,.543,-2.996,.006)],'berry',8,.457)
    joint()
joint('neck')
for i,(x,y,z) in enumerate([(-.09,.201,.752),(-.121,.395,.898),(-.076,.6,.824),(-.024,.796,.793)]):
    ball(x,y,z,.23,.139,.133,'linen',10,5,.51+.074*i)
joint('head')
ball(0,1.228,.836,.71,.631,.697,'teal',22,12)
ball(0,.948,1.213,.541,.329,.482,'linen',16,8)
ball(0,1.089,1.326,.489,.299,.477,'lagoon',16,8,.614)
# Tight, downturned pout with two small teeth.
sweep([(x,1.116-.177*(x/.41)**2,1.337+.461*sqrt(max(0,1-(x/.486)**2))-.048*(x/.41)**2,.035) for x in np.linspace(-.407,.407,17)],'depth',7)
for s in [-1,1]:
    eye(s*.358,1.398,1.326,.206,'fire',True)
    ball(s*.173,1.242,1.687,.061,.046,.058,'depth',8,4,.196)
    sweep([(s*.249,1.041,1.711,.064),(s*.213,.959,1.721,.049),(s*.18,.903,1.734,.006)],'cream',7)
    # Teardrop horns, cheek fins and pearl freckles.
    curl([(s*.398,1.629,.689,.156),(s*.554,1.898,.512,.149),(s*.557,2.107,.329,.081),(s*.491,2.24,.199,.008)],'gold',10)
    for j in range(2):
        hoop(s*(.472+j*.045),1.769+j*.114,.61-.077*j,.168-.009*j,.024,'berry',11)
    for j in range(3):
        x=s*(1.149-.053*j)
        y=1.745-.344*j
        sweep([(s*.504,1.24-.056*j,.739,.17),(s*.81,1.366-.19*j,.566,.183),(x,y,.291,.043),(x*1.067,y+.083,.225,.008)],'berry',8,.618)
        sweep([(s*.579,1.339-.066*j,.898,.039),(s*.843,1.427-.209*j,.653,.052),(x,y,.322,.012)],'gold',6)
    for j in range(3):
        ball(s*(.529+.055*j),1.093+.034*j,1.232-.094*j,.073,.047,.049,'cream',8,4)
    joint('paddle'+str(s),(s*.285,.222,.494))
    sweep([(s*.192,.231,.518,.136),(s*.483,.241,.499,.174),(s*.762,.215,.256,.146),(s*.881,.262,.003,.017)],'teal',10,.71)
    joint('head')
for j in range(3):
    sweep([(0,1.774-.133*j,.91-.236*j,.161),(0,2.021-.195*j,.738-.251*j,.132),(0,2.165-.234*j,.458-.211*j,.005)],'fire',9,.52)
star(0,1.771,1.238,.155,'gold','z')
for s in [-1,1]:
    for j in range(3):
        ball(s*(.23+.061*j),1.739-.035*j,1.012-.092*j,.079,.061,.085,'lagoon',8,4)
def weights(k,x,y,z):
    if k!='body':return
    if z>.181:
        f=min(1,max(0,(z-.181)*1.4+y*.42))
        return {'neck':f,'body':1-f}
    f=min(1,max(0,(-z-.049)/.823))
    h=min(1,max(0,(-z-1.019)/.703))
    return {'body':1-f,'bend':f-h,'tail':h}
def motion(c,t):
    u=tau*t
    grump=bell(t) if c=='huff' else 0
    speed=1 if c=='swim' else .36
    h=grump*sin(3*u)
    p={'body':((.024*cos(u),.129*speed*sin(u),.048*sin(u)),(0,.079*sin(u)+.149*grump,0)),
       'neck':((.073*sin(u)+.17*speed-.238*grump,.091*cos(u),.045*cos(u)),),
       'head':((-.099*speed+.137*h,.148*sin(u)+.42*h,-.087*sin(u)+.157*grump),None,(1+.134*grump,1-.064*grump,1+.062*grump)),
       'bend':((.12*speed*sin(u),.504*speed*sin(u-1.17),0),),
       'tail':((.296*speed*sin(u-.4)+.46*h,.68*speed*sin(u-2.27),0),)}
    for s in [-1,1]:
        p['paddle'+str(s)]=((.342*speed*cos(u),s*.36*speed*sin(u),s*(.358*speed*cos(u)+.825*grump)),)
    return p
finish_shore('serpent_hatchling',{'idle':(3,True),'swim':(1.75,True),'huff':(2.5,False)},motion,weights)
