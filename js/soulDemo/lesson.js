// THE SOUL FIGHT, the short lesson of the first fight (the owner, Dec 28): one step at a time, a check mark when he did it, one button skips all of it.
// It only watches. The fight, its enemies and its numbers go on as always. Whoever finished or skipped it doesn't see it again, the board at the end can bring it back.
// Steps and words: LESSON in js/data/soulDemo.js. How it looks: hud.js `lesson`.
import { LESSON as L } from '../data/soulDemo.js';

export function createLesson(D) {
  let on = true, i = 0, count = 0, good = 0, bye = 0, gems = 9, wait = L.wait; try { on = localStorage.getItem(L.saved) !== '1'; } catch { /* storage blocked: every visit is the first */ }
  const keep = v => { try { v ? localStorage.setItem(L.saved, '1') : localStorage.removeItem(L.saved); } catch { /* this visit only */ } }, end = () => { on = false; keep(true); };
  const me = {
    get on() { return on; }, get at() { return i; },
    did(what) {
      if (!on || bye > 0) return; if (what === 'combo') { bye = L.bye; good = 0; keep(true); D.game.sfx('cardTick', { volume: .8 }); return; }          // whoever does the last one knows the rest
      if (good > 0 || L.steps[i].done !== what || ++count < (L.steps[i].times || 1)) return; good = L.good; D.game.sfx('cardTick', { volume: .8 });
    },
    step(dt, begun) {
      const v = D.hero.marks.v, used = v < gems - .5; gems = v; if (!on || !begun || D.over || (wait -= dt) > 0) { D.hud.lesson(null); return; }
      if (used) me.did('ability'); if (D.st.dodge) me.did('dodge');
      if (bye > 0) { if ((bye -= dt) <= 0) end(); D.hud.lesson(on ? { end: true } : null); return; }
      if (good > 0 && (good -= dt) <= 0) { i = Math.min(i + 1, L.steps.length - 1); count = 0; }
      // both rings are full: the big sign of the combo stands there, and one thing at a time is enough. What he does still counts
      D.hud.lesson(D.rings.both && !(good > 0) ? null : { i, count, good: good > 0 });
    },
    skip() { if (!on) return; end(); D.hud.lesson(null); D.game.sfx('cardTick', { volume: .5 }); }, restart() { on = true; i = count = good = bye = 0; wait = L.wait; keep(false); },
  };
  return me;
}
