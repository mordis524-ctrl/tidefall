// Draws the card pictures of the Blender weapons from their models (js/data/newLooks.js NEW_ARMS) into assets/art/items/blender/.
//   THREE_DIR=<folder with three 0.170.0> node tools/item-pictures.mjs      (same setup as tools/speed; needs Python with Pillow; add ids to draw only those)
import { open } from './speed/harness.mjs'; import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), out = root + '/assets/art/items/blender';
fs.mkdirSync(out, { recursive: true });
const g = await open(root, 'blender-weapon-test.html?raw=1', { w: 200, h: 200 });
const pics = await g.p.evaluate(async only => {
  const T = await import('three'), { loadWeaponModel } = await import(location.origin + '/js/weapons.js'), { NEW_ARMS } = await import(location.origin + '/js/data/newLooks.js');
  const r = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setSize(1280, 1280); r.toneMapping = T.NoToneMapping;
  const res = {};
  for (const id of Object.keys(NEW_ARMS).filter(k => !only || only.includes(k))) {
    const { obj } = await loadWeaponModel(id), s = new T.Scene(), w = obj.clone(true), tilt = new T.Group(), turn = new T.Group();
    turn.add(w); turn.rotation.y = .5; tilt.add(turn); tilt.rotation.z = -Math.PI / 4; s.add(tilt, new T.HemisphereLight('#fff4e4', '#8a7ab8', 1.6));
    const sun = new T.DirectionalLight('#fff0d8', 2.4); sun.position.set(-3, 4, 6); s.add(sun);
    s.updateMatrixWorld(true); const b = new T.Box3().setFromObject(tilt), c = b.getCenter(new T.Vector3()), k = Math.max(b.max.x - b.min.x, b.max.y - b.min.y) * .53;
    const cam = new T.OrthographicCamera(-k, k, k, -k, .1, 50); cam.position.set(c.x, c.y, 10); cam.lookAt(c.x, c.y, 0); r.render(s, cam);
    res[id] = r.domElement.toDataURL('image/png');
  }
  return res;
}, process.argv.length > 2 ? process.argv.slice(2) : null);
for (const [id, u] of Object.entries(pics)) {
  fs.writeFileSync('/tmp/pic.png', Buffer.from(u.split(',')[1], 'base64'));
  execFileSync('python3', ['-c', `from PIL import Image
im=Image.open('/tmp/pic.png').convert('RGBA');im=im.crop(im.getbbox());m=int(max(im.size)*1.05);s=Image.new('RGBA',(m,m));s.paste(im,((m-im.width)//2,(m-im.height)//2));s=s.resize((320,320),Image.LANCZOS)
s.quantize(192,method=Image.Quantize.FASTOCTREE).save('${out}/${id}.png')`]);
  console.log(id, fs.statSync(`${out}/${id}.png`).size);
}
console.log([...new Set(g.errs)]); await g.close();
