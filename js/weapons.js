// WEAPONS: the "glue spot" rule.
// 1. Every weapon model gets a grip point found automatically: its long axis is the blade or shaft, the widest
//    slice near one end is the crossguard (or axe head / mace head), and the grip sits on the handle just past it.
// 2. The hero's weapon hand is curled into a fist every frame (fistOf below), and the glue point is the center
//    of that fist; a held handle runs through it from the little finger toward the index finger.
// 3. The weapon's grip is glued into the fist, blade pointing out of the thumb side.
// A weapon can override the automatic grip with grip: [x, y, z] and dir: [x, y, z] in its own units.
import * as THREE from 'three';
import { gltfLoader } from './models.js';
import { sendAll } from './graphics/sendSoon.js';
import { metalOf } from './fx/metal.js';
import { awaken } from './fx/aliveArms.js';
import { toonOf, outline, outlineFine } from './core.js';
import { GRIPS, rad, placementFor, typeOf } from './data/grips.js';
import { closeGrip } from './data/swordHold.js';
import { ARMOR } from './data/armor.js';
import { ARMS, NEW } from './data/newLooks.js';
const ink = (o, th) => (NEW.fineInk ? outlineFine : outline)(o, th);   // LOOKS: a line that stays fine close up

export const WEAPONS = {
  oathblade: { name: 'Emerald Oathblade', url: 'assets/models/oathblade.glb', length: 1.2, glow: 0x262626 },
  // FIRE: the Forge Tyrant's hammer (owner's Meshy prop). Can become a collectible boss weapon later.
  forgeHammer: { name: 'Forge Tyrant\'s Hammer', url: 'assets/models/fire/forge_hammer.glb', hold: 'haft', length: 1.6 },
  // Meshy gear (2026-12-18): which item names use each model is in GEAR (js/data/gear.js).
  // Staffs and wands: the head is not a sword guard, so the grip is set by hand (model units, shaft along Y, head up).
  staff: { name: 'Mage Staff', url: 'assets/models/gear/staff.glb', length: 1.5, grip: [0, -.12, 0], dir: [0, 1, 0] },
  wand: { name: 'Star Wand', url: 'assets/models/gear/wand.glb', length: .55, grip: [0, -.3, 0], dir: [0, 1, 0] },
  longbow: { name: 'Longbow', url: 'assets/models/gear/longbow.glb', hold: 'middle', length: 1.3 },
  dagger: { name: 'Dagger', url: 'assets/models/gear/dagger.glb', length: .6 },
  battleaxe: { name: 'Battle Axe', url: 'assets/models/gear/battleaxe.glb', hold: 'haft', length: .95 },
  // Meshy gear, batch 2 (2026-12-18).
  runeblade: { name: 'Runeblade', url: 'assets/models/gear/runeblade.glb', length: 1.05 },
  claymore: { name: 'Claymore', url: 'assets/models/gear/claymore.glb', length: 1.45 },
  morningstar: { name: 'Morningstar', url: 'assets/models/gear/morningstar.glb', hold: 'haft', length: .85 },
  cleaver: { name: 'Hand Axe', url: 'assets/models/gear/cleaver.glb', hold: 'haft', length: .85 },
  crystalstaff: { name: 'Crystal Staff', url: 'assets/models/gear/crystalstaff.glb', length: 1.5, grip: [0, -.12, 0], dir: [0, 1, 0] },
  moonstaff: { name: 'Moon Staff', url: 'assets/models/gear/moonstaff.glb', length: 1.5, grip: [0, -.12, 0], dir: [0, 1, 0] },
  emberwand: { name: 'Ember Wand', url: 'assets/models/gear/emberwand.glb', length: .55, grip: [0, -.3, 0], dir: [0, 1, 0] },
  shortbow: { name: 'Shortbow', url: 'assets/models/gear/shortbow.glb', hold: 'middle', length: 1.0 },
  recurvebow: { name: 'Recurve Bow', url: 'assets/models/gear/recurvebow.glb', hold: 'middle', length: 1.2 },
  kris: { name: 'Kris', url: 'assets/models/gear/kris.glb', length: .6 },
  stiletto: { name: 'Stiletto', url: 'assets/models/gear/stiletto.glb', length: .6 },
  owltotem: { name: 'Owl Totem', url: 'assets/models/gear/owltotem.glb', length: 1.45, slim: .6, grip: [0, -.12, 0], dir: [0, 1, 0] },
  seedtotem: { name: 'Seed Totem', url: 'assets/models/gear/seedtotem.glb', length: 1.45, slim: .6, grip: [0, -.12, 0], dir: [0, 1, 0] },
  // Off-hand models (hold: 'off', see equipOffhand): length = longest side in metres.
  buckler: { name: 'Buckler', url: 'assets/models/gear/buckler.glb', shield: true, length: .6, hold: 'off' },
  kiteshield: { name: 'Kite Shield', url: 'assets/models/gear/kiteshield.glb', shield: true, length: .8, hold: 'off' },
  towershield: { name: 'Tower Shield', url: 'assets/models/gear/towershield.glb', shield: true, length: 1.0, hold: 'off' },
  scryingorb: { name: 'Scrying Orb', url: 'assets/models/gear/scryingorb.glb', length: .32, hold: 'off' },
  grimoire: { name: 'Grimoire', url: 'assets/models/gear/grimoire.glb', length: .38, hold: 'off' },
  grinningskull: { name: 'Grinning Skull', url: 'assets/models/gear/grinningskull.glb', length: .32, hold: 'off' },
};

