"""The plain man (heroM) has no dye map, so in the painted crowd every one of them would wear the same cream shirt. This gives each his own colors.
python3 tools/ring/crowd-dress.py part1.webp part2.webp ...   ->  assets/art/ring/crowd.webp"""
import sys,json,subprocess,numpy as np
from PIL import Image
from pathlib import Path
R=Path(__file__).resolve().parents[2]
js="""import('./js/data/ring/crowd.js').then(async c=>{const {PEOPLE}=await import('./js/data/people/redmoon.js'),{DYES}=await import('./js/data/dyes.js'),{DRESS}=await import('./js/data/people/redmoonDress.js');const by=new Map(PEOPLE.map(p=>[p.id,p]));
const l=[...c.GUESTS.map(([id])=>({...by.get(id).look,model:DRESS[id]?.model||by.get(id).look.model})),...c.LOCALS.map(x=>x.look),...c.BACKS.map(k=>c.LOCALS[k].look)];console.log(JSON.stringify({cell:c.CELL,wide:c.WIDE,poses:c.POSES,list:l.map(x=>x.model==='heroM'?[DYES[x.dye.main]?.hex,DYES[x.dye.trim]?.hex]:null)}))})"""
D=json.loads(subprocess.run(['node','-e',js],cwd=R,capture_output=True,text=True,check=True).stdout)
a=None
for f in sys.argv[1:]:
    b=Image.open(f).convert('RGBA');a=b if a is None else Image.alpha_composite(a,b)
A=np.asarray(a).astype(float)/255;w,h=D['cell'];hexc=lambda s:np.array([int(s[i:i+2],16) for i in(1,3,5)])/255
for n,c in enumerate(D['list']):
    if not c or not c[0]:continue
    shirt,legs=hexc(c[0]),hexc(c[1] or '#5e3b22');shirt=shirt*.82+.18*shirt.max();legs=legs*.7+.1
    for k in range(D['poses']):
        q=n*D['poses']+k;x,y=q%D['wide']*w,q//D['wide']*h;P=A[y:y+h,x:x+w];r,g,b=P[...,0],P[...,1],P[...,2];mx=P[...,:3].max(-1);mn=P[...,:3].min(-1);s=(mx-mn)/np.maximum(mx,1e-3)
        m=np.clip((mx-.5)/.15,0,1)*np.clip((.27-s)/.05,0,1)*np.clip((s-.05)/.03,0,1)*(r>=b);v=mx[...,None]
        yy=np.arange(h)[:,None]/h;m2=np.clip((.42-mx)/.08,0,1)*np.clip((s-.55)/.1,0,1)*(r>g*1.6)*(yy>.45)
        P[...,:3]=P[...,:3]*(1-m[...,None])+shirt*(.35+.75*v)*m[...,None];P[...,:3]=P[...,:3]*(1-m2[...,None])+legs*(v*2.6)*m2[...,None]
o=Image.fromarray((np.clip(A,0,1)*255).astype('uint8'));o.save(R/'assets/art/ring/crowd.webp',quality=86,method=6)
b=Image.new('RGBA',o.size,(60,40,80,255));b.alpha_composite(o);b.convert('RGB').resize((1433,1568)).save('/tmp/crowd_all.jpg',quality=88)
