// Crisp stone floors. Three pictures of stones, drawn once in code and repeated in world meters, lie over the big soft paint: slabs for
// the squares, cobbles for the streets, inlaid marble for Bell Court. Gray in them = leave the color alone; every stone has its own tone.
// Also here: the lantern light on the ground (one picture of the whole land, warm in red, sea-green in green) and the round mosaics.
import * as THREE from 'three';
import { roll } from './paint.js';

const S = 1024, TAU = Math.PI * 2;
const sheet = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const texture = (c, repeat) => { const t = new THREE.CanvasTexture(c); t.anisotropy = 8; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
// tone: .5 = neutral. warm > 0 honey, < 0 slate
const tint = (v, warm) => `rgb(${[v * (1 + .20 * warm), v * (1 + .02 * warm), v * (1 - .22 * warm)].map(q => Math.max(0, Math.min(255, q * 255)) | 0).join(',')})`;

// one stone with a worn, uneven outline, a lit upper edge, a shaded lower one, brush marks and now and then a crack
function slab(g, x, y, w, h, id, { gap = 5, round = 10, wob = 5, pillow = 0 }) {
  const r = n => roll(id, n, 77), v = .5 + (r(1) - .5) * .26, warm = (r(2) - .45) * 1.5, k = n => (r(n) - .5) * 2 * wob, P = [[x + gap + k(3), y + gap + k(4)], [x + w / 2, y + gap + k(5) * .6], [x + w - gap + k(6), y + gap + k(7)], [x + w - gap + k(8) * .6, y + h / 2], [x + w - gap + k(9), y + h - gap + k(10)], [x + w / 2, y + h - gap + k(11) * .6], [x + gap + k(12), y + h - gap + k(13)], [x + gap + k(14) * .6, y + h / 2]];
  const path = (d = 0) => { g.beginPath(); P.forEach((p, i) => { const q = P[(i + 1) % 8], o = P[(i + 7) % 8], cx = x + w / 2, cy = y + h / 2, a = p[0] + Math.sign(cx - p[0]) * d, b = p[1] + Math.sign(cy - p[1]) * d; if (i % 2) { g.lineTo(a, b); return; } const t = Math.min(.5, round / Math.max(8, Math.hypot(p[0] - o[0], p[1] - o[1]))), u = Math.min(.5, round / Math.max(8, Math.hypot(q[0] - p[0], q[1] - p[1]))); const s = [a + (o[0] - p[0]) * t, b + (o[1] - p[1]) * t], e = [a + (q[0] - p[0]) * u, b + (q[1] - p[1]) * u]; i ? g.lineTo(...s) : g.moveTo(...s); g.quadraticCurveTo(a, b, ...e); }); g.closePath(); };
  g.save(); path(); g.fillStyle = tint(v * .62, warm - .5); g.fill(); g.clip();                                  // the stone's own shaded side
  g.translate(0, -gap * .55); path(gap * .35); g.fillStyle = tint(v * 1.16, warm + .25); g.fill(); g.translate(gap * .25, gap * .8); path(gap * .7); g.fillStyle = tint(v, warm); g.fill(); g.clip();
  if (pillow) { const f = g.createRadialGradient(x + w * .42, y + h * .36, 0, x + w / 2, y + h / 2, Math.max(w, h) * .62); f.addColorStop(0, tint(v * 1.28, warm + .2)); f.addColorStop(.55, tint(v, warm)); f.addColorStop(1, tint(v * .74, warm - .3)); g.fillStyle = f; g.fillRect(x, y, w, h); }
  for (let i = 0; i < 5; i++) { g.globalAlpha = .16; g.fillStyle = tint(v * (r(20 + i) < .5 ? 1.3 : .72), warm); g.beginPath(); g.ellipse(x + w * r(30 + i), y + h * r(40 + i), w * (.12 + .3 * r(50 + i)), h * (.05 + .1 * r(60 + i)), r(70 + i) - .5, 0, TAU); g.fill(); }
  for (let i = 0; i < 9; i++) { g.globalAlpha = .3; g.fillStyle = tint(v * (i % 3 ? .66 : 1.4), 0); g.beginPath(); g.arc(x + w * r(80 + i), y + h * r(90 + i), 1 + 1.8 * r(100 + i), 0, TAU); g.fill(); }
  if (r(15) < .16 && w > 70) { g.globalAlpha = .8; g.strokeStyle = tint(.2, -.4); g.lineWidth = 2.4; g.lineJoin = 'round'; g.beginPath(); let a = x + w * (.25 + .5 * r(16)), b = y - 4; g.moveTo(a, b); while (b < y + h + 4) { a += (r(b | 0) - .5) * 26; b += h / 5; g.lineTo(a, b); } g.stroke(); g.globalAlpha = .4; g.translate(2, 1); g.strokeStyle = tint(.75, .2); g.lineWidth = 1.2; g.stroke(); }
  g.restore();
}
const mortar = (g, c, n) => { g.fillStyle = c; g.fillRect(0, 0, S, S); for (let i = 0; i < 2600; i++) { g.globalAlpha = .25; g.fillStyle = i % 5 ? tint(.12 + .16 * roll(i, n, 1), -.3) : '#3f6a55'; g.fillRect(roll(i, n, 2) * S, roll(i, n, 3) * S, 2 + 4 * roll(i, n, 4), 2 + 3 * roll(i, n, 5)); } g.globalAlpha = 1; };
function rows(g, count, wide, opt, seed) {                       // rows that close up on themselves at the right and at the bottom
  const h = S / count;
  for (let q = 0; q < count; q++) {
    const n = Math.round(S / (wide[0] + (wide[1] - wide[0]) * roll(q, seed, 1))), part = Array.from({ length: n }, (_, i) => .7 + .6 * roll(q, i, seed)), sum = part.reduce((a, b) => a + b, 0), off = roll(q, seed, 2) * S; let x = off;
    part.forEach((p, i) => { const w = p / sum * S, id = q * 131 + i + seed * 999, two = opt.split && roll(id, 3, 9) < .3 && w > h * .9; for (const wrap of [0, -S]) { if (x + wrap > S || x + w + wrap < 0) continue; if (two) { const m = w * (.4 + .2 * roll(id, 4)); slab(g, x + wrap, q * h, m, h, id, opt); slab(g, x + wrap + m, q * h, w - m, h * .5, id + 40, opt); slab(g, x + wrap + m, q * h + h * .5, w - m, h * .5, id + 80, opt); } else slab(g, x + wrap, q * h, w, h, id, opt); } x += w; });
  }
}
function slabs() { const [c, g] = sheet(S); mortar(g, '#262330', 1); rows(g, 8, [125, 205], { gap: 5, round: 13, wob: 6, split: true }, 3); return c; }
function cobbles() { const [c, g] = sheet(S); mortar(g, '#211e2c', 2); rows(g, 13, [82, 118], { gap: 4.5, round: 24, wob: 6, pillow: 1 }, 5); return c; }
function marble() {                                              // four fields, two and two, framed; a small brass star where four meet
  const [c, g] = sheet(S), F = S / 2; mortar(g, '#1d1a28', 3);
  for (let i = 0; i < 4; i++) {
    const x = (i & 1) * F, y = (i >> 1) * F, dark = (i & 1) ^ (i >> 1), v = dark ? .30 : .64, w = dark ? -.55 : .35;
    g.save(); g.beginPath(); g.rect(x + 5, y + 5, F - 10, F - 10); g.clip(); g.fillStyle = tint(v, w); g.fillRect(x, y, F, F);
    for (let k = 0; k < 9; k++) { g.globalAlpha = .13; g.strokeStyle = tint(v * (k % 2 ? 1.5 : .6), w); g.lineWidth = 2 + 9 * roll(i, k, 1); g.beginPath(); let a = x + F * roll(i, k, 2), b = y - 10; g.moveTo(a, b); for (let q = 0; q < 7; q++) { const e = a + (roll(i, k, 10 + q) - .3) * 130, f = b + F / 6; g.quadraticCurveTo(a + 30, b + 20, e, f); a = e; b = f; } g.stroke(); } g.globalAlpha = 1;
    // the frame, and a second stone set into the middle
    for (const [d, t, tv, tw] of [[26, 4, dark ? .62 : .32, .2], [62, 16, dark ? .22 : .5, dark ? -.7 : .8], [62, 2.5, .8, .9]]) { g.strokeStyle = tint(tv, tw); g.lineWidth = t; g.strokeRect(x + d, y + d, F - d * 2, F - d * 2); }
    const m = F / 2, R = F * .27; g.translate(x + m, y + m); g.beginPath(); for (let q = 0; q < 8; q++) { const a = q / 8 * TAU, r = q % 2 ? R * .74 : R; g.lineTo(Math.sin(a) * r, Math.cos(a) * r); } g.closePath(); g.fillStyle = tint(dark ? .4 : .52, dark ? .5 : -.45); g.fill(); g.lineWidth = 5; g.strokeStyle = tint(dark ? .7 : .26, .5); g.stroke();
    g.restore(); g.strokeStyle = tint(.86, .1); g.globalAlpha = .4; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 7, y + F - 8); g.lineTo(x + 7, y + 7); g.lineTo(x + F - 8, y + 7); g.stroke(); g.globalAlpha = 1;
  }
  for (const [x, y] of [[0, 0], [F, 0], [S, 0], [0, F], [F, F], [S, F], [0, S], [F, S], [S, S]]) { g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillStyle = tint(.16, -.3); g.fillRect(-46, -46, 92, 92); g.fillStyle = tint(.62, 1.1); g.fillRect(-36, -36, 72, 72); g.fillStyle = tint(.3, -.8); g.fillRect(-26, -26, 52, 52); g.restore(); g.fillStyle = tint(.8, 1.2); g.beginPath(); for (let q = 0; q < 16; q++) { const a = q / 16 * TAU, r = q % 2 ? 9 : 26; g.lineTo(x + Math.sin(a) * r, y + Math.cos(a) * r); } g.fill(); }
  return c;
}
// wild ground: red = short grass, green = grit and small stones, blue = heather and moss. Only light and dark, the color comes from the paint
function turf() {
  const [c, g] = sheet(S), put = (ch, v) => `rgb(${ch === 0 ? v : 0},${ch === 1 ? v : 0},${ch === 2 ? v : 0})`; g.fillStyle = 'rgb(118,118,118)'; g.fillRect(0, 0, S, S); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  const both = (x, y, fn) => { for (const a of [0, S, -S]) for (const b of [0, S, -S]) if (x + a > -60 && x + a < S + 60 && y + b > -60 && y + b < S + 60) { g.save(); g.translate(x + a, y + b); fn(); g.restore(); } };
  const dark = fn => { g.globalCompositeOperation = 'difference'; fn(); g.globalCompositeOperation = 'lighter'; };
  for (let i = 0; i < 5200; i++) { const x = roll(i, 1, 1) * S, y = roll(i, 2, 1) * S, l = 12 + 22 * roll(i, 3), t = (roll(i, 4) - .5) * 18, v = 24 + 64 * roll(i, 5), draw = () => both(x, y, () => { g.strokeStyle = put(0, v | 0); g.lineWidth = 2 + 2.4 * roll(i, 6); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(t * .2, -l * .6, t, -l); g.stroke(); }); i % 3 ? draw() : dark(draw); }
  for (let i = 0; i < 1500; i++) { const x = roll(i, 1, 2) * S, y = roll(i, 2, 2) * S, r = 2 + 11 * roll(i, 3, 2) ** 3; dark(() => both(x + 2, y + 3, () => { g.fillStyle = put(1, 60); g.beginPath(); g.ellipse(0, 0, r * 1.2, r * .9, 0, 0, TAU); g.fill(); })); both(x, y, () => { g.fillStyle = put(1, 50 + 60 * roll(i, 4, 2) | 0); g.beginPath(); g.ellipse(0, 0, r * 1.15, r * .8, roll(i, 5, 2) * 3, 0, TAU); g.fill(); }); }
  for (let i = 0; i < 3800; i++) { const x = roll(i, 1, 3) * S, y = roll(i, 2, 3) * S, r = 3 + 6 * roll(i, 3, 3), draw = () => both(x, y, () => { g.fillStyle = put(2, 22 + 60 * roll(i, 4, 3) | 0); for (let q = 0; q < 3; q++) { g.beginPath(); g.ellipse(r * Math.sin(q * 2.1 + i), r * Math.cos(q * 2.1 + i), r * .8, r * .5, q + i, 0, TAU); g.fill(); } }); i % 3 ? draw() : dark(draw); }
  return c;
}
export const pictures = { slabs, cobbles, marble, turf };      // for tests
// ---------- lantern light on the ground ----------
export function lightPicture(land) {
  const [x0, z0, x1, z1] = land.bounds, k = 2.6, [c, g] = sheet(Math.round((x1 - x0) * k), Math.round((z1 - z0) * k)); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'lighter';
  for (const [x, z, r, col, power = 1] of land.lamps) {
    const sea = col && parseInt(col.slice(1, 3), 16) < 140, R = r * 1.25 * k, px = (x - x0) * k, pz = (z - z0) * k, f = g.createRadialGradient(px, pz, 0, px, pz, R), q = a => sea ? `rgba(0,${a * 255 * power | 0},0,1)` : `rgba(${a * 255 * power | 0},0,0,1)`;
    f.addColorStop(0, q(.86)); f.addColorStop(.16, q(.70)); f.addColorStop(.36, q(.40)); f.addColorStop(.6, q(.16)); f.addColorStop(.82, q(.04)); f.addColorStop(1, q(0)); g.fillStyle = f; g.fillRect(px - R, pz - R, R * 2, R * 2);
  }
  const t = texture(c); t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t;
}
let kept = null;
export function paving(land) {
  return kept ??= { slabs: { value: texture(slabs(), true) }, cobbles: { value: texture(cobbles(), true) }, marble: { value: texture(marble(), true) }, turf: { value: texture(turf(), true) }, light: { value: lightPicture(land) }, area: { value: new THREE.Vector4(land.bounds[0], land.bounds[1], 1 / (land.bounds[2] - land.bounds[0]), 1 / (land.bounds[3] - land.bounds[1])) } };
}
export const paveUniforms = (sh, p) => Object.assign(sh.uniforms, { pSlabs: p.slabs, pCobbles: p.cobbles, pMarble: p.marble, pTurf: p.turf, pLight: p.light, pArea: p.area });
export const LIGHT = 'uniform sampler2D pLight; uniform vec4 pArea; vec2 lanterns(vec3 p){ vec2 u=(p.xz-pArea.xy)*pArea.zw; return texture2D(pLight,vec2(u.x,1.-u.y)).rg; }\n';

