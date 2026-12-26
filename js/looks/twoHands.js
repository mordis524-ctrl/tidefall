// TWO HANDS: plays the two-handed moves on a hero body and keeps the left hand on the handle. Numbers in js/data/twoHands.js.
//   const two = createTwoHands(body, mixer, modelKey, hold);     // hold = twoHold(...); body = the model holding the weapon
//   two.ready                                                     // false until the clips are here: play the old moves until then
//   two.swing(beat); two.update(dt, { run: 0..1, speed, other: 0..1 });   // before mixer.update. other = how much an ability owns the body
//   two.grab(dt, holding);                                        // after mixer.update and the fists
// Every clip is played as two halves, legs and upper body, so a hero can swing while running.
import * as THREE from 'three';
import { gltfLoader } from '../models.js';
import { fistOf } from '../weapons.js';
import { heavyTrail } from '../fx/heavyTrail.js';
import { TWO, twoFile, twoFist } from '../data/twoHands.js';

const files = new Map();   // file -> Promise of { clips, hands }
const LEGS = /(Hips|UpLeg|Leg|Foot|ToeBase|Toe_End)\.|^x_skirt/;
export function loadTwoHands(key) {
  const url = twoFile(key);
  if (!files.has(url)) files.set(url, gltfLoader.loadAsync(url).then(g => {
    const clips = {};
    for (const c of g.animations) {
      const half = (name, legs) => new THREE.AnimationClip(name, c.duration, c.tracks.filter(t => LEGS.test(t.name) === legs));
      clips[c.name] = [half(c.name + '_legs', true), half(c.name + '_up', false)];
    }
    return { clips, hands: g.scene.userData };
  }));
  return files.get(url);
}
// where the handle runs through a fist, in the hand bone's own space (metres): { at, thru, along }
export const twoGrip = (key, side) => loadTwoHands(key).then(f => f.hands[side]);

const NAMES = { idle: 'TwoIdle', run: 'TwoRun', left: 'TwoLeft', right: 'TwoRight', over: 'TwoOver' };
const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3(), v4 = new THREE.Vector3(), v5 = new THREE.Vector3(), v6 = new THREE.Vector3(), scale = new THREE.Vector3();
const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), q3 = new THREE.Quaternion(), q4 = new THREE.Quaternion();
const UP = new THREE.Vector3(0, 1, 0);
const smooth = x => x * x * (3 - 2 * x);

