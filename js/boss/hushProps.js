// THE HUSH'S PROPS: what in her fight belongs to the room, and what hangs on her.
//   pillars   tall blocks of pale ice near the walls, real colliders. Her cuts go through them: the upper part slides off and breaks, the
//             stump stays until the next phase. Where they stand: ZONE.hushRoom ({ pillars: [[x, z]] }), else HUSH_ROOM in js/data/hush.js
//   feathers  the feathers of Falling Feathers: they rise off her, hang, fall and stand in the floor. Those near her shine
//   mantle    nine feathers: a train down her back. In phase 2 five of them stand up behind her shoulders, in phase 3 all nine. On her chest bone
//   back      the pale light that stands behind her (K.back)
//   prints    her footprints in the frost
// Everything of one kind is one mesh (js/boss/oneMesh.js). Rules live in js/boss/hush.js, colors in HUSH_LOOK (js/data/hush.js).
import * as THREE from 'three';
import { toonOf } from '../core.js';
import { herd, merged } from './oneMesh.js';
import { NOISE } from '../fx/lookKit.js';
import { HUSH_LOOK as LOOK } from '../data/hush.js';

const toon = (map, glow = .16) => toonOf(new THREE.MeshStandardMaterial({ color: '#ffffff', map: map || null, roughness: .5, emissive: '#6f9be8', emissiveIntensity: glow, vertexColors: true }));
const hex = c => new THREE.Color(c).toArray(), mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), sat = x => Math.max(0, Math.min(1, x)), ease = x => 1 - (1 - sat(x)) ** 3;
const rnd = s => { let a = s; return () => (a = (a * 16807) % 2147483647) / 2147483647; };

