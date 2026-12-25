// OPEN CAMERA, SPEED: what stands behind a hill is not drawn. For every piece of the land that is far enough away the ground itself is asked: does a hill
// rise above all of the three lines from the camera to its top (left, middle, right)? A few pieces every picture, so it costs next to nothing.
// Careful on purpose: a line must be a good bit under the ground, so nothing pops up late when he walks over a crest.
import * as THREE from 'three';

const NAMES = /^(cliffs|cliffsfar|rocks|scree|fields|lip|wetRocks|fords)$/, NEAR = 26, UNDER = 1.2, SHARE = 6;
export function createHide(O, root) {
  const { H } = O, list = [], box = new THREE.Box3(), one = new THREE.Box3(), M = new THREE.Matrix4(); let turn = 0, found = -1, saved = 0;
  function collect() {          // once, and again when more has been loaded
    if (root.children.length === found) return; found = root.children.length; const have = new Set(list.map(i => i.o));
    for (const o of root.children) {
      if (have.has(o) || !o.isMesh || !(NAMES.test(o.name) || o.geometry.attributes.form)) continue; const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); if (!g.boundingBox || !Number.isFinite(g.boundingBox.min.x)) continue; box.makeEmpty();
      if (o.isInstancedMesh) for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); box.union(one.copy(g.boundingBox).applyMatrix4(M)); } else box.copy(g.boundingBox); if (box.isEmpty()) continue;
      const land = !!g.attributes.form; list.push({ o, land, x: (box.min.x + box.max.x) / 2, z: (box.min.z + box.max.z) / 2, r: Math.hypot(box.max.x - box.min.x, box.max.z - box.min.z) / 2, top: box.max.y + .8, off: false });
    }
  }
  // true = the ground is above the line from the eye to (x, y, z) somewhere on the way
  function under(ex, ey, ez, x, y, z, stop) { const dx = x - ex, dz = z - ez, L = Math.hypot(dx, dz), end = L - stop; for (let d = 4; d < end; d += d < 40 ? 2.5 : 5) { const k = d / L; if (H.groundAt(ex + dx * k, ez + dz * k) - UNDER > ey + (y - ey) * k) return true; } return false; }
  return {
    get hidden() { return saved; }, get all() { return list.length; },
    frame(cam) {
      collect(); const ex = cam.position.x, ey = cam.position.y + O.base, ez = cam.position.z; saved = 0;
      for (let i = 0; i < list.length; i++) {
        const q = list[i]; if (i % SHARE === turn) { const dx = q.x - ex, dz = q.z - ez, L = Math.hypot(dx, dz) || 1, near = L - q.r < (q.land ? 48 : NEAR), sx = -dz / L * q.r, sz = dx / L * q.r; q.off = !near && under(ex, ey, ez, q.x, q.top, q.z, q.r) && under(ex, ey, ez, q.x + sx, q.top, q.z + sz, q.r) && under(ex, ey, ez, q.x - sx, q.top, q.z - sz, q.r); }
        if (q.off) { q.o.visible = false; saved++; } else if (q.o.name !== 'cliffs' && q.o.name !== 'cliffsfar' && q.o.name !== 'scree') q.o.visible = true;          // the others are switched by their own files every picture
      } turn = (turn + 1) % SHARE;
    },
    stop() { for (const q of list) q.o.visible = true; },
  };
}
