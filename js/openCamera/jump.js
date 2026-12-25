// OPEN CAMERA, the jump. The game itself stays flat: his true height is told to the drawing side (lift.air, js/land/lift.js), and only where he may stand
// is asked anew when he comes down. Rules: no harm from falling, no wall in the air, nothing he can stand on that he couldn't before, never stuck.
import * as THREE from 'three';
import { JUMP as J } from '../data/openCombat.js';
import { moveDir } from '../controls/moveKeys.js';

export const TARGET = { at: [-10, 80], high: 3.1, r: .62, back: 4 };      // the floating target near the start
export function createJump(O) {
  const { G, st, game, P, player, lift, H } = O, { sfx, walkable, burst, heroModel } = game, UP = 2 * J.high / J.up ** 2, DOWN = 2 * J.high / J.down ** 2;
  let air = false, y = 0, vy = 0, vx = 0, vz = 0, floor = 0, start = 0, held = false, early = 9, safe = null, hit = false, slam = false, fall = 0, slide = 0, hang = 0, goal = null, since = 9, scrape = 0;
  const cover = document.createElement('div'); cover.id = 'ocDark'; document.body.append(cover);
  const ok = (x, z) => walkable(x, z) && H.clearAt(x, z) > .05, can = () => O.playing && !st.jump && !st.dodge && !(st.frozen > 0) && !(st.gather > 0) && st.spin <= 0 && lift.air == null && !lift.hero.under;
  function off() {
    O.fight.breakOff(); const s = moveDir(), v = 6.5 * (1 + (st.ms || 0)); air = true; hit = slam = false; hang = slide = scrape = 0; goal = null; if (!safe || Math.hypot(safe.x - P.x, safe.z - P.z) > 10) safe = { x: P.x, z: P.z }; y = floor = start = lift.heroY; vy = UP * J.up; vx = s ? s.x * v : 0; vz = s ? s.z * v : 0; G.moving = false; G.vale.clearSeat?.(); O.body.play('jump', .6, { stay: true }); sfx('jump', { volume: .55 });
  }
  // the nearest place he can stand, a little lower or as high as he is now
  function nearest(x, z, top) { for (let r = .4; r < 9; r += .5) { let best = null, low = 1e9; for (let i = 0; i < 16; i++) { const a = i * .3927 + r, X = x + Math.sin(a) * r, Z = z + Math.cos(a) * r, g = H.groundAt(X, Z); if (ok(X, Z) && H.clearAt(X, Z) > .3 && g < top + .6 && g < low) { low = g; best = [X, Z]; } } if (best) return best; } return null; }
  function down() {
    air = false; lift.air = null; since = 0; P.y = game.groundY(P.x, P.z); if (slam) { O.fight.airHit('airHeavy', player.rotation.y); O.body.play('slam', .5); G.shake = Math.max(G.shake, .12); sfx('land'); }
    else { O.body.play('land', .3); sfx('land', { volume: .4 }); } burst(P.x, .15, P.z, new THREE.Color(1.2, 1.1, .9), slam ? 12 : 6); slam = false; if (early < J.early && can()) off();
  }
  // is there a drop where he is heading? Then he is helped over the lip and nothing holds him
  function over() {
    let ux = vx, uz = vz, l = Math.hypot(ux, uz); if (l < 1.5) { ux = H.groundAt(P.x - .6, P.z) - H.groundAt(P.x + .6, P.z); uz = H.groundAt(P.x, P.z - .6) - H.groundAt(P.x, P.z + .6); l = Math.hypot(ux, uz); if (l < .3) return false; } ux /= l; uz /= l; let low = 1e9; for (let d = 1; d <= 5; d += 1) low = Math.min(low, H.groundAt(P.x + ux * d, P.z + uz * d));
    if (low > y - 3.5) return false; if (Math.hypot(vx, vz) < 5) { vx = ux * 5; vz = uz * 5; } return true;
  }
  const me = {
    get air() { return air; }, get y() { return y; }, get floor() { return floor; }, get dark() { return fall > 0; }, get safe() { return safe; },
    press() { held = true; early = 0; if (!air && can()) off(); }, release() { held = false; if (air && vy > 0 && !slam) vy *= J.short; },
    strike(kind) { if (hit || slam || fall) return; if (kind === 'light') { hit = true; hang = J.hang; O.body.swing('airLight', .46); setTimeoutGame(.12, () => air && O.fight.airHit('airLight', player.rotation.y)); sfx('swing'); } else { slam = true; vy = Math.min(vy, 0) - 4; hang = .10; O.body.play('airHeavy', .6, { stay: true }); sfx('swing', { pitch: .8 }); } },
    reset() { air = false; lift.air = null; fall = 0; cover.style.opacity = 0; safe = null; },
    step(dt) {
      early += dt; since += dt; soon(dt); target(dt);
      if (fall > 0) return dropped(dt); if (!air) { if (!st.jump && !st.dodge && ok(P.x, P.z) && H.clearAt(P.x, P.z) > .5) safe = { x: P.x, z: P.z }; if (held && early < J.late && can()) off(); return; }
      if (st.dead) return down();
      if (hang > 0) { hang -= dt; vy = slam ? 0 : Math.max(vy, .6); if (hang <= 0 && slam) vy = -J.slam; } else vy = slam ? -J.slam : Math.max(-22, vy - (vy > 0 ? UP : DOWN) * dt); y += vy * dt;
      // steering in the air
      const s = moveDir(), v = 6.5 * (1 + (st.ms || 0)), k = 1 - Math.exp(-dt * 7 * J.steer); if (!slam && !goal) { vx += ((s ? s.x * v : 0) - vx) * k; vz += ((s ? s.z * v : 0) - vz) * k; if (s) { const a = Math.atan2(s.x, s.z), d = Math.atan2(Math.sin(a - player.rotation.y), Math.cos(a - player.rotation.y)); player.rotation.y += d * Math.min(1, dt * 9); } } else if (slam) { vx *= 1 - Math.min(1, dt * 8); vz *= 1 - Math.min(1, dt * 8); }
      const free = (x, z) => O.solid(x, z) <= y + .3; for (const [X, Z] of [[P.x + vx * dt, P.z + vz * dt], [P.x + vx * dt, P.z], [P.x, P.z + vz * dt]]) if (free(X, Z) || goal) { P.x = X; P.z = Z; break; }
      const top = goal ? Math.max(H.groundAt(P.x, P.z), Math.min(y, O.solid(P.x, P.z))) : O.solid(P.x, P.z), g = H.heightAt(P.x, P.z); floor = Math.max(g, start - J.deep);
      if (vy <= 0 && y <= top + .02) {
        if (ok(P.x, P.z) && top - g < .35) { y = g; lift.air = y; return down(); }
        // a rock, a roof, a steep wall: he slides off to the nearest place where he can stand
        scrape += dt; if (!goal && scrape < .6 && over()) { y = Math.max(y, g + .05); vy = Math.min(vy, -3); }          // the lip at the edge of the land, or the top of a cliff: over it he goes
        else { if (!goal) { const n = nearest(P.x, P.z, y); if (!n) return drop(); goal = n; slide = 0; if (slam) slam = false; O.body.play('fall', 0, { stay: true }); } y = Math.max(y, top); vy = -2; }
      }
      if (goal) { slide += dt; const dx = goal[0] - P.x, dz = goal[1] - P.z, d = Math.hypot(dx, dz) || 1, q = Math.min(d, J.slide * dt); P.x += dx / d * q; P.z += dz / d * q; vx = vz = 0; if (d < .3 && y <= H.groundAt(P.x, P.z) + .5 || slide > 2) { P.x = goal[0]; P.z = goal[1]; y = H.groundAt(P.x, P.z); lift.air = y; return down(); } }
      else if (y < start - J.deep && !ok(P.x, P.z) && g < start - J.deep) return drop();
      if (vy < 0 && !slam && !hit && O.body.moving === 'jump') O.body.play('fall', 0, { stay: true }); lift.air = y; P.y = game.groundY(P.x, P.z);
    },
  };
  // over a deadly edge: the picture goes dark for a moment, and he stands at the last safe spot. Nothing is lost
  function drop() { fall = .001; slam = false; goal = null; st.invuln = Math.max(st.invuln || 0, 1.6); }
  function dropped(dt) {
    fall += dt; if (fall < J.dark) { vy = Math.max(-22, vy - DOWN * dt); y += vy * dt; P.x += vx * dt * .5; P.z += vz * dt * .5; lift.air = y; cover.style.opacity = Math.min(1, fall / J.dark * 1.15); return; } cover.style.opacity = 1;
    if (air) { const s = safe || { x: O.land.start[0], z: O.land.start[1] }; air = false; lift.air = null; P.x = s.x; P.z = s.z; P.y = game.groundY(P.x, P.z); O.body.play('land', .3); O.rig.reset(); }
    if (fall > J.dark + J.black) { const k = 1 - (fall - J.dark - J.black) / .3; cover.style.opacity = Math.max(0, k); if (k <= 0) fall = 0; }
  }
  const queue = []; function setTimeoutGame(t, f) { queue.push({ t, f }); } function soon(dt) { for (let i = queue.length - 1; i >= 0; i--) if ((queue[i].t -= dt) <= 0) { const { f } = queue.splice(i, 1)[0]; f(); } }

  // ---------- one floating target to try the hit in the air: a straw disc on a rope of nothing ----------
  const disc = new THREE.Group(), straw = (r, c, z) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, .12, 28).rotateX(Math.PI / 2), new THREE.MeshLambertMaterial({ color: c })); m.position.z = z; m.castShadow = true; m.userData.painted = true; return m; };
  disc.add(straw(TARGET.r, '#d8a650', 0), straw(TARGET.r * .68, '#f6ead0', .02), straw(TARGET.r * .36, '#d8503c', .04), straw(TARGET.r * .68, '#f6ead0', -.02), straw(TARGET.r * .36, '#d8503c', -.04)); disc.position.set(TARGET.at[0], TARGET.high, TARGET.at[1]); O.scene.add(disc); let gone = 0, spun = 0, clock = 0;
  function target(dt) { clock += dt; if (gone > 0) { gone -= dt; disc.scale.setScalar(Math.max(.01, 1 - (TARGET.back - gone) * 6)); if (gone <= 0) disc.scale.setScalar(.01); } else if (disc.scale.x < 1) disc.scale.setScalar(Math.min(1, disc.scale.x + dt * 3)); spun *= 1 - dt * 2; disc.rotation.y = clock * .5 + spun; disc.visible = disc.position.distanceToSquared(O.eye.position) > 9; disc.position.y = TARGET.high + .12 * Math.sin(clock * 1.6); }
  me.target = { disc, struck(p, reach) { const d = Math.hypot(disc.position.x - p.x, disc.position.z - p.z), over = y - H.groundAt(P.x, P.z) + 1.2; if (gone > 0 || disc.scale.x < .9 || d > reach + .6 || Math.abs(over + .6 - disc.position.y) > 1.6) return false; gone = TARGET.back; spun = 20; burst(disc.position.x, disc.position.y, disc.position.z, new THREE.Color(2.4, 1.8, .8), 26); sfx('crit'); game.num('Hit!', disc.position, 'big'); return true; } };
  return me;
}
