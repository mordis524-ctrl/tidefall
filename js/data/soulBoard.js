// THE SOULS, one entry each. This one file feeds the soul board (js/soulBoard/) and later the fight. How it works: docs/SOUL_BOARD.md.
//   id        never changes, the save uses it
//   name      what players read            who = one line about the person they were
//   color     the flame: a name out of FLAMES below. It says what the soul is good at (its `role`), and the board writes that word under the name
//   face, body, bump   pictures of our own 3D model (tools/soulBoard/pictures.mjs). size = how tall the body is under the water (1 = as Nell)
//   at        [x, z] its place on the board, Nell is [0, 0], z grows toward the viewer. Keep 2.4 between partners, 3.2 between the others. A place is never changed later
//   with      { otherId: { name, text } } who it works with, and their fused ultimate. Written once, in one of the two
//   passive, ability, ultimate   { icon, name, text }          icon = the symbol in its circle (js/soulBoard/symbols.js): 'soul/splash_blue' = the picture assets/icons/soul/splash_blue.webp, made by tools/soulBoard/marbles.py; a word without a / = a drawn stand-in
//   spots     what a memory does in each of the three: always two upgrades to choose from, [{ key, icon, name, now, text }, { ... }]
//             key = what the fight asks for: upgraded(board, 'nell', 'tide') in js/soulBoard/rules.js. Never change it later. now = how it is without the upgrade, text = what changes with it: one short sentence each, plain words, {n}, {sec}, {was} in them = the fields of the same name
//             next = the third row: one more step from this upgrade, mostly one, sometimes two to choose from (never more: no room). The same fields, no `next` of its own
//   n, sec, was   THE NUMBERS, also for the powers: n = percent, sec = seconds, was = the number before (without it: the `n` of what it grows out of). The words show them and the fight asks for them: numbersOf('nell', 'rough').n in js/soulBoard/rules.js. Everything that deals damage, heals or blocks has one (the owner, Dec 30). "of a sword hit" = a normal hit of the hero right now, so it grows with him
//   costs     only if it isn't 1, 2, 3 (COSTS), and `later` only if the third row isn't 2, 3, 4 (LATER): what the 1st, 2nd and 3rd spot cost, for a gold soul [6, 6, 9]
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
export const TEST = { memories: 40 };
export const RAMP_AT = [0, .12, .25, .4, .55, .7, .85, 1];          // where the eight colors sit between dark and bright
export const FLAME_PICTURE = P + 'flame.webp', DROP_PICTURE = P + 'memory.webp';

// The 1st spot filled on a soul costs 1 memory, the 2nd 2, the 3rd 3. In any order. A soul can have prices of its own (`costs`, `price`).
// The third row: the 1st one on a soul costs 2, then 3, then 4. A full soul = 15 (the owner, Dec 30)
export const COSTS = [1, 2, 3], LATER = [2, 3, 4], SPOTS = ['passive', 'ability', 'ultimate'];