export function createTwoHands(body, mixer, key, hold) {
  let acts = null, hands = null, gone = false, turn = 0, since = 99, held = 1, roll = null, rest = null, running = 0, trail = null, color = '#ffffff', onLand = null;
  const playing = [];   // swings, oldest first: { a, w, t, end }
  const bone = n => body.getObjectByName('mixamorig' + n), arm = bone('LeftArm'), fore = bone('LeftForeArm'), hand = bone('LeftHand'), right = bone('RightHand');
  const curl = structuredClone(TWO.fist), shape = twoFist(key), fist = fistOf(body, 'Left');
  loadTwoHands(key).then(f => {
    if (gone) return; acts = {}; hands = f.hands;
    for (const [k, n] of Object.entries(NAMES)) acts[k] = f.clips[n].map(c => { const a = mixer.clipAction(c); a.enabled = true; a.setEffectiveWeight(0); if (k !== 'idle' && k !== 'run') { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; } else a.play(); return a; });
  }).catch(e => console.warn('Two-handed moves failed to load:', key, e));
  // turn a bone so that its world turn is q
  const setWorld = (b, q) => { b.parent.getWorldQuaternion(q4); b.quaternion.copy(q4.invert().multiply(q)); b.updateWorldMatrix(false, false); };
  const aim = (b, from, to, k) => { q1.setFromUnitVectors(from.normalize(), to.normalize()); q2.identity().slerp(q1, k); b.getWorldQuaternion(q3); setWorld(b, q3.premultiply(q2)); };
  return {
    get ready() { return !!acts; },
    get swinging() { return playing.length > 0; },
    acts: () => acts,
    // Starts the next heavy swing: left, right, overhead, in turn. beat = seconds between strikes. which = a swing's name, to choose one.
    // Returns the seconds until the blade meets the enemy.
    swing(beat = TWO.beat, which) {
      if (!acts) return null;
      if (since > TWO.chain) turn = 0;
      const name = which || TWO.swings[turn % TWO.swings.length], rate = Math.min(2.4, Math.max(1, TWO.beat / beat)), pair = acts[name]; turn = which ? 0 : turn + 1; since = 0;
      const old = playing.findIndex(p => p.name === name); if (old >= 0) playing.splice(old, 1);
      for (const a of pair) { a.reset(); a.setEffectiveTimeScale(rate); a.setEffectiveWeight(0); a.play(); }
      playing.push({ name, pair, w: 0, t: 0, rate, end: pair[0].getClip().duration / rate });
      return TWO.hit / rate;
    },
    update(dt, { run = 0, speed = 1, other = 0 } = {}) {
      since += dt; running = run; if (!acts) return;
      let left = 1; const share = new Map();   // how much of the body each move has, newest swing first
      for (let i = playing.length - 1; i >= 0; i--) {
        const p = playing[i]; p.t += dt; p.w = Math.min(1, p.w + dt / (.075 / p.rate));
        const out = Math.max(0, Math.min(1, (p.end - p.t) / .16)), w = smooth(p.w) * smooth(out) * left;
        if (out <= 0 || left <= .001) { for (const a of p.pair) a.stop(); playing.splice(i, 1); continue; }
        share.set(p, w); left -= w;
      }
      const keep = 1 - other, still = 1 - run;
      let legs = 0;
      for (const [p, w] of share) { p.pair[0].setEffectiveWeight(w * still * keep); p.pair[1].setEffectiveWeight(w * keep); legs += w * still; }
      acts.run[0].setEffectiveWeight((1 - legs) * run * keep); acts.idle[0].setEffectiveWeight((1 - legs) * still * keep);
      acts.run[1].setEffectiveWeight(left * run * keep); acts.idle[1].setEffectiveWeight(left * still * keep);
      for (const a of acts.run) a.setEffectiveTimeScale(speed);
    },
    // The weapon rolls in the fists: the edge (or the hammer's face) leads while it flies, and its guard keeps clear of the body.
    // Worked out with the clips (turn_weapon in tools/blender-heroes/rig/twohands.py). The handle is round, so the hands stay as they are.
    // Call after mixer.update.
    lead(dt) {
      const pivot = right?.children.find(c => c.userData.weapon && c.children.length); if (!acts || !pivot) return;
      if (rest?.pivot !== pivot) { rest = { pivot, q: pivot.quaternion.clone() }; roll = null; trail?.dispose(); trail = null; }
      const p = playing.at(-1), still = !p || p.end - p.t < .16, [name, t] = still ? (running > .5 ? ['TwoRun', acts.run[1].time] : ['TwoIdle', acts.idle[1].time]) : [NAMES[p.name], p.t * p.rate];
      const R = hands.roll[name], x = Math.min(R.at.length - 1.001, t * R.fps), i = Math.floor(x), want = R.at[i] + (R.at[i + 1] - R.at[i]) * (x - i);
      if (roll === null) roll = want;
      const d = Math.atan2(Math.sin(2 * (want - roll)), Math.cos(2 * (want - roll))) / 2;   // either edge will do
      roll += d * (1 - Math.exp(-dt * (still ? 9 : 45)));
      pivot.quaternion.copy(rest.q).multiply(q1.setFromAxisAngle(UP, roll));
      // the slash: a ribbon along the weapon's real path
      trail ??= heavyTrail(body, pivot, { ...hold, up: null });          // hold.up is where the hand sits, not the trail's own `up`
      const cut = !still && p.t * p.rate; trail.update(dt, cut !== false && cut > TWO.slash.from && cut < TWO.slash.to, color);
      if (p && !p.landed && p.name === 'over' && p.t * p.rate >= TWO.slash.land) { p.landed = true; onLand?.(trail.tip, color); }
    },
    set color(c) { color = c; },
    set onLand(f) { onLand = f; },
    // The left hand: a two-bone reach from the shoulder to the handle, `hold.left` metres below the right hand.
    grab(dt, holding = true) {
      if (!acts || !arm || !fore || !hand || !right) return;
      held = Math.max(0, Math.min(1, held + (holding ? dt : -dt) / TWO.letGo)); const k = smooth(held); if (k <= .001) return;
      for (const f of Object.keys(curl)) curl[f] = f === 'thumbSpread' ? shape[f] * k : shape[f].map(n => n * k);
      fist?.apply(curl);
      right.updateWorldMatrix(true, false); hand.updateWorldMatrix(true, false);
      const m = right.getWorldScale(scale).x / handScale(right, body), R = hands.Right, L = hands.Left;   // metres in this hero's world
      const at = v1.set(...R.at).multiplyScalar(1 / handScale(right, body)).applyMatrix4(right.matrixWorld), down = v2.set(...R.thru).applyQuaternion(right.getWorldQuaternion(q1)).negate();
      at.addScaledVector(down, hold.left * m);
      // the fist turns onto the handle, then the arm brings it there
      const thru = v3.set(...L.thru).applyQuaternion(hand.getWorldQuaternion(q1)).negate(); q2.setFromUnitVectors(thru, down); const want = q2.multiply(q1).clone();
      const wrist = at.sub(v4.set(...L.at).multiplyScalar(m).applyQuaternion(want));
      const a = arm.getWorldPosition(v3), e = fore.getWorldPosition(v4), h = hand.getWorldPosition(v5), l1 = a.distanceTo(e), l2 = e.distanceTo(h);
      const to = v6.copy(wrist).sub(a), d = Math.min(to.length(), (l1 + l2) * .998), x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), y = Math.sqrt(Math.max(0, l1 * l1 - x * x)); to.normalize();
      const out = e.clone().sub(a); out.addScaledVector(to, -out.dot(to)).normalize();
      const elbow = a.clone().addScaledVector(to, x).addScaledVector(out, y), end = a.clone().addScaledVector(to, d);
      aim(arm, e.clone().sub(a), elbow.clone().sub(a), k);
      const e2 = fore.getWorldPosition(new THREE.Vector3()); hand.updateWorldMatrix(true, false);
      aim(fore, hand.getWorldPosition(new THREE.Vector3()).sub(e2), end.sub(e2), k);
      hand.updateWorldMatrix(true, false); hand.getWorldQuaternion(q1); setWorld(hand, q1.slerp(want, k));
    },
    // For the checks: metres between the left fist and the handle, degrees between them, and how far the left elbow is bent.
    measure() {
      if (!acts) return null; body.updateMatrixWorld(true);
      const s = right.getWorldScale(scale).x / handScale(right, body), R = hands.Right, L = hands.Left, place = (b, p) => new THREE.Vector3(...p).multiplyScalar(1 / handScale(b, body)).applyMatrix4(b.matrixWorld);
      const down = new THREE.Vector3(...R.thru).applyQuaternion(right.getWorldQuaternion(q1)).negate(), goal = place(right, R.at).addScaledVector(down, hold.left * s), thru = new THREE.Vector3(...L.thru).applyQuaternion(hand.getWorldQuaternion(q1)).negate();
      const a = arm.getWorldPosition(new THREE.Vector3()), e = fore.getWorldPosition(new THREE.Vector3()), h = hand.getWorldPosition(new THREE.Vector3());
      return { off: place(hand, L.at).distanceTo(goal) / s, turned: down.angleTo(thru) * 180 / Math.PI, elbow: a.sub(e).angleTo(h.sub(e)) * 180 / Math.PI, held };
    },
    stop() { gone = true; trail?.dispose(); trail = null; if (acts) for (const p of Object.values(acts)) for (const a of p) { a.stop(); mixer.uncacheAction(a.getClip()); } acts = null; playing.length = 0; },
  };
}
// a hand bone's size next to the model's own (old bodies were saved a hundred times too small)
const sizes = new WeakMap(), rs = new THREE.Vector3();
export function handScale(b, body) {
  if (!sizes.has(b)) { b.updateWorldMatrix(true, false); sizes.set(b, b.getWorldScale(rs).x / body.getWorldScale(new THREE.Vector3()).x); }
  return sizes.get(b);
}
