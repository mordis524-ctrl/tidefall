// THE NEW KEEP, PAINTED (switch `demoKeep`; colors and places: js/data/keepArt.js). Paint instead of props: one mesh with one picture for every wall
// and kerb of the whole dungeon, one mesh with one sheet of pictures for everything that lies on its floors, and a handful of sculptures.
//   keepWalls(ctx, layout, bank, skip)   called by `mapFloor` in js/kit/mapKit.js in place of the plain blocks
//   keepArt                              the kit piece with everything else (js/zones/maps/drownedKeep.js)
import * as T from 'three';
import { makeTex, mulberry32, outline, toonOf, toonRamp, glowTex, OUTLINE_COL } from '../core.js';
import { shape } from '../demo/finds/tools.js';
import { part } from './pieces.js';
import { BAND, COATS, DECALS, EDGES, KEEP_PAINT as C, PIECES, WALL_PAINT as W } from '../data/keepArt.js';
import { TIDE_KIT } from './tideKit.js';
import { foot, inDoor, stoneWork, wallHigh } from './keepNear.js';   // OPENCAM IN A DUNGEON: the rooms from inside

const tau = Math.PI * 2;
const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
const oval = (g, c, x, y, w, h, a = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.abs(w), Math.abs(h), a, 0, tau); g.fill(); };

