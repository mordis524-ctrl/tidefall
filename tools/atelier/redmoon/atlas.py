"""Paints the three shared pictures of the Stairwater kit (one run: python3 tools/atelier/redmoon/atlas.py).
stairwater.webp  1024  solid surfaces, painted nearly white so the material color and the vertex shade carry the hue
stairwater_leaf.webp 512 with cut-out edges: flowers, leaves, trailing sprigs, fallen petals (full color)
stairwater_glow.webp 512x256 lit glass, used as color and as glow by the one material that shines
Every GLB of the kit points at these files, so the city loads them once. Regions are listed in REG (x, y, w, h in pixels)."""
import math, random
import numpy as np
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
OUT=Path(__file__).resolve().parents[3]/'assets/models/blender/redmoon'
REG={'stone':(0,0,512,512),'plaster':(512,0,512,256),'roof':(512,256,256,256),'cloth':(768,256,256,256),
     'wood':(0,512,512,256),'plain':(512,512,256,256),'slat':(768,512,256,256),'pave':(0,768,512,256),'glaze':(512,768,512,256)}
LEAF={'flower':(0,0,256,256),'leaf':(256,0,256,256),'sprig':(0,256,256,256),'petal':(256,256,256,256)}
GLOW={'arch':(0,0,128,256),'pane':(128,0,128,256),'lamp':(256,0,128,256),'round':(384,0,128,128),'sheet':(384,128,128,128)}
r=random.Random(77);tau=math.tau

def mix(a,b,t):return tuple(int(x+(y-x)*t) for x,y in zip(a,b))
def stroke(d,x,y,a,l,w,col,bend=.3,n=7):
    # A dry brush mark: tapered, slightly bent.
    L=[];R=[]
    for i in range(n+1):
        t=i/n;s=(t-.5)*l;b=bend*l*(t-.5)**2*2
        px=x+math.cos(a)*s-math.sin(a)*b;py=y+math.sin(a)*s+math.cos(a)*b
        ww=w*.5*math.sin(math.pi*min(1,t*1.25+.08))**.6
        L.append((px-math.sin(a)*ww,py+math.cos(a)*ww));R.append((px+math.sin(a)*ww,py-math.cos(a)*ww))
    d.polygon(L+R[::-1],fill=col)
def layer(img,fn,blur=0):
    s=Image.new('RGBA',img.size,(0,0,0,0));fn(ImageDraw.Draw(s,'RGBA'))
    if blur:s=s.filter(ImageFilter.GaussianBlur(blur))
    return Image.alpha_composite(img,s)
def sheet(w,h,base):return Image.new('RGBA',(w*2,h*2),(*base,255))
WARM,COOL,LIT,DARK=(255,226,184),(206,184,214),(255,252,240),(150,112,132)

