// THE BOWSTRING: bends to the drawing hand while an archer's clip holds it, with an arrow on it, and snaps back when the hand
// lets go. Looks only. Which clips hold the string, and when, is `draw` on the hero's model (js/models.js):
//   draw: { arrow: '#hex', head: '#hex', clips: { slash: [[from, to], ...] } }   seconds of the clip
// The bow needs a mesh whose material is named String in its file (js/weapons.js marks it).
import * as THREE from 'three';

const HALF = .06;                              // the little wrap in the middle of the string moves with it (model units)
const hand = new THREE.Vector3(), to = new THREE.Vector3(), at = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);

function arrow(cfg) {
  const L = .78, pts = [[0, -.02], [.024, 0], [.024, .11], [.008, .15], [.008, L - .1], [.026, L - .1], [0, L]].map(([x, y]) => new THREE.Vector2(x, y));   // feathers, shaft, head
  const g = new THREE.LatheGeometry(pts, 6), c = new THREE.Color(cfg.arrow), h = new THREE.Color(cfg.head), col = [];
  for (let i = 0; i < g.attributes.position.count; i++) { const y = g.attributes.position.getY(i), k = y < .12 || y > L - .11 ? h : c; col.push(k.r, k.g, k.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return new THREE.Mesh(g, new THREE.MeshToonMaterial({ vertexColors: true, emissive: '#ffffff', emissiveIntensity: .12 }));
}

// body = the hero's model, cfg = its `draw`, fist = its left hand (fistOf). Returns { update(acts, dt) }.
const HOOK = { Thumb: [6, 14, 10], Index: [38, 62, 40], Middle: [42, 64, 42], Ring: [44, 62, 42], Pinky: [52, 66, 48], thumbSpread: 14 };
export function bowString(body, cfg, fist) {
  let parts = null, string = null, mid = null, half = 1, bent = 0, free = 0, shaft = null, warm = 0;
  const pull = new THREE.Vector3(), now = new THREE.Vector3();
  function find() {
    let s = null; body.traverse(o => { if (o.userData.string && o.isMesh && !o.userData.ol) s = o; });
    if (s === string) return !!s;
    string = s; parts = null; shaft?.parent?.remove(shaft); bent = 0; now.set(0, 0, 0);
    if (!s) return false;
    s.geometry.computeBoundingBox(); const b = s.geometry.boundingBox; mid = b.getCenter(new THREE.Vector3()); half = (b.max.y - b.min.y) / 2;
    parts = [];
    let root = s; while (root.parent && root.name !== 'gripAdj') root = root.parent;
    root.traverse(o => {
      if (!o.isMesh || o.userData.ol) return;
      const p = o.geometry.attributes.position, ids = [], w = [];
      for (let i = 0; i < p.count; i++) {
        const y = Math.abs(p.getY(i) - mid.y);
        if (o !== s && (y > HALF || Math.hypot(p.getX(i) - mid.x, p.getZ(i) - mid.z) > .035)) continue;
        ids.push(i); w.push(Math.max(0, 1 - y / half));
      }
      if (!ids.length) return;
      const geo = o.geometry.clone(), old = o.geometry; o.geometry = geo; for (const c of o.children) if (c.geometry === old) c.geometry = geo;   // this hero's own copy, ink line too
      parts.push({ p: geo.attributes.position, rest: geo.attributes.position.array.slice(), ids, w });
    });
    shaft ??= arrow(cfg); shaft.visible = false; string.add(shaft);
    return true;
  }
  function set(v) {
    if (v.distanceToSquared(now) < 1e-8) return; now.copy(v);
    for (const { p, rest, ids, w } of parts) { for (let k = 0; k < ids.length; k++) { const i = ids[k] * 3; p.array[i] = rest[i] + v.x * w[k]; p.array[i + 1] = rest[i + 1] + v.y * w[k]; p.array[i + 2] = rest[i + 2] + v.z * w[k]; } p.needsUpdate = true; }
  }
  return {
    update(acts, dt) {
      // SPEED: draw the arrow once, too small to see, as soon as the bow is there (behind the loading screen)
      if (warm < 240) { warm++; if (!string && warm % 10 === 0) { if (find()) { shaft.visible = true; shaft.scale.setScalar(1e-4); warm = 236; } } if (warm < 240 && string && !bent) return; }
      let held = false;
      for (const [name, spans] of Object.entries(cfg.clips)) { const a = acts[name]; if (a && (a.isRunning() || a.paused) && a.getEffectiveWeight() > .6 && spans.some(([s, e]) => a.time >= s && a.time <= e)) held = true; }
      if (!held && !bent && !free) { if (shaft) shaft.visible = false; return; }
      if (!find()) return;
      if (held) {
        fist.apply(HOOK);   // fingers hooked round the string
        body.updateMatrixWorld(true); hand.copy(fist.center); fist.hand.localToWorld(hand); string.worldToLocal(hand);
        pull.copy(hand).sub(mid); bent = 1; free = 0; set(pull);
        shaft.visible = true; shaft.position.copy(hand); to.set(0, mid.y + .05, 0).sub(hand).normalize(); shaft.quaternion.setFromUnitVectors(UP, to);
        string.getWorldScale(at); body.getWorldScale(to); shaft.scale.setScalar(1.05 * to.x / at.x);
      } else {
        free = free + dt; shaft.visible = false; const k = Math.cos(free * 75) * Math.exp(-free * 16) * .22;   // let go: it hums for a moment
        if (free > .3) { bent = 0; free = 0; set(at.set(0, 0, 0)); } else set(at.copy(pull).multiplyScalar(k));
      }
    },
  };
}
