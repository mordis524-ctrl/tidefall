import sys;from PIL import Image,ImageDraw
out,cols,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);f=sys.argv[4:];h=w*9//16;r=-(-len(f)//cols);s=Image.new('RGB',(cols*w,r*h))
for i,p in enumerate(f):
  s.paste(Image.open(p).convert('RGB').resize((w,h)),((i%cols)*w,(i//cols)*h));ImageDraw.Draw(s).text(((i%cols)*w+6,(i//cols)*h+4),p.split('/')[-1],fill='white')
s.save(out,quality=88)
