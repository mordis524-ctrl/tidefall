// WEAPON GLOW: you can see how strong a weapon is. The glow sits only on the blade or head, in the color of its rarity
// (RAR in js/data/items.js), and grows with it: common = plain, up to flying sparks and a long trail.
// Drawn by js/fx/weaponFx.js, put on by js/stones/weaponLooks.js. A stoneword's own look (js/data/stonewords.js) always wins.
// Switch: `weaponGlow` in js/data/newLooks.js. Colors are light values, kept under about 1.5 so they don't turn white.
//   base = how much the blade itself takes the color    trail life = how long the swing's ribbon stays, in seconds
import { NEW } from './newLooks.js';

const sparks = (rate, c0, c1, size) => [{ shape: 'star', rate, life: [.5, 1], size, spread: .16, up: .5, gravity: -.15, drag: 1.2, wander: .5, twinkle: true, c0, c1, power: 1.15 }];
const rare = { name: 'Rare', mode: 'crown', color: [1.05, .68, .08], rim: [1.35, 1.12, .42], base: .16, tint: .2, thick: .011, motes: sparks(3, [1.4, 1.15, .45], [1, .5, .05], [.07, .12]),
  trail: { color: [.95, .62, .1], edge: [1.3, 1.08, .45], life: .15, power: .6 }, halo: { size: .3, occ: .3 } };
export const WEAPON_GLOW = {
  common: null,
  magic: { name: 'Uncommon', mode: 'crown', color: [.14, .42, 1.15], rim: [.45, .8, 1.35], base: .1, tint: .14, thick: .009, trail: { color: [.14, .4, 1.05], edge: [.45, .8, 1.3], life: .11, power: .45 }, halo: { size: .22, occ: .2, color: [.08, .24, .66] } },
  rare, epic: rare,
  legendary: { name: 'Legendary', mode: 'fire', color: [1.15, .3, .02], rim: [1.45, .8, .18], base: .18, tint: .28, thick: .014, motes: sparks(9, [1.5, .95, .25], [1.2, .28, .02], [.09, .16]),
    trail: { color: [1.15, .36, .03], edge: [1.5, .95, .3], life: .2, power: .85 }, halo: { size: .42 } },
  named: { name: 'Epic', mode: 'crown', color: [.62, .18, 1.25], rim: [1.1, .72, 1.5], base: .28, tint: .4, thick: .016, boostMul: 1.3,
    motes: [...sparks(12, [1.25, .85, 1.5], [.5, .12, 1.2], [.1, .18]), { shape: 'dot', rate: 5, life: [.6, 1.1], size: [.16, .26], grow: .6, spread: .12, up: .25, drag: 1, c0: [.4, .16, .75], c1: [.12, .03, .3], fade: 1.6 }],
    trail: { color: [.6, .2, 1.25], edge: [1.2, .8, 1.5], life: .24, power: 1 }, halo: { size: .5 } },
};
export const glowOf = weapon => NEW.weaponGlow && WEAPON_GLOW[weapon?.rar] || null;
