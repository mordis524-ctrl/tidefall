// THE PIECES ON THE BEACH and the street that comes down (switch `villageRaid`). Places and sizes: js/data/land/newvale/raid.js. The five sculpts are ChatGPT's (tools/land/raidPack.mjs), the gate in moving parts: `gate.py open` (tools/atelier/newvale/).
//   beach.street(k)      0 = it hangs, 1 = it lies there (k is the share of its fall)      beach.smash() / beach.mend()      beach.topAt(x, z) = how high one stands on the gate's shoulders (gate meters)
import * as THREE from 'three';
import { gltfLoader } from '../../../models.js'; import { toonOf } from '../../../core.js';
import { loadPiece, masonry } from '../masonry.js'; import { unpack } from '../../unpack.js';
import { PLACES, GATE } from '../../../data/land/newvale/buildings.js';
import { BARRICADES, BARRICADE, BASKETS, HUNG, LAMPS, PILES, STALL, STREET, WRECK, fromGate, wallOf } from '../../../data/land/newvale/raid.js';
const FILE = 'assets/models/blender/newvale/raidBeach.glb', G = PLACES.gate, UP = new THREE.Vector3(0, 1, 0);
export function createBeach({ root, H }) {
  let left = 2, stand = null, k = 0, shut = null, clock = 0; const parts = {}, all = new THREE.Group(), gate = new THREE.Group(); all.name = 'nv:raidBeach'; gate.name = 'nv:raidGate'; root.add(all, gate); gate.position.set(G.at[0], G.h, G.at[1]); gate.rotation.y = G.yaw;
  const own = (o, name) => { o.name = 'nv:' + name; o.userData.painted = true; o.castShadow = o.receiveShadow = true; return o; };
  // ---------- the street, its ropes, the two weights ----------
  const slab = new THREE.Group(); slab.position.set(0, .43, STREET.hinge);          // so its paving lies just over the ground in the cut
  gate.add(slab); const ropeG = new THREE.CylinderGeometry(1, 1, 1, 7, 1, true).translate(0, .5, 0), ropeM = new THREE.MeshLambertMaterial({ color: '#c79a60' }); let weights = null; const top = GATE.postTop, hx = GATE.w / 2 - .2;
  const ropes = [-1, 1].flatMap(s => [{ a: [s * GATE.post, top - .3, 4.55], eye: [s * hx, 9.0, .35], r: .15 }, { a: [s * GATE.post, top + .68, 3.6], eye: [s * hx, STREET.long - .55, .35], r: .15 }, { a: [s * (GATE.post - .1), top + .66, 3.7], w: [s * (GATE.post + 1.9), 13.2, 2.2], r: .13 }]).map(r => { const o = own(new THREE.Mesh(ropeG, ropeM), 'raidRope'); gate.add(o); return { ...r, o }; });
  const A = new THREE.Vector3(), B = new THREE.Vector3(), rise = u => 7.6 * u;
  function pose() {
    slab.rotation.x = -k * Math.PI / 2; slab.updateMatrix(); if (weights) weights.position.y = rise(k);
    for (const r of ropes) { A.set(...r.a); if (r.eye) B.set(...r.eye).applyMatrix4(slab.matrix); else B.set(r.w[0], r.w[1] + rise(k), r.w[2]); B.sub(A); const L = B.length(); r.o.position.copy(A); r.o.quaternion.setFromUnitVectors(UP, B.divideScalar(L)); r.o.scale.set(r.r, L, r.r); }
    const closed = k < .97; if (closed !== shut) { shut = closed; const [x, z] = fromGate(0, -.55); H.block('raidStreet', closed ? [{ x, z, w: STREET.half * 2 + 1.4, d: 2.6, yaw: G.yaw }] : null); }
  }
  const landed = loadPiece('gateOpen').then(P => { stand = P.gateStand; const street = own(new THREE.Mesh(P.gateStreet, masonry()), 'raidStreet'); street.position.z = -STREET.hinge; slab.add(street); weights = own(new THREE.Mesh(P.gateWeights, masonry()), 'raidWeights'); gate.add(weights); pose(); }).catch(e => console.warn('raid gate', e.message)).finally(() => left--);
  // straight down onto the shoulders: the highest triangle over (x, z)
  function topAt(x, z, under = 14) {
    if (!stand) return 6.4; const p = stand.attributes.position, I = stand.index, n = I ? I.count : p.count, at = i => I ? I.getX(i) : i; let y = -9;
    for (let i = 0; i < n; i += 3) { const a = at(i), b = at(i + 1), c = at(i + 2), ax = p.getX(a), az = p.getZ(a), bx = p.getX(b), bz = p.getZ(b), cx = p.getX(c), cz = p.getZ(c), d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (Math.abs(d) < 1e-6) continue; const u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d; if (u < 0 || v < 0 || u + v > 1) continue; const h = u * p.getY(a) + v * p.getY(b) + (1 - u - v) * p.getY(c); if (h > y && h < under) y = h; }
    return y;
  }
  // ---------- the sculpts ----------
  const sets = { whole: [], broken: [] }, small = [];          // small = little things up on the wall: nobody sees them from far off
  const made = gltfLoader.loadAsync(FILE).then(async g => {
    g.scene.updateMatrixWorld(true); g.scene.traverse(o => { if (o.isMesh) { const geo = unpack(o); parts[o.name] = { geo, mat: toonOf(o.material) }; } }); await landed;
    const mesh = (n, name = n) => own(new THREE.Mesh(parts[n].geo, parts[n].mat), 'raid' + name), group = (names, p) => { const q = new THREE.Group(); q.position.set(p.at[0], H.groundAt(...p.at) - .05, p.at[1]); q.rotation.y = p.yaw; q.scale.setScalar(p.size || 1); for (const n of names) q.add(mesh(n)); all.add(q); return q; };
    group(['Shop_Frame', 'Shop_Roof', 'Shop_Counter', 'Shop_Goods'], STALL); const w = group(['Wreck_Front', 'Wreck_Back', 'Wreck_Mast', 'Wreck_Planks'], WRECK); w.position.y -= .12;
    for (const b of BARRICADES) { const q = group(['Barricade_Whole', 'Barricade_Broken'], { ...b, size: BARRICADE.size }), e = 1.2, sx = Math.sin(b.yaw), sz = Math.cos(b.yaw), tilt = Math.atan2(H.groundAt(b.at[0] + sx * e, b.at[1] + sz * e) - H.groundAt(b.at[0] - sx * e, b.at[1] - sz * e), 2 * e); q.rotation.order = 'YXZ'; q.rotation.x = -tilt * .8; sets.whole.push({ b, o: q.children[0] }); sets.broken.push({ b, o: q.children[1] }); q.children[1].visible = false; }
    // up on the shoulders: baskets of rocks, loose rocks, nets hanging down the wall
    for (const [x, z] of BASKETS) { const o = mesh('Rock_Basket'); o.position.set(x, topAt(x, z) - .06, z); o.rotation.y = x; o.castShadow = false; small.push(o); gate.add(o); } for (const [x, z] of PILES) for (let i = 0; i < 3; i++) { const o = mesh(['Rock_A', 'Rock_B', 'Rock_C'][i]); o.geometry = parts['Loose' + i] ??= (() => { const q = o.geometry.clone(); q.computeBoundingBox(); const c = q.boundingBox.getCenter(new THREE.Vector3()); return q.translate(-c.x, 0, -c.z); })(); const a = i * 2.1 + x, u = x + .3 * Math.sin(a), v = z + .26 * Math.cos(a); o.position.set(u, topAt(u, v) - .04, v); o.scale.setScalar(1.35); o.rotation.y = a * 3; o.castShadow = false; small.push(o); gate.add(o); }
    for (const [x, y, z] of HUNG) { const o = mesh('Net_Hanging'); o.position.set(x, y - .9, z); o.rotation.x = -.12; o.scale.setScalar(1.25); o.castShadow = false; small.push(o); gate.add(o); }
  }).catch(e => console.warn('raid beach', e.message)).finally(() => left--);
  // ---------- lanterns: warm light on the wall as soon as the evening comes ----------
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,214,140,1)'); r.addColorStop(.22, 'rgba(255,160,70,.6)'); r.addColorStop(.6, 'rgba(255,130,50,.16)'); r.addColorStop(1, 'rgba(255,110,40,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const lampG = new THREE.CylinderGeometry(.13, .16, .34, 6), lampM = new THREE.MeshBasicMaterial({ color: '#7a6a58' }), postG = new THREE.CylinderGeometry(.05, .07, 1.5, 6), postM = new THREE.MeshLambertMaterial({ color: '#5a3a2c' }), glowM = new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false }), lampOff = new THREE.Color('#7a6a58'), lampOn = new THREE.Color('#ffc766'); const lamps = [];
  landed.then(() => { for (const [x, z] of LAMPS) { const y = topAt(x, z), p = own(new THREE.Mesh(postG, postM), 'raidLamp'), l = own(new THREE.Mesh(lampG, lampM), 'raidLamp'), s = new THREE.Sprite(glowM); p.position.set(x, y + .7, z); l.position.set(x, y + 1.55, z); s.position.set(x, y + 1.58, z + .1); s.scale.setScalar(2.3); s.userData.painted = s.userData.noOutline = true; gate.add(p, l, s); lamps.push(s); } });
  const me = {
    all, gate, parts, topAt, ready: () => !left, mesh: n => parts[n] && own(new THREE.Mesh(parts[n].geo, parts[n].mat), 'raid' + n), get down() { return k >= 1; }, get k() { return k; }, broken: false,
    street(v) { if (v !== k) { k = v; pose(); } },
    blocks() { return BARRICADES.filter(b => !(me.broken && b.breaks)).map(wallOf); },
    walls() { H.block('raidBarricades', me.blocks()); },
    smash() { me.broken = true; for (const { b, o } of sets.whole) if (b.breaks) o.visible = false; for (const { b, o } of sets.broken) if (b.breaks) o.visible = true; me.walls(); },
    mend() { me.broken = false; for (const { o } of sets.whole) o.visible = true; for (const { o } of sets.broken) o.visible = false; me.walls(); },
    night(n) { glowM.opacity = n * (.55 + .10 * Math.sin(clock * 9) * Math.sin(clock * 5.3)); lampM.color.lerpColors(lampOff, lampOn, n); }, tick(dt) { clock += dt; },
    see(x, z) { all.children.forEach(q => { q.visible = Math.hypot(q.position.x - x, q.position.z - z) < 150; }); const g = Math.hypot(G.at[0] - x, G.at[1] - z); gate.visible = g < 260; for (const o of small) o.visible = g < 60; },
  };
  me.walls(); pose(); return me;
}
