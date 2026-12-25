// WHO THE BOSS WAS (switch `bossStories`): after the first win over a big boss a voice without a name tells his story, while the hero walks to the
// chest. Nothing waits for it: he can move, open the chest, leave. Skip = a button. A window open = it waits. He left before the end = it
// comes again where he arrives. Words: js/data/bossStories.js. The screen: js/ui/spoken.js. To read them again: js/stories/storyScreen.js.
//   hero.bossStories = { told: { [id]: 1 }, due: [ids] }
import { BOSS_STORIES as ALL, TELLING } from '../data/bossStories.js';
import { say, speaking } from '../ui/spoken.js';

export function openStories(hero) {
  const b = hero.bossStories, ok = b && typeof b === 'object' && !Array.isArray(b);
  return hero.bossStories = { told: ok && b.told && typeof b.told === 'object' ? b.told : {}, due: ok && Array.isArray(b.due) ? b.due.filter(id => ALL[id]) : [] };
}
export const toldStories = hero => Object.keys(ALL).filter(id => hero?.bossStories?.told?.[id]);
// The boss fell. True = his story is on its way.
export function owe(hero, id) { const b = openStories(hero); if (!ALL[id] || b.told[id] || b.due.includes(id)) return false; b.due.push(id); return true; }
export function done(hero, id) { const b = hero.bossStories; b.due = b.due.filter(d => d !== id); b.told[id] = 1; }

export function createStories({ G, isFree, demo = false, test = null }) {
  const off = demo && !TELLING.inDemo; let hero = null, wait = 0, now = null;
  return {
    get playing() { return now?.id || null; },
    won(id) { if (off || !G.hero) return; hero = G.hero; if (owe(hero, id)) { wait = TELLING.later[id] ?? TELLING.wait; G.saveSoon = true; } },
    update(dt) {
      if (off || !G.hero) return; if (hero !== G.hero) { hero = G.hero; now = null; openStories(hero); if (test && ALL[test]) { delete hero.bossStories.told[test]; owe(hero, test); } wait = TELLING.arrive; }
      if (now?.line.over) { if (hero.bossStories.due.includes(now.id)) wait = 4; now = null; }   // something else was more urgent: later again
      const id = hero.bossStories.due[0]; if (!id || now || !isFree() || speaking()) return; if ((wait -= dt) > 0) return;
      const who = hero; now = { id, line: say({ look: 'story', parts: ALL[id].parts, voice: ['bossStories', id], skip: true, onDone() { done(who, id); G.saveSoon = true; } }) };
    },
  };
}
