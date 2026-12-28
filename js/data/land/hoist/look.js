// HOIST, every color. Main color: warm rose stone. Accent: the sea green and amber of the glass floats that light the town.
export const STONE = { set: ['#c4a9a4', '#b2979c', '#d3bbae', '#a48c98', '#bda09a', '#c9b0a6'], gap: '#6d5569', light: '#ecd8c8', moss: '#6f9a6c' };
export const WALLSTONE = { set: ['#a98f9b', '#9a8194', '#b89ea2', '#8d768c', '#ad9298'], gap: '#574661', light: '#dcc4bf', moss: '#5f9170' };
export const EARTH = ['#c9a27c', '#b98f6d', '#d8b48c', '#a97f63'];
export const COPING = '#cdb5ab';
export const WOOD = { post: '#7a4e38', pale: '#b98455', dark: '#4e3228', rope: '#c9a977', iron: '#3d3644', wet: '#6a4a44' };
export const FLOATS = ['#ffb84a', '#5fd8b8', '#ff8f6a', '#ffcf6a', '#7fe0d0'];          // the glass floats, day color. At night they glow in the same color, warmer
export const CLOTH = ['#e8705a', '#f3e6cc', '#3f8f92', '#f0b45a', '#d8dfe6', '#b0506a'];
// the light of the day. hour -> every number the town changes. Between two of them it is mixed
//   sun: color, strength. sky/ground/fill: the light from everywhere. dome: top, mid, low, rose, warm, veil. clouds: haze, rose, shade, lit, warm. sea: how bright. night: 0..1 for lamps and windows. fog: color
export const DAY = [
  { h: 0,    night: 1,   sun: ['#a8b4ff', 1.35], sky: '#8f9cf0', ground: '#6a5aa0', fill: 1.12, dome: ['#1c2468', '#3c4aa0', '#8a6ab8', '#6a58ac', '#c08ac0', '#6a74b8'], clouds: ['#5a4f98', '#7a62a8', '#2c2f6c', '#8a8ed0', '#b08ac8'], leaf: '#4f5aa6', sea: ['#46509c', .52], fog: '#6d68b4' },
  { h: 5,    night: 1,   sun: ['#a8b4ff', 1.35], sky: '#8f9cf0', ground: '#6a5aa0', fill: 1.12, dome: ['#1c2468', '#3c4aa0', '#8a6ab8', '#6a58ac', '#c08ac0', '#6a74b8'], clouds: ['#5a4f98', '#7a62a8', '#2c2f6c', '#8a8ed0', '#b08ac8'], leaf: '#4f5aa6', sea: ['#46509c', .52], fog: '#6d68b4' },
  { h: 6.6,  night: .25, sun: ['#ffd0a0', 1.9],  sky: '#cdc6f4', ground: '#a088b8', fill: 1.12, dome: ['#5a74d8', '#9fb0f0', '#ffd8b8', '#ffb8c4', '#ffcf9c', '#ffe9dc'], clouds: ['#ffd0b8', '#ffb8c4', '#9a8ac8', '#fff0e0', '#ffd8a8'], leaf: '#e6c8d8', sea: ['#f0c8d0', .92], fog: '#dcc4dc' },
  { h: 9,    night: 0,   sun: ['#fff0cf', 2.6],  sky: '#d4e2ff', ground: '#a392bc', fill: 1.2,  dome: ['#3f6ae0', '#7eb0f6', '#ffe6c8', '#f0cbdc', '#ffe8b4', '#ffffff'], clouds: ['#ffe6d0', '#f6cfdc', '#a8a4dc', '#ffffff', '#fff0c8'], sea: ['#ffffff', 1], fog: '#cfc9ea' },
  { h: 15.5, night: 0,   sun: ['#ffeabf', 2.6],  sky: '#cfdcff', ground: '#a08cc0', fill: 1.18, dome: ['#3f63d6', '#7ea8f2', '#ffdcb0', '#f3bfd0', '#ffdf9c', '#fff6ea'], clouds: ['#ffdcb0', '#f3bfd0', '#a99ad8', '#fff6ea', '#ffdf9c'], sea: ['#ffffff', 1], fog: '#cfc3e4' },
  { h: 18.4, night: .3,  sun: ['#ffb070', 2.3],  sky: '#d8b4e8', ground: '#a878a8', fill: 1.08, dome: ['#4a4ab0', '#a074c8', '#ffa66a', '#ff8a94', '#ffc060', '#ffc8a8'], clouds: ['#ffa878', '#ff8a94', '#6a4a98', '#ffd0a8', '#ffa050'], leaf: '#f2c4bc', sea: ['#ffb09a', .86], fog: '#d89ab8' },
  { h: 20,   night: .85, sun: ['#d090d8', 1.45], sky: '#9c94ec', ground: '#7a5ca4', fill: 1.12, dome: ['#23286e', '#4c4aa4', '#d8749c', '#a85fa8', '#ff9a80', '#8a6cb8'], clouds: ['#b0649c', '#a85fa8', '#3a3478', '#c08cc8', '#e88a98'], leaf: '#8a72b4', sea: ['#7a66b0', .64], fog: '#8a6cb4' },
  { h: 21.4, night: 1,   sun: ['#a8b4ff', 1.35], sky: '#8f9cf0', ground: '#6a5aa0', fill: 1.12, dome: ['#1c2468', '#3c4aa0', '#8a6ab8', '#6a58ac', '#c08ac0', '#6a74b8'], clouds: ['#5a4f98', '#7a62a8', '#2c2f6c', '#8a8ed0', '#b08ac8'], leaf: '#4f5aa6', sea: ['#46509c', .52], fog: '#6d68b4' },
];
