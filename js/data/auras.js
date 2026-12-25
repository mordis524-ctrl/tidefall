// AURAS: looping cosmetic effects around the hero (docs/design/REDESIGN.md, Looks). One at a time, picked in the
// Wardrobe, saved per hero (hero.cosmetics.wardrobe.aura). Earned, never bought; the souls system grants them with
// unlockAura(hero, id) from js/looks/heroLooks.js.
//   look     Animation Library id (js/data/animations.js); drawn by js/fx/auraFx.js
//   starter  every hero owns it from the start (alpha: so the owner can try them; set false to make it earned)
//   color    swatch color in the Wardrobe
export const AURAS = {
  homewardWings: { name: 'Homeward Wings', look: 'auraHomewardWings', earned: true, color: '#5dffe0',
    blurb: 'Folded wings of stained glass. They open when you dodge.' },
  dawnChorus: { name: 'The Dawn Chorus', look: 'auraDawnChorus', earned: true, color: '#ffc860',
    blurb: 'A few of the forty larks stay with you. They scatter when you dodge, and always come back.' },
  petalDrift: { name: 'Petal Drift', look: 'auraPetalDrift', starter: true, color: '#ff9ccf',
    blurb: 'Blossom petals drift around you on a soft breeze.' },
  runeOrbit:  { name: 'Rune Orbit', look: 'auraRuneOrbit', starter: true, color: '#8fd8ff',
    blurb: 'Glowing runes circle your waist.' },
  frostBreath:{ name: 'Frost Breath', look: 'auraFrostBreath', starter: true, color: '#cfeeff',
    blurb: 'Cold mist and snow sparkles curl around your feet.' },
  stillRing:  { name: 'Still Ring', look: 'auraStillRing', color: '#6fa8ff',
    blurb: 'A cold ring lies around your feet. Somebody drew it for you.' },   // only in the Ice Caverns, for whoever can stand still (DUNGEON MAPS)
};
