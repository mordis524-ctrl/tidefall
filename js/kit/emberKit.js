// EMBERLOOK: atmosphere and frame pieces for fire zones (Ember Depths). Listed in js/kitInfo.js (group Fire).
// emberDrift: rising embers + slow smoke · lavaFall: animated molten fall out of a basalt cliff
// basaltRim: hex basalt columns rising out of the lava along the zone's edge · brassPipes: forge pipe run with valves
// crucible: a brass gantry with a hanging crucible pouring molten metal into a mold
import * as T from 'three';
import { mulberry32 } from '../core.js';
import { part, shapes } from './pieces.js';
import { moving } from './accents.js';
import { inPoly, polyEdgeDist } from '../runs/runLayout.js';   // RUNS
// RUNS: true when (x, z) is on or within m metres of a dungeon run's extra floors (keeps the caldera's frame out of the openings)
const onRun = (ctx, x, z, m) => (ctx.walkMore || []).some(P => inPoly(x, z, P) || polyEdgeDist(x, z, P) < m);

shapes.hexPrism ??= new T.CylinderGeometry(1, 1, 1, 6);
const frac = v => v - Math.floor(v);
const hash = (a, b) => frac(Math.sin(a * 12.9898 + b * 78.233) * 43758.5453);
function dotTex(stops) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); for (const [o, col] of stops) gr.addColorStop(o, col);
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c);
}
let emberTex, smokeTex;
const brass = '#e89a46', brassDark = '#a5613a', iron = '#3a2840', basaltA = '#3a2537', basaltB = '#4c2f43', hot = '#ff6a1c', gold = '#ffcf5a';

// Polygon edge helpers (walk polygons are [x,z] lists).
function edgeInfo(P) {
  const segs = []; let total = 0;
  for (let i = 0; i < P.length; i++) { const [ax, az] = P[i], [bx, bz] = P[(i + 1) % P.length], len = Math.hypot(bx - ax, bz - az); segs.push({ ax, az, bx, bz, len, at: total }); total += len; }
  // outward normal: the polygon may wind either way, so test a point
  let area = 0; for (const s of segs) area += s.ax * s.bz - s.bx * s.az;
  const sgn = area > 0 ? 1 : -1;
  return { segs, total, at(d) { d = ((d % total) + total) % total; const s = segs.find(q => d >= q.at && d < q.at + q.len) || segs[segs.length - 1]; const f = (d - s.at) / s.len;
    const nx = (s.bz - s.az) / s.len * sgn, nz = -(s.bx - s.ax) / s.len * sgn; return [s.ax + (s.bx - s.ax) * f, s.az + (s.bz - s.az) * f, nx, nz]; } };
}

function convexHull(P) {
  const p = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const q of p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));   // counter-clockwise in (x, z)
}
// true when (x, z) lies more than `m` metres outside the convex outline
function outsideHull(H, x, z, m) {
  for (let i = 0; i < H.length; i++) { const [ax, az] = H[i], [bx, bz] = H[(i + 1) % H.length], l = Math.hypot(bx - ax, bz - az);
    if (((bx - ax) * (z - az) - (bz - az) * (x - ax)) / l < -m) return true; }
  return false;
}

