// DEMO: sounds of Lookout Hill, the waterfall and the cave behind it, made in code: placeSfx('name', i). Building blocks: js/audio/giantSounds.js.
import { soundTable } from './giantSounds.js';
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];                       // a scale in which no two notes sound wrong together
export const note = i => 392 * 2 ** ((SCALE[i % SCALE.length] + 12 * Math.floor(i / SCALE.length)) / 12);
export const placeSfx = soundTable(({ tone, noise, boom, vary }) => ({
  bottle: (i = 0) => { const f = note(i); tone({ type: 'sine', f, dur: 1.7, a: .003, peak: .2 }); tone({ type: 'triangle', f: f * 2.76, dur: .5, a: .002, peak: .05 }); noise({ dur: .05, peak: .06, f: 3200, q: 4 }); },
  stone: (i = 0) => { const f = note(i) / 2; tone({ type: 'triangle', f, dur: 2.2, a: .004, peak: .24 }); tone({ f: f * 3.01, dur: 1.1, a: .003, peak: .06 }); tone({ f: f * 5.4, dur: .4, a: .002, peak: .03 }); noise({ dur: .12, peak: .07, f: 1500, f2: 900, delay: .01 }); },
  tune: () => { for (let i = 0; i < 9; i++) tone({ type: 'triangle', f: note(i) / 2, dur: 1.6, a: .004, peak: .13, delay: i * .085 }); },
  vista: () => { for (const [k, d, p] of [[0, 0, .1], [4, .12, .09], [7, .26, .09], [12, .44, .1], [16, .7, .07], [19, 1, .05]]) { const f = 196 * 2 ** (k / 12); tone({ type: 'triangle', f, dur: 5.2 - d, a: .7, peak: p, delay: d }); tone({ type: 'sine', f: f * 2, dur: 4.4 - d, a: 1, peak: p * .4, delay: d + .1 }); } noise({ long: true, dur: 4, a: 1.4, peak: .05, f: 500, f2: 1500, q: .7 }); },
  gust: () => { noise({ long: true, dur: vary(3.4, .2), a: 1.3, peak: .075, f: vary(420), f2: vary(900), q: 1.4 }); },
  creak: () => { tone({ type: 'sawtooth', f: vary(150), f2: 118, dur: .34, a: .1, peak: .022 }); noise({ dur: .2, a: .08, peak: .03, f: 700, q: 6 }); },
  telescope: () => { [0, 1, 2].forEach(i => { tone({ type: 'triangle', f: 520 + i * 130, dur: .1, a: .002, peak: .1, delay: i * .09 }); noise({ dur: .05, peak: .1, f: 2300, q: 3, delay: i * .09 }); }); },
  splash: () => { boom(110, 48, .4, .6); noise({ long: true, dur: .9, a: .01, peak: .4, f: 1900, f2: 420, q: .6 }); for (let i = 0; i < 7; i++) tone({ f: vary(900, .4), f2: vary(1700, .3), dur: .07, peak: .05, delay: .15 + i * .07 }); },
  fall: (v = 1) => { noise({ long: true, dur: 2.6, a: .9, peak: .15 * v, type: 'lowpass', f: 900, f2: 800, q: .4 }); noise({ long: true, dur: 2.6, a: .9, peak: .045 * v, f: 2600, f2: 2300, q: .5 }); },
  through: () => { noise({ long: true, dur: 1.3, a: .3, peak: .42, type: 'lowpass', f: 3200, f2: 260, q: .6 }); boom(70, 40, .8, .35); },
  drip: () => { const f = vary(1150, .25), d = Math.random() * .3; tone({ f, f2: f * 1.7, dur: .09, a: .003, peak: .07, delay: d }); tone({ f: f * 1.1, f2: f * 1.8, dur: .08, a: .003, peak: .02, delay: d + .19 }); tone({ f, f2: f * 1.6, dur: .07, a: .003, peak: .009, delay: d + .4 }); },
  slide: () => { noise({ long: true, dur: 1.5, a: .2, peak: .26, f: 700, f2: 2200, q: .8 }); tone({ type: 'sine', f: 300, f2: 900, dur: 1.3, a: .1, peak: .05 }); },
  hum: () => { for (const [k, d, p] of [[0, 0, .07], [7, .9, .055], [11, 1.8, .04], [16, 2.6, .03]]) { const f = 130.8 * 2 ** (k / 12); tone({ type: 'sine', f, dur: 6, a: 2, peak: p, delay: d }); tone({ type: 'triangle', f: f * 2.003, dur: 5, a: 2, peak: p * .3, delay: d }); } },
  lake: () => { for (const [k, d, p] of [[0, 0, .1], [7, .3, .08], [11, .7, .08], [14, 1.2, .07], [19, 1.8, .06], [23, 2.6, .045]]) { const f = 146.8 * 2 ** (k / 12); tone({ type: 'triangle', f, dur: 6.5 - d, a: .9, peak: p, delay: d }); tone({ f: f * 2, dur: 6 - d, a: 1.4, peak: p * .5, delay: d + .2 }); } },
}), { bottle: .06, stone: .05, fall: 1.4, gust: 2, drip: .3 });
