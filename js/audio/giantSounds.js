// SOUNDS of the Redmoon giants, made in code like the ones in js/audio.js.
// For the lead: `giantSounds(kit)` gives the table for SOUNDS in js/audio.js. Put `...giantSounds({ tone, noise, boom, crack, vary })`
// into SOUNDS and `...GIANT_GAP` into GAP, then make giantSfx = sfx here. Until then giantSfx plays them by itself through the game's own mixer.
import { audioContext, getVolume, mixOut } from '../audio.js';

export const GIANT_GAP = { giantWarn: .12, archStep: .09, waterDrop: .07, vinSlosh: .16, vinSpray: .13, vinRumble: .12, bellFar: .05, bellNear: .05, stoneHit: .07, clothSwing: .12, hitchStep: .09, hitchCreak: .4 };
let letting = 0;                                      // the lines he lets go of at the end, each one a note lower
export const giantSounds = ({ tone, noise, boom, crack, vary }) => ({
  giantWarn: () => { tone({ type: 'triangle', f: 196, f2: 294, dur: .3, a: .04, peak: .10 }); tone({ f: 392, f2: 588, dur: .26, a: .05, peak: .045, delay: .03 }); },
  // --- the Longlegs Arch: stone on stone, and water
  archStep: () => { boom(vary(62), 34, .5, .55); boom(vary(124), 60, .2, .22); noise({ dur: .22, peak: .26, type: 'lowpass', f: 900, f2: 140 }); for (let i = 0; i < 3; i++) noise({ dur: .05, peak: .07, f: vary(1500, .4), q: 3, delay: .06 + i * .05 }); },
  archStomp: () => { crack(.5, 1700); boom(48, 26, 1.1, .95); boom(96, 48, .6, .42); noise({ long: true, dur: .9, peak: .42, type: 'lowpass', f: 1300, f2: 110 }); for (let i = 0; i < 6; i++) noise({ dur: .06, peak: .10, f: vary(1300, .5), q: 3, delay: .1 + i * .07 }); },
  archSweep: () => { noise({ long: true, dur: .7, a: .28, peak: .36, f: 260, f2: 900, q: .8 }); tone({ type: 'sawtooth', f: 58, f2: 92, dur: .6, a: .2, peak: .10 }); },
  waterStops: () => { noise({ long: true, dur: 1.5, a: .02, peak: .26, f: 1900, f2: 260, q: .6 }); for (let i = 0; i < 5; i++) tone({ f: vary(1100, .2), f2: 620, dur: .09, peak: .08, delay: .9 + i * i * .11 }); },   // the quiet after it is the trick
  waterReturns: () => { noise({ long: true, dur: 2.2, a: .2, peak: .36, f: 300, f2: 1700, q: .5 }); boom(80, 50, .9, .4); },
  waterDrop: () => { const f = vary(900, .25); tone({ f, f2: f * 1.9, dur: .07, peak: .07 }); },
  archWake: () => { for (let i = 0; i < 8; i++) { noise({ dur: .09, peak: .17, f: vary(520, .5), q: 2.5, delay: i * .13 }); } boom(46, 30, 1.6, .7, .1); tone({ type: 'sawtooth', f: 52, f2: 78, dur: 1.4, a: .5, peak: .13, delay: .2 }); },
  shutters: () => { [0, .09, .2, .27].forEach((delay, i) => { noise({ dur: .05, peak: .28, f: 700 + i * 160, q: 2, delay }); tone({ type: 'triangle', f: 210 + i * 30, f2: 120, dur: .09, peak: .14, delay }); }); },
  archHowl: () => { for (const [m, p, c] of [[1, .24, 0], [1, .16, 9], [2, .08, 0], [3, .035, 0]]) { tone({ type: 'triangle', f: 65 * m, f2: 131 * m, dur: .9, a: .3, peak: p, detune: c }); tone({ type: 'triangle', f: 131 * m, f2: 110 * m, dur: 1.9, a: .25, peak: p, detune: c, delay: .75 }); } noise({ long: true, dur: 2.6, a: .4, peak: .16, f: 420, f2: 900, q: .7 }); },
  cloudburst: () => { boom(56, 30, 1.8, .9); noise({ long: true, dur: 2.4, a: .05, peak: .55, type: 'lowpass', f: 5200, f2: 500 }); noise({ long: true, dur: 1.6, peak: .22, type: 'highpass', f: 3600 }); },
  archKneel: () => { crack(.45, 1300); boom(44, 25, 1.4, .95); boom(88, 44, .7, .4, .05); noise({ long: true, dur: 1.2, peak: .4, type: 'lowpass', f: 900, f2: 90 }); [392, 330, 262].forEach((f, i) => tone({ type: 'triangle', f, dur: .5, peak: .05, delay: .3 + i * .12 })); },
  stoneHit: () => { noise({ dur: .08, peak: .30, f: vary(1500), q: 1.6 }); tone({ type: 'triangle', f: vary(240), f2: 110, dur: .12, peak: .22 }); },
  footBreaks: () => { crack(.7, 2100); boom(70, 36, .8, .7); for (let i = 0; i < 9; i++) noise({ dur: .07, peak: .15, f: vary(1700, .5), q: 3, delay: .05 + i * .06 }); },
  archRests: () => { boom(40, 22, 2.6, 1); boom(80, 40, 1.4, .5, .04); noise({ long: true, dur: 2.6, a: .02, peak: .5, type: 'lowpass', f: 1000, f2: 70 }); [262, 330, 392, 523, 659].forEach((f, i) => tone({ type: 'triangle', f, dur: 2.4, a: .1, peak: .06, delay: 1.1 + i * .16 })); },
  // --- Old Vinegar: a barrel, a tap and a bad temper
  vinSnore: () => { noise({ dur: 1., a: .5, peak: .10, f: 150, f2: 260, q: 3 }); tone({ type: 'sawtooth', f: 62, f2: 74, dur: .9, a: .45, peak: .05 }); tone({ f: 760, f2: 980, dur: .5, a: .2, peak: .02, delay: 1. }); },
  vinPop: () => { tone({ f: 260, f2: 900, dur: .07, a: .002, peak: .4 }); noise({ dur: .06, peak: .3, f: 1200, q: 1 }); boom(100, 52, .4, .4); },
  vinSlosh: () => { noise({ dur: .3, a: .1, peak: .13, f: vary(420), f2: 800, q: 2.2 }); tone({ f: vary(180), f2: 300, dur: .12, a: .03, peak: .05, delay: .08 }); },
  vinSlam: () => { boom(72, 36, .8, .85); boom(144, 70, .35, .35); crack(.32, 1200); noise({ dur: .35, peak: .2, f: 480, f2: 900, q: 1.8, delay: .05 }); tone({ type: 'triangle', f: 175, f2: 131, dur: .5, peak: .14 }); },
  vinRumble: () => { boom(vary(64), 48, .26, .42); noise({ dur: .2, peak: .20, type: 'lowpass', f: vary(620), f2: 260 }); tone({ type: 'triangle', f: vary(150), f2: 110, dur: .1, peak: .10 }); },
  vinTap: () => { [0, .1, .2].forEach((delay, i) => tone({ type: 'square', f: 880 + i * 170, f2: 700 + i * 130, dur: .08, peak: .045, delay })); },
  vinSpray: () => { noise({ long: true, dur: .32, a: .03, peak: .22, type: 'bandpass', f: vary(2600), f2: 1900, q: .7 }); },
  tapHit: () => { [1320, 1980, 2790].forEach((f, i) => tone({ type: 'triangle', f: vary(f, .02), dur: .5, peak: .11 / (1 + i * .6) })); noise({ dur: .05, peak: .2, f: 4200 }); },
  tapBreaks: () => { crack(.55, 3000); [1760, 1320, 990, 660].forEach((f, i) => tone({ type: 'triangle', f, dur: .3, peak: .12, delay: i * .08 })); noise({ long: true, dur: 1.5, a: .05, peak: .3, f: 1900, f2: 900, q: .6 }); },
  vinDizzy: () => { for (let i = 0; i < 6; i++) tone({ f: 520 + 180 * Math.sin(i * 1.3), f2: 520 + 180 * Math.sin((i + 1) * 1.3), dur: .16, a: .03, peak: .07, delay: i * .13 }); boom(84, 44, .5, .6, .95); },
  vinLaugh: () => { for (let i = 0; i < 6; i++) { const f = 165 * [1, 1.12, 1.26, 1.12, 1, .88][i]; tone({ type: 'sawtooth', f, f2: f * .8, dur: .19, a: .02, peak: .13, delay: i * .27 }); tone({ type: 'triangle', f: f * 2, f2: f * 1.6, dur: .16, a: .02, peak: .06, delay: i * .27 }); noise({ dur: .05, peak: .16, f: 640, q: 2, delay: i * .27 + .16 }); } },
  vinFalls: () => { boom(66, 32, .9, .85); crack(.3, 900); noise({ long: true, dur: 1.2, peak: .22, f: 500, f2: 260, q: 1.4, delay: .1 }); tone({ type: 'sawtooth', f: 110, f2: 70, dur: .5, a: .1, peak: .10, delay: 1.2 }); },
  // --- the Shepherd of No Sheep: felt, wood, and bells that nobody rings
  bellFar: () => { const f = [1047, 1175, 1319, 1568, 1760][Math.random() * 5 | 0] * (.98 + Math.random() * .04); tone({ f, dur: .9, a: .004, peak: .030 }); tone({ f: f * 2.76, dur: .35, peak: .010 }); },
  bellNear: () => { const f = [784, 880, 1047, 1175][Math.random() * 4 | 0] * (.98 + Math.random() * .04); tone({ type: 'triangle', f, dur: .6, a: .002, peak: .085 }); tone({ f: f * 2.76, dur: .3, peak: .035 }); tone({ f: f * 5.4, dur: .12, peak: .015 }); },
  whistle: () => { tone({ f: 988, f2: 1480, dur: .34, a: .05, peak: .13 }); tone({ f: 1480, f2: 1109, dur: .7, a: .03, peak: .12, delay: .36 }); noise({ dur: .9, a: .1, peak: .05, f: 2600, q: 3 }); },
  clothSwing: () => { noise({ dur: .5, a: .2, peak: .24, f: 300, f2: 760, q: .9 }); tone({ type: 'triangle', f: 90, f2: 150, dur: .4, a: .15, peak: .10 }); },
  hookPull: () => { tone({ type: 'sawtooth', f: 160, f2: 70, dur: .4, a: .02, peak: .14 }); crack(.28, 1800); for (let i = 0; i < 5; i++) tone({ type: 'triangle', f: vary(1000, .3), dur: .3, peak: .05, delay: i * .04 }); },
  lanternUp: () => { for (const [f, d] of [[131, 0], [196, .25], [262, .5], [311, .8]]) for (const c of [-7, 7]) tone({ type: 'triangle', f, dur: 2.8 - d, a: .8, peak: .075, delay: d, detune: c }); noise({ long: true, dur: 2.6, a: 1.4, peak: .12, f: 700, f2: 3200, q: .6 }); },
  lanternOut: () => { boom(52, 26, 2, .9); noise({ long: true, dur: 1.5, peak: .32, type: 'lowpass', f: 3400, f2: 120 }); [1568, 1319, 1047, 784].forEach((f, i) => tone({ f, dur: 1.2, peak: .05, delay: .05 + i * .1 })); },
  shepGone: () => { noise({ long: true, dur: .9, a: .5, peak: .2, f: 500, f2: 2600, q: 1.2 }); tone({ f: 660, f2: 220, dur: .8, a: .3, peak: .07 }); },
  shepQuiet: () => { for (let i = 0; i < 12; i++) tone({ f: 1568 * Math.pow(.94, i), dur: .9, peak: .05 * (1 - i / 14), delay: i * i * .035 }); boom(58, 30, 1.6, .5, .5); },
  // --- the Hitch: rope under strain, wood, breath. Every line has a note, and it goes up when it is pulled
  hitchCreak: () => { for (let i = 0; i < 5; i++) { const f = vary(88, .18) + i * 7; tone({ type: 'sawtooth', f, f2: f * 1.18, dur: .10, a: .02, peak: .045, delay: i * vary(.075, .3) }); } noise({ dur: .45, a: .2, peak: .06, f: 520, f2: 760, q: 3 }); },
  hitchStep: () => { noise({ dur: .12, peak: .12, type: 'lowpass', f: vary(420), f2: 160 }); tone({ f: vary(96), f2: 58, dur: .12, peak: .14 }); },
  hitchBreath: () => { noise({ long: true, dur: 1.1, a: .85, peak: .26, f: 240, f2: 900, q: .9 }); tone({ type: 'triangle', f: 65, f2: 98, dur: 1.1, a: .8, peak: .14 }); },
  ropeThrow: () => { noise({ dur: .4, a: .12, peak: .24, f: 500, f2: 1900, q: 1.1 }); tone({ type: 'triangle', f: 140, f2: 230, dur: .3, a: .08, peak: .07 }); },
  ropeTied: () => { noise({ dur: .06, peak: .3, f: 1500, q: 1.4 }); tone({ type: 'triangle', f: 196, f2: 262, dur: .5, a: .004, peak: .2 }); tone({ f: 392, f2: 523, dur: .7, a: .004, peak: .08 }); },
  lineHit1: () => { tone({ type: 'triangle', f: 294, dur: .5, a: .002, peak: .2 }); tone({ f: 588, dur: .3, peak: .06 }); noise({ dur: .05, peak: .2, f: 2200 }); },
  lineHit2: () => { tone({ type: 'triangle', f: 370, dur: .5, a: .002, peak: .2 }); tone({ f: 740, dur: .3, peak: .06 }); noise({ dur: .05, peak: .2, f: 2600 }); },
  lineCut: () => { tone({ type: 'triangle', f: 494, f2: 110, dur: .5, a: .002, peak: .26 }); noise({ dur: .10, peak: .34, type: 'highpass', f: 2400 }); noise({ dur: .3, peak: .14, f: 900, f2: 300, delay: .05 }); },
  unwound: () => { [294, 370, 440, 587].forEach((f, i) => tone({ type: 'triangle', f, dur: .3, peak: .09, delay: i * .06 })); },
  linesUp: () => { for (const f of [110, 165, 220, 277]) tone({ type: 'triangle', f, f2: f * 1.5, dur: 1.2, a: 1, peak: .07 }); },
  cinchPull: () => { crack(.4, 2000); boom(58, 30, .7, .7); noise({ dur: .4, peak: .3, f: 300, f2: 1600, q: .8 }); },
  postHit: () => { crack(.75, 1700); boom(52, 27, 1.2, 1); boom(104, 50, .6, .4); for (let i = 0; i < 9; i++) noise({ dur: .07, peak: .16, f: vary(1200, .5), q: 3, delay: .05 + i * .06 }); },
  shadowTear: () => { noise({ long: true, dur: .6, a: .02, peak: .24, f: 2600, f2: 400, q: .8 }); tone({ f: 220, f2: 82, dur: .6, a: .02, peak: .15 }); },
  cityStamp: () => { boom(44, 27, .9, .95); boom(88, 46, .4, .4); noise({ long: true, dur: .5, a: .004, peak: .32, type: 'lowpass', f: 800, f2: 120 }); },
  cityHaul: () => { boom(40, 24, 1.6, 1); for (const [f, p] of [[98, .10], [131, .10], [147, .09], [196, .07], [247, .05]]) for (const c of [-14, 11]) tone({ type: 'sawtooth', f, f2: f * .94, dur: 1.4, a: .12, peak: p * .55, detune: c }); noise({ long: true, dur: 1.4, a: .1, peak: .24, f: 420, f2: 300, q: .7 }); },
  hitchTidy: () => { [330, 294, 262].forEach((f, i) => tone({ type: 'triangle', f, dur: .4, a: .05, peak: .07, delay: i * .2 })); noise({ dur: .7, a: .3, peak: .07, f: 700, f2: 500, q: 2 }); },
  letGo: () => { const f = [392, 349, 330, 294, 262, 220, 196][Math.min(6, letting++)]; tone({ type: 'triangle', f, f2: f * .5, dur: 1.3, a: .01, peak: .15 }); noise({ dur: .3, peak: .08, f: 600, f2: 250, delay: .3 }); },
  lastNote: () => { letting = 0; tone({ type: 'triangle', f: 440, dur: 4, a: .4, peak: .12 }); tone({ f: 880, dur: 3.4, a: .6, peak: .035 }); }
});

