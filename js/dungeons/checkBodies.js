// BODIES OF THE CHECKROOM: a coat with nobody in it, an umbrella, a porter of gray dust with seven trunks, a moth, two balls of string, and the Head Porter with a room on his back.
// Sculpted by tools/atelier/redmoon/check_bodies.py (bones, no clips): here the bones are moved, so a body always does exactly what the rules in checkFoes.js are doing.
//   const b = body('porter')      b.root (add to the enemy)      b.pose(state, k, speed, t, f)  every frame      b.loads(n) how many trunks are left
//   b.phase(2 | 3) the Head Porter's room comes apart            b.fall(seconds) his last moment; false when it's over (checkFoes.js calls it)
// The model arrives a moment after the first call; until then the root is empty. warm() fetches them all when the hero comes down.
import * as THREE from 'three';
import { outlineSkinned } from '../core.js';
import { loadPiece } from '../kit/stairwater.js';

const FILES = { hangerOn: 'check_hanger', insideOut: 'check_umbrella', porter: 'check_porter', headPorter: 'check_head_porter', moth: 'check_moth', looseEnds: 'check_string' };
const COATS = ['#5a9aa8', '#c98a4a', '#8a6ab4', '#7fa05a'], SHADES = ['#4a5a9a', '#3f7a74', '#6a4a86'], TRUNKS = ['#b8764a', '#5a86a0', '#8a5a9a', '#7a9a5a', '#c89a4a'], WINGS = ['#d8a878', '#b89ac0', '#a8b088'], STRING = ['#e8b04a', '#5ab0a8'];
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, S = Math.sin, C = Math.cos;
export const warm = () => { for (const id of [...Object.values(FILES), 'check_trunk', 'check_lettuce']) loadPiece(id).catch(() => {}); };

// a model with named bones. turn('armL', x, y, z) and move('trunk6', x, y, z) are away from how it was sculpted; ease() slides a number toward its goal
// (js/land/foes/bodies.js uses it too: dress(model) = its own last touch before the outline. A model that is already here is on at once.)
const here = new Map();
export const fetchBody = (id, colors) => loadPiece(id, colors).then(p => { here.set(id + JSON.stringify(colors || 0), p); return p; });
export function puppet(id, colors, dress) {
  const root = new THREE.Group(), man = new THREE.Group(), bones = {}, soft = {}; let last = null, dt = .016; root.add(man);
  const put = p => { const g = p.make(); g.traverse(o => { if (o.isBone) bones[o.name] = { o, p: o.position.clone() }; if (o.isMesh) { o.userData.painted = true; o.frustumCulled = false; } }); dress?.(g); man.add(g); outlineSkinned(g); g.traverse(o => { if (o.userData.ol) { o.userData.painted = true; o.frustumCulled = false; } }); };
  const now = here.get(id + JSON.stringify(colors || 0)); if (now) put(now); else fetchBody(id, colors).then(put).catch(e => console.warn('body', id, e.message));
  return { root, man, bones,
    tick(t) { dt = last == null ? .016 : clamp(t - last, 0, .1); last = t; }, get dt() { return dt; },
    turn(n, x = 0, y = 0, z = 0) { bones[n]?.o.rotation.set(x, y, z); }, axis(n, a, v) { bones[n]?.o.quaternion.setFromAxisAngle(a, v); },
    move(n, x = 0, y = 0, z = 0) { const b = bones[n]; b?.o.position.set(b.p.x + x, b.p.y + y, b.p.z + z); }, size(n, s, y = s) { bones[n]?.o.scale.set(s, y, s); },
    // a beat whose speed may change: added up frame by frame. Never t * speed, or the body jumps with every change (docs/ROCKCRAB.md)
    beats(k, rate) { return soft['~' + k] = (soft['~' + k] ?? (last || 0) * rate) + dt * rate; },
    ease(k, to, rate = 9) { return soft[k] = soft[k] == null ? to : soft[k] + (to - soft[k]) * Math.min(1, dt * rate); } };
}
const legs = (b, t, v, w = 4, reach = .5) => { for (const [n, o] of [['L', 0], ['R', Math.PI]]) { const s = S(t * w + o); b.turn('leg' + n, -s * reach * v, 0, 0); b.turn('leg' + n + '2', Math.max(0, C(t * w + o)) * reach * 1.7 * v, 0, 0); } };

