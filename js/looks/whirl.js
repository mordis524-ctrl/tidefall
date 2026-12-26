// THE SPIN HAS A BEGINNING AND AN END: the game turns the hero at one steady speed and stops dead, like a toy on a plate. For a body seen from close
// behind (`near` in js/models.js) only the drawn body lags at first (he winds up), catches up, and runs on a little past the end before he settles.
// Looks only: his real direction, the hits and their times stay as they are.
const FAST = 18, LAG = 7.5, END = 8.5;          // turns of the game in radians a second (js/game/heroUpdate.js); how fast lag and overrun are made up for
export function whirl(mdl, spin, dt) {
  const w = mdl.whirl ??= { on: false, t: 9 }, inst = mdl.body.children[0], on = spin > 0; if (on !== w.on) { w.on = on; w.t = 0; } w.t += dt; if (w.t > 2) { if (inst.rotation.y) inst.rotation.y = 0; return; }
  inst.rotation.y = (on ? -1 : 1) * FAST * w.t * Math.exp(-w.t * (on ? LAG : END));
}
