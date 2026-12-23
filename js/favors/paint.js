// FAVORS, the paint box: floor pictures, shafts of light, painted dots, ropes and little toon sculptures.
// Everything here is made once and kept, so nothing is built in the middle of a fight. No real lights: their number must never change.
// Colors are screen colors (0 to 1, a little over 1 = the bloom catches it).
import * as T from 'three';
import { OL_WIDTH, OUTLINE_COL, outline, toonRamp } from '../core.js';
import { brush } from '../graphics/brush.js';

export const sat = x => Math.min(1, Math.max(0, x)), mix = (a, b, k) => a + (b - a) * k;
export const seg = (t, a, b) => sat((t - a) / (b - a)), out3 = x => 1 - (1 - sat(x)) ** 3, in2 = x => sat(x) ** 2, smooth = x => (x = sat(x)) * x * (3 - 2 * x);
export const back = (x, s = 1.9) => { x = sat(x) - 1; return 1 + (s + 1) * x * x * x + s * x * x; };            // shoots a little past its end
export const bump = x => Math.sin(Math.PI * sat(x)), frac = x => x - Math.floor(x), hash = n => frac(Math.sin(n * 127.1 + 311.7) * 43758.5453);
export const spring = (t, f = 14, d = 5) => t < 0 ? 0 : 1 - Math.exp(-t * d) * Math.cos(t * f);                // a wobble that settles on 1
const V3 = c => c?.isColor ? new T.Vector3(c.r, c.g, c.b) : typeof c === 'string' ? V3(new T.Color(c).convertLinearToSRGB()) : new T.Vector3(...c);
export const vec = V3;
const ONTOP = { transparent: true, depthWrite: false, toneMapped: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, side: T.DoubleSide };

// Places with a painted look draw in screen colors, the others in plain light (js/graphics/post.js). Known once, so no pixel has to ask.
export const screenColors = { value: 1 };
export const GLOW = `uniform float t, power, tfScreen; uniform vec3 mainC, hot, dark; uniform sampler2D ink;
 vec4 show(vec4 c){ if (tfScreen > .5) return c; return vec4(pow(max(c.rgb, 0.), vec3(2.2)) * 1.25, 1. - pow(1. - clamp(c.a, 0., 1.), 2.2)); }
 float ease3(float x){ x = 1. - clamp(x, 0., 1.); return 1. - x * x * x; } float band(float x, float at, float w){ x = (x - at) / w; return exp(-x * x); }
`;
// Light never burns a pale floor to white: the brighter it is, the more it covers what is below (nearly a "screen" blend).
const SOFTEN = 'vec4 kind(vec4 c, float k){ c.rgb = min(c.rgb, vec3(1.35)); return vec4(c.rgb, max(clamp(c.a, 0., 1.), k * min(1., max(c.r, max(c.g, c.b))))); }';
// ---------- floor pictures ----------
// code = the inside of `vec4 draw()`: p = meters from the middle, r = distance, a = angle, t = seconds. Gives back light (rgb) and cover (a).
const TOOLS = `varying vec2 p; float r, a;
 vec3 tex(vec2 u){ return texture2D(ink, u).rgb; }
 vec2 turn(vec2 v, float q){ float c = cos(q), s = sin(q); return vec2(c * v.x - s * v.y, s * v.x + c * v.y); }
 float cracks(vec2 u, float w){ vec3 b = tex(u); return 1. - smoothstep(w * .35, w, b.b + .09 * (b.g - .5)); }
 float h1(vec2 v){ return fract(sin(dot(v, vec2(127.1, 311.7))) * 43758.5453); }
 float box(vec2 q, vec2 b, float c){ q = abs(q) - b + c; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - c; }
 float inside(float d, float w){ return 1. - smoothstep(-w, w, d); }
`;
const uni = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { value: Array.isArray(v) && typeof v[0] === 'number' && v.length === 3 || typeof v === 'string' ? V3(v) : v }]));
const kind = v => v?.isTexture ? 'sampler2D' : typeof v === 'number' ? 'float' : v?.isVector2 ? 'vec2' : v?.isVector4 ? 'vec4' : 'vec3';
export function mark(group, F, size, code, extra = {}, { y = .085, order = 2.3 } = {}) {
  const u = { tfScreen: screenColors, t: { value: 0 }, power: { value: 1 }, ink: { value: brush() }, mainC: { value: V3(F.colors.main) }, hot: { value: V3(F.colors.hot) }, dark: { value: V3(F.colors.dark) }, size: { value: size }, ...uni(extra) };
  const names = Object.keys(extra).map(k => `uniform ${kind(u[k].value)} ${k};`).join('');
  const m = new T.Mesh(new T.CircleGeometry(1, 40).rotateX(-Math.PI / 2), new T.ShaderMaterial({ ...ONTOP, uniforms: u,
    vertexShader: 'uniform float size; varying vec2 p; void main(){ p = position.xz * size; gl_Position = projectionMatrix * modelViewMatrix * vec4(position.x * size, position.y, position.z * size, 1.); }',
    fragmentShader: GLOW + SOFTEN + 'uniform float size;' + names + TOOLS + `vec4 draw(){ ${code} } void main(){ r = length(p); a = atan(p.x, p.y); if (r > size) discard; vec4 c = draw(); if (c.a + c.r + c.g + c.b < .004) discard; gl_FragColor = show(kind(c, .8) * power); }` }));
  m.frustumCulled = false; m.renderOrder = order; m.position.y = y; m.material.polygonOffset = true; m.material.polygonOffsetFactor = m.material.polygonOffsetUnits = -4; m.userData.painted = true;
  group.add(m); m.u = Object.fromEntries(Object.entries(u)); m.at = (t, power = 1) => { u.t.value = t; u.power.value = power; m.visible = power > .003; }; return m;
}

