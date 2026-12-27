// Shrink what people.py, village.py and moves.py made, into the game's folder (EXT_meshopt_compression + WebP; three.js ships the reader).
//   node tools/atelier/packs/pack.mjs people|moves|figure|village <raw folder> <folder that holds node_modules>      needs @gltf-transform/core, extensions, functions, meshoptimizer, sharp
import fs from 'fs'; import path from 'path'; import { pathToFileURL, fileURLToPath } from 'url'; import { createRequire } from 'module';
const [, , WHAT, RAW, MODS] = process.argv, req = createRequire(path.join(path.resolve(MODS), 'x.js')), need = async n => import(pathToFileURL(req.resolve(n)));
const { NodeIO } = await need('@gltf-transform/core'), X = await need('@gltf-transform/extensions'), F = await need('@gltf-transform/functions'), { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } = await need('meshoptimizer'), sharp = (await need('sharp')).default;
await MeshoptEncoder.ready; await MeshoptDecoder.ready; await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions(X.ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const OUT = fileURLToPath(new URL('../../../assets/models/packs/', import.meta.url)); fs.mkdirSync(OUT, { recursive: true });
const tris = d => d.getRoot().listMeshes().reduce((n, m) => n + m.listPrimitives().reduce((k, p) => k + p.getIndices().getCount() / 3, 0), 0);
const say = f => console.log(path.basename(f), Math.round(fs.statSync(f).size / 1024) + ' KB');

if (WHAT === 'people') for (const f of fs.readdirSync(RAW).filter(f => f.endsWith('.glb') && fs.existsSync(path.join(RAW, f.replace('.glb', '.png'))))) {
  const id = f.slice(0, -4), d = await io.read(path.join(RAW, f)), full = tris(d), root = d.getRoot();
  for (const n of root.listNodes()) { const e = n.getExtras(); if (e.tall) n.setExtras({ tall: e.tall }); }
  const mat = root.listMaterials()[0].setRoughnessFactor(.9).setMetallicFactor(0);
  mat.setBaseColorTexture(d.createTexture('paint').setMimeType('image/webp').setImage(await sharp(path.join(RAW, id + '.png')).webp({ quality: 80, effort: 6 }).toBuffer())); d.createExtension(X.EXTTextureWebP).setRequired(true);
  mat.setEmissiveTexture(d.createTexture('parts').setMimeType('image/png').setImage(await sharp(path.join(RAW, id + '_parts.png')).toColourspace('b-w').png({ compressionLevel: 9, effort: 10 }).toBuffer()));      // which part a spot is: read by js/packs/people.js, never shown
  await d.transform(F.weld(), F.simplify({ simplifier: MeshoptSimplifier, ratio: Math.min(1, 10500 / full), error: .004, lockBorder: false }), F.prune({ keepAttributes: true }), F.dedup());
  await d.transform(F.meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: 14, quantizeNormal: 8, quantizeTexcoord: 12, quantizeGeneric: 12 }));
  const o = path.join(OUT, 'people'); fs.mkdirSync(o, { recursive: true }); await io.write(path.join(o, id + '.glb'), d); console.log(full, '->', tris(d), 'triangles'); say(path.join(o, id + '.glb'));
}

// Moves without a body: only turns of the bones, and where the hips are. One file for everybody.
if (WHAT === 'moves') for (const [name, clips] of Object.entries(JSON.parse(fs.readFileSync(path.join(RAW, 'moves.json'))))) {
  const d = await io.read(path.join(RAW, clips[0].file)), root = d.getRoot(), keep = new Map();
  for (const c of clips) keep.set(c.clip, c);
  for (const m of root.listMeshes()) m.dispose(); for (const s of root.listSkins()) s.dispose(); for (const m of root.listMaterials()) m.dispose(); for (const t of root.listTextures()) t.dispose();
  for (const a of root.listAnimations()) { const c = keep.get(a.getName()); if (!c || c.file !== clips[0].file) { for (const x of a.listChannels()) x.dispose(); for (const x of a.listSamplers()) x.dispose(); a.dispose(); } else a.setName(c.as); }
  for (const c of clips) if (c.file !== clips[0].file) { const e = await io.read(path.join(RAW, c.file)), src = e.getRoot().listAnimations().find(a => a.getName() === c.clip), a = d.createAnimation(c.as), B = root.listBuffers()[0], by = new Map(root.listNodes().map(n => [n.getName(), n]));
    for (const ch of src.listChannels()) { const s = ch.getSampler(), n = by.get(ch.getTargetNode().getName()); if (!n) continue; const cp = x => d.createAccessor().setType(x.getType()).setArray(x.getArray().slice()).setBuffer(B), sm = d.createAnimationSampler().setInput(cp(s.getInput())).setOutput(cp(s.getOutput())).setInterpolation(s.getInterpolation()); a.addSampler(sm).addChannel(d.createAnimationChannel().setSampler(sm).setTargetNode(n).setTargetPath(ch.getTargetPath())); } }
  for (const a of root.listAnimations()) for (const c of a.listChannels()) { const n = c.getTargetNode().getName(), p = c.getTargetPath(); if (p === 'scale' || (p === 'translation' && n !== 'pelvis' && n !== 'root') || /leaf/.test(n)) { const s = c.getSampler(); c.dispose(); s.dispose(); } }
  // the pack's people stand and walk with fists: they get the open hands of the one who talks
  const talk = clips.find(c => c.hands), from = talk && root.listAnimations().find(a => a.getName() === talk.as), open = new Map(); if (from) for (const c of from.listChannels()) if (/^(thumb|index|middle|ring|pinky)/.test(c.getTargetNode().getName())) open.set(c.getTargetNode().getName(), c.getSampler().getOutput().getElement(0, []));
  if (from) for (const a of root.listAnimations()) if (/^(stand|walk|stroll)$/.test(a.getName())) for (const c of a.listChannels()) { const q = open.get(c.getTargetNode().getName()); if (!q) continue; const s = c.getSampler(), o = s.getOutput().clone(), t = s.getInput(); for (let i = 0; i < o.getCount(); i++) o.setElement(i, q); s.setOutput(o); }
  await d.transform(F.resample({ tolerance: 1e-3 }), F.prune({ keepLeaves: true }), F.dedup(), F.quantize({ quantizeNormal: 12 }));
  d.createExtension(X.EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: 'filter' }); await F.reorder({ encoder: MeshoptEncoder })(d);
  await io.write(path.join(OUT, name + '.glb'), d); say(path.join(OUT, name + '.glb'));
}
// The plain figure that shows the sword moves (the pack's mannequin, without its moves).
if (WHAT === 'figure') { const d = await io.read(path.join(RAW, 'u2.glb')); for (const a of d.getRoot().listAnimations()) { for (const x of [...a.listChannels(), ...a.listSamplers()]) x.dispose(); a.dispose(); } for (const t of d.getRoot().listTextures()) t.dispose();
  await d.transform(F.prune({ keepLeaves: true }), F.weld(), F.simplify({ simplifier: MeshoptSimplifier, ratio: .5, error: .003 }), F.meshopt({ encoder: MeshoptEncoder, level: 'medium' })); await io.write(path.join(OUT, 'test_figure.glb'), d); say(path.join(OUT, 'test_figure.glb')); }

