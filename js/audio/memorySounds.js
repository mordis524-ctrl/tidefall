// MEMORIES, their sounds, made in code: memorySfx('near'). Building blocks: js/audio/giantSounds.js.
import { soundTable } from './giantSounds.js';
const glass = (tone, f, delay, peak, dur = 1.8) => { tone({ type: 'sine', f, dur, a: .006, peak, delay }); tone({ type: 'sine', f: f * 2.01, dur: dur * .55, a: .004, peak: peak * .32, delay }); };
export const memorySfx = soundTable(({ tone, noise }) => ({
  // somebody hums two notes, far away
  near: () => { tone({ type: 'sine', f: 440, f2: 438, dur: 1.1, a: .30, peak: .035 }); tone({ type: 'sine', f: 587.3, f2: 584, dur: 1.5, a: .35, peak: .032, delay: .75 }); },
  rise: () => { noise({ long: true, dur: 1.7, a: .7, peak: .07, f: 500, f2: 2200, q: .8 }); [293.7, 440, 587.3].forEach((f, i) => glass(tone, f, .25 + i * .32, .06, 2)); },
  // the drop opens: everything goes soft, a wide chord
  open: () => { noise({ long: true, dur: 1.4, a: .25, peak: .09, type: 'lowpass', f: 2400, f2: 400 }); [146.8, 293.7, 370, 440].forEach((f, i) => tone({ type: 'triangle', f, dur: 2.6, a: .22 + i * .05, peak: .07 })); glass(tone, 880, .30, .06, 2.2); },
  // it is his now: the two notes again, close and clear, and one more
  take: () => { noise({ dur: .35, a: .003, peak: .16, f: 2300, f2: 600, q: .6 }); [[440, 0, .15], [587.3, .14, .16], [880, .32, .18]].forEach(([f, d, p]) => glass(tone, f, d, p, 2.2)); tone({ type: 'triangle', f: 146.8, dur: 2, a: .02, peak: .15 }); },
}), { near: 1, rise: 1, open: .5, take: .5 });
