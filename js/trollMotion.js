// Animation for the Frost Troll boss (assets/models/ice_troll.glb, clips: idle, walking, running, attack, dead).
// Idle and walking blend by movement. The Attack clip is scrubbed by hand: the slam winds up in step with the red warning
// circle (the strike lands at 1.1 s of the clip), then the recovery plays out. A quick melee swipe reuses the strike half.
import * as THREE from 'three';
import { aimIceMace, maceDirection } from './iceMace.js';

const STRIKE = 1.1;       // seconds into the Attack clip when the mace hits the ground
const RECOVER_END = 2.8;  // end of the Attack clip

export function animateTroll(e, dt) {
  const m = e.mdl;
  if (!m) return;
  const { acts, mixer } = m;
  const st = e.trollAnim ??= { walk: 0, attack: 0, clip: 'idle', time: 0, recover: -1 };
  if (!st.ready) {
    for (const a of Object.values(acts)) { a.play(); a.setEffectiveWeight(0); }
    acts.attack.setEffectiveTimeScale(0);
    acts.running?.setEffectiveTimeScale(0);
    st.ready = true;
  }
  // which attack frame to show, if any
  let at = -1;
  if (e.slam) { at = Math.min(STRIKE, (e.slam.t / e.slam.time) * STRIKE); st.recover = -1; }
  else if (st.recover < 0 && st.wasSlam) st.recover = STRIKE;
  st.wasSlam = !!e.slam;
  if (!e.slam && st.recover >= 0) {
    st.recover += dt * 1.7;
    if (st.recover >= RECOVER_END) st.recover = -1; else at = st.recover;
  }
  if (!e.slam && st.recover < 0 && e.swing > 0 && e.stun <= 0) at = .9 + (1 - e.swing / .25) * .45;  // melee swipe

  const toward = (v, goal, rate) => v + Math.sign(goal - v) * Math.min(Math.abs(goal - v), rate * dt);
  st.attack = toward(st.attack, at >= 0 ? 1 : 0, 14);
  st.walk = toward(st.walk, e.mv ? 1 : 0, 6);
  if (at >= 0) { acts.attack.time = at; st.time = at; st.clip = 'attack'; } else { st.clip = 'idle'; }
  acts.attack.setEffectiveWeight(st.attack);
  acts.idle.setEffectiveWeight((1 - st.attack) * (1 - st.walk));
  acts.walking.setEffectiveWeight((1 - st.attack) * st.walk);
  acts.walking.setEffectiveTimeScale(Math.max(.6, e.spd / 1.7));
  mixer.update(dt);
  aimIceMace(e.mace, maceDirection(st.clip, st.time));
}
