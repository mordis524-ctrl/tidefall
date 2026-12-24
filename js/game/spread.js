// SPREAD OUT (switch `spreadOut`): whoever finds somebody in front of him on the way to the hero goes around, on the side that is free. A crowd
// closes in from all sides by itself, and nobody waits for a turn. Numbers: js/data/spread.js
import { NEW } from '../data/newLooks.js';
import { SPREAD as S } from '../data/spread.js';
import { ZONE } from '../world.js';
const ON = NEW.spreadOut && S.lands.includes(ZONE.id);
export const ROOM = ON ? S.room : .4;
const way = [0, 0];
// (ux, uz) = straight at the target, d = how far it is -> the way to walk, one long
export function wayAround(e, ux, uz, d, enemies, dt) {
  way[0] = ux; way[1] = uz; if (!ON) return way;
  let want = 0;
  if (d < S.from) for (const o of enemies) {
    if (o === e || o.dead || o.calm) continue;
    const x = o.g.position.x - e.g.position.x, z = o.g.position.z - e.g.position.z, far = Math.hypot(x, z); if (far > S.look || x * ux + z * uz < -.1) continue;
    const side = x * uz - z * ux;   // on which side of my way he stands
    want += (Math.abs(side) < .08 ? (e.ph % 2 < 1 ? 1 : -1) : side > 0 ? -1 : 1) * (1 - far / S.look);
  }
  e.around = (e.around || 0) + (Math.max(-1, Math.min(1, want)) - (e.around || 0)) * (1 - Math.exp(-dt * S.ease));
  const a = e.around * S.turn, c = Math.cos(a), s = Math.sin(a);
  way[0] = ux * c + uz * s; way[1] = uz * c - ux * s; return way;
}
