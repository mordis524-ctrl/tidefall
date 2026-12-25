// Shared tools for everything that grows in the Dandledown: a pile of corners (pot), a ramp of colors, and the painted cards that finds, rides and the pass use.
// The dandelions and poppies: puffs.js. Grass and small flowers: cover.js. Rocks: rocks.js. Where: land.plants (js/data/land/bloomPlants.js).
import * as THREE from 'three';
import { breeze } from '../../graphics/materials.js';
import { leafEdge } from '../../graphics/leafEdge.js';
import { seen } from '../looks.js';

const TAU = Math.PI * 2;
export const stream = n => () => ((n = Math.imul(1664525, n) + 1013904223 | 0) >>> 0) / 4294967296;
const V = (x, y, z) => new THREE.Vector3(x, y, z), C = new THREE.Color(), D = new THREE.Color();
export function ramp(pal, v) { const t = Math.min(.999, Math.max(0, v)) * (pal.length - 1), i = t | 0, k = t - i; return C.set(pal[i]).lerp(D.set(pal[i + 1]), k * k * (3 - 2 * k)); }
// ---------- a pile of corners ----------
export function pot() {
  const pos = [], col = [], uv = [], nor = [], idx = [], mid = [], Q = new THREE.Quaternion(), T = new THREE.Quaternion(), UP = V(0, 1, 0), p = V(), n = V();
  return {
    pos, col, idx, mid, get n() { return pos.length / 3; },
    v(x, y, z, c, nx = 0, ny = 1, nz = 0, u = 0, w = 0) { pos.push(x, y, z); col.push(c.r, c.g, c.b); nor.push(nx, ny, nz); uv.push(u, w); mid.push(x, y, z); return pos.length / 3 - 1; },
    card(x, y, z, size, nx, ny, nz, turn, c, cell = 0) {              // a flat picture that looks along n. cell = which of four pictures
      Q.setFromUnitVectors(UP, n.set(nx, ny, nz).normalize()).multiply(T.setFromAxisAngle(UP, turn)); const b = this.n;
      for (let i = 0; i < 4; i++) { const a = i % 2, k = i >> 1; p.set((a - .5) * size, 0, (k - .5) * size).applyQuaternion(Q); this.v(x + p.x, y + p.y, z + p.z, c, n.x, n.y, n.z, (a + cell % 2) / 2, (k + (cell >> 1)) / 2); mid.splice(-3, 3, x, y, z); }
      idx.push(b, b + 2, b + 1, b + 2, b + 3, b + 1);
    },
    tube(path, r0, r1, rings, sides, paint, rib = 0) {                // paint(t, a) = color
      const c = new THREE.CatmullRomCurve3(path.map(q => V(...q))), f = c.computeFrenetFrames(rings), b = this.n, m = V();
      for (let i = 0; i <= rings; i++) { const t = i / rings, o = c.getPoint(t), r = r0 + (r1 - r0) * t; for (let j = 0; j <= sides; j++) { const a = j / sides * TAU, k = r * (1 + rib * Math.cos(a * 5)); m.copy(f.normals[i]).multiplyScalar(Math.cos(a)).addScaledVector(f.binormals[i], Math.sin(a)); const q = paint(t, a, m); this.v(o.x + m.x * k, o.y + m.y * k, o.z + m.z * k, q, m.x, m.y, m.z); } }
      for (let i = 0; i < rings; i++) for (let j = 0; j < sides; j++) { const k = b + i * (sides + 1) + j; idx.push(k, k + 1, k + sides + 1, k + 1, k + sides + 2, k + sides + 1); }
    },
    done() { const g = new THREE.BufferGeometry(); g.setIndex(idx); for (const [n, a, k] of [['position', pos, 3], ['color', col, 3], ['uv', uv, 2], ['normal', nor, 3], ['mid', mid, 3]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); g.computeBoundingSphere(); return g; },
  };
}
// ---------- the painted cards: [seed star, half-open star / ray petals, round flower] ----------
function art() {
  const S = 512, H = S / 2, cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d'); g.lineCap = 'round'; const r = stream(77);
  const cell = (n, draw) => { g.save(); g.beginPath(); g.rect((n % 2) * H, (1 - (n >> 1)) * H, H, H); g.clip(); g.translate((n % 2) * H + H / 2, (1 - (n >> 1)) * H + H / 2); draw(); g.restore(); };
  const star = (n, rays, long) => cell(n, () => {                      // a seed's parachute: thick soft rays with a fluffy end
    const f = g.createRadialGradient(0, 0, 4, 0, 0, 118); f.addColorStop(0, '#ffe6b0'); f.addColorStop(.25, '#fbf0ea'); f.addColorStop(.7, '#ffffff'); f.addColorStop(1, '#ffffff'); g.strokeStyle = g.fillStyle = f;
    for (let i = 0; i < rays; i++) { const a = i / rays * TAU + r() * .16, l = long * (.84 + .2 * r()), x = Math.cos(a), y = Math.sin(a); g.lineWidth = 9; g.beginPath(); g.moveTo(0, 0); g.lineTo(x * l * .8, y * l * .8); g.stroke();
      for (const [s, k] of [[-.30, .94], [0, 1.04], [.30, .94]]) { g.lineWidth = 7.5; g.beginPath(); g.moveTo(x * l * .52, y * l * .52); g.lineTo(Math.cos(a + s * .72) * l * k, Math.sin(a + s * .72) * l * k); g.stroke(); } }
    g.fillStyle = '#ffce62'; g.beginPath(); g.arc(0, 0, 11, 0, 7); g.fill();
  });
  star(0, 13, 108); star(1, 10, 100);
  cell(2, () => { for (let ring = 0; ring < 3; ring++) for (let i = 0; i < 17 - ring * 3; i++) { const a = i / (17 - ring * 3) * TAU + ring * .2, l = 118 - ring * 30; g.save(); g.rotate(a); const f = g.createLinearGradient(0, 0, l, 0); f.addColorStop(0, ['#a8a8a8', '#c0c0c0', '#d8d8d8'][ring]); f.addColorStop(1, ['#e8e8e8', '#f6f6f6', '#ffffff'][ring]); g.fillStyle = f; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(l * .4, -17, l * .9, -17, l, -6); g.lineTo(l * .94, 0); g.lineTo(l, 6); g.bezierCurveTo(l * .9, 17, l * .4, 17, 0, 0); g.fill(); g.restore(); } });
  cell(3, () => { for (const [x, y, q, t] of [[-52, -46, 58, .2], [50, -54, 56, .9], [-46, 54, 56, 1.4], [56, 46, 60, .5], [0, 0, 64, 0]]) { g.save(); g.translate(x, y); g.rotate(t); for (let i = 0; i < 7; i++) { g.rotate(TAU / 7); const f = g.createLinearGradient(0, 0, 0, -q); f.addColorStop(0, '#8c8c8c'); f.addColorStop(.5, '#dcdcdc'); f.addColorStop(1, '#ffffff'); g.fillStyle = f; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-q * .5, -q * .5, -q * .36, -q, 0, -q); g.bezierCurveTo(q * .36, -q, q * .5, -q * .5, 0, 0); g.fill(); } g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(0, 0, q * .24, 0, 7); g.fill(); g.restore(); } });
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
// everything leans in the wind, the more the higher it is
function sway(m, how) {
  const prior = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.customProgramCacheKey = () => key + '-gust' + how;
  m.onBeforeCompile = (sh, r) => { prior.call(m, sh, r); sh.uniforms.gustT = breeze; sh.vertexShader = 'uniform float gustT;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    #ifdef USE_INSTANCING
    { vec3 at=instanceMatrix[3].xyz; float w=sin(gustT*.9-at.x*.10+at.z*.05)*.6+sin(gustT*2.1+at.x*.3+at.z*.2)*.25+.35,h=max(0.,position.y); transformed.x+=${how}*w*h*h*.011; transformed.z+=${how}*.4*w*h*h*.006; transformed.y+=${how}*.012*sin(gustT*3.+position.x*2.+position.z*2.)*min(1.,h); }
    #endif`); };
  return m;
}
// Nothing between the camera and the hero is ever dotted. A bush opens petal by petal (mid = the middle of each card). A giant flower ducks as a whole and stands up
// again behind him (`ducks`: mid = the middle of its crown, 1000 higher as a mark, and in z how wide the crown is)
function opens(m, wide) {
  const prior = m.onBeforeCompile, key = m.customProgramCacheKey(); m.customProgramCacheKey = () => key + '-opens' + wide;
  m.onBeforeCompile = (sh, r) => { prior.call(m, sh, r); sh.uniforms.tfSeen = seen; sh.vertexShader = 'attribute vec3 mid; uniform vec3 tfSeen;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    { vec4 c=vec4(mid,1.);
    #ifdef USE_INSTANCING
      c=instanceMatrix*c;
    #endif
      c=modelViewMatrix*c; vec3 h=(viewMatrix*vec4(tfSeen+vec3(0.,.95,0.),1.)).xyz; float ahead=smoothstep(.6,2.2,c.z-h.z), off=length(c.xy*h.z/min(-.01,c.z)-h.xy);
      float k=1.-ahead*(1.-smoothstep(${wide.toFixed(1)},${(wide + 1.1).toFixed(1)},off)); k*=smoothstep(5.,8.5,-c.z); if(mid.y<500.) transformed=mid+(transformed-mid)*k;
      else { vec3 top=vec3(mid.x,mid.y-1000.,0.); float kk=1.; for(int i=1;i<5;i++){ float u=float(i)*.25; vec4 q=vec4(top*u,1.);
        #ifdef USE_INSTANCING
          q=instanceMatrix*q;
        #endif
        q=modelViewMatrix*q; float wide=u>.9?mid.z:.8; kk=min(kk,1.-smoothstep(.6,2.2,q.z-h.z)*(1.-smoothstep(wide,wide+1.1,length(q.xy*h.z/min(-.01,q.z)-h.xy)))); if(i==4) kk*=smoothstep(5.,9.,-q.z); }
        transformed*=mix(vec3(.42,.2,.42),vec3(1.),kk); } }`); };
  return m;
}
const ducks = (b, x, y, wide) => { for (let i = 0; i < b.mid.length; i += 3) { b.mid[i] = x; b.mid[i + 1] = y + 1000; b.mid[i + 2] = wide; } };
export function materials() {
  const map = art();
  const cards = opens(sway(leafEdge(new THREE.MeshBasicMaterial({ map, alphaTest: .44, side: THREE.DoubleSide, vertexColors: true, toneMapped: false })), '1.'), 2.3), solid = opens(sway(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), '1.'), 2.6), petal = opens(sway(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, toneMapped: false }), '1.'), 2.6), stone = new THREE.MeshLambertMaterial({ vertexColors: true }), flat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, toneMapped: false });
  return { map, cards, solid, petal, stone, flat };
}
