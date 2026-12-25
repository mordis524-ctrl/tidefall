// TWO WEAPONS AT ONCE: plays the moves for a weapon in each hand. It answers to the same calls as js/looks/twoHands.js, so js/heroModel.js
// treats both alike. Numbers in js/data/dualWield.js, clips in assets/models/dual/ (tools/blender-heroes/rig/dualwield.py).
// Every clip is played as two halves, legs and upper body, so a hero can cut while running. Each blade draws its own slash along its real path.
import * as THREE from 'three';
import { gltfLoader } from '../models.js';
import { WEAPONS } from '../weapons.js';
import { typeOf } from '../data/grips.js';
import { heavyTrail } from '../fx/heavyTrail.js';
import { DUAL, dualFile } from '../data/dualWield.js';
import { NEW } from '../data/newLooks.js';
import { START } from './stand.js';

const files = new Map(), NAMES = { idle: 'DualIdle', run: 'DualRun', right: 'DualRight', left: 'DualLeft', both: 'DualBoth' };
const LEGS = /(Hips|UpLeg|Leg|Foot|ToeBase|Toe_End)\.|^x_skirt/, smooth = x => x * x * (3 - 2 * x);
export function loadDual(key) {
  const url = dualFile(key);
  if (!files.has(url)) files.set(url, gltfLoader.loadAsync(url).then(g => {
    const clips = {}; for (const c of g.animations) { const half = (n, legs) => new THREE.AnimationClip(n, c.duration, c.tracks.filter(t => LEGS.test(t.name) === legs)); clips[c.name] = [half(c.name + '_legs', true), half(c.name + '_up', false)]; }
    return clips;
  }));
  return files.get(url);
}
export const swingRate = beat => Math.min(DUAL.fastest, Math.max(DUAL.slowest, DUAL.beat / beat));
// how far from the fist a blade starts and ends to draw its slash, in metres
function cutOf(id) { const W = WEAPONS[id], tip = W.grip ? (.5 - W.grip[1]) * W.length : W.length * .8, S = DUAL.slash, far = tip * (S.long[typeOf(id)] || S.long.other); return [far * S.inner, far]; }

export function createDual(body, mixer, key, ids) {   // ids = { right, left } (WEAPONS ids)
  let acts = null, gone = false, turn = 0, since = 99, colors = ['#ffffff', '#ffffff'];
  const playing = [], trails = [null, null], hands = ['Right', 'Left'].map(s => body.getObjectByName('mixamorig' + s + 'Hand'));
  loadDual(key).then(clips => {
    if (gone) return; acts = {};
    for (const [k, n] of Object.entries(NAMES)) acts[k] = (k === 'run' && NEW.heroRuns && clips.DualRunOwn/* RUNS */ || clips[n]).map(c => { const a = mixer.clipAction(c); a.enabled = true; a.setEffectiveWeight(0); if (k !== 'idle' && k !== 'run') { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; } else a.play(); return a; });
  }).catch(e => console.warn('Two-weapon moves failed to load:', key, e));
  return {
    dual: true,
    get ready() { return !!acts; },
    get swinging() { return playing.length > 0; },
    acts: () => acts,
    runClips: () => acts?.run.map(a => a.getClip()),
    hitIn: beat => DUAL.hit / swingRate(beat),
    // hand = right, left or both; without it (a friend's hero) they take turns. Returns the seconds until the blade is there.
    swing(beat = DUAL.beat, hand) {
      if (!acts) return null;
      if (since > DUAL.pause) turn = 0;
      const name = hand || DUAL.order[turn % DUAL.order.length], rate = swingRate(beat), pair = acts[name]; turn = DUAL.order.indexOf(name) + 1; since = 0;
      const old = playing.findIndex(p => p.name === name); if (old >= 0) playing.splice(old, 1);
      for (const a of pair) { a.reset(); a.setEffectiveTimeScale(rate); a.setEffectiveWeight(0); a.play(); }
      playing.push({ name, pair, w: 0, t: 0, rate, end: pair[0].getClip().duration / rate });
      return DUAL.hit / rate;
    },
    update(dt, { run = 0, speed = 1, other = 0 } = {}) {
      since += dt; if (!acts) return;
      let left = 1; const share = new Map();   // how much of the body each move has, newest swing first
      for (let i = playing.length - 1; i >= 0; i--) {
        const p = playing[i]; p.t += dt; p.w = Math.min(1, p.w + dt / (.05 / p.rate));
        const out = Math.max(0, Math.min(1, (p.end - p.t) / .14)), w = smooth(p.w) * smooth(out) * left;
        if (out <= 0 || left <= .001) { for (const a of p.pair) a.stop(); playing.splice(i, 1); continue; }
        share.set(p, w); left -= w;
      }
      const keep = 1 - other, still = 1 - run; let legs = 0;
      for (const [p, w] of share) { p.pair[0].setEffectiveWeight(w * still * keep); p.pair[1].setEffectiveWeight(w * keep); legs += w * still; }
      acts.run[0].setEffectiveWeight((1 - legs) * run * keep); acts.idle[0].setEffectiveWeight((1 - legs) * still * keep);
      acts.run[1].setEffectiveWeight(left * run * keep); acts.idle[1].setEffectiveWeight(left * still * keep);
      for (const a of acts.run) { if (NEW.heroRuns && run < .02) a.time = START * a.getClip().duration;/* RUNS: every run starts with the same step */ a.setEffectiveTimeScale(speed); }
    },
    // After mixer.update: the two slashes
    lead(dt) {
      if (!acts) return; const p = playing.at(-1), t = p ? p.t * p.rate : 9;
      for (const [i, id] of [ids.right, ids.left].entries()) {
        const pivot = hands[i]?.children.find(c => c.userData.weapon && c.children.length); if (!pivot) continue;
        if (trails[i]?.pivot !== pivot) { trails[i]?.dispose(); trails[i] = Object.assign(heavyTrail(body, pivot, { cut: cutOf(id), soft: true }), { pivot }); }
        const mine = p && (p.name === 'both' || p.name === (i ? 'left' : 'right')); trails[i].update(dt, !!mine && t > (p.name === 'both' ? DUAL.slash.fromBoth : DUAL.slash.from) && t < DUAL.slash.to, colors[i]);
      }
    },
    grab() {},
    set color(c) { colors = Array.isArray(c) ? c : [c, c]; },
    set onLand(f) { /* nothing comes down on the ground */ },
    stop() { gone = true; for (const t of trails) t?.dispose(); if (acts) for (const p of Object.values(acts)) for (const a of p) { a.stop(); mixer.uncacheAction(a.getClip()); } acts = null; playing.length = 0; },
  };
}
