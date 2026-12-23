// SOUNDS OF THE PET BATTLES, made in code like all the others: petSfx('name').
// And their music: a slow, playful little band. petBand(n, fullness) plays one eighth note: a plucked bass alone at first, then a squeezebox,
// then a glockenspiel and brushes, the more lanterns are lit.
import { soundTable } from './giantSounds.js';
const hz = (n, base = 262) => base * 2 ** (n / 12);
// sixteen bars in three, our own tune (steps of a major scale from C; null = the tune takes a breath)
const TUNE = [[4, null, 5, 7, null, null], [9, null, 7, 5, null, 4], [2, null, 4, 5, null, null], [4, null, 2, 0, null, null], [4, null, 5, 7, null, 9], [12, null, 11, 9, null, 7], [9, null, 5, 7, null, null], [5, null, 4, 2, null, null],
  [12, null, null, 11, null, 9], [11, null, 9, 7, null, null], [9, null, null, 7, null, 5], [7, null, 5, 4, null, null], [5, null, 7, 9, null, 5], [4, null, 5, 7, null, 4], [2, null, 4, 5, null, 2], [0, null, null, null, null, null]];
const ROOT = [0, 5, 7, 0, 0, 5, 7, 0, 5, 0, 5, 0, 5, 0, 7, 0];
const table = ({ tone, noise, boom, crack, vary }) => ({
  band: ([n, full]) => {
    const bar = Math.floor(n / 6) % 16, b = n % 6, r = ROOT[bar], up = r === 7 ? 4 : r === 5 ? 9 : 4, m = TUNE[bar][b];
    if (b === 0) { tone({ type: 'triangle', f: hz(r - 24), dur: .5, a: .008, peak: .15 }); tone({ f: hz(r - 24), dur: .7, a: .01, peak: .10 }); }
    if (b === 2 || b === 4) for (const q of r === 5 ? [5, 9, 12] : r === 7 ? [-1, 2, 7] : [0, 4, 7]) tone({ type: 'triangle', f: hz(q - 5 + 5), dur: .16, a: .004, peak: .030 + .02 * full });
    if (m !== null && m !== undefined) { tone({ type: 'triangle', f: hz(m), dur: .42, a: .012, peak: .075 }); if (full > .3) { tone({ type: 'sawtooth', f: hz(m), dur: .36, a: .05, peak: .016 + .012 * full }); tone({ type: 'sawtooth', f: hz(m) * 1.006, dur: .36, a: .05, peak: .012 + .010 * full }); } if (full > .6) { tone({ f: hz(m + 24), dur: .9, a: .003, peak: .030 }); tone({ f: hz(m + 24) * 2.76, dur: .3, a: .002, peak: .008 }); } }
    if (full > .45 && b % 2 === 0) noise({ dur: b ? .07 : .11, a: .008, peak: .022 + .02 * full, f: b ? 5200 : 3600, q: .8 }); if (full > .8 && b === 0) boom(78, 52, .16, .13);
  },
  pick: () => { tone({ type: 'triangle', f: 523, f2: 659, dur: .10, a: .004, peak: .12 }); noise({ dur: .03, peak: .06, f: 3000, q: 2 }); },
  hover: () => tone({ type: 'triangle', f: vary(700, .04), dur: .04, peak: .035 }),
  wink: () => { tone({ f: 1568, dur: .3, a: .003, peak: .09 }); tone({ f: 2349, dur: .4, a: .003, peak: .05, delay: .06 }); },
  whoosh: () => { noise({ long: true, dur: .42, a: .16, peak: .26, f: 500, f2: 2200, q: .8 }); },
  bonk: () => { boom(vary(150), 62, .22, .55); tone({ type: 'triangle', f: vary(420), f2: 180, dur: .16, peak: .24 }); noise({ dur: .07, peak: .26, f: 1500, q: 1 }); },
  slap: () => { noise({ dur: .07, peak: .34, f: vary(1900), q: .9 }); tone({ type: 'triangle', f: vary(300), f2: 140, dur: .10, peak: .18 }); },
  thud: () => { boom(58, 30, .8, .95); boom(116, 52, .3, .45); noise({ dur: .4, peak: .34, type: 'lowpass', f: 900, f2: 120 }); for (let i = 0; i < 4; i++) noise({ dur: .05, peak: .08, f: vary(700, .4), q: 3, delay: .18 + i * .09 }); },
  tick: i => { tone({ type: 'triangle', f: hz([0, 4, 7, 12][i] ?? 0, 392), dur: .10, a: .004, peak: .13 }); noise({ dur: .04, peak: .09, f: 1800, q: 2 }); },
  flameUp: () => { noise({ long: true, dur: 1.1, a: .5, peak: .22, f: 300, f2: 1400, q: .7 }); [0, 4, 7, 12, 16].forEach((n, i) => tone({ type: 'triangle', f: hz(n, 330), dur: .5, a: .01, peak: .07, delay: .3 + i * .10 })); },
  tada: () => { [[0, 0], [0, .11], [7, .22]].forEach(([n, d]) => { for (const q of [0, 4, 7]) tone({ type: 'sawtooth', f: hz(n + q, 262), dur: n ? .7 : .10, a: .012, peak: .042, delay: d }); }); noise({ dur: .5, a: .01, peak: .07, f: 6500, q: .7, delay: .22 }); },
  huff: () => { noise({ dur: .28, a: .05, peak: .2, f: 900, f2: 420, q: 1.2 }); noise({ dur: .3, a: .04, peak: .22, f: 1100, f2: 380, q: 1.2, delay: .34 }); },
  cheer: () => { for (let i = 0; i < 9; i++) { const f = vary(620, .4); tone({ type: 'triangle', f, f2: f * 1.35, dur: .5, a: .12, peak: .022, delay: i * .03 }); } noise({ long: true, dur: 1.2, a: .3, peak: .10, f: 1500, f2: 2300, q: .6 }); },
  sparkle: () => { for (let i = 0; i < 6; i++) tone({ f: vary(1900, .4), dur: .3, a: .003, peak: .05, delay: i * .04 }); },
  waddle: () => { for (let i = 0; i < 5; i++) { boom(vary(110), 70, .10, .22, i * .21); noise({ dur: .05, peak: .07, f: 500, q: 2, delay: i * .21 }); } },
  creak: () => { tone({ type: 'sawtooth', f: 74, f2: 128, dur: .75, a: .3, peak: .06 }); noise({ long: true, dur: .8, a: .3, peak: .09, f: 420, f2: 880, q: 9 }); tone({ type: 'triangle', f: 660, f2: 220, dur: .5, a: .05, peak: .10, delay: .72 }); },
  pop: () => { tone({ f: 280, f2: 980, dur: .08, a: .002, peak: .32 }); noise({ dur: .04, peak: .14, f: 1700, q: 1 }); },
  knock: () => { for (const d of [0, .10]) { tone({ type: 'triangle', f: 320, f2: 210, dur: .09, peak: .26, delay: d }); noise({ dur: .03, peak: .2, f: 1200, q: 3, delay: d }); } },
  yawn: i => { const f = i ? 300 : 150; tone({ type: 'triangle', f, f2: f * 1.7, dur: .75, a: .28, peak: .13 }); tone({ type: 'triangle', f: f * 1.7, f2: f * .7, dur: .8, a: .10, peak: .12, delay: .6 }); noise({ long: true, dur: 1.2, a: .5, peak: .07, f: 700, f2: 1100, q: 2 }); },
  cricket: () => { for (let k = 0; k < 3; k++) for (let i = 0; i < 4; i++) tone({ f: 4300, dur: .035, a: .004, peak: .035, delay: k * .62 + i * .055 }); },
  giggle: () => { [0, 3, 0, 5].forEach((n, i) => tone({ type: 'triangle', f: hz(n, 660), f2: hz(n + 2, 660), dur: .09, a: .008, peak: .11, delay: i * .10 })); },
  bubbles: () => { for (let i = 0; i < 10; i++) { const f = vary(560, .5); tone({ f, f2: f * 2, dur: .08, peak: .07, delay: i * .07 }); } },
  splash: () => { noise({ dur: .6, a: .02, peak: .3, f: 1500, f2: 500, q: .6 }); for (let i = 0; i < 7; i++) { const f = vary(900, .4); tone({ f, f2: f * 1.8, dur: .06, peak: .06, delay: .1 + i * .05 }); } },
  violin: () => { [[4, 0, .5], [7, .45, .45], [5, .85, .8]].forEach(([n, d, l]) => { for (const c of [-6, 6]) tone({ type: 'sawtooth', f: hz(n, 523), dur: l + .15, a: .12, peak: .030, delay: d, detune: c }); }); },
  squeeze: () => { tone({ type: 'triangle', f: 330, f2: 620, dur: .28, a: .05, peak: .16 }); [0, 4, 9].forEach((n, i) => tone({ f: hz(n, 523), dur: .7, a: .05, peak: .06, delay: .25 + i * .12 })); },
  buzz: () => { tone({ type: 'sawtooth', f: 150, f2: 320, dur: .5, a: .12, peak: .08 }); tone({ type: 'sawtooth', f: 156, f2: 332, dur: .5, a: .12, peak: .06 }); },
  hum: () => { tone({ type: 'sawtooth', f: 190, f2: 220, dur: .7, a: .15, peak: .045 }); tone({ type: 'triangle', f: 380, f2: 440, dur: .7, a: .15, peak: .06 }); },
  drip: i => { const f = hz([0, 4, 7][i] ?? 0, 784); tone({ f, dur: .5, a: .004, peak: .12 }); tone({ f: f * 2, dur: .3, a: .004, peak: .04 }); },
  rummage: () => { for (let i = 0; i < 10; i++) noise({ dur: .06, a: .01, peak: .16, f: vary(1300, .5), q: 1.6, delay: i * .10 }); },
  sneak: () => { [0, 1, 0, -2].forEach((n, i) => tone({ type: 'triangle', f: hz(n, 196), dur: .12, a: .006, peak: .14, delay: i * .19 })); },
  aha: () => { for (const n of [0, 4, 7, 12]) tone({ type: 'sawtooth', f: hz(n, 392), dur: .5, a: .004, peak: .045 }); crack(.22, 2600); },
  hm: () => { tone({ type: 'triangle', f: 300, f2: 250, dur: .16, a: .02, peak: .10 }); tone({ type: 'triangle', f: 260, f2: 330, dur: .22, a: .02, peak: .10, delay: .2 }); },
  munch: () => { for (let i = 0; i < 3; i++) { noise({ dur: .06, peak: .24, f: vary(1700, .2), q: 1.2, delay: i * .18 }); noise({ dur: .05, peak: .14, f: 700, q: 1.2, delay: i * .18 + .05 }); } },
  settle: () => { noise({ dur: .4, a: .08, peak: .10, f: 600, f2: 300, q: .8 }); [7, 4, 0].forEach((n, i) => tone({ type: 'triangle', f: hz(n), dur: .7, a: .05, peak: .08, delay: i * .2 })); },
  lantern: i => { const f = hz([0, 2, 4, 7, 9, 12, 14, 16, 19, 21][i] ?? 0, 523); tone({ f, dur: .7, a: .004, peak: .09 }); tone({ f: f * 2.01, dur: .35, a: .003, peak: .035 }); noise({ dur: .12, a: .01, peak: .05, f: 1600, f2: 3600, q: 1 }); },
  clap: k => { const n = Math.round(6 + (k || .5) * 26); for (let i = 0; i < n; i++) noise({ dur: .035, a: .001, peak: .05 + Math.random() * .06, f: vary(1500, .4), q: 1.1, delay: Math.random() * (.5 + (k || .5) * .9) }); },
  full: () => { [0, 4, 7, 12, 16, 19, 24].forEach((n, i) => { tone({ type: 'triangle', f: hz(n, 392), dur: 1.2, a: .008, peak: .09, delay: i * .075 }); tone({ f: hz(n + 12, 392), dur: .9, a: .008, peak: .035, delay: i * .075 }); }); },
  wave: () => { noise({ long: true, dur: 1.5, a: .7, peak: .30, f: 260, f2: 1100, q: .5 }); noise({ long: true, dur: 1.2, a: .06, peak: .36, f: 2400, f2: 500, q: .5, delay: .95 }); },
  late: () => { for (const [d, k] of [[0, 1], [1.0, .8]]) { tone({ f: 220, dur: 1.9, a: .004, peak: .16 * k, delay: d }); tone({ f: 523, dur: 1.2, a: .004, peak: .07 * k, delay: d }); tone({ f: 662, dur: .9, a: .004, peak: .05 * k, delay: d }); } },
  roll: () => { for (let i = 0; i < 30; i++) noise({ dur: .05, a: .002, peak: .03 + i * .0045, f: 260 + (i % 2) * 40, q: 1.1, delay: i * .045 }); },
  rocket: () => { tone({ f: 420, f2: 1500, dur: .7, a: .05, peak: .06 }); noise({ long: true, dur: .7, a: .1, peak: .09, f: 1200, f2: 4200, q: 1.2 }); },
  boomBig: () => { boom(vary(66, .2), 34, .9, .7); noise({ long: true, dur: .8, a: .004, peak: .32, type: 'lowpass', f: 2600, f2: 200 }); for (let i = 0; i < 12; i++) noise({ dur: .03, peak: .05, f: vary(4200, .4), q: 3, delay: .3 + Math.random() * .7 }); },
  grow: () => { tone({ type: 'sawtooth', f: 48, f2: 96, dur: 1.8, a: .8, peak: .08 }); noise({ long: true, dur: 1.8, a: .8, peak: .13, f: 260, f2: 900, q: 3 }); for (let i = 0; i < 9; i++) noise({ dur: .07, peak: .11, f: vary(900, .5), q: 4, delay: i * .18 }); [0, 7, 12, 16].forEach((n, i) => tone({ type: 'triangle', f: hz(n, 131), dur: 2.4, a: .5, peak: .07, delay: .4 + i * .3 })); },
  leavesFall: () => { for (let i = 0; i < 22; i++) noise({ dur: .10, a: .02, peak: .045, f: vary(3300, .35), q: 1.8, delay: i * .13 }); [16, 12, 9, 7, 4, 0].forEach((n, i) => tone({ f: hz(n, 392), dur: 1.4, a: .02, peak: .06, delay: i * .42 })); },
  choirUp: () => { [0, 4, 7, 11, 14].forEach((n, i) => { for (const c of [-7, 7]) tone({ type: 'triangle', f: hz(n, 262), dur: 3.6, a: 1.1, peak: .038, delay: i * .42, detune: c }); tone({ f: hz(n + 12, 262), dur: 3, a: .8, peak: .03, delay: i * .42 }); }); },
  bloomUp: () => { for (let i = 0; i < 14; i++) tone({ type: 'triangle', f: hz([0, 2, 4, 7, 9][i % 5] + 12 * (i / 5 | 0), 392), dur: .6, a: .01, peak: .06, delay: i * .10 }); noise({ long: true, dur: 1.6, a: .7, peak: .08, f: 1600, f2: 3600, q: .8 }); },
  goodNight: () => { [12, 9, 7, 4, 5, 2, 0].forEach((n, i) => { tone({ type: 'triangle', f: hz(n), dur: .9, a: .02, peak: .11, delay: i * .3 }); tone({ f: hz(n + 12), dur: .7, a: .02, peak: .04, delay: i * .3 }); }); },
});
const play = soundTable(table, { hover: .06, clap: .15, bonk: .05, slap: .05, whoosh: .06, lantern: .04 });
export const petSfx = (name, i) => play(name, i);
export const petBand = (n, full) => play('band', [n, full]);
