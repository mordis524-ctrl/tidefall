// OPEN CAMERA: it goes AROUND the trunk of a tree. Pure. It never stood inside one, but it jumped out in front of it, up to two meters from one picture to the next. Now it slides along the bark:
// past it on the side it came from when he runs away from a tree, in front of it when the view turns. js/openCamera/rig.js asks here last of all.
//   trunkAt(x, y, z) = the trunk next to this place at this height: { x, z, r } (r with air around it), or null
import { CAMERA as C } from '../data/openCamera.js';
export function createSlide(trunkAt) {
  let side = null, was = null; const off = { x: 0, z: 0 };
  return {
    off, reset() { side = was = null; off.x = off.z = 0; },
    step(dt, x, y, z) {          // where it would stand. -> off: so far to the side of that it stands now
      const t = trunkAt(x, y, z), dx = t ? x - t.x : 0, dz = t ? z - t.z : 0, far = Math.hypot(dx, dz), L = t ? t.r + C.trunkAhead : 0, u = was ? x - was.x : 0, w = was ? z - was.z : 0, l = Math.hypot(u, w); let goal = 0;
      if (!t || far >= L) side = null;
      else {
        // across the way it goes, on the side where it is. Once it is beside the trunk that stays so, or it would jump to the other side
        if (far > t.r || !side) { const a = l > .01 ? { x: -w / l, z: u / l } : side || { x: dx / (far || 1), z: dz / (far || 1) }, s = side ? a.x * side.x + a.z * side.z : a.x * dx + a.z * dz; side = s < 0 ? { x: -a.x, z: -a.z } : a; }
        const across = dx * side.x + dz * side.z, along = dx * side.z - dz * side.x; goal = Math.max(0, t.r * (1 - (along / L) ** 2) - across); if (across < -t.r) goal = 0;
      }
      const k = goal ? was && dt > 0 ? 1 - Math.exp(-dt * C.trunkOut) : 1 : 1 - Math.exp(-dt * C.trunkBack), gx = goal ? side.x * goal : 0, gz = goal ? side.z * goal : 0; off.x += (gx - off.x) * k; off.z += (gz - off.z) * k; if (!goal && Math.hypot(off.x, off.z) < .004) off.x = off.z = 0;
      (was ??= {}).x = x; was.z = z; return off;
    },
  };
}