// ---------- the walls: four strips in one picture, 6 m of wall from left to right, the right edge fits the left one ----------
const N = 1024, METERS = 6, ROW = { wall: [0, 520], cap: [552, 680], under: [712, 1016] };   // pixels from the top
const MAX = 3.6;   // the wall strip is this many meters high; lower walls show its upper part
let wallMap = null;
function wallPicture() {
  return wallMap ??= makeTex(N, g => {
    const r = mulberry32(71), px = N / METERS, wrap = f => { for (const d of [-N, 0, N]) { g.save(); g.translate(d, 0); f(); g.restore(); } };
    const block = (x, y, w, h, F, round = 16) => {
      const k = [r(), r(), r(), r(), r()]; wrap(() => {
        const s = g.createLinearGradient(0, y, 0, y + h); s.addColorStop(0, F[2]); s.addColorStop(.22, F[1]); s.addColorStop(1, F[0]);
        g.fillStyle = s; g.beginPath(); g.roundRect(x + 3, y + 3, w - 6, h - 6, round); g.fill(); g.save(); g.clip();
        for (let i = 0; i < 5; i++) oval(g, rgba(i % 2 ? F[2] : F[0], .22), x + w * k[i], y + h * (.35 + .5 * k[(i + 2) % 5]), w * (.12 + .16 * k[(i + 1) % 5]), h * .1, .2 * (k[i] - .5));   // brush dabs
        g.restore(); g.lineCap = 'round'; g.strokeStyle = 'rgba(255,248,232,.62)'; g.lineWidth = 5; g.beginPath(); g.moveTo(x + 18, y + 11); g.lineTo(x + w * (.45 + .4 * k[0]), y + 11); g.stroke();
        if (k[3] > .6) { g.strokeStyle = rgba(W.joint, .55); g.lineWidth = 4; g.beginPath(); g.moveTo(x + w * .6, y + 6); g.lineTo(x + w * .52, y + h * .4); g.lineTo(x + w * .63, y + h * .62); g.stroke(); }
      });
    };
    const moss = (x, y, w, h) => { const q = Array.from({ length: 18 }, () => [r(), r(), r()]); wrap(() => { for (const [i, c] of W.moss.entries()) for (const [a, b, s] of q) oval(g, c, x + (a - .5) * w, y + (b - .2) * h * (1 - i * .2) - i * 2, (7 + s * 11) * (1 - i * .2), (5 + s * 7) * (1 - i * .2)); }); };
    const shell = (x, y, s) => { const a = r() * 6; wrap(() => { g.save(); g.translate(x, y); g.rotate(a); oval(g, W.shell[0], 0, 2, s * 1.05, s * .95); for (let i = -2; i <= 2; i++) { g.save(); g.rotate(i * .42); oval(g, W.shell[1], 0, -s * .35, s * .24, s * .7); oval(g, W.shell[2], 0, -s * .55, s * .12, s * .4); g.restore(); } g.restore(); }); };
    const coral = (x, y, s) => { const q = [r(), r(), r()]; wrap(() => { g.lineCap = 'round'; for (const [c, w, o] of [[W.coral[0], 9, 2], [W.coral[1], 6, 0], [W.coral[2], 2, -1]]) { g.strokeStyle = c; g.lineWidth = w * s / 30; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * .42 + (q[i % 3] - .5) * .2; g.beginPath(); g.moveTo(x, y + o); g.quadraticCurveTo(x + Math.cos(a) * s * .5, y + Math.sin(a) * s * .6, x + Math.cos(a) * s * (1 + q[i % 3] * .2), y + Math.sin(a) * s * 1.1); g.stroke(); } } }); };
    g.fillStyle = W.joint; g.fillRect(0, 0, N, N);
    // the wall: four courses
    { const [y0, y1] = ROW.wall, H = (y1 - y0) / 4; for (let c = 0; c < 4; c++) { let x = c % 2 * 60; const end = x + N; while (x < end - 40) { let w = 110 + r() * 110; if (end - x - w < 90) w = end - x; block(x, y0 + c * H, w, H, W.flags[Math.floor(r() * W.flags.length)]); x += w; } }
      for (let i = 0; i < 9; i++) moss(r() * N, y0 + H * (1 + Math.floor(r() * 3)) + 2, 70 + r() * 70, 26); for (let i = 0; i < 6; i++) shell(r() * N, y0 + H * (1.2 + r() * 2.6), 12 + r() * 7); for (let i = 0; i < 3; i++) coral(r() * N, y1 - 8, 46 + r() * 22);
      const s = g.createLinearGradient(0, y0, 0, y1); s.addColorStop(0, 'rgba(255,214,160,.16)'); s.addColorStop(.45, 'rgba(60,40,110,0)'); s.addColorStop(1, 'rgba(22,20,70,.42)'); g.fillStyle = s; g.fillRect(0, y0, N, y1 - y0); }
    // the top stones, seen from above, with a thin line of gold
    { const [y0, y1] = ROW.cap; g.fillStyle = W.joint; g.fillRect(0, y0 - 16, N, y1 - y0 + 32); let x = 0; while (x < N - 30) { let w = 120 + r() * 100; if (N - x - w < 90) w = N - x; block(x, y0, w, y1 - y0, W.cap, 20); x += w; }
      g.fillStyle = rgba(W.gold, .95); g.fillRect(0, y1 - 30, N, 7); g.fillStyle = 'rgba(255,246,214,.8)'; g.fillRect(0, y1 - 30, N, 2); for (let i = 0; i < 6; i++) moss(r() * N, y0 + 22 + r() * 50, 80 + r() * 60, 34); for (let i = 0; i < 4; i++) shell(r() * N, y0 + 30 + r() * 60, 11 + r() * 6); }
    // the side that goes down into the sea
    { const [y0, y1] = ROW.under, H = (y1 - y0) / 3; for (let c = 0; c < 3; c++) { let x = c % 2 * 80; const end = x + N; while (x < end - 40) { let w = 130 + r() * 120; if (end - x - w < 100) w = end - x; block(x, y0 + c * H, w, H, W.flags[Math.floor(r() * 3)]); x += w; } }
      const s = g.createLinearGradient(0, y0, 0, y1); s.addColorStop(0, rgba(W.under[0], .1)); s.addColorStop(.34, rgba(W.under[1], .6)); s.addColorStop(1, rgba(W.under[2], .96)); g.fillStyle = s; g.fillRect(0, y0, N, y1 - y0);
      for (let i = 0; i < 16; i++) { const x = r() * N, l = 40 + r() * 90, w = r() * 20 - 10; wrap(() => { g.strokeStyle = rgba(W.moss[1 + i % 2], .9); g.lineWidth = 6 + i % 3 * 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y0 + 4); g.quadraticCurveTo(x + w, y0 + l * .5, x - w, y0 + l); g.stroke(); }); }
      for (let i = 0; i < 7; i++) coral(r() * N, y0 + 90 + r() * 60, 26 + r() * 16); }
  });
}
export function keepWalls(ctx, L, bank, skip = []) {
  const P = [], U = [], K = [], I = [], c = new T.Color(), v = (x, y, z, u, row, k, light = 1) => { const [a, b] = ROW[row]; P.push(x, y, z); U.push(u, 1 - (a + (b - a) * k) / N); c.setScalar(light); K.push(c.r, c.g, c.b); return P.length / 3 - 1; };
  const quad = (a, b, d, e) => I.push(a, b, d, b, e, d); let run = 0;
  for (const b of bank) {
    const r = L.rooms[b.poly]; if (r && skip.includes(r.id)) continue;
    const y = ctx.heightAt(b.mx - b.nx * .4, b.mz - b.nz * .4), walled = r?.def.walls || 0, far = b.nz < -.35, near = b.nz > .35, wave = .5 + .5 * Math.sin(b.mx * .9 + b.mz * .7);
    const tall = r ? wallHigh(r.id, b.mx, b.mz) : 0, h = tall || (walled ? far ? walled * (.94 + .1 * wave) : near ? .38 : (r.def.sides || walled * .5) * (.92 + .12 * wave) : .24), tx = (b.x1 - b.x0) / b.len, tz = (b.z1 - b.z0) / b.len, o = .12, deep = .62, low = foot(y);
    const x0 = b.x0 - tx * o, z0 = b.z0 - tz * o, x1 = b.x1 + tx * o, z1 = b.z1 + tz * o, u0 = run / METERS, u1 = (run + b.len) / METERS; run += b.len;
    const at = (x, z, d) => [x + b.nx * d, z + b.nz * d], top = y + h, k0 = Math.max(0, 1 - (h + .05) / MAX) * 0, k1 = Math.min(1, (h + .05) / MAX), side = .86 + .14 * Math.abs(b.nz);
    const [ax, az] = at(x0, z0, .02), [bx, bz] = at(x1, z1, .02), [cx, cz] = at(x0, z0, deep), [dx, dz] = at(x1, z1, deep), [ex, ez] = at(x0, z0, -.07), [fx, fz] = at(x1, z1, -.07), [gx, gz] = at(x0, z0, deep + .07), [hx, hz] = at(x1, z1, deep + .07);
    if (tall > MAX) { for (let t1 = top; t1 > y + .01; t1 -= MAX) { const t0 = Math.max(y - .05, t1 - MAX), k = (t1 - t0) / MAX; quad(v(ax, t1, az, u0, 'wall', 0, side), v(bx, t1, bz, u1, 'wall', 0, side), v(ax, t0, az, u0, 'wall', k, side * .9), v(bx, t0, bz, u1, 'wall', k, side * .9)); if (t0 > y) { const L0 = at(x0, z0, -.16), L1 = at(x1, z1, -.16); quad(v(ax, t0 + .16, az, u0, 'cap', .1), v(bx, t0 + .16, bz, u1, 'cap', .1), v(L0[0], t0 + .1, L0[1], u0, 'cap', .6), v(L1[0], t0 + .1, L1[1], u1, 'cap', .6)); quad(v(L0[0], t0 + .1, L0[1], u0, 'cap', .6, .95), v(L1[0], t0 + .1, L1[1], u1, 'cap', .6, .95), v(ax, t0 - .14, az, u0, 'cap', 1, .6), v(bx, t0 - .14, bz, u1, 'cap', 1, .6)); } } }          // a high wall: its courses again, with a ledge between them
    else quad(v(ax, top, az, u0, 'wall', k0, side), v(bx, top, bz, u1, 'wall', k0, side), v(ax, y - .05, az, u0, 'wall', k1, side * .9), v(bx, y - .05, bz, u1, 'wall', k1, side * .9));      // the face you see from inside
    const t = top + .11; quad(v(gx, t, gz, u0, 'cap', .02), v(hx, t, hz, u1, 'cap', .02), v(ex, t, ez, u0, 'cap', .9), v(fx, t, fz, u1, 'cap', .9));                                         // its top, a little wider
    quad(v(ex, t, ez, u0, 'cap', .9, .82), v(fx, t, fz, u1, 'cap', .9, .82), v(ex, t - .15, ez, u0, 'cap', 1, .62), v(fx, t - .15, fz, u1, 'cap', 1, .62));
    quad(v(gx, t, gz, u0, 'cap', .1, .82), v(hx, t, hz, u1, 'cap', .1, .82), v(cx, top - .04, cz, u0, 'cap', 0, .6), v(dx, top - .04, dz, u1, 'cap', 0, .6));
    quad(v(cx, top - .04, cz, u0, 'under', 0, .95), v(dx, top - .04, dz, u1, 'under', 0, .95), v(cx, low, cz, u0, 'under', 1, .9), v(dx, low, dz, u1, 'under', 1, .9));                    // outside, down into the sea
    for (const [x, z, X, Z] of [[ax, az, cx, cz], [bx, bz, dx, dz]]) quad(v(x, top, z, u0, 'wall', 0, .8), v(X, top, Z, u0 + .1, 'wall', 0, .8), v(x, y - .05, z, u0, 'wall', k1, .7), v(X, y - .05, Z, u0 + .1, 'wall', k1, .7));   // the ends, where a way begins
  }
  stoneWork(ctx, L, { v, quad, MAX, METERS });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); g.setIndex(I); g.computeVertexNormals();
  // cut in squares of 48 m, so that only what is near is drawn
  split(g, 48).forEach(q => { const m = new T.Mesh(q, wallMat ??= new T.MeshToonMaterial({ map: wallPicture(), vertexColors: true, gradientMap: toonRamp, side: T.DoubleSide })); m.castShadow = m.receiveShadow = true; m.userData.part = 'stone'; ctx.scene.add(m); });
}
let wallMat = null;
// the same mesh in square tiles (by the middle of each triangle)
function split(g, size) {
  const P = g.attributes.position, I = g.index.array, bins = new Map(); for (let i = 0; i < I.length; i += 3) { const x = (P.getX(I[i]) + P.getX(I[i + 1]) + P.getX(I[i + 2])) / 3, z = (P.getZ(I[i]) + P.getZ(I[i + 1]) + P.getZ(I[i + 2])) / 3, k = Math.floor(x / size) + ':' + Math.floor(z / size); (bins.get(k) || bins.set(k, []).get(k)).push(I[i], I[i + 1], I[i + 2]); }
  return [...bins.values()].map(list => { const at = new Map(), idx = list.map(i => at.has(i) ? at.get(i) : (at.set(i, at.size), at.size - 1)), q = new T.BufferGeometry(); for (const [n, a] of Object.entries(g.attributes)) { const out = new Float32Array(at.size * a.itemSize); for (const [from, to] of at) for (let j = 0; j < a.itemSize; j++) out[to * a.itemSize + j] = a.array[from * a.itemSize + j]; q.setAttribute(n, new T.BufferAttribute(out, a.itemSize)); } q.setIndex(idx); q.computeBoundingSphere(); return q; });
}

