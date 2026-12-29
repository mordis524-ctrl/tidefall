// CHATGPT'S TEN SWORDS (Dec 29) made light for the game: node tools/atelier/arms/ten.mjs <folder with the originals> [id ...]
// Originals: branch `originals`, swords/ten/. Needs @gltf-transform/core, functions, extensions and sharp: MODULES=<node_modules>.
// Smaller pictures, no unused data, parts that never move become one with the sword. Writes assets/models/armory/<id>.glb.
import { createRequire } from 'module'; import path from 'path'; import fs from 'fs'; import { fileURLToPath, pathToFileURL } from 'url';
const need = createRequire((process.env.MODULES || '/home/claude/gt/node_modules') + '/'), get = async n => import(pathToFileURL(need.resolve(n)));
const { NodeIO } = await get('@gltf-transform/core'), { ALL_EXTENSIONS } = await get('@gltf-transform/extensions'), F = await get('@gltf-transform/functions'), sharp = (await get('sharp')).default;
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'), [from, ...only] = process.argv.slice(2);
// id: [file, parts that keep moving, does it glow]
const TEN = { moonAntler: ['MoonAntler', ['Moon'], 1], stolenMorning: ['StolenMorning', ['Sunrise'], 1], unpaidToll: ['UnpaidToll', []], honeyStinger: ['HoneyStinger', ['AmberShell', 'Honey'], 1], lionsTooth: ['LionsTooth', []],
  carvingKnife: ['TheCarvingKnife', []], blackPetal: ['BlackPetal', [1, 2, 3, 4, 5].map(i => 'Petal_0' + i), 1], drillhead: ['Drillhead', ['Drill'], 1], struckTwice: ['StruckTwice', ['Lightning'], 1], tessFirst: ['TessFirst', []] };
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS), jpg = async (t, size, quality) => { if (!t || t.getMimeType() === 'image/jpeg') return; t.setImage(await sharp(t.getImage()).removeAlpha().resize(size, size, { kernel: 'lanczos3' }).jpeg({ quality, chromaSubsampling: '4:4:4' }).toBuffer()).setMimeType('image/jpeg'); };
for (const [id, [file, moving, glows]] of Object.entries(TEN)) {
  if (only.length && !only.includes(id)) continue;
  const doc = await io.read(path.join(from, file + '.glb')), root = doc.getRoot(), body = root.listNodes().find(n => n.getName() === file);
  for (const a of root.listAnimations()) a.dispose();   // the game moves the parts itself (js/fx/tenSwords.js)
  for (const m of root.listMaterials()) {
    for (const e of m.listExtensions()) m.setExtension(e.extensionName, null);
    if (!glows) m.setEmissiveTexture(null).setEmissiveFactor([0, 0, 0]);
  }
  await doc.transform(F.dedup());
  for (const m of root.listMaterials()) { await jpg(m.getBaseColorTexture(), 1024, 90); await jpg(m.getNormalTexture(), 512, 92); await jpg(m.getMetallicRoughnessTexture(), 512, 88); await jpg(m.getEmissiveTexture(), 512, 95); }
  for (const mesh of root.listMeshes()) for (const p of mesh.listPrimitives()) p.setAttribute('TANGENT', null);
  for (const n of root.listNodes()) if (n.getMesh() && n !== body && !moving.includes(n.getName())) { F.transformMesh(n.getMesh(), n.getMatrix()); for (const p of n.getMesh().listPrimitives()) body.getMesh().addPrimitive(p); n.dispose(); }
  const one = F.joinPrimitives(body.getMesh().listPrimitives()); for (const p of body.getMesh().listPrimitives()) body.getMesh().removePrimitive(p); body.getMesh().addPrimitive(one);
  await doc.transform(F.weld(), F.prune({ keepLeaves: false }));
  const out = path.join(ROOT, 'assets/models/armory', id + '.glb'); await io.write(out, doc); console.log(id.padEnd(14), Math.round(fs.statSync(out).size / 1024) + ' KB', root.listNodes().map(n => n.getName()).join(' '), '| pictures', root.listTextures().length);
}
