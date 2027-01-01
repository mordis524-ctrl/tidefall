// THE FIRE ISLAND, its two towns: the village homes of the whole game (js/packs/homes.js) in this land's colors, melted into one drawing for each town, smoke over their chimneys. Where they stand: HOUSES in js/data/land/fireisland/things.js.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { loadHomes } from '../../packs/homes.js'; import { KIT, HOMES, homeUp } from '../../data/villageHomes.js';
import { HOUSES } from '../../data/land/fireisland/things.js'; import { HOMEPAL } from '../../data/land/fireisland/colors.js';
import { chimneySmoke } from '../newvale/chimneySmoke.js';
export function createTowns({ root, H, clock, near }) {
  let ready = false; const ch = [[4 - 2, 269, -224]]; (async () => { const K = await loadHomes(), by = {};
    for (const h of HOUSES) { const o = K.make(h.h, { melt: true, colors: HOMEPAL[h.pal] }); let y = 1e9; for (const [u, w] of [[-2.6, -2.2], [2.6, -2.2], [-2.6, 2.4], [2.6, 2.4]]) { const c = Math.cos(h.yaw), s = Math.sin(h.yaw); y = Math.min(y, H.bed(h.x + u * c + w * s, h.z - u * s + w * c)); } o.position.set(h.x, y - .05, h.z); o.rotation.y = h.yaw; o.updateMatrixWorld(true); if (HOMES[h.h].roof === 'roof1') { const [a, b, c] = KIT.chimney; ch.push(new THREE.Vector3(a, b + homeUp(h.h), c).applyMatrix4(o.matrixWorld).toArray()); } (by[h.town] ??= []).push(o.children[0].geometry.applyMatrix4(o.matrixWorld)); }
    for (const [k, L] of Object.entries(by)) { const g = mergeGeometries(L); g.computeBoundingSphere(); const o = new THREE.Mesh(g, K.paints.day); o.name = 'fi:homes_' + k; o.castShadow = o.receiveShadow = true; o.matrixAutoUpdate = false; root.add(o); near.learn(g.attributes.position.array, g.index.array); }
    chimneySmoke({ root, clock, chimneys: ch.slice(1) }); })().catch(e => console.warn('towns:', e.message, e.stack)).finally(() => { ready = true; }); return { ready: () => ready };
}
