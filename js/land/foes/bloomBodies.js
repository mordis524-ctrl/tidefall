// BODIES OF THE WINDY FLOWER HILLS' OWN CREATURES: a dandelion clock, a tulip on a spring, a kite nobody holds, a stack of hay.
// Sculpted by tools/atelier/bloomland/bloom_bodies.py (bones, no clips). The same way of working as bodies.js next door: pose(state, k, speed, t, f)
// every frame, glow(1), fall(seconds) = its last moment, false when it is over. bodies.js hands over `creature` and puts these into its own table.
import * as THREE from 'three';
import { NEW } from '../../data/newLooks.js';
export const BLOOM_FILES = Object.fromEntries(Object.entries({ blowball: 'bloom_blowball', twolip: 'bloom_twolip', looseKite: 'bloom_kite', haymaker: 'bloom_haymaker' }).map(([k, v]) => [k, 'bloomland/' + v + (NEW.nearFoes ? '_near' : '')]));   // NEARFOES: the same bones, sculpted for a camera three meters away (bloom_bodies_near.py)
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, S = Math.sin, C = Math.cos;
const SIDES = [['L', 1], ['R', -1]], HANG = new THREE.Quaternion().setFromEuler(new THREE.Euler(-.62, 0, 0)), REAR = new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.05, 0, 0)), NOSE = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, .62, .78).normalize(), Math.PI), LIE = new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.46, 0, 0)), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion();

