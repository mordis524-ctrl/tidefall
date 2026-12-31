from PIL import Image,ImageDraw,ImageFont
import sys
names=open('names.txt').read().split()
for ix in map(int,sys.argv[1:]):
 g,*items=open("groups.txt").readlines()[ix-1].split()
 sheet=Image.new('RGB',(2640,1248),'#22252e');d=ImageDraw.Draw(sheet)
 try:font=ImageFont.truetype('DejaVuSans.ttf',26)
 except OSError:font=ImageFont.load_default(size=26)
 for j,name in enumerate(items):
  n=(ix-1)*10+j;icon=Image.open('icons/'+names[n]+'.webp').convert('RGBA')
  x,y=(j%5)*528,(j//5)*624
  sheet.paste(icon,(x+8,y+6),icon);mini=icon.resize((64,64),Image.Resampling.LANCZOS)
  sheet.paste(mini,(x+56,y+532),mini);d.text((137+x,y+563),f'{n+1:02}  '+name.replace('_',' '),font=font,fill='#fff6db',anchor='lm')
 sheet.save(f'overviews/{ix:02}_{g}.webp',quality=84,method=5)
 for j in range(2):sheet.crop((0,624*j,2640,624*(j+1))).save(f'work/{ix}-{j}.jpg',quality=92)
