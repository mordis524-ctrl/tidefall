// ICE PAINT (Dec 22): paints the Ice Caverns ground itself: frost curls, soft deep cracks with light inside, the worn way from room to
// room, snow blown against the walls and pale shapes frozen under the ice. Colors, strengths and shapes: js/data/icePaint.js.
// Nothing is added to the scene: the ground's own material reads three pictures made here once, at load:
//   pattern  one seamless hand-painted tile: R cracks, G crack light, B frost curls, A wind strokes
//   plan     this run's floor plan, 3 dots a metre: R metres to the wall (below .25 = outside), G metres to the worn way, B and A soft noise
//   under    14 dots a metre: R this run's frozen shapes, G its aurora veins (they were props made of light sticks)
// The light in the cracks and the frozen shapes are drawn a little below the surface, so they slide under the ice as you walk.
// Graphics set to Low: one copy of the pattern, no lip on the cracks, and the light and shapes lie still.
// Works for any run layout: it only uses the floor polygons, rooms and gates it is given.
import * as T from 'three';
import { mulberry32 } from '../core.js';
import { graphics } from '../graphics/preferences.js';
import { ICE_PAINT as LOOK } from '../data/icePaint.js';
import { inPoly } from '../runs/runLayout.js';
import { bankPieces } from './runKit.js';
import { SHAPES } from './iceShapes.js';

const tau = Math.PI * 2;
const canvas = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = '#fff'; return g; };
// soft copy of a picture (drawn small, then big again; works in every browser)
function soft(src, k) {
  const { width: w, height: h } = src.canvas, small = canvas(Math.ceil(w / k), Math.ceil(h / k)), out = canvas(w, h);
  small.imageSmoothingQuality = out.imageSmoothingQuality = 'high';
  small.drawImage(src.canvas, 0, 0, small.canvas.width, small.canvas.height); out.drawImage(small.canvas, 0, 0, w, h); return out;
}

// the same for the repeating tile: its edges must blur into the far side, or a hairline shows where two tiles meet
function softTile(src, k) {
  const n = src.canvas.width, m = Math.round(n / k), small = canvas(m * 3), out = canvas(n);
  small.imageSmoothingQuality = out.imageSmoothingQuality = 'high';
  for (let i = 0; i < 9; i++) small.drawImage(src.canvas, (i % 3) * m, Math.floor(i / 3) * m, m, m);
  out.drawImage(small.canvas, -n, -n, n * 3, n * 3); return out;
}

