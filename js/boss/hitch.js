// THE HITCH: the knot under the bell tower, boss of main quest 7. Rules only: he ties X to Y, and he can't stand a loose end.
//   const hitch = createHitch(env, spec)      env = what js/game/start.js hands to a land, plus (all optional):
//       targets()      whom he fights: [{ id, x, z, jump, dodge, dead, swinging, hurt(points), move(x, z), hold(seconds) }]. Without it: this hero alone
//       canStand(x, z)
//   spec (all optional): at [x, z] the middle, radius, name, level, hp (points), posts [[x, z], ...] where stone posts go, things [[piece, x, z], ...],
//       rope [[x, z], [x, z]] the red rope on the floor, bell [x, y, z] what he ties himself to in phase 3, mode 'story' | 'normal' | 'hard', done(won)
//   Every frame:  hitch.update(dt)            done(true) = he has let go and lies there · done(false) after hitch.end(false) · done(null) = everybody walked off
//   After a win he stays lying in the court until hitch.undo() (he comes apart into plain rope) and hitch.dispose().
//   It has the same `spec`, `over`, `foes` and `end(won, wait)` as a fight in js/land/duels.js, so `now` there can simply be this.
// Numbers js/data/land/hitch.js · looks js/fx/hitchLooks.js, hitchRope.js, lateShadow.js · sounds js/audio/giantSounds.js
import * as T from 'three';
import { HITCH } from '../data/land/hitch.js';
import { bareFoe, warriorHealth } from './giantKit.js';
import { createBits, createMarks, createShocks, giantSkin, inside } from '../fx/giantFx.js';
import { Cord, REDS, Rope, ropePaint } from '../fx/hitchRope.js';
import { furniture, hitchBody, stonePost } from '../fx/hitchLooks.js';
import { lateShadow } from '../fx/lateShadow.js';
import { giantSfx as sfx } from '../audio/giantSounds.js';
import { collide, walkable } from '../world.js';

const far = (x, z, a, b) => Math.hypot(x - a, z - b), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
function onLine(x, z, a, b) { const dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz || 1, u = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / l, 0, 1), px = a[0] + dx * u, pz = a[1] + dz * u; return { u, x: px, z: pz, d: far(x, z, px, pz) }; }
const reached = new WeakMap();                       // how far each hero got: losing starts him again from there

