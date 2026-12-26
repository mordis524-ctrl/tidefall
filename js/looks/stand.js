
// HOW A HERO STANDS AND RUNS: a very big sword (stance:'big' in NEW_ARMS, js/data/newLooks.js) is held wider, its tip just above the ground.
// A body without the clip IdleBig stands the way it always does. The clips: tools/blender-heroes/rig/stances.py.
// RUNS (switch `heroRuns`): the Rogue and the Warrior run in their own way, with a third run for very big swords (RunOwn, RunBig, made by
// tools/blender-heroes/rig/runs.py; two weapons: DualRunOwn, js/looks/dualWield.js). A body without them keeps the old run.
import { NEW } from '../data/newLooks.js';
import { WEAPONS } from '../weapons.js';
export const START = .30;   // a run starts at this part of the stride: the left foot, in front while standing, has just pushed off
function change(A, k, want, w) {   // one clip takes the place of another, at the same moment and with the same say
  if (!want || A[k] === want) return; const old = A[k], t = old.time / old.getClip().duration, rate = old.getEffectiveTimeScale();
  w ??= old.getEffectiveWeight(); old.setEffectiveWeight(0); A[k] = want; want.reset(); want.enabled = true; want.setLoop(2201, Infinity); want.clampWhenFinished = false;   // 2201 = LoopRepeat
  want.time = k === 'run' ? t * want.getClip().duration : 0; want.setEffectiveTimeScale(k === 'run' ? rate : 1); want.setEffectiveWeight(w); want.play();
}
// a weapon that reaches farther than this from the fist is carried like a very big sword, or its end goes through the floor (greatsword, claymore, both big hammers)
const LONG = 1.15, reach = W => W?.grip ? (.5 - W.grip[1]) * W.length : 0;
export const bigOne = id => WEAPONS[id]?.stance === 'big' || NEW.heroRuns && reach(WEAPONS[id]) > LONG;
export function stand(mdl, weapon) {
  const A = mdl.acts, big = bigOne(weapon);
  if (A.idlebig) { mdl.idleLow ??= A.idle; const w = A.idle.getEffectiveWeight(); change(A, 'idle', big ? A.idlebig : mdl.idleLow, w || 1); }
  if (NEW.heroRuns && A.runown) change(A, 'run', big && A.runbig || A.runown);
}
