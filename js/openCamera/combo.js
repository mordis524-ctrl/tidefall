// OPEN CAMERA, the 3-hit attack. Pure rules: no page, no drawing, no damage, so each hero of a later co-op can have one of his own.
//   const c = createCombo();
//   c.press('light')  c.release('light')          the button goes down and up
//   c.step(dt)        -> [{ swing: 'light1', big, first }, { hit: 'light1', power }]      what begins and what lands in this moment
//   c.stop()          a dodge, a jump, a stun: the swing is over, the place in the row stays
// Two ways, always both: one press = one swing, and a press while he still swings is remembered, never lost. A button that stays down goes on by itself.
// Nobody can break the row by pressing too early or too fast: up to as many presses are kept as the row still has hits.
import { COMBO as C, SWINGS } from '../data/openCombat.js';

export function nameOf(kind, lights, place) { return kind === 'light' ? 'light' + place : 'heavy' + Math.min(3, lights + 1); }
export function createCombo(rules = C) {
  let place = 0, lights = 0, now = null, t = 0, idle = 9, queue = [], landed = false; const down = { light: -1, heavy: -1 };      // place = how many of the three are done
  const me = {
    get swing() { return now; }, get t() { return t; }, get place() { return place; }, get waiting() { return queue.length; }, get busy() { return !!now; },
    holds: kind => down[kind] >= 0,
    press(kind) {
      down[kind] = 0; const S = now && SWINGS[now.name], off = now ? t - S.long : idle, R = rules.rhythm, good = place > 0 && (now ? off >= R.from : off <= R.to);
      const most = now ? Math.max(1, rules.hits - place) : 1; if (queue.length < most) queue.push({ kind, good }); else queue[queue.length - 1] = { kind, good };
    },
    release(kind) { down[kind] = -1; },
    letGo() { down.light = down.heavy = -1; queue.length = 0; },
    stop() { if (now) idle = 0; now = null; queue.length = 0; for (const k in down) if (down[k] > 0) down[k] = 0; },
    reset() { me.stop(); place = lights = 0; idle = 9; },
    step(dt) {
      const out = []; for (const k in down) if (down[k] >= 0) down[k] += dt;
      if (now) { t += dt; const S = SWINGS[now.name]; if (!landed && t >= S.hit) { landed = true; out.push({ hit: now.name, power: S.power * (now.good ? rules.rhythm.more : 1), good: now.good }); } if (t < S.long) return out; idle = t - S.long; now = null; if (place >= rules.hits) place = lights = 0; }
      else idle += dt;
      if (idle > rules.forget) place = lights = 0;
      let next = queue.shift(); if (!next) { const L = down.light > rules.hold ? down.light : -1, H = down.heavy > rules.hold ? down.heavy : -1; if (L > 0 || H > 0) next = { kind: H > 0 && (L < 0 || H < L) ? 'heavy' : 'light', good: false, held: true }; }      // both held: the one pressed last
      if (next) { if (place >= rules.hits) place = lights = 0; /* the third one was broken off by a dodge */ place++; now = { name: nameOf(next.kind, lights, place), kind: next.kind, good: next.good, held: !!next.held }; if (next.kind === 'light') lights++; t = Math.min(idle, dt); landed = false; idle = 0; out.push({ swing: now.name, big: !!SWINGS[now.name].big, place, good: now.good }); }
      return out;
    },
  };
  return me;
}
