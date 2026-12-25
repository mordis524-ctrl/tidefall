// ICONS: the game's one drawn icon set (Dec 20). Every small symbol in the UI (class cards, Tidestones, souls, travel,
// HUD, room pips, tooltips, buttons) comes from here, so it looks the same on every computer (no emoji, no font dingbats).
// Drawn on a 24x24 grid with one stroke weight; each glyph is line + a soft tint fill of the same ink, with a thin dark
// halo under it so it reads on the teal glass, on parchment and inside the gems.
//
//   icon(name, opts)        -> '<svg class="ic ic-name">...</svg>' string for innerHTML
//   iconInner(name, opts)   -> just the drawing (a <g>), to put inside another SVG (js/stones/stoneArt.js)
//   iconUrl(name, color)    -> data: URL of the glyph, for CSS masks (the :root --ic-<name> variables, see css/icons.css)
//   drawIcon(g2d, name, o)  -> draws it on a 2D canvas (the Class Master's marker in js/looks/classMaster.js)
//   ICON_NAMES              -> every name below
// Colors: the ink is currentColor (CSS .ic sets the gold default); the halo color is --ic-halo. Inside other SVGs or on
// canvas pass ink / halo explicitly.

// Part kinds: 's' line only, 'f' line + tint fill, 'F' solid ink, 'D' dark cut-out (eyes, holes; uses the halo color).
// A part is [kind, pathData, rotateDeg?, mirror?, shiftY?]; rotation and mirror are about the grid's center (12, 12),
// then the part moves down by shiftY.
const C = (x, y, r) => `M${x - r} ${y} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0 Z`;   // circle path
const around = (n, kind, d, start = 0) => Array.from({ length: n }, (_, i) => [kind, d, start + i * 360 / n]);
const swordParts = r => [['f', 'M12 1.6 L13.8 4.2 V14.6 H10.2 V4.2 Z', r], ['s', 'M12 5.4 V13', r], ['f', 'M6.8 14.6 H17.2 V16.5 H6.8 Z', r],
  ['s', 'M12 16.5 V20', r], ['F', C(12, 21.2, 1.3), r]];
const daggerParts = (r, dy) => [['f', 'M12 3.6 L13.2 6 V15 H10.8 V6 Z', r, 0, dy], ['s', 'M9.4 15.4 H14.6', r, 0, dy], ['s', 'M12 15.8 V19.2', r, 0, dy],
  ['F', C(12, 20.4, 1.15), r, 0, dy]];
const heart = 'M12 20.3 C6.2 16.4 3 12.9 3 9.3 C3 6.5 5.1 4.4 7.7 4.4 C9.5 4.4 11 5.4 12 7 C13 5.4 14.5 4.4 16.3 4.4 C18.9 4.4 21 6.5 21 9.3 C21 12.9 17.8 16.4 12 20.3 Z';
const flame = 'M12 2.4 C13.2 6.2 17.8 8.2 17.8 13.6 C17.8 17.6 15.2 20.8 12 20.8 C8.8 20.8 6.2 17.8 6.2 14.2 C6.2 11.1 8.2 9.5 9.3 7.4 C9.9 9.9 10.8 10.8 11.7 11.1 C11.1 8.1 11 5.1 12 2.4 Z';
const flameIn = 'M12 20.8 C10.1 20.8 9.3 19.1 9.3 17.7 C9.3 15.9 10.9 14.9 11.4 13.2 C12.7 14.4 14.7 15.7 14.7 17.8 C14.7 19.4 13.6 20.8 12 20.8 Z';
const wheelSpoke = ['s', 'M12 9.6 V3.4'], wheelKnob = ['F', C(12, 2.6, 1.25)];

