// BOSS RULES: how tough every boss is, all in one place. Read by js/scaling.js (level, health, damage) and by the damage code.
// Owner (Dec 22): bosses must not get shredded the way elites and rares do, and a build that shreds a mini-boss should not
// automatically shred the final boss. Never so much that they can't be killed. They grow with the hero's LEVEL in their own
// way, apart from the zone, and never with gear: great gear and a clever build may still crush them.

// rank: 'mini' (halfway through a dungeon, 60 to 90 s on Normal) or 'final' (2 to 3 minutes, 3 to 6 tries the first time).
// strong: the kind of damage it shrugs off best. weak: the kind it hates. Kinds: hit (weapon and abilities), burn, poison,
// storm (lightning), frost. Nobody is ever immune.
export const BOSSES = {
  captain:     { rank: 'mini',  strong: 'frost',  weak: 'storm' },
  iceTroll:    { rank: 'mini',  strong: 'frost',  weak: 'burn' },
  emberTyrant: { rank: 'mini',  strong: 'burn',   weak: 'frost' },
  lanternCrab: { rank: 'mini',  strong: 'poison', weak: 'storm' },
  tollkeeper:  { rank: 'final', strong: 'frost',  weak: 'storm' },
  hush:        { rank: 'final', strong: 'frost',  weak: 'burn' },
  unfinished:  { rank: 'final', strong: 'burn',   weak: 'frost' },
  glimmergut:  { rank: 'final', strong: 'storm',  weak: 'hit' },
  vesperlock:  { rank: 'final', strong: 'poison', weak: 'burn' },
  orren:       { rank: 'final', strong: 'burn',   weak: 'frost' },   // clockwork: cold makes him stiff
  lighthouseCrab: { rank: 'final', strong: 'storm', weak: 'frost' },
};
// resist = share of every kind of damage a boss of this rank shrugs off. strong adds to it, weak takes away.
// Elites, rares and normal enemies resist nothing.
export const RANKS = { mini: { resist: .15 }, final: { resist: .30 } };
export const KIND = { strong: .20, weak: .20, most: .55 };   // never more than `most` in total

// Level: a boss stands at the hero's level, never under its own floor (js/data/scaling.js: the dungeon's floor + 2).
// No trailing behind like normal enemies do from level 20 on. Growth per level above 1, on top of its level 1 numbers.
export const BOSS_GROWTH = { hpPerLevel: .135, dmgPerLevel: .068 };

// The element of an ability. A hero can't leave their own spells at home, so an element only ever helps: a boss who hates it
// takes more, a boss who shrugs it off takes the spell like any other hit. Tidestones can be swapped, so for them it counts both ways.
export const ABILITY_KIND = { firebolt: 'burn', frostNova: 'frost', arcStep: 'storm', stormfall: 'storm', venomCloud: 'poison' };
export const abilityKind = (boss, id) => { const k = ABILITY_KIND[id]; return k && BOSSES[boss]?.weak === k ? k : 'hit'; };
// the small word behind the number: only when the kind matters
export const TAKES_WORD = { weak: ' weak', strong: ' resists' };
export const takesWord = (id, kind) => { const b = BOSSES[id]; return b?.weak === kind ? TAKES_WORD.weak : b?.strong === kind ? TAKES_WORD.strong : ''; };

// what one boss takes of `kind` damage (1 = all of it)
export function bossTakes(id, kind = 'hit') {
  const b = BOSSES[id]; if (!b) return 1;
  const r = RANKS[b.rank].resist + (b.strong === kind ? KIND.strong : 0) - (b.weak === kind ? KIND.weak : 0);
  return 1 - Math.min(KIND.most, Math.max(-.15, r));
}
export const rankOf = id => BOSSES[id]?.rank || null;