export const bloomBodies = creature => ({
  // ---------- the ribbons: these two may be funny ----------
  blowball() {
    const b = creature('blowball');
    const pose = (s, k, v, t) => {
      b.tick(t); const bare = s === 'blow' || s === 'bald', hold = b.ease('hold', s === 'wind' ? step(0, .75, k) : 0, 14), puff = b.ease('puff', s === 'blow' ? 1 - k : 0, 26), hit = b.ease('hit', s === 'bump' ? 1 : 0, 24), sad = b.ease('sad', s === 'bald' ? 1 : 0, 9);
      const fl = b.ease('fl', bare ? 0 : 1, s === 'blow' ? 30 : 5), w = b.beats('w', s === 'bald' ? 21 : 13), sw = S(w) * v, hum = hold * S(t * 38) * .02;
      b.man.position.set(hum, Math.abs(C(w * .5)) * .07 * v - hold * .02, hit * .20 - hold * .12 + puff * .10); b.man.rotation.set(.10 * v + hit * .42 - hold * .20 + puff * .30 + sad * .10 * v, 0, sw * .10);
      b.size('ball', 1 + hold * .16 - puff * .06, 1 + hold * .14 + S(w) * .02 * v); b.turn('ball', S(t * 1.6) * .03, S(t * .8) * .10 * (1 - v) * (1 - hold), sw * .07 + sad * S(t * 26) * .05); b.move('ball', 0, S(t * 2.2) * .012 * (1 - v), 0);
      const fs = Math.max(.001, fl * (1 + hold * .12 + .02 * S(t * 3))); b.size('fluff', fs); b.turn('fluff', S(t * 1.1) * .05, 0, S(t * 1.7) * .06 + sw * .08);
      for (const [n, d] of SIDES) { b.size('cheek' + n, Math.max(.45, .62 + hold * 1.15 - puff * .1)); b.move('cheek' + n, d * hold * .06, hold * .01, hold * .04); }
      b.move('brow', 0, -.028 * hit + .055 * sad - .02 * hold, .015 * hold); b.turn('brow', 0, 0, 0); b.size('brow', 1, 1 - 1.7 * sad); b.size('lip', 1 - hold * .5 + puff * .3, 1 - hold * .2 + puff * 1.6); b.move('lip', 0, 0, puff * .05 + hold * .03);
      for (let i = 0; i < 4; i++) { const sx = i < 2 ? 1 : -1, sz = i % 2 ? -1 : 1, st = S(w + (sx * sz > 0 ? 0 : Math.PI)); b.turn('leg' + i, -st * .42 * v, 0, sx * (Math.max(0, st) * .26 * v - hold * .05)); }
      b.glow(.84 + hold * .10 + .04 * S(t * 2.2)); return b;
    };
    return { ...b, pose, fall(t) {                                          // plop, on his back, and all four roots in the air
      if (!t) b.tick(0); const a = step(0, .28, t), e = step(1.3, 1.7, t); b.size('fluff', Math.max(.001, 1 - t * 7)); b.man.rotation.set(-a * 1.5, 0, 0); b.man.position.set(0, a * .36 + S(clamp((t - .26) / .2) * Math.PI) * .09, 0); b.size('brow', 1, -.7);
      for (let i = 0; i < 4; i++) b.turn('leg' + i, S(t * 24 + i * 2) * .3 * (1 - step(.5, 1, t)), 0, 0); b.man.scale.setScalar(Math.max(.01, 1 - e)); return t < 1.7; } };
  },
  twolip() {
    const b = creature('twolip');
    const pose = (s, k, v, t) => {
      b.tick(t); const wind = b.ease('wind', s === 'wind' ? step(0, .7, k) : 0, 16), snap = b.ease('snap', s === 'snap' ? 1 : 0, 34), stuck = b.ease('stuck', s === 'stuck' ? 1 : 0, 26), back = b.ease('back', s === 'back' ? 1 : 0, 14);
      const w = t * 8.4, hop = Math.abs(S(w)) * v, land = Math.pow(Math.max(0, C(w * 2)), 2) * v, tug = stuck * Math.max(0, S(t * 5.2)) * S(t * 34), sc = 1 - wind * .46 + snap * .55 - land * .26 + hop * .14 + S(t * 2.1) * .035 * (1 - v) + stuck * (.10 * S(t * 5.2) - .05) + back * .1, H = (sc - 1) * .96;
      b.man.position.set(tug * .03, hop * .26 * (1 - stuck) + stuck * 1.02 + snap * .12, -wind * .16 - stuck * .78); b.man.rotation.set(.10 * v - wind * .22 + snap * .95 + stuck * 2.25, 0, S(w * .5) * .10 * v + tug * .10);
      b.size('coil', 1, Math.max(.2, sc)); b.turn('coil', 0, 0, 0); b.move('head', 0, H, 0);
      b.turn('head', -1.0 + S(t * 1.3) * .07 + wind * .46 + .10 * v + snap * .13 - stuck * .04 + land * .10, S(t * .8) * .22 * (1 - v) * (1 - wind) * (1 - stuck), S(w * .5) * .12 * v); b.size('head', 1 + wind * .10);
      const gape = wind * .74 + (s === 'snap' ? .85 * (1 - step(.55, 1, k)) : 0) + stuck * .16 + Math.max(0, S(t * 1.7) - .86) * .7 * (1 - v), open = b.ease('open', gape, s === 'snap' ? 40 : 18); b.turn('up', -open * .82, 0, 0); b.turn('low', open * .62, 0, 0); b.move('tongue', 0, 0, wind * .08 + snap * .1); b.turn('tongue', S(t * 9) * .10 * open, S(t * 7) * .12 * open, 0);
      for (const [n, d] of SIDES) b.turn('leaf' + n, -.1 * v, d * (wind * .5 - snap * .5), d * (.10 * S(t * 1.9 + d) + hop * .55 - land * .3 + wind * .42 - snap * .7 + stuck * (.5 + .35 * S(t * 12 + d))));
      b.glow(.55 + open * .75 + .08 * S(t * 2.6)); return b;
    };
    return { ...b, pose, fall(t) {                                          // the spring goes slack, and the bud opens at last. It would have been pretty
      if (!t) b.tick(0); const a = step(0, .45, t), o = step(.35, .95, t), e = step(2, 2.5, t); b.size('coil', 1, 1 - a * .72 + S(t * 26) * .05 * (1 - a)); b.move('head', 0, -a * .84, a * .16); b.turn('head', -1.0 - a * .35, 0, a * .15); b.turn('up', -o * .95); b.turn('low', o * .95); for (const [n, d] of SIDES) b.turn('leaf' + n, 0, 0, -d * a * .5); b.glow(Math.max(0, 1.1 - t * .5)); b.man.position.y = 0; b.man.scale.setScalar(Math.max(.01, 1 - e)); return t < 2.5; } };
  },
  // ---------- farther up ----------
  looseKite() {
    const b = creature('looseKite'), N = 8;
    const tail = (t, hang, curl, whip, side = 0) => { for (let i = 0; i < N; i++) b.turn('tail' + i, (i ? -.04 : hang) + S(t * 2.6 - i * .75) * .09 * whip, curl * (i % 2 ? .3 : -.2), (i ? 0 : side) + S(t * 3.4 - i * .85) * (.12 + .04 * i) * whip + curl * (i % 3 ? .85 : -.5)); };
    const pose = (s, k, v, t) => {
      b.tick(t); const rear = b.ease('rear', s === 'wind' ? step(0, .5, k) : 0, 12), dive = b.ease('dive', s === 'dive' || (s === 'wind' && k > .78) ? 1 : 0, 13), down = b.ease('down', s === 'tangled' ? 1 : 0, 14), fly = 1 - down, B = b.bones.kite, tug = down * Math.max(0, S(t * 4.6)) * S(t * 30);
      q0.copy(HANG).slerp(REAR, rear * (1 - dive)).slerp(q1.copy(NOSE), dive); q0.slerp(LIE, down); if (B) B.o.quaternion.copy(q0).multiply(q1.setFromAxisAngle(Z, (S(t * 1.5) * .16 + S(t * 2.7) * .06) * (1 - dive) * fly + tug * .10));
      b.man.position.set(S(t * 1.1) * .10 * fly * (1 - dive), (S(t * 1.9) * .13 + rear * .45) * fly - dive * .95 * fly - down * 1.62 + tug * .06, -rear * .5 * (1 - dive)); b.man.rotation.set(0, 0, -S(t * .9) * .08 * fly + .14 * v * (1 - dive));
      tail(t, 1.15 * (1 - dive) * fly + down * .1, down + .10 * fly * (1 - dive), (1 + rear * 1.3) * (1 - down * .75), .95 * fly * (1 - dive)); b.move('jaw', 0, S(t * 2.3) * .01 - .05 * dive - rear * .03, 0); b.turn('line', .3 * S(t * 2.1) - dive * .8, 0, .4 * S(t * 1.6));
      b.glow(.72 + rear * .75 + dive * .35 - down * .35 * (.5 + .5 * S(t * 11)) + .06 * S(t * 2)); return b;
    };
    return { ...b, pose, fall(t) {                                          // nobody holds him, nobody hunts him: the wind takes him up and away
      if (!t) b.tick(0); const a = step(0, .5, t), u = Math.max(0, t - .35); const B = b.bones.kite; if (B) B.o.quaternion.copy(HANG).multiply(q1.setFromAxisAngle(Z, t * 2.2 * a + S(t * 5) * .2)); tail(t, 1.2, 0, 1.6); b.man.position.set(u * u * 1.2, u * u * 2.6 - S(clamp(t / .35) * Math.PI) * .25, -u * u * .8); b.glow(Math.max(0, .9 - t * .5)); b.man.scale.setScalar(Math.max(.01, 1 - step(1.2, 2.1, t))); return t < 2.1; } };
  },
  haymaker() {
    const b = creature('haymaker');
    const pose = (s, k, v, t, f = {}) => {
      b.tick(t); const lit = b.ease('lit', f.lit > 0 ? 1 : 0, 6), one = b.ease('one', s === 'one' ? step(0, .8, k) : 0, 16), two = b.ease('two', s === 'two' ? step(0, .8, k) : 0, 16), h1 = b.ease('h1', s === 'hit1' ? 1 : 0, 30), h2 = b.ease('h2', s === 'hit2' ? 1 : 0, 30);
      const wind = b.ease('wind', s === 'wind' ? step(0, .8, k) : 0, 10), swing = b.ease('swing', s === 'swing' ? step(0, .55, k) : s === 'spent' ? 1 - step(.5, 1, k) : 0, s === 'swing' ? 40 : 7), spent = b.ease('spent', s === 'spent' ? 1 - step(.75, 1, k) : 0, 8);
      const w = t * 4.4, sw = S(w) * v, br = S(t * 1.5) * (1 - v), tw = -.42 * one + .50 * h1 + .42 * two - .50 * h2 - 1.05 * wind + 1.45 * swing, heave = spent * S(t * 7);
      b.man.position.set(0, Math.abs(C(w)) * .07 * v - .10 * wind - .08 * (h1 + h2) - .10 * spent, .22 * (h1 + h2) - .20 * wind + .25 * swing); b.man.rotation.set(0, 0, sw * .06 + heave * .015);
      b.turn('body', .05 * v + .10 * spent, tw * .30, sw * .05); b.size('body', 1 + br * .012 + .02 * wind, 1 - br * .012 + heave * .02 - .05 * wind);
      b.turn('chest', .10 + .06 * v + .26 * (h1 + h2) - .16 * (one + two) - .12 * wind + .14 * swing + .20 * spent, tw * .72, sw * .07 - .12 * wind + .10 * swing); b.turn('head', -.52 - .10 * (h1 + h2) + .28 * spent + br * .03, -tw * .72 + S(t * .6) * .22 * (1 - v) * (1 - wind) * (1 - spent), S(t * .9) * .04); b.turn('fork', S(t * 2.3) * .02 + sw * .05 + heave * .05, 0, S(t * 1.7) * .02 - tw * .08);
      for (const [n, d] of SIDES) {
        const mine = d > 0 ? [one, h1] : [two, h2], up = mine[0], hit = mine[1], right = d < 0 ? 1 : 0, arc = right * wind, sl = right * swing;
        b.turn('leg' + n, -d * sw * .42, 0, 0); b.move('leg' + n, 0, Math.max(0, d * C(w)) * .12 * v, 0);
        b.turn('arm' + n, d * sw * .34 - .62 * up - .55 * hit + arc * .55 - sl * .70 + .15 * spent + br * .02, d * .15 * (up - hit) + arc * .3, d * (.10 + .05 * br + .62 * up - .12 * hit + 1.02 * arc + .95 * sl - .12 * spent + .10 * wind * (1 - right)));
        b.turn('fore' + n, -.12 - 1.35 * up - .22 * hit - .25 * arc - .35 * sl - .10 * v, 0, d * (-.12 - .25 * up + .35 * arc + .10 * sl)); b.turn('fist' + n, S(w + d) * .1 * v - 1.2 * up, 0, 0); b.size('fist' + n, 1 + .16 * hit + .22 * arc + .28 * sl + .05 * up);
        b.size('hot' + n, Math.max(.001, lit * (1 + .10 * S(t * 23 + d) + .3 * (hit + sl)))); b.turn('hot' + n, S(t * 9 + d) * .14, 0, S(t * 13) * .06);
      }
      b.glow(.80 + .10 * S(t * 1.8) + .75 * wind + .4 * (one + two) + .5 * lit + .12 * lit * S(t * 27) - .45 * spent); return b;
    };
    return { ...b, pose, fall(t) {                                          // the twine gives, and he is what he was before somebody stacked him
      if (!t) b.tick(0); const a = step(.05, .75, t), e = step(2.6, 3.3, t); b.man.position.set(0, 0, 0); b.turn('body', a * .12); b.move('body', 0, -a * .52, 0); b.size('body', 1 + a * .30, 1 - a * .52); b.turn('chest', a * .5); b.move('chest', 0, -a * .30, 0); b.turn('head', a * .5); b.move('head', 0, -a * .16, 0);
      for (const [n, d] of SIDES) { b.turn('arm' + n, 0, 0, d * a * .95); b.turn('fore' + n, 0, 0, -d * a * .9); b.size('hot' + n, .001); b.size('leg' + n, 1, Math.max(.05, 1 - a)); b.turn('fist' + n, t * 1.5 * (1 - step(.8, 1.6, t))); } b.glow(Math.max(0, .9 - t * .8)); b.man.scale.set(1, Math.max(.01, 1 - e), 1); return t < 3.3; } };
  },
});
const Z = new THREE.Vector3(0, 0, 1);
