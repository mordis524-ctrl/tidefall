// HOUSES ONE WALKS INTO: one rule for every house in every land (the owner, Dec 27). Houses only: dungeons and caves keep their own cameras. Pure.
// Notes and how to give a new house all of it: docs/OPEN_CAMERA.md, "Inside houses". Code: js/house/.
//
// A house is a piece of data in `land.houses`:
//   { id, at: [x, z] its zero in the land, turn: 0 (radians), foot: height of its floor,
//     x: [from, to], z: [from, to]   the middle of its outer walls, seen from its zero
//     high: how high the walls are, walls: [{ along: 'x' | 'z', from, to, at }, ...]   outer and inner walls,
//     doors: [{ wall: which of them, from, to, high }]   the doors to the outside
//     round: 3.98          a round house: how far the middle of its wall is from its zero. Its four walls are quarters, x and z the box around it
//     here: () => true     only if this says so is somebody in it: for a room with another floor above it
//     noWeapons: true }              (js/places/calm.js: true unless it says false)
export const HOUSE_VIEW = {
  lowest: 1.75,                     // furniture up to this height never disappears (the owner, Dec 28: the shop's counter was gone when he came close)
  far: .80,                         // the camera stands this share of its normal way behind him
  low: 11, slope: .46, bend: .00105,        // and higher: looking all the way up it is still `low` degrees above him; the rest of his hand's way is squeezed in above that, so it never gets stuck
  settle: 2.6,                      // how quickly it moves to that place and back (share per second, soft)
  leave: .35,                       // he is out when he stands this far outside the middle of the wall. On the way in the middle counts: nothing flips back and forth on the threshold
  free: 1.4,                        // the house is whole and solid again when the way from him to the camera is this far away from it (nearer, its wall would push the camera at once)
  door: 3,                          // this near to a door the same counts already, as long as the camera stands in the open
  wall: .32, roof: .45, thing: .22, dark: .5,       // seconds until a wall, the roof, a piece of furniture is gone, and until the land outside is dark
  near: [.75, 1.25],                // a wall goes when the camera is this close to it (meters), and comes back when it is this far inside again
  aside: [1.1, 2],                  // the same for the ends of an inner wall
  hero: .3, high: [.95, 1.62], knees: [.45, 1.2],      // what has to be free: his chest and head, this far to both sides. His knees too when the piece is taller than the second number
  loose: [.12, .32],                // furniture goes when it is this close to the line of sight, and comes back at the second number
  color: '#120e1d',                 // the calm dark outside
};
// a spot of the land, seen from the house
export function toHouse(h, x, z, out = {}) { const c = Math.cos(h.turn || 0), s = Math.sin(h.turn || 0), u = x - h.at[0], v = z - h.at[1]; out.x = u * c - v * s; out.z = u * s + v * c; return out; }
const spot = {};
export function inHouse(h, x, z, grow = 0) { toHouse(h, x, z, spot); if (h.round) return Math.hypot(spot.x, spot.z) < h.round + grow; return spot.x > h.x[0] - grow && spot.x < h.x[1] + grow && spot.z > h.z[0] - grow && spot.z < h.z[1] + grow; }
// the house somebody stands in. was = the one he stood in a moment ago
export function houseAt(houses, x, z, was = null) { const on = h => !h.here || h.here(); if (was && on(was) && inHouse(was, x, z, HOUSE_VIEW.leave)) return was; for (const h of houses || []) if (on(h) && inHouse(h, x, z)) return h; return null; }
// how far the player's hand has turned the view up or down -> how far it is turned indoors
export const pitchIn = p => { const u = Math.max(0, p + 25); return HOUSE_VIEW.low + u * HOUSE_VIEW.slope + u * u * HOUSE_VIEW.bend; };
export const outer = (h, w) => (w.along === 'x' ? h.z : h.x).some(v => Math.abs(v - w.at) < .05);

// Which walls have to go: `eye` and `me` seen from the house, `was` = is it going or gone already, `inside` = he is in the house
export function wallGoes(h, w, eye, me, was, inside) {
  const V = HOUSE_VIEW, i = was ? 1 : 0, a = w.along === 'x' ? 'z' : 'x', b = w.along, c = eye[a] - w.at, m = me[a] - w.at;
  if (inside && outer(h, w)) { const way = Math.sign(w.at - (a === 'x' ? h.x[0] + h.x[1] : h.z[0] + h.z[1]) / 2) || 1; return c * way > -V.near[i]; }
  const side = Math.sign(m) || 1, room = V.aside[i]; if (Math.abs(c) < .5 && eye[b] > w.from - .5 && eye[b] < w.to + .5) return true;          // the camera stands in it
  if (c * side > (was ? .4 : 0)) return false; const t = Math.min(1, Math.max(0, m / ((m - c) || 1e-6))), p = me[b] + (eye[b] - me[b]) * t; return p > w.from - room && p < w.to + room;
}
// Does a box stand in the line from the camera to him? Both with heights over the floor
export function boxBetween(q, eye, x, y, z, grow) {
  let lo = 0, hi = .97; for (const [e, t, a, b] of [[eye.x, x, q.x0, q.x1], [eye.z, z, q.z0, q.z1], [eye.y, y, q.y0, q.y1]]) { const d = t - e, A = a - grow, B = b + grow; if (Math.abs(d) < 1e-6) { if (e < A || e > B) return false; continue; } let u = (A - e) / d, v = (B - e) / d; if (u > v) [u, v] = [v, u]; lo = Math.max(lo, u); hi = Math.min(hi, v); if (lo > hi) return false; } return true;
}
