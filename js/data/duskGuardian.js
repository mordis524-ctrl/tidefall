// ORREN, KEEPER OF DUSK, as the guardian of Larkglass Castle (switch `duskGuardian`, js/data/tonightSwitches.js): where he stands, his
// model, his moves, his numbers, his colors and what he gives, all in one place. He is the first boss players come back for.
// The fight: js/boss/orren.js. Things in the court: js/boss/orrenProps.js. His darker paint: js/fx/orrenSkin.js. Scenes: js/boss/acts/orren.js.
// The gate, the watch before him and Vessa's little quest: js/bellwake/duskGate.js. Body and clips: tools/atelier/orren (times must match).
// Tests: ?bossTest=orren and ?play&zone=bellwake&valeSpot=court&new=duskGuardian,dangerMarks (add &lvl=18).

// ---------- how strong he is: THE THREE NUMBERS ----------
export const ORREN_LEVEL = 30;                       // he stands at the hero's level, but never under this: he does not shrink
export const ORREN_HEALTH = 15500, ORREN_BLOW = 24;   // at boss level 1 (js/data/bossRules.js makes them grow)
// no single blow ever takes more than this share of a hero's full health, however low his level: brutal, but never cheap
export const ORREN_MERCY = .62;

// ---------- where (metres in Bellwake Vale, x east, z south; the court of Larkglass is js/data/larkglass.js) ----------
export const ORREN_PLACE = {
  center: [49, -94],
  spot: [49, -98.3],                 // here he stands, a clock that stopped, in front of the gate
  room: { x: 11.3, north: -5.6, south: 8.7 },   // from the center: nobody leaves this while he fights
  dial: 8.2,                         // the painted clock on the floor
  back: [49, -86.6],                 // here you stand again after a death
  near: 7.4,                         // this close to him he wakes
  chest: [49, -91.5],
  gate: [49, -100.95], gateSize: 1,  // the sealed gate at the foot of the great tower
  view: 1.5, north: 1.2,             // the camera in this fight: how much further back, how far it looks north
};

// VALELIFE: on Halfstorm he stands in the court of that castle. The same places, moved as a whole: center = COURT.at in js/data/land/newvale/shape.js
if (typeof location !== 'undefined' && new URLSearchParams(location.search).get('zone') === 'newBellwake') { const dx = 0 - ORREN_PLACE.center[0], dz = -126 - ORREN_PLACE.center[1]; for (const k of ['center', 'spot', 'back', 'chest', 'gate']) ORREN_PLACE[k] = [ORREN_PLACE[k][0] + dx, ORREN_PLACE[k][1] + dz]; ORREN_PLACE.open = true; ORREN_PLACE.room = { x: 15, north: -5.6, south: 15 }; }

// ---------- the last stretch of road to him: no spot to find, nothing to click ----------
export const ORREN_ROAD = {
  side: [9, 15],                     // metres left or right of him: the view is whole up to the first, gone at the second
  opens: [31.5, 23.5], closes: [19, 13.6],   // metres to him: where the camera begins to step back and where it is done; the same for coming home, before he wakes
  view: 2.35, north: 9.6, ease: 2.6, // how far back (1 = the normal view), how far it looks north, how softly it gets there. Never while somebody fights you
  tick: { from: 36, near: 5, every: 1.9, soft: .20, loud: 2.2, heavy: 13 },   // a slow tick from far away. heavy = closer than this every other one is a deep tock
};

// ---------- body ----------
export const ORREN_MODEL = { url: 'assets/models/blender/bosses/orren_dusk.glb', height: 7.2, alias: { walking: 'walk', running: 'walk', run: 'idle' }, dress: 'orren', edge: .22 };
// moves[name] = [clip, second its blow lands, options]: see js/data/newLooks.js
export const ORREN_BODY = { model: 'bossOrrenDusk', rig: 'sculpt', ownMoves: true, tint: undefined, sculpt: { roar: 1.2, stride: 2.7, melee: { reach: 3.6 }, moves: {
  roar: ['roar', 1.1], melee: ['attack', .533], chop: ['hour_chop', .633], Q: ['long_hand', 1.3], W: ['caged_chorus', 1.667], E: ['minute_hands', 1.4], late: ['broken_hour', 1.167],
  R: ['midnight', 2.4], tollL: ['toll_l', .4], tollR: ['toll_r', .4], rest: ['winding', 0, { rate: 1.1 }], wake: ['wake', 0, { rate: 1 }], asleep: ['asleep', 0, { rate: 1 }], undone: ['undone', 0, { rate: 1 }] } } };

