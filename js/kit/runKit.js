// RUNS: the floor of a dungeon run (every room and corridor of js/runs/runLayout.js), in the Ember look:
// one basalt hex floor mesh with glowing seams (heat runs along the outer banks only, not across the openings),
// a dark basalt lip with a hot orange line along the outer edge, basalt columns standing in the lava around it
// (low on the camera side, so they never hide the hero), slag lumps, embers and smoke per room, and a second
// lava sheet joined seamlessly to the caldera's so the lava reaches past the far rooms.
import * as T from 'three';
import { part, shapes } from './pieces.js';
import { basaltFloor } from './emberLook.js';
import { emberDrift } from './emberKit.js';
import { inPoly } from '../runs/runLayout.js';

shapes.hexPrism ??= new T.CylinderGeometry(1, 1, 1, 6);
function rand(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const basaltA = '#3a2537', basaltB = '#4c2f43', hot = '#ff6a1c', gold = '#ffcf5a';

// Outer bank pieces (about 1 m each) of a set of overlapping floor polygons: the parts of each edge that are not
// inside another polygon. Each piece carries its outward normal.
export function bankPieces(polys, others = []) {
  const all = [...polys, ...others], outP = [];
  polys.forEach((P, pi) => {
    let area = 0; for (let i = 0; i < P.length; i++) { const [ax, az] = P[i], [bx, bz] = P[(i + 1) % P.length]; area += ax * bz - bx * az; }
    const sgn = area > 0 ? 1 : -1;
    for (let i = 0; i < P.length; i++) {
      const [ax, az] = P[i], [bx, bz] = P[(i + 1) % P.length], len = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(len));
      const nx = (bz - az) / len * sgn, nz = -(bx - ax) / len * sgn;
      for (let j = 0; j < n; j++) {
        const x0 = ax + (bx - ax) * j / n, z0 = az + (bz - az) * j / n, x1 = ax + (bx - ax) * (j + 1) / n, z1 = az + (bz - az) * (j + 1) / n, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
        // inside another floor = an opening (test a point just outside this edge)
        if (all.some((Q, qi) => qi !== pi && inPoly(mx + nx * .3, mz + nz * .3, Q))) continue;
        outP.push({ x0, z0, x1, z1, mx, mz, nx, nz, len: len / n, poly: pi });
      }
    }
  });
  return outP;
}

export const RUN_KIT = {
  runFloor(ctx, { polys = [], rooms = [] }) {
    if (!polys.length) return;
    const others = ctx.walk ? [ctx.walk] : [], bank = bankPieces(polys, others), r = rand(4242);
    // ---- the floor: every polygon in one mesh, a hair under the caldera so the caldera wins where they overlap ----
    const shapesList = polys.map(P => new T.Shape(P.map(([x, z]) => new T.Vector2(x, -z))));
    const geo = new T.ExtrudeGeometry(shapesList, { depth: 1, bevelEnabled: false });
    geo.rotateX(-Math.PI / 2); geo.translate(0, -1.004, 0);
    const look = basaltFloor(polys.flat(), bank.map(b => [b.x0, b.z0, b.x1, b.z1]));
    const floor = new T.Mesh(geo, look.mat); floor.userData.part = 'basalt'; floor.receiveShadow = true; ctx.scene.add(floor);
    // ---- lava past the caldera's sheet: a copy of its layers, one sheet further south (same textures, so the seam lines up) ----
    for (const m of ctx.lavaMeshes || []) { const c = m.clone(); c.position.z += 200; ctx.scene.add(c); }
    // ---- bank: dark basalt lip, hot orange line, glow on the lava ----
    bank.forEach((b, i) => {
      const yaw = Math.atan2(b.z0 - b.z1, b.x1 - b.x0);
      part(ctx, 'seams', 'block', '#ff7428', b.mx, .005, b.mz, b.len + .05, .028, .16, 'light', yaw);
      part(ctx, 'stone', 'pillar', i % 2 ? '#3a2537' : '#4c2f43', b.mx + b.nx * .1, -.3, b.mz + b.nz * .1, .55, .5, .52, 'stone', r() * 6);
      if (i % 2) part(ctx, 'seams', 'halo', '#b8340a', b.mx + b.nx * .6, -.2, b.mz + b.nz * .6, 2.4, 2.4, 1, 'halo', 0, 0, -Math.PI / 2);
    });
    // ---- basalt columns in the lava: taller on the far side and the flanks, low toward the camera ----
    const near = (x, z, m) => [...polys, ...others].some(P => inPoly(x, z, P)) || bank.some(b => Math.hypot(b.mx - x, b.mz - z) < m);
    for (let i = 0; i < bank.length; i += 2) {
      const b = bank[i]; if (r() < .25) continue;
      const front = b.nz > .1 || b.poly >= rooms.length, cluster = front ? (r() < .5 ? 1 : 0) : 1 + Math.floor(r() * 2.4);
      for (let j = 0; j < cluster; j++) {
        const out = 1.4 + r() * 2.2 + j * .9, x = b.mx + b.nx * out + (r() - .5) * 1.2, z = b.mz + b.nz * out + (r() - .5) * 1.2;
        const ht = front ? .2 + r() * .45 : (.8 + r() * (b.nz < -.35 ? 3 : 2.4)) * (j ? .6 : 1), rad = .55 + r() * .55, rot = r(), tall = !front && r() < .45;
        if (near(x, z, 1.1)) continue;
        part(ctx, 'stone', 'hexPrism', rot < .5 ? basaltA : basaltB, x, -.34 + ht / 2, z, rad, ht + .3, rad, 'edged', rot * 6);
        part(ctx, 'stone', 'hexPrism', '#553447', x, -.34 + ht + .16, z, rad * .9, .08, rad * .9, 'stone', rot * 6);
        if (tall) part(ctx, 'glow', 'block', hot, x, -.34 + ht * .35, z, .07, ht * .5, rad * 1.75, 'light', Math.atan2(b.nx, b.nz) + Math.PI / 2);
        part(ctx, 'glow', 'halo', '#e2400c', x, -.28, z, rad * 4.4, rad * 4.4, 1, 'halo', 0, 0, -Math.PI / 2);
      }
    }
    // ---- slag lumps along the inside of the bank ----
    for (let i = 0; i < bank.length; i += 3) {
      const b = bank[i], inset = .5 + r() * r() * 2.2, x = b.mx - b.nx * inset + (r() - .5) * .6, z = b.mz - b.nz * inset + (r() - .5) * .6, s = .2 + r() * r() * .35, hotLump = r() < .22;
      if (r() < .4) continue;
      part(ctx, 'rocks', 'lump', hotLump ? '#4a2428' : (r() < .5 ? '#6a4656' : '#5a3a4a'), x, s * .3, z, s * 1.2, s * .75, s, 'edged', r() * 6);
      if (hotLump) part(ctx, 'glow', 'lump', r() < .5 ? hot : gold, x, s * .55, z, s * .45, s * .3, s * .4, 'light', r() * 6);
    }
    // ---- embers and smoke over each room (the smoke rises off that room's own bank) ----
    const walk = ctx.walk;
    rooms.forEach((R, i) => {
      ctx.walk = polys[i];
      emberDrift(ctx, { count: 70, smoke: 6, cx: R.c[0], cz: R.c[1], radius: Math.max(R.rx, R.rz) + 2 });
    });
    ctx.walk = walk;
    ctx.handles['runFloor' + floor.id] = t => look.tick(t);
  },
};
