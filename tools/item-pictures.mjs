// Draws the card pictures of the Blender weapons from their models (js/data/newLooks.js NEW_ARMS) into assets/art/items/blender/.
//   THREE_DIR=<folder with three 0.170.0> node tools/item-pictures.mjs      (same setup as tools/speed; needs Python with Pillow; add ids to draw only those)
//   OUT=/tmp/try node tools/item-pictures.mjs kris      draws into another folder, to look before replacing
// The light is the one of the 3D cards (js/items3d/); angle, outline, glow and size: ITEM_PICTURE in js/data/itemShow.js.
import { open } from './speed/harness.mjs'; import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), out = process.env.OUT || root + '/assets/art/items/blender', only = process.argv.length > 2 ? process.argv.slice(2) : null;
fs.mkdirSync(out, { recursive: true });
const g = await open(root, 'blender-weapon-test.html?raw=1' + (only ? '&new=' + only.join(',') : ''), { w: 200, h: 200 });
const { ids, P } = await g.p.evaluate(async only => {
  const at = f => import(location.origin + '/js/' + f), T = await import('three'), { NEW_ARMS } = await at('data/newLooks.js'), { ITEM_PICTURE: P } = await at('data/itemShow.js');
  const { weaponModel } = await at('items3d/itemModels.js'), { lightScene } = await at('items3d/itemStage.js');
  const N = 1280, r = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setSize(N, N); r.toneMapping = T.NoToneMapping;
  const page = () => { const c = document.createElement('canvas'); c.width = c.height = N; return [c, c.getContext('2d')]; };
  const snap = () => { const [c, x] = page(); x.drawImage(r.domElement, 0, 0); return c; };
  const flat = (c, color) => { const [o, x] = page(); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = color; x.fillRect(0, 0, N, N); return o; };
  window.__draw1 = async id => {
    const m = await weaponModel(id, { rim: P.rim, rimPower: P.rimPower }), s = new T.Scene(), turn = new T.Group(), lean = new T.Group(), all = new T.Group(); lightScene(s);
    turn.add(m.root); turn.rotation.y = P.yaw; lean.add(turn); lean.rotation.x = P.pitch[NEW_ARMS[id].type] ?? P.pitch.other; all.add(lean); all.rotation.z = -Math.PI / 4; s.add(all); s.updateMatrixWorld(true);
    const soft = [], glow = [], rest = []; s.traverse(o => { if (o.isMesh) (o.userData.soft ? soft : o.children.some(c => c.children.some(k => k.userData.soft)) ? glow : rest).push(o); });
    // fill the picture: move the view until every corner of the model just fits
    const cam = new T.PerspectiveCamera(P.fov, 1, .1, 50); cam.position.z = .5 / Math.tan(P.fov * Math.PI / 360) + .35; cam.updateMatrixWorld();
    let a = [9, 9], b = [-9, -9]; const v = new T.Vector3();
    for (const o of [...rest, ...glow]) { const q = o.geometry.attributes.position; for (let i = 0; i < q.count; i++) { v.fromBufferAttribute(q, i).applyMatrix4(o.matrixWorld).project(cam); a = [Math.min(a[0], v.x), Math.min(a[1], v.y)]; b = [Math.max(b[0], v.x), Math.max(b[1], v.y)]; } }
    const span = Math.max(b[0] - a[0], b[1] - a[1]) / 2 / .93; cam.setViewOffset(N, N, N / 2 * (1 + (a[0] + b[0]) / 2 - span), N / 2 * (1 - (a[1] + b[1]) / 2 - span), N * span, N * span);
    for (const o of soft) o.visible = false; r.setClearColor(0, 0); r.render(s, cam); const item = snap();
    // the glowing parts alone, everything else only hides what is behind it
    const mask = new T.MeshBasicMaterial({ colorWrite: false }), was = rest.map(o => o.material); rest.forEach(o => { o.material = mask; }); r.render(s, cam); const lit = snap(); rest.forEach((o, i) => { o.material = was[i]; });
    const [c, x] = page(), grown = w => { const [k, y] = page(); for (let i = 0; i < 48; i++) y.drawImage(item, Math.cos(i / 48 * 6.2832) * w * N, Math.sin(i / 48 * 6.2832) * w * N); return k; };
    x.save(); x.globalAlpha = P.bloom; x.filter = `blur(${P.bloomSize * N}px)`; x.drawImage(lit, 0, 0); x.drawImage(lit, 0, 0); x.restore();   // light spilling past the edge
    x.drawImage(flat(grown(P.ink + P.edge), P.edgeColor), 0, 0); x.drawImage(flat(grown(P.ink), P.inkColor), 0, 0); x.drawImage(item, 0, 0);   // thin light line, ink line, the item
    x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = P.bloom * .7; x.filter = `blur(${P.bloomSize * .8 * N}px)`; x.drawImage(lit, 0, 0); x.restore();   // and over the item itself
    m.dispose(); mask.dispose(); return c.toDataURL('image/png');
  };
  return { P, ids: Object.keys(NEW_ARMS).filter(k => !only || only.includes(k)) };
}, only);
for (const id of ids) {
  const u = await g.p.evaluate(id => window.__draw1(id), id), tmp = `/tmp/pic-${process.pid}.png`;
  fs.writeFileSync(tmp, Buffer.from(u.split(',')[1], 'base64'));
  execFileSync('python3', ['-c', `from PIL import Image
s=Image.open('${tmp}').convert('RGBA').resize((${P.size},${P.size}),Image.LANCZOS)
s.quantize(${P.colors},method=Image.Quantize.FASTOCTREE).save('${out}/${id}.png',optimize=True)`]);
  fs.unlinkSync(tmp); console.log(id, fs.statSync(`${out}/${id}.png`).size);
}
console.log([...new Set(g.errs)]); await g.close();
