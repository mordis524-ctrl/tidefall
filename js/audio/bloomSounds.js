// SOUNDS of the windy flower hills' creatures (js/land/foes/bloomBrains.js). Made in code with the building blocks of js/audio/giantSounds.js.
import { soundTable } from './giantSounds.js';
export const BLOOM_GAP = { ballBump: .09, ballIn: .12, springHop: .13, kiteFlap: .16, hayStep: .2, hayFire: .4 };
export const bloomSounds = ({ tone, noise, boom, crack, vary }) => {
  const rustle = (peak, dur, f = 3200, delay = 0) => { noise({ long: true, dur, a: dur * .3, peak, f: vary(f, .15), f2: f * .7, q: .8, delay }); noise({ long: true, dur: dur * .6, a: .02, peak: peak * .6, type: 'highpass', f: 5200, delay: delay + dur * .2 }); };
  return {
    ballBump: () => { tone({ type: 'sine', f: vary(300, .12), f2: 150, dur: .13, peak: .16 }); rustle(.05, .16, 2600); },
    // he breathes in: air that rises, and a small squeak where the lips are too tight
    ballIn: () => { noise({ long: true, dur: .85, a: .7, peak: .16, f: 500, f2: 2300, q: 1.6 }); tone({ type: 'triangle', f: vary(260, .1), f2: 610, dur: .85, a: .6, peak: .045 }); tone({ type: 'sine', f: 940, f2: 1080, dur: .16, a: .05, peak: .03, delay: .8 }); },
    ballOut: () => { noise({ long: true, dur: .75, a: .03, peak: .42, f: 1900, f2: 420, q: .7 }); tone({ type: 'triangle', f: 520, f2: 130, dur: .4, peak: .10 }); for (let i = 0; i < 6; i++) tone({ f: vary(1700 + i * 210, .06), dur: .12, peak: .018, delay: .12 + i * .06 }); },
    ballBald: () => { [620, 520, 700].forEach((f, i) => tone({ type: 'triangle', f: vary(f, .05), f2: f * 1.25, dur: .09, peak: .06, delay: i * .10 })); },
    ballGrow: () => { [523, 659, 784].forEach((f, i) => tone({ type: 'triangle', f, dur: .22, a: .02, peak: .05, delay: i * .06 })); rustle(.05, .3, 4200); },
    springHop: () => { const f = vary(210, .1); tone({ type: 'triangle', f, f2: f * 1.9, dur: .14, a: .004, peak: .055 }); },
    springDown: () => { tone({ type: 'sawtooth', f: 330, f2: 120, dur: .5, a: .05, peak: .045 }); for (let i = 0; i < 5; i++) tone({ type: 'triangle', f: 300 - i * 32, dur: .06, peak: .06, delay: i * .09 }); },
    springOut: () => { tone({ type: 'triangle', f: 150, f2: 760, dur: .24, a: .004, peak: .16 }); tone({ type: 'sine', f: 240, f2: 1100, dur: .2, peak: .06, delay: .02 }); noise({ dur: .2, peak: .16, f: 1400, f2: 3000 }); },
    lipsShut: () => { crack(.4, 2400); tone({ type: 'square', f: 210, f2: 90, dur: .08, peak: .10 }); noise({ dur: .05, peak: .24, f: 1700, q: 2 }); },
    lipsStuck: () => { boom(vary(120), 62, .2, .30); noise({ dur: .16, peak: .16, type: 'lowpass', f: 900, f2: 200 }); [0, .1, .19, .27, .34].forEach((d, i) => tone({ type: 'triangle', f: 380 - i * 30, f2: 300 - i * 24, dur: .1, peak: .06, delay: .1 + d })); },
    lipsTug: () => { tone({ type: 'sawtooth', f: vary(170, .1), f2: 250, dur: .15, a: .06, peak: .035 }); },
    lipsPop: () => { tone({ type: 'sine', f: 180, f2: 640, dur: .1, peak: .2 }); },
    kiteFlap: () => { noise({ dur: .07, peak: .12, f: vary(900, .2), q: .8 }); noise({ dur: .05, peak: .07, f: vary(1700, .2), q: 1, delay: .06 }); },
    kiteRear: () => { for (let i = 0; i < 6; i++) noise({ dur: .06, peak: .08 + i * .022, f: 700 + i * 160, q: .9, delay: i * (.13 - i * .008) }); tone({ type: 'triangle', f: 420, f2: 900, dur: .7, a: .4, peak: .04 }); },
    kiteDive: () => { noise({ long: true, dur: .7, a: .08, peak: .40, f: 2300, f2: 480, q: 1.4 }); tone({ type: 'sawtooth', f: 980, f2: 240, dur: .6, a: .04, peak: .05 }); },
    kiteCaught: () => { boom(110, 60, .2, .26); rustle(.18, .4, 1600); [440, 370, 311].forEach((f, i) => tone({ type: 'triangle', f, dur: .16, peak: .06, delay: .1 + i * .1 })); },
    hayStep: () => { boom(vary(62), 36, .3, .34); rustle(.09, .28, 2400); },
    hayCreak: () => { rustle(.16, .8, 1700); tone({ type: 'sawtooth', f: 74, f2: 98, dur: .9, a: .5, peak: .07 }); tone({ type: 'sawtooth', f: 78, f2: 104, dur: .9, a: .5, peak: .05, detune: 8 }); },
    hayFist: () => { boom(vary(74), 40, .34, .55); crack(.26, 1300); rustle(.14, .3, 2100); },
    haySwing: () => { noise({ long: true, dur: .6, a: .16, peak: .42, f: 220, f2: 900, q: .8 }); boom(56, 30, .6, .55, .18); rustle(.2, .6, 2600, .1); },
    hayFire: () => { noise({ long: true, dur: .9, a: .06, peak: .32, type: 'lowpass', f: 500, f2: 2200 }); for (let i = 0; i < 9; i++) noise({ dur: .03, peak: .16, f: vary(2600, .4), q: 3, delay: .1 + Math.random() * .8 }); },
    hayFall: () => { boom(54, 26, .9, .6); rustle(.3, 1.0, 1900); rustle(.14, .7, 3000, .4); },
    windOff: () => { noise({ long: true, dur: 1.1, a: .4, peak: .14, f: 700, f2: 1900, q: 1.2 }); tone({ type: 'triangle', f: 440, f2: 880, dur: .9, a: .3, peak: .035 }); },
  };
};
export const bloomSfx = soundTable(bloomSounds, BLOOM_GAP);
