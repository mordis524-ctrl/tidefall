import bpy,numpy as np,mathutils,base64
from mathutils.bvhtree import BVHTree
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath='/tmp/fi/fireisland/01_GreatWave/GreatWave.glb')
o=[x for x in bpy.data.objects if x.type=='MESH'][0]; M=o.matrix_world; t=BVHTree.FromPolygons([M@v.co for v in o.data.vertices],[list(p.vertices) for p in o.data.polygons])
def inside(x,y,z):
    n=0;p=mathutils.Vector((x,y,z));d=mathutils.Vector((0.0137,1,0.0071)).normalized()
    for _ in range(60):
        h=t.ray_cast(p,d)
        if h[0] is None: break
        n+=1;p=h[0]+d*1e-3
    return n%2==1
S=2.6;Y=241.5;AT=(-40,-196);x0,z0,n,m=-162,-256,126,126
B=np.zeros((m,n),bool)
for j in range(m):
    for i in range(n):
        X=x0+i;Z=z0+j
        for h in (255.5,257.5,260):
            if inside((X-AT[0])/S,-(Z-AT[1])/S,(h-Y)/S): B[j,i]=True;break
for j in range(0,m,5): print(''.join('#' if B[j,i] else '.' for i in range(0,n,3)))
b=base64.b64encode(np.packbits(B.flatten()).tobytes()).decode()
open('/home/claude/tidefall/js/data/land/fireisland/wave.js','w').write(f"""// THE GREAT WAVE's foot: where it stands on the ground, a picture of {n} x {m} spots, one a meter, cut out of the sculpted piece (tools/atelier/fireisland/waveMask.py). Pure.
import {{ GLASS, wayAt }} from './shape.js';
const X0 = {x0}, Z0 = {z0}, W = {n}, D = {m}, BITS = Uint8Array.from(atob('{b}'), c => c.charCodeAt(0));
export const inWave = (x, z) => {{ const i = Math.round(x - X0), j = Math.round(z - Z0); if (i < 0 || j < 0 || i >= W || j >= D) return false; const k = j * W + i; return (BITS[k >> 3] >> (7 - (k & 7)) & 1) === 1; }};
// nobody walks into it. The stairs, the ledge and the rock that holds its cave are ways of their own
export function waveStands(H, distances) {{
  const shut = new Uint8Array(H.nx * H.nz); for (let j = 0, k = 0; j < H.nz; j++) for (let i = 0; i < H.nx; i++, k++) {{ const x = H.x0 + i * H.step, z = H.z0 + j * H.step; if (x < X0 || z < Z0 || x > X0 + W || z > Z0 + D) continue; if (inWave(x, z) && !(wayAt(x, z, .4) && H.ground[k] > 257)) shut[k] = 1; }}
  const d = distances(shut, H.nx, H.nz); for (let k = 0; k < shut.length; k++) {{ const c = Math.sqrt(d[k]) * H.step - .5; if (c < H.clear[k]) H.clear[k] = c; }}
}}
""")
