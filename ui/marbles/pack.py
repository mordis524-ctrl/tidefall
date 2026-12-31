"""Run after sheet.py for each new group. Overwrites the local checkpoint in place."""
from pathlib import Path
from PIL import Image
import csv,sys,zipfile
scores=open('scores.txt').read().split()
names=open('names.txt').read().split()
uses=open('abilities.txt').read().strip().replace('\n','|').split('|')
groups=open('groups.txt').readlines()
count=len(scores)
assert len(uses)==count and count%30==0
extras={1:'Water crown with flying drops',2:'Low spreading ring of water',3:'Water column launching a boulder',4:'Curling wave with a green heart',5:'Water hands holding golden light',6:'Jagged wave with foam teeth',7:'Tall wave about to break',8:'Water streaming around a sword',9:'Whirlpool viewed from above',10:'Large bubble with a smaller companion',32:'Arcs between three charged spheres',40:'Bolt splitting a tree',59:'Dandelion seeds on the wind',78:'Moon shedding fragments',79:'Moon in motion with a trail',80:'Luminous blue butterfly',82:'Two circling souls',105:'Thrusting sword with speed lines',117:'Two blades meeting in a spark',125:'Two hands sharing a divided heart',138:'Ringing bell with a crack',140:'Musical note and sound waves',149:'Stag antlers cradling a moon'}
files=['verify.py','README.txt','MarbleStudio.blend','studio.py','carvings.py','sheet.py','pack.py','scores.txt','names.txt','abilities.txt','groups.txt','list.csv']
with open('list.csv','w',newline='') as out:
 w=csv.writer(out);w.writerow(['file name','group','what it shows','ability keywords','score'])
 for j,score in enumerate(scores):
  group,*items=groups[j//10].split()
  assert len(uses[j].split()) in [3,4,5]
  w.writerow([names[j]+'.webp',group.replace('_',' '),extras.get(j+1,items[j%10].replace('_',' ').capitalize()),uses[j],score])
  for suffix in ['.webp','_symbol.webp']:
   path='icons/'+names[j]+suffix;im=Image.open(path);im.load()
   assert im.size==(512,512) and im.mode=='RGBA' and im.getpixel((0,0))[3]==0 and im.getchannel('A').getbbox()
   files.append(path)
  if j%10==0:files.append(f'overviews/{j//10+1:02}_{group}.webp')
out=Path(sys.argv[1] if len(sys.argv)>1 else 'marble-library.zip')
with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
 for f in files:z.write(f)
with zipfile.ZipFile(out) as z:assert not z.testzip()
print(count,out.stat().st_size,sum(map(float,scores))/count,sorted(zip(map(float,scores),names))[:6])
assert out.stat().st_size<25000000
