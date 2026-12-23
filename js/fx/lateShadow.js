// YOU, TWO SECONDS AGO: a dark copy of a hero that does what he did, a little later. Drawing and memory only (js/boss/hitch.js says whom it hits).
// It remembers every bone, so walking, swinging and jumping come back exactly.
import * as T from 'three';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { toonRamp } from '../core.js';
export function lateShadow(scene, player, st, { late = 2, color = '#2a0b30', glow = '#5a0c34' } = {}) {
  const kept = []; player.traverse(o => { kept.push([o, o.userData]); o.userData = {}; });                       // three.js copies userData as text, and the hero's points back at itself
  let body; try { body = SkeletonUtils.clone(player); } finally { for (const [o, u] of kept) o.userData = u; } const A = [], B = []; body.name = 'lateShadow'; player.traverse(o => A.push(o)); body.traverse(o => B.push(o));
  const skin = new T.MeshToonMaterial({ gradientMap: toonRamp, color, emissive: glow, emissiveIntensity: .8, transparent: true, opacity: 0, depthWrite: true }), pairs = [];
  A.forEach((a, i) => { const b = B[i]; if (!b) return; if (a.isBone) pairs.push([a, b]); if (b.isLight || b.isSprite || b.isPoints || a.name === 'footRing' || a.userData?.ol) { b.visible = false; if (b.isLight) b.intensity = 0; return; } if (b.isMesh) { b.material = skin; b.castShadow = true; b.userData = { painted: true }; } });
  scene.add(body); const log = [], S = { body, x: player.position.x, z: player.position.z, turn: player.rotation.y, late, gone: false, age: 0 }; let clock = 0, spun = 0, was = 0, jumped = false;
  const put = (e, f, k) => { S.x = e.x + (f.x - e.x) * k; S.z = e.z + (f.z - e.z) * k; S.turn = f.turn; body.position.set(S.x + S.dx, e.y + (f.y - e.y) * k, S.z + S.dz); body.rotation.set(0, f.turn, 0); pairs.forEach(([, b], i) => { const o = i * 7; b.position.set(f.q[o], f.q[o + 1], f.q[o + 2]); b.quaternion.set(f.q[o + 3], f.q[o + 4], f.q[o + 5], f.q[o + 6]); }); };
  S.dx = S.dz = 0;
  // one frame. Gives back what the shadow does right now: a list of 'swing' | 'spin' | 'land'
  S.update = dt => {
    clock += dt; S.age += dt; const done = []; let act = null; if (st.swing > was + .05) act = 'swing'; was = st.swing || 0; if (st.spin > 0) { spun -= dt; if (spun <= 0) { spun = .35; act = 'spin'; } } else spun = 0; if (jumped && !st.jump) act = 'land'; jumped = !!st.jump;
    const q = new Float32Array(pairs.length * 7); pairs.forEach(([a], i) => { const o = i * 7; q[o] = a.position.x; q[o + 1] = a.position.y; q[o + 2] = a.position.z; q[o + 3] = a.quaternion.x; q[o + 4] = a.quaternion.y; q[o + 5] = a.quaternion.z; q[o + 6] = a.quaternion.w; });
    log.push({ t: clock, x: player.position.x, y: player.position.y, z: player.position.z, turn: player.rotation.y, act, q }); const at = clock - S.late; while (log.length > 2 && log[1].t <= at) { const e = log.shift(); if (e.act) done.push(e.act); }
    if (log[0].t <= at && log[1]) put(log[0], log[1], (at - log[0].t) / Math.max(1e-4, log[1].t - log[0].t)); else put(log[0], log[0], 0);
    S.x += S.dx; S.z += S.dz; const k = Math.exp(-dt * 2.2); S.dx *= k; S.dz *= k; skin.opacity = Math.max(0, S.gone ? skin.opacity - dt * 2.4 : Math.min(.93, S.age * 1.6)); return done;
  };
  S.dispose = () => { body.removeFromParent(); skin.dispose(); }; S.faded = () => S.gone && skin.opacity <= 0; return S;
}