// NEW LOOKS: weapons made in Blender (js/data/newLooks.js): one unit tall, standing up, with the grip height given
for (const [id, a] of Object.entries(ARMS)) WEAPONS[id] = { name: a.item, url: a.url, length: a.length, grip: [0, a.grip, 0], dir: [0, 1, 0], fxStart: (a.fx - a.grip) / (.5 - a.grip), slim: a.slim, hold: a.hold, metal: a.metal, square: a.square, turn: a.turn, handle: a.handle, ink: a.ink, stance: a.stance, alive: a.alive, low: a.low, noInk: a.noInk };

const protos = {};   // id -> Promise of { obj (grip at origin, blade along +Y), length }

export function findGrip(root) {
  const pts = []; root.updateMatrixWorld(true); const v = new THREE.Vector3();
  root.traverse(o => { if (!o.isMesh) return; const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) pts.push(v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).clone()); });
  const box = new THREE.Box3().setFromPoints(pts), size = box.getSize(new THREE.Vector3());
  const ax = size.x >= size.y && size.x >= size.z ? 'x' : size.y >= size.z ? 'y' : 'z', others = ['x', 'y', 'z'].filter(a => a !== ax);
  const lo = box.min[ax], len = size[ax], N = 24, mn = [], mx = [];
  for (let i = 0; i < N; i++) { mn.push([1e9, 1e9]); mx.push([-1e9, -1e9]); }
  for (const q of pts) { const b = Math.min(N - 1, Math.floor((q[ax] - lo) / len * N)); for (let k = 0; k < 2; k++) { mn[b][k] = Math.min(mn[b][k], q[others[k]]); mx[b][k] = Math.max(mx[b][k], q[others[k]]); } }
  const w = mn.map((m, i) => Math.max(0, mx[i][0] - m[0]) + Math.max(0, mx[i][1] - m[1]));
  let bi = 0; for (let i = 0; i < N; i++) if ((i < N * .4 || i >= N * .6) && w[i] > w[bi]) bi = i;
  const hiltLow = bi < N / 2, guardPos = lo + (bi + .5) / N * len, endPos = hiltLow ? lo : lo + len;
  const grip = box.getCenter(new THREE.Vector3()); grip[ax] = guardPos + (endPos - guardPos) * .45;
  const dir = new THREE.Vector3(); dir[ax] = hiltLow ? 1 : -1;
  return { grip, dir, length: len, center: box.getCenter(new THREE.Vector3()) };
}