// the picture on it: dark at the quill, blue, then pale at the point; barbs in strokes, light in the shaft
let plumeMap = null;
function paintPlume() {
  if (plumeMap) return plumeMap; const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d'), r = rnd(77), B = LOOK.black; g.lineCap = 'round';
  const q = g.createLinearGradient(0, 0, 0, 512); for (const [k, v] of [[0, B.root], [.30, '#141656'], [.62, B.mid], [.80, '#2f74d8'], [.93, B.tip], [1, '#d8f8ff']]) q.addColorStop(k, v); g.fillStyle = q; g.fillRect(0, 0, 256, 512);      // top of the picture = quill
  for (const s of [-1, 1]) for (let i = 0; i < 120; i++) { const y = -120 + i * 5.2 + r() * 5, L = 122, d = 118 + r() * 34; g.strokeStyle = i % 11 === 0 ? 'rgba(6,6,34,.55)' : i % 2 ? 'rgba(70,120,230,.16)' : 'rgba(14,18,84,.45)'; g.lineWidth = i % 11 === 0 ? 3 : 1 + r() * 1.8; g.beginPath(); g.moveTo(128, y); g.quadraticCurveTo(128 + s * L * .62, y + d * .28, 128 + s * L, y + d); g.stroke(); }
  // one side of a feather catches the light, the other lies in the shade
  for (const [x0, x1, c0, c1] of [[0, 128, 'rgba(60,120,255,.34)', 'rgba(60,120,255,.05)'], [128, 256, 'rgba(4,4,30,.50)', 'rgba(4,4,30,.18)']]) { const e = g.createLinearGradient(x0, 0, x1, 0); e.addColorStop(0, c0); e.addColorStop(1, c1); g.fillStyle = e; g.fillRect(x0, 0, 128, 512); }
  for (const s of [0, 1]) { const e = g.createLinearGradient(s ? 256 : 0, 0, s ? 226 : 30, 0); e.addColorStop(0, 'rgba(90,180,255,.42)'); e.addColorStop(1, 'rgba(110,210,255,0)'); g.fillStyle = e; g.fillRect(s ? 226 : 0, 0, 30, 512); }
  for (const [w, col] of [[12, 'rgba(50,150,255,.30)'], [5, 'rgba(110,205,255,.62)'], [1.5, '#c8f2ff']]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 490); g.stroke(); }
  plumeMap = new THREE.CanvasTexture(c); plumeMap.colorSpace = THREE.SRGBColorSpace; return plumeMap;
}
const plumePaint = glow => { const map = paintPlume(), m = toonOf(new THREE.MeshStandardMaterial({ color: '#ffffff', map, emissive: '#ffffff', emissiveIntensity: glow })); m.emissiveMap = map; return m; };
// ---------- one ice feather: point down at 0, quill up at 1. A raised spine, notched edges, dark at the quill, pale at the point ----------
function featherShape() {
  const at = [[0, 0], [.05, .034], [.13, .056], [.24, .069], [.36, .075], [.44, .076], [.46, .058], [.60, .072], [.74, .064], [.86, .040], [.93, .015], [1, .007]], pos = [];
  const tri = (a, b, c) => { for (const [p] of [a, b, c]) pos.push(...p); };
  for (const side of [-1, 1]) for (const f of [-1, 1]) for (let i = 0; i < at.length - 1; i++) {
    const [y0, w0] = at[i], [y1, w1] = at[i + 1], s0 = [[0, y0, f * .030 * Math.sin(Math.PI * Math.min(1, y0 + .1))], .62 * (1 - y0)], s1 = [[0, y1, f * .030 * Math.sin(Math.PI * Math.min(1, y1 + .1))], .62 * (1 - y1)], e0 = [[side * w0, y0, 0], side > 0 ? .10 : .34], e1 = [[side * w1, y1, 0], side > 0 ? .10 : .34], out = side * f > 0;
    if (out) { tri(s0, e0, s1); tri(e0, e1, s1); } else { tri(s0, s1, e0); tri(e0, s1, e1); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(Array.from({ length: pos.length / 3 }, (_, i) => [.5 + pos[i * 3] / .20, pos[i * 3 + 1]]).flat(), 2)); g.computeVertexNormals(); return g;
}
// ---------- a block of ice: a leaning, faceted column. from / to = the part of it between two slanted planes (0 to 1) ----------
const TALL = 4.3, CUT = .30;   // where her blade goes through, as a share of its height
function blockShape(from, to) {
  const I = LOOK.ice, r = rnd(23), n = 7, levels = [[0, 1.16], [.10, .98], [.38, .90], [.66, .80], [.86, .62], [1, .10]], ring = levels.map(([y, w], i) => Array.from({ length: n }, (_, j) => { const a = j / n * 6.283 + i * .11, k = w * (.88 + .24 * r()); return [Math.sin(a) * k + y * .14, y, Math.cos(a) * k]; }));
  // a slanted plane at the height u: every corner of the cut lies on it
  const slab = u => Array.from({ length: n }, (_, j) => { let i = 0; const lean = q => u + .085 * q[0] * (u > .02 && u < .98 ? 1 : 0); while (i < levels.length - 2 && ring[i + 1][j][1] < lean(ring[i + 1][j])) i++; const a = ring[i][j], b = ring[i + 1][j], k = sat((lean(a) - a[1]) / (b[1] - a[1] || 1)); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; });
  const rows = [slab(from), ...ring.filter((_, i) => levels[i][0] > from + .06 && levels[i][0] < to - .06), slab(to)], pos = [], col = [], c = [hex(I.light), hex(I.mid), hex(I.deep), hex(I.dark)];
  const shade = (p, k) => { const y = p[1], a = mix(c[2], c[1], sat(y * 1.5)), b = mix(a, c[0], sat((y - .35) * 1.1)); return mix(b, k < .5 ? c[3] : c[0], Math.abs(k - .5) * .9); };
  const tri = (a, b, d, k, flat) => { for (const p of [a, b, d]) { pos.push(p[0], p[1] * TALL, p[2]); col.push(...(flat || shade(p, k))); } };
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n; j++) { const q = (j + 1) % n, k = r(); tri(rows[i][j], rows[i][q], rows[i + 1][j], k); tri(rows[i][q], rows[i + 1][q], rows[i + 1][j], sat(k + .18)); }
  const lid = (row, up, light) => { const m = row.reduce((a, p) => a.map((v, i) => v + p[i] / n), [0, 0, 0]); for (let j = 0; j < n; j++) { const q = (j + 1) % n, k = light ? mix(hex('#ffffff'), c[0], j % 2 * .8) : null; if (up) tri(m, row[j], row[q], .8, k); else tri(m, row[q], row[j], .3, k); } };
  if (to < 1) lid(rows.at(-1), true, true); else lid(rows.at(-1), true); if (from > 0) lid(rows[0], false, true);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.computeVertexNormals(); return g;
}
// ---------- one print of her shoe: sole and heel melted dark into a patch of frost ferns ----------
let printMap = null;
function paintPrint() {
  if (printMap) return printMap; const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), r = rnd(9); g.translate(128, 128); g.lineCap = 'round';
  const fern = (x, y, a, L, w, d) => { g.strokeStyle = `rgba(236,250,255,${.35 + r() * .5})`; g.lineWidth = w; const X = x + Math.cos(a) * L, Y = y + Math.sin(a) * L; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); if (d) for (let i = 1; i < 5; i++) for (const s of [-1, 1]) fern(x + (X - x) * i / 5, y + (Y - y) * i / 5, a + s * .9, L * .34 * (1 - i / 7), w * .6, d - 1); };
  const q = g.createRadialGradient(0, 0, 10, 0, 0, 118); q.addColorStop(0, 'rgba(205,238,255,.85)'); q.addColorStop(.55, 'rgba(190,228,255,.45)'); q.addColorStop(1, 'rgba(190,228,255,0)'); g.fillStyle = q; g.fillRect(-128, -128, 256, 256);
  for (let i = 0; i < 15; i++) { const a = i / 15 * 6.283 + r() * .2; fern(Math.cos(a) * 34, Math.sin(a) * 40, a, 52 + r() * 26, 4.5, 2); }
  const sole = () => { g.beginPath(); g.moveTo(0, -74); g.bezierCurveTo(24, -52, 27, -16, 13, 14); g.bezierCurveTo(8, 22, -8, 22, -13, 14); g.bezierCurveTo(-27, -16, -24, -52, 0, -74); g.closePath(); }, heel = () => { g.beginPath(); g.ellipse(0, 52, 10, 13, 0, 0, 7); };
  for (const f of [sole, heel]) { f(); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 9; g.stroke(); g.fillStyle = '#1b1c58'; g.fill(); f(); g.save(); g.clip(); g.strokeStyle = 'rgba(96,150,240,.9)'; g.lineWidth = 7; g.translate(2, 4); f(); g.stroke(); g.restore(); }
  printMap = new THREE.CanvasTexture(c); printMap.colorSpace = THREE.SRGBColorSpace; return printMap;
}

