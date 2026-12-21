// BASALT: the basalt pillar of the Ember zones, built to docs/LOOK_STANDARD.md. One pillar = a honeycomb bundle of seven
// hexagonal columns that step down toward the game camera: worn light edges, bright tops, joints, molten seams glowing
// in the gaps, a warm pool and chips at the foot, a small amethyst on some. Same footprint (radius), full height and
// circle collider as the old plain prism, so rooms, paths and tools/check-runs.mjs are unchanged.
// far:true = the version out in the lava (fewer triangles, no foot dressing, no collider).
// All copies share instanced meshes through put(). Colors and steps: js/data/basaltLook.js. Parts: stone, seams, gems.
import * as T from 'three';
import { toonOf } from '../core.js';
import { part, shapes, paints } from './pieces.js';
import { breeze } from '../graphics/materials.js';
import { BASALT as B } from '../data/basaltLook.js';

const tau = Math.PI * 2, RING = .635, HEX = .35;
const hash = (a, b, c) => { const v = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return v - Math.floor(v); };
const ramp = stops => { const s = stops.map(([at, c]) => [at, new T.Color(c)]);
  return y => { let i = 1; while (i < s.length - 1 && y > s[i][0]) i++; const [a, ca] = s[i - 1], [b, cb] = s[i]; return ca.clone().lerp(cb, Math.min(1, Math.max(0, (y - a) / (b - a)))); }; };

// Collects flat-shaded triangles with a color per corner.
function mesher() {
  const pos = [], col = [];
  const tri = (...v) => { for (const [p, c] of v) { pos.push(...p); col.push(c.r, c.g, c.b); } };
  return { tri, quad(a, b, c, d) { tri(a, b, c); tri(a, c, d); },
    done() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.computeVertexNormals(); return g; } };
}
const SETS = {};
SETS.big = [[0, 0], ...Array.from({ length: 6 }, (_, i) => [Math.sin(i * tau / 6) * -RING, -Math.cos(i * tau / 6) * RING])];   // [1] = back, [4] = front
SETS.small = [[-.2, -.46], [.46, .06], [-.3, .42]];   // three thick columns for thin pillars
SETS.one = [[0, 0]];                                   // a single column (the frame of columns out in the lava)
const WIDE = { big: HEX, small: .485, one: .97 };

