// TYRANT MOTION: the Forge Tyrant (owner's Meshy brass knight) plays a real Meshy move for each part of his kit
// (rendering only; the fight itself is js/boss/forgeTyrant.js). Which clip, which part of it, and where the hit lands
// is data: `moves` on emberTyrant in js/data/enemies.js:
//   moves: { Q|W|E|R|melee|phase: [clip, from, to, hitAt?] }   (seconds into the Meshy clip)
// W (Flame Sweep) is stretched so its hit lands exactly when the cone fires (the brain's wind-up, e.slam.time).
// At each hit the hammer throws sparks (e.fireBurst, picked up by js/fire/fireLooks.js).
import * as THREE from 'three';
import { fistOf } from '../weapons.js';
import { fistFor } from '../data/grips.js';

export function animateTyrant(e, dt) {
  const m = e.mdl; if (!m) return;
  const { acts, mixer } = m, M = e.def.moves || {};
  const st = e.ty ??= { cur: null, lastAct: null, phase: e.phase || 1, walk: 0, swingPrev: 0 };
  if (!st.ready) {
    mixer.stopAllAction();
    for (const k of ['idle', 'walking']) if (acts[k]) { acts[k].play(); acts[k].setEffectiveWeight(k === 'idle' ? 1 : 0); }
    st.fist = fistOf(m.body, 'Right'); st.ready = true;
  }
  const start = (spec, rate = 1) => {
    if (!spec) return; const a = acts[spec[0].toLowerCase()]; if (!a) return;
    if (st.cur && st.cur.a !== a) st.cur.a.stop();
    a.reset(); a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; a.time = spec[1]; a.setEffectiveTimeScale(rate); a.setEffectiveWeight(1); a.play();
    st.cur = { a, to: spec[2], hit: spec[3], fired: false, fade: 0 };
  };
  // what starts a move: a new act from the brain, a plain melee swing, or a new phase (he pounds his chest)
  if (e.act && e.act !== st.lastAct) {
    st.lastAct = e.act; const spec = M[e.act.kind];
    if (spec && e.act.kind === 'W' && e.slam?.time && spec[3]) start(spec, (spec[3] - spec[1]) / e.slam.time);
    else start(spec, spec?.[4] || 1);
  } else if (!e.act && (e.swing || 0) > st.swingPrev + .1 && !st.cur) start(M.melee, 1.3);
  if ((e.phase || 1) !== st.phase) { st.phase = e.phase || 1; if (!e.act) start(M.phase); }
  if (!e.act) st.lastAct = null;
  st.swingPrev = e.swing || 0;
  // the playing move: spark at its hit, fade out at its end
  let w = 0;
  if (st.cur) {
    const c = st.cur;
    if (c.hit != null && !c.fired && c.a.time >= c.hit) { c.fired = true; e.fireBurst = (e.fireBurst || 0) + 1; }
    if (c.a.time >= c.to || !c.a.isRunning()) c.fade += dt * 5;
    w = Math.max(0, 1 - c.fade); c.a.setEffectiveWeight(w);
    if (w <= 0) { c.a.stop(); st.cur = null; w = 0; }
  }
  // walk / idle underneath (overheated: a slow, heavy idle)
  st.walk += ((e.mv ? 1 : 0) - st.walk) * Math.min(1, dt * 6);
  acts.walking?.setEffectiveWeight((1 - w) * st.walk);
  acts.walking?.setEffectiveTimeScale(Math.max(.6, (e.spd || 2) / 2));
  acts.idle?.setEffectiveWeight((1 - w) * (1 - st.walk));
  acts.idle?.setEffectiveTimeScale(e.stun > 0 ? .45 : 1);
  mixer.update(dt);
  st.fist?.apply(fistFor(e.def.weapon, e.def.model));   // close the hand around the hammer
}
