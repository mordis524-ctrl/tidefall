// DAY ONE, the two crabs (switch `threeDays`): numbers and bodies. The first one teaches the fight, the small one steals the fish. Both wear the beach crab of Halfstorm (js/data/land/newvale/foes.js). Brains: js/evershore/dayOne/crabs.js
import { foesOf } from '../land/redmoonFoes.js';
const own = { puppet: true, rig: 'puppet', ownMoves: true, steady: true, like: 'sailor', name: 'Pincher', noRare: true, soft: true };
export const DAY_FOES = {
  clawCrab: { ...own, tough: 1, bite: 1, tall: 1.35, size: 1.5, kbMul: .15, spd: [2.1, 2.1], xp: 20 },
  fishThief: { ...own, tough: 1, bite: 1, tall: .58, size: .75, kbMul: .5, spd: [3.2, 3.2], xp: 14 },
};
export const dayFoes = list => foesOf(DAY_FOES, list);
// hp, dmg = what they have on the island, whatever his level. lift = seconds the claw goes up, stuck = seconds it stays in the sand, armor = share of a blow that gets through while it isn't stuck
export const CLAW = { clawCrab: { hp: 240, dmg: 14, near: 2.5, r: 1.75, ahead: 1.55, lift: 1.05, slam: .16, stuck: 2.5, rest: 1.0, armor: .45 }, fishThief: { hp: 70, dmg: 6, near: 1.6, r: 1.05, ahead: .95, lift: .8, slam: .14, stuck: 1.7, rest: .9, armor: 1 } };
// the thief: how fast it runs when he is far, near, and after so many seconds, when it gets tired. gives = this close for so long and it turns around
export const FLEE = { far: [13, 3.6], run: 5.7, near: [3.2, 6.3], tired: 7.5, slow: 4.7, gives: [1.9, .35] };
const F = 'assets/models/blender/newvale/foes/pincher.glb', walk = { idle: ['idle'], walk: ['walking'], run: ['running'], graze: ['idle'], hit: ['hit'], death: ['death'] }, moves = { ...walk, flee: ['running', 1.5], lift: ['idle'], slam: ['idle'], stuck: ['idle'] };
export const DAY_BODIES = {
  clawCrab: { file: F, tall: 1.35, bob: .05, roll: .08, stride: 1.35, paint: { rim: '#ffb088', edge: .30 }, moves, death: 'flip' },
  fishThief: { file: F, tall: .58, bob: .06, roll: .14, stride: 1.5, paint: { rim: '#ffb088', edge: .30 }, moves, death: 'flip' },
};