// ---------- shafts of light ----------
// set(i, x, z, bottom radius, top height, strength 0-1, top radius share)
export function shafts(group, F, n, color = F.colors.main) {
  const geo = new T.CylinderGeometry(.16, 1, 1, 28, 1, true).translate(0, .5, 0), pow = new T.InstancedBufferAttribute(new Float32Array(n), 1).setUsage(T.DynamicDrawUsage); geo.setAttribute('pow', pow);
  const u = { tfScreen: screenColors, t: { value: 0 }, power: { value: 1 }, ink: { value: brush() }, mainC: { value: V3(color) }, hot: { value: V3(F.colors.hot) }, dark: { value: new T.Vector3() } };
  const m = new T.InstancedMesh(geo, new T.ShaderMaterial({ ...ONTOP, side: T.FrontSide, uniforms: u,
    vertexShader: 'attribute float pow; varying float up, edge, k; varying vec2 q; void main(){ up = position.y; q = uv; k = pow; vec4 v = modelViewMatrix * instanceMatrix * vec4(position, 1.); vec3 n = normalize(mat3(modelViewMatrix) * mat3(instanceMatrix) * vec3(normal.x, 0., normal.z)); edge = abs(dot(n, normalize(-v.xyz))); gl_Position = projectionMatrix * v; }',
    fragmentShader: GLOW + SOFTEN + 'varying float up, edge, k; varying vec2 q; void main(){ if (k < .004) discard; float dust = texture2D(ink, vec2(q.x * 2., up * .35 - t * .05)).r; float v = smoothstep(.0, .75, edge) * (.16 + .84 * pow(up, 1.6)) * (1. - smoothstep(.72, .99, up)) * (.55 + .8 * dust) * k; gl_FragColor = show(kind(vec4(mix(mainC, hot, up * up) * v * .42 * power, 0.), .7)); }' }), n);
  m.frustumCulled = false; m.renderOrder = 3.1; m.instanceMatrix.setUsage(T.DynamicDrawUsage); group.add(m); const o = new T.Object3D();
  return { mesh: m, set(i, x, z, r, h, k, y = 0, lean = 0) { o.position.set(x, y, z); o.rotation.z = lean; o.scale.set(r, h, r); o.updateMatrix(); m.setMatrixAt(i, o.matrix); pow.array[i] = k; }, done(t) { u.t.value = t; m.instanceMatrix.needsUpdate = pow.needsUpdate = true; m.visible = pow.array.some(v => v > .004); } };
}

