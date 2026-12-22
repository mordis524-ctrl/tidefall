// CLEAR VIEW for close-up screens (Class Master, evolution): hides any scene object that stands between the camera and
// the hero or the branch previews (benches, lamp posts, stalls, flower clumps), then puts everything back on close.
// Works per object and per instance (town props share instanced batches, so only the one bench in the way hides).
//   const clear = createClearView({ scene, camera });
//   clear.update(dt, targets, keep)   // every frame while the screen is open; targets = [Vector3], keep = [Object3D]
//   clear.restore()                   // on close: everything hidden comes back
import * as THREE from 'three';

const EVERY = .12;          // seconds between checks (the camera eases in, so keep checking while open)
const MAX_SIZE = 14;        // skip ground, terrain and big scattered batches (metres, widest side)
const HEIGHTS = [.25, .9, 1.55, 2.05];   // points up the body that must be visible

export function createClearView({ scene, camera }) {
  const hidden = new Map();             // Object3D -> true (hidden whole)  |  InstancedMesh -> Map(index -> Matrix4)
  const ray = new THREE.Ray(), box = new THREE.Box3(), m4 = new THREE.Matrix4(), hit = new THREE.Vector3(), zero = new THREE.Matrix4().makeScale(0, 0, 0);
  const pts = [], dirs = [];
  let wait = 0;

  const isKept = (o, keep) => { for (let p = o; p; p = p.parent) if (keep.includes(p)) return true; return false; };
  const tooBig = b => Math.max(b.max.x - b.min.x, b.max.z - b.min.z) > MAX_SIZE;

  // true when the box blocks a sight line from the camera to one of the points (and is not at or behind that point)
  function blocks(b) {
    if (b.isEmpty() || tooBig(b)) return false;
    for (let i = 0; i < pts.length; i++) {
      if (b.containsPoint(pts[i])) return false;          // the hero's own spot (ground ring, burst, the hero) stays
      ray.origin.copy(camera.position); ray.direction.copy(dirs[i]);
      if (!ray.intersectBox(b, hit)) continue;
      if (hit.distanceTo(camera.position) < pts[i].distanceTo(camera.position) - .45) return true;
    }
    return false;
  }

  function scan(keep) {
    scene.traverseVisible(o => {
      if (!(o.isMesh || o.isSprite) || hidden.get(o) === true || isKept(o, keep)) return;
      if (o.isInstancedMesh) {
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
        const n = o.userData.total ?? o.count;   // SPEED: count is only what is drawn right now (js/graphics/viewCull.js)
        if (n > 6000) return;
        let mine = hidden.get(o);
        for (let i = 0; i < n; i++) {
          if (mine?.has(i)) continue;
          o.getMatrixAt(i, m4); m4.premultiply(o.matrixWorld);
          box.copy(o.geometry.boundingBox).applyMatrix4(m4);
          if (!blocks(box)) continue;
          if (!mine) hidden.set(o, mine = new Map());
          const keepM = new THREE.Matrix4(); o.getMatrixAt(i, keepM); mine.set(i, keepM);
          o.setMatrixAt(i, zero); o.instanceMatrix.needsUpdate = true;
        }
        return;
      }
      box.setFromObject(o, false);
      if (blocks(box)) { o.visible = false; hidden.set(o, true); }
    });
  }

  return {
    get count() { let n = 0; for (const v of hidden.values()) n += v === true ? 1 : v.size; return n; },
    update(dt, targets, keep = []) {
      wait -= dt; if (wait > 0) return; wait = EVERY;
      pts.length = dirs.length = 0;
      for (const t of targets) for (const h of HEIGHTS) {
        const p = new THREE.Vector3(t.x, t.y + h, t.z); pts.push(p);
        dirs.push(p.clone().sub(camera.position).normalize());
      }
      scene.updateMatrixWorld();
      scan(keep);
    },
    restore() {
      for (const [o, v] of hidden) {
        if (v === true) { o.visible = true; continue; }
        for (const [i, keepM] of v) o.setMatrixAt(i, keepM);
        o.instanceMatrix.needsUpdate = true;
      }
      hidden.clear(); wait = 0;
    },
  };
}
