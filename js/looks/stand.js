
// HOW A HERO STANDS AND RUNS: a very big sword (stance:'big' in NEW_ARMS, js/data/newLooks.js) is held wider, its tip just above the ground.
// A body without the clip IdleBig stands the way it always does. The clips: tools/blender-heroes/rig/stances.py.
// RUNS (switch `heroRuns`): the Rogue and the Warrior run in their own way, with a third run for very big swords (RunOwn, RunBig, made by
// tools/blender-heroes/rig/runs.py; two weapons: DualRunOwn, js/looks/dualWield.js). A body without them keeps the old run.
// LOWBLADE (switch `lowBlade`, the owner, Dec 27): the lighter weapons of the bodies in LOW_BODIES (js/data/newLooks.js) stand in IdleBig too, so every weapon points down at
// the same angle. Standing only: bigOne() stays what it was, so runs, swings and the dragged sword don't change. Check: tools/heroes/stand-check.mjs
import { NEW, LOW_BODIES } from '../data/newLooks.js';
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
export const lowered = (id, key) => NEW.lowBlade && !!WEAPONS[id] && LOW_BODIES.includes(key) && !bigOne(id);   // LOWBLADE: a lighter weapon that is held low
export function stand(mdl, weapon, key, bare = false) {   // key = his body in js/models.js, bare = his hands are empty (js/looks/bareHands.js)
  const A = mdl.acts, big = bigOne(weapon), low = big || lowered(weapon, key);
  if (A.idlebig) { mdl.idleLow ??= A.idle; const w = A.idle.getEffectiveWeight(); change(A, 'idle', low ? A.idlebig : mdl.idleLow, w || 1); }
  if (NEW.heroRuns && A.runown) change(A, 'run', bare && A.runbare || big && A.runbig || A.runown);
}
