// THE FIRE ISLAND, as the game loop sees it (G.vale). Switch `fireIsland`, off. Notes: docs/FIREISLAND.md. Data: js/data/land/fireisland/. Two lands, one file: `fireIsland` = the top, `fireFoot` = the landing and the pillar.
//   sky.js the sky and the sea far below     ground.js     stone.js the walls of the hole, the edge, the pillar     lava.js     caves.js     pieces.js everything sculpted     lifts.js     near.js the camera
import { frameTime } from '../../graphics/frameTime.js';          // SPEED
import * as THREE from 'three';
import { renderer, sunDir, sky as oldSky } from '../../core.js';
import { ZONE } from '../../world.js';
import { createLift } from '../lift.js'; import { createViews } from '../views.js'; import { createWater } from '../newvale/water.js';
import { shadeUniforms, shadeSun } from '../bloom/shade.js';
import { status, HERO } from '../../status/store.js';
import * as T from '../../data/land/fireisland/shape.js'; import * as F from '../../data/land/fireisland/foot.js';
import { placesTop, placesFoot, TREES, FTREES } from '../../data/land/fireisland/things.js';
import { base, hero as heroAt } from './paint.js'; import { createSky } from './sky.js'; import { createGround } from './ground.js'; import { skin, rowsOf, folds, stonePaint } from './stone.js'; import { createLava, createGlows } from './lava.js'; import { createCaves } from './caves.js'; import { createPieces } from './pieces.js'; import { createLifts } from './lifts.js'; import { createNear } from './near.js'; import { createPools } from './pools.js'; import { createTowns } from './towns.js'; import { createTrees, createLawn } from './plants.js';
import { LAVA } from '../../data/land/fireisland/colors.js';
const { noise, ease, mix } = T, TAU = Math.PI * 2;
const mark = (name, fn) => { const t = performance.now(), r = fn(); performance.measure('land ' + name, { start: t }); return r; };
// the edge of the land, for the picture: the same line the walking knows, and the ground a little past it
const EDGE = { glsl: `float fEdge(vec2 p){ float a=atan(p.x,p.y); return 309.+15.*sin(2.*a+1.2)+9.*sin(3.*a+.4)+6.*sin(5.*a+2.)+2.6*sin(11.*a)+1.6*sin(23.*a+1.)-length(p); }` };
const kindTop = (x, z) => { const k = { grass: 0, path: 0, glass: 0, crust: 0, wet: 0, hot: 0, plank: 0 }, w = T.wayAt(x, z, 2.2), r = T.riverAt(x, z), q = T.kindAt(x, z); k[q === 'sand' || q === 'hole' ? 'none' : q] = 1; if (w && w.way.id !== 'bridge') { k.path = Math.min(1, .5 - w.d * .42); if (/wave|balcony/.test(w.way.id)) { k.path *= .5; k.glass = 1; } }
  { let d = 1e9; for (const q of T.WAYS) if (/wave|balcony/.test(q.id)) d = Math.min(d, T.toPath(q.pts, x, z)[0]); if (d < 8 && T.ground(x, z) > 257.5) k.glass = Math.max(k.glass, ease(8, 5, d)); }
  for (const t of [T.TOWN, T.CRAFT]) { const d = Math.hypot(x - t.at[0], z - t.at[1]); if (d < t.r) { k.plank = ease(t.r * .42, t.r * .34, d + 5 * (noise(x / 5, z / 5) - .5)); k.grass *= ease(t.r * .5, t.r, d); k.path = Math.max(k.path, .62 * ease(t.r * .95, t.r * .6, d + 6 * (noise(x / 6, z / 6) - .5))); } }
  for (const p of [...T.POOLS, T.DRAIN]) { const d = Math.hypot(x - p.x, z - p.z); if (d < p.r + 3) k.wet = Math.max(k.wet, ease(p.r + 2.2, p.r - .4, d)); } if (r && r.d < 7) k.hot = ease(6, 0, r.d + 3 * (noise(x / 4, z / 4) - .5)); { const d = Math.hypot(x - T.SPRING.at[0], z - T.SPRING.at[1]) - T.SPRING.r; if (d < 7) k.hot = Math.max(k.hot, ease(7, 0, d)); } if (k.hot) k.grass *= 1 - k.hot; delete k.none; return k; };
