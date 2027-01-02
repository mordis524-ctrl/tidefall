// OPEN CAMERA, coming down where nobody can stand (switch `cleanFalls`, docs/OPEN_CAMERA.md "Clean landings"). jump.js asks here instead of pulling him to the next free spot.
//   step    a free spot on the same level is right beside him: he lands and is there with his next step
//   climb   he jumped against something a little too high: he steps up onto it
//   stand   a rock, a log, a crate, flat enough on top: he stands and runs on it like on a roof, and simply walks or jumps off
//   slide   everything else, steep rock above all: down along it, faster and faster, sitting; in the air he falls, on flat ground he runs. Never faster than he would fall
// B = what jump.js lends: y vx vy vz roof start hit (to read and to change) and its own questions. Numbers: js/data/cleanFalls.js
import { CLEAN as C } from '../data/cleanFalls.js';
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export function createClean(B) {
  const { O, P, H, W, lift, player } = B, me = { kind: null, slope: 0, running: 0, forced: 0, log: null }; let q = null, hx = 1e9, hz = 0, hung = 0, hy = 1e9, tried = 0;
  const floor = (x, z) => H.heightAt(x, z), can = (x, z) => B.ok(x, z) && (B.planks(x, z) !== null || H.clearAt(x, z) > .1), deep = (x, y, z) => !lift.hero.under && (!!W.rocks && W.rocks.blocked(x, y, z) || !!W.wood?.(x, z, y));
  // the top of whatever he would stand on here, asked from around height y
  function surface(x, z, y) {
    const p = B.planks(x, z); if (p !== null && y > p - 1.2) return p; let s = B.bed(x, z, O.solid(x, z, lift.hero.under)); const T = B.tops(), t = T?.at(x, z) ?? null; if (t !== null) s = y > t - 1 ? t : Math.min(s, t); if (s === null || s > y + 40) s = floor(x, z);
    if (W.rocks && !lift.hero.under) for (let h = y + C.stand.up; h > y - 1; h -= .15) if (W.rocks.inside(x, h, z, .06)) { const r = W.rocks.top(x, h, z, .06); if (r !== null && r > s) s = r; break; } return s;
  }
  const crossed = (x, z, X, Z) => B.housed(x, z, X, Z) || !B.fenced(P.x, P.z) && B.fenced(X, Z);
  // a free spot on this level. way = [x, z] he is going or null; only = nothing but ahead
  function level(x, z, y, way, far, only) {
    const S = C.step; let best = null, cost = 1e9;
    for (let r = .12; r <= far; r += r < 1 ? .14 : .25) { if (r > cost) break; for (let i = 0; i < 20; i++) { const a = i * .31416 + r, u = Math.sin(a), w = Math.cos(a), ahead = way ? u * way[0] + w * way[1] : 1; if (only && ahead < .35) continue; const X = x + u * r, Z = z + w * r; if (!can(X, Z)) continue;
      const h = floor(X, Z), dh = h - y; if (dh > S.up + S.upMore * r || dh < -S.down - S.downMore * r) continue; const c = r + (1 - ahead) * .5 * S.behind + Math.abs(dh) * S.rise; if (c >= cost || crossed(x, z, X, Z)) continue;
      let shut = false; for (let d = .3; d < r && !shut; d += .3) { const m = d / r, mx = x + (X - x) * m, mz = z + (Z - z) * m, my = y + dh * m; shut = surface(mx, mz, my) > my + .75 || deep(mx, my + .25, mz); } if (shut) continue; best = [X, Z, h]; cost = c; } }
    return best;
  }
  // flat enough to stand on, and not a house, a deck or somebody's fence
  function flat(x, z, y) {
    const S = C.stand, over = y - floor(x, z); if (lift.hero.under || O.keep || over < S.low || over > S.high || W.railed?.(x, z) || B.fenced(x, z) || B.planks(x, z) !== null) return false; if (B.bay && y < B.bay.sea + .1 || y < (W.land?.water ?? -1e9) + .3) return false;          // nobody stands on the sea
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (Math.abs(surface(x + a * S.probe, z + b * S.probe, y) - y) > S.level) return false; return !deep(x, y + .1, z);
  }
  function begin(kind, more) { q = { t: 0, ...more }; me.kind = kind; me.log?.push(kind); B.vy = 0; B.scrape = 0; }
  function clear() { q = null; me.kind = null; me.slope = me.running = 0; B.roof = false; }
  function end(x, z, soft) { P.x = x; P.z = z; clear(); B.finish(soft); }
  const step = (to, seconds) => begin('step', { x: P.x, z: P.z, y: B.y, to, long: Math.max(seconds, C.step.least) }), pose = (n, seconds, more) => O.body.play(O.body.clips[n] ? n : n === 'climb' ? 'jump' : 'fall', seconds, more);          // a body without the two new moves takes his old ones
  const dead = () => { if (!O.st.dead) return false; clear(); B.finish(true); return true; };          // the fall was too deep: he lies where he hit the ground
  function stand(y) { clear(); B.y = B.start = y; begin('stand', {}); B.roof = true; B.hit = false; }

  Object.defineProperties(me, Object.getOwnPropertyDescriptors({          // not Object.assign: that would ask `on` only once
    get on() { return !!q; }, get q() { return q; }, get runs() { return me.kind === 'stand' ? me.running > .15 : me.kind === 'slide' && me.running > .5; }, get legs() { return me.kind === 'stand' || me.kind === 'slide' && me.running > .5; }, clear,
    // he has come down on something at height y and can't simply stand. false = jump.js goes on as it always did
    touch(y, s) {
      if (O.keep && (O.keep.fallsBack(B.start - y) || !O.keep.allowed())) return false;          // NEWKEEP: down the shaft or past a shut gate the building decides
      const v = Math.hypot(B.vx, B.vz), way = s ? [s.x, s.z] : v > 1.5 ? [B.vx / v, B.vz / v] : null, walk = to => step(to, Math.hypot(to[0] - P.x, to[1] - P.z) / Math.max(C.step.speed, v));
      if (B.y < y - 1.2) { const g = floor(P.x, P.z); if (g > B.y - .5 && g < y - 1.2) y = g; }          // his feet are at the foot of it, not on its top
      if (y > B.y) B.y = Math.min(y, B.y + .5); y = B.y;
      const on = way && level(P.x, P.z, y, way, 1.2, true); if (on) { if (dead(B.impact())) return true; walk(on); return true; }
      if (flat(P.x, P.z, y)) { if (dead(B.impact())) return true; stand(y); return true; }
      if (Math.hypot(P.x - hx, P.z - hz) > .08) hung = 0; hx = P.x; hz = P.z; if (Math.abs(B.y - hy) > .25) { hy = B.y; tried = 0; } if (s && v > 1.5 && hung < 3 && tried < 10 && B.over()) { hung++; tried++; me.log?.push('over'); return true; }          // he wants over the edge: nothing holds him
      const to = level(P.x, P.z, y, way, C.step.far, false); if (to) { if (dead(B.impact())) return true; walk(to); return true; }
      const goal = B.nearest(P.x, P.z, y); if (!goal) return false; const d = Math.hypot(goal[0] - P.x, goal[1] - P.z) || 1, go = clamp(v, C.slide.least, 5); if (dead(B.impact(true))) return true; begin('slide', { goal, v: go, dx: way ? way[0] * .4 + (goal[0] - P.x) / d * .6 : (goal[0] - P.x) / d, dz: way ? way[1] * .4 + (goal[1] - P.z) / d * .6 : (goal[1] - P.z) / d, dust: 0, contact: .1, fell: 0, slope: 0 }); return true;
    },
    // in the air, pushing against something whose edge is within reach
    grab(s) {
      const K = C.climb; if (!s || !B.leapt && B.start - B.y < .8 || O.keep || lift.hero.under || B.vy < K.fastest || B.vy > K.still || W.railed?.(P.x, P.z)) return false; const top = B.y + (B.vy > 0 ? B.vy * B.vy / (2 * B.pull) : 0);          // where this jump would still take him
      for (let d = .25; d <= K.reach; d += .13) { const x = P.x + s.x * d, z = P.z + s.z * d, h = surface(x, z, B.y + K.high - C.stand.up); if (h < B.y + K.from) continue; if (h > B.y + K.high) return false; if (h < top - .05) return false;          // the jump alone is enough
        for (const e of [K.onto, K.onto * .5]) { const X = x + s.x * e, Z = z + s.z * e, y = surface(X, Z, h); if (Math.abs(y - h) > .4 || crossed(P.x, P.z, X, Z) || W.railed?.(X, Z) || deep(X, y + .1, Z)) continue; if (can(X, Z) && Math.abs(floor(X, Z) - y) < .3 || flat(X, Z, y) || level(X, Z, y, [s.x, s.z], .9, true)) { begin('climb', { x: P.x, z: P.z, y: B.y, to: [X, Z, y] }); B.vx = s.x * 5; B.vz = s.z * 5; player.rotation.y = Math.atan2(s.x, s.z); pose('climb', K.seconds); B.sound('climb'); return true; } }
        return false; }
      return false;
    },
    step(dt, s) {
      q.t += dt; const S = C.slide;
      if (me.kind === 'step') { const k = Math.min(1, q.t / q.long); P.x = q.x + (q.to[0] - q.x) * k; P.z = q.z + (q.to[1] - q.z) * k; const h = surface(P.x, P.z, B.y); B.vy -= B.pull * dt; B.y = h > B.y ? Math.min(h, B.y + 5 * dt) : Math.max(h, B.y + B.vy * dt); if (B.y <= h + .01) B.vy = 0; if (k < 1) return; const g = floor(q.to[0], q.to[1]); if (B.y < g + .22) return end(q.to[0], q.to[1], true); clear(); B.start = B.y; O.body.play('fall', 0, { stay: true }); return; }
      if (me.kind === 'climb') { const k = Math.min(1, q.t / C.climb.seconds), up = Math.min(1, k * 1.45); P.x = q.x + (q.to[0] - q.x) * k * k ** .25; P.z = q.z + (q.to[1] - q.z) * k * k ** .25; B.y = q.y + (q.to[2] - q.y) * up * (2 - up); if (k >= 1) { const y = B.start = q.to[2]; clear(); if (B.ok(P.x, P.z) && Math.abs(floor(P.x, P.z) - y) < .35) B.finish(true); else { B.y = y; B.touch(y, s); } } return; }
      if (me.kind === 'stand') {
        const K = C.stand, v = K.run * B.quick(), k = 1 - Math.exp(-dt * 11); B.vx += ((s ? s.x * v : 0) - B.vx) * k; B.vz += ((s ? s.z * v : 0) - B.vz) * k; me.running = Math.hypot(B.vx, B.vz); if (s) turn(s.x, s.z, 12, dt); if (B.hit && (q.rest = (q.rest || 0) + dt) > K.again) { B.hit = false; q.rest = 0; }
        if (me.running > .05) for (const [X, Z] of [[P.x + B.vx * dt, P.z + B.vz * dt], [P.x + B.vx * dt, P.z], [P.x, P.z + B.vz * dt]]) { const h = surface(X, Z, B.y); if (B.fenced(X, Z) || h > B.y + K.up || deep(X, Math.max(B.y, h) + .1, Z)) continue; P.x = X; P.z = Z; break; }
        const h = surface(P.x, P.z, B.y), g = floor(P.x, P.z); if (B.ok(P.x, P.z) && Math.abs(g - h) < .3 && Math.abs(g - B.y) < .45) return end(P.x, P.z, true); if (h < B.y - K.down) { clear(); B.start = B.y; B.vy = 0; O.body.play('fall', 0, { stay: true }); return; }
        B.y += (h - B.y) * (1 - Math.exp(-dt * K.grip)); B.start = B.y; if (me.running < .2 && !flat(P.x, P.z, h) && (q.slip = (q.slip || 0) + dt) > .25) { clear(); B.touch(h, s); } return;
      }
      // sliding
      let gx = q.goal[0] - P.x, gz = q.goal[1] - P.z, d = Math.hypot(gx, gz); if (d < .35 && B.more()) { q.goal = B.next(); gx = q.goal[0] - P.x; gz = q.goal[1] - P.z; d = Math.hypot(gx, gz); } const last = !B.more();
      q.v = Math.min(S.most, q.v + S.gain * dt * (q.slope > S.steep ? 1 : .4)); const v = last ? Math.min(q.v, Math.max(1.6, d * 9)) : q.v, k = 1 - Math.exp(-dt * (d < 1.2 ? 30 : S.turn)); if (d > 1e-3) { q.dx += (gx / d - q.dx) * k; q.dz += (gz / d - q.dz) * k; } const l = Math.hypot(q.dx, q.dz) || 1, m = Math.min(v * dt, d), was = B.y;
      P.x += q.dx / l * m; P.z += q.dz / l * m; B.vx = q.dx / l * v; B.vz = q.dz / l * v; B.vy = Math.max(B.most, B.vy - B.pull * dt); let y = B.y + B.vy * dt; const g = floor(P.x, P.z), base = Math.max(g, Math.min(B.y, B.rock(P.x, P.z, B.y))); let on = false; if (y <= base) { y = base > B.y ? Math.min(base, B.y + 9 * dt) : base; on = true; }
      if (deep(P.x, y, P.z)) { y = Math.max(y, Math.min(B.y + 7 * dt, q.goal[2] ?? 1e9)); on = true; }
      B.y = y; if (on) { B.vy = Math.max(B.vy, -5); B.start = Math.min(B.start, y + S.free); q.contact = .1; } else q.contact -= dt; const fall = (was - y) / Math.max(m, .02); q.slope += ((q.contact > 0 ? clamp(fall, -1, 3) : 0) - q.slope) * (1 - Math.exp(-dt * 14));
      const flatly = q.contact > 0 && Math.abs(q.slope) < S.steep; me.running = flatly && d > .3 ? v : 0; me.slope += ((q.contact > 0 && !flatly ? Math.min(S.tip, Math.atan(q.slope) * 57.3) : 0) - me.slope) * (1 - Math.exp(-dt * 12)); if (v > 1) turn(q.dx, q.dz, S.turn, dt);
      const how = q.contact <= 0 ? 'fall' : flatly ? null : 'slide'; if (how !== q.how) { if (how) pose(how, 0, { stay: true }); else O.body.stay(O.body.moving, false); q.how = how; } if (how === 'slide' && (q.dust -= dt) < 0) { q.dust = S.dust; B.dust(); }
      if (d < S.near && last && (B.y <= H.groundAt(q.goal[0], q.goal[1]) + .08 || Math.abs(B.y - floor(q.goal[0], q.goal[1])) < .08 || on && q.contact > 0 && B.y - floor(q.goal[0], q.goal[1]) < .5)) return end(q.goal[0], q.goal[1], false);
      if (Math.abs(d - (q.d0 ?? 99)) + Math.abs(B.y - (q.y0 ?? 99)) > .25) { q.d0 = d; q.y0 = B.y; q.still = 0; } else q.still += dt;
      if (q.still > S.stuck || q.t > S.most_s) { me.forced++; const e = B.last(q.goal); end(e[0], e[1], false); }          // never stuck
    },
  }));
  function turn(x, z, speed, dt) { player.rotation.y += wrap(Math.atan2(x, z) - player.rotation.y) * Math.min(1, dt * speed); }
  me.surface = surface; me.flat = flat; return me;
}