// ---- the pattern tile ----
let tile = null;
export function pattern(size = 1024) {
  if (tile) return tile;
  const M = LOOK.tile, r = mulberry32(20261), lines = { crack: [], curl: [] };   // every stroke is a list of [x, z, width]
  function fissure(x, z, a, length, w, forks) {
    const pts = [[x, z, w * .2]], n = Math.round(length / .34), bend = (r() - .5) * .16;
    for (let i = 1; i <= n; i++) {
      a += bend + (r() - .5) * .75; x += Math.cos(a) * length / n; z += Math.sin(a) * length / n;
      pts.push([x, z, w * (1 - i / n) ** .7 * Math.min(1, .25 + i / 4) + .008]);
      if (forks && i > 2 && i < n - 2 && r() < (forks > 1 ? .24 : .15)) fissure(x, z, a + (r() < .5 ? -1 : 1) * (.55 + r() * .5), length * (.25 + r() * .25), w * (1 - i / n) * .7 + .008, forks - 1);
    }
    lines.crack.push(pts);
  }
  for (const [x, z, a, l] of [[.12, .2, .5, 7.5], [.62, .62, 2.6, 6.5], [.75, .08, 1.7, 5.5], [.3, .8, -.4, 5]]) fissure(x * M, z * M, a, l, .085, 2);
  // a curl: a stem that swells, sweeps out and rolls up like a wave crest, with a thin echo riding inside it
  const dots = [], stars = [];
  function curl(x, z, a, s, d, w) {
    const pts = [[x, z, w * .1]], echo = [], n = 84, gap = d * s * .085;
    for (let i = 1; i <= n; i++) {
      const t = i / n; a += d * (.008 + .34 * t ** 2.9); const st = s * .047 * (1 - t * .8); x += Math.cos(a) * st; z += Math.sin(a) * st;
      pts.push([x, z, w * (Math.sin(Math.min(1, t * 1.7) * Math.PI * .5) * (1 - t * .62) + .08)]);
      if (t > .12 && t < .66) echo.push([x - Math.sin(a) * gap, z + Math.cos(a) * gap, w * .42 * Math.sin((t - .12) / .54 * Math.PI) + .004]);
    }
    lines.curl.push(pts, echo); dots.push([x, z, w * .75]);
  }
  for (let i = 0; i < 9; i++) {      // sprays of curls, spread evenly over the tile
    const x = ((i % 3 + .5 + (r() - .5) * .5) / 3) * M, z = ((Math.floor(i / 3) + .5 + (r() - .5) * .5) / 3) * M, a = r() * tau, d = r() < .5 ? -1 : 1, s = 1.45 + r() * .6;
    curl(x, z, a, s, d, .12); curl(x + .1 * Math.cos(a), z + .1 * Math.sin(a), a + d * -.6, s * .7, -d, .09); curl(x, z, a + d * .62, s * .5, d, .075);
    if (i % 2) curl(x, z, a + Math.PI + d * .3, s * .55, -d, .08);
    for (let k = 0; k < 7; k++) { const q = a + (r() - .5) * 2.6, l = s * (.7 + r() * .9); (k < 2 ? stars : dots).push([x + Math.cos(q) * l, z + Math.sin(q) * l, k < 2 ? .1 + r() * .1 : .016 + r() ** 2 * .05]); }
  }
  const wrap = (g, draw) => { g.save(); g.scale(size / M, size / M); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { g.save(); g.translate(i * M, j * M); draw(); g.restore(); } g.restore(); };
  const strokes = (g, list, k = 1, plus = 0) => { for (const p of list) for (let i = 1; i < p.length; i++) { g.lineWidth = p[i][2] * k + plus; g.beginPath(); g.moveTo(p[i - 1][0], p[i - 1][1]); g.lineTo(p[i][0], p[i][1]); g.stroke(); } };
  const crack = canvas(size), light = canvas(size), curls = canvas(size), wind = canvas(size);
  wrap(crack, () => strokes(crack, lines.crack));
  wrap(light, () => strokes(light, lines.crack, 2.6, .02));
  const glow = canvas(size); glow.globalAlpha = .8; glow.drawImage(softTile(light, 8).canvas, 0, 0); glow.globalCompositeOperation = 'lighter'; glow.globalAlpha = .9; glow.drawImage(softTile(light, 40).canvas, 0, 0);
  wrap(curls, () => { strokes(curls, lines.curl); for (const [x, z, k] of dots) { curls.beginPath(); curls.arc(x, z, k, 0, tau); curls.fill(); }
    for (const [x, z, k] of stars) for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + k * 9; curls.lineWidth = .022; curls.beginPath(); curls.moveTo(x, z); curls.lineTo(x + Math.cos(a) * k, z + Math.sin(a) * k); curls.stroke(); } });
  const frost = canvas(size); frost.globalAlpha = .5; frost.drawImage(softTile(curls, 24).canvas, 0, 0); frost.globalAlpha = .85; frost.drawImage(softTile(curls, 2).canvas, 0, 0);   // breath of frost round each curl
  // wind strokes: long soft lens shapes lying roughly one way, light on a middle grey
  wind.fillStyle = '#000'; wind.fillRect(0, 0, size, size); wind.fillStyle = '#fff';
  const brushed = Array.from({ length: 110 }, () => [r() * M, r() * M, .9 + r() * 2.4, .08 + r() * .3, .22 + (r() - .5) * .8, .14 + r() * .26]);
  wrap(wind, () => { for (const [x, z, l, w, a, k] of brushed) { wind.save(); wind.translate(x, z); wind.rotate(a); wind.globalAlpha = k; wind.beginPath(); wind.moveTo(-l, 0); wind.quadraticCurveTo(0, -w * 2, l, w * .3); wind.quadraticCurveTo(0, w * 1.6, -l, 0); wind.fill(); wind.restore(); } });
  const read = g => g.getImageData(0, 0, size, size).data, a = read(crack), b = read(glow), c = read(frost), e = read(softTile(wind, 14)), px = new Uint8Array(size * size * 4);
  for (let i = 0; i < px.length; i += 4) { px[i] = a[i + 3]; px[i + 1] = b[i + 3]; px[i + 2] = c[i + 3]; px[i + 3] = e[i]; }
  tile = new T.DataTexture(px, size, size); tile.wrapS = tile.wrapT = T.RepeatWrapping;
  tile.minFilter = T.LinearMipmapLinearFilter; tile.magFilter = T.LinearFilter; tile.generateMipmaps = true; tile.anisotropy = 4; tile.needsUpdate = true;
  return tile;
}

