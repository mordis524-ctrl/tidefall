// Checks the open camera without a browser: it runs him over the whole Dandledown and looks at every step.  node tools/open/rig.mjs
import { BLOOMLAND as land } from '../../js/data/land/bloomland.js'; import { bakeHeights } from '../../js/land/heights.js';
import { createRig } from '../../js/openCamera/rig.js'; import { createSolid } from '../../js/openCamera/solid.js'; import { CAMERA as C } from '../../js/data/openCamera.js';
const H = bakeHeights(land), solid = createSolid({ land, H, mill: true }), height = (x, z, y) => solid(x, z, false, y), dt = 1 / 60; let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
let inside = 0, hidden = 0, steps = 0, close = 0, jumps = 0, worst = 0, pumps = 0, sum = 0;
for (let n = 0; n < 160; n++) {
  let x, z; do { x = -175 + 350 * R(); z = -195 + 330 * R(); } while (!H.walk(x, z, null, null) || H.clearAt(x, z) < 1);
  const rig = createRig(height); rig.look(R() * 360, 13); let a = R() * 6.28, y = H.groundAt(x, z), was = null, wayUp = 0, last = 0, turn = 0;
  for (let i = 0; i < 480; i++) {
    if (i % 90 === 0) { a += (R() - .5) * 2.6; turn = R() < .5 ? 0 : (R() - .5) * 200; } const vx = Math.sin(a) * 6.5, vz = Math.cos(a) * 6.5, nx = x + vx * dt, nz = z + vz * dt;
    let mx = 0, mz = 0; if (H.walk(nx, nz, null, { x, z })) { x = nx; z = nz; mx = vx; mz = vz; } else a += .3; y += (H.heightAt(x, z) - y) * (1 - Math.exp(-dt * 9)); if (turn) rig.turn(turn * dt, 0);
    const o = rig.step(dt, { x, y, z, vx: mx, vz: mz }); steps++; sum += o.dist; if (o.y < height(o.x, o.z) + .2) inside++; if (o.dist < 3) close++;
    for (let k = .15; k < .95; k += .1) { const X = x + (o.x - x) * k, Z = z + (o.z - z) * k, Y = y + 1.6 + (o.y - y - 1.6) * k; if (height(X, Z) > Y) { hidden++; break; } }
    if (was) { const d = Math.hypot(o.x - was.x, o.y - was.y, o.z - was.z) / dt; worst = Math.max(worst, d); if (d > 45) jumps++; const s = Math.sign(o.dist - was.dist) * (Math.abs(o.dist - was.dist) > .02); if (s && s !== last) { if (i - wayUp < 30 && last) pumps++; wayUp = i; last = s; } }
    was = { ...o };
  }
}
const pc = v => (v / steps * 100).toFixed(2) + '%'; console.log(`${steps} pictures: inside the ground ${inside}, hero hidden ${pc(hidden)}, closer than 3 m ${pc(close)}, average distance ${(sum / steps).toFixed(2)} m, jumps ${jumps} (fastest ${worst.toFixed(0)} m/s), in-and-out within half a second ${pumps}`);
// looking up from flat ground: it slides in and stays above it
{ const rig = createRig(() => 0); for (let i = 0; i < 200; i++) { rig.turn(0, -.4); rig.step(dt, { x: 0, y: 0, z: 0 }); } console.log('looking all the way up on flat ground: distance', rig.out.dist.toFixed(2), 'height', rig.out.y.toFixed(2), 'pitch', rig.out.pitch.toFixed(0), 'view', rig.out.fov.toFixed(0)); for (let i = 0; i < 300; i++) { rig.turn(0, .6); rig.step(dt, { x: 0, y: 0, z: 0 }); } console.log('all the way down: distance', rig.out.dist.toFixed(2), 'pitch', rig.out.pitch.toFixed(0)); }
// a wall behind him: closer, not through it
{ const rig = createRig((x, z) => z > 3 ? 30 : 0); for (let i = 0; i < 120; i++) rig.step(dt, { x: 0, y: 0, z: 0 }); console.log('a wall 3 m behind him: the camera at z', rig.out.z.toFixed(2)); }
process.exit(inside ? 1 : 0);
