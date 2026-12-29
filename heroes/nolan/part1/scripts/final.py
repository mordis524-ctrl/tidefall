import numpy as np;from rend import rend;from PIL import Image,ImageDraw,ImageFont
l=np.load('low1.npz');m=dict(v=l['v'],t=l['t'],uv=l['uv'],n=l['n'],tex='n_color.png',ntex='n_normal.png')
rend([m],[(180,0,(0,0,0),1.98),(90,0,(0,0,0),1.98),(0,0,(0,0,0),1.98)],'f1.png',w=620,h=1240,cols=3,samples=32)
rend([m],[(180,4,(0,.845,-.02),.30),(132,8,(0,.845,-.02),.30),(90,0,(0,.845,-.03),.30),(-90,0,(0,.845,-.03),.30),(0,0,(0,.83,0),.30)],'f2.png',w=620,h=620,cols=5,samples=32)
F=lambda s:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',s)
a=Image.open('f1.png');b=Image.open('f2.png');W=3100;R=Image.new('RGB',(W,1240+620+130),(40,44,56));d=ImageDraw.Draw(R)
def ref(k):
    i=Image.open(f'src/nolan_v2_{k}.png').convert('RGB');h=int(1536*1.0);s=1240/1536*(1.902/1.98)/(1365/1400)*1.0;i=i.resize((int(1024*s),int(1536*s)));c=Image.new('RGB',(620,1240),i.getpixel((3,3)));c.paste(i.crop(((i.width-620)//2,0,(i.width+620)//2,i.height)),(0,(1240-i.height)//2));return c
for k,(i,t) in enumerate(((ref('back'),'YOUR PICTURE: BACK'),(a.crop((0,0,620,1240)),'NOLAN NOW: BACK'),(a.crop((620,0,1240,1240)),'NOLAN NOW: SIDE'),(a.crop((1240,0,1860,1240)),'NOLAN NOW: FRONT'),(ref('front'),'YOUR PICTURE: FRONT'))):
    R.paste(i,(620*k,65));d.text((620*k+310,33),t,font=F(34),fill=(255,226,150) if 'YOUR' in t else (170,235,220),anchor='mm')
R.paste(b,(0,65+1240+65))
for k,t in enumerate(('BACK','BACK LEFT','LEFT','RIGHT','FRONT')): d.text((620*k+310,65+1240+33),t,font=F(32),fill=(255,255,255),anchor='mm')
R.save('nolan_part1_check.png')
