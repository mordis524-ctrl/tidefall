// SOUNDS OF BELLWAKE'S PEACEFUL CREATURES, made in code: a very big animal with all the time in the world, and birds who hope nobody saw them.
export const wanderSounds = ({ tone, noise, boom, crack, vary }) => {
  const moo = (f, dur, peak, delay = 0) => { tone({ type: 'sawtooth', f, f2: f * .84, dur, a: dur * .3, peak: peak * .5, delay }); tone({ type: 'triangle', f: f * 2, f2: f * 1.7, dur: dur * .9, a: dur * .3, peak: peak * .45, delay }); noise({ long: true, dur, a: dur * .3, peak: peak * .25, type: 'lowpass', f: f * 6, f2: f * 3, delay }); };
  const peep = (f, d, peak = .12, up = 1.25) => { tone({ type: 'sine', f, f2: f * up, dur: .08, a: .006, peak, delay: d }); tone({ type: 'triangle', f: f * 2.01, f2: f * 2 * up, dur: .05, a: .004, peak: peak * .3, delay: d }); };
  return {
    meadowLow: () => moo(vary(78, .08), 1.5, .16),
    meadowAngry: () => { moo(vary(92, .05), 1.0, .30); tone({ type: 'sawtooth', f: 61, f2: 98, dur: .95, a: .7, peak: .12 }); },
    meadowPaw: () => { for (let i = 0; i < 3; i++) { boom(vary(80), 44, .2, .26, i * .3); noise({ dur: .18, a: .02, peak: .16, f: 900, f2: 400, q: .7, delay: i * .3 }); } noise({ long: true, dur: .8, a: .1, peak: .14, f: 420, f2: 260, q: .8, delay: .15 }); },
    meadowRun: () => { for (let i = 0; i < 7; i++) boom(vary(72), 38, .2, .42, i * .125); noise({ long: true, dur: .95, a: .2, peak: .18, type: 'lowpass', f: 700, f2: 300 }); },
    meadowStomp: () => { boom(66, 28, .9, .85); crack(.35, 900); noise({ long: true, dur: .6, a: .01, peak: .3, type: 'lowpass', f: 900, f2: 160 }); },
    meadowPuff: () => { for (let i = 0; i < 3; i++) noise({ long: true, dur: .42, a: .12, peak: .36, f: 520 - i * 50, f2: 300, q: .7, delay: i * .55 }); },
    tipPeep: () => { peep(vary(1180, .05), 0); peep(vary(1420, .05), .12, .05); },
    tipAlarm: () => { [1300, 1520, 1300, 1700].forEach((f, i) => peep(vary(f, .05), i * .085, .13, 1.15)); noise({ dur: .3, a: .02, peak: .14, f: 1800, q: .8 }); },
    tipWind: () => { tone({ type: 'triangle', f: 620, f2: 1240, dur: .36, a: .12, peak: .14 }); peep(1650, .32, .12); },
    tipPeck: () => { crack(.3, 2600); tone({ type: 'square', f: 420, f2: 190, dur: .06, peak: .20 }); boom(150, 80, .1, .2); },
    tipFlap: () => { for (let i = 0; i < 4; i++) noise({ dur: .05, a: .01, peak: .18, f: 1100 + (i % 2) * 400, q: 1, delay: i * .07 }); },
    tipLost: () => { peep(1200, 0, .05, .8); peep(1080, .22, .05, .8); peep(1500, .5, .045, 1.3); },
  };
};
export const WANDER_WISHES = wish => ({
  meadowLow: wish('meadow_low', 1.6, .5, 'A huge gentle grazing animal lowing once, deep and sleepy.', { echo: .25, code: 2.2, pitch: .06 }),
  meadowAngry: wish('meadow_angry', 1.1, .8, 'The same huge animal, not sleepy any more: a deep angry bellow that climbs.', { echo: .3, big: true, code: 2.2 }),
  meadowPaw: wish('meadow_paw', 1, .7, 'A heavy hoof scraping the ground three times, snorting.', { echo: .15, code: 1.8 }),
  meadowRun: wish('meadow_run', 1, .8, 'Something as heavy as a loaded cart galloping past on grass.', { echo: .2, big: true, code: 1.3 }),
  meadowStomp: wish('meadow_stomp', .9, 1, 'Two huge hooves coming down together, earth flying.', { echo: .3, big: true, duck: .4, code: 1 }),
  meadowPuff: wish('meadow_puff', 1.7, .6, 'A huge animal out of breath, three long puffs.', { echo: .15, code: 2.4 }),
  tipPeep: wish('tip_peep', .3, .4, 'A tall bird going quiet: two small questioning peeps.', { echo: .2, code: 2 }),
  tipAlarm: wish('tip_alarm', .5, .5, 'Tall birds startled: four quick peeps and a rustle.', { echo: .2, code: 1.8 }),
  tipWind: wish('tip_wind', .5, .5, 'A tall bird drawing its long neck back, a rising creak.', { code: 2 }),
  tipPeck: wish('tip_peck', .2, .7, 'A big flat beak snapping at the ground, dry and quick.', { code: 1.6, pitch: .08 }),
  tipFlap: wish('tip_flap', .35, .4, 'Tiny useless wings flapping hard.', { code: 2, pitch: .08 }),
  tipLost: wish('tip_lost', .8, .5, 'Three tall birds who have forgotten what they were doing: confused peeps.', { echo: .15, code: 2 }),
});
