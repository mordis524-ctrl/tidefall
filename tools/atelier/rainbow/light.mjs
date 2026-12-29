// node light.mjs in.glb out.glb : drops keys that change nothing, stores numbers smaller. No picture is touched.
import { NodeIO, PropertyType } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { resample, quantize, dedup, prune } from '@gltf-transform/functions';
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS), d = await io.read(process.argv[2]);
await d.transform(resample({ tolerance: 2e-4 }), dedup({ propertyTypes: [PropertyType.ACCESSOR] }), quantize({ quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 14, quantizeWeight: 8 }), prune({ keepAttributes: false }));
// turns as 16 bit numbers
for (const a of d.getRoot().listAnimations()) for (const c of a.listChannels()) if (c.getTargetPath() === 'rotation') { const o = c.getSampler().getOutput(); if (o.getComponentType() === 5126) { const v = o.getArray(); o.setArray(Int16Array.from(v, x => Math.round(Math.max(-1, Math.min(1, x)) * 32767))).setNormalized(true); } }
await io.write(process.argv[3], d);
