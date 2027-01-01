// INSIDE HOUSES, the camera's side: which house he is in, what has to disappear so one sees him, and how dark it is outside. One rule for every house in `land.houses`
// (js/data/houses.js, all numbers there). js/openCamera/index.js asks once a picture.
//   the camera ignores the walls of the house and simply stays where the player turned it: so it can't be pushed into his back and never jumps
//   the roof goes as long as he is inside, a wall when the camera is beyond it, furniture when it stands in the line to him
//   on the way out all of that stays until the camera itself has left the house. Then it is whole again
import { HOUSE_VIEW as V, boxBetween, houseAt, inHouse, pitchIn, toHouse, wallGoes } from '../data/houses.js';
import { dressed } from './index.js';
import { createDark } from './dark.js';
import { keepOut } from './petals.js';

const soft = k => k * k * (3 - 2 * k), go = (k, on, seconds, d) => on ? Math.min(1, k + d / seconds) : Math.max(0, k - d / seconds);
export function createIndoors(O, solid) {
  const { P, H, land, scene, game } = O, houses = land.houses, eye = {}, me = {}, spots = Array.from({ length: 9 }, () => ({})), state = new Map(houses.map(h => [h, { walls: h.walls.map(() => ({ k: 0, go: false })), roof: 0, all: false }]));
  let lastX = 1e9, lastZ = 0, here = null, open = null, door = null, room = 0, snap = true, calm = 0, level = 0;          // here = the house he is in, open = the one whose walls the camera ignores, room = how much it stands like in a room (0..1)
  const dark = createDark({ scene, camera: O.eye, renderer: game.renderer, enemies: O.enemies, land: O.vale.root, rest: () => !!game.stage?.on || !!O.G.film || !!O.vale.views?.filming(), inside: (x, z) => !!here && inHouse(here, x, z, .3) }); game.composer?.outside?.(dark); keepOut(scene, houses);
  // is the way from him to the camera free of the house?
  function clear(h) { const c = O.rig.out; for (let i = 1; i <= 14; i++) { const k = i / 14, y = c.y - h.foot; if (inHouse(h, P.x + (c.x - P.x) * k, P.z + (c.z - P.z) * k, V.free) && (1 - k) * 1.4 + y * k < h.high + 3.6) return false; } return true; }
  // at a door on the way in, the camera out in the open: its walls don't pull at the camera any more, a moment before he is inside
  function atDoor() {
    for (const h of houses) for (const d of h.doors || []) { if (h.here && O.lift.heroY > h.foot + 3) continue;/* he stands on the floor above */ const w = h.walls[d.wall], m = (d.from + d.to) / 2; toHouse(h, P.x, P.z, me); if (Math.hypot(me.x - (w.along === 'x' ? m : w.at), me.z - (w.along === 'x' ? w.at : m)) > V.door) continue;
      const a = O.rig.yaw * Math.PI / 180, far = Math.cos(O.rig.out.pitch * Math.PI / 180) * O.rig.out.dist; if (![.35, .7, 1].some(k => inHouse(h, P.x - Math.sin(a) * far * k, P.z + Math.cos(a) * far * k, .35))) return h; } return null;
  }
  return {
    get here() { return here; }, get open() { return open; }, get room() { return soft(room); }, get dark() { return dark.k; }, veil: dark, state, pitch: pitchIn,
    // before the camera is placed. fresh = he was put somewhere else, so nothing may fade
    step(d, fresh) {
      snap ||= fresh; const was = here, far = Math.hypot(P.x - lastX, P.z - lastZ); lastX = P.x; lastZ = P.z; here = houseAt(houses, P.x, P.z, fresh ? null : here); if (here && O.lift.air != null && O.lift.air > here.foot + here.high - 1.2) here = null;/* ROOFS: on top of it, not in it */ if (was !== here && far > 0 && far < 1.5) game.sfx(here ? 'doorIn|' : 'doorOut|');/* FREESOUNDS: only on his own feet */ if (here) { open = here; calm = 0; } else if (open) { calm = O.rig.out.dist && clear(open) ? calm + d : 0; if (fresh || calm > .1 || !inHouse(open, P.x, P.z, 14)) open = null; }
      door = open ? null : atDoor(); room = snap ? (here ? 1 : 0) : room + ((here ? 1 : 0) - room) * (1 - Math.exp(-d * V.settle)); if (Math.abs(room - (here ? 1 : 0)) < .002) room = here ? 1 : 0;
    },
    // how high things are for the camera: in the house only its floor counts
    height(x, z, y) { if (here) return here.foot - .05; const h = open || door; if (h && inHouse(h, x, z, h.around ?? 1.2)) return h.foot - .05; return solid(x, z, y); },
    // after it is placed: what stands in the way
    look(d) {
      const c = O.talkEye || O.rig.out/* a talk has a camera of its own: the walls follow that one (js/town/town.js lens) */; for (const h of houses) {
        const how = dressed(h), S = state.get(h); if (!how) continue; const on = h === open && !how.whole /* THREEDAYS: seen through his own eyes nothing has to go */, inside = h === here; if (!on && !S.all) continue;
        toHouse(h, c.x, c.z, eye); eye.y = c.y - h.foot; toHouse(h, P.x, P.z, me); const parts = how.parts, t = snap ? 9 : d; let left = 0;
        h.walls.forEach((w, i) => { const q = S.walls[i]; q.go = on && wallGoes(h, w, eye, me, q.go, inside); q.k = go(q.k, q.go, V.wall, t); left += q.k; for (const id of how.walls[i]) parts.set(id, soft(q.k)); });
        S.roof = go(S.roof, on, V.roof, t); left += S.roof; for (const id of how.roof) parts.set(id, soft(S.roof));
        // his chest and his head, a bit to both sides
        const l = Math.hypot(eye.x - me.x, eye.z - me.z) || 1, ax = (eye.z - me.z) / l * V.hero, az = -(eye.x - me.x) / l * V.hero, up = Math.max(0, (O.lift.air ?? O.lift.heroY) - h.foot); let n = 0; for (const y of [...V.high, V.knees[0]]) for (const s of [-1, 0, 1]) { const q = spots[n++]; q.x = me.x + ax * s; q.z = me.z + az * s; q.y = y + up; }
        for (const q of parts.things) { const near = V.loose[q.go ? 1 : 0]; const tall = q.y1 > V.knees[1]; q.go = on && (q.y1 > V.lowest || eye.y < q.y1 + .4 && eye.x > q.x0 - .4 && eye.x < q.x1 + .4 && eye.z > q.z0 - .4 && eye.z < q.z1 + .4) /* a counter or a table hides his legs at most: it stays, only the camera never stands in it */ && spots.some((s, i) => (i < 6 || tall) && boxBetween(q, eye, s.x, s.y, s.z, near)); q.k = go(q.k, q.go, V.thing, t); left += q.k; parts.set(q.id, soft(q.k)); }
        S.all = left > 0; parts.flush();
      }
      const group = here ? dressed(here)?.group : dark.group || houses.map(h => dressed(h)?.group).find(Boolean)/* so the melt is built behind the loading screen */; if (group) dark.group = group; const now = here && group ? 1 : 0; level = snap ? now : go(level, now, V.dark, d); dark.k = soft(level); for (const h of houses) for (const m of dressed(h)?.doors || []) m.material.uniforms.k.value = h === here || dark.group === dressed(h).group ? dark.k * (1 - soft(state.get(h).walls[m.userData.wall].k)) : 0; if (d > 0) snap = false;
    },
    // the land has just been left or the game goes back to its old camera: everything is there again
    stop() { for (const [h, S] of state) { const how = dressed(h); if (!how) continue; for (const q of S.walls) q.k = 0; for (let i = 0; i < how.parts.count; i++) how.parts.set(i, 0); how.parts.flush(); } dark.k = 0; },
  };
}
