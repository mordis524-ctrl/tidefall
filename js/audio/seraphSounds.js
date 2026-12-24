// SOUNDS of the Winged One: big wings, thin steel and a choir that is out of tune. Made in code with the building blocks of js/audio/giantSounds.js.
import { soundTable } from './giantSounds.js';
export const SERAPH_GAP = { wingBeat: .22, featherLand: .05, featherFly: .06, bladeHit: .07, bladeSwing: .08 };
export const seraphSounds = ({ tone, noise, boom, crack, vary }) => {
  const steel = (f, peak, long = 1, delay = 0) => [[1, 1], [2.32, .55], [4.25, .3], [6.63, .2]].forEach(([m, k]) => tone({ type: 'sine', f: f * m, f2: f * m * .992, dur: long / (1 + m * .2), a: .002, peak: peak * k, delay }));
  const air = (peak, dur, f, f2, delay = 0, q = .8) => noise({ long: true, dur, a: dur * .4, peak, f, f2, q, delay });
  // voices that sit a little beside each other: that is what makes it wrong
  const choir = (root, peak, dur, a, delay = 0) => [1, 1.06, 1.498, 2.01, 2.13].forEach((m, i) => { tone({ type: 'sawtooth', f: root * m, f2: root * m * (i % 2 ? .985 : 1.02), dur, a, peak: peak * (i < 2 ? .5 : .28), delay, detune: (i - 2) * 7 }); });
  return {
    wingBeat: () => { air(vary(.24), .46, 130, 420); boom(vary(58), 34, .3, .22, .06); },
    bladeSwing: () => { air(.34, .24, 900, 3400, 0, 1.4); steel(vary(740, .1), .035, .5, .04); },
    bladeHit: () => { crack(.4, 2600); steel(vary(420, .08), .16, .9); boom(70, 38, .3, .45); },
    wingSweep: () => { air(.5, .55, 160, 900); air(.22, .4, 1400, 3600, .06, 1.2); boom(48, 30, .5, .5, .1); },
    coil: () => { air(.14, .8, 300, 120); steel(310, .05, 1.1); },
    diveUp: () => { air(.42, .7, 140, 760); boom(52, 30, .5, .5); choir(196, .05, 1.2, .9, .1); },
    diveFall: () => { tone({ type: 'sawtooth', f: 880, f2: 120, dur: .34, a: .02, peak: .10 }); air(.5, .34, 3200, 500); },
    diveLand: () => { crack(.75, 1500); boom(40, 21, 1.8, 1.1); boom(82, 36, .7, .6, .01); steel(233, .26, 2.2, .01); steel(349, .14, 1.6, .02); noise({ long: true, dur: 1.2, a: .003, peak: .45, type: 'lowpass', f: 1700, f2: 80 }); },
    tug: () => { steel(vary(270, .1), .06, .5); air(.10, .4, 500, 1100, 0, 3); },
    tearFree: () => { crack(.4, 2200); steel(392, .16, 1.2); air(.4, .5, 200, 1100); },
    wrap: () => { air(.2, .85, 500, 140); choir(147, .05, 1.0, .8); },
    burst: () => { air(.5, .5, 240, 2600); boom(56, 30, .7, .7); for (let i = 0; i < 9; i++) noise({ dur: .05, peak: .11, f: vary(3400, .4), q: 4, delay: i * .035 }); },
    featherLand: () => { noise({ dur: .05, peak: .24, f: vary(2400, .3), q: 2 }); steel(vary(880, .2), .05, .35); boom(vary(110), 60, .12, .16); },
    pullTight: () => { tone({ type: 'sawtooth', f: 110, f2: 330, dur: .85, a: .75, peak: .08 }); tone({ type: 'sine', f: 660, f2: 1320, dur: .85, a: .75, peak: .05 }); air(.15, .85, 400, 3000, 0, 2); },
    featherFly: () => { air(.42, .26, 1200, 4600, 0, 1.6); steel(vary(990, .2), .05, .3); },
    gone: () => { boom(44, 24, 1.1, .9); air(.6, .8, 200, 1500); air(.2, 1.4, 2000, 260, .3); },
    shadow: () => { choir(98, .075, 2.6, 1.9); tone({ type: 'sawtooth', f: 41, f2: 39, dur: 2.6, a: 1.6, peak: .13 }); },
    slide: () => { air(.34, .6, 160, 620); air(.34, .6, 620, 160, .12); },
    shadowFalls: () => { crack(.7, 1800); boom(36, 20, 1.6, 1.1); choir(294, .06, .7, .01); for (let i = 0; i < 8; i++) steel(vary(520, .5), .06, .5, i * .02); noise({ long: true, dur: .9, a: .003, peak: .42, type: 'lowpass', f: 2600, f2: 120 }); },
    scream: () => { choir(330, .11, 1.7, .05); choir(311, .08, 1.7, .08, .03); tone({ type: 'sawtooth', f: 620, f2: 410, dur: 1.5, a: .04, peak: .09 }); noise({ long: true, dur: 1.6, a: .05, peak: .32, f: 1900, f2: 700, q: .9 }); boom(46, 26, 1.4, .9); },
    hurt: () => { choir(392, .08, .5, .01); crack(.4, 1700); boom(60, 34, .5, .5); },
    eyes: () => { steel(523, .10, 1.8); choir(131, .05, 1.6, .6); },
    passing: () => { air(.36, 1.5, 90, 340); tone({ type: 'sine', f: 52, f2: 44, dur: 1.7, a: .8, peak: .22 }); },
    kneels: () => { boom(42, 24, 1.3, .9); steel(196, .2, 1.8); noise({ long: true, dur: .8, peak: .3, type: 'lowpass', f: 1000, f2: 90 }); },
    swordDrops: () => { [0, .16, .27, .35, .4].forEach((d, i) => steel(vary(610, .08), .16 / (1 + i), .6, d)); },
    lastBreath: () => { choir(147, .06, 3, .6); air(.16, 2.4, 700, 160); boom(40, 22, 1.6, .5, .5); },
  };
};
export const seraphSfx = soundTable(seraphSounds, SERAPH_GAP);
