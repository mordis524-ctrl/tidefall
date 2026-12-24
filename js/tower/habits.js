// HOW HE FIGHTS, for the Understudy on floor 9 of the Tower. While something hostile is near, every ability he uses is noted, with the pause before it. The last
// three fights are kept, nothing else.  hero.habits = [[['Q', 0], ['W', 1.4], ...], ...]   (S = the dodge)
import { STUDY } from '../data/tower/play.js';
export function createHabits({ st, player, enemies, hero, save }) {
  let was = {}, notes = [], since = 0, calm = 0;
  return {
    off: false,                                          // the Understudy's own fight isn't noted: it learns nothing
    update(dt) {
      const P = player.position, near = enemies.some(e => !e.dead && !e.calm && !(e.spawn < .5) && Math.hypot(e.g.position.x - P.x, e.g.position.z - P.z) < STUDY.near); since += dt; calm = near ? 0 : calm + dt;
      for (const k of ['Q', 'W', 'E', 'R', 'S']) { const c = st.cd[k] || 0; if (c > (was[k] || 0) + .05 && near && !this.off) { notes.push([k, notes.length ? +Math.min(9, since).toFixed(1) : 0]); since = 0; if (notes.length > STUDY.notes) notes.shift(); } was[k] = c; }
      if (notes.length && calm > STUDY.calm) { if (notes.filter(n => n[0] !== 'S').length >= 3) { const h = hero(); if (h) { h.habits = [...(h.habits || []), notes].slice(-3); save(); } } notes = []; }
    },
  };
}
// What it has learned: `play` = all of it, one after the other, over and over; `next(key)` = what he usually does after that key
export function learned(habits) {
  const fights = (habits || []).filter(f => f?.length >= 3), plain = [['Q', 1.2], ['W', 1.4], ['E', 1.4], ['R', 1.8]], play = fights.length ? fights.flat().map(([k, g]) => [k, Math.max(STUDY.gap[0], Math.min(STUDY.gap[1], g || STUDY.gap[0]))]) : plain, after = {};
  const list = (fights.length ? fights : [plain, plain]).map(f => f.map(n => n[0]).filter(k => k !== 'S')); for (const f of list) for (let i = 0; i < f.length; i++) { const a = i ? f[i - 1] : 'start'; ((after[a] ||= {})[f[i]] ??= 0); after[a][f[i]]++; } if (!fights.length) (after.R ||= {}).Q = 1;
  const next = k => { const o = after[k || 'start']; return o ? Object.entries(o).sort((a, b) => b[1] - a[1])[0][0] : null; };
  return { play, next, known: fights.length > 0 };
}
