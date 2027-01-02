// THE BUTTON HARBOR: docks out of ruler boards on giant spools, a patchwork ship that floats and can be walked on, a safety pin crane that unloads it, stalls full of yarn and buttons. Looks and ways only.
//   const harbor = await createButtonHarbor({ scene, at: [x, z], y, face })      harbor.update(dt) every frame      harbor.night(0 .. 1)      harbor.dispose()      plan = another harbor (HARBOR in js/data/buttonHarbor.js)
//   harbor.floorAt(x, z) = how high one stands there on dock, ruler or ship, or null (water or land)      harbor.walls() = what nobody walks through, for land.solids, in world places, worked out anew each time because ship and load move
//   harbor.ship.spot(x, y, z) = a place on the ship, in the world      harbor.crane.busy      harborPieces({ scene, things }) = only pieces
// Every kind of piece is one drawing. The paint is the castle's (js/packs/buttonCastle.js). How the kit was made: docs/BUTTONHARBOR.md
import * as T from 'three';
import { camera } from '../core.js'; import { createButtonPieces, loadKit, rowOf, single } from './buttonCastle.js'; import { DYE } from '../data/buttonCastle.js'; import { CRANE, DYES, HARBOR, HARBOR_KIT as KIT, OWN, SHIP } from '../data/buttonHarbor.js';

// cloth.w: up to 127 = a sail, it breathes with the wind (along z). Above = a pennant, it waves (along x)
const GROW = `{ float w = cloth.w / 255.; if (w > .5) { float u = (w - .502) / .498, a = u * 7. - kitTime * 4.4 + position.y * .3; transformed.x += (sin(a) * .42 + .14 * sin(a * 2.3)) * pow(u, .8); transformed.y -= .7 * u * u - .14 * u * sin(a * .8 + 1.); transformed.z -= .35 * u * u; }
  else if (w > 0.) transformed.z += w * (.34 * sin(kitTime * 1.15 + position.y * .22) + .09 * sin(kitTime * 3.1 + position.x * 1.2 + position.y * .9)); }`;
const WAVE = `if (cloth.w > 127.5) { float u = (cloth.w / 255. - .502) / .498, a = u * 7. - kitTime * 4.4 + position.y * .3, side = sign(objectNormal.x); objectNormal = normalize(vec3(side, 0., -side * (cos(a) * .42 + .32 * cos(a * 2.3)) * pow(u, .8) * 1.6)); }`;
let kit = null; export const harborKit = () => kit ||= loadKit({ KIT, DYE, DYES, OWN, GROW, WAVE, name: 'buttonHarbor' });
export const harborPieces = o => createButtonPieces({ ...o, from: harborKit() });

// ---- docks: any shape out of squares -------------------------------------------------------------------------------------
const S = KIT.square;
export function dockSquares(docks) { const on = new Map(); for (const [x, z, w, d] of docks) for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) { const a = x + (i + .5) * S, b = z + (j + .5) * S; on.set(a + ',' + b, [a, b]); } return on; }
export function dockPieces(docks, shore = () => false) {          // shore(x, z) = true: land lies there, so no edge and no post
  const on = dockSquares(docks), out = [], corners = new Map(); let n = 0;
  for (const [x, z] of on.values()) {
    out.push({ piece: n++ % 2 ? 'deckA' : 'deckB', at: [x, z] });
    for (const [dx, dz, face] of [[0, S, 0], [S, 0, Math.PI / 2], [0, -S, Math.PI], [-S, 0, -Math.PI / 2]]) if (!on.has((x + dx) + ',' + (z + dz)) && !shore(x + dx * .6, z + dz * .6)) { out.push({ piece: 'edge', at: [x + dx / 2, z + dz / 2], face }); for (const k of [-1, 1]) { const a = x + dx / 2 + (dz ? k * S / 2 : 0), b = z + dz / 2 + (dx ? k * S / 2 : 0); corners.set(a + ',' + b, [a, b]); } }
  }
  for (const [x, z] of corners.values()) { let ix = 0, iz = 0; for (const a of [-1, 1]) for (const b of [-1, 1]) if (on.has((x + a * S / 2) + ',' + (z + b * S / 2))) { ix += a; iz += b; } if (Math.abs(Math.round(x / S + z / S)) % 2 && (ix === 0 || iz === 0)) continue; const l = Math.hypot(ix, iz) || 1; out.push({ piece: 'post', at: [x + ix / l * .72, z + iz / l * .72], y: -KIT.post - KIT.under + .1, colors: n++ % 3 ? undefined : { poppy: 'teal', teal: 'mustard' } }); }          // every second one, and always at a corner, a little under the boards
  return out;
}