function loadProto(id) {
  if (protos[id]) return protos[id];
  const def = WEAPONS[id];
  protos[id] = gltfLoader.loadAsync(def.url).then(g => {
    const m = g.scene;
    m.traverse(o => {
      if (!o.isMesh) return;
      if (!o.geometry.attributes.normal) o.geometry.computeVertexNormals();
      if (o.material.name === 'String') o.userData.string = true;   // a bow's string bends to the drawing hand (js/looks/bowString.js)
      if (def.metal) o.material = metalOf(o.material, def.metal);   // real steel (js/fx/metal.js)
      else { o.material = toonOf(o.material); if (o.material.map) { o.material.emissiveMap = o.material.map; o.material.emissive.set(def.glow ?? 0x262626); } }
      o.castShadow = true;
    });
    const G = findGrip(m);
    let grip = def.grip ? new THREE.Vector3(...def.grip) : G.grip, dir = def.dir ? new THREE.Vector3(...def.dir).normalize() : G.dir;
    // hold: 'haft' (maces, axes) = hand low on the handle, head up: the widest part is the head, not a guard.
    // hold: 'middle' (bows) = hand at the middle of the long side.
    if (def.hold === 'haft') { dir = G.dir.clone().negate(); grip = G.center.clone().addScaledVector(dir, -G.length * (.5 - (def.gripAt ?? .14))); }
    if (def.hold === 'middle' && !def.grip) grip = G.center.clone();   // the Blender bows give their own grip
    // normalize: grip at the origin, blade along +Y, 1 unit long
    const inner = new THREE.Group(); inner.add(m); m.position.sub(grip);
    const norm = new THREE.Group(); norm.add(inner);
    inner.quaternion.setFromUnitVectors(dir, new THREE.Vector3(0, 1, 0));
    norm.scale.setScalar(1 / G.length);
    if (def.slim) { norm.scale.x *= def.slim; norm.scale.z *= def.slim; }   // thinner shaft so it doesn't poke through the fingers
    ink(norm, def.ink ?? .012);
    if (def.noInk) for (const n of def.noInk) { const o = norm.getObjectByName(n); for (const c of [...(o?.children || [])]) if (c.userData.ol) o.remove(c); }   // light and glass have no dark line
    return { obj: norm, length: def.length };
  }).then(p => sendAll(p.obj).then(() => p));          // SPEED: found while he plays: its pictures go to the graphics card in strips before he holds it
  return protos[id];
}
// STONEFX: the normalized weapon model (grip at 0, blade along +Y, 1 long) for test pages (weapons-fx-test.html).
export const loadWeaponModel = id => (WEAPONS[id] ? loadProto(id).catch(err => { delete protos[id]; throw err; }) : Promise.reject(new Error('no weapon ' + id)));

// GRIP POSE: Meshy's animations keep the hands open, so the weapon hand is closed into a fist every frame,
// after the animation has played (fist.apply()). The fist is built once from the hand's rest pose:
//   - palm normal = the side of the hand the thumb sits on;
//   - each finger joint bends toward the palm around its own knuckle axis (CURL angles below);
//   - the thumb folds over the front of the fingers (THUMB angles).
// The weapon's grip is glued to the center of that fist, so any weapon on any Mixamo-named hero works.
// Finger curl angles live in js/data/grips.js (GRIPS.fist, or an item's own fist), editable in the Grip Editor.
const THUMB_ACROSS = 1.5;   // the thumb folds toward the palm and this far across it, toward the little finger
const _v = new THREE.Vector3(), _q = new THREE.Quaternion();
const wpos = o => o.getWorldPosition(new THREE.Vector3());