// ---- until the table is in js/audio.js: the same building blocks, over the game's own mixer ----
let hiss = null, out = null;
export const giantSfx = soundTable(giantSounds, GIANT_GAP);
export function soundTable(table, GAP = {}) { const last = {}; return (name, i) => {              // js/audio/towerSounds.js uses it too
  const c = audioContext(), bus = mixOut(), vol = getVolume(); if (!c || !bus || vol <= 0) return;
  if (!hiss) { hiss = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  if (!out) { const cp = c.createDynamicsCompressor(); cp.threshold.value = -14; cp.ratio.value = 5; out = c.createGain(); out.connect(cp); cp.connect(bus); } out.gain.value = vol * .5;
  const now = c.currentTime; if (now - (last[name] ?? -1) < (GAP[name] ?? .03)) return; last[name] = now;
  const swell = (g, t, a, peak, dur) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, peak), t + a); g.gain.exponentialRampToValueAtTime(.0001, t + dur); };
  const tone = ({ type = 'sine', f = 440, f2 = null, dur = .2, a = .005, peak = .3, delay = 0, detune = 0 }) => { const t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = detune; if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur); swell(g, t, a, peak, dur); o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + .05); };
  const noise = ({ long = false, dur = .2, a = .005, peak = .3, delay = 0, type = 'bandpass', f = 1000, f2 = null, q = 1 }) => { const t = c.currentTime + delay, s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); s.buffer = hiss; s.loop = long; fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur); swell(g, t, a, peak, dur); s.connect(fl); fl.connect(g); g.connect(out); s.start(t, Math.random() * .5); s.stop(t + dur + .05); };
  const vary = (x, amt = .08) => x * (1 + (Math.random() * 2 - 1) * amt);
  const boom = (f, f2, dur, peak, delay = 0) => { tone({ f: f * 1.9, f2: f, dur: .07, a: .002, peak: peak * .5, delay }); tone({ f, f2, dur, a: .004, peak, delay }); };
  const crack = (peak, f, delay = 0) => { noise({ dur: .045, a: .001, peak, type: 'highpass', f, delay }); noise({ dur: .11, a: .001, peak: peak * .6, f: f * .5, f2: f * .2, q: .6, delay }); };
  const make = table({ tone, noise, boom, crack, vary })[name]; try { make?.(i); } catch { /* never let sound break the game */ }
}; }
