// The small things on the ground: a carpet of grass around the hero and the flowers in it, two draws. Where something grows is worked out from the spot
// itself, so it is the same when you come back. Rules of the stripes and of the drifts between them: js/data/land/bloomPlants.js. Colors: bloomColors.js.
// Grass has no color of its own: every blade takes the color of the painted ground it stands on, so a tuft never sits on the meadow like a sticker.
// Flower heads are little pictures that look half up, half to the camera: a clean flower from the game's view and from a lookout.
import { shadeUniforms, shadeFor } from './shade.js';
import * as THREE from 'three';
import { roll } from '../paint.js';
import { breeze } from '../../graphics/materials.js';
import { leafEdge } from '../../graphics/leafEdge.js';
import { ribbonAt, driftAt, faceAt, KIND_OF } from '../../data/land/bloomPlants.js';
import { SMALL } from '../../data/land/bloomColors.js';

const CELL = .78, REACH = 27, MOST = 5200, BLOOMS = 2600, S = 256, TAU = Math.PI * 2;
// ---------- one picture of 4 x 4: the first twelve are flower heads (SMALL), the last four are greenery in shades of gray ----------
export const GREEN = { grass: 12, meadow: 13, feather: 14, dry: 15 };
function art() {
  const cv = document.createElement('canvas'); cv.width = cv.height = S * 4; const g = cv.getContext('2d'); g.lineCap = 'round';
  const dot = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }, C = S / 2;
  const petal = (l, w, tip, fill) => { g.fillStyle = fill; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-w * .55, -l * .28, -w, -l * .92, -w * tip, -l); g.quadraticCurveTo(0, -l * (tip > .3 ? .93 : 1.06), w * tip, -l); g.bezierCurveTo(w, -l * .92, w * .55, -l * .28, 0, 0); g.fill(); };
  const wreath = (k, l, w, tip, c, turn = 0, x = C, y = C, squash = 1) => { for (let i = 0; i < k; i++) { g.save(); g.translate(x, y); g.scale(1, squash); g.rotate((i + turn) / k * TAU); const q = l * (.94 + .1 * roll(i, k, 3)), f = g.createLinearGradient(0, 0, 0, -q), lit = Math.cos((i + turn) / k * TAU + .7); f.addColorStop(0, c[0]); f.addColorStop(.42, lit > -.2 ? c[1] : c[4] || c[0]); f.addColorStop(1, lit > .1 ? c[2] : c[1]); g.shadowColor = c[0]; g.shadowBlur = 5; petal(q, w, tip, f); g.restore(); } };
  const heart = (r, c, x = C, y = C) => { const f = g.createRadialGradient(x - r * .3, y - r * .35, 1, x, y, r); f.addColorStop(0, c[3]); f.addColorStop(1, c[5] || '#c87818'); g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const HEADS = {
    poppy: c => { wreath(4, 112, 74, .75, c); wreath(4, 84, 58, .7, c, .5); dot(C, C, 24, c[0]); dot(C, C, 14, '#2c1028'); for (let i = 0; i < 14; i++) dot(C + Math.cos(i / 14 * TAU) * 27, C + Math.sin(i / 14 * TAU) * 27, 4, i % 2 ? '#f8d060' : '#3a1430'); },
    daisy: c => { wreath(15, 116, 17, .5, c); wreath(15, 96, 15, .5, c, .5); heart(33, c); for (let i = 0; i < 20; i++) dot(C + Math.cos(i * 2.4) * 5.8 * Math.sqrt(i), C + Math.sin(i * 2.4) * 5.8 * Math.sqrt(i), 3, '#ffe88a'); },
    tulip: c => { for (const [a, k] of [[-.42, 0], [.42, 0], [-.2, 1], [.2, 1], [0, 2]]) { g.save(); g.translate(C, C + 92); g.rotate(a); const f = g.createLinearGradient(0, 0, 0, -186); f.addColorStop(0, c[0]); f.addColorStop(.45, c[1]); f.addColorStop(1, c[2]); g.shadowColor = c[0]; g.shadowBlur = 9; petal(184 - k * 8, 58 - k * 4, .12, f); g.restore(); } },
    corn: c => { for (let i = 0; i < 11; i++) for (const t of [-.13, 0, .13]) { g.save(); g.translate(C, C); g.rotate(i / 11 * TAU + t); const f = g.createLinearGradient(0, 0, 0, -118); f.addColorStop(0, c[0]); f.addColorStop(.5, c[1]); f.addColorStop(1, c[2]); petal(t ? 104 : 118, 13, .3, f); g.restore(); } wreath(9, 56, 12, .4, [c[0], c[4] || c[0], c[1]], .3); heart(16, c); },
    cup: c => { wreath(5, 112, 58, .7, c); wreath(5, 80, 44, .7, c, .5); heart(22, c); },
    cosmos: c => { wreath(8, 116, 36, .66, c); heart(25, c); for (let i = 0; i < 12; i++) dot(C + Math.cos(i / 12 * TAU) * 21, C + Math.sin(i / 12 * TAU) * 21, 4.4, '#fff0a0'); },
    spike: c => { for (let r = 0; r < 11; r++) for (let q = 0; q < 5; q++) { const w = 42 * Math.sin(Math.min(1, (r + 1.6) / 6) * 1.5) * (1 - r / 15), x = C + (q - 2) / 2 * w, y = 236 - r * 20 + Math.abs(q - 2) * 5; dot(x, y, 14 - r * .55, c[[0, 1, 1, 2][(q + r) % 4]]); dot(x - 3, y - 4, 6 - r * .2, c[2]); } },
    clock: c => { for (let i = 0; i < 150; i++) { const y = 1 - (i + .5) / 150 * 2, u = Math.sqrt(1 - y * y), q = i * 2.39996, x = u * Math.cos(q), z = u * Math.sin(q); if (z < -.2) continue; g.strokeStyle = c[1]; g.globalAlpha = .5; g.lineWidth = 2; g.beginPath(); g.moveTo(C, C); g.lineTo(C + x * 96, C - y * 96); g.stroke(); g.globalAlpha = 1; for (let k = 0; k < 7; k++) { g.strokeStyle = c[(y * .6 - x * .4 + .2) > 0 ? 2 : 1]; g.lineWidth = 2.6; const a = k / 7 * TAU; g.beginPath(); g.moveTo(C + x * 92, C - y * 92); g.lineTo(C + x * 104 + Math.cos(a) * 17, C - y * 104 + Math.sin(a) * 17); g.stroke(); } } heart(22, c); },
    clover: c => { for (let r = 0; r < 4; r++) for (let i = 0; i < 16 - r * 4; i++) { g.save(); g.translate(C, C + r * 3); g.rotate((i + r * .5) / (16 - r * 4) * TAU); petal(112 - r * 24, 17, .45, c[Math.min(2, r)]); g.restore(); } },
    ember: c => { wreath(6, 112, 40, .1, c); wreath(6, 82, 30, .1, c, .5); heart(18, c); },
  };
  const blades = (n, k, lo, hi, w, bend) => { const L = []; for (let i = 0; i < k; i++) L.push([26 + 204 * (i + roll(i, n, 1)) / k, lo + (hi - lo) * roll(i, n, 2) * (1 - .5 * Math.abs((i + .5) / k * 2 - 1)), (roll(i, n, 3) - .42) * bend, w * (.75 + .5 * roll(i, n, 4)), roll(i, n, 5)]); L.sort((a, b) => b[1] - a[1]); for (const [x, h, l, q, t] of L) { const f = g.createLinearGradient(0, S, 0, S - h); f.addColorStop(0, '#9a9a9a'); f.addColorStop(.5, t < .5 ? '#c4c4c4' : '#b2b2b2'); f.addColorStop(1, t < .3 ? '#ffffff' : '#e2e2e2'); g.fillStyle = f; g.beginPath(); g.moveTo(x - q, S); g.quadraticCurveTo(x - q * .7 + l * .2, S - h * .6, x + l, S - h); g.quadraticCurveTo(x + q * .8 + l * .3, S - h * .55, x + q, S); g.fill(); } };
  const GREENS = [n => blades(n, 24, 70, 190, 7.5, 80), n => { blades(n, 17, 60, 150, 8, 90); for (let i = 0; i < 16; i++) { const x = 30 + 196 * roll(i, n, 7), y = S - 22 - 92 * roll(i, n, 8), a = roll(i, n, 9) * 3 - 1.5; g.save(); g.translate(x, y); g.rotate(a); petal(34, 12, .1, ['#c8c8c8', '#ececec', '#b0b0b0'][i % 3]); g.restore(); } }, n => { blades(n, 12, 70, 150, 5, 80); for (let i = 0; i < 11; i++) { const x = 34 + 188 * roll(i, n, 11), h = 170 + 74 * roll(i, n, 12), l = 14 + 52 * roll(i, n, 13); g.strokeStyle = '#d0d0d0'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, S); g.quadraticCurveTo(x, S - h * .6, x + l, S - h); g.stroke(); for (let q = 0; q < 9; q++) { const t = .60 + q / 9 * .4; g.fillStyle = q % 2 ? '#ffffff' : '#ececec'; g.beginPath(); g.ellipse(x + l * t * t, S - h * t, 8.5 - q * .6, 13, .4, 0, 7); g.fill(); } } }, n => { for (let i = 0; i < 9; i++) { const x = 44 + 168 * (i + .5) / 9, h = 90 + 120 * roll(i, n, 2), l = (roll(i, n, 3) - .5) * 120; g.strokeStyle = ['#8a8a8a', '#c0c0c0', '#707070'][i % 3]; g.lineWidth = 8; g.beginPath(); g.moveTo(x, S); g.bezierCurveTo(x - l * .3, S - h * .4, x + l * .9, S - h * .6, x + l * .5, S - h); g.stroke(); } }];
  Object.entries(SMALL).forEach(([id, d], n) => { g.save(); g.beginPath(); g.rect((n % 4) * S + 1, (n >> 2) * S + 1, S - 2, S - 2); g.clip(); g.translate((n % 4) * S, (n >> 2) * S); HEADS[d.shape](d.c); g.restore(); });
  GREENS.forEach((d, i) => { const n = 12 + i; g.save(); g.beginPath(); g.rect((n % 4) * S + 1, (n >> 2) * S + 1, S - 2, S - 2); g.clip(); g.translate((n % 4) * S, (n >> 2) * S); d(n); g.restore(); });
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
// the shape of one plant: greenery on crossed cards, and `heads` flower heads above it. middle = the middle of a head, role 1 = head
function plant(cards, heads) {
  const P = [], U = [], M = [], I = [], N = [];
  for (let c = 0; c < cards; c++) { const a = [0, 1.15, -1.1][c], u = Math.cos(a), w = Math.sin(a), k = P.length / 3; for (const [x, y] of [[-.5, 0], [.5, 0], [.5, 1], [-.5, 1]]) { P.push(x * u - y * .16 * w, y, -x * w - y * .22); U.push(x + .5, y); M.push(0, 0, 0, 0); N.push(0, 1, 0); } I.push(k, k + 1, k + 2, k, k + 2, k + 3); }
  for (let h = 0; h < heads; h++) { const q = h * 2.39996, r = .54 * Math.sqrt((h + .4) / heads), y = .62 + .34 * roll(h, 5, 91) - .22 * r, k = P.length / 3; for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(x, z, 0); U.push(x * .5 + .5, z * .5 + .5); M.push(Math.cos(q) * r, y, Math.sin(q) * r * .92, 1 + roll(h, 7, 92)); N.push(0, 1, 0); } I.push(k, k + 1, k + 2, k, k + 2, k + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('mid', new THREE.Float32BufferAttribute(M, 4)); g.setIndex(I); return g;
}
export function createCover({ land, H, root, wide }) {
  const here = new THREE.Vector3(), map = art(), [x0, z0, x1, z1] = land.bounds;
  // what: x = greenery (cell), y = light, z = flower (cell) or -1, w = size of its heads
  const paint = (far = false) => { const m = leafEdge(new THREE.MeshLambertMaterial({ map, side: THREE.DoubleSide, alphaTest: .4 })); m.customProgramCacheKey = () => 'tf-bloom-cover2' + far; m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { ...shadeUniforms, nTime: breeze, nHero: { value: here }, soil: { value: wide }, field: { value: new THREE.Vector4(x0, z0, x1 - x0, z1 - z0) } });
    sh.vertexShader = `${shadeFor(land)} attribute vec4 mid,what; uniform float nTime; uniform vec3 nHero; uniform sampler2D soil; uniform vec4 field; varying vec4 vTint; varying float vUp;\n` + sh.vertexShader
      .replace('#include <uv_vertex>', `#include <uv_vertex>
        float cell=mid.w>.5?what.z:what.x; vMapUv=(vec2(mod(cell,4.),3.-floor(cell/4.))+uv)*.25;
        { vec3 at=instanceMatrix[3].xyz; vec2 q=(at.xz-field.xy)/field.zw; vec3 g=textureLod(soil,vec2(q.x,1.-q.y),1.).rgb; vUp=uv.y; vTint=mid.w>.5?vec4(vec3(what.y*(.86+.26*(mid.w-1.))),0.):vec4(g*what.y,1.); vTint.rgb*=tfShade(at); }`)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=vec3(0.,1.,0.);')
      .replace('#include <defaultnormal_vertex>', 'vec3 transformedNormal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);')
      .replace('#include <begin_vertex>', `vec3 transformed=position; { vec3 at=(modelMatrix*vec4(instanceMatrix[3].xyz,1.)).xyz; float tall=position.y;
        if(mid.w>.5){ if(what.z<0.) transformed=vec3(0.); else { tall=mid.y; vec3 up=normalize(vec3(0.,.52,0.)+normalize(cameraPosition-at)*.62), side=normalize(cross(vec3(0.,1.,0.),up)), top=cross(up,side); float a=(mid.w-1.5)*.9; vec2 e=mat2(cos(a),-sin(a),sin(a),cos(a))*position.xy*what.w; mat3 I=mat3(instanceMatrix);
          transformed=mid.xyz+(transpose(I)*(side*e.x+top*e.y))/vec3(dot(I[0],I[0]),dot(I[1],I[1]),dot(I[2],I[2])); } }
        float gust=smoothstep(.2,1.,sin(at.x*.09-nTime*1.1+sin(at.z*.07)*2.)*.5+.5),w=sin(nTime*1.9+at.x*.5+at.z*.35)*.5+.5*sin(nTime*4.1+at.x*2.); transformed.x+=tall*(.06*w+.30*gust); transformed.y*=1.-.10*gust;
        vec2 off=at.xz-nHero.xz; float near=smoothstep(1.15,.3,length(off)); transformed.xz+=normalize(off+vec2(.01))*near*.6*tall; transformed.y*=1.-.5*near;
        transformed*=smoothstep(1.6,4.2,distance(cameraPosition,at));                                 // nothing right in front of the lens
        ${far ? 'transformed*=smoothstep(18.,25.,length(off-vec2(0.,-4.)));' : 'transformed*=1.-smoothstep(22.,27.,length((off-vec2(0.,-4.))*vec2(1.,1.12)));'} }`);
    sh.fragmentShader = 'varying vec4 vTint; varying float vUp;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        if(vTint.a>.5){ float k=diffuseColor.r; diffuseColor.rgb=vTint.rgb*mix(.90,1.40,k*smoothstep(.0,.9,vUp))*mix(vec3(.96,1.,.98),vec3(1.10,1.05,.86),smoothstep(.45,1.,vUp)); } else diffuseColor.rgb*=vTint.rgb*1.06;`)
      .replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;');        // both sides of a blade get the light of the meadow, or every second one is a dark sliver
  }; return m; };
  const near = paint(), layer = (g, most, name) => { const what = new THREE.InstancedBufferAttribute(new Float32Array(most * 4), 4); what.setUsage(THREE.DynamicDrawUsage); g.setAttribute('what', what); const o = new THREE.InstancedMesh(g, near, most); o.frustumCulled = false; o.receiveShadow = true; o.count = 0; o.userData.painted = true; o.name = name; root.add(o); return { o, what, n: 0 }; };
  const grass = layer(plant(3, 0), MOST, 'grass'), blooms = layer(plant(2, 9), BLOOMS, 'blooms'), mesh = grass.o, KINDS = Object.values(SMALL), ID = Object.fromEntries(Object.keys(SMALL).map((k, i) => [k, i]));
  // where nothing grows, worked out once for the whole land: paths and water (asking every path for every tuft took longer than drawing them)
  const no = new Uint8Array(H.nx * H.nz), mark = (P, half, open) => { for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, d] = P[i], r = half + .8, l2 = (c - a) ** 2 + (d - b) ** 2 || 1; for (let j = Math.max(0, Math.floor((Math.min(b, d) - r - H.z0) / H.step)); j <= Math.min(H.nz - 1, (Math.max(b, d) + r - H.z0) / H.step); j++) for (let q = Math.max(0, Math.floor((Math.min(a, c) - r - H.x0) / H.step)); q <= Math.min(H.nx - 1, (Math.max(a, c) + r - H.x0) / H.step); q++) { const x = H.x0 + q * H.step, z = H.z0 + j * H.step, t = Math.min(1, Math.max(0, ((x - a) * (c - a) + (z - b) * (d - b)) / l2)); if (Math.hypot(x - a - (c - a) * t, z - b - (d - b) * t) < half + .1 - open * roll(q, j, 71)) no[j * H.nx + q] = 1; } } };
  for (const r of land.roads) mark(r.pts, r.w / 2, .7); mark(land.brook, 2.7, 0); const L = land.lake; mark([[L.at[0], L.at[1]], [L.at[0] + .01, L.at[1]]], L.r + .4, 0); mark([[65, -25.5], [65.01, -25.5]], 7.4, 0);
  const at = (x, z) => Math.round((z - H.z0) / H.step) * H.nx + Math.round((x - H.x0) / H.step), memo = new Map();
  const bare = (x, z) => (z > -42 && z < -29 && Math.abs(x - 66) < 5.2) /* behind the falls */ || no[Math.round((z - H.z0) / H.step) * H.nx + Math.round((x - H.x0) / H.step)] || H.groundAt(x, z) < -20 || H.clearAt(x, z) < .1 || land.bosses.some((b, i) => Math.hypot(b.at[0] - x, b.at[1] - z) < b.r * (i ? .8 : .62)) || land.finds.some(f => Math.hypot(f.at[0] - x, f.at[1] - z) < 1.7) || H.bridges.some(b => b.has(x, z));
  const view = (x, z) => land.overlooks.some(o => Math.hypot(o.at[0] - x, o.at[1] - z) < 9);          // tall grass at an edge would stand in front of the view
  const flat = (x, z, most = .66) => { const y = H.groundAt(x, z); for (const [a, b] of [[.7, 0], [-.7, 0], [0, .7], [0, -.7]]) if (Math.abs(H.groundAt(x + a, z + b) - y) > most) return false; return true; };        // nothing grows on a wall
  function grows(i, j) {
    const key = i * 65536 + j; let v = memo.get(key); if (v !== undefined) return v; v = null;
    const x = (i + .05 + .9 * roll(i, j, 1)) * CELL, z = (j + .05 + .9 * roll(i, j, 2)) * CELL, e = roll(i, j, 6), q = roll(i, j, 4);
    if (!bare(x, z) && flat(x, z, 1.1)) {
      { let drop = 0, ox = 0, oz = 0; const g = H.groundAt(x, z); for (let q = 0; q < 8; q++) { const u = Math.sin(q * .785), w = Math.cos(q * .785), d = g - H.groundAt(x + u * .95, z + w * .95); if (d > .8) { drop++; ox += u; oz += w; } } if (drop && !view(x, z)) { const l = Math.hypot(ox, oz) || 1; if (q < .92 && land.paintAt(x, z) !== 'bare') { memo.set(key, v = { x: x + ox / l * .15, z: z + oz / l * .15, y: g - .04, green: e < .7 ? 12 : 14, s: 1.25 + .5 * e, tall: .62 + .3 * roll(i, j, 7), a: Math.atan2(ox, oz) + (e - .5) * .8, l: .96 + .1 * e, f: -1, size: 0, nx: ox / l * .85, nz: oz / l * .85 }); return v; } } }          // thick grass hangs out over every edge
      { let rise = 0; const g = H.groundAt(x, z); for (let q = 0; q < 8; q++) if (H.groundAt(x + Math.sin(q * .785) * 1.0, z + Math.cos(q * .785) * 1.0) - g > .6) rise++; if (rise && !view(x, z) && q < .95 && land.paintAt(x, z) !== 'bare') { memo.set(key, v = { x, z, y: g - .06, green: e < .6 ? 12 : e < .85 ? 13 : 14, s: 1.3 + .5 * e, tall: .72 + .4 * roll(i, j, 7), a: (e - .5) * 1.6, l: .92 + .12 * e, f: -1, size: 0, nx: 0, nz: 0 }); return v; } }          // and stands at every foot
      if (!flat(x, z)) { memo.set(key, null); return null; }
      const area = land.paintAt(x, z), r = ribbonAt(land, x, z), wave = .5 + .5 * Math.sin(x * .19 + Math.sin(z * .15) * 2) * Math.sin(z * .17 + 1.3), face = r ? null : faceAt(land, x, z), knoll = Math.hypot(x - land.bosses[0].at[0], z - land.bosses[0].at[1]) < 22, d = r || area === 'bare' ? null : face || (knoll ? null : driftAt(area, x, z)), s = .80 + .5 * roll(i, j, 7), l = .92 + .16 * roll(i, j, 9), a = (roll(i, j, 8) - .5) * 1.5, y = H.groundAt(x, z) - .05;
      const flower = r ? (q < 1 - .55 * r.edge ** 5 ? KIND_OF[r.i] : null) : d && q < d.k * .85 ? d.id : null;
      if (flower) { const F = SMALL[flower]; v = { x, z, y, green: 13, s: s * (r ? .98 : .92), tall: F.tall, a, l, f: ID[flower], size: F.size * (.9 + .25 * e) }; }
      else if (area === 'bare') { if (q < .05 + .10 * wave) v = { x, z, y, green: 15, s: s * 1.1, tall: .75, a, l: .55 + .3 * e, f: e < .16 ? ID.ember : -1, size: .15 }; }
      else if (q < .74 + .26 * wave) { const long = area === 'brink' || area === 'shelf' ? wave > .60 && e < .5 : wave > .86 && e < .4; v = { x, z, y, green: long ? 14 : e < .72 ? 12 : 13, s: s * (long ? 1.15 : 1.05), tall: long ? 1 : .40 + .34 * wave, a, l: long ? l * 1.12 : l, f: -1, size: 0 }; }
    }
    if (memo.size > 90000) memo.clear(); memo.set(key, v); return v;
  }
  let ci = 1e9, cj = 1e9; const M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), s = new THREE.Vector3();
  const nor = new THREE.Vector3(), lie = new THREE.Quaternion(), tilt = v => { const e = .8, a = (H.groundAt(v.x - e, v.z) - H.groundAt(v.x + e, v.z)) / (2 * e), b = (H.groundAt(v.x, v.z - e) - H.groundAt(v.x, v.z + e)) / (2 * e); v.nx = a * .85; v.nz = b * .85; };          // plants on a slope lean with it, or half of them stand inside the hill
  const set = (o, what, n, v) => { if (v.nx === undefined) tilt(v); o.setMatrixAt(n, M.compose(p.set(v.x, v.y, v.z), lie.setFromUnitVectors(up, nor.set(v.nx, 1, v.nz).normalize()).multiply(q.setFromAxisAngle(up, v.a)), s.set(v.s, v.s * v.tall, v.s))); what.setXYZW(n, v.green, v.l, v.f, v.size); };
  let scan = 0; const WIDE = Math.ceil((REACH + 4) / CELL), HIGH = Math.ceil((REACH + 21) / CELL);          // a few cells of the next steps every frame, so a step has nothing left to work out
  function ahead(X, Z) { const a = Math.floor(X / CELL) - WIDE, b = Math.floor((Z - REACH - 4) / CELL), n = WIDE * 2 * (HIGH + 5); for (let k = 0, made = 0; k < 500 && made < 34; k++, scan = (scan + 1) % n) { const i = a + scan % (WIDE * 2), j = b + (scan / (WIDE * 2) | 0); if (memo.has(i * 65536 + j)) continue; const v = grows(i, j); if (v && v.nx === undefined) tilt(v); made++; } }
  function update(dt, t, hero) {
    here.set(hero.x, 0, hero.z); const i0 = Math.round(hero.x / 3), j0 = Math.round((hero.z - 4) / 3); if (i0 === ci && j0 === cj) { ahead(i0 * 3, j0 * 3); return; } ci = i0; cj = j0; const X = i0 * 3, Z = j0 * 3; grass.n = blooms.n = 0;
    for (let j = Math.floor((Z - REACH) / CELL); j <= (Z + 17) / CELL; j++) for (let i = Math.floor((X - REACH) / CELL); i <= (X + REACH) / CELL; i++) { const v = grows(i, j); if (!v) continue; const L = v.f < 0 ? grass : blooms; if (L.n < (L === grass ? MOST : BLOOMS)) set(L.o, L.what, L.n++, v); }
    for (const L of [grass, blooms]) { L.o.count = L.n; for (const [a, w] of [[L.o.instanceMatrix, 16], [L.what, 4]]) { a.clearUpdateRanges(); a.addUpdateRange(0, Math.max(1, L.n) * w); a.needsUpdate = true; } }
  }

  // ---------- the ribbons far away: bigger clumps, in place from the start, one draw per square. They hand over to the real ones near the hero ----------
  const far = paint(true), STEP = 1.5, squares = new Map(), G = plant(1, 9);
  for (let j = Math.ceil(z0 / STEP); j < z1 / STEP; j++) for (let i = Math.ceil(x0 / STEP); i < x1 / STEP; i++) { const x = (i + .8 * roll(i, j, 81)) * STEP, z = (j + .8 * roll(i, j, 82)) * STEP, r = ribbonAt(land, x, z), k = r ? KIND_OF[r.i] : Math.hypot(x - land.bosses[0].at[0], z - land.bosses[0].at[1]) < 22 ? faceAt(land, x, z)?.id : driftAt(land.paintAt(x, z), x, z, .45)?.id; if (!k || r?.edge > .9 || bare(x, z) || !flat(x, z)) continue; const key = Math.floor(x / 45) + ',' + Math.floor(z / 45); if (!squares.has(key)) squares.set(key, []); squares.get(key).push({ x, z, y: H.groundAt(x, z) - .08, green: 13, s: 1.75 + .5 * roll(i, j, 83), tall: .42 * SMALL[k].tall, a: (roll(i, j, 84) - .5) * 1.4, l: .94 + .14 * roll(i, j, 85), f: ID[k], size: SMALL[k].size * 2.05 }); }
  for (const list of squares.values()) { const g = G.clone(), w = new THREE.InstancedBufferAttribute(new Float32Array(list.length * 4), 4), o = new THREE.InstancedMesh(g, far, list.length); g.setAttribute('what', w); list.forEach((v, n) => set(o, w, n, v)); o.computeBoundingSphere(); o.boundingSphere.radius += 2; o.userData.painted = true; o.matrixAutoUpdate = false; o.name = 'fields'; root.add(o); }
  return { update, mesh };
}
