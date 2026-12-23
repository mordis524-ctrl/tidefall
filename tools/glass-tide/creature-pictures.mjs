// GLASS TIDE art: cut-out pictures of the pets and the raised skeletons for the Bag's lily pads, drawn from the game's own models
// into assets/art/glassTide/creatures/.   THREE_DIR=<three 0.170.0> node tools/glass-tide/creature-pictures.mjs [ids]   (needs Python with Pillow)
import { open } from '../speed/harness.mjs'; import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..'), out = root + '/assets/art/glassTide/creatures', only = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const g = await open(root, '?play&zone=applebellGreen&cls=necromancer', { w: 320, h: 200 }); await g.load(300);
await g.p.evaluate(async () => {
  const at = f => import(location.origin + '/js/' + f), T = await import('three'), N = 768;
  const { spawnModel, needModel } = await at('models.js'), { MINIONS } = await at('data/minions.js'), { createMeshyPet } = await at('pets/meshyPets.js');
  const r = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setSize(N, N); r.outputColorSpace = T.SRGBColorSpace;
  window.__snap = async (id, yaw) => {
    const s = new T.Scene(), all = new T.Group(); s.add(all);
    s.add(new T.HemisphereLight('#eaf6ff', '#4a5a8c', 1.5)); const k = new T.DirectionalLight('#fff0d8', 2.2); k.position.set(-2, 4, 4); s.add(k); const e = new T.DirectionalLight('#9fe8ff', 1.4); e.position.set(3, 3, -3); s.add(e);
    if (MINIONS[id]) {
      let b = null; for (let i = 0; i < 100 && !(b = spawnModel(MINIONS[id].model, MINIONS[id].look)); i++) { needModel(MINIONS[id].model); await new Promise(f => setTimeout(f, 200)); }
      b.mixer.stopAllAction(); b.acts.idle.reset().play(); b.mixer.update(.4); all.add(b.body);
    } else { const p = await createMeshyPet(id); for (let i = 0; i < 12; i++) p.update(.05, false, { still: true }); all.add(p.root); }
    all.rotation.y = yaw; s.updateMatrixWorld(true);
    const box = new T.Box3(), v = new T.Vector3(); s.traverse(o => { if (!o.isMesh || !o.visible) return; const q = o.geometry.attributes.position; for (let i = 0; i < q.count; i += 3) { v.fromBufferAttribute(q, i); if (o.isSkinnedMesh) o.applyBoneTransform(i, v); box.expandByPoint(v.applyMatrix4(o.matrixWorld)); } });
    const c = box.getCenter(new T.Vector3()), z = box.getSize(new T.Vector3()), span = Math.max(z.x, z.y) * 1.12, cam = new T.PerspectiveCamera(22, 1, .1, 100), d = span / 2 / Math.tan(11 * Math.PI / 180) + z.z / 2;
    cam.position.set(c.x, c.y + d * .16, c.z + d); cam.lookAt(c); r.setClearColor(0, 0); r.render(s, cam); return r.domElement.toDataURL('image/png');
  };
});
const all = { pip: -.6, kip: .5, scoop: .35, folio: .3, raven: .35, skeletonWarrior: .45, armySkeleton: -.45 };
for (const id of only.length ? only : Object.keys(all)) {
  const url = await g.p.evaluate(([i, y]) => __snap(i, y), [id, all[id]]), png = `/tmp/creature-${id}.png`; fs.writeFileSync(png, Buffer.from(url.split(',')[1], 'base64'));
  console.log(id, execFileSync('python3', ['-c', `
import sys
from PIL import Image
im=Image.open(sys.argv[1]).convert('RGBA');im=im.crop(im.getchannel('A').point(lambda v:255 if v>10 else 0).getbbox());im.thumbnail((400,400),Image.LANCZOS);im.save(sys.argv[2],quality=88,method=6);print(im.size)`, png, `${out}/${id}.webp`]).toString().trim());
}
console.log(g.errs.filter(e => !/parameter 'color'/.test(e)).slice(0, 5)); await g.close();
