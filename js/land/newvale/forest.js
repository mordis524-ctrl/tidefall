// THE NEW BELLWAKE VALE, its trees. How one is made: crown.js, its paint: leafPaint.js, sizes: js/data/land/newvale/trees.js, places: grove.js, undergrowth: bushes.js.
// Near ones have a trunk with relief and a few hundred pictures of blossoms and leaves, far ones are one simple piece, one draw per kind and distance.
// The change happens over a few meters, dot by dot, so no tree pops. What stands behind the camera or behind a hill isn't drawn.
import * as THREE from 'three';
import { TREES } from '../../data/land/newvale/trees.js';
import { SUNK } from '../../data/land/newvale/trunk.js';
import { TREE } from '../../data/land/newvale/colors.js';
import { dice } from '../../data/land/newvale/shape.js';
import { behindHill } from '../behind.js';
import { makeTree } from './crown.js';
import { createLeafPaint, ROWS } from './leafPaint.js';
import { createBushes } from './bushes.js';

const NEAR = 46, FAR = 150, MELT = 6, CELL = 30, SHADE = 34;          // SHADE = half the width of the square in which there are real shadows (js/core.js), seen from the sun, and a bit. Trees that throw theirs into it do so from behind the camera too
export const lookOf = (a, b, x, z) => [ROWS.indexOf(a), ROWS.indexOf(b), (dice(x, z, 61) - .5) * .10, dice(x, z, 62)];
// which blossoms sit between the leaves of a tree
const MIX = { sea: 'lagoon', lagoon: 'sea', deep: 'sea', violet: 'lilac', gold: 'amber', amber: 'gold', coral: 'gold' };
export function createForest(own) {
  const { root, land, H, lift } = own, paint = own.leafPaint = createLeafPaint({ sun: land.moon }), eye = paint.eye, UP = new THREE.Vector3(0, 1, 0), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), S = new THREE.Vector3(), V = new THREE.Vector3();
  const still = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }); still.name = 'treesShade';
  const kinds = TREES.map((T, k) => { const list = land.plants.filter(p => p.kind === k), edge = T.near || NEAR; if (!list.length) return null; const G = makeTree(T), n = list.length;
    const m4 = list.map(p => { Q.setFromAxisAngle(UP, p.turn); if (p.lean) Q.premultiply(Q2.setFromAxisAngle(V.set(Math.cos(p.way), 0, -Math.sin(p.way)), p.lean)); return new THREE.Matrix4().compose(V.set(p.x, H.groundAt(p.x, p.z) - SUNK, p.z), Q, S.set(p.s * (.94 + .12 * dice(p.x, 1)), p.s, p.s * (.94 + .12 * dice(p.z, 2)))); }), looks = list.map(p => lookOf(p.look, MIX[p.look] || p.look, p.x, p.z));
    const make = (g, m, name) => { const o = new THREE.InstancedMesh(g, m, n), look = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); look.setUsage(THREE.DynamicDrawUsage); o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); g.setAttribute('look', look); o.name = 'nv:' + name; o.userData.painted = true; o.frustumCulled = false; o.count = 0; root.add(o); return { o, n: 0, put(i) { m4[i].toArray(o.instanceMatrix.array, this.n * 16); look.array.set(looks[i], this.n * 4); this.n++; }, done() { o.count = this.n; o.visible = this.n > 0; if (!this.n) return; for (const [a, s] of [[o.instanceMatrix, 16], [look, 4]]) { a.clearUpdateRanges(); a.addUpdateRange(0, this.n * s); a.needsUpdate = true; } } }; };
    const wood = make(G.wood, paint.wood({ edge, melting: MELT, tall: T.tall }), 'treesWood'), crown = make(G.crown, paint.leaves({ edge, melting: MELT, tall: T.tall }), 'treesCrown'), far = make(G.far, paint.leaves({ from: edge, edge: FAR, melting: MELT, tall: T.tall }), 'treesFar'), farther = make(G.farther, paint.leaves({ from: FAR, edge: 1e6, melting: MELT, tall: T.tall }), 'treesFarther');
    const shade = make(G.shade, still, 'treesShade'); wood.o.receiveShadow = shade.o.castShadow = true; shade.o.customDepthMaterial = paint.shade; shade.o.onBeforeShadow = () => { shade.o.count = shade.n; }; shade.o.onBeforeRender = () => { shade.o.count = 0; };          // the rough copy is only drawn into the shadows
    return { edge, list, wood, crown, far, farther, shade, T, tris: G.tris }; });
  // squares of the forest: whole ones are left out behind the camera and behind hills
  const cells = new Map(); for (const [k, q] of kinds.entries()) q?.list.forEach((p, i) => { const id = Math.floor(p.x / CELL) + ',' + Math.floor(p.z / CELL); if (!cells.has(id)) cells.set(id, { x: (Math.floor(p.x / CELL) + .5) * CELL, z: (Math.floor(p.z / CELL) + .5) * CELL, top: 0, low: 1e9, all: [], off: false }); const c = cells.get(id); c.all.push([k, i, p]); c.top = Math.max(c.top, p.y + q.T.tall * p.s); c.low = Math.min(c.low, p.y); });
  const list = [...cells.values()], hidden = behindHill(H), view = new THREE.Frustum(), PV = new THREE.Matrix4(), ball = new THREE.Sphere(), draws = kinds.filter(Boolean).flatMap(q => [q.wood, q.crown, q.far, q.farther, q.shade]), sun = new THREE.Vector3(...land.moon).normalize(), side = new THREE.Vector3(sun.z, 0, -sun.x).normalize(), over = new THREE.Vector3().crossVectors(sun, side); let turn = 0;
  const bushes = own.noBushes ? { frame() {} } /* HOIST */ : createBushes({ ...own, paint }), pools = createPools({ root, land, H, eye });
  return { cells: list, kinds, bushes, frame(cam) {
    const ex = cam.position.x, ey = cam.position.y + lift.base, ez = cam.position.z; eye.value.copy(cam.position); cam.updateMatrixWorld(); view.setFromProjectionMatrix(PV.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    for (const d of draws) d.n = 0; turn++; const hx = own.player.position.x, hy = lift.heroY ?? ey, hz = own.player.position.z;
    list.forEach((c, i) => { const far = Math.sqrt((c.x - ex) ** 2 + (c.z - ez) ** 2); if ((i + turn) % 8 === 0) c.off = far > 60 && hidden(ex, ey, ez, c.x, c.top + 1, c.z, 24) && hidden(ex, ey, ez, c.x + 15, c.top + 1, c.z, 24) && hidden(ex, ey, ez, c.x - 15, c.top + 1, c.z, 24) && hidden(ex, ey, ez, c.x, c.top + 1, c.z + 15, 24) && hidden(ex, ey, ez, c.x, c.top + 1, c.z - 15, 24);
      ball.center.set(c.x, (c.top + c.low) / 2 - lift.base, c.z); ball.radius = 34 + (c.top - c.low) / 2; const seen = !c.off && view.intersectsSphere(ball); if (!seen && far > 100) return;
      for (const [k, n, p] of c.all) { const q = kinds[k], T = q.T, d = Math.sqrt((p.x - ex) ** 2 + (p.z - ez) ** 2); ball.center.set(p.x, p.y + T.tall * p.s * .55 - lift.base, p.z); ball.radius = Math.max(T.wide, T.tall * .55) * p.s + 1.5; const here = seen && view.intersectsSphere(ball);          // each near tree on its own: out of the picture it only throws its shadow into it
        if (d < 90) { const r = SHADE + T.wide * p.s, dx = p.x - hx, dy = p.y + (T.clear + T.tall) * .5 * p.s - hy, dz = p.z - hz; if (Math.abs(dx * side.x + dz * side.z) < r && Math.abs(dx * over.x + dy * over.y + dz * over.z) < r) q.shade.put(n); }
        if (d < q.edge + 1 && here) { q.wood.put(n); q.crown.put(n); } if (d > q.edge - MELT - 1 && d < FAR + 1 && here) q.far.put(n); if (d > FAR - MELT - 1 && here) q.farther.put(n); } });
    for (const d of draws) d.done(); bushes.frame(cam, view, lift.base);
  }, warm: () => {} };
}
// Pools of shade under the trees that stand too far away for real shadows. They lie where the late sun throws them, follow the ground, and fade out where the real ones begin
function createPools({ root, land, H, eye }) {
  const sun = new THREE.Vector3(...land.moon).normalize(), flat = Math.hypot(sun.x, sun.z), ax = -sun.x / flat, az = -sun.z / flat, all = [];
  for (const p of land.plants) { const T = TREES[p.kind]; let x = p.x, z = p.z, y = p.y + (T.clear + (T.tall - T.clear) * .42) * p.s; for (let i = 0; i < 120 && y > H.groundAt(x, z); i++) { x -= sun.x * .5; y -= sun.y * .5; z -= sun.z * .5; } if (H.groundAt(x, z) < .4) continue; const r = T.wide * p.s * .95, long = r * 1.35, h = []; for (const v of [-1, 0, 1]) for (const u of [-1, 0, 1]) h.push(H.groundAt(x + ax * u * long - az * v * r, z + az * u * long + ax * v * r)); if (Math.max(...h) - Math.min(...h) > 5.5) continue; all.push({ x, z, long, r, h }); }
  const g = new THREE.PlaneGeometry(2, 2, 4, 4), n = all.length, o = new THREE.InstancedMesh(g, null, n), h = [0, 1, 2].map(k => new Float32Array(n * 3)); all.forEach((p, i) => { o.setMatrixAt(i, new THREE.Matrix4().set(ax * p.long, -az * p.r, 0, p.x, 0, 0, 1, 0, az * p.long, ax * p.r, 0, p.z, 0, 0, 0, 1)); for (let k = 0; k < 3; k++) h[k].set(p.h.slice(k * 3, k * 3 + 3), i * 3); }); h.forEach((a, k) => g.setAttribute('high' + k, new THREE.InstancedBufferAttribute(a, 3)));
  const m = new THREE.MeshBasicMaterial({ color: TREE.shade, transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true /* SPEED: or three.js looks its program up anew three times a picture */, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }); m.customProgramCacheKey = () => 'tf-newvale-pools'; m.onBeforeCompile = sh => { sh.uniforms.treeEye = eye;
    sh.vertexShader = 'attribute vec3 high0,high1,high2; uniform vec3 treeEye; varying vec4 vPool;\n' + sh.vertexShader.replace('#include <project_vertex>', `vec4 mvPosition=instanceMatrix*vec4(position.xy,0.,1.); { vec2 q=position.xy; vec3 r=q.y<0.?mix(high0,high1,q.y+1.):mix(high1,high2,q.y); mvPosition.y=(q.x<0.?mix(r.x,r.y,q.x+1.):mix(r.y,r.z,q.x))+.28; } mvPosition=modelMatrix*mvPosition; vPool=vec4(position.xy,distance(mvPosition.xz,treeEye.xz),instanceMatrix[3].x*3.7+instanceMatrix[3].z); mvPosition=viewMatrix*mvPosition; gl_Position=projectionMatrix*mvPosition;`);
    sh.fragmentShader = 'varying vec4 vPool;\n' + sh.fragmentShader.replace('#include <map_fragment>', `{ float a=atan(vPool.y,vPool.x),r=length(vPool.xy)*(1.+.10*sin(a*5.+vPool.w)+.06*sin(a*9.+vPool.w*2.)); diffuseColor.a=.40*smoothstep(1.,.62,r)*smoothstep(24.,36.,vPool.z); if(diffuseColor.a<.01) discard; }`); };
  o.material = m; o.name = 'nv:pools'; o.userData.painted = true; o.frustumCulled = false; o.renderOrder = -1; root.add(o); return o;
}
