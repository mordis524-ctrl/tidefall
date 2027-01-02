// OPEN CAMERA, the camera itself. Pure: no three.js, no page, runs in node (tools/open/rig.mjs). True heights go in, a place and two angles come out.
//   const rig = createRig(height);          height(x, z, y) = how high the ground, or the rock on it, is there; y = where the camera would be (it may stand below an overhang)
//   rig.turn(yaw, pitch)                    the player's hand, in degrees (right, down)
//   rig.step(dt, { x, y, z, vx, vz, far, fov, fight })   -> rig.out { x, y, z, yaw, pitch, dist, fov }   once a frame
// yaw 0 looks north (-z) and grows to the right; pitch grows downward.
// Its rules, from docs/research/19-open-camera.md: the hand always wins · over a hill it rises, at a wall it comes closer · closer is quick, back is slow ·
// thin things don't count (nobody tells it about them) · distance, height and width of view change together.
import { CAMERA as C } from '../data/openCamera.js';
import { createSlide } from './aroundTrunks.js';

const RAD = Math.PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, soft = k => k * k * (3 - 2 * k), toward = (a, b, rate, dt) => a + (b - a) * (1 - Math.exp(-dt * rate));
const wrap = a => { a %= 360; return a > 180 ? a - 360 : a < -180 ? a + 360 : a; };

