// BOSS BARS: how the boss's health looks. One entry = one skin; every skin has the same size, place, name and phase marks
// (js/hud/bossBar.js draws those), so a boss is only told apart by what is inside the glass.
// TO ADD ONE: 1. an entry in BOSS_BARS (id, name, colors, draw)  2. a line in BAR_OF: enemy type -> id
// (or `bar: '<id>'` in the boss's own def).
// Try one on any boss: ?bossTest=captain&bar=<id>
//
// draw(g, b) paints the whole bar, about 30 times a second, on a clean canvas. g = the 2D context, in design units. b holds:
//   b.T          the tube: T.at(share) = x of a health share, T.mid(x) / T.r(x) = middle line and half thickness there,
//                T.x0, T.x1 = the ends, T.half = half thickness, T.len = length (js/hud/water.js)
//   b.C          the colors: the entry's `colors`, with the boss's own on top (def.barColors in js/data/enemies.js)
//   b.hp         health share now, 1 to 0 (eased)          b.lag   the share it had a moment ago (follows slowly)
//   b.hit        1 right after damage, back to 0 in half a second
//   b.cuts       the last bits lost: [{ from, to, age }], newest last, age in seconds, gone after 3 (ice chunks, sparks)
//   b.marks      the phase marks, as shares     b.phase   1, 2, 3...     b.phaseTime   seconds since that phase began
//   b.t, b.dt    seconds that run on, seconds since the last drawing
//   b.still      true = Reduced flashes or reduced motion: no flashing; `t` stands still, `age` and `phaseTime` still run
//   b.mem        an empty object kept for this fight: put your own chunks, cracks or drops in it
// Drawing helpers from js/hud/water.js: glassBack, glassFront (the tube), water (living water),
//   path(g, b.T, from, to, inset) = the shape of the tube between two shares, to fill, stroke or clip.
import { glassBack, glassFront, water } from '../hud/water.js';
import { REDMOON_BARS } from './bossBarsRedmoon.js';   // LAND

export const BOSS_BAR = { w: 1000, h: 50, tube: { x: 500, y: 26, len: 900, half: 13, sag: -5 }, mark: '#ffe9b8', markPast: '#8f86b8' };

export const BOSS_BARS = {
  // The normal one: Floating Glass Tide, violet water
  tide: {
    id: 'tide', name: 'Glass Tide',
    colors: { ink: '#07122e', rim: '#e3d2ff', glass: 'rgba(14,14,48,.82)', foam: '#fbf5ff', deep: '#3d1f8f', water: ['#d3b6ff', '#9a66f5', '#5a2fc4'], lost: '#e9ddff' },
    draw(g, b) { glassBack(g, b.T, b.C, 3.5); water(g, b.T, b.hp, b.C, { t: b.t * .7, wave: 1.8 + b.hit * 3, lag: b.lag, still: b.still }); glassFront(g, b.T, b.C, 3.5); },
  },
  ...REDMOON_BARS,   // LAND: Longlegs Arch, Old Vinegar, the Shepherd of No Sheep, the Hitch
};
// enemy type (js/data/enemies.js) -> skin id. Not listed = the normal one. A boss that borrows another enemy's type (the world
// bosses) names its skin itself: `bar: '<id>'` in its def.
export const BAR_OF = {};
export const barFor = foe => BOSS_BARS[foe.def?.bar || BAR_OF[foe.type]] || BOSS_BARS.tide;
