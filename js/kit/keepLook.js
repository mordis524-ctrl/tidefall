// KEEPLOOK: Drowned Keep look pieces (Dec 20 night look pass).
//  keepFloor        worn flagstone plaza: varied slate/sandstone flags, worn paths, moss, wet stone toward the sea, sand drifts
//  keepDusk         the keep's light: cool teal sky light and sea fill against warm sun and lanterns (less pink)
//  keepPuddle       a rain puddle that mirrors the dusk sky and the nearest lantern lights (moves with the camera)
//  keepLedge        a raised, broken stone ledge (two courses + a step) along the inside of a wall, with moss and shells
//  keepFallenColumn a column that toppled into the plaza: drums lying in a row, optional broken stump
//  keepSlabs        cracked paving slabs heaved up at one edge, scattered over the plaza (no collision, low)
//  keepGlow         a soft colored light pool on the ground (teal sea glow or warm lantern spill)
//  keepFireflies    teal and gold sparks drifting over the tide pools
//  keepKelp         a clump of swaying kelp and shells for wet corners near the water
// Everything is batched (js/kit/pieces.js) or one mesh per piece; no extra point lights.
import * as THREE from 'three';
import { mulberry32, glowTex, skyMat, hemi, sun } from '../core.js';
import { part } from './pieces.js';
import { moving } from './accents.js';
import { harborPieces } from '../zones/scenery.js';
import { keepPaving } from './keepPaving.js';