export function createRig(height, ceiling = () => 1e9, own = {}) {          // ceiling(x, z) = the underside of a bridge he walks below · own = numbers of this place instead of CAMERA's
  const LIFT = own.lift ?? C.lift;
  let yaw = 0, aim = C.start, lift = 0, dist = C.far, back = C.far, fight = 1, hand = 0, fresh = true, was = 0, rate = 0, tight = 0;
  const slide = own.trunkAt ? createSlide(own.trunkAt) : null;
  const out = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, dist: 0, fov: C.fov, blocked: false };
  // how far a line of sight from (x, y, z) backward gets before it comes too near to the ground or a rock
  function reach(x, y, z, p, most, aside = 0) {
    const flat = Math.cos(p * RAD), up = Math.sin(p * RAD), a = (yaw + aside) * RAD, bx = -Math.sin(a) * flat, bz = Math.cos(a) * flat, sx = Math.cos(a) * C.side, sz = Math.sin(a) * C.side;
    for (let d = .5; ; d += .3) {
      const last = d >= most; if (last) d = most;
      const X = x + bx * d, Z = z + bz * d, wide = Math.min(1, d / 2.5), need = C.skin * wide, Y = y + up * d;
      if (Math.max(height(X, Z, Y), height(X + sx * wide, Z + sz * wide, Y), height(X - sx * wide, Z - sz * wide, Y)) + need > Y || height(X + bx * .5, Z + bz * .5, Y) > Y + .5 || ceiling(X, Z) < Y + .35) return Math.max(0, d - .3);      // the last part: a wall is felt half a meter before it
      if (last) return most;
    }
  }
  // own.feel = [[degrees aside, meters it may still be longer], ...]: in rooms a wall is felt before the view gets there, so it is already on its way when the player turns
  function feel(x, y, z, p, most, vx, vz) {
    let free = reach(x, y, z, p, most); for (const [a, more] of own.feel) for (const e of [-1, 1]) if (free > C.least + more) free = Math.min(free, reach(x, y, z, p, free, a * e) + more);
    if (Math.abs(rate) > 25) for (const [t, more] of own.turning) if (free > C.least + more) free = Math.min(free, reach(x, y, z, p, free, clamp(rate * t, -110, 110)) + more);          // where the view will be in a moment
    if (vx || vz) free = Math.min(free, reach(x + vx * C.lead, y, z + vz * C.lead, p, most) + (own.leadMore ?? .8)); return free;
  }
  // the least it has to rise to see him. Looking up from low it never rises: there the ground is a floor to slide along, not a hill
  function rise(x, y, z, p, most) {
    const may = LIFT * clamp(1 + p / 10, 0, 1); let best = 0, far = -1;
    for (let l = 0; l <= may + .01; l += 3) { const r = reach(x, y, z, Math.min(C.down + 10, p + l), most); if (r > far + .4) { far = r; best = l; } if (r >= most * .97) break; }
    return best;
  }
  const rig = {
    out, get yaw() { return yaw; }, get pitch() { return aim; }, get hand() { return hand; },
    turn(dy, dp) {
      if (dy) yaw = wrap(yaw + dy);
      if (dp) {
        if (lift > .5) { aim = clamp(aim + lift, C.up, C.down); lift = 0; }      // he takes over from where the picture is right now, so nothing jumps under his hand
        aim = clamp(aim + dp, C.up, C.down); hand = C.hands;
      }
    },
    drift(dy) { yaw = wrap(yaw + dy); },                              // the camera's own small turns: they don't count as his hand
    look(y, p = aim) { yaw = wrap(y); aim = clamp(p, C.up, C.down); lift = 0; },
    ease(y, p, rate, dt) { yaw = wrap(yaw + wrap(y - yaw) * (1 - Math.exp(-dt * rate))); if (p != null) aim = toward(aim, clamp(p, C.up, C.down), rate, dt); },
    reset() { fresh = true; },
    step(dt, { x, y, z, vx = 0, vz = 0, far = C.far, fov = C.fov, fight: fighting = false, crowd = 0, room = 0, tilt = null }) {          // HOUSES room = 0..1, how much the camera stands like in a house, tilt = up and down there (js/data/houses.js)
      const pitch = room > 0 && tilt ? mix(aim, tilt(aim), room) : aim;
      if (own.feel) { if (fresh) rate = 0; else if (dt > 0) rate += (wrap(yaw - was) / dt - rate) * (1 - Math.exp(-dt * 18)); was = yaw; }
      hand = Math.max(0, hand - dt); fight = toward(fight, fighting ? C.fight + C.crowd * crowd : 1, fighting ? C.fightIn : C.fightOut, dt); if (fresh) back = far; back = toward(back, far, 9, dt);
      // looking up: closer and wider. Looking down: farther
      const low = soft(clamp((8 - pitch) / (8 - C.up), 0, 1)), high = soft(clamp((pitch - 20) / (C.down - 20), 0, 1)), want = back * fight * mix(1, C.lowNear, low) * mix(1, C.highFar, high);
      const eye = C.eye + C.eyeFar * Math.min(want, dist + 1), py = y + eye;
      let need = rise(x, py, z, pitch, want);
      if (vx || vz) { const nx = x + vx * C.lead, nz = z + vz * C.lead; need = Math.max(need, rise(nx, py + clamp(height(nx, nz) - height(x, z), -1, 1), nz, pitch, want)); }
      if (hand > 0) need = Math.min(need, lift);
      lift = fresh ? need : toward(lift, need, need > lift ? C.liftUp : C.liftDown, dt);
      const p = Math.min(C.down + 10, pitch + lift), free = Math.max(C.least, own.feel ? feel(x, py, z, p, want, vx, vz) : reach(x, py, z, p, want)); out.blocked = free < want * .97; if (fresh) slide?.reset();
      // a rise that is already on its way deserves a moment before it comes closer, or it would pump at every bump
      const coming = need > lift + 2 ? .45 : 1;
      dist = fresh ? free : free < dist ? Math.max(toward(dist, free, (own.closer ?? C.closer) * coming, dt), dist - (own.fast ?? 1e9) * dt) : toward(dist, free, C.farther, dt); fresh = false;
      const a = yaw * RAD, f = Math.cos(p * RAD), put = d => { out.x = x - Math.sin(a) * f * d; out.z = z + Math.cos(a) * f * d; out.y = py + Math.sin(p * RAD) * d; return Math.max(height(out.x, out.z, out.y), height(out.x + .3, out.z, out.y), height(out.x - .3, out.z, out.y), height(out.x, out.z + .3, out.y), height(out.x, out.z - .3, out.y)) + .32 - out.y; };
      let deep = put(dist); while (deep > .7 && dist > .05) deep = put(dist = Math.max(.05, dist - .2)); if (deep > 0 && own.head && dist < .15) { for (let u = 0; u <= 2.4; u += .2) for (const [a, b] of u ? [[0, 0]] : [[0, 0], [.3, 0], [-.3, 0], [0, .3], [0, -.3]]) { const Y = out.y + u, X = out.x + a, Z = out.z + b; if ([[0, 0], [.2, 0], [-.2, 0], [0, .2], [0, -.2]].every(([c, d]) => height(X + c, Z + d, Y) <= Y - .1)) { out.x = X; out.y = Y; out.z = Z; u = 9; break; } } } else if (deep > 0) out.y += Math.min(deep, 2);          // NEWVALE own.head: squeezed in between rocks it takes the nearest free spot at his head, higher up may be rock again

      if (slide && dist > C.least) { const o = slide.step(dt, out.x, out.y, out.z); if ((o.x || o.z) && height(out.x + o.x, out.z + o.z, out.y) + .25 < out.y) { out.x += o.x; out.z += o.z; } }          // around the trunks of trees
      if (own.inside) for (let d = dist; d > C.least + .3 && own.inside(out.x, out.y, out.z);) put(d -= .25);          // a post or a tree top right in the lens: this picture is taken from in front of it      // whatever happens, never inside a hill or a wall
      out.yaw = yaw; out.pitch = p; out.dist = dist; out.lift = lift; out.fov = fov + C.fovLow * low; if (own.wide) { tight = toward(tight, soft(clamp((own.wide[0] - dist) / (own.wide[0] - C.least), 0, 1)), 5, dt); out.fov = Math.max(out.fov, fov + own.wide[1] * tight); } return out;
    },
  };
  return rig;
}
// [x, z] of a stick or of keys (right, down the screen) turned to where the camera looks
export function turned(x, z, yaw, to) { const a = yaw * RAD, c = Math.cos(a), s = Math.sin(a); to.x = x * c - z * s; to.z = x * s + z * c; return to; }
export { wrap };