export function emberDrift(ctx, { count = 260, smoke = 22, cx = 0, cz = -1, radius = 26 }) {
  emberTex ??= dotTex([[0, 'rgba(255,255,255,1)'], [.22, 'rgba(255,255,255,.9)'], [.5, 'rgba(255,255,255,.25)'], [1, 'rgba(255,255,255,0)']]);
  smokeTex ??= dotTex([[0, 'rgba(255,255,255,.9)'], [.55, 'rgba(255,255,255,.45)'], [1, 'rgba(255,255,255,0)']]);
  const k = ctx.scale || 1, R = radius * k;
  // ---- embers: tiny hot sparks that rise, sway and wink out; each one respawns somewhere new every cycle ----
  const ep = new Float32Array(count * 3), ec = new Float32Array(count * 3), sp = [];
  for (let i = 0; i < count; i++) sp.push({ s: hash(i, 1), v: .5 + hash(i, 2) * .9, h: 4 + hash(i, 3) * 5, hue: hash(i, 4) });
  const eg = new T.BufferGeometry(); eg.setAttribute('position', new T.BufferAttribute(ep, 3)); eg.setAttribute('color', new T.BufferAttribute(ec, 3));
  const embers = new T.Points(eg, new T.PointsMaterial({ map: emberTex, size: .2, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }));
  embers.frustumCulled = false; embers.userData.part = 'embers'; ctx.scene.add(embers);
  // ---- smoke: a few big soft plum puffs rising off the lava around the rim ----
  const P = (ctx.walk || [[-18, -18], [18, -18], [18, 18], [-18, 18]]).map(([x, z]) => [x * k, z * k]), edge = edgeInfo(P);
  const mp = new Float32Array(smoke * 3), mc = new Float32Array(smoke * 4);
  const mg = new T.BufferGeometry(); mg.setAttribute('position', new T.BufferAttribute(mp, 3)); mg.setAttribute('color', new T.BufferAttribute(mc, 4));
  const puffs = new T.Points(mg, new T.PointsMaterial({ map: smokeTex, size: 7, vertexColors: true, transparent: true, depthWrite: false }));
  puffs.frustumCulled = false; puffs.renderOrder = 3; puffs.userData.part = 'smoke'; ctx.scene.add(puffs);
  const tick = t => {
    for (let i = 0; i < count; i++) {
      const q = sp[i], life = q.s + t * q.v / q.h, n = Math.floor(life), f = life - n;
      const a = hash(i, n + 7) * 6.283, d = Math.sqrt(hash(i, n + 13)) * R;
      const x = cx + Math.cos(a) * d + f * 1.2 + .35 * Math.sin(t * 2.1 + i), z = cz + Math.sin(a) * d - f * .8 + .3 * Math.cos(t * 1.7 + i * 1.3);
      ep[i * 3] = x; ep[i * 3 + 1] = .1 + f * q.h; ep[i * 3 + 2] = z;
      const b = Math.sqrt(Math.sin(Math.PI * f)) * (.75 + .25 * Math.sin(t * 13 + i * 3)) * (1 - f * .5);
      ec[i * 3] = 2.2 * b; ec[i * 3 + 1] = (.55 + .6 * q.hue) * b; ec[i * 3 + 2] = .12 * b;
    }
    eg.attributes.position.needsUpdate = eg.attributes.color.needsUpdate = true;
    for (let i = 0; i < smoke; i++) {
      const v = .07 + hash(i, 21) * .05, life = hash(i, 22) + t * v, n = Math.floor(life), f = life - n;
      const [ex, ez, nx, nz] = edge.at(hash(i, n + 31) * edge.total), out = 2 + hash(i, n + 37) * 6;
      mp[i * 3] = ex + nx * out + f * 2; mp[i * 3 + 1] = -.3 + f * 8; mp[i * 3 + 2] = ez + nz * out - f * 1.2;
      mc[i * 4] = .36; mc[i * 4 + 1] = .2; mc[i * 4 + 2] = .3; mc[i * 4 + 3] = .26 * Math.sin(Math.PI * f) ** 1.5;
    }
    mg.attributes.position.needsUpdate = mg.attributes.color.needsUpdate = true;
  };
  tick(0); ctx.handles['emberDrift' + embers.id] = tick;
}

