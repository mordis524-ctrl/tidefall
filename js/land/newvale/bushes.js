// THE NEW BELLWAKE VALE, its undergrowth: round flowering bushes, ferns, big leaves, and what has fallen from the trees. Looks only, nobody bumps into it. One draw per kind.
// Where they stand: growBushes in js/data/land/newvale/grove.js. They rise out of the ground 62 to 48 meters away, so nothing pops.
import * as THREE from 'three';
import { BUSHES } from '../../data/land/newvale/trees.js';
import { growBushes } from '../../data/land/newvale/grove.js';
import { makeBush, makeFern, makeLitter } from './crown.js';
import { lookOf } from './forest.js';

const FAR = [46, 60], CELL = 16, MOST = [420, 520, 220, 700];
export function createBushes({ root, land, H, paint }) {
  const all = growBushes({ roads: land.roads, plants: land.plants, SOLIDS: land.solids.filter(s => !s.slim), at: (x, z) => H.groundAt(x, z) }), Q = new THREE.Quaternion(), T = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), N = new THREE.Vector3(), V = new THREE.Vector3(), S = new THREE.Vector3(), cells = new Map(), ball = new THREE.Sphere();
  const m = paint.leaves({ grow: FAR, tall: 4 });
  const kinds = BUSHES.map((B, t) => { const g = t === 0 ? makeBush(B) : t === 3 ? makeLitter() : makeFern(B), n = MOST[t], o = new THREE.InstancedMesh(g, m, n), look = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); look.setUsage(THREE.DynamicDrawUsage); o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); g.setAttribute('look', look); o.name = 'nv:' + B.name; o.userData.painted = true; o.frustumCulled = false; o.count = 0; root.add(o); return { o, look, n: 0, max: n }; });
  for (const b of all) { const e = b.t === 3 ? 1.1 : .6; N.set(H.groundAt(b.x - e, b.z) - H.groundAt(b.x + e, b.z), 2 * e, H.groundAt(b.x, b.z - e) - H.groundAt(b.x, b.z + e)).normalize(); if (b.t !== 3) N.lerp(UP, .55).normalize(); Q.setFromUnitVectors(UP, N).multiply(T.setFromAxisAngle(UP, b.turn)); const s = Math.min(b.s, b.t === 3 ? 9 : 1.1);
    const m4 = new THREE.Matrix4().compose(V.set(b.x, b.y + (b.t === 3 ? .02 : -.04), b.z), Q, S.setScalar(s)).elements, look = lookOf(b.a, b.b, b.x, b.z), id = Math.floor(b.x / CELL) + ',' + Math.floor(b.z / CELL); if (!cells.has(id)) cells.set(id, { x: (Math.floor(b.x / CELL) + .5) * CELL, z: (Math.floor(b.z / CELL) + .5) * CELL, y: b.y, all: [] }); cells.get(id).all.push({ t: b.t, x: b.x, z: b.z, m4, look }); }
  const list = [...cells.values()].map(c => ({ ...c, lo: Math.min(...c.all.map(a => a.m4[13])), hi: Math.max(...c.all.map(a => a.m4[13])) })), near = [];
  return { count: all.length, frame(cam, view, base) {
    const ex = cam.position.x, ez = cam.position.z; for (const k of kinds) k.n = 0; near.length = 0;
    for (let i = 0; i < list.length; i++) { const c = list[i], dx = c.x - ex, dz = c.z - ez, d = Math.sqrt(dx * dx + dz * dz); if (d > FAR[1] + 12) continue; ball.center.set(c.x, (c.lo + c.hi) / 2 - base, c.z); ball.radius = 12.5 + (c.hi - c.lo) / 2; if (view.intersectsSphere(ball)) { c.d = d; near.push(c); } }
    near.sort((a, b) => a.d - b.d); for (const c of near) for (const a of c.all) { const k = kinds[a.t]; if (k.n >= k.max || (a.x - ex) ** 2 + (a.z - ez) ** 2 > FAR[1] * FAR[1]) continue; k.o.instanceMatrix.array.set(a.m4, k.n * 16); k.look.array.set(a.look, k.n * 4); k.n++; }
    for (const k of kinds) { k.o.count = k.n; k.o.visible = k.n > 0; for (const [a, s] of [[k.o.instanceMatrix, 16], [k.look, 4]]) { a.clearUpdateRanges(); a.addUpdateRange(0, k.n * s); a.needsUpdate = k.n > 0; } }
  } };
}
