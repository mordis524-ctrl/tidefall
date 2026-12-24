// SPEED: enemies in lighter bodies, and only the lamps that matter (switches `lightFoes`, `fewLamps` in js/data/newLooks.js).
// Bodies: from the game's camera an enemy is as tall as a thumb, so he is drawn with a third to a half of his triangles
// (js/kit/lightBody.js, lists in assets/models/light/foes/, made by tools/speed/lighter-bodies.mjs). Near the camera he gets them all back.
// Bosses always keep their full body.
import { scene, camera } from '../core.js';
import { NEW } from '../data/newLooks.js';
import { LAMPS } from '../data/lampPool.js';
import { ZONE } from '../world.js';
import { createLampPool } from '../graphics/lampPool.js';
import { EDITING, G, enemies, player } from './index.js';

const NEAR = 10;   // meters from the camera: closer than this = the full body
let pool = null, turn = 0;
export function updateCrowd(dt) {
  if (NEW.lightFoes) for (const e of enemies) { const m = e.mdl || e.crabMdl; if (m?.light) m.light(camera.position.distanceToSquared(e.g.position) > NEAR * NEAR); }
  if (!NEW.fewLamps || EDITING || LAMPS.skip.includes(ZONE.id)) return;
  pool ??= createLampPool(scene, { real: LAMPS.zones[ZONE.id] ?? LAMPS.real, skip: o => { for (let p = o; p; p = p.parent) if (p === player) return true; return false; } });
  if (!G.warm && turn++ % 5 === 0) pool.gather();   // the zone may still be arriving behind the loading screen
  pool.update(camera, player.position, dt);
}
globalThis.tfCrowd = { get pool() { return pool; } };   // for automated checks
