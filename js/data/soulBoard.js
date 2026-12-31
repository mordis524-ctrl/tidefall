// THE SOULS, one entry each. This one file feeds the soul board (js/soulBoard/) and later the fight. How it works: docs/SOUL_BOARD.md.
//   id        never changes, the save uses it
//   name      what players read            who = one line about the person they were
//   color     the flame: a name out of FLAMES below. It says what the soul is good at (its `role`), and the board writes that word under the name
//   face, body, bump   pictures of our own 3D model (tools/soulBoard/pictures.mjs). size = how tall the body is under the water (1 = as Nell)
//   at        [x, z] its place on the board, Nell is [0, 0], z grows toward the viewer. Keep 2.4 between partners, 3.2 between the others. A place is never changed later
//   with      { otherId: { name, text } } who it works with, and their fused ultimate. Written once, in one of the two
//   passive, ability, ultimate   { name, text }
//   spots     what a memory does in each of the three: always two upgrades to choose from, [{ key, name, text }, { key, name, text }]
//             key = what the fight asks for: upgraded(board, 'nell', 'tide') in js/soulBoard/rules.js. Never change it later. text = what happens, in plain words, with the number if there is one
//   costs     only if it isn't 1, 2, 3 (COSTS): what the 1st, 2nd and 3rd spot cost, for a gold soul [6, 6, 9]
//   price     only if one spot has a price of its own, whenever it is filled: [0, 0, 9] = the ultimate costs 9, the other two go by `costs`
// A soul that has not joined is never shown, not even as an empty place.
const P = 'assets/ui/soulBoard/';
export const pictures = (id, folder = '') => ({ face: `${P}${folder}${id}_face.webp`, body: `${P}${folder}${id}_body.webp`, bump: `${P}${folder}${id}_bump.webp` });

// The owner's flames (Look A) in any color: from its darkest to its brightest spot. glow = its light on the water and on the person. role = what the color means (the owner, Dec 30; white = protector is Claude's pick). No violet for now: no status effects
export const FLAMES = {
  blue: { role: 'Magic', glow: '#39b4ff', ramp: ['#1a4894', '#1b5fbd', '#1a81e1', '#37a4e6', '#43cdf7', '#5fefff', '#a3ffff', '#f7ffff'] },
  gold: { role: 'Ultimate', glow: '#ffa531', ramp: ['#9b412d', '#c75319', '#ec6d13', '#f7a933', '#ffd553', '#fff076', '#fffda7', '#fffffa'] },
  white: { role: 'Protector', glow: '#b4ccff', ramp: ['#49609e', '#5e7ac8', '#7d9fec', '#b2d3ff', '#dbefff', '#f4ffff', '#fcffff', '#ffffff'] },
  green: { role: 'Support', glow: '#43e08a', ramp: ['#15625c', '#147f67', '#17a46f', '#50d287', '#78f49f', '#9fffb4', '#d1ffc8', '#ffffff'] },
  red: { role: 'Attacker', glow: '#ff3a4e', ramp: ['#6d1030', '#a01638', '#d42442', '#f24455', '#ff6f74', '#ffa09c', '#ffd0c8', '#fff5f0'] },
};
// ?soulTest on a game link (js/soulBoard/bagPage.js)
export const TEST = { memories: 24 };
export const RAMP_AT = [0, .12, .25, .4, .55, .7, .85, 1];          // where the eight colors sit between dark and bright
export const FLAME_PICTURE = P + 'flame.webp', DROP_PICTURE = P + 'memory.webp';

// The 1st spot filled on a soul costs 1 memory, the 2nd 2, the 3rd 3. In any order. A soul can have prices of its own (`costs`, `price`).
export const COSTS = [1, 2, 3], SPOTS = ['passive', 'ability', 'ultimate'];

