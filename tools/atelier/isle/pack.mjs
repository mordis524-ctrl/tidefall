// Squeeze the start island's graded pieces into GLB (EXT_meshopt_compression; three.js ships the reader).
//   npm i meshoptimizer (anywhere), then: node tools/atelier/isle/pack.mjs <raw folder> <folder that holds node_modules>
import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { fileURLToPath, pathToFileURL } from 'url';
const [, , RAW, MODS] = process.argv, { MeshoptEncoder: E, MeshoptSimplifier: Z } = await import(pathToFileURL(path.join(MODS, 'node_modules/meshoptimizer/index.js')));
await E.ready; fs.mkdirSync(fileURLToPath(new URL('../../../assets/models/blender/isle/', import.meta.url)), { recursive: true }); await Z.ready; Z.useExperimentalFeatures = true; const OUT = fileURLToPath(new URL('../../../assets/models/blender/isle/', import.meta.url));
for (const f of fs.readdirSync(RAW).filter(f => f.endsWith('.meta.json'))) {
  const m = JSON.parse(fs.readFileSync(path.join(RAW, f))), rd = (e, T) => { const b = fs.readFileSync(path.join(RAW, m.name + e)); return new T(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
  const pos = rd('.pos', Int16Array), col = rd('.col', Uint8Array); let idx = rd('.idx', Uint32Array); const n = pos.length / 4;
  // fewer triangles where neither shape nor paint changes (the bake itself needs the fine mesh)
  const fp = new Float32Array(n * 3), fc = new Float32Array(n * 4); for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) fp[i * 3 + k] = pos[i * 4 + k] / 32767 * m.scale; for (let k = 0; k < 4; k++) fc[i * 4 + k] = col[i * 4 + k] / 255; }
  // err = how far a point may move, as a share of the piece's size: about one pixel on a full HD screen
  const [want, err] = { rocks: [.4, .00035], light: [.6, .0014], porch: [.8, .002], ship: [.75, .0006], plots: [.7, .00022], pegs: [.85, .0003], garden: [1, .00005], isles: [.4, .0012], wendell: [.8, .0015], firepit: [.75, .0007] }[m.name], full = idx.length / 3, cw = err / .055, lock = new Uint8Array(n).map((_, i) => col[i * 4 + 3] > 0 ? 1 : 0);
  idx = Z.simplifyWithAttributes(idx, fp, 3, fc, 4, [cw, cw, cw, cw], lock, Math.floor(full * want) * 3, err, [])[0];
  const [remap, count] = E.reorderMesh(idx, true, true), P = new Int16Array(count * 4), C = new Uint8Array(count * 4), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (let i = 0; i < n; i++) { const r = remap[i]; if (r === 0xffffffff) continue; for (let k = 0; k < 4; k++) { P[r * 4 + k] = pos[i * 4 + k]; C[r * 4 + k] = col[i * 4 + k]; if (k < 3) { lo[k] = Math.min(lo[k], pos[i * 4 + k]); hi[k] = Math.max(hi[k], pos[i * 4 + k]); } } }
  const u8 = a => new Uint8Array(a.buffer, a.byteOffset, a.byteLength), parts = [[E.encodeVertexBufferLevel(u8(P), count, 8, 3, 0), count, 8, 'ATTRIBUTES'], [E.encodeVertexBufferLevel(C, count, 4, 3, 0), count, 4, 'ATTRIBUTES'], [E.encodeIndexBuffer(u8(idx), idx.length, 4), idx.length, 4, 'TRIANGLES']];
  let off = 0, raw = 0; const views = [], blobs = [];
  for (const [b, c, stride, mode] of parts) { const len = c * stride; views.push({ buffer: 1, byteOffset: raw, byteLength: len, ...(mode === 'ATTRIBUTES' ? { byteStride: stride, target: 34962 } : { target: 34963 }), extensions: { EXT_meshopt_compression: { buffer: 0, byteOffset: off, byteLength: b.length, byteStride: stride, count: c, mode } } }); raw += len; const pad = (4 - b.length % 4) % 4; blobs.push(Buffer.from(b), Buffer.alloc(pad)); off += b.length + pad; }
  const g = { asset: { version: '2.0', generator: 'tools/atelier/isle' }, extensionsUsed: ['EXT_meshopt_compression', 'KHR_mesh_quantization', 'KHR_materials_unlit'], extensionsRequired: ['EXT_meshopt_compression', 'KHR_mesh_quantization'],
    buffers: [{ byteLength: off }, { byteLength: raw, extensions: { EXT_meshopt_compression: { fallback: true } } }], bufferViews: views,
    accessors: [{ bufferView: 0, componentType: 5122, normalized: true, count, type: 'VEC3', min: lo, max: hi }, { bufferView: 1, componentType: 5121, normalized: true, count, type: 'VEC4' }, { bufferView: 2, componentType: 5125, count: idx.length, type: 'SCALAR' }],
    materials: [{ name: 'baked paint', doubleSided: true, pbrMetallicRoughness: { metallicFactor: 0 }, extensions: { KHR_materials_unlit: {} } }],
    meshes: [{ name: m.name, primitives: [{ attributes: { POSITION: 0, COLOR_0: 1 }, indices: 2, material: 0 }] }], nodes: [{ name: m.name, mesh: 0, translation: m.center, scale: [m.scale, m.scale, m.scale] }], scenes: [{ nodes: [0] }], scene: 0 };
  let j = Buffer.from(JSON.stringify(g)); j = Buffer.concat([j, Buffer.alloc((4 - j.length % 4) % 4, 32)]); const bin = Buffer.concat(blobs), h = Buffer.alloc(20), h2 = Buffer.alloc(8);
  h.write('glTF', 0); h.writeUInt32LE(2, 4); h.writeUInt32LE(28 + j.length + bin.length, 8); h.writeUInt32LE(j.length, 12); h.write('JSON', 16); h2.writeUInt32LE(bin.length, 0); h2.write('BIN\0', 4);
  fs.writeFileSync(OUT + m.name + '.glb', Buffer.concat([h, j, h2, bin])); console.log(m.name, count, 'verts', idx.length / 3, 'tris of', full, ((28 + j.length + bin.length) / 1024).toFixed(0), 'KB');
}