// ---------- the round mosaics: one picture, one mesh ----------
export function mosaics(land, H, make) {
  const list = land.inlays || []; if (!list.length) return null; const n = Math.ceil(Math.sqrt(list.length)), C = Math.floor(2048 / n), [c, g] = sheet(2048), P = [], N = [], U = [], V = [];
  list.forEach((m, i) => {
    const cx = (i % n + .5) * C, cy = ((i / n | 0) + .5) * C, R = C / 2 - 5, [pale, deep, cream, gold] = m.colors, red = m.red || '#c8404c'; g.save(); g.translate(cx, cy); g.scale(R, R); g.lineJoin = 'round';
    const disc = (r, col) => { g.fillStyle = col; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); }, band = (r, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); };
    disc(1, '#231a30'); disc(.985, deep); band(.955, .022, gold);
    for (let k = 0; k < 72; k++) { const a = k / 72 * TAU; g.save(); g.rotate(a); g.translate(0, -.905); g.rotate(.5); g.fillStyle = k % 2 ? red : cream; g.beginPath(); g.ellipse(0, 0, .046, .021, 0, 0, TAU); g.fill(); g.restore(); }            // the rope that runs round it
    band(.853, .012, gold); disc(.845, pale);
    for (let k = 0; k < 40; k++) { const a = k / 40 * TAU, b = (k + 1) / 40 * TAU; g.fillStyle = [cream, pale][k % 2]; g.beginPath(); g.arc(0, 0, .835, a, b); g.arc(0, 0, .70, b, a, true); g.fill(); g.strokeStyle = '#2a2036'; g.lineWidth = .006; g.stroke(); g.save(); g.rotate((a + b) / 2 + Math.PI / 2); g.strokeStyle = deep; g.lineWidth = .014; g.beginPath(); g.arc(-.022, -.765, .026, Math.PI, 0); g.arc(.03, -.765, .026, Math.PI, 0, true); g.stroke(); g.restore(); }      // waves
    band(.695, .014, '#2a2036'); disc(.685, deep);
    const pts = m.points || 12; for (const [r, w, A, B, off] of [[.66, .085, '#8f86b4', '#6a5f98', .5], [.67, .11, gold, '#7a4a3a', 0]]) for (let k = 0; k < pts; k++) { g.save(); g.rotate((k + off) / pts * TAU); const long = off ? r * .8 : k % 2 ? r * .86 : r; for (const [s, col] of [[-1, A], [1, B]]) { g.fillStyle = col; g.beginPath(); g.moveTo(0, -long); g.lineTo(s * w * .9, -.27); g.lineTo(0, -.18); g.closePath(); g.fill(); } g.strokeStyle = '#2a2036'; g.lineWidth = .006; g.beginPath(); g.moveTo(-w * .9, -.27); g.lineTo(0, -long); g.lineTo(w * .9, -.27); g.stroke(); g.restore(); }
    disc(.27, '#2a2036'); disc(.255, cream); band(.225, .02, gold); disc(.20, red); g.fillStyle = '#e8705c'; g.beginPath(); g.arc(-.03, -.03, .15, 0, TAU); g.fill(); for (const [x, y, r] of [[.05, .06, .045], [-.08, .03, .03], [.0, -.09, .035]]) { g.fillStyle = '#a82c40'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
    // cut from small stones: joints, and every stone a little lighter or darker
    for (const [a, b, k] of [[.27, .42, 26], [.42, .56, 34], [.56, .69, 44]]) for (let q = 0; q < k; q++) { const u = q / k * TAU, v = (q + 1) / k * TAU, t = roll(q, k, i); g.beginPath(); g.arc(0, 0, b, u, v); g.arc(0, 0, a, v, u, true); g.closePath(); g.globalAlpha = Math.abs(t - .5) * .5; g.fillStyle = t > .5 ? '#fff' : '#000'; g.fill(); g.globalAlpha = .4; g.strokeStyle = '#1d1628'; g.lineWidth = .005; g.stroke(); }
    g.globalAlpha = 1; g.restore();
    const y = H.groundAt(m.x, m.z) + .03, K = 48; for (let k = 0; k < K; k++) for (const [r, a] of [[0, 0], [1, (k + 1) / K * TAU], [1, k / K * TAU]]) { const u = Math.sin(a) * r, v = Math.cos(a) * r; P.push(m.x + u * m.r, y, m.z + v * m.r); N.push(0, 1, 0); U.push((cx + u * R) / 2048, 1 - (cy + v * R) / 2048); V.push(9, 1, 0); }
  });
  const G = new THREE.BufferGeometry(); for (const [k, a, s] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2], ['paving', V, 3]]) G.setAttribute(k, new THREE.Float32BufferAttribute(a, s)); G.computeBoundingSphere();
  // seen from above the corners run the other way round
  G.setIndex(Array.from({ length: P.length / 3 }, (_, i) => i % 3 === 1 ? i + 1 : i % 3 === 2 ? i - 1 : i)); const map = texture(c); map.colorSpace = THREE.SRGBColorSpace; const o = new THREE.Mesh(G, make(map)); o.material.side = THREE.DoubleSide; o.receiveShadow = true; o.userData.painted = true; o.name = 'mosaics'; return o;
}
