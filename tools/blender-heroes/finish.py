"""Run dyemap and correct hue collisions using the tailor's UV boundaries."""
import numpy as np
from pathlib import Path
import sys, json, subprocess
from PIL import Image

root=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(root/'tools'))
import dyemap

p=root/'assets/models/blender/heroes/mage.glb'
subprocess.run([sys.executable,str(root/'tools/dyemap.py'),str(p),'--no-emblems','--size','1024'],check=True)
j,b,start=dyemap.read_glb(str(p))
prim=j['meshes'][0]['primitives'][0]
color=np.asarray(dyemap.base_texture(j,b,start,prim))/255.
lum=dyemap.srgb_to_linear(color) @ np.array([.2126,.7152,.0722])
maskfile=p.with_suffix('.dye.png')
infofile=p.with_suffix('.dye.json')
info=json.loads(infofile.read_text())
regions=np.asarray(Image.open(p.with_suffix('.regions.png')))
mask=np.asarray(Image.open(maskfile)).copy()
for i,name in enumerate(['main','trim','metal']):
    sel=regions==i+1
    mask[:,:,i]=sel*255
    info['zones'][name]=dict(lum=round(float(np.median(lum[sel])),5),share=round(float(sel.mean()),4),
                              color='#%02x%02x%02x'%tuple((255*color[sel].mean(0)).astype(int)))
info.pop('groups',None)
info['note']='dyemap.py with zone corrections by UV island. RGB = cloth, braid, brass.'
Image.fromarray(mask).save(maskfile,optimize=True)
infofile.write_text(json.dumps(info,indent=2)+'\n')
hair=np.zeros_like(regions)
hair[:304,349:]=np.uint8(color[:304,349:,2]>color[:304,349:,0])*255
Image.fromarray(hair).save(p.with_suffix('.hair.png'),optimize=True)
p.with_suffix('.hair.json').write_text(json.dumps(dict(lum=round(float(np.median(lum[hair>0])),5)))+'\n')
# Whole face, ears, hands and neck share this protected rectangle.
assert not hair[:304,:346].any() and not mask[:304,:346].any()
assert not np.any(mask[regions==0])
p.with_suffix('.regions.png').unlink()
print(info['zones'])