// ---------- small helpers ----------
function hash(x, z) { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x, z) {
  const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz;
  const u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
  const a = hash(ix, iz), b = hash(ix + 1, iz), c = hash(ix, iz + 1), d = hash(ix + 1, iz + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const fbm = (x, z) => .55 * vnoise(x, z) + .3 * vnoise(x * 2.1 + 5, z * 2.1 + 3) + .15 * vnoise(x * 4.3 + 9, z * 4.3 + 1);
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function segDist(x, z, a, b) {
  const dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz;
  let t = l ? ((x - a[0]) * dx + (z - a[1]) * dz) / l : 0; t = Math.max(0, Math.min(1, t));
  return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t);
}
const tidePools = harborPieces.filter(p => p.type === 'tidePool').map(p => [p.x, p.z]);
const harborLamps = harborPieces.filter(p => p.type === 'harborLantern').map(p => [p.x, p.z]);

// ---------- the flagstone texture (tiles) + its mask (r = grout, g = per-stone random, b = cracks) ----------
import { FLAG_COLORS } from '../data/zoneLooks.js';   // GRAPHICS
function pickColor(r) { let a = 0; for (const c of FLAG_COLORS) { a += c[3]; if (r < a) return c; } return FLAG_COLORS[0]; }
export function flagTextures(size = 1024, seed = 91) {   // RUNS: also the keep causeway floor (js/kit/runFloors.js)
  const rnd = mulberry32(seed);
  const mk = () => { const c = document.createElement('canvas'); c.width = c.height = size; return c; };
  const cc = mk(), mc = mk(), g = cc.getContext('2d'), m = mc.getContext('2d');
  g.fillStyle = '#2b2d40'; g.fillRect(0, 0, size, size);
  m.fillStyle = 'rgb(255,0,0)'; m.fillRect(0, 0, size, size);
  // rows of irregular flags that wrap around the edges, so the texture tiles
  const rows = []; let y = 0;
  while (y < size) { let h = 70 + rnd() * 70; if (size - y - h < 60) h = size - y; rows.push([y, h]); y += h; }
  for (const [ry, rh] of rows) {
    let x = rnd() * 60; const x0 = x;
    while (x < x0 + size - 40) {
      let w = 90 + rnd() * 110; if (x0 + size - (x + w) < 70) w = x0 + size - x;
      // sometimes split a flag into two square-ish halves stacked
      const parts = rnd() < .22 && rh > 100 ? [[ry, rh / 2], [ry + rh / 2, rh / 2]] : [[ry, rh]];
      for (const [py, ph] of parts) {
        const c = pickColor(rnd()), l = c[2] + (rnd() - .5) * 9, r2 = rnd();
        for (const ox of [0, -size]) drawFlag(g, m, x + ox, py, w, ph, c[0], c[1], l, r2, rnd);
      }
      x += w;
    }
  }
  const tex = new THREE.CanvasTexture(cc); tex.colorSpace = THREE.SRGBColorSpace;
  const msk = new THREE.CanvasTexture(mc); msk.colorSpace = THREE.NoColorSpace;
  for (const t of [tex, msk]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; }
  return { tex, msk };
}
function drawFlag(g, m, x, y, w, h, hue, sat, light, r2, rnd) {
  const gap = 3 + rnd() * 2, rad = 6 + rnd() * 8, X = x + gap, Y = y + gap, W = w - gap * 2, Hh = h - gap * 2;
  const path = ctx => { ctx.beginPath(); ctx.roundRect(X, Y, W, Hh, rad); };
  path(g); g.fillStyle = `hsl(${hue},${sat}%,${light}%)`; g.fill();
  // soft bevel: light from the top left, shade at the bottom right
  const gr = g.createLinearGradient(X, Y, X + W * .4, Y + Hh);
  gr.addColorStop(0, 'rgba(255,246,230,.16)'); gr.addColorStop(.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(20,10,40,.2)');
  g.fillStyle = gr; g.fill();
  g.save(); path(g); g.clip();
  // mottling and speckle inside the stone
  for (let i = 0; i < 7; i++) {
    const cx = X + rnd() * W, cy = Y + rnd() * Hh, r = 10 + rnd() * 30, dark = rnd() < .5;
    const sg = g.createRadialGradient(cx, cy, 0, cx, cy, r);
    sg.addColorStop(0, dark ? 'rgba(30,25,60,.12)' : 'rgba(255,250,235,.1)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = sg; g.fillRect(cx - r, cy - r, r * 2, r * 2);
  }
  for (let i = 0; i < W * Hh / 70; i++) { const v = rnd() < .5 ? 0 : 255; g.fillStyle = `rgba(${v},${v},${v},${rnd() * .09})`; g.fillRect(X + rnd() * W, Y + rnd() * Hh, 1 + rnd() * 2, 1 + rnd() * 2); }
  // rim highlight and rim shade
  g.lineWidth = 3; g.strokeStyle = 'rgba(255,245,225,.18)'; g.beginPath(); g.moveTo(X + rad, Y + 2); g.lineTo(X + W - rad, Y + 2); g.moveTo(X + 2, Y + rad); g.lineTo(X + 2, Y + Hh - rad); g.stroke();
  g.strokeStyle = 'rgba(15,10,35,.28)'; g.beginPath(); g.moveTo(X + rad, Y + Hh - 2); g.lineTo(X + W - rad, Y + Hh - 2); g.moveTo(X + W - 2, Y + rad); g.lineTo(X + W - 2, Y + Hh - rad); g.stroke();
  // chipped corner
  if (rnd() < .3) { const cx = rnd() < .5 ? X : X + W, cy = rnd() < .5 ? Y : Y + Hh, s = 10 + rnd() * 16;
    g.fillStyle = '#2b2d40'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + (cx === X ? s : -s), cy); g.lineTo(cx, cy + (cy === Y ? s : -s)); g.fill(); }
  g.restore();
  // mask: stone = not grout, green = this stone's random value
  path(m); m.fillStyle = `rgb(0,${Math.floor(r2 * 255)},0)`; m.fill();
  // cracks on some flags (texture + mask blue)
  if (rnd() < .2) {
    let cx = X + W * (.2 + rnd() * .6), cy = Y; const pts = [[cx, cy]];
    while (cy < Y + Hh) { cy += 10 + rnd() * 16; cx += (rnd() - .5) * 22; pts.push([cx, Math.min(cy, Y + Hh)]); }
    for (const [ctx, col, lw] of [[g, 'rgba(25,20,45,.75)', 2.2], [m, `rgb(0,${Math.floor(r2 * 255)},255)`, 2.6]]) {
      ctx.save(); path(ctx); ctx.clip(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); pts.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.stroke(); ctx.restore();
    }
  }
}

// ---------- the plaza-wide paint: r = moss, g = wet, b = worn path, a = sand ----------
const DEFAULT_PATHS = [
  { pts: [[0, -18.5], [0, -5]], w: 2.4 },
  { pts: [[-.5, 5], [-.4, 12], [-.5, 18.6]], w: 2.2 },
  { pts: [[-18.6, 4.2], [-12, 3.4], [-5.3, 1.6]], w: 2 },
  { pts: [[18.6, -6.2], [12.5, -6.6], [5.3, -2]], w: 2 },
];
function macroTexture({ half, paths, ring, moss, wet, sand, south }) {
  const N = 384, data = new Uint8Array(N * N * 4);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = -half + (i + .5) / N * 2 * half, z = -half + (j + .5) / N * 2 * half;
    const n1 = fbm(x * .35, z * .35), n2 = fbm(x * .9 + 20, z * .9 - 7);
    const edge = Math.max(Math.abs(x), Math.abs(z)) / half;
    // worn paths
    let wear = 0;
    for (const p of paths) { let d = 1e9; for (let k = 1; k < p.pts.length; k++) d = Math.min(d, segDist(x, z, p.pts[k - 1], p.pts[k])); wear = Math.max(wear, sstep(p.w * .5, p.w * .12, d - (n2 - .5) * .9)); }
    if (ring) { const d = Math.abs(Math.hypot(x, z) - ring.r); wear = Math.max(wear, .8 * sstep(ring.w * .5, ring.w * .1, d - (n2 - .5) * .5)); }
    wear *= .65 + .35 * n1;
    // moss: wall edges, damp spots, and loose patches
    let ms = sstep(.8, .97, edge + (n1 - .5) * .14) * .85;
    for (const [sx, sz, r, s] of moss) ms = Math.max(ms, s * sstep(r, r * .35, Math.hypot(x - sx, z - sz) + (n2 - .5) * 1.6));
    ms = Math.max(ms, sstep(.62, .78, n1) * .6);
    ms *= 1 - .85 * wear;
    // wet stone: the sea side, the pools
    let wt = south ? sstep(south[0], south[1], z + (n1 - .5) * 3.2) * .78 : 0;
    for (const [sx, sz, r, s] of wet) wt = Math.max(wt, s * sstep(r, r * .3, Math.hypot(x - sx, z - sz) + (n2 - .5) * 1.4));
    // sand blown in through the broken sea wall
    let sd = 0;
    for (const [sx, sz, rx, rz, s] of sand) { const d = Math.hypot((x - sx) / rx, (z - sz) / rz); sd = Math.max(sd, s * sstep(1, .35, d + (n2 - .5) * .7)); }
    const o = (j * N + i) * 4;
    data[o] = ms * 255; data[o + 1] = wt * 255; data[o + 2] = wear * 255; data[o + 3] = sd * 255;
  }
  const t = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
  t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}

// ---------- pieces ----------
export const KEEP_LOOK = {
  // The plaza floor. Use with coastTerrain's floor turned off ({ type: 'coastTerrain', floor: .01 }).
  keepFloor(ctx, { seaSlate = false, half = 18.6, tile = 6.2, paths = DEFAULT_PATHS, ring = { r: 5.2, w: 1.2 },
    moss = [...tidePools.map(([x, z]) => [x, z, 3.4, .75]), [-14.5, -5, 3, .7], [14.6, 0, 3, .6], [-14.6, 9.6, 3, .7], [14.7, 8.1, 3, .7], [-9.8, -12.3, 4, .65], [-8, -15.6, 3, .6], [11, -15.6, 3, .6]],
    wet = [...tidePools.map(([x, z]) => [x, z, 3, .62]), [-12, 15.5, 3, .6], [5, 15.6, 3, .6]],
    sand = [[-1, 18.4, 6.5, 3.4, .85], [-14, 17.6, 3.5, 1.6, .5], [12, 17.8, 4, 1.6, .55], [17.6, 12, 1.4, 3, .35]],
    south = [10.5, 18.6] }) {
    const { tex, msk } = seaSlate ? keepPaving() : flagTextures();
    const macro = macroTexture({ half, paths, ring, moss, wet, sand, south });
    const mat = new THREE.MeshToonMaterial({ color: '#ffffff', gradientMap: hemiRamp() });
    mat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, { uFlag: { value: tex }, uMask: { value: msk }, uMacro: { value: macro }, uRep: { value: 2 * half / tile } });
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nvarying vec2 vKUv;`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>\nvKUv = position.xz / ${(2 * half).toFixed(3)} + .5;`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform sampler2D uFlag, uMask, uMacro; uniform float uRep; varying vec2 vKUv;`)
        .replace('#include <map_fragment>', `
  vec2 fu = vKUv * uRep;
  vec3 fc = texture2D(uFlag, fu).rgb;
  vec3 mk = texture2D(uMask, fu).rgb;
  vec4 mc = texture2D(uMacro, vKUv);
  float grout = mk.r, rnd = mk.g;
  vec3 c = fc;
  // worn path: smoother, lighter and warmer stone
  c = mix(c, c * vec3(1.16, 1.1, 1.0) + vec3(.03, .024, .012), mc.b * (1. - grout));
  c = mix(c, vec3(.2, .18, .17), mc.b * grout * .55);   // joints on the path are packed with grit
  // moss creeps out of the joints first
  float moss = smoothstep(.2, .62, mc.r * 1.3 + grout * .5 - (1. - grout) * .38 + (rnd - .5) * .4);
  c = mix(c, mix(vec3(.07, .2, .12), vec3(.2, .36, .14), rnd), moss);
  // sand fills the joints, then covers the stone
  float sandA = smoothstep(.18, .66, mc.a * 1.25 + grout * .45 - .12 + (rnd - .5) * .3);
  c = mix(c, mix(vec3(.55, .44, .3), vec3(.66, .55, .38), rnd), sandA);
  // wet stone toward the sea: darker and cooler
  c *= mix(vec3(1.), vec3(.5, .64, .76), mc.g * (1. - sandA * .7));
  // shade where the floor meets the walls
  vec2 e2 = abs(vKUv - .5) * 2.;
  c *= 1. - .32 * smoothstep(.84, 1., max(e2.x, e2.y));
  c *= 1. - .55 * mk.b * (1. - sandA);
  diffuseColor.rgb *= c;`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  totalEmissiveRadiance += vec3(.0, .022, .034) * mc.g;`);
    };
    mat.customProgramCacheKey = () => 'keepFloor';
    const g = new THREE.PlaneGeometry(2 * half, 2 * half, 1, 1).rotateX(-Math.PI / 2);
    const f = new THREE.Mesh(g, mat); f.position.y = .021; f.receiveShadow = true; f.userData.part = 'floor';
    ctx.scene.add(f);
  },

  // The keep's light. Cooler sky light, warm low sun, a teal fill from the sea (south). One extra directional light, no shadows.
  keepDusk(ctx, { sky = '#9fb6e6', ground = '#3b4658', skyI = 1.02, sunColor = '#ffc48c', sunI = 2.3, sea = '#4fd2cf', seaI = .55, fog = '#5f6c9e' }) {
    if(ctx.look && ctx.scene.isScene) return;  // GRAPHICS: the zone owns the fill light.
    hemi.color.set(sky); hemi.groundColor.set(ground); hemi.intensity = skyI;
    sun.color.set(sunColor); sun.intensity = sunI;
    if (ctx.scene.fog) ctx.scene.fog.color.set(fog);
    const fill = new THREE.DirectionalLight(sea, seaI); fill.position.set(6, 7, 30); fill.target.position.set(0, 0, 0);
    ctx.scene.add(fill, fill.target);
  },

  keepPuddle(ctx, { x, z, w = 1.8, d = 1.1, rot = 0, seed }) {
    const y = Math.max(ctx.heightAt(x, z), 0) + .095;   // above the lantern ground halos (.08), so they do not wash the water out
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), puddleMat(seed ?? hash(x, z)));
    m.scale.set(w, 1, d); m.rotation.y = rot; m.position.set(x, y, z); m.renderOrder = 1;   // after the additive lantern ground halos m.userData.part = 'water';
    m.onBeforeRender = () => { if (!m.userData.lit) { m.userData.lit = true; litBy(m); } };
    ctx.scene.add(m);
    ctx.handles.keepPuddles = ctx.handles.keepPuddles || (t => { PUDDLE_TIME.value = t; });
  },

  // Raised stone ledge against a wall. (x, z) = middle of the back edge; face = which way its front looks (n, s, e, w).
  keepLedge(ctx, { x, z, length = 4, face = 's', height = .62, depth = 1.3, step = .5 }) {
    const rnd = mulberry32(Math.round(x * 911 + z * 397 + length * 31));
    const f = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] }[face] || [0, 1], a = [Math.abs(f[1]), Math.abs(f[0])];
    const yaw = face === 'e' || face === 'w' ? Math.PI / 2 : 0;
    const at = (u, v) => [x + a[0] * u + f[0] * v, z + a[1] * u + f[1] * v];
    const base = Math.max(0, ctx.heightAt(x, z));
    const stone = ['#5e6480', '#6b6c8c', '#585d78', '#72728f', '#666f86'];
    // two courses of blocks, the step in front
    for (const [v0, v1, hBase, cap] of [[0, depth, height, true], [depth, depth + step, .24, false]]) {
      let u = -length / 2;
      while (u < length / 2 - .05) {
        let w = .9 + rnd() * .8; if (length / 2 - (u + w) < .5) w = length / 2 - u;
        const broken = cap && rnd() < .16, h = broken ? hBase * .5 : hBase * (.9 + rnd() * .18);
        const [cx, cz] = at(u + w / 2, (v0 + v1) / 2), dv = v1 - v0;
        part(ctx, 'stone', 'block', stone[Math.floor(rnd() * stone.length)], cx, base + h / 2, cz, yaw ? dv : w - .04, h, yaw ? w - .04 : dv, 'edged', yaw ? 0 : 0);
        if (cap && !broken) {
          // capstone with a small overhang
          const [kx, kz] = at(u + w / 2, v1 - .38);
          part(ctx, 'trim', 'block', rnd() < .5 ? '#9c97ad' : '#a8a0b3', kx, base + h + .06, kz, yaw ? .84 : w - .02, .12, yaw ? w - .02 : .84, 'edged');
          // moss and ivy hanging over the front edge
          for (let i = 0; i < 3; i++) if (rnd() < .65) {
            const [mx, mz] = at(u + rnd() * w, v1 - .05);
            part(ctx, 'moss', 'lump', rnd() < .5 ? '#3f8f6e' : '#5fae74', mx, base + h + .08, mz, .22 + rnd() * .2, .1 + rnd() * .1, .2, 'stone', rnd() * 3);
            if (rnd() < .5) part(ctx, 'moss', 'block', '#4c9a73', mx, base + h * .6, mz + 0, yaw ? .05 : .08, h * .7, yaw ? .08 : .05, 'stone');
          }
          // barnacles and shells on some blocks
          if (rnd() < .4) for (let i = 0; i < 4; i++) { const [bx, bz] = at(u + .2 + rnd() * (w - .4), v1 - .1 - rnd() * .5);
            part(ctx, 'shells', 'lump', i % 2 ? '#ffd2a6' : '#f4a48f', bx, base + h + .13, bz, .07, .05, .07, 'stone'); }
        }
        if (broken) {
          // the fallen piece lies in front
          const [bx, bz] = at(u + w / 2 + (rnd() - .5) * .6, depth + step + .35);
          part(ctx, 'stone', 'block', '#6a6a88', bx, base + .14, bz, .55, .26, .45, 'edged', rnd() * 3, 0, .2);
        }
        u += w;
      }
    }
    // a candle cluster now and then (no light, just a glow)
    if (rnd() < .5) {
      const [cx, cz] = at((rnd() - .5) * (length - 1.2), depth - .45);
      for (let i = 0; i < 3; i++) {
        const ox = (i - 1) * .16, hh = .14 + i % 2 * .1;
        part(ctx, 'candles', 'pillar', '#ffeccc', cx + a[0] * ox, base + height + .1 + hh / 2, cz + a[1] * ox, .05, hh, .05, 'stone');
        part(ctx, 'glow', 'point', '#ffc062', cx + a[0] * ox, base + height + .14 + hh, cz + a[1] * ox, .035, .06, .035, 'light');
      }
      part(ctx, 'glow', 'halo', '#ff9a3c', cx, base + height + .32, cz, 1.4, 1.4, 1, 'halo', 0, 0, -Math.PI / 2);
    }
    const [x0, z0] = at(-length / 2, 0), [x1, z1] = at(length / 2, depth + step);
    ctx.boxes.push({ x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1) });
  },

  // A column that fell over: (x, z) = where it stood, (dx, dz) = how far its capital rolled from there.
  keepFallenColumn(ctx, { x, z, dx = 3.4, dz = 2, stump = true }) {
    const tx = x + dx, tz = z + dz;
    const rnd = mulberry32(Math.round(x * 131 + z * 71));
    const y = Math.max(0, ctx.heightAt(x, z)), L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L;
    const yaw = Math.atan2(uz, -ux);
    if (stump) {
      part(ctx, 'stone', 'pillar', '#414264', x, y + .19, z, 1, .38, 1, 'edged');
      part(ctx, 'trim', 'pillar', '#b5a6a3', x, y + .47, z, .87, .21, .87, 'edged');
      part(ctx, 'stone', 'pillar', '#9089a0', x, y + 1.05, z, .66, 1.1, .66, 'edged');
      for (let i = 0; i < 5; i++) part(ctx, 'stone', 'point', '#9089a0', x + .4 * Math.cos(i * 1.3), y + 1.6 + rnd() * .2, z + .4 * Math.sin(i * 1.3), .2, .25 + rnd() * .2, .2, 'stone', i);
      ctx.circles.push({ x, z, r: 1 });
    }
    const start = stump ? 1.4 : 0, n = Math.max(2, Math.round((L - start) / 1.12));
    for (let i = 0; i < n; i++) {
      const s = start + (i + .5) * (L - start) / n, cx = x + ux * s + (rnd() - .5) * .18, cz = z + uz * s + (rnd() - .5) * .18;
      const last = i === n - 1;
      part(ctx, 'stone', 'pillar', i % 2 ? '#8c86a0' : '#958ea6', cx, y + .6, cz, .62, last ? .7 : 1.02, .62, 'edged', yaw + (rnd() - .5) * .25, Math.PI / 2, (rnd() - .5) * .3);
      if (rnd() < .6) part(ctx, 'moss', 'lump', '#5a9f76', cx, y + 1.17, cz, .3, .12, .26, 'stone', rnd() * 3);
      ctx.circles.push({ x: cx, z: cz, r: .72 });
    }
    // the capital: a square block at the end, tipped
    const ex = tx + ux * .2, ez = tz + uz * .2;
    part(ctx, 'trim', 'block', '#8f8598', ex, y + .42, ez, .95, .8, 1.05, 'edged', yaw + .4, .12, 0);
    part(ctx, 'trim', 'pillar', '#b5a6a3', ex - ux * .5, y + .55, ez - uz * .5, .8, .22, .8, 'edged', yaw, Math.PI / 2, 0);
    for (let i = 0; i < 6; i++) part(ctx, 'stone', 'lump', '#7d7892', x + dx * (.3 + rnd() * .7) + (rnd() - .5) * 2.2, y + .08, z + dz * (.3 + rnd() * .7) + (rnd() - .5) * 2.2, .16 + rnd() * .16, .1, .15, 'stone', rnd() * 3);
    ctx.circles.push({ x: ex, z: ez, r: .8 });
  },

  // Cracked slabs pushed up at one edge. Low (under 0.2), no collision. avoid = [[x, z, r]...] keeps them off features.
  keepSlabs(ctx, { count = 30, area = 15.5, seed = 17, avoid = [] }) {
    const rnd = mulberry32(seed), keep = [[0, 0, 5.6], ...tidePools.map(([x, z]) => [x, z, 2.8]), ...harborLamps.map(([x, z]) => [x, z, 1.3]), ...avoid];
    const cols = ['#5d6380', '#66637f', '#857464', '#5a6876', '#6c6886'];
    let placed = 0, tries = 0;
    while (placed < count && tries++ < count * 20) {
      const x = (rnd() * 2 - 1) * area, z = (rnd() * 2 - 1) * area;
      if (keep.some(([kx, kz, r]) => Math.hypot(x - kx, z - kz) < r)) continue;
      placed++;
      const n = rnd() < .4 ? 2 : 1, yaw = (rnd() - .5) * .5;
      for (let i = 0; i < n; i++) {
        const w = .6 + rnd() * .4, d = .45 + rnd() * .3, ox = i * (w * .55) * Math.cos(yaw), oz = -i * (w * .55) * Math.sin(yaw);
        const lift = .04 + rnd() * .07, pitch = (rnd() < .5 ? 1 : -1) * (.1 + rnd() * .12);
        part(ctx, 'slabs', 'block', cols[Math.floor(rnd() * cols.length)], x + ox, .02 + lift * .5, z + oz, w, .1, d, 'edged', yaw + i * .2, (rnd() - .5) * .15, pitch);
      }
      // a dark crack gap beside the heaved slab
      part(ctx, 'slabs', 'block', '#23243a', x - .1, .03, z + .05, .9, .02, .07, 'stone', yaw + .1);
      if (rnd() < .5) part(ctx, 'moss', 'lump', '#4f9a72', x + .4, .05, z - .3, .16, .05, .14, 'stone', rnd() * 3);
    }
  },

  // Sea fireflies: small teal and gold sparks that drift and pulse over the pools (count = sparks per spot).
  keepFireflies(ctx, { spots = tidePools, count = 5 }) {
    const rnd = mulberry32(77), flies = [];
    for (const [x, z] of spots) for (let i = 0; i < count; i++) flies.push([x, z, 1 + rnd() * 1.8, rnd() * 6.28, .25 + rnd() * .35, .5 + rnd() * 1.2]);
    moving(ctx, 'point', 'light', flies.map((f, i) => i % 3 ? '#7ffff0' : '#ffe39a'), (o, i, t) => {
      const [x, z, r, ph, sp, hy] = flies[i], a = t * sp + ph;
      o.position.set(x + r * Math.cos(a) + .3 * Math.sin(t * 1.3 + ph), hy + .35 * Math.sin(t * .9 + ph * 2), z + r * .7 * Math.sin(a));
      o.scale.setScalar(.05 * (.55 + .45 * Math.sin(t * 3 + ph * 5)));
    }, 'fireflies');
  },

  keepGlow(ctx, { x, z, size = 5, color = '#1fb5b0' }) {
    part(ctx, 'glow', 'halo', color, x, Math.max(0, ctx.heightAt(x, z)) + .06, z, size, size, 1, 'halo', 0, 0, -Math.PI / 2);
  },

  keepKelp(ctx, { x, z, count = 7 }) {
    const rnd = mulberry32(Math.round(x * 53 + z * 97)), y = Math.max(0, ctx.heightAt(x, z));
    const blades = [];
    for (let i = 0; i < count; i++) {
      const a = rnd() * 6.28, r = rnd() * .55;
      blades.push([x + Math.cos(a) * r, y + .02, z + Math.sin(a) * r, .45 + rnd() * .55, (rnd() - .5) * .7, rnd() * 6]);
    }
    for (let i = 0; i < 5; i++) part(ctx, 'shells', 'lump', i % 2 ? '#ffd9b0' : '#ff9f8a', x + (rnd() - .5) * 1.2, y + .05, z + (rnd() - .5) * 1.2, .08, .06, .1, 'stone', rnd() * 3);
    part(ctx, 'rocks', 'lump', '#4a7f75', x, y + .05, z, .5, .14, .4, 'stone', rnd() * 3);
    moving(ctx, 'shard', 'stone', blades.map((b, i) => i % 3 ? '#2fae86' : '#67d39a'), (o, i, t) => {
      const [bx, by, bz, h, lean, ph] = blades[i];
      o.position.set(bx, by, bz); o.rotation.set(.12 * Math.sin(t * 1.3 + ph), ph, lean + .16 * Math.sin(t * 1.7 + ph));
      o.scale.set(.09, h, .06);
    }, 'kelp');
  },
};

