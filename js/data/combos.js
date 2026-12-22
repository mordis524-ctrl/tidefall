// COMBOS: basic attacks that build up to a big hit. This is the place to tune them.
//
// Change a number, save, refresh the game. Only the class forms listed under `forms` have the combo;
// every other form attacks exactly as before.

export const COMBOS = {
  // GLADIATOR (level 20) and CHAMPION (level 40)
  arena: {
    // ---- the numbers to tune ----
    everyHits: 3,            // every how many hits in a row the big one comes (3 = normal, normal, BIG)
    damageMultiplier: 1.6,   // how hard the big one hits (1.6 = 60% more than a normal hit)
    pauseSeconds: 2.5,       // this long without landing a basic attack and the count starts over

    // who has it (form ids from js/data/classLines.js; for fighters who hit up close, not for thrown spells or arrows)
    forms: ['gladiator', 'champion'],

    // ---- how the big hit looks ----
    look: {
      paint: {
        main: '#e0184a',     // crimson: the body of the big slash
        accent: '#ffb01f',   // gold: the second slash, the star, the sparks
        glow: '#fff0b8',     // pale gold: the bright cutting edge and the heart of the star
        intensity: 1.25,     // overall brightness
      },
      outline: '#4a0826',    // the dark comic-book outline around the slash and the star
      radius: 3.3,           // how far the slash reaches from the hero, in metres (a normal swing is 2 to 2.45)
      starSize: 1.25,        // size of the star on the enemy
      ringSize: 2.3,         // how wide the ring around the star bursts open
      duration: .55,         // seconds the whole effect lasts
      shake: .13,            // screen shake (0 = none; the player's Reduced shake setting always wins)
      shakeDuration: .2,
      punch: .018,           // tiny camera punch-in on impact (0 = none)
      hold: .035,            // tiny freeze on impact, in seconds (0 = none)
      flash: .03,            // faint gold wash over the screen (0 = none; Reduced flashes turns it off)
      light: 30,             // how strongly the hit lights up the ground around it
      sparkCount: 26,
    },
    // the damage number of the big hit
    number: { color: '#fffbe6', outline: '#b3123c', size: 42, lift: 1 },   // lift = how much higher it starts, so the star never hides it
    // the twinkle on the weapon when the NEXT hit is the big one
    glint: { paint: { main: '#ff5a3c', accent: '#ffc53a', glow: '#fff6d0', intensity: 1.3 }, outline: '#4a0826', size: .55, duration: .5 },
  },
};