export function createHitch(env, given = {}) {
  const S = { ...HITCH, ...given, words: { ...HITCH.words, ...given.words } }, W = S.words, [CX, CZ] = S.at, { scene, player, st } = env, mode = HITCH.modes[S.mode] || {}, power = warriorHealth(S.level) * (mode.share || 1), hero = env.hero?.();
  const canStand = env.canStand || ((x, z) => { const p = { x, z }; collide(p, .45); return Math.abs(p.x - x) < 1e-3 && Math.abs(p.z - z) < 1e-3 && walkable(x, z); });
  const me = { id: 'me', get x() { return player.position.x; }, get z() { return player.position.z; }, get jump() { return !!st.jump; }, get dodge() { return !!st.dodge; }, get dead() { return !!st.dead; }, get speed() { return me.v || 0; }, body: player, st, hurt: n => env.hurt(n), move(x, z) { if (!canStand(x, z)) return false; player.position.x = x; player.position.z = z; return true; }, hold(s) { st.frozen = Math.max(st.frozen || 0, s); st.jump = st.dodge = null; }, lift(y) { player.position.y = y; } };
  const targets = () => (env.targets?.() || [me]).filter(t => !t.dead && !t.down), nearest = () => { let b = null, d = 1e9; for (const t of targets()) { const q = far(t.x, t.z, X.x, X.z); if (q < d) { d = q; b = t; } } return b; };
  const root = new T.Group(); root.position.set(CX, 0, CZ); scene.add(root); const X = { x: CX, z: CZ };                          // X = where he is
  const marks = createMarks(scene, S.look.marks), bits = createBits(scene), shocks = createShocks(scene), dust = (x, z, r, n) => bits.spray('dust', x, .3, z, n, S.look.dust, { size: .9, speed: 2.6, up: 1.3, pull: .5, drag: 2, grow: 1.2, life: .9, spread: r }), fluff = (x, y, z, n) => bits.spray('leaf', x, y, z, n, S.look.fluff, { size: .22, speed: 3, up: 3.4, pull: 5, drag: 1.2, life: 1 });
  const B = hitchBody(scene, { x: CX, z: CZ }, { step: (x, z) => { sfx('hitchStep'); dust(x, z, .2, 1); } }), skin = giantSkin(B.root, { from: .9, open: 2.3 });
  const H = { spec: { ...S, at: S.at }, over: false, man: null, foes: [], marks, bits, parts: [], state: 'rising', phase: 1, act: null, t: 0, hp: S.hp, g: { position: X }, body: B, lines: [], loose: [], posts: [], things: [], exposed: 0 };
  const ph = a => Array.isArray(a) ? a[H.phase - 1] : a, casts = {}, soft = n => (casts[n] = (casts[n] || 0) + 1) <= S.gentle.casts ? S.gentle.slower : 1, told = {}, tell = k => { if (!told[k]) { told[k] = 1; env.toast(W[k]); } };
  const aim = { sag: 0, limp: 0, breath: 0, hot: 0, size: 1, thick: 1 }; let dt = 0, mul = 1, tidyAt = 0, fastAt = 14, spent = 0, shadows = [], fence = null, tower = null, held = 0, yank = [], clock = 0, resting = false, away = 0;

  // ---- hurting, and the places that can be hit ----
  const mercy = new Map(), hurt = (t, share, from, push = 0) => { if (!t || t.dodge || t.dead || H.over || H.t < (mercy.get(t.id) || 0)) return false; if (share > .06) mercy.set(t.id, H.t + S.mercy); t.hurt(Math.round(power * share)); if (push && from) shove(t, t.x - from[0], t.z - from[1], push); return true; };
  function shove(t, dx, dz, m) { const l = Math.hypot(dx, dz) || 1; for (let i = 0; i < 6; i++) if (!t.move(t.x + dx / l * m / 6, t.z + dz / l * m / 6)) break; }
  const warn = m => { if (m.sound !== 'none') sfx(m.sound || 'giantWarn'); return marks.add({ ...m, land(k) { m.land?.(k); if (m.share) for (const t of targets()) if (inside(k, t.x, t.z) && !(m.jump && t.jump)) hurt(t, m.share, [k.x, k.z], m.push ?? 1.5); } }); };
  const e = bareFoe(env, S.foe || 'basaltBrute', { name: S.name, hp: S.hp, size: -9, level: S.level, boss: false, bar: 'hitch' }, 'hitch'); e.g.position.set(CX, 0, CZ); e.story = true; e.valeThink = p => { p.x = X.x; p.z = X.z; e.spawn = .999; e.stun = 0; e.kb.set(0, 0, 0); return false; }; H.e = e; H.foes.push(e);
  function place(id, size, at, on, hit) { const p = bareFoe(env, e.type, { name: S.name, hp: 1e7, size, level: S.level, giantPart: true }, 'part:' + id), q = { id, p, last: 0 }; p.giantPart = id; p.story = true; p.live = false; p.valeThink = pos => { const a = !H.over && !resting && on() && at(); p.stun = 0; p.kb.set(0, 0, 0); p.live = !!a; if (a) { pos.x = a[0]; pos.z = a[1]; } else p.spawn = .999; return false; }; q.take = () => { const lost = 1e7 - p.hp; p.hp = 1e7; p.dead = 0; if (lost > 0 && p.live) hit(lost, q); }; H.parts.push(q); return q; }
  place('loop', S.loop.size, () => { const t = nearest(); if (!t) return null; const d = far(t.x, t.z, X.x, X.z) || 1, k = Math.min(d, H.exposed > 0 ? .5 : 1.15); return [X.x + (t.x - X.x) / d * k, X.z + (t.z - X.z) / d * k]; }, () => H.state === 'fight' && !tower?.shut, d => { H.hp -= d * (H.exposed > 0 ? mul : S.loop.deep); const L = B.loopAt; skin.hit(CX + L[0], L[1], CZ + L[2], .5); fluff(CX + L[0], L[1], CZ + L[2], 2); sfx(H.exposed > 0 ? 'lineHit2' : 'lineHit1'); });

  // ---- lines: who is tied to what ----
  const pt = (x, y, z) => [x - CX, y, z - CZ], heart = () => [B.x, 1.5 * (1 - B.sag * .5), B.z];
  function line(kind, a, b, o = {}) { const cord = new Cord(root, { r: o.r || .075, look: REDS }); cord.a = a; cord.b = b; cord.len = o.len || 6; const L = { kind, cord, hits: 0, cuts: S.line.cuts, age: 0, quiet: 0, ...o }; H.lines.push(L); sfx('ropeTied'); cord.pluck(1); return L; }
  function drop(L, loose = true) { const i = H.lines.indexOf(L); if (i < 0) return; H.lines.splice(i, 1); L.gone = true; const m = L.cord.middle(); L.cord.release(); L.cord.hot = 0; H.loose.push({ cord: L.cord, age: 0, bait: loose, x: m[0] + CX, z: m[2] + CZ }); L.arrow?.stop(); }
  function cut(L) { sfx('lineCut'); const m = L.cord.middle(); fluff(m[0] + CX, m[1], m[2] + CZ, 9); env.shake(.12); drop(L); L.onCut?.(); }
  const cutters = [0, 1, 2].map(i => { const q = place('line' + i, 1.1, () => spotOn(q.L), () => q.L && !q.L.gone && H.state === 'fight', () => { const L = q.L; if (!L || L.quiet > 0) return; L.quiet = S.line.rest; L.hits++; L.cord?.pluck(1.5); L.hot = .7; if (L.hits >= L.cuts) (L.cut || cut)(L); else sfx(L.hits === 1 ? 'lineHit1' : 'lineHit2'); }); return q; });
  function spotOn(L) { const t = nearest(); if (!L || !t) return null; if (L.fence) return [L.x, L.z]; const a = L.cord.a(), b = L.cord.b(), A = [a[0] + CX, a[2] + CZ], Z = [b[0] + CX, b[2] + CZ]; if (L.who === t || L.mate === t) { const o = L.who === t ? Z : A, d = far(o[0], o[1], t.x, t.z) || 1, k = Math.min(1.15, d * .8); return [t.x + (o[0] - t.x) / d * k, t.z + (o[1] - t.z) / d * k]; } const p = onLine(t.x, t.z, A, Z); return [p.x, p.z]; }
  function deal() { const t = nearest(); if (!t) return; const all = [...H.lines.filter(L => !L.whole), ...(fence ? fence.L.filter(l => !l.gone) : [])].map(L => { const p = spotOn(L); return [L, p ? far(p[0], p[1], t.x, t.z) - (L.who === t ? 2 : 0) : 1e9]; }).sort((a, b) => a[1] - b[1]).slice(0, 3).map(a => a[0]); for (const q of cutters) if (!all.includes(q.L)) q.L = null; for (const L of all) if (!cutters.some(q => q.L === L)) { const q = cutters.find(c => !c.L); if (q) q.L = L; } }

  const tiedOf = t => H.lines.find(L => L.kind === 'you' && L.who === t), onPost = (P, y = 1.2) => () => { const t = P.watch; if (!t) return pt(P.x, y, P.z); const a = Math.atan2(t.x - P.x, t.z - P.z); return pt(P.x + Math.sin(a) * .58, y, P.z + Math.cos(a) * .58); };
  function tie(t, toHim) {
    if (tiedOf(t)) return null; let best = null, bd = S.line.reach; if (!toHim) for (const P of H.posts) if (P.up) { const d = far(P.x, P.z, t.x, t.z); if (d < bd) { bd = d; best = P; } }
    const hand = () => pt(t.x, 1.05, t.z); let L;
    if (best) { best.watch = t; const way = Math.random() < .5 ? 1 : -1; L = line('you', hand, onPost(best), { who: t, post: best, len: Math.max(4.4, Math.min(S.line.long, bd + 1.4)), wound: S.line.turns, way, was: Math.atan2(t.x - best.x, t.z - best.z) }); coil(L); tell('tied'); }
    else { L = line('you', hand, heart, { who: t, len: S.line.long }); tell('tiedHim'); } dust(t.x, t.z, .6, 5); return L;
  }
  // the turns he wound round the post, and the arrow on the ground that says which way they come off
  function coil(L) { const n = 40, c = new Rope(n, 6, { turns: 40, material: ropePaint(REDS, { glow: .5 }) }); for (let i = 0; i < n; i++) { const a = i / (n - 1) * 6.283 * 2.2 * L.way; c.P.set([Math.sin(a) * .60, .95 + i / n * .5, Math.cos(a) * .60], i * 3); c.R[i] = .075; } c.build(); L.post.g.add(c.mesh); L.coil = c;
    const pts = [], m = 26; for (let i = 0; i <= m; i++) { const a = -L.way * i / m * 1.5, w = i > m - 7 ? (m - i) / 7 * .42 : .15; for (const s of [-1, 1]) pts.push(Math.sin(a) * (1.75 + s * w), .1, Math.cos(a) * (1.75 + s * w)); } const ix = []; for (let i = 0; i < m; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pts, 3)); g.setIndex(ix);
    const arrow = new T.Mesh(g, new T.MeshBasicMaterial({ color: '#ffe0a0', transparent: true, opacity: .9, depthWrite: false, toneMapped: false, side: T.DoubleSide })); arrow.position.set(L.post.x, 0, L.post.z); arrow.renderOrder = 3; arrow.userData.painted = true; scene.add(arrow); L.arrow = { m: arrow, stop() { arrow.removeFromParent(); g.dispose(); arrow.material.dispose(); c.dispose(); } }; }
  function hold(L) {                                                                                           // one frame of being tied
    const t = L.who, P = L.post, ax = P ? P.x : X.x, az = P ? P.z : X.z, d = far(t.x, t.z, ax, az) || 1; if (d > L.len) { const k = L.len / d; t.move(ax + (t.x - ax) * k, az + (t.z - az) * k); L.cord.pluck(.35); }
    if (P) { const a = Math.atan2(t.x - P.x, t.z - P.z); L.wound = Math.min(1.3, L.wound + wrap(a - L.was) / 6.283 * L.way); L.was = a; const k = clamp(L.wound / S.line.turns, 0, 1); L.coil.g.setDrawRange(0, Math.floor(k * 39) * 36); L.arrow.m.rotation.y = a - L.way * .35; L.arrow.m.material.opacity = .55 + .35 * Math.sin(H.t * 6); if (L.wound <= 0) { sfx('unwound'); fluff(P.x, 1.2, P.z, 6); drop(L); } if (!P.up) drop(L); }
  }

  // ---- stone posts and furniture ----
  function addPost(x, z, cracked) { const P = { x, z, cracked, up: true, g: stonePost(root, x - CX, z - CZ, cracked), ring: { x, z, r: .56 }, back: 0 }; env.circles?.push(P.ring); H.posts.push(P); return P; }
  const spots = S.posts?.angles ? S.posts.angles.map(a => [CX + Math.sin(a) * S.posts.ring, CZ + Math.cos(a) * S.posts.ring]) : S.posts; spots.filter(([x, z]) => walkable(x, z)).forEach(([x, z], i, all) => addPost(x, z, i === Math.min(HITCH.posts.cracked, all.length - 1)));
  const solid = (P, on) => { const c = env.circles, i = c ? c.indexOf(P.ring) : -1; if (on && c && i < 0) c.push(P.ring); if (!on && i >= 0) c.splice(i, 1); };
  function* flyPost(P) { P.up = false; solid(P, false); for (const L of [...H.lines]) if (L.post === P) drop(L); const x = P.x, z = P.z; dust(x, z, .8, 8); let k = 0; while (k < 1) { k = Math.min(1, k + dt / S.cinch.fly); P.g.position.set(x + (X.x - x) * k - CX, Math.sin(k * Math.PI) * 1.1 + .4 * k, z + (X.z - z) * k - CZ); P.g.rotation.set(k * 5, 0, k * 2); yield; } P.g.visible = false; P.back = HITCH.posts.back;
    sfx('postHit'); env.shake(.6); bits.spray('chip', X.x, 1.6, X.z, 26, S.look.chips, { size: .34, speed: 6, up: 6.5, spread: 1, life: 1.2 }); shocks.add(X.x, X.z, .6, 5, .55, '#ffd9b8', .95); H.hp = Math.max(1, H.hp - S.hp * S.cinch.post); }
  function mend() { for (const P of H.posts) if (!P.up && P.back > 0 && (P.back -= dt) <= 0) { if (targets().some(t => far(t.x, t.z, P.x, P.z) < 1.6)) { P.back = 1; continue; } P.up = true; P.g.visible = true; P.g.position.set(P.x - CX, 0, P.z - CZ); P.g.rotation.set(0, P.g.userData.turn, 0); solid(P, true); dust(P.x, P.z, .7, 6); sfx('hitchStep'); if (!P.wrap) { const n = 46, c = P.wrap = new Rope(n, 6, { turns: 46, material: ropePaint(REDS, { glow: .35 }) }); for (let i = 0; i < n; i++) { const a = i / (n - 1) * 6.283 * 3; c.P.set([Math.sin(a) * .60, 1.02 + i / n * .42, Math.cos(a) * .60], i * 3); c.R[i] = .07; } c.build(); P.g.add(c.mesh); } } }
  async function fetchThings() { const list = given.things || HITCH.things.map(([id, r, a]) => [id, CX + Math.sin(a) * r, CZ + Math.cos(a) * r]); for (const [id, x, z] of list) { if (!walkable(x, z)) continue; const o = { id, x, z, g: await furniture(root, id, x - CX, z - CZ, Math.atan2(CX - x, CZ - z)), a: Math.random() * 6.283 }; if (H.gone) o.g.removeFromParent(); H.things.push(o); } }
  fetchThings();

  // ---- the red rope on the floor: the city's own ----
  const [ra, rb] = S.rope || [[CX - 3.2, CZ + S.radius - .5], [CX + 2.4, CZ - S.radius + 1.5]], red = new Rope(60, 7, { turns: 90, material: ropePaint(REDS, { glow: .45 }) }); root.add(red.mesh); let pull = 0;
  function layRope() { const dx = rb[0] - ra[0], dz = rb[1] - ra[1], l = Math.hypot(dx, dz); for (let i = 0; i < 60; i++) { const u = i / 59, w = (Math.sin(u * 11) * .42 + Math.sin(u * 23 + 1) * .12) * (1 - pull) * Math.sin(Math.PI * u), hum = pull * .05 * Math.sin(H.t * 50 + i); red.P.set([ra[0] + dx * u - dz / l * (w + hum) - CX, .12 + pull * .10, ra[1] + dz * u + dx / l * (w + hum) - CZ], i * 3); red.R[i] = .105; } red.build(); }
  const onRope = t => onLine(t.x, t.z, ra, rb).d < S.ropeWide; layRope(); let glowRope = null;
  const showRope = seconds => { glowRope?.stop(); const f = Math.atan2(rb[0] - ra[0], rb[1] - ra[1]); glowRope = marks.add({ shape: 'lane', x: ra[0], z: ra[1], len: far(...ra, ...rb), width: S.ropeWide * 2, face: f, wind: seconds, color: '#d99a28', edge: '#fff0b8' }); };

  // ---- little steps every move is made of ----
  function* wait(s, each) { let t = 0; while (t < s) { t += dt; each?.(Math.min(1, t / s)); yield; } }
  function step(tx, tz, speed) { const d = far(tx, tz, X.x, X.z); if (d < .05) return; const k = Math.min(1, speed * dt / d); let x = X.x + (tx - X.x) * k, z = X.z + (tz - X.z) * k; const r = far(x, z, CX, CZ), m = S.radius - 3.2; if (r > m) { x = CX + (x - CX) * m / r; z = CZ + (z - CZ) * m / r; } if (!walkable(x, z)) return; X.x = x; X.z = z; }
  function* roam(s) { B.tie('rest', 4); let t = 0; while (t < s) { t += dt; const p = nearest(); if (p && far(p.x, p.z, X.x, X.z) > 4.2) step(p.x, p.z, ph(S.pace)); yield; } }
  function* inhale(s, knot) { B.tie(knot, 6); sfx('hitchBreath'); aim.breath = 1; yield* wait(s); aim.breath = 0; }
  function* down(s, m, word) { tower && (tower.shut = false); H.exposed = s; mul = m; aim.sag = 1; aim.limp = 1; aim.breath = 0; B.tie('flat', 9); shocks.add(X.x, X.z, 1, 5, .6, '#ffd070', 1); if (word) env.toast(word); env.sfx('freeHits'); while (H.exposed > 0 && H.state === 'fight') { if (Math.random() < .3) bits.spray('wisp', X.x, .8, X.z, 1, ['#ffd070', '#fff0b0'], { size: .24, speed: 1, up: 3, pull: -1, spread: 2.2, life: 1 }); yield; } aim.sag = aim.limp = 0; H.exposed = 0; if (tower) tower.shut = true; }

  // ---- Q: Slip. A loop on the ground that pulls shut ----
  function* slip(n = ph(S.slip.count), intro) {
    B.tie('slip', 6); const slow = intro ? 1.7 : soft('Q'); yield* wait(.35);
    for (let i = 0; i < n; i++) { const all = targets(); if (!all.length) return; for (const t of S.slip.one ? [all[0]] : all) toss(t, slow, intro); yield* wait(S.slip.gap + (i < n - 1 ? .35 : 0)); }
    yield* wait(S.slip.fly + ph(S.slip.wind) * slow - S.slip.gap + .25);
  }
  function toss(t, slow, intro) {
    const w = ph(S.slip.wind) * slow, x = t.x, z = t.z, end = B.end([x - X.x + B.x, z - X.z + B.z]), noose = new Rope(38, 6, { closed: true, turns: 34, material: ropePaint(REDS, { glow: .6 }) }); root.add(noose.mesh); let age = 0; sfx('ropeThrow'); end.reach = () => { const k = clamp(age / S.slip.fly, 0, 1); return [B.x + (x - X.x) * k * .72, 3.2 - 2.4 * k, B.z + (z - X.z) * k * .72]; };
    const m = warn({ shape: 'circle', x, z, r: S.slip.r + .35, wind: S.slip.fly + w, sound: 'none' }); let r0 = S.slip.r + .3;
    jobs.push(() => { age += dt; const f = clamp(age / S.slip.fly, 0, 1), k = clamp((age - S.slip.fly) / w, 0, 1), r = (.4 + (r0 - .4) * f) * (1 - .86 * k ** 1.7), y = .12 + Math.sin(f * Math.PI) * 2.4 * (1 - f * .3) * (f < 1 ? 1 : 0), px = X.x + (x - X.x) * f, pz = X.z + (z - X.z) * f; for (let i = 0; i < 38; i++) { const a = i / 38 * 6.283; noose.P.set([px + Math.sin(a) * r - CX, y + .05 * Math.sin(a * 4 + age * 9), pz + Math.cos(a) * r - CZ], i * 3); noose.R[i] = .085; } noose.build();
      if (k < 1 && !H.over && H.state === 'fight') return true; m.stop(); end.reach = null; noose.dispose(); let got = false; if (k >= 1) for (const q of targets()) if (far(q.x, q.z, x, z) < S.slip.r && !q.jump && !q.dodge) { got = true; if (!intro) hurt(q, S.slip.share); tie(q); }
      if (k >= 1 && !got) { const c = new Cord(root, { nodes: 9 }); c.a = () => pt(x - 1, .1, z); c.b = () => pt(x + 1, .1, z); c.len = 2.4; c.update(.016); c.release(); H.loose.push({ cord: c, age: 0, bait: true, x, z }); } return false; });      // he caught nobody: that's a loose end too
  }
  const jobs = [];
  // ---- W: Two Half Hitches ----
  function* halves() {
    const all = targets(); B.tie('hitches', 6); sfx('ropeThrow'); const slow = soft('W'); H.lines.filter(L => L.kind === 'shadow' || L.kind === 'mates').forEach(L => drop(L)); yield* wait(S.shadow.wind * slow);
    if (all.length > 1) { const [a, b] = all; tell('friends'); const L = line('mates', () => pt(a.x, 1.05, a.z), () => pt(b.x, 1.05, b.z), { who: a, mate: b, len: S.friends.apart, lasts: S.friends.lasts }); L.cord.hot = .8; yield* wait(.5); return; }
    const t = all[0]; if (!t?.body) return; tell('shadow'); for (let i = 0; i < (mode.shadows || 1); i++) { const s = lateShadow(scene, t.body, t.st, { late: S.shadow.late + i }), L = line('shadow', () => pt(t.x, 1.05, t.z), () => pt(s.x, 1.05, s.z), { who: t, len: S.shadow.long, lasts: ph(S.shadow.lasts), s, hit: 0, onCut: () => { s.gone = true; sfx('shadowTear'); } }); shadows.push({ s, L, t }); } yield* wait(.4);
  }
  function late() {                                                                                                  // the shadows: they swing when you swung
    for (let i = shadows.length - 1; i >= 0; i--) { const { s, L, t } = shadows[i]; if (L.gone) s.gone = true; const did = s.update(dt), d = far(s.x, s.z, t.x, t.z); if (!s.gone && d > S.shadow.long) { const k = (d - S.shadow.long) / d; s.dx += (t.x - s.x) * k * .7; s.dz += (t.z - s.z) * k * .7; t.move(t.x + (s.x - t.x) * k * .3, t.z + (s.z - t.z) * k * .3); }
      if (!s.gone) for (const a of did) { const r = a === 'swing' ? S.shadow.reach : 2.6, fx = Math.sin(s.turn), fz = Math.cos(s.turn), front = (x, z) => a !== 'swing' || (x - s.x) * fx + (z - s.z) * fz > -.2; shocks.add(s.x, s.z, .5, r, .28, '#e02a48', .8);
        for (const q of targets()) if (far(q.x, q.z, s.x, s.z) < r && front(q.x, q.z) && !q.jump) hurt(q, S.shadow.share, [s.x, s.z], 1.2);
        if (H.state === 'fight' && !tower?.shut && far(X.x, X.z, s.x, s.z) < r + 2.1 && front(X.x, X.z)) { H.hp -= S.hp * S.shadow.hurtsHim; sfx('lineHit2'); fluff(X.x, 1.8, X.z, 6); env.shake(.15); if (++L.hit >= S.shadow.enough) { drop(L); s.gone = true; sfx('shadowTear'); interrupt(down(3, S.loose.mul, W.open), 'open'); } } }
      if (s.faded()) { s.dispose(); shadows.splice(i, 1); } }
  }
  // ---- E: Cinch. Every line at once ----
  const tiedFolk = () => H.lines.filter(L => L.kind === 'you'), between = t => { let best = null; for (const P of H.posts) if (P.up) { const o = onLine(P.x, P.z, [t.x, t.z], [X.x, X.z]); if (o.d < 1.05 && o.u < .92 && (!best || o.u < best.u)) best = { P, u: o.u }; } return best?.P; };
  function* cinch(demo) {
    const slow = soft('E'), w = (mode.cinch || ph(S.cinch.wind)) * (mode.cinch ? 1 : slow); let D = null;
    if (demo) { const P = H.posts.find(p => p.cracked && p.up); if (P) { D = line('hold', heart, onPost(P), { len: 14, whole: true, r: .11 }); env.toast(W.demo); yield* wait(1.1); } } else tell('cinch');
    const flying = H.things.filter(o => o.held), lanes = flying.map((o, i) => { const all = targets(), t = all[i % (all.length || 1)] || X, f = Math.atan2(t.x - o.x, t.z - o.z) + (i ? (i % 2 ? .28 : -.28) : 0); return { o, f, m: warn({ shape: 'lane', x: o.x, z: o.z, len: S.cinch.lane, width: S.cinch.width, face: f, wind: w, sound: i ? 'none' : 'giantWarn' }) }; }), gold = new Map();
    sfx('linesUp'); aim.breath = 1; aim.hot = 1; B.tie('cinch', 5); sfx('hitchBreath');
    yield* wait(w, k => { for (const L of H.lines) if (L.kind !== 'shadow') { L.cord.hot = k; L.cord.pluck(.25 + k * .5); } for (const L of tiedFolk()) { const P = between(L.who); if (gold.get(L) !== P) { gold.get(L + '')?.stop(); L.sign?.stop(); L.sign = P ? marks.add({ shape: 'safe', x: P.x, z: P.z, r: 1.15, wind: 3 }) : null; gold.set(L, P); } } });
    aim.breath = 0; aim.hot = 0; aim.thick = 1.16; sfx('cinchPull'); env.shake(.3); let struck = null; if (D) { struck = D.post || H.posts.find(p => p.cracked && p.up); drop(D, false); }
    const runs = []; for (const L of tiedFolk()) { L.sign?.stop(); L.sign = null; const t = L.who, P = between(t); if (P) struck = P; runs.push(drag(t, P, L)); } for (const l of lanes) runs.push(hurl(l.o, l.f)); if (struck) runs.push(flyPost(struck));
    while (runs.length) { for (let i = runs.length - 1; i >= 0; i--) if (runs[i].next().done) runs.splice(i, 1); yield; } aim.thick = 1; for (const L of H.lines) L.cord.hot = 0;
    if (struck) { env.toast(W.hit); for (const o of H.things) if (o.held && Math.random() < .5) shed(o); yield* down(S.cinch.down, S.cinch.mul); } else yield* wait(.5);
  }
  function* drag(t, P, L) { const x = t.x, z = t.z, gx = P ? P.x : X.x, gz = P ? P.z : X.z, d = far(x, z, gx, gz) || 1, stop = Math.max(0, d - (P ? 1.5 : 2.6)), ux = (gx - x) / d, uz = (gz - z) / d; if (L.post !== P || !P) drop(L); let k = 0; while (k < 1) { k = Math.min(1, k + dt / S.cinch.fly); const q = k * k; t.move(x + ux * stop * q, z + uz * stop * q); yield; } if (!P) { sfx('vinSlam'); if (hurt(t, S.cinch.share, [X.x, X.z], 2.5)) env.shake(.35); } }
  function* hurl(o, f) { const x = o.x, z = o.z, s = Math.sin(f), c = Math.cos(f); o.busy = true; let g = 0; const hit = new Set(); while (g < S.cinch.lane) { g += 24 * dt; o.x = x + s * g; o.z = z + c * g; o.spin = g * .7; for (const t of targets()) if (!hit.has(t) && far(t.x, t.z, o.x, o.z) < 1.25 && !t.jump && hurt(t, S.cinch.thing, [o.x - s, o.z - c], 2.4)) hit.add(t); yield; } dust(o.x, o.z, .8, 6); sfx('stoneHit'); o.busy = false; o.spin = 0; }

  // ---- phase 2: he ties the furniture to himself ----
  function* grab() { env.toast(W.grab); B.tie('hitches', 6); for (const o of H.things.filter(q => !q.held).slice(0, 4)) { sfx('ropeThrow'); const L = line('thing', heart, () => pt(o.x, .8, o.z), { len: 9, o, r: .09, onCut: () => { o.held = null; o.out = true; dust(o.x, o.z, .8, 6); sfx('stoneHit'); env.shake(.2); } }); o.held = L; yield* wait(.42); } yield* wait(.4); }
  const shed = o => { if (o.held) { const L = o.held; o.held = null; drop(L); dust(o.x, o.z, .8, 5); } };
  function carry() { const n = H.things.filter(o => o.held).length; aim.size = 1 + n * .055; let i = 0; for (const o of H.things) { if (o.held && !o.busy) { const a = H.t * .35 + i++ * 6.283 / Math.max(1, n), tx = X.x + Math.sin(a) * 3.7, tz = X.z + Math.cos(a) * 3.7, k = 1 - Math.exp(-dt * 2.2); o.x += (tx - o.x) * k; o.z += (tz - o.z) * k; o.up = (o.up || 0) + (.55 + .2 * Math.sin(H.t * 2 + i) - (o.up || 0)) * k; } else if (!o.busy) o.up = Math.max(0, (o.up || 0) - dt * 4); o.g.position.set(o.x - CX, o.up || 0, o.z - CZ); o.g.rotation.x = o.busy ? o.spin : o.held ? .16 * Math.sin(H.t * 1.7 + i) : 0; if (o.busy) o.up = .7; } }

  // ---- R: All Fast. The ground to the sky ----
  function* fast() {
    const F = S.fast, slow = soft('R'), t = nearest(); if (!t) return; const p = onLine(t.x, t.z, ra, rb); let cx = t.x, cz = t.z; if (p.d > 3.4) { cx += (p.x - t.x) * (1 - 3.4 / p.d); cz += (p.z - t.z) * (1 - 3.4 / p.d); }   // the red rope always runs through the ring
    env.toast(W.fast); B.tie('crown', 5); aim.breath = .6; warn({ shape: 'ring', x: cx, z: cz, inner: F.r[0] - .45, r: F.r[0] + .1, wind: F.draw * slow }); yield* wait(F.draw * slow); aim.breath = 0; sfx('linesUp'); env.shake(.25);
    const geo = new Rope(9, 6, { turns: 60, material: ropePaint(REDS, { glow: .75 }) }); for (let i = 0; i < 9; i++) { geo.P.set([0, i * 3, 0], i * 3); geo.R[i] = .10; } geo.build(); const L = Array.from({ length: F.lines }, (_, i) => { const m = new T.Mesh(geo.g, geo.mesh.material.clone()); m.material.onBeforeCompile = geo.mesh.material.onBeforeCompile; m.material.customProgramCacheKey = geo.mesh.material.customProgramCacheKey; m.userData.painted = true; m.frustumCulled = false; root.add(m); return { fence: true, i, a: i / F.lines * 6.283, m, cuts: F.cuts, hits: 0, quiet: 0, x: cx, z: cz, up: 0, cut: l => { l.gone = true; sfx('lineCut'); fluff(l.x, 1.2, l.z, 8); const c = new Cord(root, { nodes: 9 }); c.a = () => pt(l.x, .1, l.z); c.b = () => pt(l.x, 2.2, l.z); c.len = 2.6; c.update(.016); c.release(); H.loose.push({ cord: c, age: 0, bait: true, x: l.x, z: l.z }); } }; });
    fence = { x: cx, z: cz, r: F.r[0], L, geo, inside: new Set(targets().filter(q => far(q.x, q.z, cx, cz) < F.r[0])) }; showRope(F.beat * slow * 3 + .3);
    for (let b = 0; b < 3; b++) { const r = fence.r, to = F.r[b]; yield* wait(F.beat * slow, k => { const u = clamp(k * 2.2, 0, 1); fence.r = r + (to - r) * u * u * (3 - 2 * u); }); sfx('cityStamp'); pull = .4 + b * .3; env.shake(.22 + b * .14); shocks.add(cx, cz, fence.r * .6, fence.r * 1.25, .5, b === 2 ? '#fff0c8' : '#ffb08a', .9); dust(cx, cz, fence.r * .8, 8); }
    for (const q of targets()) if (far(q.x, q.z, cx, cz) < fence.r + .15) { if (onRope(q)) { env.toast(W.safe); sfx('unwound'); shocks.add(q.x, q.z, .4, 2, .6, '#ffd070', 1); } else { q.hold?.(F.up); yank.push({ q, t: 0 }); } }
    for (const l of L) l.fly = 1; yield* wait(.9); fence = null; for (const l of L) { l.m.removeFromParent(); l.m.material.dispose(); } geo.dispose(); pull = 0; yield* wait(.4);
  }
  function fencing() { if (!fence) return; const { x, z, r, L, inside: who } = fence; for (const l of L) { l.quiet = Math.max(0, l.quiet - dt); l.up = Math.min(1, l.up + dt * 4); l.x = x + Math.sin(l.a) * r; l.z = z + Math.cos(l.a) * r; if (l.fly || l.gone) l.fy = (l.fy || 0) + dt * (l.gone ? 30 : 46); l.m.position.set(l.x - CX, l.fy || 0, l.z - CZ); l.m.scale.set(1, Math.max(.01, l.up), 1); l.hot = Math.max(0, (l.hot || 0) - dt * 2); if (l.fy > 40) l.m.visible = false; }
    if (L[0].fly) return; for (const t of targets()) { const d = far(t.x, t.z, x, z); if (d < r - .4) { who.add(t); continue; } if (!who.has(t)) continue; const a = (Math.atan2(t.x - x, t.z - z) + 6.283) % 6.283 / 6.283 * L.length, i = Math.floor(a) % L.length, j = (i + 1) % L.length, h = (i + L.length - 1) % L.length, n = (j + 1) % L.length; if (L[i].gone && L[j].gone || a % 1 < .5 && L[h].gone && L[i].gone || a % 1 > .5 && L[j].gone && L[n].gone) { if (d > r + .3) who.delete(t); continue; } const k = (r - .42) / d; t.move(x + (t.x - x) * k, z + (t.z - z) * k); } }

  // ---- a loose end: he has to tidy it up ----
  function* tidy(o) { tell('loose'); o.mine = true; B.tie('rest', 5); let t = 0; while (t < 3.4 && far(o.x, o.z, X.x, X.z) > S.loose.near) { t += dt; step(o.x, o.z, ph(S.pace) * 1.9); yield; } const m = [o.x - CX, .25, o.z - CZ], en = [B.end([m[0], m[2]])]; en[0].reach = q => [m[0] + .25 * Math.sin(q * 5), .35 + .12 * Math.sin(q * 7), m[2] + .25 * Math.cos(q * 5)]; en.push(B.end([m[0], m[2]])); en[1].reach = q => [m[0] - .25 * Math.sin(q * 5), .35 + .12 * Math.cos(q * 7), m[2] - .25 * Math.cos(q * 5)];
    H.exposed = S.loose.busy; mul = S.loose.mul; aim.sag = .45; sfx('hitchTidy'); shocks.add(X.x, X.z, .8, 4, .6, '#ffd070', .9); yield* wait(S.loose.busy, () => { if (Math.random() < .2) bits.spray('wisp', X.x, 1, X.z, 1, ['#ffd070', '#fff0b0'], { size: .22, speed: 1, up: 2.6, pull: -1, spread: 1.8, life: .9 }); }); for (const q of en) q.reach = null; aim.sag = 0; H.exposed = 0; o.age = 99; tidyAt = S.loose.every; }

  // ---- phase 3: he holds the city, and the city holds him ----
  function* whips() { const V = S.whip, slow = soft('whip'); for (let c = 0; c < V.chain; c++) { const t = nearest(); if (!t) return; const f0 = Math.atan2(t.x - X.x, t.z - X.z) + (c ? (Math.random() - .5) * .3 : 0), w = V.wind * slow; for (let i = 0; i < V.count; i++) { const f = f0 + (i - (V.count - 1) / 2) * V.spread, s = Math.sin(f), k = Math.cos(f), en = B.end([B.x + s * 3, B.z + k * 3]); let age = 0; en.reach = () => { const u = clamp(age / w, 0, 1), h = u < .82 ? 4.6 * Math.min(1, u * 2) : 4.6 * (1 - (u - .82) / .18), o = u < .82 ? 3 + u * 2 : 4.6 + (u - .82) / .18 * (V.len - 5.4); return [B.x + s * o, .25 + h, B.z + k * o]; }; jobs.push(() => { age += dt; if (age < w + .3) return true; en.reach = null; return false; });
      warn({ shape: 'lane', x: X.x + s * 1.6, z: X.z + k * 1.6, len: V.len - 1.6, width: V.width, face: f, wind: w, share: V.share, sound: i ? 'none' : 'giantWarn', land: () => { sfx('archStep'); env.shake(.2); for (let q = 3; q < V.len; q += 2.2) dust(X.x + s * q, X.z + k * q, .4, 2); } }); } yield* wait(w + V.gap); } }
  function* climb() {                                                                                             // he goes to the middle and ties himself to the bell
    env.banner(W.city); for (const o of H.things) shed(o); for (const L of [...H.lines]) if (L.kind !== 'you') drop(L, false); let t = 0; B.tie('hitches', 5); while (t < 3 && far(CX, CZ, X.x, X.z) > .3) { t += dt; step(CX, CZ, 5); yield; } const bell = S.bell || [CX, 19, CZ - 13]; B.tie('tower', 4); tower = { shut: true, up: [], holds: [], t: S.haul.every - 5, stamp: 0 };
    for (let i = 0; i < 3; i++) { sfx('linesUp'); const c = new Cord(root, { nodes: 9, r: .16, slack: 1.0 }); c.len = 40; const o = (i - 1) * .7; c.a = () => [B.x + o * .5, 3.9 * (1 - B.sag * .75), B.z]; c.b = () => pt(bell[0] + o * 2, bell[1], bell[2]); tower.up.push(c); yield* wait(.3); } for (let i = 0; i < S.haul.holds; i++) { stake(i); yield* wait(.22); }
  }
  function stake(i) { const a = i / S.haul.holds * 6.283 + .6, x = CX + Math.sin(a) * S.haul.ring, z = CZ + Math.cos(a) * S.haul.ring; const L = line('stake', () => [B.x, 1.3 * (1 - B.sag * .5), B.z], () => pt(x, .12, z), { len: S.haul.ring + .4, i, r: .10 }); dust(x, z, .4, 4); return L; }
  function* haul() {
    env.toast(W.haul); showRope(S.haul.beat * 3 + .2); for (let i = 0; i < 3; i++) { yield* wait(S.haul.beat); sfx('cityStamp'); pull = (i + 1) / 3; env.shake(.2 + i * .12); const f = [ra[0], ra[1]]; shocks.add(f[0], f[1], 1, 6 + i * 3, .7, '#ffd9b8', .9); for (const L of H.lines) L.cord.pluck(1); }
    const with_ = targets().some(t => onRope(t) && t.speed < 1.2), loose = S.haul.holds - H.lines.filter(L => L.kind === 'stake').length; sfx('cityHaul'); env.shake(.55); dust(X.x, X.z, 3, 24); const s = S.haul.open + loose * S.haul.perCut + (with_ ? S.haul.onRope : 0); if (with_) env.toast(W.safe); jobs.push(() => { pull = Math.max(0, pull - dt / s); return pull > 0; }); yield* down(s, S.haul.mul, W.open); B.tie('tower', 4); tower.t = 0;
    for (let i = 0; i < S.haul.holds; i++) if (!H.lines.some(L => L.kind === 'stake' && L.i === i)) { stake(i); yield* wait(.55); }
  }

  // ---- what next ----
  const run = (gen, name) => { H.act = { gen, name }; }, clean = () => { for (const q of B.E) q.reach = null; for (const L of H.lines) { L.cord.hot = 0; L.sign?.stop(); L.sign = null; } aim.breath = aim.hot = 0; aim.thick = 1; if (fence) { for (const l of fence.L) { l.m.removeFromParent(); l.m.material.dispose(); } fence.geo.dispose(); fence = null; pull = 0; } H.exposed = 0; aim.sag = aim.limp = 0; }, interrupt = (gen, name) => { clean(); run(gen, name); };
  let turn = 0; function choose() {
    if (H.phase === 3) { if (!tower) return run(climb(), 'climb'); if (tower.t >= S.haul.every - S.haul.beat * 3) return run(haul(), 'haul'); if (tower.t > S.haul.every - S.haul.beat * 3 - 2.6) return run(wait(.3), 'wait'); turn++; return run(turn % 3 === 2 ? slip(1) : whips(), turn % 3 === 2 ? 'Q' : 'whip'); }
    if (spent < H.phase && H.phase === 2) { spent = 2; return run(grab(), 'grab'); }
    const bait = H.loose.filter(o => o.bait && !o.mine && o.age > S.loose.wait).sort((a, b) => far(a.x, a.z, X.x, X.z) - far(b.x, b.z, X.x, X.z))[0]; if (bait && tidyAt <= 0) return run(tidy(bait), 'tidy');
    if (rested) { rested = false; if (tiedFolk().length && turn % 5 !== 4) { turn++; return run(cinch(), 'E'); } if (H.phase === 2 && fastAt <= 0) { fastAt = S.fast.every; return run(fast(), 'R'); } turn++; if (H.phase === 2 && turn % 4 === 1 && H.things.some(o => o.held)) return run(cinch(), 'E'); if (H.phase === 2 && turn % 7 === 6 && H.things.filter(o => o.held).length < 2) return run(grab(), 'grab'); if (turn % 3 === 0 && !shadows.length) return run(halves(), 'W'); return run(slip(), 'Q'); } rested = true; run(roam(ph(S.rest)), 'roam');
  }
  let rested = false; function* intro() { B.below = -4.6; B.tie('cinch'); aim.size = 1; sfx('hitchCreak'); env.sfx('boss'); let t = 0; while (t < 1.5) { t += dt; const k = Math.min(1, t / 1.4); B.below = -4.6 * (1 - k * k * (3 - 2 * k)); if (Math.random() < .4) dust(X.x, X.z, 2.2, 2); env.shake(.06); yield; } B.below = 0; env.banner(W.rise); B.tie('rest', 4); sfx('hitchBreath'); shocks.add(X.x, X.z, 1, 6, .7, '#ffb08a', .9); yield* wait(1); H.state = 'fight'; bar();
    if (H.phase > 1) return; yield* slip(1, true); t = 0; while (t < 7 && tiedFolk().length) { t += dt; yield; } yield* cinch(true); }
  const bar = () => env.bar?.(e, 'Lv ' + S.level + '  ·  ' + S.name, S.phases);

  // ---- the end: he lets go of everything, one line after another ----
  function* rest() {
    clean(); marks.clear(); env.bar?.(null); B.tie('bow', 1.6); aim.limp = 1; aim.sag = .5; B.slideBy = .004; B.spinBy = 0; const all = [...H.lines]; for (const s of shadows) s.s.gone = true; for (const o of H.things) o.held = null; yield* wait(.7); for (const L of all) { sfx('letGo'); drop(L, false); yield* wait(.34); } for (const c of tower?.up || []) { sfx('letGo'); c.len = 15; c.release(); for (let i = 0; i < c.nodes; i++) { const k = i * 3; c.O[k] -= .10 + .05 * Math.random(); c.O[k + 2] -= .06 * (tower.up.indexOf(c) - 1); } yield* wait(.5); } env.toast(W.rest); yield* wait(.6); sfx('lastNote'); B.shineBy = 2.2; H.state = 'resting'; yield* wait(2.2);
  }
  H.redAt = (x, z) => { const o = onLine(x, z, ra, rb); return [o.x, o.z]; };                    // the nearest spot on the red rope
  H.finish = () => { if (resting) return; resting = true; H.hp = e.hp = 1; H.state = 'letting go'; reached.delete(hero || S); run((function* () { yield* rest(); H.end(true); })(), 'rest'); };
  // nobody is fighting anymore: as long as his parts counted as enemies nearby, no story could go on in this court
  const gone = () => { for (const q of [...H.parts.map(o => o.p), e]) { const i = env.enemies.indexOf(q); if (i >= 0) env.enemies.splice(i, 1); } };
  H.end = (won, pause = 0) => { if (H.over) return; H.over = true; gone(); marks.clear(); env.bar?.(null); if (won !== true) { clean(); if (won === false) reached.set(hero || S, H.phase); H.act = null; for (const L of [...H.lines]) drop(L, false); for (const s of shadows) s.s.gone = true; B.tie('bow', 3); aim.limp = 1; } if (st.target?.giantPart) st.target = null; const go = () => { S.done?.(won); if (won !== true) H.dispose(); }; pause ? setTimeout(go, pause) : go(); };
  H.undo = () => { H.state = 'undone'; B.tie('undone', 1.3); B.slideBy = 0; aim.limp = 1; B.shineBy = 0; sfx('letGo'); };                                        // "It comes undone like a shoelace."
  H.run = (name, ...a) => { clean(); marks.clear(); run({ Q: slip, W: halves, E: cinch, R: fast, whip: whips, grab, climb, haul, down: () => down(4, 1.5) }[name](...a), name); };   // tests

  H.update = d => {
    if (H.gone) return; dt = Math.min(d, .05); H.t += dt; const P = player.position; me.v = me.px === undefined ? 0 : far(P.x, P.z, me.px, me.pz) / dt; me.px = P.x; me.pz = P.z;
    if (!H.over) {
      for (const q of H.parts) q.take(); e.hp = Math.max(1, H.hp); H.exposed = Math.max(0, H.exposed - dt); e.exposed = 0; tidyAt -= dt; if (H.phase > 1 && H.act?.name !== 'R') fastAt -= dt; if (tower && H.act?.name !== 'haul') tower.t += dt; if (H.state === 'fight') { bar(); const n = 1 + S.phases.filter(p => H.hp / S.hp <= p).length; if (n > H.phase) { H.phase = n; turn = 0; if (n === 3) interrupt(climb(), 'climb'); } if (H.hp <= 0) H.finish(); }
      const all = env.targets?.() || [me]; if (H.state === 'fight' && all.every(t => far(t.x, t.z, CX, CZ) > S.radius + 9)) { away += dt; if (away > 3) return H.end(null); } else away = 0;
      if (H.act && H.act.gen.next().done) H.act = null; if (!H.act && H.state === 'fight') choose();
      if (H.state === 'fight') { deal(); for (const L of [...H.lines]) { L.age += dt; L.quiet = Math.max(0, L.quiet - dt); if (L.hot > 0) { L.hot = Math.max(0, L.hot - dt * 3); L.cord.hot = Math.max(L.hot, 0); } if (L.kind === 'you') hold(L); if (L.lasts && L.age > L.lasts) { if (L.s) L.s.gone = true; drop(L, false); } if (L.kind === 'mates') { const { who: a, mate: b } = L, q = far(a.x, a.z, b.x, b.z); if (q > S.friends.apart) { const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2; sfx('cinchPull'); for (const t of [a, b]) { hurt(t, S.friends.share); shove(t, mx - t.x, mz - t.z, q * .4); } } } }
        fencing(); if (!H.exposed) for (const t of targets()) { const q = far(t.x, t.z, X.x, X.z), m = S.keep * B.size; if (q < m && !t.jump) { const k = m / (q || 1); t.move(X.x + (t.x - X.x) * k, X.z + (t.z - X.z) * k); } } }
      late(); mend();
    } else if (H.act) { if (H.act.gen.next().done) H.act = null; }
    for (let i = jobs.length - 1; i >= 0; i--) if (!jobs[i]()) jobs.splice(i, 1);
    for (let i = yank.length - 1; i >= 0; i--) { const y = yank[i]; y.t += dt; const k = y.t / S.fast.up; y.q.lift?.(Math.max(.02, 4.2 * Math.sin(Math.min(1, k) * Math.PI) ** .7)); if (k >= 1) { y.q.lift?.(.02); hurt(y.q, S.fast.share); env.shake(.5); dust(y.q.x, y.q.z, 1, 8); sfx('vinSlam'); yank.splice(i, 1); } }
    for (let i = H.loose.length - 1; i >= 0; i--) { const o = H.loose[i]; o.age += dt; o.cord.update(dt); if (o.age > S.loose.life - 1) o.cord.r *= Math.exp(-dt * 4); if (o.age > S.loose.life && o.cord.r < .012 || o.age > 90 && o.age < 99) { o.cord.dispose(); H.loose.splice(i, 1); } else if (o.age >= 99) { o.cord.r *= Math.exp(-dt * 6); if (o.cord.r < .01) { o.cord.dispose(); H.loose.splice(i, 1); } } }
    for (const L of H.lines) L.cord.update(dt); for (const c of tower?.up || []) c.update(dt); carry(); layRope();
    for (const k of ['sag', 'limp', 'breath', 'size', 'thick']) B[k] += (aim[k] - B[k]) * Math.min(1, dt * (k === 'sag' ? 6 : 4)); held += (aim.hot - held) * Math.min(1, dt * 5); B.hot(held); B.x = X.x - CX; B.z = X.z - CZ; e.g.position.set(X.x, 0, X.z); B.update(dt, H.t); marks.update(dt); bits.update(dt); shocks.update(dt); skin.update(dt, env.camera, P, P.z < X.z + .5 && far(P.x, P.z, X.x, X.z) < 6); if (Math.random() < dt * .35 && !resting) sfx('hitchCreak');
  };
  H.frameScale = z => { const d = far(player.position.x, player.position.z, CX, CZ), k = H.gone || H.state === 'undone' ? 0 : 1 - T.MathUtils.smoothstep(d, S.radius, S.radius + 8); return T.MathUtils.lerp(z, Math.max(z, S.zoom), k) / z; }; H.lookout = () => H.gone || H.state === 'undone' ? 0 : S.north * clamp((player.position.z - X.z) / 7, -.5, 1);
  H.dispose = () => { if (H.gone) return; H.gone = true; H.over = true; clean(); marks.clear(); bits.dispose(); shocks.clear(); for (const L of H.lines) { L.arrow?.stop(); L.cord.dispose(); } for (const o of H.loose) o.cord.dispose(); for (const c of tower?.up || []) c.dispose(); for (const s of shadows) s.s.dispose(); for (const P of H.posts) solid(P, false); for (const q of [...H.parts.map(o => o.p), e]) { q.dead = 1; const i = env.enemies.indexOf(q); if (i >= 0) env.enemies.splice(i, 1); q.g.removeFromParent(); } red.dispose(); B.dispose(); root.removeFromParent(); player.position.y = Math.max(0, Math.min(.02, player.position.y)); };
  const from = reached.get(hero || S); if (from > 1) { H.phase = from; H.hp = S.hp * S.phases[from - 2]; e.hp = H.hp; } run(intro(), 'intro'); return H;
}
