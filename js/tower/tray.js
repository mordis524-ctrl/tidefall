// THE TRAY of floor 7, pure numbers (no page, runs in node): everything that stands on it has a weight, it tips toward where the weight is, and what isn't the hero slides that way.
//   const tray = createTray(TRAY)    tray.update(dt, [{ x, z, w }, ...], lean) -> tray.x, tray.z = how far it tips toward +x and +z, in degrees
//   tray.slide() -> [vx, vz] meters per second for everything that slides     tray.k = 0 level .. 1 as far as it goes     tray.over = seconds at the end of its tether
//   tray.hold(seconds)  Anatole has heard you, and holds it level
export function createTray(D) {
  const t = {
    x: 0, z: 0, k: 0, over: 0, held: 0, stiff: [].concat(D.stiff)[0],
    reset() { t.x = t.z = t.k = t.over = t.held = 0; }, hold(s) { t.held = s; },
    update(dt, bodies, lean = [0, 0]) {
      let x = 0, z = 0; for (const b of bodies) { x += b.w * b.x; z += b.w * b.z; } x = x / t.stiff + lean[0]; z = z / t.stiff + lean[1]; t.held = Math.max(0, t.held - dt); if (t.held > 0) x = z = 0;
      const l = Math.hypot(x, z), c = l > D.most ? D.most / l : 1, q = 1 - Math.exp(-dt * (t.held > 0 ? 1.6 : D.lazy)); t.x += (x * c - t.x) * q; t.z += (z * c - t.z) * q; t.k = Math.min(1, Math.hypot(t.x, t.z) / D.most); t.over = t.k > D.brim ? t.over + dt : Math.max(0, t.over - dt * 2);
    },
    slide() { const l = Math.hypot(t.x, t.z); if (l < D.grip) return [0, 0]; const v = D.slide * (1 - D.grip / l); return [t.x * v, t.z * v]; },
  };
  return t;
}
