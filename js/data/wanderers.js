// CREATURES WHO NEVER ATTACK FIRST (switch `wanderers`). Any creature of any land can be one: put `peaceful: true` in its row (js/data/enemies.js or its
// land's own table) and it leaves everybody alone until a hero hits it. What the game does with that word: js/peace/peace.js.
// This file: the two of Bellwake Vale. Bodies js/land/foes/wanderBodies.js, what they do in a fight js/land/foes/wanderBrains.js, how they
// spend the day js/bellwake/herds.js. Every land gets its own creatures, nobody here moves anywhere else. Names are working names.
import { foesOf } from './land/redmoonFoes.js';
const own = { puppet: true, rig: 'puppet', ownMoves: true, steady: true, peaceful: true };
// like = whose health, damage, speed, experience and soul it has · tough and bite = times that health and damage (js/data/land/redmoonFoes.js)
export const WANDER_FOES = {
  meadowback: { ...own, name: 'Meadowback', like: 'frostTitan', tough: 3, bite: 1.2, eliteHp: .55, tall: 3.2, size: 2.1, kbMul: .06, spd: [2.5, 2.7] },
  tiptoe: { ...own, name: 'Tiptoe', like: 'sailor', tough: 2.8, bite: 1.05, eliteHp: .65, tall: 2.5, size: .85, spd: [3.6, 4] },
};
export const wanderFoes = list => foesOf(WANDER_FOES, list);

// ---------- for every peaceful creature ----------
export const PEACE = {
  select: { seconds: 10, far: 20, words: 'Click again to attack' },   // the first click: how long it stays picked, how far you may go
  leash: 24, calm: 2.5,            // farther than this from its home it gives up, and mends; seconds before it is really over it
  aimed: 1.6,                      // a Firebolt flies past it, unless you point right at it (meters)
};

// ---------- where they live in Bellwake: far from camps, doors and world bosses ----------
// again = seconds until new ones come after a herd was beaten
export const HERDS = {
  place: 42, remove: 58, again: 420,
  open: [5.2, 8],                  // no trees and bushes up to here: this many spots on a ring that wide are kept clear, like the one in the middle
  list: [
    { kind: 'meadowback', n: 2, at: [13, 49], r: 7 },         // on the way from the landing: the first ones a new hero sees
    { kind: 'tiptoe', n: 4, at: [22, 20], r: 8 },             // close to Threewinds
    { kind: 'tiptoe', n: 3, at: [-56, 92], r: 8 },
    { kind: 'meadowback', n: 1, at: [61, 92], r: 8 },
    { kind: 'tiptoe', n: 4, at: [-30, -20], r: 8 },
    { kind: 'meadowback', n: 2, at: [-23, -67], r: 7 },
    { kind: 'tiptoe', n: 5, at: [58, -58], r: 7 },
    { kind: 'meadowback', n: 1, at: [-90, -74], r: 8 },
  ],
};
// ---------- a day in their life (seconds, meters, meters a second) ----------
export const DAYS = {
  meadowback: { walk: .95, graze: [7, 15], stand: [2, 5], near: 5.5, looks: [2.2, 3.6], again: 9, gap: 4.2 },   // near = he lifts his head and looks at you
  tiptoe: { walk: 1.5, hurry: 3.3, gap: 1.75, sees: 13, freeze: [4.5, 7], shy: 3.2, peck: [2.6, 4.5], stroll: [9, 16] },   // sees = you stand still: they stand still, one foot in the air. You walk: they walk
};
// ---------- when somebody hit them. Meters and seconds; hurt = share of the creature's damage ----------
export const WANDER_MOVES = {
  meadowback: { butt: { wind: .5, reach: 2.9, hurt: .8, rest: 1.5 }, stomp: { wind: 1.05, out: 1.1, r: 3.7, hurt: 1.35, push: 2.6, lie: .55, every: [5, 8], from: 4 }, charge: { wind: 1.0, len: 11, wide: 2.4, speed: 12.5, hurt: 1.6, push: 3.4, from: 4.6, to: 13, every: [6, 9] }, puffed: { seconds: 2.2, mul: 1.5 } },
  // they still do everything in a line: one after another, and after the last one nobody knows whose turn it is
  tiptoe: { peck: { wind: .5, len: 3, wide: 1.1, hurt: 1, fly: .16, back: .42 }, ring: 3.1, gap: .34, dizzy: { seconds: 2, mul: 1.5 } },
};
// Where nothing may grow (js/bellwake/vale.js)
export const herdGround = () => HERDS.list.flatMap(({ at: [x, z] }) => [[x, z], ...Array.from({ length: HERDS.open[1] }, (_, i) => [x + Math.sin(i * 6.2832 / HERDS.open[1]) * HERDS.open[0], z + Math.cos(i * 6.2832 / HERDS.open[1]) * HERDS.open[0]])]);
