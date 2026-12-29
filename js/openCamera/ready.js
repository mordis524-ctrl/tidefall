// SWORD HOLD (switch `swordHold`): how he stands with a weapon. Enemies near, or a blow just now: knees bent, blade up (`ready`). Nobody there: calm (`calm`).
// Both come out of the free move pack (tools/heroes/ready_moves.py, assets/models/open/solar_ready.json) and are laid over his standing by js/openCamera/body.js, like his walk.
//   const R = createReady(O);   const k = R.step(d, free)   free = he stands and nothing else has his body.   R.now = [[clip, second, how much]...], R.k = how much of his standing it takes
import { STAND } from '../data/swordHold.js';

const soft = x => x * x * (3 - 2 * x);
export function createReady(O) {
  let k = 0, war = 0, t = 0, left = 0, look = 0, near = false;
  return {
    get k() { return soft(k); }, get war() { return soft(war); }, get near() { return near; },
    struck() { left = STAND.keep; },
    step(d, free, clips) {
      if ((look -= d) <= 0) { look = .2; near = O.foes(near ? STAND.leave : STAND.near).length > 0; } if (near) left = Math.max(left, STAND.after); else left = Math.max(0, left - d);
      war = Math.max(0, Math.min(1, war + (left > 0 ? d / STAND.up : -d / STAND.down))); k = Math.max(0, Math.min(1, k + (free && clips.ready && clips.calm ? d / STAND.in : -d / STAND.out))); t += d; return this.k;
    },
    at(c) { return t % c.long; },
  };
}
