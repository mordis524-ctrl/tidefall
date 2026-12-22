// CO-OP PLAYBACK (pure: no page, no Three.js): the guest watches the host's fight a moment late, so positions can glide
// between the 20 pictures a second and every event lines up with what is on screen.
import { COOP } from '../data/coop.js';
const N = COOP.net;

export function createPlayback() {
  const late = [];               // how late the last packets came, compared with their own clock
  let offset = null, buffer = N.buffer, shots = [], queue = [], seq = -1, time = 0;
  function heard(t, now) {
    late.push(now - t); if (late.length > 60) late.shift();
    const min = Math.min(...late), sorted = [...late].sort((a, b) => a - b), high = sorted[Math.floor((sorted.length - 1) * .95)];
    if (offset === null || Math.abs(min - offset) > .5) offset = min;
    const want = Math.max(N.buffer, Math.min(N.bufferMax, high - min + 1 / N.snapshots));
    buffer += (want - buffer) * (want > buffer ? .25 : .02);
    offset += (min - offset) * .1;
  }
  return {
    picture(t, n, data, now) { heard(t, now); if (n <= seq) return; seq = n; shots.push({ t, data }); if (shots.length > 40) shots.shift(); },
    event(t, e, now) { heard(t, now); queue.push({ t, e }); },
    // the host time on screen right now; never runs backwards
    tick(now) { if (offset === null) return time; const t = now - offset - buffer; time = Math.max(time, t); while (shots.length > 2 && shots[1].t <= time) shots.shift(); return time; },
    due() { const out = []; while (queue.length && queue[0].t <= time + 1e-6) out.push(queue.shift().e); return out; },
    // pull one kind of event forward (a kill the guest already sees at zero health)
    early(test) { const out = []; queue = queue.filter(q => test(q.e) ? (out.push(q.e), false) : true); return out; },
    // the two pictures around the current time and how far between them we are
    around() { if (!shots.length) return null; const a = shots[0], b = shots[1] || a, k = b === a ? 1 : Math.max(0, Math.min(1.25, (time - a.t) / Math.max(.001, b.t - a.t))); return { a: a.data, b: b.data, k, t: k >= 1 ? b.t : a.t, now: k >= 1 ? b.data : a.data }; },
    get latest() { return shots.at(-1)?.data || null; },
    get buffer() { return buffer; },
    reset() { shots = []; queue = []; seq = -1; late.length = 0; offset = null; time = 0; buffer = N.buffer; },
  };
}
export const mix = (a, b, k) => a + (b - a) * k;
export const mixAngle = (a, b, k) => { let d = b - a; d = Math.atan2(Math.sin(d), Math.cos(d)); return a + d * k; };
