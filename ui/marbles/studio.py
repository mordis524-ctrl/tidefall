"""Run in Blender 4.3 with NumPy, SciPy and Pillow. Coordinates use camera right and up.
blender -b -t 8 -P studio.py -- setup
blender -b -t 8 -P studio.py -- 1-150
Optional SAVE=1 saves individual editable scenes in work/.
"""
import os,sys,math,random,bpy
from math import sin,cos,pi,hypot,sqrt,atan2,radians
from contextlib import contextmanager
from pathlib import Path
import numpy as np
from scipy.ndimage import gaussian_filter as blur,distance_transform_edt as edt, maximum_filter
from PIL import Image,ImageDraw
for folder in ['work','icons','overviews']: Path(folder).mkdir(exist_ok=True)
args=sys.argv[sys.argv.index('--')+1:]
rims='319dff 9fe6ff ff521b ffe32a d48b4c 99f3d7 7cc631 ffb62c 9649fa ff8c3c f33343 fff6df 59ed82 2ddfd8 00bdab'.split()
def rgb(code):return np.array(bytes2(code))
def bytes2(s):return list(bytes.fromhex(s))
def linear(a):
 a=np.clip(a/255,0,1)
 return np.where(a>.04045,((a+.055)/1.055)**2.4,a/12.92)
def sat(x):return np.clip(x,0.,1.)
def gauss(x,w):return np.exp(-(x/w)**2)
def mix(a,b,t):return a+(b-a)*sat(t)[...,None]
def mat(name,transparent=False):
 m=bpy.data.materials.new(name);m.use_nodes=True;m.use_fake_user=True
 n=m.node_tree.nodes;n.clear();link=m.node_tree.links.new
 o=n.new('ShaderNodeOutputMaterial');o.location=(450,0)
 c=n.new('ShaderNodeVertexColor');c.layer_name='Gouache';c.location=(-350,0)
 e=n.new('ShaderNodeEmission');link(c.outputs[0],e.inputs[0])
 if transparent:
  t=n.new('ShaderNodeBsdfTransparent');t.location=(0,-160)
  a=n.new('ShaderNodeMixShader');a.location=(230,0)
  link(c.outputs[1],a.inputs[0]);link(t.outputs[0],a.inputs[1]);link(e.outputs[0],a.inputs[2]);e=a
 link(e.outputs[0],o.inputs[0]);return m
def mesh(name,v,f,col,material='Paint',alpha=None):
 m=bpy.data.meshes.new(name)
 v=np.asarray(v,dtype='f').reshape(-1,3);f=np.asarray(f,dtype=np.int32)
 m.vertices.add(len(v));m.vertices.foreach_set('co',v.ravel());m.loops.add(f.size);m.loops.foreach_set('vertex_index',f.ravel());m.polygons.add(len(f));m.polygons.foreach_set('loop_start',np.arange(len(f),dtype=np.int32)*f.shape[1]);m.update()
 attr=m.color_attributes.new(name='Gouache',type='FLOAT_COLOR',domain='POINT')
 color=np.ones((len(v),4),dtype='f');color[:,:3]=linear(np.asarray(col).reshape(-1,3))
 if alpha is not None:color[:,3]=alpha.ravel()
 attr.data.foreach_set('color',color.ravel());m.materials.append(bpy.data.materials[material])
 ob=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(ob);return ob
def grid(n,m):
 i=np.arange(n*m).reshape(n,m)[:-1,:-1].ravel()
 return np.stack([i,i+1,i+m+1,i+m],1)