// Decided by the owner: who joins, Nell's three powers and her six upgrades (Dec 30), two upgrades in every spot. His yes to her third row and its numbers: Dec 30, 11:42 pm. The numbers of her powers and all the others are Claude's first guess, nothing was tried in a fight yet. EXAMPLES until he has decided: who works with whom, the powers and upgrades of the other three.
export const SOULS = [
  { id: 'nell', name: 'Nell', who: 'She rowed people home.', color: 'blue', ...pictures('nell'), at: [0, 0],
    passive: { icon: 'soul/splash_blue', name: 'Splash', text: 'Your third hit throws small enemies into the air.' },
    ability: { icon: 'soul/healing_wave_blue', name: 'Healing Wave', n: 15, text: 'A wave rolls out from her and heals {n}% of your health.' },
    ultimate: { icon: 'soul/tidal_surge_blue', name: 'Tidal Surge', n: 400, text: 'She jumps in front of you and throws a huge wave. It deals {n}% of a sword hit.' },
    spots: [
      [
        { key: 'wide', icon: 'soul/splash_wide_blue', name: 'Wide Splash', now: 'The splash only reaches enemies close to you.', text: 'It reaches twice as far.',
          next: [{ key: 'quick', icon: 'soul/double_hit_blue', name: 'Quick Splash', now: 'Every third hit splashes.', text: 'Every second hit splashes.' }] },
        { key: 'heavy', icon: 'soul/splash_heavy_blue', name: 'Heavy Splash', now: 'Only small enemies fly into the air.', text: 'Bigger enemies fly into the air too.',
          next: [{ key: 'fall', icon: 'soul/falling_rocks_blue', name: 'Hard Fall', n: 25, now: 'Enemies in the air take normal damage.', text: 'They take {n}% more damage while they’re in the air.' }] }],
      [
        { key: 'warm', icon: 'soul/warm_water_blue', name: 'Warm Water', n: 25, now: 'The wave heals {was}% of your health.', text: 'It heals {n}% of your health.',
          next: [{ key: 'calm', icon: 'soul/bubble_blue', name: 'Safe Water', n: 20, sec: 8, now: 'The wave heals you, but it doesn’t protect you.', text: 'You also take {n}% less damage for {sec} seconds.' }] },
        { key: 'rough', icon: 'soul/rough_water_blue', name: 'Rough Water', n: 60, now: 'The wave only heals you.', text: 'It also hits every enemy it rolls over. It deals {n}% of a sword hit.',
          next: [{ key: 'crash', icon: 'soul/whale_tail_blue', name: 'Breaking Wave', n: 120, now: 'The wave deals {was}% of a sword hit.', text: 'It deals {n}% of a sword hit.' }] }],
      [
        { key: 'wet', icon: 'soul/wet_blade_blue', name: 'Wet Blade', n: 30, sec: 12, was: 6, now: 'After her big wave, your sword is soaked for {was} seconds. Every third hit throws a small wave that deals {n}% of a sword hit.', text: 'Your sword stays soaked for {sec} seconds.',
          next: [{ key: 'flood', icon: 'soul/spinning_slash_blue', name: 'Flood Blade', n: 60, now: 'The small waves deal {was}% of a sword hit.', text: 'They deal {n}% of a sword hit.' }] },
        { key: 'tide', icon: 'soul/undertow_blue', name: 'Undertow', n: 50, now: 'Her big wave hits everyone once.', text: 'It pulls back like the tide and hits everyone again. That deals {n}% of the first hit.',
          next: [{ key: 'high', icon: 'soul/full_moon_blue', name: 'High Tide', n: 100, now: 'The second hit deals {was}% of the first.', text: 'It deals {n}%, as much as the first.' }, { key: 'drag', icon: 'soul/octopus_arm_blue', name: 'Drag Down', sec: 2, now: 'The second hit leaves enemies where they are.', text: 'It pulls everyone together and stuns them for {sec} seconds.' }] }]] },
  { id: 'tollkeeper', name: 'Tollkeeper', who: 'He rang the bell until it broke.', color: 'red', ...pictures('tollkeeper'), size: 1.06, at: [2.35, -.95],
    with: { nell: { name: 'Drowned Bell', text: 'The bell comes down inside the wave.' } },
    passive: { icon: 'soul/cracked_bell_red', name: 'Heavy Toll', n: 50, text: 'Every tenth hit rings and deals {n}% of a sword hit to everyone around you.' },
    ability: { icon: 'soul/hook_and_chain_red', name: 'Chain Pull', text: 'His chain drags an enemy to you.' },
    ultimate: { icon: 'soul/big_bell_red', name: 'Last Bell', n: 500, text: 'A giant bell drops on everyone in front of you. It deals {n}% of a sword hit.' },
    spots: [
      [
        { key: 'often', icon: 'soul/clock_gear_red', name: 'Quick Toll', now: 'Every tenth hit rings.', text: 'Every seventh hit rings.',
          next: [{ key: 'steady', icon: 'soul/hourglass_red', name: 'Steady Toll', now: 'Every seventh hit rings.', text: 'Every fourth hit rings.' }] },
        { key: 'loud', icon: 'soul/music_note_red', name: 'Loud Toll', now: 'The ring only hurts enemies close to you.', text: 'It reaches twice as far.',
          next: [{ key: 'shatter', icon: 'soul/explosion_red', name: 'Shattering Toll', n: 100, was: 50, now: 'The ring deals {was}% of a sword hit.', text: 'It deals {n}% of a sword hit.' }] }],
      [
        { key: 'three', icon: 'soul/chain_of_bolts_red', name: 'Three Chains', now: 'He drags one enemy to you.', text: 'He drags three enemies to you.',
          next: [{ key: 'lock', icon: 'soul/lock_red', name: 'Tight Chains', sec: 3, now: 'The enemies can move again right away.', text: 'They can’t move for {sec} seconds.' }] },
        { key: 'slam', icon: 'soul/ground_slam_red', name: 'Hard Landing', n: 80, now: 'The enemy lands in front of you without getting hurt.', text: 'It hits the ground hard. That deals {n}% of a sword hit.',
          next: [{ key: 'weight', icon: 'soul/boulder_red', name: 'Dead Weight', n: 160, now: 'The landing deals {was}% of a sword hit.', text: 'It deals {n}% of a sword hit.' }] }],
      [
        { key: 'twice', icon: 'soul/double_hit_red', name: 'Rings Twice', n: 50, now: 'The bell drops once.', text: 'It drops a second time. That deals {n}% of the first hit.',
          next: [{ key: 'thrice', icon: 'soul/thunder_drum_red', name: 'Rings Again', n: 50, now: 'The bell drops twice.', text: 'It drops a third time. That deals another {n}% of the first hit.' }] },
        { key: 'big', icon: 'soul/cracked_ground_red', name: 'Bigger Bell', now: 'The bell only hits enemies in front of you.', text: 'It hits everyone around you.',
          next: [{ key: 'crack', icon: 'soul/broken_shield_red', name: 'Cracked Armor', n: 25, sec: 6, now: 'Enemies take normal damage after the bell.', text: 'Everyone it hits takes {n}% more damage for {sec} seconds.' }] }]] },
  { id: 'mistralune', name: 'Mistralune', who: 'He carried the moon between his horns.', color: 'blue', ...pictures('mistralune'), size: 1.12, at: [-2.75, -1.35],
    passive: { icon: 'soul/crescent_and_star_blue', name: 'Moonlight', n: 10, text: 'You take {n}% less damage at night.' },
    ability: { icon: 'soul/falling_star_blue', name: 'Star Kick', n: 100, text: 'He kicks a line of stars through the enemies. It deals {n}% of a sword hit.' },
    ultimate: { icon: 'soul/stag_antlers_blue', name: 'Moonfall', n: 450, text: 'The moon falls on the enemy you look at. It deals {n}% of a sword hit.' },
    spots: [
      [
        { key: 'day', icon: 'soul/sun_blue', name: 'Day Moon', now: 'It only works at night.', text: 'It works during the day too.',
          next: [{ key: 'bright', icon: 'soul/light_beam_blue', name: 'Bright Moon', n: 15, was: 10, now: 'You take {was}% less damage.', text: 'You take {n}% less damage.' }] },
        { key: 'full', icon: 'soul/full_moon_blue', name: 'Full Moon', n: 20, now: 'You take {was}% less damage at night.', text: 'You take {n}% less damage at night.',
          next: [{ key: 'veil', icon: 'soul/round_shield_blue', name: 'Moon Shield', n: 30, now: 'You take {was}% less damage at night.', text: 'You take {n}% less damage at night.' }] }],
      [
        { key: 'back', icon: 'soul/star_ring_blue', name: 'Return Kick', n: 50, now: 'The stars fly out and hit once.', text: 'They fly back and hit again. That deals {n}% of the first hit.',
          next: [{ key: 'third', icon: 'soul/spinning_fan_blue', name: 'Spinning Stars', n: 100, now: 'The way back deals {was}% of the first hit.', text: 'It deals {n}%, as much as the first.' }] },
        { key: 'fan', icon: 'soul/rising_sparkles_blue', name: 'Wide Kick', now: 'He kicks one line of stars.', text: 'He kicks three lines of stars.',
          next: [{ key: 'storm', icon: 'soul/meteor_blue', name: 'Star Storm', n: 150, was: 100, now: 'Each line deals {was}% of a sword hit.', text: 'Each line deals {n}% of a sword hit.' }] }],
      [
        { key: 'shards', icon: 'soul/broken_moon_blue', name: 'Broken Moon', n: 80, now: 'The moon hits the enemy you look at.', text: 'It also breaks, and the pieces hit everyone nearby. They deal {n}% of a sword hit.',
          next: [{ key: 'dust', icon: 'soul/falling_rocks_blue', name: 'Heavy Pieces', n: 160, now: 'The pieces deal {was}% of a sword hit.', text: 'They deal {n}% of a sword hit.' }] },
        { key: 'roll', icon: 'soul/rolling_moon_blue', name: 'Rolling Moon', n: 120, now: 'The moon stays where it lands.', text: 'It rolls forward over everyone in its way. That deals {n}% of a sword hit.',
          next: [{ key: 'boulder', icon: 'soul/stone_fist_blue', name: 'Heavy Moon', n: 240, now: 'The rolling moon deals {was}% of a sword hit.', text: 'It deals {n}% of a sword hit.' }, { key: 'twin', icon: 'soul/two_souls_blue', name: 'Twin Moons', n: 50, now: 'One moon falls.', text: 'A second moon falls right after it. That deals {n}% of the first hit.' }] }]] },
  { id: 'orren', name: 'Orren', who: 'He kept something locked in his chest.', color: 'white', ...pictures('orren'), size: 1.08, at: [-1, -3.5],
    with: { mistralune: { name: 'Night Without End', text: 'The moon falls in the dark, and he strikes with it.' } },
    passive: { icon: 'soul/chest_plate_white', name: 'Iron Ribs', text: 'The first hit in a fight does nothing to you.' },
    ability: { icon: 'soul/spinning_slash_white', name: 'Two Blades', n: 90, text: 'He cuts once from each side. Each cut deals {n}% of a sword hit.' },
    ultimate: { icon: 'soul/lantern_white', name: 'Last Light', n: 350, text: 'Everything goes dark, then he strikes everyone at once. It deals {n}% of a sword hit.' },
    spots: [
      [
        { key: 'again', icon: 'soul/hourglass_white', name: 'New Ribs', sec: 30, now: 'It works once in every fight.', text: 'It comes back every {sec} seconds.',
          next: [{ key: 'fresh', icon: 'soul/iron_skin_arm_white', name: 'Fresh Iron', sec: 15, was: 30, now: 'It comes back every {was} seconds.', text: 'It comes back every {sec} seconds.' }] },
        { key: 'thorn', icon: 'soul/spiked_ribs_white', name: 'Sharp Ribs', n: 100, now: 'The first hit does nothing to you.', text: 'Whoever hits you first takes {n}% of that damage instead.',
          next: [{ key: 'teeth', icon: 'soul/thorn_ball_white', name: 'Iron Teeth', n: 200, now: 'Whoever hits you first takes {was}% of that damage.', text: 'They take {n}% of that damage.' }] }],
      [
        { key: 'four', icon: 'soul/four_crossed_blades_white', name: 'Four Blades', now: 'He cuts once from each side.', text: 'He cuts twice from each side.',
          next: [{ key: 'blades', icon: 'soul/blade_rain_white', name: 'Blade Rain', n: 135, was: 90, now: 'Each cut deals {was}% of a sword hit.', text: 'Each cut deals {n}% of a sword hit.' }] },
        { key: 'guard', icon: 'soul/parry_white', name: 'Crossed Blades', n: 80, now: 'He cuts, but he doesn’t protect you.', text: 'After his cuts, he blocks {n}% of the next hit on you.',
          next: [{ key: 'counter', icon: 'soul/sword_thrust_white', name: 'Strike Back', n: 150, now: 'He only blocks the hit.', text: 'He also strikes back. That deals {n}% of a sword hit.' }] }],
      [
        { key: 'long', icon: 'soul/triple_slash_white', name: 'Long Night', n: 200, was: 350, now: 'He strikes once in the dark. It deals {was}% of a sword hit.', text: 'He strikes three times. Each one deals {n}% of a sword hit.',
          next: [{ key: 'deep', icon: 'soul/shadow_eye_white', name: 'Deeper Night', n: 300, now: 'Each strike deals {was}% of a sword hit.', text: 'Each strike deals {n}% of a sword hit.' }] },
        { key: 'safe', icon: 'soul/glass_dome_white', name: 'Safe in the Dark', now: 'Enemies can still hurt you in the dark.', text: 'Nothing can hurt you while it’s dark.',
          next: [{ key: 'dawn', icon: 'soul/heart_white', name: 'First Light', n: 20, now: 'When the light comes back, nothing else happens.', text: 'When the light comes back, you heal {n}% of your health.' }] }]] },
];
