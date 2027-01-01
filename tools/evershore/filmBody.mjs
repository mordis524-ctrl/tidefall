// NOLAN'S BODY FOR BLENDER, exactly as the game wears it (broader, 1.83 m), and ChatGPT's pole: what tools/blender-heroes/film/fishing.py needs.
//   THREE_DIR=<node_modules/three> node tools/evershore/filmBody.mjs <out.json>      also writes <out>.webp, his skin
import { open } from '../speed/harness.mjs'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), out = path.resolve(process.argv[2] || 'nolan.json');
const G = await open(REPO, '?play&zone=homeIsland&lvl=1&evershore&new=threeDays&day=fish', { w: 320, h: 180 }), p = G.p; await G.load(900); await G.step(30);
const r = await p.evaluate(async () => {
  let m = null; const b = tfOpen.game.heroModel.body; b.traverse(o => { if (o.isSkinnedMesh && (!m || o.geometry.attributes.position.count > m.geometry.attributes.position.count)) m = o; }); const sk = m.skeleton, a = m.geometry.attributes, root = sk.bones[0].parent.parent;
  const g = (await (await import(new URL('js/land/northland/pieces.js', location.href).href)).loadNorth()).shape('FishingRod');
  return { scale: root.scale.x, bones: sk.bones.map(o => ({ name: o.name, parent: o.parent?.name })), bind: sk.boneInverses.map(q => q.clone().invert().toArray()), P: [...a.position.array], I: [...m.geometry.index.array], J: [...a.skinIndex.array], W: Array.from({ length: a.position.count }, (_, i) => [0, 1, 2, 3].map(k => a.skinWeight.getComponent(i, k))), UV: [...a.uv.array], rod: { P: [...g.attributes.position.array], I: [...g.index.array] } };
});
// the middle line of the pole: [height, ahead], the same five places it was sculpted with
r.shaft = [[.311, -.323], [.946, -.226], [1.537, -.03], [2.039, .203], [2.371, .461]];
const B = fs.readFileSync(path.join(REPO, 'assets/models/hero_nolan.glb')), n = B.readUInt32LE(12), j = JSON.parse(B.subarray(20, 20 + n)), v = j.bufferViews[j.images[0].bufferView], at = 28 + n + (v.byteOffset || 0); r.texture = out.replace(/\.json$/, '.webp'); fs.writeFileSync(r.texture, B.subarray(at, at + v.byteLength));
fs.writeFileSync(out, JSON.stringify(r)); console.log(out, r.bones.length, 'bones', r.P.length / 3, 'points, scale', r.scale); await G.close(); process.exit();
