import { createRequire } from 'module'; const r = createRequire(process.cwd() + '/'); 
const { NodeIO } = await import(r.resolve('@gltf-transform/core')), { ALL_EXTENSIONS } = await import(r.resolve('@gltf-transform/extensions')), { textureCompress, quantize, dedup, prune, resample, weld } = await import(r.resolve('@gltf-transform/functions'));
const sharp = r('sharp'), io = new NodeIO().registerExtensions(ALL_EXTENSIONS), doc = await io.read(process.argv[2]);
await doc.transform(dedup(), weld(), resample({ tolerance: 2e-4 }), textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [2048, 2048], quality: 84, slots: /baseColor/ }), textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [1024, 1024], quality: 84, slots: /emissive/ }), quantize({ quantizePosition: 14, quantizeColor: 8 }), prune({ keepLeaves: true, keepSolidTextures: true }));
await io.write(process.argv[3], doc);
