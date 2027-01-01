// THE ZIPPER DOOR of a button house: pulled from the ground up it opens like a tent, a point at the top and wide at the bottom, and both cloths fold back and show their lining. Pulled down it shuts.
//   const shape = doorShape(bits)      bits = { tooth, slider, tab } of the house kit      shape.pose(P, N, open 0 .. 1, swing = how far the button swings out, radians)  writes places and normals, shape.parts says what gets which color
// Only numbers and shapes. The paint and the house: js/packs/buttonHouses.js. All measures: ZIP in js/data/buttonHouses.js, or a third word for a door of another size (the king's, js/data/buttonCastle.js)
import { ZIP } from '../data/buttonHouses.js';
const PI = Math.PI, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const pullAt = (open, Z = ZIP) => Z.low + (Z.high - Z.low) * open;          // how high the slider stands
// half of the way in at this height
export function gap(y, open, Z = ZIP) { const top = pullAt(open, Z) - .06, k = clamp(top / Z.high, 0, 1); return y >= top || open <= 0 ? 0 : Z.wide * Math.min(1, open * 7) * k ** .9 * (1 - Math.max(0, y / top) ** Z.bow); }
// The cloth at one height, seen from above, from the zipper (a = 0) to the frame (a = 1): out = [x, z, direction x, direction z]. Shut it is flat and a little full, open it goes in from the frame to the fold, around it and back out.
function cloth(out, y, a, open, Z) {
  const w = gap(y, open, Z), r = Math.min(.05, w * .28), lap = w * Z.lapel, arc = PI * r, all = lap + arc + Z.half - w, s = a * all, full = x => .03 + .035 * Math.sin(PI * clamp(x / Z.half, 0, 1)) * clamp(1 - w * 1.2, 0, 1) * Math.min(1, (Z.high + .1 - y) * 4, y * 5 + .2);
  if (s >= lap + arc) { const x = w + s - lap - arc, e = .01; out[0] = x; out[1] = full(x); out[2] = 1; out[3] = (full(x + e) - full(x - e)) / (2 * e); return; }
  const z0 = full(w); if (s >= lap) { const t = r > 1e-5 ? (s - lap) / r : PI; out[0] = w - r * Math.sin(t); out[1] = z0 + r + r * Math.cos(t); out[2] = -Math.cos(t); out[3] = -Math.sin(t); return; }
  const e = lap - s, tilt = .50 + .25 * (1 - y / Z.high), curl = e * e * .6; out[0] = w + e * Math.cos(tilt); out[1] = z0 + 2 * r + e * Math.sin(tilt) + curl; const dx = -Math.cos(tilt), dz = -Math.sin(tilt) - 2 * e * .6, l = Math.hypot(dx, dz); out[2] = dx / l; out[3] = dz / l;
}
export function doorShape(bits, fine = true, Z = ZIP) {
  const parts = [], I = [], U = [], list = []; let n = 0;
  const begin = (dye, layer, ao) => parts.push({ dye, layer, ao, from: n, to: n }), end = () => { parts[parts.length - 1].to = n; };
  // cloths: front, lining, and the tape the teeth are sewn to. a = across, off = how far from the middle of the cloth
  const A = fine ? [0, .05, .1, .15, .2, .25, .3, .36, .43, .52, .63, .75, .88, 1] : [0, .5, 1], Y = fine ? 20 : 1;
  const sheet = (dye, across, off, back, layer, ao) => { begin(dye, layer, ao); for (const side of [1, -1]) { const at = n, w = across.length; for (let j = 0; j <= Y; j++) for (const a of across) { const y = .02 + (Z.high + .08 - .02) * j / Y; list.push({ kind: 0, side, a, y, off, back }); U.push(a * Z.half * side, y); n++; } for (let j = 0; j < Y; j++) for (let i = 0; i < w - 1; i++) { const q = at + j * w + i, t = [q, q + 1, q + w, q + 1, q + w + 1, q + w]; if ((side < 0) !== back) for (let k = 0; k < 6; k += 3) [t[k + 1], t[k + 2]] = [t[k + 2], t[k + 1]]; I.push(...t); } } end(); };
  const sheets = () => { sheet('Door', A, Z.thick / 2, false, 1, 1); if (fine) sheet('DoorLining', A, -Z.thick / 2, true, 1, .88); sheet('DoorTape', fine ? [0, .04, .085] : [0, .12], Z.thick / 2 + .008, false, 2, 1); if (fine) sheet('DoorTape', [0, .04, .085], -Z.thick / 2 - .008, true, 2, .9); };
  sheets();
  const solid = (b, dye, make) => { const p = b.P.length / 3; if (!parts.length || parts[parts.length - 1].dye !== dye) begin(dye); for (let i = 0; i < p; i++) { list.push({ ...make, p: [b.P[i * 3], b.P[i * 3 + 1], b.P[i * 3 + 2]], n: [b.N[i * 3], b.N[i * 3 + 1], b.N[i * 3 + 2]], q: [b.Q[i * 3], b.Q[i * 3 + 1], b.Q[i * 3 + 2]] }); U.push(b.U[i * 2], b.U[i * 2 + 1]); } for (const k of b.I) I.push(k + n); n += p; end(); };
  if (fine) { const step = (Z.high - .12) / Z.teeth; for (const side of [1, -1]) for (let i = 0; i < Z.teeth; i++) solid(bits.tooth, 'Kit', { kind: 1, side, y: .08 + step * (i + (side > 0 ? .25 : .75)) }); solid(bits.slider, 'Kit', { kind: 2 }); solid(bits.tab, 'Kit', { kind: 3 }); }
  const c = [0, 0, 0, 0], F = new Float32Array(n * 3);
  return {
    corners: n, tab: fine ? bits.tab.P.length / 3 : 0 /* the last corners are the hanging button */, index: I, uv: U, parts, dyeOf: i => list[i].q,
    pose(P, N, open, swing = 0) {
      const up = pullAt(open, Z), ct = Math.cos(swing), st = Math.sin(swing);
      for (let i = 0; i < n; i++) {
        const v = list[i], j = i * 3;
        if (v.kind === 0) { cloth(c, v.y, v.a, open, Z); const l = Math.hypot(c[2], c[3]), nx = -c[3] / l, nz = c[2] / l; P[j] = v.side * (c[0] + nx * v.off); P[j + 1] = v.y; P[j + 2] = c[1] + nz * v.off; F[j] = F[j + 1] = F[j + 2] = 0; }
        else if (v.kind === 1) { cloth(c, v.y, 0, open, Z); const l = Math.hypot(c[2], c[3]), tx = c[2] / l, tz = c[3] / l, [x, y, z] = v.p, [a, b, d] = v.n; P[j] = v.side * (c[0] + tx * (x - .012) - tz * z); P[j + 1] = v.y + y; P[j + 2] = c[1] + tz * (x - .012) + tx * z; N[i * 4] = v.side * (tx * a - tz * d) * 127; N[i * 4 + 1] = b * 127; N[i * 4 + 2] = (tz * a + tx * d) * 127; }
        else { const tab = v.kind === 3, y = tab ? v.p[1] * ct + v.p[2] * st : v.p[1], z = tab ? v.p[2] * ct - v.p[1] * st : v.p[2], b = tab ? v.n[1] * ct + v.n[2] * st : v.n[1], d = tab ? v.n[2] * ct - v.n[1] * st : v.n[2]; P[j] = v.p[0]; P[j + 1] = up + y + (tab ? .03 : 0); P[j + 2] = z + (tab ? .165 : .035); N[i * 4] = v.n[0] * 127; N[i * 4 + 1] = b * 127; N[i * 4 + 2] = d * 127; }
      }
      // the cloths' normals come from how their little squares lie
      for (let t = 0; t < I.length; t += 3) { const a = I[t], b = I[t + 1], d = I[t + 2]; if (list[a].kind) break; const ax = P[a * 3], ay = P[a * 3 + 1], az = P[a * 3 + 2], ux = P[b * 3] - ax, uy = P[b * 3 + 1] - ay, uz = P[b * 3 + 2] - az, vx = P[d * 3] - ax, vy = P[d * 3 + 1] - ay, vz = P[d * 3 + 2] - az, x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const k of [a, b, d]) { F[k * 3] += x; F[k * 3 + 1] += y; F[k * 3 + 2] += z; } }
      for (let i = 0; i < n && !list[i].kind; i++) { const l = 127 / (Math.hypot(F[i * 3], F[i * 3 + 1], F[i * 3 + 2]) || 1); N[i * 4] = F[i * 3] * l; N[i * 4 + 1] = F[i * 3 + 1] * l; N[i * 4 + 2] = F[i * 3 + 2] * l; }
    },
  };
}