// ---- the ship ------------------------------------------------------------------------------------------------------------
const V = new T.Vector3(), W = new T.Vector3(), EYE = new T.Vector3();
export const deckHigh = z => SHIP.deck + SHIP.sheer[z > 0 ? 0 : 1] * Math.min(1.05, Math.abs(z) / SHIP.long) ** 2.6;
const railAt = z => { const f = Math.min(31.999, Math.max(0, (z + 8) * 2)), i = Math.floor(f); return SHIP.rail[i] + (SHIP.rail[i + 1] - SHIP.rail[i]) * (f - i); };
function floating(k, root, { at, face = 0, colors, side = -1 }, water) {
  const g = new T.Group(), row = rowOf(k, colors), near = single(k, k.near.ship, row, 'ship'), far = single(k, k.far.ship, row, 'shipLight'); g.rotation.order = 'YXZ'; g.add(near, far); root.add(g); const back = new T.Matrix4(); let t = 0, light = false;
  const me = { root: g, near, far, side, spot: (x, y, z) => g.localToWorld(new T.Vector3(x, y, z)), deck(x, z) { return me.spot(x, deckHigh(z), z); },
    inside(wx, wz, room = .32) {          // -> how high the deck is there, or null. Through the gap in the rail one can step off
      V.set(wx, g.getWorldPosition(W).y + SHIP.deck, wz).applyMatrix4(back); const { x, z } = V; if (Math.abs(z) > 8 - room) return null; const gap = Math.abs(z) < SHIP.way - .15 && Math.sign(x) === side; if (Math.abs(x) > railAt(z) - (gap ? -.35 : room)) return null; return me.spot(x, deckHigh(z), z).y; },
    local(wx, wz) { V.set(wx, g.getWorldPosition(W).y + SHIP.deck, wz).applyMatrix4(back); return [V.x, V.z]; }, carry([x, z]) { const p = me.deck(x, z); return [p.x, p.z]; },          // whoever stands on deck keeps his place on it: local() after his step, carry() before the next one
    walls: () => SHIP.stands.map(s => { const p = me.spot(s.x, 0, s.z), yaw = g.rotation.y + root.rotation.y; return 'r' in s ? { x: p.x, z: p.z, r: s.r, high: 2, ship: true } : { x: p.x, z: p.z, w: s.w, d: s.d, yaw, high: 2, ship: true }; }),
    update(dt) { t += dt; const a = ([far_, fast], p = 0) => far_ * Math.sin(t * fast + p); g.position.set(at[0], water + a(SHIP.heave), at[1]); g.rotation.set(a(SHIP.pitch, 1), face, a(SHIP.roll, 2)); g.updateMatrixWorld(true); back.copy(g.matrixWorld).invert(); const d = EYE.setFromMatrixPosition(g.matrixWorld).distanceTo(camera.position); light = me.light ?? (light ? d > KIT.near.ship - 3 : d > KIT.near.ship); near.visible = !light; far.visible = light; } };
  me.update(0); return me;
}

