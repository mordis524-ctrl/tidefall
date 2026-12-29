// THE HOME ISLAND, every color of its own: pale chalk and driftwood against sea green, the colors of the lighthouse. Sky, sea and light are Halfstorm's (js/data/land/newvale/colors.js).
export const PAINTS = {   // wild ground: base, shade, sunlit, third tone, flower
  sand:   ['#f4e2bb', '#dfc498', '#fff3d2', '#ecd5a8', '#ffffff'],
  meadow: ['#74b88c', '#3f9088', '#b4d98a', '#8cc890', '#fff6dc'],
  hill:   ['#86c08c', '#4c9a8a', '#cbe296', '#a2d094', '#fff6dc'],
};
export const SKINS = { path: { style: 'dirt', base: '#ecd3a2', edge: '#b99a78', tones: ['#fbe8bd', '#d3b184', '#f3dcae', '#e0c394'] } };
export const ROCK = { low: '#aaa4b4', body: '#d8cbc2', light: '#fbf0de', band: '#fff2da', shade: '#8f8cbc', moss: '#5aa58a', wet: '#53648a' };
export const PIECE = { all: '#ffffff', old: [1.22, 1.27, 1.42], cream: [.98, 1, 1.08], arch: [1.24, 1.30, 1.46] };          // a color laid over his pieces: everything, the old rocks, the cream edges and blocks of the old walls and steps, the arch. Numbers over 1 make a piece paler than it was painted
// NOLAN'S ROOM (js/land/northland/room.js): the tint over ChatGPT's two pictures (walls, things), its lamps, and what one sees through the windows
export const ROOMLOOK = {
  tint: ['#d9cdbf', '#ece2d6'], sky: ['#fbe6cf', '#a8cbe6'], sea: ['#7fc4d2', '#3f9fb4'],
  lamps: [{ at: [-1.95, .75, .95], color: '#ff9a4a', power: 13, far: 6, fire: true }, { at: [0, 2.8, -.7], color: '#ffd9a8', power: 8, far: 8 }],
  windows: [{ wall: 2, from: -102, to: -50 }, { wall: 3, from: 50, to: 102 }], pane: { r: 4.22, y: [.8, 3.05] },          // degrees around the room, 0 = the bed
};
