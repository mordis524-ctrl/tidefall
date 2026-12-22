"""Garment UV paint and exact fabric masks. Coordinates follow the tailoring in garment.py."""
import numpy as np
from math import pi
from paint import rgb,ramp,tile
from PIL import Image,ImageDraw

def silk(u,v):
    k=52*u+3*np.sin(v*4+u*9)+1.1*np.sin(v*12+u*15)
    light=.42+.13*np.sin(k)+.075*np.sin(2.1*k)+.08*np.sin(11*u-3*v)+.12*np.sin(v*pi)
    light+=.045*np.cos(165*u+np.sin(5*v)*9)+.035*np.sin(213*u+v*20)
    return ramp(light,(0,'10132d'),(.26,'182044'),(.53,'263964'),(.74,'344f85'),(1,'627fba'))

def gold(u,v):
    f=.47+.19*np.cos(17*u+v*3)+.13*np.sin(36*u-v*4)+.035*np.sin(103*u+9*v)
    f+=.18*np.cos(v*7)+.07*np.sin(54*u+3*v)+.016*np.sin(240*u-v*7)
    return ramp(f,(0,'62311f'),(.29,'a5702e'),(.56,'ce993f'),(.78,'f6cc70'),(1,'ffea9c'))

def paint(a):
    from mesh import out
    rng=np.random.default_rng(77)
    mask=np.zeros((1024,1024),np.uint8)
    def border(img,m,d,col,zone=2):
        img[d<1.22]*=.48
        img[d<1]=col[d<1]
        img[(d<.94)&(d>.8)]*=1.34
        img[(d>1.47)&(d<1.59)]=col[(d>1.47)&(d<1.59)]
        m[(d<1)|((d>1.47)&(d<1.59))]=zone
    def overlay(x,y,im,z):
        a[y:y+len(im),x:x+im.shape[1]]=im
        mask[y:y+len(im),x:x+im.shape[1]]=z
    # Surplice, crossing inner fold, high back collar.
    u,v=tile(0,0,641,305)
    u=(640*u-10)/621
    v=(v*304-10)/282
    front=u<.5
    x=np.sin((u-.25)*2*pi)
    body=silk(u*1.7,v)
    body*=np.clip(.98+.12*np.cos(v*9+x*1.8)-.13*v,.65,1.15)[...,None]
    z=np.ones_like(u,dtype=np.uint8)
    trim=gold(x*.54+.24,v*.8)
    d=np.where(front&(v<.56),abs(x+.48-.95*v)/.095,99)
    border(body,z,d,trim)
    collar=front&(abs(x)<(.39-v*1.2))
    body[collar]=ramp(v,(0,'9d523c'),(.15,'df9366'),(.48,'eeba8a'))[collar]
    z[collar]=0
    d=np.where(front,abs(x-.48+.96*v)/.128,abs(v-.032)/.055)
    border(body,z,d,trim)
    # Paint a swept comet across the upper back in the back camera's orientation.
    art=Image.new('L',(641,305))
    draw=ImageDraw.Draw(art)
    def star(draw,x,y,r,n=5):
        draw.polygon([(x+np.sin(i*pi/n)*r*(.45 if i%2 else 1),y-np.cos(i*pi/n)*r*(.45 if i%2 else 1)) for i in range(2*n)],fill=255)
    star(draw,454,148,31)
    for p in [[(456,129),(473,100),(499,78),(530,62),(496,92),(468,130)],
              [(467,132),(491,105),(517,92),(492,113)],[(450,120),(455,99),(488,72),(462,102)],
              [(479,134),(502,120),(511,119)]]:
        draw.polygon(p,fill=255)
    m=np.array(art)>0
    body[m]=gold(u,v)[m]*1.46
    z[m]=2
    overlay(0,312,body,z)
    u,v=tile(0,0,236,305)
    overlay(641,312,silk(u,v)*(.82+.17*np.cos(v*6+u*8))[...,None],1)
    u,v=tile(0,0,147,305)
    g=gold(u,v)
    g*=np.where((abs(v-.23)<.017)|(abs(v-.79)<.018),.55,1)[...,None]
    g*=np.where((abs(v-.18)<.022)|(abs(v-.84)<.02),1.32,1)[...,None]
    overlay(877,312,g,3)
    # The sky is continuous around the two side panels. Scatter is deterministic.
    u,v=tile(0,0,510,403)
    u=(u*509-10)/487
    v=(v*402-12)/379
    milky=v-.79-.09*np.cos(13*u+2*v)-.018*np.sin(38*u+7*v)
    light=.3*np.sin(43*u+v)+.15*np.cos(78*u-5*v)+.05*np.sin(138*u+9*v)
    mist=np.exp(-15*milky**2)
    sky=silk(u*1.34,v)+mist[...,None]*[48,2,71]
    sky+=np.exp(-95*milky**2)[...,None]*[26,26,55]
    sky+=np.exp(-210*(milky-.067)**2)[...,None]*[0,62,53]
    sky*=1+light[...,None]*.45
    z=np.ones_like(u,dtype=np.uint8)
    art=Image.new('L',(510,403))
    draw=ImageDraw.Draw(art)
    for i in range(156):
        x,y=rng.integers([36,138],[474,366])
        draw.ellipse((x-1,y-1,x+1,y+1),fill=int(rng.integers(60,190)))
    for path in [[(52,325),(95,287),(138,299),(182,242),(210,262),(251,195)],
                 [(251,195),(287,231),(347,215),(382,282),(431,308),(459,277)]]:
        draw.line(path,fill=213,width=3)
        for i,(cx,cy) in enumerate(path):
            r=[7,18,5,13,5,17][i]
            draw.ellipse((cx-3,cy-3,cx+3,cy+3),fill=255)
            star(draw,cx,cy,r,4)
            star(draw,cx,cy,r*.75,8)
    for x,y,r in [(84,186,19),(419,166,22),(238,331,11),(55,247,6),(353,321,10)]:
        star(draw,x,y,r,4)
        star(draw,x,y,r*.62,8)
    alpha=np.asarray(art)[:,:,None]/255
    sky=sky*(1-alpha)+alpha*[255,221,126]
    z[alpha[:,:,0]>.5]=2
    border(sky,z,np.minimum(np.minimum(abs(u-.013),abs(u-.987))/.019,abs(v-.984)/.028),gold(u,v))
    # Fine companion line above the main gold hem.
    piping=(abs(v-.935)<.004)&(u>.035)&(u<.965)
    sky[piping]=[238,186,96]
    z[piping]=2
    overlay(0,621,sky,z)
    u,v=tile(0,0,270,156)
    # The sash seam sits under the left arm. Broad wraps cross the waist.
    u=(u*269-12)/246
    belt=gold(u+.08,v)*.94
    braid=(np.abs(np.sin(48*pi*u+v*4))<.18)&(np.abs(v-.5-.34*np.sin(2*pi*(u-.21)))<.105)
    belt[braid]*=1.25
    for d in [abs(v-.1),abs(v-.9),abs(v-.5+.28*np.sin(2*pi*(u-.21))),abs(v-.51-.34*np.sin(2*pi*(u-.21)))]:
        belt[d<.055]*=.7
        belt[d<.024]*=1.85
    overlay(510,621,belt,3)
    u,v=tile(0,0,270,247)
    f=.46+.15*np.sin(17*u+v*4)+.065*np.cos(38*u+v)+.045*np.sin(73*u+v*5)
    f+=.15*np.sin(v*14-u*3)+.06*np.cos(95*u+v*14)
    f+=.13*np.cos(v*19)
    leather=ramp(f,(0,'261822'),(.27,'3a2225'),(.54,'633728'),(.8,'945531'),(1,'cb8350'))
    leather[v>.83]*=.52
    leather[v<.265]*=[1.14,1.23,1.24]
    leather[(v<.265)&(abs(v-.224)<.009)]*=[1.53,1.71,1.64]
    for t in [.10,.265,.81,.93]:
        leather[abs(v-t)<.019]*=.54
        leather[abs(v-t-.016)<.008]*=2.3
    overlay(510,777,leather,0)
    u,v=tile(0,0,244,200)
    overlay(780,621,silk(u,v)*[.71,.64,.61],0)
    u,v=tile(0,0,244,203)
    cap=silk(u,v)
    cap[abs(v-.54+.055*np.cos(32*u))<.016]=[223,157,64]
    overlay(780,821,cap,np.where(abs(v-.54+.055*np.cos(32*u))<.016,2,1))
    a[312:]+=rng.normal(0,1.65,(712,1024,1))
    # Temporary UV-region IDs consumed by finish.py after the game's clustering step.
    Image.fromarray(mask).save(out.with_suffix('.regions.png'))
