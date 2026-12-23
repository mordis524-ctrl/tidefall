// THE BOSS DOOR: one door for every major boss room (assets/models/blender/boss_door.glb). It stands where the last gate of a dungeon
// is. Looks only: when it opens and what comes after is js/boss/entrance.js. Numbers and zone touches: js/data/bossEntrances.js.
//   const door = createBossDoor({ scene, gate, groundY, zone });   gate = { x, z, ux, uz } (u = the way in)
//   door.show(on)  door.ready(on)  door.open(0..1)  door.update(dt)  door.root (null until the model is here)
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { glowTex, outline, toonOf } from '../core.js';
import { DOOR } from '../data/bossEntrances.js';

export function createBossDoor({ scene, gate, groundY, zone }) {
  const holder = new THREE.Group(), yaw = Math.atan2(-gate.ux, -gate.uz); let parts = null, shown = true, lit = 0, want = 0, t = 0;
  holder.position.set(gate.x, groundY(gate.x, gate.z), gate.z); holder.rotation.y = yaw; holder.scale.setScalar(DOOR.scale); scene.add(holder);
  const glows = [];
  new GLTFLoader().load(DOOR.url, file => {
    const root = file.scene, touch = DOOR.touch[zone] || {}, lamps = [];
    root.traverse(o => {
      if (!o.isMesh) return; o.userData.painted = true;   // js/game/start.js leaves it alone
      if (o.material.name === 'Beyond') { o.visible = false; return; }   // the black behind it stays off: you see the real room as the leaves swing
      if (o.material.name === 'Witchlight') { o.material = o.material.clone(); o.material.emissive ??= new THREE.Color(); lamps.push(o.material); o.material.userData.full = o.material.emissive.clone(); return; }
      o.material = toonOf(o.material); if (touch.tint) o.material.color.multiply(new THREE.Color(touch.tint));
      if (o.material.map) { o.material.emissiveMap = o.material.map; o.material.emissive.set('#3a3a44'); }
      o.castShadow = true; o.receiveShadow = true;
    });
    outline(root, .035);
    for (const s of [-1, 1]) { const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(.5, 1.25, 1.1), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); g.position.set(s * 3.42, 3.38, -.2); g.scale.setScalar(2.6); root.add(g); glows.push(g); }
    holder.add(root); parts = { L: root.getObjectByName('LeafL'), R: root.getObjectByName('LeafR'), lamps }; api.root = root;
  }, undefined, () => console.warn('The boss door did not load'));
  const api = {
    root: null, holder, yaw,
    show(on) { shown = on; holder.visible = on; }, get shown() { return shown; },
    ready(on) { want = on ? 1 : 0; },
    // the leaves swing inward, heavy at first
    open(k) { if (!parts) return; const a = DOOR.angle * k; parts.L.rotation.y = a; parts.R.rotation.y = -a; },
    // a spot in front of the door: side = along it, out = toward the hero who comes
    spot(side, out, y = 0) { const c = Math.cos(yaw), s = Math.sin(yaw); return [gate.x + side * c + out * s, holder.position.y + y, gate.z - side * s + out * c]; },
    update(dt) {
      t += dt; lit += (want - lit) * Math.min(1, dt * 2.5); if (!parts || !shown) return;
      const v = DOOR.lamps.asleep + (DOOR.lamps.ready - DOOR.lamps.asleep) * lit * (.9 + .1 * Math.sin(t * 3.1));
      for (const m of parts.lamps) { m.emissiveIntensity = v; } for (const g of glows) g.material.opacity = .62 * lit * (.88 + .12 * Math.sin(t * 3.1));
    },
  };
  return api;
}
