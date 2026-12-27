// THE NEW BELLWAKE VALE, the village in its cove: rooftops, chimney smoke and masts one sees from above and past the shut gate. A shell, nobody gets in. What and where: js/data/land/newvale/village.js.
// The cottages are the finished pieces of js/packs/village.js. All of them are melted into one shape for each paint, so the whole village costs about a dozen draws.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { loadVillage } from '../../packs/village.js';
import { COVE } from '../../data/land/newvale/shape.js';
import { HOUSES, QUAY, BOATS, JETTIES } from '../../data/land/newvale/village.js';
import { masonry, loadPiece } from './masonry.js'; import { chimneySmoke } from './chimneySmoke.js';

export function createVillage({ root, H, clock, homes = false }) {
  let left = 2; const [hx, hz] = COVE.harbor, chimneys = [], parts = new Map(), boats = [], stone = masonry();
  // homes: the cove's rooftops come from js/land/newvale/homes.js instead of the cottages (switch `villageHomes`)
  const melt = (group, shade) => group.updateMatrixWorld(true) || group.traverse(o => { if (!o.isMesh || o.userData.ol) return; const g = (o.geometry.index ? o.geometry : o.geometry.clone()).clone(), out = new THREE.BufferGeometry(); for (const n of ['position', 'normal', 'uv', 'color']) { const a = g.attributes[n]; if (!a) continue; const f = new Float32Array(a.count * a.itemSize); for (let i = 0; i < a.count; i++) for (let k = 0; k < a.itemSize; k++) f[i * a.itemSize + k] = a.getComponent(i, k); out.setAttribute(n, new THREE.BufferAttribute(f, a.itemSize)); }
    out.setIndex(g.index ? Array.from(g.index.array) : Array.from({ length: g.attributes.position.count }, (_, i) => i)); out.applyMatrix4(o.matrixWorld); const key = o.material.uuid + Object.keys(out.attributes).join(); if (!parts.has(key)) parts.set(key, { mat: o.material, list: [], shade }); parts.get(key).list.push(out); });
  loadVillage(['cottage_small', 'cottage_long', 'cottage_tall', 'props']).then(V => {
    if (!homes) for (const [name, set, x, z, size, smoke] of HOUSES) { const h = V.make(name, { set, ink: 0 }), a = Math.atan2(hx - x, hz - z) + .12 * Math.sin(x * 3 + z); let y = 99; for (const [u, w] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) y = Math.min(y, H.groundAt(x + u, z + w)); h.position.set(x, Math.max(y, H.groundAt(x, z) - .5) - .05, z); h.rotation.y = a; h.scale.setScalar(size); melt(h, true); if (smoke) { const b = new THREE.Box3().setFromObject(h); chimneys.push([x - Math.sin(a) * 1.2, b.max.y - .5, z - Math.cos(a) * 1.2]); } }
    for (const [name, x, z, deg] of QUAY) { const p = V.make(name, { ink: 0 }); p.position.set(x, H.groundAt(x, z), z); p.rotation.y = deg * Math.PI / 180; melt(p, false); }
    for (const { mat, list, shade } of parts.values()) { const g = mergeGeometries(list); if (!g) continue; g.computeBoundingSphere(); const o = new THREE.Mesh(g, mat); o.name = 'nv:village'; o.castShadow = shade; o.receiveShadow = true; o.matrixAutoUpdate = false; root.add(o); }
    chimneySmoke({ root, clock, chimneys }); }).catch(e => console.warn('village:', e.message)).finally(() => { left--; });
  loadPiece('boats').then(G => { const put = (g, x, y, z, deg) => { const o = new THREE.Mesh(g, stone); o.position.set(x, y, z); o.rotation.order = 'YXZ'; o.rotation.y = deg * Math.PI / 180; o.userData.painted = true; o.receiveShadow = o.castShadow = true; o.name = 'nv:boat'; root.add(o); return o; }; for (const [n, x, z, d] of BOATS) boats.push(put(G[n], x, 0, z, d)); for (const [x, z, d, y] of JETTIES) put(G.jetty, x, y, z, d); }).catch(e => console.warn('boats:', e.message)).finally(() => { left--; });
  return { ready: () => !left, frame() { const t = clock.value; boats.forEach((o, i) => { o.position.y = .05 + .07 * Math.sin(t * .9 + i * 2); o.rotation.x = .035 * Math.sin(t * .8 + i); o.rotation.z = .02 * Math.sin(t * .65 + i * 3); }); } };
}
