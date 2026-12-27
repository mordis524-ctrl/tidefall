// RUNS: how a dungeon run looks: the gates (basalt posts with molten iron bars that sink into the floor when they
// open, glowing runes red = sealed / gold = open, a hot seal line across the floor), chevrons that point the way on,
// the arrival flash, the elite-room warning, the treasure chest (the Meshy chest, its lid swings open) and the room
// pips on the top bar. Rules live in js/runs/runDirector.js; this file only draws what it is told.
import * as THREE from 'three';
import { toonRamp, glowTex, OUTLINE_COL } from '../core.js';
import { createLootChest } from '../fx/lootChest.js';   // the chest itself (shared with the boss treasure)
import { icon } from '../ui/icons.js';   // ICONS: room pip glyphs
import { NEW } from '../data/newLooks.js';
import { carvedPost } from './gateTops.js';   // GATE TOPS: the carved posts
import { GATE_LOOKS } from '../data/runs.js';   // LEVEL WALLS: gate and arrow colors are settings now (repaint per run)

const BARS = 6, ease = k => k * k * (3 - 2 * k);
const RED = new THREE.Color(2.6, .5, .12), GOLD = new THREE.Color(2.2, 1.6, .45);

export function createRunLooks({ scene, layout, groundY, burst, ringFx, sfx, gateLook = 'ember' }) {
  const GL = GATE_LOOKS[gateLook] || GATE_LOOKS.ember;
  const gates = layout.gates, n = gates.length;
  const ink = new THREE.MeshBasicMaterial({ color: OUTLINE_COL, side: THREE.BackSide });
  const toon = (color, extra = {}) => new THREE.MeshToonMaterial({ color, gradientMap: toonRamp, ...extra });
  const inst = (geo, mat, count, shadow = false) => { const m = new THREE.InstancedMesh(geo, mat, count); m.castShadow = shadow; m.frustumCulled = false; scene.add(m); return m; };
  // ---------- gates: shared instanced pieces for every gate ----------
  const postGeo = new THREE.CylinderGeometry(.62, .7, 3.4, 6).translate(0, 1.7, 0), capGeo = new THREE.CylinderGeometry(.78, .66, .32, 6).translate(0, 3.5, 0);
  // GATE TOPS: `still` parts stand as they are; `blown` = the plain post's ink line, the same shape a little bigger
  const carved = NEW.gateTops ? carvedPost(GL) : null, still = [], blown = [];
  if (carved) {
    still.push(inst(carved.solid, toon('#ffffff', { vertexColors: true }), n * 2, true), inst(carved.ink, ink, n * 2), inst(carved.glow, new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), n * 2));
  } else {
    still.push(inst(postGeo, toon(GL.post), n * 2, true), inst(capGeo, toon(GL.cap, { emissive: GL.capGlow }), n * 2, true)); blown.push(inst(postGeo, ink, n * 2), inst(capGeo, ink, n * 2));
  }
  const runeGeo = new THREE.OctahedronGeometry(.26).scale(1, 1.5, .5), runes = inst(runeGeo, new THREE.MeshBasicMaterial({ toneMapped: false }), n * 2);
  const barGeo = new THREE.CylinderGeometry(.09, .09, 2.6, 8).translate(0, 1.3, 0), tipGeo = new THREE.ConeGeometry(.17, .42, 6).translate(0, 2.78, 0);
  const bars = inst(barGeo, toon(GL.bar, { emissive: GL.barGlow, emissiveIntensity: .55 }), n * BARS, true), barInk = inst(barGeo, ink, n * BARS);
  const tips = inst(tipGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(...GL.tip), toneMapped: false }), n * BARS);
  const glowMat = () => new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const seal = inst(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), glowMat(), n);
  const o = new THREE.Object3D(), inkScale = 1.06;
  const G = gates.map(g => ({ g, h: 0, target: 0, yaw: Math.atan2(g.nx, g.nz) }));
  const col = new THREE.Color();
  function placeGate(k) {
    if (G[k].hidden) {   // BOSS DOOR: the door stands here instead
      o.position.set(gates[k].x, -50, gates[k].z); o.scale.setScalar(.0001); o.updateMatrix();
      for (let s = 0; s < 2; s++) for (const m of [...still, ...blown, runes]) m.setMatrixAt(k * 2 + s, o.matrix);
      for (let b = 0; b < BARS; b++) for (const m of [bars, barInk, tips]) m.setMatrixAt(k * BARS + b, o.matrix);
      seal.setMatrixAt(k, o.matrix); for (const m of [...still, ...blown, runes, bars, barInk, tips, seal]) m.instanceMatrix.needsUpdate = true; return;
    }
    const { g, h, yaw } = G[k], y = groundY(g.x, g.z), e = ease(h);
    for (let s = 0; s < 2; s++) {
      const off = (s ? 1 : -1) * (g.w / 2 + .75), x = g.x + g.nx * off, z = g.z + g.nz * off;
      o.position.set(x, y - .05, z); o.rotation.set(0, carved ? 0 : yaw, 0); o.scale.set(1, 1, 1); o.updateMatrix();   // carved tops all face the camera the same way
      for (const m of still) m.setMatrixAt(k * 2 + s, o.matrix);
      o.scale.set(inkScale, 1.02, inkScale); o.updateMatrix(); for (const m of blown) m.setMatrixAt(k * 2 + s, o.matrix);
      // rune on the camera side of the post, near the top
      o.position.set(x + g.ux * 0 + 0, y + (carved ? 2.3 : 2.6), z + .64); o.scale.set(1, 1, 1); o.rotation.set(0, 0, 0); if (NEW.openKeep) { o.position.set(x, y + (carved ? 2.3 : 2.6), z); o.scale.set(1, 1, 5.6); o.rotation.set(0, Math.atan2(g.ux, g.uz), 0); }/* OPENCAM: seen from both sides of the gate */ o.updateMatrix(); runes.setMatrixAt(k * 2 + s, o.matrix);
      runes.setColorAt(k * 2 + s, col.copy(RED).lerp(GOLD, e));
    }
    for (let b = 0; b < BARS; b++) {
      const off = (b - (BARS - 1) / 2) * (g.w / BARS), x = g.x + g.nx * off, z = g.z + g.nz * off, by = y - e * 3.1 - (b % 2) * .08;
      o.position.set(x, by, z); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); if (g.path?.def.stair && e > .95) o.position.y = -400; /* NEWKEEP: bars that sank into a stair would hang out of its underside */ o.updateMatrix(); bars.setMatrixAt(k * BARS + b, o.matrix); tips.setMatrixAt(k * BARS + b, o.matrix);
      o.scale.set(1.5, 1.01, 1.5); o.updateMatrix(); barInk.setMatrixAt(k * BARS + b, o.matrix);
    }
    o.position.set(g.x, y + .03, g.z); o.rotation.set(0, yaw, 0); const sv = 1 - e; o.scale.set(Math.max(.001, (g.w + 1.4) * (.6 + .4 * sv)), 1, Math.max(.001, 1.3 * sv)); o.updateMatrix(); seal.setMatrixAt(k, o.matrix);
    seal.setColorAt(k, col.copy(RED).multiplyScalar(.5 + .2 * sv));
    for (const m of [...still, ...blown, runes, bars, barInk, tips, seal]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  }
  if (GL.bare) for (const m of [...still, ...blown]) m.removeFromParent();          // NEWKEEP: its posts are part of the stones
  for (let k = 0; k < n; k++) placeGate(k);

  // ---------- temporary effects (chevrons, arrival flash, elite warning) ----------
  const temp = [];
  const chevGeo = (() => { const s = new THREE.Shape(); s.moveTo(-.9, 0); s.lineTo(0, -.7); s.lineTo(.9, 0); s.lineTo(.9, .38); s.lineTo(0, -.32); s.lineTo(-.9, .38); s.closePath(); return new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2); })();
  // ARROWS (Dec 21): a trail of chevrons from the middle of the cleared room, through gate k and on into the corridor, every
  // one pointing along the path to the next room (u = room k -> room k + 1; the chevron's tip is its local +z, so the
  // yaw is atan2(ux, uz); it used to add half a turn, which pointed them back at the room you just cleared).
  // They stay until the hero walks into the next room (entered), then fade. Color: GL.arrow (js/data/runs.js).
  const arrowCol = new THREE.Color(...(GL.arrow || [1.5, .85, .2]));
  function chevrons(k) {
    const g = gates[k]; if (!g) return;
    // from near the room's centre (past the treasure chest) to 3.3 m beyond the gate, one chevron every 1.45 m
    const R = layout.rooms[k], D = Math.hypot(g.x - R.c[0], g.z - R.c[1]), s0 = R.type === 'treasure' ? Math.min(R.rx, R.rz) * .3 + 1.5 : 1.5;
    const yaw = Math.atan2(g.ux, g.uz), N = Math.max(4, Math.floor((D + 3.3 - s0) / 1.45) + 1);
    for (let i = 0; i < N; i++) {
      const m = new THREE.Mesh(chevGeo, new THREE.MeshBasicMaterial({ color: arrowCol, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
      const d = D + 3.3 - (N - 1 - i) * 1.45, x = g.x + g.ux * (d - D), z = g.z + g.uz * (d - D);   // d = distance from the room centre
      m.position.set(x, groundY(x, z) + .04, z); m.rotation.y = yaw; m.userData.gate = k;
      // a pulse that runs along the trail toward the next room
      scene.add(m); temp.push({ m, t: 0, life: Infinity, gate: k, upd: (q, t) => { const p = ((t * .9 - i * .09) % 1 + 1) % 1; q.m.material.opacity = (.25 + .65 * Math.sin(p * Math.PI) ** 2) * Math.min(1, q.t / .4, (q.life - q.t) / .8); } });
    }
  }
  function sprite(x, y, z, color, sx, sy, life, upd) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    s.position.set(x, y, z); s.scale.set(sx, sy, 1); scene.add(s); temp.push({ m: s, t: 0, life, upd }); return s;
  }

  // ---------- treasure chest (js/fx/lootChest.js) ----------
  const chest = createLootChest({ scene, groundY, burst, ringFx });

  // ---------- top-bar pips (one per room) ----------
  let pips = null;
  const ICON = { fight: 'sword', horde: 'sword', elite: 'star', treasure: 'chest', boss: 'skull' };   // js/ui/icons.js names
  function progress(cur, states, types) {
    if (!pips) {
      pips = document.createElement('span'); pips.id = 'runPips'; pips.className = 'chip';
      const top = document.getElementById('wave'); top?.after(pips);
    }
    pips.innerHTML = types.map((t, i) => `<i class="${t} ${i === cur ? 'now' : states[i] === 'cleared' ? 'done' : ''}" title="${t}">${icon(ICON[t] || 'diamond')}</i>`).join('<b></b>');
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
    hideGate(k, on) { if (!G[k] || !!G[k].hidden === on) return; G[k].hidden = on; placeGate(k); },
    // the hero walked into room i: the arrows that led here (gate i - 1) fade out
    entered(i) { for (const q of temp) if (q.gate === i - 1 && q.life === Infinity) q.life = q.t + .8; },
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
    chest: (x, z, yaw) => chest.make(x, z, yaw),
    chestOpen: () => chest.open(),
    reset() {
      for (const q of temp) scene.remove(q.m); temp.length = 0; chest.remove();
    },
    update(dt, t) {
      time = t;
      for (let k = 0; k < n; k++) { const G0 = G[k]; if (G0.h !== G0.target) { G0.h += Math.sign(G0.target - G0.h) * Math.min(Math.abs(G0.target - G0.h), dt / (G0.target ? 1.1 : .35)); placeGate(k); } }
      // runes and seal breathe
      runes.material.color.setScalar(.85 + .15 * Math.sin(t * 3)); seal.material.opacity = .75 + .25 * Math.sin(t * 4);
      if (glyph) { glyph.children[1].rotation.y = t * .4; glyph.children[0].material.opacity = .5 + .2 * Math.sin(t * 2); }
      for (let i = temp.length - 1; i >= 0; i--) { const q = temp[i]; q.t += dt; q.upd(q, t); if (q.t >= q.life) { scene.remove(q.m); temp.splice(i, 1); } }
      chest.update(dt, t);
    },
  };
}