const toLine = (x, z, [ax, az, bx, bz]) => { const u = bx - ax, v = bz - az, l = u * u + v * v; let t = l ? ((x - ax) * u + (z - az) * v) / l : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; return Math.hypot(x - ax - u * t, z - az - v * t); };

// ---- this run's floor plan. Boss hall = the square of half size `half`, open at the bottom (door) ----
const REACH = 6, OUT = 2;     // the plan stores -2..6 metres to the wall and 0..8 to the worn way
function plan({ polys, rooms, gates, half, door }) {
  const D = 3, all = polys.flat(), x0 = Math.min(-half, ...all.map(p => p[0])) - 4, z0 = -half - 4, x1 = Math.max(half, ...all.map(p => p[0])) + 4, z1 = Math.max(half, ...all.map(p => p[1])) + 4;
  const w = Math.ceil((x1 - x0) * D), h = Math.ceil((z1 - z0) * D), px = new Uint8Array(w * h * 4);
  const inHall = (x, z) => Math.abs(x) < half && Math.abs(z) < half;
  const walls = bankPieces(polys).filter(b => !inHall(b.mx + b.nx * .4, b.mz + b.nz * .4)).map(b => [b.x0, b.z0, b.x1, b.z1]);
  walls.push([-half, half, -half, -half], [-half, -half, half, -half], [half, -half, half, half], [half, half, door, half], [-door, half, -half, half]);
  // the worn way: room, gate, room... bent softly, and on to the ring in the hall
  const stops = rooms.flatMap((R, i) => gates[i] ? [R.c, [gates[i].x, gates[i].z]] : [R.c]).concat([[0, half - 4], [0, -3]]);
  const bent = new T.CatmullRomCurve3(stops.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal').getPoints(stops.length * 9);
  const way = bent.slice(1).map((p, i) => [bent[i].x, bent[i].z, p.x, p.z]);
  // sort the wall and way pieces into 6 m squares, so each dot only asks its neighbours
  const bin = list => { const m = new Map(), S = 8; for (const s of list) for (let i = Math.floor((Math.min(s[0], s[2]) - S) / S); i <= Math.floor((Math.max(s[0], s[2]) + S) / S); i++) for (let j = Math.floor((Math.min(s[1], s[3]) - S) / S); j <= Math.floor((Math.max(s[1], s[3]) + S) / S); j++) { const k = i * 1000 + j; m.has(k) ? m.get(k).push(s) : m.set(k, [s]); }
    return (x, z) => { let d = 8; for (const s of m.get(Math.floor(x / S) * 1000 + Math.floor(z / S)) || []) d = Math.min(d, toLine(x, z, s)); return d; }; };
  const wall = bin(walls), path = bin(way), boxes = polys.map(P => [P, Math.min(...P.map(p => p[0])), Math.max(...P.map(p => p[0])), Math.min(...P.map(p => p[1])), Math.max(...P.map(p => p[1]))]);
  // soft cloudy noise: lumps for the snow's edge, broad for where cracks and colors change
  const q = mulberry32(4711), grid = Array.from({ length: 4096 }, q), at = (i, j) => grid[(i & 63) * 64 + (j & 63)], ease = t => t * t * (3 - 2 * t);
  const cloud = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = ease(x - i), v = ease(z - j); return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v; };
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x = x0 + (i + .5) / D, z = z0 + (j + .5) / D, d = wall(x, z), inside = inHall(x, z) || boxes.some(([P, a, b, c, e]) => x > a && x < b && z > c && z < e && inPoly(x, z, P));
    const k = (j * w + i) * 4; px[k] = 255 * Math.min(1, Math.max(0, ((inside ? d : -d) + OUT) / (REACH + OUT))); px[k + 1] = 255 * Math.min(1, path(x, z) / 8);
    px[k + 2] = 255 * (cloud(x / 1.7, z / 1.7) * .7 + cloud(x / .75 + 9, z / .75) * .3); px[k + 3] = 255 * cloud(x / 6 + 31, z / 6 + 5);
  }
  const map = new T.DataTexture(px, w, h); map.minFilter = map.magFilter = T.LinearFilter; map.needsUpdate = true;
  return { map, x0, z0, w: w / D, h: h / D };
}

