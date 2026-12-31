// HITS THAT LAND: the enemy flashes and leans back, the picture holds, and heavy hits break off a normal enemy's attack.
// Numbers: js/data/hitFeel.js. Switch for the looks: `hitFeel` in js/data/newLooks.js.
import { NEW } from '../data/newLooks.js';
import { HIT_FEEL, HIT_LOOK, INTERRUPT, WEIGHTS, canInterrupt } from '../data/hitFeel.js';
import { graphics } from '../graphics/preferences.js';
import { sfx } from '../audio.js';
import { coop } from '../coop/state.js';   // CO-OP
import * as THREE from 'three';
import { createContactBursts } from '../fx/contactBurst.js';
import { scene } from '../core.js';
import { lookFor } from '../data/zoneLooks.js';
import { ZONE } from '../world.js';
import { G, burst, player, visuals } from './index.js';

// ---------- the flash: every body wears a bright copy of its own paint for a moment ----------
// One material per picture, made once. The copy keeps the picture, so the enemy stays readable while it is bright.
const bright = new Map(), WHITE = new THREE.Color(...HIT_LOOK.flashColor).multiplyScalar(lookFor(ZONE) ? 1 : .6);
function brightCopy(m, k) {
  const step = Math.round(k * 10) / 10, shade = m.vertexColors && m.name === 'paint'/* LAND: painted corner by corner */, key = (m.map?.uuid || m.color?.getHex()) + '|' + m.side + '|' + step + (shade ? '|v' : '');
  let b = bright.get(key); if (b) return b;
  b = new THREE.MeshBasicMaterial({ map: m.map || null, color: m.color || 0xffffff, side: m.side, toneMapped: false, vertexColors: !!shade });
  b.onBeforeCompile = sh => {
    sh.uniforms.hitWhite = { value: WHITE }; sh.uniforms.hitK = { value: step };
    sh.fragmentShader = 'uniform vec3 hitWhite;uniform float hitK;\n' + sh.fragmentShader
      .replace('#include <opaque_fragment>', 'outgoingLight=mix(outgoingLight*1.1,hitWhite,hitK);\n#include <opaque_fragment>');
  };
  b.customProgramCacheKey = () => 'hitFlash'; bright.set(key, b); return b;
}
const flashing = [];   // { o, was, now, t }: kept by mesh, so a body that goes back to the pool is always put right again
export const flashOn = o => flashing.length ? flashing.find(f => f.o === o) : undefined;   // STATUS: whoever changes a body's paint changes `was` while it flashes
function paintable(o) {
  const m = o.material;
  return o.isMesh && !o.isInstancedMesh && o.visible && !o.userData.ol && !o.userData.rareFx && !o.userData.wfx && m && !Array.isArray(m)
    && (m.isMeshToonMaterial || m.isMeshStandardMaterial) && !m.transparent;
}
export function flashBody(root, k, seconds = HIT_LOOK.flashSeconds) {
  if (k <= .04) return;
  root.traverse(o => {
    const on = flashing.find(f => f.o === o); if (on) { on.t = Math.max(on.t, seconds); return; }
    if (!paintable(o)) return;
    const now = brightCopy(o.material, k); flashing.push({ o, was: o.material, now, t: seconds }); o.material = now;
  });
}