def shell(g,front=False):
 a,t=np.meshgrid(np.linspace(0,2*pi,337),np.linspace(.00001,pi/2,173))
 r=np.sin(t);x=r*np.cos(a);y=r*np.sin(a)
 if front:
  u=.76*(x+.382)+.65*(y-.478);v=.76*(y-.478)-.65*(x+.382)+.47*u**2
  q=(abs(u/.281)**2.45+abs(v/.061)**2.45)**(1/2.45)
  d=np.hypot((x+.607+.18*(y-.133))/.024,(y-.133)/.042)
  alpha=sat(.97*sat((1.13-q)*3.7)+.19*gauss(q,1.27)+.95*sat((1.24-d)*2.65)+.07*gauss(d,2)+.041*gauss(r-.745,.042)*gauss(a-2.5,.62))
  return mesh('Glass | nacre',np.stack([x*98.9,y*98.9,8+99*np.cos(t)],-1),grid(*x.shape),[255,247,235],'Reflection',alpha)
 c=rgb(rims[g]);b=c if g!=3 else rgb('387be8')
 light=sat(.49+.35*x-.46*y);glow=gauss(np.hypot(x-.06,y-.08),.495)
 col=mix(rgb('100d21')+b*.018,rgb('342242')+b*.407,glow)
 col+=gauss(r-.77,.26)[...,None]*b*.024
 col+=((gauss(r-.892,.082)*(.018+light**3*.818)+gauss(r-.928,.061)*.086*light)+gauss(r-.961,.011)*(.105+.38*(1-light)))[...,None]*c
 col+=gauss(r-.956,.006)[...,None]*rgb('ffebc7')*.18*sat(.6+y)[...,None]
 col+=((gauss(r-.811,.010+.011*gauss(a-5.51,.27))*gauss(a-5.51,.38))*.69+gauss(r-.89,.074)*light**3*.14)[...,None]*rgb('ffeac3')
 col+=((gauss(r-.72,.042)*gauss(a-2.63,.52)+gauss(r-.853,.035)*gauss(a-1.57,.65))*.067)[...,None]*rgb('e3d2ff')
 col=mix(col,rgb('080615'),sat((r-.967)/.016))
 return mesh('Glass | midnight well',np.stack([x*98.9,y*98.9,-8-99*np.cos(t)],-1),grid(*x.shape),col,'Glass')
def setup():
 bpy.ops.wm.read_factory_settings(use_empty=True)
 sc=bpy.context.scene
 bpy.ops.object.camera_add(location=(0,0,420));sc.camera=bpy.context.object;sc.camera.data.type='ORTHO';sc.camera.data.ortho_scale=200;sc.camera.data.clip_end=1000
 for name,p,w,color in [('Key',(-180,260,310),150000,(1,.9,.78)),('Kicker',(230,-190,100),105000,(.45,.82,1))]:
  bpy.ops.object.light_add(type='AREA',location=p);l=bpy.context.object;l.name=name;l.rotation_euler=(-l.location).to_track_quat('-Z','Y').to_euler();l.data.energy=w;l.data.color=color;l.data.size=170
 mat('Glass');mat('Reflection',True);mat('Paint')
 sc.render.engine='CYCLES';sc.cycles.samples=4;sc.cycles.use_denoising=False;sc.cycles.max_bounces=0;sc.cycles.transparent_max_bounces=4;sc.render.film_transparent=True
 sc.render.resolution_x=sc.render.resolution_y=512;sc.render.resolution_percentage=100;sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA';sc.render.image_settings.compression=12;sc.view_settings.view_transform='Standard'
 shell(0);shell(0,True)
 for screen in bpy.data.screens:
  for area in screen.areas:
   if area.type=='VIEW_3D':
    area.spaces.active.region_3d.view_perspective='CAMERA';area.spaces.active.shading.color_type='VERTEX'
 bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('MarbleStudio.blend'),compress=True)
