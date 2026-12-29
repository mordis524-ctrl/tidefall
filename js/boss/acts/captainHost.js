// THE NEW CAPTAIN AT HIS TABLE (switch `newCaptain`). He sits with his back to you, one candle burning, his tablecloth over the back of the chair. He hears you. His head turns, and the other six candles
// catch, one after the other. He leans on his knee and gets up, the chair goes over. He comes to you slowly, his anchor in his hand like a cane, sets it down, and salutes.
// His end: he sinks to one knee, one candle burning. Then they come, all thirty, with their cups. He looks up, gets to his feet, holds his arm out over the hall like a host at last, they drink to him, and the sea clears the table.
// The last candle burns until the water closes over it.
// Tools: `S` in js/boss/entrance.js. Poses: js/boss/captainHost.js. Seconds, meters from his chair (x = east, z = south; the window is in the west, the doors are in the east).
import { CHAIR, tip } from '../captainSeat.js';
import { behind, drop, lay, loopAt, sits, turnHead } from '../captainHost.js';
import { candles, chainShown } from '../captainDress.js';
import { filmFor, stopFilm } from '../captainFilm.js';
import { theGuests } from '../captainGhosts.js';
import { OWN } from '../../data/captainOwn.js';
import { pool } from './water.js';
import { NEW } from '../../data/newLooks.js';
import { CANDLES } from '../../data/captainNew.js';

