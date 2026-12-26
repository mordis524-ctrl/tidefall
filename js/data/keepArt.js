// THE NEW KEEP'S PAINT (switch `demoKeep`): colors and what is painted where. The brushes are js/kit/keepArt.js. Without the switch the map keeps
// its plain gray test look (js/data/mapLooks.js). Meters, seen from the middle of a room: x right, z toward the camera.
export const KEEP_PAINT = {
  low: '#c3d2ea', high: '#fff2dc', deep: '#9fb3da', side: '#4b4a78', edge: '#f2c66a', sand: '#e6c78e',
  slab: '#6f7fa8', step: '#c9b48e', kerb: '#8f86ae', wall: '#a59bc0', wallTop: '#d9cbe0', wood: '#b0764a', cloth: '#3f8fa6', dark: '#3a2c58', prop: '#b9aecb', bell: '#e2a63e',
  lamp: '#ffc46b', lampCore: '#fff0c8', go: [1.5, 1.05, .45],
  seaTop: '#3fc6c4', seaDeep: '#14688c', foam: '#d6fff2', bed: '#175a78', roof: '#2f9aa6', look: '#6ff0e0', window: '#ffc566',
  wet: '#2fa9c9', drip: '#a4f4ff', dry: '#d8a35c', coat: '#25b5ac', gold: '#ffc650', tag: '#ffe2ab',
};
// the stones of the walls: [foot, body, lit top]
export const WALL_PAINT = {
  joint: '#2c2950',
  flags: [['#4a4a80', '#7179aa', '#a7b3d6'], ['#50427a', '#8070a6', '#b9a5cf'], ['#3d5c86', '#5f8fae', '#a4d2d6'], ['#5c4474', '#9a7a9f', '#d8b3bd'], ['#6a5470', '#b08d86', '#ecc9a0']],
  cap: ['#8a7fae', '#c5b7d6', '#f7ead9'], gold: '#f0bd58', moss: ['#1c5a5a', '#2f8f72', '#74c583', '#cdeb9c'], coral: ['#c23a63', '#ff7a83', '#ffd0a8'], shell: ['#d98a6a', '#ffd9b0', '#fff4dc'], under: ['#5b5f96', '#2f7f9c', '#1a5f80'],
};
// COATS of the drying room: one row, one crew
export const COATS = ['#2f8f96', '#e2574c', '#e8b84a', '#3f5fae', '#8a5ab0', '#f1e3c6', '#d9718f', '#4c9a73'];

