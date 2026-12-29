// SCULPT MOTION: plays the Blender bosses' clips (rendering only; the fights are the brains in js/boss/).
// A brain says what it is doing with cue(e, 'Q', 0.8): "move Q, and its hit lands 0.8 seconds from now". Which clip that is, and
// the second its hit lands in it, is data (NEW_BOSS in js/data/newLooks.js), so the clip is sped up or slowed to land on time.
// The old models ignore cues. Under the moves: idle, walk, and a dizzy loop while the boss is stunned.
import * as THREE from 'three';

export function cue(e, move, hitIn) { e.cue = { move, hitIn }; }
// The entrance: he stands and roars for `roar` seconds (his first move never comes sooner than that anyway).
export function enter(e) { const s = e.def.sculpt?.roar; e.roar = s || 0; if (s) cue(e, 'roar', s * .5); }
// His death (sculpt.fall): whatever he was doing fades into the clip, and he stays down on its last picture.
export function animateFall(e, dt) {
  const m = e.mdl, F = e.def.sculpt.fall, s = e.fallen ??= { t: 0, n: 0, a: null };
  if (!s.a) { s.a = m.acts[F.clip]; s.from = Object.values(m.acts).filter(a => a !== s.a && a.getEffectiveWeight() > 0 && a.isRunning()).map(a => [a, a.getEffectiveWeight()]); s.a.reset(); s.a.setLoop(THREE.LoopOnce, 1); s.a.clampWhenFinished = true; s.a.setEffectiveTimeScale(1); s.a.play(); }
  s.t += dt; const k = clamp(s.t / .2, 0, 1); s.a.setEffectiveWeight(k);
  for (const [a, w] of s.from) if (k < 1) a.setEffectiveWeight(w * (1 - k)); else a.stop();
  m.mixer.update(dt);
  const due = F.sounds?.[s.n]; if (due && s.t >= due[0]) { s.n++; return due[1]; }
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function animateSculpt(e, distance, dt) {
  const m = e.mdl; if (!m) return;
  const { acts, mixer } = m, S = e.def.sculpt;
  const s = e.sm ??= { walk: 0, dizzy: 0, cur: null, old: null, cue: null, swing: 0 };
  if (!s.ready) {
    mixer.stopAllAction();
    for (const k of ['idle', 'walk', 'stunned']) { acts[k].reset().play(); acts[k].setEffectiveWeight(k === 'idle' ? 1 : 0); }
    for (let i = 2; i <= (S.stances || 1); i++) for (const k of ['idle' + i, 'walk' + i]) { acts[k].reset().play(); acts[k].setEffectiveWeight(0); }   // STANCES: he stands and walks another way in another phase
    s.ready = true;
  }
  const play = (name, hitIn, at) => {
    const spec = S.moves[name], a = spec && acts[spec[0]]; if (!a) return;
    const o = spec[2] || {}; let hold = null;
    if (s.old && s.old.a !== a) s.old.a.stop();
    s.old = s.cur && s.cur.a !== a ? s.cur : null;
    const loop = o.walks && !spec[1];
    a.reset(); a.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, loop ? Infinity : 1); a.clampWhenFinished = true;
    a.time = at ?? o.from ?? 0; a.setEffectiveTimeScale(o.rate ?? (hitIn > 0 && spec[1] ? clamp(spec[1] / hitIn, .5, 2.5) : 1)); a.setEffectiveWeight(0); a.play();
    if (o.hold && hitIn > spec[1] + .05) { const n = o.hold[1] - o.hold[0]; hold = { from: o.hold[0], to: o.hold[1], rate: n / (n + hitIn - spec[1]) }; a.setEffectiveTimeScale(1); }   // a heavy move: the clip runs as made, only the wound-up pose lasts longer
    s.cur = { a, name, hold, hit: spec[1], w: 0, walks: !!o.walks, loop, out: false, sparked: false, age: 0 };
  };

  // ---------- which move ----------
  if (e.cue !== s.cue) { s.cue = e.cue; if (e.cue?.move) play(e.cue.move, e.cue.hitIn); else if (s.cur) s.cur.out = true; }
  const M = S.melee, melee = s.cur?.name === 'melee' && !s.cur.out;
  // a special owns the body until a little after its hit (the game marks its hit with the same `swing` as a plain one)
  const busy = s.cur && s.cur.name !== 'melee' && !s.cur.out && s.cur.a.time < s.cur.hit + .45;
  if (M && !e.warns && !e.act && e.stun <= 0 && !busy) {   // e.warns = the fight announces the plain hit itself (js/boss/strings.js)
    // the plain hit has no warning in the game, so he winds up while its cooldown runs out and the blow lands on time
    const hit = S.moves.melee[1], cd = e.melee ?? e.atk ?? 0, swung = (e.swing || 0) > s.swing + .1;
    if (swung) { if (!melee) play('melee', 0, hit - .12); else if (s.cur.a.time < hit - .1) s.cur.a.time = hit - .1; }
    else if (!melee && cd <= hit && distance < M.reach * 1.15 && !(e.exposed > 0)) play('melee', Math.max(.35, cd));
  }
  s.swing = e.swing || 0;

  // ---------- fade moves in and out ----------
  const c = s.cur;
  if (c) {
    c.age += dt; if (c.hold) c.a.setEffectiveTimeScale(c.a.time >= c.hold.from && c.a.time < c.hold.to ? c.hold.rate : 1);
    const len = c.a.getClip().duration;
    if (!c.loop && (c.a.time >= len - .02 || !c.a.isRunning())) c.out = true;
    if (e.mv && !c.walks && c.a.time > c.hit + .3 && !(e.act && c.name !== 'melee')) c.out = true;      // off he goes: walk instead of sliding
    if (c.loop && !e.mv && c.age > .1) c.out = true;
    if (c.name === 'melee' && !e.warns && c.a.time < c.hit - .15 && distance > M.reach * 1.6) c.out = true;          // the hero left: he lets the swing go
    if (c.hit && !c.sparked && c.a.time >= c.hit) { c.sparked = true; if (e.def.fire) e.fireBurst = (e.fireBurst || 0) + 1; }
    c.w = clamp(c.w + dt * (c.out ? -5 : 9), 0, 1);
    if (c.out && c.w <= 0) { c.a.stop(); s.cur = null; }
  }
  if (s.old) { s.old.w -= dt * 9; if (s.old.w <= 0 || s.old.a === s.cur?.a) { if (s.old.a !== s.cur?.a) s.old.a.stop(); s.old = null; } }
  const w = s.cur ? s.cur.w : 0, wOld = s.old ? s.old.w * (1 - w) : 0, rest = 1 - w - wOld;
  s.cur?.a.setEffectiveWeight(w); s.old?.a.setEffectiveWeight(wOld);

  // ---------- idle, walk, dizzy underneath ----------
  s.dizzy = clamp(s.dizzy + dt * (e.stun > 0 ? 4 : -4), 0, 1);
  s.walk = clamp(s.walk + dt * (e.mv ? 6 : -6), 0, 1);
  acts.stunned.setEffectiveWeight(rest * s.dizzy);
  // STANCES: sculpt.stances = how many he has (idle, idle2, idle3...), e.stance = the one he is in
  const many = S.stances || 1, at = many > 1 ? e.stance || 1 : 1; s.in ??= [1]; for (let i = 0; i < many; i++) s.in[i] = clamp((s.in[i] || 0) + dt * (i + 1 === at ? 2.5 : -2.5), 0, 1); const sum = s.in.reduce((n, v) => n + v, 0) || 1;
  for (let i = 0; i < many; i++) { const n = i ? i + 1 : '', w = rest * (1 - s.dizzy) * s.in[i] / sum; acts['walk' + n].setEffectiveWeight(w * s.walk); acts['idle' + n].setEffectiveWeight(w * (1 - s.walk)); acts['walk' + n].setEffectiveTimeScale(clamp((S.pace ?? e.spd) / S.stride, S.slow ?? .8, 1.9)); }
  mixer.update(dt);
  e.afterPose?.(e);   // a brain may bend a bone on top of the clip (the Tollkeeper's bell stands open)
}
