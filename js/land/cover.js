// What grows on the wild ground: tufts of grass, heather, ferns and flowers, only around the hero (one draw call). Where something grows is
// worked out from the spot itself, so it is always the same when you come back. Kinds and how thick: land.cover (data).
import * as THREE from 'three';
import { onWay } from './heights.js';
import { roll } from './paint.js';
import { breeze } from '../graphics/materials.js';
import { stairLight } from '../kit/stairwater.js';

const CELL = 1.02, REACH = 25, MOST = 2600;
export function createCover({ land, H, root }) {
  if (!land.cover) return { update() {} };
  const here = new THREE.Vector3();
  // ---------- sixteen painted tufts in one picture: [grass, heather, fern, flowers / tall grass, clover, thrift, reeds
  //            cotton grass, bluebells, gorse, wine grass / moss cushion, red heather, poppies, rust bracken] ----------
  const S = 256, cv = document.createElement('canvas'); cv.width = S * 4; cv.height = S * 4; const g = cv.getContext('2d'); g.lineCap = 'round';
  const blade = (x, h, lean, w, a, b) => { const f = g.createLinearGradient(0, S - 6, 0, S - 6 - h); f.addColorStop(0, a); f.addColorStop(1, b); g.fillStyle = f; g.beginPath(); g.moveTo(x - w, S - 4); g.quadraticCurveTo(x - w * .5 + lean * .35, S - h * .6, x + lean, S - 6 - h); g.quadraticCurveTo(x + w + lean * .4, S - h * .55, x + w, S - 4); g.fill(); };
  const dot = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const draw = [
    n => { for (let i = 0; i < 17; i++) blade(30 + 196 * roll(i, n, 1), 90 + 120 * roll(i, n, 2), (roll(i, n, 3) - .5) * 110, 5 + 5 * roll(i, n, 4), '#2c6a5c', ['#8fd87c', '#6cc48a', '#c4ec86'][i % 3]); },
    n => { for (let i = 0; i < 13; i++) { const x = 40 + 176 * roll(i, n, 1), h = 90 + 110 * roll(i, n, 2), l = (roll(i, n, 3) - .5) * 80; blade(x, h, l, 3, '#3c4a70', '#6f7fa0'); for (let q = 0; q < 11; q++) { const t = .35 + q / 11 * .65; dot(x + l * t * t + (q % 2 ? 7 : -7) * (1.2 - t), S - 6 - h * t, 10 - 5 * t, ['#8d3f9c', '#d266b4', '#ffa0d2', '#b052b0'][(q + i) % 4]); } } },
    n => { for (let i = 0; i < 9; i++) { const a = -1.25 + i / 8 * 2.5, L = 130 + 70 * roll(i, n, 1); for (let q = 1; q < 15; q++) { const t = q / 15, x = S / 2 + Math.sin(a) * L * t, y = S - 8 - Math.cos(a) * L * t * (1.15 - .4 * t), w = 26 * (1 - t) + 5; g.strokeStyle = ['#2c7a6c', '#46a080', '#78cc92'][(q + i) % 3]; g.lineWidth = 7 - 3 * t; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * w * s - Math.sin(a) * -6, y + Math.sin(a) * w * s - 7); g.stroke(); } } } },
    n => { for (let i = 0; i < 9; i++) blade(40 + 176 * roll(i, n, 1), 60 + 70 * roll(i, n, 2), (roll(i, n, 3) - .5) * 70, 5, '#2c6a5c', '#74c884'); for (let i = 0; i < 9; i++) { const x = 36 + 184 * roll(i, n, 5), h = 80 + 120 * roll(i, n, 6), y = S - 10 - h; g.strokeStyle = '#4c9a78'; g.lineWidth = 4; g.beginPath(); g.moveTo(x + 6, S - 6); g.lineTo(x, y); g.stroke(); const c = ['#ffffff', '#ffd86a', '#ff8fc8', '#ffffff', '#ffb27a'][i % 5]; for (let q = 0; q < 6; q++) dot(x + Math.cos(q * 1.05) * 12, y + Math.sin(q * 1.05) * 9, 9, c); dot(x, y, 7, '#ffc23c'); } },
    n => { for (let i = 0; i < 20; i++) blade(40 + 176 * roll(i, n, 1), 130 + 105 * roll(i, n, 2), (roll(i, n, 3) - .3) * 130, 3.5, '#6a6a62', ['#f0d890', '#d8b878', '#ffe9b0'][i % 3]); },
    n => { for (let i = 0; i < 30; i++) { const x = 24 + 208 * roll(i, n, 1), y = S - 14 - 86 * roll(i, n, 2) ** 1.4, c = ['#4c9a72', '#6cc484', '#8fe09a'][i % 3]; for (let q = 0; q < 3; q++) dot(x + Math.cos(q * 2.1 + i) * 9, y + Math.sin(q * 2.1 + i) * 7, 9.5, c); } for (let i = 0; i < 5; i++) dot(40 + 176 * roll(i, n, 7), S - 40 - 70 * roll(i, n, 8), 11, '#f4e2ff'); },
    n => { for (let i = 0; i < 12; i++) blade(60 + 136 * roll(i, n, 1), 50 + 40 * roll(i, n, 2), (roll(i, n, 3) - .5) * 60, 5, '#35605e', '#7ab894'); for (let i = 0; i < 8; i++) { const x = 44 + 168 * roll(i, n, 5), h = 80 + 90 * roll(i, n, 6); g.strokeStyle = '#6a8a80'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, S - 6); g.lineTo(x, S - 10 - h); g.stroke(); for (let q = 0; q < 9; q++) dot(x + Math.cos(q * .7) * 13, S - 14 - h + Math.sin(q * .7) * 9, 9, ['#ff8f9c', '#ffb8a8', '#e8607e'][q % 3]); } },
    n => { for (let i = 0; i < 12; i++) { const x = 60 + 136 * roll(i, n, 1), h = 150 + 80 * roll(i, n, 2), l = (roll(i, n, 3) - .5) * 60; blade(x, h, l, 4.5, '#2a5a64', '#74b49a'); if (i % 2) { g.fillStyle = '#8a5648'; g.beginPath(); g.ellipse(x + l, S - 8 - h, 8, 22, l * .004, 0, 7); g.fill(); } } },
    // the moor's own: white cotton, blue bells, gold gorse, wine red grass, pale moss with stars, red heather, poppies, bracken gone to rust
    n => { for (let i = 0; i < 10; i++) blade(40 + 176 * roll(i, n, 1), 70 + 70 * roll(i, n, 2), (roll(i, n, 3) - .5) * 70, 4, '#2f5a6a', '#8ac0a8'); for (let i = 0; i < 8; i++) { const x = 40 + 176 * roll(i, n, 5), h = 110 + 100 * roll(i, n, 6), l = (roll(i, n, 7) - .3) * 40; g.strokeStyle = '#7aa09a'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, S - 6); g.quadraticCurveTo(x, S - h * .6, x + l, S - h); g.stroke(); for (let q = 0; q < 9; q++) dot(x + l + 4 + Math.cos(q * 2.4) * 2.6 * Math.sqrt(q + 1) * 1.6, S - h + 6 + Math.sin(q * 2.4) * 3.4 * Math.sqrt(q + 1) * 1.7, 11 - q * .4, ['#d8cdf4', '#f6ecff', '#ffffff'][q % 3]); } },
    n => { for (let i = 0; i < 9; i++) blade(44 + 168 * roll(i, n, 1), 80 + 60 * roll(i, n, 2), (roll(i, n, 3) - .5) * 60, 4.5, '#245a6a', '#6cc0a8'); for (let i = 0; i < 9; i++) { const x = 36 + 180 * roll(i, n, 5), h = 100 + 100 * roll(i, n, 6), d = i % 2 ? 1 : -1; g.strokeStyle = '#5aa08c'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, S - 6); g.quadraticCurveTo(x, S - h - 22, x + 20 * d, S - h); g.stroke(); const a = x + 20 * d, b = S - h; g.fillStyle = ['#5a7cf0', '#86a8ff', '#7a6cf0'][i % 3]; g.beginPath(); g.moveTo(a - 7, b - 4); g.quadraticCurveTo(a - 9, b + 18, a - 17, b + 26); g.lineTo(a - 6, b + 23); g.lineTo(a, b + 30); g.lineTo(a + 6, b + 23); g.lineTo(a + 17, b + 26); g.quadraticCurveTo(a + 9, b + 18, a + 7, b - 4); g.fill(); g.fillStyle = '#d6e2ff'; g.beginPath(); g.ellipse(a - 3, b + 8, 2.4, 8, .2, 0, 7); g.fill(); } },
    n => { for (let i = 0; i < 24; i++) blade(38 + 180 * roll(i, n, 1), 60 + 120 * roll(i, n, 2), (roll(i, n, 3) - .5) * 90, 4.5, '#1f4a48', ['#4a9a6c', '#6cb878'][i % 2]); for (let i = 0; i < 46; i++) { const x = 34 + 188 * roll(i, n, 5), t = roll(i, n, 6), y = S - 34 - 158 * t * (1 - .5 * Math.abs(x / 128 - 1)); dot(x, y, 8.5, '#e0801e'); dot(x - 1, y - 3, 7, ['#ffc02c', '#ffd85a', '#ffae24'][i % 3]); dot(x - 2, y - 5, 2.6, '#fff2b0'); } },
    n => { for (let i = 0; i < 22; i++) blade(38 + 180 * roll(i, n, 1), 110 + 115 * roll(i, n, 2), (roll(i, n, 3) - .35) * 120, 4, '#4a1f48', ['#e2506a', '#ff8a70', '#b8386a', '#f06a5a'][i % 4]); },
    n => { for (let i = 0; i < 44; i++) { const x = 26 + 204 * roll(i, n, 1), y = S - 12 - 62 * roll(i, n, 2) * Math.sin(Math.PI * (x - 10) / 240); dot(x, y, 14, ['#3c8a80', '#5cb49a', '#8adcb8'][i % 3]); dot(x - 3, y - 5, 6, '#b8f4d4'); } for (let i = 0; i < 9; i++) { const x = 40 + 176 * roll(i, n, 7), y = S - 30 - 44 * roll(i, n, 8); for (let q = 0; q < 5; q++) dot(x + Math.cos(q * 1.257) * 7, y + Math.sin(q * 1.257) * 7, 5, '#ffe0f4'); dot(x, y, 4, '#ffd23c'); } },
    n => { for (let i = 0; i < 15; i++) { const x = 34 + 188 * roll(i, n, 1), h = 60 + 90 * roll(i, n, 2), l = (roll(i, n, 3) - .5) * 60; blade(x, h, l, 3, '#4a2444', '#7a5a6a'); for (let q = 0; q < 9; q++) { const t = .3 + q / 9 * .7; dot(x + l * t * t + (q % 2 ? 7 : -7) * (1.2 - t), S - 6 - h * t, 10.5 - 5 * t, ['#8a1c4a', '#d83a68', '#ff8a8a', '#b82a5c'][(q + i) % 4]); } } },
    n => { for (let i = 0; i < 10; i++) blade(40 + 176 * roll(i, n, 1), 60 + 80 * roll(i, n, 2), (roll(i, n, 3) - .5) * 70, 5, '#2c6a5c', '#8ad084'); for (let i = 0; i < 7; i++) { const x = 40 + 176 * roll(i, n, 5), h = 90 + 110 * roll(i, n, 6), y = S - h; g.strokeStyle = '#5aa078'; g.lineWidth = 4; g.beginPath(); g.moveTo(x + 5, S - 6); g.quadraticCurveTo(x + 8, S - h * .5, x, y); g.stroke(); for (let q = 0; q < 5; q++) dot(x + Math.cos(q * 1.257 + i) * 10, y + Math.sin(q * 1.257 + i) * 7, 12, ['#e8302c', '#ff5a3c', '#ff7a4a'][(q + i) % 3]); dot(x - 4, y - 6, 5, '#ffc0a0'); dot(x, y, 5.5, '#4a1838'); } },
    n => { for (let i = 0; i < 8; i++) { const a = -1.3 + i / 7 * 2.6, L = 120 + 80 * roll(i, n, 1); for (let q = 1; q < 14; q++) { const t = q / 14, x = S / 2 + Math.sin(a) * L * t, y = S - 8 - Math.cos(a) * L * t * (1.2 - .5 * t), w = 28 * (1 - t) + 5; g.strokeStyle = ['#8a3a2a', '#d0683a', '#ffa858', '#b8503a'][(q + i) % 4]; g.lineWidth = 7 - 3 * t; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * w * s + Math.sin(a) * 8, y + Math.sin(a) * w * s * .6 + 6); g.stroke(); } } } },
  ];
  const TALL = [1, 1, 1, 1, 1, 1, 1, 1, 1.05, .95, 1.25, 1.12, .7, .9, 1, 1.1];
  draw.forEach((d, n) => { g.save(); g.beginPath(); g.rect((n % 4) * S, (n >> 2) * S, S, S); g.clip(); g.translate((n % 4) * S, (n >> 2) * S); d(n); g.restore(); });
  const map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;

  // two leaning cards back to back: full from above and from the side
  const P = [], U = [], I = []; for (const [turn, lean] of [[0, .32], [1.25, .3], [-1.2, .3]]) { const c = Math.cos(turn), s = Math.sin(turn), k = P.length / 3; for (const [x, y] of [[-.5, 0], [.5, 0], [.5, 1], [-.5, 1]]) { const z = -y * lean; P.push(x * c + z * s, y * .92, -x * s + z * c); U.push(x + .5, y); } I.push(k, k + 1, k + 2, k, k + 2, k + 3); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); geo.setIndex(I);
  const what = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 2), 2); geo.setAttribute('what', what); what.setUsage(THREE.DynamicDrawUsage);
  const mat = new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide });
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { nTime: breeze, nLeaf: stairLight.leaf, nHero: { value: here } });
    sh.vertexShader = 'attribute vec2 what; uniform float nTime; uniform vec3 nHero; varying vec2 vTuft; varying float vShade,vLit;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      { vec3 at=instanceMatrix[3].xyz; float w=sin(nTime*1.6+at.x*.5+at.z*.35)+.4*sin(nTime*3.3+at.x*2.); transformed.x+=position.y*.10*w; vec2 off=at.xz-nHero.xz; float near=smoothstep(1.1,.35,length(off)); transformed.xz+=normalize(off+vec2(.01))*near*.55*position.y; transformed.y*=1.-.45*near;
        vTuft=(vec2(mod(what.x,4.),3.-floor(what.x/4.))+vec2(uv.x,uv.y))*.25; vShade=uv.y; vLit=what.y; }`);
    sh.fragmentShader = 'uniform vec3 nLeaf; varying vec2 vTuft; varying float vShade,vLit;\n' + sh.fragmentShader.replace('#include <map_fragment>', 'vec4 t=texture2D(map,vTuft); if(t.a<.45) discard; diffuseColor.rgb=t.rgb*(.56+.78*vShade)*vLit;').replace('#include <opaque_fragment>', 'outgoingLight*=nLeaf*1.05;\n#include <opaque_fragment>');
  };
  mat.customProgramCacheKey = () => 'tf-cover';
  const mesh = new THREE.InstancedMesh(geo, mat, MOST); mesh.frustumCulled = false; mesh.count = 0; mesh.userData.painted = true; mesh.name = 'cover'; root.add(mesh);

  // ---------- what grows in one square meter (remembered) ----------
  const memo = new Map(), stony = H.built.map(b => b.skin && !['grass', 'vines', 'dirt'].includes(land.skins[b.skin]?.style));
  const bare = (x, z) => {
    if (H.groundAt(x, z) < .35 || H.clearAt(x, z) < .15 || H.bridges.some(b => b.has(x, z) && !b.piece)) return true;
    const o = H.owner[Math.round((z - H.z0) / H.step) * H.nx + Math.round((x - H.x0) / H.step)]; if (o >= 0 && (stony[o] || H.built[o].pts)) return true;
    return (land.roads || []).some(r => onWay(r, x, z, r.w / 2 + .15 - .6 * roll(x * 7, z * 7))) || (land.inlays || []).some(m => Math.hypot(m.x - x, m.z - z) < m.r + .3) || (land.bosses || []).some(b => Math.hypot(b.at[0] - x, b.at[1] - z) < b.r * .55);
  };
  // drifts: each kind keeps together in patches of 10 to 20 meters with crooked edges, like a real moor. [most of it, some, a few]
  function drift(x, z, D) {
    const c = 13, u = x + 2.6 * Math.sin(z * .43) + 1.2 * Math.sin(z * 1.7 + x), v = z + 2.6 * Math.sin(x * .39 + 1); let m = 1e9, w = 0;
    for (let a = Math.floor(u / c) - 1, n = 0; n < 3; n++) for (let b = Math.floor(v / c) - 1, q = 0; q < 3; q++) { const p = a + n, r = b + q, d = (u - (p + roll(p, r, 31)) * c) ** 2 + (v - (r + roll(p, r, 32)) * c) ** 2; if (d < m) { m = d; w = roll(p, r, 33); } }
    return D[(w * D.length) | 0];
  }
  function grows(i, j) {
    const key = i * 65536 + j; let v = memo.get(key); if (v !== undefined) return v;
    const x = (i + .1 + .8 * roll(i, j, 1)) * CELL, z = (j + .1 + .8 * roll(i, j, 2)) * CELL, o = H.owner[Math.round((z - H.z0) / H.step) * H.nx + Math.round((x - H.x0) / H.step)], C = land.cover[o >= 0 ? H.built[o].skin : land.paintAt(x, z)]; v = null;
    if (C) { const patch = roll(Math.floor(i / 5), Math.floor(j / 5), 3), soft = .5 + .5 * Math.sin(x * .21 + Math.sin(z * .17) * 2) * Math.sin(z * .19 + 1.3); if (roll(i, j, 4) < C.thick * (.35 + 1.1 * soft) && !bare(x, z)) { const D = C.drifts && drift(x, z, C.drifts), e = roll(i, j, 6), L = e < .62 ? C.kinds?.slice(0, 2) : C.kinds, k = D ? D[e < .6 ? 0 : e < .86 ? 1 : 2] : L[(((patch + roll(i, j, 5) * .55) % 1) * L.length) | 0]; v = { x, z, y: H.groundAt(x, z) - .05, k, s: C.size * TALL[k] * (.7 + .6 * roll(i, j, 7)), a: roll(i, j, 8) * 6.28, l: .82 + .34 * roll(i, j, 9) }; } }
    if (memo.size > 60000) memo.clear(); memo.set(key, v); return v;
  }
  let ci = 1e9, cj = 1e9; const M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), s = new THREE.Vector3();
  function update(hero) {
    here.set(hero.x, 0, hero.z); const i0 = Math.round(hero.x / 3), j0 = Math.round((hero.z - 4) / 3); if (i0 === ci && j0 === cj) return; ci = i0; cj = j0;
    const X = i0 * 3, Z = j0 * 3; let n = 0;
    for (let j = Math.floor((Z - REACH) / CELL); j <= (Z + 15) / CELL && n < MOST; j++) for (let i = Math.floor((X - REACH) / CELL); i <= (X + REACH) / CELL && n < MOST; i++) {
      const v = grows(i, j); if (!v) continue; mesh.setMatrixAt(n, M.compose(p.set(v.x, v.y, v.z), q.setFromAxisAngle(up, Math.sin(v.a) * .5), s.set(v.s, v.s * .8, v.s))); what.setXY(n++, v.k, v.l);
    }
    mesh.count = n; mesh.instanceMatrix.needsUpdate = true; what.needsUpdate = true;
  }
  return { update, mesh };
}