// ---- the frozen shapes of this run ----
function under(box, { rooms, avoid, seed, veins }) {
  const S = 14, W = Math.ceil(box.w * S), H = Math.ceil(box.h * S), g = canvas(W, H), r = mulberry32(seed + 77);
  const put = (name, x, z, size, turn) => { g.save(); g.scale(S, S); g.translate(x - box.x0, z - box.z0); g.rotate(turn); g.scale(size, size); (SHAPES[name] || SHAPES.flake)(g); g.restore(); };
  for (const s of LOOK.hall) put(...s);
  let next = Math.floor(r() * LOOK.rooms.length);
  for (const R of rooms) {
    const placed = [];
    for (let k = 0; k < LOOK.perRoom; k++) {
      const name = LOOK.rooms[next++ % LOOK.rooms.length], size = name === 'whale' ? 5 : 2.8 + r() * .6; let best = null;
      for (let t = 0; t < 40; t++) {      // the emptiest of forty spots, away from props, the walls and each other
        const a = r() * tau, q = .25 + r() * .4, x = R.c[0] + Math.cos(a) * R.rx * q, z = R.c[1] + Math.sin(a) * R.rz * q;
        const room = Math.min(...avoid.map(([u, v, m]) => Math.hypot(x - u, z - v) - m), ...placed.map(([u, v]) => Math.hypot(x - u, z - v) - 2.2), 3);
        if (!best || room > best[0] + .05) best = [room, x, z];
      }
      if (best[0] < size * .36) continue;
      placed.push([best[1], best[2]]); put(name, best[1], best[2], size, name === 'whale' ? (r() - .5) * .8 : r() * tau);
    }
  }
  // aurora veins: a bright winding seam with a few side shoots, in soft layers
  const v = canvas(W, H); v.scale(S, S); v.translate(-box.x0, -box.z0);
  for (const [x, z] of veins) {
    const seams = [], seam = (x, z, a, length, w, shoots) => { const pts = [[x, z, w * .3]], n = Math.ceil(length / .16), p = r() * tau; for (let i = 1; i <= n; i++) { const t = i / n; a += Math.sin(p + t * 9) * .13; x += Math.cos(a) * .16; z += Math.sin(a) * .16; pts.push([x, z, w * Math.sin(Math.min(1, t * 5 + .3) * Math.PI / 2) * (1 - t) ** .6]); if (shoots && i % 6 === 3) seam(x, z, a + (i % 12 > 6 ? 1 : -1) * (.7 + r() * .4), length * (.2 + r() * .2), w * .6, false); } seams.push(pts); };
    seam(x, z, .1, 2.7, .13, true); seam(x, z, Math.PI + .1, 2.7, .13, true);
    for (const [plus, k] of [[.8, .07], [.5, .1], [.26, .2], [0, 1]]) { v.globalAlpha = k; for (const p of seams) { if (plus) { v.lineWidth = plus; v.beginPath(); p.forEach(([a, b], i) => i ? v.lineTo(a, b) : v.moveTo(a, b)); v.stroke(); } else for (let i = 1; i < p.length; i++) { v.lineWidth = p[i][2] + .02; v.beginPath(); v.moveTo(p[i - 1][0], p[i - 1][1]); v.lineTo(p[i][0], p[i][1]); v.stroke(); } } }
  }
  const data = soft(g, 2).getImageData(0, 0, W, H).data, light = v.getImageData(0, 0, W, H).data, px = new Uint8Array(W * H * 2);
  for (let i = 0; i < W * H; i++) { px[i * 2] = data[i * 4 + 3]; px[i * 2 + 1] = light[i * 4 + 3]; }
  const map = new T.DataTexture(px, W, H, T.RGFormat); map.unpackAlignment = 1; map.minFilter = T.LinearMipmapLinearFilter; map.magFilter = T.LinearFilter; map.generateMipmaps = true; map.needsUpdate = true;
  return map;
}

