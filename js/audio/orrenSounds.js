// ORREN'S SOUNDS, made in code: an old tower clock, brass and glass, and larks. `kit` = the building blocks of js/audio.js. What each one
// should sound like once it is recorded, and how loud it is: ORREN_WISHES below (js/data/sounds.js takes them in).
export const orrenSounds = ({ tone, noise, boom, crack, vary }) => {
  // a bell of cast bronze: the strike, the hum under it, partials that are not quite in tune
  const bell = (f, dur, peak, delay = 0) => { for (const [m, k, d] of [[.5, .5, 1], [1, 1, .8], [1.19, .45, .6], [1.5, .3, .5], [2.02, .4, .4], [2.74, .16, .25]]) tone({ type: 'sine', f: f * m, dur: dur * d, a: .003, peak: peak * k, delay }); noise({ dur: .05, a: .001, peak: peak * .9, f: f * 6, q: 1.5, delay }); };
  const tock = (f, peak, delay = 0) => { tone({ type: 'square', f, f2: f * .55, dur: .05, a: .001, peak: peak * .5, delay }); noise({ dur: .04, a: .001, peak, f: f * 5, q: 3, delay }); boom(f * .4, f * .22, .12, peak * .8, delay); };
  const chirp = (f, d, peak = .05) => { tone({ type: 'sine', f, f2: f * 1.35, dur: .07, a: .008, peak, delay: d }); tone({ type: 'sine', f: f * 1.35, f2: f * .95, dur: .09, a: .006, peak: peak * .8, delay: d + .07 }); };
  return {
    orrenTick: () => tock(420, .20), orrenTock: () => tock(250, .42),
    orrenWind: () => { for (let i = 0; i < 6; i++) { noise({ dur: .035, peak: .16, f: 1300 + i * 170, q: 6, delay: i * .15 }); tone({ type: 'square', f: 180 + i * 26, dur: .03, peak: .035, delay: i * .15 }); } tone({ type: 'sawtooth', f: 82, f2: 123, dur: 1, a: .5, peak: .06 }); },
    orrenDraw: () => { noise({ dur: .26, a: .1, peak: .13, f: 2600, f2: 4200, q: 3 }); tone({ type: 'triangle', f: 1240, f2: 1480, dur: .4, a: .06, peak: .03 }); },
    orrenSwing: () => { noise({ dur: .24, a: .03, peak: .40, f: 420, f2: 2100, q: .9 }); tone({ type: 'triangle', f: 660, f2: 430, dur: .35, a: .004, peak: .06 }); },
    orrenChop: () => { noise({ dur: .16, a: .02, peak: .40, f: 1500, f2: 320, q: .8 }); boom(88, 38, .55, .7, .05); crack(.35, 1700, .05); bell(196, .7, .05, .05); },
    orrenStab: () => { crack(.55, 2300); noise({ dur: .3, peak: .45, f: 3200, f2: 600, q: .8 }); boom(92, 40, .7, .7); for (const f of [784, 1175]) tone({ type: 'triangle', f, dur: .6, a: .002, peak: .05 }); },
    orrenSweep: () => { noise({ long: true, dur: .75, a: .18, peak: .46, f: 260, f2: 1900, q: .8 }); tone({ type: 'sawtooth', f: 98, f2: 196, dur: .6, a: .15, peak: .08 }); for (let i = 0; i < 5; i++) tock(520 + i * 40, .10, .06 + i * .1); },
    orrenCage: () => { noise({ dur: .2, a: .02, peak: .22, f: 1900, f2: 900, q: 5 }); tone({ type: 'sawtooth', f: 330, f2: 247, dur: .3, a: .05, peak: .04 }); for (let i = 0; i < 9; i++) chirp(vary(2600, .25), .3 + i * .12, .035); },
    orrenSong: () => { noise({ long: true, dur: .9, a: .1, peak: .20, f: 900, f2: 2600, q: .7 }); [1568, 1976, 2349, 1865].forEach((f, i) => chirp(f, i * .09, .075)); tone({ type: 'sine', f: 392, dur: .8, a: .02, peak: .09 }); },
    orrenSong2: () => { noise({ long: true, dur: .9, a: .1, peak: .20, f: 900, f2: 2600, q: .7 }); [2093, 1760, 1397, 1568].forEach((f, i) => chirp(f, i * .09, .075)); tone({ type: 'sine', f: 349, dur: .8, a: .02, peak: .09 }); },
    orrenStrike: () => { crack(.7, 1500); boom(78, 32, 1, .95); bell(233, 1.1, .12); noise({ long: true, dur: .5, a: .004, peak: .26, type: 'lowpass', f: 1700, f2: 220 }); },
    orrenLeave: () => { for (const [f, d] of [[523, 0], [494, .1], [466, .2]]) tone({ type: 'sine', f, f2: f * .97, dur: 1, a: .08, peak: .055, delay: d }); noise({ long: true, dur: .9, a: .4, peak: .09, f: 2600, f2: 700, q: 1.2 }); },
    orrenEcho: () => { for (const [f, d] of [[466, 0], [494, .09], [523, .18]]) tone({ type: 'sine', f, dur: .9, a: .12, peak: .06, delay: d }); noise({ long: true, dur: .8, a: .6, peak: .15, f: 700, f2: 2600, q: 1.2 }); for (let i = 0; i < 4; i++) tock(360, .07, .1 + i * .2); },
    orrenChime: () => { [392, 330, 294, 196].forEach((f, i) => bell(f, 1.5, .14, i * .17)); boom(58, 34, 1.2, .5); },
    orrenMidnight: () => { tone({ type: 'sawtooth', f: 49, f2: 73, dur: 2.2, a: 1, peak: .14 }); tone({ type: 'sawtooth', f: 73.5, f2: 110, dur: 2.2, a: 1, peak: .10 }); noise({ long: true, dur: 2.2, a: 1.4, peak: .22, f: 200, f2: 1500, q: .7 }); for (let i = 0; i < 12; i++) tock(280 + i * 18, .08 + i * .012, 2.2 * (1 - (1 - i / 12) ** 1.6)); },
    orrenBell: () => { bell(98, 2.4, .34); bell(196, 1.6, .12); boom(52, 30, 1.2, .75); crack(.3, 1200); },
    orrenDawn: () => { [523, 659, 784, 1047].forEach((f, i) => { tone({ type: 'sine', f, dur: 1.8, a: .03, peak: .07, delay: .15 + i * .1 }); chirp(f * 3, .3 + i * .13, .05); }); },
    orrenStop: () => { for (let i = 0; i < 7; i++) tock(400 - i * 34, .22 - i * .018, i * (.07 + i * .02)); tone({ type: 'sawtooth', f: 196, f2: 55, dur: 1.2, a: .02, peak: .11 }); noise({ long: true, dur: 1.1, a: .02, peak: .16, f: 1700, f2: 240, q: 1 }); bell(147, 1.4, .10, .1); },
    // the scenes
    orrenKindle: () => { noise({ long: true, dur: 1, a: .08, peak: .2, type: 'lowpass', f: 260, f2: 1300 }); tone({ type: 'sine', f: 147, f2: 220, dur: 1.2, a: .2, peak: .10 }); chirp(2349, .35, .04); },
    orrenRise: () => { noise({ long: true, dur: 1.1, a: .5, peak: .26, f: 240, f2: 1100, q: .8 }); tone({ type: 'sawtooth', f: 55, f2: 82, dur: 1.2, a: .6, peak: .12 }); for (let i = 0; i < 7; i++) tock(300 + i * 40, .12, i * .13); },
    orrenClash: () => { crack(.8, 2000); bell(147, 2.6, .30); bell(220, 2, .16, .02); bell(110, 2.8, .22, .04); boom(60, 30, 1.6, .9); noise({ dur: .5, peak: .25, f: 5200, f2: 3000, q: 2 }); },
    orrenRundown: () => { let d = 0; for (let i = 0; i < 10; i++) { tock(380 - i * 22, .20 - i * .012, d); d += .13 + i * .034; } tone({ type: 'sawtooth', f: 165, f2: 41, dur: 2.6, a: .05, peak: .10 }); },
    orrenDown: () => { boom(64, 28, 1.6, .95); crack(.5, 1200); noise({ long: true, dur: 1, a: .01, peak: .3, type: 'lowpass', f: 1100, f2: 140 }); for (let i = 0; i < 5; i++) tone({ type: 'triangle', f: vary(900, .4), dur: .25, a: .001, peak: .05, delay: .05 + i * .07 }); },
    orrenFree: () => { for (let i = 0; i < 22; i++) chirp(vary(2300, .4), i * .10 + vary(.03, .9), .045); noise({ long: true, dur: 2.2, a: .5, peak: .16, f: 1300, f2: 3400, q: .7 }); [392, 494, 587, 784].forEach((f, i) => tone({ type: 'sine', f, dur: 2.4, a: .4, peak: .05, delay: i * .22 })); },
    orrenCandle: () => { noise({ dur: .22, a: .02, peak: .16, f: 1500, f2: 380, q: .9 }); tone({ type: 'sine', f: 220, f2: 165, dur: .4, a: .02, peak: .035 }); },
    orrenKnock: () => { boom(70, 40, .5, .5); noise({ dur: .08, peak: .14, type: 'lowpass', f: 700, f2: 200 }); },
  };
};
export const ORREN_WISHES = wish => ({
  orrenTick: wish('orren_tick', .2, .5, 'One small dry tick inside a tower clock.', { echo: .3, code: 2 }),
  orrenTock: wish('orren_tock', .3, .9, 'One heavy tock of a tower clock, close. The last warning before a blow.', { echo: .25, big: true, code: 2.4, pitch: 0 }),
  orrenWind: wish('orren_wind', 1.1, .8, 'A giant clockwork wound up quickly, clicks that climb.', { echo: .3, big: true, code: 2.6 }),
  orrenDraw: wish('orren_draw', .4, .5, 'A long thin blade drawn back, a quiet ring.', { echo: .2, code: 2 }),
  orrenSwing: wish('orren_swing', .4, .9, 'A clock hand as long as a boat sweeping through the air.', { echo: .25, big: true, code: 1.6, pitch: .06 }),
  orrenChop: wish('orren_chop', .7, 1, 'A short heavy blade coming down on stone, brass ringing.', { echo: .35, big: true, code: 1 }),
  orrenStab: wish('orren_stab', .7, 1, 'A long blade driven down a lane of stone, sparks and a clear ring.', { echo: .35, big: true, duck: .4, code: 1 }),
  orrenSweep: wish('orren_sweep', .8, 1, 'A huge clock hand turning a quarter all at once, ratchet and wind.', { echo: .35, big: true, duck: .5, code: 1.3 }),
  orrenCage: wish('orren_cage', 1.5, .8, 'A brass cage door swinging open, small birds waking inside.', { echo: .35, big: true, code: 2.4 }),
  orrenSong: wish('orren_song', 1, .9, 'Forty larks streaming out in one rush, four rising notes.', { echo: .45, big: true, code: 1.7 }),
  orrenSong2: wish('orren_song_2', 1, .9, 'Forty larks streaming out in one rush, four falling notes.', { echo: .45, big: true, code: 1.7 }),
  orrenStrike: wish('orren_strike', 1.1, 1.05, 'Four blades striking the floor at once, a bell under it.', { echo: .5, big: true, duck: .7, code: 1 }),
  orrenLeave: wish('orren_leave', 1.1, .6, 'Something of him stays behind: three glassy notes that sink, air going thin.', { echo: .6, big: true, code: 2.2 }),
  orrenEcho: wish('orren_echo', 1.1, .8, 'The same three glassy notes, backward and rising. It is about to happen again.', { echo: .6, big: true, code: 2.2 }),
  orrenChime: wish('orren_chime', 2, 1, 'A tower clock chiming four notes down, slow and wrong.', { echo: .6, big: true, duck: 1.4, code: 1 }),
  orrenMidnight: wish('orren_midnight', 2.4, 1, 'A tower clock racing toward midnight, faster and faster, air rising with it.', { echo: .5, big: true, duck: 2.2, code: 1.2 }),
  orrenBell: wish('orren_bell', 2.4, 1.1, 'One stroke of midnight on a cracked bronze bell, right above you.', { echo: .6, big: true, duck: .5, code: .9, pitch: 0 }),
  orrenDawn: wish('orren_dawn', 2.2, .9, 'The first four notes of a dawn chorus, bright and small after all that bronze.', { echo: .6, big: true, code: 1.6 }),
  orrenStop: wish('orren_stop', 1.6, 1, 'A great clockwork running down all at once, ticks that slow and drop.', { echo: .5, big: true, duck: 1, code: 1.1 }),
  orrenKindle: wish('orren_kindle', 1.2, .8, 'A small sun catching light inside a cage, one bird stirs.', { echo: .5, big: true, code: 2.2 }),
  orrenRise: wish('orren_rise', 1.3, .9, 'A giant of brass and lacquer lifting off the floor, ratchets climbing.', { echo: .5, big: true, duck: 1, code: 1.5 }),
  orrenClash: wish('orren_clash', 2.8, 1.1, 'Two clock hands as long as boats meeting at twelve: a huge cracked bell.', { echo: .7, big: true, duck: 2, code: .8 }),
  orrenRundown: wish('orren_rundown', 2.8, .9, 'A clock coming to its end, every tick later and lower than the one before.', { echo: .5, big: true, duck: 2, code: 1.5 }),
  orrenDown: wish('orren_down', 1.6, 1.05, 'A giant of brass sinking onto stone, small parts rolling away.', { echo: .55, big: true, duck: 1, code: 1 }),
  orrenFree: wish('orren_free', 3.4, 1, 'Forty larks set free, wings and first notes going up into the sky.', { echo: .6, big: true, duck: 2.4, code: 1.8 }),
  orrenCandle: wish('orren_candle', .5, .7, 'Somebody blows out a candle in a stone room.', { echo: .7, code: 2.6 }),
  orrenKnock: wish('orren_knock', .7, .8, 'One slow knock from the other side of a very thick gate.', { echo: .7, big: true, code: 1.8, pitch: 0 }),
});
