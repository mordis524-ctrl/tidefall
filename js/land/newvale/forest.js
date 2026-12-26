// THE NEW BELLWAKE VALE, its trees. Step 1: plain shapes at their real size. Near ones are round, far ones simple, in one draw per kind and distance.
// The change happens over a few meters, dot by dot, so no tree pops. What stands behind the camera or behind a hill isn't drawn.
import * as THREE from 'three';
import { TREES } from '../../data/land/newvale/trees.js';
import { TREE } from '../../data/land/newvale/colors.js';
import { dice } from '../../data/land/newvale/shape.js';
import { behindHill } from '../behind.js';

// RING: the old trees around the clearing are always whole, also seen from its middle
const NEAR = 46, RING = 95, MELT = 6, CELL = 30;
function mesh(T, fine) {          // one tree at size 1, foot at 0: vertex colors from shaded belly to lit top
  const pos = [], col = [], nor = [], C = new THREE.Color(), leaf = TREE.leaves[T.leaves].map(c => new THREE.Color(c)), bark = [new THREE.Color(TREE.bark), new THREE.Color(TREE.grain)];
  const add = (g, paint) => { const G = g.index ? g.toNonIndexed() : g; G.computeVertexNormals(); const p = G.attributes.position, n = G.attributes.normal; for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); paint(p.getX(i), p.getY(i), p.getZ(i)); col.push(C.r, C.g, C.b); } };
  const trunk = new THREE.CylinderGeometry(T.trunk * .55, T.trunk * 1.25, T.clear + 3.5, fine ? 9 : 5, fine ? 4 : 1); { const p = trunk.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) + (T.clear + 3.5) / 2 - .5, k = Math.max(0, 1 - y / 1.6); p.setXYZ(i, p.getX(i) * (1 + .7 * k * k) + .35 * Math.sin(y * .35), y, p.getZ(i) * (1 + .7 * k * k) + .3 * Math.sin(y * .3 + 1)); } }
  add(trunk, (x, y) => C.copy(bark[0]).lerp(bark[1], Math.min(1, Math.max(0, y / 7))));
  const high = T.tall - T.clear, balls = [[0, .62, 0, .78], [.46, .36, .1, .56], [-.44, .40, .22, .58], [.05, .33, -.48, .55], [-.1, .34, .50, .52], [.12, .86, -.05, .5]];
  for (const [i, [x, y, z, r]] of balls.entries()) { if (!fine && i > 3) break; const R = r * T.wide * (fine ? 1 : 1.12), H = Math.min(R, high * r * .72), g = new THREE.IcosahedronGeometry(1, fine ? 2 : 1), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const a = p.getX(k), b = p.getY(k), c = p.getZ(k), w = 1 + (fine ? .13 : .06) * Math.sin(a * 5.1 + i) * Math.cos(c * 4.7 + b * 3 + i * 2); p.setXYZ(k, x * T.wide * .82 + a * R * w, T.clear + Math.max(H * .72, y * high) + b * H * w, z * T.wide * .82 + c * R * w); }
    add(g, (a, b, c) => { const v = Math.min(2.999, Math.max(0, (b - T.clear) / high * 3 + .35 * Math.sin(a * 1.9 + c * 2.3))); C.copy(leaf[v | 0]).lerp(leaf[(v | 0) + 1], v % 1); }); }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return out;
}
export function createForest({ root, land, H, lift }) {
  const eye = { value: new THREE.Vector3() }, paint = (far, near) => { const m = new THREE.MeshLambertMaterial({ vertexColors: true });
    m.customProgramCacheKey = () => 'tf-newvale-tree' + far + '-' + near; m.onBeforeCompile = sh => { sh.uniforms.treeEye = eye; sh.vertexShader = 'uniform vec3 treeEye; varying float tfMelt;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\ntfMelt=(distance(instanceMatrix[3].xz,treeEye.xz)-' + (near - MELT).toFixed(1) + ')/' + MELT.toFixed(1) + ';');
      sh.fragmentShader = 'varying float tfMelt;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n{ float d=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); if(${far ? 'tfMelt<=d' : 'tfMelt>d'}) discard; }`); }; return m; };
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), V = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  const kinds = [...TREES.map((T, k) => [T, k, false]), [TREES[1], 1, true]].map(([T, k, ring]) => { const list = land.plants.filter(p => p.kind === k && !!p.ring === ring), edge = ring ? RING : NEAR, mats = [paint(0, edge), paint(1, edge)]; if (!list.length) return null; const m4 = list.map(p => M.clone().compose(V.set(p.x, H.groundAt(p.x, p.z) - .25, p.z), Q.setFromAxisAngle(UP, p.turn), S.set(p.s * (.92 + .16 * dice(p.x, 1)), p.s, p.s * (.92 + .16 * dice(p.z, 2)))));
    const make = far => { const o = new THREE.InstancedMesh(mesh(T, !far), mats[far], list.length); o.name = 'nv:trees' + (far ? 'Far' : 'Near'); o.castShadow = !far; o.receiveShadow = true; o.userData.painted = true; o.frustumCulled = false; o.count = 0; root.add(o); return o; };
    return { edge, list, m4, near: make(0), far: make(1), T }; }).filter(Boolean);
  // squares of the forest: whole ones are left out behind the camera and behind hills
  const cells = new Map(); for (const [k, q] of kinds.entries()) q.list.forEach((p, i) => { const id = Math.floor(p.x / CELL) + ',' + Math.floor(p.z / CELL); if (!cells.has(id)) cells.set(id, { x: (Math.floor(p.x / CELL) + .5) * CELL, z: (Math.floor(p.z / CELL) + .5) * CELL, top: 0, low: 1e9, all: [], off: false }); const c = cells.get(id); c.all.push([k, i, p]); c.top = Math.max(c.top, p.y + q.T.tall * p.s); c.low = Math.min(c.low, p.y); });
  const list = [...cells.values()], hidden = behindHill(H), view = new THREE.Frustum(), PV = new THREE.Matrix4(), ball = new THREE.Sphere(); let turn = 0;
  return { cells: list, frame(cam) {
    const ex = cam.position.x, ey = cam.position.y + lift.base, ez = cam.position.z; eye.value.copy(cam.position); cam.updateMatrixWorld(); view.setFromProjectionMatrix(PV.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    for (const q of kinds) q.near.n = q.far.n = 0; turn++;
    list.forEach((c, i) => { const far = Math.hypot(c.x - ex, c.z - ez); if ((i + turn) % 8 === 0) c.off = far > 60 && hidden(ex, ey, ez, c.x, c.top + 1, c.z, 24) && hidden(ex, ey, ez, c.x + 15, c.top + 1, c.z, 24) && hidden(ex, ey, ez, c.x - 15, c.top + 1, c.z, 24) && hidden(ex, ey, ez, c.x, c.top + 1, c.z + 15, 24) && hidden(ex, ey, ez, c.x, c.top + 1, c.z - 15, 24);
      ball.center.set(c.x, (c.top + c.low) / 2 - lift.base, c.z); ball.radius = 30 + (c.top - c.low) / 2; const seen = !c.off && view.intersectsSphere(ball); if (!seen && far > 62) return;          // near ones out of the picture still throw their shadow into it
      for (const [k, n, p] of c.all) { const q = kinds[k], d = Math.hypot(p.x - ex, p.z - ez); if (d < q.edge + 1) q.near.setMatrixAt(q.near.n++, q.m4[n]); if (d > q.edge - MELT - 1 && seen) q.far.setMatrixAt(q.far.n++, q.m4[n]); } });
    for (const q of kinds) for (const o of [q.near, q.far]) { o.count = o.n; o.visible = o.n > 0; o.instanceMatrix.needsUpdate = true; }
  }, warm: () => {} };
}
