// ITEMS IN 3D: builds the model of any item for the reward cards and the Bag (js/data/itemShow.js has the numbers).
//   const m = await itemModel(it, { rim: '#hex', rimPower })   null when the item has no 3D version (unknown names)
//   m.root    centered on 0, standing along Y, 1 unit on its longest side
//   m.half    { h, r } half height and radius around the Y axis, to fit it in a frame
//   m.face    turn around Y that shows its broad side (blades, bows and gems are flat: 0 or a quarter turn, say)
//   m.kind    'weapon' | 'stone' | 'egg' | 'gold'
//   m.pulse(t)  breathing glow of the glowing parts
//   m.dispose() frees everything made here. The loaded weapon itself is shared with the game's own hands, so all of it is
//               wrapped in light copies: the game's renderer never notices this one coming and going.
import * as THREE from 'three';
import { loadWeaponModel, WEAPONS } from '../weapons.js';
import { gltfLoader } from '../models.js';
import { modelFor } from '../data/gear.js';
import { STONES } from '../data/tidestones.js';
import { EGG_PALETTES } from '../data/itemArt.js';
import { ITEM_LIGHT as L } from '../data/itemShow.js';
import { iconInner } from '../ui/icons.js';
import { toonRamp } from '../core.js';

export const has3d = it => !!it && !!(it.goldCard || it.egg || it.stone || WEAPONS[modelFor(it.name)]);

// light that only adds to what is behind the canvas (a see-through canvas would otherwise darken the page under a glow)
export const ADD = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
  blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };

export async function itemModel(it, { rim = '#ffffff', rimPower = 1 } = {}) {
  if (!has3d(it)) return null;
  const kind = it.goldCard ? 'gold' : it.egg ? 'egg' : it.stone ? 'stone' : 'weapon', kit = makeKit(rim, rimPower * (L.rimOn[kind] ?? 1));
  try {
    return finish(kind === 'gold' ? buildGold(kit) : kind === 'egg' ? buildEgg(it.egg, kit) : kind === 'stone' ? await buildStone(it.stone, it.rank, kit) : await buildWeapon(modelFor(it.name), kit), kit, kind);
  } catch (err) { kit.dispose(); throw err; }
}

// the same model by weapon id, for tools/item-pictures.mjs
export async function weaponModel(id, { rim, rimPower }) { const kit = makeKit(rim, rimPower); return finish(await buildWeapon(id, kit), kit, 'weapon'); }

function finish(obj, kit, kind) {
  const root = new THREE.Group(), fit = new THREE.Group(); fit.add(obj); root.add(fit); root.updateMatrixWorld(true);
  const box = new THREE.Box3(), part = new THREE.Box3();
  obj.traverse(o => { if (o.isMesh && !o.userData.soft) box.union(part.setFromObject(o)); });
  const s = box.getSize(new THREE.Vector3()), k = 1 / Math.max(s.x, s.y, s.z);
  fit.scale.setScalar(k); fit.position.copy(box.getCenter(new THREE.Vector3())).multiplyScalar(-k);
  return { root, kind, face: kind === 'weapon' ? broadSide(obj) : 0, half: { h: s.y * k / 2, r: Math.max(s.x, s.z) * k / 2 }, dispose: kit.dispose,
    pulse(t) { for (const m of kit.soft) m.uniforms.power.value = m.userData.power * (.82 + .18 * Math.sin(t * 2.1)); } };
}

// The direction a weapon is widest in, seen along its handle. Old and new models disagree on which way is the front, so it is measured.
function broadSide(obj) {
  let n = 0, xx = 0, zz = 0, xz = 0, mx = 0, mz = 0; const v = new THREE.Vector3(), all = [];
  obj.traverse(o => { if (!o.isMesh || o.userData.soft || o.userData.ol) return; const q = o.geometry.attributes.position; for (let i = 0; i < q.count; i += 3) { v.fromBufferAttribute(q, i).applyMatrix4(o.matrixWorld); all.push(v.x, v.z); mx += v.x; mz += v.z; n++; } });
  mx /= n; mz /= n; for (let i = 0; i < all.length; i += 2) { const x = all[i] - mx, z = all[i + 1] - mz; xx += x * x; zz += z * z; xz += x * z; }
  if (Math.hypot(xx - zz, 2 * xz) < .15 * (xx + zz)) return 0;   // round all the way: as it was made
  return Math.atan2(2 * xz, xx - zz) / 2;   // wide side to the left and right of the screen
}