if args[0]=='setup':setup();quit()
# Sculpting tools. Closed outlines inflated into double-sided relief meshes.
from scipy.interpolate import CubicSpline
pal={}
def paint(k,s):pal[k]=np.array([bytes2(c) for c in s.split()],float)
paint('w','102879 1759ce 2fbaff a4fbff ffffff')
paint('a','145396 22aeca 79f1ed d9ffff ffffff')
paint('i','374684 608dcc 9ee2ff e9fcff ffffff')
paint('s','272242 605d88 b1b5d1 ffeee0 ffffff')
paint('g','5f1f19 a64b19 f0a234 ffe898 fffff3')
paint('y','b84b08 fda418 ffe75c fffbcc ffffff')
paint('r','580d34 bd1730 ff4742 ffa65e fffade')
paint('f','981331 f0370f ff9117 ffe859 ffffd8')
paint('l','134531 319443 85d43b ebff89 ffffee')
paint('m','07434c 0b9978 44eea3 bfffcd ffffff')
paint('v','241248 503094 9962e3 efb3ff fff1ff')
paint('p','681352 bc296e f95993 ffbfb1 fff8da')
paint('b','351931 73372c b96b39 f6b769 ffe9ba')
paint('d','120f24 24203e 423962 7c70a3 c2bbe3')
paint('t','352135 644457 987062 dca87a ffdda5')
paint('h','6a6a9d a3bfd5 f0f4ff fffff7 ffffff')
paint('c','7f533e bf965b ffe59a fffbce ffffff')
paint('z','102144 174699 3976ea 69caff ccfaff')
paint('n','064252 117683 14c1ba 7dfff1 deffff')
white='fffde9';ink='17112a'
A=np.eye(3)
def rot(deg):
 a=radians(deg);return np.array([[cos(a),-sin(a)],[sin(a),cos(a)]])
@contextmanager
def at(x=0,y=0,a=0,s=1,sy=None):
 global A
 B=A.copy();C=np.eye(3);C[:2,:2]=rot(a)@np.diag([s,s if sy==None else sy]);C[:2,2]=x,y;A=B@C
 try:yield
 finally:A=B
def trans(q):return np.array(q)@A[:2,:2].T+A[:2,2]
def pts(q):return np.array(q,dtype=float).reshape(-1,2)
def smooth(q,closed=False):
 p=pts(q)
 if closed:p=np.vstack([p,p[0]])
 k=np.r_[0,np.cumsum(np.maximum(.05,np.linalg.norm(np.diff(p,axis=0),axis=1))**.66)]
 return CubicSpline(k,p,bc_type='periodic' if closed else 'natural')(np.linspace(0,k[-1],max(40,len(p)*10)))
def shade(k,x,y,z,nx,ny,nz,dist,edge):
 if len(k)>1:return np.broadcast_to(rgb(k),(len(x),3))
 ramp=pal[k];L=np.array(bpy.data.objects['Key'].location);L=L/np.linalg.norm(L);R=np.array(bpy.data.objects['Kicker'].location);R/=np.linalg.norm(R)
 nd=nx*L[0]+ny*L[1]+nz*L[2];rim=sat(nx*R[0]+ny*R[1]+nz*R[2])
 noise=np.sin(x*.19+y*.11+np.sin(y*.45))*.034+np.sin(y*.46-x*.14)*.025
 light=np.clip(1.01+1.32*nd+.28*np.tanh(5*(nd-.51))+.44*y/75+noise+.37*rim,.01,3.94)
 idx=light.astype(int);col=mix(ramp[idx],ramp[idx+1],light-idx)
 col=mix(col,ramp[4],.72*sat(-.19*nx+.35*ny+.916*nz)**30+.48*rim**5)
 if edge:
  col=mix(col,ramp[4],(.18+.69*sat(ny*.76-nx*.45)+.55*rim)*gauss(dist-1.61,.68))
  col=mix(col,rgb(ink),sat((1.39-dist)/.86)*.9)
 return col
