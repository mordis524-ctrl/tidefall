# the real game with the new enemies swapped in on the fly (nothing in the repo changes). python3 ingame.py zone wave out
import sys,os,re,time,json
from playwright.sync_api import sync_playwright
z,wv,out=sys.argv[1:4];R='/home/claude/tidefall/';E='/assets/models/blender/enemies/'
mod=open(R+'js/models.js').read();en=open(R+'js/data/enemies.js').read()
new=dict(nSailor=('drowned_sailor',1.75),nGunner=('drowned_gunner',1.95),nImp=('snowglobe_imp',1.45),nLobber=('icicle_lobber',1.85),nSkel=('rattling_skeleton',1.8),nTitan=('frost_titan',3.7),nBrute=('basalt_brute',2.5),nCrab=('barrel_crab',1.85))
mod=mod.replace('const MODELS={','const MODELS={'+','.join(f"{k}:{{url:'{E}{f}.glb',height:{h}}}" for k,(f,h) in new.items())+',',1)
mod=mod.replace("crimsonCrab:{url:'assets/models/crimson_crab.glb',height:2,opaque:true}",f"crimsonCrab:{{url:'{E}barrel_crab.glb',height:1.85,alias:{{run:'running'}}}}")
ice=z=='iceCaverns'
en+=f"\nObject.assign(ENEMIES.sailor,{{rig:'clips',model:'{'nImp' if ice else 'nSailor'}'}});Object.assign(ENEMIES.archer,{{rig:'clips',model:'{'nLobber' if ice else 'nGunner'}',noBow:true,releaseAt:1}});delete ENEMIES.archer.tint;ENEMIES.skeleton.model='nSkel';Object.assign(ENEMIES.frostTitan,{{model:'nTitan',idleSpeed:1}});Object.assign(ENEMIES.basaltBrute,{{model:'nBrute'}});delete ENEMIES.basaltBrute.weapon;\n"
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_page(viewport=dict(width=1280,height=720));errs=[]
    def h(r):
        m=re.search(r'three@0\.170\.0/(.*)',r.request.url);f='/home/claude/work/node_modules/three/'+m.group(1) if m else None
        r.fulfill(path=f,content_type='text/javascript') if f and os.path.exists(f) else r.abort()
    pg.route('**/cdn.jsdelivr.net/**',h);pg.route('**/js/models.js*',lambda r:r.fulfill(body=mod,content_type='text/javascript'));pg.route('**/js/data/enemies.js*',lambda r:r.fulfill(body=en,content_type='text/javascript'))
    pg.on('pageerror',lambda e:errs.append(str(e)[:200]));pg.on('console',lambda m:errs.append(m.text[:200]) if m.type in('error','warning') else 0)
    pg.goto(f'http://127.0.0.1:8123/index.html?play&zone={z}&wave={wv}&hp=100'+(sys.argv[4] if len(sys.argv)>4 else ''),timeout=180000)
    for i in range(3): pg.wait_for_timeout(22000 if i else 38000);pg.screenshot(path=f'shots/{out}_{i}.png',timeout=120000)
    print([e for e in errs if 'jsdelivr' not in e and 'GPU stall' not in e and 'GL Driver' not in e][:8])