// How much room a model takes on screen with its best face showing and its handle leaned by `tilt`: { x, y } = middle, { w, h } = size.
export function extent(m, tilt) {
  const M = new THREE.Matrix4().makeRotationZ(tilt).multiply(new THREE.Matrix4().makeRotationY(m.face)), at = new THREE.Matrix4(), v = new THREE.Vector3(), box = new THREE.Box3(); m.root.updateMatrixWorld(true);
  const inv = m.root.matrixWorld.clone().invert();
  m.root.traverse(o => { if (!o.isMesh || o.userData.soft) return; at.copy(M).multiply(inv).multiply(o.matrixWorld); const q = o.geometry.attributes.position; for (let i = 0; i < q.count; i++) box.expandByPoint(v.fromBufferAttribute(q, i).applyMatrix4(at)); });
  return { x: (box.min.x + box.max.x) / 2, y: (box.min.y + box.max.y) / 2, w: box.max.x - box.min.x, h: box.max.y - box.min.y };
}

// ---- shared pieces: every copy is written down so dispose() gets all of it
function makeKit(rim, rimPower) {
  const bin = new Set(), copies = new Map(), soft = [];
  const keep = x => { bin.add(x); return x; };
  const ramp = keep(toonRamp.clone());
  const tex = t => { if (!t) return t; if (!copies.has(t)) copies.set(t, keep(t.clone())); return copies.get(t); };
  const geo = g => {   // same numbers, own GPU copy
    if (copies.has(g)) return copies.get(g);
    const c = keep(new THREE.BufferGeometry()); c.setIndex(g.index); for (const [n, a] of Object.entries(g.attributes)) c.setAttribute(n, a);
    copies.set(g, c); return c;
  };
  const rimCol = new THREE.Color(rim).multiplyScalar(L.rimPower * rimPower);
  // toon material + edge light in the rarity color + one moving highlight
  const lit = opts => {
    const m = keep(opts.isMaterial ? opts.clone() : new THREE.MeshToonMaterial(opts)); m.gradientMap = ramp; m.map = tex(m.map); m.emissiveMap = tex(m.emissiveMap);
    const u = { rimCol: { value: rimCol }, rimShine: { value: m.userData.shine ?? L.shine } };
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, u);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 rimCol; uniform float rimShine;')
        .replace('#include <opaque_fragment>', `{ vec3 V = normalize(vViewPosition); float f = pow(1. - clamp(dot(V, normal), 0., 1.), ${L.rimEdge.toFixed(2)});
          f *= .55 + .45 * smoothstep(-.6, .7, normal.x * .7 + normal.y * .5);
          vec3 H = normalize(V + normalize(vec3(${L.keyFrom.map(v => v.toFixed(2)).join(',')}))); float g = pow(max(dot(normal, H), 0.), ${L.shineSize.toFixed(1)});
          outgoingLight = max(mix(vec3(dot(outgoingLight, vec3(.3, .59, .11))), outgoingLight, ${L.rich.toFixed(2)}), 0.);
          outgoingLight += rimCol * f + vec3(1., .96, .88) * g * rimShine; }
          #include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => 'itemShow';
    return m;
  };
  // soft glow around a glowing part: a few see-through skins, each a little bigger
  const glow = (mesh, color, { reach = L.shellReach, power = .3 } = {}) => {
    const g = new THREE.Group(), scale = mesh.getWorldScale(new THREE.Vector3()).x || 1;
    for (let i = 1; i <= L.shells; i++) {
      const m = keep(new THREE.ShaderMaterial({ ...ADD, uniforms: { out_: { value: reach / scale * i / L.shells }, col: { value: new THREE.Color(color) }, power: { value: 0 } },
        vertexShader: 'uniform float out_; varying vec3 vN, vV; void main(){ vec4 p = modelViewMatrix * vec4(position + normalize(normal) * out_, 1.); vN = normalMatrix * normal; vV = -p.xyz; gl_Position = projectionMatrix * p; }',
        fragmentShader: 'uniform vec3 col; uniform float power; varying vec3 vN, vV; void main(){ float d = max(dot(normalize(vN), normalize(vV)), 0.); gl_FragColor = vec4(col, power * d * d); }' }));
      m.userData.power = power * (1 - (i - 1) / L.shells); m.uniforms.power.value = m.userData.power; soft.push(m);
      const s = new THREE.Mesh(mesh.geometry, m); s.userData.soft = true; s.renderOrder = 3; g.add(s);
    }
    mesh.add(g);
  };
  return { keep, tex, geo, lit, glow, soft, dispose() { for (const x of bin) x.dispose(); bin.clear(); copies.clear(); soft.length = 0; } };
}

const INK = { side: THREE.BackSide, vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position + normalize(normal) * .011, 1.); }', fragmentShader: 'void main(){ gl_FragColor = vec4(.045, .02, .06, 1.); }' };   // ink line for eggs and coins

// ---- weapons: whatever js/weapons.js loads for this id, Blender or Meshy
async function buildWeapon(id, kit) {
  const { obj } = await loadWeaponModel(id), w = obj.clone(true), glows = [];
  w.updateMatrixWorld(true);
  w.traverse(o => {
    if (!o.isMesh) return;
    const own = o.material; o.geometry = kit.geo(o.geometry); o.castShadow = false;
    if (own.isShaderMaterial) { o.material = kit.keep(own.clone()); return; }   // the ink line
    if (own.isMeshToonMaterial) o.material = kit.lit(own); else o.material = kit.keep(own.clone());
    if (!own.map && own.emissive && own.emissive.r + own.emissive.g + own.emissive.b > .4) glows.push([o, own.emissive]);   // eyes, gems, flames
  });
  for (const [o, c] of glows) kit.glow(o, c);
  return w;
}

// ---- Tidestones: the rank's setting with the crystal in the stone's own color, a front on both sides, its symbol on the crystal
const gems = {};
async function buildStone(id, rank, kit) {
  const g = await (gems[rank] ??= gltfLoader.loadAsync(`assets/models/blender/tidestone_${rank}.glb`)), color = STONES[id].color, one = new THREE.Group();
  let map; g.scene.updateMatrixWorld(true);
  const parts = []; g.scene.traverse(o => { if (o.isMesh) parts.push(o); });
  for (const o of parts) {
    const crystal = /crystal/i.test(o.material.name);
    if (crystal) map ??= kit.keep(gemPaint(o.material.map, color));
    const mat = kit.lit({ map: crystal ? map : o.material.map, emissive: new THREE.Color(crystal ? '#3c3c3c' : '#1c1c1c'), userData: { shine: crystal ? .3 : L.shine } });
    mat.emissiveMap = mat.map;
    const m = new THREE.Mesh(kit.geo(o.geometry), mat); m.applyMatrix4(o.matrixWorld); one.add(m); m.updateMatrixWorld(true);
    if (crystal) kit.glow(m, color, { reach: .16, power: .03 });
  }
  const crystal = parts.find(o => /crystal/i.test(o.material.name)), sign = crystal && await symbol(id, rank, crystal, kit).catch(() => null);
  if (sign) one.add(sign);   // before the copy, so the back has it too
  const both = new THREE.Group(), back = one.clone(true); back.rotation.y = Math.PI; both.add(one, back);
  return both;
}
// the same paint rule as the flat picture (js/stones/stoneArt.js): deep shadows stay deep, the brightest facets catch warm white
function gemPaint(src, color) {
  const im = src.image, c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height), a = d.data, v = parseInt(color.slice(1), 16), rgb = [v >> 16, v >> 8 & 255, v & 255];
  for (let i = 0; i < a.length; i += 4) { const t = a[i] / 255; for (let k = 0; k < 3; k++) a[i + k] = t < .7 ? rgb[k] * t / .7 : rgb[k] + (255 - rgb[k]) * (t - .7) / .3; }
  g.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(c); t.flipY = src.flipY; t.colorSpace = THREE.SRGBColorSpace; t.wrapS = src.wrapS; t.wrapT = src.wrapT; return t;
}
// The symbol lies ON the crystal's front facets (a thin copy of them with the icon projected straight on), so it turns with the stone
// and bends over the cuts. [center x, center y, size] in model units for each rank.
const SIGN = [0, [0, .01, .74], [0, .3, .8], [0, 0, .86], [0, 0, .9], [0, 0, .82]];
async function symbol(id, rank, crystal, kit) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 28 28" width="256" height="256">${iconInner(STONES[id].icon, { ink: '#fffbe9', halo: '#221438', haloA: 1, tint: .4 })}</svg>`;
  const im = new Image(); im.src = 'data:image/svg+xml,' + encodeURIComponent(svg); await im.decode();
  const c = document.createElement('canvas'); c.width = c.height = 256; c.getContext('2d').drawImage(im, 0, 0, 256, 256);
  const t = kit.keep(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const src = (crystal.geometry.index ? crystal.geometry.toNonIndexed() : crystal.geometry.clone()).applyMatrix4(crystal.matrixWorld), p = src.attributes.position;
  const [cx, cy, size] = SIGN[rank], pos = [], uv = [], A = new THREE.Vector3(), B = new THREE.Vector3(), D = new THREE.Vector3(), n = new THREE.Vector3(), e = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 3) {
    A.fromBufferAttribute(p, i); B.fromBufferAttribute(p, i + 1); D.fromBufferAttribute(p, i + 2);
    n.subVectors(B, A).cross(e.subVectors(D, A)).normalize(); if (n.z < .2) continue;   // front facets only
    for (const v of [A, B, D]) { pos.push(v.x + n.x * .004, v.y + n.y * .004, v.z + n.z * .004); uv.push((v.x - cx) / size + .5, (v.y - cy) / size + .5); }
  }
  src.dispose(); if (!pos.length) return null;
  const g = kit.keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const m = new THREE.Mesh(g, kit.keep(new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })));
  m.renderOrder = 1; return m;
}

