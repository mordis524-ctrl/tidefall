// THE SOUL FIGHT, the rules of the two rings, of the marks that pay for his abilities, and of the two buttons that make a combo together. Pure: no page, no drawing, no damage (node tools/souls/rules.mjs).
import { MARKS, RINGS, TRIGGERS } from '../data/soulDemo.js';

// const rings = createRings();   rings.hit('light'|'big'|'skill')   rings.dodge()   rings.full('nell')   rings.both   rings.use('nell')   rings.useBoth()
// Nothing here has a clock: standing around fills nothing.
export function createRings(R = RINGS) {
  const v = { nell: 0, wick: 0 }, add = k => { for (const id in v) v[id] = Math.min(1, v[id] + k); };
  const me = {
    v, hit(kind) { add(kind === 'big' ? R.big : kind === 'skill' ? R.skill : R.hit); }, dodge() { add(R.dodge); },
    full: id => v[id] >= .9999, get both() { return me.full('nell') && me.full('wick'); },
    use(id) { if (!me.full(id)) return false; v[id] = 0; return true; }, useBoth() { if (!me.both) return false; v.nell = v.wick = 0; return true; },
    atLeast(k) { for (const id in v) v[id] = Math.max(v[id], k); }, reset() { v.nell = v.wick = 0; },
  };
  return me;
}
// The marks (on the screen: his soul flames): his sword lights them, his abilities use them, one to three each. No cooldowns, so nobody can spam: whoever doesn't hit has nothing to spend.
//   const m = createCharges();   m.hit('light'|'big')   m.dodge()   m.use(2) -> true if there were two   m.v = 0..most   m.whole = full ones   m.grow() = he can hold one more, and it is lit
export function createCharges(R = MARKS) {
  const me = {
    v: R.start, most: R.most, get whole() { return Math.floor(me.v + 1e-6); }, add(k) { me.v = Math.min(me.most, me.v + k); },
    hit(kind) { me.add(kind === 'big' ? R.big : R.light); }, dodge() { me.add(R.dodge); }, use(n = 1) { if (me.whole < n) return false; me.v = Math.max(0, me.v - n); return true; },
    grow() { if (me.most >= R.limit) return false; me.most++; me.add(1); return true; }, reset() { me.v = R.start; me.most = R.most; },
  };
  return me;
}
// Two buttons, three meanings. The first one down waits a moment for the other, so a combo never costs an ultimate by accident.
//   press('nellUlt' | 'wickUlt' | 'combo')     step(dt, { nellUlt, wickUlt }) -> null | 'nellUlt' | 'wickUlt' | 'combo'
// The second argument is only for real triggers: how far each one is pulled right now (0..1). Is the other one already on its way, it gets a little longer.
export function createTriggers(T = TRIGGERS) {
  let first = null, t = 0, rest = 0, now = null; const other = { nellUlt: 'wickUlt', wickUlt: 'nellUlt' };
  return {
    press(what) { if (rest > 0) return; if (what === 'combo' || first && first !== what) { now = 'combo'; first = null; return; } if (!first) { first = what; t = 0; } },
    step(dt, pulled = {}) {
      rest = Math.max(0, rest - dt); if (now) { const out = now; now = null; rest = T.rest; return out; } if (!first) return null; t += dt;
      if (t < T.wait || t < T.pulling && (pulled[other[first]] || 0) > T.pulled) return null; const out = first; first = null; return out;
    },
    get waiting() { return !!first; }, clear() { first = now = null; t = rest = 0; },
  };
}
