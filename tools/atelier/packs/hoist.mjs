// The owner's eight small pieces for Hoist (branch `originals`, folder hoist/) into one light file and one picture. Shapes stay as they are.
//   node tools/atelier/packs/hoist.mjs <folder with the 8 .glb> <folder that holds node_modules>      needs @gltf-transform/core, extensions, functions, meshoptimizer, sharp
// Which square of the picture belongs to whom, and the changed colors: js/data/land/hoist/pieces.js
import fs from 'fs'; import path from 'path'; import { pathToFileURL, fileURLToPath } from 'url'; import { createRequire } from 'module';
import { SHEET, RECOLOR } from '../../../js/data/land/hoist/pieces.js';
const [, , RAW, MODS] = process.argv, req = createRequire(path.join(path.resolve(MODS), 'x.js')), need = async n => import(pathToFileURL(req.resolve(n)));
const { NodeIO, Document } = await need('@gltf-transform/core'), X = await need('@gltf-transform/extensions'), F = await need('@gltf-transform/functions'), { MeshoptEncoder } = await need('meshoptimizer'), sharp = (await need('sharp')).default;
await MeshoptEncoder.ready; const io = new NodeIO().registerExtensions(X.ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
const OUT = fileURLToPath(new URL('../../../assets/models/packs/village/', import.meta.url)), S = SHEET.square, d = new Document(), buf = d.createBuffer(), scene = d.createScene(), mat = d.createMaterial('hoist'), parts = []; let tris = 0;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
for (const [name, [cx, cy, k]] of Object.entries(SHEET.at)) {
  const src = await io.read(path.join(RAW, name + '.glb')), img = src.getRoot().listMaterials()[0].getBaseColorTexture().getImage(), { data, info } = await sharp(img).removeAlpha().raw().toBuffer({ resolveWithObject: true }), { width: W, height: H } = info, R = RECOLOR[name];
  // another color for one field of his paint card: the brush strokes stay, only the middle color moves
  if (R) for (const [c, r, to] of R.to) { const x0 = Math.round(c * W / R.grid[0]), x1 = Math.round((c + 1) * W / R.grid[0]), y0 = Math.round(r * H / R.grid[1]), y1 = Math.round((r + 1) * H / R.grid[1]), T = hex(to), px = [0, 1, 2].map(() => []); for (let y = y0; y < y1; y += 3) for (let x = x0; x < x1; x += 3) for (let i = 0; i < 3; i++) px[i].push(data[(y * W + x) * 3 + i]);
    const mid = px.map(l => l.sort((a, b) => a - b)[l.length >> 1]), was = '#' + mid.map(v => v.toString(16).padStart(2, '0')).join(''); console.log(name, c, r, was, '->', to);
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const o = (y * W + x) * 3, off = Math.hypot(...mid.map((m, i) => data[o + i] - m)), w = Math.max(0, Math.min(1, (110 - off) / 50)); for (let i = 0; i < 3; i++) data[o + i] = Math.max(0, Math.min(255, data[o + i] + (T[i] - mid[i]) * w)); } }
  parts.push({ input: await sharp(data, { raw: { width: W, height: H, channels: 3 } }).resize(S * k, S * k, { kernel: 'lanczos3' }).png().toBuffer(), left: cx * S, top: cy * S });
  for (const n of src.getRoot().listNodes()) { const m = n.getMesh(); if (!m) continue; const M = n.getWorldMatrix(); if (M.some((v, i) => Math.abs(v - (i % 5 ? 0 : 1)) > 1e-5)) throw Error(name + ': ' + n.getName() + ' is moved, not at its place'); const mesh = d.createMesh(n.getName());
    for (const p of m.listPrimitives()) { const uv = p.getAttribute('TEXCOORD_0').getArray(), to = new Float32Array(uv.length); for (let i = 0; i < uv.length; i += 2) { if (uv[i] < -.001 || uv[i] > 1.001 || uv[i + 1] < -.001 || uv[i + 1] > 1.001) throw Error(name + ': paint outside its card'); to[i] = (cx + uv[i] * k) / SHEET.cols; to[i + 1] = (cy + uv[i + 1] * k) / SHEET.rows; }
      const acc = (type, a) => d.createAccessor().setType(type).setArray(a).setBuffer(buf), idx = p.getIndices().getArray(); tris += idx.length / 3;
      mesh.addPrimitive(d.createPrimitive().setMaterial(mat).setIndices(acc('SCALAR', new Uint32Array(idx))).setAttribute('POSITION', acc('VEC3', p.getAttribute('POSITION').getArray().slice())).setAttribute('NORMAL', acc('VEC3', p.getAttribute('NORMAL').getArray().slice())).setAttribute('TEXCOORD_0', acc('VEC2', to))); }
    scene.addChild(d.createNode(n.getName()).addChild(d.createNode(n.getName() + '_shape').setMesh(mesh))); }
}
await d.transform(F.weld(), F.dedup(), F.prune({ keepLeaves: true, keepAttributes: true }), F.meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 14 }));
await io.write(OUT + 'hoist.glb', d); await sharp({ create: { width: S * SHEET.cols, height: S * SHEET.rows, channels: 3, background: '#7a4e38' } }).composite(parts).webp({ quality: 88, effort: 6 }).toFile(OUT + 'hoist.webp');
console.log(tris, 'triangles', ...['hoist.glb', 'hoist.webp'].map(f => f + ' ' + Math.round(fs.statSync(OUT + f).size / 1024) + ' KB'));