const ICONS = {
  // ---- classes (hero creation cards)
  sword: swordParts(45),
  daggers: [...daggerParts(-45, -.6), ...daggerParts(45, -.6)],
  bow: [['f', 'M7.2 2.6 C16.2 6.2 16.2 17.8 7.2 21.4 C12.6 16.8 12.6 7.2 7.2 2.6 Z'], ['s', 'M7.2 2.6 L5.8 12 L7.2 21.4'],
    ['s', 'M5.8 12 H18.6'], ['f', 'M17.4 9.6 L21.4 12 L17.4 14.4 Z'], ['s', 'M2.6 9.6 L5 12 L2.6 14.4']],
  staff: [['s', 'M4.6 21.4 L14.2 9.4'], ['s', 'M7.6 16 L9.4 17.4'], ['f', 'M17 1.8 L19.8 5.6 L17 9.4 L14.2 5.6 Z'],
    ['s', 'M13.4 10.8 C11 8.6 11.4 4.6 13.6 3.2'], ['s', 'M15 11.6 C17.6 12.6 20.4 10.8 21 8.4'], ['F', 'M20.6 13.6 l.7 1.7 1.7 .7 -1.7 .7 -.7 1.7 -.7 -1.7 -1.7 -.7 1.7 -.7 Z']],
  orb: [['f', C(12, 10, 6.6)], ['s', 'M9.2 11.4 C8.8 8.4 12.4 6.8 14.4 9 C15.8 10.6 14.4 13 12.4 12.4 C11.2 12 11 10.6 12 10'],
    ['f', 'M7.6 21 C8 18.2 9.6 16.6 12 16.6 C14.4 16.6 16 18.2 16.4 21 Z'], ['F', 'M5.2 3.2 l.6 1.4 1.4 .6 -1.4 .6 -.6 1.4 -.6 -1.4 -1.4 -.6 1.4 -.6 Z']],
  // ---- Tidestones (js/data/tidestones.js `icon`)
  flame: [['f', flame], ['f', flameIn]],
  snowflake: [...around(6, 's', 'M12 12 V2.6'), ...around(6, 's', 'M9.6 4.2 L12 6.6 L14.4 4.2'), ['f', 'M12 9.4 L14.3 10.7 V13.3 L12 14.6 L9.7 13.3 V10.7 Z']],
  bolt: [['f', 'M13.8 1.8 L5.4 13.4 H11 L9.4 22.2 L18.6 9.6 H13 Z']],
  drop: [['f', 'M12 2.4 C12 2.4 18.2 9.4 18.2 14.6 C18.2 18.3 15.4 21.2 12 21.2 C8.6 21.2 5.8 18.3 5.8 14.6 C5.8 9.4 12 2.4 12 2.4 Z'],
    ['s', 'M9 14.8 C9 13 9.8 11.4 10.8 10.2'], ['F', C(16.8, 4.6, 1.2)]],
  wave: [['f', 'M2.8 17 C6 16.6 7 12 9.6 9.6 C12.6 6.8 17.2 7 19 10 C20.2 12.2 18.6 14.6 16.4 13.9 C14.8 13.4 14.8 11.6 16 11 C13 10.2 11 13.4 10.6 17 Z'],
    ['s', 'M2.6 20.4 C4.6 18.9 6.6 18.9 8.6 20.4 C10.6 21.9 12.6 21.9 14.6 20.4 C16.6 18.9 18.6 18.9 21.4 20.4']],
  shield: [['f', 'M12 2.4 L19.6 5.2 V11.6 C19.6 16 16.4 19.6 12 21.6 C7.6 19.6 4.4 16 4.4 11.6 V5.2 Z'], ['s', 'M12 5.6 V18.4 M7.6 10.4 H16.4']],
  wing: [['f', 'M2.8 18.6 C5.6 9.4 11.6 4.6 21.2 3.8 C19.8 6.8 17.4 8.6 14.6 9.2 C16.6 9.6 18 9.6 19.2 9.4 C17.6 12.2 15 13.4 12.4 13.6 C13.8 14.2 15.2 14.4 16 14.2 C13.6 17.2 8.8 18.8 2.8 18.6 Z'], ['s', 'M2.8 18.6 L11 11']],
  claws: [['f', 'M4.4 3 C9.2 7.8 10.2 14 8.2 20.8 C8.4 14.4 7.4 8.8 4.4 3 Z'], ['f', 'M10 2.6 C15 7.6 16 14.2 13.8 21.4 C14.2 14.6 13.2 8.6 10 2.6 Z'],
    ['f', 'M15.6 3.6 C20 8 20.8 13.4 19.2 19 C19.4 13.6 18.4 8.6 15.6 3.6 Z']],
  fangHeart: [['f', heart], ['F', 'M8.9 8.6 L10.2 13 L11.5 8.6 Z'], ['F', 'M12.5 8.6 L13.8 13 L15.1 8.6 Z']],
  echo: [['F', C(12, 12, 2.3)], ['s', C(12, 12, 5.4)], ['s', 'M5 6.6 A9 9 0 0 0 5 17.4 M19 6.6 A9 9 0 0 1 19 17.4']],
  coin: [['f', C(12, 12, 8.8)], ['s', C(12, 12, 5.9)], ['F', 'M12 8.6 L14 12 L12 15.4 L10 12 Z']],
  flower: [...around(5, 'f', 'M12 11.4 C9.4 9.4 9.4 4.6 12 2.6 C14.6 4.6 14.6 9.4 12 11.4 Z'), ['F', C(12, 12, 2.5)]],
  // ---- souls and bosses (js/data/souls.js `icon`)
  anchor: [['s', C(12, 4.2, 1.8)], ['s', 'M12 6 V20.6 M8 9 H16'], ['s', 'M4.6 13.4 C5 17.6 8 20.6 12 20.6 C16 20.6 19 17.6 19.4 13.4'],
    ['s', 'M2.8 15.4 L4.6 13 L6.8 14.8 M21.2 15.4 L19.4 13 L17.2 14.8']],
  arrow: [['s', 'M4.2 19.8 L17.6 6.4'], ['f', 'M21 3 L14.8 4.6 L19.4 9.2 Z'], ['f', 'M4.2 19.8 L7.4 16.6 L4.7 16.1 L1.5 19.3 Z'], ['f', 'M4.2 19.8 L7.4 16.6 L7.9 19.3 L4.7 22.5 Z']],
  skull: [['f', 'M12 3 C7.3 3 4.4 6.3 4.4 10.4 C4.4 12.9 5.6 14.7 7.3 15.7 V18.6 C7.3 19.4 7.9 20 8.7 20 H15.3 C16.1 20 16.7 19.4 16.7 18.6 V15.7 C18.4 14.7 19.6 12.9 19.6 10.4 C19.6 6.3 16.7 3 12 3 Z'],
    ['D', C(9, 11, 2.1)], ['D', C(15, 11, 2.1)], ['D', 'M12 13.4 L10.9 15.6 H13.1 Z'], ['s', 'M10.4 17 V20 M13.6 17 V20']],
  crab: [['f', 'M6.2 13.2 C6.2 10.4 8.8 8.8 12 8.8 C15.2 8.8 17.8 10.4 17.8 13.2 C17.8 15.6 15.4 17.2 12 17.2 C8.6 17.2 6.2 15.6 6.2 13.2 Z'],
    ['s', 'M8.2 10 L6.2 7.4'], ['f', 'M7.6 4.2 A2.5 2.5 0 1 0 7 7.4 L5.6 5.6 Z'], ['s', 'M8.2 10 L6.2 7.4', 0, 1], ['f', 'M7.6 4.2 A2.5 2.5 0 1 0 7 7.4 L5.6 5.6 Z', 0, 1],
    ['s', 'M6.6 14.4 L3 15.8 M7.4 16.2 L4.6 18.8'], ['s', 'M6.6 14.4 L3 15.8 M7.4 16.2 L4.6 18.8', 0, 1], ['D', C(10.4, 12, 1)], ['D', C(13.6, 12, 1)]],
  crystal: [['f', 'M12 2.4 L15 6.8 V17.2 L12 21.6 L9 17.2 V6.8 Z'], ['f', 'M8 9.4 L4.6 11.8 V17.6 L8 19.8 Z'], ['f', 'M16 9.4 L19.4 11.8 V17.6 L16 19.8 Z'], ['s', 'M12 5.6 V18.4']],
  wheel: [['s', C(12, 12, 6.4)], ['f', C(12, 12, 2.4)], ...around(8, ...wheelSpoke), ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => [wheelKnob[0], wheelKnob[1], i * 45])],
  iceCrown: [['f', 'M3.4 18.8 L4.4 8 L8.6 12.2 L12 3.6 L15.4 12.2 L19.6 8 L20.6 18.8 Z'], ['s', 'M4.1 15.6 H19.9'], ['D', 'M12 10.4 L13.2 12.8 L12 14.2 L10.8 12.8 Z']],
  anvil: [['f', 'M3 7 H17.2 C17.2 9.4 18.6 10.4 21.2 10.4 C19.2 12.4 16.4 12.6 14.6 12.6 C14.2 14 14 15 15.6 16.4 H8.4 C10 15 9.8 14 9.4 12.6 C6.4 12.6 4 10.6 3 7 Z'],
    ['f', 'M6.8 20.6 H17.2 L15.6 16.4 H8.4 Z'], ['F', 'M9.6 4.8 C9.6 3.6 10.6 3.2 10.6 1.8 C11.8 2.6 12.4 3.6 12.2 4.8 Z']],
  tideHeart: [['f', heart], ['s', 'M6.4 11.6 C8.2 10.2 10 10.2 12 11.6 C14 13 15.8 13 17.6 11.6']],
  // ---- currencies, pets, loot
  essence: [['f', 'M12 21 C8.4 21 6 18.4 6 15.2 C6 11.4 9.8 9.6 10.6 5.6 C11.4 7.6 12.4 8.4 13.4 8.6 C13.2 6.4 14 4.2 15.8 2.8 C15.6 6.6 18 9.2 18 14.6 C18 18.4 15.4 21 12 21 Z'], ['D', C(10.2, 15.4, 1.15)], ['D', C(13.8, 15.4, 1.15)]],
  token: [['f', 'M12 2.4 L20.3 7.2 V16.8 L12 21.6 L3.7 16.8 V7.2 Z'], ['s', 'M7.9 15 L8.5 9.4 L10.6 11.6 L12 8.4 L13.4 11.6 L15.5 9.4 L16.1 15 Z']],
  heart: [['f', heart]],
  hourglass: [['f', 'M6.2 3 H17.8 V5 H16.9 C16.9 8.6 14.6 10.4 13.4 12 C14.6 13.6 16.9 15.4 16.9 19 H17.8 V21 H6.2 V19 H7.1 C7.1 15.4 9.4 13.6 10.6 12 C9.4 10.4 7.1 8.6 7.1 5 H6.2 Z'], ['F', 'M9 19 C9.4 16.8 11 16 12 15.2 C13 16 14.6 16.8 15 19 Z']],
  egg: [['f', 'M12 2.4 C16 2.4 19 8.8 19 14 C19 18.4 16 21.6 12 21.6 C8 21.6 5 18.4 5 14 C5 8.8 8 2.4 12 2.4 Z'], ['s', 'M5.4 12.6 L8 14.6 L10.6 12.6 L13.2 14.6 L15.8 12.6 L18.6 14.6']],
  gem: [['F', 'M12 3.4 L19 12 L12 20.6 L5 12 Z']],
  gemEmpty: [['s', 'M12 4.2 L18.2 12 L12 19.8 L5.8 12 Z']],
  chest: [['f', 'M3.8 10 C3.8 6.4 7.4 4.4 12 4.4 C16.6 4.4 20.2 6.4 20.2 10 Z'], ['f', 'M3.8 10 H20.2 V19.6 H3.8 Z'], ['F', 'M10.4 8.6 H13.6 V13.4 H10.4 Z']],
  star: [['f', 'M12.00 3.00 L14.41 9.28 L21.13 9.63 L15.90 13.87 L17.64 20.37 L12.00 16.70 L6.36 20.37 L8.10 13.87 L2.87 9.63 L9.59 9.28 Z']],
  sparkle: [['f', 'M12 1.8 C12.8 8 16 11.2 22.2 12 C16 12.8 12.8 16 12 22.2 C11.2 16 8 12.8 1.8 12 C8 11.2 11.2 8 12 1.8 Z']],
  diamond: [['F', 'M12 3 L19.4 12 L12 21 L4.6 12 Z']],
  // ---- buffs and status effects (js/data/statuses.js)
  poison: [['f', 'M12 2.6 C12 2.6 18.8 9.6 18.8 14.6 C18.8 18.4 15.8 21.4 12 21.4 C8.2 21.4 5.2 18.4 5.2 14.6 C5.2 9.6 12 2.6 12 2.6 Z'], ['D', C(9.6, 13.4, 1.75)], ['D', C(14.4, 13.4, 1.75)], ['D', 'M12 15.2 L11 16.9 H13 Z'], ['s', 'M9.6 18.4 H14.4'],
    ['f', C(19.4, 5, 1.7)], ['F', C(5, 6.6, 1.2)]],
  dizzy: [['F', 'M12 1.8 L13.5 5.4 L17.4 5.7 L14.4 8.2 L15.3 12 L12 9.9 L8.7 12 L9.6 8.2 L6.6 5.7 L10.5 5.4 Z'], ['F', 'M4.6 9.2 L5.6 11.6 L8.2 11.8 L6.2 13.5 L6.8 16 L4.6 14.6 L2.4 16 L3 13.5 L1 11.8 L3.6 11.6 Z'], ['F', 'M19.4 9.2 L20.4 11.6 L23 11.8 L21 13.5 L21.6 16 L19.4 14.6 L17.2 16 L17.8 13.5 L15.8 11.8 L18.4 11.6 Z'],
    ['s', 'M4.4 18.6 C8 22.4 16 22.4 19.6 18.6']],
  // UNLOCK: a padlock, for things that open later
  lock: [['s', 'M7.6 11 V7.8 C7.6 5.2 9.5 3.2 12 3.2 C14.5 3.2 16.4 5.2 16.4 7.8 V11'], ['f', 'M7 10.8 H17 C18.2 10.8 19 11.6 19 12.8 V18.6 C19 19.8 18.2 20.6 17 20.6 H7 C5.8 20.6 5 19.8 5 18.6 V12.8 C5 11.6 5.8 10.8 7 10.8 Z'], ['F', C(12, 14.8, 1.5)], ['s', 'M12 15.4 V17.8']],
  iceBlock: [['f', 'M12 2.4 L20.4 6.8 V17.2 L12 21.6 L3.6 17.2 V6.8 Z'], ['s', 'M3.6 6.8 L12 11.2 L20.4 6.8 M12 11.2 V21.6'], ['s', 'M6.4 11.4 L9 13 M15.2 15.6 L17.6 13.8 M9.4 5.8 L12 7.2']],
  horn: [['f', 'M2.8 9.2 L6.4 8.2 C11 8 14.4 6.2 17.2 2.8 C19.4 6.4 19.6 13.4 17.2 17.4 C14.2 14.6 10.8 13.4 6.6 13.6 L3.6 13.8 Z'], ['f', 'M6.8 13.6 L8.6 20.6 H11.6 L10.6 14 Z'], ['s', 'M20.6 5.4 L22.8 3.8 M21.2 10 H23.2 M20.6 14.6 L22.6 16']],
  // ---- places (travel map)
  bell: [['f', 'M12 4.2 C8 4.2 6.4 7.4 6.4 10.6 V14.6 L4.4 17.6 H19.6 L17.6 14.6 V10.6 C17.6 7.4 16 4.2 12 4.2 Z'], ['F', C(12, 19.8, 1.7)],
    ['f', 'M12 4.2 C12.2 2.4 13.8 1.4 16.2 1.8 C15.6 3.6 14 4.4 12 4.2 Z']],
  // ---- HUD and buttons
  soundHigh: [['f', 'M3.6 9.4 H7.4 L12 5.4 V18.6 L7.4 14.6 H3.6 Z'], ['s', 'M15 9 C16.2 10.6 16.2 13.4 15 15 M17.8 6.4 C20.4 9.4 20.4 14.6 17.8 17.6']],
  soundLow: [['f', 'M3.6 9.4 H7.4 L12 5.4 V18.6 L7.4 14.6 H3.6 Z'], ['s', 'M15 9 C16.2 10.6 16.2 13.4 15 15']],
  butterfly: [['f', 'M12.6 11.4 C13.4 7 17 3.4 20.6 4 C22.4 4.4 21.6 9.4 19.4 11.4 C17.6 12.9 14.6 12.8 12.6 12.4 Z'], ['f', 'M12.6 11.4 C13.4 7 17 3.4 20.6 4 C22.4 4.4 21.6 9.4 19.4 11.4 C17.6 12.9 14.6 12.8 12.6 12.4 Z', 0, 1],
    ['f', 'M12.8 13 C15.4 13.2 18.6 14 18.8 16.4 C19 19 16.4 20.8 14.8 19.4 C13.4 18 12.8 15.2 12.8 13 Z'], ['f', 'M12.8 13 C15.4 13.2 18.6 14 18.8 16.4 C19 19 16.4 20.8 14.8 19.4 C13.4 18 12.8 15.2 12.8 13 Z', 0, 1], ['s', 'M12 9.4 V18'], ['s', 'M12 9.2 C11.6 7.4 10.6 6.2 9.4 5.6 M12 9.2 C12.4 7.4 13.4 6.2 14.6 5.6']],
  soundOff: [['f', 'M3.6 9.4 H7.4 L12 5.4 V18.6 L7.4 14.6 H3.6 Z'], ['s', 'M15.4 9.4 L20.6 14.6 M20.6 9.4 L15.4 14.6']],
  close: [['s', 'M6.2 6.2 L17.8 17.8 M17.8 6.2 L6.2 17.8']],
  none: [['s', C(12, 12, 7.6)], ['s', 'M6.6 17.4 L17.4 6.6']],
  up: [['F', 'M12 6 L19 17 H5 Z']],
  down: [['F', 'M12 18 L19 7 H5 Z']],
  play: [['f', 'M7.6 4.6 L19.4 12 L7.6 19.4 Z']],
  rotL: [['s', 'M5.4 13.6 A7 7 0 1 0 7.6 6.6'], ['s', 'M4.2 4.2 L7.8 6.6 L5.4 10']],
  rotR: [['s', 'M5.4 13.6 A7 7 0 1 0 7.6 6.6', 0, 1], ['s', 'M4.2 4.2 L7.8 6.6 L5.4 10', 0, 1]],
};
export const ICON_NAMES = Object.keys(ICONS);