// ---------- the fight. Damage at boss level 1; seconds and metres. Lists = [phase 1, phase 2, phase 3] ----------
// For a Warrior of level 30: a plain blow about a tenth of his health, a normal move a fifth, the crosses and midnight a quarter.
export const ORREN_KIT = {
  name: 'Orren, Keeper of Dusk',
  colors: { danger: [.62, .13, .06], edge: [1.5, .78, .26], safe: [1.35, 1.05, .4] },
  phases: { at: [.66, .33], banners: ['', 'The same evening, again', 'Midnight'] },
  speed: [1, 1.12, 1.25], cooldownScale: [1, .9, .8], pause: [.62, .5, .42], rest: [1.7, 1.55, 1.45],
  firstUse: { Q: 1.6, W: 5.5, E: 99 },
  melee: { reach: 3.9, damage: 43, cooldown: 1.05, windup: .74, again: .56, late: 1.02, arcDeg: 128, range: 5.3, step: 2.1, look: 'duskTelegraph' },
  // what follows a move, one row per phase, one of the lists by chance. 'chop' = the hour hand: later than you think
  strings: [
    { melee: [['melee'], ['chop'], ['melee', 'chop']], Q: [[], ['chop']], W: [['melee'], []] },
    { melee: [['melee', 'chop'], ['chop', 'Q'], ['melee', 'melee', 'chop']], Q: [['melee', 'melee'], ['E']], W: [['Q'], ['melee', 'chop']], E: [['melee'], ['chop']] },
    { melee: [['melee', 'melee', 'chop'], ['chop', 'Q'], ['melee', 'E']], Q: [['E'], ['melee', 'melee', 'chop']], W: [['Q', 'chop'], ['E']], E: [['Q'], ['melee', 'chop']] },
  ],
  // Q: the minute hand stabs down a lane, then runs on clockwise (as seen from above) for a quarter of an hour. Go against the clock
  Q: { name: 'The Long Hand', cooldown: 6.5, range: 10, windup: 1.3, again: 1.12, lengthM: 10.5, widthM: 2.3, damage: 86, sweep: { wait: .16, seconds: .56, spanDeg: 90, radiusM: 9.2, damage: 78 } },
  // W: the cage opens. Rings of stolen song run outward, each with one rest in it. Stand in the rest, or roll through the birds. slackM: the rest is this much wider than it looks, close to him it would be too narrow
  W: { name: 'Forty Stolen Songs', cooldown: 13.5, range: 14, windup: 1.67, again: 1.5, waves: [2, 3, 3], every: [1.25, 1.12, 1.0], speed: [5.6, 6.1, 6.8], thickM: 1.05, gapDeg: [62, 56, 50], slackM: .42, drift: 54, from: 1.6, to: 13.5, damage: 54 },
  // E, from phase 2: four hands on the floor, then half an hour later between them. `beats` = how often
  E: { name: 'Half Past', cooldown: 10.5, range: 11, windup: 1.4, again: 1.2, every: .98, beats: [2, 2, 3], armM: 1.28, lengthM: 11, damage: 94, dashM: 4, fromPhase: 2 },
  // R, at the start of phase 3 and again after a while: twelve strikes. Every stroke hits the whole court but the hours where a lark sings
  R: { name: 'Midnight', castAtPhase: [3], cooldown: 34, windup: 2.4, beat: 1.12, lastBeats: .98, hours: [3, 2, 2, 2, -2, -2, -3, 2], safeDeg: 74, coreM: 1.75, larkM: 5.4, damage: 76, look: { mood: 'arenaTint' }, dusk: { color: [.10, .02, .16], strength: .30 } },
  // THE SAME EVENING, AGAIN (from phase 2): he leaves an evening behind where he cast. It does the same thing once more, from the same place
  echo: { from: 2, after: [0, 2.35, 1.9], of: ['Q', 'W', 'E'], share: [0, .55, .8], damage: .72, most: 1 },
  // two ways to stop his clock: lead him into the quarter his own evening is about to sweep, or come through midnight untouched
  trick: { seconds: 3.6, rest: 16, dizzy: 'bossDizzy' }, dawn: { seconds: 5.2 },
  freeHits: { damageTaken: 1.5, look: 'freeHitShine' },
  extraMoves: [{ key: 'melee', name: 'Sweep' }, { key: 'chop', name: 'Hour hand' }, { key: 'echo', name: 'Q and its echo' }, { key: 'dawn', name: 'Clock stops' }],
};

// ---------- what he gives ----------
// The first time: the aura and one orange weapon for sure. Every time: the boss chest like every other boss.
export const ORREN_LOOT = { aura: 'dawnChorus', orangeFirst: true };

// ---------- words a player reads ----------
export const ORREN_WORDS = {
  asleep: 'A clock, taller than the gate behind it. It ticks, very slowly. The hands don’t move.',
  sleeps: 'He stopped where he stood, and went back to sleep. He is still ticking.',
  wake: { id: 'orren:wake', text: 'Wake him' }, picked: 'Click him again to strike him', guards: 'His guards first',
  echo: 'He left an evening behind. It will do that again',
  trick: 'Struck by his own evening!',
  dawn: 'Not one stroke hit you. His clock stops!',
  won: 'Forty stolen voices fly home to Vessa.',
  sealed: 'The gate does not move. Behind it, somebody puts out the lights. One by one.',
  later: 'The gate is still shut. No light behind it. But it is warm to the touch.',
  again: { id: 'orren:again', text: 'Wind his key again' },
};

// ---------- colors ----------
export const ORREN_LOOK = {
  // his paint, darker than it was: night = what the shade turns to, rim = the light on his edges, heat = the light in his cage per phase
  skin: { night: [.085, .045, .19], rim: [[.42, .13, .10], [.55, .10, .10], [.70, .06, .06]], heat: [[.95, .33, .035], [.98, .19, .03], [1.0, .075, .03]], eyes: [1.0, .06, .012], open: [1.0, .62, .14], tilt: 17 /* degrees his face is turned up in the fight, so you see it under the hat */, dim: [.42, .34, .37] },   // brighter than 1 turns pale in the picture
  ghost: { body: [.30, .12, .62], rim: [.85, .55, 1.35] },
  dusk: { ember: [1.25, .40, .13], gold: [1.2, .86, .34], rose: [.78, .12, .28], violet: [.40, .16, .82], ink: [.06, .015, .13], light: [1.35, 1.12, .72], teal: [.10, .78, .74] },
};