// ---- the crane: everything follows from one clock, so two players see the same -----------------------------------------------
const ease = x => x * x * (3 - 2 * x);
export function craneAt(t, P) {          // -> { turn, long (the cord in meters), full, winding }
  const { wait, wind, turn } = CRANE, half = wait + wind * 2 + turn, all = half * 2, u = ((t % all) + all) % all, back = u >= half, s = u - (back ? half : 0), A = back ? P.dock : P.ship, B = back ? P.ship : P.dock, down = p => (CRANE.tip[1] - CRANE.low) * CRANE.size - .03 - p.y, top = CRANE.up * CRANE.size;
  let long = top, at = A.turn, winding = 0; if (s < wait) long = down(A); else if (s < wait + wind) { const x = (s - wait) / wind; long = down(A) + (top - down(A)) * ease(x); winding = 1; } else if (s < wait + wind + turn) at = A.turn + (B.turn - A.turn) * ease((s - wait - wind) / turn); else { long = top + (down(B) - top) * ease((s - wait - wind - turn) / wind); at = B.turn; winding = -1; }
  const x = Math.min(1, s / (wait * .55)); return { turn: at, long, winding, low: long - top, full: back ? 1 - x : s < wait ? x : 1 };          // in the ship it fills, on the pier it is emptied
}
function crane(k, root, P) {
  const arm = new T.Group(), hang = new T.Group(), z = CRANE.size, bits = {}, put = (name, to) => { const m = bits[name] = single(k, k.near[name], rowOf(k, P.colors), name); to.add(m); return m; }; arm.position.set(P.at[0], 0, P.at[1]); arm.scale.setScalar(z); root.add(arm); put('craneArm', arm); put('crank', arm).position.set(...CRANE.winch); put('line', hang); put('hook', hang); put('net', hang); put('load', hang); hang.position.set(...CRANE.tip); arm.add(hang);
  const seat = new T.Group(); seat.position.set(CRANE.seat.at[0], CRANE.seat.high, CRANE.seat.at[1]); const board = put('gang', seat), box = put('crate', seat); board.scale.set(.42, 1, .8); board.rotation.y = Math.PI / 2; board.position.set(0, -.07, -.42); box.scale.setScalar(.62); arm.add(seat);
  let t = P.start || 0, was = null, swing = 0, push = 0, wound = 0; const spot = new T.Vector3();
  const me = { root: arm, seat, state: null, get busy() { return !!me.state?.winding; }, set(x) { t = x; was = null; me.update(0); },
    stand: () => seat.localToWorld(new T.Vector3(0, .9 * .62, 0)), load: () => hang.getWorldPosition(new T.Vector3()),
    walls() { const c = arm.getWorldPosition(new T.Vector3()), s = me.stand(), out = [{ x: c.x, z: c.z, r: 1.5, high: 6, crane: true }, { x: s.x, z: s.z, r: .65, high: 1.4, crane: true }]; if (me.state.low > .35) { hang.getWorldPosition(spot); out.push({ x: spot.x, z: spot.z, r: .95, high: 1.4, crane: true }); } return out; },
    update(dt) {
      t += dt; const s = me.state = craneAt(t, P); arm.rotation.y = s.turn; if (was && dt > 0) { const v = (s.turn - was.turn) / dt, d = Math.min(dt, .05); push += (-14 * swing - 1.1 * push + (v - (was.v || 0)) * 2.2) * d; push = Math.max(-1, Math.min(1, push)); swing += push * d; s.v = v; wound += (was.long - s.long) * 5; } was = s;
      const l = s.long / z; bits.line.scale.y = l; hang.rotation.set(swing * .9, 0, 0); for (const n of ['hook', 'net', 'load']) bits[n].position.y = -l; const f = Math.max(.001, ease(s.full)); bits.net.scale.set(.42 + .58 * f, 1, .42 + .58 * f); bits.load.scale.setScalar(f); bits.load.position.y = -l - CRANE.low * (1 - f); bits.load.visible = f > .01; bits.crank.rotation.z = wound; arm.updateMatrixWorld(true); } };
  me.update(0); return me;
}

