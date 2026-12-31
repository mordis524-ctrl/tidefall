"""Validate both icon passes, and compare the 64 px silhouettes. Run in the extracted folder."""
import numpy as np, csv, os
from PIL import Image,ImageDraw
from pathlib import Path
rows=list(csv.DictReader(open('list.csv')))
names=open('names.txt').read().split()
assert len(rows)==len(set(names))==150
assert len(list(Path('icons').glob('*.webp')))==300
assert len(list(Path('overviews').glob('*.webp')))==15
grid=Image.new('RGB',(800,1080),'#22252e');seen=set();masks=[]
for j,name in enumerate(names):
 assert name+'.webp'==rows[j]['file name']
 for suffix in ['.webp','_symbol.webp']:
  im=Image.open('icons/'+name+suffix)
  a=np.asarray(im.getchannel('A'));assert im.size==(512,512) and a.max()==255 and a[0].max()==a[-1].max()==a[:,0].max()==a[:,-1].max()==0,(name,suffix)
  h=hash(im.tobytes());assert h not in seen;seen.add(h)
  small=im.resize((64,64),Image.Resampling.LANCZOS)
  if suffix=='.webp':
   assert .74<(a>127).mean()<.79
   grid.paste(small,(j%10*80+8,j//10*72+4),small)
  else:
   assert .025<(a>127).mean()<.62
   masks.append(np.asarray(small)[:,:,3].flatten()/255.)
v=np.array(masks);v/=np.linalg.norm(v,axis=1)[:,None];d=np.triu(v@v.T,1)
print('Closest silhouettes',[(i+1,k+1,round(float(d[i,k]),3)) for i,k in zip(*np.unravel_index(np.argsort(d.ravel())[-12:],d.shape))])
print(len(seen),'unique 512 px RGBA files')
if os.environ.get('CONTACT'):grid.save('work/contact.png')
