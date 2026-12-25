// OPEN CAMERA, how he runs: weight. He needs a moment to reach his speed and to stop, plants his feet when he turns around, walks when the stick is only
// pushed a little, runs faster after a while when nobody is near, and leans into it. Pure: no page, no three.js (tools/open/move.mjs).
//   const run = createMove();  run.step(dt, want, { calm, share })   want = { x, z } a unit direction or null, share = how far the stick is pushed (0..1)
//   run.dir   the way he goes (unit) or null       run.pace   share of his normal speed       run.lean   { side, ahead } in degrees
import { MOVE as M } from '../data/openCombat.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function createMove() {
  let vx = 0, vz = 0, ran = 0, side = 0, ahead = 0, pace = 0, was = null; const dir = { x: 0, z: 1 };
  const me = {
    dir: null, get pace() { return pace; }, lean: { side: 0, ahead: 0 }, get ran() { return ran; },
    stop() { vx = vz = pace = ran = 0; me.dir = null; },
    step(dt, want, { calm = true, share = 1, free = 1 } = {}) {
      const push = clamp((share - M.walkTo) / (M.runFrom - M.walkTo), 0, 1), walk = M.walk + (1 - M.walk) * push * push * (3 - 2 * push);
      ran = want && calm && push >= 1 && free > .9 && pace > .9 ? ran + dt : 0; const top = walk + (ran > M.sprintAfter ? (M.sprint - 1) * Math.min(1, (ran - M.sprintAfter) / M.sprintIn) : 0);
      const tx = want ? want.x * top : 0, tz = want ? want.z * top : 0; let dx = tx - vx, dz = tz - vz; const far = Math.hypot(dx, dz), old = Math.hypot(vx, vz), ox = vx, oz = vz;
      const most = dt / (want ? M.start : M.stop); if (far > most) { dx *= most / far; dz *= most / far; } vx += dx; vz += dz;
      if (want && old < .05) { const k = Math.max(Math.hypot(vx, vz), Math.min(top, M.first)); vx = want.x * k; vz = want.z * k; }          // the first step comes at once
      pace = Math.hypot(vx, vz); if (pace < .04 && !want) { vx = vz = pace = 0; } me.dir = pace > 0 ? (dir.x = vx / pace, dir.z = vz / pace, dir) : null;
      // leaning: into the turn, forward when he picks up speed, back when he brakes
      const along = dt > 0 ? (pace - old) / dt * M.start : 0, a = me.dir ? Math.atan2(dir.x, dir.z) : was ?? 0, turn = was === null || !me.dir || old < .2 ? 0 : Math.atan2(Math.sin(a - was), Math.cos(a - was)) / Math.max(dt, 1e-4); was = me.dir ? a : null;
      const goS = clamp(turn * pace * M.turnLean, -M.leanSide, M.leanSide), goA = clamp(along, -1, 1) * (along > 0 ? M.leanStart : M.leanStop) + pace * pace * M.leanRun;
      side += (goS - side) * (1 - Math.exp(-dt * M.leanIn)); ahead += (goA - ahead) * (1 - Math.exp(-dt * M.leanIn)); me.lean.side = side; me.lean.ahead = ahead; return me;
    },
  };
  return me;
}
