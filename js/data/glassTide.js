// GLASS TIDE (the health bar and the Bag, Look 1): every color and size the code draws with. Layout and text: css/glassTide*.css.
// Sizes are in "design units": the picture is laid out as 1920 x 1080 and scaled to the window (js/hud/glassTide.js `unit`).
// Off switch: `glassTide` in js/data/newLooks.js (?old=glassTide shows the old look).
export const HERO_BAR = {
  w: 1000, h: 122, tube: { x: 500, y: 40, len: 900, half: 31, sag: 9 },   // sag = how far the middle hangs below the ends: nearly straight
  colors: { ink: '#07122e', rim: '#a8fff2', glass: 'rgba(9,20,52,.8)', foam: '#fff3ee', deep: '#8a1244', water: ['#ff9d96', '#ff5673', '#d02458'], lost: '#ffe1ec' },
  low: { at: .3, water: ['#ffb27a', '#ff3d4e', '#b0123c'] },              // under this share of health
  wave: 4.5, splash: 7,                                                  // height of the waves, and how much a hit adds
  beads: { n: 24, drop: 18, r: 7.5, off: 5.6, on: '#7fe4ff', empty: '#5d7fa6' },   // experience: drops of dew under the glass
};
export const FPS = 30;   // the water is redrawn at most this often
// The Bag: a pond at night. The hero stands on the big pad, the moon behind him.
export const POND = {
  art: 'assets/art/glassTide/', back: 'pond.jpg', pad: 'pad-hero.webp',
  deep: ['#174f74', '#0b2c52', '#04203f'],                       // shown until the picture is here
  moon: ['#f0e8c8', '#e4d5a0'], moonGlow: '#c9b98a', ring: '#7ff0e6',
  moonSize: .34, moonUp: .8, padWidth: .84, padDrop: .03,      // in hero heights: moon radius and height, pad width, how far the pad's middle is below his feet
  aside: .85,                                                    // how far he turns toward the page on the other tabs (radians), so his weapon stays in the picture
  petPad: 1.5,                                                  // the pad under a pet alone, in pet widths
};
// The camera while a boss is up: he starts to matter when he is `from[0]` meters up the screen, fully at `from[1]`;
// back = how much further away, up = meters it looks his way, ease = how fast it settles.
export const BOSS_VIEW = { from: [3.5, 10], back: 1.26, up: 3.7, ease: 1.8 };
