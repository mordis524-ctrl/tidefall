// STRINGS AND THE PLAIN HIT, the same for every brain in js/boss/ (numbers: js/data/bossFair.js). Rules only, looks through `looks`.
// Everything here does nothing when a kit has no `strings` (switch `fairFights` off): then the old timing counts.
import { FAIR } from '../data/bossFair.js';

// STRINGS: what follows a move, and the opening after the last one.
//   lead(kind, phase)    a new move begins: picks what follows it        next(near)   the next move, or null when the string is over
//   over(e, phase, open) after a move: goes on, or rests. open = the move ended in free hits, so his opening has already been
export function createStrings(K, rand) {
  let queue = [], ran = 0;
  const on = !!K.strings;
  return {
    on, get busy() { return queue.length > 0; },
    lead(kind, ph) { ran = 1; if (!on) return; const all = K.strings[ph]?.[kind]; queue = all ? [...all[Math.floor(rand(0, all.length - .001))]] : []; },
    // a plain hit follows only while the hero is still close: a miss by him is your turn
    next(near) { const m = queue[0]; if (!m || (m === 'melee' && !near)) { queue = []; return null; } queue.shift(); ran++; return m; },
    over(e, ph, open) {
      e.gcd = K.pause[ph]; e.more = false; if (!on) return;   // e.more: this string goes on (CO-OP: he only turns to the other hero between two strings, js/coop/aggro.js)
      if (open) { queue = []; return; }
      if (queue.length) { e.gcd = FAIR.gap; e.more = true; return; }
      if (ran > 1) this.rest(e, ph);
    },
    rest(e, ph) { ran = 0; e.more = false; e.gcd = e.rest = K.rest[ph]; },
    clear() { queue = []; ran = 0; },
  };
}

// THE PLAIN HIT: an arc on the floor, a step toward the hero, then the blow. Both browsers of a co-op game run `show` and `update`,
// and each checks its own hero.
export function createSwings(K, { looks, sfx, shake, hurt, me, jumping, canStand }) {
  const m = K.melee, list = [], half = m.arcDeg ? m.arcDeg * Math.PI / 360 : 0;
  return {
    list,
    // where the blow will land and how long he winds up: [x, z, angle, seconds]
    aim(e, at, again) {
      const x = e.g.position.x, z = e.g.position.z, d = Math.hypot(at.x - x, at.z - z) || 1, ux = (at.x - x) / d, uz = (at.z - z) / d;
      let s = Math.min(m.step, Math.max(0, d - 1.9)); if (!canStand(x + ux * s, z + uz * s)) s = 0;
      return [x + ux * s, z + uz * s, Math.atan2(ux, uz), again ? m.again : m.windup];
    },
    show(x, z, ang, windup, level) {
      const on = looks.draped?.(x, z, m.range, ang) || {};
      looks.play(m.look, x, z, { facing: ang, level, ground: on.ground, overrides: { shape: 'cone', length: m.range, span: half * 2, duration: windup, ...(on.drape && { drape: on.drape }) } });
      list.push({ x, z, ang, t: windup });
    },
    // the step: moves p toward the spot during the first part of the wind-up
    walk(a, p, dt) { const dx = a.x - p.x, dz = a.z - p.z, d = Math.hypot(dx, dz); if (d < .02) return; const k = Math.min(1, m.step / (a.windup * .55) * dt / d); p.x += dx * k; p.z += dz * k; },
    update(dt, damage) {
      for (let i = list.length - 1; i >= 0; i--) {
        const s = list[i]; if ((s.t -= dt) > 0) continue; list.splice(i, 1);
        sfx('slam', { volume: .45 }); shake(.12);
        if (!jumping() && this.reaches(s, me().x, me().z)) hurt(damage());
      }
    },
    reaches(s, x, z) { const dx = x - s.x, dz = z - s.z, d = Math.hypot(dx, dz), q = Math.atan2(dx, dz) - s.ang; return d < m.range && (d < 1.1 || Math.abs(Math.atan2(Math.sin(q), Math.cos(q))) < half); },
    clear() { list.length = 0; },
  };
}