// ---- gold: a small heap of coins, each with a raised rim and a star
function buildGold(kit) {
  const heap = new THREE.Group(), gold = kit.lit({ color: '#ffb52e', emissive: new THREE.Color('#3a1e02'), userData: { shine: .5 } }), deep = kit.lit({ color: '#d9740f', emissive: new THREE.Color('#3a1602') });
  const R = .2, T = .032, prof = [[0, -T], [R * .95, -T], [R, -T * .6], [R, T * .6], [R * .95, T], [R * .82, T], [R * .78, T * .45], [0, T * .45]].map(p => new THREE.Vector2(...p));
  const coin = kit.keep(new THREE.LatheGeometry(prof, 36)), s = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, r = i % 2 ? .045 : .105; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  const star = kit.keep(new THREE.ExtrudeGeometry(s, { depth: .012, bevelEnabled: false })); star.rotateX(-Math.PI / 2);
  const ink = kit.keep(new THREE.ShaderMaterial(INK));
  const put = (x, y, z, rx = 0, rz = 0, ry = 0) => {
    const g = new THREE.Group(), st = new THREE.Mesh(star, deep); st.position.y = T * .4;
    g.add(new THREE.Mesh(coin, gold), st, new THREE.Mesh(coin, ink)); g.position.set(x, y, z); g.rotation.set(rx, ry, rz); heap.add(g);
  };
  const h = T * 2.15;
  for (const [x, z, n] of [[0, .02, 6], [-.34, .1, 3], [.33, .04, 4], [.04, .37, 2], [-.1, -.34, 4], [.26, -.3, 2], [-.36, -.2, 1]]) for (let i = 0; i < n; i++) put(x + .018 * Math.sin(i * 4 + x * 9), i * h, z + .018 * Math.cos(i * 3), 0, 0, i * 1.3);
  put(-.2, .16, .36, 1.05, .1, .4); put(.36, .1, .34, .9, -.35, 2); put(.02, .5, .03, 1.45, .16, .3);   // a few leaning, one standing on top
  return heap;
}