// ---------- one hit on one enemy: what it looks like (both players see it) ----------
// (dx, dz) = the way the blow went; it doesn't have to be one long.
export function reactTo(e, weight, dx = 0, dz = 0) {
  if (!NEW.hitFeel || !e.g || e.spawn < 1) return;
  const F = HIT_FEEL[weight]; if (!F?.flash) return;
  const big = e.def?.boss || e.valeThink, tough = big || e.elite || e.rare;
  // struck again and again (an ultimate, a spin): only the first flash is the bright one, so a crowd never strobes
  const again = G.t - (e.flashed ?? -9) < .8 ? .45 : 1; e.flashed = G.t;
  flashBody(e.g, again * F.flash * (tough ? HIT_LOOK.bossFlash : 1) * (graphics.reduceFlash ? HIT_LOOK.reducedFlash : 1));
  const d = Math.hypot(dx, dz), sz = e.def?.size || 1, p = e.g.position; if (d < 1e-3) return;
  if (weight !== 'ultimate' && G.t - (e.splashed ?? -9) > .12) {   // ultimates draw their own marks on everyone they hit
    e.splashed = G.t; const back = .42 * sz, up = (big ? 1.6 : 1.05) * sz; splash.pop(p.x - dx / d * back, p.y + up, p.z - dz / d * back + .35, (NEW.bigHits ? HIT_LOOK.bigSplash : HIT_LOOK.splash)[weight] * Math.min(1.6, .6 + .4 * sz), HIT_LOOK.splashColor[G.hero?.cls] || '#ffd05a', (p.x * 7.3 + G.t * 11) % 6.28); }
  if (big) return;
  const a = F.lean / 1.7 * Math.min(1, .45 + .55 * (e.def?.kbMul ?? 1));   // heavy enemies lean less, the same way they are pushed less
  if (e.lean && e.lean.a * (1 - e.lean.t / HIT_LOOK.leanSeconds) > a) return;
  e.lean = { a, x: dx / d, z: dz / d, t: 0 };
}
const splash = createContactBursts(scene);
export const warmSplash = () => { splash.pop(0, -60, 0, .1, '#ffffff'); splash.tick(0); };   // drawn once under the loading screen (js/game/warmFight.js)
// Squash: shorter and wider by the same share. The last press is taken off first, so sizes set by others stay as they are.
function press(e, by) {
  const s = e.g.scale, was = e.pressed || 0; s.y *= (1 - by) / (1 - was); const w = (1 + by * .6) / (1 + was * .6); s.x *= w; s.z *= w; e.pressed = by;
}
// After the enemy has been posed for this frame (js/game/enemyUpdate.js).
export function leanBody(e, dt) {
  const L = e.lean, r = e.g.rotation; if (!L) return;
  L.t += dt; const k = L.t / HIT_LOOK.leanSeconds;
  press(e, k >= 1 ? 0 : L.a * HIT_LOOK.squash * Math.min(1, L.t / .03) * (1 - k) ** 2 * Math.cos(Math.max(0, L.t - .03) * HIT_LOOK.wobble));
  if (k >= 1) { e.lean = null; r.x = r.z = 0; return; }
  if (r.order !== 'YXZ') r.order = 'YXZ';   // tilt after turning; without a tilt both orders are the same
  const tilt = L.a * Math.min(1, L.t / .03) * (1 - k) ** 2 * Math.cos(Math.max(0, L.t - .03) * HIT_LOOK.wobble), s = Math.sin(r.y), c = Math.cos(r.y);
  r.x = tilt * (L.x * s + L.z * c); r.z = -tilt * (L.x * c - L.z * s);
}

// ---------- what the player who hit feels: once per cast, never once per enemy ----------
let held = 0;
export function feelHit(weight, at, still = true) {          // still = false: the picture itself never holds (js/nellCall/water.js)
  if (!NEW.hitFeel) return;
  const F = HIT_FEEL[weight]; if (!F?.shake) return;
  const hold = held > 0 || !still ? 0 : F.hold; if (hold) held = HIT_LOOK.holdEvery;
  if (weight === 'heavy') sfx('hitHeavy');
  visuals.impact({ paint: { glow: HIT_LOOK.color[G.hero?.cls] || '#ffffff', intensity: 1 }, hold, punch: F.punch, light: F.light, flash: 0,
    shake: F.shake * .6, shakeDuration: .16 + F.shake * .5, rank: WEIGHTS.indexOf(weight) }, new THREE.Vector3(at.x, at.y ?? player.position.y, at.z));
}

// ---------- the rule: heavy hits break off a normal enemy's attack (the host decides in co-op) ----------
const pop = new THREE.Color(2.2, 2, 1.5);
export function interrupt(e, weight) {
  if (!canInterrupt(weight, e)) return false;
  const I = INTERRUPT, busy = e.aim > 0 || e.atk < I.windup || e.swing > 0;
  if (e.stun <= 0) e.flinch = I.seconds;   // a short flinch: it doesn't turn in circles like a dizzy enemy
  e.stun = Math.max(e.stun, I.seconds); e.firm = I.again + e.stun; e.swing = 0;
  if (!e.def?.ranged) e.atk = Math.max(e.atk, e.stun + I.windup);
  if (busy && NEW.hitFeel && weight !== 'ultimate') burst(e.g.position.x, 1.5 * (e.def?.size || 1), e.g.position.z, pop, 6);
  return true;
}

export function tickHits(dt) {
  held = Math.max(0, held - dt); splash.tick(dt);
  for (let i = flashing.length - 1; i >= 0; i--) { const f = flashing[i]; if ((f.t -= dt) > 0) continue; if (f.o.material === f.now) f.o.material = f.was; flashing.splice(i, 1); }
}
// CO-OP: the host tells the friend about its own hits, so both screens show every one of them
export const tellHit = (e, weight, dx, dz) => { if (coop.host && weight !== 'none') coop.tellFoe('struck', e, WEIGHTS.indexOf(weight), Math.round(dx * 100) / 100, Math.round(dz * 100) / 100); };
export const weightAt = i => WEIGHTS[i] || 'none';
