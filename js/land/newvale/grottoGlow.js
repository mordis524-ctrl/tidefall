// THE GROTTO, the light its mushrooms and its water throw on everything. No lights in the scene: a small box of colors (one spot every 80 cm) is filled once behind the loading screen, and the paint of rock, floor, plants, caps and water reads it.
import * as THREE from 'three';
import { GROTTOCAPS, GIANTS, HITS, VEILS } from '../../data/land/newvale/grottoCaps.js';
import { GROTTOLOOK as L, CAVEWATER } from '../../data/land/newvale/colors.js';

const BOX = [57, 34, -177], SIZE = [76, 20, 62], STEP = .8, N = SIZE.map(v => Math.round(v / STEP)), MOST = 2.4, col = v => new THREE.Color(v);
// what shines: how high over its foot, how far, how strong
const SHINE = { parasol: [2.5, 7, .85], twins: [1.6, 6, .75], buttons: [.4, 2.9, .75], bonnets: [.8, 2.9, .70], shelves: [-.1, 2.8, .62], pins: [.2, 2.0, .60] };
let box = null;
function fill() {
  const A = new Float32Array(N[0] * N[1] * N[2] * 3), put = (x, y, z, r, c, k) => { const p = [x, y, z].map((v, i) => (v - BOX[i]) / STEP), q = r / STEP, lo = p.map(v => Math.max(0, Math.ceil(v - q))), hi = p.map((v, i) => Math.min(N[i] - 1, Math.floor(v + q)));
    for (let k_ = lo[2]; k_ <= hi[2]; k_++) for (let j = lo[1]; j <= hi[1]; j++) for (let i = lo[0]; i <= hi[0]; i++) { const d = ((i - p[0]) ** 2 + (j - p[1]) ** 2 + (k_ - p[2]) ** 2) / (q * q); if (d >= 1) continue; const w = (1 - d) * (1 - d) * k, o = ((k_ * N[1] + j) * N[0] + i) * 3; A[o] += c.r * w; A[o + 1] += c.g * w; A[o + 2] += c.b * w; } };
  const mix = L.kins.map(k => col(k.gill).lerp(col(k.heart), .50)), water = col(L.fall.body), pool = col(CAVEWATER.body).lerp(col(CAVEWATER.shine), .25);
  for (const [kind, all] of Object.entries(GROTTOCAPS)) { const [h, r, k] = SHINE[kind]; for (const [x, y, z, a, s, , , , kin] of all) { const o = kind === 'shelves' ? .6 : 0; put(x + Math.sin(a) * o, y + h * s, z + Math.cos(a) * o, r * (.55 + .45 * s), mix[kin], k); } }
  for (const [x, y, z, r, kin] of GIANTS) { put(x, y - .3 * r, z, r * 2.6, mix[kin], .42); put(x, y - 1.1 * r, z, r * 1.7, col(L.kins[kin].heart), .16); }
  for (const [a, b, k] of HITS) for (const t of [.15, .5, .85]) put(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + .3, a[2] + (b[2] - a[2]) * t, k < 0 ? 11 : 6, k < 0 ? pool : water, k < 0 ? .26 : .24);
  for (const [a, b] of VEILS) for (const h of [1, 5, 9, 13]) put((a[0] + b[0]) / 2, a[1] + h, (a[2] + b[2]) / 2, 8, water, .40);          // the bay behind them shines, so one sees it from the way in
  const D = new Uint8Array(N[0] * N[1] * N[2] * 4); for (let i = 0, n = A.length / 3; i < n; i++) { for (let k = 0; k < 3; k++) { const v = A[i * 3 + k]; D[i * 4 + k] = Math.min(255, Math.sqrt(Math.min(1, v / (1 + .22 * v) / MOST)) * 255); } D[i * 4 + 3] = 255; }          // the root keeps dark steps fine
  const t = new THREE.Data3DTexture(D, ...N); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}
export const stir = { value: new THREE.Vector4(0, 0, 0, 0) };          // the middle of the mushrooms that are awake around the hero, and how awake they are
export const glowUniforms = () => ({ glowBox: { value: box ??= fill() }, glowK: { value: L.glow }, tunnelK: { value: L.tunnel }, stir, stirC: { value: col(L.kins[0].heart) } });
export const GLOW = `uniform highp sampler3D glowBox; uniform float glowK,tunnelK; uniform vec4 stir; uniform vec3 stirC;
vec3 tfGlow(vec3 p){ vec3 u=(p-vec3(${BOX.map(v => v.toFixed(1)).join(',')})+${(STEP / 2).toFixed(2)})/vec3(${N.map(v => (v * STEP).toFixed(2)).join(',')}); vec3 g=texture(glowBox,u).rgb; vec3 s=p-stir.xyz; return (g*g*${MOST.toFixed(1)}+stirC*stir.w*exp(-dot(s,s)/9.))*glowK; }
float tfWay(vec3 p,float day){ return 1.-tunnelK*smoothstep(100.,109.,p.x)*(1.-day); }          // the way in is darker than the hall\n`;
