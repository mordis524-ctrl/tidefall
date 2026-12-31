// A SHORT SCENE without words: one camera place after the other (switch `threeDays`). It lies on the stage of the village attack (js/land/newvale/raid/stage.js): bars, the dark, holding Space to skip.
//   film.play([{ s: seconds, from: [x, y, z], at: [x, y, z], to, atTo, hero: true, blend: k => 0..1, begin(), run(t, k, dt) }, ...], done, { skip, bars })      heights are true ones; blend 1 = the game's own camera
import { lookFrom } from '../../land/newvale/raid/stage.js';
const soft = k => k * k * (3 - 2 * k), mix = (a, b, k) => a.map((v, i) => v + ((b || a)[i] - v) * k);
export function createFilm({ stage, player }) {
  let list = null, n = 0, t = 0, over = null, begun = false;
  const pose = (s, k) => { const e = s.even ? k : soft(k), f = mix(s.from, s.to, e), a = mix(s.at, s.atTo, e); return lookFrom([f[0], f[2]], f[1], [a[0], a[2]], a[1]); };
  const me = {
    get on() { return !!list; }, get n() { return n; }, play(shots, done, { skip = true, bars = true } = {}) { list = shots; n = 0; t = 0; over = done; begun = false; stage.start(skip, !bars); show(0); },
    update(dt) { if (!list) return; if (stage.skipped()) { for (; n < list.length; n++) { if (!begun) list[n].begin?.(); begun = false; list[n].skip?.(); } return end(); } const s = list[n]; t += dt; show(dt); if (t >= s.s) { t = 0; begun = false; if (++n >= list.length) end(); else show(0); } },
    stop() { if (list) { list = null; stage.end(); } },
  };
  function show(dt) { const s = list?.[n]; if (!s) return; if (!begun) { begun = true; s.begin?.(); } const k = Math.min(1, t / s.s); s.run?.(t, k, dt); stage.look(pose(s, k), s.blend?.(k) || 0); if (s.hero) player.visible = true; }
  function end() { const f = over; list = over = null; stage.end(); f?.(); }
  return me;
}
