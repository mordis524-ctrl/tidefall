// THE REDMOON COAST'S OWN CREATURES, as data (docs/design/redmoon-creatures.md). Brains: js/land/foes/brains.js. Bodies: js/land/foes/bodies.js.
// `like` = the enemy whose place it takes: health, damage, speed, experience and gold are that enemy's numbers (js/data/enemies.js), and so is its soul for now.
// tough and bite = times that health and that damage: heroes of level 20 to 40 hit very hard, so with the plain numbers a whole camp fell in 1 second and
// nobody saw a trick (measured with tools/land/foes.mjs: a perfect opening of all abilities now takes about 2 to 15 seconds, only basic attacks 9 to 35). Experience and gold stay those of the enemy it replaces.
// eliteHp = an elite or a rare has only this share of the health it would get on top, or one of them would take a minute.
// puppet = it has a body of its own and a brain of its own. tall = height in meters (glow, shield). size = how much room it takes.
const own = { puppet: true, rig: 'puppet', ownMoves: true, steady: true };
export const REDMOON_FOES = {
  sourGrapes: { ...own, name: 'Grudge', like: 'sailor', tough: 6, bite: 1.2, eliteHp: 0.35, tall: 1.25, size: .95 },
  strawBoss: { ...own, name: 'The Straw Boss', like: 'archer', tough: 8, bite: 1.2, eliteHp: 0.3, tall: 2.3, size: 1, ranged: true, range: 8 },
  downspout: { ...own, name: 'Downspout', like: 'crab', tough: 2.6, bite: 1.5, eliteHp: 0.5, tall: 1.7, size: 1.5, kbMul: .2, frontArmor: .34 },
  strayGate: { ...own, name: 'The Stray Gate', like: 'skeleton', tough: 7.5, bite: 1.6, eliteHp: 0.3, tall: 2.4, size: 1.7, reach: 2.1 },
  stack: { ...own, name: 'Stack', like: 'frostTitan', tough: 4.6, bite: 1.5, eliteHp: 0.3, tall: 2.8, size: 1.7, kbMul: .15 },
  goodCoat: { ...own, name: 'The Good Coat', like: 'archer', tough: 5, bite: 1, eliteHp: 0.4, tall: 2.1, size: 1, spd: [2.6, 3.1] },
};
const NUMBERS = ['hp', 'hpW', 'spd', 'dmg', 'dmgW', 'reach', 'atkCd', 'xp', 'kbMul'];
/** Their entries for js/data/enemies.js, with the numbers of whoever they replace. */
export const redmoonFoes = list => foesOf(REDMOON_FOES, list);
/** BLOOM: the same for any land's table (js/data/land/bloomFoes.js uses it too). */
export const foesOf = (table, list) => Object.fromEntries(Object.entries(table).map(([id, d]) => [id, { ...Object.fromEntries(NUMBERS.filter(k => list[d.like][k] !== undefined).map(k => [k, list[d.like][k]])), soulOf: d.like, ...d }]).map(([id, d]) => { for (const k of ['hp', 'hpW']) d[k] *= d.tough; for (const k of ['dmg', 'dmgW']) d[k] *= d.bite; return [id, d]; }));

// What they do. Meters and seconds. wind = how long the warning shows. hurt = share of the creature's damage. Everything on the ground grows with an elite's size.
export const MOVES = {
  sourGrapes: { bump: { wind: .32, reach: 1.35, rest: 1.15 }, jump: { wind: .5, air: .36, r: 1.35, from: 2.2, to: 5.6, every: [4.5, 7.5], hurt: 1.25 }, juice: { r: 1.9, seconds: 5, slow: .4, sticks: 3, grapes: 5 } },
  strawBoss: { point: { wind: .8, len: 10, wide: 1.5, every: 2.2 }, birds: { out: .6, back: .8, hurt: 1, home: .6, mul: 1.5, hit: 1.1 }, down: 4 },
  downspout: { jet: { wind: 1, len: 7, wide: 1.2, push: 3, hurt: 1, long: .45, rest: 1.5, from: 6.4 }, shots: 3, cough: 1.5, drink: 1.8, water: 16, dryDrink: 5.5, giveUp: 11 },
  strayGate: { slam: { wind: .75, len: 2.3, wide: 2.1, hurt: 1.15, stop: .45, from: 2.1, rest: 1.15 }, door: 1.1, bolted: 4 },
  stack: { stones: 7, faster: .13, roll: { wind: 1, len: 9, wide: 1.2, speed: 11, hurt: .8, from: 3.6, rest: 2 }, fall: { wind: 1.2, r: 3, hurt: 1.3, lie: 1, pile: .9, rest: 1.6 }, loose: { after: 3.2, near: 2.7, hop: .9, most: 3, life: 14 } },
  goodCoat: { wear: { wind: .9, near: 1.7, look: 14 }, takes: .67, down: 5, push: 3.2, touch: 1.15 },
};
// How big the coat is on whoever wears it: [across, up, deep]
export const FITS = { sourGrapes: [.72, .52, .72], strawBoss: [1.12, .98, 1.1], downspout: [1.55, .74, 1.7], strayGate: [1.75, 1.08, 1.1], stack: [1.8, 1.2, 1.8], other: [1.15, 1, 1.15] };