const WEST = -Math.PI / 2, HERO = [9.6, -6.6], A = [-.35, 0], B = [.25, -4.5], C = [-2.7, -4.9], PACE = 1.846;          // from his chair to his right, clear of the table (its corner is at -1.5, -1.9), to where the fight finds him. PACE = meters his stroll covers in a second
const RISE = 3.35, GO = 4.75, PLANT = 7.75;
export const TIMES = { act: 'captainTable', seconds: 10.1, from: 7.0, again: 3.1, name: 7.95, pace: undefined, die: 9.7 };
export function enter(S) {
  const { THREE, sat, smooth } = S, col = c => new THREE.Color(...c), at = [S.at.x + C[0], S.at.z + C[1]], face = Math.atan2(HERO[0] - at[0], HERO[1] - at[1]), dust = (x, z, n, y = .3) => S.burst(S.at.x + x, S.y0 + y, S.at.z + z, col([.95, .85, 1.0]), n);
  S.hero.x = HERO[0]; S.hero.z = HERO[1]; if (S.first) tip(0); let fell = false, steps = 0;
  // the way as a table of lengths, so that his feet stand still on the floor
  const P = [], N = 60; let L = 0; const pt = u => [(1 - u) ** 2 * A[0] + 2 * u * (1 - u) * B[0] + u * u * C[0], (1 - u) ** 2 * A[1] + 2 * u * (1 - u) * B[1] + u * u * C[1]]; for (let i = 0; i <= N; i++) { const p = pt(i / N); if (i) L += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]); P.push([...p, L]); }
  const along = s => { let i = 1; while (i < N && P[i][2] < s) i++; const a = P[i - 1], b = P[i], k = sat((s - a[2]) / (b[2] - a[2] || 1)); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, Math.atan2(b[0] - a[0], b[1] - a[1])]; };
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), last = { look: 0, rise: 0, go: 0, d: 0, calm: 0 }, light = [];
  for (let i = 1; i < 7; i++) light.push([1.75 + (i - 1) * .20, () => { candles(S.e.mdl.body, i + 1); S.sfx('lampFlick', { volume: .5, pitch: .9 + i * .07 }); }]);
  if (S.first) candles(S.e.mdl.body, 1, true);
  return {
    film: filmFor(S.first, () => { tip(1); fell = true; candles(S.e.mdl.body, 7, true); }),          // the owner's film in place of everything up to the salute
    camera: [
      [0, [7.4, 3.9, 1.5], [-3, 2.35, -.7]], [1.5, [6.0, 3.4, 1.3], [-3, 2.4, -.7]], [3.1, [4.5, 3.0, 1.1], [-2, 2.55, -.5]],          // from behind: the tablecloth, the one candle, the window
      [3.2, [-4.6, 1.35, -2.2], [.0, 2.15, 0], 'cut'], [4.6, [-5.0, 1.15, -2.7], [-.1, 3.0, 0]],          // from the table: he gets up
      [4.75, [2.6, 1.5, -9.8], [-1.6, 2.5, -1.4], 'cut'], [7.3, [2.9, 1.35, -8.9], [-2.6, 2.75, -4.6]],          // he comes to you
      [8.0, [3.3, 1.5, -7.6], [-2.7, 2.7, -4.9]], [10.1, [3.0, 1.6, -7.2], [-2.7, 2.75, -4.9]],
    ],
    events: [
      [.05, () => S.sfx('seaPull', { volume: .55 })], [1.35, () => S.sfx('smallStep', { volume: .8 })], ...light, [3.0, () => S.sfx('wakeFire', { volume: .35 })],
      [RISE + .5, () => S.sfx('climb', { volume: .8 })], [RISE + .92, () => { S.sfx('handSlam'); S.shake(.30); dust(2.0, 0, 26); fell = true; }],
      ...[.30, .95, 1.60, 2.25].map(t => [GO + t, () => { S.sfx('land', { volume: .55 + steps++ * .08 }); S.shake(.07); }]),
      [PLANT, () => { S.sfx('slam', { big: true, echo: .4, volume: .9 }); S.shake(.45); S.burst(at[0], S.y0 + .4, at[1], col([.45, 1.5, 1.35]), 36); S.ring(at[0], at[1], .6, 5.5, new THREE.Color(.5, 1.3, 1.2), .6, S.y0 + .12); }],
      [PLANT + .15, () => S.cue('salute')], [PLANT + 1.15, () => { S.sfx('farCannon'); S.shake(.06); }],
    ].sort((a, b) => a[0] - b[0]),
    update(t) {
      S.e.g.visible = true; last.t = t; last.look = 1.05 * smooth((t - 1.25) / .6) * (1 - smooth((t - 3.05) / .35)); last.rise = t - RISE; const w = sat((t - GO) / (PLANT - GO - .15)), e = w < .12 ? w * w / .24 : w > .86 ? .87 - (1 - w) ** 2 / .28 : w - .06; last.d = L * sat(e / .87);          // he starts and stops softly
      last.w = w;
      const [x, z, dir] = along(last.d), turn = smooth((t - GO + .12) / .55), end = smooth((t - PLANT + 1.0) / .95), walk = WEST + wrap(dir - WEST) * turn, yaw = walk + wrap(face - walk) * end; S.put(x * sat(t > RISE ? 1 : 0), z, 0, yaw);
      const f = sat((t - RISE - .56) / .36); tip(f ** 2 + (fell ? -.05 * Math.max(0, Math.sin((t - RISE - .92) * 16)) * Math.exp(-(t - RISE - .92) * 7) : 0));
    },
    after(t) {
      const E = S.e, r = last.rise;
      if (r < 0) { sits(E, t, last.look); return; } behind(E, 1 - sat((r - .45) / .25));
      if (t < GO) { lay(E, 'getup', r); return; }
      const k = 1 - sat((t - PLANT - .72) / .18); if (k <= 0) { drop(E); return; }          // from here on he salutes: the same stance, so nobody sees the change
      const go = sat((t - GO) / .3), stop = smooth((t - PLANT + .45) / .4); lay(E, 'salute', .56, k); lay(E, 'stroll', loopAt(E, 'stroll', last.d / PACE), k * go * (1 - stop)); if (go < 1) lay(E, 'getup', 1.7, 1 - go);
      const hand = E.mdl.body; if (k > 0 && t < PLANT + .3) armDown(E, 1 - smooth((t - PLANT - .05) / .3));
    },
    end() { stopFilm(); tip(1); drop(S.e); behind(S.e, 0); candles(S.e.mdl.body, 7, true); S.cue(null); S.put(C[0], C[1], 0, face); },
  };
}
// the salute's stance with the left arm still hanging: taken from the stroll's first picture
const LEFT = ['shL', 'armL', 'foreL', 'twistL', 'handL'];
function armDown(E, k) { const clip = E.mdl.acts.getup?.getClip(); if (!clip || k <= 0) return; for (const T of clip.tracks) { const [n, w] = T.name.split('.'); if (w !== 'quaternion' || !LEFT.includes(n)) continue; const o = E.laid?.get(n); if (!o) continue; T.f_ ??= T.createInterpolant(); const v = T.f_.evaluate(clip.duration); o.tmp ??= o.b.quaternion.clone(); o.b.quaternion.slerp(o.tmp.fromArray(v), k); o.qo.copy(o.b.quaternion); } }

