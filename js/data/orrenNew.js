// THE NEW ORREN (switch `newOrren`, off; the owner's Meshy body, Dec 27, 2026): a dark royal guard without legs, with a real cage in his chest and a stolen morning inside.
// Everything a person may want to change: his body, the sky, the sun, the birds, his fight, his colors. No clock anywhere: Clockmane is the clock.
// His place, level, health, story and loot stay where they were: js/data/duskGuardian.js. The old Orren stays as he is, js/data/orrenNow.js picks one of the two.
// Body and clips: tools/atelier/orren_new/. The inside of the cage and his light: js/fx/orrenCage.js. The fight: js/boss/orrenNew.js, what it draws: js/boss/orrenNewProps.js. Scenes: js/boss/acts/orrenNew.js. Notes: docs/NEWORREN.md.
import { ORREN_KIT, ORREN_WORDS, ORREN_LOOK } from './duskGuardian.js';
const B = 'assets/models/blender/bosses/';

// ---------- body ----------
export const ORREN_NEW_MODEL = { url: B + 'orren_new.glb', height: 6.7, dress: 'orrenNew', edge: .10, inkBack: .16, sway: true, alias: { walking: 'walk', running: 'walk', run: 'idle' }, props: [
  { name: 'long', url: B + 'orren_new_long.glb', bone: 'weaponR', length: 4.099, grip: -.3662, dir: [.0384, .0512, .998], face: [-.3008, -.9518, .0604] },
  { name: 'broad', url: B + 'orren_new_broad.glb', bone: 'weaponL', length: 3.699, grip: -.3517, dir: [-.0384, .0512, .998], face: [.3008, -.9518, .0604] }] };
// moves[name] = [clip, second its blow lands, options]: see js/data/newLooks.js. The game writes clip names in small letters. The seconds are HIT in tools/atelier/orren_new/moves.py
export const ORREN_NEW_BODY = { model: 'bossOrrenDusk', rig: 'sculpt', ownMoves: true, tint: undefined, sculpt: { roar: 1.2, stride: 2.7, melee: { reach: 3.6 }, moves: {
  roar: ['roar', 1.1], melee: ['sweepl', .533], meleeR: ['sweepr', .533], chop: ['chop', .633], QL: ['lastlightl', 1.3], QR: ['lastlightr', 1.3], Q: ['lastlightl', 1.3], W: ['songs', 1.667], E: ['noway', 1.4], late: ['noway2', .75], turn: ['turned', 1.0],
  R: ['morning', 2.4], night: ['night', 0, { walks: true, rate: 1 }], tollL: ['calll', .4], tollR: ['callr', .4], rest: ['sag', 0, { rate: 1.05 }], wake: ['wake', 0, { rate: 1 }], asleep: ['asleep', 0, { rate: 1 }], undone: ['undone', 0, { rate: 1 }] } } };

// robes and belt: js/looks/drape.js
export const ORREN_DRAPE = {
  step: 1 / 90, most: 5, passes: 3, gravity: 7.5, floor: .03, follow: .42,
  sets: [
    { name: 'robe', strips: 14, rows: 5, on: 'pelvis', pull: [34, 10, 4, 1.5, .6], drag: 1.7, spread: .14, fan: 0, air: .95, open: true },
    { name: 'belt', locks: ['belt'], length: .85, on: 'pelvis', pull: [22], drag: 5, air: .15 },
  ],
  body: [['pelvis', 'spine', .50, .50, 'robe'], ['spine', 'neck', .86, .80, 'robe'] /* never up into the cage, not even when he lies there */, ['spine', 'neck', .66, .62, 'belt']],
};

// ---------- the inside of his chest ----------
export const ORREN_CAGE = {
  // sky, seen through the bars: it has a depth of its own, however you look into it. Three lists = his three phases. Brighter than 1 turns pale
  sky: { top: [[.022, .115, .50], [.030, .070, .38], [.050, .018, .20]], mid: [[.12, .33, .80], [.24, .16, .52], [.34, .045, .17]], low: [[.80, .30, .24], [.86, .20, .13], [.80, .085, .035]], line: [[.82, .37, .085], [.88, .30, .055], [.92, .19, .03]], cloud: [[.84, .56, .38], [.86, .42, .25], [.86, .25, .10]], shade: [[.26, .16, .40], [.24, .085, .27], [.17, .022, .085]], night: [.008, .016, .072], star: [.75, .82, 1.0] },
  sun: { size: .150, halo: .80, veil: 1.9, core: [1.35, 1.12, .66], warm: [1.05, .55, .13], heat: [[1.0, .55, .20], [1.0, .42, .12], [1.0, .27, .06]] },   // size and halo in meters. heat = the light it throws on his armor
  // four small birds: [back, breast, wing]
  birds: [[[.035, .16, .62], [.85, .26, .07], [.015, .06, .34]], [[.85, .46, .03], [.95, .72, .20], [.05, .03, .04]], [[.62, .06, .035], [.92, .52, .30], [.16, .02, .03]], [[.72, .70, .76], [.95, .86, .74], [.34, .36, .52]]],
  birdSize: 1.36, panic: [.10, .50, 1], mist: 12,
  // how far the bars are bent, per phase (0 = straight), and how much of the light gets out
  bent: [0, .52, 1], out: [.78, 1, 1.22],
  floor: { size: 26, light: [1.0, .52, .17], strong: .62 },          // stripes of light and shadow on the ground around him
  armor: { near: 1.55, moon: [.10, .15, .36], dim: 1.0 },              // how much the sun lights his armor, and the cold edge the storm gives him
  blades: { rest: .10, dark: [.16, .07, .03] },
};
export const ORREN_PAINT = { shade: [[0, .40], [.40, .56], [.62, .92], [1, 1]], gain: 1.18, glow: .20, rim: .10, edge: [.36, .04, .5], edgeColor: [.36, .38, .62], knee: .66, color: 1.08 };          // like NEAR_FOES.giants in js/data/nearFoes.js

