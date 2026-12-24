// WHAT THE COAST'S CREATURES LEAVE LYING AROUND, or send out: the juice of burst grapes and the grapes that roll off, three birds, stones.
// Both browsers do this for themselves. Who is slowed and hurt: each browser its own hero, the host the enemies and minions.
import * as THREE from 'three';

const hop = (o, k, h) => { o.root.position.set(o.from[0] + (o.to[0] - o.from[0]) * k, Math.sin(k * Math.PI) * h + (o.y0 || 0) * (1 - k) + (o.y1 || 0) * k, o.from[1] + (o.to[1] - o.from[1]) * k); };
export function createLeftovers(W) {
  const { scene, P, st, enemies } = W, juices = [], bodies = [], spare = { grape: [], bird: [], stone: [] };
  const take = kind => { const b = spare[kind].pop() || W.body(kind); b.root.visible = true; b.root.scale.setScalar(1); b.root.rotation.set(0, 0, 0); b.man.rotation.set(0, 0, 0); b.glow(1); scene.add(b.root); return b; };
  const give = (kind, b) => { b.root.removeFromParent(); if (spare[kind].length < 12) spare[kind].push(b); };

  // a puddle that sticks to everybody's feet, and grapes that roll off in a star. The last one rolls a little farther
  function burst(x, z, J, big = 1) {
    W.pools.add(x, z, J.r * big * 1.12, J.seconds, .18); juices.push({ x, z, r: J.r * big, J, t: J.seconds });
    W.bits.spray('drop', x, .5, z, 16, ['#8a35ae', '#c67be0', '#5a1a80'], { speed: 4.5, up: 5, size: .17, life: .7 });
    for (let i = 0; i < J.grapes; i++) { const a = i / J.grapes * 6.283 + .4, d = (i ? 1.5 + Math.random() * .7 : 3) * big, b = take('grape'); bodies.push({ kind: 'grape', b, t: 0, long: i ? .7 : 1.5, stay: 2.6 + Math.random(), x, z, a, d }); }
  }
  function tickJuice(dt) {
    for (let i = juices.length - 1; i >= 0; i--) {
      const j = juices[i]; if ((j.t -= dt) <= 0) { juices.splice(i, 1); continue; }
      if (!st.jump && !st.dodge && Math.hypot(P.x - j.x, P.z - j.z) < j.r) W.slowHero('juice', j.J.slow, j.J.sticks);
      if (W.host()) for (const e of enemies) if (!e.dead && !e.def.boss && !e.valeThink && Math.hypot(e.g.position.x - j.x, e.g.position.z - j.z) < j.r) { e.baseSpd ??= e.spd; e.slowT = Math.max(e.slowT || 0, j.J.sticks); e.spd = Math.min(e.spd, e.baseSpd * (1 - j.J.slow)); }
    }
  }
  function tickBodies(dt) {
    for (let i = bodies.length - 1; i >= 0; i--) {
      const o = bodies[i], b = o.b; o.t += dt;
      if (o.kind === 'grape') { const k = Math.min(1, o.t / o.long), e = 1 - (1 - k) ** 2, d = o.d * e; b.root.position.set(o.x + Math.sin(o.a) * d, Math.abs(Math.sin(k * 7)) * .5 * (1 - k), o.z + Math.cos(o.a) * d); b.root.rotation.y = o.a; b.man.position.y = 0; b.man.rotation.x = d / .15 * .8 % 6.283; const left = o.long + o.stay - o.t; b.root.scale.setScalar(Math.max(.01, Math.min(1, left * 3))); if (left <= 0) { give('grape', b); bodies.splice(i, 1); } continue; }
      if (o.kind === 'bird') { o.v += dt; b.fly(o.t * 26); b.root.position.x += Math.sin(o.a) * o.v * 2.4 * dt; b.root.position.z += Math.cos(o.a) * o.v * 2.4 * dt; b.root.position.y += (2.4 + o.v * 2) * dt; b.root.rotation.y = o.a; b.root.scale.setScalar(Math.max(.01, Math.min(1, (o.long - o.t) * 2))); if (o.t > o.long) { give('bird', b); bodies.splice(i, 1); } continue; }
      // a stone in the air: one hop, then o.done
      const k = Math.min(1, o.t / o.long); hop({ ...o, root: b.root }, k, o.h); b.man.rotation.set(k * o.spin, k * 2, 0); if (k >= 1) { bodies.splice(i, 1); if (o.done?.(b) !== true) give('stone', b); }
    }
  }
  return {
    burst, take, give, bodies,
    // three birds that have had enough of him
    scatter(x, z, y = 1.6, wild = 1) { for (let i = 0; i < 3; i++) { const b = take('bird'); b.root.position.set(x + (i - 1) * .4, y, z); bodies.push({ kind: 'bird', b, t: 0, v: 1 + Math.random() * wild, long: 1.7, a: i * 2.1 + Math.random() }); } },
    // a stone that jumps from here to there. done(b) returning true = it keeps the body
    toss(from, to, { b, y0 = 0, y1 = 0, long = .55, h = 1.2, spin = 5, done } = {}) { b ||= take('stone'); const o = { kind: 'stone', b, from, to, y0, y1, long, h, spin, done, t: 0 }; bodies.push(o); return o; },
    update(dt) { tickJuice(dt); tickBodies(dt); },
    clear() { juices.length = 0; for (const o of bodies.splice(0)) o.b.root.removeFromParent(); },
  };
}
