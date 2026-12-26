// OPEN CAMERA, what makes his body soft: springs that lie on top of every move he has (standing, running, hitting, skills). His head and chest turn first and
// the rest follows; when he starts, stops or bends off, shoulders and arms arrive a moment later and swing out; a blow that lands or hits him goes through his back.
// Pure: no page, no three.js (tools/open/move.mjs). It works with any body that has these bones, so a new hero gets it for nothing.
//   const sway = createSway();   sway.step(dt, { ahead, side, turn, spin, calm })     sway.jolt({ yaw, pitch, roll })
//   ahead, side   how his speed changes, along the way he faces and to his left, m/s²       turn   degrees he still has to turn to where he wants to go
//   spin          how fast he turns right now, degrees a second                             calm   0 free .. 1 a swing is on: then the back obeys the swing
//   sway.out[bone] = [yaw, pitch, roll] in degrees, as he stands: left +, forward +, toward his right side +
import { SWAY as S } from '../data/openCombat.js';
const clamp = (v, m) => Math.max(-m, Math.min(m, v));

function spring({ beats, loose }) {          // beats = swings a second, loose = 1 stops dead, .3 swings out for a while
  const w = beats * Math.PI * 2; let x = 0, v = 0;
  return { get x() { return x; }, kick(k) { v += k * w; }, step(dt, to) { for (let left = dt; left > 1e-6;) { const h = Math.min(left, 1 / 120); v += (w * w * (to - x) - 2 * loose * w * v) * h; x += v * h; left -= h; } return x; }, reset() { x = v = 0; } };
}
export function createSway() {
  const look = spring(S.look), pitch = spring(S.back), roll = spring(S.back), yaw = spring(S.back), armP = spring(S.arms), armR = spring(S.arms), armY = spring(S.arms), all = [look, pitch, roll, yaw, armP, armR, armY], out = {};
  for (const b of Object.keys(S.share)) out[b] = [0, 0, 0];
  return {
    out,
    step(dt, { ahead = 0, side = 0, turn = 0, spin = 0, calm = 0 }) {
      dt = Math.min(dt, .1); const free = 1 - calm * S.obey;
      const l = look.step(dt, clamp(turn * S.lead, S.leadMost) * (1 - calm)), p = pitch.step(dt, clamp(-ahead * S.pitch, S.most) * free), r = roll.step(dt, clamp(side * S.roll, S.most) * free), y = yaw.step(dt, clamp(-spin * S.drag, S.most) * free);
      const ap = armP.step(dt, clamp(-ahead * S.armPitch, S.armMost) * free), ar = armR.step(dt, clamp(side * S.armRoll, S.armMost) * free), ay = armY.step(dt, clamp(-spin * S.armDrag, S.armMost) * free);
      for (const [b, [kl, kb, ka]] of Object.entries(S.share)) { const o = out[b]; o[0] = l * kl + y * kb + ay * ka; o[1] = p * kb + ap * ka; o[2] = r * kb + ar * ka; }
      return out;
    },
    jolt({ yaw: a = 0, pitch: b = 0, roll: c = 0 }) { yaw.kick(a); pitch.kick(b); roll.kick(c); armY.kick(a * .8); armP.kick(b * .8); },
    reset() { for (const s of all) s.reset(); },
  };
}
