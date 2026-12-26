// WEAPON GLOW: you can see how strong a weapon is. A thin rim of light follows the shape of the blade, head or bow, in the color of
// its rarity (RAR in js/data/items.js). The weapon itself keeps its paint. Better weapons: a wider rim, sparks and a longer swing trail.
// Drawn by js/fx/weaponFx.js, put on by js/stones/weaponLooks.js. A stoneword's own look (js/data/stonewords.js) always wins.
// Switch: `weaponGlow` in js/data/newLooks.js. Colors are light values.
//   edge      the rim: color, soft = the wider, fainter one around it, width = share of half the screen height from the game
//             camera (.0056 is about 3 pixels at 1080p), near = the same up close in the Bag,
//             where the weapon's own ink line is wider
//   strength  how much light lies on the weapon itself    trail life = how long the swing's ribbon stays, in seconds
import { NEW } from './newLooks.js';

const sparks = (rate, c0, c1, size) => [{ shape: 'star', rate, life: [.5, 1], size, spread: .16, up: .5, gravity: -.15, drag: 1.2, wander: .5, twinkle: true, c0, c1, power: 1.1 }];
const NO_HALO = { count: 0 };   // no round glows: only the shape of the weapon shines
const make = (name, color, rim, o) => ({ name, mode: 'crown', color, rim, base: .1, tint: .06, thick: .006, strength: .35, halo: NO_HALO, ...o, trail: { color, edge: color.map((v, i) => v * .7 + rim[i] * .3), feather: true, ...o.trail } });
const rare = make('Rare', [1, .74, .03], [1.15, .95, .22], { strength: .4, edge: { color: [1.1, .82, .04], soft: [.95, .62, .02], width: .0058, near: .0125 }, motes: sparks(3, [1.3, 1.1, .3], [1, .65, .03], [.07, .12]), trail: { life: .16, power: .42 } });
export const WEAPON_GLOW = {
  common: null,
  magic: make('Uncommon', [.1, .4, 1.15], [.35, .72, 1.25], { strength: .3, edge: { color: [.16, .5, 1.25], soft: [.06, .28, .95], width: .005, near: .0115 }, trail: { life: .12, power: .34 } }),
  rare, epic: rare,
  legendary: make('Legendary', [1.15, .24, .01], [1.25, .5, .06], { strength: .42, edge: { color: [1.25, .27, .01], soft: [1.05, .15, .0], width: .0066, near: .016 }, motes: sparks(9, [1.4, .62, .08], [1.1, .2, .01], [.09, .15]), trail: { life: .21, power: .5 } }),
  named: make('Epic', [.5, .12, 1.2], [.85, .45, 1.35], { strength: .45, boostMul: 1.3, edge: { color: [.62, .16, 1.35], soft: [.38, .06, 1.05], width: .0074, near: .0165 }, motes: sparks(14, [1.1, .7, 1.45], [.45, .1, 1.15], [.1, .17]), trail: { life: .25, power: .58 } }),
};
export const glowOf = weapon => NEW.weaponGlow && !weapon?.bare /* a test weapon shows its bare steel */ && WEAPON_GLOW[weapon?.rar] || null;
