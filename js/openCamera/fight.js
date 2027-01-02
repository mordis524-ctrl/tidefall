// OPEN CAMERA, the fighting: turns the rules of combo.js into hits. Who is meant, the step up to them, what a hit does, lock on, the late dodge.
// Every hero of a later co-op keeps his own combo; what a hit does to an enemy goes through damageEnemy like every hit of the game.
import { NEW } from '../data/newLooks.js';
import { createLockFrame } from '../screens/lockFrame.js';          // SCREENS
import { createLockArrow } from '../screens/lockArrow.js';          // LOCKARROW
import * as THREE from 'three';
import { AIM, BEHIND, DASHFEEL as DF, DASHHIT, DODGE, LAND, MOVE, PACE, SPREAD, SWINGS } from '../data/openCombat.js';
import { MARK } from '../data/controller.js';
import { attackScale } from '../data/creatorStats.js';
import { moveDir } from '../controls/moveKeys.js';
import { createCombo } from './combo.js';
import { FISTS } from '../data/tessSword.js';          // TESSSWORD

const NONE = { x: 0, z: 0 }, DEG = 180 / Math.PI, QUIET = new Set(['walk', 'idle', 'bald', 'grow', 'stuck', 'tangled', 'spent', 'back', 'rise', 'rock', 'busy', 'flee']), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), turnTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
export function createFight(O) {
  const { G, st, game, P, player, enemies } = O, { damageEnemy, marks, visuals, sfx, burst, looks, folk, stepHero, feelHit, spinHits } = game, combo = createCombo(), front = new THREE.Vector3(), to = new THREE.Vector3(), color = new THREE.Color();
  let rush = null, fresh = false;          // DASHHIT: on his way to somebody · DASHFEEL fresh = the blow that comes out of a dash
  const gapNow = () => G.fists ? FISTS.gap : AIM.gap;
  const SPEED = NEW.dashFeel ? DF.speed : DASHHIT.speed;
  let mine = null, lock = null, aim = null, left = 0, lunge = null, late = 0, dodgeT = 9, air = null, landing = 0, landed = null, gone = 0, wait = 0;
  const at = e => e.g.position, far = e => Math.hypot(at(e).x - P.x, at(e).z - P.z), size = e => .5 * (e.def?.size || 1), edge = e => far(e) - size(e), alive = e => e && !e.dead && !(e.spawn < 1) && enemies.includes(e);
  const angle = e => Math.atan2(at(e).x - P.x, at(e).z - P.z), facing = () => player.rotation.y;

  // ---------- who is meant: the one he locked on, else whoever stands where the stick points, else where he looks ----------
  function choose() {
    if (NEW.dashHit) { const e = rush ? null : nextOne(); if (e) return e; }
    if (lock) return edge(lock) < AIM.range + 2 && !lock.gone ? lock : null; const s = moveDir(), way = s ? Math.atan2(s.x, s.z) : facing(); let best = null, least = 1e9;
    for (const e of O.foes(AIM.range + 2)) {
      const d = Math.max(0, edge(e)), a = Math.abs(turnTo(way, angle(e))) * DEG; if (d > AIM.range || a > AIM.cone && d > AIM.near) continue;
      const v = d / AIM.range + a / AIM.cone * (d < AIM.near ? .35 : .8) - (e === mine ? AIM.hold : 0) + (e.calm ? .3 : 0); if (v < least) { least = v; best = e; }
    }
    if (!best && NEW.valeLife && !O.foes(9).some(e => !e.calm)) for (const e of O.calmOnes(AIM.range)) { const d = Math.max(0, edge(e)), a = Math.abs(turnTo(way, angle(e))) * DEG; if (a < 38 && d + a / 40 < least) { least = d + a / 40; best = e; } }          // VALELIFE: nobody fights, and he swings right at a peaceful one: that starts it
    return best;
  }
  // DASHHIT: is the way to him free? Nothing in between, and no step where the ground falls away or stands up
  function clear(e) {
    const a = angle(e), long = far(e) - size(e) - gapNow(), s = Math.sin(a), c = Math.cos(a); let h = O.ground(P.x, P.z), x = P.x, z = P.z;
    for (let d = .5; d < long + .5; d += .5) { const X = P.x + s * Math.min(d, long), Z = P.z + c * Math.min(d, long), g = O.ground(X, Z), p = { x: X, z: Z }; if (!game.walkable(X, Z, x, z) || Math.abs(g - h) > DASHHIT.step) return false; game.collide(p, .45); if (Math.hypot(p.x - X, p.z - Z) > .3 && long - d > .5) return false; h = g; x = X; z = Z; }
    return true;
  }
  const away = e => far(e) - size(e) - gapNow();
  // the hidden lock: who comes next (rules: DASHHIT). Sorted, so somebody he can't get to doesn't stop him from going for the next one
  const near = e => far(e) - size(e) < gapNow() + DASHHIT.from + .2;
  function nextOne() {
    if (lock) return !lock.gone && edge(lock) < DASHHIT.range ? lock : null; const s = moveDir(), way = s ? Math.atan2(s.x, s.z) : facing(), all = [];
    for (const e of O.foes(DASHHIT.range + 6)) { const d = Math.max(0, edge(e)), a = Math.abs(turnTo(way, angle(e))) * DEG; if (e.calm || e.gone || d > DASHHIT.range) continue; all.push([s && a < DASHHIT.cone ? d + a / DASHHIT.aim - (e === mine ? DASHHIT.aimStay : 0) : (s ? 100 : 0) + d + a / 180 * DASHHIT.turn - (e === mine ? DASHHIT.stay : 0), e]); }
    all.sort((a, b) => a[0] - b[0]); for (const [, e] of all.slice(0, 5)) if (near(e) || clear(e)) return e; return null;
  }
  function begin(name) {
    if (NEW.dashHit) {
      const e = nextOne();
      if (e && away(e) >= DASHHIT.from && clear(e)) {
        const d = away(e) - DASHHIT.stop, T = d / SPEED, a = angle(e), me2 = rush = { name, e, t: 0, most: T + DASHHIT.late }; mine = e; aim = a; left = SWINGS[name].long;
        game.quickDodge?.start(Math.sin(a), Math.cos(a), T, SPEED, () => rush === me2, NEW.dashFeel ? DF : null); sfx('dodgeNew|quickDash', NEW.dashFeel ? { volume: DF.push.volume, pitch: DF.push.pitch } : { volume: .55, pitch: 1.12 }); if (NEW.dashFeel && O.hands.pad) G.pad?.rumble(DF.push.rumble); return;
      }
    }
    strike(name);
  }
  // one frame of the way there. The clock of the swing stands still meanwhile, so the blow comes as long after the start of the swing as always
  function rushOn(dt) {
    const r = rush, k = Math.min(dt, r.most - r.t) * Math.min(1, .55 + r.t / DASHHIT.rise * .45); r.t += dt; const goes = alive(r.e) && !r.e.gone && k > 0, want = goes ? Math.min(SPEED * k, away(r.e) - DASHHIT.stop) : 0; left = SWINGS[r.name].long;
    if (want > .02) { const a = aim = angle(r.e), X = P.x, Z = P.z; player.rotation.y += turnTo(facing(), a) * Math.min(1, dt * DASHHIT.spin); if (Math.abs(O.ground(X + Math.sin(a) * (want + .3), Z + Math.cos(a) * (want + .3)) - O.ground(X, Z)) <= DASHHIT.step + want * .6) { stepHero(P, X + Math.sin(a) * want, Z + Math.cos(a) * want); if (Math.hypot(P.x - X, P.z - Z) > want * .4 && away(r.e) - DASHHIT.stop > .02 && r.t < r.most) return; } }
    rush = null; fresh = NEW.dashFeel; strike(r.name, alive(r.e) && !r.e.gone ? r.e : null);
  }
  function strike(name, who = null) {
    const S = SWINGS[name]; mine = who || choose(); left = S.long; const s = moveDir(); aim = mine ? angle(mine) : s ? Math.atan2(s.x, s.z) : facing(); O.body.swing(name, S.long / haste());
    const gap = mine ? clamp(far(mine) - size(mine) - gapNow(), 0, AIM.lunge) : S.step * .5; lunge = S.step && gap > .05 ? { d: gap, t: S.hit * .95, long: S.hit * .95 } : null;
    sfx('swingNew|swing', { volume: S.sound * .7, pitch: (S.big ? .8 : name === 'light2' ? 1.08 : 1) * (.95 + Math.random() * .1) });          // never twice the same sound in a row
  }
  const haste = () => 1 + (st.as ?? st.gb.as ?? 0);
  // ---------- the blade meets whoever stands in its way ----------
  function land(name, power, good) {
    const S = G.fists ? { ...SWINGS[name], ...FISTS.hit, big: false } : SWINGS[name], hits = [], way = aim ?? facing(); if (mine && alive(mine) && !mine.gone && edge(mine) < S.reach) hits.push(mine);
    for (const e of O.foes(S.reach + 3)) if (e !== mine && edge(e) < S.reach && (S.wide >= 180 || Math.abs(turnTo(way, angle(e))) * DEG < S.wide || far(e) < .9)) hits.push(e); hits.sort((a, b) => (b === mine) - (a === mine) || far(a) - far(b));
    O.body.cut(name, way); const dmg = st.dmg * (st.basicMul || 1) * attackScale('basic') * power * (late > 0 ? DODGE.bonus : 1); let n = 0;
    // the push goes the way the blade went: away from him, and along the cut
    const side = LAND.sweep[name] * LAND.aside, hard = fresh && !S.big, L = S.big ? LAND.big : hard ? DF.hit : LAND.light; fresh = false;
    for (const e of hits) {
      const p = at(e).clone(), a = angle(e), push = { x: P.x - Math.cos(a) * side * Math.max(.8, far(e)), y: 0, z: P.z + Math.sin(a) * side * Math.max(.8, far(e)) };
      const k = n ? S.others : 1, hit = () => damageEnemy(e, dmg * k, push, S.knock * (n ? .6 : 1), 0, false, null, S.feel === 'heavy' && n < 4 ? 'heavy' : S.feel === 'medium' || !n ? 'medium' : 'light'); if (n ? hit() : marks.strike(hit)) { spark(p, e, S, hard); struck(e, L, S.big, way + LAND.sweep[name] * Math.PI / 2); } n++;      // Tidemarks count one basic strike, not one for everybody in the arc
    }
    if (n) { O.body.land(name, hard ? L.stop : 0); O.nudge(-LAND.sweep[name] * L.kick, L.dip); feel(S, at(hits[0]), hard); }
    if (good && n) O.body.glint();
  }
  // ---------- whoever was hit: rattles while the blow stands still, and the third one throws small ones up. Only the picture: `show` moves them just before they are drawn, `hide` puts them back ----------
  const shaken = new Map();
  function struck(e, L, big, way) { if (e.lab && !big) return shaken.set(e, { t: 0, stop: L.stop, by: L.rattle * .5, way, high: 0 }); const small = big && !e.lab && !e.def?.boss && !e.valeThink && !e.elite && (e.def?.size || 1) <= LAND.pop.most; if (small) e.stun = Math.max(e.stun || 0, LAND.pop.seconds); shaken.set(e, { t: 0, stop: L.stop, by: L.rattle, way, high: small ? LAND.pop.high : 0 }); }
  function pop(e, high, seconds) { const q = shaken.get(e), up = q && q.stop === 0; if (up && q.high > high) return; e.stun = Math.max(e.stun || 0, seconds); shaken.set(e, { t: 0, stop: 0, by: 0, way: 0, high, long: seconds }); }          // NELLCALL: somebody else throws him up (js/nellCall/water.js)
  function hide() { for (const q of shaken.values()) if (q.on) { const p = q.on; p.o.position.x -= p.x; p.o.position.y -= p.y; p.o.position.z -= p.z; q.on = null; } }
  function show(dt) {
    hide(); for (const [e, q] of shaken) { q.t += dt; const still = q.t < q.stop, up = (q.t - q.stop) / (q.long || LAND.pop.seconds); if (!e.g.parent || !still && (!q.high || up >= 1)) { shaken.delete(e); continue; }
      const k = still ? q.by * (1 - q.t / q.stop * .5) * (Math.floor(q.t * 60) % 2 ? -1 : 1) : 0, x = Math.sin(q.way) * k, z = Math.cos(q.way) * k, y = still || !q.high ? 0 : 4 * q.high * up * (1 - up); q.on = { o: e.g, x, y, z }; e.g.position.x += x; e.g.position.y += y; e.g.position.z += z; }
  }
  function spark(p, e, S, hard) { const y = Math.min(2.2, 1.05 * (e.def?.size || 1)); color.setRGB(2.6, 2, .9); burst(p.x, y, p.z, color, S.big ? 16 : hard ? DF.hit.sparks : 8); }
  // light, sound and the controller. The stop itself is not in here: visuals.impact would hold the whole picture and let it jump afterward, which looks like a stutter
  function feel(S, p, hard) { if (!p) return; const k = S.big || hard ? 1 : S.feel === 'medium' ? .6 : .35; visuals.impact({ paint: { glow: '#bfe9ff', intensity: 1 }, hold: 0, punch: 0, light: 14 + 30 * k, flash: 0, shake: S.big ? .10 : .02, shakeDuration: S.big ? .2 : .08, rank: S.big ? 3 : 1 }, new THREE.Vector3(p.x, P.y, p.z)); sfx('hitHeavy', S.big ? {} : hard ? { volume: .62, pitch: 1.1 } : { volume: .30, pitch: 1.28 + Math.random() * .12 }); if (O.hands.pad) G.pad?.rumble(hard ? DF.hit.rumble : S.big ? { strong: .5, weak: .4, ms: 110 } : { strong: .12, weak: .3, ms: 45 }); }

  // room to see: enemies who only walk about don't stand inside each other or inside him. Whoever is in the middle of a blow stays where he aimed from.
  // The push and his own walk must never pull at each other (that shook whole crowds, the owner, Jan 1, 2027): the push grows and fades softly, and `e.queued` (js/land/foes/foes.js, to) = somebody
  // stands in his way or he is as near as he may come, so he stands and waits
  function room(dt) {
    const L = O.foes(9).filter(e => !e.calm && !e.lab && !e.def?.boss && !e.valeThink), at2 = new Map(), move = (e, x, z) => { const q = at2.get(e) || { x: 0, z: 0 }; q.x += x; q.z += z; at2.set(e, q); }, free = e => { const f = O.vale.foes?.live?.get(e); return !f || f.state === 'walk' || f.state === 'bald' || e.stun > 0; }, more = Math.min(1, dt * SPREAD.soft), line = new Set();
    for (let i = 0; i < L.length; i++) { const a = L[i], A = at(a), dh = far(a), hold = SPREAD.hero + size(a), loose = a.queued ? SPREAD.leave : 1; if (dh < hold && !O.jump.air) { const u = dh > .05 ? (A.x - P.x) / dh : 1, w = dh > .05 ? (A.z - P.z) / dh : 0, k = Math.min(hold - dh, SPREAD.speed * 2 * dt); move(a, u * k, w * k); } if (dh < hold * loose) line.add(a);
      for (let j = i + 1; j < L.length; j++) { const b = L[j], B = at(b), dx = A.x - B.x, dz = A.z - B.z, d = Math.hypot(dx, dz) || .01, want = (size(a) + size(b)) * SPREAD.apart; if (d < want * SPREAD.give) { const k = Math.min((want * SPREAD.give - d) / 2, SPREAD.speed * dt); if (free(a)) move(a, dx / d * k, dz / d * k); if (free(b)) move(b, -dx / d * k, -dz / d * k); }
        // the one farther away waits behind the nearer one
        const db = far(b), back = dh > db ? a : b, D = Math.max(dh, db), F = back === a ? B : A, H = at(back), ahead = ((F.x - H.x) * (P.x - H.x) + (F.z - H.z) * (P.z - H.z)) / (d * (D || 1)); if (ahead > SPREAD.ahead && d < want * (back.queued ? SPREAD.leave : 1)) line.add(back); } }
    // nobody waits between the camera and him: whoever only walks about goes around to a side
    { const c = O.rig.out, ex = c.x - P.x, ez = c.z - P.z, l = Math.hypot(ex, ez); if (l > 1.5) for (const a of L) { if (!free(a)) continue; const x = at(a).x - P.x, z = at(a).z - P.z, t = (x * ex + z * ez) / l, s = (x * ez - z * ex) / l, want = SPREAD.lens + size(a); if (t > .2 && t < l + 1.5 && Math.abs(s) < want) { const k = Math.min(want - Math.abs(s), SPREAD.speed * 1.4 * dt) * (s < 0 ? -1 : 1) / l; move(a, ez * k, -ex * k); } } }
    // taking turns: two may strike at once, whoever else wants to waits for a moment. So every warning on the ground can be read. Whoever has his turn and can't use it (somebody stands in his way) gives it to the next one
    let busy = 0; const eager = []; for (const [e, f] of O.vale.foes?.live || []) { if (e.dead || e.calm || far(e) > 14) continue; if (!QUIET.has(f.state)) busy++; else if (f.state === 'walk' && (f.cd ?? 0) < SPREAD.wait) { f.skip = Math.max(0, (f.skip || 0) - dt); if ((f.cd ?? 0) >= 0) f.idle = 0; else if ((f.idle = (f.idle || 0) + dt) > SPREAD.use) { f.idle = 0; f.skip = SPREAD.skip; } eager.push(f); } else f.idle = 0; }
    eager.sort((a, b) => (a.skip > 0) - (b.skip > 0) || (a.cd ?? 0) - (b.cd ?? 0)); for (let i = Math.max(0, SPREAD.turns - busy); i < eager.length; i++) eager[i].cd = SPREAD.wait;
    for (const e of L) { const q = at2.get(e) || NONE, v = e.pushed ??= { x: 0, z: 0 }, p = at(e); e.queued = line.has(e); if (!free(e)) { v.x = v.z = 0; if (!at2.has(e)) continue; v.x = q.x / dt; v.z = q.z / dt; } else { v.x += (q.x / dt - v.x) * more; v.z += (q.z / dt - v.z) * more; } if (Math.hypot(v.x, v.z) < .06) continue;
      const n = { x: p.x + v.x * dt, z: p.z + v.z * dt }; game.collide(n, .35 * (e.def?.size || 1)); if (game.walkable(n.x, n.z, p.x, p.z, 1)) { p.x = n.x; p.z = n.z; } else v.x = v.z = 0; }
  }
  const me = {
    combo, get locked() { return lock; }, get target() { return mine; }, get aiming() { return left > 0 && aim !== null && !(gone > 1 && moveDir()) || !!lock && O.playing && !moveDir(); }, get late() { return late; }, get rushing() { return !!rush; },
    press() { if (O.jump.air) { air = true; return; } combo.press(); }, release() { combo.release(); }, letGo() { combo.letGo(); },
    // a dodge or a skill: the swing ends here, whatever it was
    breakOff() { fresh = false; combo.stop(); left = 0; lunge = rush = null; O.body.stopSwing(); }, reset() { combo.reset(); me.breakOff(); lock = mine = air = null; },
    dodged() { dodgeT = 0; },
    pace: () => { if (rush) return 0; if (!(left > 0) || O.jump.air) return 1; return PACE + (1 - PACE) * clamp(gone - 1, 0, 1); },
    front() { const s = moveDir(), a = s ? Math.atan2(s.x, s.z) : facing(); return front.set(P.x + Math.sin(a) * 4, 0, P.z + Math.cos(a) * 4); },
    // where a skill goes: to whoever is meant, else ahead of the camera
    spot(a) { const e = lock || choose(), reach = clamp(a?.rangeM || a?.castRangeM || 5, 2.5, 12); if (e) return to.set(at(e).x, 0, at(e).z); const s = moveDir() || O.ahead(); return to.set(P.x + s.x * reach, 0, P.z + s.z * reach); },
    lock() { if (lock) { lock = null; return; } const w = O.ahead(), way = Math.atan2(w.x, w.z); let best = null, least = 1e9; for (const e of NEW.valeLife ? [...O.foes(AIM.lock), ...O.calmOnes(AIM.lock)] : O.foes(AIM.lock)) { const a = Math.abs(turnTo(way, angle(e))) * DEG, v = a / 40 + far(e) / AIM.lock; if (a < 70 && v < least) { least = v; best = e; } } if (!best && G.boss && alive(G.boss) && far(G.boss) < AIM.lock + 6) best = G.boss;          // a boss is never overlooked, wherever the camera looks
      lock = best; if (best) sfx('cardTick', { volume: .8 }); else { const h = facing(); O.rig.look(Math.atan2(Math.sin(h), -Math.cos(h)) * DEG); } },      // nobody there: the camera swings behind him
    next(side) { if (!lock) return; const now = O.yawTo(at(lock).x, at(lock).z); let best = null, least = 1e9; for (const e of O.foes(AIM.drop)) { if (e === lock) continue; const a = O.wrap(O.yawTo(at(e).x, at(e).z) - now), v = side ? (a * side > 0 ? Math.abs(a) + far(e) : 1e8) : far(e); if (v < least) { least = v; best = e; } } if (best && least < 1e8) { lock = best; sfx('cardTick', { volume: .8 }); } },
    step(dt) {
      hide(); if (lock && (!alive(lock) || far(lock) > AIM.drop)) { const w = lock; lock = null; if (!alive(w) && O.foes(8).some(e => !e.calm)) { lock = O.foes(8).filter(e => !e.calm).sort((a, b) => far(a) - far(b))[0]; } }      // he fell: on to the nearest one who still fights
      late = Math.max(0, late - dt); dodgeT += dt; landing = Math.max(0, landing - dt); left = Math.max(0, left - dt);
      if (!O.playing) { combo.letGo(); return; } room(dt); if (st.dodge || st.jump || st.frozen > 0 || st.gather > 0) { if (combo.busy) me.breakOff(); return; }
      if (O.jump.air) { if (combo.busy) me.breakOff(); if (air) { O.jump.strike(); air = null; } return; } air = null;
      if (st.spin > 0) { rush = null; return; } if (rush) return rushOn(dt); if (landed !== null) { landed += dt; gone = 1 + (landed - wait) / MOVE.freeIn; } for (const e of combo.step(dt * haste())) { if (e.swing) { begin(e.swing); landed = null; gone = 0; } if (e.hit) { land(e.hit, e.power, e.good); landed = 0; wait = SWINGS[e.hit]?.big ? MOVE.freeBig : MOVE.free; } }
      if (aim !== null && left > 0) { if (mine && alive(mine)) aim = angle(mine); player.rotation.y += turnTo(facing(), aim) * Math.min(1, dt * AIM.turn); } else if (lock && !moveDir()) player.rotation.y += turnTo(facing(), angle(lock)) * Math.min(1, dt * 10); if (left <= 0) aim = null;
      if (lunge) { const k = Math.min(dt, lunge.t) / lunge.long, a = aim ?? facing(); lunge.t -= dt; if (mine && edge(mine) < gapNow()) lunge = null; else { stepHero(P, P.x + Math.sin(a) * lunge.d * k, P.z + Math.cos(a) * lunge.d * k); if (lunge.t <= 0) lunge = null; } }
    },
    airHit(name, way) { mine = choose(); aim = mine ? angle(mine) : way; player.rotation.y = aim; land(name, SWINGS[name].power, false); aim = null; O.jump.target.struck(P, SWINGS[name].reach); },
    // one frame of his feet (js/game/wasd.js): the way he runs, or null
    walk() { const keys = O.playing ? moveDir() : null; st.target = null; if (keys) { G.moving = false; if (st.pick) st.pick = null; looks.cancelTalk?.(); folk?.cancel(); } G.held = false; if (O.jump.air) { O.run.stop(); return null; } O.run.step(O.dt, keys, { calm: !O.near, share: O.hands.push, free: me.pace() }); return O.run.dir; },          // in the air jump.js carries him, and the rules for feet have no say
    // blows that are coming from outside the picture: js/game/offScreen.js puts the mark on that edge
    threat(add) { for (const [e, f] of O.vale.foes?.live || []) if (!e.dead && !e.calm && !QUIET.has(f.state) && far(e) < BEHIND.near) add(e, at(e).x, at(e).z); },
    nearMiss, draw, hide, pop,
  };
  // a blow would have landed while he slipped away: js/game/combat.js asks nobody, so it is worked out from who is striking right now
  function nearMiss() { if (late > DODGE.seconds - .5) return; late = DODGE.seconds; game.num(DODGE.words, P, 'big'); sfx('comboReady'); O.body.glint(); }
  { const was = marks.onDodged; marks.onDodged = (...a) => { if (dodgeT < DODGE.late + .02) nearMiss(); return was?.apply(marks, a); }; }      // called whenever a blow meets a dodging hero

  // ---------- the mark under the one he is locked on ----------
  const arc = new THREE.RingGeometry(.82, 1, 14, 1, -.46, .92).rotateX(-Math.PI / 2), mat = new THREE.MeshBasicMaterial({ color: MARK.locked, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }), ring = new THREE.Group();
  for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(arc, mat); m.rotation.y = i * Math.PI / 2; m.renderOrder = 2; m.userData.painted = true; ring.add(m); } ring.userData.keep = ring.userData.company = true; ring.position.set(0, -60, 0); ring.userData.ui = true;/* PHOTO */ O.scene.add(ring);
  // and a golden pointer over his head: seen from everywhere, always about the same size on the screen
  const point = new THREE.Mesh(new THREE.OctahedronGeometry(.2, 0).scale(.8, 1.5, .8), new THREE.MeshBasicMaterial({ color: '#ffd23e', transparent: true, depthTest: false, depthWrite: false, toneMapped: false })), rim = new THREE.Mesh(point.geometry, new THREE.MeshBasicMaterial({ color: '#1c1030', transparent: true, depthTest: false, depthWrite: false, toneMapped: false, side: THREE.BackSide })); rim.scale.setScalar(1.35); point.renderOrder = 951; rim.renderOrder = 950; const over = new THREE.Group(); over.add(rim, point); over.position.y = -60; over.userData.company = over.userData.ui = true; O.scene.add(over);
  const frame = NEW.lockArrow ? createLockArrow(O.scene) : NEW.newScreens ? createLockFrame(O.scene) : null;          // LOCKARROW: a blue arrow over his head, bosses too. Before, SCREENS: four corners around him
  function pointer() { if (frame) { frame.step(lock, O.dt, O.eye); over.position.y = -60; return; } if (!lock || lock.def?.boss/* it would sit right in his face, and he has a bar of his own */) { over.position.y = -60; return; } const p = at(lock), high = lock.barTop ??= Math.max(1.2, lock.fg?.position.y || 2.2), d = Math.hypot(p.x - O.eye.position.x, p.z - O.eye.position.z); over.position.set(p.x, high + .45 + .10 * Math.sin(G.t * 4), p.z); over.rotation.y += O.dt * 2.4; over.scale.setScalar(Math.max(.8, Math.min(2, d / 8))); }
  function draw() { show(O.dt); pointer(); mat.opacity += ((lock ? .95 : 0) - mat.opacity) * .25; if (!lock) { if (mat.opacity < .02) ring.position.y = -60; return; } if (NEW.lockArrow) { ring.position.y = -60; return; }/* sea green on the ground means: safe here */ const p = at(lock); ring.position.set(p.x, .09, p.z); ring.scale.setScalar(Math.max(.8, (lock.def?.size || 1) * .8)); ring.rotation.y += O.dt * MARK.turn * 2; }
  return me;
}
