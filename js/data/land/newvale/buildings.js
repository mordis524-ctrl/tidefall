// The buildings of the new land: where they stand, how big they are, and what nobody can walk through.
// SHAPE step: stand-ins at their real size. Pure data, no three.js. x east, z south, y = meters above the sea.
// Positions inside a place are measured from its center (x, z), heights from its own ground (h).

export const TINTS = {
  stone: '#f7d9b5', stoneDim: '#e0bfa6', shade: '#9389ac', deep: '#656085',
  teal: '#256778', sea: '#3ca9a3', rose: '#fa6679', wood: '#a9664b', woodDark: '#74463f', woodPale: '#cb8c66',
  gold: '#ffde77', dark: '#34243d', moss: '#387868', iron: '#4a4560', rope: '#d9b27c', saffron: '#ffb730', cream: '#fff1d2',
  glass: '#ffd98a', ivy: '#2f8a5c', leaf: '#8cc85a', plaster: '#f4dcb8', coral: '#f0785c', slate: '#6a78a8', sand: '#f2d9a4',      // glass = a window with light behind it
};

export const PLACES = {
  castle: { at: [0, -174], h: 68, yaw: 0, size: 1.35 },
  keep: { at: [-190, -148], h: 47, yaw: Math.atan2(-.677, -.736) },          // local z looks out to the sea, x runs along the cliff (+ = southwest). The sea lies 47 m below, KEEPAT in shape.js
  mill: { at: [-78, 58], h: 21, yaw: Math.PI / 4 },            // the sails look south-east
  gate: { at: [-186, 150], h: 3.2, yaw: Math.atan2(36, 8) },   // the flat face looks toward (-150, 158)
  crossing: { at: [136, -182], h: 68, yaw: 0 },
};

// Which model stands at which place: near = whole, far = simple (beyond `lod` meters, and what throws the shadow), wet = below this height in its own meters it is dark from the sea
export const MODELS = [
  { file: 'castle', place: 'castle', near: 'castle', far: 'castleFar', lod: 150 }, { file: 'keep', place: 'keep', near: 'keep', far: 'keepFar', lod: 125, wet: -41 }, { file: 'mill', place: 'mill', near: 'mill', far: 'millFar', sails: 'sails', lod: 95 },
  { file: 'gate', place: 'gate', near: 'gate', far: 'gateFar', lod: 90 }, { file: 'crossing', place: 'crossing', near: 'crossing' },
];
// a and b = the two ends, h = the height at each end, w = width
export const BRIDGES = [
  { id: 'beach', a: [-97, 166.4], b: [-116, 163.7], h: [3.95, 3.7], w: 7 },
  { id: 'mill', a: [-90.5, 91.9], b: [-109.5, 90.1], h: [19.3, 18.8], w: 7 },
  { id: 'shelf', a: [-82, -58.2], b: [-101, -59.8], h: [45.4, 45.6], w: 7 },
];
export const PIER = { a: [30, 184], b: [30, 220], h: [2.6, 1.9], w: 7 };

export const CASTLE = {
  wall: { x: 40, z: 22, top: 12, thick: 3 },                  // outer faces of the curtain wall
  corners: [                                                  // x, z, radius, wall top, roof tip, roof color
    [-37, 19, 5.2, 18, 30, 'teal'], [37, 19, 5.2, 16.5, 27, 'sea'], [-37, -19, 5.2, 21, 34, 'sea'], [37, -19, 5.2, 19, 31, 'teal'],
  ],
  gate: { z: 23.6, w: 15, d: 9, top: 17, ridge: 26, door: [7, 9], towers: [[-8.4, 20.6, 4, 21, 33, 'teal'], [8.4, 20.6, 4, 21, 33, 'teal']] },
  hall: { x: 3, z: -1, w: 19, d: 26, top: 27, ridge: 47 },
  wings: [[-20, -5, 26, 15, 14, 23], [23, -6, 24, 14, 12, 20]], // x, z, w, d, wall top, ridge
  towers: [                                                   // the last word = a gold tip
    [-9, -10, 5.2, 50, 70, 'teal', 'gold'], [16.5, -11, 4.2, 40, 57, 'sea', 'gold'], [-28, -7, 3.7, 38, 52, 'rose'],
    [32, -6, 3.4, 31, 44, 'teal'], [4, -17.5, 3, 47, 62, 'sea'], [-14, 8, 2.5, 28, 41, 'sea'], [19.5, 7, 2.7, 23, 36, 'rose'],
  ],
  turrets: [[-39, 1.5, 2.5, 22, 34, 'rose'], [39, -1, 2.3, 20, 30, 'sea'], [-17, -21.2, 2.6, 27, 39, 'teal'], [21, -21.2, 2.2, 21, 32, 'rose']],      // slim ones in the middle of the side walls and the back wall
  tints: { stone: '#77727f', stoneDim: '#605c6c', shade: '#4d4a5c', deep: '#393648', sand: '#66606e', teal: '#1b2036', sea: '#242a46', rose: '#451a30', wood: '#3c2c36', woodDark: '#241b28', woodPale: '#554250', gold: '#94713e', dark: '#120e1c', moss: '#2b3340', iron: '#2c2b3c', saffron: '#80182a', cream: '#8d8599', glass: '#ffb050', ivy: '#2c2a38', leaf: '#46424e', plaster: '#5d5669', coral: '#641426', slate: '#343752' },          // dark stone, slate roofs, cloth like dried blood. The land below stays bright
  lit: [-8.5, 45.5, -5.6],                                    // the one window behind which there is light, high in the tallest tower
  bridges: [[0, 2, 33], [1, 3, 27]],                          // from tower, to tower, height of the walkway
};

