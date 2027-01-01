// THE HOME ISLAND, how somebody lives here (switch `islandBeauty`, docs/NORTHLAND.md "Step 2"): what stands around the lighthouse and what the sea has left on the beaches. Pure data and dice.
// Pieces: ChatGPT's, northland.glb (docs/PIECES.md, "The home island"). Drawn by js/land/northland/camp.js. The camp is WHOLE here; its broken pieces (FoodStore_Broken, FishRack_Broken, Raft_Broken) and the crab's CrabWood wait for the three days.
import { NEW } from '../../newLooks.js';          // THREEDAYS
import { out, dice, noise, shore, COVE, LIGHT, POOL, ARCH, DUNE } from './shape.js';
// name, x, z, degrees (0 = its front looks south), size, meters sunk. trod = radius of bare, trodden ground around it (no grass in there), sand = it stands on the beach
const at = (name, x, z, deg = 0, more = {}) => ({ name, x, z, deg, size: 1, sunk: .03, ...more });
export const CAMP = [
  // around the kitchen, west of the door
  at('CookSpot', -8.8, -1.6, 52, { trod: NEW.threeDays || NEW.dayThree ? 4.9 : 2.6 /* two sit by the fire: no flowers there */ }), at('FishRack_Whole', -12.6, -6.4, 78, { trod: 1.2 }), at('FoodStore_Whole', -12.0, 2.6, 64, { trod: 1.3 }),
  at('RainBarrel', 3.15, -4.55, 28, { trod: 1 }), at('ShellGarden_Straight', -1.55, -2.35, -64.5, { trod: .6 }), at('ShellGarden_Curved', 2.75, -1.75, -52, { trod: .6 }), at('BuoyPot', -2.65, -.2, 20, { trod: .5 }), at('BuoyPot', 3.9, .35, 200, { size: .85, trod: .5 }),
  at('Clothesline', 11.0, .3, 22, { trod: 1.2 }), at('Washtub', 9.3, -1.5, 40, { trod: .8 }), at('HandCart', .8, 5.4, 128, { trod: 1.1 }), at('WindSpinner', -5.6, 4.6, 24, { trod: .3 }),
  // the lookout: a chair out of half a boat, and the spyglass
  at('TopSeat', -46.2, -35.6, -52, { trod: 1.2 }), at('WindSpinner', -37.2, -42.6, -40, { size: 1.1, trod: .3 }),
  // the raft beach
  at('CrabTraps', ...(NEW.rockCrab ? [45.6, -43.4] : [38.5, -52.5]), 15, { sand: 1, trod: .8 }), at('CrabTraps', ...(NEW.rockCrab ? [46.8, -44.0] : [39.7, -53.1]), 60, { sand: 1, trod: .8, size: .92 }), at('WindSpinner', 24.6, -46.6, 10, { sand: 1, trod: .3 }), at('WashedUp_B', ...(NEW.rockCrab ? [47.2, -40.2] : [41.5, -47.5]) /* ROCKCRAB: out of the fight's way */, 200, { sand: 1, trod: 1 }), at('HandCart', 17.2, -47.0, 250, { sand: 1, trod: 1.1 }),
  // the big beach. Around [10, 50] nothing stands: 10 m stay free
  at('CrabTraps', 25.4, 45.6, 0, { sand: 1, trod: .8 }), at('CrabTraps', 26.6, 46.2, 40, { sand: 1, trod: .8 }), at('CrabTraps', 26.0, 45.9, 80, { sand: 1, size: .94, up: .78 }), at('FishingRod', 25.2, 51.0, 20, { sand: 1, trod: .4 }), at('BuoyPot', 28.4, 44.4, 0, { sand: 1, trod: .4 }),
  at('WashedUp_A', -13.5, 51.5, 24, { sand: 1, sunk: .10, trod: 1.3 }), at('WashedUp_C', -44.5, 38.0, 118, { sand: 1, sunk: .08, trod: 1.5 }), at('WashedUp_D', 38.8, 41.6, -30, { sand: 1, sunk: .06, trod: 1.2 }), at('WashedUp_B', 56.2, 22.5, 70, { sand: 1, sunk: .06, trod: 1 }), at('WashedUp_C', -66.0, 19.0, 40, { sand: 1, sunk: .10, trod: 1.5, size: .9 }),
  // out on the long sand, beside the river of flowers
  ...[[70, 9.6, 'WashedUp_A', 30], [96, -7.8, 'WashedUp_D', 200]].map(([s, o, n, deg]) => at(n, ...out(s, o), deg, { sand: 1, sunk: .10, trod: 1.2 })),
];
// how one is stopped: [wide, deep, high, to the right, forward] boxes
const BOX = { CookSpot: [[2.7, 1.9, 1.0]], FishRack_Whole: [[2.3, .7, 1.4]], FoodStore_Whole: [[1.4, 1.4, 2.1]], RainBarrel: [[.9, 1.1, 1.0]], Clothesline: [[.22, .22, 1.8, -1.33], [.22, .22, 1.8, 1.33]], Washtub: [[.85, .6, .5]], HandCart: [[1.0, 1.5, .7]], TopSeat: [[1.9, 1.3, 1.3]], CrabTraps: [[.8, .8, .75]], WindSpinner: [[.18, .18, 1.5]],
  WashedUp_A: [[2.1, 1.2, .9]], WashedUp_B: [[1.3, 1.2, .8]], WashedUp_C: [[2.6, 1.3, .6]], WashedUp_D: [[1.9, 1.2, .6]], BuoyPot: [[.5, .5, .5]] };