const SW = 1.6;   // the one stroke weight
const tf = (r, m, dy) => (dy ? `translate(0 ${dy})` : '') + (m ? ' matrix(-1 0 0 1 24 0)' : '') + (r ? ` rotate(${r} 12 12)` : '');
const tAttr = (r, m, dy) => (r || m || dy ? ` transform="${tf(r, m, dy).trim()}"` : '');

// The drawing only. opts: ink (default currentColor), halo (dark under-line color; null = none), tint (fill opacity).
export function iconInner(name, { ink = 'currentColor', halo = '#05222e', haloA = .55, tint = .32 } = {}) {
  const parts = ICONS[name]; if (!parts) return '';
  const under = halo ? `<g class="h" fill="none" stroke="${halo}" stroke-opacity="${haloA}" stroke-width="${SW + 2.2}">` +
    parts.filter(p => p[0] !== 'D').map(([k, d, r, m, dy]) => `<path d="${d}"${tAttr(r, m, dy)}${k === 'F' ? ` fill="${halo}" fill-opacity="${haloA}"` : ''}/>`).join('') + '</g>' : '';
  const top = parts.map(([k, d, r, m, dy]) => {
    const t = tAttr(r, m, dy);
    if (k === 'D') return `<path class="d" d="${d}"${t} fill="${halo || '#05222e'}" fill-opacity=".8"/>`;
    if (k === 'F') return `<path d="${d}"${t} fill="${ink}"/>`;
    return `<path d="${d}"${t} fill="${k === 'f' ? ink : 'none'}"${k === 'f' ? ` fill-opacity="${tint}"` : ''} stroke="${ink}"/>`;
  }).join('');
  // the tint fill sits under the lines: paint fills first by putting the line strokes in the same path (fill draws before stroke)
  return `<g stroke-width="${SW}" stroke-linecap="round" stroke-linejoin="round">${under}<g class="i">${top}</g></g>`;
}