export function fistOf(root, side = 'Right') {
  const hand = root.getObjectByName('mixamorig' + side + 'Hand'); if (!hand) return null;
  if (hand.userData.fist) return hand.userData.fist;
  const bone = n => hand.getObjectByName('mixamorig' + side + 'Hand' + n);
  const idx = bone('Index1'), mid = bone('Middle1'), pinky = bone('Pinky1') || bone('Ring1'), thumb = bone('Thumb1');
  const through = new THREE.Vector3(1, 0, 0);
  if (idx && pinky) through.copy(idx.position).sub(pinky.position).normalize();
  if (!idx || !mid || !pinky) { const f = { hand, center: mid ? mid.position.clone().multiplyScalar(.55) : new THREE.Vector3(), through, apply() {} }; hand.userData.fist = f; return f; }
  root.updateMatrixWorld(true);
  const wrist = wpos(hand), along = wpos(mid).sub(wrist).normalize(), across = wpos(idx).sub(wpos(pinky)).normalize();
  const palm = new THREE.Vector3().crossVectors(along, across).normalize();
  if (side === 'Right') palm.negate();   // a right hand's palm is always on this side. (The thumb's place fooled this on the new Ranger, whose thumb lies flat.)
  // Each joint: its rest turn, the axis that bends it toward the palm (in the bone's own space) and, for the
  // thumb's base, a second axis that swings it across the palm (thumbSpread).
  const joints = [];
  const chain = (name, bend) => {
    for (let j = 1; j <= 3; j++) {
      const b = bone(name + j); if (!b) break;
      const next = bone(name + (j + 1)) || b.children.find(c => c.isBone);
      const dir = next ? wpos(next).sub(wpos(b)).normalize() : along.clone();
      const axis = new THREE.Vector3().crossVectors(dir, bend(dir)).normalize();   // turning +angle moves dir toward bend
      if (axis.lengthSq() < .5) continue;
      const inv = b.getWorldQuaternion(_q).invert();
      const spread = name === 'Thumb' && j === 1 ? palm.clone().applyQuaternion(inv).normalize() : null;
      joints.push({ b, name, j, rest: b.quaternion.clone(), axis: axis.applyQuaternion(inv), spread });
    }
  };
  for (const f of ['Index', 'Middle', 'Ring', 'Pinky']) chain(f, () => palm);
  chain('Thumb', () => _v.copy(palm).addScaledVector(across, -THUMB_ACROSS).normalize());
  const qa = new THREE.Quaternion(), qs = new THREE.Quaternion();
  // apply(curl) sets every joint from a curl table (degrees), on top of the rest pose, every frame.
  const apply = (curl = GRIPS.fist) => {
    for (const J of joints) {
      const deg = (curl[J.name] || GRIPS.fist[J.name] || [0, 0, 0])[J.j - 1] || 0;
      J.b.quaternion.copy(J.rest).multiply(qa.setFromAxisAngle(J.axis, rad(deg)));
      if (J.spread) J.b.quaternion.multiply(qs.setFromAxisAngle(J.spread, rad(curl.thumbSpread ?? GRIPS.fist.thumbSpread ?? 0)));
    }
  };
  // fist center: the middle of the ring the curled middle finger makes with the palm (default curl)
  apply(); root.updateMatrixWorld(true);
  const pts = [mid, bone('Middle2'), bone('Middle3'), bone('Middle4')].filter(Boolean).map(wpos);
  const center = pts.reduce((a, p) => a.add(p), new THREE.Vector3()).multiplyScalar(1 / pts.length);
  hand.worldToLocal(center);
  for (const J of joints) J.b.quaternion.copy(J.rest); root.updateMatrixWorld(true);
  // the two other directions of this fist, in the hand's own space: toward the fingertips, and out of the palm
  const inv = hand.getWorldQuaternion(new THREE.Quaternion()).invert(), f = { hand, center, through, apply, along: along.clone().applyQuaternion(inv), palm: palm.clone().applyQuaternion(inv) };
  hand.userData.fist = f; return f;
}

