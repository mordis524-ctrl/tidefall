// THE WINDY FLOWER HILLS' OWN CREATURES, as data (docs/BLOOMLAND.md). Brains: js/land/foes/bloomBrains.js. Bodies: js/land/foes/bloomBodies.js.
// The words are those of js/data/land/redmoonFoes.js: like = whose health, damage, speed, experience, gold and soul it has, tough and bite = times that
// health and that damage (heroes of level 10 to 18; measured with tools/land/foes.mjs and bloom-foes.js next to it), eliteHp = the share an elite gets on top.
import { foesOf } from './redmoonFoes.js';
const own = { puppet: true, rig: 'puppet', ownMoves: true, steady: true };
export const BLOOM_FOES = {
  blowball: { ...own, name: 'Blowball', like: 'sailor', tough: 9, bite: 1.4, eliteHp: 0.65, tall: 1.9, size: 1 },
  twolip: { ...own, name: 'Two-Lips', like: 'skeleton', tough: 9.5, bite: 1.6, eliteHp: 0.65, tall: 2.1, size: 1.05 },
  looseKite: { ...own, name: 'Loose Kite', like: 'archer', tough: 10.5, bite: 1.4, eliteHp: 0.65, tall: 2.9, size: 1.05 },
  haymaker: { ...own, name: 'Haymaker', like: 'frostTitan', tough: 4.4, bite: 1.6, eliteHp: 0.55, tall: 2.9, size: 1.7, kbMul: .15 },
};
export const bloomFoes = list => foesOf(BLOOM_FOES, list);

// What they do. Meters and seconds. wind = how long the warning shows. hurt = share of the creature's damage. Everything on the ground grows with an elite's size.
export const BLOOM_MOVES = {
  blowball: { bump: { wind: .32, reach: 1.4, rest: 1.25 }, breath: { wind: 1, from: 3, r: 3.4, blow: .5, hurt: 1.3, every: [2.5, 5.5] }, bald: { seconds: 4, mul: 1.6, run: 1.35 }, grow: .55 },
  twolip: { snap: { wind: .65, from: 3.6, len: 4.4, wide: 1.25, fly: .24, hurt: 1, rest: 1.1 }, stuck: { seconds: 2.4, mul: 1.5 }, back: .4 },
  looseKite: { circle: 4.6, dive: { wind: .85, len: 9, wide: 1.5, speed: 15, hurt: 1.15, every: 2.1, near: 1.05 }, rise: .55, tangled: { seconds: 3, mul: 1.5 } },
  haymaker: { one: { wind: .6, out: 1.75, r: 1.35, hurt: .75, from: 2.7 }, two: { wind: .5, hurt: .75 }, hay: { wind: 1.15, r: 4.1, half: 1.2, hurt: 2, push: 3.2, swing: .5 }, spent: { seconds: 1.8, mul: 1.7 }, rest: 1.5,
    fire: { seconds: 6, tick: .5, share: .02, hurt: 1.4, faster: 1.25 } },
};
