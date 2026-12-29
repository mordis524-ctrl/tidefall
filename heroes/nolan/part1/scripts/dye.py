import numpy as np;from PIL import Image;from scipy import ndimage as nd;import matplotlib.colors as mc
k=np.load('texel.npz');P=k['pos'];pt=k['part'];lk=k['lock'];us=k['used'];c=np.asarray(Image.open('n_color.png'),float)/255;S=len(c)
h,s,v=np.moveaxis(mc.rgb_to_hsv(c),-1,0);h=h*360;x,y,z=np.moveaxis(P,-1,0);r,g,b=np.moveaxis(c,-1,0);ax=np.abs(x);body=(pt==0);rad=np.hypot(x,z)
cl=lambda m,n=1:nd.binary_opening(nd.binary_closing(m,iterations=n),iterations=n)
coat=body&(y>.12)&(y<.80)&~((y>.70)&(rad<.099))
patch=(y<.33)&(z>.02)&(v>.42)&(h>195)&(h<235)
blue=cl(coat&(h>200)&(h<250)&(s>.42)&~patch)
forearm=(ax>.235)&(y<.36)
buckle=(z>.055)&(y>.335)&(y<.515)&(ax>.045)&(ax<.215)
warm=(h>20)&(h<52)
lining=~((y>.655)&(ax<.062)&(z>-.02))&coat&warm&(s>.40)&(v>.50)&(((y>.52)&(rad>.075)&(ax<.24)&~((x<-.13)&(z>-.02)&(y<.66)))|((x>.20)&(y<.42)&(y>.15)&(h>32.5)&(s>.5)))
brass=buckle&(warm|(v<.4))&(s>.25)&~blue&~((s<.36)&(v>.62));brass=cl(brass,2)
rope=coat&warm&(s>.055)&(s<.42)&(v>.52)&~forearm&~lining&~brass&(r-b>.05)&(b>.42)
sb=nd.gaussian_filter(np.where(us,s,0),2)/np.maximum(nd.gaussian_filter(us.astype(float),2),1e-3)
rope&=(sb>np.where((ax<.125)&(z>0)&(y>.215)&(y<.60),.155,.122))&(y>.148)&~((y>.72)&(z>.03))
lining=cl(lining,1)
skin=(r-g>.105)&(r-b>.16)&(h<30);rope=cl(rope&~skin&~lining,2)
np.savez('dye_raw.npz',blue=blue,rope=rope,lining=lining,brass=brass)
print({n:int(m.sum()) for n,m in dict(blue=blue,rope=rope,lining=lining,brass=brass).items()})
o=np.full((S,S,3),.72);o[skin]=[.6,.55,.5]
for m,q in((blue,[.1,.25,.9]),(rope,[.1,.8,.2]),(lining,[1,.75,0]),(brass,[.9,.05,.6])): o[m]=q
Image.fromarray(np.uint8(o*255)).save('n_zone.png')
from rend import rend
l=np.load('low1.npz');rend([dict(v=l['v'],t=l['t'],uv=l['uv'],n=l['n'],tex='n_zone.png')],[(180,0,(0,.45,0),1.0),(0,0,(0,.45,0),1.0),(60,0,(0,.45,0),1.0),(-40,20,(0,.45,0),1.0)],'lz.png',w=600,h=600,cols=4,samples=8)
