// The small things on the ground around the hero, in one draw: the flowers of the ribbons, drifts of grass, thorns on the bare hill. Where
// something grows is worked out from the spot itself, so it is the same when you come back. Rules of the stripes: js/data/land/bloomPlants.js.
import * as THREE from 'three';
import { roll } from '../paint.js';
import { breeze } from '../../graphics/materials.js';
import { leafEdge } from '../../graphics/leafEdge.js';
import { ribbonAt, KIND_OF } from '../../data/land/bloomPlants.js';

const CELL = .86, REACH = 26, MOST = 4200, S = 256;
const DRIFTS = {   // [most of it, some, a few]: 0 meadow grass, 1 butter grass, 2 poppies, 3 tulips, 4 daisies, 5 cornflowers, 6 cosmos, 7 buttercups, 8 small clocks, 9 clover, 10 feather grass, 11 thorns, 12 lavender, 13 ferns, 14 bells, 15 dry stalks
  ribbon: [[0, 4, 8], [9, 7, 4], [0, 9, 14], [7, 9, 0]], puff: [[0, 13, 8], [9, 8, 4], [13, 14, 0], [14, 9, 8], [0, 12, 8]], shelf: [[1, 10, 3], [3, 0, 7], [10, 12, 1], [1, 2, 0], [7, 1, 9]], hill: [[0, 5, 7], [5, 9, 4], [1, 12, 0], [9, 4, 14]], brink: [[10, 6, 1], [10, 12, 8], [1, 7, 0], [6, 10, 4]], bare: [[15, 11, 11], [11, 15, 15]],
};
const TALL = [1, 1.1, 1.12, 1.05, .95, 1, 1.12, .85, 1.15, .6, 1.3, 1.1, 1.05, .95, 1, 1.05];
function art() {
  const cv = document.createElement('canvas'); cv.width = cv.height = S * 4; const g = cv.getContext('2d'); g.lineCap = 'round'; const TAU = 6.2832;
  const blade = (x, h, lean, w, a, b) => { const f = g.createLinearGradient(0, S - 6, 0, S - 6 - h); f.addColorStop(0, a); f.addColorStop(1, b); g.fillStyle = f; g.beginPath(); g.moveTo(x - w, S - 2); g.quadraticCurveTo(x - w * .5 + lean * .35, S - h * .6, x + lean, S - 6 - h); g.quadraticCurveTo(x + w + lean * .4, S - h * .55, x + w, S - 2); g.fill(); };
  const dot = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const grass = (n, k, lo, hi, w, a, B) => { for (let i = 0; i < k; i++) blade(26 + 204 * roll(i, n, 1), lo + (hi - lo) * roll(i, n, 2), (roll(i, n, 3) - .4) * 110, w * (.8 + .5 * roll(i, n, 4)), a, B[i % B.length]); };
  const stems = (n, k, lo, hi, head, green = '#4fa24c') => { const L = []; for (let i = 0; i < k; i++) L.push([34 + 188 * ((i + .5 * roll(i, n, 5)) / k), lo + (hi - lo) * roll(i, n, 6), roll(i, n, 7) - .5, i]); L.sort((a, b) => b[1] - a[1]); for (const [x, h, l, i] of L) { const u = x + l * 34, y = S - h; g.strokeStyle = green; g.lineWidth = 5; g.beginPath(); g.moveTo(x, S - 2); g.quadraticCurveTo(x, S - h * .5, u, y); g.stroke(); head(u, y, i, l); } };
  const petals = (x, y, k, r, w, c0, c1, heart, hr, flat = .74) => { for (let i = 0; i < k; i++) { g.save(); g.translate(x, y); g.scale(1, flat); g.rotate(i / k * TAU + x); const f = g.createLinearGradient(0, 0, 0, -r); f.addColorStop(0, c0); f.addColorStop(1, c1); g.fillStyle = f; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-w, -r * .5, -w * .7, -r, 0, -r); g.bezierCurveTo(w * .7, -r, w, -r * .5, 0, 0); g.fill(); g.restore(); } if (hr) dot(x, y, hr, heart); };
  const D = [
    n => grass(n, 22, 80, 200, 6, '#2f8248', ['#86d24c', '#5cb84c', '#c6ea5c', '#74c84c']),
    n => grass(n, 24, 110, 225, 5, '#8aa83c', ['#f4e470', '#e2dc58', '#f8f09a', '#c8e05c']),
    n => { grass(n, 10, 60, 120, 5, '#2a7a48', ['#6cc04c', '#8cd454']); stems(n, 10, 100, 216, (x, y, i) => { petals(x, y, 5, 31, 25, '#9c1030', ['#ff4a34', '#ff6a40', '#f4302c'][i % 3], '#30102c', 8); dot(x - 9, y - 12, 5, '#ffb890'); }); },
    n => { grass(n, 11, 70, 130, 7, '#2a7a50', ['#6cc060', '#98d85c']); stems(n, 7, 110, 210, (x, y, i) => { const c = [['#c23a14', '#ff8a1e', '#ffc04a'], ['#d85a10', '#ffa42c', '#ffe07a']][i % 2]; for (const [a, k] of [[-.34, 0], [.34, 0], [0, 1]]) { g.save(); g.translate(x, y + 16); g.rotate(a); const f = g.createLinearGradient(0, 0, 0, -50); f.addColorStop(0, c[0]); f.addColorStop(.5, c[1]); f.addColorStop(1, c[2]); g.fillStyle = f; g.beginPath(); g.moveTo(0, 4); g.bezierCurveTo(-27, -8, -17, -42, 0, -52); g.bezierCurveTo(17, -42, 27, -8, 0, 4); g.fill(); g.restore(); } }); },
    n => { grass(n, 12, 60, 120, 5, '#2a7a48', ['#6cc04c', '#8cd454']); stems(n, 14, 80, 214, (x, y) => petals(x, y, 11, 30, 8, '#c0b0dc', '#f0ecf0', '#ffc62c', 10)); },
    n => { grass(n, 12, 70, 130, 4.5, '#2a7060', ['#5cb47c', '#7ccc74']); stems(n, 12, 90, 214, (x, y, i) => petals(x, y, 9, 28, 11, '#2834a4', ['#4c80ff', '#6e9cff', '#3c68f0'][i % 3], '#fff0a8', 7), '#469a6c'); },
    n => { grass(n, 11, 80, 140, 4, '#2a7a50', ['#6cc060', '#8cd060']); stems(n, 10, 100, 218, (x, y, i) => petals(x, y, 7, 31, 16, '#b01868', ['#ff5aa8', '#ff8cc4', '#f43c94'][i % 3], '#ffe05a', 9)); },
    n => { grass(n, 14, 50, 100, 5, '#2f8248', ['#7ccc4c', '#a4dc54']); stems(n, 19, 70, 212, (x, y) => petals(x, y, 5, 23, 16, '#ffb81c', '#ffee48', '#fff8b0', 7)); },
    n => { grass(n, 11, 50, 110, 6, '#2f8248', ['#6cc04c', '#94d850']); stems(n, 7, 120, 214, (x, y) => { for (let i = 0; i < 22; i++) { const a = i * 2.4, r = 27; g.strokeStyle = i % 2 ? '#f0ecee' : '#dccce0'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * .92); g.stroke(); dot(x + Math.cos(a) * r, y + Math.sin(a) * r * .92, 5.4, i % 3 ? '#f4f0ee' : '#f4e6c8'); } dot(x, y, 8, '#f4b23c'); }); },
    n => { for (let i = 0; i < 34; i++) { const x = 22 + 212 * roll(i, n, 1), y = S - 12 - 80 * roll(i, n, 2), c = ['#3c9a50', '#5cb84c', '#8cd454'][i % 3]; for (let q = 0; q < 3; q++) dot(x + Math.cos(q * 2.1 + i) * 11, y + Math.sin(q * 2.1 + i) * 8, 11, c); } for (let i = 0; i < 7; i++) dot(30 + 196 * roll(i, n, 7), S - 50 - 60 * roll(i, n, 8), 12, i % 2 ? '#fff0f6' : '#ffc8e0'); },
    n => { for (let i = 0; i < 13; i++) { const x = 34 + 188 * roll(i, n, 1), h = 150 + 90 * roll(i, n, 2), l = 18 + 50 * roll(i, n, 3); blade(x, h, l, 3.4, '#94ac44', '#ecdc80'); for (let q = 0; q < 8; q++) { const t = .62 + q / 8 * .4; g.fillStyle = ['#f0e2bc', '#f0d08c', '#f0ead8'][q % 3]; g.beginPath(); g.ellipse(x + l * t * t, S - 6 - h * t, 9 - q * .6, 13, .4, 0, 7); g.fill(); } } },
    n => { for (let i = 0; i < 9; i++) { const x = 40 + 176 * roll(i, n, 1), h = 100 + 110 * roll(i, n, 2), l = (roll(i, n, 3) - .5) * 120; g.strokeStyle = ['#3a2430', '#58404a', '#2a1624'][i % 3]; g.lineWidth = 7; g.beginPath(); g.moveTo(x, S); g.bezierCurveTo(x - l * .4, S - h * .4, x + l, S - h * .5, x + l * .6, S - h); g.stroke(); for (let q = 1; q < 6; q++) { const t = q / 6, u = x + l * t * .6, y = S - h * t; g.lineWidth = 5; g.beginPath(); g.moveTo(u, y); g.lineTo(u + (q % 2 ? 17 : -17), y - 13); g.stroke(); } } dot(120, 96, 8, '#c8203c'); },
    n => { grass(n, 8, 60, 110, 4, '#2f7a50', ['#7cc06c']); stems(n, 9, 120, 215, (x, y) => { for (let q = 0; q < 9; q++) dot(x + (q % 2 ? 7 : -7) * (1 - q * .07), y + 44 - q * 7, 9 - q * .4, ['#7a4cd0', '#a878f0', '#d0a8ff'][q % 3]); }, '#6a9a68'); },
    n => { for (let i = 0; i < 9; i++) { const a = -1.25 + i / 8 * 2.5, L = 130 + 70 * roll(i, n, 1); for (let q = 1; q < 15; q++) { const t = q / 15, x = S / 2 + Math.sin(a) * L * t, y = S - 6 - Math.cos(a) * L * t * (1.15 - .4 * t), w = 28 * (1 - t) + 5; g.strokeStyle = ['#2f8a48', '#50b04c', '#9cdc58'][(q + i) % 3]; g.lineWidth = 8 - 3 * t; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * w * s + Math.sin(a) * 6, y + Math.sin(a) * w * s - 7); g.stroke(); } } } },
    n => { grass(n, 11, 80, 150, 5, '#2a7a50', ['#5cb45c', '#84cc58']); stems(n, 6, 130, 215, (x, y, i, l) => { for (let q = 0; q < 3; q++) { const u = x + (q - 1) * 15, w = y + 8 + Math.abs(q - 1) * 9; g.fillStyle = ['#ff9ac8', '#ffc4dc', '#ff74b0'][q]; g.beginPath(); g.moveTo(u - 5, w - 9); g.quadraticCurveTo(u - 9, w + 9, u - 14, w + 17); g.lineTo(u - 4, w + 13); g.lineTo(u, w + 19); g.lineTo(u + 4, w + 13); g.lineTo(u + 14, w + 17); g.quadraticCurveTo(u + 9, w + 9, u + 5, w - 9); g.fill(); } }); },
    n => grass(n, 15, 70, 190, 3.6, '#4a3c40', ['#9a8c80', '#b4a490', '#7c6c68']),
  ];
  D.forEach((d, n) => { g.save(); g.beginPath(); g.rect((n % 4) * S + 1, (n >> 2) * S + 1, S - 2, S - 2); g.clip(); g.translate((n % 4) * S, (n >> 2) * S); d(n); g.restore(); });
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
export function createCover({ land, H, root }) {
  const here = new THREE.Vector3(), P = [], U = [], I = [];
  for (const [turn, lean] of [[0, .34], [1.25, .3], [-1.2, .3]]) { const c = Math.cos(turn), s = Math.sin(turn), k = P.length / 3; for (const [x, y] of [[-.5, 0], [.5, 0], [.5, 1], [-.5, 1]]) { const z = -y * lean; P.push(x * c + z * s, y * .95, -x * s + z * c); U.push(x + .5, y); } I.push(k, k + 1, k + 2, k, k + 2, k + 3); }
  { const k = P.length / 3; for (const [x, y] of [[-.52, 0], [.52, 0], [.52, 1], [-.52, 1]]) { P.push(x, .50 + .30 * y, .34 - .72 * y); U.push(x / 1.04 + .5, .46 + .52 * y); } I.push(k, k + 1, k + 2, k, k + 2, k + 3); }        // and the crown of the tuft, laid over it: from above it is a cushion, not a star
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); geo.setIndex(I);
  const what = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 2), 2); what.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('what', what);
  const mat = leafEdge(new THREE.MeshBasicMaterial({ map: art(), side: THREE.DoubleSide, alphaTest: .42 }));
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { nTime: breeze, nHero: { value: here } });
    sh.vertexShader = 'attribute vec2 what; uniform float nTime; uniform vec3 nHero; varying float vShade,vLit;\n' + sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv=(vec2(mod(what.x,4.),3.-floor(what.x/4.))+uv)*.25; vShade=uv.y; vLit=what.y;').replace('#include <begin_vertex>', `#include <begin_vertex>
      if(gl_VertexID>11&&(what.x<1.5||(what.x>8.5&&what.x<11.5)||what.x>12.5)) transformed=vec3(0.);      // only flowers wear the crown card, blades would lie there like slats
      { vec3 at=instanceMatrix[3].xyz; float gust=smoothstep(.2,1.,sin(at.x*.09-nTime*1.1+sin(at.z*.07)*2.)*.5+.5); float w=sin(nTime*1.9+at.x*.5+at.z*.35)*.5+.5*sin(nTime*4.1+at.x*2.); transformed.x+=position.y*(.07*w+.34*gust); transformed.y*=1.-.12*gust;
        vec2 off=at.xz-nHero.xz; float near=smoothstep(1.15,.3,length(off)); transformed.xz+=normalize(off+vec2(.01))*near*.6*position.y; transformed.y*=1.-.5*near; }`);
    sh.fragmentShader = 'varying float vShade,vLit;\n' + sh.fragmentShader.replace('#include <alphatest_fragment>', '#include <alphatest_fragment>\ndiffuseColor.rgb*=(.66+.50*vShade)*vLit;');
  };
  mat.customProgramCacheKey = () => 'tf-bloom-cover';
  const mesh = new THREE.InstancedMesh(geo, mat, MOST); mesh.frustumCulled = false; mesh.count = 0; mesh.userData.painted = true; mesh.name = 'cover'; root.add(mesh);
  // where nothing grows, worked out once for the whole land: paths and water (asking every path for every tuft took longer than drawing them)
  const no = new Uint8Array(H.nx * H.nz), mark = (P, half, open) => { for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, d] = P[i], r = half + .8, l2 = (c - a) ** 2 + (d - b) ** 2 || 1; for (let j = Math.max(0, Math.floor((Math.min(b, d) - r - H.z0) / H.step)); j <= Math.min(H.nz - 1, (Math.max(b, d) + r - H.z0) / H.step); j++) for (let q = Math.max(0, Math.floor((Math.min(a, c) - r - H.x0) / H.step)); q <= Math.min(H.nx - 1, (Math.max(a, c) + r - H.x0) / H.step); q++) { const x = H.x0 + q * H.step, z = H.z0 + j * H.step, t = Math.min(1, Math.max(0, ((x - a) * (c - a) + (z - b) * (d - b)) / l2)); if (Math.hypot(x - a - (c - a) * t, z - b - (d - b) * t) < half + .1 - open * roll(q, j, 71)) no[j * H.nx + q] = 1; } } };
  for (const r of land.roads) mark(r.pts, r.w / 2, .7); mark(land.brook, 2, 0); const L = land.lake; mark([[L.at[0], L.at[1]], [L.at[0] + .01, L.at[1]]], L.r + .4, 0); mark([[65, -25.5], [65.01, -25.5]], 6, 0);
  const at = (x, z) => Math.round((z - H.z0) / H.step) * H.nx + Math.round((x - H.x0) / H.step), memo = new Map();
  const bare = (x, z) => land.bare?.(x, z) || (z > -42 && z < -29 && Math.abs(x - 66) < 5.2) /* behind the falls */ || no[Math.round((z - H.z0) / H.step) * H.nx + Math.round((x - H.x0) / H.step)] || H.groundAt(x, z) < -20 || H.clearAt(x, z) < .1 || land.bosses.some(b => Math.hypot(b.at[0] - x, b.at[1] - z) < b.r * .8) || land.finds.some(f => Math.hypot(f.at[0] - x, f.at[1] - z) < 1.7) || H.bridges.some(b => b.has(x, z));
  function patch(x, z, D) { const c = 9, u = x + 2.4 * Math.sin(z * .43) + 1.2 * Math.sin(z * 1.7 + x), v = z + 2.4 * Math.sin(x * .39 + 1); let m = 1e9, w = 0; for (let a = Math.floor(u / c) - 1, n = 0; n < 3; n++) for (let b = Math.floor(v / c) - 1, q = 0; q < 3; q++) { const p = a + n, r = b + q, d = (u - (p + roll(p, r, 31)) * c) ** 2 + (v - (r + roll(p, r, 32)) * c) ** 2; if (d < m) { m = d; w = roll(p, r, 33); } } return D[(w * D.length) | 0]; }
  function grows(i, j) {
    const key = i * 65536 + j; let v = memo.get(key); if (v !== undefined) return v; v = null;
    const x = (i + .05 + .9 * roll(i, j, 1)) * CELL, z = (j + .05 + .9 * roll(i, j, 2)) * CELL, r = ribbonAt(land, x, z), e = roll(i, j, 6), q = roll(i, j, 4), rim = H.clearAt(x, z), hem = rim > -.75 && rim < .95 && H.groundAt(x, z) > -20 && !no[at(x, z)];
    if (hem) { const kind = land.paintAt(x, z), k = kind === 'bare' ? 15 : e < .55 ? 0 : e < .75 ? 13 : e < .9 ? 9 : 8; v = { x, z, y: H.groundAt(x, z) - .08, k, s: 1.25 * TALL[k] * (.75 + .5 * roll(i, j, 7)), a: roll(i, j, 8) * 6.28, l: .84 + .24 * roll(i, j, 9) }; }        // thick grass hangs over every edge and grows at every foot
    else if (r ? q < 1 - .7 * r.edge ** 4 : q < .40 + .44 * (.5 + .5 * Math.sin(x * .21 + Math.sin(z * .17) * 2) * Math.sin(z * .19 + 1.3))) if (!bare(x, z)) {
      const D = r ? [KIND_OF[r.i], KIND_OF[r.i], 0] : patch(x, z, DRIFTS[land.paintAt(x, z)] || DRIFTS.hill), k = D[e < .58 ? 0 : e < .86 ? 1 : 2];
      v = { x, z, y: H.groundAt(x, z) - .05, k, s: (r ? 1.02 : .92) * TALL[k] * (.62 + .78 * roll(i, j, 7)), a: roll(i, j, 8) * 6.28, l: .84 + .34 * roll(i, j, 9) };
    }
    if (memo.size > 90000) memo.clear(); memo.set(key, v); return v;
  }
  let ci = 1e9, cj = 1e9; const M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), s = new THREE.Vector3();
  function update(dt, t, hero) {
    here.set(hero.x, 0, hero.z); const i0 = Math.round(hero.x / 3), j0 = Math.round((hero.z - 4) / 3); if (i0 === ci && j0 === cj) return; ci = i0; cj = j0; const X = i0 * 3, Z = j0 * 3; let n = 0;
    for (let j = Math.floor((Z - REACH) / CELL); j <= (Z + 15) / CELL && n < MOST; j++) for (let i = Math.floor((X - REACH) / CELL); i <= (X + REACH) / CELL && n < MOST; i++) { const v = grows(i, j); if (!v) continue; mesh.setMatrixAt(n, M.compose(p.set(v.x, v.y, v.z), q.setFromAxisAngle(up, Math.sin(v.a) * .5), s.set(v.s, v.s * .84, v.s))); what.setXY(n++, v.k, v.l); }
    mesh.count = n; mesh.instanceMatrix.needsUpdate = true; what.needsUpdate = true;
  }

  // ---------- the ribbons far away: raised clumps over the painted stripes, in place from the start, one draw per square. They hand over to the real tufts near the hero ----------
  const far = mat.clone(), was = mat.onBeforeCompile; far.onBeforeCompile = sh => { was(sh); sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', '{ float d=length(instanceMatrix[3].xz-nHero.xz-vec2(0.,-4.)); transformed*=smoothstep(17.,24.,d); }\n#include <project_vertex>'); }; far.customProgramCacheKey = () => 'tf-bloom-fields';
  const STEP = 1.75, squares = new Map(), [x0, z0, x1, z1] = land.bounds;
  for (let j = Math.ceil(z0 / STEP); j < z1 / STEP; j++) for (let i = Math.ceil(x0 / STEP); i < x1 / STEP; i++) { const x = (i + .8 * roll(i, j, 81)) * STEP, z = (j + .8 * roll(i, j, 82)) * STEP, r = ribbonAt(land, x, z); if (!r || r.edge > .84 || bare(x, z)) continue; const key = Math.floor(x / 45) + ',' + Math.floor(z / 45); if (!squares.has(key)) squares.set(key, []); squares.get(key).push([x, z, KIND_OF[r.i], 1.9 + .7 * roll(i, j, 83), roll(i, j, 84) - .5, .86 + .3 * roll(i, j, 85)]); }
  for (const list of squares.values()) { const g = geo.clone(), w = new THREE.InstancedBufferAttribute(new Float32Array(list.length * 2), 2), o = new THREE.InstancedMesh(g, far, list.length); g.setAttribute('what', w); list.forEach(([x, z, k, size, a, l], n) => { o.setMatrixAt(n, M.compose(p.set(x, H.groundAt(x, z) - .08, z), q.setFromAxisAngle(up, a), s.set(size, size * .55, size))); w.setXY(n, k, l); }); o.computeBoundingSphere(); o.boundingSphere.radius += 2; o.userData.painted = true; o.matrixAutoUpdate = false; o.name = 'fields'; root.add(o); }
  return { update, mesh };
}
