// THE SQUEEZE, seen from Bellwake's side: a crack in the crags at the north-eastern rim, behind a curtain of hanging blossom. The only way into the
// Dandledown. Pure numbers: the walking rules (js/zones/bellwake.js) and the looks (js/bellwake/pass.js) both read them.
export const PASS = { path: [[97, -80], [99.5, -88], [98.5, -98], [101.5, -108], [101, -120]], half: 2.35, curtain: 1, go: -115.5, back: [98.6, -92], land: 'bloomland', first: 'bellwake' };
export function passSide(x, z) {      // [meters off the middle line, meters along it] or null when far away
  if (x < 84 || x > 118 || z > -74 || z < -126) return null; const P = PASS.path; let m = 1e9, at = 0, run = 0;
  for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, d] = P[i], l = Math.hypot(c - a, d - b), t = Math.min(1, Math.max(0, ((x - a) * (c - a) + (z - b) * (d - b)) / l / l)), q = Math.hypot(x - a - (c - a) * t, z - b - (d - b) * t); if (q < m) { m = q; at = run + l * t; } run += l; }
  return [m, at];
}
export const inPass = (x, z) => { const s = passSide(x, z); return !!s && s[0] < PASS.half && s[1] > 5 && z > -119.5; };
// SQUEEZE: the rock left of the crack stands on ground one could walk on before
const CRAG = [[90.3, -107], [89.1, -99], [88.3, -92.5], [89.3, -87], [92.2, -84.3], [94.7, -84.2], [95.9, -85.6], [95.9, -107]];
export const inCrag = (x, z) => { let c = false; if (x < 88 || x > 96 || z > -84 || z < -107) return c; for (let i = 0, j = CRAG.length - 1; i < CRAG.length; j = i++) { const [a, b] = CRAG[i], [u, v] = CRAG[j]; if ((b > z) !== (v > z) && x < (u - a) * (z - b) / (v - b) + a) c = !c; } return c; };
export const nearPass = (x, z) => { const s = passSide(x, z); return !!s && s[0] < 9 && s[1] > 3; };
// walking through one end puts you at the other: a note for the next page
const NOTE = 'tf_pass';
export const leaveNote = from => { try { sessionStorage.setItem(NOTE, from); } catch { /* private window */ } };
export const takeNote = from => { try { const v = sessionStorage.getItem(NOTE); if (v === from) { sessionStorage.removeItem(NOTE); return true; } } catch { /* private window */ } return false; };
export const hasNote = from => { try { return sessionStorage.getItem(NOTE) === from; } catch { return false; } };
