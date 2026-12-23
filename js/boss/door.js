// THE BOSS DOOR: one door for every major boss room (assets/models/blender/boss_door.glb). It stands where the last gate of a dungeon
// is. Looks only: when it opens and what comes after is js/boss/entrance.js. Numbers and zone touches: js/data/bossEntrances.js.
//   const door = createBossDoor({ scene, gate, groundY, zone });   gate = { x, z, ux, uz } (u = the way in)
//   door.show(on)  door.ready(on)  door.open(0..1)  door.update(dt)  door.root (null until the model is here)
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { glowTex } from '../core.js';
import { doorPaint, inkLine, prepare } from './doorPaint.js';
import { DOOR } from '../data/bossEntrances.js';

// the arch the leaves close (half of it, like `inner` in tools/atelier/boss_door.py), as one closed outline
const HALF = [[2.26, 0], [2.28, .72], [2.29, 1.42], [2.29, 2.1], [2.27, 2.72], [2.13, 3.3], [1.74, 3.88], [1.09, 4.3], [.36, 4.72]], OPENING = [...HALF, [0, 4.95], ...HALF.map(([x, y]) => [-x, y]).reverse()];

export function createBossDoor({ scene, gate, groundY, zone }) {
  const holder = new THREE.Group(), yaw = Math.atan2(-gate.ux, -gate.uz); let parts = null, shown = true, lit = 0, want = 0, t = 0;
  holder.position.set(gate.x, groundY(gate.x, gate.z), gate.z); holder.rotation.y = yaw; holder.scale.setScalar(DOOR.scale); scene.add(holder);
  const glows = [], touchOf = DOOR.touch[zone] || {};
  new GLTFLoader().load(DOOR.url, file => {
    const root = file.scene, touch = DOOR.touch[zone] || {}, lamps = [], inks = [], ink0 = inkLine(.024); let paint = null;
    root.traverse(o => {
      if (!o.isMesh) return; o.userData.painted = true;   // js/game/start.js leaves it alone
      if (o.material.name === 'Beyond') { o.visible = false; return; }   // the black behind it stays off: you see the real room as the leaves swing
      if (o.material.name === 'Witchlight') { o.material = o.material.clone(); o.material.emissive ??= new THREE.Color(); lamps.push(o.material); o.material.toneMapped = false; return; }
      const { painted, line } = prepare(o.geometry); o.geometry = painted; paint ??= doorPaint(o.material, touch.tint); o.material = paint;
      o.castShadow = true; o.receiveShadow = true; const ink = new THREE.Mesh(line, ink0); ink.userData.ol = true; ink.userData.painted = true; ink.raycast = () => {}; inks.push([o, ink]);
    });
    for (const [o, ink] of inks) o.add(ink);
    // dark stone behind the frame, so nothing shines through between the frame and the leaves; and the black behind shut leaves
    const jamb = new THREE.Shape(OPENING.map(([x, y]) => new THREE.Vector2(x * 1.24, y * 1.06))), hole = new THREE.Path(OPENING.map(([x, y]) => new THREE.Vector2(x * .945, y * .975))); jamb.holes.push(hole);
    const night = new THREE.MeshBasicMaterial({ color: '#150f26', side: THREE.DoubleSide }), back = new THREE.Mesh(new THREE.ExtrudeGeometry(jamb, { depth: .85, bevelEnabled: false }).translate(0, 0, -1.2), night); back.userData.painted = true; root.add(back);
    const shut = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(OPENING.map(([x, y]) => new THREE.Vector2(x, y)))).translate(0, 0, -.5), night); shut.userData.painted = true; root.add(shut);
    // the witch light in the eyes and the keyhole glows in every zone, whatever that zone's bloom does
    for (const n of ['LeafL', 'LeafR']) {
      const leaf = root.getObjectByName(n), P = []; leaf.traverse(o => { if (o.isMesh && o.material.name === 'Witchlight') { const q = o.geometry.attributes.position; for (let i = 0; i < q.count; i++) P.push([q.getX(i), q.getY(i), q.getZ(i)]); } });
      for (const near of [true, false]) { const L = P.filter(p => Math.abs(p[0]) < 1.65 === near); if (!L.length) continue; const mid = i => (Math.min(...L.map(p => p[i])) + Math.max(...L.map(p => p[i]))) / 2;
        const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(...DOOR.lamps.halo), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); g.position.set(mid(0), mid(1), .85); g.scale.set(near ? 2.1 : 1.5, near ? 2.7 : 1.9, 1); leaf.add(g); glows.push(g); }
    }
    api.shut = shut;
    for (const s of [-1, 1]) { const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(.5, 1.25, 1.1), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); g.position.set(s * 3.42, 3.38, -.2); g.scale.setScalar(2.6); root.add(g); glows.push(g); }
    holder.add(root); parts = { L: root.getObjectByName('LeafL'), R: root.getObjectByName('LeafR'), lamps }; api.root = root; api.loaded = true;
  }, undefined, () => { api.loaded = true; console.warn('The boss door did not load'); });
  const api = {
    root: null, holder, yaw, loaded: false,
    // under the loading screen: drawn once, wherever the camera looks
    warm(on) { holder.visible = on || shown; holder.traverse(o => { o.frustumCulled = !on; }); },
    show(on) { shown = on; holder.visible = on; }, get shown() { return shown; },
    ready(on) { want = on ? 1 : 0; },
    // the leaves swing inward, heavy at first
    open(k) { if (!parts) return; const a = DOOR.angle * k; parts.L.rotation.y = a; parts.R.rotation.y = -a; api.shut.visible = k < .015; },
    // VESPERLOCK: the leaves are his wings, so they go when he wakes, and the arch sinks into the ground (k = 0 standing, 1 gone)
    leaves(on) { if (!parts) return; parts.L.visible = parts.R.visible = on; api.shut.visible = on; },
    sink(k) { holder.position.y = groundY(gate.x, gate.z) - 6.4 * DOOR.scale * k; holder.visible = shown && k < .999; },
    // a spot in front of the door: side = along it, out = toward the hero who comes
    spot(side, out, y = 0) { const c = Math.cos(yaw), s = Math.sin(yaw); return [gate.x + side * c + out * s, holder.position.y + y, gate.z - side * s + out * c]; },
    update(dt) {
      t += dt; lit += (want - lit) * Math.min(1, dt * 2.5); if (!parts || !shown) return;
      const v = DOOR.lamps.asleep + (DOOR.lamps.ready - DOOR.lamps.asleep) * lit * (.9 + .1 * Math.sin(t * 3.1));
      for (const m of parts.lamps) { m.emissiveIntensity = v; } for (const g of glows) g.material.opacity = .62 * (touchOf.halo ?? 1) * lit * (.88 + .12 * Math.sin(t * 3.1));
    },
  };
  return api;
}
