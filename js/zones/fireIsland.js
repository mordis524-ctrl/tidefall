// THE FIRE ISLAND as two zones (switch `fireIsland`, off; docs/FIREISLAND.md): `fireFoot` = the landing in the sea and the pillar, `fireIsland` = the land on top with the reverse volcano.
// Everything about it is data: js/data/land/fireisland/. The heights are baked here once, with the floors under the ground (caves, and the way that passes below the long arm of the crane).
import { FIREISLAND, FIREFOOT } from '../data/land/fireisland/land.js';
import { DOWN, HOLE, ARM, polar, onArm, inland, ground } from '../data/land/fireisland/shape.js';
import { bakeHeights, distances, inPoly } from '../land/heights.js';
import { withTunnels } from '../land/tunnels.js';
import { waveStands } from '../data/land/fireisland/wave.js';
import { NEW } from '../data/newLooks.js';
import { ZONE_LOOKS } from '../data/zoneLooks.js';

const zone = land => {
  const top = land.id === 'fireIsland', me = { hero: null }; land.banks = NEW.banks; const bare = bakeHeights(land); bare.bed = bare.groundAt;
  let more = null;
  if (top) {
    // what is drawn as ground: without the planks over the river, the pier and the arm
    const g = Float32Array.from(bare.ground), put = (x0, z0, x1, z1) => { for (let j = Math.floor((z0 - bare.z0) / bare.step); j <= (z1 - bare.z0) / bare.step; j++) for (let i = Math.floor((x0 - bare.x0) / bare.step); i <= (x1 - bare.x0) / bare.step; i++) g[j * bare.nx + i] = ground(bare.x0 + i * bare.step, bare.z0 + j * bare.step, false); }; put(168, -46, 202, -2); { const [a, b] = polar(ARM.deg, ARM.out), [c, d] = polar(ARM.deg, ARM.inn); put(Math.min(a, c) - 9, Math.min(b, d) - 9, Math.max(a, c) + 9, Math.max(b, d) + 9); }
    bare.bedGrid = g; bare.bed = (x, z) => { const u = Math.min(bare.nx - 1.001, Math.max(0, (x - bare.x0) / bare.step)), v = Math.min(bare.nz - 1.001, Math.max(0, (z - bare.z0) / bare.step)), i = u | 0, j = v | 0, f = u - i, q = v - j, k = j * bare.nx + i; return (g[k] * (1 - f) + g[k + 1] * f) * (1 - q) + (g[k + bare.nx] * (1 - f) + g[k + bare.nx + 1] * f) * q; };
    // below the arm the hole goes on as it is: its ways and its floor are a second layer, like the floor of a cave without a roof
    const [ax, az] = polar(ARM.deg, ARM.out), [bx, bz] = polar(ARM.deg, ARM.inn), box = [Math.min(ax, bx) - 9, Math.min(az, bz) - 9, Math.max(ax, bx) + 9, Math.max(az, bz) + 9].map((v, i) => Math.round(v / 1.25) * 1.25), deep = bakeHeights({ bounds: box, step: .5, lattice: 1.25, wild: (x, z) => ground(x, z, false), banks: land.banks });
    more = (x, z, q) => { if (onArm(x, z) < -3.4 || Math.hypot(x - HOLE.at[0], z - HOLE.at[1]) > HOLE.r - 7) return null; q.floor = deep.groundAt(x, z); q.room = Math.max(.05, deep.clearAt(x, z) + .55); q.roof = 249; q.half = 6; q.cave = ARMCAVE; return q; }; more.box = box;
    // the foot of the great wave, and the edge of the land
    waveStands(bare, distances); bare.brink = (x, z) => inland(x, z) < 1.3;
    for (let j = 0, k = 0; j < bare.nz; j++) for (let i = 0; i < bare.nx; i++, k++) { const c = inland(bare.x0 + i * bare.step, bare.z0 + j * bare.step) - 1.4; if (c < bare.clear[k]) bare.clear[k] = c; }
  }
  bare.rocks = { blocked: () => false, inside: () => false, nudge: () => null, top: () => null };          // the sculpted pieces are solids of the land, the camera learns their triangles (js/land/fireisland/near.js)
  const H = withTunnels(bare, land.tunnels, more); ZONE_LOOKS[land.id] = land.look;
  const regionAt = (x, z) => land.regions.find(r => inPoly(x, z, r.poly)) || land.regions.at(-1);
  return { id: land.id, name: land.name, kind: 'combat', shape: 'bellwake', size: land.mapSize, look: land.id, land: { land, H, me, regionAt, make: 'fireisland' }, visitors: ['sailor'], playerStart: land.start, bossSpawn: land.bossGround, enemySpawns: [], pieces: [],
    openVale: (x, z, fx, fz, foe) => H.walk(x, z, me.hero, fx === undefined ? null : { x: fx, z: fz }, foe), push: (p, r) => H.push(p, r, me.hero) };
};
const ARMCAVE = { id: 'arm', open: true };
export const fireZone = id => zone(id === 'fireFoot' ? FIREFOOT : FIREISLAND);