// The Drowned Keep, a whole cliff: y = 0 is the shelf on top, y = -47 the sea. Its door is at the top on the land side and shut
export const KEEP = {
  tower: { x: 0, z: -5, r: 10, high: 27, low: 12 },           // stands on the edge and runs all the way down into the water as a round bastion
  stump: { x: -17.5, z: -3, r: 5, high: 9 },                  // a second tower, broken off low
  wall: { x: 0, z: 4, w: 50, d: 6, top: 2.4 },                // the face of the halls in front of the cliff, its rest sticks out on top as a low wall
  bastions: [[-23, 6, 4.6, -12], [23, 6, 4.6, -7]],           // x, z, r, top: round buttresses at both ends
  hall: { x: 0, z: 11.2, w: 27, d: 9.8, top: -33 },           // the lowest hall steps forward, half in the water
  court: [[-19, 19, 1.5, -40], [-11, 23, 1.4, -43], [12, 21, 1.5, -39], [20, 17, 1.6, -41.5], [4, 25.5, 1.2, -44.6]],      // broken pillars in the shallow water: x, z, r, top
  door: { z: -15, w: 4, h: 6, porch: [7.4, 5, 9] },
  feet: [[-18.9, 8.3, 2.4, 2.8, -33], [18.9, 8.3, 2.4, 2.8, -33]],          // the two big buttresses beside the end towers, standing in the water: x, z, w, d, top
  heaps: [[17.2, 12.4, 2.4, -45], [-16.4, 12.8, 2.2, -45.8], [29.4, 8, 2.2, -45.8], [-29.8, 7.8, 2.3, -45.9]],          // blocks in the water: x, z, r, top
  drums: [[-14.6, 20.2, 1.6, 3.4, -46.4, Math.PI / 6], [8.4, 24.2, 1.6, 2.6, -46.4, -Math.PI * 5 / 18], [15.2, 23.4, 1.6, 2.2, -46.4, Math.PI * 4 / 9]],          // toppled pieces of the pillars: x, z, w, d, top, yaw
  tints: { shade: '#a596bd', deep: '#776f9a', slate: '#7886b2', dark: '#463a63', coral: '#a86f7c', sand: '#d99a88' },          // its own stone, a little lighter than TINTS; coral and sand = the natural rock in the gaps
};

// Around the castle: poles with rags of cloth along the last stretch of the road (x, z, height, which way the cloth hangs in degrees, which way the pole leans), and the long banners on the castle's front wall (x, z, top, width, length)
export const POLES = [[31, -121.2, 6.4, 20, .10], [31.5, -138.4, 5.8, -15, -.13], [46, -122.6, 6.0, 35, -.08], [45.5, -139.6, 6.6, 0, .12], [61, -129.6, 5.6, 50, .16], [-31, -119, 6.2, -25, .11], [-32, -136, 5.4, 10, -.15], [81, -143.6, 6.2, 60, .09]];
export const BANNERS = [[-35, -143.6, 83.6, 4.2, 11.4], [35, -143.6, 83.6, 4.2, 10.2], [-22.5, -143.7, 83.2, 2.4, 7.6]];
export const MILL = { r: 5, r1: 3.5, wall: 15, tip: 20, hub: [15.6, 5.6], sail: 10, turn: Math.PI / 10, store: { x: -8.6, z: -.6, w: 9, d: 7, top: 3.4, ridge: 6.6 }, fence: [9.6, -1, 8, .3, 1.3],
  things: [[0, 5.3, 3.2, 1.6, 4.4], [5.2, 2.7, 1.6, 1.7, 1.3], [-6, 3.9, 2.4, 1.2, 1], [-13.55, -1.4, 1, 3.9, 1.7], [4.15, 3.72, 1.2, 1.2, 1.8]] };          // porch, barrels, sacks, firewood, old millstone: x, z, w, d, top