// Glue a weapon into a hero's hand. root = the model group (its scale doesn't matter), side = 'Right' or 'Left'.
// Returns the pivot (or null while the weapon is still loading; it appears as soon as it loads).
// TWO HANDS: hold = the weapon's row in js/data/twoHands.js, grip = where a handle runs through this hero's fist (js/looks/twoHands.js):
// then the handle sits in the middle of the closed fist, the edge along the knuckles, and the right hand holds it `up` metres higher.
export function equipWeapon(root, id, side = 'Right', { hold = null, grip = null } = {}) {
  const hand = root.getObjectByName('mixamorig' + side + 'Hand'); if (!hand || !WEAPONS[id]) return null;
  const pivot = new THREE.Group(); pivot.userData.weapon = id; hand.add(pivot);
  const fist = fistOf(root, side);   // built now, while the hand is still in its rest pose
  Promise.all([loadProto(id), hold && grip]).then(([{ obj, length }, at]) => {
    if (!pivot.parent) return;   // hero changed while loading
    root.updateMatrixWorld(true);
    const rootScale = root.getWorldScale(new THREE.Vector3()).x, handScale = hand.getWorldScale(new THREE.Vector3()).x / rootScale;
    pivot.position.copy(fist.center);
    pivot.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), fist.through);
    pivot.scale.setScalar(length / handScale);
    // LEFT HAND: the grips are set on the right hand, so a left weapon sits as the mirror picture of a right one (setAdj turns the rest around)
    const mirror = side === 'Left' && !at && WEAPONS[id].hold !== 'middle' && fist.palm && fistOf(root, 'Right');
    if (mirror?.palm) {
      const x = new THREE.Vector3(1, 0, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), mirror.through)), y = fist.through.clone().normalize();
      const X = fist.along.clone().multiplyScalar(x.dot(mirror.along)).addScaledVector(fist.palm, x.dot(mirror.palm)); X.addScaledVector(y, -X.dot(y)).normalize();
      pivot.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, y, X.clone().cross(y)));
    }
    if (at) {
      const y = new THREE.Vector3(...at.thru), x = new THREE.Vector3(...at.along); x.addScaledVector(y, -x.dot(y)).normalize();
      pivot.position.set(...at.at).divideScalar(handScale); pivot.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, x.clone().cross(y)));
    }
    // SWORD HOLD: a hand that was measured (js/data/swordHold.js): the handle lies where its fingers close
    const own = !at && closeGrip(typeOf(id), modelKeyOf(pivot), side); if (own) pivot.position.set(...own.at).divideScalar(handScale);
    // LEAN: the handle runs a little diagonally through the fist, blade toward the fingertips, as people really hold a sword, so the wrist needn't bend for it
    const lean = !at && fist.along && (own || placementFor(id, modelKeyOf(pivot))).lean;
    if (lean) pivot.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3().crossVectors(fist.through, fist.along).normalize(), rad(lean)));
    // SQUARE: the cutting edge (+X of the model) looks the way the knuckles do, in either hand, whatever hero it is. So one model is enough for a pair.
    let spin = 0; if (WEAPONS[id].square && !at && fist.along) { const q = pivot.quaternion.clone().invert(), k = fist.along.clone().applyQuaternion(q); spin = Math.atan2(-k.z, k.x) + rad(WEAPONS[id].turn || 0) * (side === 'Left' ? -1 : 1); }
    const adj = adjGroup(id, obj.clone(true), length, at && hold); adj.userData.mirror = !!mirror?.palm; adj.userData.spin = spin; adj.userData.close = own; pivot.add(adj);
    thinHandle(adj, id); if (WEAPONS[id].alive) awaken(WEAPONS[id].alive, adj);
    setAdj(adj);   // FIRE: again now that it hangs under the model, so per-model grips (GRIPS.models) apply at equip time
  }).catch(err => console.warn('Weapon failed to load:', id, err));
  return pivot;
}