const kindFoot = (x, z) => { const c = F.shore(x, z), d = Math.hypot(x - F.LANDING.at[0], z - F.LANDING.at[1]); return { grass: 0, path: d < 13 ? .7 : 0, glass: 0, crust: 0, wet: ease(3, 0, c) * .5, hot: 0, plank: ease(12, 9.5, d) }; };
let live_pools = null;
export function createFireIsland(env) {
  const { scene, player, st, enemies, toast, banner } = env, { land, H, me, regionAt } = ZONE.land, top = land.id === 'fireIsland', params = new URLSearchParams(location.search), clock = { value: 0 }, G = env.game.G, [x0, z0, x1, z1] = land.bounds;
  sunDir.set(...land.moon).normalize(); oldSky.visible = false; const lift = createLift({ renderer, scene, heights: H, player, st }); me.hero = lift.hero; const root = new THREE.Group(); root.name = 'land'; lift.addLand(root); const P = player.position;
  const near = createNear({ land, H, lift, top }); near.learnMesh = o => { const W = o.geometry.attributes.position.clone().applyMatrix4(o.matrixWorld), I = o.geometry.index?.array || Uint32Array.from({ length: W.count }, (_, i) => i); for (let i = 0; i < W.count; i++) W.setY(i, W.getY(i) - root.position.y); near.learn(W.array, I); };
  const own = { land, H, root, scene, sunDir, clock, lift, player, env, near, top, high: top ? T.TOP : 30 }, parts = [mark('sky', () => createSky(own))];
  if (top) {
    const bedAt = (x, z) => { const c = T.inland(x, z); if (c > .5 && T.inHole(x, z) < .2) return H.bed(x, z); const h = T.inHole(x, z); if (h >= .2) return T.TOP; const a = Math.atan2(x, z), r = T.rimAt(a) - 1.2; return H.bed(Math.sin(a) * r, Math.cos(a) * r); };
    parts.push(mark('ground', () => createGround({ ...own, kind: kindTop, hole: { at: T.HOLE.at, r: T.HOLE.r - .2 }, edge: { ...EDGE, bed: bedAt }, skip: (x, z, s) => { const far = (f) => [[0, 0], [s, 0], [0, s], [s, s], [s / 2, s / 2]].every(([a, b]) => f(x + a, z + b)); return far((a, b) => T.rimAt(Math.atan2(a, b)) < Math.hypot(a, b) - 1) && Math.hypot(x + s / 2, z + s / 2) > 300 || far((a, b) => T.inHole(a, b) > 1); } })));
    const lake = T.LAKE, hole = stonePaint(land, 'hole', { at: T.HOLE.at, top: T.TOP, low: T.HOLE.floor, glow: { at: lake.at, y: T.HOLE.floor, up: 20, wide: 26 }, lamp: `{ vec2 fd=p.xz-vec2(${T.polar(T.FALL.deg, 100)[0].toFixed(1)},${T.polar(T.FALL.deg, 100)[1].toFixed(1)}); fGlow+=c_hot*diffuseColor.rgb*.85*exp(-abs(fd.y)/13.)*smoothstep(70.,0.,abs(fd.x))*(.9+.1*sin(p.y*.3)); }` });
    parts.push(mark('hole', () => skin({ root, mat: hole, name: 'hole', up: true, at: T.HOLE.at, columns: 512, sectors: 16, outward: 1, column: rowsOf(T.DOWN, 176, { lip: 1.6, from: () => T.TOP }), bulge: (a => { const f = folds(2.3); return (q, r, y, k) => y > T.TOP - 2 || y < T.HOLE.floor + 1 ? 0 : -f(q, r, y, k) * .8; })() })));
    const edgeRows = a => { const R = T.rimAt(a), s = Math.sin(a), c = Math.cos(a), y = H.bed(s * (R - 1.2), c * (R - 1.2)), L = [[R - 2.4, y + .02], [R - .6, y + .05], [R + .3, y - 1], [R + .9, y - 4], [R - 1, y - 10]], W = F.PILLAR.waist; for (let i = 1; i <= 22; i++) { const k = i / 22; L.push([mix(R - 1, W, k ** .8), mix(y - 10, 178, k ** 1.7)]); } L.push([W + 1, 160], [W + 12, 90], [W + 40, 20], [W + 74, -3]); return L; }, rim = stonePaint(land, 'edge', { at: [0, 0], top: 262, low: 120, pale: 1.15 });
    parts.push(mark('edge', () => skin({ root, mat: rim, name: 'edge', at: [0, 0], columns: 384, sectors: 16, column: edgeRows, bulge: (a, r, y, k) => y > T.TOP - 3 || r < 64 ? 0 : 3.4 * noise(a * 30, y * .06) - 1.2 + 2.2 * Math.abs(Math.sin(a * 40 + noise(a * 8, 3) * 4)), far: 1 })));
    parts.push(createLava({ ...own, river: T.RIVER.pts, w: T.RIVER.w, spring: T.SPRING, fall: T.FALL, lake, S: T.DOWN })); const g = [[lake.at[0], lake.y + 8, lake.at[1], 60, LAVA.glow, .34], [...[T.SPRING.at[0], T.SPRING.y + 3, T.SPRING.at[1]], 34, LAVA.glow, .30]]; for (const y of [235, 205, 170, 130, 95, 60, 32]) { const [x, z] = T.polar(T.FALL.deg, mix(44, 120, (y - 16) / 234)); g.push([x, y, z, 34, LAVA.glow, .26]); } for (const p of T.RIVER.pts) g.push([p[0], p[2] + 1, p[1], 22, LAVA.glow, .14]); createGlows(root, g, clock);
  } else {
    parts.push(mark('ground', () => createGround({ ...own, kind: kindFoot, hole: { at: [0, 0], r: F.PILLAR.r - .2 }, skip: (x, z, s) => [[0, 0], [s, 0], [0, s], [s, s], [s / 2, s / 2]].every(([a, b]) => Math.hypot(x + a, z + b) < F.PILLAR.r - 2) || [[0, 0], [s, 0], [0, s], [s, s], [s / 2, s / 2]].every(([a, b]) => F.shore(x + a, z + b) < -34) })));
    const col = rowsOf(F.UP, 150, { lip: 1.6, from: () => 4, until: null }), m = stonePaint(land, 'pillar', { at: [0, 0], top: 300, low: -30, pale: .92 }), f = folds(2.6, 3);
    parts.push(mark('pillar', () => skin({ root, mat: m, name: 'pillar', up: true, at: [0, 0], columns: 448, sectors: 16, column: col, bulge: (q, r, y, k) => y < 5 || y > 208 ? 0 : f(q, r, y, k) * .8 })));
    // what hangs over everything: the underside of the land above, flaring out like a bell
    const cap = a => { const R = T.rimAt(a), L = [[R - 3, 251], [R + .5, 249], [R + .9, 246], [R - 1, 240]]; for (let i = 1; i <= 26; i++) { const k = i / 26; L.push([mix(R - 1, F.PILLAR.waist + 1, k ** .8), mix(240, 176, k ** 1.7)]); } return L; };
    parts.push(mark('cap', () => skin({ root, mat: m, name: 'cap', at: [0, 0], columns: 384, sectors: 12, column: cap, bulge: (a, r, y) => y > 244 || r < 66 ? 0 : 3 * noise(a * 30, y * .06) - 1 + 2 * Math.abs(Math.sin(a * 40 + noise(a * 8, 3) * 4)), far: 1 })));
    parts.push(mark('water', () => createWater(own)));
  }
  parts.push(createCaves(own)); const lifts = createLifts(own), pieces = createPieces({ ...own, places: top ? placesTop(H) : placesFoot(H) }); parts.push(lifts, pieces, mark('trees', () => createTrees({ ...own, trees: top ? TREES : FTREES, pieces })));
  if (top) parts.push(live_pools = createPools(own), createTowns(own), mark('lawn', () => createLawn({ ...own, kind: kindTop }))); near.ride = () => lifts.busy;
  const views = createViews({ player, st, enemies, scene, land, lift, toast }), kept = { p: new THREE.Vector3(), q: new THREE.Quaternion() };
  if (env.atlas) { const S = ZONE.size, art = document.createElement('canvas'); art.width = art.height = 960; const g = art.getContext('2d'), k = 960 / (S * 2); drawMap(g, k, S, land, H, top); env.atlas.art = art; env.atlas.vale = { hint: '', location: () => [P.x, P.z], survey: (hero, log) => land.spots.filter(s => s.map && log.seen(s.at)).map(s => ({ at: s.at, name: s.name, icon: s.map, color: '#ffda81' })), status: () => [regionAt(P.x, P.z).name, ''], atBell: () => false }; }
  const review = params.has('play') && land.spots.find(s => s.id === params.get('spot')), from = params.get('from'); let last = frameTime.now, region = null, soon = 0, arrived = false, gone = false;
  const lava = () => { if (!top || lift.air != null || lift.hero.under && !H.tunnels.at(P.x, P.z)?.cave?.open) return false; const y = lift.heroY; if (T.inHole(P.x, P.z) > 0) return y < T.HOLE.floor + .7 && Math.hypot(P.x - T.LAKE.at[0], P.z - T.LAKE.at[1]) < T.LAKE.r - .3; const r = T.riverAt(P.x, P.z); return !!r && r.d < -.2 && y < r.y + .25 || Math.hypot(P.x - T.SPRING.at[0], P.z - T.SPRING.at[1]) < T.SPRING.r - .6; };
  const end = top ? T.TUNNELS.find(t => t.id === 'hike').pts.at(-1) : F.TUNNELS[0].pts.at(-1);
  const live = {
    land, H, lift, root, near, views, parts, lifts, pools: live_pools, bridges: [], people: [], foes: { live: [], update() {}, clear() {} }, look: views.look, struck: () => [], cast() {}, act: () => false, clickAt: () => false, pace: () => 1, fall: () => false, hands: () => false, covered: () => !parts.some(p => p.ready && !p.ready()),
    update(dt) { for (const p of parts) p.update?.(dt, clock.value, P); if (lava() && !st.dead && !st.jump) status.set(HERO, 'burn', { hold: true, hurt: Math.max(9, Math.round(st.maxHp * .11)), every: .5, from: 'Lava' });
      if (!gone && Math.hypot(P.x - end[0], P.z - end[1]) < 2.4 && lift.hero.under) { gone = true; lifts.go(top ? 'fireFoot' : 'fireIsland', 'hike'); }
      const r = regionAt(P.x, P.z); if (!region) region = r; else if (r !== region) { soon += dt; if (soon > .6) { region = r; soon = 0; if (r.id !== 'all') banner(r.name); } } else soon = 0; env.hud(region.name); },
    vista(cam) {
      const now = frameTime.now, dt = Math.min(.1, (now - last) / 1000); last = now; clock.value += dt; lift.update(dt); views.update(dt); base.value = -root.position.y; shadeUniforms.shT.value = clock.value; heroAt.value.set(P.x, lift.heroY + 1.5, P.z);
      G.open?.settle(cam); kept.p.copy(cam.position); kept.q.copy(cam.quaternion); views.frame(cam); for (const p of parts) p.frame?.(cam, dt, clock.value, P);
    },
    restore(cam) { views.restore(cam); cam.position.copy(kept.p); cam.quaternion.copy(kept.q); cam.updateMatrixWorld(); }, cull() {}, pollDoors() {}, stream() {}, plain: () => [], waiting: () => parts.some(p => p.ready && !p.ready() || p.waiting?.()), warm: () => parts.flatMap(p => p.warm?.() || []), frameScale: () => 1, lookout: () => 0, sway() {},
    reset() { views.reset(); region = null; for (const p of parts) p.reset?.(); if (review) { lift.under = !!review.under; env.travelTo(...review.at); } else if (from === 'lift') { env.travelTo(...T.LIFT.at); lifts.arrive('sea'); } else if (from === 'hike') { const q = top ? T.TUNNELS.find(t => t.id === 'hike').pts.at(-2) : F.TUNNELS[0].pts.at(-2); lift.under = true; env.travelTo(q[0], q[1]); } },
  };
  globalThis.tfLand = { ...live, player, st, renderer, scene, go: (x, z) => env.travelTo(x, z) };
  return live;
}
// the map: the land from above
function drawMap(g, k, S, land, H, top) {
  const N = 480, d = g.createImageData(N, N), c = [0, 0, 0]; for (let j = 0, p = 0; j < N; j++) for (let i = 0; i < N; i++, p += 4) { const x = (i + .5) / N * 2 * S - S, z = (j + .5) / N * 2 * S - S; let q; if (top) { if (T.inland(x, z) < 0) q = [74, 150, 196]; else if (T.inHole(x, z) > 0) { const h = H.groundAt(x, z), s = Math.max(0, (h - 16) / 234); q = [90 + 110 * s, 64 + 88 * s, 92 + 72 * s]; } else { const e = T.kindAt(x, z), w = T.wayAt(x, z), r = T.riverAt(x, z); q = r && r.d < 0 ? [255, 120, 30] : w ? [214, 168, 120] : e === 'grass' ? [150, 196, 124] : e === 'glass' ? [78, 60, 104] : e === 'crust' ? [248, 242, 230] : [240, 222, 180]; for (const o of [...T.POOLS, T.DRAIN]) if (Math.hypot(x - o.x, z - o.z) < o.r) q = [70, 200, 204]; } } else { const e = F.shore(x, z), r = Math.hypot(x, z); q = e < 0 ? [74, 150, 196] : r < 128 ? [150 - 60 * (1 - r / 128), 116, 130] : [240, 222, 180]; if (r < 128 && F.UP.passes(Math.atan2(x, z)).some(([a]) => Math.abs(a - r) < 3.6)) q = [226, 190, 150]; } d.data.set([...q, 255], p); }
  const o = document.createElement('canvas'); o.width = o.height = N; o.getContext('2d').putImageData(d, 0, 0); g.drawImage(o, 0, 0, 960, 960);
}