export const GATE = { w: 9, len: 20, post: 5.6, postTop: 25, shoulder: { x0: 5, x1: 15, z0: -7, z1: 1.3, top: 10 } };
export const CROSSING = { r: 6, top: .25, stones: [[4.6, .6, 1.7, 1.1, 4.3, 1.45], [3.4, -3.4, 2, 1.2, 6, .78], [-.6, -4.7, 1.6, 1.1, 5, -.12]] }; // x, z, w, d, height, yaw

// ---- solids: everything nobody can walk through, in world places; top = meters above the sea
const big = id => PLACES[id].size || 1;          // size = the whole place drawn and shut that many times bigger
const put = (id, x, z) => { const p = PLACES[id]; x *= big(id); z *= big(id); const c = Math.cos(p.yaw), s = Math.sin(p.yaw); return [p.at[0] + x * c + z * s, p.at[1] - x * s + z * c]; };
const near = n => Math.round(n * 1000) / 1000;
const box = (id, x, z, w, d, top, yaw = 0) => { const [X, Z] = put(id, x, z); return { kind: 'box', x: near(X), z: near(Z), w: w * big(id), d: d * big(id), yaw: near(PLACES[id].yaw + yaw), top: near(PLACES[id].h + top * big(id)) }; };
const round = (id, x, z, r, top) => { const [X, Z] = put(id, x, z); return { kind: 'round', x: near(X), z: near(Z), r: r * big(id), top: near(PLACES[id].h + top * big(id)) }; };

const C = CASTLE, K = KEEP, M = MILL, G = GATE.shoulder;
const pierEnd = side => { const { a, b, w } = PIER, l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, k = side * (w / 2 - .1); return { kind: 'round', x: near(b[0] - uz * k), z: near(b[1] + ux * k), r: .38, top: near(PIER.h[1] + 2.4) }; };

export const SOLIDS = [
  // castle: the whole footprint is shut, the tall parts are here for the camera
  box('castle', 0, 0, C.wall.x * 2, C.wall.z * 2, C.wall.top),
  box('castle', 0, C.gate.z + .9 - C.gate.d / 2, C.gate.w, C.gate.d, C.gate.ridge),
  box('castle', C.hall.x, C.hall.z, C.hall.w, C.hall.d, C.hall.ridge),
  ...[...C.corners, ...C.gate.towers, ...C.towers, ...C.turrets].map(t => round('castle', t[0], t[1], t[2], t[4])),
  // the Drowned Keep
  round('keep', K.tower.x, K.tower.z, K.tower.r, K.tower.high), round('keep', K.stump.x, K.stump.z, K.stump.r, K.stump.high),
  box('keep', K.wall.x, K.wall.z, K.wall.w, K.wall.d, K.wall.top), box('keep', K.hall.x, K.hall.z, K.hall.w, K.hall.d, K.hall.top),
  ...K.bastions.map(b => round('keep', ...b)), ...K.court.map(b => round('keep', ...b)),
  ...K.feet.map(b => box('keep', ...b)), ...K.heaps.map(b => round('keep', ...b)), ...K.drums.map(b => box('keep', ...b)),
  box('keep', 0, K.door.z - .4, K.door.porch[0], K.door.porch[1], K.door.porch[2]),
  // the mill
  round('mill', 0, 0, M.r, M.tip),
  box('mill', M.store.x, M.store.z, M.store.w, M.store.d, M.store.ridge),
  box('mill', ...M.fence), ...M.things.map(b => box('mill', ...b)),
  // the village gate, shut from side to side
  box('gate', 0, (G.z0 + .9) / 2, G.x0 * 2 + .4, .9 - G.z0, GATE.len),
  ...[-1, 1].map(s => box('gate', s * (G.x0 + G.x1) / 2, (G.z0 + G.z1) / 2, G.x1 - G.x0, G.z1 - G.z0, G.top)),
  // the closed way, and the two mooring posts
  ...CROSSING.stones.map(s => box('crossing', ...s)),
  pierEnd(-1), pierEnd(1),
  ...POLES.map(([x, z, h]) => ({ kind: 'round', x, z, r: .22, top: 68 + h, slim: true })),
];
