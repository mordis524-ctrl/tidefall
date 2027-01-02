// THE DROWNED CAPTAIN'S CREW, as data, for any land and any dungeon. Every night he sets a table for thirty and nobody eats, so they walk out of the sea and take food and people to fill the chairs.
// They are victims too: threatening, never funny, never pure evil. Brains: js/land/foes/raiderBrains.js. Bodies: js/land/foes/valeBodies.js. Models: tools/atelier/raiders/.
// Where they live today: only in the attack on Halfstorm's village (js/data/land/newvale/raid.js, switch `villageRaid`). To use them somewhere else: docs/RAIDERS.md.
// The words are those of js/data/land/newvale/foes.js.
import { foesOf } from './land/redmoonFoes.js'; import { NEW } from './newLooks.js';
const own = { puppet: true, rig: 'puppet', ownMoves: true, steady: true, raider: true, noRare: true };
export const RAIDER_FOES = {
  tableBoy: { ...own, name: 'Table Boy', like: 'skeleton', tough: 3.8, bite: 1.3, tall: 1.6, size: .95, spd: [3.7, 4.2], xp: 11 },
  cook: { ...own, name: 'Cook', like: 'crab', tough: 2.2, bite: 1.2, tall: 1.9, size: 1.35, kbMul: .3, frontArmor: .8, spd: [1.7, 2.0], xp: 20 },
  harpooner: { ...own, name: 'Harpooner', like: 'archer', tough: 4.2, bite: 1.45, tall: 2.15, size: 1.05, ranged: true, range: 12, spd: [2.1, 2.5], xp: 20 },
  hauler: { ...own, name: 'Hauler', like: 'crab', tough: 5.6, bite: 1.3, tall: 2.75, size: 1.75, kbMul: .08, spd: [1.5, 1.7], xp: 40 },
};
export const raiderFoes = list => foesOf(RAIDER_FOES, list);

// What they do. Meters and seconds. wind = how long one sees it coming. hurt = share of his damage. spent = how long he is open afterwards, and how much more a hit does then
export const RAIDER_MOVES = {
  tableBoy: { dart: { wind: .58, len: 4.6, wide: 1.15, fly: .17, hurt: 1, hold: .34, rest: 1.25 }, back: { seconds: .42, speed: 8 }, circle: 4.3, sway: [.9, 2.1] },
  cook: { chop: { wind: 1.05, r: 3.1, half: 1.85, hurt: .7, hold: .5, rest: 1.35, push: 1.4 }, stay: 2.3, slow: 1.7 },
  harpooner: { throw: { wind: 1.1, len: 13, wide: 1.05, speed: 26, hurt: 1.1, from: 4.5, rest: 1.0 }, pull: { seconds: 2.5, mul: 1.6 }, jab: { wind: .55, len: 2.9, wide: 1.1, hurt: .7, rest: 1.5 }, keep: 8.5 },
  hauler: { slam: { wind: 1.25, at: 1.7, r: 2.7, hurt: 1.2, push: 3.2, rest: 1.1 }, spent: { seconds: 1.5, mul: 1.45 }, reach: 3.4 },
  caught: { mul: 1.5 },          // under a net
};

// ---------- bodies ----------
const F = 'assets/models/blender/crew/', walk = { idle: ['idle'], walk: ['walking'], run: ['running'], graze: ['idle'], hit: ['hit'], death: ['death'], stand: ['idle', 1], caught: ['caught', 1] };
const paint = { lift: 1.22, rim: '#a8f0ff', edge: .55 };          // their eyes are only painted, nothing glows (the owner, Dec 28)
// FEET THAT DON'T SLIDE. steps = meters one round of a clip carries him; the clip then runs exactly as fast as he really moves (js/land/foes/valeBodies.js, `stepping`). fast = from this speed on he runs, m/s.
// Their walking clips were made the wrong way round (the foot on the ground goes forward), so they are played backward. No `stride` and no `bob` here: both lift the standing foot off the ground.
const steps = (walking, running, fast) => ({ walking, wade: walking, leave: walking, haul: walking, running, fast });
const third = NEW.newHauler && NEW.haulerBack;          // HAULERBACK: the Hauler's third rig. Mixamo's motions walk the right way round (`ahead`)
const two = NEW.newCrew, second = two ? { lift: 1.3, rim: '#a8f0ff', edge: .8 } : paint;          // NEWCREW: the second bodies of the Table Boy, the Cook and the Harpooner (tools/atelier/raiders/crew2.py)
export const RAIDER_BODIES = {
  tableBoy: { file: F + (two ? 'tableboy2.glb' : 'tableboy.glb'), have: true, tall: two ? 1.74 : 1.70, lean: two ? .08 : .16, steps: steps(1.0, 1.8, 1.6), paint: second, moves: { ...walk, wind: ['attack', 0, .5], dart: ['attack', .5, .62], hold: ['attack', .62, .74] } },
  cook: { file: F + (two ? 'cook2.glb' : 'cook.glb'), have: true, tall: two ? 1.93 : 1.96, steps: two ? steps(1.46, 2.5, 2.5) : steps(1.4, 2.4, 2.4), paint: second, moves: { ...walk, idle: ['guard'], wind: ['attack', 0, .5], chop: ['attack', .5, .78], done: ['attack', .78, 1] } },
  harpooner: { file: F + (two ? 'harpooner2.glb' : 'harpooner.glb'), have: true, tall: two ? 2.47 : 2.44, steps: two ? steps(1.6, 2.72, 2.8) : steps(1.65, 2.8, 2.8), paint: second, held: /^Harpoon$/, moves: { ...walk, wind: ['throw', 0, .5], throw: ['throw', .5, .8], pull: ['pull', 1], jabUp: ['attack', 0, .5], jab: ['attack', .5, 1] } },
  hauler: { file: F + (third ? 'hauler3.glb' : NEW.newHauler ? 'hauler2.glb' : 'hauler.glb'), have: true, tall: 3.15, steps: third ? { ...steps(1.95, 3.4, 3.2), walking: 2.304, carry: 3.433, ahead: ['walking', 'carry'] } : steps(1.95, 3.4, 3.2), paint: NEW.newHauler ? { ...paint, lift: 1.5 } : paint, moves: { ...walk, wind: ['attack', 0, .5], slam: ['attack', .5, .6], spent: ['attack', .6, .8], up: ['attack', .8, 1], grab: ['grab', 0, 1], lift: ['attack', .1, .3], ...(third ? { roar: ['roar', 0, .72], take: ['lift', 0, 1], letgo: ['letgo', 0, 1] } : {}) } },
};
