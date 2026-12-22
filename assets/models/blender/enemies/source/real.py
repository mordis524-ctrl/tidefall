# the real game, for judging light and floor. python3 real.py zone wave
import sys,os,re,time
from playwright.sync_api import sync_playwright
z=sys.argv[1]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_page(viewport=dict(width=1280,height=720))
    def h(r):
        m=re.search(r'three@0\.170\.0/(.*)',r.request.url);f='/home/claude/work/node_modules/three/'+m.group(1) if m else None
        r.fulfill(path=f,content_type='text/javascript') if f and os.path.exists(f) else r.abort()
    pg.route('**/cdn.jsdelivr.net/**',h);pg.on('pageerror',lambda e:print('ERR',str(e)[:200]))
    pg.goto(f'http://127.0.0.1:8123/index.html?play&zone={z}&wave=2',timeout=180000);t=time.time()
    pg.wait_for_timeout(45000);pg.screenshot(path=f'shots/real_{z}.png',timeout=120000);print(time.time()-t)