def stone(w,h,n,cracks=True):
    im=sheet(w,h,(232,220,208));W,H=im.size
    def big(d):
        for _ in range(n):stroke(d,r.random()*W,r.random()*H,r.gauss(-.5,.5),r.uniform(90,300),r.uniform(30,100),(*r.choice([WARM,COOL,LIT,DARK,(246,206,180)]),r.randint(24,70)))
    im=layer(im,big,5)
    def mid(d):
        for _ in range(n*5):stroke(d,r.random()*W,r.random()*H,r.gauss(-.6,.45),r.uniform(24,100),r.uniform(6,22),(*r.choice([LIT,LIT,WARM,DARK,COOL]),r.randint(26,86)),r.uniform(-.5,.5))
    im=layer(im,mid,1)
    def chips(d):
        for _ in range(n*2):
            x,y,s=r.random()*W,r.random()*H,r.uniform(3,10)
            p=[(x+s*r.uniform(.5,1.3)*math.cos(i*tau/6),y+s*r.uniform(.4,1)*math.sin(i*tau/6)) for i in range(6)]
            d.polygon(p,fill=(138,98,118,96));d.line([(a+2,b+3) for a,b in p[:4]],fill=(255,250,236,150),width=2)
        if cracks:
            for _ in range(n//5):
                x,y,a=r.random()*W,r.random()*H,r.random()*tau;pt=[(x,y)]
                for _ in range(6):a+=r.gauss(0,.5);x+=math.cos(a)*18;y+=math.sin(a)*18;pt.append((x,y))
                d.line(pt,fill=(120,80,104,130),width=3,joint='curve');d.line([(a+2,b+3) for a,b in pt],fill=(255,248,232,110),width=2)
    return layer(im,chips)
def roof(w,h):
    # Strokes run along the tile (v). Lichen freckles, kiln-dark bands.
    im=sheet(w,h,(236,214,200));W,H=im.size
    im=layer(im,lambda d:[stroke(d,r.random()*W,r.random()*H,math.pi/2+r.gauss(0,.1),r.uniform(80,260),r.uniform(14,46),(*r.choice([(255,232,204),(255,248,230),(186,132,132),(214,170,176)]),r.randint(36,96))) for _ in range(150)],2.5)
    im=layer(im,lambda d:[stroke(d,r.random()*W,r.random()*H,math.pi/2+r.gauss(0,.16),r.uniform(30,90),r.uniform(4,12),(*r.choice([(255,250,236),(150,96,110)]),r.randint(50,120))) for _ in range(240)],.8)
    def spots(d):
        for _ in range(26):
            x,y=r.random()*W,r.random()*H
            for _ in range(r.randint(3,9)):
                a,b,s=x+r.gauss(0,12),y+r.gauss(0,12),r.uniform(2,8);d.ellipse((a-s,b-s*.8,a+s,b+s*.8),fill=(*r.choice([(255,240,190),(214,222,170),(176,130,150)]),110))
    return layer(im,spots,.6)
def cloth(w,h):
    im=sheet(w,h,(236,224,222));W,H=im.size
    im=layer(im,lambda d:[stroke(d,r.random()*W,r.random()*H,math.pi/2+r.gauss(0,.12),r.uniform(120,380),r.uniform(16,60),(*r.choice([LIT,(255,236,224),(170,120,150),(198,160,184)]),r.randint(26,70)),.1) for _ in range(110)],5)
    im=layer(im,lambda d:[d.line([(0,y),(W,y+r.uniform(-4,4))],fill=(160,120,140,26),width=2) for y in range(0,H,8)]+[d.line([(x,0),(x+r.uniform(-3,3),H)],fill=(255,255,255,30),width=2) for x in range(0,W,8)],.5)
    return im
def wood(w,h,vertical=False,lines=False):
    im=sheet(w,h,(226,206,190));W,H=im.size
    def grain(d):
        for _ in range(260):
            y=r.random()*H;stroke(d,r.random()*W,y,r.gauss(0,.05),r.uniform(120,460),r.uniform(4,24),(*r.choice([(255,238,206),(255,250,232),(150,104,112),(120,76,96),(214,160,140)]),r.randint(36,110)),r.uniform(-.06,.06))
    im=layer(im,grain,.9)
    def knots(d):
        for _ in range(9):
            x,y=r.random()*W,r.random()*H
            for k in range(4):d.ellipse((x-26+k*6,y-11+k*3,x+26-k*6,y+11-k*3),outline=(110,66,84,150),width=3)
    im=layer(im,knots,.7)
    return im.transpose(Image.ROTATE_90).resize((W,H)) if vertical else im
def pave(w,h):
    im=stone(w,h,60,False);W,H=im.size
    im=layer(im,lambda d:[stroke(d,r.random()*W,r.random()*H,r.gauss(0,.12),r.uniform(80,240),r.uniform(5,22),(255,255,250,r.randint(60,150)),.05) for _ in range(46)],1.6)
    return im
def glaze(w,h):
    """Painted tiles, eight different ones (128 px cells): moon, wave, star, shell, fish, sun, flower, knot. Our own signs, no letters."""
    im=Image.new('RGBA',(w*2,h*2),(255,246,226,255));d=ImageDraw.Draw(im,'RGBA');c=w*2//4
    blue,teal,gold,red,deep=(38,74,150),(24,150,160),(240,170,56),(200,52,70),(26,34,92)
    for k in range(8):
        x0,y0=(k%4)*c,(k//4)*c;x,y=x0+c/2,y0+c/2
        bg=(255,246,226) if k%2==0 else (46,96,168);d.rectangle((x0,y0,x0+c,y0+c),fill=bg)
        ink=blue if k%2==0 else (255,240,206)
        for sx in(0,1):
            for sy in(0,1):
                X,Y=x0+sx*c,y0+sy*c;d.pieslice((X-54,Y-54,X+54,Y+54),0,360,fill=teal if k%2==0 else gold);d.pieslice((X-34,Y-34,X+34,Y+34),0,360,fill=bg);d.pieslice((X-18,Y-18,X+18,Y+18),0,360,fill=red)
        def petals(n,R,q,col,off=0):
            for i in range(n):
                a=i*tau/n+off;p=[(x+math.cos(a)*R,y+math.sin(a)*R),(x+math.cos(a+q)*R*.5,y+math.sin(a+q)*R*.5),(x,y),(x+math.cos(a-q)*R*.5,y+math.sin(a-q)*R*.5)];d.polygon(p,fill=col)
        if k==0:   # the big moon over the bay
            d.ellipse((x-60,y-74,x+60,y+46),fill=red);d.ellipse((x-34,y-50,x-10,y-28),fill=(232,110,96));d.ellipse((x+6,y-20,x+36,y+8),fill=(232,110,96))
            for i in range(3):d.arc((x-90+i*60,y+34,x-30+i*60,y+88),180,360,fill=ink,width=13)
        if k==1:
            for j in range(3):
                for i in range(3):d.arc((x-90+i*60,y-60+j*38,x-30+i*60,y+j*38),180,360,fill=ink,width=13)
        if k==2:petals(8,78,.34,ink);petals(8,46,.34,gold,tau/16)
        if k==3:
            for i in range(7):
                a=math.pi+(i+.5)*math.pi/7;d.line([(x,y+44),(x+math.cos(a)*76,y+44+math.sin(a)*92)],fill=ink,width=15)
            d.ellipse((x-16,y+30,x+16,y+62),fill=gold)
        if k==4:d.ellipse((x-62,y-32,x+34,y+32),fill=teal);d.polygon([(x+22,y),(x+72,y-36),(x+72,y+36)],fill=ink);d.ellipse((x-44,y-16,x-28,y),fill=deep)
        if k==5:petals(12,80,.2,gold);d.ellipse((x-30,y-30,x+30,y+30),fill=red)
        if k==6:petals(5,74,.52,red);d.ellipse((x-17,y-17,x+17,y+17),fill=gold)
        if k==7:
            for a in(0,90):d.arc((x-60,y-60,x+60,y+60),a,a+90,fill=gold,width=16);d.arc((x-60,y-60,x+60,y+60),a+180,a+270,fill=ink,width=16)
            petals(4,40,.6,ink,tau/8)
        d.rectangle((x0,y0,x0+c,y0+c),outline=(116,78,112,255),width=7);d.line([(x0+9,y0+c-9),(x0+9,y0+9),(x0+c-9,y0+9)],fill=(255,255,255,120),width=5)
    W,H=im.size
    return layer(im,lambda d:[stroke(d,r.random()*W,r.random()*H,r.gauss(-.6,.4),r.uniform(40,160),r.uniform(6,30),(*r.choice([(255,255,255),(255,240,210),(90,50,110)]),r.randint(18,48))) for _ in range(150)],1.4)

def solid():
    A=Image.new('RGB',(1024,1024))
    for k,(x,y,w,h) in REG.items():
        im={'stone':lambda:stone(w,h,150),'plaster':lambda:stone(w,h,40),'roof':lambda:roof(w,h),'cloth':lambda:cloth(w,h),'wood':lambda:wood(w,h),
            'plain':lambda:stone(w,h,26,False).filter(ImageFilter.GaussianBlur(3)),'slat':lambda:wood(w,h,True),'pave':lambda:pave(w,h),'glaze':lambda:glaze(w,h)}[k]()
        A.paste(im.convert('RGB').resize((w,h),Image.LANCZOS),(x,y))
    A.save(OUT/'stairwater.webp',quality=84,method=6)

def bract(d,x,y,a,s,cols):
    # One heart-shaped papery petal, painted in steps from its dark root to its pale tip.
    for i,c in enumerate(cols):
        k=1-i*.17
        ox,oy=x+math.cos(a)*s*i*.13,y+math.sin(a)*s*i*.13
        p=[]
        for q in range(21):
            u=q/20;w=math.sin(math.pi*u**.8)*.52
            p.append((u*(1-.16*math.exp(-((w)/.12)**2)*(u>.8)),w))
        pts=[(ox+k*s*(math.cos(a)*u-math.sin(a)*w),oy+k*s*(math.sin(a)*u+math.cos(a)*w)) for u,w in p]+[(ox+k*s*(math.cos(a)*u+math.sin(a)*w),oy+k*s*(math.sin(a)*u-math.cos(a)*w)) for u,w in p[::-1]]
        d.polygon(pts,fill=(*c,255))
def lighter(cols,q):return [mix(c,(255,240,226),q) if q>0 else mix(c,(90,6,82),-q) for c in cols]
MAG=[(168,18,98),(222,40,126),(250,88,158),(255,150,190),(255,220,220)]
def flowers():
    # Four big blossoms over a few darker ones, so one card still reads from far away.
    im=Image.new('RGBA',(1024,1024),(196,30,112,0));d=ImageDraw.Draw(im)
    for i,(x,y,s,q) in enumerate([(300,250,270,-.42),(760,280,260,-.38),(790,760,270,-.45),(240,740,260,-.42),(520,520,330,-.4),(690,330,300,-.08),(330,360,310,.0),(690,690,310,.1),(350,700,290,.02)]):
        a=r.random()*tau;n=5 if i%3 else 4
        for k in range(n):bract(d,x,y,a+k*tau/n+r.gauss(0,.08),s*r.uniform(.88,1.04),lighter(MAG,q+r.uniform(-.08,.08)))
        for k in range(3):
            b=a+k*2.1;e=s*.09;d.ellipse((x+math.cos(b)*e-e*.8,y+math.sin(b)*e-e*.8,x+math.cos(b)*e+e*.8,y+math.sin(b)*e+e*.8),fill=(255,236,160,255) if k else (255,190,90,255))
    return im
GRN=[(24,84,74),(38,112,74),(72,146,68),(126,178,72),(186,214,104)]
def leafshape(d,x,y,a,s,cols):
    for i,c in enumerate(cols):
        k=1-i*.17;ox,oy=x+math.cos(a)*s*i*.12,y+math.sin(a)*s*i*.12;L=[];R=[]
        for q in range(15):
            u=q/14;w=math.sin(math.pi*u**.72)*.3
            L.append((ox+k*s*(math.cos(a)*u-math.sin(a)*w),oy+k*s*(math.sin(a)*u+math.cos(a)*w)));R.append((ox+k*s*(math.cos(a)*u+math.sin(a)*w),oy+k*s*(math.sin(a)*u-math.cos(a)*w)))
        d.polygon(L+R[::-1],fill=(*c,255))
def shade(cols,q):return [mix(c,(236,240,160),q) if q>0 else mix(c,(8,72,70),-q) for c in cols]
def leaves():
    im=Image.new('RGBA',(1024,1024),(48,112,70,0));d=ImageDraw.Draw(im)
    for j in range(3):
        for i in range(9-j*2):
            a=i*tau/(9-j*2)+r.gauss(0,.18)+j*.5;q=(-.3,-.06,.08)[j]
            leafshape(d,512+math.cos(a)*(120-j*40),512+math.sin(a)*(120-j*40),a,(390,310,230)[j]*r.uniform(.85,1.08),shade(GRN,q+r.uniform(-.1,.1)))
    return im
def sprigs():
    # Hanging trails: a stem with leaves on both sides and blossoms, top of the card = where it hangs from.
    im=Image.new('RGBA',(1024,1024),(60,110,76,0));d=ImageDraw.Draw(im)
    for x0,L in((300,1010),(700,830)):
        pt=[(x0+math.sin(t*5+x0)*60,10+t*(L-190)) for t in np.linspace(0,1,9)];d.line(pt,fill=(44,60,62,255),width=18,joint='curve')
        for i,(x,y) in enumerate(pt):
            for s in(0,1):leafshape(d,x,y,math.pi/2+(1.05 if s else -1.05)+r.gauss(0,.2),r.uniform(190,260)*(1-i*.05),shade(GRN,r.uniform(-.35,.2)))
        for i in(1,3,5,7):
            x,y=pt[i];x+=r.uniform(-70,70);a=r.random()*tau
            for k in range(4):bract(d,x,y,a+k*tau/4,r.uniform(130,165)*(1-i*.04),lighter(MAG,-.35+.09*i+r.uniform(-.08,.08)))
            d.ellipse((x-17,y-17,x+17,y+17),fill=(255,226,140,255))
    return im
def petals():
    im=Image.new('RGBA',(1024,1024),(214,44,128,0));d=ImageDraw.Draw(im)
    for i in range(20):
        a=i*2.4;q=92*math.sqrt(i+.4);bract(d,512+math.cos(a)*q,512+math.sin(a)*q,r.random()*tau,r.uniform(90,150),lighter(MAG,r.uniform(-.25,.3)))
    return im
def cut():
    A=np.zeros((512,512,4),np.uint8)
    for k,(x,y,w,h) in LEAF.items():
        im={'flower':flowers,'leaf':leaves,'sprig':sprigs,'petal':petals}[k]()
        S=np.asarray(im,float);a=S[...,3:]/255
        bg=np.array(S[0,0,:3]);rgb=S[...,:3]*a+bg*(1-a)      # no dark fringe
        o=np.dstack([np.asarray(Image.fromarray(rgb.astype(np.uint8)).resize((w,h),Image.LANCZOS)),np.asarray(Image.fromarray((a[...,0]*255).astype(np.uint8)).resize((w,h),Image.LANCZOS))])
        o[:2]=o[-2:]=0;o[:,:2]=0;o[:,-2:]=0;o[...,:3][o[...,3]==0]=bg
        A[y:y+h,x:x+w]=o
    Image.fromarray(A).save(OUT/'stairwater_leaf.webp',quality=86,method=6,exact=True)

def glow():
    # Lit glass: hot heart low down where the candle stands, deep amber rim, leaded panes, a hint of a curtain and a shelf.
    A=np.zeros((256,512,3),np.float32)
    def grad(w,h,cx,cy,rx,ry):
        yy,xx=np.mgrid[:h,:w];q=np.clip(np.hypot((xx/w-cx)/rx,(yy/h-cy)/ry),0,1)
        st=np.array([[255,214,112],[255,176,62],[246,126,34],[206,74,26],[124,30,34]],float);t=np.linspace(0,1,5)
        return np.dstack([np.interp(q,t,st[:,c]) for c in range(3)])
    A[:,0:128]=grad(128,256,.5,.62,.72,.66);A[:,128:256]=grad(128,256,.45,.6,.8,.72);A[:,256:384]=grad(128,256,.5,.55,.72,.62)
    A[0:128,384:512]=grad(128,128,.5,.55,.68,.68);A[128:,384:512]=grad(128,128,.5,.5,1.3,1.3)
    im=Image.fromarray(A.astype(np.uint8)).convert('RGBA').resize((2048,1024),Image.BICUBIC)
    def deco(d):
        for x0 in(0,512):
            d.polygon([(x0,0),(x0+190,0),(x0+120,330),(x0+34,640),(x0,700)],fill=(196,54,44,120));d.polygon([(x0+512,0),(x0+330,0),(x0+398,330),(x0+480,620),(x0+512,700)],fill=(196,54,44,120))
            d.rectangle((x0,800,x0+512,836),fill=(150,54,40,120))
            for bx,bw,bh in((70,60,110),(150,44,150),(330,80,90),(430,40,130)):d.rounded_rectangle((x0+bx,800-bh,x0+bx+bw,800),16,fill=(170,64,40,120))
        for _ in range(90):stroke(d,r.random()*1024,r.random()*1024,r.gauss(-.9,.2),r.uniform(80,300),r.uniform(10,40),(255,244,190,r.randint(14,44)))
    im=layer(im,deco,3).resize((512,256),Image.LANCZOS).convert('RGB');im.save(OUT/'stairwater_glow.webp',quality=88,method=6)

def names():
    """stairwater_names.webp: 32 wall stones (4 x 8), each with somebody's name scratched in. The writing is made up (snails, waves, kites, hooks), and some people drew something instead."""
    global r
    r=random.Random(12);W,H=512,256;A=Image.new('RGB',(1024,1024))
    for k in range(32):
        im=stone(W//2,H//2,16,k%3==0);d=ImageDraw.Draw(im,'RGBA')
        x=r.uniform(50,110);y=H*r.uniform(.42,.62);size=r.uniform(46,72);slant=r.uniform(-.25,.35);pts=[]
        for w in range(r.choice([1,1,2])):
            for c in range(r.randint(3,6)):
                if x>W-80:break
                kind=r.randrange(6);s=size*r.uniform(.7,1.05);P=[]
                arc=lambda cx,cy,q,a0,a1,n=9:[(cx+math.cos(a0+(a1-a0)*i/n)*q,cy+math.sin(a0+(a1-a0)*i/n)*q) for i in range(n+1)]
                if kind==0:P=arc(.28,-.28,.27,.4,5.6)+arc(.28,-.28,.12,5.6,2.2)          # a snail
                if kind==1:P=[(.02,.25),(.16,-.95),(.30,-.1),(.44,-.95),(.56,.25)]          # two peaks with long feet
                if kind==2:P=arc(.25,-.75,.2,2.4,8.6)+[(.28,.0),(.02,.28),(.55,.22)]       # a hook on a boat
                if kind==3:P=[(.0,-.35),(.14,-.6),(.28,-.35),(.42,-.6),(.56,-.35)]          # a wave
                if kind==4:P=[(.28,.3),(.28,-1.0),(.02,-.72),(.28,-.45),(.55,-.72),(.28,-1.0)]   # a kite on a stick
                if kind==5:P=arc(.27,-.05,.26,3.14,6.28)+[(.27,-.05),(.27,-.8)]             # an anchor upside down
                if kind in(1,3) and r.random()<.6:pts.append([(x+.28*s,y-1.15*s),(x+.30*s,y-1.13*s)])
                Q=[(x+(px_-slant*py)*s,y+py*s+r.uniform(-2,2)) for px_,py in P];pts.append(Q);x+=s*r.uniform(.7,.92)
            x+=size*.6
        if r.random()<.35:pts.append([(x*.3+30,y+size*.45),(x,y+size*.4+r.uniform(-6,6))])
        if k%5==2:                                                   # somebody who drew instead
            pts=[];cx,cy=W*.5,H*.52;q=62;m=(k//5)%4
            if m==0:pts=[[(cx+math.cos(i*.4)*q*1.3,cy+math.sin(i*.4)*q*.6) for i in range(17)],[(cx+q*1.2,cy),(cx+q*1.9,cy-q*.5),(cx+q*1.9,cy+q*.5),(cx+q*1.2,cy)],[(cx-q*.8,cy-8),(cx-q*.76,cy-6)]]
            if m==1:pts=[[(cx+math.cos(i*.4)*q,cy+math.sin(i*.4)*q) for i in range(17)]]+[[(cx-q*1.2+i*q*.8,cy+q*.6),(cx-q*.8+i*q*.8,cy+q*.3),(cx-q*.4+i*q*.8,cy+q*.6)] for i in range(3)]
            if m==2:pts=[[(cx+math.cos(i*.45)*q*i/34,cy+math.sin(i*.45)*q*i/34) for i in range(35)]]
            if m==3:pts=[[(cx-q*.6,cy+q),(cx-q*.6,cy-q*.2),(cx,cy-q),(cx+q*.6,cy-q*.2),(cx+q*.6,cy+q),(cx-q*.6,cy+q)],[(cx-q*.15,cy+q),(cx-q*.15,cy+q*.3),(cx+q*.2,cy+q*.3),(cx+q*.2,cy+q)]]
        for Q in pts:d.line([(a+3,b+4) for a,b in Q],fill=(255,250,236,170),width=5,joint='curve');d.line(Q,fill=(104,62,92,225),width=7,joint='curve')
        b=ImageDraw.Draw(im,'RGBA')                                  # rounded edge: lit above, dark below, mortar all around
        for q,a in((16,190),(11,120),(6,70)):b.rounded_rectangle((-6,-6,W+5,H+5),30,outline=(74,38,72,a),width=q+6)
        b.line([(26,17),(W-26,17)],fill=(255,252,238,170),width=8);b.line([(18,26),(18,H-26)],fill=(255,252,238,90),width=6);b.line([(26,H-16),(W-26,H-16)],fill=(90,48,84,130),width=10)
        A.paste(im.convert('RGB').resize((256,128),Image.LANCZOS),((k%4)*256,(k//4)*128))
    A.save(OUT/'stairwater_names.webp',quality=82,method=6)

if __name__=='__main__':
    OUT.mkdir(parents=True,exist_ok=True);solid();cut();glow();names()
    for p in sorted(OUT.glob('*.webp')):print(p.name,p.stat().st_size)
