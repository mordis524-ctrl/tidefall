"""Reproducible original Tidefall PNG UI art; run from repository root.
Pillow only. All drawing is supersampled and exported as true RGBA PNG.
"""
from PIL import Image, ImageDraw, ImageColor
from math import sin, cos, pi
from pathlib import Path

D=Path(__file__).resolve().parents[1]/'assets/ui'; D.mkdir(exist_ok=True)
S=3
def rgba(c):
    return ImageColor.getcolor(c, 'RGBA') if isinstance(c,str) else c
def lerp(a,b,t):
    a,b=rgba(a),rgba(b); return tuple(round(x+(y-x)*t) for x,y in zip(a,b))
def rounded(w,h,i,c):
    return [(i+c,i),(w-i-c,i),(w-i,i+c),(w-i,h-i-c),(w-i-c,h-i),(i+c,h-i),(i,h-i-c),(i,i+c)]
class Art:
    def __init__(self,w,h):
        self.w,self.h=w,h;self.im=Image.new('RGBA',(w*S,h*S));self.d=ImageDraw.Draw(self.im)
    def pts(self,pts):return [(round(x*S),round(y*S)) for x,y in pts]
    def poly(self,pts,col,outline=None,width=1):
        self.d.polygon(self.pts(pts),fill=rgba(col),outline=rgba(outline) if outline else None,width=round(width*S))
    def line(self,pts,col,width=1):
        self.d.line(self.pts(pts),fill=rgba(col),width=max(1,round(width*S)),joint='curve')
    def oval(self,xy,col,outline=None,width=1):
        self.d.ellipse(tuple(round(x*S) for x in xy),fill=rgba(col),outline=rgba(outline) if outline else None,width=round(width*S))
    def gradient(self,pts,stops):
        mask=Image.new('L',self.im.size);ImageDraw.Draw(mask).polygon(self.pts(pts),fill=255)
        layer=Image.new('RGBA',self.im.size);dr=ImageDraw.Draw(layer)
        for yy in range(layer.height):
            t=yy/max(1,layer.height-1)
            for (a,c1),(b,c2) in zip(stops,stops[1:]):
                if a<=t<=b: c=lerp(c1,c2,(t-a)/(b-a));break
            else:c=rgba(stops[-1][1])
            dr.line((0,yy,layer.width,yy),fill=c)
        self.im.paste(layer,(0,0),mask)
    def save(self,n):
        self.im.resize((self.w,self.h),Image.Resampling.LANCZOS).save(D/(n+'.png'),optimize=True)
    def diamond(self,x,y,r,col,hi='#fff0b2'):
        self.poly([(x,y-r),(x+r*.75,y),(x,y+r),(x-r*.75,y)],col,'#35233f',1.2)
        self.poly([(x,y-r),(x,y),(x-r*.75,y)],hi)
        self.poly([(x,y),(x+r*.75,y),(x,y+r)],'#392850')
    def flower(self,x,y,r,theta=0):
        self.oval((x-r*.48,y-r*.48,x+r*.48,y+r*.48),'#522846')
        for k in range(5):
            a=theta+k*2*pi/5;px=x+cos(a)*r*.57;py=y+sin(a)*r*.57
            h=r*.46
            self.oval((px-h,py-h,px+h,py+h),'#c94b83','#60264f',.8)
            self.oval((px-h*.74,py-h*.88,px+h*.48,py+h*.42),'#f6a4bd')
        self.oval((x-r*.23,y-r*.23,x+r*.23,y+r*.23),'#ffcf75','#a66b45',.8)
    def leaf(self,x,y,dx,dy,r):
        l=(dx*dx+dy*dy)**.5;u,v=dx/l,dy/l
        nx,ny=-v*r,u*r
        self.poly([(x,y),(x+dx*.45+nx,y+dy*.45+ny),(x+dx,y+dy),(x+dx*.55-nx*.78,y+dy*.55-ny*.78)],'#458e80','#263e48',.7)
        self.line([(x,y),(x+dx,y+dy)],'#8bc7a2',.85)

