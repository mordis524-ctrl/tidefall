// LIGHTS ON: six street lamps drop out of the dark in a ring. Linnet runs around with her lighting pole. Lamp forty hates her.
import { back, bump, frac, hash, mix, out3, sat, seg, smooth } from '../paint.js';
const N = 6, RING = 5.1, TAU = Math.PI * 2;
export default K => {
  const C = K.F.colors, T = K.T, lamps = [], spot = i => { const a = -.55 - i / N * TAU; return [Math.sin(a) * RING, Math.cos(a) * RING, a]; };
  const pool = K.mark(8.6, `vec3 sum = vec3(0.); float cover = 0., w = tex(p * .045).r; for (int i = 0; i < 6; i++) { float q = -.55 - float(i) * 1.0471976; vec2 s = vec2(sin(q), cos(q)) * 4.35; float on = i < 3 ? (i == 0 ? L1.x : i == 1 ? L1.y : L1.z) : (i == 3 ? L2.x : i == 4 ? L2.y : L2.z);
      float d = length(p - s) + (w - .5) * .7, f = 1. - smoothstep(.2, 3.5, d); sum += (mainC * f * .24 + hot * f * f * f * .075) * on; cover += f * on * .07; }
    float line = band(r + (w - .5) * .25, edge, .07) * (.55 + .45 * sin(a * 24. + t * .7)) * all, in_ = (1. - smoothstep(edge - 1.6, edge + .1, r)) * all;
    float star = pow(max(0., cos(a * 3. + .15)), 40.) * (1. - smoothstep(0., edge, r)) * all;
    return vec4(sum + hot * line * .34 + mainC * in_ * .09 + hot * star * .07, cover * .5 + line * .1);`, { L1: [0, 0, 0], L2: [0, 0, 0], all: 0, edge: 6.2 });
  const cones = K.shafts(N, C.main), bits = K.dots(170), linnet = K.person('linnet', { scale: 1.26 }), pole = K.sculpt(s => { s.cyl('#7a4b3c', [0, .55, 0], .035, 2.5); s.ring('#f2c566', [0, 1.85, 0], .1, .025); s.cone(['#f2c566', '#fff0b8'], [0, 1.95, 0], .07, .18); s.ball('+#ffb347', [0, 2.1, 0], [.09, .17, .09]); }); linnet.carry(pole, 'R', [0, 0, 0]);
  const satchel = K.sculpt(s => { s.box(['#8a4a2c', '#c9764a'], [.3, 0, -.05], [.2, .32, .38]); s.box('#f2c566', [.41, .02, -.05], [.03, .07, .1]); s.ring('#7a4b3c', [0, .18, 0], .31, .03, [1.2, .3, 0]); }); linnet.carry(satchel, 'spine', [0, .02, 0]);
  for (let i = 0; i < N; i++) { const h = K.piece('street_lamp'); lamps.push(h); }
  Promise.all(K.waits).then(() => lamps.forEach(h => h.traverse(o => { if (o.isMesh && o.material.name === 'glow') { o.material = o.material.clone(); o.material.color = h.glow = new T.Color(.05, .04, .1); } })));
  let fx = {}, trail = 0; const V = new T.Vector3();
  // where she is on her round: past each lamp at its moment, too far, back to the one that sulks
  function run(t, B) {
    const at = B.lamps, a0 = -.55, step = TAU / N; if (t < at[N - 1]) { let k; if (t < at[0]) k = (t - at[0]) / (at[1] - at[0]); else { k = N - 1; for (let i = 1; i < N; i++) if (t < at[i]) { k = i - 1 + (t - at[i - 1]) / (at[i] - at[i - 1]); break; } } return { a: a0 - k * step, dir: -1, run: 1 }; }
    const end = a0 - (N - 1) * step, over = .34, sulk = a0 - (B.sulk) * step; if (t < at[N - 1] + .16) return { a: end - over * out3(seg(t, at[N - 1], at[N - 1] + .16)), dir: -1, run: .4, skid: 1 };
    const k = smooth(seg(t, at[N - 1] + .22, B.kick - .22)); return { a: mix(end - over, sulk - .13, k), dir: 1, run: k > .02 && k < .98 ? 1 : 0, there: k >= .98 };
  }
  return {
    start(c) { fx = {}; trail = 0; linnet.g.visible = true; linnet.g.position.set(0, -9, 0); K.sfx('hush'); },
    update(t, dt, c) {
      const B = c.B, off = B.blow + c.P.last, end = c.f.seconds, lit = [0, 0, 0, 0, 0, 0], R = c.P.radius;
      lamps.forEach((h, i) => {
        const [x, z, a] = spot(i), fall = .12 + i * .08, land = fall + .3, k = seg(t, fall, land), gone = seg(t, off + .5 + i * .1, off + 1 + i * .1), sulks = i === B.sulk;
        const hit = t - land, kick = sulks ? t - B.kick : -1; h.visible = t > fall && gone < 1;
        h.position.set(x, mix(11, 0, k * k) + (hit > 0 ? Math.abs(Math.sin(hit * 13)) * .28 * Math.exp(-hit * 7) : 0) + gone * gone * 12, z); h.rotation.set(0, a + Math.PI / 2, kick > 0 ? .3 * Math.sin(kick * 26) * Math.exp(-kick * 5) : hit > 0 ? .07 * Math.sin(hit * 22) * Math.exp(-hit * 5) : 0); const sq = hit > 0 ? 1 - .2 * bump(hit / .16) : 1 + .25 * (k < 1 ? 1 : 0); h.scale.set(1, sq * (1 + gone * .5), 1);
        if (hit > 0 && !fx['d' + i]) { fx['d' + i] = 1; K.sfx('lamp'); K.feel({ shake: .07 }, x, z); for (let n = 0; n < 7; n++) { const q = n / 7 * TAU; bits.add({ at: [x + Math.sin(q) * .3, .15, z + Math.cos(q) * .3], v: [Math.sin(q) * 2.1, .6, Math.cos(q) * 2.1], drag: 3.5, life: .55, size: [.4, 1], color: [.42, .36, .55], shape: 'puff', alpha: .55 }); } }
        let on = t - (sulks ? B.kick : B.lamps[i]), g = on < 0 ? 0 : on < .1 ? on / .1 * 1.5 : 1 + .5 * Math.exp(-(on - .1) * 6) + .045 * Math.sin(t * 9 + i * 2);
        if (sulks && on < 0) { const f = t - B.lamps[i]; g = f > 0 && f < .5 ? (hash(Math.floor(f * 22)) > .5 ? .55 : .06) * (1 - f / .5) : 0; if (f > 0 && !fx.fizz) { fx.fizz = 1; K.sfx('fizz'); for (let n = 0; n < 5; n++) bits.add({ at: [x * .9, 2.6, z * .9], v: [K.rand() - .5, 1, 0], life: .7, wait: n * .07, size: [.25, .6], color: [.3, .3, .36], shape: 'puff', alpha: .7 }); } }
        const out = seg(t, off + i * .09, off + .22 + i * .09); g *= 1 - out; if (out > 0 && !fx['o' + i]) { fx['o' + i] = 1; K.sfx('lampOut', { n: i }); }
        if (on > 0 && !fx['l' + i]) { fx['l' + i] = 1; K.sfx(sulks ? 'allLit' : 'lit', { n: i }); const p = [x * .86, 2.7, z * .86]; for (let n = 0; n < 12; n++) { const q = n / 12 * TAU; bits.add({ at: p, v: [Math.sin(q) * 3.4, Math.cos(q) * 3.4, .6], drag: 4, life: .5, size: [.34, .1], color: C.hot, c2: C.main, shape: 'star', glow: .8, spin: 5 }); } bits.add({ at: p, life: .4, size: [1, 5 * (sulks ? 1.5 : 1)], color: C.main, shape: 'glow', glow: 1, alpha: .7 * K.soft }); if (!sulks) K.feel({ light: 28, color: '#ffb45a' }, x * .8, z * .8); }
        lit[i] = g; h.glow?.setRGB(mix(.05, 1.55, sat(g)), mix(.04, 1.1, sat(g)), mix(.1, .62, sat(g)));
        cones.set(i, x * .86, z * .86, 2.05, 2.85, sat(g) * .7);
        if (g > .6 && hash(i * 7 + Math.floor(t * 3)) > .9 && Math.floor(t * 3) !== fx['m' + i]) { fx['m' + i] = Math.floor(t * 3); bits.add({ at: [x * .86 + (K.rand() - .5) * 1.6, .8 + K.rand() * 1.6, z * .86 + (K.rand() - .5) * 1.6], v: [0, .25, 0], sway: 1.4, life: 2.2, size: .13, color: C.hot, shape: 'glow', glow: .9 }); }   // moths and dust
      });
      if (t >= B.kick && !fx.kick) { fx.kick = 1; K.sfx('kick'); K.feel({ shake: .22, punch: .03, hold: .04, light: 34, color: '#ffc878' }); }
      const all = seg(t, B.kick, B.kick + .35) * (1 - seg(t, off, off + .5)); pool.u.L1.value.set(lit[0], lit[1], lit[2]); pool.u.L2.value.set(lit[3], lit[4], lit[5]); pool.u.all.value = all; pool.u.edge.value = mix(R * .7, R, out3(seg(t, B.kick, B.kick + .4))); pool.at(t, K.fade); cones.done(t);
      // Linnet
      const r = run(Math.min(t, B.kick + .5), B), rad = RING + .72, away = seg(t, B.leave, B.leave + .8), p = linnet.g; p.visible = t > .42 && away < 1; let x = Math.sin(r.a) * rad, z = Math.cos(r.a) * rad, face = r.a + (r.dir < 0 ? -Math.PI / 2 : Math.PI / 2);
      if (r.there || t > B.kick - .25) { const [lx, lz] = spot(B.sulk); face = Math.atan2(lx - x, lz - z); } if (t > B.kick + .45) { const d = Math.atan2(Math.sin(-face), Math.cos(-face)); face += d * smooth(seg(t, B.kick + .45, B.kick + .7)); } if (away > 0) { const q = r.a, d = away * away * 7; x += Math.sin(q) * d; z += Math.cos(q) * d; face = q; }
      p.position.set(x, t > B.line && t < B.line + .7 ? Math.abs(Math.sin((t - B.line) * 9)) * .3 : 0, z); p.rotation.y = face; linnet.play(r.run || away > 0 ? 'run' : 'idle', away > 0 ? 1.7 : 2.5);
      const kick = t - (B.kick - .2), reach = t < B.lamps[N - 1] + .1 ? 1 : 0; pole.rotation.set(reach ? .1 : t < B.kick + .4 ? -.9 : .1, 0, reach ? -.14 : -.05); pole.visible = p.visible; satchel.visible = p.visible; if (p.visible && linnet.ready) { V.set(0, 2.15, 0).applyEuler(pole.rotation).add(pole.position).applyEuler(p.rotation).add(p.position); bits.add({ at: [V.x, V.y, V.z], life: .1, size: [.85, .8], color: C.main, shape: 'glow', glow: 1, alpha: .85 }); if (K.rand() < .3) bits.add({ at: [V.x, V.y, V.z], v: [K.rand() - .5, 1, K.rand() - .5], life: .5, size: [.12, .03], color: C.hot, shape: 'glow', glow: 1 }); }
      linnet.pose(r.skid ? { spine: [-.5, 0, 0], RA: [-.8, .9, .2], LA: [.9, .6, .2] } : kick > 0 && kick < .5 ? { spine: [-.35 * bump(kick / .5), 0, 0], RL: kick < .16 ? [-.1, -.8, -.7] : [-.1, -.35, 1], RK: kick < .16 ? [0, -.3, -1] : [0, -.1, 1], LA: [.9, .4, 0], RA: [-.7, .2, -.3] } : reach ? { RA: [-.5, .85, .35], RF: [-.35, 1, .3] } : t > B.kick + .5 && !away ? { LA: [.55, -.35, .1], LF: [-.5, -.35, .3], RA: [-.35, -.6, .3], RF: [-.2, .4, .8], head: [-.35, .1 * Math.sin(t * 5), 0] } : {}, 18);
      if (r.run && p.visible && (trail -= dt) < 0) { trail = .045; bits.add({ at: [x, .12, z], v: [0, .7, 0], life: .5, size: [.3, .85], color: [.5, .42, .5], shape: 'puff', alpha: .5 }); }
      if (t >= B.lamps[B.sulk] + .75 && !fx.come) { fx.come = 1; K.say('Come ON, forty!', { over: linnet, voice: 'linnet', seconds: .95 }); }
      if (t >= B.line && !fx.line) { fx.line = 1; K.hush(); K.say(c.f.line, { over: linnet, voice: 'linnet' }); }
      const dim = seg(t, 0, .3) * mix(.78, .3, seg(t, B.kick, B.kick + .6)) * (1 - seg(t, off + .3, off + 1.1)); K.dusk(dim, all > .5 ? [{ x: 0, z: 0, r: 8.5, k: 1 }] : [{ x: K.hero().x, z: K.hero().z, r: 1.6, k: .75 }, ...lit.map((g, i) => ({ x: spot(i)[0] * .85, z: spot(i)[1] * .85, r: 3, k: sat(g) * .95 })), { x, z, r: 1.4, k: .9 }]);
      K.world(sat((lit[0] + lit[1] + lit[2] + lit[3] + lit[5]) / 5) * .28, '#ffb066', 1.12); if (t < B.kick + .5) K.look(0, 0, mix(1, .93, seg(t, .1, .6)), .2);
    },
  };
};