// ---------- painted dots: every spark, puff, feather, drop and note of a favor in one draw ----------
export const SHAPE = { glow: 0, puff: 1, star: 2, feather: 3, drop: 4, streak: 5, bubble: 6, note: 7, notes: 8, scale: 9, chip: 10, bang: 11, spiral: 12, petal: 13, ring: 14, thread: 15 };
let atlas = null;
function pictures() {
  if (atlas) return atlas; const c = document.createElement('canvas'), S = 128; c.width = c.height = S * 4; const g = c.getContext('2d');
  const cell = (i, f) => { g.save(); g.beginPath(); g.rect(i % 4 * S, (i >> 2) * S, S, S); g.clip(); g.translate(i % 4 * S + S / 2, (i >> 2) * S + S / 2); g.fillStyle = g.strokeStyle = '#fff'; g.lineCap = g.lineJoin = 'round'; f(); g.restore(); };
  const radial = (stops, r = 62) => { const q = g.createRadialGradient(0, 0, 0, 0, 0, r); stops.forEach(([k, a]) => q.addColorStop(k, `rgba(255,255,255,${a})`)); g.fillStyle = q; g.fillRect(-64, -64, 128, 128); };
  cell(0, () => radial([[0, 1], [.22, .62], [.5, .2], [1, 0]]));
  cell(1, () => { // a storybook puff: light on top, darker below, soft edge. The shade is in the picture's red, the shape in its alpha.
    for (const [tone, dx, dy, k, blur] of [['#8c8c8c', 0, 3, 1, 3], ['#c4c4c4', -2, -4, .84, 4], ['#ffffff', -5, -11, .58, 5]]) { g.filter = `blur(${blur}px)`; g.fillStyle = tone; g.beginPath(); for (const [x, y, r] of [[0, 4, 34], [-26, 10, 21], [26, 9, 23], [-12, -17, 23], [15, -14, 22], [0, 25, 20]]) { g.moveTo(x * k + dx + r * k, y * k + dy); g.arc(x * k + dx, y * k + dy, r * k, 0, 7); } g.fill(); } g.filter = 'none'; });
  cell(2, () => { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 9 : i % 4 ? 38 : 58; g.lineTo(Math.sin(a) * r, Math.cos(a) * r); } g.closePath(); g.fill(); g.globalAlpha = .5; radial([[0, .9], [.5, .1], [1, 0]], 40); });
  cell(3, () => { const q = g.createLinearGradient(0, -56, 0, 56); q.addColorStop(0, '#fff'); q.addColorStop(.7, '#cfcfcf'); q.addColorStop(1, '#8e8e8e'); g.fillStyle = q; g.beginPath(); g.moveTo(0, 58); g.bezierCurveTo(-34, 26, -30, -30, 6, -58); g.bezierCurveTo(30, -22, 26, 24, 0, 58); g.fill(); g.strokeStyle = 'rgba(90,60,60,.55)'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 60); g.quadraticCurveTo(-7, 0, 5, -48); g.stroke(); g.globalCompositeOperation = 'destination-out'; g.lineWidth = 4; g.strokeStyle = '#000'; for (const [x, y, u, v] of [[-26, 10, -8, 22], [26, -4, 6, 12], [-26, -18, -6, -4]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(u, v); g.stroke(); } });
  cell(4, () => { g.beginPath(); g.moveTo(0, -52); g.bezierCurveTo(12, -18, 32, 0, 32, 22); g.arc(0, 22, 32, 0, Math.PI); g.bezierCurveTo(-32, 0, -12, -18, 0, -52); g.fillStyle = '#d9d9d9'; g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-11, 20, 8, 15, .3, 0, 7); g.fill(); });
  cell(5, () => { g.filter = 'blur(2px)'; const q = g.createLinearGradient(0, -60, 0, 60); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(0, -60); g.quadraticCurveTo(13, -40, 0, 60); g.quadraticCurveTo(-13, -40, 0, -60); g.fill(); g.filter = 'none'; });
  cell(6, () => { g.lineWidth = 6; g.globalAlpha = .9; g.beginPath(); g.arc(0, 0, 48, 0, 7); g.stroke(); g.globalAlpha = .16; g.fill(); g.globalAlpha = 1; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, 34, 3.5, 4.5); g.stroke(); });
  const head = (x, y) => { g.save(); g.translate(x, y); g.rotate(-.4); g.beginPath(); g.ellipse(0, 0, 18, 13, 0, 0, 7); g.fill(); g.restore(); };
  cell(7, () => { head(-10, 34); g.lineWidth = 7; g.beginPath(); g.moveTo(6, 30); g.lineTo(6, -44); g.stroke(); g.beginPath(); g.moveTo(3, -48); g.bezierCurveTo(16, -26, 42, -24, 30, 12); g.bezierCurveTo(30, -10, 14, -14, 3, -18); g.fill(); });
  cell(8, () => { head(-30, 36); head(26, 26); g.lineWidth = 7; g.beginPath(); g.moveTo(-14, 32); g.lineTo(-14, -36); g.lineTo(42, -46); g.lineTo(42, 22); g.stroke(); g.lineWidth = 15; g.beginPath(); g.moveTo(-12, -32); g.lineTo(40, -42); g.stroke(); });
  cell(9, () => { g.fillStyle = '#cfcfcf'; g.beginPath(); g.arc(0, -6, 40, Math.PI, 0); g.quadraticCurveTo(38, 34, 0, 48); g.quadraticCurveTo(-38, 34, -40, -6); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 8; g.beginPath(); g.arc(0, -4, 30, 3.5, 5.9); g.stroke(); });
  cell(10, () => { g.fillStyle = '#e8e8e8'; g.beginPath(); g.moveTo(-34, -18); g.lineTo(6, -44); g.lineTo(38, -6); g.lineTo(14, 38); g.lineTo(-28, 28); g.closePath(); g.fill(); g.fillStyle = '#9a9a9a'; g.beginPath(); g.moveTo(-28, 28); g.lineTo(-4, 4); g.lineTo(38, -6); g.lineTo(14, 38); g.closePath(); g.fill(); });
  cell(11, () => { g.save(); g.rotate(.1); for (const [w, c] of [[26, '#101a30'], [0, '#fff']]) { g.fillStyle = g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-13, -44); g.lineTo(13, -44); g.lineTo(6, 14); g.lineTo(-6, 14); g.closePath(); if (w) g.stroke(); g.fill(); g.beginPath(); g.arc(0, 36, 10, 0, 7); if (w) g.stroke(); g.fill(); } g.restore(); });
  cell(12, () => { g.lineWidth = 9; g.beginPath(); for (let i = 0; i < 50; i++) { const a = i * .28, r = 3 + i * .98; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.stroke(); });
  cell(13, () => { const q = g.createLinearGradient(0, -50, 0, 50); q.addColorStop(0, '#fff'); q.addColorStop(1, '#b0b0b0'); g.fillStyle = q; g.beginPath(); g.moveTo(0, 50); g.bezierCurveTo(-46, 10, -30, -46, -6, -46); g.lineTo(0, -36); g.lineTo(6, -46); g.bezierCurveTo(30, -46, 46, 10, 0, 50); g.fill(); });
  cell(14, () => { g.lineWidth = 3; g.filter = 'blur(1px)'; g.beginPath(); g.arc(0, 0, 54, 0, 7); g.stroke(); g.filter = 'none'; });
  cell(15, () => { g.lineWidth = 6; g.beginPath(); g.moveTo(-40, 20); g.bezierCurveTo(-20, -40, 10, 50, 40, -24); g.stroke(); });
  atlas = new T.CanvasTexture(c); atlas.flipY = false; atlas.colorSpace = T.NoColorSpace; atlas.anisotropy = 4; return atlas;
}
export const screen = { value: 720 };   // height of the picture in pixels (js/favors/show.js keeps it right)
export function dots(group, most, order = 4) {
  const geo = new T.BufferGeometry(), A = {}; for (const [k, n] of [['position', 3], ['tone', 4], ['look', 4]]) geo.setAttribute(k, A[k] = new T.BufferAttribute(new Float32Array(most * n), n).setUsage(T.DynamicDrawUsage));
  const m = new T.Points(geo, new T.ShaderMaterial({ ...ONTOP, uniforms: { tfScreen: screenColors, map: { value: pictures() }, px: screen, t: { value: 0 }, power: { value: 1 }, ink: { value: null }, mainC: { value: new T.Vector3() }, hot: { value: new T.Vector3() }, dark: { value: new T.Vector3() } },
    vertexShader: 'attribute vec4 tone, look; uniform float px; varying vec4 c; varying vec3 l; void main(){ c = tone; l = look.yzw; vec4 v = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * v; gl_PointSize = look.x * px * .5 * projectionMatrix[1][1] / max(.1, -v.z); }',
    fragmentShader: GLOW + SOFTEN + 'uniform sampler2D map; varying vec4 c; varying vec3 l; void main(){ vec2 q = gl_PointCoord - .5; float s = sin(l.y), k = cos(l.y); q = vec2(k * q.x + s * q.y, -s * q.x + k * q.y); if (max(abs(q.x), abs(q.y)) > .495) discard; float i = floor(l.x + .5); vec4 m = texture2D(map, (vec2(mod(i, 4.), floor(i / 4.)) + q + .5) / 4.); float al = m.a * c.a; if (al < .01) discard; gl_FragColor = show(kind(vec4(c.rgb * m.r * al, al * (1. - l.z)), .7 * l.z)); }' }));
  m.frustumCulled = false; m.renderOrder = order; group.add(m); geo.setDrawRange(0, 0);
  const live = [];
  return { mesh: m, live, clear() { live.length = 0; geo.setDrawRange(0, 0); },
    // at, v (meters a second), life, size [from, to], color (and c2 = where it fades to), shape, glow 0-1, g = falling, drag, spin, turn, wait, alpha, floor = bounce, face = turns along its way, sway
    add(o) { if (live.length >= most) live.shift(); live.push({ x: o.at[0], y: o.at[1], z: o.at[2], vx: o.v?.[0] || 0, vy: o.v?.[1] || 0, vz: o.v?.[2] || 0, life: o.life || 1, t: -(o.wait || 0), s0: o.size?.[0] ?? o.size ?? .3, s1: o.size?.[1] ?? o.size ?? .3, c: o.color || [1, 1, 1], c2: o.c2 || o.color || [1, 1, 1], k: SHAPE[o.shape] ?? 0, add: o.glow || 0, g: o.g || 0, drag: o.drag || 0, spin: o.spin || 0, r: o.turn || 0, a: o.alpha ?? 1, floor: o.floor, face: o.face, sway: o.sway || 0, seed: Math.random() * 9, soft: o.soft ?? .14, to: o.to }); },
    update(dt, t = 0) { let n = 0; for (let i = live.length - 1; i >= 0; i--) { const d = live[i]; d.t += dt; if (d.t >= d.life) { live.splice(i, 1); continue; } if (d.t < 0) continue;
        d.vy -= d.g * dt; const s = Math.max(0, 1 - d.drag * dt); d.vx *= s; d.vy *= s; d.vz *= s; if (d.to) { const k = d.t / d.life; d.vx += (d.to.x - d.x) * k * 60 * dt; d.vy += (d.to.y - d.y) * k * 60 * dt; d.vz += (d.to.z - d.z) * k * 60 * dt; d.vx *= 1 - 5 * dt; d.vy *= 1 - 5 * dt; d.vz *= 1 - 5 * dt; }
        d.x += d.vx * dt + (d.sway ? Math.sin(d.t * 3 + d.seed) * d.sway * dt : 0); d.y += d.vy * dt; d.z += d.vz * dt; d.r += d.spin * dt; if (d.floor !== undefined && d.y < .1 && d.vy < 0) { d.y = .1; d.vy *= -d.floor; d.vx *= .6; d.vz *= .6; d.spin *= .5; } }
      for (const d of live) { if (d.t < 0) continue; const k = d.t / d.life, al = d.a * Math.min(1, k / d.soft, (1 - k) / .35), sz = d.s0 + (d.s1 - d.s0) * out3(k);
        A.position.setXYZ(n, d.x, d.y, d.z); A.tone.setXYZW(n, mix(d.c[0], d.c2[0], k), mix(d.c[1], d.c2[1], k), mix(d.c[2], d.c2[2], k), al); A.look.setXYZW(n, sz, d.k, d.face ? Math.atan2(d.vx, d.vy - d.vz * .5) : d.r, d.add); n++; }
      geo.setDrawRange(0, n); m.visible = n > 0; if (n) for (const k in A) A[k].needsUpdate = true; } };
}

