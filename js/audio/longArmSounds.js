// SOUNDS of the Long Arm: iron, weight and one heart. Made in code with the building blocks of js/audio/giantSounds.js.
import { soundTable } from './giantSounds.js';
export const LONG_ARM_GAP = { armDrag: .16, armLink: .035, armStep: .2, armSlap: .06, armHit: .06, armBeat: .3 };
export const longArmSounds = ({ tone, noise, boom, crack, vary }) => {
  // struck iron: partials that don't fit together, the high ones die first
  const iron = (f, peak, long = 1, delay = 0) => [[1, 1], [2.76, .6], [5.40, .34], [8.93, .18]].forEach(([m, k]) => tone({ type: m === 1 ? 'triangle' : 'sine', f: f * m, f2: f * m * .985, dur: long / (1 + m * .22), a: .002, peak: peak * k, delay }));
  const scrape = (peak, dur, f, f2, delay = 0) => { noise({ long: true, dur, a: dur * .25, peak, f, f2, q: 3.5, delay }); noise({ long: true, dur, a: dur * .25, peak: peak * .5, f: f * 2.7, f2: f2 * 2.4, q: 7, delay }); };
  return {
    armDrag: () => { scrape(vary(.085, .3), .34, vary(520, .3), vary(380, .3)); boom(vary(52), 38, .22, .10); if (Math.random() < .4) iron(vary(310, .3), .03, .3); },
    armStep: () => { boom(vary(54), 30, .5, .5); iron(vary(128, .05), .07, .5, .02); noise({ dur: .14, peak: .16, type: 'lowpass', f: 700, f2: 160 }); },
    armLink: i => { const f = 170 * Math.pow(2, (i ?? 0) / 16); iron(f, .09, .35); noise({ dur: .03, peak: .12, f: 3200, q: 1.5 }); },                      // one per link, each a bit higher: the chain goes tight
    armFly: () => { noise({ long: true, dur: .5, a: .22, peak: .42, f: 180, f2: 900, q: .8 }); tone({ type: 'sawtooth', f: 46, f2: 104, dur: .42, a: .2, peak: .12 }); },
    armLand: () => { crack(.75, 1500); boom(38, 21, 2.0, 1.1); boom(76, 34, .9, .6, .01); iron(92, .34, 2.4, .01); iron(141, .16, 1.6, .03); noise({ long: true, dur: 1.5, a: .003, peak: .5, type: 'lowpass', f: 1500, f2: 70 }); for (let i = 0; i < 7; i++) noise({ dur: .07, peak: .13, f: vary(1100, .5), q: 3, delay: .16 + i * .08 }); },
    armSlap: () => { iron(vary(190, .25), .14, .5); boom(vary(80), 44, .25, .3); noise({ dur: .08, peak: .2, f: vary(1500, .3), q: 1 }); },
    armRound: () => { noise({ long: true, dur: .75, a: .36, peak: .40, f: 140, f2: 520, q: .9 }); tone({ type: 'sawtooth', f: 41, f2: 62, dur: .7, a: .34, peak: .11 }); iron(vary(210, .1), .04, .6, .3); },
    armTug: () => { scrape(.13, .5, 300, 620); tone({ type: 'sawtooth', f: 58, f2: 74, dur: .45, a: .3, peak: .09 }); },
    armFree: () => { crack(.4, 1200); boom(56, 30, .8, .7); scrape(.2, .4, 500, 1200); },
    armHit: () => { iron(vary(330, .12), .13, .35); noise({ dur: .05, peak: .22, f: 2600, q: 1.2 }); },
    armOpen: () => { [0, .08, .15, .21].forEach((d, i) => iron(240 + i * 46, .10, .4, d)); scrape(.12, .45, 420, 900, .05); },
    armGrab: () => { crack(.55, 2200); iron(176, .3, .8); boom(66, 34, .5, .6); },
    armHaul: () => { for (let i = 0; i < 8; i++) iron(vary(210, .2), .09, .25, i * .042); scrape(.16, .4, 700, 300); },
    ribsOpen: () => { for (let i = 0; i < 9; i++) { const f = vary(74, .12) + i * 6; tone({ type: 'sawtooth', f, f2: f * 1.25, dur: .22, a: .05, peak: .075, delay: .3 + i * vary(.2, .2) }); } scrape(.11, 1.8, 260, 900, .4); tone({ type: 'sawtooth', f: 33, f2: 66, dur: 2.4, a: 2.1, peak: .14 }); noise({ long: true, dur: 2.5, a: 2.2, peak: .2, f: 260, f2: 2400, q: .7 }); },
    heatWave: () => { boom(48, 26, 1.1, .8); noise({ long: true, dur: 1.1, a: .02, peak: .42, type: 'lowpass', f: 3000, f2: 180 }); noise({ long: true, dur: .8, a: .1, peak: .12, type: 'highpass', f: 4200 }); },
    armBeat: () => { boom(52, 34, .22, .40); boom(44, 30, .3, .30, .24); },
    armTear: () => { crack(.7, 2600); scrape(.3, .7, 900, 240); iron(150, .3, 1.4, .05); for (let i = 0; i < 6; i++) iron(vary(420, .4), .10, .4, .08 + i * .06); boom(60, 30, .9, .7); },
    armStamp: () => { boom(42, 24, 1.3, 1); crack(.5, 1100); iron(104, .3, 1.8); },
    slitOpen: () => { scrape(.12, .7, 300, 1300); tone({ type: 'sawtooth', f: 41, f2: 39, dur: 2.2, a: .5, peak: .16 }); tone({ type: 'sawtooth', f: 58, f2: 55, dur: 2, a: .6, peak: .10, detune: 9 }); boom(40, 24, 1.8, .8, .55); },
    pillarFalls: () => { crack(.8, 1300); boom(36, 20, 2, 1.1); noise({ long: true, dur: 1.8, a: .01, peak: .5, type: 'lowpass', f: 1200, f2: 90 }); iron(118, .22, 1.6, .03); for (let i = 0; i < 10; i++) noise({ dur: .08, peak: .16, f: vary(900, .5), q: 3, delay: .1 + i * .07 }); },
    heartOut: () => { boom(50, 18, 1.6, .9); noise({ long: true, dur: 1.3, a: .01, peak: .26, f: 2600, f2: 160, q: .7 }); },
    armKneel: () => { boom(40, 23, 1.5, 1); iron(84, .3, 2.2); noise({ long: true, dur: .9, peak: .3, type: 'lowpass', f: 900, f2: 90 }); },
    cageShut: () => { iron(262, .32, 2.8); iron(247, .2, 3.4, .01); crack(.6, 2400); boom(70, 34, .6, .5); },
  };
};
export const longArmSfx = soundTable(longArmSounds, LONG_ARM_GAP);
