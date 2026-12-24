// The rules of the sharpness that adjusts itself. Pure: times in, a step out, so tools/speed/check-sharp.mjs can play whole evenings with it.
//   const s = createAutoSharp()    s.frame(ms, now, free) once per picture; free = false: nothing may change now (a boss enters, a menu)
//   s.step  0 = full, up to steps.length - 1         returns true when the step changed
import { SHARP } from '../data/sharpness.js';

export function createAutoSharp(K = SHARP) {
  let step = 0, skip = K.settle, times = [], badRow = 0, calmFrom = 0, before = 0, trial = null, block = 0, wait = K.again, upWait = K.calm, upAt = -1e9;
  const last = K.steps.length - 1, mid = a => [...a].sort((x, y) => x - y)[a.length >> 1];
  function go(to, now) { step = to; skip = K.settle; times = []; badRow = 0; calmFrom = now; return true; }
  function frame(ms, now, free = true) {
    if (!(ms > 0) || ms > K.hiccup) return false;
    if (!free) { times = []; badRow = 0; calmFrom = now; return false; }
    if (skip > 0) { skip--; return false; }
    times.push(ms); if (times.length < K.look) return false;
    const m = mid(times), late = times.filter(t => t > K.late).length / times.length; times = [];
    if (trial) {   // did the last step down help?
      trial.looks.push(m); if (trial.looks.length < 2) return false;
      const better = 1 - Math.min(...trial.looks) / before, t = trial; trial = null;
      if (better < K.helps && step < last) { trial = { from: t.from, looks: [] }; return go(step + 1, now); }   // many screens only show 60 or 30: one step may not be enough to reach the next
      if (better < K.helps) { block = now + wait; wait = Math.min(K.longest, wait * 2); return go(t.from, now); }
      wait = K.again; calmFrom = now; return false;
    }
    if (late > K.bad) {
      calmFrom = now; badRow++;
      if (badRow >= K.badLooks && step < last && now >= block) {
        if (now - upAt < 6) upWait = Math.min(K.longest, upWait * 2.5);   // the last step up was too much
        before = m; trial = { from: step, looks: [] }; return go(step + 1, now);
      }
    } else {
      badRow = 0; if (late > K.good) calmFrom = now;
      if (step > 0 && now - calmFrom >= upWait) { upAt = now; return go(step - 1, now); }
    }
    return false;
  }
  return { frame, get step() { return step; }, get share() { return K.steps[step]; }, reset(now = 0) { trial = null; go(0, now); } };
}