// ---------- the fight. The same damage, timing and healthy pauses as before. Seconds and meters. Lists = [phase 1, phase 2, phase 3] ----------
const K = ORREN_KIT;
export const ORREN_NEW_KIT = {
  ...K,
  phases: { ...K.phases, banners: ['', 'The same evening, again', ''] },
  strings: [
    K.strings[0],
    { melee: [['melee', 'chop'], ['chop', 'Q'], ['melee', 'turn']], turn: [[], ['chop']], Q: [['melee', 'melee'], ['E']], W: [['Q'], ['melee', 'chop']], E: [['melee'], ['turn']] },
    { melee: [['melee', 'melee', 'chop'], ['chop', 'turn'], ['melee', 'E']], turn: [['chop'], ['Q']], Q: [['E'], ['melee', 'melee', 'turn']], W: [['Q', 'chop'], ['E']], E: [['Q'], ['melee', 'turn']] },
  ],
  // LAST LIGHT: he fills his blade with the stolen sun, stabs down a lane, then drags the light to one side. The hand he stabs with tells you: long sword = to his left, broad sword = to his right
  Q: { ...K.Q, name: 'Last Light' },
  // NO WAY PAST: the shadow of his cage falls over the court. Where the bars are, bars come up. Then where the gaps were. every = width of one bar and one gap together
  E: { ...K.E, name: 'No Way Past', every: 1.0, period: 4.3, bar: .5, slack: .12, lengthM: 13 },
  // TURNED AWAY, from phase 2: too close for too long. Once around with both blades, and you are thrown out
  turn: { name: 'Turned Away', windup: 1.0, again: .92, radiusM: 5.6, damage: 74, throwM: 5.5, cooldown: 9, near: 3.6, fromPhase: 2 },
  // STOLEN MORNING, at the start of phase 3 and again after a while: he shuts the sun away and it is night. Only where a bird sings is there light. poolM = how big the light is, hop = how far to the next one
  R: { ...K.R, name: 'Stolen Morning', poolM: 2.75, hop: [4.4, 5.6], hopLast: [3.8, 4.8], strikes: 8, edge: 3.2 },
  extraMoves: [{ key: 'melee', name: 'Sweep' }, { key: 'chop', name: 'Broad sword' }, { key: 'turn', name: 'Turned Away' }, { key: 'echo', name: 'Q and its echo' }, { key: 'dawn', name: 'Cage opens' }],
};

// ---------- words a player reads ----------
// The owner reads every line before it is in the game (docs/WRITING.md). SAID = true once he said yes, until then the ones that spoke of a clock are simply not there
export const SAID = true;          // his yes: Dec 29, 10:58 pm
export const ORREN_NEW_WORDS = { ...ORREN_WORDS, ...(SAID ? {
  asleep: 'He’s guarding the gate, and he isn’t moving. There are birds asleep in his chest.', sleeps: 'He went back to sleep in front of the gate, but the birds in his chest are still awake.',
  dawn: 'You dodged all of it! His cage is open, so hit him now!', again: { id: 'orren:again', text: 'Fight him again' },
} : { asleep: '', sleeps: '', dawn: '', again: { id: 'orren:again', text: ORREN_WORDS.wake.text } }) };
if (SAID) ORREN_NEW_KIT.phases.banners[2] = 'Stolen Morning';

// ---------- colors of what the fight draws (js/fx/orrenPaint.js uses `dusk` of the old one) ----------
export const ORREN_NEW_LOOK = { ...ORREN_LOOK, safe: [[.43, .90, .86], [.95, 1.05, 1.0]] /* sea green with a white edge: here you are safe, in every land */ };