const HEAD = `
varying vec3 iceAt;
uniform sampler2D icePattern, icePlan, iceUnder;
uniform vec4 iceBox;
uniform vec3 cWash, cShade, cSwirl, cCrack, cLip, cGlow, cGlow2, cPath, cShapes, cSnow, cSnowShade, cVein;
vec3 iceLight;
mat2 iceTurn = mat2(-.62, .785, -.785, -.62);
#ifdef ICE_LOW
vec4 icePat(vec2 p, float mixer) { return texture2D(icePattern, p / ${LOOK.tile.toFixed(2)}); }
#else
vec4 icePat(vec2 p, float mixer) { p /= ${LOOK.tile.toFixed(2)}; return mix(texture2D(icePattern, p), texture2D(icePattern, iceTurn * p + .37), mixer); }
#endif
`;
const f = n => Number(n).toFixed(3);
const BODY = () => `
{
  vec2 p = iceAt.xz;
  vec3 eye = cameraPosition - iceAt; vec2 down = -eye.xz / max(eye.y, 1.);
  vec4 plan = texture2D(icePlan, (p - iceBox.xy) / iceBox.zw);
  float lump = plan.b - .5, broad = plan.a;
  float turnTo = smoothstep(.42, .58, broad);
  vec4 pat = icePat(p, turnTo);
  float wall = plan.r * ${f(REACH + OUT)} - ${f(OUT)}, way = plan.g * 8.;
  float inside = smoothstep(-.5, .1, wall);
  float calm = mix(1., ${f(LOOK.calm)}, smoothstep(${f(LOOK.calmFrom[0])}, ${f(LOOK.calmFrom[1])}, wall));
  vec3 c = diffuseColor.rgb;
  // wind strokes
  float st = pat.a;
  c = mix(c, cShade, (1. - smoothstep(.0, .22, st)) * ${f(LOOK.wash.strength)} * .8 * mix(${f(LOOK.outside.wash)}, 1., inside));
  c = mix(c, cWash, smoothstep(.16, .6, st) * ${f(LOOK.wash.strength)} * mix(${f(LOOK.outside.wash)}, 1., inside));
  // the worn way: polished, so it has less frost on it
  float worn = (1. - smoothstep(${f(LOOK.path.width * .45)}, ${f(LOOK.path.width * 1.35)}, way + lump * 1.8 + (.2 - st) * .9)) * inside;
  c = mix(c, cPath, worn * ${f(LOOK.path.strength)} * (.75 + .6 * st));
  // frozen shapes
#ifdef ICE_LOW
  vec4 below = texture2D(iceUnder, (p - iceBox.xy) / iceBox.zw);      // shapes and veins in one read: the shapes lie still
  float deep = below.r * inside, vein = below.g;
#else
  float deep = texture2D(iceUnder, (p + down * ${f(LOOK.shapes.depth)} - iceBox.xy) / iceBox.zw).r * inside, vein = texture2D(iceUnder, (p - iceBox.xy) / iceBox.zw).g;
#endif
  c = mix(c, cShapes, deep * ${f(LOOK.shapes.strength)});
  // cracks: light below, dark groove, pale lip on the far side
  float some = mix(.35, 1., smoothstep(.3, .6, lump + .5)) * mix(${f(LOOK.outside.cracks)}, 1., inside);
#ifdef ICE_LOW
  float glow = pat.g * some;
#else
  float glow = icePat(p + down * ${f(LOOK.glow.depth)}, turnTo).g * some;
  float lip = icePat(p + vec2(.0, .045), turnTo).r;
  c = mix(c, cLip, clamp(lip - pat.r, 0., 1.) * some * calm * ${f(LOOK.crack.lipStrength)});
#endif
  c = mix(c, cCrack, pat.r * some * calm * ${f(LOOK.crack.strength)});
  iceLight = mix(cGlow, cGlow2, smoothstep(.3, .7, broad)) * glow * (.55 + .45 * calm) * ${f(LOOK.glow.strength)};
  // frost curls
  c = mix(c, cSwirl, pat.b * (1. - worn * .55) * calm * mix(${f(LOOK.outside.curls)}, 1., inside) * ${f(LOOK.swirl.strength)});
  // snow against the walls: a soft heap, its blue shadow, thin powder blown further in
  float lumpy = wall + lump * 1.5 + (.2 - st) * .5, W = ${f(LOOK.snow.width)};
  float near = smoothstep(-2.2, -1.2, wall);
  float heap = (1. - smoothstep(W * .82, W, lumpy)) * near, shadow = (1. - smoothstep(W, W * 1.45, lumpy)) * near;
  float powder = (1. - smoothstep(W, W * 2.6, lumpy)) * smoothstep(.15, .45, st) * near;
  c = mix(c, cShade, shadow * .38);
  c = mix(c, cSwirl, powder * .3);
  c = mix(c, mix(cSnowShade, cSnow, smoothstep(W, W * .1, lumpy) * .75 + .25 * smoothstep(.1, .5, st)), heap * ${f(LOOK.snow.strength)});
  iceLight = (iceLight + mix(cGlow2, cVein, smoothstep(.12, .6, vein)) * vein * ${f(LOOK.vein.strength)}) * (1. - heap);
  diffuseColor.rgb = c;
}
`;