export const EMBER_KIT = {
  emberDrift,

  // A molten fall pouring out of a notch in a basalt cliff into the lava below. The cliff blocks walking.
  lavaFall(ctx, { x, z, width = 4, height = 9 }) {
    const base = -.34, w = Math.max(1.5, width), h = Math.max(3, height), r = mulberry32(Math.floor(x * 31 + z * 17 + 5));
    // cliff: a stepped mass of hex columns behind and beside the fall
    for (let i = -4; i <= 4; i++) {
      const u = x + i * w * .3, side = Math.abs(i) / 4, ch = h * (1.15 - .2 * side) + r() * 1.5 + (Math.abs(i) <= 1 ? 1.2 : 0);
      const rad = .9 + r() * .5, back = z - 1.1 - r() * .6;
      part(ctx, 'stone', 'hexPrism', i % 2 ? basaltA : basaltB, u, base + ch / 2, back, rad, ch, rad, 'edged', r());
      part(ctx, 'stone', 'hexPrism', '#5d3a4e', u, base + ch + .06, back, rad * .92, .12, rad * .92, 'stone', r());
      if (Math.abs(i) > 1) part(ctx, 'stone', 'hexPrism', basaltA, u + (r() - .5) * .6, base + ch * .3, z + .2 + r() * .5, rad * .7, ch * .6, rad * .7, 'edged', r());
    }
    // glowing lip where the molten metal spills over
    part(ctx, 'lava', 'block', gold, x, base + h + .12, z - .55, w * .8, .18, 1.1, 'light');
    // the fall: a sheet that scrolls downward (own texture so each fall can run at its own speed)
    const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d');
    const across = g.createLinearGradient(0, 0, 128, 0);   // hot yellow core, deeper orange-red at the sides (tiles sideways too)
    across.addColorStop(0, '#e0400e'); across.addColorStop(.3, '#ff8a1e'); across.addColorStop(.5, '#ffc040'); across.addColorStop(.7, '#ff8a1e'); across.addColorStop(1, '#e0400e');
    g.fillStyle = across; g.fillRect(0, 0, 128, 256);
    g.filter = 'blur(2.5px)';
    for (let i = 0; i < 46; i++) { const sx = r() * 128, sy = r() * 256, l = 50 + r() * 120, sw = 3 + r() * 7, col = ['rgba(255,236,150,.8)', 'rgba(200,44,12,.55)', 'rgba(255,170,50,.7)'][i % 3];
      g.fillStyle = col; for (const v of [-256, 0, 256]) for (const u of [-128, 0, 128]) { g.beginPath(); g.ellipse(sx + u, sy + v, sw / 2, l / 2, 0, 0, 6.29); g.fill(); } }
    g.filter = 'none';
    const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.wrapS = map.wrapT = T.RepeatWrapping; map.repeat.set(1, h / 7);
    const sheet = new T.Mesh(new T.CylinderGeometry(w * .45, w * .55, h, 16, 1, true, -.9, 1.8),
      new T.MeshBasicMaterial({ map, color: new T.Color(1.4, 1.1, 1), side: T.DoubleSide }));
    sheet.position.set(x, base + h / 2, z - .7); sheet.userData.part = 'lava'; ctx.scene.add(sheet);
    // splash: glow pool + rising foam rings
    part(ctx, 'lava', 'halo', '#ff7a1a', x, base + .05, z + .2, w * 2.6, w * 2.2, 1, 'halo', 0, 0, -Math.PI / 2);
    part(ctx, 'lava', 'halo', '#ff4a0a', x, base + h * .5, z + .2, w * 2, h * 1.1, 1, 'halo');
    moving(ctx, 'lump', 'light', Array.from({ length: 9 }, (_, i) => [gold, hot, '#ffe08a'][i % 3]), (o, i, t) => {
      const f = (i / 9 + t * .7) % 1, a = i * 2.39;
      o.position.set(x + Math.cos(a) * (.4 + f * w * .45), base + .1 + Math.sin(Math.PI * f) * .9, z + .3 + Math.sin(a) * .5 * (.4 + f));
      o.scale.setScalar(.22 * (1 - f) + .03); o.rotation.set(t + i, i, 0);
    }, 'lava', 'lavaSplash');
    ctx.handles['lavaFall' + sheet.id] = t => { map.offset.y = t * .55 * (6 / h); };
    ctx.boxes.push({ x0: x - w * 1.4, x1: x + w * 1.4, z0: z - 2, z1: z + .6 });
  },

  // Hex basalt columns standing in the lava just outside the walkable edge: tall at the back, low toward the camera
  // (z > frontZ, or any edge that faces the camera) so they never hide the fight. Lava light glows on their faces. No colliders needed (lava is not walkable).
  basaltRim(ctx, { seed = 61, spacing = 2.2, frontZ = 6, tall = 5.5 }) {
    const k = ctx.scale || 1, P = (ctx.walk || [[-18, -18], [18, -18], [18, 18], [-18, 18]]).map(([x, z]) => [x * k, z * k]);
    const edge = edgeInfo(P), r = mulberry32(seed), hull = convexHull(P);
    for (let d = 0; d < edge.total; d += spacing * (.7 + r() * .6)) {
      const [ex, ez, nx, nz] = edge.at(d);
      const front = ez > frontZ * k || nz > .3, cluster = front ? (r() < .45 ? 1 : 0) : 1 + Math.floor(r() * 3);
      for (let j = 0; j < cluster; j++) {
        const out = 1.3 + r() * 2.2 + j * .9, x = ex + nx * out + (r() - .5) * 1.2, z = ez + nz * out + (r() - .5) * 1.2;
        const low = front || !outsideHull(hull, x, z, 1.2);   // inside the floor's outline (lava inlets) = low, so the hero is never hidden
        const ht = low ? .2 + r() * .45 : (.8 + r() * tall) * (j ? .6 : 1), rad = .55 + r() * .55;
        if (onRun(ctx, x, z, 1.2)) continue;   // RUNS
        part(ctx, 'stone', 'hexPrism', r() < .5 ? basaltA : basaltB, x, -.34 + ht / 2, z, rad, ht + .3, rad, 'edged', r());
        part(ctx, 'stone', 'hexPrism', '#553447', x, -.34 + ht + .16, z, rad * .9, .08, rad * .9, 'stone', r());
        if (!low && r() < .45) part(ctx, 'glow', 'block', hot, x + nx * -.02, -.34 + ht * .35, z, .07, ht * .5, rad * 1.75, 'light', Math.atan2(nx, nz) + Math.PI / 2);
        part(ctx, 'glow', 'halo', '#e2400c', x, -.28, z, rad * 4.4, rad * 4.4, 1, 'halo', 0, 0, -Math.PI / 2);
      }
    }
  },

  // Loose basalt chunks and glowing slag lumps along the inside of the floor's edge (small, no colliders).
  slagScatter(ctx, { seed = 93, count = 46 }) {
    const k = ctx.scale || 1, P = (ctx.walk || [[-18, -18], [18, -18], [18, 18], [-18, 18]]).map(([x, z]) => [x * k, z * k]);
    const edge = edgeInfo(P), r = mulberry32(seed), ps = ctx.playerStart || [0, 0];
    for (let i = 0; i < count; i++) {
      const [ex, ez, nx, nz] = edge.at(r() * edge.total), inset = .5 + r() * r() * 2.6, x = ex - nx * inset + (r() - .5) * .6, z = ez - nz * inset + (r() - .5) * .6;
      const s = .2 + r() * r() * .35, y = ctx.heightAt(x, z);
      if (y < 0 || Math.hypot(x - ps[0] * k, z - ps[1] * k) < 3 || onRun(ctx, x, z, .8)) { r(); r(); continue; }   // RUNS: not in a run's corridor
      const hotLump = r() < .22;
      part(ctx, 'rocks', 'lump', hotLump ? '#4a2428' : (r() < .5 ? '#6a4656' : '#5a3a4a'), x, y + s * .3, z, s * 1.2, s * .75, s, 'edged', r() * 6);
      if (hotLump) part(ctx, 'glow', 'lump', r() < .5 ? hot : gold, x, y + s * .55, z, s * .45, s * .3, s * .4, 'light', r() * 6);
    }
  },

  // A run of brass forge pipes on low iron stands, with flanges, a valve wheel and a glowing gauge.
  brassPipes(ctx, { x, z, length = 6 }) {
    const L = Math.max(2, length), y = ctx.heightAt(x, z);
    const n = Math.max(2, Math.round(L / 2));
    for (const [dz, rad, hgt] of [[0, .22, .75], [.55, .15, .55]]) {
      part(ctx, 'pipes', 'pillar', dz ? brassDark : brass, x, y + hgt, z + dz, rad, L, rad, 'edged', 0, Math.PI / 2);
      for (let i = 0; i <= n; i++) part(ctx, 'trim', 'pillar', '#6a3a34', x - L / 2 + L * i / n, y + hgt, z + dz, rad * 1.35, .14, rad * 1.35, 'edged', 0, Math.PI / 2);
    }
    for (let i = 0; i <= n; i++) {
      const u = x - L / 2 + L * i / n;
      part(ctx, 'stands', 'block', iron, u, y + .3, z + .25, .16, .6, .95, 'edged');
    }
    // elbow going down into the floor at one end, valve wheel and gauge in the middle
    part(ctx, 'pipes', 'pillar', brass, x + L / 2 + .1, y + .38, z, .22, .75, .22, 'edged');
    part(ctx, 'trim', 'ring', '#c04a2a', x, y + 1.25, z, .3, .3, .3, 'edged', 0, 0, Math.PI / 2);
    part(ctx, 'pipes', 'pillar', brassDark, x, y + 1.05, z, .05, .4, .05);
    part(ctx, 'glow', 'disc', '#ffd27a', x - 1, y + 1.02, z + .05, .18, .05, .18, 'light', 0, 0, Math.PI / 2);
    part(ctx, 'trim', 'disc', brassDark, x - 1, y + 1.02, z, .22, .08, .22, 'edged', 0, 0, Math.PI / 2);
    part(ctx, 'pipes', 'pillar', brassDark, x - 1, y + .85, z, .06, .25, .06);
    moving(ctx, 'halo', 'halo', Array(4).fill('#6a6488'), (o, i, t) => {
      const f = (i / 4 + t * .35) % 1;
      o.position.set(x - L / 2 + .3 + f * .4, y + .9 + f * 1.8, z + .1 * Math.sin(t + i)); o.scale.setScalar(.25 + f * .9); o.rotation.set(-.5, 0, 0);
    }, 'steam', 'pipeSteam');
    ctx.boxes.push({ x0: x - L / 2 - .3, x1: x + L / 2 + .4, z0: z - .35, z1: z + .85 });
  },

  // Brass gantry with a hanging crucible tipped over a glowing mold; a thin molten stream pours and sparks fly.
  crucible(ctx, { x, z }) {
    const y = ctx.heightAt(x, z);
    for (const s of [-1, 1]) {
      part(ctx, 'frame', 'block', iron, x + s * 1.7, y + 2, z, .32, 4, .32, 'edged');
      part(ctx, 'trim', 'block', brass, x + s * 1.7, y + .2, z, .6, .25, .6, 'edged');
      part(ctx, 'trim', 'block', brass, x + s * 1.7, y + 3.7, z, .44, .16, .44);
    }
    part(ctx, 'frame', 'block', iron, x, y + 4.05, z, 3.9, .32, .38, 'edged');
    part(ctx, 'trim', 'block', brass, x, y + 4.25, z, 3.95, .1, .42);
    for (const s of [-1, 1]) for (let j = 0; j < 4; j++) part(ctx, 'chain', 'ring', j % 2 ? '#886574' : '#564261', x + s * .45, y + 3.85 - j * .22, z, .12, .18, .12, 'edged', j % 2 * 1.57);
    // the crucible, tipped toward +x
    part(ctx, 'crucible', 'pillar', '#4a3350', x, y + 2.55, z, .62, .9, .62, 'edged', 0, -.5);
    part(ctx, 'trim', 'pillar', brass, x + .02, y + 2.55, z, .67, .12, .67, 'edged', 0, -.5);
    part(ctx, 'glow', 'disc', gold, x + .23, y + 2.98, z, .5, .04, .5, 'light', 0, -.5);
    // the pour and the mold below
    part(ctx, 'glow', 'block', '#ffb43a', x + .62, y + 1.6, z, .11, 1.85, .11, 'light');
    part(ctx, 'mold', 'block', '#3d2a45', x + .62, y + .18, z, 1.3, .36, 1.3, 'edged');
    part(ctx, 'glow', 'block', hot, x + .62, y + .37, z, 1.05, .02, 1.05, 'light');
    part(ctx, 'glow', 'halo', '#ff7a1a', x + .62, y + .45, z, 3.4, 3.4, 1, 'halo', 0, 0, -Math.PI / 2);
    part(ctx, 'glow', 'halo', '#ff9a3a', x + .4, y + 2.6, z + .3, 3, 3, 1, 'halo');
    moving(ctx, 'point', 'light', Array.from({ length: 10 }, (_, i) => i % 2 ? gold : hot), (o, i, t) => {
      const f = (i * .37 + t * 1.3) % 1, a = i * 2.4;
      o.position.set(x + .62 + Math.cos(a) * f * .9, y + .45 + Math.sin(Math.PI * f) * .7, z + Math.sin(a) * f * .9);
      o.scale.setScalar(.06 * (1 - f) + .01);
    }, 'sparks', 'crucibleSparks');
    ctx.boxes.push({ x0: x - 1.95, x1: x + 1.95, z0: z - .4, z1: z + .4 }, { x0: x - .1, x1: x + 1.3, z0: z - .65, z1: z + .65 });
  }
};
