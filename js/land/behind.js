// Does a hill stand in front of it? Asks the ground itself. Pure: no three.js. Used by js/openCamera/hide.js and js/land/bloom/farPuffs.js.
// Careful on purpose: a line must be a good bit under the ground, so nothing pops up late when he walks over a crest.
export const UNDER = 1.2;
// true = somewhere on the way from the eye to (x, y, z) the ground is above that line. stop = meters before the end that don't count
export const behindHill = H => (ex, ey, ez, x, y, z, stop) => { const dx = x - ex, dz = z - ez, L = Math.hypot(dx, dz), end = L - stop; for (let d = 4; d < end; d += d < 40 ? 2.5 : 5) { const k = d / L; if (H.groundAt(ex + dx * k, ez + dz * k) - UNDER > ey + (y - ey) * k) return true; } return false; };
