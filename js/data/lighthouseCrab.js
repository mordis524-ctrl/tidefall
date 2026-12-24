// THE LIGHTHOUSE CRAB: an old broken lighthouse on a beach, until he stands up. His model, his moves, his numbers, his room and his
// colors, all in one place. The fight: js/boss/lighthouseCrab.js. His light: js/boss/crabLight.js. The pearl shells: js/boss/crabProps.js.
// Looks: js/fx/crabFx.js (settings in js/data/animations.js), js/fx/crabSkin.js. Scenes: js/boss/acts/lighthouseCrab.js.
// He is met only by ?bossTest=lighthouseCrab for now. What lights his lamp in the world is the owner's choice: js/boss/crabLamp.js.
export const CRAB_LEVEL = 30;   // he is never below this level

// ---------- model (body: tools/blender-kit, never changed; clips: tools/blender-kit/boss_moves.py) ----------
export const CRAB_MODEL = { url: 'assets/models/blender/lighthouse_crab.glb', height: 6, alias: { walking: 'walk', running: 'walk', run: 'idle' }, dress: 'crab', edge: .5, inkBack: .10 };
export const CRAB_UNIT = 6 / 4.15;   // metres for one unit of boss_moves.py
// moves[name] = [clip, second its blow lands, options]: see js/data/newLooks.js. hold = the part of the clip in which he stands there with the blow
// ready: when the kit warns longer than the clip was made for, only that part gets longer (the owner: the few huge attacks need a heavy wind-up). The seconds come from boss_moves.py: change both
export const CRAB_BODY = { model: 'bossLighthouseCrab', rig: 'sculpt', ownMoves: true, sculpt: { roar: 1.6, stride: 2.2, melee: { reach: 3.6 }, moves: {
  roar: ['rage', .72, { rate: 1 }], melee: ['strike1', .6], melee2: ['strike2', .5], melee3: ['slam', .733], Q: ['grab', 1.05, { rate: 1, hold: [.5, .9] }], squeeze: ['squeeze', 1.05, { rate: 1 }], W: ['beam', 1.2, { rate: 1, hold: [.55, 1.0] }],
  E: ['roll', 1.15, { rate: 1, hold: [.60, .84] }], again: ['reroll', .8, { rate: 1, hold: [.2, .6] }], getUp: ['unroll', 1.7, { rate: 1 }], R: ['spokes', .95, { rate: 1 }], blind: ['blind', 1.0, { rate: 1 }], rage: ['rage', 1.5, { rate: 1 }],
  rise: ['rise', 4.3, { rate: 1 }], riseLate: ['rise', 0, { rate: 1, from: 3.2 }], fall: ['fall', 7, { rate: 1 }] } } };

// ---------- his room ----------
// at = where he stands, half = how far the fight reaches from there, shells = the pearl shells. A zone may bring its own as ZONE.crabRoom:
// any flat, open ground of about 33 x 33 m will do. Keep 6 m between a shell and `at`, 4 m between a shell and anything solid.
export const CRAB_ROOM = { at: [0, 0], half: 16.5, shells: [[-8.2, -6.4], [8.4, -5.6], [-8.8, 6.2], [8.6, 7.0]] };

