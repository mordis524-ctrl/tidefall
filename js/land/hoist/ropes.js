// HOIST lives on ropes: the street that is hauled up every night, the big wheel that does it, and the baskets that carry fish, flour and washing from step to step all day.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { loadVillage } from '../../packs/village.js';
import { NEW } from '../../data/newLooks.js'; import { loadPieces } from './pieces.js'; import { WHEEL_NEW } from '../../data/land/hoist/pieces.js';   // PIECES
import { LINES, endsOf, HOMES_AT, place, WHEEL, FRAME } from '../../data/land/hoist/town.js';
import { STREET, DEG, at, facing } from '../../data/land/hoist/shape.js';
import { WOOD, FLOATS } from '../../data/land/hoist/look.js';
import { ropeGeo } from './ground.js'; import { tinted } from './streets.js'; import { houseEnd } from './baskets.js';

const UP = Math.PI * .47, V = new THREE.Vector3(), W = new THREE.Vector3();
const bare = g => { if (g.attributes.uv) g.deleteAttribute('uv'); return g; }, cyl = (r0, r1, h, c, n = 8) => bare(tinted(new THREE.CylinderGeometry(r0, r1, h, n), c)), box = (w, h, d, c) => bare(tinted(new THREE.BoxGeometry(w, h, d), c));
export function createRopes({ root, H, clock, sfx }) {
  const wood = new THREE.MeshLambertMaterial({ vertexColors: true }), rope = new THREE.MeshLambertMaterial({ color: WOOD.rope }), show = (g, name, m = wood, to = root) => { const o = new THREE.Mesh(g, m); o.name = 'nv:' + name; o.castShadow = o.receiveShadow = true; o.userData.painted = true; to.add(o); return o; };
  // ---------- the street: planks and paving on beams, with everything a street has. It keeps its bench and its lamp when it stands upright ----------
  const long = STREET.r1 - STREET.r0 + .4, slab = new THREE.Group(), [hx, hz] = at(STREET.deg, STREET.r0 + .1), out = Math.PI - STREET.deg * DEG; slab.position.set(hx, STREET.h, hz); slab.rotation.order = 'YXZ'; slab.rotation.y = out; root.add(slab); slab.name = 'nv:street';          // +z of the slab points outward
  { const L = [], n = Math.round(long / .46), tone = ['#a8744c', '#b8855a', '#94643f', '#c0906a']; for (let i = 0; i < n; i++) L.push(box(STREET.w - .1 + .14 * Math.sin(i * 5), .14, .41, tone[(i * 7 + 3) % 4]).translate(0, -.08, (i + .5) * long / n)); for (const x of [-2.5, 0, 2.5]) L.push(box(.34, .5, long, WOOD.dark).translate(x, -.4, long / 2)); for (const z of [.3, long * .5, long - .3]) L.push(box(STREET.w, .34, .4, WOOD.dark).translate(0, -.72, z));
    for (const e of [-1, 1]) { L.push(box(.2, .16, long, WOOD.post).translate(e * 2.86, .98, long / 2)); for (let i = 0; i < 8; i++) L.push(cyl(.08, .1, 1.1, WOOD.post, 6).translate(e * 2.86, .5, .3 + i * (long - .6) / 7)); }
    L.push(cyl(.09, .14, 3.4, WOOD.post).translate(-2.45, 1.7, long * .55), box(.8, .1, .1, WOOD.dark).translate(-2.1, 3.2, long * .55)); L.push(box(1.7, .1, .5, WOOD.pale).translate(2.05, .5, long * .4), box(1.7, .5, .08, WOOD.pale).translate(2.05, .85, long * .4 + .24)); for (const x of [1.4, 2.7]) L.push(box(.1, .5, .42, WOOD.dark).translate(x, .25, long * .4));
    for (const [x, z, c] of [[-2.4, 2, '#c9654f'], [2.4, long - 2, '#c9654f'], [-2.4, long - 1.2, '#4d7f86']]) { L.push(box(.7, .42, .5, c).translate(x, .22, z)); for (let i = 0; i < 7; i++) L.push(bare(tinted(new THREE.IcosahedronGeometry(.13 + .05 * Math.sin(i * 3), 0), ['#ff8fa8', '#ffd36a', '#6fae74'][i % 3])).translate(x - .24 + .08 * i, .5 + .06 * Math.sin(i * 5), z + .1 * Math.sin(i * 4))); }
    L.push(cyl(.06, .08, 2, WOOD.post, 6).translate(2.5, 1, 1.6), box(1.2, .34, .08, WOOD.pale).translate(2.1, 1.75, 1.6), box(.9, .28, .08, '#c9a27c').translate(2.3, 1.36, 1.6)); show(mergeGeometries(L.map(g => g.index ? g : withIndex(g))), 'streetSlab', wood, slab); }
  const lampGlass = new THREE.Mesh(new THREE.SphereGeometry(.24, 12, 8), new THREE.MeshBasicMaterial({ color: FLOATS[0] })); lampGlass.position.set(-1.8, 2.85, long * .55); lampGlass.userData.painted = true; slab.add(lampGlass);
  // the gallows it hangs from: two masts and a beam with wheels
  const [fx, fz] = at(FRAME.deg, FRAME.r), yaw = facing(FRAME.deg), frame = new THREE.Group(); frame.position.set(fx, FRAME.y, fz); frame.rotation.y = yaw; root.add(frame); const Hh = FRAME.high, Hw = FRAME.half;
  { const L = []; for (const e of [-1, 1]) { L.push(cyl(.24, .36, Hh, WOOD.post, 10).translate(e * Hw, Hh / 2, 0), cyl(.44, .5, .7, '#8d768c', 8).translate(e * Hw, .35, 0)); for (const y of [2.2, 5.1, Hh - .5]) L.push(bare(tinted(new THREE.TorusGeometry(.32, .07, 6, 12).rotateX(Math.PI / 2), WOOD.rope)).translate(e * Hw, y, 0)); const b = box(.22, 3.4, .22, WOOD.dark); b.rotateZ(e * .7).translate(e * (Hw - 1.1), Hh - 1.5, 0); L.push(b); const s = box(.2, 5.2, .2, WOOD.dark); s.rotateX(-.42).translate(e * Hw, 2.4, 1.15); L.push(s); }
    L.push(box(Hw * 2 + 2, .46, .5, WOOD.post).translate(0, Hh - .1, 0), box(Hw * 2 + 1.2, .2, .3, WOOD.dark).translate(0, Hh + .24, 0)); for (const e of [-1, 1]) L.push(bare(tinted(new THREE.TorusGeometry(.46, .1, 8, 18), WOOD.iron)).rotateY(Math.PI / 2).translate(e * 2.6, Hh - .62, -.1), bare(tinted(new THREE.CylinderGeometry(.4, .4, .08, 14).rotateZ(Math.PI / 2), WOOD.pale)).translate(e * 2.6, Hh - .62, -.1)); show(mergeGeometries(L), 'frame', wood, frame); }
  // the ropes from the wheels to the end of the street: stretched again whenever it moves
  const cables = [-1, 1].map(() => show(new THREE.CylinderGeometry(.055, .055, 1, 6), 'cable', rope)), lead = show(new THREE.CylinderGeometry(.06, .06, 1, 6), 'lead', rope), stretch = (o, a, b) => { V.copy(b).sub(a); const l = V.length(); o.position.copy(a).addScaledVector(V, .5); o.scale.set(1, l, 1); o.quaternion.setFromUnitVectors(W.set(0, 1, 0), V.normalize()); };
  const tops = [-1, 1].map(e => new THREE.Vector3(fx + e * 2.6 * Math.cos(yaw), FRAME.y + Hh - .3, fz - e * 2.6 * Math.sin(yaw)));
  // ---------- the wheel ----------
  const [wx, wz] = at(WHEEL.deg, WHEEL.r), wheel = new THREE.Group(); wheel.position.set(wx, WHEEL.y, wz); root.add(wheel);
  const oldWheel = () => { const L = [cyl(.62, .7, 1.5, WOOD.post, 12).translate(0, .85, 0), cyl(.86, .86, .16, WOOD.iron, 14).translate(0, 1.62, 0), cyl(.9, 1, .2, '#8d768c', 14).translate(0, .1, 0)]; for (let i = 0; i < 5; i++) L.push(bare(tinted(new THREE.TorusGeometry(.72, .06, 6, 16).rotateX(Math.PI / 2), WOOD.rope)).translate(0, .4 + i * .13, 0)); for (let i = 0; i < 2; i++) { const b = cyl(.075, .085, WHEEL.bar * 2, WOOD.pale, 8); b.rotateZ(Math.PI / 2).rotateY(i * Math.PI / 2).translate(0, 1.2, 0); L.push(b); } show(mergeGeometries(L), 'wheel', wood, wheel); }; if (!NEW.hoistPieces) oldWheel();
  stretch(lead, new THREE.Vector3(wx, WHEEL.y + (NEW.hoistPieces ? WHEEL_NEW.rope : .7), wz), tops[0].clone().setY(FRAME.y + Hh - .9));

  // ---------- the baskets ----------
  const lines = LINES.map((l, i) => { const [a, b] = endsOf(l).map(p => new THREE.Vector3(...p)); return { ...l, a, b, sag: l.sag * a.distanceTo(b), phase: i * 7.3, box: null, was: 0 }; });
  { const L = [], R = []; for (const l of lines) { for (const [p, foot] of [[l.a, H.groundAt(l.a.x, l.a.z)], [l.b, H.groundAt(l.b.x, l.b.z)]]) { if (l.home && p === l.b) { const h = HOMES_AT.find(h => h.id === l.home), at = place(h.deg, h.r, h.turn), o = houseEnd(l, wood); o.position.set(at.at[0], h.y, at.at[1]); o.rotation.y = at.yaw; root.add(o); continue; } const h = p.y - foot + .3; L.push(cyl(.13, .2, h, WOOD.post).translate(p.x, foot + h / 2, p.z), box(.9, .14, .14, WOOD.dark).translate(p.x, p.y + .1, p.z), bare(tinted(new THREE.TorusGeometry(.24, .06, 6, 14), WOOD.iron)).translate(p.x, p.y - .06, p.z)); } for (const e of [-.22, .22]) { const a = l.a.clone(), b = l.b.clone(); a.x += e; b.x += e; R.push(ropeGeo(a.toArray(), b.toArray(), l.sag * (e > 0 ? 1 : .8), .028, 18, 5)); } } show(mergeGeometries(L), 'ropePosts'); const o = show(mergeGeometries(R), 'ropeLines', rope); o.castShadow = false; }
  const spotAt = (l, k, to) => to.copy(l.a).lerp(l.b, k).setY(l.a.y + (l.b.y - l.a.y) * k - l.sag * 4 * k * (1 - k));
  let left = 1; Promise.all([loadVillage(['props']), NEW.hoistPieces ? loadPieces().catch(() => null) : null]).then(([B, own]) => {
    // PIECES: Base stands still, Turn goes around with the street
    if (own) { const o = show(own.shape('Base'), 'wheelBase', own.paint); o.position.set(wx, WHEEL.y, wz); show(own.shape('Turn'), 'wheel', own.paint, wheel); } else if (NEW.hoistPieces) oldWheel();
    const ownBasket = own?.shape('RopeBasket');
    const pts = [[.0, 0], [.42, .02], [.52, .3], [.58, .58], [.62, .62], [.56, .62], [.48, .3], [.38, .08], [0, .06]].map(p => new THREE.Vector2(...p)), weave = bare(tinted(new THREE.LatheGeometry(pts, 14), '#b98a52'));
    for (const l of lines) { const g = new THREE.Group(), L = [weave.clone()]; if (ownBasket) show(ownBasket, 'basket', own.paint, g); else { for (const y of [.18, .4, .6]) L.push(bare(tinted(new THREE.TorusGeometry(.47 + y * .22, .035, 5, 16).rotateX(Math.PI / 2), '#8c6238')).translate(0, y, 0)); for (let i = 0; i < 3; i++) { const a = i * 2.094; L.push(bare(tinted(ropeGeo([Math.sin(a) * .58, .6, Math.cos(a) * .58], [0, 1.7, 0], 0, .022, 1, 4), WOOD.rope))); } show(mergeGeometries(L), 'basket', wood, g); }
      l.things = l.load.map((n, i) => { const o = B.make(n, { ink: 0 }); o.scale.setScalar(n === 'barrel' ? .62 : .68); o.position.y = .14; o.visible = !i; g.add(o); return o; }); g.name = 'nv:basket'; g.userData.painted = true; root.add(g); l.box = g; }
  }).catch(e => console.warn('baskets:', e.message)).finally(() => { left--; });

  let k = 0, want = 0, last = -1, creak = 0, turned = 0; H.block?.('street', null);
  const [ex, ez] = at(STREET.deg, STREET.r0 + 6.8);
  const me = {
    slab, wheel, lines, grip: NEW.hoistPieces ? WHEEL_NEW.grip : null /* PIECES: how far behind his handle a pusher walks */, ready: () => !left, get up() { return k; }, get moving() { return Math.abs(k - want) > .001; }, get hauling() { return want > k + .001; },
    set(v, now = false) { want = v; if (now) k = v; },
    night(n) { lampGlass.material.color.set(FLOATS[0]).multiplyScalar(.7 + .9 * n); },
    update(dt, t) {
      if (k !== want) { const s = dt / 26; const b = k; k = want > k ? Math.min(want, k + s) : Math.max(want, k - s * 1.5); turned += (k - b) * (NEW.hoistPieces ? WHEEL_NEW.turns : 21); if ((creak -= dt) < 0) { creak = 1.6; sfx?.('lockGroan', { volume: .35 }); } }
      if (k !== last) { last = k; const e = k * k * (3 - 2 * k); slab.rotation.x = -e * UP; slab.updateMatrixWorld(true); [-1, 1].forEach((s, i) => stretch(cables[i], tops[i], V2.set(s * 2.6, .1, long - .4).applyMatrix4(slab.matrixWorld))); H.streetUp = k > .02; H.block('street', k > .02 ? [{ x: ex, z: ez, w: STREET.w + 2.4, d: 13.8, yaw: facing(STREET.deg) }] : null); }
      wheel.rotation.y = turned;
      for (const l of lines) if (l.box) { const cycle = ((t + l.phase) / l.seconds) % 2, go = cycle < 1 ? cycle : 2 - cycle, rest = Math.min(1, Math.max(0, (go - .12) / .76)), q = rest * rest * (3 - 2 * rest); spotAt(l, q, l.box.position); l.box.position.y -= 1.72; const speed = (q - l.was) / Math.max(dt, .001); l.was = q; l.box.rotation.set(.10 * Math.sin(t * 2.2 + l.phase) * (.3 + Math.min(1, Math.abs(speed) * 14)), t * .1 + l.phase, .07 * Math.sin(t * 1.7 + l.phase)); const up = cycle < 1 ? 0 : 1; if (up !== l.side) { l.side = up; l.things.forEach((o, i) => { o.visible = i === up; }); } }
    },
  };
  return me;
}
const V2 = new THREE.Vector3();
function withIndex(g) { const n = g.attributes.position.count; g.setIndex(Array.from({ length: n }, (_, i) => i)); return g; }