def P(k,q,depth=1,edge=True):
 global step
 q=trans(pts(q));u=2.12
 lo=np.floor(q.min(0)*u)-5;w,h=(np.ceil(q.max(0)*u)-lo+6).astype(int)
 im=Image.new('L',(w*3,h*3));ImageDraw.Draw(im).polygon([tuple(p) for p in (q*u-lo)*3],fill=255)
 mask=np.asarray(im.resize((w,h),Image.Resampling.LANCZOS))>100
 if mask.sum()<3:return
 D=edt(mask);D=blur(D,.88)/u
 d=D.max();bevel=min(d,9)
 height=np.sqrt(sat(D/bevel)*(2-sat(D/bevel)))*bevel*.68+blur(D,1.6)*.42
 gy,gx=np.gradient(height);gx*=-u;gy*=-u
 norm=np.sqrt(gx*gx+gy*gy+1)
 iy,ix=np.where(mask)
 x,y=(ix+lo[0])/u,(iy+lo[1])/u
 z=height[iy,ix];n=norm[iy,ix]
 # Round the pixel stair steps at the boundary prior to tessellation
 dx,dy=blur(mask.astype(float),1.8,order=(0,1)),blur(mask.astype(float),1.8,order=(1,0))
 pull=sat(2.4-D[iy,ix]*u)*(.72-blur(mask.astype(float),1.8)[iy,ix])*4.6/u
 x=x+dx[iy,ix]*pull*4;y=y+dy[iy,ix]*pull*4
 col=shade(k,x,y,z,gx[iy,ix]/n,gy[iy,ix]/n,1/n,D[iy,ix],edge and d>2.5)
 ids=np.full(mask.shape,-1);ids[iy,ix]=np.arange(len(ix));f=np.stack([ids[:-1,:-1],ids[:-1,1:],ids[1:,1:],ids[1:,:-1]],2).reshape(-1,4);f=f[(f>=0).all(1)]
 if not len(f):return
 # Close front and back along their common outer perimeter
 off=len(ix);other=f[:,::-1]+off
 wall=[]
 for i,(dy,dx) in enumerate([(-1,0),(0,1),(1,0),(0,-1)]):
  a,b=f[:,i],f[:,(i+1)%4];test=(ids[iy[a]+dy,ix[a]+dx]<0)|(ids[iy[b]+dy,ix[b]+dx]<0)
  a,b=a[test],b[test];wall.append(np.stack([b,a,a+off,b+off],1))
 v=np.stack([x,y,z*depth],1);vb=v.copy();vb[:,2]*=-.5
 ob=mesh('Carving '+k,np.vstack([v,vb]),np.vstack([f,other]+wall),np.vstack([col,col*.69]))
 ob.location.z=step+z.max()*depth*.5;step+=z.max()*1.51*depth+.18
 return ob
def S(k,q,*a):return P(k,smooth(q,True),*a)
def arc(x,y,w,h,start=0,end=360,n=100):
 a=np.linspace(radians(start),radians(end),n)
 return np.stack([x+w*np.cos(a),y+h*np.sin(a)],1)
def E(k,x,y,w,h=None,a=0):
 global step
 h=h or w
 th,ph=np.meshgrid(np.linspace(0,2*pi,128),np.linspace(0,pi,76))
 with at(x,y,a):
  basis=A[:2,:2]@np.diag([w,h]);q=np.stack([np.cos(th)*np.sin(ph),np.sin(th)*np.sin(ph)],-1).reshape(-1,2)
  xy=q@basis.T+A[:2,2];rz=min(np.linalg.norm(basis,axis=0))*.64
  nz=np.cos(ph).ravel();N=np.column_stack([q@np.linalg.inv(basis),nz/rz]);N/=np.linalg.norm(N,axis=1)[:,None]
  if k=='e':N[:,:2]*=-1
  col=shade(k,*xy.T,nz,*N.T,(1-np.abs(np.sin(ph)).ravel())*rz/.64,rz>3 and k!='e')
  ob=mesh('Pearl '+k,np.column_stack([xy,nz*rz]),grid(*th.shape)[:,::-1],col);ob.location.z=step+rz;step+=2*rz+.1
  return ob
def T(k,r,q,curve=True):
 q=pts(q);q=smooth(q) if curve and len(q)>2 else q
 if not isinstance(r,(tuple,list,np.ndarray)):r=[r,r]
 widths=np.interp(np.linspace(0,1,len(q)),np.linspace(0,1,len(r)),r)
 if len(q)==2 and len(r)>2:return T(k,r,np.linspace(*q,20),False)
 t=np.gradient(q,axis=0);t=t/np.maximum(.0001,np.linalg.norm(t,axis=1))[:,None];v=np.stack([-t[:,1],t[:,0]],1)*widths[:,None]
 return P(k,np.vstack([q+v,(q-v)[::-1]]))
