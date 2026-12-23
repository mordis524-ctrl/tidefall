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
import { glassBack, glassFront, path, water } from '../hud/water.js';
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
  // THE TOLLKEEPER: sea water in a ship's brass gauge. It runs out of the glass as he loses health, and drips where it was a moment ago
  toll: {
    id: 'toll', name: 'Ship\'s Gauge',
    colors: { ink: '#06121c', rim: '#c9f4ee', glass: 'rgba(5,24,38,.88)', foam: '#eafff8', deep: '#04323f', water: ['#7fe6d4', '#1f9c9c', '#0a4a5e'], lost: '#ffe3a0', brass: ['#fff0b8', '#dca550', '#8a5626', '#4a2a16'] },
    draw(g, b) {
      const { T, C } = b, H = T.half, cy = T.mid(T.x), metal = (y0, y1) => { const q = g.createLinearGradient(0, y0, 0, y1); C.brass.forEach((c, i) => q.addColorStop([0, .3, .72, 1][i], c)); return q; };
      // the brass bed the glass lies in
      path(g, T); g.lineJoin = 'round'; g.strokeStyle = C.ink; g.lineWidth = 15; g.stroke(); g.strokeStyle = metal(cy - H - 5, cy + H + 5); g.lineWidth = 9.5; g.stroke(); path(g, T, 0, 1, -.5); g.strokeStyle = C.brass[3]; g.lineWidth = 2; g.stroke(); path(g, T); g.fillStyle = C.glass; g.fill();
      water(g, T, b.hp, C, { t: b.t * .8, wave: 1.7 + b.hit * 4 + (b.phase - 1) * .5, lag: b.lag, still: b.still });
      // what the last hits let out: drops that run down the inside and off the tube
      g.save(); for (const c of b.cuts) { if (c.age > 1.3) continue; const n = Math.min(7, 2 + Math.floor((c.to - c.from) * 160)); for (let i = 0; i < n; i++) { const u = c.age * 1.1 - i * .07; if (u <= 0 || u > .9) continue; const x = T.at(c.from + (c.to - c.from) * ((i * .618) % 1)), y = T.mid(x) - H * .4 + 46 * u * u; g.globalAlpha = 1 - u; g.fillStyle = C.water[0]; g.beginPath(); g.ellipse(x, y, 2.1, 2.6 + 5 * u, 0, 0, 7); g.fill(); g.fillStyle = C.foam; g.beginPath(); g.arc(x - .7, y - 1, .9, 0, 7); g.fill(); } } g.restore();
      // the glass: a long light on top, and the marks of a gauge cut into its lower edge
      g.lineCap = 'round'; const line = (a, z, k, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); for (let i = 0; i <= 16; i++) { const v = T.at(a + (z - a) * i / 16); g.lineTo(v, T.mid(v) + T.r(v) * k); } g.stroke(); }; line(.05, .30, -.58, 2, 'rgba(255,255,255,.55)'); line(.32, .35, -.58, 2, 'rgba(255,255,255,.5)'); line(.70, .95, -.6, 1.6, 'rgba(255,255,255,.28)');
      g.strokeStyle = 'rgba(255,236,180,.62)'; g.lineWidth = 1.5; for (let i = 1; i < 40; i++) { const x = T.at(i / 40), y = T.mid(x) + T.r(x) - 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - (i % 5 ? 3 : 6)); g.stroke(); }
      // brass collars with bolts at both ends, two clamps near the ends (never where they could be taken for a phase mark)
      const collar = (x, w, r) => { const y = T.mid(Math.max(T.x0 + 1, Math.min(T.x1 - 1, x))); g.fillStyle = C.ink; g.beginPath(); g.roundRect(x - w / 2 - 2.5, y - r - 2.5, w + 5, r * 2 + 5, 6); g.fill(); g.fillStyle = metal(y - r, y + r); g.beginPath(); g.roundRect(x - w / 2, y - r, w, r * 2, 4); g.fill(); g.strokeStyle = 'rgba(255,248,214,.75)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - w / 2 + 3, y - r + 2.6); g.lineTo(x + w / 2 - 3, y - r + 2.6); g.stroke(); return y; };
      for (const x of [T.x0 + 9, T.x1 - 9]) { const y = collar(x, 26, H + 7); for (const s of [-1, 1]) { g.fillStyle = C.brass[3]; g.beginPath(); g.arc(x, y + s * (H - 3), 3.6, 0, 7); g.fill(); g.fillStyle = C.brass[0]; g.beginPath(); g.arc(x - .8, y + s * (H - 3) - .8, 2, 0, 7); g.fill(); } g.strokeStyle = C.brass[3]; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 4.6, 0, 7); g.stroke(); }
      for (const u of [.075, .925]) collar(T.at(u), 8, H + 4.5);
    },
  },
};
// enemy type (js/data/enemies.js) -> skin id. Not listed = the normal one. A boss that borrows another enemy's type (the world
// bosses) names its skin itself: `bar: '<id>'` in its def.
export const BAR_OF = { tollkeeper: 'toll' };
export const barFor = foe => BOSS_BARS[foe.def?.bar || BAR_OF[foe.type]] || BOSS_BARS.tide;
