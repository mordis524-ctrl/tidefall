// THE NEW BELLWAKE VALE: loose rocks one walks around, and the small things people have left behind. Pure data. Pictures: js/land/newvale/cliffs.js (rocks), buildings.js (things, assets/models/blender/newvale/props.glb).
// BOULDERS: x, z, size (about its radius in meters), which way. In groups of one big and one or two small ones, most at a bend of a road, at water or where a slope begins
const G = (x, z, s, more = []) => [[x, z, s, x * 1.7 + z], ...more.map(([a, b, q]) => [x + a, z + b, q, a * 3 + z])];
export const BOULDERS = [
  ...G(-6, 180, 1.5, [[2.1, .9, .7]]), ...G(58, 186, 1.2, [[-1.9, .5, .6], [.4, 1.8, .5]]), ...G(110, 176, 1.8, [[2.4, -.8, .8]]), ...G(-60, 184, 1.4), ...G(-132, 168, 1.6, [[-2.2, .6, .7]]), ...G(-226, 104, 1.7, [[1.9, 1.7, .8]]), ...G(-252, 20, 1.5, [[1.7, 1.2, .6]]), ...G(-256, -34, 1.9, [[1.6, -2, .8]]), ...G(-251, -99, 1.3), ...G(180, 140, 1.6, [[-2, 1, .7]]),
  ...G(4, 137, 1.3, [[1.8, .4, .6]]), ...G(26, 74, 1.7, [[-2.3, .3, .8], [.6, 2, .5]]), ...G(82, 116, 1.4), ...G(-140, 64, 1.8, [[2.3, .9, .7]]), ...G(-196, 74, 1.5, [[-1.6, 1.4, .7]]), ...G(-224, 22, 1.9, [[2.2, -1.2, .9]]), ...G(-118, 44, 1.2, [[1.6, .6, .6]]), ...G(-40, 48, 1.5), ...G(60, 44, 1.6, [[-1.9, 1.3, .8]]), ...G(-160, 28, 1.4),
  ...G(-84, -70, 1.5, [[-1, 2, .7]]), ...G(-112, -44, 1.3, [[1.7, .7, .6]]), ...G(-72, -4, 1.6, [[2, 1, .7]]), ...G(30, -44, 1.5, [[-1.4, 1.7, .7]]), ...G(84, -56, 1.8, [[2.1, .9, .8]]), ...G(10, 18, 1.3), ...G(-150, -72, 1.5, [[1.9, -.7, .6]]), ...G(-190, -112, 1.4, [[1.5, 1.4, .7]]), ...G(-143, -117, 1.5), ...G(44, 14, 1.4, [[1.8, .6, .7]]), ...G(-20, -66, 1.2),
  ...G(-60, -140, 1.4, [[1.7, .8, .6]]), ...G(-116, -168, 1.6, [[2, -.8, .7]]), ...G(74, -196, 1.5), ...G(112, -172, 1.3, [[-1.6, 1, .6]]), ...G(-108, -128, 1.3), ...G(66, -118, 1.2, [[1.5, .5, .6]]), ...G(-32, -78, 1.5, [[1.8, 1, .7]]),
  ...G(176, 92, 1.7, [[-2, .9, .8]]), ...G(163, 55, 1.5), ...G(230, 58, 1.8, [[1.9, 1.1, .8]]), ...G(169, 31, 1.4, [[1.6, .8, .6]]), ...G(236, -4, 1.6), ...G(150, -46, 1.7, [[2, -1, .7]]), ...G(172, -76, 1.5), ...G(206, -112, 1.8, [[-2.1, .7, .8]]), ...G(158, -134, 1.4, [[1.6, .9, .6]]),
  // FALLEN: a piece of the ridge that came down in the storm. It stands between Curt and the mill, he talks about it (js/data/quests/hoist/mill.js)
  ...G(16.6, -74.6, 3.7, [[-3.6, -1.6, 2.4], [2.9, 2.6, 1.7], [-1.2, 3.4, 1.1], [-5.6, 1, .8]]),
];
// THINGS: which piece, x, z, turned by how many degrees, size. Everything here has seen better days
export const THINGS = [
  // Saffron Mill: a working yard on its sunny side
  ['haystack', -57, 50, 20, 1.15], ['haystack', -52.5, 53.5, 140, .9], ['haystack', -60, 45.5, 75, 1], ['cart', -73.5, 75.5, 205, 1], ['trough', -86, 71, 40, 1], ['woodpile', -69, 48.5, 95, 1], ['fence', -50, 45, 12, 1], ['fence', -53, 44.3, 14, 1], ['fence', -56, 43.4, 18, 1], ['fence', -46.4, 47.2, -48, 1], ['fence', -44.6, 49.6, -58, 1], ['fence', -90, 77, 8, 1], ['fence', -87, 76.7, 3, 1], ['fence', -83.9, 76.6, -4, 1],
  ['haystack', 6, 74, 0, 1.1], ['haystack', 11, 78.5, 80, .95], ['haystack', 1.5, 79, 30, 1], ['haystack', -132, 58, 60, 1.05], ['haystack', -139, 52, 10, .9],
  // signs without words where a way divides
  ['signpost', -12, 175.6, 0, 1], ['signpost', 10, -49, 200, 1], ['signpost', 21, -76, 100, 1], ['signpost', 189, 108.5, 30, 1],
  // old field walls and what is left of something bigger
  ['wallRuin', 20, 84, 25, 1], ['wallRuin', 25, 82, 19, 1], ['wallRuin', 34, 78, 32, 1], ['wallRuin', -154, 71, -40, 1], ['wallRuin', -150, 74.5, -44, 1], ['wallRuin', -183, 58, -70, 1], ['ruinArch', -176, 43, -52, 1.15], ['wallRuin', -196, 6, 15, 1], ['ruinArch', -66, -49, 24, 1.25], ['wallRuin', -59.5, -46.5, 20, 1], ['wallRuin', -73, -51, 30, 1],
  ['ruinArch', -117, -90, 60, 1.2], ['wallRuin', -113.5, -95.5, 62, 1], ['wallRuin', 84, -84, 12, 1], ['wallRuin', 90, -85.5, 15, 1],
  ['stump', 182, 74, 0, 1], ['stump', 191, 33, 80, 1.1], ['stump', 160, -88, 40, 1], ['stump', -146, 45, 10, .9], ['stump', 66, 110, 60, 1], ['woodpile', 186.5, 70.5, 60, 1],
];
// what nobody walks through, in the thing's own directions: r = round, or [x, z, w, d] boxes, and how high
export const BULK = { haystack: { r: 1.5, top: 2.4 }, cart: { r: 1.4, top: 1.8 }, trough: { box: [[0, 0, 2.2, .9]], top: .8 }, woodpile: { box: [[0, 0, 2.6, 1.1]], top: 1.3 }, fence: { box: [[0, 0, 3, .3]], top: 1.1 }, signpost: { r: .3, top: 2.4 }, wallRuin: { box: [[0, 0, 5, .8]], top: .9 }, ruinArch: { box: [[-2.35, 0, 1.3, 1.3], [2.35, 0, 1.3, 1.3]], top: 5 }, stump: { r: .75, top: .8 } };
export function thingSolids(ground) {
  const out = BOULDERS.filter(b => b[2] > .75).map(([x, z, s]) => ({ kind: 'round', x, z, r: s * .8, top: ground(x, z) + s * .9 }));
  for (const [n, x, z, deg, size] of THINGS) { const b = BULK[n], a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), y = ground(x, z); if (b.r) out.push({ kind: 'round', x, z, r: b.r * size, top: y + b.top * size }); else for (const [u, v, w, d] of b.box) out.push({ kind: 'box', x: x + (u * c + v * s) * size, z: z + (-u * s + v * c) * size, w: w * size, d: d * size, yaw: a, top: y + b.top * size }); }
  return out;
}