function columns(set, H, v, lite) {
  const centers = SETS[set], WD = WIDE[set];
  const m = mesher(), side = ramp(B.side), worn = new T.Color(B.worn), joint = new T.Color(B.joint), top = new T.Color(B.top), heart = new T.Color(B.topHeart);
  centers.forEach(([cx, cz], n) => {
    const h = H[n], r = WD * (n || set !== 'big' ? .96 + .05 * hash(n, v, 1) : 1.02), sx = (hash(n, v, 2) - .5) * .12, sz = .03 + hash(n, v, 3) * .09;   // tops lean a little, mostly toward the camera
    const outline = []; // hexagon with its corners cut: every other face is a thin worn edge
    for (let i = 0; i < 6; i++) { const a = i * tau / 6; for (const d of [-.075, .075]) outline.push([Math.sin(a + d + tau / 12), Math.cos(a + d + tau / 12)]); }
    const cut = lite ? [] : [.34 + .2 * hash(n, v, 4), .68 + .14 * hash(n, v, 5)];
    const rows = [[0, 1.0], ...cut.flatMap(q => [[q - .012 / h, 1], [q, .955, 1], [q + .012 / h, .99]]), [.955 - .02 * (1 - h), .985]];
    const at = (i, [q, k]) => { const [u, w] = outline[i % 12]; return [cx + u * r * k, h * q, cz + w * r * k]; };
    const lid = (i, k) => { const [u, w] = outline[i % 12], x = u * r * k, z = w * r * k; return [cx + x, Math.min(h, h - .012 + (sx * x - sz * z) * h * .5), cz + z]; };
    for (let i = 0; i < 12; i++) {
      const edge = i % 2 === 0, shade = .9 + .2 * hash(n * 7 + i, v, 6);
      const c = ([q, , crack]) => crack ? joint.clone() : side(q * h).lerp(worn, edge ? B.chamfer * (.35 + .65 * q) : 0).multiplyScalar(shade);
      for (let j = 1; j < rows.length; j++) m.quad([at(i, rows[j - 1]), c(rows[j - 1])], [at(i + 1, rows[j - 1]), c(rows[j - 1])], [at(i + 1, rows[j]), c(rows[j])], [at(i, rows[j]), c(rows[j])]);
      const last = rows[rows.length - 1];
      m.quad([at(i, last), worn], [at(i + 1, last), worn], [lid(i + 1, .86), worn], [lid(i, .86), worn]);   // worn rim
      m.tri([lid(i, .86), top], [lid(i + 1, .86), top], [[cx, h - .012, cz], heart]);
    }
  });
  return m.done();
}
// Molten light in the gaps between neighbours, and a few jagged cracks climbing the front columns.
function seams(set, H, v, lite) {
  const centers = SETS[set], WD = WIDE[set], big = set === 'big', m = mesher(), hot = ramp(B.seam), wide = big ? .085 : .1;
  for (let i = 0; i < (big ? 6 : 3); i++) {
    const a = big ? 1 + i : i, b = big ? 1 + (i + 1) % 6 : (i + 1) % 3, h = Math.min(H[a], H[b]) * .97, [ax, az] = centers[a], [bx, bz] = centers[b];
    let x = (ax + bx) / 2, z = (az + bz) / 2; const l = Math.hypot(x, z), nx = x / l, nz = z / l; x += nx * (big ? .15 : .13); z += nz * (big ? .15 : .13);
    const p = (s, q) => [[x + nz * s * wide * (1 - q * .45), h * q, z - nx * s * wide * (1 - q * .45)], hot(q)];
    for (let j = 0; j < 4; j++) m.quad(p(-1, j / 4), p(1, j / 4), p(1, (j + 1) / 4), p(-1, (j + 1) / 4));
  }
  if (!lite) for (const n of big ? [3, 4, 5] : [1, 2]) {   // cracks on the camera side
    const [cx, cz] = centers[n], h = H[n], f = WD * Math.cos(tau / 12) * 1.02 + .006, a = !big || n === 4 ? 0 : n === 5 ? -tau / 6 : tau / 6;
    const s = Math.sin(a), c = Math.cos(a), k = Math.min(.85, .22 / h + .4);
    const P = (u, y) => [cx + s * f + c * u, y * h, cz + c * f - s * u];
    let u = (hash(n, v, 8) - .5) * .12;
    for (let j = 0; j < 4; j++) {
      const y0 = k * j / 4, y1 = k * (j + 1) / 4, w0 = .036 * (1 - j / 4.4), w1 = .036 * (1 - (j + 1) / 4.4), u1 = Math.max(-.12, Math.min(.12, u + (j % 2 ? -1 : 1) * (.05 + .06 * hash(n, v, 9 + j))));
      m.quad([P(u - w0, y0), hot(j / 4)], [P(u + w0, y0), hot(j / 4)], [P(u1 + w1, y1), hot((j + 1) / 4)], [P(u1 - w1, y1), hot((j + 1) / 4)]);
      u = u1;
    }
  }
  return m.done();
}