// ---- all of it -----------------------------------------------------------------------------------------------------------
export function harborPlan(H = HARBOR, shore) {
  const out = dockPieces(H.docks, shore); for (const [x, z] of H.bollards) out.push({ piece: 'post', at: [x, z], y: .85 - KIT.post, bollard: true }); for (const s of H.stalls) out.push({ piece: 'stall', ...s }); for (const [x, z] of H.lamps) out.push({ piece: 'lamp', at: [x, z], face: x }); for (const [piece, x, z, face, size = 1, y = 0] of H.goods) out.push({ piece, at: [x, z], face, size, y }); if (H.crane) out.push({ piece: 'craneBase', at: H.crane.at, size: CRANE.size }); return out;
}
const ROUND = { basket: .5, coil: .55, crate: .55, bolts: .6, lamp: .36 };
export async function createButtonHarbor({ scene, at = [0, 0], y = 0, face = 0, plan = HARBOR, shore }) {
  const k = await harborKit(), things = harborPlan(plan, shore), all = await harborPieces({ scene, things, at, y, face }), root = all.root, c = Math.cos(face), s = Math.sin(face), world = (x, z) => [at[0] + x * c + z * s, at[1] + z * c - x * s], squares = dockSquares(plan.docks), base = all.update, gone = all.dispose;
  const ship = plan.ship ? floating(k, root, plan.ship, plan.water) : null, lift = plan.crane ? crane(k, root, plan.crane) : null, gang = plan.gang && ship ? single(k, k.near.gang, 0, 'gangway') : null; if (gang) root.add(gang);
  const ropes = ship ? (plan.ropes || []).map(([b, tie]) => { const m = single(k, k.near.line, rowOf(k, { cream: 'mustard' }), 'rope'); root.add(m); return { m, from: new T.Vector3(plan.bollards[b][0], .62, plan.bollards[b][1]), tie: SHIP.ties[tie] }; }) : [], D = new T.Vector3(0, -1, 0);
  const firm = []; for (const p of things) { const z = p.size || 1, [x, w] = world(...p.at); if (p.bollard) firm.push({ x, z: w, r: .8, high: .9 }); if (ROUND[p.piece] && !p.y) firm.push({ x, z: w, r: ROUND[p.piece] * z, high: 1 }); if (p.piece === 'stall') { const f = (p.face || 0) + face, [a, b] = world(p.at[0] + Math.sin(p.face || 0) * .55, p.at[1] + Math.cos(p.face || 0) * .55); firm.push({ x: a, z: b, w: 4, d: 1.2, yaw: f, high: 1.3 }); for (const u of [-1.9, 1.9]) for (const v of [-1.4, 1.4]) { const q = p.face || 0, [e, g] = world(p.at[0] + u * Math.cos(q) + v * Math.sin(q), p.at[1] + v * Math.cos(q) - u * Math.sin(q)); firm.push({ x: e, z: g, r: .12, high: 3 }); } } }
  function floorAt(wx, wz) {
    const dx = wx - at[0], dz = wz - at[1], x = dx * c - dz * s, z = dz * c + dx * s; const a = (Math.floor(x / S) + .5) * S, b = (Math.floor(z / S) + .5) * S; if (squares.has(a + ',' + b)) return y; if (!ship) return null; const d = ship.inside(wx, wz, .12); if (d !== null) return d;          // a little wider than one may walk, so nobody at the rail drops when she rolls
    if (gang) { const [gx, gz] = plan.gang.at; if (Math.abs(z - gz) < .55 && Math.abs(x - gx) < 1.5) return y + .1 + (x - gx) * Math.sin(gang.rotation.z); } return null;
  }
  return Object.assign(all, { plan, ship, crane: lift, floorAt, walls: () => [...firm, ...(ship?.walls() || []), ...(lift?.walls() || [])],
    update(dt = 0) {
      if (ship) { ship.light = all.light; ship.update(dt); if (gang) { const [x, z] = plan.gang.at, side = plan.ship.side, h = ship.deck(side * 2.0, 0).y - y; gang.position.set(x, .10 + (h + .02 - .10) * .5, z); gang.rotation.z = Math.atan2((h + .02 - .10) * -side, 2.3); } }
      lift?.update(dt); for (const { m, from, tie } of ropes) { V.copy(root.worldToLocal(ship.spot(plan.ship.side * tie[0], deckHigh(tie[1]) + .45, tie[1]))); m.position.copy(from); V.sub(from); m.scale.y = V.length(); m.quaternion.setFromUnitVectors(D, V.normalize()); } base(dt);
    },
    dispose() { gone(); root.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); } });
}
