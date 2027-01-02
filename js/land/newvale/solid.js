// THE NEW BELLWAKE VALE, for the camera behind the hero: what it must not go through. Pure. js/openCamera/index.js asks here when a land brings `near`.
//   the ground, the sea, the walls of buildings, the cave (floor below, roof above, rock around), and the tops of the trees: it stays below the leaves when the
//   hero walks under them, so nothing ever has to disappear. Trunks don't push it around, it only never stands inside one.
import { createSolid } from '../../openCamera/solid.js';
import { CAMERA, KEEP } from '../../data/openCamera.js';
import { BRIDGES } from '../../data/land/newvale/buildings.js';
import { TREES } from '../../data/land/newvale/trees.js';
import { trunkOf } from '../../data/land/newvale/trunk.js';
import { GROTTOCAPS } from '../../data/land/newvale/grottoCaps.js';          // GROTTO: the tall mushrooms

// how high the roof of a cave is, across it: 0 = its middle, 1 = its wall. The same curve is drawn in cave.js
export const arch = o => { const c = Math.min(1, Math.max(0, o)) ** (1 / .72); return Math.min(1, 1.08 * Math.sqrt(1 - c * c)); };
const WALL = 900, SKIN = .3;
// the heads and stalks of the tall mushrooms in the grotto (shapes 'parasol' and 'twins' in tools/atelier/newvale/grottoCaps.py): [right, up, near, radius] of each head, the stalk below it. The giants stand where no camera gets
const HEADS = { parasol: [[.50, 3.15, .10, 1.60], [.98, 1.28, .82, .62]], twins: [[-.30, 2.25, .22, 1.12], [-1.02, 1.45, -.62, .70]] };
const TALL = Object.entries(HEADS).flatMap(([k, L]) => GROTTOCAPS[k].flatMap(([x, y, z, a, s]) => L.map(([u, h, w, r]) => ({ x: x + (u * Math.cos(a) + w * Math.sin(a)) * s, z: z + (w * Math.cos(a) - u * Math.sin(a)) * s, y: y + h * s, r: r * s, floor: y }))));
const inCap = (x, y, z) => TALL.some(c => { const d = Math.hypot(x - c.x, z - c.z), h = y - c.y; return d < c.r + .25 && h > -.35 * c.r - .25 && h < .5 * c.r * (1 - .7 * (d / c.r) ** 2) + .3 || d < .32 && h <= 0 && y > c.floor; });
export function createNear({ land, H, lift }) {
  const base = createSolid({ land: { plants: [], solids: [] }, H }), CELL = 8, cells = new Map(), key = (x, z) => Math.floor(x / CELL) * 4096 + Math.floor(z / CELL);
  const put = (o, r) => { for (let i = Math.floor((o.x - r) / CELL); i <= Math.floor((o.x + r) / CELL); i++) for (let j = Math.floor((o.z - r) / CELL); j <= Math.floor((o.z + r) / CELL); j++) { const k = i * 4096 + j; if (!cells.has(k)) cells.set(k, { walls: [], tops: [] }); cells.get(k)[o.tree ? 'tops' : 'walls'].push(o); } };
  for (const s of land.solids) if (!s.slim || s.log) put({ ...s, c: Math.cos(s.yaw || 0), s: Math.sin(s.yaw || 0) }, (s.r || Math.hypot(s.w, s.d) / 2) + 1);
  for (const b of BRIDGES) for (const e of [-1, 1]) { const dx = b.b[0] - b.a[0], dz = b.b[1] - b.a[1], l = Math.hypot(dx, dz), yaw = Math.atan2(-dz, dx), o = e * (b.w / 2 - .1); put({ x: (b.a[0] + b.b[0]) / 2 - dz / l * o, z: (b.a[1] + b.b[1]) / 2 + dx / l * o, w: l, d: .4, top: Math.max(...b.h) + .85, c: Math.cos(yaw), s: Math.sin(yaw) }, l / 2 + 1); }          // the railings: only the camera minds them
  for (const p of land.plants) { const T = TREES[p.kind]; put({ tree: true, x: p.x, z: p.z, r: T.wide * p.s, lo: p.y + T.clear * p.s - .5, hi: p.y + T.tall * p.s + .6, p }, T.wide * p.s + .5); }
  function solid(x, z, under, y = null) {
    const p = H.tunnels.at(x, z); let g = H.groundAt(x, z);
    if (p && p.room > .12) {          // in the cave, or over it: the height says which. Without a height the hero's own layer counts
      const below = y === null ? under : y < Math.max(p.roof + 1.2, (p.roof + g) / 2) && g > p.floor + .9; if (below) return y !== null && (p.cave.id === 'grotto' && inCap(x, y, z) || y > p.floor + (p.roof - p.floor) * arch(1 - (p.room - .25) / p.half) - .3) ? WALL : Math.max(p.floor, y !== null && p.room < .45 ? y + 1 : -99);
    }
    if (g < .45) g = .45;          // the sea
    const L = cells.get(key(x, z));
    if (L) {
      for (const o of L.walls) { if (o.log && (y !== null || o.log.gone)) continue;/* a fallen tree: only whoever comes down on it is stopped, the camera isn't */ let d; if (o.r) d = Math.hypot(x - o.x, z - o.z) - o.r; else { const dx = x - o.x, dz = z - o.z; d = Math.max(Math.abs(dx * o.c - dz * o.s) - o.w / 2, Math.abs(dx * o.s + dz * o.c) - o.d / 2); } if (d < SKIN && o.top > g) g = o.top; }
      if (y !== null) for (const o of L.tops) if (y > o.lo && y < o.hi) { const d = Math.hypot(x - o.x, z - o.z) / o.r, mid = (o.lo + o.hi) / 2; if (d < 1 && Math.abs(y - mid) < (o.hi - o.lo) / 2 * Math.sqrt(1.1 - d * d)) return y + 1; }
    }
    if (y !== null && g < y + 1 && (base.stone(x, z, y) || H.rocks.inside(x, y, z, .22))) return y + 1; return g;          // the cliffs exactly as they are drawn (rockSolid.js), the rims of the caves as learned
  }
  solid.body = (x, z, under, y) => { const g = solid(x, z, under), t = under ? null : H.rocks.top(x, y + .12, z, .2); return t === null ? g : Math.max(g, t); };          // what somebody in the air at height y would come down on: a lip of drawn rock counts as ground
  solid.learn = base.learn; solid.stone = base.stone;
  const own = { head: true,          // numbers of the camera here: in the cave it feels walls like in the Keep, outside everything is as always
    get feel() { return lift.hero.under ? KEEP.rig.feel : undefined; }, turning: KEEP.rig.turning, wide: KEEP.rig.wide, fast: KEEP.rig.fast, get closer() { return lift.hero.under ? KEEP.rig.closer : undefined; }, get leadMore() { return lift.hero.under ? KEEP.rig.leadMore : undefined; },
    inside(x, y, z) { const L = cells.get(key(x, z)); if (L) for (const o of L.tops) if (y < o.lo + 1 && Math.hypot(x - o.x, z - o.z) < 5) { const t = trunkOf(o.p, x, y, z, .14); if (Math.hypot(x - t.x, z - t.z) < t.r) return true; } return false; },
    trunkAt(x, y, z) { const L = cells.get(key(x, z)); if (L) for (const o of L.tops) if (y < o.lo + 1 && Math.hypot(x - o.x, z - o.z) < 5) { const t = trunkOf(o.p, x, y, z, .3); if (Math.hypot(x - t.x, z - t.z) < t.r + CAMERA.trunkAhead) return t; } return null; },          // js/openCamera/aroundTrunks.js
  };
  return { solid, own, pitch: 3, look: P => { const s = land.spots.find(s => s.look !== undefined && Math.hypot(P.x - s.at[0], P.z - s.at[1]) < 8); return s ? s.look : Math.atan2(-P.x, P.z + 174) * 180 / Math.PI; } };          // the first look goes to the castle, whatever stands in between
}
