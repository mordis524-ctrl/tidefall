// OPEN CAMERA, the jump. The game itself stays flat: his true height is told to the drawing side (lift.air, js/land/lift.js), and only where he may stand
// is asked anew when he comes down. Rules: no wall in the air, nothing he can stand on that he couldn't before, never stuck.
// FALLING (the owner, Dec 25, evening): he walks or jumps off any edge and simply falls. Nobody is put back up at the top. A long fall hurts, too far and he
// dies, and where there is no ground at all he always dies. Numbers: FALL in js/data/openCombat.js. The pure part, `hurtBy`, is checked by node tools/open/falls.mjs.
import * as THREE from 'three';
import { FALL as F, JUMP as J } from '../data/openCombat.js';
import { moveDir } from '../controls/moveKeys.js';
import { ROOFSTEP } from '../land/roofs.js';
import { NEW } from '../data/newLooks.js'; import { createClean } from './clean.js';          // CLEANFALLS

const LIFT = 1.5;          // whoever comes down inside something tall is not put on top of it: it shot him up into the air (the owner, Dec 29, at the red rope in Hoist)
export const TARGET = { at: [-10, 80], high: 3.1, r: .62, back: 4 };      // the floating target near the start
// meters down -> the share of his health it costs, 1 = dead
export const hurtBy = down => down <= F.free ? 0 : down >= F.dead ? 1 : F.hurt * ((down - F.free) / (F.dead - F.free)) ** F.bend;
export function createJump(O) {
  const { G, st, game, P, player, lift, H: W } = O, below = () => lift.hero.under && !lift.hero.bridge?.dock /* nobody is ever under a dock: beside one he stands on land (js/land/heights.js) */, bed = (x, z, r) => { if (!NEW.cleanFalls || O.keep || !(r <= .46) || below()) return r; const g = W.groundAt(x, z); return g < r ? Math.max(g, (W.land?.water ?? -9) - .05) : r; } /* CLEANFALLS: the camera is kept over the sea at .45 (js/land/newvale/solid.js). He isn't: he comes down on the sand under it, and nobody stands on water */, rock0 = W.forHero || NEW.cleanFalls && O.solid.body ? (x, z) => bed(x, z, O.solid.body ? O.solid.body(x, z, below(), y) /* NEWVALE: rock as it is drawn */ : O.solid(x, z, below())) : NEW.cleanFalls ? (x, z) => bed(x, z, O.solid(x, z)) : O.solid, tops = () => below() || O.keep ? null : W.roofs || null, planks = (x, z) => { if (!W.fence || below()) return null; const b = W.bridgeAt(x, z); return b && b.strip(x, z, .3) ? b.height(x, z) : null; } /* HOIST: a jetty or the street. Whoever jumped on one came down in the water under it */, rock = (x, z) => { const p = planks(x, z); if (p !== null) return y >= p - 1.2 ? p : y + 9; const t = tops()?.at(x, z) ?? null; if (t === null) return rock0(x, z); return y >= t - ROOFSTEP || tops().wall(x, z) ? t : Math.min(rock0(x, z), t); } /* ROOFS: js/land/roofs.js */, H = W.forHero ? W.forHero(lift) : W /* NEWVALE: in a cave its floor counts, not the hill above */, { sfx, walkable, burst, heroModel } = game, UP = 2 * J.high / J.up ** 2, DOWN = 2 * J.high / J.down ** 2;
  const bay = O.keep || W.bay /* HOIST: deep water beside the streets */; let baths = 0, air = false, y = 0, vy = 0, vx = 0, vz = 0, floor = 0, start = 0, held = false, early = 9, safe = null, hit = false, fall = 0, slide = 0, hang = 0, goal = null, since = 9, scrape = 0, edge = 0, lying = null, bath = null;
  const cover = document.createElement('div'); cover.id = 'ocDark'; document.body.append(cover);
  const fenced = (x, z) => !!W.fence?.(x, z) /* the end of a village: nobody gets there, on foot or in the air (js/land/hoist/edge.js) */; let roof = false, roofRun = 0, stray = 0;
  // THE EDGE OF THE WATER and what is shut at the height of a body (js/land/hoist/edge.js): in the air it stops him just like on foot, so he comes down where he can stand and never hangs over the water
  const walled = (x, z) => !below() && (!!W.brink?.(x, z) && (!W.brink(P.x, P.z) || W.clearAt(x, z) < W.clearAt(P.x, P.z) - 1e-6) || !!W.bar && (f => W.bar(x, z, y, f) && !W.bar(P.x, P.z, y, f))(Math.min(y, W.groundAt(P.x, P.z))));
  // along the edge of the water he slides like on foot, not in little steps to the side
  const along = (x, z) => { if (!W.brink || goal || below() || !W.brink(x, z) && !(lift.hero.bridge?.dock && planks(P.x, P.z) !== null)) return [x, z]; const q = { x, z }; W.push(q, .55, lift.hero); return W.brink(q.x, q.z) || Math.hypot(q.x - P.x, q.z - P.z) > Math.hypot(x - P.x, z - P.z) + .1 ? [x, z] : [q.x, q.z]; };
  const ok = (x, z) => !fenced(x, z) && walkable(x, z) && (planks(x, z) !== null || H.clearAt(x, z) > (W.brink ? -.01 : .05)), can = () => O.playing && !st.jump && !st.dodge && !(st.frozen > 0) && !(st.gather > 0) && st.spin <= 0 && lift.air == null && (!below() || !!W.tunnels);
  let leapt = false; function begin() { leapt = false; roof = false; O.fight.breakOff(); air = true; hit = false; hang = slide = scrape = edge = 0; goal = null; if (!safe || Math.hypot(safe.x - P.x, safe.z - P.z) > (W.bay ? 1e9 : 10)) safe = { x: P.x, z: P.z, y: lift.heroY }; y = floor = start = lift.heroY; G.moving = false; O.vale.clearSeat?.(); if (O.keep?.deep) O.keep.leave(); }
  function off() { begin(); leapt = true; const s = moveDir(), v = 6.5 * (1 + (st.ms || 0)); vy = UP * J.up; vx = s ? s.x * v : 0; vz = s ? s.z * v : 0; O.body.play('jump', .6, { stay: true }); sfx('jumpNew|jump', { volume: .55 }); }
  // HOMES: is a building or a tall rock in between? Then he may not slide there, he would go right through it
  function through(x, z, X, Z, top) { const n = Math.ceil(Math.hypot(X - x, Z - z) / .4); for (let i = 1; i < n; i++) if (rock(x + (X - x) * i / n, z + (Z - z) * i / n) > top + 1.5) return true; return false; }
  // the nearest place he can stand: lower than here and the way he is going, if there is one; never one that lifts him back up
  const housed = (x, z, X, Z) => { const R = tops(); if (!R) return false; if (W.railed?.(X, Z) && !W.railed(x, z)) return true; if (W.fence && !fenced(x, z)) for (let i = 1, n = Math.ceil(Math.hypot(X - x, Z - z) / .3); i < n; i++) if (fenced(x + (X - x) * i / n, z + (Z - z) * i / n)) return true; let from = R.wall(x, z); for (let i = 1, n = Math.ceil(Math.hypot(X - x, Z - z) / .15); i <= n; i++) { const w = R.wall(x + (X - x) * i / n, z + (Z - z) * i / n); if (w && !from) return true; if (!w) from = false; } return false; };          // ROOFS: is the wall of a house in between? Behind Patty's one slid through it into her kitchen
  let strict = true; const open = (x, z, X, Z, r) => { if (housed(x, z, X, Z)) return false; if (!strict || !W.rocks || below()) return true; for (let d = .3; d < r; d += .3) if (W.rocks.blocked(x + (X - x) * d / r, Math.max(y, H.groundAt(x + (X - x) * d / r, z + (Z - z) * d / r)), z + (Z - z) * d / r)) return false; return !W.rocks.blocked(X, Math.max(y, H.groundAt(X, Z)), Z); };          // NEWVALE: not straight through a wall, if there is another way
  function nearest(x, z, top) { const inn = W.railed?.(x, z); if (inn) for (let r = .05; r < 6; r += .1) for (let i = 0; i < 16; i++) { const X = x + Math.sin(i * .3927) * r, Z = z + Math.cos(i * .3927) * r; if (W.railed(X, Z) === inn && ok(X, Z)) { way = null; edgeY = y; return [X, Z]; } } /* OWNBOAT: back on deck. A house: back into the same room, never through its wall */ strict = true; way = null; edgeY = y; const a = near2(x, z, top); if (a || !W.rocks || below()) return a; if (way = around(x, z)) return way.shift(); strict = false; return near2(x, z, top); }
  // NEWVALE: he has come down in a niche between two pieces of rock: the shortest way out of it on foot, in steps of half a meter, or null
  let way = null, edgeY = 0; function around(x, z) {
    const S = .45, from = new Map([[0, -1]]), Q = [[0, 0]], id = (i, j) => (i + 40) * 128 + j + 40; from.clear(); from.set(id(0, 0), null);
    for (let n = 0; n < Q.length && n < 900; n++) { const [i, j] = Q[n], X = x + i * S, Z = z + j * S, h = Math.max(y, H.groundAt(X, Z)); if (n && ok(X, Z) && H.clearAt(X, Z) > .12) { const out = []; for (let q = [i, j]; q; q = from.get(id(...q))) out.unshift([x + q[0] * S, z + q[1] * S]); out.shift(); return out; }
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const u = i + a, v = j + b, k = id(u, v); if (Math.abs(u) > 36 || Math.abs(v) > 36 || from.has(k)) continue; const X2 = x + u * S, Z2 = z + v * S, g = H.groundAt(X2, Z2); if (g > h + .7 || fenced(X2, Z2) || tops() && (tops().wall(X2, Z2) || housed(X, Z, X2, Z2)) || W.rocks.blocked(X2, Math.max(Math.min(y, h), g), Z2)) continue; from.set(k, [i, j]); Q.push([u, v]); } }
    return null;
  }
  function near2(x, z, top) {
    const l = Math.hypot(vx, vz) || 1, look = (far, ahead) => { for (let r = .4; r < far; r += r < 9 ? .5 : 1.5) { let best = null, low = 1e9; const n = r < 9 ? 16 : 40; for (let i = 0; i < n; i++) { const a = i / n * 6.2832 + r, u = Math.sin(a), w = Math.cos(a), X = x + u * r, Z = z + w * r, g = H.groundAt(X, Z); if (ahead && (u * vx + w * vz) / l < .2) continue; if (ok(X, Z) && (planks(X, Z) !== null || H.clearAt(X, Z) > .3) && open(x, z, X, Z, r) && g < top + (ahead ? -.6 : .6) && g < low && (!ahead || O.keep || !through(x, z, X, Z, top))) { low = g; best = [X, Z]; } } if (best) return best; } return null; };
    return Math.hypot(vx, vz) > 1 && look(7, true) || look(9, false);
  }
  function down() {
    if (O.keep?.deep && !st.dead && (O.keep.fallsBack(start - y) || !O.keep.allowed())) return pulled();   // NEWKEEP
    const far = start - y, cost = hurtBy(far); air = false; lift.air = null; since = 0; P.y = game.groundY(P.x, P.z); O.body.play('land', far > F.free ? .5 : .3); sfx(far > F.free ? 'landBig|land' : 'landSoft|land', { volume: far > F.free ? .9 : .4 }); burst(P.x, .15, P.z, new THREE.Color(1.2, 1.1, .9), far > F.free ? 16 : 6);
    if (far > F.free) G.shake = Math.max(G.shake, .10 + .25 * cost); if (cost && !st.dead) harm(cost); if (early < J.early && can()) off();
  }
  // armor, shields and a dodge don't help against the ground. What saves a hero from death (js/items/markCombat.js) still may
  function harm(share) {
    if (G.godMode) return; if (share >= 1) { st.dodge = null; st.invuln = 0; game.hurtPlayer(st.maxHp * 99, null, true); return; }
    const d = Math.max(1, Math.round(st.maxHp * share)); if (d >= st.hp) { st.dodge = null; st.invuln = 0; game.hurtPlayer(st.maxHp * 99, null, true); return; } st.hp -= d; game.num('-' + d, P, 'hurt'); sfx('hurt'); if (O.hands.pad) G.pad?.rumble({ strong: .7, weak: .4, ms: 160 });
  }
  // how much lower it is, the way (ux, uz)
  function drop(ux, uz, from) { let low = 1e9; for (let d = .5; d <= F.ahead; d += .5) { let g = H.groundAt(P.x + ux * d, P.z + uz * d); if (clean) g = Math.max(g, W.land?.water ?? -1e9) /* the bottom of the sea is no cliff */; if (rock(P.x + ux * d, P.z + uz * d) > from + .5) break; low = Math.min(low, g); } return from - low; }
  // is there an edge where he is heading? Then he is helped over the lip and nothing holds him
  function over() {
    if (W.railed?.(P.x, P.z)) return false;          // OWNBOAT: rails all around, he is put back on deck
    let ux = vx, uz = vz, l = Math.hypot(ux, uz); if (l < 1.5) { ux = H.groundAt(P.x - .6, P.z) - H.groundAt(P.x + .6, P.z); uz = H.groundAt(P.x, P.z - .6) - H.groundAt(P.x, P.z + .6); l = Math.hypot(ux, uz); if (l < .3) return false; } ux /= l; uz /= l;
    if (drop(ux, uz, y) < F.edge) return false; if (Math.hypot(vx, vz) < 5) { vx = ux * 5; vz = uz * 5; } return true;
  }
  // on foot: he runs against an edge for a moment, and goes over it. Not in the middle of a swing, and not under or on the arch
  function walkOff(dt) {
    const s = moveDir(), run = O.run; if (O.keep/* the kerbs of a dungeon hold him on foot */ || W.railed?.(P.x, P.z)/* OWNBOAT */ || !s || !can() || run.pace < .3 && edge <= 0 || O.fight.pace() < 1 || lift.hero.bridge && !W.fence || fenced(P.x + s.x * 1.1, P.z + s.z * 1.1)) { edge = 0; return; }
    if (W.brink) for (const d of [.25, .5, .9]) if (W.brink(P.x + s.x * d, P.z + s.z * d)) { edge = 0; return; } let blocked = false; for (const d of [.25, .5]) if (!walkable(P.x + s.x * d, P.z + s.z * d, P.x, P.z)) { blocked = true; break; } if (!blocked || drop(s.x, s.z, lift.heroY) < F.edge) { edge = 0; return; }
    if ((edge += dt) < F.lean) return; begin(); vy = 0; const v = Math.max(5, 6.5 * run.pace); vx = s.x * v; vz = s.z * v; O.body.play('fall', 0, { stay: true });
  }
  const me = {
    get air() { return air; }, get roof() { return roof; }, get roofRun() { return clean?.on ? clean.runs : roof && roofRun > .15; }, get y() { return y; }, get floor() { return floor; }, get dark() { return fall > 0; }, get safe() { return safe; }, get baths() { return baths; }, get sliding() { return !!goal; }, get goal() { return goal; }, get fell() { return start - y; }, get clean() { return clean; }, get legs() { return !!clean?.legs; }, get tip() { return clean?.on ? clean.slope : 0; },
    press() { held = true; early = 0; if (roof) leap(); else if (!air && can()) off(); }, release() { held = false; if (air && vy > 0) vy *= J.short; },
    strike() { if (hit || fall) return; hit = true; hang = J.hang; O.body.swing('airLight', .46); setTimeoutGame(.12, () => air && O.fight.airHit('airLight', player.rotation.y)); sfx('swingNew|swing'); },
    reset() { clean?.clear(); pull = 0; air = roof = false; stray = 0; lift.air = bath = null; fall = edge = 0; lying = null; cover.style.opacity = 0; safe = null; },
    step(dt) {
      { const b = lift.hero.bridge; if (b?.dock && lift.hero.under && b.strip(P.x, P.z, .3)) lift.hero.under = false; }          // from the land beside a dock onto its planks
      early += dt; since += dt; soon(dt); target(dt);
      if (lying !== null) { if (st.dead) { lift.air = lying; return; } lying = null; lift.air = null; }
      if (pull > 0) { pulling(dt); if (air) return; } if (fall > 0) return sink(dt); if (!air && W.bay && safe && lift.heroY < -.6 && can()) { begin(); dive(); return; } if (!air && W.fence) { stray = fenced(P.x, P.z) && !W.railed?.(P.x, P.z) && !G.film && !lift.hero.bridge ? stray + dt : 0; if (stray > .5 && safe) { stray = 0; P.x = safe.x; P.z = safe.z; lift.hero.bridge = null; lift.hero.h = safe.y; O.rig.reset(); } } if (!air) { if (!st.jump && !st.dodge && ok(P.x, P.z) && H.clearAt(P.x, P.z) > .5 && !(W.bay && lift.heroY < .3)) safe = { x: P.x, z: P.z, y: lift.heroY }; if (held && early < J.late && can()) off(); else walkOff(dt); return; }
      if (bath) return swim(dt); if (st.dead) { clean?.clear(); return down(); } if (clean?.on) { if (bay && clean.kind !== 'stand' && y <= bay.sea && bay.wet(P.x, P.z)) { clean.clear(); return dive(); } clean.step(dt, O.playing ? moveDir() : null); if (air) { lift.air = y; P.y = game.groundY(P.x, P.z); if (clean.on) floor = clean.kind === 'stand' || clean.legs ? y : Math.max(H.heightAt(P.x, P.z), y - 7); } return; } if (roof) return onRoof(dt);
      if (hang > 0) { hang -= dt; vy = Math.max(vy, .6); } else vy = Math.max(F.most, vy - (vy > 0 ? UP : DOWN) * dt); y += vy * dt;
      // steering in the air
      const s = moveDir(), v = 6.5 * (1 + (st.ms || 0)), k = 1 - Math.exp(-dt * 7 * J.steer); if (!goal && !(scrape > 0)) { vx += ((s ? s.x * v : 0) - vx) * k; vz += ((s ? s.z * v : 0) - vz) * k; if (s) { const a = Math.atan2(s.x, s.z), d = Math.atan2(Math.sin(a - player.rotation.y), Math.cos(a - player.rotation.y)); player.rotation.y += d * Math.min(1, dt * 9); } }
      const deep = O.keep?.deep /* NEWKEEP: true heights */, wall = !O.keep && !below() && W.rocks || null /* NEWVALE: rock as it is drawn, he never gets into it */, stony = !!wall?.blocked(P.x, y, P.z), wooden = !!W.wood && !below() && !W.wood(P.x, P.z, y) /* TRUNKS: a tree stops him in the air too (js/data/land/newvale/trunk.js) */, free = (x, z) => walled(x, z) || wooden && W.wood(x, z, y) ? false : fenced(x, z) && !fenced(P.x, P.z) || tops()?.solid(x, y, z) && !tops().solid(P.x, y, P.z) ? false : W.railed?.(x, z) && W.clearAt(x, z) < Math.min(.04, W.clearAt(P.x, P.z)) ? false /* OWNBOAT: nobody jumps overboard */ : !stony && wall?.blocked(x, y, z) ? false : O.keep && !deep && rock(x, z) > 2 ? walkable(x, z) : rock(x, z) <= y + (scrape > .6 ? 1 : .3); for (const [X, Z] of [along(P.x + vx * dt, P.z + vz * dt), [P.x + vx * dt, P.z], [P.x, P.z + vz * dt]]) if (free(X, Z) || goal) { P.x = X; P.z = Z; if (O.keep) game.collide(P, .4); break; }
      if (clean && !goal && clean.grab(s)) { lift.air = y; return; }
      if (vy > 0 && tops()?.solid(P.x, y, P.z) && !tops().wall(P.x, P.z) && (!clean || tops().above(P.x, y, P.z))) { y -= vy * dt; vy = 0; }          // his head is at the eaves
      if (wall && !goal) for (let k = 0; k < 2 && wall.blocked(P.x, y, P.z); k++) { const n = wall.nudge(P.x, y, P.z); if (n) { const m = clean ? Math.min(1, .13 / (Math.hypot(...n) || 1)) : 1; P.x += n[0] * m; P.z += n[1] * m; } vy = Math.min(vy, 0); }
      const top = O.keep && !deep && rock(P.x, P.z) > 2 ? H.heightAt(P.x, P.z) : goal ? Math.max(H.groundAt(P.x, P.z), Math.min(y, rock(P.x, P.z))) : rock(P.x, P.z), g = H.heightAt(P.x, P.z); floor = Math.max(g, y - 7);
      if (bay && y <= bay.sea && bay.wet(P.x, P.z)) return dive();
      if (goal && wall && wall.blocked(P.x, y, P.z)) { const up = y - vy * dt; if (!wall.blocked(P.x, up, P.z)) y = up; else { const t = wall.top(P.x, y + .3, P.z, .2); if (t !== null && t < edgeY + 2.6) y = Math.min(t, y + 9 * dt); } vy = 0; }          // he slides along the rock and over it, not through
      if (y > top + .4) scrape = 0;
      { const t = tops()?.at(P.x, P.z) ?? null; if (t !== null && !goal && vy <= 0 && y <= t + .02 && y > t - 1.2 && !fenced(P.x, P.z) && !(clean && (t - g < 2 || clean.flat(P.x, P.z, t)))) return stand(t); }
      if (vy <= 0 && y <= top + .02) {
        if (ok(P.x, P.z) && top - g < .35) { y = g; lift.air = y; return down(); }
        if (clean && !goal && clean.touch(top, s)) { if (air) { lift.air = y; P.y = game.groundY(P.x, P.z); } return; }          // CLEANFALLS
        // a rock, a roof, a steep wall: he slides off to the nearest place where he can stand
        scrape += dt; if (!goal && scrape < .6 && over()) { y = Math.max(y, g + .05); vy = Math.min(vy, -3); }          // the lip at the edge: over it he goes
        else { if (!goal) { goal = nearest(P.x, P.z, y); if (!goal && W.fence && safe) { P.x = safe.x; P.z = safe.z; y = start = safe.y; lift.hero.bridge = null; lift.hero.h = safe.y; return down(); } /* no way out of here on foot: back to where he last stood */ if (!goal) { tumble(dt, top); return; } slide = 0; O.body.play('fall', 0, { stay: true }); } y = Math.max(y, top > y + LIFT ? g : top); vy = -2; }
      }
      if (goal) { slide += dt; const dx = goal[0] - P.x, dz = goal[1] - P.z, d = Math.hypot(dx, dz) || 1, q = Math.min(d, J.slide * dt); P.x += dx / d * q; P.z += dz / d * q; vx = vz = 0; if (d < .3 && way?.length) goal = way.shift(); else if (d < .3 && y <= H.groundAt(P.x, P.z) + .5 || slide > (wall ? 1.6 : 2.5)) { if (way?.length) goal = way.at(-1); way = null; P.x = goal[0]; P.z = goal[1]; y = H.groundAt(P.x, P.z); lift.air = y; return down(); } }
      else if (y < start - F.dead - 3 && !ok(P.x, P.z) && g < H.land.water + 1) return lost();          // below him is only the sky
      if (vy < 0 && !hit && O.body.moving === 'jump') O.body.play('fall', 0, { stay: true }); lift.air = y; P.y = game.groundY(P.x, P.z);
    },
  };
  // ROOFS: he stands on it, runs over it and jumps off again. The game below stays flat: for everybody else he is still in the air
  function stand(t) { roof = true; const far = start - y; y = start = t; floor = t; vx = vz = vy = 0; hit = false; O.body.play('land', .3); sfx('landSoft|land', { volume: .5 }); burst(P.x, .15 + t - lift.base, P.z, new THREE.Color(1.2, 1.1, .9), 6); const cost = hurtBy(far); if (cost && !st.dead) harm(cost); lift.air = y; }
  function leap() { if (!O.playing) return; clean?.clear(); leapt = true; roof = false; hit = false; start = y; const s = moveDir(), v = 6.5 * (1 + (st.ms || 0)); vy = UP * J.up; vx = s ? s.x * v : 0; vz = s ? s.z * v : 0; O.body.play('jump', .6, { stay: true }); sfx('jumpNew|jump', { volume: .55 }); }
  function onRoof(dt) {
    const s = O.playing ? moveDir() : null, v = 5.6 * (1 + (st.ms || 0)), k = 1 - Math.exp(-dt * 11), R = tops(); vx += ((s ? s.x * v : 0) - vx) * k; vz += ((s ? s.z * v : 0) - vz) * k; roofRun = Math.hypot(vx, vz); if (s) { const a = Math.atan2(s.x, s.z), d = Math.atan2(Math.sin(a - player.rotation.y), Math.cos(a - player.rotation.y)); player.rotation.y += d * Math.min(1, dt * 12); }
    if (roofRun > .05) for (const [X, Z] of [[P.x + vx * dt, P.z + vz * dt], [P.x + vx * dt, P.z], [P.x, P.z + vz * dt]]) { const t = R?.at(X, Z) ?? null; if (fenced(X, Z) || W.rocks?.blocked(X, Math.max(y, t ?? y), Z) || t !== null && t > y + .5 || t === null && R?.wall(X, Z)) continue; P.x = X; P.z = Z; break; }
    const t = R?.at(P.x, P.z) ?? null; if (t === null || t < y - .7) { roof = false; start = y; vy = 0; O.body.play('fall', 0, { stay: true }); } else y += (t - y) * (1 - Math.exp(-dt * 22)); floor = start = y; lift.air = y; P.y = game.groundY(P.x, P.z);
  }
  // KEEP, HOIST: the water beside the floors. He goes under, and climbs out where he last stood. It costs a little, never his life
  function dive() { baths++; bath = { t: 0, x: P.x, z: P.z }; goal = null; splash(); }
  function splash() { sfx('wave', { volume: .7 }); sfx('land', { volume: .5 }); burst(P.x, bay.deep ? .3 : W.bay ? .1 : bay.sea + .3, P.z, new THREE.Color(.5, 1.6, 1.7), 26); }
  function swim(dt) {
    const b = bath, s = safe || { x: b.x, z: b.z }, k = Math.max(0, Math.min(1, ((b.t += dt) - F.under) / F.climb)), u = k * k * (3 - 2 * k), top = W.bay ? s.y ?? H.groundAt(s.x, s.z) : game.groundY(s.x, s.z), low = bay.sea - 1.5;
    P.x = b.x + (s.x - b.x) * u; P.z = b.z + (s.z - b.z) * u; y = k <= 0 ? bay.sea - 1.5 * Math.min(1, b.t / .16) : low + (top - low) * Math.min(1, u * 1.35) + .55 * Math.sin(Math.PI * k) * k; floor = Math.max(bay.sea, y - 1); lift.air = y; vx = vz = 0;
    if (k > 0 && !b.up) { b.up = true; splash(); O.body.play('jump', .5, { stay: true }); } if (k < 1) return;
    bath = null; if (W.bay && s.y != null) { lift.hero.bridge = null; lift.hero.h = s.y; lift.hero.under = false; } y = W.bay ? s.y ?? top : top; start = y; const d = W.bay ? 0 : Math.round(st.maxHp * F.sea); if (d && !G.godMode && !st.dead && st.hp > d) { st.hp -= d; game.num('-' + d, P, 'hurt'); } vy = 0; down();
  }
  // NEWKEEP: down the whole shaft, or past a shut gate. The picture goes dark, and he stands again where he last stood safely. It costs a little, never his life
  let pull = 0; function pulled() { pull = .001; vx = vz = vy = 0; splash(P.x, P.z); }
  function pulling(dt) { const was = pull; pull += dt; const T = F.back; if (was < T && pull >= T) { const s = safe; air = false; lift.air = null; P.x = s.x; P.z = s.z; P.y = game.groundY(P.x, P.z); O.keep.arrive(s); lift.hero.h = null; O.rig.reset(); start = y = s.y; const d = Math.round(st.maxHp * F.sea); if (!G.godMode && st.hp > d) { st.hp -= d; game.num('-' + d, P, 'hurt'); } O.body.play('land', .5); } cover.style.opacity = pull < T ? Math.min(1, pull / T * 1.4) : Math.max(0, 1 - (pull - T) / T); if (pull >= T * 2) { pull = 0; cover.style.opacity = 0; } }
  // outside of the land there are slopes nobody can stand on: he slides down them, and at their end there is nothing
  function tumble(dt, top) {
    let ux = H.groundAt(P.x - 1, P.z) - H.groundAt(P.x + 1, P.z), uz = H.groundAt(P.x, P.z - 1) - H.groundAt(P.x, P.z + 1); const l = Math.hypot(ux, uz); if (l > .1) { ux /= l; uz /= l; } else { const v = Math.hypot(vx, vz) || 1; ux = vx / v; uz = vz / v; }
    const k = 1 - Math.exp(-dt * 4); vx += (ux * 8 - vx) * k; vz += (uz * 8 - vz) * k; y = Math.max(y, top); vy = -4; lift.air = y; P.y = game.groundY(P.x, P.z); if (W.bay ? scrape > .8 : scrape > 5) W.bay ? dive() : lost();
  }
  // no ground at all: the picture goes dark while he falls, and that was it
  function lost() { fall = .001; goal = null; }
  function sink(dt) {
    fall += dt; vy = Math.max(F.most, vy - DOWN * dt); y += vy * dt; P.x += vx * dt * .5; P.z += vz * dt * .5; lift.air = y; cover.style.opacity = Math.min(1, fall / F.dark); if (fall < F.dark) return;
    fall = 0; air = false; harm(1); if (st.dead) { lying = y; cover.style.opacity = .75; return; }
    const s = safe || { x: O.land.start[0], z: O.land.start[1] }; lift.air = null; P.x = s.x; P.z = s.z; P.y = game.groundY(P.x, P.z); O.rig.reset(); cover.style.opacity = 0;          // something he wears caught him (or the test's god mode): the only one who stands at the top again
  }
  // CLEANFALLS: what clean.js may read and change
  const at = (x, z, h) => { const k = y; y = h; const t = rock(x, z); y = k; return t; }, clean = NEW.cleanFalls && (!O.keep || O.keep.deep) ? createClean({
    O, P, H, W, lift, player, bay, bed, planks, tops, fenced, housed, ok, nearest, over, get leapt() { return leapt; }, pull: DOWN, most: F.most, rock: at, quick: () => 1 + (st.ms || 0),
    get y() { return y; }, set y(v) { y = v; }, get vx() { return vx; }, set vx(v) { vx = v; }, get vy() { return vy; }, set vy(v) { vy = v; }, get vz() { return vz; }, set vz(v) { vz = v; }, get start() { return start; }, set start(v) { start = v; }, get hit() { return hit; }, set hit(v) { hit = v; }, get roof() { return roof; }, set roof(v) { roof = v; }, set scrape(v) { scrape = v; },
    more: () => !!way?.length, next: () => way.shift(), last: q => way?.length ? way.at(-1) : q, touch: (t, s) => clean.touch(t, s) || (goal = null),
    impact(sliding) { const far = start - y, cost = hurtBy(far); if (!sliding || far > F.free) { O.body.play('land', far > F.free ? .5 : .3); thud(far); } if (cost && !st.dead) harm(cost); start = y; },
    finish(soft) { if (soft) { air = false; lift.air = null; since = 0; way = null; vx = vy = vz = 0; P.y = game.groundY(P.x, P.z); if (early < J.early && can()) off(); } else { way = null; y = H.heightAt(P.x, P.z); lift.air = y; down(); } },
    sound() { sfx('jumpNew|jump', { volume: .35 }); }, dust() { burst(P.x, .12, P.z, new THREE.Color(1.15, 1.05, .9), 3); },
  }) : null;
  function thud(far) { sfx(far > F.free ? 'landBig|land' : 'landSoft|land', { volume: far > F.free ? .9 : .4 }); burst(P.x, .15, P.z, new THREE.Color(1.2, 1.1, .9), far > F.free ? 16 : 6); if (far > F.free) G.shake = Math.max(G.shake, .10 + .25 * hurtBy(far)); }
  const queue = []; function setTimeoutGame(t, f) { queue.push({ t, f }); } function soon(dt) { for (let i = queue.length - 1; i >= 0; i--) if ((queue[i].t -= dt) <= 0) { const { f } = queue.splice(i, 1)[0]; f(); } }

  // ---------- one floating target to try the hit in the air: a straw disc on a rope of nothing ----------
  const disc = new THREE.Group(), straw = (r, c, z) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, .12, 28).rotateX(Math.PI / 2), new THREE.MeshLambertMaterial({ color: c })); m.position.z = z; m.castShadow = true; m.userData.painted = true; return m; };
  disc.add(straw(TARGET.r, '#d8a650', 0), straw(TARGET.r * .68, '#f6ead0', .02), straw(TARGET.r * .36, '#d8503c', .04), straw(TARGET.r * .68, '#f6ead0', -.02), straw(TARGET.r * .36, '#d8503c', -.04)); disc.position.set(TARGET.at[0], TARGET.high, TARGET.at[1]); if (!O.keep && !O.vale.near) O.scene.add(disc); let gone = 0, spun = 0, clock = 0;
  function target(dt) { if (O.keep || O.vale.near) return; clock += dt; if (gone > 0) { gone -= dt; disc.scale.setScalar(Math.max(.01, 1 - (TARGET.back - gone) * 6)); if (gone <= 0) disc.scale.setScalar(.01); } else if (disc.scale.x < 1) disc.scale.setScalar(Math.min(1, disc.scale.x + dt * 3)); spun *= 1 - dt * 2; disc.rotation.y = clock * .5 + spun; disc.visible = disc.position.distanceToSquared(O.eye.position) > 9; disc.position.y = TARGET.high + .12 * Math.sin(clock * 1.6); }
  me.target = { disc, struck(p, reach) { if (O.keep || O.vale.near) return false; const d = Math.hypot(disc.position.x - p.x, disc.position.z - p.z), over = y - H.groundAt(P.x, P.z) + 1.2; if (gone > 0 || disc.scale.x < .9 || d > reach + .6 || Math.abs(over + .6 - disc.position.y) > 1.6) return false; gone = TARGET.back; spun = 20; burst(disc.position.x, disc.position.y, disc.position.z, new THREE.Color(2.4, 1.8, .8), 26); sfx('crit'); game.num('Hit!', disc.position, 'big'); return true; } };
  return me;
}
