// Draws the pictures of the souls (Altar, Codex, Trade) from their crystal flames into assets/art/souls/<soul>-<metal>.webp.
//   THREE_DIR=<folder with three 0.170.0> node tools/soul-pictures.mjs [sailor crab ...]     (same setup as tools/speed; needs Python with Pillow)
import { open } from './speed/harness.mjs'; import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), out = process.env.OUT || root + '/assets/art/souls', only = process.argv.slice(2);
const g = await open(root, 'blender-weapon-test.html?raw=1' + (process.env.GLASS ? '&glass' : ''), { w: 200, h: 200 });
const pics = await g.p.evaluate(async only => {
  const at = f => import(location.origin + '/js/' + f), T = await import('three'), { SOUL_FLAMES, FLAME } = await at('data/soulFlames.js'), { SOULS, SOUL_RARITY } = await at('data/souls.js'), { loadFlames, makeFlame } = await at('souls/soulFlame.js');
  await loadFlames(); const r = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setClearColor(0, 0); const res = {};
  for (const id in SOUL_FLAMES) if (!only.length || only.includes(id)) for (const metal in FLAME.marks) {
    const f = makeFlame(id, SOUL_RARITY[SOULS[id].rarity].color, metal), shape = SOUL_FLAMES[id].shape, H = FLAME.height[shape] * 1.02, fr = FLAME.frame[shape], W = H * fr.size[0] / fr.size[1];
    r.setSize(Math.round(960 * W / H), 960); const s = new T.Scene(), c = new T.OrthographicCamera(-W / 2, W / 2, H / 2, -H / 2, .1, 20); c.position.z = 5; f.g.rotation.set(0, 0, 0);
    for (const m of f.mats) { m.uniforms.time.value = 2.16; m.uniforms.bright.value = 1; if (m.uniforms.body) m.uniforms.body.value = FLAME.ice.page; } s.add(f.g); r.render(s, c); res[id + '-' + metal] = r.domElement.toDataURL('image/png');
  }
  return res;
}, only);
for (const k in pics) {
  const tmp = `/tmp/soul-${process.pid}.png`; fs.writeFileSync(tmp, Buffer.from(pics[k].split(',')[1], 'base64'));
  execFileSync('python3', ['-c', `from PIL import Image
s=Image.open('${tmp}').convert('RGBA'); s=s.resize((round(s.width/4),240),Image.LANCZOS); s.save('${out}/${k}.webp',quality=88)`]); fs.unlinkSync(tmp); console.log(k, fs.statSync(`${out}/${k}.webp`).size);
}
console.log([...new Set(g.errs)]); await g.close();
