// CONTROLLER, who he is after. Pure rules, no page and no game: positions in, one enemy out. Numbers: AIM in js/data/controller.js.
//   const aim = createAim();
//   aim.step({ hero: {x,z}, face: {x,z}, foes, right: {x,z,far}, busy, dt })  -> the chosen enemy or null
//     face = a unit direction (the left stick, else the way he looks)   foes = [{ x, z, r, ref }]   busy = he attacks or casts
//   aim.locked   chosen by hand with the right stick        aim.free   the direction of the right stick when nobody stands there
import { AIM } from '../data/controller.js';

const len = Math.hypot;
export const off = (ax, az, bx, bz) => Math.acos(Math.max(-1, Math.min(1, ax * bx + az * bz))) * 180 / Math.PI;   // degrees between two unit directions

// How well somebody fits: smaller is better. Near counts, and standing where he looks counts.
export function fit(hero, face, foe, A = AIM) {
  const dx = foe.x - hero.x, dz = foe.z - hero.z, d = Math.max(.01, len(dx, dz)), edge = Math.max(0, d - (foe.r || .5));
  const turn = off(dx / d, dz / d, face.x, face.z), k = Math.min(1, edge / A.near);       // right next to him the direction hardly matters
  return edge / A.range + Math.min(1.35, turn / A.cone) * A.side * (.25 + .75 * k) * .5;
}
// From somewhere, in a direction: who is meant? A narrow look first; distance decides between two in the same direction.
export function toward(from, dir, foes, { cone = 65, range = AIM.range, not = null } = {}) {
  let best = null, least = Infinity;
  for (const f of foes) {
    if (f.ref === not) continue; const dx = f.x - from.x, dz = f.z - from.z, d = len(dx, dz); if (d < .05 || d > range) continue;
    const a = off(dx / d, dz / d, dir.x, dir.z); if (a > cone) continue;
    const s = d / range + a / cone * 1.1; if (s < least) { least = s; best = f; }
  }
  return best;
}

export function createAim(A = AIM) {
  let mine = null, lock = 0, held = 0, was = false, free = null;
  return {
    get locked() { return lock > 0 && !!mine; }, get free() { return free; },
    clear() { mine = null; lock = 0; held = 0; free = null; },
    letGo() { lock = 0; },
    step({ hero, face, foes, right = { x: 0, z: 0, far: 0 }, busy = false, dt = .016 }) {
      const at = r => foes.find(f => f.ref === r) || null, far = f => len(f.x - hero.x, f.z - hero.z);
      let now = at(mine); if (!now || far(now) > A.drop) { now = null; mine = null; lock = 0; }
      free = null;
      if (right.far >= A.flick) {
        const n = right.far > 0 ? len(right.x, right.z) : 1, dir = { x: right.x / n, z: right.z / n }; held += dt; let next = null;
        if (!was) next = now ? toward(now, dir, foes, { not: mine, range: A.range }) || toward(hero, dir, foes, { range: A.drop - 1 }) : toward(hero, dir, foes, { range: A.drop - 1 });   // a flick: the next one over in that direction
        else if (held > A.hold) { next = toward(hero, dir, foes, { cone: 40, range: A.drop - 1 }); if (!next) { free = dir; mine = null; now = null; lock = 0; } }                       // held: whoever stands there, or nobody at all
        if (next) { mine = next.ref; now = next; lock = A.lock; }
        was = true; return mine;
      }
      was = false; held = 0;
      if (lock > 0) { lock = busy ? A.lock : lock - dt; if (now) return mine; }
      let best = null, least = Infinity;
      for (const f of foes) { if (far(f) - (f.r || .5) > A.range) continue; const s = fit(hero, face, f, A) - (f.ref === mine ? A.keep : 0); if (s < least) { least = s; best = f; } }
      mine = best?.ref || null; return mine;
    },
  };
}

// Where an ability goes: { x, z }. moves = it carries the hero (then the left stick has a say), reach = how far it goes.
export function spotFor({ hero, face, foe, left = null, free = null, moves = false, reach = AIM.ahead, A = AIM }) {
  const ahead = (d, m) => ({ x: hero.x + d.x * m, z: hero.z + d.z * m });
  if (free) return ahead(free, Math.max(2, reach));
  if (moves && left && foe) { const dx = foe.x - hero.x, dz = foe.z - hero.z, d = len(dx, dz) || 1; if (off(dx / d, dz / d, left.x, left.z) > A.away) return ahead(left, reach); }
  if (moves && left && !foe) return ahead(left, reach);
  return foe ? { x: foe.x, z: foe.z } : ahead(face, Math.min(reach, A.ahead));
}