# Dark purple enamel, warm polished metal and small blossoms at the corners.
def frame(name,w,h,c=28,orn=1,small=False):
    a=Art(w,h)
    outer=rounded(w,h,3,c)
    a.poly(outer,'#140f25','#110d1a',2)
    a.gradient(rounded(w,h,6,c-2),[(0,'#f9d38a'),(.18,'#a5664e'),(.48,'#6f4964'),(.83,'#ad7250'),(1,'#e0a36a')])
    a.poly(rounded(w,h,10,c-4),'#38213b')
    a.gradient(rounded(w,h,13,c-5),[(0,'#7c617a'),(.25,'#40304e'),(.8,'#271e3e'),(1,'#3c2447')])
    a.poly(rounded(w,h,17,c-7),'#c09368')
    a.gradient(rounded(w,h,19,c-9),[(0,'#402e57'),(.26,'#312341'),(.66,'#211831'),(1,'#281c39')])
    a.line([(c,8),(w-c,8)],'#ffe8ae',2)
    a.line([(c,16),(w-c,16)],'#987283',1)
    a.line([(c,h-8),(w-c,h-8)],'#664153',2)
    a.line([(18,c),(18,h-c)],'#a17778',1);a.line([(w-18,c),(w-18,h-c)],'#6a4b69',1)
    # Corner-only ornaments: none enter the stretchable bands.
    for sx,sy in [(1,1),(-1,1),(1,-1),(-1,-1)]:
        ox=0 if sx==1 else w;oy=0 if sy==1 else h
        def tx(x,y):return ox+sx*x,oy+sy*y
        pt=lambda path:[tx(x,y) for x,y in path]
        a.poly(pt([(8,c+15),(8,c-2),(c-2,8),(c+18,8),(c+5,14),(c-8,15),(15,c-8),(14,c+7)]),'#deaa6c','#573348',1.1)
        a.line(pt([(11,c+10),(11,c-3),(c-3,11),(c+12,11)]),'#ffedba',1.7)
        a.line(pt([(17,c+13),(25,c+5),(30,c-4),(c+8,23),(c+15,19)]),'#9e754c',2)
        if orn:
            x,y=tx(c*.92+4,c*.92+4)
            a.leaf(*tx(c*.8,c*.95),-sx*7,sy*17,4)
            a.leaf(*tx(c*.8,c*.95),sx*19,-sy*6,4)
            a.flower(x,y,9 if not small else 7,sy*.3)
            a.diamond(*tx(c+19,12),4,'#6cdbc2','#c5ffdf')
        else:a.diamond(*tx(c*.78+4,c*.78+4),5,'#9e79bd')
    a.save(name)

frame('panel_large',512,384,31,1)
frame('panel_small',288,224,24,1,True)
frame('tooltip',256,176,20,0,True)

def button(name,hi,mid,low,edge,pressed=False):
    w,h=240,80;a=Art(w,h);dy=2 if pressed else 0
    a.poly(rounded(w,h,3,16),'#1a132a')
    a.gradient(rounded(w,h,6,14),[(0,edge),(.45,'#a36a46'),(1,'#684049')])
    a.poly(rounded(w,h,10,11),'#452648')
    a.gradient(rounded(w,h,12,9),[(0,hi),(.46,mid),(.5,low),(1,lerp(low,'#281c38',.58))])
    a.line([(21,13+dy),(w-21,13+dy)],lerp(edge,'#fff6be',.7),2)
    a.line([(21,h-13),(w-21,h-13)],'#452747',2)
    for x in [22,w-22]:
        a.diamond(x,h/2,7,'#65c6ba' if not pressed else '#8e96a7','#c9f9db')
    a.save(name)

button('button_normal','#ad8059','#7e4d76','#604061','#ecb76e')
button('button_hover','#dfab68','#af6c8d','#8a477e','#fff0a2')
button('button_pressed','#694958','#593b69','#3d2b52','#c48155',True)
button('tab_inactive','#6c5579','#544360','#3e2c52','#b38c74')
button('tab_active','#8c9d8c','#427d84','#30616f','#ffd08a')

# Slider channel, 3-slice horizontally; thumb is a separate fixed sprite.
a=Art(240,32)
a.poly(rounded(240,32,2,11),'#231a32','#0c0a15',1)
a.gradient(rounded(240,32,5,8),[(0,'#a47362'),(.5,'#6a4667'),(1,'#e2a970')])
a.poly(rounded(240,32,8,6),'#171527')
a.gradient(rounded(240,32,10,4),[(0,'#1e2740'),(.55,'#293b59'),(1,'#4c7992')])
a.save('slider_track')
a=Art(48,58)
a.poly([(24,2),(43,17),(43,41),(24,56),(5,41),(5,17)],'#382747','#1c1225',1.6)
a.poly([(24,5),(40,19),(40,39),(24,52),(8,39),(8,19)],'#c38e60','#ffdc9c',1.5)
a.poly([(24,10),(35,21),(35,37),(24,46),(13,37),(13,21)],'#39a9b0','#3d486d',1.5)
a.poly([(24,10),(24,28),(13,21)],'#c7ffed')
a.poly([(24,28),(35,21),(35,37),(24,46)],'#246d91')
a.poly([(24,28),(24,46),(13,37),(13,21)],'#519fb9')
a.save('slider_thumb')

