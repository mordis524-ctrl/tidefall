// THE SOUL FIGHT, Nell's own sounds, made in code, nothing to download: nellSfx('bat'). Building blocks: js/audio/giantSounds.js.
import { soundTable } from './giantSounds.js';
export const nellSfx = soundTable(({ tone, noise, boom, vary }) => ({
  scoop: () => { noise({ dur: .22, a: .05, peak: .07, f: 900, f2: 2100, q: .9 }); tone({ f: vary(520, .15), f2: 980, dur: .10, a: .01, peak: .03, delay: .05 }); },
  // a wet smack: the flat of the oar, then the water
  bat: () => { noise({ dur: .07, a: .001, peak: .34, f: vary(1500, .12), f2: 700, q: .8 }); boom(vary(190, .1), 90, .11, .34); noise({ dur: .20, a: .01, peak: .12, f: 2600, f2: 1100, q: .6, delay: .015 }); },
  splat: () => { noise({ dur: .30, a: .003, peak: .20, f: vary(1900, .15), f2: 480, q: .6 }); for (let i = 0; i < 4; i++) tone({ f: vary(950, .35), f2: vary(1700, .3), dur: .06, peak: .030, delay: .05 + i * .045 }); },
  // a small wave that runs up a beach and draws back
  shore: () => { noise({ long: true, dur: 1.9, a: .62, peak: .20, type: 'lowpass', f: 500, f2: 1700, q: .4 }); noise({ long: true, dur: 1.5, a: .5, peak: .06, f: 2600, f2: 3600, q: .5, delay: .25 }); },
  // warm: three low notes of a major chord, one after the other
  warm: () => { [[523.3, 0, .11], [659.3, .10, .10], [784, .21, .10], [1046.5, .36, .06]].forEach(([f, d, p]) => { tone({ type: 'sine', f, dur: 1.5, a: .012, peak: p, delay: d }); tone({ type: 'triangle', f: f / 2, dur: 1.2, a: .02, peak: p * .45, delay: d }); }); },
  drip: () => { tone({ f: 1050, f2: 1850, dur: .11, a: .002, peak: .20 }); tone({ f: 1120, f2: 1950, dur: .10, a: .002, peak: .06, delay: .19 }); tone({ f: 1050, f2: 1800, dur: .09, a: .002, peak: .025, delay: .38 }); },
  roar: () => { boom(62, 26, 1.9, .9); noise({ long: true, dur: 2.2, a: .05, peak: .56, type: 'lowpass', f: 700, f2: 3200, q: .5 }); noise({ long: true, dur: 2.0, a: .3, peak: .18, f: 1500, f2: 3800, q: .5 }); },
  crash: () => { boom(88, 24, 1.5, 1); boom(150, 50, .5, .5); noise({ long: true, dur: 1.5, a: .003, peak: .55, type: 'lowpass', f: 4200, f2: 260 }); },
  rain: () => { noise({ long: true, dur: 3.4, a: .5, peak: .10, type: 'highpass', f: 2400, f2: 3400 }); for (let i = 0; i < 16; i++) tone({ f: vary(1500, .4), f2: vary(2300, .3), dur: .04, a: .001, peak: .016, delay: .3 + Math.random() * 2.6 }); },
}), { scoop: .3, bat: .1, splat: .08, shore: 1, warm: 1, drip: .5, roar: 1, crash: .4, rain: 2 });
