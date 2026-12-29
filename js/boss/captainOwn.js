// THE NEW CAPTAIN'S OWN ATTACKS (switches `newCaptain` and `captainNear`, alone only), instead of the spin, the leap, the crew and the ghost ship. Every one has one answer:
//   cloth   Tablecloth Pull: get behind a candle     swing   Chain Swing: run in to him, or jump     silver   Silverware: keep moving
//   dark    Lights Out: watch the flames, step aside     thirty   The Thirty: stand where a place is empty
// js/boss/drownedCaptain.js stays his brain and asks here. Numbers: js/data/captainOwn.js. Looks: captainCandles, captainGhosts, captainFlames, captainWater. The sweep, the chop and the throw stay where they were.
//   W.pick(e, d) -> kind | null   W.begin(e, kind)   W.run(e, p, dt) true = he moves by himself   W.update(e, dt)   W.tick(dt)   W.waves   W.clear()   W.warm()
import * as THREE from 'three';
import { LOOK, OWN as M } from '../data/captainOwn.js';
import { cue } from './sculptMotion.js';
import { needTable, flameMesh, TABLE } from './captainCandles.js';
import { createGuests, createSilver } from './captainGhosts.js';
import { ABOVE, createDark, createSwing } from './captainFlames.js';
import { createCloth } from './captainWater.js';
import { inDark } from './captainDress.js';
import { FLASH } from '../data/blows.js';

const TAU = Math.PI * 2, hyp = Math.hypot, sat = v => Math.max(0, Math.min(1, v)), soft = v => (v = sat(v)) * v * (3 - 2 * v), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), sgn = v => v < 0 ? -1 : 1;
// for testing: &hisMove=cloth (swing, silver, dark, thirty, sweep, chop, throw) on a game link, and he does nothing else
const ONLY = typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('hisMove');
const AXES = [[0, 1], [0, -1], [1, 0], [-1, 0]];

