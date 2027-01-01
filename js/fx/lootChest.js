// LOOT CHEST: the glowing Meshy treasure chest in the world (looks only). Used by the dungeon run's treasure room
// (js/runs/runLooks.js) and the boss treasure that appears when a boss dies (js/bossChest.js). The lid swings open on a
// hinge; a soft gold glow, a light shaft and a breathing ground ring make it easy to spot from the game camera.
//   const c = createLootChest({ scene, groundY, burst, ringFx });
//   c.make(x, z, yaw, { size, bright, kind });   kind (switch `newChests`) = traveler, sunken or grand, one of the sculpted ones in its true size. size is then only for the glow around it
//    c.open(t);  c.remove();  c.update(dt, t);  c.root (Group or null)
import * as THREE from 'three';
import { glowTex } from '../core.js';
import { loadChest, splitAtSeam, SEAM, OPEN_ANGLE } from '../chestStage.js';
import { CHEST_PAINT as PAINT, SCULPTED } from '../data/chest.js';
import { NEW } from '../data/newLooks.js'; import { loadSculpt } from './sculptChest.js';   // NEWCHESTS

const ease = k => k * k * (3 - 2 * k);
const LIGHT = new THREE.Color(...PAINT.ring);

export function createLootChest({ scene, groundY, burst, ringFx }) {
  let chest = null, time = 0;
  const glowSprite = (x, y, z, color, sx, sy) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    s.position.set(x, y, z); s.scale.set(sx, sy, 1); scene.add(s); return s;
  };
  function make(x, z, yaw = 0, { size = 1.5, bright = 1, kind = null } = {}) {
    remove();
    const y = groundY(x, z), k = size / 1.5;
    const root = new THREE.Group(); root.position.set(x, y, z); root.rotation.y = yaw; scene.add(root);
    const hinge = new THREE.Group();
    const glow = glowSprite(x, y + 1.3 * k, z, new THREE.Color(...PAINT.glow).multiplyScalar(bright), 3.2 * k, 3.2 * k);
    const shaft = glowSprite(x, y + 3.2 * k, z, new THREE.Color(...PAINT.glow).multiplyScalar(bright), 1.4 * k, 7 * k);
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.25 * k, 1.45 * k, 40).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: LIGHT, transparent: true, opacity: .6, depthWrite: false, toneMapped: false }));
    ring.position.set(x, y + .04, z); scene.add(ring);
    chest = { root, hinge, glow, shaft, ring, open: false, openT: 0, ready: false, bright, glowSize: glow.scale.x };
    const mine = chest;
    if (kind && NEW.newChests) {          // NEWCHESTS
      mine.loaded = loadSculpt(kind).then(c => {
        if (chest !== mine) return;
        hinge.position.set(...c.hinge); hinge.add(c.lid); root.add(c.box, hinge, c.pool); mine.pool = c.pool.material; mine.ready = true;
      }).catch(err => console.warn('Sculpted chest failed:', err));
      return chest;
    }
    loadChest().then(src => {
      if (chest !== mine) return;
      const m = src.clone(true); m.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(m), sz = box.getSize(new THREE.Vector3()), mid = box.getCenter(new THREE.Vector3());
      const s = size / Math.max(sz.x, sz.z), holder = new THREE.Group(); holder.scale.setScalar(s); holder.position.set(-mid.x * s, -box.min.y * s, -mid.z * s); root.add(holder);
      const seamY = box.min.y + sz.y * SEAM;
      m.traverse(c => {
        if (!c.isMesh) return;
        const geo = c.geometry.clone(); geo.applyMatrix4(c.matrixWorld);
        const { base, lid } = splitAtSeam(new THREE.Mesh(geo, c.material), seamY);
        const mat = c.material.clone(); mat.side = THREE.DoubleSide;
        const b = new THREE.Mesh(base, mat); b.castShadow = true; holder.add(b);
        hinge.position.set(0, seamY, box.min.z); holder.add(hinge);
        const l = new THREE.Mesh(lid, mat); l.position.set(0, -seamY, -box.min.z); l.castShadow = true; hinge.add(l);
      });
      mine.ready = true;
    }).catch(err => console.warn('Treasure chest model failed:', err));
    return chest;
  }
  function open() {
    if (!chest || chest.open) return; chest.open = true; chest.openT = time;
    const p = chest.root.position; burst(p.x, 1.1, p.z, new THREE.Color(2.6, 2, .7), 40); ringFx(p.x, p.z, .4, 5, new THREE.Color(2.4, 1.8, .5), .9, p.y + .1);
  }
  function remove() {
    if (!chest) return;
    scene.remove(chest.root, chest.ring, chest.glow, chest.shaft);
    for (const o of [chest.glow, chest.shaft, chest.ring]) { o.material.dispose(); o.geometry?.dispose?.(); }
    chest = null;
  }
  function update(dt, t) {
    time = t; const c = chest; if (!c) return;
    const b = c.bright;
    if (c.open) {
      const k = Math.min(1, (t - c.openT) / .8), lift = ease(Math.max(0, (k - .25) / .75));
      c.hinge.rotation.x = -(c.pool ? SCULPTED.open : OPEN_ANGLE) * (1 - Math.pow(1 - lift, 3)); c.root.rotation.z = k < .3 ? Math.sin(k * 80) * .04 : 0;
      c.ring.material.opacity = Math.max(0, .6 - (t - c.openT) * .3);
      // the light bursts out as the lid lifts, then fades away (owner, Dec 20: the glow hid the chest before)
      const since = t - c.openT, burst = Math.max(0, 1 - since * .6);
      c.glow.material.opacity = Math.min(1, burst * 1.1 * b); c.glow.scale.setScalar(c.glowSize * (1 + since * .8));
      c.shaft.material.opacity = Math.max(0, .9 - since * .5);
      if (c.pool) c.pool.opacity = lift * (.55 + Math.max(0, .9 - since * .3) + .05 * Math.sin(t * 1.7));          // the light inside: bright at first, then it stays as a soft rest
    } else {
      c.hinge.rotation.x = c.pool ? 0 : -.04 * (1 + Math.sin(t * 2.4)); c.ring.scale.setScalar(1 + .06 * Math.sin(t * 3));
      // closed: only a soft hint of light and the ground ring, so the chest itself reads clearly
      c.glow.material.opacity = Math.min(.25, (.12 + .06 * Math.sin(t * 2.6)) * b); c.shaft.material.opacity = Math.min(.18, (.08 + .05 * Math.sin(t * 2.6)) * b);
    }
  }
  return { make, open, remove, update, get root() { return chest?.root || null; }, get isOpen() { return !!chest?.open; } };
}