// ---------- ropes ----------
let ropePic = null;
function ropeMap() { if (ropePic) return ropePic; const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#8f8f8f'; g.fillRect(0, 0, 64, 64); for (let i = -2; i < 4; i++) { const q = g.createLinearGradient(i * 32, 0, i * 32 + 22, 14); q.addColorStop(0, '#777'); q.addColorStop(.45, '#fff'); q.addColorStop(1, '#8a8a8a'); g.fillStyle = q; g.beginPath(); g.moveTo(i * 32, 64); g.bezierCurveTo(i * 32 + 8, 40, i * 32 + 30, 24, i * 32 + 34, 0); g.lineTo(i * 32 + 60, 0); g.bezierCurveTo(i * 32 + 54, 26, i * 32 + 34, 40, i * 32 + 27, 64); g.fill(); } ropePic = new T.CanvasTexture(c); ropePic.colorSpace = T.SRGBColorSpace; ropePic.wrapS = ropePic.wrapT = T.RepeatWrapping; return ropePic; }
// set(f): f(u 0-1, out Vector3) gives the line. Bends with the hand, no physics.
export function rope(group, color, radius, segs = 48, sides = 7, line = .018) {
  const N = segs + 1, S = sides + 1, geo = new T.BufferGeometry(), P = new T.BufferAttribute(new Float32Array(N * S * 3), 3).setUsage(T.DynamicDrawUsage), Q = new T.BufferAttribute(new Float32Array(N * S * 3), 3).setUsage(T.DynamicDrawUsage), U = new T.BufferAttribute(new Float32Array(N * S * 2), 2).setUsage(T.DynamicDrawUsage), I = [];
  for (let i = 0; i < segs; i++) for (let j = 0; j < sides; j++) { const a = i * S + j, b = a + S; I.push(a, a + 1, b, b, a + 1, b + 1); } geo.setIndex(I); geo.setAttribute('position', P); geo.setAttribute('normal', Q); geo.setAttribute('uv', U);
  const m = new T.Mesh(geo, new T.MeshToonMaterial({ map: ropeMap(), color, gradientMap: toonRamp, emissive: new T.Color(color).multiplyScalar(.32) })); m.castShadow = true; m.frustumCulled = false; m.userData.painted = true; group.add(m); outline(m, line); m.children[0].frustumCulled = false;
  const a = new T.Vector3(), b = new T.Vector3(), d = new T.Vector3(), n = new T.Vector3(), w = new T.Vector3(), up = new T.Vector3(0, 1, 0);
  m.set = (f, thick = 1) => { let len = 0; for (let i = 0; i < N; i++) { f(i / segs, a); f(Math.min(1, i / segs + .5 / segs), b); if (i === segs) { b.copy(a); f(1 - .5 / segs, a); d.subVectors(b, a); a.copy(b); } else d.subVectors(b, a); const L = d.length() || 1e-4; d.divideScalar(L); len += L * 2; n.crossVectors(up, d); if (n.lengthSq() < 1e-6) n.set(1, 0, 0); n.normalize(); w.crossVectors(d, n);
      for (let j = 0; j < S; j++) { const q = j / sides * Math.PI * 2, c = Math.cos(q), s = Math.sin(q), k = i * S + j, x = n.x * c + w.x * s, y = n.y * c + w.y * s, z = n.z * c + w.z * s, r = radius * thick; P.setXYZ(k, a.x + x * r, a.y + y * r, a.z + z * r); Q.setXYZ(k, x, y, z); U.setXY(k, j / sides * 2, len / (radius * 6)); } }
    P.needsUpdate = Q.needsUpdate = U.needsUpdate = true; };
  return m;
}

// ---------- little sculptures ----------
// sculpt(s => { s.ball('#c33', [x, y, z], [rx, ry, rz], [turns]); s.box(...); s.cyl(...); s.lathe(...); s.tube(...) }) -> one toon mesh with an ink line.
// A color can be a pair ['#low', '#high'] (painted from its bottom to its top). '+#hex' glows.
const softMat = new T.MeshToonMaterial({ vertexColors: true, gradientMap: toonRamp, side: T.DoubleSide }), litMat = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false, side: T.DoubleSide });
softMat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'float favRim = pow(1. - clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0., 1.), 2.6); outgoingLight += diffuseColor.rgb * (.3 + .75 * favRim);\n#include <opaque_fragment>'); };
softMat.customProgramCacheKey = () => 'favor-soft';
const M = new T.Matrix4(), NM = new T.Matrix3(), E = new T.Euler(), K = new T.Quaternion(), vA = new T.Vector3(), vB = new T.Vector3(), cA = new T.Color(), cB = new T.Color();
export function sculptGeo(draw) {
  const parts = { soft: { p: [], n: [], c: [] }, lit: { p: [], n: [], c: [] } };
  function put(geo, color, at = [0, 0, 0], size = [1, 1, 1], turn = [0, 0, 0]) {
    const lit = [].concat(color)[0][0] === '+', [lo, hi] = [].concat(color, color).slice(0, Array.isArray(color) ? 2 : 2).map(c => c.replace('+', '')), D = parts[lit ? 'lit' : 'soft'], g = geo.index ? geo.toNonIndexed() : geo;
    if (typeof size === 'number') size = [size, size, size]; M.compose(vA.set(...at), K.setFromEuler(E.set(...turn, 'YXZ')), vB.set(...size)); NM.getNormalMatrix(M); g.computeBoundingBox(); const { min, max } = g.boundingBox, P = g.attributes.position, Q = g.attributes.normal; cA.set(lo); cB.set(hi || lo); if (lit) { cA.multiplyScalar(1.7); cB.multiplyScalar(1.7); }
    const flip = M.determinant() < 0; for (let j = 0; j < P.count; j++) { const i = flip && j % 3 ? j + (j % 3 === 1 ? 1 : -1) : j, k = smooth((P.getY(i) - min.y) / (max.y - min.y || 1)); vA.fromBufferAttribute(P, i).applyMatrix4(M); D.p.push(vA.x, vA.y, vA.z); vA.fromBufferAttribute(Q, i).applyMatrix3(NM).normalize(); D.n.push(vA.x, vA.y, vA.z); D.c.push(mix(cA.r, cB.r, k), mix(cA.g, cB.g, k), mix(cA.b, cB.b, k)); }
  }
  const s = { put,
    ball: (c, at, size, turn, d = Math.max(...[].concat(size)) < .1 ? 1 : Math.max(...[].concat(size)) < .5 ? 2 : 3) => put(new T.IcosahedronGeometry(1, d), c, at, size, turn),
    box: (c, at, size, turn, r = .12) => put(rounded(size, r), c, at, 1, turn),
    cyl: (c, at, r, h, turn, top = r, n = 16) => put(new T.CylinderGeometry(top, r, h, n), c, at, 1, turn),
    cone: (c, at, r, h, turn, n = 12) => put(new T.ConeGeometry(r, h, n), c, at, 1, turn),
    ring: (c, at, R, r, turn, arc = Math.PI * 2, n = 24) => put(new T.TorusGeometry(R, r, 8, n, arc), c, at, 1, turn),
    lathe: (c, at, pts, turn, size = 1, n = 18) => put(new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), n), c, at, size, turn),
    // a body along a line: pts = [[x, y, z, radius, flat share]...]
    tube(c, pts, n = 12, rings = 14, at, size, turn) { const cv = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], p[1], p[2]))), pos = [], idx = [], S = n + 1; const rad = u => { const x = u * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(x)), k = smooth(x - i); return [mix(pts[i][3], pts[i + 1][3], k), mix(pts[i][4] ?? 1, pts[i + 1][4] ?? 1, k)]; }, d = new T.Vector3(), a = new T.Vector3(), nn = new T.Vector3(), w = new T.Vector3(), up = Math.abs(cv.getTangent(.5).y) > .9 ? new T.Vector3(0, 0, 1) : new T.Vector3(0, 1, 0);
      for (let i = 0; i <= rings; i++) { const u = i / rings, [r, f] = rad(u); cv.getPoint(u, a); cv.getTangent(u, d); nn.crossVectors(up, d).normalize(); w.crossVectors(d, nn); for (let j = 0; j < S; j++) { const q = j / n * Math.PI * 2; pos.push(a.x + (nn.x * Math.cos(q) * f + w.x * Math.sin(q)) * r, a.y + (nn.y * Math.cos(q) * f + w.y * Math.sin(q)) * r, a.z + (nn.z * Math.cos(q) * f + w.z * Math.sin(q)) * r); } }
      for (let i = 0; i < rings; i++) for (let j = 0; j < n; j++) { const q = i * S + j, b = q + S; idx.push(q, b, q + 1, b, b + 1, q + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); weld(g, rings + 1, S); put(g, c, at, size, turn); },
    // a thin leaf shape (feathers, combs, fins): outline points in x, y; thick = how deep
    slab(c, pts, thick, at, size, turn) { const sh = new T.Shape(); pts.forEach((p, i) => i ? (p.length > 2 ? sh.quadraticCurveTo(...p) : sh.lineTo(...p)) : sh.moveTo(...p)); const g = new T.ExtrudeGeometry(sh, { depth: thick, bevelEnabled: true, bevelSize: thick * .35, bevelThickness: thick * .35, bevelSegments: 1, curveSegments: 6, steps: 1 }); g.translate(0, 0, -thick / 2); put(g, c, at, size, turn); } };
  draw(s); const make = D => { if (!D.p.length) return null; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(D.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(D.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(D.c, 3)); return g; };
  return { soft: make(parts.soft), lit: make(parts.lit) };
}
function weld(g, rows, S) { const N = g.attributes.normal; for (let i = 0; i < rows; i++) { const a = i * S, b = a + S - 1; vA.set(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, vA.x, vA.y, vA.z); N.setXYZ(b, vA.x, vA.y, vA.z); } }
// a box with real round edges, whatever its shape
function rounded(size, r) {
  const [w, h, d] = [].concat(size, size, size), q = [w / 2, h / 2, d / 2]; r = Math.min(r, ...q.map(v => v * .96)); const g = new T.BoxGeometry(2, 2, 2, 5, 5, 5), P = g.attributes.position, N = g.attributes.normal, c = [0, 0, 0];
  const map = (v, k) => { const s = Math.sign(v), a = Math.abs(v); return a < .3 ? s * (q[k] - r) * .5 : a < .8 ? s * (q[k] - r) : s * q[k]; };
  for (let i = 0; i < P.count; i++) { const v = [P.getX(i), P.getY(i), P.getZ(i)], e = v.map(map); vA.set(0, 0, 0); for (let k = 0; k < 3; k++) { const m = q[k] - r; c[k] = Math.max(-m, Math.min(m, e[k])); vA.setComponent(k, Math.abs(v[k]) > .99 ? e[k] - c[k] : 0); } if (vA.lengthSq() < 1e-9) vA.set(0, 1, 0); vA.normalize(); P.setXYZ(i, c[0] + vA.x * r, c[1] + vA.y * r, c[2] + vA.z * r); N.setXYZ(i, vA.x, vA.y, vA.z); }
  return g;
}
export function sculpt(draw, { line = .022, shadow = true } = {}) {
  const { soft, lit } = sculptGeo(draw), m = soft ? new T.Mesh(soft, softMat) : new T.Group(); if (soft) { m.castShadow = shadow; if (line) outline(m, line); } if (lit) { const l = new T.Mesh(lit, litMat); m.add(l); m.lit = l; }
  m.traverse(o => { o.userData.painted = true; o.frustumCulled = false; }); return m;
}
// Many copies of one sculpture, with the ink line (sixty strangers).
const inkInst = new T.ShaderMaterial({ side: T.BackSide, uniforms: { col: { value: OUTLINE_COL }, olW: OL_WIDTH }, vertexShader: 'uniform float olW; void main(){ vec3 n = normalize(mat3(instanceMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4((instanceMatrix * vec4(position, 1.)).xyz + n * .022, 1.); }', fragmentShader: 'uniform vec3 col; void main(){ gl_FragColor = vec4(col, 1.); }' });
export function many(group, geo, n, ink = true, shadow = true) { const m = new T.InstancedMesh(geo, softMat, n), all = [m]; m.castShadow = shadow; m.instanceMatrix.setUsage(T.DynamicDrawUsage); for (let i = 0; i < n; i++) m.setColorAt(i, cA.set('#fff')); if (ink) { const o = new T.InstancedMesh(geo, inkInst, n); o.instanceMatrix = m.instanceMatrix; all.push(o); } for (const o of all) { o.frustumCulled = false; o.userData.painted = o.userData.shared = true; group.add(o); } const p = new T.Object3D();
  return { mesh: m, all, show(on) { for (const o of all) o.visible = on; }, place(i, f) { p.position.set(0, 0, 0); p.rotation.set(0, 0, 0); p.scale.setScalar(1); f(p, i); p.updateMatrix(); m.setMatrixAt(i, p.matrix); }, done() { m.instanceMatrix.needsUpdate = true; } }; }