// The ground (iceTerrain) and its paint (iceGround) find each other here, in either order: the Creator rebuilds pieces one at a time.
let ground = null, coat = null;
const dress = () => { if (ground && coat) coat(ground); };
export function iceGroundReady(mesh) { ground = mesh; dress(); }

export const ICE_PAINTER = {
  // polys, rooms, gates: this run's floors. half: the boss hall's inner half size, door: half the width of its way in.
  iceGround(ctx, { polys = [], rooms = [], gates = [], seed = 1, half = 16.9, door = 3.2, lakes = [], veins = [] }) {
    if (!polys.length) return;
    const box = plan({ polys, rooms, gates, half, door });
    const col = v => ({ value: new T.Color(v) }), L = LOOK;
    const own = {
      icePattern: { value: pattern() }, icePlan: { value: box.map }, iceBox: { value: new T.Vector4(box.x0, box.z0, box.w, box.h) },
      iceUnder: { value: under(box, { rooms, seed, veins, avoid: [...ctx.circles.map(c => [c.x, c.z, c.r]), ...lakes, ...veins.map(([x, z]) => [x, z, 1.6])] }) },
      cWash: col(L.wash.color), cShade: col(L.wash.shade), cSwirl: col(L.swirl.color), cCrack: col(L.crack.color), cLip: col(L.crack.lip), cGlow: col(L.glow.color), cGlow2: col(L.glow.other),
      cPath: col(L.path.color), cShapes: col(L.shapes.color), cSnow: col(L.snow.color), cSnowShade: col(L.snow.shade), cVein: col(L.vein.color),
    };
    coat = floor => {
      const m = floor.material = floor.material.clone();
      m.customProgramCacheKey = () => 'ice-paint';
      // Graphics: Low (Settings) paints with 3 picture reads a dot instead of 9. It switches live, in the same frame.
      const mode = () => { const low = !graphics.high; if (low === !!m.defines?.ICE_LOW) return; m.defines = { ...m.defines }; if (low) m.defines.ICE_LOW = 1; else delete m.defines.ICE_LOW; m.needsUpdate = true; };
      mode(); floor.onBeforeRender = mode;
      m.onBeforeCompile = sh => {
        Object.assign(sh.uniforms, own);
        sh.vertexShader = 'varying vec3 iceAt;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n iceAt = (modelMatrix * vec4(transformed, 1.)).xyz;');
        sh.fragmentShader = HEAD + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + BODY())
          .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += iceLight;');
      };
    };
    dress();
  },
};