def ring(k,x,y,w,h,r,start=0,end=360):T(k,r,arc(x,y,w,h,start,end),False)
def star(k,x,y,r,n=4,j=.32,a=90):
 alpha=np.arange(2*n)*pi/n+radians(a)
 P(k,np.stack([x+np.cos(alpha)*np.tile([r,r*j],n),y+np.sin(alpha)*np.tile([r,r*j],n)],1))
def drop(x,y,r,a=0,k='w'):
 with at(x,y,a,r/10):
  S(k,[0,17,4,10,10,-2,7,-10,0,-13,-8,-9,-9,0,-4,10])
  E(white,-4,1,1.7,3.5,-20)
def glint(x,y,r):
 star(white,x,y,r)
def splash(wide=False):
 with at(0,-9 if not wide else -20,0,1 if not wide else 1.08,1 if not wide else .48):
  ring('w',0,-33,66,16,[.4,4,2,4,1],150,400)
  S('w',[-66,17,-39,10,-24,36,-14,19,5,16,26,60,32,27,45,20,72,39,52,5,37,-34,0,-43,-42,-34,-50,-1])
  E('z',0,-12,43,20)
  S('w',[-66,17,-50,10,-23,-6,-7,6,5,29,11,9,25,0,53,18,72,39,58,11,43,-18,41,-35,0,-46,-42,-35,-52,-5])
  T('a',[.2,3,2,1.6,.3],[-63,17,-28,-6,-11,1,5,29,13,5,28,0,65,33])
  for x,y,dx in [(-53,1,22),(4,17,-11),(55,6,-24)]:
   T('a',[.2,4,.2],[x,y,x+dx*.1,-11,x+dx,-32])
  ring('a',0,-32,52,13,[.2,3,2,0],183,340)
 for x,y,r,a in [(-72,27,5,-33),(-12,52,4,-8),(27,67,6,18),(7,38,4,3),(75,41,4,30),(-67,-6,4,-43),(56,28,3,27)]:
  if not wide or abs(x)<65:drop(x,(y if not wide else y*.57-10),r,a)
def render(path,samples=4):
 sc=bpy.context.scene;sc.cycles.samples=samples;sc.render.filepath=os.path.abspath(path);bpy.ops.render.render(write_still=True)
def delete(ob):
 m=ob.data;bpy.data.objects.remove(ob,do_unlink=True);bpy.data.meshes.remove(m)
def read(p):return np.asarray(Image.open(p).convert('RGBA'),dtype='f')
def over(bg,fg):
 a=fg[:,:,3:]/255;b=bg[:,:,3:]/255*(1-a);return np.concatenate([(fg[:,:,:3]*a+bg[:,:,:3]*b)/np.maximum(.000001,a+b),255*(a+b)],2)
