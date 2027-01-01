// THE LOOKS OF THE MENUS (switch `waterMenus`, docs/WATER_MENUS.md). One menu, several looks: words and places are the same in every look (css/menuWater.css), a look is a picture,
// a way to move (js/menuWater/shaders.js) and what floats on it. Water is the only one so far; volcano, cherry blossom and so on come later as further entries here.
// Pure, imports nothing.
export const LOOK = 'water';                     // which one is on

export const LOOKS = {
  water: {
    name: 'Water',
    // the title: a land above, its mirror below
    title: { picture: 'assets/art/menus/title.webp', size: [3200, 1800], keep: .5 /* what stays in the middle when the window is narrow, 0 left to 1 right */, shore: [.70, .60] /* where the water starts, wide and tall windows: 0 top to 1 bottom */, floats: 'seed' },
    // everywhere else: we look down into water that mirrors the land he is in. A land without a row here mirrors the last picture of the game
    lands: {
      title: { picture: 'assets/art/menus/bloomland.webp', floats: 'seed' },          // settings and hero list, opened from the title
      bloomland: { picture: 'assets/art/menus/bloomland.webp', floats: 'seed' },
      newBellwake: { picture: 'assets/art/menus/halfstorm.webp', floats: 'petal' },
      hoist: { picture: 'assets/art/menus/hoist.webp', floats: 'petal' },
      homeIsland: { picture: 'assets/art/menus/home.webp', floats: 'leaf' },
      drownedKeep: { picture: 'assets/art/menus/keep.webp', floats: null },
    },
    floats: 8,                                   // how many things lie on the water
    deep: ['#0557a8', '#0f99d6'],                // the water itself, dark and light
    move: {                                      // a ring: how strong, 1 = a touch of the finger
      over: .22, overEvery: 70,                  // the mouse goes by: a small one every so many pixels
      choose: .75,                               // the next word
      press: 1.6, press2: .8, press2After: .13,  // he picks one: a splash and a second ring
      drag: .5, slide: .55, slideEvery: 16,      // a slider: one every so many pixels
      calm: .28, calmEvery: 3.4,                 // nobody touches anything: one faint ring under the chosen word, every so many seconds
      change: .9, close: .42,                    // seconds a new screen takes to spread, and to go back into the game
    },
  },
};

// SETTINGS, on a few short pages (js/menuWater/pages.js). Every row finds its page here by an id or a name inside it, from top to bottom. A row nobody knows goes to the
// bottom of the page named in `LOST`, so nothing can get lost when another chat adds one.
export const PAGES = [
  { id: 'sound', name: 'Sound', rows: ['#volR', '#musR', '#musMute', '#voiR'] },
  { id: 'picture', name: 'Picture', rows: ['#gfxMode', '#setFull', '#oc_far', '#oc_fov', 'Camera swings'] },
  { id: 'controls', name: 'Controls', rows: ['#moveMode', '#oc_speed', 'Up and down', 'Play with', 'Double tap', 'Jump', '#padRumble', '#padSigns', '#wmKeys'] },
  { id: 'screen', name: 'Screen', rows: ['[data-fade]', '[data-text]', '[data-size]', '[data-signs]', '#setReport', '.credit'] },
  { id: 'keys', name: 'Your buttons', under: 'controls', rows: ['#ocMap', '#keyList', '#padList'] },          // one step deeper: a long list, opened from Controls
];
export const LOST = { '#ocSet': 'controls', '': 'screen' };