export function campSolids(ground) {
  const S = []; for (const c of CAMP) { if (c.up) continue; const yaw = c.deg / 57.29578, C = Math.cos(yaw), Q = Math.sin(yaw), y = ground(c.x, c.z), k = c.size; for (const [w, d, h, o = 0, f = 0] of BOX[c.name] || []) { const x = c.x + (o * C + f * Q) * k, z = c.z + (-o * Q + f * C) * k; S.push({ x, z, w: w * k, d: d * k, yaw, top: y + h * k - c.sunk }, { x, z, w: w * k + .4, d: d * k + .4, yaw, slim: true }); } } return S;
}
// where birds circle
export const GULLS = [[4, 96], [-108, 2], [112, 96]];
// ---------- strewn by the sea: Halfstorm's shells, sea stars, weed, sticks, stones and dune grass (js/land/newvale/dress.js) ----------
const PLACED = [['drift', -31, 57.5, 20, .95], ['drift', 60.5, 25.5, 118, .8], ['drift', 48.5, -46.5, 60, .85], ['drift', -72, 25, 70, .8], ['net', 33.5, 48.5, 30, .9], ['net', 33.0, -57.0, 110, .8]];
const STREW = { shell: [210, .5, 2.6, .55, 1.25, .36], star: [70, .4, 1.9, .7, 1.2, .46], weed: [120, .9, 1.7, .6, 1.2, .40], stick: [90, 1.2, 3.2, .6, 1.2, .40], dune: [260, 2.4, 5.2, .7, 1.25, .50], stones: [150, .5, 4.4, .6, 1.3, .44] };          // how many, lowest and highest ground, size from and to, only where the noise is above
function strew(land, H) {
  const L = [], [x0, z0, x1, z1] = land.bounds; let s = 0; for (const [k, [n, lo, hi, a, b, over]] of Object.entries(STREW)) { s++; for (let i = 0, made = 0; i < n * 60 && made < n; i++) {
    const x = x0 + (x1 - x0) * dice(i, s, 201), z = z0 + (z1 - z0) * dice(i, s, 202), h = land.wild(x, z); if (h < lo || h > hi || land.paintAt(x, z) !== 'sand' || shore(x, z) < 1 || noise(x / 7 + s * 7, z / 7 + s * 3) < over || H.clearAt(x, z) < .2) continue;
    const near = (p, r) => Math.hypot(x - p[0], z - p[1]) < r; if (near([10, 50], k === 'dune' || k === 'stones' ? 11 : 4) || near(COVE.at, COVE.r - (k === 'shell' ? 4 : -1)) || near(POOL.at, 3.4) || near(ARCH.at, 5) || near(DUNE.at, 3) || near(LIGHT, 20) || CAMP.some(c => near([c.x, c.z], 1.3))) continue;
    L.push([k, x, z, dice(i, s, 203) * 360, a + (b - a) * dice(i, s, 204)]); made++; } } return L;
}
export const LIES = { PLACED, strew };
