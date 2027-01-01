// MEMORIES, the rules without a picture: which ones are found, and what finding one does. Pure. One state per player: hero.memories = { found: { id: 1 }, told: true }. The number to spend is hero.soulBoard.memories.
import { MEMORIES } from '../data/memories.js';
export const bookOf = hero => { const b = hero.memories && typeof hero.memories === 'object' ? hero.memories : hero.memories = {}; if (!b.found || typeof b.found !== 'object') b.found = {}; return b; };
export const isFound = (hero, id) => !!bookOf(hero).found[id];
export const here = land => MEMORIES.filter(m => m.land === land);
// once for every hero. false = he has it already, or has no board
export function find(hero, id) { if (!hero?.soulBoard || isFound(hero, id) || !MEMORIES.some(m => m.id === id)) return false; bookOf(hero).found[id] = 1; hero.soulBoard.memories = (hero.soulBoard.memories || 0) + 1; return true; }
