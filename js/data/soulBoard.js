// THE SOULS, one entry each. This one file feeds the soul board (js/soulBoard/) and later the fight. How it works: docs/SOUL_BOARD.md.
//   id        never changes, the save uses it
//   name      what players read            who = one line about the person they were
//   color     the flame: a name out of FLAMES below. It says what the soul is good at (its `role`), and the board writes that word under the name
//   face, body, bump   pictures of our own 3D model (tools/soulBoard/pictures.mjs). size = how tall the body is under the water (1 = as Nell)
//   at        [x, z] its place on the board, Nell is [0, 0], z grows toward the viewer. Keep 2.4 between partners, 3.2 between the others. A place is never changed later
//   with      { otherId: { name, text } } who it works with, and their fused ultimate. Written once, in one of the two
//   passive, ability, ultimate   { icon, name, text }          icon = the symbol in its circle (js/soulBoard/symbols.js): 'splash' = a drawn stand-in, 'marble/nightfall' = the picture assets/icons/marble/nightfall.webp
//   spots     what a memory does in each of the three: always two upgrades to choose from, [{ key, icon, name, now, text }, { ... }]
//             key = what the fight asks for: upgraded(board, 'nell', 'tide') in js/soulBoard/rules.js. Never change it later. now = how it is without the upgrade, text = what changes with it: one short sentence each, plain words, the same number in both if there is one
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
    passive: { icon: 'splash', name: 'Splash', text: 'Your third hit throws small enemies into the air.' },
    ability: { icon: 'wave_heart', name: 'Healing Wave', text: 'A wave rolls out from her and heals you.' },
    ultimate: { icon: 'wave_big', name: 'Tidal Surge', text: 'She jumps in front of you and throws a huge wave.' },
    spots: [
      [{ key: 'wide', icon: 'splash_wide', name: 'Wide Splash', now: 'The splash only reaches enemies close to you.', text: 'It reaches twice as far.' }, { key: 'heavy', icon: 'splash_heavy', name: 'Heavy Splash', now: 'Only small enemies fly into the air.', text: 'Bigger enemies fly into the air too.' }],
      [{ key: 'warm', icon: 'drop_heart', name: 'Warm Water', now: 'The wave heals 15% of your health.', text: 'It heals 25% of your health.' }, { key: 'rough', icon: 'wave_teeth', name: 'Rough Water', now: 'The wave only heals you.', text: 'It also hurts every enemy it rolls over.' }],
      [{ key: 'wet', icon: 'sword_wet', name: 'Wet Blade', now: 'After her big wave, your sword is soaked for 6 seconds. Every third hit throws a small wave.', text: 'Your sword stays soaked for 12 seconds.' }, { key: 'tide', icon: 'whirl', name: 'Undertow', now: 'Her big wave hits everyone once.', text: 'It pulls back like the tide and hits everyone a second time.' }]] },
  { id: 'tollkeeper', name: 'Tollkeeper', who: 'He rang the bell until it broke.', color: 'red', ...pictures('tollkeeper'), size: 1.06, at: [2.35, -.95],
    with: { nell: { name: 'Drowned Bell', text: 'The bell comes down inside the wave.' } },
    passive: { icon: 'bell', name: 'Heavy Toll', text: 'Every tenth hit rings and hurts everyone around you.' },
    ability: { icon: 'chain', name: 'Chain Pull', text: 'His chain drags an enemy to you.' },
    ultimate: { icon: 'bell_drop', name: 'Last Bell', text: 'A giant bell drops on everyone in front of you.' },
    spots: [
      [{ key: 'often', icon: 'bell_quick', name: 'Quick Toll', now: 'Every tenth hit rings.', text: 'Every seventh hit rings.' }, { key: 'loud', icon: 'bell_wide', name: 'Loud Toll', now: 'The ring only hurts enemies close to you.', text: 'It reaches twice as far.' }],
      [{ key: 'three', icon: 'chain_three', name: 'Three Chains', now: 'He drags one enemy to you.', text: 'He drags three enemies to you.' }, { key: 'slam', icon: 'slam', name: 'Hard Landing', now: 'The enemy lands in front of you without getting hurt.', text: 'It hits the ground hard and takes damage.' }],
      [{ key: 'twice', icon: 'bell_twice', name: 'Rings Twice', now: 'The bell drops once.', text: 'It drops a second time.' }, { key: 'big', icon: 'bell_all', name: 'Bigger Bell', now: 'The bell only hits enemies in front of you.', text: 'It hits everyone around you.' }]] },
  { id: 'mistralune', name: 'Mistralune', who: 'He carried the moon between his horns.', color: 'blue', ...pictures('mistralune'), size: 1.12, at: [-2.75, -1.35],
    passive: { icon: 'marble/nightfall', name: 'Moonlight', text: 'You take 10% less damage at night.' },
    ability: { icon: 'marble/starvolley', name: 'Star Kick', text: 'He kicks a line of stars through the enemies.' },
    ultimate: { icon: 'moon_drop', name: 'Moonfall', text: 'The moon falls on the enemy you look at.' },
    spots: [
      [{ key: 'day', icon: 'sun', name: 'Day Moon', now: 'It only works at night.', text: 'It works during the day too.' }, { key: 'full', icon: 'moon_full', name: 'Full Moon', now: 'You take 10% less damage at night.', text: 'You take 20% less damage at night.' }],
      [{ key: 'back', icon: 'star_back', name: 'Return Kick', now: 'The stars fly out and hit once.', text: 'They fly back and hit a second time.' }, { key: 'fan', icon: 'star_three', name: 'Wide Kick', now: 'He kicks one line of stars.', text: 'He kicks three lines of stars.' }],
      [{ key: 'shards', icon: 'moon_broken', name: 'Broken Moon', now: 'The moon hits the enemy you look at.', text: 'It also breaks, and the pieces hit everyone nearby.' }, { key: 'roll', icon: 'moon_roll', name: 'Rolling Moon', now: 'The moon stays where it lands.', text: 'It rolls forward over everyone in its way.' }]] },
  { id: 'orren', name: 'Orren', who: 'He kept something locked in his chest.', color: 'white', ...pictures('orren'), size: 1.08, at: [-1, -3.5],
    with: { mistralune: { name: 'Night Without End', text: 'The moon falls in the dark, and he strikes with it.' } },
    passive: { icon: 'marble/bonearmor', name: 'Iron Ribs', text: 'The first hit in a fight does nothing to you.' },
    ability: { icon: 'marble/twinstrike', name: 'Two Blades', text: 'He cuts once from each side.' },
    ultimate: { icon: 'night', name: 'Last Light', text: 'Everything goes dark, then he strikes everyone at once.' },
    spots: [
      [{ key: 'again', icon: 'ribs_again', name: 'New Ribs', now: 'It works once in every fight.', text: 'It comes back every 30 seconds.' }, { key: 'thorn', icon: 'ribs_thorns', name: 'Sharp Ribs', now: 'The first hit does nothing to you.', text: 'Whoever hits you first takes the damage instead.' }],
      [{ key: 'four', icon: 'blades_four', name: 'Four Blades', now: 'He cuts once from each side.', text: 'He cuts twice from each side.' }, { key: 'guard', icon: 'blades_guard', name: 'Crossed Blades', now: 'He cuts, but he doesn’t protect you.', text: 'After his cuts, he blocks the next hit on you.' }],
      [{ key: 'long', icon: 'slashes', name: 'Long Night', now: 'He strikes once in the dark.', text: 'He strikes three times in the dark.' }, { key: 'safe', icon: 'eye_shut', name: 'Safe in the Dark', now: 'Enemies can still hurt you in the dark.', text: 'Nothing can hurt you while it’s dark.' }]] },
];
