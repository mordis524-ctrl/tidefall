// RUNS (Dec 20): run floors for the open zones. Each is one piece that dresses every room and corridor of a run
// (js/runs/runLayout.js gives the polygons; js/world.js makes the ground flat inside them).
//   keepRunFloor  The Drowned Keep: a drowned causeway. Worn flagstone platforms standing in the shallow sea with
//                 slate lips, moss, barnacles and white foam where the water laps them, broken column stumps and rocks
//                 in the shallows, teal sea glow.
//   iceRunFloor   Ice Caverns: the run is carved into the ice shelf as canyons (js/world.js runWall); this adds a frosted
//                 rim along the canyon floor, ice crystals and icicles on the walls, snow and faint glowing veins.
import * as T from 'three';
import { CAUSEWAY as bankPaint } from '../data/zoneLooks.js';   // GRAPHICS
import { tideRock } from './keepRocks.js';
import { shoreDetails } from './shoreDetails.js';   // GRAPHICS
import { part } from './pieces.js';
import { bankPieces } from './runKit.js';
import { keepPaving, tideMarks } from './keepPaving.js';
import { PAVING } from '../data/keepLooks.js';
import { toonOf, toonRamp } from '../core.js';
import { inPoly } from '../runs/runLayout.js';

function rand(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const inAny = (polys, x, z) => polys.some(P => inPoly(x, z, P));

export const RUN_FLOORS = {
  keepRunFloor(ctx, { polys = [], rooms = [] }) {
    if (!polys.length) return;
    const bank = bankPieces(polys), r = rand(9191), wy = ctx.waterY ?? -.35;
    // ---- the platforms: flagstone tops (world-scaled texture), slate sides down into the water ----
    const { tex } = keepPaving();
    const top = tex.clone(); top.needsUpdate = true; top.repeat.setScalar(1 / PAVING.repeat);
    const topMat = new T.MeshToonMaterial({ map: top, color: PAVING.tint, gradientMap: toonRamp });
    const sideMat = toonOf(new T.MeshStandardMaterial({ color: bankPaint.side }));
    const geo = new T.ExtrudeGeometry(polys.map(P => new T.Shape(P.map(([x, z]) => new T.Vector2(x, -z)))), { depth: 1.6, bevelEnabled: false });
    geo.rotateX(-Math.PI / 2); geo.translate(0, -1.6 + .02, 0);
    const floor = new T.Mesh(geo, [topMat, sideMat]); floor.receiveShadow = true; floor.userData.part = 'floor'; ctx.scene.add(floor);
    // ---- the lip: slate kerb stones, moss and barnacles, foam on the water outside ----
    bank.forEach((b, i) => {
      // GRAPHICS: include both ends of the segment so the foam follows tight bends.
      if(ctx.look) ctx.edges.push([b.x0,b.z0],[b.mx,b.mz],[b.x1,b.z1]);
      const yaw = Math.atan2(b.z0 - b.z1, b.x1 - b.x0);
      part(ctx, 'stone', 'block', i % 3 ? bankPaint.kerb : bankPaint.kerbDark, b.mx - b.nx * .18, .06, b.mz - b.nz * .18, b.len + .08, .16, .42, 'stone', yaw);
      if (r() < .35) part(ctx, 'moss', 'lump', r() < .5 ? bankPaint.moss : bankPaint.mossDeep, b.mx - b.nx * .3, .12, b.mz - b.nz * .3, .3 + r() * .3, .1, .22, 'stone', r() * 6);
      if (r() < .25) part(ctx, 'shells', 'lump', bankPaint.shell, b.mx + b.nx * .05, -.1, b.mz + b.nz * .05, .12, .08, .1, 'stone', r() * 6);
      if(!ctx.look) part(ctx, 'foam', 'halo', bankPaint.foam, b.mx + b.nx * .45, wy + .04, b.mz + b.nz * .45, b.len * 1.6, .9, 1, 'halo', yaw, 0, -Math.PI / 2);
    });
    tideMarks(ctx, rooms);
    if(ctx.look) shoreDetails(ctx,bank,rooms);   // GRAPHICS
    // ---- the shallows: column stumps and rocks (low toward the camera, never on the floor), teal glow in the water ----
    const near = (x, z, m) => inAny(polys, x, z) || bank.some(b => Math.hypot(b.mx - x, b.mz - z) < m);
    for (let i = 0; i < bank.length; i += 3) {
      const b = bank[i]; if (r() < .45) continue;
      const out = 1.6 + r() * 3, x = b.mx + b.nx * out + (r() - .5), z = b.mz + b.nz * out + (r() - .5);
      if (near(x, z, 1.3)) continue;
      const front = b.nz > .3, tall = !front && r() < .4;
      if (tall) {
        const h = 1.4 + r() * 2.6;
        part(ctx, 'stone', 'pillar', bankPaint.pillar, x, wy + h / 2 - .3, z, .48, h, .48, 'edged', r() * 6);
        part(ctx, 'stone', 'block', bankPaint.cap, x, wy + h - .2, z, .75, .26, .75, 'edged', r() * 6);
        part(ctx, 'moss', 'lump', bankPaint.moss, x, wy + h - .05, z, .45, .14, .4, 'stone', r() * 6);
      } else {
        r(); // original light/dark roll, before size and yaw
        tideRock(ctx, x, wy + .05, z, .4 + r() * .5, .25 + r() * (front ? .12 : .35), .45 + r() * .4, r() * 6);
      }
      if (r() < .5) part(ctx, 'glow', 'halo', bankPaint.pool, x, wy + .05, z, 3.4, 3.4, 1, 'halo', 0, 0, -Math.PI / 2);
    }
    // ---- a few loose slate flags and shells on each platform (small, so they read as detail, not blobs) ----
    rooms.forEach(R => {
      for (let k = 0; k < 6; k++) {
        const a = r() * 6.28, d = Math.sqrt(r()) * Math.min(R.rx, R.rz) * .8, x = R.c[0] + Math.cos(a) * d, z = R.c[1] + Math.sin(a) * d;
        if (k < 3) part(ctx, 'stone', 'block', bankPaint.slate, x, .05, z, .6 + r() * .5, .08, .4 + r() * .4, 'stone', r() * 6);
        else part(ctx, 'shells', 'lump', bankPaint.pearl, x, .04, z, .1, .06, .09, 'stone', r() * 6);
      }
    });
  },

  // painted: snow, cracks and curls are painted on the ground (iceGround, js/kit/icePaint.js), so the flat rim blocks, light sticks and specks stay out
  iceRunFloor(ctx, { polys = [], rooms = [], look = {}, painted = false }) {
    if (!polys.length) return;
    const bank = bankPieces(polys), r = rand(7373);
    const blue = '#289df1', violet = '#ad89ff', mint = '#79faff';
    // ---- frosted rim where the canyon floor meets its walls ----
    bank.forEach((b, i) => {
      // GRAPHICS: include both ends of the segment so the foam follows tight bends.
      if(ctx.look) ctx.edges.push([b.x0,b.z0],[b.mx,b.mz],[b.x1,b.z1]);
      if (painted) return;
      const yaw = Math.atan2(b.z0 - b.z1, b.x1 - b.x0);
      part(ctx, 'frost', 'block', i % 2 ? '#8fb8f0' : '#a9c8f6', b.mx - b.nx * .2, .03, b.mz - b.nz * .2, b.len + .06, .05, .5, 'stone', yaw);
      if (i % 3 === 0) part(ctx, 'frost', 'block', '#9ef0ff', b.mx - b.nx * .05, .06, b.mz - b.nz * .05, b.len * .8, .02, .06, 'light', yaw);
    });
    // ---- LEVEL WALLS (Dec 21): a broken ice ledge along every floor edge, so the edge reads as a wall you can't climb ----
    // (the walk rule itself is in js/world.js FENCE). Colors come only from `look` (run.floorLook in js/data/runs.js),
    // and every part is named (ledgeBase, ledge, ledgeTop, ledgeSnow, ledgeGlow) so the builder's `colors` can repaint it.
    // Edges facing the camera stay low so they never hide the hero. Edges that open into the boss arena get none.
    if (look.ledge) {
      const s = (ctx.size || 18) * (ctx.scale || 1) + .3, r2 = rand(4242);
      const inArena = (x, z) => Math.abs(x) < s && Math.abs(z) < s;
      bank.forEach((b, i) => {
        const ox = b.mx + b.nx * .85, oz = b.mz + b.nz * .85;   // inner face just clear of the hero standing at the edge
        if (inArena(ox, oz)) return;
        const yaw = Math.atan2(b.z0 - b.z1, b.x1 - b.x0), front = b.nz > .35;
        const h = front ? .2 + r2() * .15 : .7 + r2() * .6, y = Math.max(0, ctx.heightAt(ox, oz)) - .08, lean = (r2() - .5) * .12;
        part(ctx, 'ledgeBase', 'block', look.ledgeBase || look.ledge, ox, y + .12, oz, b.len + .3, .26, 1.05, 'stone', yaw);
        part(ctx, 'ledge', 'block', i % 2 ? look.ledge : (look.ledgeAlt || look.ledge), ox + b.nx * .05, y + .2 + h / 2, oz + b.nz * .05, b.len + .18, h, .85, 'edged', yaw + (r2() - .5) * .1, lean);
        part(ctx, 'ledgeTop', 'block', look.ledgeTop || look.ledge, ox + b.nx * .05, y + .2 + h + .04, oz + b.nz * .05, b.len + .05, .1, .72, 'stone', yaw, lean);
        if (r2() < .55) part(ctx, 'ledgeSnow', 'lump', look.ledgeSnow || look.ledgeTop || look.ledge, ox + b.nx * .1, y + .26 + h, oz + b.nz * .1, (b.len + .1) * .5, .14, .34, 'stone', r2() * 3);
        if (!front && i % 4 === 0 && look.ledgeGlow) part(ctx, 'ledgeGlow', 'block', look.ledgeGlow, ox - b.nx * .42, y + .2 + h * .45, oz - b.nz * .42, .05, h * .7, .05, 'light', yaw);
      });
    }
    // ---- crystals and icicles on the canyon walls (out of the path), taller on the far side ----
    const near = (x, z, m) => inAny(polys, x, z) || bank.some(b => Math.hypot(b.mx - x, b.mz - z) < m);
    for (let i = 0; i < bank.length; i += 2) {
      const b = bank[i]; if (r() < .5) continue;
      const out = 1.2 + r() * 2.2, x = b.mx + b.nx * out, z = b.mz + b.nz * out;
      if (near(x, z, 1)) continue;
      const y = ctx.heightAt(x, z), front = b.nz > .3, h = front ? .5 + r() * .6 : 1.2 + r() * 2.4;
      const n = front ? 1 : 2 + Math.floor(r() * 2);
      for (let k = 0; k < n; k++)
        part(ctx, 'crystals', 'shard', [blue, violet, mint][(i + k) % 3], x + (k - 1) * .45, y - .2, z + (r() - .5) * .5, .32 + r() * .25, h * (k ? .65 : 1), .36, 'shine', r() * 6, (k - 1) * .3);
      if (!front && r() < .4) part(ctx, 'glow', 'halo', '#2a7fe0', x, y + .3, z, 2.6, 2.6, 1, 'halo', 0, 0, -Math.PI / 2);
    }
    // ---- snow specks and a few faint glowing veins on each floor ----
    if (painted) return;
    rooms.forEach(R => {
      for (let k = 0; k < 40; k++) {
        const a = r() * 6.28, d = Math.sqrt(r()) * Math.min(R.rx, R.rz) * .9, x = R.c[0] + Math.cos(a) * d, z = R.c[1] + Math.sin(a) * d;
        part(ctx, 'snow', 'lump', k % 3 ? '#c9d8f6' : '#8fc9f2', x, .005, z, .05 + r() * .12, .02, .08, 'stone', r() * 6);
      }
      for (let k = 0; k < 3; k++) {
        const a = r() * 6.28, d = r() * Math.min(R.rx, R.rz) * .6, x = R.c[0] + Math.cos(a) * d, z = R.c[1] + Math.sin(a) * d;
        part(ctx, 'runes', 'block', k % 2 ? '#aaffff' : '#c9aaff', x, .012, z, 1.2 + r(), .01, .07, 'light', r() * 6);
      }
    });
  },
};
