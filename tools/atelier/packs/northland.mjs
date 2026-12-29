// The pieces of the home island (branch `originals`, folder startisland/) into one light file and one picture. Shapes stay as they are, no triangle is taken away.
//   node tools/atelier/packs/northland.mjs <folder startisland> <folder that holds node_modules>      needs @gltf-transform/core, extensions, functions, meshoptimizer, sharp
// All of them wear the same card of 4 x 4 colors, so the game loads it once. In the file every part has a name of its own: `Raft_Half`, or `Lighthouse:Tower` for a part that can move, hide or be asked for alone.
// KIT = files with several pieces side by side, each one for itself (their picture is the same card with only the four stone colors on it).
// STAY = files that are not for walking around in and stay on `originals`.
import fs from 'fs'; import path from 'path'; import { pathToFileURL, fileURLToPath } from 'url'; import { createRequire } from 'module';
const [, , RAW, MODS] = process.argv, req = createRequire(path.join(path.resolve(MODS), 'x.js')), need = async n => import(pathToFileURL(req.resolve(n)));
const { NodeIO, Document } = await need('@gltf-transform/core'), X = await need('@gltf-transform/extensions'), F = await need('@gltf-transform/functions'), { MeshoptEncoder } = await need('meshoptimizer'), sharp = (await need('sharp')).default;
const STAY = ['Giant', 'Giant_Far'], APART = ['Lighthouse', 'DoorSign', 'CrabWood', 'SandHole'], KIT = ['OldWall', 'OldStep'], SPIN = /Blades|Spinner_Head|Rotor|Vane/i;
await MeshoptEncoder.ready; const io = new NodeIO().registerExtensions(X.ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
const OUT = fileURLToPath(new URL('../../../assets/models/blender/northland/', import.meta.url)); fs.mkdirSync(OUT, { recursive: true });
const files = [path.join(RAW, 'Lighthouse.glb'), ...fs.readdirSync(path.join(RAW, 'northland')).filter(f => f.endsWith('.glb')).sort().map(f => path.join(RAW, 'northland', f))].filter(f => !STAY.includes(path.basename(f, '.glb')));
const d = new Document(), buf = d.createBuffer(), scene = d.createScene(), mat = d.createMaterial('northland'), list = []; let tris = 0;
const bake = (name, nodes, off = [0, 0, 0]) => {          // many meshes -> one shape in plain meters, moved by -off
  const P = [], N = [], U = [], I = []; for (const n of nodes) { const M = n.getWorldMatrix(); for (const p of n.getMesh().listPrimitives()) { const a = p.getAttribute('POSITION').getArray(), b = p.getAttribute('NORMAL').getArray(), u = p.getAttribute('TEXCOORD_0').getArray(), i = p.getIndices().getArray(), from = P.length / 3;
    for (let k = 0; k < a.length; k += 3) { const [x, y, z] = [a[k], a[k + 1], a[k + 2]], [q, r, s] = [b[k], b[k + 1], b[k + 2]]; for (let e = 0; e < 3; e++) P.push(M[e] * x + M[4 + e] * y + M[8 + e] * z + M[12 + e] - off[e]); const v = [0, 1, 2].map(e => M[e] * q + M[4 + e] * r + M[8 + e] * s), l = Math.hypot(...v) || 1; N.push(...v.map(w => w / l)); } U.push(...u); for (const k of i) I.push(k + from); } }
  const acc = (t, a) => d.createAccessor().setType(t).setArray(a).setBuffer(buf), m = d.createMesh(name).addPrimitive(d.createPrimitive().setMaterial(mat).setIndices(acc('SCALAR', new Uint32Array(I))).setAttribute('POSITION', acc('VEC3', new Float32Array(P))).setAttribute('NORMAL', acc('VEC3', new Float32Array(N))).setAttribute('TEXCOORD_0', acc('VEC2', new Float32Array(U))));
  scene.addChild(d.createNode(name).addChild(d.createNode(name + '_shape').setMesh(m))); tris += I.length / 3; const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let k = 0; k < P.length; k++) { lo[k % 3] = Math.min(lo[k % 3], P[k]); hi[k % 3] = Math.max(hi[k % 3], P[k]); } list.push([name, I.length / 3, hi.map((h, i) => (h - lo[i]).toFixed(1)).join(' x '), lo.map(v => v.toFixed(2)).join(' ')]);
};
const all = n => [...(n.getMesh() ? [n] : []), ...n.listChildren().flatMap(all)];
for (const f of files) { const file = path.basename(f, '.glb'), src = await io.read(f), roots = src.getRoot().listScenes()[0].listChildren(), groups = roots.filter(r => r.listChildren().length);
  if (APART.includes(file)) { for (const r of roots) bake(file + ':' + r.getName(), all(r)); continue; }
  if (!groups.length && roots.length > 1 && !KIT.includes(file) || roots.length === 1) { bake(file, roots.flatMap(all)); continue; }          // one thing made of many parts
  for (const g of roots) { const name = g.getName().replace(/_Group$/, ''), M = g.getWorldMatrix(), off = [M[12], 0, M[14]], parts = all(g), turn = parts.filter(n => SPIN.test(n.getName())); bake(name, parts.filter(n => !turn.includes(n)), off); if (turn.length) bake(name + ':Turn', turn, off); } }
await d.transform(F.weld(), F.dedup(), F.prune({ keepLeaves: true, keepAttributes: true }), F.meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 14 }));
await io.write(OUT + 'northland.glb', d); await sharp(path.join(RAW, 'northland', 'NorthLand.png')).resize(1024, 1024).webp({ quality: 88, effort: 6 }).toFile(OUT + 'northland.webp');
for (const l of list) console.log(l.join('  |  ')); console.log(tris, 'triangles', ...['northland.glb', 'northland.webp'].map(f => f + ' ' + Math.round(fs.statSync(OUT + f).size / 1024) + ' KB'));
