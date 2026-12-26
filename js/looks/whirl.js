// THE SPIN AS THE EYE SEES IT, for a body made to be seen from close behind (`near` in js/models.js). The game turns the hero at one steady speed and stops
// dead; his recorded move lasts one turn. The owner (Dec 25): "slow the animation down but speed up the body". So his move is stretched over the whole spin
// (`fit`), and the drawn body turns on its own clock: it winds up against the turn, flies around faster than the game does, slows into the last heavy
// blow and stops where he looked when he began. Looks only: hits, their times and his way stay as they are.
const GAME = 18, MORE = 6, WIND = .42, SETTLE = 9;          // turns of the game in radians a second (js/game/heroUpdate.js) · at least this much more turning in one spin · how far he winds up · how fast he settles
const soft = k => (k = Math.min(1, Math.max(0, k))) * k * (3 - 2 * k), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
// the share of all turning that is done at u = 0..1 of the spin: soft start, even in the middle, slow at the end
const SPEED = u => soft((u - .035) / .13) * (1 - .86 * soft((u - .74) / .24)), N = 64, SUM = [0]; for (let i = 1; i <= N; i++) SUM[i] = SUM[i - 1] + SPEED((i - .5) / N) / N;
const done = u => { const x = Math.min(1, Math.max(0, u)) * N, i = Math.min(N - 1, Math.floor(x)); return (SUM[i] + (SUM[i + 1] - SUM[i]) * (x - i)) / SUM[N]; };
export function whirl(mdl, spin, dt, player) {
  const w = mdl.whirl ??= { on: false, t: 9, long: 0, was: 0, off: 0 }, inst = mdl.body.children[0], on = spin > 0;
  if (on && (!w.on || spin > w.was + .05)) { const left = w.on ? w.off : 0; w.t = 0; w.long = spin + dt; w.start = wrap(left); const all = GAME * w.long; w.all = Math.ceil((all + MORE) / (2 * Math.PI)) * 2 * Math.PI; w.fresh = true; }          // longer than a moment ago = he spins once more
  if (!on && w.on) { const whole = w.t >= w.long - .06; if (whole && player) { player.rotation.y += wrap(w.all - GAME * (w.t + dt))/* the game has turned him once more in this very frame */; w.off = 0; } else w.off = wrap(w.off); w.from = w.off; w.push = whole ? 3.2 : 0; w.t = 0; }
  w.on = on; w.was = spin; w.t += dt;
  if (on) { const u = w.t / w.long; w.off = w.start * (1 - soft(u * 3)) + w.all * done(u) - GAME * w.t - WIND * Math.sin(Math.PI * Math.min(1, u / .13)) * (u < .13 ? 1 : 0); }
  else if (w.t < 1.2) w.off = (w.from + w.push * w.t) * Math.exp(-SETTLE * w.t); else w.off = 0;
  if (inst.rotation.y !== w.off) inst.rotation.y = w.off;
}
// his move takes exactly as long as the spin does, however long that is
export function fit(mdl, A) { const w = mdl.whirl; if (!w.fresh && A.isRunning()) return; if (w.fresh) { w.fresh = false; A.reset(); A.setLoop(2200, 1); A.clampWhenFinished = true; A.setEffectiveTimeScale(A.getClip().duration / w.long); A.play(); } }          // 2200 = LoopOnce
