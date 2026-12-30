// CAST LOOK: bigger eyes and bolder brows on the model somebody already has. The skin around them is stretched once, when the model has been loaded: no new file,
// no new skeleton, nothing to do later. `aBrow` marks the brows, js/looks/castPaint.js makes them darker. Numbers: js/data/castLook.js.
import * as THREE from 'three';

const soft = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
export function reshape(mesh, F) {
  const g = mesh.geometry, P = g.attributes.position, n = P.count, brow = new Float32Array(n); if (g.attributes.aBrow) return;
  for (let i = 0; i < n; i++) {
    if (P.getZ(i) < F.front) continue; let x = P.getX(i), y = P.getY(i), dx = 0, dy = 0; const E = F.eyes, B = F.brows;
    for (const [ex, ey] of E.at) { const u = x - ex, v = y - ey, r = Math.hypot(u / E.half[0], v / E.half[1]); if (r >= E.reach) continue; const k = 1 - soft((r - 1) / (E.reach - 1)); dx += u * (E.wide - 1) * k; dy += v * (E.tall - 1) * k; }
    B.from.forEach((a, s) => {          // how far from the line of the brow, and where along it
      const b = B.to[s], lx = b[0] - a[0], ly = b[1] - a[1], l = Math.hypot(lx, ly), t = ((x - a[0]) * lx + (y - a[1]) * ly) / (l * l), away = (y - a[1]) - ly / lx * (x - a[0]), end = soft((.5 + .22 - Math.abs(t - .5)) / .2), r = Math.abs(away) / B.half; if (end <= 0 || r >= B.reach) return;
      const k = (1 - soft((r - 1) / (B.reach - 1))) * end; dy += (away * (B.thick - 1) + B.up) * k; brow[i] = Math.max(brow[i], (1 - soft((r - 1.2) / 1.2)) * end);
    });
    P.setXY(i, x + dx, y + dy);
  }
  P.needsUpdate = true; g.setAttribute('aBrow', new THREE.BufferAttribute(brow, 1));
}