// Houses and props: no pictures in the files, the paint lies beside them and is shared.
if (WHAT === 'village') { const o = path.join(OUT, 'village'); fs.mkdirSync(o, { recursive: true });
  for (const f of fs.readdirSync(RAW).filter(f => f.endsWith('.png'))) { const to = path.join(o, f.replace('.png', '.webp')); await sharp(path.join(RAW, f)).webp({ quality: 74, effort: 6 }).toFile(to); say(to); }
  for (const f of fs.readdirSync(RAW).filter(f => f.endsWith('.glb'))) { const d = await io.read(path.join(RAW, f));
    await d.transform(F.weld(), F.dedup({ propertyTypes: ['Accessor'] }), F.prune({ keepAttributes: true, propertyTypes: ['Accessor', 'BufferView'] }), F.meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: 14, quantizeNormal: 8, quantizeTexcoord: 12, quantizeColor: 8 }));
    await io.write(path.join(o, f), d); say(path.join(o, f)); } }
export { };

// A sculpted house made by house.py: <raw folder>/<name>.glb and its color picture <name>.png. Shapes stay exactly as they are, only the numbers get smaller.
//   node tools/atelier/packs/pack.mjs house:<name> <raw folder> <folder that holds node_modules>
if (WHAT.startsWith('house:')) { const id = WHAT.slice(6), d = await io.read(path.join(RAW, id + '.glb')), root = d.getRoot(), full = tris(d), o = path.join(OUT, 'village');
  for (const n of root.listNodes()) { const m = n.getMesh(); if (m) { n.setMesh(null); n.addChild(d.createNode(n.getName() + '_shape').setMesh(m)); } }      // the smaller numbers move a shape's own node: the hinge of a door has to stay where it is
  for (const m of root.listMaterials()) m.setName('atlas').setBaseColorFactor([1, 1, 1, 1]); await d.transform(F.weld(), F.dedup(), F.prune({ keepLeaves: true, keepAttributes: true }), F.meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 12 }));
  await io.write(path.join(o, id + '.glb'), d); await sharp(path.join(RAW, id + '.png')).webp({ quality: 90, effort: 6 }).toFile(path.join(o, id + '.webp')); console.log(full, '->', tris(d), 'triangles'); say(path.join(o, id + '.glb')); say(path.join(o, id + '.webp')); }
// The village homes kit made by homes.py: every piece in one file, one picture beside it.      node tools/atelier/packs/pack.mjs homes <raw folder> <folder that holds node_modules>
if (WHAT === 'homes') { const d = await io.read(path.join(RAW, 'homes.glb')), full = tris(d), o = path.join(OUT, 'village');
  await d.transform(F.weld(), F.dedup(), F.prune({ keepLeaves: true, keepAttributes: true }), F.meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 12 }));
  await io.write(path.join(o, 'homes.glb'), d); await sharp(path.join(RAW, 'homes.png')).webp({ quality: 86, effort: 6 }).toFile(path.join(o, 'homes.webp')); console.log(full, '->', tris(d), 'triangles'); say(path.join(o, 'homes.glb')); say(path.join(o, 'homes.webp')); }
// The hero's own boat made by boat.py: every piece in one file, one picture beside it.      node tools/atelier/packs/pack.mjs boat <raw folder> <folder that holds node_modules>
if (WHAT === 'boat') { const d = await io.read(path.join(RAW, 'player_boat.glb')), full = tris(d), o = path.join(OUT, 'boat'); fs.mkdirSync(o, { recursive: true });
  await d.transform(F.weld(), F.dedup(), F.prune({ keepLeaves: true, keepAttributes: true }), F.meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 12 }));
  await io.write(path.join(o, 'player_boat.glb'), d); await sharp(path.join(RAW, 'player_boat.png')).webp({ quality: 86, effort: 6 }).toFile(path.join(o, 'player_boat.webp')); console.log(full, '->', tris(d), 'triangles'); say(path.join(o, 'player_boat.glb')); say(path.join(o, 'player_boat.webp')); }
