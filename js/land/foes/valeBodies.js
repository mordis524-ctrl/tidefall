// BODIES OF HALFSTORM'S OWN CREATURES. Unlike the lands before, these come with clips of their own (ChatGPT's sculpts). The brain still says what is happening:
// a blow's clip is driven by the state's own clock (k), so the claw always shuts when the hit lands, and walking follows the real speed.
//   bodies.js hands these to foes.js like all the others: pose(state, k, speed, t, f) every frame, glow(1), fall(seconds) = the last moment, false when it is over.
// The clips move very little up and down, so running gets a bob, a lean and a roll here (bob, lean, pitch, roll in js/data/land/newvale/foes.js).
import * as THREE from 'three';
import { clone as cloneRig } from 'three/addons/utils/SkeletonUtils.js';
import { gltfLoader } from '../../models.js';
import { outlineSkinned, toonOf } from '../../core.js';
import { sculpted, VALE_BODIES } from '../../data/land/newvale/foes.js';
import { NEW } from '../../data/newLooks.js'; import { DAY_BODIES } from '../../data/dayOne/crabs.js'; import { RAIDER_BODIES } from '../../data/raiders.js';   // RAID: the Drowned Captain's crew (docs/RAIDERS.md)
if (NEW.villageRaid || NEW.keepCrew) Object.assign(VALE_BODIES, RAIDER_BODIES); if (NEW.threeDays) Object.assign(VALE_BODIES, DAY_BODIES);   // THREEDAYS
import { CRAB_BODIES } from '../../data/rockCrab.js'; if (NEW.rockCrab) Object.assign(VALE_BODIES, CRAB_BODIES);   // ROCKCRAB
export const dayKinds = [...(NEW.threeDays ? Object.keys(DAY_BODIES) : []), ...(NEW.rockCrab ? Object.keys(CRAB_BODIES) : [])]; export const crewKinds = Object.keys(RAIDER_BODIES);          // KEEPCREW: all the Keep needs

