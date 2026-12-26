// SPEED: draw only what this frame can show. The picture stays exactly the same.
// A zone's trees, stones, flowers and grass sit in big shared batches (InstancedMesh). The graphics card used to work
// through every copy in the zone, even the ones far off screen. Here each heavy batch is divided into small ground cells,
// and only the cells that are on screen, or whose SHADOW can fall on screen, go to the card. Single objects stop casting
// a shadow while that shadow can't be seen.
// It runs from scene.onBeforeRender, so it follows any camera (close-ups and camera shake included).
// Code that moves a copy in a batch later (setMatrixAt, for example the swinging lanterns) keeps working unchanged: it reads and
// writes the full list. The full number of copies is `mesh.userData.total` (mesh.count is only what is drawn now).
// Switch off with ?nocull to compare.
import * as T from 'three';

const CELL = 5;            // metres per ground cell
const HEAVY = 1200;        // triangles in a batch before it is worth dividing
const PAD = .8;            // metres of slack: wind sway, swinging lanterns, soft shadow edges

// everything.on = one picture behind the loading screen in which every shadow is drawn too, wherever it falls (js/graphics/warmZone.js): their paints are built then, not when he walks up to them
export const everything = { on: false };
// floor = the lowest ground a shadow can land on
export function createViewCull(scene, sunDir, floor = -8) {
  const batches = [], casters = [];
  const frustum = new T.Frustum(), pv = new T.Matrix4(), c = new T.Vector3(), end = new T.Vector3(), s = new T.Sphere(), away = new T.Sphere(new T.Vector3(0, 1e6, 0), 0);

  // Can a ball at c (radius r) be seen, or can its shadow?
  function inView(c, r, casts) {
    r += PAD;
    if (casts) end.copy(c).addScaledVector(sunDir, -Math.max(0, c.y + r - floor) / sunDir.y);
    for (const p of frustum.planes) if (p.distanceToPoint(c) < -r && (!casts || p.distanceToPoint(end) < -r)) return false;
    return true;
  }

  function manage(mesh) {
    const n = mesh.count, geo = mesh.geometry, m = new T.Matrix4();
    if (!geo.boundingSphere) geo.computeBoundingSphere();
    const full = mesh.instanceMatrix.array.slice(0, n * 16), tint = mesh.instanceColor?.array.slice(0, n * 3);
    const cells = [], byKey = new Map(), cellOf = new Uint16Array(n), ball = new Float32Array(n * 4), box = [];
    for (let i = 0; i < n; i++) {
      s.copy(geo.boundingSphere).applyMatrix4(m.fromArray(full, i * 16)); ball.set([s.center.x, s.center.y, s.center.z, s.radius], i * 4);
      const key = Math.floor(s.center.x / CELL) + ',' + Math.floor(s.center.z / CELL);
      let k = byKey.get(key);
      if (k === undefined) { byKey.set(key, k = cells.length); cells.push({ c: new T.Vector3(), r: 0, on: true, always: false }); box.push(new T.Box3()); }
      cellOf[i] = k; box[k].expandByPoint(s.center);
    }
    cells.forEach((q, k) => box[k].getCenter(q.c));
    for (let i = 0; i < n; i++) { const q = cells[cellOf[i]]; q.r = Math.max(q.r, Math.hypot(ball[i * 4] - q.c.x, ball[i * 4 + 1] - q.c.y, ball[i * 4 + 2] - q.c.z) + ball[i * 4 + 3]); }
    const b = { mesh, n, full, tint, cells, cellOf, dirty: true, whole: new T.Sphere() };
    mesh.userData.total = n;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.setMatrixAt = (i, mat) => {
      mat.toArray(full, i * 16); b.dirty = true;
      // a copy that travels away from its cell is always drawn (nothing in a zone does this today)
      s.copy(geo.boundingSphere).applyMatrix4(mat);
      if (s.radius > 0 && Math.hypot(s.center.x - ball[i * 4], s.center.y - ball[i * 4 + 1], s.center.z - ball[i * 4 + 2]) > PAD) cells[cellOf[i]].always = true;
    };
    mesh.getMatrixAt = (i, mat) => mat.fromArray(full, i * 16);
    if (tint) {
      mesh.instanceColor.setUsage(T.DynamicDrawUsage);
      mesh.setColorAt = (i, col) => { col.toArray(tint, i * 3); b.dirty = true; };
      mesh.getColorAt = (i, col) => col.fromArray(tint, i * 3);
    }
    mesh.frustumCulled = true;
    batches.push(b);
  }

  function refresh(b) {
    const { mesh, cells, cellOf, n, full, tint } = b, w = mesh.matrixWorld, big = w.getMaxScaleOnAxis();
    let changed = b.dirty;
    for (const q of cells) {
      const on = q.always || inView(c.copy(q.c).applyMatrix4(w), q.r * big, mesh.castShadow);
      if (on !== q.on) { q.on = on; changed = true; }
    }
    if (!changed) return;
    b.dirty = false;
    // Keep the original order, so stones that touch still draw in the same order as before.
    const mat = mesh.instanceMatrix, col = mesh.instanceColor;
    let k = 0;
    for (let i = 0; i < n;) {
      if (!cells[cellOf[i]].on) { i++; continue; }
      let j = i + 1; while (j < n && cells[cellOf[j]].on) j++;
      mat.array.set(full.subarray(i * 16, j * 16), k * 16);
      if (tint) col.array.set(tint.subarray(i * 3, j * 3), k * 3);
      k += j - i; i = j;
    }
    mesh.count = k;
    if (!k) { mesh.boundingSphere = away; return; }
    mat.clearUpdateRanges(); mat.addUpdateRange(0, k * 16); mat.needsUpdate = true;
    if (tint) { col.clearUpdateRanges(); col.addUpdateRange(0, k * 3); col.needsUpdate = true; }
    // one ball around the cells that are on
    const W = b.whole; let first = true;
    for (const q of cells) if (q.on) { s.set(q.c, q.r + PAD); if (first) { W.copy(s); first = false; } else W.union(s); }
    mesh.boundingSphere = W;
  }

  // Take over everything built so far. Batches that move every frame (DynamicDrawUsage) are left alone.
  scene.updateMatrixWorld();
  scene.traverse(o => {
    if (o.isInstancedMesh) {
      const tris = (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3 * o.count;
      if (o.count > 3 && tris >= HEAVY && o.instanceMatrix.usage !== T.DynamicDrawUsage) { manage(o); return; }
      if (o.castShadow && o.count) { o.computeBoundingSphere(); casters.push({ o, ball: o.boundingSphere }); }
    } else if (o.isMesh && !o.isSkinnedMesh && o.castShadow) {
      if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
      casters.push({ o, ball: o.geometry.boundingSphere });
    }
  });

  const before = scene.onBeforeRender;
  scene.onBeforeRender = function (r, sc, camera, target) {
    before.call(this, r, sc, camera, target);
    frustum.setFromProjectionMatrix(pv.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    for (const b of batches) if (b.mesh.visible) refresh(b);
    for (const { o, ball } of casters) { s.copy(ball).applyMatrix4(o.matrixWorld); o.castShadow = everything.on || inView(s.center, s.radius, true); }
  };
  return { batches, casters };
}