// ---------- the fight. Damage at boss level 1; seconds and metres. Lists = [phase 1, phase 2, phase 3] ----------
export const CRAB_KIT = {
  name: 'The Lighthouse Crab',
  colors: { danger: [.62, .26, .04], edge: [1.5, 1.05, .4], safe: [.55, 1.15, 1.2] },
  phases: { at: [.66, .33], banners: ['', 'The tower cracks', 'The lamp runs wild'] },
  speed: [1, 1.1, 1.22], cooldownScale: [1, .88, .76], pause: [.65, .52, .4], rest: [1.5, 1.35, 1.2],
  firstUse: { Q: 3, W: 6, E: 9.5 },
  arena: { x: 0, z: 0, half: 16.5 },
  // the plain chain of three: the big claw across, back again, and down. windup / again: seconds of warning
  melee: { reach: 3.7, damage: 44, cooldown: 1.2, windup: .7, again: .58, arcDeg: 150, range: 4.9, step: 1.8, look: 'crabTelegraph', sweep: 'crabSweep',
    third: { windup: .78, damage: 80, radiusM: 2.4, ahead: 3.9, near: 3.2, aside: .9, turn: .2, look: { warn: 'crabTelegraph', land: 'crabCrash', splash: 'crabPlume' } } },
  strings: [
    { melee: [['melee', 'melee3'], ['melee'], ['melee', 'melee3']], Q: [[], ['melee']], E: [[]] },
    { melee: [['melee', 'melee3'], ['melee', 'Q']], Q: [['melee', 'melee3'], ['melee']], E: [[]], W: [['melee']] },
    { melee: [['melee', 'melee3', 'Q'], ['melee', 'Q']], Q: [['Q'], ['melee', 'melee3']], E: [[]], W: [['Q'], ['melee', 'melee3']] },
  ],
  // Q: the claw goes up, open, and snaps shut where you stood. Caught: he lifts you, squeezes and throws. Missed: it is stuck in the sand
  Q: { name: 'Claw Grab', cooldown: 6.2, range: 9, windup: 1.45, clawM: 4.6, turn: .065, radiusM: 1.85, damage: 40, stuckSeconds: 1.45, hold: 1.05, squeeze: 82, throwM: 5, look: { warn: 'crabTelegraph', land: 'crabCrash', splash: 'crabPlume' } },
  // His light burns a share of your full health (`burn`), whatever class you are: armor doesn't keep light out. Everything else is damage as usual.
  // W: the lamp looks for you. The beam starts beside you, turns after you and overshoots. Run on, roll through it, or let something take the light
  W: { name: 'The Lamp', cooldown: 12.5, windup: 1.5, seconds: [3.6, 4.2, 4.8], beams: [1, 2, 2], turn: [.77, .87, .98], accel: 1.7, start: 1.15, lengthM: 18, near: .26, widen: .090, burn: .44, grace: .8, look: { hit: 'crabScorch', mood: 'arenaTint' } },
  // E: everything goes into the shell, he tips over and rolls like a barrel. Later he comes back, once and twice. speed / metres belong to boss_moves.py (ROLL)
  E: { name: 'Barrel Roll', cooldown: 10.5, windup: 1.7, again: .95, rolls: [1, 2, 3], speed: 12.5, beyond: 3.2, minM: 8, maxM: 15, halfM: 2.65, deepM: 1.35, damage: 96, knockback: 3.5, dizzySeconds: 2.4, look: { warn: 'crabLane', dust: 'crabDust', land: 'crabPlume' } },
  // R: dark. Only the lamp is there: spokes of light turn, stop, and turn the other way. Walk with the gap
  R: { name: 'Lights Out', castAtPhase: [2, 3], cooldown: 40, dim: 1.25, rounds: [3, 3, 4], spokes: [4, 4, 5], warn: .95, turnFor: 1.75, gap: .75, speed: [.64, .64, .70], burn: .48, grace: 1.1, dark: .80, tiredSeconds: 3.2 },
  // the pearl shells: solid, they throw a shadow no light gets through, and light that stays on one gathers in it
  shells: { radiusM: 1.25, heightM: 2.3, fullAfter: .85, leak: .6 },
  freeHits: { damageTaken: 1.5, look: 'freeHitShine' },
  // Signature trick: a full shell throws the light back, into his own eyes
  bounce: { seconds: 3.4, flight: .28, dizzy: 'bossDizzy', look: 'crabGlint' },
  extraMoves: [{ key: 'melee', name: 'Three blows' }, { key: 'caught', name: 'Caught you' }, { key: 'bounce', name: 'Light comes back' }],
};

// what the phases do to his body (js/boss/crabLight.js): radians the lamp house and the tower lean, how far the lids come down (angry), size of the light around him
// lids = how far they come down, brow = how much they slant toward the middle: angry and wide awake, never sleepy
export const CRAB_WOUND = { top: [0, .26, .38], tower: [0, .05, .10], lids: [0, .20, .30], brow: [0, .50, .70], shine: [0, 3.9, 4.4], embers: [0, 32, 60], dim: [0, .17, .34] };   // dim = how much darker the beach is, so that his light stands out
export const CRAB_LOOK = {
  // the lamp in the three phases: heart, light, far glow
  lamp: [{ heart: [1.18, .98, .60], light: [1.05, .62, .16], far: [.80, .34, .05] }, { heart: [1.45, 1.12, .62], light: [1.30, .60, .10], far: [.95, .24, .03] }, { heart: [1.35, .74, .34], light: [1.30, .26, .05], far: [1.05, .11, .03] }],
  beam: { core: [1.02, .80, .42], body: [.86, .47, .13], hot: [1.5, .22, .07], ink: [.10, .03, .05], dust: [1.1, .86, .5], pearl: [1.25, 1.18, 1.22], mint: [.42, 1.12, 1.02], rose: [1.25, .46, .72] },
  dark: [.010, .016, .055],
  // the four pearl shells: color over the pearl, how wide, how high, how far each leans
  shells: [{ tint: [1.35, .62, .74], wide: 1.0, high: 1.0, lean: -.10 }, { tint: [1.45, 1.0, .52], wide: 1.12, high: .90, lean: .13 }, { tint: [.62, 1.22, 1.0], wide: .94, high: 1.06, lean: .08 }, { tint: [1.05, .92, 1.25], wide: 1.05, high: .97, lean: -.15 }],
  sand: { light: '#ecd9cf', mid: '#bfa6b4', dark: '#77648f', wet: '#57527f', ink: '#2a2348' },
  // the floor of his night beach (js/kit/crabBeach.js): five steps from the violet hollow to the moonlit crest, then wet sand and what lies on it
  beach: { ramp: ['#5a4a92', '#8d78b4', '#bfa3c2', '#e3c6c8', '#f8e6d6'], cool: '#7f8fd6', rose: '#ecaeb0', tip: '#fff4e4', wet: '#4a5a9e', sea: '#235a9c', sheen: '#b9d2ff', foam: '#f7f2ff', weed: ['#256e63', '#6fc39a'], kelp: ['#6b3f86', '#b98ad0'] },
  pearl: { in1: '#fff2fb', in2: '#ff86c4', in3: '#58e8d6', in4: '#8a66ee', out: '#f0806e', outDark: '#a33f63', outLight: '#ffcf9f', ink: '#2a1838' },
};