const MAKE = {
  hangerOn(i) {
    const b = puppet(FILES.hangerOn, { shutter: COATS[i % 4] });
    const pose = (s, k, v, t) => {
      b.tick(t); const up = b.ease('up', s === 'wind' ? k : s === 'leap' ? 1 : 0, 16), on = b.ease('on', s === 'on' ? 1 : 0, 14), down = b.ease('down', s === 'floor' ? 1 : 0, 10), run = v * (1 - down), w = t * 12;
      b.man.position.y = Math.abs(S(w)) * .07 * run + down * .20; b.man.rotation.set(run * .16 - up * .22 + on * .32 + down * 1.32, 0, S(w) * .05 * run + down * S(t * 1.4) * .05); b.turn('coat', S(w * 2) * .03 * run + on * .1); b.turn('top', -.05 * run + up * -.18 + S(t * 2) * .02, S(w) * .10 * run);
      b.turn('hemF', S(w) * .42 * run - .1 * run - on * .5 - down * .1); b.turn('hemB', -S(w) * .42 * run + .16 * run + on * .5 + up * .2);
      for (const [n, d, o] of [['L', 1, 0], ['R', -1, 2.4]]) { const fl = S(w + o) * run; b.turn('arm' + n, -up * 2.55 - on * 1.35 - run * .55 + fl * .55, 0, d * (.16 + up * .30 + run * .45 - on * .55 + down * 1.1) + S(t * 3 + o) * .05); b.turn('arm' + n + '2', -up * .25 - on * .55 - run * .5 - Math.abs(fl) * .4 - .12, 0, -d * on * .65); }
      b.size('buttons', 1); b.move('buttons', 0, 0, up * .035); b.turn('hook', 0, S(t * 3) * .3 * run); return b;
    };
    return { root: b.root, pose, fall(t) {                                   // it folds itself up, neatly
      if (!t) b.tick(0); const a = step(0, .35, t), c = step(.3, .75, t), d = step(.7, 1.1, t), e = step(1.9, 2.3, t); b.man.position.y = 0; b.man.rotation.set(0, a * .3, 0); for (const [n, q] of [['L', 1], ['R', -1]]) { b.turn('arm' + n, -a * .75, 0, -q * a * .55); b.turn('arm' + n + '2', -a * .6, 0, -q * a * 1.5); } b.turn('hemF', 0); b.turn('hemB', 0); b.turn('coat', 0); b.turn('top', c * 2.5); b.move('top', 0, -c * .12, c * .1); b.move('coat', 0, -d * .28, 0); b.man.scale.set(1 - d * .28 - e * .7, Math.max(.02, 1 - d * .62 - e * .37), 1 - d * .1 - e * .85); return t < 2.3; } };
  },
  insideOut(i) {
    const b = puppet(FILES.insideOut, { shutter: SHADES[i % 3] }), N = 8, axes = [...Array(N)].map((_, n) => { const a = n * Math.PI * 2 / N; return new THREE.Vector3(C(a), 0, -S(a)); });
    // o: 0 shut, 1 open, 2 inside out
    const canopy = (o, shake = 0) => { for (let n = 0; n < N; n++) { const j = shake * S(n * 2.1 + shake * 60), shut = 1 - Math.min(1, o), out = Math.max(0, o - 1); b.axis('rib' + n, axes[n], shut * 1.24 - out * 1.0 + j); b.axis('tip' + n, axes[n], -shut * .52 - out * .62 + j); } };
    const pose = (s, k, v, t) => {
      b.tick(t); const o = b.ease('o', s === 'open' || s === 'spin' ? 1 : s === 'flipped' ? 2 : s === 'wind' || s === 'poke' ? 0 : .16 + .10 * Math.abs(S(t * 7)) * v, s === 'flipped' ? 14 : 11), tilt = b.ease('tilt', s === 'open' ? 1.08 : s === 'spin' ? .42 : s === 'wind' ? 1.42 : s === 'poke' ? 1.52 : .10 + .1 * v, 12), z = b.ease('z', s === 'wind' ? -.42 * k : s === 'poke' ? .35 : 0, 22), spin = b.ease('spin', s === 'spin' ? 1 : 0, 3); b.turned = (b.turned || 0) + spin * b.dt * 17;
      const hop = Math.abs(S(t * 7)); canopy(o, s === 'flipped' ? .05 : 0); b.man.position.set(0, hop * .30 * v * (1 - Math.min(1, tilt)) + (tilt > .8 ? .18 : 0), 0); b.move('pole', 0, 0, z); b.turn('pole', tilt - (s === 'walk' ? (.5 - hop) * .22 * v : 0), b.turned, 0); b.man.rotation.z = s === 'flipped' ? S(t * 26) * .06 : S(t * 7) * .05 * v; return b;
    };
    return { root: b.root, pose, fall(t) {                                   // it closes with a click, and lies down
      if (!t) { b.tick(0); b.from = b.ease('o', 1); } const a = step(0, .22, t), c = step(.35, .8, t), e = step(1.8, 2.2, t); canopy((b.from || 1) * (1 - a)); b.man.rotation.set(0, 0, c * 1.48); b.man.position.set(0, c * .12 + S(clamp((t - .8) / .25) * Math.PI) * .06, 0); b.turn('pole', 0, 0, 0); b.move('pole'); b.man.scale.setScalar(Math.max(.01, 1 - e)); return t < 2.2; } };
  },
  porter() {
    const b = puppet(FILES.porter); let left = 7;
    const trunks = (t, v, s, k) => { for (let i = 0; i < 7; i++) { const top = i === left - 1, off = s === 'offer' && top ? step(0, .8, k) : 0, wob = (S(t * 4.1 + i * .5) * (.010 + .024 * v) + (s === 'wind' ? S(t * 26 + i) * .018 * k : 0)) * i; b.size('trunk' + i, i < left ? 1 : .001); b.move('trunk' + i, wob * (1 - off), off * (1.02 - (.97 + i * .27)) + Math.abs(S(t * 4.1)) * .02 * v, off * .62 + (s === 'bump' ? .05 * i : 0)); b.turn('trunk' + i, 0, 0, -wob * .5); } };
    const pose = (s, k, v, t) => {
      b.tick(t); const has = b.ease('has', left > 0 ? 1 : 0, 7), th = b.ease('th', s === 'thanks' ? 1 : 0, 3), lean = b.ease('lean', s === 'bump' ? .30 : s === 'wind' ? -.10 * k : s === 'offer' ? .16 * k : 0, 12), w = S(t * 4.1) * v; b.age = s === 'thanks' ? (b.age || 0) + b.dt : 0; const look = step(0, .5, b.age) * (1 - step(1.1, 1.5, b.age)), str = step(1.2, 1.8, b.age);
      b.man.position.y = Math.abs(C(t * 4.1)) * .05 * v; b.man.rotation.set(lean * .5, 0, w * .045); legs(b, t, v, 4.1, .46); b.turn('hips', 0, w * .06, 0); b.move('hips', 0, -.05 * v, 0); b.turn('chest', .05 + lean * .5 + .05 * v - str * .42 + look * .10, -w * .08, 0); b.turn('head', .12 + look * .5 - str * .1 + S(t * 1.3) * .03, S(t * .7) * .16 * (1 - th), S(t * .9) * .05);
      for (const [n, d] of [['L', 1], ['R', -1]]) { b.turn('arm' + n, has * .03 + (1 - has) * (d * w * .5 + .18) - (s === 'offer' ? .38 * k : 0) - look * .30, 0, d * (.03 + str * .9)); b.turn('arm' + n + '2', (1 - has) * .55 * (1 - look) - look * .55 - (s === 'offer' ? .15 * k : 0) - str * .2, -d * look * .3, -d * look * .25); }
      trunks(t, v, s, k); return b;
    };
    return { root: b.root, pose, loads(n) { left = n; }, fall(t) { if (!t) { b.tick(0); left = 0; } pose('walk', 0, 0, t); const e = step(.1, 1.4, t); b.man.scale.set(1 + e * .5, Math.max(.02, 1 - e), 1 + e * .5); return t < 1.4; } };      // he goes back to being dust
  },
  headPorter() {
    const b = puppet(FILES.headPorter); let phase = 1, since = 0;
    return { root: b.root, phase(n) { phase = n; since = 0; }, pose(s, k, v, t, f = {}) {
      b.tick(t); since += b.dt; const side = f.side || 1, wind = b.ease('wind', s === 'wind' ? k : 0, 12), give = b.ease('give', phase === 3 && s !== 'thanks' ? 1 : 0, 3), hand = b.ease('hand', s === 'offer' && phase < 3 ? k : 0, 12), wh = b.ease('wh', s === 'whistle' ? 1 : 0, 9), th = b.ease('th', s === 'thanks' ? 1 : 0, 2.2), w = S(t * 2.7) * v;
      b.man.position.y = Math.abs(C(t * 2.7)) * .07 * v; b.man.rotation.set(0, 0, w * .035 - side * .17 * wind); legs(b, t, v * (1 - wind), 2.7, .42); b.move('hips', 0, -.30 * wind - .06 * v + th * .08, 0); if (wind > .02) for (const n of ['L', 'R']) { b.turn('leg' + n, -.5 * wind, 0, 0); b.turn('leg' + n + '2', .85 * wind, 0, 0); }
      b.turn('chest', .10 + .22 * wind + .10 * hand + .04 * v - .30 * th - .06 * give, -w * .06 + side * .28 * wind, 0); b.turn('head', .10 - .12 * hand - .20 * th, S(t * .6) * .22 * (1 - wind), S(t * .8) * .05);
      for (const [n, d] of [['L', 1], ['R', -1]]) { const reach = n === 'R' ? hand : hand * .3, blow = n === 'R' ? wh : 0; b.turn('arm' + n, d * -w * .35 + .22 - 1.0 * reach - 1.1 * blow - .72 * give + (n === (side > 0 ? 'L' : 'R') ? .7 * wind : 0), 0, d * (.10 + .10 * v - .25 * blow + .55 * th)); b.turn('arm' + n + '2', .45 - .60 * reach - 1.55 * blow - .55 * give - .1 * th, 0, -d * .55 * blow); }
      const sway = S(t * 2.2) * .12; b.turn('room', -.05 * v + S(t * 2.7) * .02 * v, 0, S(t * 1.35 + .6) * .03 * v); b.turn('lamp', 0, 0, sway - side * .75 * wind);
      if (phase >= 2) { const q = clamp(since / .9); if (phase === 2 && q < 1) { b.turn('wall', -q * q * 1.7); b.move('wall', 0, -q * q * 1.2, -q * .9); b.turn('lamp', -q * q * 1.5, 0, q); } else { b.size('wall', .001); b.size('lamp', .001); } }
      if (phase === 3) b.size('room', .001); const g = give; b.move('bed', 0, -.62 * g + Math.sin(g * Math.PI) * .9, 2.45 * g); b.turn('bed', S(t * 1.35) * .02 * v + g * -.04, 0, 0); b.size('bed', phase === 3 && s === 'thanks' ? .001 : 1); if (s === 'thanks') b.size('room', .001);
    } };
  },
  moth(i) {
    const b = puppet(FILES.moth, { shutter: WINGS[i % 3] });
    const pose = (s, k, v, t) => {
      b.tick(t); const w = s === 'gnaw' ? 3 : s === 'wind' ? 8 : 15, amp = s === 'wind' ? 1.05 : s === 'gnaw' ? .28 : .62; b.beat = (b.beat || 0) + b.dt * w; const f = S(b.beat) * amp + (s === 'gnaw' ? .55 : .18), h = S(b.beat - .7) * amp * .8 + (s === 'gnaw' ? .4 : .1), y = b.ease('y', s === 'gnaw' ? 1.02 : 1.35, 5), g = b.ease('g', s === 'gnaw' ? 1 : 0, 6);
      b.turn('wingL', 0, -.1, f); b.turn('wingR', 0, .1, -f); b.turn('hindL', 0, 0, h); b.turn('hindR', 0, 0, -h); b.man.position.y = y + S(t * 2.4) * .14 * (1 - g) - S(b.beat) * .04; b.man.rotation.set(.12 * v - (s === 'wind' ? .35 * k : 0) + g * .35, 0, S(t * 1.7) * .12 * (1 - g)); b.turn('headM', g * (.25 + .16 * S(t * 16)) + .05 * S(t * 3), 0, 0); b.turn('legs', .3 * v - .3 * g, 0, 0); return b;
    };
    return { root: b.root, pose, fall(t) { if (!t) b.tick(0); const a = step(0, 1.1, t), e = step(1.1, 1.5, t); pose('walk', 0, 0, t * .8); b.man.position.set(S(t * 7) * .25 * (1 - a), 1.35 * (1 - a) + .32, 0); b.man.rotation.set(0, t * 3 * (1 - a), S(t * 7) * .3 * (1 - a)); b.man.scale.setScalar(Math.max(.01, 1 - e)); return t < 1.5; } };
  },
  looseEnds(i) {
    const b = puppet(FILES.looseEnds, { shutter: STRING[i % 2] });
    const pose = (s, k, v, t) => { b.tick(t); b.roll = (b.roll || 0) + v * b.dt * (s === 'run' ? 24 : 11); b.turn('ball', b.roll); b.move('ball', 0, s === 'wind' ? S(k * 60) * .02 : 0, 0); b.size('ball', 1 + (s === 'wind' ? .05 * S(k * 40) : 0)); b.turn('tail', S(t * 9) * .3, 0, S(t * 7) * .3); const y = Math.abs(S(t * 16)) * .09 * v; b.man.position.y = y; b.move('eyesS', 0, S(t * 16) * .012 * v, s === 'wind' ? .02 * k : 0); b.turn('legL', S(t * 22) * 1.0 * v); b.turn('legR', -S(t * 22) * 1.0 * v); b.man.rotation.x = .14 * v; return b; };
    return { root: b.root, pose, fall(t) { if (!t) b.tick(0); pose('walk', 0, 0, t); const a = step(0, .5, t), e = step(1.4, 1.8, t); b.turn('ball', -a * 5); b.size('ball', 1 - a * .25, 1 - a * .45); b.move('ball', 0, -a * .26, 0); b.move('eyesS', 0, -a * .25, -a * .03); b.turn('legL', -a * 1.5, 0, a * .4); b.turn('legR', -a * 1.5, 0, -a * .4); b.man.position.y = S(clamp(t / .3) * Math.PI) * .12; b.man.scale.setScalar(Math.max(.01, 1 - e)); return t < 1.8; } };
  },
};
let n = 0; export const body = kind => MAKE[kind](n++);
// something to hold: a trunk, or the very small box
export function crate(what = 'trunk') {
  const g = new THREE.Group(), let_ = what === 'lettuce'; loadPiece(let_ ? 'check_lettuce' : 'check_trunk', let_ ? {} : { shutter: TRUNKS[Math.floor(Math.random() * TRUNKS.length)] }).then(p => { const m = p.make(); m.traverse(o => { o.userData.painted = true; }); g.add(m); }).catch(() => {}); return g;
}
const twine = new THREE.MeshToonMaterial({ color: '#f0e0c0' });
export function string(scene) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 1, 6).rotateX(Math.PI / 2), twine); m.userData.painted = true; scene.add(m); return { set(a, b, y = .32) { m.position.set((a.x + b.x) / 2, y, (a.z + b.z) / 2); m.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); m.scale.z = Math.hypot(b.x - a.x, b.z - a.z); }, off() { m.removeFromParent(); } }; }