def save(arr,file):Image.fromarray(np.clip(arr+.5,0,255).astype('uint8')).save(file,quality=91,method=5)
def compose(i,g,name):
 bg=read(f'work/rim{g}.png');fg=read(f'work/{i}.png')
 alpha=fg[:,:,3];base=np.zeros_like(fg);base[:,:,:3]=rgb('110e22');base[:,:,3]=maximum_filter(alpha,5)
 obj=over(base,fg)
 glow=np.maximum(0,(fg[:,:,:3]-145)*alpha[:,:,None]/110)
 for radius,scale in [(10,.37),(27,.33)]:bg[:,:,:3]+=blur(glow,(radius,radius,0))*scale
 shadow=blur(base[:,:,3],6);bg[:,:,:3]*=1-.56*np.roll(shadow,5,0)[:,:,None]/255
 # Collect light only on glass. The isolated relief retains its ink silhouette.
 out=over(bg,obj)
 out[:,:,:3]+=blur(glow,(7,7,0))*.113
 rng=random.Random(i*729);Y,X=np.mgrid[:512,:512];count=0;used=[]
 for a in rng.sample(list(range(360)),360):
  x=256+207*cos(radians(a));y=256+207*sin(radians(a))
  if x<220 and y<254 or np.max(alpha[int(y)-22:int(y)+22,int(x)-22:int(x)+22])>0:continue
  if any(hypot(x-X0,y-Y0)<69 for X0,Y0 in used):continue
  used.append((x,y))
  r=rng.uniform(6,12);u=(X-x)/r;v=(Y-y)/r
  diamond=sat((1-np.abs(.83*u+.56*v)*2.8-np.abs(.83*v-.56*u))*4)
  out[:,:,:3]=mix(out[:,:,:3],rgb(white),.96*diamond+.18*gauss(np.hypot(u,v),1.24));count+=1
  if count>=2+i%3:break
 out=over(out,blur(read('work/high.png'),(.92,.92,0)))
 save(out,'icons/'+name+'.webp');save(obj,'icons/'+name+'_symbol.webp')
def main():
 global step
 bpy.ops.wm.open_mainfile(filepath=os.path.abspath('MarbleStudio.blend'))
 sc=bpy.context.scene;back=bpy.data.objects['Glass | midnight well'];front=bpy.data.objects['Glass | nacre']
 for piece in list(sc.objects):
  if piece.get('sample'):delete(piece)
 back.hide_render=True
 if not Path('work/high.png').exists():render('work/high.png',24)
 front.hide_render=True;prev=-1
 for pair in args:
  b=list(map(int,pair.split('-')))
  for i in range(b[0],b[-1]+1):
   g=(i-1)//10
   if prev!=g:
    delete(back);back=shell(g);prev=g
    if not Path(f'work/rim{g}.png').exists():render(f'work/rim{g}.png')
    back.hide_render=True
   step=0;original=set(sc.objects);build(i);items=list(set(sc.objects)-original)
   assert items,i

   bpy.context.view_layer.update()
   coords=[]
   for ob in items:
    buf=np.empty(len(ob.data.vertices)*3,'f');ob.data.vertices.foreach_get('co',buf)
    coords.append(buf.reshape(-1,3)[:,:2])
   xy=np.vstack(coords);radius=np.linalg.norm(xy,axis=1).max()
   scale=min(86/max(radius,.01),156/max(np.ptp(xy,axis=0)))
   print('Icon',i,'radius',radius,'scale',scale,flush=True)
   for ob in items:
    ob.scale=(scale,scale,min(1,94/step));ob.location.z=(ob.location.z-step/2)*ob.scale.z
   if os.environ.get('DEMO') and i==1:
    for ob in items:ob['sample']=True
    front.hide_render=back.hide_render=False
    # Camera-facing shell uses transparent vertex paint in Cycles.
    front.hide_set(True)
    for screen in bpy.data.screens:
     for area in screen.areas:
      if area.type=='VIEW_3D':
       sp=area.spaces.active;sp.shading.light='FLAT';sp.shading.color_type='VERTEX'
       sp.overlay.show_overlays=False;sp.region_3d.view_perspective='CAMERA';sp.region_3d.view_camera_zoom=6
    for text in list(bpy.data.texts):bpy.data.texts.remove(text)
    for file in ['studio.py','carvings.py','README.txt']:
     t=bpy.data.texts.new(file);t.write(open(file).read())
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('work/demo.blend'),compress=True,copy=True)
    front.hide_render=back.hide_render=True
   if os.environ.get('SAVE'):
    back.hide_render=front.hide_render=False;bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(f'work/{i}.blend'),compress=True,copy=True);back.hide_render=front.hide_render=True
   render(f'work/{i}.png',10)
   compose(i,g,names[i-1])
   for ob in items:delete(ob)
exec(open('carvings.py').read())
names=open('names.txt').read().split()
main()