// ---------- the frozen mirror she stands on: pale ice, feathers of frost that point outward, deep cracks, a torn edge ----------
let mirrorMap = null;
function paintMirror() {
  if (mirrorMap) return mirrorMap; const S = 1536, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), r = rnd(31), m = S / 2, TAU = 6.2832; g.translate(m, m); g.lineCap = g.lineJoin = 'round';
  // no hard edge: the pale ice thins out into long strokes of frost, like breath on a window
  const bay = a => .80 + .045 * Math.sin(a * 3 + 1) + .035 * Math.sin(a * 7 + 2) + .02 * Math.sin(a * 13), shape = () => { g.beginPath(); for (let i = 0; i <= 120; i++) { const a = i / 120 * TAU, k = m * bay(a); g.lineTo(Math.cos(a) * k, Math.sin(a) * k); } g.closePath(); };
  const strokes = n => { for (let i = 0; i < n; i++) { const a = r() * TAU, k = bay(a), d0 = m * (k - .16 * r()), d1 = m * Math.min(.99, k + .02 + .20 * r() * r()), w = 3 + r() * 13, q = g.createLinearGradient(Math.cos(a) * d0, Math.sin(a) * d0, Math.cos(a) * d1, Math.sin(a) * d1); q.addColorStop(0, i % 3 ? 'rgba(44,84,166,.60)' : 'rgba(74,122,196,.55)'); q.addColorStop(1, 'rgba(40,78,160,0)'); g.fillStyle = q; const b = a + (r() - .5) * .10; const di = d0 - m * (.05 + .08 * r()); g.beginPath(); g.moveTo(Math.cos(a) * di, Math.sin(a) * di); g.lineTo(Math.cos(a) * d0 - Math.sin(a) * w, Math.sin(a) * d0 + Math.cos(a) * w); g.lineTo(Math.cos(b) * d1, Math.sin(b) * d1); g.lineTo(Math.cos(a) * d0 + Math.sin(a) * w, Math.sin(a) * d0 - Math.cos(a) * w); g.closePath(); g.fill(); } }; strokes(500);
  shape(); const q = g.createRadialGradient(0, 0, 30, 0, 0, m * .86); q.addColorStop(0, '#10206a'); q.addColorStop(.40, '#162a7a'); q.addColorStop(.78, '#1d3a90'); q.addColorStop(1, '#2a529f'); g.fillStyle = q; g.fill(); g.save(); shape(); g.clip();
  // plates of ice, each its own shade
  for (let i = 0; i < 190; i++) { const a = r() * TAU, d = Math.sqrt(r()) * m, R = 40 + r() * 130, n = 4 + Math.floor(r() * 3), k = r() * TAU; g.globalAlpha = .07 + r() * .13; g.fillStyle = ['#3a64b8', '#0a1450', '#1c3a92', '#2a55a8'][i % 4]; g.beginPath(); for (let j = 0; j < n; j++) { const b = k + j / n * TAU, e = R * (.6 + r() * .5); g[j ? 'lineTo' : 'moveTo'](Math.cos(a) * d + Math.cos(b) * e, Math.sin(a) * d + Math.sin(b) * e * .8); } g.closePath(); g.fill(); } g.globalAlpha = 1;
  // strokes of the brush, outward
  for (let i = 0; i < 420; i++) { const a = r() * TAU, d = 60 + r() * m * .8, L = 40 + r() * 130, w = 2 + r() * 6, b = a + (r() - .5) * .25, x = Math.cos(a) * d, y = Math.sin(a) * d; g.globalAlpha = .10 + r() * .20; g.fillStyle = r() < .5 ? '#2f58ae' : '#0c1a5a'; g.beginPath(); g.moveTo(x - Math.sin(a) * w, y + Math.cos(a) * w); g.quadraticCurveTo(x + Math.cos(b) * L * .5, y + Math.sin(b) * L * .5, x + Math.cos(b) * L, y + Math.sin(b) * L); g.lineTo(x + Math.sin(a) * w, y - Math.cos(a) * w); g.closePath(); g.fill(); } g.globalAlpha = 1;
  // twelve great feathers of frost around the middle
  const feather = (L, W, tone) => { const e = s => { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(s * W, L * .30, s * W * .75, L * .62); g.quadraticCurveTo(s * W * .4, L * .88, 0, L); g.closePath(); }; for (const s of [-1, 1]) { e(s); const f = g.createLinearGradient(0, 0, 0, L); f.addColorStop(0, s < 0 ? '#14277a' : '#101f66'); f.addColorStop(.6, s < 0 ? '#1f3f98' : '#183384'); f.addColorStop(1, '#3a68b4'); g.globalAlpha = tone; g.fillStyle = f; g.fill(); } g.globalAlpha = Math.min(1, tone + .2);
    for (const s of [-1, 1]) for (let i = 1; i < 15; i++) { const y = L * i / 16, w = W * Math.sin(Math.PI * Math.min(.98, i / 16 + .08)) * .85; g.strokeStyle = i % 4 === 0 ? '#0a1450' : '#3f6fbc'; g.lineWidth = i % 4 === 0 ? 4 : 2.5; g.beginPath(); g.moveTo(0, y - 10); g.quadraticCurveTo(s * w * .6, y + L * .05, s * w, y + L * .24); g.stroke(); } g.strokeStyle = '#4f80c8'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, L * .97); g.stroke(); g.globalAlpha = 1; };
  for (const [n, d, L, W, t, o] of [[12, 330, 330, 74, .62, 0], [12, 190, 210, 50, .72, .5]]) for (let i = 0; i < n; i++) { g.save(); g.rotate((i + o) / n * TAU); g.translate(0, d); feather(L, W, t); g.restore(); }
  // the deep in the middle: dark water under clear ice, fading outward in brush strokes
  const eye = g.createRadialGradient(0, 0, 10, 0, 0, 230); eye.addColorStop(0, 'rgba(9,16,64,.9)'); eye.addColorStop(.55, 'rgba(11,22,80,.7)'); eye.addColorStop(1, 'rgba(12,24,84,0)'); g.fillStyle = eye; g.beginPath(); g.arc(0, 0, 230, 0, 7); g.fill();
  for (let i = 0; i < 120; i++) { const a = r() * TAU, d = 90 + r() * 120; g.globalAlpha = .12 + r() * .25; g.strokeStyle = r() < .5 ? '#0c1858' : '#33599f'; g.lineWidth = 2 + r() * 7; g.beginPath(); g.arc(0, 0, d, a, a + .1 + r() * .5); g.stroke(); } g.globalAlpha = 1;
  const crack = (x, y, a, L, w, d) => { const pts = [[x, y]]; let X = x, Y = y; for (let i = 0; i < 9; i++) { a += (r() - .5) * .7; X += Math.cos(a) * L / 9; Y += Math.sin(a) * L / 9; pts.push([X, Y]); if (d && r() < .4) crack(X, Y, a + (r() < .5 ? -1 : 1) * (.5 + r() * .5), L * .35, w * .5, d - 1); } for (const [col, o, k] of [['#3c69b2', 3, 1.4], ['#060b32', 0, 1]]) { g.strokeStyle = col; for (let i = 1; i < pts.length; i++) { g.lineWidth = Math.max(1, w * k * (1 - i / 10)); g.beginPath(); g.moveTo(pts[i - 1][0] + o, pts[i - 1][1] + o); g.lineTo(pts[i][0] + o, pts[i][1] + o); g.stroke(); } } };
  for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + r() * .4; crack(Math.cos(a) * 150, Math.sin(a) * 150, a, 380 + r() * 220, 10, 2); }
  g.restore(); strokes(900);   // again over the edge, so nothing looks cut out
  { const [tone, k] = LOOK.ice.frost; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = k; g.fillStyle = tone; g.fillRect(0, 0, S, S); }   // frosted and gray, so a black-blue huntress, the hero and the rose warnings stand out
  mirrorMap = new THREE.CanvasTexture(c); mirrorMap.colorSpace = THREE.SRGBColorSpace; mirrorMap.anisotropy = 8; return mirrorMap;
}

