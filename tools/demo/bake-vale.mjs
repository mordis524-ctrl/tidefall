// DEMO: paints the far picture of the Vale once (assets/demo/vale-far.webp) and writes down where its trees stand (js/data/demo/valeTrees.js).
// For the view from the high place (js/demo/places/farVale.js). Run again when roads, water or groves of Bellwake change:  node tools/demo/bake-vale.mjs
import { open } from '../speed/harness.mjs'; import fs from 'fs';
const root = new URL('../..', import.meta.url).pathname, hero = { id: 'demo1', name: 'Robin', cls: 'warrior', zone: 'bellwake', created: 1, played: 1, titles: {} };
const g = await open(root, '?demo&zone=bellwake&travel=demo1', { w: 320, h: 180, init: `localStorage.setItem('tf_demo_v1',${JSON.stringify(JSON.stringify({ version: 1, last: 'demo1', heroes: { demo1: hero } }))});` });
await g.load(300);
const art = await g.p.evaluate(async () => {
  const B = await import('/js/bellwake/brush.js'), n = 2048, half = 160, cv = document.createElement('canvas'); cv.width = cv.height = n; const c = cv.getContext('2d'), k = n / (half * 2), s = B.span;
  c.imageSmoothingQuality = 'high';
  for (let i = -5; i < 5; i++) for (let j = -5; j < 5; j++) { const t = B.paintTile(i * s, j * s, i * 60493 + j * 177903 + 5417, true), w = t.width - 8; c.drawImage(t, 4, 4, w, w, (i * s + half) * k, (j * s + half) * k, s * k, s * k); await new Promise(r => setTimeout(r, 0)); }
  return cv.toDataURL('image/webp', .86);
});
fs.writeFileSync(root + 'assets/demo/vale-far.webp', Buffer.from(art.split(',')[1], 'base64'));
const seen = new Map();
for (let x = -112; x <= 112; x += 56) for (let z = -112; z <= 112; z += 56) {
  if (Math.hypot(x, z) > 170) continue;
  await g.p.evaluate(([x, z]) => { const I = window.I || (window.I = {}); tfVale.player.position.set(x, 0, z); }, [x, z]);
  for (let i = 0; i < 24; i++) { await g.step(3, false); await g.p.waitForTimeout(60); }
  const list = await g.p.evaluate(() => { const out = []; C.scene.traverse(o => { if (!o.isInstancedMesh || !o.userData.tree || !o.geometry.userData.petals) return; for (const m of o.userData.list) out.push([+m.elements[12].toFixed(1), +m.elements[14].toFixed(1), +Math.hypot(m.elements[0], m.elements[2]).toFixed(2)]); }); return out; });
  for (const t of list) seen.set(t[0] + ',' + t[1], t); console.log(x, z, list.length, seen.size);
}
const all = [...seen.values()].sort((a, b) => a[1] - b[1] || a[0] - b[0]);
fs.writeFileSync(root + 'js/data/demo/valeTrees.js', '// DEMO: where the trees of Bellwake Vale stand, for the far picture: x, z, size, one after the other. Written by tools/demo/bake-vale.mjs, never by hand.\nexport const VALE_TREES=[' + all.map(t => t.join(',')).join(',') + '];\n');
console.log('trees', all.length, 'errors', g.errs.length, g.errs.slice(0, 3)); await g.close();