export function createCaptainOwn({ env, N, props, dmg, rand, expose, room }) {
  const { scene, sfx } = env, st = env.st, P = () => env.player.position, air = () => env.high?.() ?? 0, seen = new Set(), cds = {}, waves = [], rows = [];
  const ph = e => Math.min(1, e.phase - 1), num = (v, e) => Array.isArray(v) ? v[ph(e)] : v, KIND = { cloth: 'cloth', swing: 'swing', silver: 'silver', dark: 'dark', thirty: 'thirty', W: 'cloth', E: 'silver', R: 'thirty' };
  let L = null, clock = 0, black = 0, blackTo = 0, blackFast = 1, body = null, cloth = null, cheer = null, taper = null; const hand = new THREE.Vector3(), v = new THREE.Vector3(), v2 = new THREE.Vector3(), q = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1), GOLD = new THREE.Color(1.3, .75, .28), SEA = new THREE.Color(.45, 1.4, 1.35);
  // everything one sees, made once, behind the loading screen
  function made() {
    if (L) return L; needTable(); L = { guests: createGuests(scene), silver: createSilver(scene), swing: createSwing(scene, props), dark: createDark(scene), cloth: createCloth(scene, M.cloth.half) };
    const g = new THREE.Group(), s = new THREE.Mesh(TABLE.candle_b, undefined), f = flameMesh(.34); needTable(() => { s.geometry = TABLE.candle_b; }); g.add(s, f); f.position.y = .40; s.scale.setScalar(.115); g.visible = false; g.userData.noOutline = s.userData.noOutline = true; scene.add(g); taper = { g, s, f }; props.candles?.ready(); taper.s.material = props.candles?.all[0]?.body.material || new THREE.MeshToonMaterial({ vertexColors: true }); return L;
  }
  const bone = (e, n) => e.mdl?.body.getObjectByName(n), handOf = (e, out, n = 'handR') => { const b = bone(e, n); return b ? b.getWorldPosition(out) : out.set(e.g.position.x, 3, e.g.position.z); };
  const splash = (x, z, n) => env.splash?.(x, z, n), hurts = (d, spec, x, z) => N.hurts(d, spec, x, z);
  // which way something rolls through the room: from him to you, straight along a wall, and with room to see it coming
  function way(e, side) { const p = P(), dx = p.x - e.g.position.x, dz = p.z - e.g.position.z, l = hyp(dx, dz) || 1; let best = null, top = -99; for (const [a, b] of AXES) { let k = (dx * a + dz * b) / l * 6 + Math.min(12, (p.x - room.x) * a + (p.z - room.z) * b + 17) * .5; if (side) k = -Math.abs(dx * a + dz * b) / l * 6 + Math.min(20, (p.x - room.x) * a + (p.z - room.z) * b + 17) * .5; if (k > top) { top = k; best = [a, b]; } } return best; }
  const along = (x, z, u) => (x - room.x) * u[0] + (z - room.z) * u[1], across = (x, z, u) => (x - room.x) * u[1] - (z - room.z) * u[0], place = (s, c, u) => [room.x + u[0] * s + u[1] * c, room.z + u[1] * s - u[0] * c];
  function done(e, open) { e.act = null; e.face = null; e.gcd = open ? .1 : .4; if (!open) cue(e, null); }

  const BEGIN = {
    cloth(e, m) {
      const u = way(e), p = P(), spots = [], him = e.g.position; for (let i = 0; i < m.candles; i++) for (let t = 0; t < 90; t++) {
        const near = !i, s = near ? along(p.x, p.z, u) + rand(-1.6, 1.2) : rand(-12.5, 12), c = near ? across(p.x, p.z, u) + sgn(rand(-1, 1)) * rand(1.7, 3.2) : rand(-13.5, 13.5), [x, z] = place(s, c, u), [x2, z2] = place(s + 1.9, c, u);
        if (!env.canStand(x, z) || !env.canStand(x2, z2) || Math.abs(x - room.x) > 14.5 || Math.abs(z - room.z) > 14.5 || spots.some(o => hyp(o.x - x, o.z - z) < 5) || hyp(x - p.x, z - p.z) < 1.6 || hyp(x - him.x, z - him.z) < 2.6 || props.columns.some(o => hyp(o.x - x, o.z - z) < 3)) continue; spots.push({ x, z }); break; }
      cue(e, 'W', m.delay); sfx('seaPull', { volume: .8 }); return { spots, cols: [], u, wind: m.delay };
    },
    swing(e, m) {
      const wind = m.wind + (seen.has('swing') ? 0 : m.slow), at = e.g.position, to = { x: room.x + Math.max(-m.stand, Math.min(m.stand, at.x - room.x)), z: room.z + Math.max(-m.stand, Math.min(m.stand, at.z - room.z)) }; cue(e, 'whirl', wind); sfx('chainLift'); L.swing.hook();
      const mk = N.marks, far = mk.add({ shape: 'ring', x: to.x, z: to.z, r: m.out + .8, inner: m.inner, wind, stay: m.turn * num(m.turns, e) - .2 }), safe = mk.add({ shape: 'safe', x: to.x, z: to.z, r: m.inner - .15, wind, stay: m.turn * num(m.turns, e) }); return { wind, to, turns: num(m.turns, e), marks: [far, safe], face0: e.g.rotation.y };
    },
    silver(e, m) { cue(e, 'silver', m.first); sfx('chainLift', { volume: .5, pitch: 1.7 }); const n = num(m.count, e); return { wind: m.first, list: Array.from({ length: n }, (_, i) => ({ i, slot: i % 2 ? n - 1 - (i >> 1) : i >> 1, at: m.first + i * m.gap, stage: 'hang', p: new THREE.Vector3(), q: new THREE.Quaternion(), to: new THREE.Vector3(), dir: new THREE.Vector3() })), n, side: rand(0, 1) < .5 ? 1 : -1 }; },
    dark(e, m) { cue(e, 'pinch', m.pinch); return { wind: m.pinch, n: 0, dir: rand(0, 1) < .5 ? 1 : -1, from: new THREE.Vector3(room.x, 1.9, room.z + 7) }; },
    thirty(e, m) { cue(e, 'serve', m.rows[0]); env.banner?.('The Thirty'); sfx('seaPull', { volume: .5 }); const first = way(e), side = way(e, true); return { wind: m.rows[0], knock: 0, rows: m.rows.map((at, i) => ({ at, u: i === 1 ? side : first, i, on: false })) }; },
  };
  function begin(e, key) {
    made(); const kind = KIND[key], m = M[kind], a = e.act = { kind, own: true, t: 0, m, ...BEGIN[kind](e, m) }; e.face = e.g.rotation.y; cds[kind] = m.cooldown ?? 99; N.say(kind, m.say); if (!seen.has(kind)) { seen.add(kind); env.first?.(kind); } return a;
  }
  function turn(e, dt, rate) { const p = P(), d = wrap(Math.atan2(p.x - e.g.position.x, p.z - e.g.position.z) - e.face), s = rate * Math.PI / 180 * dt; e.face += Math.max(-s, Math.min(s, d)); }

  const RUN = {
    // ---------- the tablecloth ----------
    cloth(e, p, a, m, dt) {
      if (a.t < 1.0) turn(e, dt, 160); while (a.cols.length < a.spots.length && a.t > .35 + a.cols.length * m.stagger) { const s = a.spots[a.cols.length]; a.cols.push(props.column(s.x, s.z, .85, m.rise)); }
      cloth = { x: p.x + Math.sin(e.face) * .9, z: p.z + Math.cos(e.face) * .9, reach: soft(a.t / m.spread) ** 1.3, tight: soft((a.t - m.spread) / .9), gone: -99, dim: 1, dir: a.u }; if (!a.grab && a.t > m.delay * .56) { a.grab = true; sfx('climb', { volume: .6 }); env.shake(.08); }
      if (!a.go && a.t >= m.delay) { a.go = true; sfx('wave'); sfx('seaTake'); sfx('spin', { pitch: .7 }); env.shake(.34); splash(p.x, p.z, 24); const w = { s: -m.half, u: a.u, hit: false, k: 0, cols: a.cols }; waves.push(w); for (const c of props.columns) if (c.life === Infinity) c.life = c.t + m.half * 2 / m.speed + m.linger; }
      if (a.t < m.delay + .55) return false;
      // you hide behind a candle: he runs around until it stands between you and him, and throws. He never learns
      if (!a.line) { a.line = true; const pp = P(), c = props.columns.filter(c => !c.gone).sort((q, s) => hyp(q.x - pp.x, q.z - pp.z) - hyp(s.x - pp.x, s.z - pp.z))[0], g = c && hyp(c.x - pp.x, c.z - pp.z); if (g < m.hides) { for (let r = 6; r > 3 && !a.goal; r -= .5) { const x = c.x + (c.x - pp.x) / g * r, z = c.z + (c.z - pp.z) / g * r; if (env.canStand(x, z)) a.goal = { x, z }; } if (a.goal && hyp(a.goal.x - p.x, a.goal.z - p.z) > .8) cue(e, 'rush'); else a.goal = null; } }
      if (a.goal && a.t < m.delay + .55 + m.runs) { const dx = a.goal.x - p.x, dz = a.goal.z - p.z, d = hyp(dx, dz), k = Math.min(d, m.run * dt), nx = p.x + dx / d * k, nz = p.z + dz / d * k; if (d > .3 && env.canStand(nx, nz)) { e.face = Math.atan2(dx, dz); p.x = nx; p.z = nz; return true; } }
      { e.act = null; e.face = null; e.gcd = m.after; } return false;
    },
    // ---------- the anchor around the room ----------
    swing(e, p, a, m, dt) {
      const left = a.wind - a.t, dx = a.to.x - p.x, dz = a.to.z - p.z, d = hyp(dx, dz); let moves = false; if (left > .15 && d > .05) { const s = Math.min(d, m.stride * dt); p.x += dx / d * s; p.z += dz / d * s; moves = d > .3; } if (a.t < .5) turn(e, dt, 200);
      if (left < FLASH.before && !a.told) { a.told = true; N.flash(e); }
      if (a.t < a.wind) return false; const s = a.t - a.wind; if (!a.off) { a.off = true; if (e.anchor) e.anchor.visible = false; sfx('chainThrow'); a.x = p.x; a.z = p.z; a.was = -Math.PI / 2; }
      const full = a.turns * m.turn, out = soft(s / m.runOut), home = soft((s - full + .18) / .30), r = (1.8 + (m.out - 1.8) * out) * (1 - home) + 1.6 * home, ang = -Math.PI / 2 + TAU * s / m.turn, y = 2.9 + (m.low - 2.9) * out * (1 - home) - .5 * home;
      handOf(e, hand); L.swing.frame(hand, a.x, a.z, env.groundY(a.x, a.z), { r, y, angle: ang + e.face, trail: Math.min(sat(s * 3), 1 - home) }, dt);
      if (Math.floor(s / m.turn * 2) !== a.beat) { a.beat = Math.floor(s / m.turn * 2); sfx('spin', { pitch: .62, volume: .9 }); sfx('wakeFire', { volume: .25 }); env.shake(.08); } if ((a.spark = (a.spark || 0) + dt) > .10) { a.spark = 0; env.sparks?.(L.swing.at.x, L.swing.at.y, L.swing.at.z, GOLD, 6); }
      // did it pass somebody in this picture?
      const swept = (x, z) => { const b = Math.atan2(x - a.x, z - a.z) - e.face, w = ang - a.was; let k = (b - a.was) % TAU; if (k < 0) k += TAU; return k <= w; }, pp = P(), pd = hyp(pp.x - a.x, pp.z - a.z);
      if (home < .5) { if (pd > m.inner && pd < r + m.thick && swept(pp.x, pp.z) && air() < m.clear) hurts(m.damage, m, a.x, a.z); for (const c of props.columns) { const cd = hyp(c.x - a.x, c.z - a.z); if (!c.gone && cd > 2 && cd < r + 1 && swept(c.x, c.z)) { props.crumble(c, c.z - a.z, -(c.x - a.x)); env.shake(.2); } } }
      a.was = ang; if (s < full) return moves;
      L.swing.hide(); if (e.anchor) e.anchor.visible = true; cue(e, 'caught', .42); sfx('chainCatch'); a.kind = 'rest'; a.t = 0; a.open = num(m.open, e); a.thud = .42; for (const k of a.marks) k.stop?.(); expose(a.open + .3); return false;
    },
    // he hangs on his anchor and pants
    rest(e, p, a) { if (a.thud && a.t > a.thud) { a.thud = 0; sfx('handSlam'); env.shake(.25); splash(p.x, p.z, 8); } if (a.t >= a.open) done(e, true); return false; },
    // ---------- knives and forks ----------
    silver(e, p, a, m, dt) { if (a.t < a.list[a.n - 1].at) turn(e, dt, 90); if (a.t >= a.list[a.n - 1].at + m.after) { fly.push(...a.list.filter(k => k.stage !== 'gone')); done(e); } else pieces(a.list, e, dt); return false; },
    // ---------- lights out ----------
    dark(e, p, a, m, dt) {
      const pp = P(), x = p.x, z = p.z; if (a.stage === undefined) {
        turn(e, dt, 160); handOf(e, v2, 'handL'); const k = soft(a.t / .78); taper.g.visible = true; v.lerpVectors(a.from, v2, k); v.y += 1.5 * k * (1 - k) * 4 * .5 + (1 - k) * 0; v.y -= .10 + .2 * k; taper.g.position.copy(v); taper.f.material.uniforms.t.value += dt; taper.f.material.uniforms.lit.value = a.t < m.pinch ? 1 : 0; if (!a.took) { a.took = true; sfx('lampFlick', { volume: .8 }); taper.f.material.uniforms.gone.value = 1; }
        if (a.t >= m.pinch) { sfx('lampOut'); sfx('fireOut', { volume: .35 }); blackTo = m.black; blackFast = 1 / m.fall; N.starOver(ABOVE + 2); a.stage = 'gone'; a.s = 0; } return false; }
      a.s += dt; const s = a.s; if (a.stage === 'gone') { taper.g.position.y -= dt * 3 * s; if (s > .5) taper.g.visible = false; if (s < m.wait + m.fall) return false; round(a, p); }
      if (a.stage === 'circle') {
        const T = num(m.circle, e); a.th += a.dir * m.speed / Math.max(4, a.r) * dt; a.r += Math.max(-9 * dt, Math.min(9 * dt, m.far - a.r)); let nx = pp.x + Math.sin(a.th) * a.r, nz = pp.z + Math.cos(a.th) * a.r; const l = hyp(nx - x, nz - z), most = (m.speed + 5) * dt; if (l > most) { nx = x + (nx - x) / l * most; nz = z + (nz - z) / l * most; }
        if (env.canStand(nx, nz) && Math.max(Math.abs(nx - room.x), Math.abs(nz - room.z)) < 15.4) { e.face = Math.atan2(nx - x, nz - z); p.x = nx; p.z = nz; a.stuck = 0; } else if ((a.stuck = (a.stuck || 0) + 1) === 1) { a.dir *= -1; } else { a.r = Math.max(4.5, a.r - 6 * dt); a.th = Math.atan2(x - pp.x, z - pp.z) + a.dir * .1; }
        if ((a.foot = (a.foot || 0) + dt) > .24) { a.foot = 0; sfx('land', { volume: .35, pitch: 1.2 }); } if (s > T && hyp(x - pp.x, z - pp.z) > 5 || s > T + .8) { a.stage = 'still'; a.s = 0; cue(e, null); sfx('wakeFire', { volume: .5 }); } return true; }
      if (a.stage === 'still') { e.face = Math.atan2(pp.x - x, pp.z - z); if (!a.told && s > m.still - FLASH.before) { a.told = true; N.flash(e); sfx('comboReady', { volume: 1 }); } if (s >= m.still) { a.stage = 'rush'; a.s = 0; a.hit = a.cut = false; a.fx = Math.sin(e.face); a.fz = Math.cos(e.face); a.len = hyp(pp.x - x, pp.z - z) + m.past; a.gone = 0; cue(e, 'rush'); sfx('spin', { pitch: .8 }); sfx('roar', { volume: .35 }); } return false; }
      if (a.stage === 'rush') {
        const step = m.rush * dt, nx = x + a.fx * step, nz = z + a.fz * step, left = (pp.x - x) * a.fx + (pp.z - z) * a.fz, side = Math.abs((pp.x - x) * a.fz - (pp.z - z) * a.fx); a.gone += step; if (!a.cut && left < m.rush * .28 + 1.4) { a.cut = true; cue(e, 'cut', .28); sfx('spin'); }
        if (!a.hit && left < 1.9 && left > -1.2 && side < m.wide / 2 + .55) { a.hit = true; hurts(m.damage, m, x - a.fx, z - a.fz); env.shake(.3); } const ok = env.canStand(nx, nz); if (ok) { p.x = nx; p.z = nz; } if (a.gone >= a.len || !ok) { a.n++; a.stage = 'out'; a.s = 0; } return ok; }
      if (a.stage === 'out') { if (s < .42) return false; if (a.n < m.runs) { round(a, p, e); return false; } blackTo = 0; blackFast = 2.4; N.starOver(0); sfx('lampOn'); cue(e, 'caught', .42); a.kind = 'rest'; a.t = 0; a.open = m.open; a.thud = .42; expose(m.open + .3); }
      return false;
    },
    // ---------- his guests ----------
    thirty(e, p, a, m, dt) {
      if (a.t < 2.2) turn(e, dt, 120); if (a.knock < 3 && a.t > .53 + a.knock * .4) { a.knock++; sfx('handSlam', { volume: 1, pitch: .8 + a.knock * .06 }); env.shake(.16); splash(p.x, p.z, 6); }
      for (const r of a.rows) if (!r.on && a.t >= r.at - m.appear) { r.on = true; row(r, m); }
      if (a.t < m.rows[2] + m.after) return false; e.act = null; e.face = null; cue(e, 'salute'); expose(3.2); e.gcd = 3.4; N.say('cheer', 'He drinks with his guests. Cut him down'); sfx('guestsCheer'); cheer = { t: 0, x: p.x, z: p.z }; return false;
    },
  };
  function round(a, p, e) { const pp = P(); a.stage = 'circle'; a.s = 0; a.told = false; a.dir = a.n ? -a.dir : a.dir; a.th = Math.atan2(p.x - pp.x, p.z - pp.z); a.r = Math.max(2.5, hyp(p.x - pp.x, p.z - pp.z)); cue(body, 'rush'); }

  // ---------- silver in the air. It flies on when he is already doing something else ----------
  const fly = [];
  function pieces(list, e, dt) {
    const m = M.silver, pp = P(), t = e?.act?.kind === 'silver' ? e.act.t : 99; for (const k of list) {
      if (k.stage === 'hang' || k.stage === 'aim') {
        const n = e.act.n, f = e.act, an = n > 1 ? (k.slot / (n - 1) - .5) * 2 * 1.15 * f.side : 0, c = Math.cos(e.face), s = Math.sin(e.face), sx = Math.sin(an) * m.fan[0], up = m.fan[2] + Math.cos(an) * m.fan[1] + .10 * Math.sin(clock * 2.2 + k.i), born = m.up + k.i * m.step, g = soft((t - born) / .35); k.p.set(e.g.position.x + sx * c - s * 1.1, env.groundY(e.g.position.x, e.g.position.z) + up, e.g.position.z - sx * s - c * 1.1);
        if (k.stage === 'hang') { v.set(pp.x, 1, pp.z); if (t >= k.at - m.aim) { k.stage = 'aim'; k.to.set(pp.x, env.groundY(pp.x, pp.z), pp.z); if (!env.canStand(pp.x, pp.z)) k.to.set(pp.x, 0, pp.z); k.wind = m.aim + hyp(k.p.x - pp.x, k.p.y, k.p.z - pp.z) / m.speed; N.marks.add({ shape: 'circle', x: k.to.x, z: k.to.z, r: m.reach, wind: k.wind }); sfx('cardTick', { volume: .9, pitch: 1.5 }); } } else v.copy(k.to);
        v.sub(k.p).normalize(); q.setFromUnitVectors(Z, v); k.q.slerp(q, 1 - Math.exp(-dt * 14)); if (g < 1) k.q.multiply(q.setFromAxisAngle(v2.set(1, 0, 0), (1 - g) * 2.4)); if (!k.rang && t > born) { k.rang = true; sfx('clinkHigh', { pitch: 1 + k.i * .06, volume: .5 }); }
        const back = k.stage === 'aim' ? soft((t - k.at + .16) / .16) * .45 : 0; k.p.addScaledVector(v, -back); L.silver.set(k.i, k.p, k.q, m.size * g, g, k.stage === 'aim' ? .5 + .5 * Math.sin(clock * 40) : 0); if (k.stage === 'aim' && t >= k.at) { k.stage = 'fly'; k.dir.copy(v); k.q.setFromUnitVectors(Z, v); k.life = 0; sfx('swing', { pitch: 1.5, volume: .8 }); } continue; }
      k.life += dt; if (k.stage === 'fly') { k.p.addScaledVector(k.dir, m.speed * dt); const tip = k.p.y + k.dir.y * .75 * m.size, near = (k.to.x - k.p.x) * k.dir.x + (k.to.z - k.p.z) * k.dir.z; if (!k.hit && near < 1.1) { k.hit = true; if (hyp(pp.x - k.to.x, pp.z - k.to.z) < m.reach + .1 && air() < 1.5) hurts(m.damage, m, k.p.x, k.p.z); } if (tip <= k.to.y + .02 || k.life > 2) { k.stage = 'stuck'; k.life = 0; sfx('clinkLow', { pitch: rand(.9, 1.1), volume: .7 }); env.sparks?.(k.to.x, .2, k.to.z, SEA, 7); env.shake(.05); } L.silver.set(k.i, k.p, k.q, m.size, 1, .35); continue; }
      const f = 1 - sat((k.life - m.stuck) / .5); q.setFromAxisAngle(v2.set(1, 0, 0), .12 * Math.sin(k.life * 38) * Math.exp(-k.life * 6)); v2.set(0, 0, 0); q.premultiply(k.q); L.silver.set(k.i, k.p, q, m.size, f, 0); if (f <= 0) k.stage = 'gone'; }
  }

  // ---------- a row of ten: they come up out of the floor at the wall, look at you, bow their heads, and run ----------
  function row(r, m) {
    const p = P(), w = m.half * 2 / m.seats, mine = Math.max(0, Math.min(m.seats - 1, Math.floor((across(p.x, p.z, r.u) + m.half) / w))), empty = new Set(); let g = mine + sgn(rand(-1, 1)) * (rand(0, 1) < .55 ? 1 : 2); if (g < 0 || g >= m.seats) g = 2 * mine - g; g = Math.max(0, Math.min(m.seats - 1, g)); if (g === mine) g = mine > 0 ? mine - 1 : 1; empty.add(g); while (empty.size < m.empty) { const k = Math.floor(rand(0, m.seats - .001)); if (Math.abs(k - g) > 3) empty.add(k); }
    const seats = [], free = []; for (let k = 0; k < m.seats; k++) (empty.has(k) ? free : seats).push((k + .5) * w - m.half); sfx('frostMist', { pitch: .8 }); sfx('seaPull', { volume: .4, pitch: 1.4 });
    // the floor shows the empty places, not the full ones: ten red lanes would drown the room
    const C = LOOK.mark, signs = free.map(c => { const [x, z] = place(-m.half, c, r.u); return N.marks.add({ shape: 'lane', x, z, len: m.half * 2, width: w * 2 - m.wide * 2 - .3, face: Math.atan2(r.u[0], r.u[1]), wind: m.appear, stay: 3, flat: true, color: C.safe, edge: C.safeEdge }); }); rows.push({ ...r, seats, signs, t: -m.appear, hit: false, m });
  }
  function rowsRun(dt) {
    const p = P(); for (let i = rows.length - 1; i >= 0; i--) {
      const r = rows[i], m = r.m; r.t += dt; const t = r.t, s = t < 0 ? -m.half + .6 - .9 * soft((t + .35) / .35) : -m.half - .3 + m.speed * t * Math.min(1, .55 + t * 1.6), yaw = Math.atan2(r.u[0], r.u[1]), born = t + m.appear; if (t >= 0 && !r.go) { r.go = true; sfx('wave', { pitch: 1.3 }); sfx('ghostRush'); env.shake(.16); }
      r.seats.forEach((c, k) => { const late = .03 * ((k * 7) % 10), up = soft((born - late) / .55), end = sat((m.half + .4 - s) / 2.2), [x, z] = place(s, c, r.u); L.guests.set(r.i * 10 + k, x, env.groundY(x, z) + (t < 0 ? -.5 * (1 - up) : .1) + .07 * Math.sin(clock * 3 + k * 1.9), z, yaw + (t < 0 ? .22 * Math.sin(clock * 1.4 + k * 2.3) * (1 - sat((t + .7) * 2)) : 0), { size: m.size, lean: t < 0 ? -.14 * soft((t + .6) / .5) : .20 * sat(t * 4) - .02, seen: Math.min(up, end), hot: t < 0 ? .25 * sat((t + .3) * 5) : .18, long: t < 0 ? 1 : 1 + .30 * sat(t * 3) }); });
      if (t > 0 && !r.hit && Math.abs(along(p.x, p.z, r.u) - s) < m.deep) { const c = across(p.x, p.z, r.u); if (r.seats.some(q => Math.abs(q - c) < m.wide)) { r.hit = true; const [x, z] = place(s - 1, c, r.u); hurts(m.damage, m, x, z); } }
      if (r.signs && s > along(p.x, p.z, r.u) + 1.5) { for (const k of r.signs) k.stop(); r.signs = null; }
      if (s > m.half + .4) { r.seats.forEach((c, k) => L.guests.set(r.i * 10 + k, 0, -60, 0, 0, { seen: 0 })); rows.splice(i, 1); } }
  }
  // they stand around him and lift their cups, for as long as he stands there
  function toast(dt) { const m = M.thirty; cheer.t += dt; const t = cheer.t; for (let i = 0; i < 30; i++) { const ring = i % 2, a = i / 30 * TAU + .1, r = m.cheer + ring * 1.7, late = .02 * i, up = soft((t - .15 - late) / .5), end = 1 - soft((t - 2.7 - late * .6) / .55), x = cheer.x + Math.sin(a) * r, z = cheer.z + Math.cos(a) * r, k = Math.max(Math.abs(x - room.x), Math.abs(z - room.z)) < 16.4; L.guests.set(i, x, env.groundY(x, z) - .4 * (1 - up) + .10 * Math.max(0, Math.sin(clock * 5 + i)) * up, z, a + Math.PI, { size: m.size, seen: k ? Math.min(up, end) * .8 : 0 }, true); } if (t > 4) { cheer = null; L.guests.hide(); } }

  function update(e, dt) {
    clock += dt; body = e || body; if (!L) return; const m = M.cloth, p = P(); L.guests.tick(dt); L.silver.tick(dt); L.swing.burnOut(e?.act?.kind === 'swing' ? 0 : dt); if (!e) { if (rows.length || fly.length || waves.length || black > 0 || cheer || cloth || L.swing.meshes[1].visible || taper.g.visible || body?.act?.own) { if (body) body.act = null; still(); } for (const c of props.columns) if (c.life > c.t + 1.2) c.life = c.t + 1.2; return; }
    // ---------- the wave ----------
    for (let i = waves.length - 1; i >= 0; i--) {
      const w = waves[i], was = w.s; w.s += m.speed * dt; w.k = Math.min(1, sat((w.s + m.half) / 3 + .15), sat((m.half + .2 - w.s) / 1.2)); L.cloth.wave(w.s, w.u, w.k, dt, props.columns.filter(c => !c.gone).map(c => { const b = w.s - along(c.x, c.z, w.u); return [across(c.x, c.z, w.u), .97 * soft((b + .7) / .8) * (1 - soft((b - 3.2) / 3))]; })); if (cloth) cloth.gone = w.s; const ps = along(p.x, p.z, w.u), pc = across(p.x, p.z, w.u);
      for (const c of props.columns) { const s = along(c.x, c.z, w.u); if (s > was && s <= w.s) { props.candles?.out(c); splash(c.x, c.z, 16); sfx('lampOut', { volume: .5, pitch: .8 }); } }
      if ((w.drop = (w.drop || 0) + dt) > .16) { w.drop = 0; const [x, z] = place(w.s + .8, pc + rand(-6, 6), w.u); splash(x, z, 8); }
      if (!w.hit && Math.abs(ps - w.s) < m.thick) { const safe = props.columns.some(c => { const k = ps - along(c.x, c.z, w.u); return !c.gone && k > 0 && k < m.back && Math.abs(pc - across(c.x, c.z, w.u)) < c.r + m.shadow; }); if (safe) w.hit = true; else { w.hit = true; if (hurts(m.damage, null, p.x - w.u[0], p.z - w.u[1])) env.push(w.u[0] * m.push, w.u[1] * m.push); } }
      if (w.s > m.half) { waves.splice(i, 1); cloth = null; } }
    if (cloth && !waves.length && e?.act?.kind !== 'cloth') { cloth.dim -= dt * 2; if (cloth.dim <= 0) cloth = null; } if (cloth) L.cloth.floor(cloth, dt); else if (!waves.length) L.cloth.hide();
    rowsRun(dt); if (cheer) toast(dt); for (let i = fly.length - 1; i >= 0; i--) if (fly[i].stage === 'gone') fly.splice(i, 1); if (fly.length) pieces(fly, null, dt); else if (e?.act?.kind !== 'silver') L.silver.hide();
    // ---------- the dark ----------
    black += Math.sign(blackTo - black) * Math.min(Math.abs(blackTo - black), blackFast * dt); if (e?.mdl) { const on = black > .02, n = Math.max(1, e.wicks || 7), at = v2.set(e.g.position.x, env.groundY(e.g.position.x, e.g.position.z) + 3.9, e.g.position.z); inDark(e.mdl.body, on ? ABOVE : 0, 1 + (M.dark.flare - 1) * black / M.dark.black * (1.25 - n * .05)); L.dark.frame(dt, black, p, at); } else L.dark.frame(dt, black);
  }
  // he is beaten in the middle of it: everything of his stops
  function still() { waves.length = rows.length = fly.length = 0; cloth = cheer = null; black = blackTo = 0; N.starOver(0); if (!L) return; L.cloth.hide(); L.guests.hide(); L.silver.hide(); L.swing.hide(true); L.dark.frame(0, 0); taper.g.visible = false; if (body?.mdl) inDark(body.mdl.body, 0, 1); if (body?.anchor) body.anchor.visible = true; }

  return {
    has: k => k in KIND, begin, waves, get black() { return black; }, get rows() { return rows; }, get flying() { return fly; },
    start(e) { made(); body = e; seen.clear(); still(); for (const k in M) if (M[k].cooldown) cds[k] = M[k].first ?? 0; cds.silver = M.silver.start; cds.dark = M.dark.first; cds.cloth = 15; },
    tick(e, dt) { for (const k in cds) if (k !== 'dark' || e.phase > 1) cds[k] -= dt; },
    only: ONLY, pick(e, d) { if (waves.length || rows.length) return null; if (ONLY) return cheer || fly.length || black > 0 ? null : ONLY === 'throw' ? 'Q' : ONLY; if (e.phase > 1 && cds.dark <= 0) return 'dark'; if (cds.cloth <= 0) return 'cloth'; if (cds.swing <= 0) return 'swing'; if (cds.silver <= 0) return 'silver'; return null; },
    run(e, p, dt) { const a = e.act; a.t += dt; return RUN[a.kind](e, p, a, a.m, dt); }, update, clear() { still(); },
    dangers: () => [...waves.filter(w => !w.hit && w.s < along(P().x, P().z, w.u)).map(w => { const [x, z] = place(w.s, across(P().x, P().z, w.u), w.u); return { key: w, x, z, sign: 'wave' }; }), ...rows.filter(r => !r.hit && r.t < 1.6).map(r => { const [x, z] = place(-r.m.half, across(P().x, P().z, r.u), r.u); return { key: r, x, z, sign: 'wave' }; })],
    // where to stand (for the pretend player, tools/open/keepfight.mjs)
    advice() { const p = P(), w = waves[0], r = rows.filter(r => !r.hit).sort((a, b) => b.t - a.t)[0], a = body?.act; if (r) { const m = r.m, w1 = m.half * 2 / m.seats, c = across(p.x, p.z, r.u); let best = null; for (let k = 0; k < m.seats; k++) { const s = (k + .5) * w1 - m.half; if (!r.seats.some(q => Math.abs(q - s) < .1) && (best === null || Math.abs(s - c) < Math.abs(best - c))) best = s; } const [x, z] = place(along(p.x, p.z, r.u), best, r.u); return { x, z, why: 'thirty' }; } const u = w ? w.u : a?.kind === 'cloth' ? a.u : null; if (u && !(w?.hit)) { const c = props.columns.filter(c => !c.gone).sort((q, s) => hyp(q.x - p.x, q.z - p.z) - hyp(s.x - p.x, s.z - p.z))[0]; if (c) return { x: c.x + u[0] * 1.55, z: c.z + u[1] * 1.55, why: 'cloth' }; } if (a?.kind === 'swing') return { x: a.to.x, z: a.to.z, why: 'swing', stop: 2.6 }; return null; },
    warm() { const l = made(), all = [...l.guests.meshes, ...l.silver.meshes, ...l.swing.meshes, ...l.cloth.meshes, l.dark.mesh, taper.g], was = all.map(o => [o.visible, o.position.y]); q.identity(); v.set(0, -60, 0); l.guests.set(0, 0, -60, 0, 0, {}); l.guests.set(0, 0, -60, 0, 0, {}, true); for (let i = 0; i < 5; i++) l.silver.set(i, v, q, 1, 1, 0); for (const o of all) { o.visible = true; if (o !== l.dark.mesh && !o.isInstancedMesh) o.position.y = -60; } l.swing.hook(); return () => { all.forEach((o, i) => { [o.visible, o.position.y] = was[i]; }); still(); }; },
  };
}