// What is painted on the floors: [picture, dx, dz, width, depth, turn in degrees, strength]. Pictures: PICTURES in js/kit/keepArt.js
export const DECALS = {
  beach: [['weed', -5.4, -4.6, 5, 2.6, 24], ['weed', 5.4, 5.2, 4.6, 2.4, 200], ['shells', -7.4, .6, 2.6, 2.6, 0], ['shells', 3.2, -5.6, 2.4, 2.4, 60], ['shells', .6, 6, 2.6, 2.6, 130], ['coral', 8.2, 1.4, 2.8, 2.8, 20], ['coral', -4.6, 5.6, 2.4, 2.4, 80], ['petals', 5.8, -2, 3.4, 2.6, 0]],
  toll: [['seal', 0, .2, 8.6, 8.6, 0, .95], ['sand', -9, 2.6, 6, 5, 20], ['tide', 6, -4, 8, 6, 0, .6], ['shells', -7.4, 5.4, 2.6, 2.6, 40], ['coral', 9.4, 4.6, 3.4, 3.4, 200], ['petals', -3, -6, 4, 3, 10]],
  causeway: [['tide', 0, 20, 7, 7, 0, .7], ['moss', -2.6, 17.6, 2.6, 2.6, 0], ['shells', 2.6, 6.6, 2.4, 2.4, 80], ['weed', 0, -6.6, 6.6, 3, 8], ['tide', 0, -20, 7, 7, 90, .7], ['coral', -2.9, -9.4, 2.6, 2.6, 120], ['puddle', 1.5, -18.6, 3, 2.2, 0], ['petals', 1.5, 21, 4, 3, 40], ['sand', -2, 0, 5, 3, 90, .8]],
  cross: [['sun', 0, 0, 12.6, 12.6, 0, .92], ['petals', -6.4, 5.4, 4.4, 3.4, 20], ['petals', 6, -5.6, 4, 3, 200], ['moss', 8, 4.6, 3, 3, 40], ['shells', -8, -3.6, 2.2, 2.2, 10]],
  drying: [['rug', 0, 0, 2.5, 15.4, 0, 1], ['tide', -8, 5.6, 6, 4, 0, .6], ['tide', 8, -5, 7, 4, 0, .6], ['puddle', 6.8, 6.4, 2.8, 1.6, 0], ['puddle', -6.2, -6.6, 2.4, 1.5, 30]],
  lock: [['weed', -8, 7.6, 5, 3, 10], ['weed', 8, -8, 5, 3, 190], ['coral', -10, -8.6, 3.6, 3.6, 30], ['coral', 10, 8.6, 3.6, 3.6, 210], ['shells', 6.4, 4.4, 2.8, 2.8, 0], ['shells', -6, -3, 2.6, 2.6, 90], ['sand', 7.4, -1, 8, 7, 0, .9], ['sand', -7.4, 3, 8, 7, 180, .9]],
  chapel: [['rug', 0, 1.6, 2.7, 18.6, 0, 1], ['window', -7, -6.6, 4.6, 5.6, 0, .9], ['window', -7, .6, 4.6, 5.6, 0, .9], ['window', 7, -3, 4.6, 5.6, 180, .9], ['window', 7, 4.2, 4.6, 5.6, 180, .9], ['seal', 0, -8.2, 5, 5, 0, .8], ['petals', -4, 9, 5, 3.6, 0], ['moss', 8.2, 10, 3, 3, 90]],
  ropes: [['eleven', 0, 0, 20.4, 20.4, 0, .85], ['weed', -8, 6, 4, 2.6, 60], ['shells', 7.4, 6.4, 2.6, 2.6, 0], ['moss', -7.6, -7.4, 3.2, 3.2, 0], ['puddle', 5, -8, 3, 2, 0]],
  unpaid: [['sun', 0, .2, 8.6, 8.6, 0, .95], ['shells', -5.2, 4, 2.2, 2.2, 30], ['petals', 3.6, 5, 4, 3, 0], ['moss', -5.6, -3.4, 2.6, 2.6, 0]],
  end: [['eleven', 0, 0, 25, 25, 0, .9], ['seal', 0, 0, 9, 9, 0, 1], ['weed', -12, 11, 6, 3.6, 30], ['weed', 12.4, -10.6, 6, 3.6, 200], ['coral', -13.4, -12.8, 4, 4, 0], ['coral', 13.6, 12.6, 4, 4, 180], ['shells', 12, 6, 3, 3, 0], ['shells', -11.6, 0, 3, 3, 90], ['tide', 0, 12, 12, 6, 0, .6]],
  pocket: [['rug', .6, .2, 2, 5.4, 0, .9], ['petals', -2, 2.4, 3, 2.4, 0]],
  crypt: [['seal', 0, .2, 6.4, 6.4, 0, .9], ['window', 0, 4.6, 5, 5, 0, .7], ['moss', -6.6, 4.6, 3, 3, 0], ['coral', 6.6, 5, 3, 3, 90]],
};
// bands of wave mosaic from the fire at the Cross to its doors, and along every way
export const BAND = { width: .95, strength: .9 };
// loose things along the edges of every floor: [picture, share, smallest, biggest]
export const EDGES = { every: 3.1, from: .8, to: 1.5, kinds: [['moss', 5, 1.5, 2.6], ['shells', 2, 1.1, 1.7], ['coral', 2, 1.4, 2.2], ['petals', 2, 1.8, 2.8], ['weed', 1, 2.2, 3.2]], skip: ['beach', 'table'] };
// the few real pieces, all of them from the Captain's yard (js/kit/tideKit.js, keepLook.js), never where a fight goes through
export const PIECES = [
  ['tidePool', 'toll', -8.6, 5.4], ['tidePool', 'cross', 7.2, 6], ['tidePool', 'cross', -7.4, -5.4], ['tidePool', 'chapel', -7.6, 9.4], ['tidePool', 'ropes', 8, -5.6], ['tidePool', 'unpaid', 4, 4.6], ['tidePool', 'end', 13, 10.4], ['tidePool', 'end', -13, -8.6],
  ['reefGarden', 'toll', 1.6, -8], ['reefGarden', 'lock', -9.2, -9.9], ['reefGarden', 'chapel', 7.4, 10.8], ['reefGarden', 'ropes', 0, -10.4], ['reefGarden', 'end', 13.6, -15.2],
];
// THE SAME KEEP FROM INSIDE (switch `openKeep`, js/kit/keepNear.js). Heights in meters above the floor of the room
export const NEAR = {
  walls: { drying: 5.2, lock: 2.8, chapel: 6.6, ropes: 7.2, unpaid: 4.4, end: 7, pocket: 4.3, crypt: 4.7 }, ragged: .07,      // on every side now; ragged = how much the crown of a wall goes up and down
  vault: { pocket: .8, crypt: 1.1 },                                          // these two have a roof: how far it rises in the middle
  arch: { from: 4, spring: 3.7, apex: 5, deep: .8, pier: .8 },                // doorways: rooms with walls at least `from` high get one
  ribs: [{ room: 'chapel', at: [-9.6, -4.4, .8, 6, 10.6], spring: 4.7, apex: 8.6, wide: .55, deep: .5, roof: [[-12.2, -9.6, -1, 1], [-9.6, -4.4, -1, 1], [-4.4, .8, -1, -.24], [6, 10.6, .24, 1]] }],      // roof = [from, to, left, right]: what is left of it
  beams: 5.35, ropes: 6.75, end: 6.1,
  wood: { beam: '#9a6a4c', dark: '#5a3f58', gold: '#ffc650' }, stone: { side: '#8f86ae', cap: '#d9cbe0' },
  light: '#9a5a20', glow: 2.1, flame: [.62, .92], foot: -1.15,          // flame = width and height of the fire on a post · foot = no wall goes deeper into the sea than this
};