// A whole inline SVG. opts: size (css length or px number; default from CSS), color (ink; default gold from CSS), cls (extra classes), label (spoken name;
// without one the icon is hidden from screen readers), plus iconInner's options.
export function icon(name, { size, color, cls = '', label, ...o } = {}) {
  if (!ICONS[name]) return '';
  const px = typeof size === 'number' ? size + 'px' : size;
  const css = (size != null ? `width:${px};height:${px};` : '') + (color ? `color:${color};` : ''), sz = css ? ` style="${css}"` : '';
  const a11y = label ? ` role="img" aria-label="${label}"` : ' aria-hidden="true"';
  return `<svg class="ic ic-${name}${cls ? ' ' + cls : ''}" viewBox="0 0 24 24"${sz}${a11y} focusable="false">${iconInner(name, o)}</svg>`;
}

// Same as icon() but as an element (for append()).
export function iconEl(name, opts) {
  const t = document.createElement('template'); t.innerHTML = icon(name, opts); return t.content.firstChild || document.createTextNode('');
}

// data: URL with a plain one-color glyph (no halo): for CSS mask-image, where the color comes from the element's background.
export function iconUrl(name, color = '#000') {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${iconInner(name, { ink: color, halo: null, tint: .45 })}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

// Draw on a 2D canvas, centered at (x, y), `size` px across. o: ink, halo, haloWidth (px, in canvas units), glow, glowBlur.
export function drawIcon(g, name, { x, y, size, ink = '#ffe3a0', halo = '#05222e', haloWidth = 0, glow = null, glowBlur = 0, tint = .45 } = {}) {
  const parts = ICONS[name]; if (!parts) return;
  const k = size / 24, paths = parts.map(([kind, d, r = 0, m = 0, dy = 0]) => ({ kind, p: new Path2D(d), r, m, dy }));
  const each = fn => { for (const q of paths) { g.save(); g.translate(x - 12 * k, y - 12 * k); g.scale(k, k); g.translate(12, 12 + q.dy);
    if (q.m) g.scale(-1, 1); if (q.r) g.rotate(q.r * Math.PI / 180); g.translate(-12, -12); fn(q); g.restore(); } };
  g.lineCap = 'round'; g.lineJoin = 'round';
  if (halo && haloWidth) each(q => { if (q.kind === 'D') return; g.shadowColor = glow || 'transparent'; g.shadowBlur = glowBlur;
    g.lineWidth = SW + haloWidth / k; g.strokeStyle = halo; g.stroke(q.p); if (q.kind !== 's') { g.fillStyle = halo; g.fill(q.p); } });
  g.shadowBlur = 0;
  each(q => {
    if (q.kind === 'D') { g.fillStyle = halo || '#05222e'; g.fill(q.p); return; }
    if (q.kind === 'F') { g.fillStyle = ink; g.fill(q.p); return; }
    if (q.kind === 'f') { g.globalAlpha = tint; g.fillStyle = ink; g.fill(q.p); g.globalAlpha = 1; }
    g.lineWidth = SW; g.strokeStyle = ink; g.stroke(q.p);
  });
}

// CSS hooks: a few ornaments are drawn by stylesheets (:before / :after). Publish those glyphs as --ic-<name> variables on
// :root, used as masks in css/icons.css and friends.
// --ic-<name> is a one-color (black) glyph for `mask`; --icg-<name> is a ready gold picture for `background`.
const CSS_ICONS = ['sparkle', 'diamond'], CSS_GOLD = ['diamond'];
if (typeof document !== 'undefined') {
  const root = document.documentElement.style;
  for (const n of CSS_ICONS) root.setProperty('--ic-' + n, iconUrl(n));
  for (const n of CSS_GOLD) root.setProperty('--icg-' + n, iconUrl(n, '#ffd98a'));
}
