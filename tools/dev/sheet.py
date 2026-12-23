import sys,glob
from PIL import Image
a=[Image.open(f).convert('RGB').resize((960,540)) for f in sorted(glob.glob(sys.argv[1]))]
o=Image.new('RGB',(1920,540*((len(a)+1)//2)))
for k,i in enumerate(a):o.paste(i,(960*(k%2),540*(k//2)))
o.save(sys.argv[2],quality=86)
