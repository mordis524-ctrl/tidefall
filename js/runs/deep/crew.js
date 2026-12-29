// THE DROWNED CAPTAIN'S CREW IN HIS OWN KEEP (switch `keepCrew`, docs/RAIDERS.md). The halls' waves call Table Boys, Cooks, Harpooners and Haulers instead of sailors, skeletons, gunners and crabs
// (`crew` of a place in js/data/dungeons/newKeep.js, put in its place by js/zones/maps/newKeep.js). They need the creature system of the lands (js/land/foes/foes.js): here it stands without a land.
// Nothing of it loads without the switch. Everywhere else in the game it is asked for as `G.vale?.foes || G.crew`.
import { createWildFoes } from '../../land/foes/foes.js';
import { sfx } from '../../audio.js';
export function createCrew(game, vale) {
  const { G, scene, player, st, enemies } = game;
  const env = { scene, player, st, enemies, sfx, shake: v => { G.shake = Math.max(G.shake, v); }, puff: (x, z) => game.poof(x, z, 1) }, foes = createWildFoes(env, { land: 'keepCrew' });
  // while their pictures are on the way nothing may ask for a body: the loading screen waits (js/game/warmFight.js)
  G.crew = vale.foes = foes; vale.parts.push({ update: dt => foes.update(dt), reset: () => foes.clear() });
  return foes;
}