// THIN HANDLES: the painted weapons have handles as thick as an arm. `thin` in a hero model's grip (js/data/grips.js) narrows
// just the stretch inside the fist, so the fingers can close around it. One narrowed copy per weapon and thickness.
const modelKeyOf = o => { while (o && !o.userData.modelKey) o = o.parent; return o?.userData.modelKey; };   // which hero model something hangs on
// SWORD HOLD: the handle as it really is inside the fist, from its edges: its middle beside the grip point, and half its thickness (in weapon lengths)
const FIST = .036, handles = new Map();
function handleOf(adj, id) {
  if (handles.has(id)) return handles.get(id); const g = WEAPONS[id].grip || [0, 0, 0], reach = FIST / adj.userData.length, X = [], Z = [];
  adj.traverse(o => {
    if (!o.isMesh || o.userData.ol || o.userData.string || o.material?.isShaderMaterial) return; const p = o.geometry.attributes.position, ix = o.geometry.index, n = ix ? ix.count : p.count, at = i => ix ? ix.getX(i) : i;
    for (let i = 0; i < n; i++) { const a = at(i), b = at(i % 3 === 2 ? i - 2 : i + 1), ya = p.getY(a) - g[1], yb = p.getY(b) - g[1]; for (const y of [-reach, -reach / 2, 0, reach / 2, reach]) { if ((ya - y) * (yb - y) > 0 || ya === yb) continue; const f = (y - ya) / (yb - ya), x = p.getX(a) + (p.getX(b) - p.getX(a)) * f - g[0], z = p.getZ(a) + (p.getZ(b) - p.getZ(a)) * f - g[2]; if (Math.hypot(x, z) < .07) { X.push(x); Z.push(z); } } }
  });
  let out = null; if (X.length > 12) { const mid = L => { const S = [...L].sort((a, b) => a - b); return (S[S.length * .05 | 0] + S[S.length * .95 | 0]) / 2; }, x = mid(X), z = mid(Z), d = X.map((v, i) => Math.hypot(v - x, Z[i] - z)).sort((a, b) => a - b); out = { x, z, r: d[d.length * .8 | 0] }; }
  handles.set(id, out); return out;
}
// long smooth handles have corners only at their two ends, so there is nothing to narrow in between: cut their edges across first. Every edge is judged by itself, so neighbours stay closed
function cutAcross(geo, g, half) {
  for (let turn = 0; turn < 5; turn++) {
    const p = geo.attributes.position, ix = geo.index ? [...geo.index.array] : [...Array(p.count).keys()], names = Object.keys(geo.attributes), more = names.map(() => []), made = new Map(), out = []; let n = p.count;
    const half2 = i => Math.hypot(p.getX(i) - g[0], p.getZ(i) - g[2]) < .07, cut = (a, b) => {
      const ya = p.getY(a) - g[1], yb = p.getY(b) - g[1]; if (Math.abs(ya - yb) < .028 || Math.max(ya, yb) < -half || Math.min(ya, yb) > half || !half2(a) || !half2(b)) return -1;
      const k = a < b ? a + '_' + b : b + '_' + a; if (made.has(k)) return made.get(k); names.forEach((m, j) => { const A = geo.attributes[m]; for (let c = 0; c < A.itemSize; c++) more[j].push((A.getComponent(a, c) + A.getComponent(b, c)) / 2); }); made.set(k, n); return n++;
    };
    for (let i = 0; i < ix.length; i += 3) {
      let [a, b, c] = [ix[i], ix[i + 1], ix[i + 2]], x = cut(a, b), y = cut(b, c), z = cut(c, a); const k = (x >= 0) + (y >= 0) + (z >= 0); if (!k) { out.push(a, b, c); continue; }
      if (k === 3) { out.push(a, x, z, x, b, y, z, y, c, x, y, z); continue; }
      if (k === 1) { while (x < 0) { [a, b, c] = [b, c, a]; [x, y, z] = [y, z, x]; } out.push(a, x, c, x, b, c); continue; }
      while (z >= 0) { [a, b, c] = [b, c, a]; [x, y, z] = [y, z, x]; } out.push(x, b, y, a, x, y, a, y, c);
    }
    if (!made.size) return geo; const next = geo.clone(); names.forEach((m, j) => { const A = geo.attributes[m], L = new Float32Array(n * A.itemSize); for (let i = 0; i < p.count; i++) for (let c = 0; c < A.itemSize; c++) L[i * A.itemSize + c] = A.getComponent(i, c); L.set(more[j], p.count * A.itemSize); next.setAttribute(m, new THREE.BufferAttribute(L, A.itemSize)); }); next.setIndex(out); geo = next;
  }
  return geo;
}
const thinned = new Map(), HANDLE_ = [.075, .11];   // half the narrowed length and where it is back to full width, in weapon lengths (a weapon's own: `handle` in js/data/newLooks.js)
function thinHandle(adj, id) {
  let m = adj; while (m && !m.userData.modelKey) m = m.parent;
  const hold = adj.userData.hold, own = adj.userData.close, mid = own && handleOf(adj, id), k = hold ? hold.thin : mid ? own.r / adj.userData.length / mid.r : placementFor(id, m?.userData.modelKey).thin; if (!k || k === 1) return;
  const g = WEAPONS[id].grip || [0, 0, 0], [lo, hi] = hold?.handle || [], HANDLE = WEAPONS[id].handle || HANDLE_;
  const down = !hold && m?.userData.both ? (WEAPONS[id].low ?? Math.max(0, Math.min(.16, g[1] + .5 - HANDLE[1]))) : 0;          // a body that swings with both hands: also where the left fist goes, down to the end of the handle
  adj.traverse(o => {
    if (!o.isMesh || o.userData.string || o.parent.userData.string) return;   // (nor the string's ink line)
    const key = o.geometry.uuid + '|' + k + (hold ? 'two' : '') + (down ? 'both' : '') + (mid ? 'own' : '');
    if (!thinned.has(key)) {
      const geo = mid ? cutAcross(o.geometry.clone(), g, HANDLE[1] + down) : o.geometry.clone(), p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i) - g[0], z = p.getZ(i) - g[2], y = p.getY(i), far = hold ? Math.max(lo - y, y - hi, 0) * 6 + HANDLE[0] : y < g[1] ? Math.max(0, g[1] - y - down) : y - g[1];
        if (far > HANDLE[1] || Math.hypot(x, z) > .07) continue;
        const f = k + (1 - k) * THREE.MathUtils.smoothstep(far, HANDLE[0], HANDLE[1]); p.setX(i, g[0] + (mid ? (x - mid.x) * f + mid.x * (f - k) / (1 - k || 1) : x * f)); p.setZ(i, g[2] + (mid ? (z - mid.z) * f + mid.z * (f - k) / (1 - k || 1) : z * f));
      }
      thinned.set(key, geo);
    }
    o.geometry = thinned.get(key);
  });
}

