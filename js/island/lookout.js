// START ISLAND: up on the knoll the game camera eases back and lifts its eyes, so the whole lighthouse stands against the sky.
import { PLAN } from '../data/startIsland.js';
import { ZONE } from '../world.js';
import { look } from './shape.js';

const V = { back: 19.5, up: 7.4, aim: 9.0, ease: 1.9, x: 12.0 };
let k = 0;
// Changes camPos (where the camera wants to be) and camOff (from what it looks at) in place. Returns how far along it is, 0..1.
export function lookout(player, camPos, camOff, dt) {
  if (ZONE.id !== 'startIsland') return 0;
  const p = player.position, goal = Math.min(1, Math.max(0, (look('knoll', p.x, p.z) - .3) / .9)), want = goal * goal * (3 - 2 * goal);
  k += (want - k) * (1 - Math.exp(-dt * V.ease)); if (k < .002) return 0;
  const tall = innerHeight > innerWidth ? 1.35 : 1, mix = (a, b) => a + (b - a) * k, z = camPos.z - camOff.z;
  camPos.x = mix(camPos.x, p.x * .45 + V.x * .55); camPos.y = mix(camPos.y, V.up); camPos.z = mix(camPos.z, p.z + V.back * tall);
  const aimY = mix(1, V.aim), aimZ = mix(z, p.z - 2); camOff.y = camPos.y - aimY + 1; camOff.z = camPos.z - aimZ; camOff.x = 0;
  return k;
}