for checked in [False,True]:
    a=Art(64,64)
    a.poly(rounded(64,64,3,11),'#201728','#120d1c',1)
    a.gradient(rounded(64,64,7,9),[(0,'#f8d590'),(.45,'#be865e'),(1,'#775067')])
    a.poly(rounded(64,64,12,7),'#261e3b','#513849',1)
    if checked:
        a.line([(19,31),(28,40),(47,19)],'#193e42',8)
        a.line([(19,28),(28,37),(47,16)],'#84e9c1',6)
        a.line([(20,26),(28,35),(46,16)],'#d2ffdf',1.5)
    a.save('checkbox_on' if checked else 'checkbox_off')
a=Art(70,70)
a.poly(rounded(70,70,4,15),'#24192f','#070812',1)
a.gradient(rounded(70,70,7,13),[(0,'#ffc688'),(.4,'#a36b59'),(1,'#6f465d')])
a.gradient(rounded(70,70,11,10),[(0,'#86506f'),(.5,'#603752'),(1,'#3c2746')])
for path in [[(23,23),(47,47)],[(47,23),(23,47)]]:
    a.line([(x,y+2) for x,y in path],'#2b2036',7)
    a.line(path,'#ffe4b1',5)
a.save('close_x')

# Item rarity borders. Keep center truly transparent, so live icons show through.
RAR={'common':'#e6e6e6','magic':'#6aa8ff','rare':'#ffd84a','epic':'#c77dff','legendary':'#ff9a2e','named':'#3fe0d0'}
for tier,col in RAR.items():
    w=h=128;a=Art(w,h)
    a.poly(rounded(w,h,3,17),'#170f27','#0c0912',2)
    a.gradient(rounded(w,h,7,14),[(0,lerp(col,'#fff6df',.55)),(.2,col),(.56,lerp(col,'#2f2350',.5)),(1,lerp(col,'#19142f',.15))])
    a.poly(rounded(w,h,14,10),'#30213f')
    # Cut opening instead of filling it: transparency is the art's contract.
    a.d.polygon(a.pts(rounded(w,h,17,7)),fill=(0,0,0,0))
    a.line([(18,9),(w-18,9)],lerp(col,'#ffffff',.7),1.3)
    for x in [12,w-12]:
        for y in [12,h-12]:
            a.diamond(x,y,6,col,lerp(col,'#ffffff',.63))
    if tier in ('rare','epic','legendary','named'):
        for x in [w/2]:
            # Ornament top center for fixed-size item slots, not used in stretched UI.
            a.diamond(x,10,5 if tier=='rare' else 7,col,lerp(col,'#ffffff',.65))
    if tier in ('legendary','named'):
        a.diamond(w/2,h-10,6,col,lerp(col,'#ffffff',.65))
    a.save('rarity_'+tier)

# Circular portrait ring, bold beveled brass and pink apple blossom motif.
a=Art(240,240);cx=cy=120
a.oval((5,5,235,235),'#1c1327','#100a19',2)
a.oval((9,9,231,231),'#b27b5b','#e3b076',2)
a.oval((15,15,225,225),'#ffe3a4')
a.oval((21,21,219,219),'#6b4b6d')
a.oval((26,26,214,214),'#c39168')
a.d.ellipse(tuple(round(v*S) for v in (31,31,209,209)),fill=(0,0,0,0))
for theta in [pi/2,3*pi/2,0,pi]:
    x=cx+cos(theta)*108;y=cy+sin(theta)*108
    a.diamond(x,y,8,'#71daca','#d3ffeb')
for theta in [pi*.24,pi*.76,pi*1.24,pi*1.76]:
    x=cx+cos(theta)*103;y=cy+sin(theta)*103
    a.leaf(x,y,cos(theta+.9)*20,sin(theta+.9)*20,5)
    a.flower(x,y,12,theta)
a.save('portrait_frame')
print('Exported',len(list(D.glob('*.png'))),'RGBA PNGs')
