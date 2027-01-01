// THE FIRE ISLAND, for the camera behind the hero: what it must not go through. The ground, the caves (js/land/newvale/solid.js says how), the open second floor below the arm of the crane, and every sculpted piece as it is drawn (`learn`).
import { createSolid } from '../../openCamera/solid.js';
import { KEEP } from '../../data/openCamera.js';
import { arch } from '../newvale/solid.js';
import { inWave } from '../../data/land/fireisland/wave.js';
const WALL = 900, SKIN = .3;
export function createNear({ land, H, lift, top }) {
  const box = createSolid({ land: { plants: [], solids: [] }, H }), CELL = 8, cells = new Map(), key = (x, z) => Math.floor(x / CELL) * 4096 + Math.floor(z / CELL);
  for (const s of land.solids) if (!s.slim) { const o = { ...s, c: Math.cos(s.yaw || 0), s: Math.sin(s.yaw || 0) }, r = (s.r || Math.hypot(s.w, s.d) / 2) + 1; for (let i = Math.floor((o.x - r) / CELL); i <= Math.floor((o.x + r) / CELL); i++) for (let j = Math.floor((o.z - r) / CELL); j <= Math.floor((o.z + r) / CELL); j++) { const k = i * 4096 + j; if (!cells.has(k)) cells.set(k, []); cells.get(k).push(o); } }
  function solid(x, z, under, y = null) {
    const p = H.tunnels.at(x, z), g = H.groundAt(x, z); let h = g;
    if (p && p.cave.open) { const low = y === null ? under : y < 246; h = low ? p.floor : g; if (!low && y !== null && y < g - .9) h = p.floor; }
    else if (p && p.room > .12) { const below = y === null ? under : y < Math.max(p.roof + 1.2, (p.roof + g) / 2) && g > p.floor + .9; if (below) return y !== null && y > p.floor + (p.roof - p.floor) * arch(1 - (p.room - .25) / p.half) - .3 ? WALL : Math.max(p.floor, y !== null && p.room < .45 ? y + 1 : -99); }
    if (h < .45) h = .45; const L = cells.get(key(x, z)); if (L) for (const o of L) { let d; if (o.r) d = Math.hypot(x - o.x, z - o.z) - o.r; else { const dx = x - o.x, dz = z - o.z; d = Math.max(Math.abs(dx * o.c - dz * o.s) - o.w / 2, Math.abs(dx * o.s + dz * o.c) - o.d / 2); } if (d < SKIN && o.top > h) h = o.top; }
    if (y !== null && h < y + 1 && box.stone(x, z, y)) return y + 1; return h;
  }
  solid.body = (x, z, under, y) => solid(x, z, under); solid.learn = box.learn; solid.stone = box.stone;
  const inside = () => lift.hero.under && !H.tunnels.at(lift.hero.x, lift.hero.z)?.cave?.open;
  const own = { head: true, get feel() { return inside() ? KEEP.rig.feel : undefined; }, turning: KEEP.rig.turning, wide: KEEP.rig.wide, fast: KEEP.rig.fast, get closer() { return inside() ? KEEP.rig.closer : undefined; }, get leadMore() { return inside() ? KEEP.rig.leadMore : undefined; }, inside: () => false };
  return { solid, own, pitch: 3, learn: box.learn, look: P => { const s = land.spots.find(s => s.look !== undefined && Math.hypot(P.x - s.at[0], P.z - s.at[1]) < 8); return s ? s.look : Math.atan2(-P.x, P.z) * 180 / Math.PI; } };
}
