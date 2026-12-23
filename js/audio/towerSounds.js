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
  // the party plays: note(i) of a little waltz of our own, a squeezebox and a plucked bass
  waltz: i => { const T = [[7, 4], [9, 4], [7, 2], [4, 0], [7, 4], [12, 7], [11, 7], [9, 5], [9, 5], [11, 7], [9, 5], [5, 2], [7, 4], [4, 0], [2, -1], [0, -5]], f = n => 392 * 2 ** (n / 12); const b = i % 3, bar = (i / 3 | 0) % 16; if (b === 0) { tone({ type: 'triangle', f: f(T[bar][1] - 24), dur: .34, peak: .12 }); tone({ type: 'square', f: f(T[bar][0]), dur: .5, a: .04, peak: .022 }); tone({ type: 'triangle', f: f(T[bar][0]), dur: .5, a: .04, peak: .05 }); } else { for (const n of [T[bar][1] - 5, T[bar][1]]) tone({ type: 'triangle', f: f(n - 7), dur: .12, a: .01, peak: .025 }); if (b === 2 && bar % 2) tone({ type: 'triangle', f: f(T[bar][0] + 2), dur: .2, a: .02, peak: .035 }); } },
  gaspAll: () => { for (let i = 0; i < 7; i++) noise({ dur: .4, a: .16, peak: .07, f: vary(900, .4), f2: 1700, q: 2.4, delay: i * .015 }); noise({ dur: .05, peak: .3, f: 3600, q: 4, delay: .5 }); for (let i = 0; i < 4; i++) tone({ f: vary(2200, .3), dur: .14, peak: .05, delay: .5 + i * .05 }); },
  candleOut: () => { noise({ dur: .35, a: .02, peak: .14, f: 2400, f2: 700, q: .8 }); tone({ type: 'triangle', f: 440, f2: 330, dur: .4, peak: .06 }); },
  candleOn: () => { noise({ dur: .18, a: .03, peak: .12, f: 1500, f2: 3800, q: 1 }); tone({ type: 'triangle', f: 660, f2: 880, dur: .25, peak: .05, delay: .06 }); },
  clue: () => { noise({ dur: .12, a: .02, peak: .10, f: 3200, q: 3 }); [659, 880].forEach((f, i) => tone({ type: 'triangle', f, dur: .35, peak: .07, delay: .1 + i * .1 })); },
  // forty voices, five keys
  choir: i => { const M = [0, 0, 4, 4, 7, 7, 9, 7, 5, 5, 4, 2, 0], n = M[i % 13]; for (const [k, o, d] of [[0, 1, 0], [.4, .5, .03], [-.5, 1, .05], [1, .5, .02], [-.9, 2, .06]]) { const f = 262 * o * 2 ** ((n + k) / 12); tone({ type: 'sawtooth', f, f2: f * 1.01, dur: .46, a: .07, peak: .030, delay: d }); tone({ type: 'triangle', f: f * 2, dur: .4, a: .08, peak: .022, delay: d }); } },
  gust: () => { noise({ long: true, dur: 1.3, a: .5, peak: .3, f: 420, f2: 900, q: .7 }); noise({ long: true, dur: 1.1, a: .5, peak: .08, f: 2200, f2: 3000, q: 2 }); },
  leaves: () => { for (let i = 0; i < 4; i++) noise({ dur: .08, peak: .05, f: vary(3600, .3), q: 2, delay: i * .07 }); },
  stepUp: i => { const f = 262 * 2 ** ([0, 2, 4, 7, 9, 12, 14][i || 0] / 12); boom(vary(120), 80, .16, .2); tone({ type: 'triangle', f, dur: .9, a: .01, peak: .12 }); tone({ f: f * 2, dur: .7, a: .02, peak: .05, delay: .06 }); },
  crumble: () => { for (let i = 0; i < 7; i++) noise({ dur: .07, peak: .12, f: vary(600, .5), q: 1.5, delay: i * .05 }); },
  layStone: () => { boom(92, 52, .5, .5); noise({ dur: .14, peak: .22, f: 900, q: 1.5 }); for (let i = 0; i < 4; i++) noise({ dur: .1, a: .03, peak: .10, f: 2600, q: 2.5, delay: .3 + i * .16 }); },
  oneMore: () => { noise({ long: true, dur: 1.6, a: .8, peak: .16, type: 'lowpass', f: 300, f2: 900 }); [262, 330, 392, 523, 659, 784].forEach((f, i) => tone({ type: 'triangle', f, dur: 3, a: .1, peak: .075, delay: .9 + i * .16 })); boom(60, 40, .8, .5, 1.5); },
  // floor 3: five voices that clear their throat, the breath somebody needs, and the gavel
  speak: i => { const f = [98, 196, 131, 330, 165][i || 0]; tone({ type: 'sawtooth', f, f2: f * 1.25, dur: .16, a: .02, peak: .07 }); tone({ type: 'triangle', f: f * 2, f2: f * 1.8, dur: .22, a: .02, peak: .09, delay: .12 }); },
  phew: () => { noise({ long: true, dur: .7, a: .2, peak: .12, f: 1500, f2: 500, q: 1 }); },
  gavel: () => { for (const d of [0, .22]) { boom(170, 90, .12, .4, d); noise({ dur: .05, peak: .25, f: 1300, q: 2, delay: d }); } },
  // floor 7: a very large shoe on the stairs, plates that slide, somebody very large out of breath, and the clink at table nine
  bigStep: () => { boom(vary(54), 32, .4, .34); noise({ dur: .16, peak: .07, type: 'lowpass', f: 420 }); for (let i = 0; i < 3; i++) tone({ f: vary(2600, .2), dur: .05, peak: .014, delay: .04 + i * .05 }); },
  slides: () => { noise({ long: true, dur: .6, a: .2, peak: .10, f: 1500, f2: 900, q: 3 }); tone({ f: vary(1900, .1), f2: 1500, dur: .4, a: .1, peak: .02 }); },
  groan: () => { tone({ type: 'sawtooth', f: 78, f2: 118, dur: .9, a: .3, peak: .10 }); tone({ type: 'sawtooth', f: 81, f2: 112, dur: .9, a: .3, peak: .07 }); noise({ long: true, dur: .9, a: .3, peak: .08, f: 420, q: 1.5 }); },
  plop: () => { tone({ type: 'triangle', f: vary(420), f2: 150, dur: .12, peak: .14 }); noise({ dur: .06, peak: .1, f: 900, q: 1.5 }); },
  sit: () => { boom(88, 40, .4, .6); noise({ dur: .22, peak: .2, type: 'lowpass', f: 700 }); },
  clink: () => { for (const [f, d] of [[2093, 0], [3136, .02], [4186, .05]]) tone({ f, dur: 1.3, a: .004, peak: .06, delay: d }); boom(110, 60, .2, .2); },
  // floor 9: a seat folds down, somebody coughs in the dark, one lamp in the prompt box, and applause from nobody at all
  seat: () => { boom(vary(150), 90, .1, .28); noise({ dur: .07, peak: .14, f: 700, q: 1.5 }); noise({ dur: .05, peak: .08, f: 1900, q: 3, delay: .06 }); },
  cough: () => { for (const d of [0, .24]) noise({ dur: .13, a: .015, peak: .05, f: 620, f2: 420, q: 1.6, delay: d }); },
  prompt: () => { tone({ type: 'triangle', f: 1175, dur: .16, peak: .06 }); tone({ type: 'triangle', f: 880, dur: .2, peak: .05, delay: .07 }); },
  applause: () => { for (let i = 0; i < 46; i++) noise({ dur: .035, peak: .05 + .05 * Math.random(), f: vary(1500, .4), q: 1.6, delay: .1 + i * .055 + Math.random() * .06 }); noise({ long: true, dur: 2.9, a: .5, peak: .05, f: 1500, q: .6 }); },
  curtain: () => { noise({ long: true, dur: 1.3, a: .4, peak: .16, f: 700, f2: 1500, q: .8 }); for (let i = 0; i < 6; i++) tone({ f: vary(2400, .1), dur: .05, peak: .025, delay: i * .16 }); },
  // floor 6: a kettle that has made up its mind, and one more lamp far below
  kettle: () => { noise({ long: true, dur: 2.6, a: 1.2, peak: .05, f: 2400, f2: 3100, q: 9 }); tone({ type: 'triangle', f: 1180, f2: 1560, dur: 2.4, a: 1.3, peak: .03 }); },
  lampOn: i => { const f = 392 * 2 ** ([0, 4, 7, 9, 12, 7, 14, 16, 12, 19][(i || 0) % 10] / 12); tone({ type: 'triangle', f, dur: 1.6, a: .02, peak: .05 }); tone({ f: f * 2, dur: 1.2, a: .03, peak: .02, delay: .05 }); },
  carry: () => { boom(70, 44, .3, .4); noise({ dur: .1, peak: .12, f: 500, q: 1 }); },
});
const play = soundTable(table, { scuff: .08, tick: .05, sweep: .1 });
export const towerSfx = (name, i) => play(name, i);