const here = new Map(), S = Math.sin, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), soft = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const valeKinds = Object.keys(VALE_BODIES), valeHere = kind => here.has(VALE_BODIES[kind].file);
const files = new Map();
export function fetchVale(kind) {
  const B = VALE_BODIES[kind]; if (files.has(B.file)) return files.get(B.file); if (!sculpted(kind)) return Promise.resolve();
  const job = gltfLoader.loadAsync(B.file).then(g => { const box = new THREE.Box3().setFromObject(g.scene), clips = Object.fromEntries(g.animations.map(a => [a.name.toLowerCase().replace(/^.*\|/, ''), a])); here.set(B.file, { scene: g.scene, clips, high: box.max.y || 1 }); });
  files.set(B.file, job); return job;
}
export const valeScene = kind => fetchVale(kind).then(() => here.get(VALE_BODIES[kind].file)?.scene);   // RAID: a part of it alone (js/land/foes/harpoon.js)
const paints = new Map();
function paintOf(m, how) {          // one paint for everybody of a kind: drawn once under the loading screen, never built in a fight
  const id = m.uuid + JSON.stringify(how || 0); if (paints.has(id)) return paints.get(id); let t = toonOf(m).clone(); if (m.map) t.map = m.map;
  if (how?.pearl) { t.map = null; t.color.set('#f6e6f2'); t.emissive.set('#8a6ab0'); t.emissiveIntensity = .28; how = { rim: '#ffd8f4', edge: .7 }; }
  if (how) { const u = { vLift: { value: how.lift || 1 }, vRim: { value: new THREE.Color(how.rim || '#ffffff') }, vEdge: { value: how.edge || 0 }, vEyes: { value: how.eyes || 0 }, vSea: { value: how.sea || 0 } };
    t.onBeforeCompile = sh => { Object.assign(sh.uniforms, u); sh.fragmentShader = 'uniform float vLift,vEdge,vEyes,vSea; uniform vec3 vRim;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n float vHot=smoothstep(.10,.30,diffuseColor.r-1.9*max(diffuseColor.g,diffuseColor.b)); float vGlow=smoothstep(.45,.70,min(diffuseColor.g,diffuseColor.b)-diffuseColor.r); diffuseColor.rgb*=vLift;').replace('#include <opaque_fragment>', '{ float e=1.-abs(dot(normalize(normal),normalize(vViewPosition))); outgoingLight+=vRim*smoothstep(.45,1.,e)*vEdge*.6; outgoingLight+=diffuseColor.rgb*(vHot*vEyes+vGlow*vSea); }\n#include <opaque_fragment>'); }; t.customProgramCacheKey = () => 'vale-foe'; t.userData.vale = u; /* ROCKCRAB: the light in his crack goes up and down */ }
  t.shadowSide = THREE.DoubleSide; paints.set(id, t); return t;
}
export function valeBody(kind) {
  const B = VALE_BODIES[kind], root = new THREE.Group(), man = new THREE.Group(), src = here.get(B.file); root.add(man); let mixer = null, now = null, last = null, gone = 0, beat = null; const acts = {}, stones = [], held = [], ease = {}; let hand = null;
  if (src) {
    const g = cloneRig(src.scene), k = B.tall / src.high; g.scale.multiplyScalar(k); g.traverse(o => { if (B.stone?.test(o.name)) stones.push(o); if (B.held?.test(o.name)) held.push(o); if (o.isBone && o.name === 'Hand-1') hand = o; if (!o.isMesh) return; o.material = paintOf(o.material, B.paint); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.userData.painted = true; });
    man.add(g); outlineSkinned(g); g.traverse(o => { if (o.userData.ol) { o.userData.painted = true; o.frustumCulled = false; } }); mixer = new THREE.AnimationMixer(g);
    for (const c of Object.values(src.clips)) { const a = mixer.clipAction(c); a.play(); a.setEffectiveWeight(0); acts[c.name.toLowerCase().replace(/^.*\|/, '')] = a; } for (const o of stones) o.visible = false;
  }
  const limbs = [], tucked = []; if (src) man.traverse(o => { if (!o.isBone) return; if (B.stride && (B.limbs || /(Thigh|Shin|Foot|Arm|Wrist|Tip|Leg|Tail|Chain)/).test(o.name)) limbs.push({ o, q: o.quaternion.clone(), raw: o.quaternion.clone(), on: false }); if (B.tuck?.test(o.name)) tucked.push({ o, s: o.scale.clone() }); });
  const qa = new THREE.Quaternion(), qb = new THREE.Quaternion();
  // a clip that holds a bone still doesn't write it again. Then what was put on top last time is still there, and the next swing would count it twice: a leg snaps. So it is always taken back first
  function unswing() { for (const l of limbs) if (l.on) { l.o.quaternion.copy(l.raw); l.on = false; } }
  function swing(k) { for (const l of limbs) { const { o, q } = l; l.raw.copy(o.quaternion); l.on = true; qa.copy(q).invert().multiply(o.quaternion); if (qa.w < 0) qa.set(-qa.x, -qa.y, -qa.z, -qa.w); const a = 2 * Math.acos(Math.min(1, qa.w)), s = Math.sin(a / 2); if (s < 1e-4) continue; qb.setFromAxisAngle(ax.set(qa.x / s, qa.y / s, qa.z / s), a * k); o.quaternion.copy(q).multiply(qb); } }
  const ax = new THREE.Vector3(), go = (n, to, dt, rate = 10) => ease[n] = ease[n] == null ? to : ease[n] + (to - ease[n]) * Math.min(1, dt * rate);
  function clip(name, dt, { at, rate = 1, blend = 11 } = {}) {
    let a = acts[name]; if (!a) a = acts.idle || Object.values(acts)[0]; if (!a) return; if (a !== now) { if (at === undefined && now) a.time = a.time || 0; now = a; }
    for (const b of Object.values(acts)) { const w = b.getEffectiveWeight(), to = b === a ? 1 : 0; b.setEffectiveWeight(w + (to - w) * Math.min(1, dt * blend)); b.timeScale = b === a && at === undefined ? rate : 0; }
    const D = a.getClip().duration; if (at !== undefined) a.time = clamp(at, 0, .999) * D; mixer.update(dt);
  }
  // STEPS (the Drowned Captain's crew): the clip follows the meters he really goes, and he turns toward where he is going while chest and head keep looking where he looks. f.mps, f.way = speed and direction measured in foes.js
  const STEPPING = new Set(['walk', 'idle', 'wade', 'leave', 'haul', 'carry', 'back']), spine = src && B.steps ? man.getObjectByName('Spine') : null, laid = { base: null, mine: new THREE.Quaternion() }, UPY = new THREE.Vector3(0, 1, 0); let twist = 0, back = false;
  function stepping(s, f, dt) {
    const v = f.mps || 0, arms = s === 'haul' || s === 'carry' /* he has somebody */, wet = f.wet && !arms, go = v > .12; let off = go ? Math.atan2(S(f.way - f.face), Math.cos(f.way - f.face)) : 0, dir = 1; back = s === 'back' || v < B.steps.fast && Math.abs(off) > (back ? 1.3 : 2); if (back) { off -= Math.sign(off) * Math.PI; dir = -1; off = clamp(off, -1.2, 1.2); }          // a runner always runs forward, whoever walks may step back
    if (arms) off = 0; twist += Math.atan2(S(off - twist), Math.cos(off - twist)) * Math.min(1, dt * 15); twist = Math.atan2(S(twist), Math.cos(twist)); const id = !go ? (s === 'carry' ? 'hold' : 'idle') : arms || s === 'leave' ? s : wet ? 'wade' : v > B.steps.fast ? 'running' : 'walking', D = acts[id]?.getClip().duration || 1;
    clip(id, dt, { rate: go ? (B.steps.ahead?.includes(id) ? dir : -dir) * Math.min(3.4, v * D / B.steps[id]) : 1, blend: 9 });
  }
  function untwist() {          // the clip may leave the bone as it is: then it still holds what was put on it last time
    if (!spine) return; if (laid.base && spine.quaternion.equals(laid.mine)) spine.quaternion.copy(laid.base); (laid.base ??= new THREE.Quaternion()).copy(spine.quaternion); qa.identity(); for (let o = spine.parent; o && o !== man; o = o.parent) qa.premultiply(o.quaternion);
    qb.setFromAxisAngle(UPY, -clamp(twist, -1.1, 1.1) * .85); spine.quaternion.premultiply(qa.clone().invert().multiply(qb).multiply(qa)); laid.mine.copy(spine.quaternion);
  }
  function pose(s, k, v, t, f = {}) {
    f.mould?.back(); const dt = last == null ? .016 : clamp(t - last, 0, .1); last = t; const walks = s === 'walk' || s === 'idle' || !B.moves[s] && s !== 'mine', M = B.moves[s];
    if (!mixer) return b; unswing();
    if (B.steps && STEPPING.has(s)) stepping(s, f, dt); else if (twist) twist *= Math.max(0, 1 - dt * 12);
    if (B.steps && STEPPING.has(s)); else if (walks || s === 'graze') { const fast = v > .72 && acts.running; clip(v < .06 ? 'idle' : fast ? 'running' : 'walking', dt, { rate: v < .06 ? 1 : Math.max(.55, v * (fast ? 1.05 : 1.5)) }); }
    else if (M.length > 2) clip(M[0], dt, { at: M[1] + (M[2] - M[1]) * k, blend: 24 }); else clip(M[0], dt, { rate: M[1] ?? 1 });
    // what the clips leave out: weight. A step pushes him up, he leans into a run and rolls from foot to foot
    // the beat of his steps is added up frame by frame. Never t * speed: whenever the speed changes a little, the whole time since the start is counted again, and the body jumps (the shaking crabs, Jan 1, 2027)
    const run = go('run', s === 'charge' || s === 'leap' ? 1.25 : walks ? v : 0, dt), w = beat = (beat ?? t * 7) + dt * (B.beat || 11) * (.6 + .5 * run), sway = go('sway', s === 'dizzy' || s === 'stuck' ? .10 : 0, dt, 12), dug = go('dug', s === 'dig' ? .12 : 0, dt, 16), sink = go('sink', s === 'hidden' ? f.sink || 0 : s === 'dig' ? k * .9 : 0, dt, s === 'hidden' ? 5 : 16);
    if (limbs.length && run > .05) swing(1 + (B.stride - 1) * Math.min(1, run));          // the clips take small steps: legs swing farther the faster he goes, and it fades with `run`: cut off at once, the legs snapped when he stopped to strike
    if (tucked.length) { const h = go('tuck', s === 'hidden' ? 0.02 : 1, dt, s === 'hidden' ? 5 : 13); for (const { o, s: z } of tucked) o.scale.copy(z).multiplyScalar(h); }
    if (B.steps) untwist(); man.position.set(0, Math.abs(S(w)) * (B.bob || 0) * run - sink * B.tall - (f.low || 0), 0); man.rotation.set((B.lean || 0) * run + (B.pitch || 0) * S(w * 2) * run, twist, (B.roll || 0) * S(w) * run + sway * S(t * 9) + dug * S(t * 40));
    f.shape?.(dt); return b;
  }
  const b = { root, man, bones: {}, hand, pose, acts /* CARRY: whoever he carries plays the same clips at the same second (js/land/newvale/raid/carry.js) */, steady: true /* no trembling before a blow (tells.js): on these it only looks like a fault */, glow() {}, free() { mixer?.stopAllAction(); },
    show(on) { for (const o of stones) o.visible = on; for (const o of held) o.visible = on; },
    fall(t) {          // he goes down with his own clip; a crab ends on its back. Then he is gone, small, in a second
      if (!t) { gone = 0; last = null; } const dt = clamp(t - gone, 0, .1); gone = t; if (!mixer) return false; unswing(); const D = acts.death?.getClip().duration || .8, k = Math.min(1, t / D); clip('death', dt || .016, { at: k, blend: 20 });
      if (B.death === 'flip') { const u = soft(0, .38, t); man.rotation.set(0, 0, u * Math.PI); man.position.y = S(clamp(t / .38) * Math.PI) * .75 * B.tall + u * B.tall * .72; if (t > .4) man.rotation.z = Math.PI + S(t * 22) * .09 * Math.max(0, 1 - (t - .4) / .8); }
      const e = soft(D + .35, D + .8, t); man.scale.setScalar(Math.max(.01, 1 - e)); return t < D + .8; } };
  return b;
}
