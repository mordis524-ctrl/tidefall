"""Renders a zone title and writes its three pictures to assets/art/titles/:
  <id>.webp        the full picture
  <id>-light.webp  the same picture under a second light: the game slides a soft window over it, so light travels across the letters
  <id>-small.webp  the letters alone (later visits)
  python3 tools/atelier/zone_titles/make.py <place> <raw folder> [--w 1920] [--samples 64] [--only full,light,small,depth] [--grade] [--out folder] (grade = no rendering, only the paint-over; out = write the pictures somewhere else, for drafts)
places: keep ice ember vale newvale halfstorm green dandle evershore (the game's own name, not a zone: always with --out). About ten minutes a place on two slow cores."""
import sys,importlib,time,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from stage import *
import stage
A=sys.argv; arg=lambda k,d:A[A.index('--'+k)+1] if '--'+k in A else d
IDS=dict(dandle='bloomland',keep='drownedKeep',ice='iceCaverns',ember='emberDepths',vale='bellwake',newvale='newBellwake',halfstorm='newBellwake',green='applebellGreen',evershore='evershore',brokenland='evershore',brightland='evershore')
name=A[1]; RAW=Path(A[2]); RAW.mkdir(parents=True,exist_ok=True); W=int(arg('w',1920)); mod=importlib.import_module('place_'+name); only=arg('only','full,light,small,depth').split(','); t0=time.time(); guard(float(arg('mem',1.5)))
if '--grade' not in A:
    P=mod.build(int(arg('samples',64))); print('built',round(time.time()-t0),flush=True); S=stage.S
    np.savez(RAW/f'{name}_mask.npz',m=cv2.resize(P['sheet'].m,(W,round(W*9/16)),interpolation=cv2.INTER_AREA)); P.pop('sheet'); import gc,ctypes; gc.collect(); ctypes.CDLL('libc.so.6').malloc_trim(0); print('after building',[l.split()[1] for l in open('/proc/self/status') if l.startswith('VmRSS')],'kB',flush=True)
    def go(k,*a,**q): t=time.time(); render(RAW/f'{name}_{k}.npy',*a,**q); print(k,round(time.time()-t),'s','top',round(guard.top,2),'GB',flush=True)
    if 'depth' in only:
        m,t,p=mat('depth'); t.nodes.clear(); cd=node(t,'ShaderNodeCameraData'); em=node(t,'ShaderNodeEmission'); o=node(t,'ShaderNodeOutputMaterial'); dv=node(t,'ShaderNodeMath',operation='DIVIDE'); dv.inputs[1].default_value=1000; t.links.new(cd.outputs['View Distance'],dv.inputs[0]); t.links.new(dv.outputs[0],em.inputs[0]); t.links.new(em.outputs[0],o.inputs[0])
        S.view_layers[0].material_override=m; n=S.cycles.samples; S.cycles.samples=8; S.cycles.use_denoising=False; bg=S.world.node_tree.nodes['World Output'].inputs[0].links[0]; fr=bg.from_socket; S.world.node_tree.links.remove(bg); go('depth',W); S.world.node_tree.links.new(fr,S.world.node_tree.nodes['World Output'].inputs[0]); S.view_layers[0].material_override=None; S.cycles.samples=n; S.cycles.use_denoising=True
    if 'full' in only: go('full',W)
    if 'small' in only: go('small',int(arg('smallw',round(W*.625))),only=P['obs'])
    if 'light' in only: P['sweep'](); S.cycles.samples=max(16,S.cycles.samples*2//3); go('light',W)
    json.dump({k:v for k,v in P.items() if k in('fog','aura','exposure')},open(RAW/f'{name}.json','w'))
if '--grade' not in A: import os; sys.stdout.flush(); os.execv(sys.executable,[sys.executable]+A+['--grade'])      # the paint-over starts with a clean memory
G=json.load(open(RAW/f'{name}.json')); G.update(getattr(mod,'GRADE',{})); OUT=Path(arg('out',ROOT/'assets/art/titles')); OUT.mkdir(parents=True,exist_ok=True)
from finish import finish
finish(name,IDS[name],RAW,OUT,G,mod)
print('done',round(time.time()-t0),'s')
