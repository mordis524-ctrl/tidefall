# game-look viewer: with GV(zone,w,h) as g: g.load / g.add / g.shot
import base64,cv2,numpy as np,subprocess
from playwright.sync_api import sync_playwright
class GV:
    def __init__(s,zone='keep',w=1280,h=720): s.z,s.w,s.h=zone,w,h
    def __enter__(s):
        s.p=sync_playwright().start();s.b=s.p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        s.pg=s.b.new_page(viewport=dict(width=s.w,height=s.h));s.err=[]
        s.pg.on('console',lambda m:s.err.append(m.text) if m.type=='error' else 0);s.pg.on('pageerror',lambda e:s.err.append(str(e)))
        s.pg.goto(f'http://127.0.0.1:8123/blender-creature-test.html?zone={s.z}',timeout=120000)
        try: s.pg.wait_for_function('globalThis.done===1',timeout=120000)
        except Exception: print(s.err[:5]);raise
        return s
    def __exit__(s,*a): s.b.close();s.p.stop()
    def js(s,c,a=None): return s.pg.evaluate(c,a)
    def load(s,k,u,h): return s.js('a=>G.load(...a)',[k,u,h])
    def wait(s,*ks):
        for k in ks: s.pg.wait_for_function(f"G.ready('{k}')",timeout=90000)
    def add(s,k,**o): return s.js('a=>G.add(...a)',[k,o])
    def cam(s,p,t,f=45): s.js('a=>G.cam(...a)',[p,t,f])
    def shot(s,f=None):
        d=s.js('()=>G.shot()');im=cv2.imdecode(np.frombuffer(base64.b64decode(d.split(',')[1]),np.uint8),1)
        if f: cv2.imwrite(f,im)
        return im
from PIL import Image,ImageDraw,ImageFont
import functools,glob
_F=[f for p in ('/usr/share/fonts/**/DejaVuSans-Bold.ttf','/usr/share/fonts/**/*Bold*.ttf') for f in glob.glob(p,recursive=True)][0]
@functools.lru_cache(64)
def _t(t,s):
    f=ImageFont.truetype(_F,int(s*26));w=int(f.getlength(t))+16;h=int(s*40)+8;a=Image.new('L',(w,h));ImageDraw.Draw(a).text((8,4),t,font=f,fill=255,stroke_width=4);b=Image.new('L',(w,h));ImageDraw.Draw(b).text((8,4),t,font=f,fill=255);return np.array(a),np.array(b)
def label(im,t,x=20,y=36,s=.8):
    a,b=_t(t,s);y=max(0,int(y-s*28));h=min(a.shape[0],im.shape[0]-y);w=min(a.shape[1],im.shape[1]-x);r=im[y:y+h,x:x+w].astype(np.float32);A_=a[:h,:w,None]/255.;B=b[:h,:w,None]/255.;r=r*(1-A_)+np.array((40,16,28))*A_;r=r*(1-B)+255*B;im[y:y+h,x:x+w]=r;return im
