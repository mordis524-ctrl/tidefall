// THE NEW ORREN'S SOUNDS (switch `newOrren`), made in code: heavy steel, a cage of iron, chains, torn cloth, wind and frightened birds. No ticking, no bells: Clockmane is the clock.
// His songs, the evening he leaves behind and the birds that fly free sound as before (js/audio/orrenSounds.js). `kit` = the building blocks of js/audio.js. How each should sound once it is recorded: ORN_WISHES.
export const orrenNewSounds = ({ tone, noise, boom, crack, vary }) => {
  // steel: a few partials that don't fit together, short
  const steel = (f, dur, peak, delay = 0) => { for (const [m, k, d] of [[1, 1, 1], [1.483, .55, .7], [2.311, .42, .55], [3.07, .25, .4], [4.62, .14, .25]]) tone({ type: 'triangle', f: f * m * vary(1, .01), dur: dur * d, a: .002, peak: peak * k, delay }); noise({ dur: .03, a: .001, peak: peak * 2.4, f: f * 7, q: 1.2, delay }); };
  const iron = (f, peak, delay = 0) => { steel(f, .35, peak * .5, delay); boom(f * .30, f * .15, .22, peak * 1.6, delay); crack(peak * 1.2, 1500, delay); };
  const link = (delay, peak = .05) => { tone({ type: 'triangle', f: vary(1900, .3), dur: .045, a: .001, peak, delay }); noise({ dur: .03, a: .001, peak: peak * 1.8, f: vary(3300, .25), q: 4, delay }); };
  const cloth = (dur, peak, f, f2, delay = 0) => noise({ long: dur > .5, dur, a: dur * .35, peak, type: 'lowpass', f, f2, q: .7, delay });
  const chirp = (f, d, peak = .05) => { tone({ type: 'sine', f, f2: f * 1.35, dur: .07, a: .008, peak, delay: d }); tone({ type: 'sine', f: f * 1.35, f2: f * .95, dur: .09, a: .006, peak: peak * .8, delay: d + .07 }); };
  const flutter = (n, d0, step, peak) => { for (let i = 0; i < n; i++) noise({ dur: .035, a: .008, peak: peak * vary(1, .4), type: 'lowpass', f: vary(900, .3), f2: 300, delay: d0 + i * step }); };
  return {
    ornStir: () => { chirp(vary(2500, .12), 0, .06); if (Math.random() < .5) chirp(vary(2900, .12), .26, .035); },
    ornCreak: () => { noise({ long: true, dur: .9, a: .3, peak: .10, f: 420, f2: 300, q: 14 }); tone({ type: 'sawtooth', f: 88, f2: 79, dur: .8, a: .3, peak: .02 }); for (let i = 0; i < 4; i++) link(.15 + i * .16 * vary(1, .3), .03); },
    // one sound before every blow lands: a blade catches on steel
    ornWarn: () => { steel(1650, .30, .09); noise({ dur: .16, a: .004, peak: .24, f: 5200, f2: 7400, q: 2.2 }); },
    ornDraw: () => { noise({ dur: .30, a: .14, peak: .12, f: 3000, f2: 4800, q: 3 }); cloth(.35, .22, 500, 900); },
    ornSwing: () => { noise({ dur: .26, a: .05, peak: .42, f: 380, f2: 1900, q: .9 }); cloth(.4, .30, 700, 260, .03); steel(620, .4, .035, .08); },
    ornChop: () => { noise({ dur: .15, a: .02, peak: .42, f: 1300, f2: 260, q: .8 }); boom(82, 34, .7, .85, .05); crack(.45, 1300, .05); steel(210, .7, .10, .05); for (let i = 0; i < 4; i++) noise({ dur: .06, peak: .10, f: vary(700, .4), q: 1.2, delay: .12 + i * .06 }); },
    ornLight: () => { [392, 494, 587, 740].forEach((f, i) => tone({ type: 'sine', f, f2: f * 1.06, dur: 1.1 - i * .15, a: .35, peak: .05, delay: i * .15 })); noise({ long: true, dur: 1.1, a: .9, peak: .20, f: 900, f2: 4200, q: 1.1 }); tone({ type: 'sawtooth', f: 73, f2: 110, dur: 1.1, a: .7, peak: .05 }); },
    ornStab: () => { crack(.55, 2100); noise({ dur: .45, a: .004, peak: .48, f: 3600, f2: 500, q: .7 }); boom(96, 38, .8, .8); steel(480, .6, .08); [784, 988].forEach(f => tone({ type: 'sine', f, dur: .7, a: .002, peak: .05 })); },
    ornDrag: () => { noise({ long: true, dur: .8, a: .16, peak: .50, f: 300, f2: 2300, q: .7 }); noise({ long: true, dur: .8, a: .1, peak: .16, f: 5200, f2: 3000, q: 1.5 }); tone({ type: 'sawtooth', f: 98, f2: 165, dur: .65, a: .15, peak: .07 }); },
    ornOpen: () => { for (let i = 0; i < 6; i++) link(i * .07, .07); noise({ dur: .55, a: .2, peak: .14, f: 640, f2: 900, q: 12, delay: .25 }); iron(300, .22, .75); flutter(10, .5, .075, .16); for (let i = 0; i < 6; i++) chirp(vary(2600, .25), .55 + i * .14, .035); },
    ornShadow: () => { for (let i = 0; i < 9; i++) link(i * .11 * vary(1, .15), .045 + i * .006); noise({ long: true, dur: 1.2, a: .8, peak: .24, type: 'lowpass', f: 160, f2: 520, q: 1 }); tone({ type: 'sawtooth', f: 52, f2: 65, dur: 1.2, a: .8, peak: .10 }); },
    ornBars: () => { for (const [f, d] of [[196, 0], [233, .012], [277, .026], [175, .045]]) iron(f, .30, d); boom(66, 28, .9, .95); noise({ long: true, dur: .6, a: .004, peak: .28, type: 'lowpass', f: 1500, f2: 200 }); for (let i = 0; i < 5; i++) link(.42 + i * .035, .05); },
    ornTurnUp: () => { cloth(.9, .38, 240, 1000); noise({ long: true, dur: .9, a: .7, peak: .12, f: 700, f2: 1700, q: 2.2 }); steel(340, .8, .03, .2); },
    ornTurn: () => { for (const d of [0, .17]) { noise({ dur: .30, a: .08, peak: .46, f: 420, f2: 1700, q: .8, delay: d }); cloth(.4, .5, 900, 240, d); } boom(74, 36, .7, .7, .05); steel(520, .5, .05, .1); },
    ornNight: () => { noise({ long: true, dur: 2.2, a: .3, peak: .30, f: 2600, f2: 140, q: .8 }); [523, 440, 349, 262, 196].forEach((f, i) => tone({ type: 'sine', f, f2: f * .94, dur: 1.1, a: .06, peak: .07, delay: i * .26 })); tone({ type: 'sawtooth', f: 55, f2: 41, dur: 2.3, a: 1.2, peak: .14 }); iron(150, .40, 1.75); for (let i = 0; i < 5; i++) chirp(vary(2500, .2), i * .2, .04 - i * .007); },
    ornNoLight: () => { boom(58, 25, 1.3, 1); noise({ long: true, dur: 1, a: .02, peak: .40, type: 'lowpass', f: 900, f2: 90 }); noise({ long: true, dur: .8, a: .12, peak: .14, f: 420, f2: 180, q: 3 }); crack(.35, 700); },
    ornFree: () => { iron(330, .5); iron(247, .4, .09); for (let i = 0; i < 8; i++) link(.1 + i * .05, .06); [392, 494, 587, 784, 988].forEach((f, i) => tone({ type: 'sine', f, dur: 1.6, a: .08, peak: .065, delay: .08 + i * .06 })); noise({ long: true, dur: 1.3, a: .15, peak: .20, f: 1200, f2: 3600, q: .7 }); flutter(9, .15, .08, .2); for (let i = 0; i < 7; i++) chirp(vary(2600, .25), .25 + i * .13, .045); },
    ornEcho: () => { for (const [f, d] of [[466, 0], [494, .09], [523, .18]]) tone({ type: 'sine', f, dur: .9, a: .12, peak: .06, delay: d }); noise({ long: true, dur: .8, a: .6, peak: .15, f: 700, f2: 2600, q: 1.2 }); },
    ornBend: () => { noise({ long: true, dur: 1.2, a: .25, peak: .34, f: 520, f2: 210, q: 9 }); noise({ long: true, dur: 1.1, a: .3, peak: .22, f: 860, f2: 380, q: 12 }); tone({ type: 'sawtooth', f: 116, f2: 65, dur: 1.2, a: .1, peak: .12 }); iron(180, .5, .95); boom(60, 30, 1, .7, .95); flutter(12, .1, .07, .2); for (let i = 0; i < 9; i++) chirp(vary(2900, .25), .15 + i * .11, .055); },
    // the scenes
    ornRise: () => { cloth(1.4, .45, 200, 900); tone({ type: 'sawtooth', f: 49, f2: 73, dur: 1.4, a: .8, peak: .13 }); for (let i = 0; i < 6; i++) link(.1 + i * .13, .05); steel(260, .9, .05, .3); },
    ornBurst: () => { crack(1, 1300); for (const [f, d] of [[220, 0], [294, .03], [370, .07], [165, .12]]) iron(f, .5, d); boom(56, 24, 1.8, 1.1); noise({ long: true, dur: 1.6, a: .01, peak: .4, f: 2600, f2: 500, q: .6 }); [392, 494, 587, 784, 988, 1175].forEach((f, i) => tone({ type: 'sine', f, dur: 2.6, a: .12, peak: .07, delay: .1 + i * .05 })); for (let i = 0; i < 10; i++) link(.25 + i * .07, .06); },
    ornFall: () => { boom(62, 26, 1.7, 1); crack(.5, 900); cloth(1.2, .5, 900, 120, .05); for (const [f, d] of [[240, .1], [310, .28], [205, .5]]) iron(f, .28, d); for (let i = 0; i < 7; i++) link(.5 + i * .09, .05); },
  };
};
export const ORN_WISHES = wish => ({
  ornStir: wish('orn_stir', .4, .5, 'One small bird chirps once, half asleep.', { echo: .5, pitch: .08, code: 8 }),
  ornCreak: wish('orn_creak', 1, .5, 'An iron cage swings a little on its chain, a slow dry creak.', { echo: .5, code: 8 }),
  ornWarn: wish('orn_warn', .3, .9, 'A long blade catches on steel for a moment: one bright scrape. The last warning before a blow.', { echo: .25, big: true, code: 14, pitch: 0 }),
  ornDraw: wish('orn_draw', .4, .5, 'A greatsword drawn back, heavy cloth moving with it.', { echo: .2, code: 4 }),
  ornSwing: wish('orn_swing', .5, .9, 'A greatsword as long as a boat sweeping low through the air, cloth behind it.', { echo: .25, big: true, code: 5, pitch: .06 }),
  ornChop: wish('orn_chop', .8, 1, 'A headsman’s sword coming down on stone, deep and dull, chips flying.', { echo: .35, big: true, code: 1 }),
  ornLight: wish('orn_light', 1.2, .8, 'Light drawn out of the air into a blade: a warm chord that rises and tightens.', { echo: .4, big: true, code: 3 }),
  ornStab: wish('orn_stab', .8, 1, 'A blade full of light driven down a lane of stone, a burst of hot air.', { echo: .4, big: true, duck: .4, code: 1.2 }),
  ornDrag: wish('orn_drag', .9, 1, 'A wall of sunlight dragged over the ground, hissing.', { echo: .35, big: true, duck: .5, code: 2.6 }),
  ornOpen: wish('orn_open', 1.6, .8, 'A chain slides, an iron cage door swings open, small birds wake and flutter.', { echo: .35, big: true, code: 3.4 }),
  ornShadow: wish('orn_shadow', 1.3, .8, 'Chains being pulled tight under the ground, a low growl of iron.', { echo: .4, big: true, code: 3.4 }),
  ornBars: wish('orn_bars', 1, 1.05, 'A row of iron gate bars slamming up out of stone all at once.', { echo: .5, big: true, duck: .7, code: .9 }),
  ornTurnUp: wish('orn_turn_up', 1, .7, 'Heavy torn robes winding up, wind being drawn in.', { echo: .3, big: true, code: 5 }),
  ornTurn: wish('orn_turn', .7, 1, 'Two greatswords going once all the way round, robes cracking like a sail.', { echo: .35, big: true, duck: .5, code: 1.6 }),
  ornNight: wish('orn_night', 2.4, 1, 'The light goes out of the world: a chord that sinks, birds falling quiet, an iron door shutting.', { echo: .6, big: true, duck: 2.2, code: 1.5 }),
  ornNoLight: wish('orn_no_light', 1.4, 1.1, 'The dark falls on the ground like something heavy. Deep, soft, close.', { echo: .55, big: true, duck: .5, code: .9, pitch: 0 }),
  ornFree: wish('orn_free', 1.8, 1, 'Two cage doors thrown open, chains, and morning light pouring out with birds in it.', { echo: .55, big: true, duck: 1, code: 1.2 }),
  ornEcho: wish('orn_echo', 1.1, .8, 'Three glassy notes, backward and rising. It is about to happen again.', { echo: .6, big: true, code: 2.4 }),
  ornBend: wish('orn_bend', 2, 1, 'Iron bars bending slowly from inside, birds in panic, then one bar gives.', { echo: .5, big: true, duck: 1.4, code: 1.4 }),
  ornRise: wish('orn_rise', 1.5, .9, 'A giant in torn robes and armor lifting off the ground without a step.', { echo: .5, big: true, duck: 1, code: 2.4 }),
  ornBurst: wish('orn_burst', 2.8, 1.1, 'An iron cage torn open from inside by light, bars flying, a wide warm chord.', { echo: .65, big: true, duck: 2.4, code: .8 }),
  ornFall: wish('orn_fall', 1.8, 1.05, 'Empty armor and cloth dropping onto stone, piece by piece.', { echo: .55, big: true, duck: 1, code: 1 }),
});