const UP = 7.75;          // he goes under
export function die(S) {
  const { THREE, sat, smooth, ease, e } = S, yaw = Math.hypot(S.at.x, S.at.z) > 2.5 ? Math.atan2(-S.at.x, -S.at.z) : S.toHero(), c = Math.cos(yaw), s = Math.sin(yaw), at = (side, out) => [side * c + out * s, -side * s + out * c];          // side = to his left, out = in front of him
  const cam = (side, up, out, ls, lu, lo) => { const [x, z] = at(side, out), [a, b] = at(ls, lo); return [[x, up, z], [a, lu, b]]; }, P = pool(S, 4.6), sea = new THREE.Color(.45, 1.5, 1.35), drops = n => S.burst(S.at.x, S.y0 + .4, S.at.z, sea, n), G = theGuests(); P.m.position.set(S.at.x, S.y0 + .06, S.at.z);
  // thirty places around him, in two rings, none between him and the camera
  const seats = []; for (let i = 0; i < 30; i++) { const ring = i % 2, a = (.17 + .66 * ((i >> 1) + (ring ? .5 : 0)) / 14.6) * Math.PI * 2, r = ring ? 7.0 : 5.1, [x, z] = at(Math.sin(a) * r, Math.cos(a) * r), X = S.at.x + x, Z = S.at.z + z; if (Math.max(Math.abs(X), Math.abs(Z)) < 16.3) seats.push({ x: X, z: Z, yaw: Math.atan2(-x, -z), late: ((i * 11) % 30) * .038 }); }
  if (NEW.captainCandles) candles(e.mdl.body, 1); else candles(e.mdl.body, 7);          // no candle ever lights up again (the owner, Dec 29)
  return {
    camera: [
      [0, ...cam(2.7, 1.5, 5.9, 0, 2.2, 0)], [1.0, ...cam(2.3, 1.2, 5.0, 0, 1.75, .1)], [2.9, ...cam(1.5, 1.15, 4.1, -.05, 1.85, .1)],          // he goes down on one knee
      [2.95, ...cam(-5.2, 3.4, 8.6, 0, 1.7, -.6), 'cut'], [5.1, ...cam(-3.6, 2.7, 8.9, 0, 2.0, -.6)],          // they are all there. He gets up
      [5.15, ...cam(2.3, 1.75, 5.7, .25, 2.55, 0), 'cut'], [7.5, ...cam(1.3, 1.95, 6.7, .2, 2.4, 0)], [9.7, ...cam(.4, 1.9, 7.0, 0, 1.1, 0)],          // please, sit down
    ],
    events: [
      [.02, () => { S.sfx('bossFall'); S.shake(.4); drops(20); S.cue(null); }], [.9, () => { S.sfx('handSlam'); S.shake(.22); drops(14); }], [2.0, () => S.sfx('frostMist', { volume: .7, pitch: .8 })], [2.4, () => S.sfx('lampFlick', { volume: .4 })],
      [5.9, () => S.sfx('guestsCheer')], [UP - .5, () => { S.sfx('seaTake'); }], [UP + .1, () => chainShown(e.mdl.body, false)], [UP + 1.18, () => { candles(e.mdl.body, 0); S.sfx('lampOut'); drops(30); S.shake(.16); }],
    ].sort((a, b) => a[0] - b[0]),
    update(t) {
      P.tick(t); S.light(1 - .30 * smooth((t - 1.6) / 1.2) * (1 - smooth((t - 9.0) / .6))); P.size = ease((t - UP + 1.1) / 1.6) * (1 - .62 * smooth((t - 9.0) / .7)); P.alpha = 1 - smooth((t - 9.35) / .3); const k = sat((t - UP) / 1.45); S.put(0, 0, -5.2 * k * k, yaw); G?.tick(1 / 60);
      seats.forEach((q, i) => { const up = smooth((t - 2.0 - q.late) / .8), end = 1 - smooth((t - UP - .15 - q.late * .7) / .8), cup = smooth((t - 5.75 - q.late * .3) / .28) * (1 - .6 * smooth((t - 6.5) / .5)); G?.set(i, q.x, S.y0 - .35 * (1 - up) + .22 * cup + .04 * Math.sin(t * 1.7 + i * 1.3), q.z, q.yaw, { size: OWN.thirty.size, seen: Math.min(up, end) * .97, lean: -.10 * cup + .05, hot: .25 * cup }, true); });
    },
    after(t) { lay(e, 'farewell', t, sat(t / .14)); },
    end() { drop(e); chainShown(e.mdl.body, true); e.g.visible = false; e.lift = 0; G?.hide(); },
  };
}
