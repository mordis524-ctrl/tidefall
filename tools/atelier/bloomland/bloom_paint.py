"""Paints the one picture all creatures of the new land share: python3 tools/atelier/bloomland/bloom_paint.py -> assets/models/blender/bloomland/bloom_paint.webp
Nearly white, like the Redmoon one: the shade of every corner (tint in bloom_bodies.py) carries the color, this only brings the brush. Regions: REG (x, y, w, h).
The square x > 768, y 256 to 512 stays empty: js/kit/stairwater.js lets whatever is painted with it sway."""
import sys, math, random
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'redmoon'))
from atlas import stroke, layer, sheet, LIT, r
from PIL import Image, ImageDraw, ImageFilter
OUT=Path(__file__).resolve().parents[3]/'assets/models/blender/bloomland'
REG={'straw':(0,0,512,512),'petal':(512,0,256,512),'plain':(768,0,256,256),'cloth':(512,512,256,256),'stone':(768,512,256,256),'wood':(0,512,512,256),'leaf':(0,768,512,256),'weave':(512,768,512,256)}
up=math.pi/2
def many(im,n,ang,L,W,cols,al,blur=.8,bend=.12,x=None):
    w,h=im.size
    return layer(im,lambda d:[stroke(d,r.random()*w,r.random()*h,r.gauss(*ang),r.uniform(*L),r.uniform(*W),(*r.choice(cols),r.randint(*al)),r.uniform(-bend,bend)) for _ in range(n)],blur)
def straw(w,h):                                                        # stalks lying down the slope, some crossing, dark gaps between them
    im=sheet(w,h,(238,214,176));im=many(im,120,(up,.2),(120,360),(20,60),[(255,236,190),(170,116,110),(255,250,220)],(40,90),5)
    im=many(im,900,(up,.22),(60,230),(6,13),[(150,84,84),(176,112,92),(206,150,112)],(80,170),.4,.04)
    im=many(im,1100,(up,.24),(60,250),(6,12),[(255,244,196),(255,234,170),(255,248,214),(248,220,160)],(110,210),.3,.04)
    im=many(im,120,(up,.8),(70,190),(6,10),[(255,248,214),(255,238,180)],(150,220),.3,.04);return im
def petal(w,h):                                                        # veins that run up and fan out, a pale rim of light
    im=sheet(w,h,(240,222,214));W,H=im.size;im=many(im,60,(up,.10),(220,600),(30,90),[(255,246,226),(190,120,140),(255,232,204)],(30,80),6)
    im=layer(im,lambda d:[d.line([(W/2+(x-W/2)*(.35+.65*math.sin(math.pi*min(1,t/9*.8+.1))),H-H*t/9) for t in range(10)],fill=(*r.choice([(150,70,104),(255,250,236)]),r.randint(50,110)),width=r.randint(3,8),joint='curve') for x in (W*i/22 for i in range(23))],1.6)
    return many(im,90,(up,.16),(40,150),(4,12),[(255,252,240),(255,240,214),(170,96,120)],(50,120),.8)
def plain(w,h):
    im=sheet(w,h,(236,226,218));im=many(im,60,(-.6,.6),(90,260),(30,90),[LIT,(255,232,204),(186,150,176)],(30,70),6);return many(im,90,(-.6,.5),(30,110),(6,20),[LIT,(180,140,160)],(26,70),1.5)
def cloth(w,h):
    im=sheet(w,h,(240,230,226));W,H=im.size;im=many(im,70,(up,.2),(120,380),(24,70),[LIT,(255,236,220),(176,130,160)],(30,72),5)
    return layer(im,lambda d:[d.line([(0,y),(W,y+r.uniform(-3,3))],fill=(150,104,130,44),width=2) for y in range(0,H,7)]+[d.line([(x,0),(x+r.uniform(-3,3),H)],fill=(255,255,255,56),width=2) for x in range(0,W,7)],.5)
def weave(w,h):                                                        # twine
    im=cloth(w,h);W,H=im.size;return layer(im,lambda d:[stroke(d,x,H/2,up+.5,H*1.3,9,(128,76,92,90)) for x in range(-W//4,W+W//4,34)],1)
def wood(w,h):
    im=sheet(w,h,(230,212,196));return many(im,260,(0,.05),(120,460),(4,24),[(255,238,206),(255,250,232),(150,104,112),(120,76,96)],(36,110),.9,.06)
def leaf(w,h):
    im=sheet(w,h,(236,232,210));return many(many(im,70,(0,.1),(200,520),(20,60),[(255,255,226),(150,150,120),(210,226,170)],(30,80),4),190,(0,.08),(90,320),(3,9),[(255,255,236),(120,130,110)],(50,120),.8)
if __name__=='__main__':
    r.seed(41);A=Image.new('RGB',(1024,1024),(238,226,218))
    for k,(x,y,w,h) in REG.items():
        im={'straw':straw,'petal':petal,'plain':plain,'cloth':cloth,'stone':plain,'wood':wood,'leaf':leaf,'weave':weave}[k](w,h);A.paste(im.convert('RGB').resize((w,h),Image.LANCZOS),(x,y))
    OUT.mkdir(parents=True,exist_ok=True);A.save(OUT/'bloom_paint.webp',quality=84,method=6);print((OUT/'bloom_paint.webp').stat().st_size)