const NMAX = 19, PMAX = 40, BP = new THREE.Vector3(), BS = new THREE.Vector3(), BQ = new THREE.Quaternion(), BY = new THREE.Vector3(0, 1, 0);
export function hushProps({ scene, groundY, circles, burst, sfx, room, K }) {
  const pose = new THREE.Object3D(), pale = new THREE.Color(.85, 1.15, 1.4), pillars = [], falling = [], prints = [], spots = room();
  let built = false, mirror = null, aura = null, back = null, backOn = 0, auraOn = 0, whole = null, stump = null, upper = null, bits = null, plumes = null, shine = null, steps = null, mantle = null, t = 0;

  function build() {
    if (built) return; built = true; const n = spots.pillars.length, ice = toon(null, .10);
    whole = herd(scene, blockShape(0, 1), ice, n, .035); stump = herd(scene, blockShape(0, CUT), ice, n, .035); upper = herd(scene, blockShape(CUT, 1), ice, n, .035);
    bits = herd(scene, merged([[new THREE.OctahedronGeometry(.34, 0).scale(.7, 1.25, .8), LOOK.ice.mid]]), toon(null, .22), n * 9, .025);
    if (spots.floor) { const [x, z, rad] = spots.floor, map = paintMirror(); mirror = new THREE.Mesh(new THREE.PlaneGeometry(rad * 2, rad * 2).rotateX(-Math.PI / 2), toonOf(new THREE.MeshStandardMaterial({ color: '#9fb0e0', map, emissive: '#ffffff', emissiveIntensity: .30, transparent: true, depthWrite: false }))); mirror.material.emissiveMap = map; mirror.position.set(x, groundY(x, z) + .035, z); mirror.renderOrder = -.6; mirror.receiveShadow = true; scene.add(mirror); }
    // the cold that runs off her: nothing in phase 1, a thin breath in phase 2, a flood over the floor in phase 3
    aura = new THREE.Mesh(new THREE.PlaneGeometry(9, 9).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: { t: { value: 0 }, on: { value: 0 } }, vertexShader: 'varying vec2 p; void main(){ p=position.xz/4.5; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec2 p; uniform float t,on; ${NOISE} void main(){ float r=length(p), g=atan(p.x,p.y), k=min(1.,on), full=clamp(on-1.,0.,1.); float bend=g+.55*sin(r*2.6-t*.35); float a1=n(vec2(bend*3.,r*3.2-t*.9)), a2=n(vec2(bend*9.,r*3.4-t*1.7)), a3=n(vec2(bend*24.,r*7.-t*2.6)); float reach=.56+.38*full, edge=smoothstep(reach,reach-.30,r+.42*(a1-.5)+.16*(a2-.5)); float w=a2*.6+a3*.4, strokes=smoothstep(.54,.70,w)*smoothstep(.10,.26,r); vec3 c=mix(vec3(.008,.012,.10),vec3(.02,.06,.36),a1); c=mix(c,vec3(.24,.66,1.10),strokes*.9); c=mix(c,vec3(.74,.94,1.05),smoothstep(.70,.82,w)*smoothstep(.10,.26,r)); float rimm=smoothstep(.0,.35,edge)*(1.-smoothstep(.35,.8,edge)); c=mix(c,vec3(.50,.86,1.08),rimm*.75); float al=edge*(.70+.25*strokes)*k*(.74+.26*full); if(al<.01) discard; gl_FragColor=vec4(c,al);
        #include <colorspace_fragment>
      }` })); aura.renderOrder = 1.5; aura.visible = false; aura.frustumCulled = false; scene.add(aura);
    // the light that stands behind her: always on the far side of her as the camera sees it, so her black shape is cut out of it
    back = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: { t: { value: 0 }, on: { value: 0 }, wild: { value: 0 }, floor_: { value: 0 } }, vertexShader: 'varying vec2 p; varying float up; uniform float floor_; void main(){ p=uv*2.-1.; up=(modelMatrix*vec4(position,1.)).y-floor_; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec2 p; varying float up; uniform float t,on,wild; ${NOISE} void main(){ float r=length(p), g=atan(p.x,p.y); float a1=n(vec2(g*2.2+3.,r*2.4-t*.5)), a2=n(vec2(g*8.+1.,r*3.-t*.9)), a3=n(vec2(g*21.,r*4.-t*1.3)); float reach=.74+.24*(a1-.5)+(.10+.16*wild)*(a2-.5), soft=1.-smoothstep(reach*.25,reach,r); float ray=smoothstep(.50,.72,a2*.6+a3*.4)*(1.-smoothstep(.45,.98,r)); vec3 c=mix(vec3(.10,.50,1.02),vec3(.46,.86,1.06),clamp(soft*.8+ray*.35,0.,1.)); float al=clamp(soft*.80+ray*(.22+.34*wild),0.,1.)*on*smoothstep(.2,3.2,up); if(al<.01) discard; gl_FragColor=vec4(c,al);
        #include <colorspace_fragment>
      }` })); back.renderOrder = 1.6; back.visible = false; back.frustumCulled = false; scene.add(back);
    back.onBeforeRender = (r_, s_, cam) => { const u = back.userData; BP.set(u.x - cam.position.x, 0, u.z - cam.position.z).normalize(); BQ.setFromAxisAngle(BY, Math.atan2(-BP.x, -BP.z)); BP.multiplyScalar(1.5); BP.x += u.x; BP.z += u.z; BP.y = u.y; back.matrixWorld.compose(BP, BQ, BS.set(u.w, u.h, 1)); back.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse, back.matrixWorld); };
    const shape = featherShape(); plumes = herd(scene, shape, plumePaint(.38), NMAX, .012);
    // the shine around a feather that can be sent back: a tall soft flame of gold and white, one card each that turns to the camera
    shine = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.9, 3.1).translate(0, 1.62, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, uniforms: { t: { value: 0 } },
      vertexShader: 'varying vec2 q; varying float on; uniform float t; void main(){ q=uv*2.-1.; vec4 o=instanceMatrix*vec4(0.,0.,0.,1.); on=length(instanceMatrix[0].xyz); vec4 v=viewMatrix*o; vec3 up=(viewMatrix*vec4(0.,1.,0.,0.)).xyz; v.xyz+=vec3(1.,0.,0.)*position.x*step(.01,on)+up*position.y*step(.01,on); gl_Position=projectionMatrix*v; }',
      fragmentShader: `varying vec2 q; varying float on; uniform float t; void main(){ vec2 p=vec2(q.x,q.y+.25); float r=length(p*vec2(1.25,.82)), beat=.82+.18*sin(t*7.); float halo=pow(max(0.,1.-r),1.3); vec2 s=vec2(q.x,q.y-.55); float x=abs(s.x),y=abs(s.y), star=max(smoothstep(.13*(1.-y*1.5),0.,x)*step(y,.66),smoothstep(.12*(1.-x*1.7),0.,y)*step(x,.58)); vec3 c=mix(vec3(1.25,.72,.14),vec3(1.4,1.2,.72),clamp(star+halo*.5,0.,1.)); float a=clamp(halo*.55+star*1.25,0.,1.)*beat*min(1.,on)*smoothstep(1.,.62,abs(q.x))*smoothstep(1.,.70,abs(q.y)); if(a<.01) discard; gl_FragColor=vec4(c,a);
        #include <colorspace_fragment>
      }` }), NMAX); shine.frustumCulled = false; shine.renderOrder = 6; scene.add(shine);
    steps = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.5, 1.5).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: paintPrint(), transparent: true, depthWrite: false, toneMapped: false }), PMAX); steps.frustumCulled = false; steps.renderOrder = 1; scene.add(steps);
    const none = new THREE.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < NMAX; i++) shine.setMatrixAt(i, none); for (let i = 0; i < PMAX; i++) steps.setMatrixAt(i, none);
    // the mantle: root at the origin, points outward along +y
    mantle = herd(null, shape.clone().translate(0, -1, 0).rotateZ(Math.PI), plumePaint(.24), 24, .008); mantle.on = 0; mantle.goal = 0; mantle.body.castShadow = false; for (const m of mantle.all) m.visible = false;
    for (const m of [...bits.all, ...upper.all, ...stump.all]) m.visible = false;
  }

  // ---------- the pillars ----------
  function pillarsUp(quick) {
    build(); if (mirror) mirror.visible = true; spots.pillars.forEach(([x, z], i) => {
      const old = pillars.find(p => p.spot === i); if (old && !old.cut) return; if (old) { drop(old); pillars.splice(pillars.indexOf(old), 1); }
      const p = { x, z, r: 1.02, spot: i, y: groundY(x, z) - .05, turn: i * 1.9 + .6, size: .92 + (i % 3) * .10, t: quick ? 9 : -i * .08, cut: false }; p.collider = { x, z, r: p.r }; circles.push(p.collider); pillars.push(p); if (!quick) { burst(x, .4, z, pale, 12); }
    }); if (!quick) sfx('hushGrow');
  }
  function drop(p) { const i = circles.indexOf(p.collider); if (i >= 0) circles.splice(i, 1); whole.hide(p.spot); stump.hide(p.spot); upper.hide(p.spot); for (let j = 0; j < 9; j++) bits.hide(p.spot * 9 + j); }
  // a cut along this line: every pillar it touches loses its upper part, which slides off to the side the blade went
  function cut(x, z, ang, len, wide) {
    const ux = Math.sin(ang), uz = Math.cos(ang); let any = 0;
    for (const p of pillars) { if (p.cut) continue; const s = (p.x - x) * ux + (p.z - z) * uz, off = (p.x - x) * uz - (p.z - z) * ux; if (s < -1 || s > len + 1 || Math.abs(off) > wide / 2 + .8) continue; p.cut = true; p.t = -Math.max(0, s) / 90; p.way = ang + (off > 0 ? .9 : -.9); any++; }
    if (any) sfx('hushPillar'); return any;
  }
  const PM = (p, dx = 0, dy = 0, dz = 0, rx = 0, rz = 0, k = 1) => { pose.position.set(p.x + dx, p.y + dy, p.z + dz); pose.rotation.set(rx, p.turn, rz, 'YXZ'); pose.scale.set(p.size, p.size * k, p.size); pose.updateMatrix(); return pose.matrix; };
  function movePillars(dt) {
    let up = false, fly = false, part = false;
    for (const p of pillars) {
      const was = p.t; p.t += dt;
      if (!p.cut) { if (p.done) continue; const u = ease(p.t / .7); whole.put(p.spot, PM(p, 0, -TALL * 1.05 * (1 - u))); whole.done(); if (p.t > .7) p.done = true; continue; }
      if (p.t < 0) continue;
      if (!p.split) { p.split = true; whole.hide(p.spot); whole.done(); stump.put(p.spot, PM(p)); stump.done(); }
      if (!p.gone) {   // it hangs a breath, slides along the cut, tips over and breaks on the floor
        const u = Math.max(0, p.t - .10), s = 1.5 * u * u + .25 * u, wx = Math.sin(p.way), wz = Math.cos(p.way), fallY = Math.max(0, s - 1.0); const y = -.10 * s - 3.4 * fallY * fallY, tip = fallY * .75;
        upper.put(p.spot, PM(p, wx * s * .95, y, wz * s * .95, tip * Math.cos(p.way - p.turn), -tip * Math.sin(p.way - p.turn))); upper.done(); up = true;
        if (y < -CUT * TALL * .80) { p.gone = p.t; p.at = [p.x + wx * s * .95, p.z + wz * s * .95]; upper.hide(p.spot); upper.done(); burst(p.at[0], .8, p.at[1], pale, 26); sfx('shatter'); }
      } else if (p.t - p.gone < 1.5) { fly = true; const u = p.t - p.gone; for (let j = 0; j < 9; j++) { const a = j * 2.4 + p.turn, v = 1.1 + (j % 4) * .7, y = Math.max(.14, .5 + (1.6 + (j % 3)) * u - 8.5 * u * u), k = 1 - sat((u - 1) / .5); pose.position.set(p.at[0] + Math.sin(a) * v * Math.min(u, .7), p.y + y, p.at[1] + Math.cos(a) * v * Math.min(u, .7)); pose.rotation.set(j + u * (y > .15 ? 7 : 0), a, j); pose.scale.setScalar(k * (.8 + (j % 3) * .5)); pose.updateMatrix(); bits.put(p.spot * 9 + j, pose.matrix); } }
      if (p.split) part = true;
    }
    if (fly) bits.done(); const see = (h, on) => { if (h && h.body.visible !== on) for (const m of h.all) m.visible = on; }; see(bits, fly); see(upper, up); see(stump, part);
  }

  // ---------- the feathers ----------
  // from = where they come off her; hang = how long they rise, land = the second one touches the floor
  function feather(i, x, z, from, hang, land) { build(); falling[i] = { i, x, z, y: groundY(x, z), from: from.clone(), hang, land, t: 0, state: 'air', spin: i * 1.3, lean: ((i * 37) % 9 - 4) * .05, glow: 0, near: 0 }; }
  function kickOff(f, goal, seconds) { f.state = 'back'; f.goal = goal; f.fly = seconds; f.t0 = f.t; f.start = [f.x, f.y + .9, f.z]; f.glow = 1; }
  function breakUp(f) { f.state = 'gone'; f.gone = f.t; }
  function moveFeathers(dt) {
    let any = false, glow = false;
    for (let i = 0; i < falling.length; i++) {
      const f = falling[i]; if (!f) continue; f.t += dt; any = true; let x = f.x, y = f.y, z = f.z, k = 2.45, rx = f.lean, rz = f.lean * 1.4, ry = .75 * Math.sin(f.spin);
      const high = f.y + 6.4 + .5 * Math.sin(f.spin * 3), wait = f.land - .17;
      if (f.state === 'air' && f.t < f.hang) { const u = ease(f.t / f.hang); x = f.from.x + (f.x - f.from.x) * u; z = f.from.z + (f.z - f.from.z) * u; y = f.from.y + (high - f.from.y) * u + 1.4 * Math.sin(u * 3.14); k *= .4 + .6 * u; ry += (1 - u) * 9; rx += (1 - u) * 2.2; }
      else if (f.state === 'air' && f.t < wait) { const near = sat((f.t - wait + .3) / .3); y = high + .12 * Math.sin(f.t * 2.2 + f.spin) + .5 * near; ry += .35 * Math.sin(f.t * 1.3 + f.spin); rz += .10 * Math.sin(f.t * 5 + i) * (1 - near); }
      else if (f.state === 'air') { const u = sat((f.t - wait) / .17); y = high + .5 - (high + .5 - f.y) * u * u - .12; }
      else if (f.state === 'stands') { y -= .22; const u = f.t - f.land; rx += .16 * Math.sin(u * 34) * Math.exp(-u * 6); }
      else if (f.state === 'back') { const u = sat((f.t - f.t0) / f.fly), g = f.goal(); x = f.start[0] + (g.x - f.start[0]) * u; y = f.start[1] + (g.y - f.start[1]) * u; z = f.start[2] + (g.z - f.start[2]) * u; rx = 2.0 + u * 14; ry = Math.atan2(g.x - f.start[0], g.z - f.start[2]); if (u >= 1) { breakUp(f); } }
      else { const u = (f.t - f.gone) / .35; k *= Math.max(0, 1 - u); y -= .3 * u; if (u >= 1) { plumes.hide(i); falling[i] = null; pose.scale.setScalar(0); pose.updateMatrix(); shine.setMatrixAt(i, pose.matrix); glow = true; continue; } }
      pose.position.set(x, y, z); pose.rotation.set(rx, ry, rz, 'YXZ'); pose.scale.set(k * 1.25, k, k * 1.25); pose.updateMatrix(); plumes.put(i, pose.matrix);
      f.glow += ((f.state === 'stands' ? f.near : f.state === 'back' ? 1 : 0) - f.glow) * Math.min(1, dt * 9); pose.position.set(x, y + .1, z); pose.rotation.set(0, 0, 0); pose.scale.setScalar(f.glow < .02 ? 0 : f.glow); pose.updateMatrix(); shine.setMatrixAt(i, pose.matrix); glow = true;
    }
    if (plumes) { if (any || plumes.body.visible) plumes.done(); for (const m of plumes.all) m.visible = any; if (glow) shine.instanceMatrix.needsUpdate = true; shine.visible = any; shine.material.uniforms.t.value = t; }
  }

  // ---------- the mantle ----------
  const HUNG = new THREE.Matrix4(), FAN = [0, -1, 1, -2, 2, -3, 3, -4, 4];
  function wear(body) { build(); const bone = body?.getObjectByName('chest'); if (!bone) return; for (const m of mantle.all) bone.add(m); mantle.on = mantle.goal = 0; mantle.out = 0; }
  function spread(phase) { if (mantle) mantle.goal = phase - 1; }
  function throwMantle(seconds) { if (mantle) { mantle.out = seconds; } }     // they are the ones that fall: gone from her back for a moment
  function moveMantle(dt) {
    if (!mantle?.all[0].parent) return; const M = mantle; M.on += (M.goal - M.on) * Math.min(1, dt * 2.6); M.out = Math.max(0, M.out - dt); M.seen = (M.seen ?? 1) + ((M.out > 0 ? 0 : 1) - (M.seen ?? 1)) * Math.min(1, dt * (M.out > 0 ? 12 : 3)); const on = M.seen > .03; for (const m of M.all) m.visible = on; if (!on) return;
    for (let i = 0; i < 9; i++) {
      const s = FAN[i], first = Math.abs(s) <= 2, k = ease(first ? M.on : M.on - 1), q = Math.abs(s), hung = (s < 0 ? -1 : 1) * (Math.PI - .135 * (q + .2)), wide = .40, a = hung + (s * wide - hung) * k + (.03 + .02 * (1 - k)) * Math.sin(t * 1.7 + i * 1.9), up = .60 + .18 * sat(M.on - 1) - q * .022 + .05 * (i % 2), down = .74 - q * .035 + .04 * (i % 2), long = (down + (up - down) * k) * M.seen;
      // in the space of her chest bone: x = her left, y = up, z = forward
      pose.position.set(Math.sin(a) * .10, .13 + Math.cos(a) * .05, -.125 - .012 * Math.abs(s)); pose.rotation.set((.34 - .03 * q) * (1 - k) + (-.62 + .10 * Math.abs(s * wide)) * k + .05 * Math.sin(t * 1.3 + i), 0, -a, 'YXZ'); pose.scale.set(long * (1.25 + .45 * k), long, long * 1.4); pose.updateMatrix(); M.put(i, pose.matrix);
    }
    // the cloak: two shorter rows that always stay down, over the roots of the long ones
    for (let i = 9; i < 24; i++) {
      const low = i < 17, n = low ? 8 : 7, j = low ? i - 9 : i - 17, u = (j + .5) / n * 2 - 1, a = Math.PI - u * (low ? .78 : 1.02) + .02 * Math.sin(t * 1.5 + i * 1.3), long = ((low ? .50 : .29) - Math.abs(u) * (low ? .07 : .05) + .02 * (i % 2)) * (.55 + .45 * M.seen);
      pose.position.set(Math.sin(a) * (low ? .11 : .14), (low ? .12 : .15) + Math.cos(a) * .05, -.150 - (low ? .012 : .034) + .05 * u * u); pose.rotation.set(low ? .30 : .36, 0, -a, 'YXZ'); pose.scale.set(long * (low ? 1.55 : 2.0), long, long * 1.4); pose.updateMatrix(); M.put(i, pose.matrix);
    } M.done();
  }

  // ---------- the prints ----------
  let pi = 0;
  function print(x, z, ang, side) { build(); const o = .30 * side, p = { i: pi, x: x + Math.cos(ang) * o, z: z - Math.sin(ang) * o, ang, t: 0, side }; pi = (pi + 1) % PMAX; prints[p.i] = p; }
  function movePrints(dt) {
    if (!steps) return; let any = false; for (let i = 0; i < PMAX; i++) { const p = prints[i]; if (!p) continue; any = true; p.t += dt; const k = p.t > 4.2 ? 0 : Math.min(1, p.t / .10) * (1 + .22 * Math.max(0, 1 - p.t / .28)) * (1 - ease((p.t - 3.2) / 1)); pose.position.set(p.x, groundY(p.x, p.z) + .085 + i * .0005, p.z); pose.rotation.set(0, p.ang + Math.PI, 0); pose.scale.set(k * p.side, k, k); pose.updateMatrix(); steps.setMatrixAt(i, pose.matrix); if (p.t > 4.2) prints[i] = null; }
    steps.visible = any; if (any) steps.instanceMatrix.needsUpdate = true;
  }

  function moveBack(dt, at) {
    const n = mantle ? mantle.goal : 0, goal = at ? K.back.light[n] : 0, size = K.back.sizeM[n]; backOn += (goal - backOn) * Math.min(1, dt * (at ? 4 : 14)); back.visible = backOn > .02; if (!back.visible) return; const u = back.material.uniforms, d = back.userData; u.t.value = t; u.on.value = backOn; if (at) u.floor_.value = groundY(at.x, at.z); u.wild.value += (n * .5 - u.wild.value) * Math.min(1, dt * 2);
    if (at) { const b = mantle.all[0].parent; if (b) { b.getWorldPosition(BP); const k = Math.min(1, dt * 10); d.x = (d.x ?? BP.x) + (BP.x - (d.x ?? BP.x)) * k; d.z = (d.z ?? BP.z) + (BP.z - (d.z ?? BP.z)) * k; d.y = (d.y ?? BP.y) + (BP.y - .3 - (d.y ?? BP.y)) * k; if (Math.hypot(d.x - BP.x, d.z - BP.z) > 3) { d.x = BP.x; d.z = BP.z; } } else { d.x = at.x; d.y = groundY(at.x, at.z) + 4.2; d.z = at.z; } }
    // (it goes with her chest: low when she is low)
     d.w = (d.w || size) + (size - (d.w || size)) * Math.min(1, dt * 2); d.h = d.w * 1.3;
  }
  // at = where she stands (null = she is not there)
  function moveAura(dt, at) { const goal = at && mantle ? mantle.goal : 0; auraOn += (goal - auraOn) * Math.min(1, dt * (at ? 2.4 : 9)); aura.visible = auraOn > .02; if (!aura.visible) return; if (at) aura.position.set(at.x, groundY(at.x, at.z) + .09, at.z); aura.material.uniforms.t.value = t; aura.material.uniforms.on.value = auraOn; mantle.body.material.emissiveIntensity = .26 + .26 * Math.max(0, auraOn - 1) + .05 * Math.sin(t * 2.3) * Math.min(1, auraOn); }
  function update(dt, at) { t += dt; if (!built) return; moveAura(dt, at); moveBack(dt, at); movePillars(dt); moveFeathers(dt); moveMantle(dt); movePrints(dt); }
  // under the loading screen: build it all and let everything be drawn once. Returns what puts it away again
  function warm() {
    build(); const all = [aura, back, ...(mirror ? [mirror] : []), ...whole.all, ...stump.all, ...upper.all, ...bits.all, ...plumes.all, shine, steps, ...mantle.all]; for (const m of mantle.all) scene.add(m); const was = all.map(m => m.visible); for (const m of all) m.visible = true;
    pose.position.set(0, -60, 0); pose.scale.setScalar(.01); pose.updateMatrix(); for (const h of [whole, stump, upper, bits, plumes, mantle]) { h.put(0, pose.matrix); h.done(); } shine.setMatrixAt(0, pose.matrix); steps.setMatrixAt(0, pose.matrix); shine.instanceMatrix.needsUpdate = steps.instanceMatrix.needsUpdate = true;
    return () => { all.forEach((m, i) => { m.visible = was[i]; }); for (const h of [whole, stump, upper, bits, plumes, mantle]) { h.hide(0); h.done(); } for (const m of mantle.all) if (m.parent === scene) scene.remove(m); };
  }
  function calm() { for (const f of falling) if (f && f.state !== 'gone') breakUp(f); }
  function clear(keep) { calm(); if (!built) return; prints.length = 0; steps.visible = false; if (mantle && !keep) { mantle.goal = mantle.on = 0; for (const m of mantle.all) { m.visible = false; m.removeFromParent(); } } if (keep) return; for (const p of pillars) drop(p); pillars.length = 0; for (const h of [whole, stump, upper, bits]) h.done(); if (mirror) mirror.visible = false; aura.visible = back.visible = false; auraOn = backOn = 0; }
  return { build, warm, pillars, pillarsUp, cut, falling, feather, kickOff, breakUp, wear, spread, throwMantle, print, update, calm, clear, get mantle() { return mantle; } };
}
