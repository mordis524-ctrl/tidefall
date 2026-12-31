// THE SOUL BOARD, its big moments: a soul joins, a memory goes in, a memory comes out again. Movement, light, sound, a shake in the controller.
//   const m = createMoments({ view, sound, words, rumble });  await m.join(id, partner)   await m.memory(id, row, cost, level, from)   await m.out(id, how many, level, to, landed)   await m.swap(id, row)   m.frame(dt)   m.busy
import * as T from 'three';
import { FLOAT, RING } from './scene.js';
const S = (a, b, x) => T.MathUtils.smoothstep(x, a, b), V = (x, y, z) => new T.Vector3(x, y, z), wait = 1e9;

export function createMoments({ view, sound, words, rumble, note }) {
  let run = null, fast = 1; const queue = [];
  // f(t) every frame; marks = [[second, what happens once], ...]
  const play = (dur, f, marks = []) => new Promise(done => { run = { t: 0, dur, f, marks: marks.slice().sort((a, b) => a[0] - b[0]), done }; });
  const splash = (o, c, n, up = 1.6) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = .25 + Math.random() * .9; view.dot({ x: o.x + Math.cos(a) * .12, y: .02, z: o.z + Math.sin(a) * .12, vx: Math.cos(a) * v, vz: Math.sin(a) * v * .7, vy: up * (.5 + Math.random()), g: 3.6, life: 1.5, size: .05 + Math.random() * .08, c: Math.random() < .35 ? [1, 1, 1] : c, a: 1 }); } };
  const pan = o => T.MathUtils.clamp((view.place(o.s.id).x / innerWidth - .5) * 1.4, -.8, .8);

  async function join(id, mates, after) {
    const o = view.list.get(id), c = view.glow(id), hex = o.mp.uniforms.uCol.value; void hex; o.lit = 0; o.face = 0; o.rise = 0; o.deep = 2.4; o.deepTo = 2.4; o.clear = o.next = 0; o.front = 2; const ts = view.threads.filter(t => (t.a === id || t.b === id)); for (const t of ts) { t.wait = true; t.grow = 0; }
    after(); view.whole(); view.softness = 1.7; view.night = .34; sound.play('hold'); for (const q of view.live()) if (q !== o) q.dimTo = .5;
    const from = V(o.x + 5.2, 8.2, o.z - 5.5), to = V(o.x, .04, o.z), head = V(0, 0, 0), tail = V(0, 0, 0), m = mates[0] != null ? note(mates[0]) : null;
    await play(6.2, t => {
      const f = S(1.15, 2.35, t) ** 1.5; if (t > 1.1 && t < 2.75) { head.lerpVectors(from, to, Math.min(1, f)); tail.lerpVectors(from, to, Math.max(0, f - .30 - .1 * f)); view.star(tail, head, null, t < 2.35 ? S(1.1, 1.3, t) * 1.5 : 1.5 * (1 - S(2.35, 2.7, t))); if (t < 2.35 && Math.random() < .8) view.dot({ x: head.x, y: head.y, z: head.z, vx: (Math.random() - .5) * .3, vy: .1, vz: 0, life: .8, size: .06 + Math.random() * .06, c: [1, .95, .85], a: 1 }); } else view.star(tail, head, null, 0);
      if (t > 2.35) { const k = t - 2.35; o.lit = S(0, .95, k); o.face = S(.45, 1.35, k); o.rise = S(.5, 2.6, k); }
      for (const [i, h] of ts.entries()) { const q = S(3.55 + i * .35, 4.7 + i * .35, t); h.grow = h.a === id ? q : q; }
    }, [[1.1, () => sound.play('fall', { pan: pan(o) })],
      [2.35, () => { view.night = 1.25; view.ring(o.x, o.z, 2.6); splash(o, c, 74, 2.3); o.hot = 1.9; view.nudge(.55); o.deepTo = view.deepOf(0); rumble(.75, .6, 260); sound.play('light', { n: note(id), m, pan: pan(o) }); words.joined(o.s); }],
      [2.62, () => view.ring(o.x, o.z, 1.3)], [3.1, () => { view.night = 1; view.ring(o.x, o.z, .8); }], [3.5, () => { for (const h of ts) { h.wait = false; } view.show(after.state()); if (ts.length) sound.play('thread', { m: m ?? note(id) }); }], [4.75, () => { for (const h of ts) for (const q of [h.a, h.b]) { const p = view.list.get(q); p.hot = Math.max(p.hot, .8); view.ring(p.x, p.z, .7); } if (ts.length) rumble(.2, .4, 120); }]]);
    o.rise = 1; o.lit = o.face = 1; for (const h of ts) h.grow = 1; view.softness = 3.2;
  }

  async function memory(id, row, cost, level, from) {
    const o = view.list.get(id), c = view.glow(id), a = Array.from({ length: cost }, (_, i) => { const p = view.unproject(from.x, from.y, o.z + 1.2 + i * .05); return { p, d: view.dot({ x: p.x, y: p.y, z: p.z, life: wait, size: .56, kind: 1, c: [1, .93, .78], a: 0 }) }; });
    const apart = Math.min(.46, 1.5 / cost), hang = i => V(o.x + 1.04 + (cost > 4 ? (i & 1) * .26 : i * .10), FLOAT - .12 + i * apart, o.z + .45), gap = Math.min(.20, .9 / cost), fall0 = .72, hit = fall0 + (cost - 1) * gap + .42; o.next = view.clearOf(level); o.front = -.3; let landed = 0;
    await play(hit + 2.2, t => {
      a.forEach((q, i) => { const g = S(i * .06, .55 + i * .06, t), h = hang(i), d = q.d, t0 = fall0 + i * gap, f = Math.max(0, t - t0); if (landed > i) return; d.a = S(0, .15, t); if (f <= 0) { d.x = T.MathUtils.lerp(q.p.x, h.x, g); d.y = T.MathUtils.lerp(q.p.y, h.y, g) + Math.sin(g * Math.PI) * .5; d.z = T.MathUtils.lerp(q.p.z, h.z, g); d.size = .56 + .05 * Math.sin(t * 9); if (Math.random() < .5) view.dot({ x: d.x, y: d.y, z: d.z, vy: -.1, life: .5, size: .05, c: [1, .93, .78], a: .8 }); }
        else { const k = Math.min(1, f / .42); d.x = T.MathUtils.lerp(h.x, o.x, k ** 2.4); d.y = h.y + .30 * k - (h.y + .28) * k ** 1.25; d.z = T.MathUtils.lerp(h.z, o.z + .25, k); if (k >= 1) { d.dead = true; landed = i + 1; splash({ x: o.x, z: o.z + .2 }, [1, .93, .78], 12, 1.2); view.ring(o.x, o.z + .1, .8 + i * .5); sound.play('drop', { k: i }); rumble(.15, .3, 60); } } });
      o.front = -.3 + 1.7 * S(hit, hit + 1.55, t) ** .8;
    }, [[0, () => sound.play('lift', { k: level, of: cost })], [hit + .02, () => { o.hot = 1.1 + level * .3; view.nudge(.25 + level * .15); view.ring(o.x, o.z, 1.4 + level * .5); o.deepTo = view.deepOf(level); o.count = level; rumble(.35 + level * .15, .4, 160 + level * 60); sound.play('memory', { n: note(id), level }); words.landed(row); splash(o, c, 16 + level * 10, 1.5 + level * .25); }], ...(level === 3 ? [[hit + .7, () => { o.hot = 1.6; view.ring(o.x, o.z, 2); splash(o, c, 40, 2.2); view.night = 1.25; }], [hit + 1.5, () => { view.night = 1; }]] : [])]);
    o.clear = o.next; o.front = 2;
  }
  // Out again: the drops rise off the water and go back to the counter, and the person gets blurrier
  async function out(id, many, level, to, back) {
    const o = view.list.get(id), was = o.clear, will = view.clearOf(level), a = Array.from({ length: many }, () => view.dot({ x: o.x, y: 0, z: o.z + .25, life: wait, size: .5, kind: 1, c: [1, .93, .78], a: 0 })), gap = Math.min(.14, .7 / many), end = .95 + (many - 1) * gap; o.front = 2;
    await play(end + .35, t => { a.forEach((d, i) => { const k = T.MathUtils.clamp((t - i * gap) / .95, 0, 1), e = k * k * (3 - 2 * k), p = view.unproject(to.x, to.y, o.z + 1.2); d.a = S(0, .1, k); d.x = T.MathUtils.lerp(o.x + Math.sin(i * 2.4) * .22, p.x, e ** 1.6); d.y = T.MathUtils.lerp(.02, p.y, e ** .8); d.z = T.MathUtils.lerp(o.z + .25, p.z, e); if (k >= 1) d.dead = true; }); o.clear = o.next = T.MathUtils.lerp(was, will, S(0, 1, t)); },
      [[0, () => { view.ring(o.x, o.z, 1.2); splash({ x: o.x, z: o.z + .2 }, [1, .93, .78], 10 + many * 3, 1.3); sound.play('out', { n: note(id), k: many }); o.count = level; o.deepTo = view.deepOf(level); rumble(.2, .3, 120); }], [end, back]]);
    o.clear = o.next = will;
  }
  async function swap(id, row) { const o = view.list.get(id); await play(.7, () => {}, [[0, () => { words.landed(row); o.hot = .9; view.ring(o.x, o.z, 1.2); splash(o, view.glow(id), 14, 1.5); sound.play('memory', { n: note(id), level: 1 }); rumble(.2, .3, 120); }]]); }
  return {
    get busy() { return !!run; }, get time() { return run?.t ?? null; }, faster(k) { fast = k; }, queue, join, memory, out, swap,
    frame(dt) { if (!run) return; const r = run; r.t += dt * fast; while (r.marks.length && r.marks[0][0] <= r.t) r.marks.shift()[1](); r.f(Math.min(r.t, r.dur)); if (r.t >= r.dur) { run = null; fast = 1; r.done(); } },
  };
}