// ---------- the pictures that lie on the floors: sixteen in one sheet. Each one draws in a square from -1 to 1 ----------
const CELLS = 4, BIG = 2048, NAMES = ['seal', 'rug', 'sand', 'moss', 'coral', 'shells', 'petals', 'puddle', 'band', 'window', 'sun', 'eleven', 'weed', 'tide', 'tile', 'spare'];
const ring = (g, r, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, tau); g.stroke(); };
// little square stones along a ring
const mosaic = (g, r, R0, R1, n, colors) => { for (let i = 0; i < n; i++) { const a = i / n * tau, b = (i + .82) / n * tau; g.fillStyle = colors[Math.floor(r() * colors.length)]; g.beginPath(); g.arc(0, 0, R1, a, b); g.arc(0, 0, R0, b, a, true); g.closePath(); g.fill(); } };
function bellShape(g, s, fill, line) { g.save(); g.scale(s, s); g.beginPath(); g.moveTo(-.62, .5); g.quadraticCurveTo(-.42, .3, -.4, -.1); g.quadraticCurveTo(-.36, -.55, 0, -.6); g.quadraticCurveTo(.36, -.55, .4, -.1); g.quadraticCurveTo(.42, .3, .62, .5); g.quadraticCurveTo(0, .66, -.62, .5); g.closePath(); g.fillStyle = fill; g.fill(); g.lineWidth = .05; g.strokeStyle = line; g.stroke(); g.beginPath(); g.arc(0, -.68, .1, 0, tau); g.stroke(); g.restore(); }
const PICTURES = {
  seal(g, r) {   // a bell and the waves it sends out, in small stones, worn at the edges
    mosaic(g, r, .8, .94, 64, ['#2f7f94', '#3fa3a8', '#2b6a8c', '#58bdb4']); mosaic(g, r, .72, .77, 80, ['#f0bd58', '#ffd98a', '#e0a040']); mosaic(g, r, .44, .69, 40, ['#4a4a86', '#57549a', '#3f4a80', '#615aa0']); oval(g, '#37407a', 0, 0, .43, .43);
    for (let i = 0; i < 8; i++) { g.save(); g.rotate(i / 8 * tau); g.fillStyle = '#ffd98a'; g.beginPath(); g.moveTo(0, -.66); g.lineTo(.05, -.565); g.lineTo(0, -.47); g.lineTo(-.05, -.565); g.fill(); g.restore(); }
    const s = g.createLinearGradient(0, -.4, 0, .3); s.addColorStop(0, '#fff0bd'); s.addColorStop(.5, '#f0b44c'); s.addColorStop(1, '#b0642f'); bellShape(g, .52, s, '#5a3030'); g.strokeStyle = 'rgba(255,250,224,.85)'; g.lineWidth = .025; g.beginPath(); g.arc(-.02, .05, .16, 3.4, 4.5); g.stroke(); wear(g, r, 26);
  },
  rug(g, r) {   // a long runner, seen from above (x across, y along)
    g.fillStyle = '#7a2350'; g.fillRect(-.9, -.97, 1.8, 1.94); g.fillStyle = '#b23a5c'; g.fillRect(-.8, -.95, 1.6, 1.9); g.fillStyle = '#e8b04a'; g.fillRect(-.7, -.94, .07, 1.88); g.fillRect(.63, -.94, .07, 1.88); g.fillStyle = '#2f7f94'; g.fillRect(-.56, -.93, 1.12, 1.86);
    for (let i = 0; i < 9; i++) { const y = -.84 + i * .21; g.fillStyle = i % 2 ? '#ffd98a' : '#f4f0d8'; g.beginPath(); g.moveTo(0, y - .085); g.lineTo(.4, y); g.lineTo(0, y + .085); g.lineTo(-.4, y); g.fill(); g.fillStyle = i % 2 ? '#e2574c' : '#3f5fae'; g.beginPath(); g.moveTo(0, y - .045); g.lineTo(.21, y); g.lineTo(0, y + .045); g.lineTo(-.21, y); g.fill(); }
    g.strokeStyle = 'rgba(255,240,214,.14)'; g.lineWidth = .008; for (let i = 0; i < 90; i++) { const y = -.96 + i * .0215; g.beginPath(); g.moveTo(-.9, y); g.lineTo(.9, y); g.stroke(); } g.strokeStyle = '#f4dfae'; g.lineWidth = .03; for (let i = 0; i < 19; i++) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(-.86 + i * .095, s * .965); g.lineTo(-.86 + i * .095, s); g.stroke(); }
  },
  sand(g, r) {   // blown in over the stones: many small dabs, thin at the edge, the joints still show
    for (let i = 0; i < 420; i++) { const a = r() * tau, d = Math.sqrt(r()) * .9, x = Math.cos(a) * d, y = Math.sin(a) * d * .74, k = 1 - d; oval(g, rgba(['#d9b47c', '#ecd09a', '#f6e2b6'][i % 3], .1 + .34 * k), x, y, .05 + r() * .14, .018 + r() * .03, .15 * (r() - .5)); }
    for (let i = 0; i < 5; i++) { g.strokeStyle = 'rgba(176,126,84,.4)'; g.lineWidth = .014; g.beginPath(); for (let q = 0; q <= 18; q++) { const x = -.45 + q * .05, y = -.3 + i * .14 + .03 * Math.sin(q * .9 + i); q ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } for (let i = 0; i < 50; i++) oval(g, i % 3 ? '#fff3d0' : '#a87850', (r() - .5) * 1.4, (r() - .5), .008 + r() * .01, .007);
  },
  moss(g, r) { const q = Array.from({ length: 70 }, () => { const a = r() * tau, d = Math.sqrt(r()) * .72; return [Math.cos(a) * d, Math.sin(a) * d, r()]; }); W.moss.forEach((c, i) => { for (const [x, y, s] of q) oval(g, c, x, y - i * .02, (.05 + s * .12) * (1 - i * .22), (.04 + s * .08) * (1 - i * .22)); }); for (let i = 0; i < 16; i++) flower(g, (r() - .5) * 1.1, (r() - .5) * 1, .05 + r() * .03, ['#ffd1e2', '#fff3d2', '#c9b8ff'][i % 3]); },
  coral(g, r) { for (let k = 0; k < 6; k++) { const a = k * 1.05 + r() * .4, x = Math.cos(a) * .2, y = Math.sin(a) * .2; const pal = k % 2 ? ['#a82f62', '#ff6f86', '#ffc2b0'] : ['#b8562a', '#ff9d4f', '#ffe0a0']; const arms = Array.from({ length: 5 }, (_, i) => [a + (i - 2) * .34 + (r() - .5) * .2, .34 + r() * .3]); for (const [c, w, o] of [[pal[0], .085, .02], [pal[1], .06, 0], [pal[2], .02, -.012]]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; for (const [b, l] of arms) { g.beginPath(); g.moveTo(x, y + o); g.quadraticCurveTo(x + Math.cos(b) * l * .6, y + Math.sin(b) * l * .5 + o, x + Math.cos(b + .12) * l, y + Math.sin(b + .12) * l + o); g.stroke(); } } for (const [b, l] of arms) oval(g, '#fff2c8', x + Math.cos(b + .12) * l, y + Math.sin(b + .12) * l, .022, .022); } },
  shells(g, r) { for (let i = 0; i < 5; i++) { const a = i * 1.26 + r() * .5, d = .3 + r() * .4; g.save(); g.translate(Math.cos(a) * d, Math.sin(a) * d); g.rotate(r() * tau); if (i % 2) star5(g, .2 + r() * .06); else fan(g, .19 + r() * .07); g.restore(); } star5(g, .24); for (let i = 0; i < 26; i++) oval(g, ['#fff0d2', '#ffc2a2', '#9fe6dc'][i % 3], (r() - .5) * 1.7, (r() - .5) * 1.7, .018 + r() * .016, .014 + r() * .01, r() * 3); },
  petals(g, r) { for (let i = 0; i < 46; i++) { const a = r() * tau, d = Math.sqrt(r()) * .9, x = Math.cos(a) * d, y = Math.sin(a) * d, w = .04 + r() * .035, t = r() * 3; oval(g, 'rgba(60,20,70,.25)', x + .012, y + .018, w, w * .62, t); oval(g, ['#ff9ac0', '#ffc6dc', '#ff7aa8', '#fff0f4'][i % 4], x, y, w, w * .6, t); oval(g, 'rgba(255,255,255,.55)', x - .008, y - .006, w * .45, w * .2, t); } },
  puddle(g, r) { soft(g, r, 'rgba(30,36,84,.55)', .92, .7, 3); wobble(g, r, .74, .54, 9); const s = g.createLinearGradient(0, -.5, 0, .5); s.addColorStop(0, '#8fd6dc'); s.addColorStop(.35, '#4a9fbe'); s.addColorStop(1, '#2a5f94'); g.fillStyle = s; g.fill(); g.lineWidth = .025; g.strokeStyle = 'rgba(196,244,238,.5)'; g.stroke(); g.save(); g.clip(); for (let i = 0; i < 7; i++) oval(g, 'rgba(255,246,226,.5)', (r() - .5) * 1.1, (r() - .5) * .8, .1 + r() * .14, .012 + r() * .012); g.restore(); },
  band(g, r) {   // wave mosaic, fits itself from top to bottom
    g.fillStyle = '#3a3a72'; g.fillRect(-.96, -1, 1.92, 2); for (const s of [-1, 1]) for (let i = 0; i < 14; i++) { g.fillStyle = ['#f0bd58', '#ffd98a', '#e0a040'][i % 3]; g.fillRect(s * .84 - .07, -1 + i / 7 + .012, .14, .118); }
    for (let i = 0; i < 2; i++) for (const [c, k] of [['#2f7f94', 0], ['#58c5bc', .13], ['#d8fff0', .22]]) { g.strokeStyle = c; g.lineWidth = .11 - k * .2; g.lineCap = 'butt'; g.beginPath(); for (let j = -2; j <= 26; j++) { const y = -1 + j / 12, x = .34 * Math.sin((y + i) * Math.PI) + k - .1; j === -2 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); }
    for (let i = 0; i < 26; i++) oval(g, 'rgba(28,24,66,.4)', (r() - .5) * 1.7, (r() - .5) * 1.9, .03 + r() * .04, .012);
  },
  window(g, r) {   // light through a tall colored window, soft at the edges
    g.save(); g.filter = 'blur(9px)'; const cols = ['#ffd36a', '#ff8f7a', '#6fe6dc', '#8fa8ff', '#ffb3dc']; for (let y = 0; y < 5; y++) for (let x = 0; x < 3; x++) { g.fillStyle = rgba(cols[(x * 2 + y * 3) % 5], .62); g.fillRect(-.62 + x * .42 + y * .03, -.8 + y * .32, .37, .28); } g.restore();
  },
  sun(g, r) {   // a sun of warm and cool stones: the fireplace, the room of the unpaid toll
    mosaic(g, r, .86, .95, 84, ['#2f7f94', '#3fa3a8', '#2b6a8c']); mosaic(g, r, .8, .835, 96, ['#f0bd58', '#ffd98a']); for (let i = 0; i < 16; i++) { g.save(); g.rotate(i / 16 * tau); const long = i % 2 ? .6 : .77; g.fillStyle = i % 2 ? '#94456f' : '#c47a3c'; g.beginPath(); g.moveTo(-.088, -.33); g.lineTo(0, -long); g.lineTo(0, -.33); g.fill(); g.fillStyle = i % 2 ? '#bf6488' : '#e6ac5c'; g.beginPath(); g.moveTo(.088, -.33); g.lineTo(0, -long); g.lineTo(0, -.33); g.fill(); g.restore(); } mosaic(g, r, .25, .32, 40, ['#f0bd58', '#ffd98a', '#e0a040']); oval(g, '#4a4080', 0, 0, .245, .245); wear(g, r, 40);
  },
  eleven(g, r) {   // a wide ring with eleven bells: Eleven Ropes, and the room of the one who rings
    ring(g, .9, .012, 'rgba(255,217,138,.9)'); ring(g, .82, .012, 'rgba(255,217,138,.9)'); mosaic(g, r, .835, .885, 132, ['rgba(47,127,148,.85)', 'rgba(63,163,168,.85)', 'rgba(74,74,134,.9)']); ring(g, .5, .008, 'rgba(111,240,224,.5)');
    for (let i = 0; i < 11; i++) { const a = (i + .5) / 11 * tau; g.save(); g.translate(Math.sin(a) * .7, Math.cos(a) * .7); oval(g, 'rgba(44,41,96,.72)', 0, 0, .088, .088); ring(g, .088, .01, '#ffd98a'); bellShape(g, .095, i === 10 ? '#58c5bc' : '#f0b44c', '#3a2450'); g.restore(); }
  },
  weed(g, r) {   // broad ribbons of kelp the last tide left behind
    for (let i = 0; i < 7; i++) { const y = (i - 3) * .15 + (r() - .5) * .1, a = (r() - .5) * .5, x = -.85 + r() * .4, l = 1 + r() * .4, at = t => { const u = 1 - t; return [x + l * t, u * u * u * y + 3 * u * u * t * (y - .2 + a) + 3 * u * t * t * (y + .22) + t * t * t * (y + a * .5)]; }; for (const [c, w, o] of [['rgba(30,24,70,.35)', .075, .025], [['#17555a', '#1f6b58'][i % 2], .07, 0], [['#2f9a7a', '#4fae5e'][i % 2], .05, -.006], ['#bfe88e', .009, -.012]]) { const up = [], dn = []; for (let q = 0; q <= 16; q++) { const t = q / 16, [X, Y] = at(t), h = w * Math.sin(Math.PI * Math.min(1, .12 + t * .88)) * (1 + .22 * Math.sin(q * 2.1)); up.push([X, Y - h + o]); dn.unshift([X, Y + h + o]); } g.fillStyle = c; g.beginPath(); [...up, ...dn].forEach(([X, Y]) => g.lineTo(X, Y)); g.closePath(); g.fill(); } }
    for (let i = 0; i < 7; i++) { const x = (r() - .5) * 1.3, y = (r() - .5) * .8; oval(g, '#b98a3a', x, y, .035, .035); oval(g, '#ffe39a', x - .008, y - .01, .018, .016); }
  },
  tide(g, r) { g.lineCap = 'round'; for (let i = 0; i < 26; i++) { const x = (r() - .5) * 1.4, y = (r() - .5) * 1.4, R = .1 + r() * .2, a = r() * tau; if (Math.hypot(x, y) > .72) continue; g.strokeStyle = `rgba(150,244,230,${.2 + r() * .25})`; g.lineWidth = .018 + r() * .02; g.beginPath(); g.arc(x, y, R, a, a + 1.6 + r() * 1.6); g.stroke(); } soft(g, r, 'rgba(40,120,150,.28)', .9, .85, 2); },
  tile(g) { g.fillStyle = '#3a3a72'; g.fillRect(-.94, -.94, 1.88, 1.88); g.fillStyle = '#6f6aa8'; g.fillRect(-.82, -.82, 1.64, 1.64); g.strokeStyle = '#ffd98a'; g.lineWidth = .07; g.strokeRect(-.7, -.7, 1.4, 1.4); oval(g, '#4a4a86', 0, 0, .56, .56); },
  spare() {},
};
function wobble(g, r, a, b, n) { const q = Array.from({ length: n }, () => .84 + r() * .32); g.beginPath(); for (let i = 0; i <= 60; i++) { const t = i / 60 * tau, u = i / 60 * n, j = Math.floor(u) % n, f = u % 1, k = q[j] + (q[(j + 1) % n] - q[j]) * f * f * (3 - 2 * f); g.lineTo(Math.cos(t) * a * k, Math.sin(t) * b * k); } g.closePath(); }
function soft(g, r, c, a, b, blur = 10) { g.save(); g.filter = `blur(${blur}px)`; wobble(g, r, a, b, 9); g.fillStyle = c; g.fill(); g.restore(); }
function wear(g, r, n) { g.save(); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < n; i++) { const a = r() * tau, d = .35 + r() * .62; oval(g, 'rgba(0,0,0,.75)', Math.cos(a) * d, Math.sin(a) * d, .012 + r() * .04, .01 + r() * .025, r() * 3); } g.restore(); }
function flower(g, x, y, s, c) { for (let i = 0; i < 5; i++) oval(g, c, x + Math.cos(i * 1.257) * s * .6, y + Math.sin(i * 1.257) * s * .6, s * .5, s * .42, i * 1.257); oval(g, '#ffc650', x, y, s * .35, s * .35); }
function fan(g, s) { oval(g, 'rgba(50,30,80,.3)', .02, .05, s, s * .9); oval(g, W.shell[0], 0, s * .1, s * .95, s * .85); for (let i = -3; i <= 3; i++) { g.save(); g.rotate(i * .33); oval(g, W.shell[1], 0, -s * .3, s * .17, s * .72); oval(g, W.shell[2], 0, -s * .5, s * .07, s * .45); g.restore(); } oval(g, '#ff9f86', 0, s * .5, s * .3, s * .2); }
function star5(g, s) { for (const [c, k, o] of [['rgba(50,30,80,.32)', 1.04, .04], ['#c9482f', 1, 0], ['#ff8a4f', .84, -.012], ['#ffd08a', .3, -.012]]) { g.save(); g.translate(0, o); g.lineCap = 'round'; g.strokeStyle = c; g.lineWidth = s * .46 * k; for (let i = 0; i < 5; i++) { const a = i / 5 * tau - Math.PI / 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * s * .8 * (k < .5 ? .8 : 1), Math.sin(a) * s * .8 * (k < .5 ? .8 : 1)); g.stroke(); } g.restore(); } for (let i = 0; i < 5; i++) for (let k = 1; k < 4; k++) { const a = i / 5 * tau - Math.PI / 2; oval(g, '#fff0cc', Math.cos(a) * s * k * .22, Math.sin(a) * s * k * .22, s * .045, s * .045); } }
let sheetMap = null;
const sheetOf = () => sheetMap ??= (() => { const t = makeTex(BIG, g => { const s = BIG / CELLS; NAMES.forEach((n, i) => { g.save(); g.beginPath(); g.rect(i % CELLS * s, Math.floor(i / CELLS) * s, s, s); g.clip(); g.translate((i % CELLS + .5) * s, (Math.floor(i / CELLS) + .5) * s); g.scale(s / 2 * (n === 'band' ? 1 : .985), s / 2 * (n === 'band' ? 1 : .985)); PICTURES[n](g, mulberry32(100 + i * 37)); g.restore(); }); }); t.wrapS = t.wrapT = T.ClampToEdgeWrapping; return t; })();