// One soft round shadow under each of n things, all in one draw. set(i, x, z, r)
let blotMap = null; const flatQ = new T.Quaternion(), at3 = new T.Vector3(), sz3 = new T.Vector3();
export function blots(group, n) {
  blotMap ??= picture(64, (g, S) => { const q = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.55, 'rgba(255,255,255,.7)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, S, S); });
  const m = new T.InstancedMesh(new T.CircleGeometry(1, 12).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: blotMap, color: '#0a0620', transparent: true, depthWrite: false, opacity: .62, toneMapped: false }), n); m.frustumCulled = false; m.renderOrder = 2.5; m.userData.painted = true; m.instanceMatrix.setUsage(T.DynamicDrawUsage); group.add(m);
  return { mesh: m, set(i, x, z, r) { m.setMatrixAt(i, M.compose(at3.set(x, .1, z), flatQ, sz3.set(r, 1, r * .8))); }, done(on) { m.visible = on; m.instanceMatrix.needsUpdate = true; } };
}
// A picture on a card.
export function card(group, w, h, px, draw, { order = 3, lit = false } = {}) { const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * h / w); draw(c.getContext('2d'), c.width, c.height); const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4; const m = new T.Mesh(new T.PlaneGeometry(w, h, 6, 6), lit ? new T.MeshBasicMaterial({ map, transparent: true, side: T.DoubleSide, toneMapped: false }) : new T.MeshToonMaterial({ map, transparent: true, alphaTest: .4, side: T.DoubleSide, gradientMap: toonRamp, emissiveMap: map, emissive: '#5a5a5a' })); m.renderOrder = order; m.userData.painted = true; m.frustumCulled = false; group.add(m); return m; }
export const picture = (px, draw) => { const c = document.createElement('canvas'); c.width = c.height = px; draw(c.getContext('2d'), px); const t = new T.CanvasTexture(c); t.colorSpace = T.NoColorSpace; t.anisotropy = 4; return t; };
