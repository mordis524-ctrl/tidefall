import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from shoal import *

light=shine((.13,.818,1),1.38,'Starlight')
# Span, rise, leading edge, trailing edge, thickness
sections=[(0,.02,1.12,-1.365,.387),(.365,.013,1.144,-1.192,.336),(.63,0,1.087,-.957,.265),(.828,0,1.017,-.78,.186),
          (1.14,-.029,.885,-.714,.14),(1.48,-.056,.68,-.708,.113),(1.862,-.043,.426,-.761,.101),
          (2.228,.026,.104,-.827,.089),(2.56,.141,-.328,-.912,.067),(2.798,.258,-.776,-1.039,.039),(2.894,.321,-1.065,-1.108,.012)]
def span(x,u):
    w=abs(x)
    y,a,b,d=[np.interp(w,[q[0] for q in sections],[q[i] for q in sections]) for i in range(1,5)]
    return (x,y+d*sin(u*pi)**.7,b+(a-b)*u)
for s in [-1,1]:
    side=str(s)
    joint('fin'+side,(s*.491,0,0))
    joint('tip'+side,(s*1.629,0,-.16),'fin'+side)
    joint('fin'+side)
    rows=[]
    for x,y,a,b,d in sections:
        row=[]
        for i in range(28):
            theta=tau*i/28
            u=.5+.5*cos(theta)
            v=sin(theta)
            row.append(((s*x,y+d*math.copysign(sin(pi*u)**.7,v),b+(a-b)*u),.37+.236*v+.145*x/3+.046*cos(theta*7),u))
        rows.append(row)
    loft(rows,'depth',True,False)
    for u,r,k in [(.978,.035,'teal'),(.049,.052,'violet'),(.135,.034,'teal')]:
        sweep([(*span(s*x,u),r*(1 if x<2.56 else .47)) for x,*_ in sections],k,7)
    # One long painted crescent crossing each wing.
    sweep([(*span(s*x,u),r) for x,u,r in [(.69,.74,.011),(1.012,.62,.069),(1.315,.553,.112),(1.728,.566,.081),(2.14,.662,.041),(2.57,.782,.007)]],'teal',7,.66)
    for i,(x,u,r) in enumerate([(.72,.578,.126),(1.06,.406,.174),(1.485,.336,.077),(1.761,.399,.121),(2.134,.452,.074),(1.408,.759,.14),(1.828,.803,.051),(2.33,.756,.048)]):
        a,b,c=span(s*x,u)
        star(a,b+.024,c,r*1.28,'teal',tilt=.12*s)
        star(a,b+.058,c,r,light,tilt=.12*s)
    for i in range(11):
        x=.575+i*.164
        a,b,c=span(s*x,.246+.028*cos(4*i))
        ball(a,b+.013,c,.036,.025,.038,light,7,4)
    joint()
    # Paired rolled cephalic fins and amber eyes.
    curl([(s*.466,.056,.867,.181),(s*.593,.081,1.268,.165),(s*.659,.206,1.553,.12),(s*.499,.342,1.732,.065),(s*.395,.363,1.664,.014)],'lagoon',10)
    sweep([(s*.525,.195,1.101,.028),(s*.588,.269,1.386,.047),(s*.481,.388,1.689,.011)],'gold',7)
    eye(s*.437,.264,.991,.144)
    for i in range(3):
        z=.691-.177*i
        ball(s*(.636+.06*i),.219-.013*i,z,.057,.031,.081,'teal',8,4)
ball(0,-.096,.792,.586,.216,.512,'cream',16,7)
sweep([(x,-.033+.065*(x/.4)**2,.806+.496*sqrt(1-(x/.574)**2),.025) for x in np.linspace(-.419,.419,11)],'depth',7)
for z,r,h in [(.419,.333,.403),(-.07,.18,.407),(-.412,.122,.378),(-.659,.081,.325)]:
    star(0,h,z,r,'gold')
    star(0,h+.04,z,.662*r,light)
joint('tail',(0,0,-.874))
sweep([(0,.018,-.774,.186),(0,.035,-1.383,.105),(.113,.108,-1.829,.063),(.191,.128,-2.19,.051),(.158,.131,-2.586,.044),(-.025,.21,-2.984,.032),(-.133,.358,-3.332,.006)],'lagoon',9)
sweep([(0,.072,-.67,.116),(0,.301,-1.011,.142),(0,.488,-1.539,.017)],'violet',8,.55)
joint('tailEnd',(.175,.124,-2.156),'tail')
star(-.032,.239,-2.983,.19,'gold')
star(-.032,.271,-2.983,.135,light)
def weights(k,x,y,z):
    if k.startswith('fin'):
        s=k[3:]
        f=min(1,max(0,(abs(x)-.46)/.52))
        t=min(1,max(0,(abs(x)-1.28)/.787))
        return {'body':1-f,k:f-t,'tip'+s:t}
    if k=='tail':
        t=min(1,max(0,(-z-1.741)/.812))
        return {k:1-t,'tailEnd':t}
def motion(c,t):
    u=tau*t
    bank=bell(t) if c=='star_bank' else 0
    power=.32 if c=='idle' else 1
    p={'body':((.064*cos(u)-.19*bank,.218*bank,.054*sin(u)+.646*bank),(0,.108*sin(u)+1.23*bank,0)),
       'tail':((.092*sin(u),.257*sin(u-.4),0),),'tailEnd':((.142*cos(u),.351*sin(u-1.54),0),)}
    for s in [-1,1]:
        p['fin'+str(s)]=((.094*power*cos(u),0,s*.466*power*sin(u)),)
        p['tip'+str(s)]=((0,0,s*.672*power*sin(u-1.094)*(1-.81*bank)),)
    return p
finish_shore('star_manta',{'idle':(4,True),'swim':(2,True),'star_bank':(3,False)},motion,weights)