// ---------- puddle material: mirrors the sky and the nearest lights ----------
const PUDDLE_TIME = { value: 0 };
function puddleMat(seed) {
  const u = skyMat.uniforms;
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    uniforms: {
      uTime: PUDDLE_TIME, uSeed: { value: seed * 10 }, uTop: { value: u.top.value }, uMid: { value: u.mid.value }, uHor: { value: u.horizon.value },
      uL: { value: Array.from({ length: 4 }, () => new THREE.Vector3(0, -99, 0)) }, uLC: { value: Array.from({ length: 4 }, () => new THREE.Color(0, 0, 0)) },
    },
    vertexShader: `varying vec2 vP; varying vec3 vW; void main(){ vP = position.xz; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float uTime, uSeed; uniform vec3 uTop, uMid, uHor; uniform vec3 uL[4]; uniform vec3 uLC[4];
varying vec2 vP; varying vec3 vW;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void main(){
  vec2 p = vP * 2.;
  float r = length(p) + (n(p * 2.6 + uSeed) - .5) * .42 + (n(p * 6. - uSeed) - .5) * .12;
  float water = 1. - smoothstep(.72, .78, r);
  float damp = 1. - smoothstep(.78, 1., r);
  vec3 V = normalize(vW - cameraPosition);
  vec3 R = reflect(V, vec3(0., 1., 0.));
  // stylized dusk water: pale teal near the rim of the view, deep sea blue straight up
  vec3 col = mix(vec3(.018, .15, .2), vec3(.006, .04, .095), smoothstep(.4, .9, R.y));
  col += uHor * .1 * (1. - smoothstep(.3, .8, R.y));
  col += vec3(.03, .1, .12) * smoothstep(.55, .8, n(p * 1.4 + vec2(uTime * .15, uSeed)));
  for (int i = 0; i < 4; i++) {
    vec3 L = uL[i]; L.y = 2. * vW.y - L.y;
    float a = 1. - max(dot(V, normalize(L - cameraPosition)), 0.);
    col += uLC[i] * vec3(1., .78, .55) * (exp(-a * 14000.) * 1.15 + exp(-a * 1600.) * .16);
    col += uLC[i] * .04 * smoothstep(3.2, 0., length(vW.xz - uL[i].xz));   // warm spill near a lantern
  }
  // a drip ring now and then, and a pale rim
  float t = fract(uTime * .22 + uSeed * .13), dr = abs(r - t * .65);
  col += vec3(.2, .4, .45) * smoothstep(.025, 0., dr) * (1. - t) * .6;
  col += vec3(.3, .75, .8) * smoothstep(.045, 0., abs(r - .735)) * .55;
  gl_FragColor = vec4(mix(vec3(.03, .07, .1), col, water), water * .9 + (1. - water) * damp * .38);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
  });
}
// Pick the 4 lights nearest this puddle: the scene's point lights plus the harbor lanterns (which have no light of their own).
function litBy(m) {
  let root = m; while (root.parent) root = root.parent;
  const c = [], v = new THREE.Vector3();
  root.traverse(o => { if (o.isPointLight && o.intensity > 0 && o.distance > 5) { o.getWorldPosition(v); c.push([v.x, v.y, v.z, o.color]); } });
  for (const [x, z] of harborLamps) c.push([x, 2.95, z, new THREE.Color('#ffb25a')]);
  m.getWorldPosition(v);
  c.sort((a, b) => Math.hypot(a[0] - v.x, a[2] - v.z) - Math.hypot(b[0] - v.x, b[2] - v.z));
  const U = m.material.uniforms;
  c.slice(0, 4).forEach(([x, y, z, col], i) => { U.uL.value[i].set(x, y, z); U.uLC.value[i].copy(col); });
}
// The floor's own ramp: a softer 5-step ramp than the core one, so big flat floors don't band harshly.
let _ramp;
function hemiRamp() {
  if (_ramp) return _ramp;
  const d = new Uint8Array([90, 150, 200, 235, 255]); _ramp = new THREE.DataTexture(d, 5, 1, THREE.RedFormat);
  _ramp.minFilter = _ramp.magFilter = THREE.NearestFilter; _ramp.needsUpdate = true; return _ramp;
}
