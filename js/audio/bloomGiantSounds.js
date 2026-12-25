// SOUNDS of the two giants of the Dandledown, made in code like js/audio/giantSounds.js (same building blocks, same mixer).
import { soundTable } from './giantSounds.js';

const GAP = { lionStep: .10, lionBlow: .14, seedLand: .05, tapFinger: .05, rootDrag: .5, thornUp: .035, petalHit: .07, lionHit: .07, stemCreak: .3, heartBeat: .5 };
const SCALE = [523, 587, 659, 698, 784, 880, 988, 1047, 1175, 1319, 1397, 1568];   // the count: one step up for every tuft that leaves
const sounds = ({ tone, noise, boom, crack, vary }) => ({
  // --- Clockmane
  lionPurr: () => { for (let i = 0; i < 14; i++) noise({ dur: .07, a: .02, peak: .055 + .02 * Math.sin(i * .45), type: 'lowpass', f: 210, delay: i * .075 }); tone({ type: 'triangle', f: 44, f2: 50, dur: 1.1, a: .5, peak: .07 }); },
  lionStep: () => { boom(vary(70), 40, .28, .34); noise({ dur: .14, peak: .10, type: 'lowpass', f: 500, f2: 160 }); },
  lionYawn: () => { tone({ type: 'sawtooth', f: 120, f2: 74, dur: 1.1, a: .4, peak: .09 }); noise({ long: true, dur: 1.2, a: .5, peak: .12, f: 500, f2: 240, q: 1.4 }); },
  lionRoar: () => { for (const [f, p, d] of [[92, .22, 0], [97, .18, 13], [138, .10, -9], [184, .06, 5]]) { tone({ type: 'sawtooth', f, f2: f * 1.35, dur: .5, a: .08, peak: p, detune: d }); tone({ type: 'sawtooth', f: f * 1.35, f2: f * .62, dur: 1.5, a: .05, peak: p, delay: .4, detune: d }); } noise({ long: true, dur: 1.9, a: .12, peak: .40, f: 520, f2: 260, q: .8 }); noise({ long: true, dur: 1.4, a: .1, peak: .12, f: 1600, f2: 700, q: 1 }); boom(50, 30, 1.6, .55); },
  lionSwipe: () => { noise({ dur: .28, a: .1, peak: .34, f: 420, f2: 1500, q: .9 }); boom(80, 44, .4, .5, .08); for (let i = 0; i < 3; i++) noise({ dur: .05, peak: .14, type: 'highpass', f: 2600, delay: .10 + i * .03 }); },
  lionCrouch: () => { for (let i = 0; i < 5; i++) noise({ dur: .09, peak: .08, f: 700, q: 2, delay: i * .15 }); tone({ type: 'sawtooth', f: 62, f2: 84, dur: .9, a: .5, peak: .08 }); },
  lionLeap: () => { noise({ dur: .5, a: .2, peak: .26, f: 300, f2: 1100, q: .8 }); },
  lionLand: () => { boom(50, 26, 1, .95); crack(.36, 1100); noise({ long: true, dur: .7, peak: .32, type: 'lowpass', f: 900, f2: 100 }); },
  lionTail: () => { noise({ dur: .35, a: .16, peak: .34, f: 500, f2: 2200, q: 1.2 }); crack(.22, 2400, .16); },
  lionBreath: () => { noise({ long: true, dur: 1.2, a: 1., peak: .26, f: 300, f2: 1400, q: 1 }); },
  lionBlow: () => { noise({ long: true, dur: .4, a: .05, peak: .24, type: 'bandpass', f: vary(900), f2: 620, q: .5 }); noise({ long: true, dur: .35, a: .05, peak: .08, f: vary(3000), q: .6 }); },
  lionHit: () => { noise({ dur: .07, peak: .2, type: 'lowpass', f: vary(1100) }); tone({ type: 'triangle', f: vary(170), f2: 90, dur: .10, peak: .18 }); },
  lionSigh: () => { noise({ long: true, dur: 1.4, a: .1, peak: .24, f: 700, f2: 220, q: .8 }); tone({ type: 'sawtooth', f: 105, f2: 58, dur: 1.3, a: .1, peak: .10 }); boom(56, 34, .7, .5); },
  lionGasp: () => { noise({ dur: .35, a: .28, peak: .24, f: 600, f2: 1900, q: 1.2 }); tone({ type: 'triangle', f: 330, f2: 392, dur: .3, a: .02, peak: .06, delay: .3 }); },
  petalsOff: () => { noise({ long: true, dur: 1.3, a: .05, peak: .24, f: 2400, f2: 900, q: .5 }); [784, 988, 1175, 1568].forEach((f, i) => tone({ f, dur: .7, a: .01, peak: .05, delay: i * .09 })); },
  seedOff: n => { const f = SCALE[Math.min(11, (n || 1) - 1)]; tone({ type: 'triangle', f, dur: .9, a: .003, peak: .15 }); tone({ f: f * 2.76, dur: .35, a: .002, peak: .04 }); tone({ f: f * 5.4, dur: .12, a: .002, peak: .018 }); noise({ dur: .18, a: .05, peak: .06, f: 3200, q: .8 }); },
  seedLand: () => { noise({ dur: .22, a: .01, peak: .20, f: vary(1500), f2: 500, q: .7 }); boom(vary(120), 70, .2, .25); },
  hourStroke: n => { const f = 196; tone({ type: 'triangle', f, dur: 1.1, a: .004, peak: .10 + .010 * (n || 1) }); tone({ f: f * 2.4, dur: .8, a: .003, peak: .06 }); tone({ f: f * 3.8, dur: .4, a: .002, peak: .035 }); boom(98, 90, .5, .16); },
  hourStrikes: () => { for (const [m, p] of [[1, .26], [2, .16], [2.4, .12], [3, .08], [4.2, .06], [5.4, .03]]) tone({ type: m < 3 ? 'triangle' : 'sine', f: 98 * m, dur: 4.2 / Math.sqrt(m), a: .004, peak: p }); boom(44, 24, 2.2, 1); crack(.6, 1500); noise({ long: true, dur: 1.6, peak: .45, type: 'lowpass', f: 1400, f2: 90 }); },
  maneBack: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone({ type: 'triangle', f, dur: 1.2, a: .02, peak: .06, delay: i * .14 })); },
  // --- the Pick-Me-Not
  heartBeat: () => { boom(58, 38, .22, .34); boom(50, 32, .30, .26, .20); },
  stemCreak: () => { for (let i = 0; i < 6; i++) { const f = vary(74, .2) + i * 5; tone({ type: 'sawtooth', f, f2: f * 1.25, dur: .11, a: .03, peak: .05, delay: i * vary(.08, .3) }); } noise({ dur: .5, a: .2, peak: .07, f: 420, f2: 700, q: 4 }); },
  petalsOpen: () => { noise({ long: true, dur: 1.2, a: .4, peak: .22, f: 260, f2: 900, q: .8 }); for (const f of [110, 116.5, 164.8]) tone({ type: 'triangle', f, f2: f * 1.06, dur: 1.8, a: .7, peak: .08 }); },
  tapFinger: () => { boom(vary(92), 52, .22, .45); noise({ dur: .05, peak: .28, f: vary(1900, .2), q: 2 }); },
  petalSlam: () => { boom(54, 28, .8, .85); crack(.34, 1500); noise({ dur: .4, a: .01, peak: .30, f: 900, f2: 260, q: .7 }); },
  petalHit: () => { noise({ dur: .10, peak: .24, f: vary(700), f2: 300, q: 1 }); tone({ type: 'triangle', f: vary(130), f2: 70, dur: .12, peak: .16 }); },
  rootTears: () => { crack(.6, 900); for (let i = 0; i < 12; i++) noise({ dur: .08, peak: .22, f: vary(600, .5), q: 2.5, delay: i * .05 }); boom(42, 24, 1.6, .9, .1); noise({ long: true, dur: 1.2, peak: .4, type: 'lowpass', f: 800, f2: 90, delay: .1 }); },
  rootDrag: () => { noise({ long: true, dur: .8, a: .3, peak: .10, type: 'lowpass', f: 460, f2: 260 }); },
  petalsShut: () => { noise({ dur: .22, a: .12, peak: .40, f: 400, f2: 2400, q: .8 }); crack(.5, 1300, .16); boom(60, 30, .9, .8, .16); },
  rootWhip: () => { noise({ long: true, dur: .8, a: .25, peak: .42, f: 240, f2: 1500, q: .8 }); tone({ type: 'sawtooth', f: 64, f2: 118, dur: .7, a: .2, peak: .12 }); crack(.4, 2200, .55); },
  thornDrives: () => { crack(.55, 1400); boom(48, 27, 1, .9); tone({ type: 'sawtooth', f: 220, f2: 70, dur: .3, a: .004, peak: .12 }); },
  thornUp: () => { noise({ dur: .06, peak: .24, f: vary(1700, .3), q: 2.4 }); tone({ type: 'triangle', f: vary(200, .2), f2: 420, dur: .06, peak: .10 }); },
  flowerCough: () => { for (const d of [0, .2]) { noise({ dur: .22, a: .03, peak: .36, f: 380, f2: 180, q: 1.1, delay: d }); boom(76, 48, .2, .3, d); } },
  flowerShriek: () => { for (const [f, d] of [[311, -14], [330, 0], [466, 9], [622, -6]]) tone({ type: 'sawtooth', f: f * .5, f2: f * 1.5, dur: 1.6, a: .3, peak: .07, detune: d }); noise({ long: true, dur: 1.8, a: .3, peak: .24, f: 900, f2: 2600, q: 1.2 }); boom(46, 30, 1.6, .5); },
  bloomOpens: () => { for (const [f, d] of [[73, 0], [110, .1], [146.8, .2], [174.6, .3], [220, .4], [277, .5]]) tone({ type: 'triangle', f, dur: 3.2 - d, a: .2, peak: .11, delay: d }); noise({ long: true, dur: 1.4, a: .02, peak: .34, f: 500, f2: 2400, q: .6 }); boom(40, 26, 1.8, .8); },
  heartHit: () => { tone({ f: vary(660, .03), f2: 990, dur: .16, a: .002, peak: .12 }); tone({ type: 'triangle', f: 220, f2: 130, dur: .12, peak: .16 }); },
  flowerFalls: () => { boom(44, 24, 1.6, .9); noise({ long: true, dur: 1.8, a: .02, peak: .36, f: 700, f2: 160, q: .7 }); [440, 415, 370, 330, 262].forEach((f, i) => tone({ type: 'triangle', f, dur: 1.4, a: .02, peak: .06, delay: .3 + i * .28 })); },
});
export const bloomSfx = soundTable(sounds, GAP);