let ready = false;
function prepare() {
  if (ready) return; ready = true;
  for (let v = 0; v < 3; v++) { shapes['basalt' + v] = columns('big', B.steps[v], v, false); shapes['basaltHeat' + v] = seams('big', B.steps[v], v, false); }
  shapes.basaltFar = columns('big', B.steps[0], 0, true); shapes.basaltFarHeat = seams('big', B.steps[0], 0, true);
  shapes.basaltSmall = columns('small', B.small.steps, 5, false); shapes.basaltSmallHeat = seams('small', B.small.steps, 5, false);
  shapes.basaltOne = columns('one', [1], 7, true);
  paints.basalt = toonOf(new T.MeshStandardMaterial({ vertexColors: true, roughness: .9 }));
  paints.basalt.userData.castShadow = true;
  const heat = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false, side: T.DoubleSide });
  heat.onBeforeCompile = sh => {   // slow breathing glow, each pillar on its own beat
    sh.uniforms.heatTime = breeze; sh.uniforms.heatPulse = { value: B.pulse };
    sh.vertexShader = 'uniform float heatTime,heatPulse;\nvarying float vHeat;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float beat = 0.;
      #ifdef USE_INSTANCING
        beat = instanceMatrix[3].x*1.7+instanceMatrix[3].z*2.3;
      #endif
      vHeat = 1.+heatPulse*sin(heatTime*1.4+beat-position.y*2.5);`);
    sh.fragmentShader = 'varying float vHeat;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n  diffuseColor.rgb*=vHeat;');
  };
  heat.customProgramCacheKey = () => 'basaltHeat';
  paints.basaltHeat = heat;
}
const lit = (hex, k) => new T.Color(hex).multiplyScalar(k);

export function addBasaltPillar(ctx, { x, z, height = 3.8, radius = 1.3, angle = 0, far = false, dark = true }) {
  prepare();
  const base = far ? -1 : ctx.heightAt(x, z), seed = hash(x, z, angle), v = Math.floor(seed * 3);
  const yaw = far ? angle : (hash(z, x, angle) - .5) * .7;   // near pillars keep their steps toward the camera
  const tint = new T.Color(dark ? B.tint.dark : B.tint.warm); if (far) tint.multiply(new T.Color(B.far));
  const small = !far && radius < B.small.under, steps = small ? B.small.steps : B.steps[v];
  part(ctx, 'stone', far ? 'basaltFar' : small ? 'basaltSmall' : 'basalt' + v, tint, x, base, z, radius, height, radius, 'basalt', yaw);
  part(ctx, 'seams', far ? 'basaltFarHeat' : small ? 'basaltSmallHeat' : 'basaltHeat' + v, lit('#ffffff', far ? B.farSeamPower : B.seamPower), x, base, z, radius, height, radius, 'basaltHeat', yaw);
  if (far) return;
  part(ctx, 'glow', 'halo', B.pool, x, base + .07, z + radius * .35, radius * 4.4, radius * 3.8, 1, 'halo', 0, 0, -Math.PI / 2);
  for (let i = 0; i < 7; i++) {   // flat chips fallen round the foot (nothing to trip on: no collider)
    const a = i * 2.4 + seed * 6, d = radius * (1.06 + .3 * hash(i, x, z)), s = .09 + .1 * hash(i, z, x);
    part(ctx, 'stone', 'lump', i % 3 ? '#5b3a68' : '#8a6796', x + Math.sin(a) * d, base + s * .3, z + Math.cos(a) * d, s, s * .55, s * .85, 'stone', a * 3);
  }
  if (!small && seed * 7 % 1 < .5) {   // amethyst on one of the low front steps
    const n = steps.indexOf(Math.min(...steps)), [cx, cz] = SETS.big[n], c = Math.cos(yaw), s = Math.sin(yaw);
    const gx = x + (cx * c + cz * s) * radius, gz = z + (cz * c - cx * s) * radius, gy = base + steps[n] * height - .05, k = Math.min(1, .55 + radius * .35);
    for (const [u, w, h, l] of [[0, 0, .62, 0], [.13, .06, .42, -.4], [-.12, .08, .36, .42]]) part(ctx, 'gems', 'shard', B.gem[l ? 0 : 1], gx + u * k, gy, gz + w * k, .1 * k, h * k, .1 * k, 'light', 0, l);
    part(ctx, 'glow', 'halo', '#5a2f9c', gx, gy + .25, gz + .1, 1.5 * k, 1.5 * k, 1, 'halo', 0, 0, -.7);
  }
  ctx.circles.push({ x, z, r: radius });
}

// The frame of columns standing in the lava round the caldera and the run rooms (basaltRim, runFloor): `y` = foot, `h` = height.
// Tall ones are a stack of three, low ones a single column. Not walkable, no collider.
export function addLavaColumn(ctx, x, y, z, rad, h, yaw, warm) {
  prepare();
  const tall = h > 1.5, tint = new T.Color(warm ? B.tint.warm : B.tint.dark).multiply(new T.Color(B.far));
  part(ctx, 'stone', tall ? 'basaltSmall' : 'basaltOne', tint, x, y, z, rad, h, rad, 'basalt', tall ? (yaw % 1 - .5) * 1.2 : yaw);
  if (tall) part(ctx, 'glow', 'basaltSmallHeat', lit('#ffffff', B.farSeamPower), x, y, z, rad, h, rad, 'basaltHeat', (yaw % 1 - .5) * 1.2);
}
