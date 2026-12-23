// SOUNDS OF THE TOWER NOBODY FINISHED, made in code like all the others: towerSfx('name').
import { soundTable } from './giantSounds.js';
const table = ({ tone, noise, boom, crack, vary }) => ({
  scuff: () => { noise({ dur: .13, a: .02, peak: .22, f: vary(1700, .15), f2: 900, q: 1.1 }); noise({ dur: .06, peak: .10, f: 3400, q: 1, delay: .05 }); },
  tick: () => { tone({ type: 'triangle', f: vary(880, .04), dur: .07, peak: .10 }); noise({ dur: .03, peak: .12, f: 2600, q: 2 }); },
  sweep: () => { noise({ long: true, dur: .42, a: .12, peak: .34, f: 900, f2: 2600, q: .8 }); noise({ dur: .2, a: .04, peak: .14, f: 4200, q: .7, delay: .14 }); },
  matSlap: () => { boom(vary(120), 60, .22, .5); noise({ dur: .3, peak: .36, f: 700, f2: 300, q: .7 }); },
  excuse: () => { tone({ type: 'triangle', f: 523, f2: 659, dur: .13, a: .01, peak: .11 }); tone({ type: 'triangle', f: 659, f2: 494, dur: .16, a: .01, peak: .10, delay: .16 }); },
  sorry: () => { tone({ type: 'triangle', f: 494, f2: 370, dur: .3, a: .02, peak: .10 }); },
  doorUp: () => { noise({ long: true, dur: .5, a: .1, peak: .16, f: 240, f2: 420, q: 5 }); [392, 494, 587, 784].forEach((f, i) => tone({ type: 'triangle', f, dur: .7, a: .01, peak: .07, delay: .1 + i * .09 })); boom(90, 50, .3, .3, .4); },
  noKnock: () => { boom(vary(74), 44, .34, .55); noise({ dur: .12, peak: .2, f: 320, q: 1.4 }); tone({ type: 'triangle', f: vary(148), f2: 110, dur: .25, peak: .16 }); },
  noCreak: () => { tone({ type: 'sawtooth', f: vary(88), f2: 132, dur: .7, a: .25, peak: .05 }); noise({ long: true, dur: .6, a: .2, peak: .06, f: 460, f2: 700, q: 7 }); },
  noOpen: () => { noise({ dur: .05, peak: .3, f: 1700, q: 3 }); boom(110, 70, .2, .3); noise({ long: true, dur: 1.3, a: .4, peak: .10, f: 260, f2: 420, q: 6, delay: .3 }); [262, 330, 392, 523].forEach((f, i) => tone({ type: 'triangle', f, dur: 1.4, a: .05, peak: .06, delay: .5 + i * .13 })); },
  noFalls: () => { noise({ long: true, dur: .8, a: .5, peak: .16, f: 300, f2: 160, q: 4 }); boom(46, 24, 1.4, 1, .8); crack(.5, 1500, .8); noise({ long: true, dur: 1, peak: .4, type: 'lowpass', f: 900, f2: 100, delay: .82 }); },
  chalk: () => { for (let i = 0; i < 3; i++) noise({ dur: .11, a: .02, peak: .12, f: vary(3000, .1), q: 3, delay: i * .2 }); },
  carry: () => { boom(70, 44, .3, .4); noise({ dur: .1, peak: .12, f: 500, q: 1 }); },
});
const play = soundTable(table, { scuff: .08, tick: .05, sweep: .1 });
export const towerSfx = name => play(name);
