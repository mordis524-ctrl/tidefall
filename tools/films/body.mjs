// THE FILM BODY, step 1: takes Nolan out of the running game exactly as he stands there (broader body, height, head, face) and writes him down for Blender, together with the fishing rod.
//   THREE_DIR=<node_modules/three> node tools/films/body.mjs <folder>      then: python3 tools/films/film_body.py <folder>
import { open } from '../speed/harness.mjs'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), out = path.resolve(process.argv[2] || '/tmp/film'); fs.mkdirSync(out, { recursive: true });
const g = await open(REPO, '?play&zone=homeIsland&lvl=1&evershore&new=threeDays&day=fish', { w: 320, h: 180 }), p = g.p; await g.load(600); await g.step(5, false);
const got = await p.evaluate(async () => {
  const T = await import('three'), { MODELS } = await import('/js/models.js'), { loadNorth } = await import('/js/land/northland/pieces.js'), H = tfOpen.game.heroModel, body = H.body, b64 = a => { const u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
  const flat = a => { const o = new Float32Array(a.count * a.itemSize); for (let i = 0; i < a.count; i++) for (let k = 0; k < a.itemSize; k++) o[i * a.itemSize + k] = a.getComponent(i, k); return b64(o); };
  let sk = null; body.traverse(o => { if (o.isSkinnedMesh && !o.userData.ol) sk = o; }); const G = sk.geometry, S = MODELS[H.modelKey].scene, names = sk.skeleton.bones.map(b => b.name), rest = {};
  S.updateWorldMatrix(true, true); for (const n of names) { const b = S.getObjectByName(n); rest[n] = { up: b.parent.isBone ? b.parent.name : null, p: b.position.toArray(), q: b.quaternion.toArray(), s: b.scale.toArray() }; }
  const above = []; for (let o = body.getObjectByName('mixamorigHips').parent; o && o !== tfLand.player; o = o.parent) above.push([o.name, o.position.toArray(), o.quaternion.toArray(), o.scale.toArray()]);
  const P = await loadNorth(), r = P.shape('FishingRod');
  return { key: H.modelKey, names, rest, above, index: b64(new Uint32Array(G.index.array)), pos: flat(G.attributes.position), nor: flat(G.attributes.normal), uv: flat(G.attributes.uv), si: flat(G.attributes.skinIndex), sw: flat(G.attributes.skinWeight), inv: sk.skeleton.boneInverses.map(m => m.toArray()),
    rod: { pos: flat(r.attributes.position), nor: flat(r.attributes.normal), index: r.index ? b64(new Uint32Array(r.index.array)) : null, attrs: Object.keys(r.attributes) } };
});
fs.writeFileSync(path.join(out, 'body.json'), JSON.stringify(got)); console.log(got.key, got.names.length, JSON.stringify(got.above), got.rod.attrs); await g.close();
