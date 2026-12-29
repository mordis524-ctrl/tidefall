// THE SOUL FIGHT, the lessons of the first fight (the owner, Dec 28): the game stands still while he reads one short tip, then he does it for real on a real enemy, and the next tip
// waits until he has. Nell tells them. Whoever finished or skipped them doesn't see them again; the board at the end can bring them back.
// He plays alone here. With a friend the game can't stand still for one of the two, so a lesson must never open then (docs/SOUL_DEMO.md); the Controls page of the pause is for everybody.
// Steps, words, seconds: LESSON in js/data/soulDemo.js. How it looks: hud.js `tip` and `goal`.
import { LESSON as L } from '../data/soulDemo.js';

export function createLesson(D) {
  const { G, st } = D; let on = true, i = 0, wait = L.wait, held = 0, told = false, good = 0, bye = 0; try { on = localStorage.getItem(L.saved) !== '1'; } catch { /* storage blocked: every visit is the first */ }
  const keep = v => { try { v ? localStorage.setItem(L.saved, '1') : localStorage.removeItem(L.saved); } catch { /* this visit only */ } }, start = () => { i = 0; wait = L.wait; held = good = bye = 0; told = false; };
  const stand = yes => { G.paused = yes; G.running = !yes && !!G.hero && !st.dead; if (yes) G.open?.fight.letGo(); };
  function read(skip) { if (!me.reading) return; me.reading = false; D.hud.tip(null); stand(false); st.invuln = Math.max(st.invuln, L.safe); if (skip) { on = false; keep(true); D.hud.goal(null); } }
  const me = {
    get on() { return on; }, get at() { return i; }, reading: false, read,
    // what he just did. Only the thing the last tip asked for counts, and only after he has read it
    did(what) { if (!on || !told || me.reading || good > 0 || bye > 0 || L.steps[i].done !== what) return; D.game.sfx('cardTick', { volume: .8 }); if (i === L.steps.length - 1) { bye = L.good * 1.6; keep(true); } else good = L.good; },
    step(dt, begun) {
      if (!on || !begun || D.over || me.reading) { if (!me.reading) D.hud.goal(null); return; }
      if (bye > 0) { if ((bye -= dt) <= 0) on = false; D.hud.goal(on ? { end: true } : null); return; }
      if (good > 0) { if ((good -= dt) <= 0) { i++; told = false; wait = L.gap; held = 0; } D.hud.goal({ i: good > 0 ? i : i - 1, good: true }); return; }
      if (told) { D.hud.goal({ i }); return; } D.hud.goal(null); if ((wait -= dt) > 0) return;
      const S = L.steps[i], ready = S.needs === 'ultimate' ? (D.rings.full('nell') || D.rings.full('wick')) && !D.powers.giant : D.enemies.some(e => !e.dead && !e.dying && !(e.spawn < 1)); if (!ready || D.hero.busy || st.dodge || G.open?.jump.air) return;
      if (D.foes.winding && (held += dt) < L.calm) return;          // never in the middle of a blow that is about to land, if it can wait
      if (!i) D.hero.marks.v = 0; else if (S.done === 'ability') D.hero.marks.v = Math.max(D.hero.marks.v, 1); told = me.reading = true; stand(true); D.game.sfx('cardTick', { volume: .7 }); D.hud.tip(i);
    },
    clear() { if (me.reading) read(); if (on) start(); D.hud?.goal(null); }, restart() { on = true; keep(false); start(); },
  };
  return me;
}
