// WHAT THE HERO REALLY DOES, counted in every land (switch `hoist`): who he beats, how often he falls. js/game/start.js makes it as G.fame, js/game/combat.js tells it about every enemy.
// Only counting and remembering. Which counts become a story: js/data/fame.js.
import { count, settleDeeds } from './rules.js';
export function createWatch({ G }) {
  let wait = 2; const heard = new Set();
  return {
    onDeed: f => { heard.add(f); return () => heard.delete(f); },
    killed(e) { if (!G.hero || !e?.type) return; count(G.hero, e.type); if (e.def?.boss) { count(G.hero, 'boss'); (G.hero.fame.won ??= {})[e.type] = 1; } },
    fell() { if (G.hero) count(G.hero, 'died'); }, count(what, n = 1) { if (G.hero) count(G.hero, what, n); },
    update(dt) { if ((wait -= dt) > 0 || !G.hero) return; wait = 1.5; const l = settleDeeds(G.hero); if (l.length) { G.saveSoon = true; for (const f of heard) f(l); } },
  };
}