// ITEM ADJUSTMENT (Grip Editor): a group between the grip and the model holding the slide, turn and size from
// GRIPS (the item's type, plus the item's own tweak). pos is in metres, so it is divided by the item's display length (the parent's scale).
function adjGroup(id, obj, length, hold = null) {
  const adj = new THREE.Group(); adj.userData.hold = hold; adj.name = 'gripAdj'; adj.userData.length = length; adj.userData.item = id;
  adj.add(obj); setAdj(adj); return adj;
}
export function setAdj(adj) {
  let m = adj; while (m && !m.userData.modelKey) m = m.parent;   // which hero model holds it (per-model grips)
  if (adj.userData.close) { const P = placementFor(adj.userData.item, m?.userData.modelKey); adj.position.set(0, P.pos[1] / (adj.userData.length || 1), 0); adj.rotation.set(0, adj.userData.spin || 0, 0); adj.scale.setScalar(1); return; }   // SWORD HOLD
  if (adj.userData.hold) { adj.position.set(0, -adj.userData.hold.up / adj.userData.length, 0); return; }   // TWO HANDS
  const P = placementFor(adj.userData.item, m?.userData.modelKey), L = adj.userData.length || 1;   // type settings + the item's own
  const m1 = adj.userData.mirror ? -1 : 1;   // a left hand: the same grip in a mirror
  adj.position.set(P.pos[0] / L, P.pos[1] / L, P.pos[2] / L * m1);
  adj.rotation.set(...rad([P.rot[0] * m1, P.rot[1] * m1, P.rot[2]])); adj.rotation.y += adj.userData.spin || 0;
  adj.scale.setScalar(P.size);
}
// OFF-HAND MODELS (shields, orbs, tomes, skulls): not gripped like a weapon. Each is centered, sized so its
// longest side is `length`, and hung on the left hand (shields face outward from the forearm). Rows live in
// WEAPONS with hold: 'off'. rot/offset per model can fine-tune how it sits.
const offProtos = {};
function loadOff(id) {
  if (offProtos[id]) return offProtos[id];
  const def = WEAPONS[id];
  offProtos[id] = gltfLoader.loadAsync(def.url).then(g => {
    const m = g.scene;
    m.traverse(o => { if (!o.isMesh) return; o.material = toonOf(o.material); if (o.material.map) { o.material.emissiveMap = o.material.map; o.material.emissive.set(def.glow ?? 0x262626); } o.castShadow = true; });
    const box = new THREE.Box3().setFromObject(m), size = box.getSize(new THREE.Vector3());
    const inner = new THREE.Group(); inner.add(m); m.position.sub(box.getCenter(new THREE.Vector3()));
    const norm = new THREE.Group(); norm.add(inner); norm.scale.setScalar(1 / Math.max(size.x, size.y, size.z));
    ink(norm, .012);
    return norm;
  });
  return offProtos[id];
}
export function equipOffhand(root, id) {
  const def = WEAPONS[id], hand = root.getObjectByName('mixamorigLeftHand'); if (!hand || !def) return null;
  if (def.hold !== 'off') return equipWeapon(root, id, 'Left');   // a weapon in the off-hand (dual wield)
  const shield = def.shield, fore = root.getObjectByName('mixamorigLeftForeArm');
  const bone = shield && fore ? fore : hand;
  const pivot = new THREE.Group(); pivot.userData.weapon = id; bone.add(pivot);
  const fist = shield ? null : fistOf(root, 'Left');   // the palm centre, measured in the rest pose
  loadOff(id).then(obj => {
    if (!pivot.parent) return;
    root.updateMatrixWorld(true);
    const s = bone.getWorldScale(new THREE.Vector3()).x / root.getWorldScale(new THREE.Vector3()).x;
    pivot.scale.setScalar(def.length / s);
    if (shield) {
      // Strapped along the outside of the forearm, from the elbow to the wrist (GRIPS.shield in js/data/grips.js).
      const S = GRIPS.shield, toWrist = hand.position.clone(), len = toWrist.length();
      pivot.position.copy(toWrist).multiplyScalar(S.along).add(new THREE.Vector3(...S.out).multiplyScalar(len));
      pivot.rotation.set(...rad(S.rot));
    } else {
      // Resting in the palm: the cupped hand's centre, nudged out of the palm by `lift` (hand lengths).
      pivot.position.copy(fist.center).add(new THREE.Vector3(...(def.offset || [0, 0, 0])).multiplyScalar(fist.center.length()));
      pivot.rotation.set(...(def.rot || [0, 0, 0]));
    }
    pivot.add(adjGroup(id, obj.clone(true), def.length));
  }).catch(err => console.warn('Off-hand failed to load:', id, err));
  return pivot;
}
// ARMOR (js/data/armor.js): each piece is centered on its bone and scaled to its width. Its fine placement is
// the Grip Editor's (type and item layers, like gear); a mirrored copy goes on the other side for pairs.
const armorProtos = {};
function loadArmor(id) {
  return armorProtos[id] ??= gltfLoader.loadAsync(ARMOR[id].url).then(g => {
    const m = g.scene; m.updateMatrixWorld(true);
    m.traverse(o => {
      if (!o.isMesh) return;
      o.material = toonOf(o.material); if (o.material.map) { o.material.emissiveMap = o.material.map; o.material.emissive.set(0x262626); }
      o.material.transparent = false; o.material.opacity = 1; o.material.depthWrite = true; o.material.side = THREE.DoubleSide;   // some free models are saved see-through
      o.castShadow = true;
    });
    const box = new THREE.Box3().setFromObject(m), size = box.getSize(new THREE.Vector3());
    const inner = new THREE.Group(); inner.add(m); m.position.sub(box.getCenter(new THREE.Vector3()));
    const norm = new THREE.Group(); norm.add(inner); norm.scale.setScalar(1 / Math.max(size.x, size.z));
    return norm;
  });
}
export function equipArmor(root, id) {
  const def = ARMOR[id]; if (!def) return [];
  const sides = [[def.bone, 1], ...(def.mirror ? [[def.mirror, -1]] : [])];
  return sides.map(([boneName, flip]) => {
    const bone = root.getObjectByName(boneName); if (!bone) return null;
    const pivot = new THREE.Group(); pivot.userData.weapon = id; pivot.userData.armor = true; bone.add(pivot);
    loadArmor(id).then(obj => {
      if (!pivot.parent) return;
      root.updateMatrixWorld(true);
      const s = bone.getWorldScale(new THREE.Vector3()).x / root.getWorldScale(new THREE.Vector3()).x;
      pivot.scale.set(flip * def.width / s, def.width / s, def.width / s);
      pivot.add(adjGroup(id, obj.clone(true), def.width));
    }).catch(err => console.warn('Armor failed to load:', id, err));
    return pivot;
  }).filter(Boolean);
}
// The shield strap on the forearm and the guard pose are in js/data/grips.js (GRIPS.shield, GRIPS.guard).
// Take every weapon and off-hand model off a hero's hands (before putting new ones on).
export function clearHands(root) {
  for (const side of ['Right', 'Left']) {
    const hand = root.getObjectByName('mixamorig' + side + 'Hand'); if (!hand) continue;
    for (const c of [...hand.children]) if (c.userData.weapon) hand.remove(c);
  }
  const fore = root.getObjectByName('mixamorigLeftForeArm');
  if (fore) for (const c of [...fore.children]) if (c.userData.weapon) fore.remove(c);
  const worn = []; root.traverse(o => { if (o.userData.armor) worn.push(o); }); for (const o of worn) o.parent.remove(o);
}
