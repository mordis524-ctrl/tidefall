// THE NEW BELLWAKE VALE, the village homes (switch `villageHomes`, off): a street by the gate to walk around in, and the rooftops in the shut cove.
// Where they stand: js/data/land/newvale/homes.js. What they are made of: js/packs/homes.js. A street is one drawing, the cove is another.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { loadHomes } from '../../packs/homes.js'; import { loadVillage } from '../../packs/village.js';
import { HOUSES } from '../../data/packVillage.js'; import { KIT, HOMES, homeUp } from '../../data/villageHomes.js';
import { KILN, STREET, STREETTHINGS, COVEHOMES, footOf, kilnFoot } from '../../data/land/newvale/homes.js';
import { chimneySmoke } from './chimneySmoke.js'; import { COVE } from '../../data/land/newvale/shape.js';

export function createHomes({ root, H, clock }) {
  let left = 1, fish = []; const chimneys = [], big = [], [hx, hz] = COVE.harbor;
  const add = (g, mat, name) => { g.computeBoundingSphere(); const o = new THREE.Mesh(g, mat); o.name = name; o.castShadow = o.receiveShadow = true; o.matrixAutoUpdate = false; root.add(o); big.push(o); };
  (async () => {
    const [K, V] = await Promise.all([loadHomes(), loadVillage(['props', KILN[0]])]);
    const at = (h, x, y, z, yaw, smoke) => { const o = K.make(h, { melt: true }); o.position.set(x, y, z); o.rotation.y = yaw; o.updateMatrixWorld(true); if (smoke && HOMES[h].roof === 'roof1') { const [a, b, c] = KIT.chimney; chimneys.push(new THREE.Vector3(a, b + homeUp(h), c).applyMatrix4(o.matrixWorld)); } return o.children[0].geometry.applyMatrix4(o.matrixWorld); };
    add(mergeGeometries(STREET.map(([h, x, z, yaw, smoke], i) => at(h, x, footOf(i), z, yaw, smoke))), K.paints.day, 'nv:homes');
    add(mergeGeometries(COVEHOMES.map(([h, x, z, smoke]) => { let y = 99; for (const [u, w] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) y = Math.min(y, H.groundAt(x + u, z + w)); return at(h, x, Math.max(y, H.groundAt(x, z) - .5) - .05, z, Math.atan2(hx - x, hz - z) + .12 * Math.sin(x * 3 + z), smoke); })), K.paints.day, 'nv:roofs');
    for (const [n, x, z, deg] of STREETTHINGS) { const p = V.make(n, { ink: 0 }); p.position.set(x, H.groundAt(x, z), z); p.rotation.y = deg * Math.PI / 180; p.name = 'nv:streetThing'; root.add(p); }
    { const [n, x, z, yaw] = KILN, o = V.make(n), P = o.parts; fish = Object.keys(P).filter(k => k.startsWith('fish')).map(k => P[k]); for (const f of fish) f.traverse(m => { m.castShadow = false; });
      o.traverse(m => { m.name = ''; }); o.name = 'house:' + n; o.position.set(x, kilnFoot(), z); o.rotation.y = yaw; root.add(o); o.updateMatrixWorld(true); for (const v of HOUSES[n].vents) chimneys.push(new THREE.Vector3(...v).applyMatrix4(o.matrixWorld)); }
    chimneySmoke({ root, clock, chimneys: chimneys.map(c => c.toArray()) });
  })().catch(e => console.warn('homes:', e.message)).finally(() => { left--; });
  // the fish at the Kiln House sway a little in the wind, each in its own time
  const update = (dt, t) => { for (let i = 0; i < fish.length; i++) { fish[i].rotation.x = .11 * Math.sin(t * 1.25 + i * .9) + .05 * Math.sin(t * 2.3 + i * 2); fish[i].rotation.y = .3 * Math.sin(t * .7 + i * 1.7); } };
  return { big: () => big, ready: () => !left, update };
}