function floorPictures(ctx, L) {
  const P = [], U = [], K = [], I = []; let layer = 0;
  // one picture: middle, half sizes, turn, strength. Cut fine enough to follow steps and slopes; `free` = leave out what hangs over the edge
  function lay(name, x, z, w, d, turn = 0, a = 1, { v0 = 0, v1 = 1, free = false } = {}) {
    const i = NAMES.indexOf(name), c = Math.cos(turn), s = Math.sin(turn), nx = Math.max(1, Math.round(w / .8)), nz = Math.max(1, Math.round(d / .8)), base = P.length / 3, up = .036 + (layer++ % 24) * .0011, pad = name === 'band' ? 0 : .004;
    for (let j = 0; j <= nz; j++) for (let k = 0; k <= nx; k++) { const u = k / nx, v = j / nz, lx = (u - .5) * w, lz = (v - .5) * d, X = x + lx * c + lz * s, Z = z - lx * s + lz * c; P.push(X, ctx.heightAt(X, Z) + up, Z); const vv = v0 + (v1 - v0) * v; U.push((i % CELLS + pad + u * (1 - 2 * pad)) / CELLS, 1 - (Math.floor(i / CELLS) + pad + vv * (1 - 2 * pad)) / CELLS); K.push(1, 1, 1, a); }
    for (let j = 0; j < nz; j++) for (let k = 0; k < nx; k++) { const q = base + j * (nx + 1) + k, r = q + nx + 1; const ok = [q, q + 1, r, r + 1].every(n => L.stand(P[n * 3], P[n * 3 + 2]) || !free); if (!ok) continue; const hs = [q, q + 1, r, r + 1].map(n => P[n * 3 + 1]); if (Math.max(...hs) - Math.min(...hs) > .5) continue; I.push(q, r, q + 1, q + 1, r, r + 1); }
  }
  const cross = L.by.cross.c;
  // wave mosaic from the fire to every door of the Cross
  for (const p of L.paths) { if (p.from !== L.by.cross.i && p.to !== L.by.cross.i || p.secret) continue; const q = p.from === L.by.cross.i ? p.at(p.sa) : p.at(p.sb), dx = q.x - cross[0], dz = q.z - cross[1], l = Math.hypot(dx, dz), ux = dx / l, uz = dz / l, n = Math.floor((l - 6) / BAND.width); for (let i = 0; i < n; i++) { const s = 6.3 + (i + .5) * (l - 6.3) / n; lay('band', cross[0] + ux * s, cross[1] + uz * s, BAND.width, (l - 6.3) / n + .01, Math.atan2(ux, uz), BAND.strength); } }
  for (const [id, list] of Object.entries(DECALS)) { const r = L.by[id]; for (const [name, dx, dz, w, d, turn = 0, a = 1] of list) lay(name, r.c[0] + dx, r.c[1] + dz, w, d, turn * Math.PI / 180, a, { free: true }); }
  for (const p of L.map.piles) lay('tile', L.by.unpaid.c[0] + p[0], L.by.unpaid.c[1] + p[1], 1.35, 1.35);
  // the edges of every floor and way
  const rnd = mulberry32(4711), sum = EDGES.kinds.reduce((n, k) => n + k[1], 0), kind = () => { let v = rnd() * sum; for (const k of EDGES.kinds) { v -= k[1]; if (v <= 0) return k; } return EDGES.kinds[0]; };
  const along = (x0, z0, x1, z1, nx, nz) => { const l = Math.hypot(x1 - x0, z1 - z0); for (let s = rnd() * EDGES.every; s < l; s += EDGES.every * (.6 + rnd() * .9)) { const [n, , lo, hi] = kind(), size = lo + rnd() * (hi - lo), d = EDGES.from + rnd() * (EDGES.to - EDGES.from), x = x0 + (x1 - x0) * s / l + nx * d, z = z0 + (z1 - z0) * s / l + nz * d; if (L.stand(x, z)) lay(n, x, z, size, size, rnd() * tau, .95, { free: true }); } };
  for (const r of L.rooms) { if (EDGES.skip.includes(r.id)) continue; r.poly.forEach(([x, z], i) => { const [u, v] = r.poly[(i + 1) % r.poly.length], l = Math.hypot(u - x, v - z) || 1; let nx = -(v - z) / l, nz = (u - x) / l; if (nx * (r.c[0] - x) + nz * (r.c[1] - z) < 0) { nx = -nx; nz = -nz; } along(x, z, u, v, nx, nz); }); }
  for (const p of L.paths) for (const k of [-1, 1]) for (let s = p.sa + 1; s < p.sb - 1; s += 4) { const a = p.at(s), b = p.at(Math.min(p.sb, s + 4)); along(a.x - a.uz * k * p.w / 2, a.z + a.ux * k * p.w / 2, b.x - b.uz * k * p.w / 2, b.z + b.ux * k * p.w / 2, a.uz * k, -a.ux * k); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('color', new T.Float32BufferAttribute(K, 4)); g.setAttribute('normal', new T.Float32BufferAttribute(new Float32Array(P.length).map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex(I);
  const mat = new T.MeshToonMaterial({ map: sheetOf(), vertexColors: true, transparent: true, depthWrite: false, gradientMap: toonRamp });
  split(g, 40).forEach(q => { const m = new T.Mesh(q, mat); m.receiveShadow = true; m.renderOrder = -1; m.userData.part = 'paint'; m.userData.painted = true; ctx.scene.add(m); });
}

// ---------- the sculptures ----------
const solid = toonOf(new T.MeshStandardMaterial({ vertexColors: true })), ink = new T.MeshBasicMaterial({ color: OUTLINE_COL, side: T.BackSide });
function sculpture(ctx, draw, line = .03, seed = 7) { const m = new T.Mesh(shape(draw, seed, true), solid); m.castShadow = m.receiveShadow = true; outline(m, line); m.userData.part = 'stone'; ctx.scene.add(m); return m; }
// many copies of one shape, each with its own color, and their ink line
function many(ctx, geo, list, line = 1.05) {
  const m = new T.InstancedMesh(geo, solid, list.length), o = new T.Object3D(), c = new T.Color(), k = line ? new T.InstancedMesh(geo, ink, list.length) : null; geo.computeBoundingBox(); const mid = geo.boundingBox.getCenter(new T.Vector3());
  list.forEach((q, i) => { o.position.set(q.x, q.y, q.z); o.rotation.set(q.rx || 0, q.ry || 0, q.rz || 0, 'YXZ'); o.scale.setScalar(q.s || 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(q.color || '#ffffff')); if (k) { const s = new T.Matrix4().makeTranslation(-mid.x * (line - 1), -mid.y * (line - 1), -mid.z * (line - 1)).scale(new T.Vector3(line, line, line)); k.setMatrixAt(i, o.matrix.clone().multiply(s)); } });
  m.castShadow = line > 0; m.receiveShadow = true; m.userData.part = 'stone'; ctx.scene.add(m); if (k) { k.userData.ol = true; k.userData.painted = true; ctx.scene.add(k); } return m;
}
const BELL = [[.1, .3], [.5, .2], [.7, .02], [.78, 0], [.74, .05], [.56, .22], [.48, .45], [.44, .7], [.36, .9], [.2, 1], [.02, 1.02]];   // from the inside out and up: the ink line needs the outside to be the outside
export const bellGeo = () => shape(({ lathe, put }) => { lathe(['#7a4a34', '#ffd77a'], BELL, 0, 0, 0, 1, 18); lathe('#3aa79a', [[.485, .43], [.52, .43], [.52, .5], [.485, .5]], 0, 0, 0, 1, 18); lathe('#fff0b8', [[.76, .03], [.8, .03], [.78, .1], [.72, .1]], 0, 0, 0, 1, 18); put('ring', '#c98a3a', 0, 1.12, 0, .13, .13, .3); }, 3, true);
const coatGeo = () => shape(({ lathe, limb, put }) => {   // it hangs from its line: 0 = the line. White takes the color of its copy
  lathe(['#b9b9c6', '#ffffff'], [[.34, -1.24], [.37, -1.2], [.3, -.72], [.27, -.34], [.2, -.14], [.08, -.08]], 0, 0, 0, 1, 12); for (const s of [-1, 1]) { limb(['#c4c4d0', '#ffffff'], [s * .2, -.2, 0], [s * .42, -.82, .04], .105, .085); put('rod', '#ffe9b8', s * .425, -.84, .04, .1, .07, .1, 0, 0, s * .3); }
  put('box', '#ffe9b8', 0, -.72, .29, .035, .92, .03); for (let i = 0; i < 4; i++) put('gem', '#ffc650', .075, -.4 - i * .2, .31, .035); put('gem', '#ffe9b8', 0, -.12, .06, .16, .07, .12); limb('#5a3a5c', [0, -.1, 0], [0, .06, 0], .02);
}, 5, true);
const bootGeo = () => shape(({ put, limb }) => { for (const s of [-1, 1]) { limb('#ffffff', [s * .13, .06, 0], [s * .13, .3, -.03], .085, .1); put('bead', '#ffffff', s * .13, .07, .08, .09, .08, .15); } }, 5, true);

export const KEEP_ART = {
  keepArt(ctx, { layout: L }) {
    const at = (id, x, z) => { const r = L.by[id]; return [r.c[0] + x, r.c[1] + z]; }, y = (x, z) => ctx.heightAt(x, z), M = L.map, rnd = mulberry32(99);
    floorPictures(ctx, L);
    for (const [type, room, x, z] of PIECES) { const [u, v] = at(room, x, z); TIDE_KIT[type](ctx, { x: u, z: v }); }
    // 1 the bells in the sand, a few of them as big as a boat
    { const list = []; for (const [x, z, s, rx, rz] of [[7.2, -4.6, 1.5, .5, -.4], [-7.6, 4.6, 1.25, -.25, .55], [-2.4, 6.4, .85, .3, .5]]) { const [u, v] = at('beach', x, z); list.push({ x: u, y: y(u, v) - .22 * s, z: v, s, rx, rz, ry: x }); ctx.circles.push({ x: u, z: v, r: .75 * s }); }
      for (let i = 0; i < 24; i++) { const a = rnd() * tau, d = .45 + .5 * Math.sqrt(rnd()), [u, v] = at('beach', Math.sin(a) * d * 9.2, Math.cos(a) * d * 7.2), s = .22 + rnd() * .3; if (Math.hypot(u + 88.5, v - 95.5) < 2.2) continue; list.push({ x: u, y: y(u, v) - .1 * s, z: v, s, rx: (rnd() - .5) * 1.5, rz: (rnd() - .5) * 1.5, ry: rnd() * 6, color: ['#ffffff', '#ffe6d0', '#cfeee6'][i % 3] }); } many(ctx, bellGeo(), list); }
    // 2 and 10 a stone hand, palm up, with moss in it
    const hand = (x, z, k) => { const m = sculpture(ctx, ({ put, limb }) => { const S = ['#6a5f98', '#e4d6ea'], F = ['#8a7fae', '#f7ead9']; put('rod', S, 0, .3, .2, .62, .6, .55); put('ring', '#f0bd58', 0, .56, .18, .62, .56, .7, Math.PI / 2); put('ball', S, 0, .95, 0, .86, .34, .74); for (let i = 0; i < 4; i++) { const u = (i - 1.5) * .4; limb(F, [u, 1.0, -.5], [u * 1.06, 1.16, -1.06], .19, .18); limb(F, [u * 1.06, 1.16, -1.06], [u * 1.06, 1.5, -1.3], .18, .14); put('ball', F, u * 1.06, 1.5, -1.3, .145); } limb(F, [.72, 1, .05], [1.16, 1.26, -.24], .2, .17); put('ball', F, 1.16, 1.26, -.24, .18); for (let i = 0; i < 8; i++) put('bead', i % 2 ? '#74c583' : '#2f8f72', -.5 + i * .12, 1.2, .3 + Math.sin(i * 2) * .12, .13, .05, .1); }, .05); m.position.set(x, y(x, z), z); m.scale.setScalar(k); ctx.circles.push({ x, z, r: .75 * k }); };
    hand(...at('toll', 9.2, -4.4), 1.5); hand(...at('unpaid', ...M.coin.at.map((v, i) => v + (i ? 0 : 1.1))), .85);
    // 5 the crew's coats: every row its own colors, and a pair of boots under each
    { const c = L.by.drying.c, h = L.by.drying.y, coats = [], boots = []; for (let row = 0; row < 5; row++) { const z = c[1] - 5.2 + row * 2.6; for (const x of [-11.4, 11.4]) { part(ctx, 'wood', 'pillar', '#6a4a52', c[0] + x, h + 1.05, z, .1, 2.1, .1, 'edged'); part(ctx, 'wood', 'ball', C.gold, c[0] + x, h + 2.16, z, .13, .13, .13, 'stone'); } part(ctx, 'wood', 'block', '#5a3a5c', c[0], h + 1.9, z, 22.8, .05, .05);
      for (let i = 0; i < 17; i++) { const x = c[0] - 10.4 + i * 1.3, away = Math.abs(x - c[0]); if (away < 1.4 || row === 4 && x < c[0] - 9.3) continue; const s = .94 + (i * 13 + row * 7) % 5 * .035; coats.push({ x, y: h + 1.88, z, s, ry: ((i * 7 + row * 5) % 5 - 2) * .09, rz: ((i * 3 + row) % 3 - 1) * .03, color: COATS[(i * 3 + row * 5) % COATS.length] }); boots.push({ x, y: h + .02, z: z + .42, ry: ((i * 5 + row) % 5 - 2) * .12, color: ['#6a4a52', '#3a4a78', '#8a4a3a'][(i + row) % 3] }); } }
      many(ctx, coatGeo(), coats, 1.07); many(ctx, bootGeo(), boots, 0); }
    // 8 the windows of the chapel: colored glass, the deep sea behind it
    { const c = L.by.chapel.c, h = L.by.chapel.y, tex = makeTex(512, g => { const r = mulberry32(5), cols = ['#2f8fd0', '#58d6d0', '#ffd36a', '#ff8f7a', '#8f7af0', '#ffb3dc', '#3fb8a0']; const s = g.createLinearGradient(0, 0, 0, 512); s.addColorStop(0, '#8fe6ff'); s.addColorStop(.5, '#2f9fd0'); s.addColorStop(1, '#2a4a9c'); g.fillStyle = s; g.fillRect(0, 0, 512, 512); g.lineJoin = 'round'; for (let i = 0; i < 54; i++) { const x = r() * 512, y = r() * 512, n = 5, q = 26 + r() * 34, a = r() * tau; g.fillStyle = rgba(cols[Math.floor(r() * 7)], .55); g.beginPath(); for (let k = 0; k < n; k++) g.lineTo(x + Math.cos(a + k / n * tau) * q, y + Math.sin(a + k / n * tau) * q); g.closePath(); g.fill(); g.strokeStyle = 'rgba(38,28,82,.85)'; g.lineWidth = 6; g.stroke(); }
        g.save(); g.translate(256, 235); g.scale(150, 150); oval(g, '#fff3c0', 0, 0, .78, .78); ring(g, .78, .07, '#2a1c52'); for (let i = -3; i <= 3; i++) { const q = i * .4; g.fillStyle = i % 2 ? '#ffc650' : '#ff8f7a'; g.strokeStyle = '#2a1c52'; g.lineWidth = .045; g.beginPath(); g.moveTo(0, .5); g.lineTo(Math.sin(q - .2) * .98, .5 - Math.cos(q - .2) * .98); g.quadraticCurveTo(Math.sin(q) * 1.12, .5 - Math.cos(q) * 1.12, Math.sin(q + .2) * .98, .5 - Math.cos(q + .2) * .98); g.closePath(); g.fill(); g.stroke(); } g.restore(); g.strokeStyle = '#2a1c52'; g.lineWidth = 18; g.strokeRect(6, 6, 500, 500); }), glass = new T.MeshBasicMaterial({ map: tex, side: T.DoubleSide }), G = new T.PlaneGeometry(1.75, 2.35), geo = [];
      for (const e of [-1, 1]) for (let i = 0; i < 5; i++) { const x = c[0] + e * 9.96, z = c[1] - 7 + i * 3.6; if (inDoor(L, 'chapel', x, z, 1.6)) continue; const q = G.clone().rotateY(-e * Math.PI / 2).translate(x, h + 1.62, z); geo.push(q); for (const f of [-1, 1]) part(ctx, 'stone', 'pillar', C.wallTop, x + e * .05, h + 1.5, z + f * 1.02, .17, 2.9, .17, 'edged'); part(ctx, 'trim', 'block', C.gold, x + e * .02, h + 2.92, z, .3, .16, 2.3, 'edged'); part(ctx, 'glow', 'halo', '#1f7f94', x - e * 1.6, h + .06, z, 4.2, 4.2, 1, 'halo', 0, 0, -Math.PI / 2); }
      const all = new T.BufferGeometry(), P = [], U = [], I = []; geo.forEach((q, k) => { P.push(...q.attributes.position.array); U.push(...q.attributes.uv.array); I.push(...[...q.index.array].map(i => i + k * 4)); }); all.setAttribute('position', new T.Float32BufferAttribute(P, 3)); all.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); all.setIndex(I); const m = new T.Mesh(all, glass); m.userData.painted = true; m.userData.part = 'window'; ctx.scene.add(m);
      sculpture(ctx, ({ put }) => { for (let i = 0; i < 4; i++) for (const e of [-1, 1]) { const x = c[0] + e * 5, z = c[1] - .6 + i * 2.1, W2 = ['#7a4632', '#d99a5e']; put('box', W2, x, h + .34, z, 4.4, .13, .62); put('box', W2, x, h + .72, z + .34, 4.4, .62, .1, -.12); put('box', '#ffd98a', x, h + 1.04, z + .37, 4.44, .07, .13, -.12); for (const s of [-1, 1]) { put('box', W2, x + s * 2.22, h + .46, z + .08, .13, .92, .86); put('ball', '#ffd98a', x + s * 2.22, h + .98, z + .08, .14); } put('box', i % 2 ? '#c8486a' : '#2f8f96', x - e * .4, h + .43, z - .02, 2.6, .08, .5); } }, .03); }
    // 4 the benches at the fire
    { const [x, z] = L.by.cross.c, h = y(x, z); sculpture(ctx, ({ limb, put }) => { for (const [a, b, t] of [[-3.7, 1.6, 1.2], [3.7, 1.6, -1.2]]) { const u = Math.cos(t) * 1.05, v = -Math.sin(t) * 1.05, X = x + a, Z = z + b; limb(['#5e3a34', '#c98a56'], [X - u, h + .34, Z - v], [X + u, h + .34, Z + v], .33, .3); for (const s of [-1, 1]) put('ball', '#f0c48a', X + s * u * 1.0, h + .34, Z + s * v * 1.0, .27, .27, .27); put('ball', '#74c583', X, h + .62, Z, .5, .08, .22, 0, t); } }, .035); }
    // under the altar: four stone beds, each with a shell on its lid
    { const c = L.by.crypt.c, h = L.by.crypt.y; sculpture(ctx, ({ put, limb }) => { for (const [a, b] of [[-5.6, -2], [5.6, -2], [-5.6, 2.6], [5.6, 2.6]]) { const x = c[0] + a, z = c[1] + b, S = ['#4f4a86', '#9d93c4']; put('box', S, x, h + .32, z, 1.42, .64, 2.32); put('box', ['#8a7fae', '#efe2ea'], x, h + .74, z, 1.62, .2, 2.52); put('box', '#f0bd58', x, h + .62, z, 1.56, .05, 2.46); put('box', ['#c5b7d6', '#fff4e6'], x, h + .9, z, 1.1, .14, 1.98); put('ball', '#d98a6a', x, h + .98, z + .1, .42, .1, .46); for (let i = -2; i <= 2; i++) limb(['#ffd9b0', '#fff4dc'], [x + i * .06, h + 1.03, z + .42], [x + i * .17, h + 1.05, z - .26 + Math.abs(i) * .07], .05, .085); for (const s of [-1, 1]) for (const t of [-1, 1]) put('ball', '#f0bd58', x + s * .68, h + .88, z + t * 1.12, .12); } }, .035); }
  },
};
