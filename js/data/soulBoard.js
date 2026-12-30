// THE SOULS, one entry each. This one file feeds the soul board (js/soulBoard/) and later the fight. How it works: docs/SOUL_BOARD.md.
//   id        never changes, the save uses it
//   name      what players read            who = one line about the person they were
//   color     the flame: a name out of FLAMES below
//   face, body, bump   pictures of our own 3D model (tools/soulBoard/pictures.mjs). size = how tall the body is under the water (1 = as Nell)
//   at        [x, z] its place on the board, Nell is [0, 0], z grows toward the viewer. Keep 2.4 between partners, 3.2 between the others. A place is never changed later
//   with      { otherId: { name, text } } who it works with, and their fused ultimate. Written once, in one of the two
//   passive, ability, ultimate   { name, text }
//   spots     what a memory does in each of the three: { text }
// A soul that has not joined is never shown, not even as an empty place.
const P = 'assets/ui/soulBoard/';
export const pictures = (id, folder = '') => ({ face: `${P}${folder}${id}_face.webp`, body: `${P}${folder}${id}_body.webp`, bump: `${P}${folder}${id}_bump.webp` });

// The owner's flames (Look A) in any color: from its darkest to its brightest spot. glow = its light on the water and on the person
export const FLAMES = {
  blue: { glow: '#39b4ff', ramp: ['#1a4894', '#1b5fbd', '#1a81e1', '#37a4e6', '#43cdf7', '#5fefff', '#a3ffff', '#f7ffff'] },
  gold: { glow: '#ffa531', ramp: ['#9b412d', '#c75319', '#ec6d13', '#f7a933', '#ffd553', '#fff076', '#fffda7', '#fffffa'] },
  white: { glow: '#b4ccff', ramp: ['#49609e', '#5e7ac8', '#7d9fec', '#b2d3ff', '#dbefff', '#f4ffff', '#fcffff', '#ffffff'] },
  green: { glow: '#43e08a', ramp: ['#15625c', '#147f67', '#17a46f', '#50d287', '#78f49f', '#9fffb4', '#d1ffc8', '#ffffff'] },
  violet: { glow: '#a566ff', ramp: ['#54259c', '#682fc3', '#7f3ae1', '#985bec', '#be80fb', '#e6a5ff', '#ffc7ff', '#ffffff'] },
};
export const RAMP_AT = [0, .12, .25, .4, .55, .7, .85, 1];          // where the eight colors sit between dark and bright
export const FLAME_PICTURE = P + 'flame.webp', DROP_PICTURE = P + 'memory.webp';

// The 1st spot filled on a soul costs 1 memory, the 2nd 2, the 3rd 3. In any order.
export const COSTS = [1, 2, 3], SPOTS = ['passive', 'ability', 'ultimate'];

// THE LOOK IS BEING SHOWN TO THE OWNER (step 1). Decided so far: who joins, Nell's three powers. EXAMPLES until he has decided: who works with whom, the powers of the other three, every `spots`.
export const SOULS = [
  { id: 'nell', name: 'Nell', who: 'She rowed people home.', color: 'blue', ...pictures('nell'), at: [0, 0],
    passive: { name: 'Splash', text: 'Your third hit throws small enemies into the air.' },
    ability: { name: 'Healing Wave', text: 'A wave rolls out from her and heals you.' },
    ultimate: { name: 'Tidal Surge', text: 'She jumps in front of you and throws a huge wave.' },
    spots: [{ text: 'The splash reaches farther.' }, { text: 'The wave heals more.' }, { text: 'Your sword stays wet for longer.' }] },
  { id: 'tollkeeper', name: 'Tollkeeper', who: 'He rang the bell until it broke.', color: 'gold', ...pictures('tollkeeper'), size: 1.06, at: [2.35, -.95],
    with: { nell: { name: 'Drowned Bell', text: 'The bell comes down inside the wave.' } },
    passive: { name: 'Heavy Toll', text: 'Every tenth hit rings and stuns.' },
    ability: { name: 'Chain Pull', text: 'His chain drags an enemy to you.' },
    ultimate: { name: 'Last Bell', text: 'A giant bell drops on everyone in front of you.' },
    spots: [{ text: 'Every eighth hit rings.' }, { text: 'The chain takes three enemies.' }, { text: 'The bell rings twice.' }] },
  { id: 'mistralune', name: 'Mistralune', who: 'He carried the moon between his horns.', color: 'white', ...pictures('mistralune'), size: 1.12, at: [-2.75, -1.35],
    passive: { name: 'Moonlight', text: 'You take less damage at night.' },
    ability: { name: 'Star Kick', text: 'He kicks a line of stars through the enemies.' },
    ultimate: { name: 'Moonfall', text: 'The moon falls. It gets back up.' },
    spots: [{ text: 'It works by day too.' }, { text: 'The stars come back.' }, { text: 'The moon stays longer.' }] },
  { id: 'orren', name: 'Orren', who: 'He kept something locked in his chest.', color: 'violet', ...pictures('orren'), size: 1.08, at: [-1, -3.5],
    with: { mistralune: { name: 'Night Without End', text: 'Two halves of the same night.' } },
    passive: { name: 'Iron Ribs', text: 'The first hit in a fight does nothing to you.' },
    ability: { name: 'Two Blades', text: 'He cuts once from each side.' },
    ultimate: { name: 'Last Light', text: 'Everything goes dark, then he strikes.' },
    spots: [{ text: 'It comes back after a while.' }, { text: 'He cuts four times.' }, { text: 'The dark lasts longer.' }] },
];
