// THE SOUL FIGHT, the hero's own three abilities. They cost one, two or three of his soul flames (`cost`), and only his sword (or a dodge in the last moment) lights those: js/soulDemo/meters.js.
//   leap  he jumps up, hangs for a blink, comes down: the ground breaks, small ones fly, a shield is gone
//   dash  he runs straight through everybody in his way. Nothing happens. Then all the cuts land at once
//   hang  three slashes that stay in the air. Pressed again they go off, one, two, three. Whoever he lures into them pays for it
// Numbers: HERO in js/data/soulDemo.js. Shapes: looks.js. The camera is never touched, it only gives way a little (O.nudge), and the short stop is in the fight itself
// (D.stop: enemies, effects and his own body), never in the picture.
//   hero.press('leap'|'dash'|'hang')   step(dt)   hero.air = he is high up, nothing on the ground reaches him   hero.hanging = how many slashes hang
import * as THREE from 'three';
import { CLEAR, COLORS, HERO as A } from '../data/soulDemo.js';
import { moveDir } from '../controls/moveKeys.js';
import { aimAlong } from './looks.js';
import { createCharges } from './meters.js';

const soft = k => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); }, out = k => 1 - (1 - Math.min(1, Math.max(0, k))) ** 3, VIOLET = ['#ffffff', COLORS.hero[1]];
export function createHero(D, lift) {
  const { game, G, st, P, looks, bits, powers } = D, { player, sfx } = game, marks = createCharges(), V = new THREE.Vector3(), W = new THREE.Vector3();
  const crack = looks.crack(), slabs = looks.slabs(), shock = looks.pool(), streak = looks.beam(), hung = Array.from({ length: 3 }, () => looks.cut()), cuts = Array.from({ length: 6 }, () => looks.cut()), light = looks.sprite('glow', COLORS.hero[1]);
  shock.u.tint.value.set('#e2c8ff'); streak.u.tint.value.set(COLORS.hero[1]); streak.u.core.value.set('#ffffff'); streak.u.soft.value.set(.35, .06);
  let now = null, want = null, wantT = 0, rest = 0, broken = null, late = null, blades = null, swift = 9; const flashes = [];
  const at = e => e.g.position, size = e => .5 * (e.def.size || 1), tall = e => (e.def.tall || 1.5), O = () => G.open, feel = (strong, weak, ms) => { if (O()?.hands.pad) G.pad?.rumble({ strong, weak, ms }); };
  const free = () => !st.dead && !st.dodge && !st.jump && !(st.frozen > 0) && !O().jump.air && !now && !(rest > 0);
  // while an ability carries him the game thinks of it as one of its own leaps: no walking, no dodge, no swing in between. Where he is, we say
  const LOCK = { durationSeconds: 1e9, heightM: 0, radiusM: 0, damageMultiplier: 0, knockback: 0, stunSeconds: 0, weight: 'none' };
  function hold() { O().fight.breakOff(); G.moving = false; st.jumpA = LOCK; st.jump = { from: new THREE.Vector3(P.x, 0, P.z), to: new THREE.Vector3(P.x, 0, P.z), t: 0 }; }
  function go(x, z) { game.stepHero(P, x, z); if (st.jump) { st.jump.from.set(P.x, 0, P.z); st.jump.to.set(P.x, 0, P.z); st.jump.t = 0; } }
  function letGo() { if (st.jumpA === LOCK) { st.jump = null; st.jumpA = null; } lift.air = null; now = null; rest = A.rest; }

  // who is meant, and which way: the one he locked on or hits, else the way the stick points, else the way he looks
  function aim(reach) {
    const F = O().fight, L = powers.foes(), s = moveDir(); let e = F.locked && L.includes(F.locked) ? F.locked : null; const way = s ? Math.atan2(s.x, s.z) : player.rotation.y;
    if (!e) { let least = 1e9; for (const o of L) { const d = Math.hypot(at(o).x - P.x, at(o).z - P.z) - size(o), a = Math.abs(Math.atan2(Math.sin(Math.atan2(at(o).x - P.x, at(o).z - P.z) - way), Math.cos(Math.atan2(at(o).x - P.x, at(o).z - P.z) - way))); if (d > reach || a > 1.3 && d > 1.6) continue; const v = d / reach + a * .6; if (v < least) { least = v; e = o; } } }
    const d = e ? Math.hypot(at(e).x - P.x, at(e).z - P.z) : 0; if (e && d - size(e) > reach + 2) e = null; return { e, d, a: e ? Math.atan2(at(e).x - P.x, at(e).z - P.z) : way };
  }
  function flash(x, y, z, big, roll) { const c = cuts.find(c => !c.m.visible) || cuts[0]; c.roll = roll; c.m.visible = true; c.m.position.set(x, y, z); c.m.scale.setScalar(big); c.u.bend.value = .06; const i = flashes.findIndex(f => f.c === c); if (i >= 0) flashes.splice(i, 1); flashes.push({ c, t: 0, big }); }
  // a heavy landing of any of the three: the fight stops for a blink, the view gives way, sound, controller
  function boom(kind, dip, strong) { D.stop = Math.max(D.stop, A.stop[kind]); O().nudge((Math.random() < .5 ? -1 : 1) * .5, dip); G.shake = Math.max(G.shake, strong * .26); feel(strong, strong * .7, 90 + strong * 130); if (kind === 'big') D.freeze?.('light3'); }

  // ---------- Breaker: up, a blink of nothing, down ----------
  function leap() {
    const L = A.leap, w = aim(L.range); let far = w.e ? Math.max(0, w.d - size(w.e) - L.gap) : 2.6; far = Math.min(far, L.range); player.rotation.y = w.a; hold(); O().body.play('jump', .5, { stay: true }); sfx('jumpNew|jump', { volume: .7 }); sfx('swingNew|swing', { volume: .5, pitch: .7 });
    now = { kind: 'leap', t: 0, x: P.x, z: P.z, X: P.x + Math.sin(w.a) * far, Z: P.z + Math.cos(w.a) * far, swung: false }; bits.spray('dust', P.x, .15, P.z, 5, COLORS.sand, { speed: 2.2, up: 1, size: .5, life: .5, pull: 1 });
  }
  function leaping(n) {
    const L = A.leap, top = L.up + L.hang, all = top + L.fall;
    if (n.t < all) {
      const k = soft(n.t / (top + L.fall * .6)); go(n.x + (n.X - n.x) * k, n.z + (n.Z - n.z) * k); const y = n.t < L.up ? L.high * out(n.t / L.up) : n.t < top ? L.high * (1 + .02 * Math.sin((n.t - L.up) / L.hang * 3.14)) : L.high * (1 - ((n.t - top) / L.fall) ** 2); lift.air = Math.max(.01, y); st.invuln = Math.max(st.invuln, .12);
      if (!n.swung && n.t > all - .20) { n.swung = true; O().body.play('light3', .56); sfx('cleave', { volume: .9, pitch: .8 }); } if (n.t > top) bits.spray('wisp', P.x, y + .8, P.z, 2, VIOLET, { speed: .6, up: .5, size: .16, life: .35, pull: 0 }); return;
    }
    if (!n.landed) { n.landed = true; lift.air = null; land(); } go(P.x, P.z); if (n.t > all + L.stay) letGo();
  }
  function land() {
    const L = A.leap, a = player.rotation.y, x = P.x + Math.sin(a) * .9, z = P.z + Math.cos(a) * .9; broken = { t: 0, x, z }; crack.m.visible = shock.m.visible = true; crack.m.position.set(x, .05, z); crack.m.rotation.y = Math.random() * 6; crack.m.scale.setScalar(L.crack); sfx('slam', { volume: 1 }); sfx('crack', { volume: .7, pitch: .8 }); boom('big', 2.6, 1);
    bits.spray('chip', x, .2, z, 26, COLORS.sand, { speed: 6, up: 8, size: .24, life: 1.0, spread: 1.2 }); bits.spray('dust', x, .2, z, 12, COLORS.sand, { speed: 6.5, up: 1.4, size: .9, life: .7, pull: 1, drag: 3, spread: 1 }); light.visible = true; light.position.set(x, .9, z);
    let any = false; for (const e of powers.foes()) { const d = Math.hypot(at(e).x - x, at(e).z - z) - size(e); if (d > L.r) continue; any = true; const armored = D.foes.armored(e); if (armored) D.foes.breakShield(e); powers.hit(e, L.hits * (d < L.r * .5 ? 1 : .7), { by: 'hero', from: { x, y: 0, z }, knock: L.knock, stun: L.stun, weight: 'heavy' }); D.foes.toss(e, L.high2, L.seconds2, Math.atan2(at(e).x - x, at(e).z - z)); } if (any) { sfx('hitHeavy'); D.onSkill(); }
  }
  // ---------- Late Cut: through all of them, and only then does it hurt ----------
  function dash() {
    const S = A.dash, w = aim(S.long), far = w.e ? Math.min(S.most, Math.max(S.long * .6, w.d + size(w.e) + S.past)) : S.long; player.rotation.y = w.a; hold(); O().body.play('light1', .5); sfx('dodgeNew|quickDash', { volume: 1 }); sfx('swingNew|swing', { volume: .8, pitch: 1.35 }); feel(.2, .5, 70); if (late) lands();
    now = { kind: 'dash', t: 0, x: P.x, z: P.z, X: P.x + Math.sin(w.a) * far, Z: P.z + Math.cos(w.a) * far, a: w.a }; late = { t: 0, x: P.x, z: P.z, hit: new Map(), done: false, a: w.a }; st.invuln = Math.max(st.invuln, S.safe); swift = 0; streak.m.visible = true; bits.spray('dust', P.x, .15, P.z, 6, COLORS.sand, { speed: 2, up: 1, size: .55, life: .5, pull: 1, dir: [-Math.sin(w.a) * 3, -Math.cos(w.a) * 3] });
  }
  function dashing(n) {
    const S = A.dash, k = Math.min(1, n.t / S.seconds), q = 1 - (1 - k) ** 1.6, was = { x: P.x, z: P.z }; go(n.x + (n.X - n.x) * q, n.z + (n.Z - n.z) * q);
    for (const e of powers.foes()) { if (late.hit.has(e)) continue; const dx = P.x - was.x, dz = P.z - was.z, l = Math.hypot(dx, dz) || 1, u = Math.min(1, Math.max(0, ((at(e).x - was.x) * dx + (at(e).z - was.z) * dz) / (l * l))); if (Math.hypot(at(e).x - was.x - dx * u, at(e).z - was.z - dz * u) > S.wide + size(e)) continue; late.hit.set(e, (late.hit.size % 2 ? -1 : 1) * (.5 + .5 * Math.random())); sfx('swingNew|swing', { volume: .5, pitch: 1.6 }); bits.spray('wisp', at(e).x, tall(e) * .55, at(e).z, 4, VIOLET, { speed: 1.4, up: 1, size: .12, life: .4, pull: 0 }); }
    late.X = P.x; late.Z = P.z; if (n.t > S.seconds + .06) letGo();
  }
  function lands() {
    const S = A.dash, L = late; late = null; let first = true; for (const [e, roll] of L.hit) { if (e.dead || e.dying) continue; const x = at(e).x, z = at(e).z, y = tall(e) * .55; flash(x, y, z, 1.5 + size(e) * 1.6, roll); powers.hit(e, S.hits, { by: 'hero', from: { x: x - Math.sin(L.a), y: 0, z: z - Math.cos(L.a) }, knock: S.knock, stun: S.stun, weight: 'heavy' }); D.foes.toss(e, .45, .32, L.a); bits.spray('wisp', x, y, z, 9, VIOLET, { speed: 5, up: 2.5, size: .15, life: .45, pull: 3 }); if (first) { first = false; sfx('hitHeavy'); sfx('crit', { volume: .8 }); boom(L.hit.size > 1 || e.def.giant ? 'big' : 'small', 1.4, .7); D.onSkill(); } }
  }
  // ---------- Hanging Blades ----------
  function hang() {
    const S = A.hang, w = aim(4.5), d = w.e ? Math.max(1.5, w.d) : S.ahead, s = Math.sin(w.a), c = Math.cos(w.a); O().fight.breakOff(); player.rotation.y = w.a; rest = S.at[2] + .06; O().body.play('light2', .34);
    blades = { t: 0, set: -1, list: hung.map((cut, i) => { const o = (i - 1) * S.aside; return { cut, x: P.x + s * (d + (i === 1 ? .35 : -.15)) + c * o, z: P.z + c * (d + (i === 1 ? .35 : -.15)) - s * o, y: 1.25 + (i === 1 ? .35 : 0), on: false, gone: false, t: 0, fly: 0 }; }), a: w.a, share: 1, asked: false }; [.65, -.65, 1.57].forEach((r, i) => { hung[i].roll = r; });
  }
  function hanging(dt) {
    const S = A.hang, B = blades; B.t += dt; if (B.t > S.at[2] + .12 && (B.asked || B.t > S.lasts) && B.set < 0) { B.set = 0; if (!B.asked) B.share = S.last; }
    B.list.forEach((q, i) => {
      if (!q.on && !q.gone && B.t >= S.at[i]) { q.on = true; q.cut.m.visible = true; q.cut.m.position.set(q.x, q.y, q.z); q.cut.u.bend.value = .42; q.cut.u.grow.value = 0; if (i === 1) O().body.play('light1', .34); if (i === 2) O().body.play('light3', .52); sfx('swingNew|swing', { volume: .8, pitch: .85 + i * .16 }); near(q, S.r * .75, e => powers.hit(e, S.nick, { by: 'hero', from: P, weight: 'light', stun: .15 })); }
      if (!q.on) return; q.t += dt; const u = q.cut.u; u.time.value = D.clock; u.grow.value = Math.min(1, q.t / .09); q.cut.m.scale.setScalar(S.size * .5 * (1 + .03 * Math.sin(D.clock * 5 + i * 2))); const dying = S.lasts - B.t < 1.2 && B.set < 0 ? .6 + .4 * Math.sin(D.clock * 22) : 1; u.wide.value = .13 + .015 * Math.sin(D.clock * 9 + i); u.a.value = .92 * dying * (D.foes.winding ? .75 : 1);
      if (B.set >= 0) { if (B.set >= i * S.one) pop(q, i); }
    });
    if (B.set >= 0) B.set += dt; if (B.list.every(q => q.gone)) blades = null;
  }
  const near = (q, r, f) => { for (const e of powers.foes()) if (Math.hypot(at(e).x - q.x, at(e).z - q.z) - size(e) < r) f(e); };
  function pop(q, i) {
    const S = A.hang, big = i === 2; q.on = false; q.gone = true; q.cut.off(); flash(q.x, q.y, q.z, S.size * (big ? 1.05 : .85), q.cut.roll); flash(q.x, q.y, q.z, S.size * .7, q.cut.roll + 1.3); bits.spray('wisp', q.x, q.y, q.z, 12, VIOLET, { speed: 6, up: 3, size: .17, life: .5, pull: 3 }); sfx('crit', { volume: .6 + .15 * i, pitch: .9 + .12 * i }); let any = false;
    near(q, S.r, e => { any = true; powers.hit(e, S.hits * blades.share, { by: 'hero', from: { x: q.x, y: 0, z: q.z }, knock: big ? S.knock : 0, stun: S.stun, weight: big ? 'heavy' : 'medium' }); if (big) D.foes.toss(e, .8, .42, Math.atan2(at(e).x - q.x, at(e).z - q.z)); });
    if (big) { sfx('hitHeavy'); boom(any ? 'big' : 'small', 1.8, .8); if (any) D.onSkill(); } else if (any) boom('small', .8, .35);
  }

  const DO = { leap, dash, hang };
  function step(dt, real) {
    rest = Math.max(0, rest - real); swift += real; if (st.dead) { if (now) letGo(); want = null; }
    if (now) { now.t += dt; (now.kind === 'leap' ? leaping : dashing)(now); }
    if (late && !(now?.kind === 'dash')) { late.t += dt; if (late.t >= A.dash.wait - A.dash.seconds) lands(); }
    if (blades) hanging(dt);
    if (want === 'hang' && blades?.set < 0) { blades.asked = true; want = null; }          // setting them off costs nothing and works at any time, in the air too
    if (want) { if ((wantT -= real) < 0) want = null; else if (!D.over && free()) { const w = want; if (!(w === 'hang' && blades)) { want = null; if (marks.use(A[w].cost)) { D.lesson.did('ability'); DO[w](); } else D.hud.empty(w); } } }
    // ---------- what is left of them in the air and on the ground ----------
    for (let i = flashes.length - 1; i >= 0; i--) { const f = flashes[i], u = f.c.u; f.t += dt; const k = f.t / .26; if (k >= 1) { f.c.off(); flashes.splice(i, 1); continue; } u.time.value = D.clock; u.grow.value = Math.min(1, f.t / .035); u.wide.value = .17 * (1 - k) ** 1.4 + .004; u.a.value = 1 - soft((k - .5) / .5); f.c.m.scale.setScalar(f.big * (1 + .35 * out(k))); }
    if (broken) { const b = broken, L = A.leap; b.t += dt; const k = Math.min(1, b.t / L.lasts), quick = Math.min(1, b.t / .34); crack.u.r.value = 1.15 * out(b.t / .10); crack.u.hot.value = (1 - soft(b.t / .7)); crack.u.a.value = 1 - soft((k - .6) / .4); slabs.set(b.x, b.z, b.t, L.lasts * .75); shock.m.position.set(b.x, .06, b.z); shock.m.scale.setScalar(.6 + (L.r + 1.2) * out(quick)); shock.u.a.value = .95 * (1 - quick) * CLEAR.small; shock.u.time.value = D.clock; light.scale.setScalar(5.5 * (1 - quick) + .01); light.material.opacity = .8 * (1 - quick); if (k >= 1) { broken = null; crack.off(); slabs.off(); shock.off(); light.position.y = -60; light.visible = false; } }
    if (streak.m.visible) { const k = swift / .42; if (late) { V.set(late.x, 1, late.z); W.set(late.X ?? P.x, 1, late.Z ?? P.z); } if (k >= 1) streak.off(); else if (V.distanceTo(W) > .2) { streak.u.len.value = aimAlong(streak.m, V, W); streak.u.r0.value = .05; streak.u.r1.value = .80 * (1 - k) + .02; streak.u.a.value = 1.4 * (1 - k); streak.u.time.value = D.clock * 4; } }
  }
  return {
    marks, step, get air() { return now?.kind === 'leap' && !now.landed; }, get busy() { return !!now; }, get hanging() { return blades && blades.set < 0 ? blades.list.filter(q => q.on).length : 0; },
    press(what) { want = what; wantT = .35; return true; },
    face(cam) { for (const c of [...hung, ...cuts]) if (c.m.visible) c.face(cam); },
    clear() { if (now) letGo(); lift.air = null; want = late = blades = broken = null; rest = 0; marks.reset(); flashes.length = 0; for (const q of [...hung, ...cuts, crack, slabs, shock, streak]) q.off(); light.position.y = -60; light.visible = false; },
  };
}
