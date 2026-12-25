// HOW A HERO STANDS: a very big sword (stance:'big' in NEW_ARMS, js/data/newLooks.js) is held wider, its tip just above the ground.
// A body without the clip IdleBig stands the way it always does. The clips: tools/blender-heroes/rig/stances.py.
import { WEAPONS } from '../weapons.js';
export function stand(mdl, weapon) {
  const A = mdl.acts, big = A.idlebig; if (!big) return;
  mdl.idleLow ??= A.idle; const want = WEAPONS[weapon]?.stance === 'big' ? big : mdl.idleLow; if (A.idle === want) return;
  const w = A.idle.getEffectiveWeight(); A.idle.setEffectiveWeight(0); A.idle = want; want.reset(); want.enabled = true; want.setLoop(2201, Infinity); want.clampWhenFinished = false; want.setEffectiveWeight(w || 1); want.play();   // 2201 = LoopRepeat
}
