// RUNS: how a dungeon run looks: the gates (basalt posts with molten iron bars that sink into the floor when they
// open, glowing runes red = sealed / gold = open, a hot seal line across the floor), chevrons that point the way on,
// the arrival flash, the elite-room warning, the treasure chest (the Meshy chest, its lid swings open) and the room
// pips on the top bar. Rules live in js/runs/runDirector.js; this file only draws what it is told.
import * as THREE from 'three';
import { toonRamp, glowTex, OUTLINE_COL } from '../core.js';
import { loadChest, splitAtSeam, SEAM, OPEN_ANGLE } from '../chestStage.js';

const BARS = 6, ease = k => k * k * (3 - 2 * k);
const RED = new THREE.Color(2.6, .5, .12), GOLD = new THREE.Color(2.2, 1.6, .45);

export function createRunLooks({ scene, layout, groundY, burst, ringFx, sfx }) {
  const gates = layout.gates, n = gates.length;
  const ink = new THREE.MeshBasicMaterial({ color: OUTLINE_COL, side: THREE.BackSide });
  const toon = (color, extra = {}) => new THREE.MeshToonMaterial({ color, gradientMap: toonRamp, ...extra });
  const inst = (geo, mat, count, shadow = false) => { const m = new THREE.InstancedMesh(geo, mat, count); m.castShadow = shadow; m.frustumCulled = false; scene.add(m); return m; };
  // ---------- gates: shared instanced pieces for every gate ----------
  const postGeo = new THREE.CylinderGeometry(.62, .7, 3.4, 6).translate(0, 1.7, 0), capGeo = new THREE.CylinderGeometry(.78, .66, .32, 6).translate(0, 3.5, 0);
  const posts = inst(postGeo, toon('#3f2739'), n * 2, true), postInk = inst(postGeo, ink, n * 2);
  const caps = inst(capGeo, toon('#d98a3e', { emissive: '#3a1a06' }), n * 2, true), capInk = inst(capGeo, ink, n * 2);
  const runeGeo = new THREE.OctahedronGeometry(.26).scale(1, 1.5, .5), runes = inst(runeGeo, new THREE.MeshBasicMaterial({ toneMapped: false }), n * 2);
  const barGeo = new THREE.CylinderGeometry(.09, .09, 2.6, 8).translate(0, 1.3, 0), tipGeo = new THREE.ConeGeometry(.17, .42, 6).translate(0, 2.78, 0);
  const bars = inst(barGeo, toon('#4a2a30', { emissive: '#ff4810', emissiveIntensity: .55 }), n * BARS, true), barInk = inst(barGeo, ink, n * BARS);
  const tips = inst(tipGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1, .25), toneMapped: false }), n * BARS);
  const glowMat = () => new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const seal = inst(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), glowMat(), n);
  const o = new THREE.Object3D(), inkScale = 1.06;
  const G = gates.map(g => ({ g, h: 0, target: 0, yaw: Math.atan2(g.nx, g.nz) }));
  const col = new THREE.Color();
  function placeGate(k) {
    const { g, h, yaw } = G[k], y = groundY(g.x, g.z), e = ease(h);
    for (let s = 0; s < 2; s++) {
      const off = (s ? 1 : -1) * (g.w / 2 + .75), x = g.x + g.nx * off, z = g.z + g.nz * off;
      o.position.set(x, y - .05, z); o.rotation.set(0, yaw, 0); o.scale.set(1, 1, 1); o.updateMatrix();
      posts.setMatrixAt(k * 2 + s, o.matrix); caps.setMatrixAt(k * 2 + s, o.matrix);
      o.scale.set(inkScale, 1.02, inkScale); o.updateMatrix(); postInk.setMatrixAt(k * 2 + s, o.matrix); capInk.setMatrixAt(k * 2 + s, o.matrix);
      // rune on the camera side of the post, near the top
      o.position.set(x + g.ux * 0 + 0, y + 2.6, z + .64); o.scale.set(1, 1, 1); o.rotation.set(0, 0, 0); o.updateMatrix(); runes.setMatrixAt(k * 2 + s, o.matrix);
      runes.setColorAt(k * 2 + s, col.copy(RED).lerp(GOLD, e));
    }
    for (let b = 0; b < BARS; b++) {
      const off = (b - (BARS - 1) / 2) * (g.w / BARS), x = g.x + g.nx * off, z = g.z + g.nz * off, by = y - e * 3.1 - (b % 2) * .08;
      o.position.set(x, by, z); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); o.updateMatrix(); bars.setMatrixAt(k * BARS + b, o.matrix); tips.setMatrixAt(k * BARS + b, o.matrix);
      o.scale.set(1.5, 1.01, 1.5); o.updateMatrix(); barInk.setMatrixAt(k * BARS + b, o.matrix);
    }
    o.position.set(g.x, y + .03, g.z); o.rotation.set(0, yaw, 0); const sv = 1 - e; o.scale.set(Math.max(.001, (g.w + 1.4) * (.6 + .4 * sv)), 1, Math.max(.001, 1.3 * sv)); o.updateMatrix(); seal.setMatrixAt(k, o.matrix);
    seal.setColorAt(k, col.copy(RED).multiplyScalar(.5 + .2 * sv));
    for (const m of [posts, postInk, caps, capInk, runes, bars, barInk, tips, seal]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  }
  for (let k = 0; k < n; k++) placeGate(k);

  // ---------- temporary effects (chevrons, arrival flash, elite warning) ----------
  const temp = [];
  const chevGeo = (() => { const s = new THREE.Shape(); s.moveTo(-.9, 0); s.lineTo(0, -.7); s.lineTo(.9, 0); s.lineTo(.9, .38); s.lineTo(0, -.32); s.lineTo(-.9, .38); s.closePath(); return new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2); })();
  function chevrons(k) {
    const g = gates[k]; if (!g) return;
    for (let i = 0; i < 3; i++) {
      const m = new THREE.Mesh(chevGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, .85, .2), transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
      const d = 1.6 + i * 1.3; m.position.set(g.x + g.ux * d, groundY(g.x, g.z) + .04, g.z + g.uz * d); m.rotation.y = Math.atan2(g.ux, g.uz) + Math.PI; m.userData.gate = k;
      scene.add(m); temp.push({ m, t: 0, life: 9, upd: (q, t) => { const p = (t * 1.4 - i * .3) % 1.4; q.m.material.opacity = Math.max(0, Math.sin(Math.max(0, p) / 1.4 * Math.PI)) * .85 * Math.min(1, (q.life - q.t) / 2); } });
    }
  }
  function sprite(x, y, z, color, sx, sy, life, upd) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    s.position.set(x, y, z); s.scale.set(sx, sy, 1); scene.add(s); temp.push({ m: s, t: 0, life, upd }); return s;
  }

  // ---------- treasure chest ----------
  let chest = null;
  function makeChest(x, z, yaw) {
    const root = new THREE.Group(); root.position.set(x, groundY(x, z), z); root.rotation.y = yaw; scene.add(root);
    const hinge = new THREE.Group(), glow = sprite(x, 1.3, z, new THREE.Color(1.6, 1.1, .35), 3.2, 3.2, 1e9, (q, t) => { q.m.material.opacity = chest?.open ? .9 : .45 + .25 * Math.sin(t * 2.6); });
    const shaft = sprite(x, 3.2, z, new THREE.Color(1.3, .9, .3), 1.4, 7, 1e9, (q, t) => { q.m.material.opacity = chest?.open ? Math.max(0, .8 - (t - chest.openT) * .25) : .22 + .1 * Math.sin(t * 2.6); });
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.25, 1.45, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: .6, depthWrite: false, toneMapped: false }));
    ring.position.set(x, root.position.y + .04, z); scene.add(ring);
    chest = { root, hinge, glow, shaft, ring, open: false, openT: 0, t: 0, ready: false };
    const mine = chest;
    loadChest().then(src => {
      if (chest !== mine) return;
      const m = src.clone(true); m.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(m), size = box.getSize(new THREE.Vector3()), mid = box.getCenter(new THREE.Vector3());
      const k = 1.5 / Math.max(size.x, size.z), holder = new THREE.Group(); holder.scale.setScalar(k); holder.position.set(-mid.x * k, -box.min.y * k, -mid.z * k); root.add(holder);
      const seamY = box.min.y + size.y * SEAM;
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
  }
  function dropChest() {
    if (!chest) return;
    scene.remove(chest.root, chest.ring, chest.glow, chest.shaft);
    for (const q of [chest.glow, chest.shaft]) { const i = temp.findIndex(e => e.m === q); if (i >= 0) temp.splice(i, 1); }
    chest = null;
  }

  // ---------- top-bar pips (one per room) ----------
  let pips = null;
  const ICON = { fight: '⚔', horde: '⚔', elite: '★', treasure: '◆', boss: '☠' };
  function progress(cur, states, types) {
    if (!pips) {
      pips = document.createElement('span'); pips.id = 'runPips'; pips.className = 'chip';
      const top = document.getElementById('wave'); top?.after(pips);
    }
    pips.innerHTML = types.map((t, i) => `<i class="${t} ${i === cur ? 'now' : states[i] === 'cleared' ? 'done' : ''}" title="${t}">${ICON[t] || '•'}</i>`).join('<b></b>');
  }

  let time = 0, glyph = null;
  return {
    gate(k, open, instant) {
      const G0 = G[k]; G0.target = open ? 1 : 0;
      if (!open) for (let i = temp.length - 1; i >= 0; i--) if (temp[i].m.userData.gate === k) { scene.remove(temp[i].m); temp.splice(i, 1); }   // sealed again: no arrows
      if (instant) { G0.h = G0.target; placeGate(k); return; }
      const g = gates[k], y = groundY(g.x, g.z);
      burst(g.x, 1.2, g.z, open ? new THREE.Color(2.4, 1.5, .4) : new THREE.Color(2.6, .6, .15), open ? 26 : 16);
      ringFx(g.x, g.z, .4, g.w * .9, open ? new THREE.Color(2.2, 1.5, .4) : new THREE.Color(2.4, .5, .12), .6, y + .1);
    },
    cleared(i) { chevrons(i); },
    progress,
    arrive(x, z) {
      const y = groundY(x, z);
      // the arrival glyph stays on the floor where you came in (the way back is the portal home after the boss)
      if (!glyph) {
        glyph = new THREE.Group(); glyph.position.set(x, y + .03, z); scene.add(glyph);
        const ringM = c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .7, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending });
        glyph.add(new THREE.Mesh(new THREE.RingGeometry(1.55, 1.7, 48).rotateX(-Math.PI / 2), ringM(new THREE.Color(1.6, .7, 1.5))));
        glyph.add(new THREE.Mesh(new THREE.RingGeometry(1.1, 1.18, 6).rotateX(-Math.PI / 2), ringM(new THREE.Color(1.8, 1, .4))));
        const inner = new THREE.Mesh(new THREE.CircleGeometry(1.5, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: glowTex, color: new THREE.Color(.9, .35, .9), transparent: true, opacity: .35, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
        glyph.add(inner);
      }
      ringFx(x, z, .3, 4.5, new THREE.Color(2.4, 1.2, .4), 1.1, y + .1); ringFx(x, z, .3, 2.6, new THREE.Color(1.8, .6, 1.6), .8, y + .12);
      burst(x, 1, z, new THREE.Color(2.2, 1.2, .6), 30);
      sprite(x, 3, z, new THREE.Color(1.6, .9, 1.4), 2.2, 9, 2.2, (q, t) => { const k = q.t / q.life; q.m.material.opacity = (1 - k) * .9; q.m.scale.x = 2.2 * (1 - k * .6); });
    },
    eliteWarn(x, z, r) {
      const y = groundY(x, z);
      ringFx(x, z, r * .2, r * 1.05, new THREE.Color(2.6, .35, .8), 1.4, y + .1); ringFx(x, z, r * .1, r * .7, new THREE.Color(2.8, 1.2, .3), 1, y + .12);
      sfx('eliteSpawn');
    },
    chest: makeChest,
    chestOpen() {
      if (!chest) return; chest.open = true; chest.openT = time;
      const p = chest.root.position; burst(p.x, 1.1, p.z, new THREE.Color(2.6, 2, .7), 40); ringFx(p.x, p.z, .4, 5, new THREE.Color(2.4, 1.8, .5), .9, p.y + .1);
    },
    reset() {
      for (const q of temp) scene.remove(q.m); temp.length = 0; dropChest();
    },
    update(dt, t) {
      time = t;
      for (let k = 0; k < n; k++) { const G0 = G[k]; if (G0.h !== G0.target) { G0.h += Math.sign(G0.target - G0.h) * Math.min(Math.abs(G0.target - G0.h), dt / (G0.target ? 1.1 : .35)); placeGate(k); } }
      // runes and seal breathe
      runes.material.color.setScalar(.85 + .15 * Math.sin(t * 3)); seal.material.opacity = .75 + .25 * Math.sin(t * 4);
      if (glyph) { glyph.children[1].rotation.y = t * .4; glyph.children[0].material.opacity = .5 + .2 * Math.sin(t * 2); }
      for (let i = temp.length - 1; i >= 0; i--) { const q = temp[i]; q.t += dt; q.upd(q, t); if (q.t >= q.life) { scene.remove(q.m); temp.splice(i, 1); } }
      if (chest) {
        const c = chest; c.t += dt;
        if (c.open) { const k = Math.min(1, (t - c.openT) / .8), lift = ease(Math.max(0, (k - .25) / .75)); c.hinge.rotation.x = -OPEN_ANGLE * (1 - Math.pow(1 - lift, 3)); c.root.rotation.z = k < .3 ? Math.sin(k * 80) * .04 : 0; c.ring.material.opacity = Math.max(0, .6 - (t - c.openT) * .3); }
        else { c.hinge.rotation.x = -.04 * (1 + Math.sin(t * 2.4)); c.ring.scale.setScalar(1 + .06 * Math.sin(t * 3)); }
      }
    },
  };
}