// Decided by the owner: who joins, Nell's three powers and her six upgrades (Dec 30), two upgrades in every spot. EXAMPLES until he has decided: who works with whom, the powers and upgrades of the other three.
export const SOULS = [
  { id: 'nell', name: 'Nell', who: 'She rowed people home.', color: 'blue', ...pictures('nell'), at: [0, 0],
    passive: { name: 'Splash', text: 'Your third hit throws small enemies into the air.' },
    ability: { name: 'Healing Wave', text: 'A wave rolls out from her and heals you.' },
    ultimate: { name: 'Tidal Surge', text: 'She jumps in front of you and throws a huge wave.' },
    spots: [
      [{ key: 'wide', name: 'Wide Splash', text: 'The splash reaches twice as far.' }, { key: 'heavy', name: 'Heavy Splash', text: 'It throws bigger enemies into the air too.' }],
      [{ key: 'warm', name: 'Warm Water', text: 'It heals 25% of your health instead of 15%.' }, { key: 'rough', name: 'Rough Water', text: 'It also hurts every enemy it rolls over.' }],
      [{ key: 'wet', name: 'Wet Blade', text: 'After her big wave, your sword is soaked. Every third hit throws a small wave. This lasts 12 seconds instead of 6.' }, { key: 'tide', name: 'Undertow', text: 'Her wave pulls back like the tide and hits everyone a second time.' }]] },
  { id: 'tollkeeper', name: 'Tollkeeper', who: 'He rang the bell until it broke.', color: 'red', ...pictures('tollkeeper'), size: 1.06, at: [2.35, -.95],
    with: { nell: { name: 'Drowned Bell', text: 'The bell comes down inside the wave.' } },
    passive: { name: 'Heavy Toll', text: 'Every tenth hit rings and hurts everyone around you.' },
    ability: { name: 'Chain Pull', text: 'His chain drags an enemy to you.' },
    ultimate: { name: 'Last Bell', text: 'A giant bell drops on everyone in front of you.' },
    spots: [
      [{ key: 'often', name: 'Quick Toll', text: 'Every seventh hit rings instead of every tenth.' }, { key: 'loud', name: 'Loud Toll', text: 'The ring reaches twice as far.' }],
      [{ key: 'three', name: 'Three Chains', text: 'He drags three enemies to you instead of one.' }, { key: 'slam', name: 'Hard Landing', text: 'The enemy hits the ground in front of you and takes damage.' }],
      [{ key: 'twice', name: 'Rings Twice', text: 'The bell drops a second time.' }, { key: 'big', name: 'Bigger Bell', text: 'The bell hits everyone around you, not only in front.' }]] },
  { id: 'mistralune', name: 'Mistralune', who: 'He carried the moon between his horns.', color: 'blue', ...pictures('mistralune'), size: 1.12, at: [-2.75, -1.35],
    passive: { name: 'Moonlight', text: 'You take 10% less damage at night.' },
    ability: { name: 'Star Kick', text: 'He kicks a line of stars through the enemies.' },
    ultimate: { name: 'Moonfall', text: 'The moon falls on the enemy you look at.' },
    spots: [
      [{ key: 'day', name: 'Day Moon', text: 'It works during the day too.' }, { key: 'full', name: 'Full Moon', text: 'You take 20% less damage at night instead of 10%.' }],
      [{ key: 'back', name: 'Return Kick', text: 'The stars fly back and hit a second time.' }, { key: 'fan', name: 'Wide Kick', text: 'He kicks three lines of stars instead of one.' }],
      [{ key: 'shards', name: 'Broken Moon', text: 'The moon breaks, and its pieces hit everyone nearby.' }, { key: 'roll', name: 'Rolling Moon', text: 'After it lands, the moon rolls forward over everyone in its way.' }]] },
  { id: 'orren', name: 'Orren', who: 'He kept something locked in his chest.', color: 'white', ...pictures('orren'), size: 1.08, at: [-1, -3.5],
    with: { mistralune: { name: 'Night Without End', text: 'The moon falls in the dark, and he strikes with it.' } },
    passive: { name: 'Iron Ribs', text: 'The first hit in a fight does nothing to you.' },
    ability: { name: 'Two Blades', text: 'He cuts once from each side.' },
    ultimate: { name: 'Last Light', text: 'Everything goes dark, then he strikes everyone at once.' },
    spots: [
      [{ key: 'again', name: 'New Ribs', text: 'It comes back every 30 seconds.' }, { key: 'thorn', name: 'Sharp Ribs', text: 'Whoever hits you first takes the damage instead.' }],
      [{ key: 'four', name: 'Four Blades', text: 'He cuts twice from each side.' }, { key: 'guard', name: 'Crossed Blades', text: 'He blocks the next hit after his cuts.' }],
      [{ key: 'long', name: 'Long Night', text: 'He strikes three times before the light comes back.' }, { key: 'safe', name: 'Safe in the Dark', text: 'Nothing can hurt you while it is dark.' }]] },
];