// ---- eggs: the painted shell of js/eggArt.js as a real egg, same five colors
function buildEgg(id, kit) {
  const [light, base, shade, ink, gem] = EGG_PALETTES[id] || EGG_PALETTES.pip, egg = new THREE.Group(), N = 40, H = .5;
  const rad = y => .385 * Math.sqrt(Math.max(0, 1 - (y / H) ** 2)) * (1 - .22 * y / H);
  const pts = Array.from({ length: N + 1 }, (_, i) => { const y = -Math.cos(i / N * Math.PI) * H; return new THREE.Vector2(Math.max(1e-4, rad(y)), y); });
  const paint = kit.keep(new THREE.CanvasTexture(shellPaint(light, base, shade, ink))); paint.colorSpace = THREE.SRGBColorSpace; paint.wrapS = THREE.RepeatWrapping; paint.anisotropy = 4;
  const shell = new THREE.Mesh(kit.keep(new THREE.LatheGeometry(pts, 64)), kit.lit({ map: paint, emissive: new THREE.Color('#101010'), userData: { shine: .16 } })); shell.material.emissiveMap = shell.material.map; egg.add(shell);
  const line = new THREE.Mesh(shell.geometry, kit.keep(new THREE.ShaderMaterial(INK)));
  egg.add(line);
  const gold = kit.lit({ color: '#ffb02e', emissive: new THREE.Color('#3a1e04') });
  // the gold band, waving up and down around the egg
  const ring = []; for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, y = -.1 - .055 * Math.cos(a * 4); ring.push(new THREE.Vector3(Math.sin(a) * (rad(y) + .004), y, Math.cos(a) * (rad(y) + .004))); }
  egg.add(new THREE.Mesh(kit.keep(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ring, true), 96, .015, 8, true)), gold));
  // a gold star with a gem, front and back
  const s = new THREE.Shape(); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + Math.PI / 2, r = i % 4 === 0 ? .155 : i % 2 === 0 ? .115 : .07; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  const star = kit.keep(new THREE.ExtrudeGeometry(s, { depth: .025, bevelSize: .008, bevelThickness: .012, bevelSegments: 2 })), jewel = kit.keep(new THREE.OctahedronGeometry(.062));
  const jm = kit.lit({ color: gem, emissive: new THREE.Color(gem).multiplyScalar(.45), userData: { shine: 1 } });
  for (const side of [0, Math.PI]) {
    const g = new THREE.Group(), p = new THREE.Group(), j = new THREE.Mesh(jewel, jm); j.scale.set(.85, 1.15, .6); j.position.z = .05;
    p.add(new THREE.Mesh(star, gold), j); p.position.set(0, -.03, rad(-.03) - .02); p.rotation.x = .04; g.add(p); g.rotation.y = side; egg.add(g); g.updateMatrixWorld(true);
    kit.glow(j, gem, { reach: .05, power: .22 });
  }
  return egg;
}
function shellPaint(light, base, shade, ink) {
  const c = document.createElement('canvas'), W = c.width = 1024, H = c.height = 512, g = c.getContext('2d');
  const k = g.createLinearGradient(0, 0, 0, H); k.addColorStop(0, light); k.addColorStop(.42, base); k.addColorStop(.86, shade); k.addColorStop(1, ink); g.fillStyle = k; g.fillRect(0, 0, W, H);
  g.fillStyle = ink; g.globalAlpha = .78;
  const teeth = (n, y0, tip, edge) => { g.beginPath(); g.moveTo(0, edge); for (let i = 0; i < n; i++) { const w = W / n; g.lineTo(i * w, y0); g.quadraticCurveTo((i + .28) * w, y0 + (tip - y0) * .25, (i + .5) * w, tip); g.quadraticCurveTo((i + .72) * w, y0 + (tip - y0) * .25, (i + 1) * w, y0); } g.lineTo(W, edge); g.fill(); };
  teeth(8, H * .13, H * .27, 0); teeth(8, H * .78, H * .62, H);
  // speckles: the same spots on every egg, wrapped around
  for (let i = 0; i < 46; i++) { const a = (i * 137.5 % 360) / 360 * W, y = H * (.3 + .3 * ((i * .618) % 1)), r = 4 + 9 * ((i * .37) % 1); g.beginPath(); g.ellipse(a, y, r * 1.1, r * .9, 0, 0, 7); g.fill(); }
  g.globalAlpha = 1; return c;
}
