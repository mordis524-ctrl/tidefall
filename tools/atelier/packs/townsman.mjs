// Pack what townsman.py made: a light version for far away (the same corners, fewer triangles, so it costs no second body), smaller numbers, small pictures.
//   node tools/atelier/packs/townsman.mjs <raw folder> <folder that holds node_modules>      needs @gltf-transform/core, extensions, functions, meshoptimizer, sharp
import fs from 'fs'; import path from 'path'; import { pathToFileURL, fileURLToPath } from 'url'; import { createRequire } from 'module';
const [, , RAW, MODS] = process.argv, req = createRequire(path.join(path.resolve(MODS), 'x.js')), need = async n => import(pathToFileURL(req.resolve(n)));
const { NodeIO } = await need('@gltf-transform/core'), X = await need('@gltf-transform/extensions'), F = await need('@gltf-transform/functions'), { MeshoptEncoder, MeshoptSimplifier: S } = await need('meshoptimizer'), sharp = (await need('sharp')).default;
await MeshoptEncoder.ready; await S.ready; const io = new NodeIO().registerExtensions(X.ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
const d = await io.read(path.join(RAW, 'townsman.glb')), root = d.getRoot(), node = root.listNodes().find(n => n.getMesh()), prim = node.getMesh().listPrimitives()[0], { wear } = node.getExtras(), idx = new Uint32Array(prim.getIndices().getArray()), P = new Float32Array(prim.getAttribute('POSITION').getArray()), UV = prim.getAttribute('TEXCOORD_0').getArray();
// how many triangles are left of each piece far away. Strands of hair are many small pieces: those lose whole corners instead ('loose')
const FAR = { body: 1250, shirt: 620, shirtOpen: 120, collar: 88, vest: 560, belt: 170, beltIn: 170, trousers: 380, boots: 330, windblown: 420, crop: 240, swept: 560, beard: 260, longBeard: 260, mustache: 60, strawHat: 220, watchCap: 160, flatCap: 200, apron: 320, scarf: 200 };
const all = [idx], far = {}; let at = idx.length;
for (const [k, [a, n]] of Object.entries(wear)) {
  const part = idx.slice(a, a + n), want = FAR[k] * 3; let [r, e] = S.simplifyWithAttributes(part, P, 3, new Float32Array(UV), 2, [.35, .35], null, want, .06, ['Sparse']);
  if (r.length > want * 1.35 && !['shirt', 'shirtOpen', 'collar', 'vest'].includes(k)) { const [q, e2] = S.simplifySloppy(part, P, 3, null, want, .08); if (q.length) { r = q; e = e2; } }
  far[k] = [at, r.length]; at += r.length; all.push(r); console.log(k.padEnd(10), n / 3, '->', r.length / 3, 'off by', e.toFixed(4));
}
const I = new Uint32Array(at); let o = 0; for (const p of all) { I.set(p, o); o += p.length; } prim.getIndices().setArray(prim.getAttribute('POSITION').getCount() < 65536 ? new Uint16Array(I) : I); node.setExtras({ wear, far });
const mat = root.listMaterials()[0].setRoughnessFactor(.9).setMetallicFactor(0);
mat.setBaseColorTexture(d.createTexture('paint').setMimeType('image/webp').setImage(await sharp(path.join(RAW, 'townsman.png')).webp({ quality: 82, effort: 6 }).toBuffer())); d.createExtension(X.EXTTextureWebP).setRequired(true);
mat.setEmissiveTexture(d.createTexture('parts').setMimeType('image/png').setImage(await sharp(path.join(RAW, 'townsman_parts.png')).toColourspace('b-w').png({ compressionLevel: 9, effort: 10 }).toBuffer()));
await d.transform(F.quantize({ quantizePosition: 14, quantizeNormal: 8, quantizeTexcoord: 12, quantizeWeight: 8 })); d.createExtension(X.EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: X.EXTMeshoptCompression.EncoderMethod.QUANTIZE });          // no sorting: the lists of pieces count on the order
const out = fileURLToPath(new URL('../../../assets/models/packs/people/townsman.glb', import.meta.url)); await io.write(out, d);
const sum = (w, l) => l.reduce((n, k) => n + w[k][1] / 3, 0), who = ['body', 'shirt', 'collar', 'vest', 'belt', 'trousers', 'boots', 'windblown']; console.log('dressed', sum(wear, who), 'far away', sum(far, who), 'corners', P.length / 3, Math.round(fs.statSync(out).size / 1024) + ' KB');
