// FLOOR 3, THE HONEST ROOM: five fighters who call out every move before they make it. No red marks on this floor: what they say is the warning. One of the five lies,
// and says "honestly" when he does. Nobody explains that. Beat him, and the others put their weapons down.
import * as THREE from 'three';
import { HONEST as H } from '../data/tower/play.js';
import { FIGHTERS, SAYS, HECKLES } from '../data/tower/says.js';
import { FIVE } from './honestBodies.js';
import { PROPS, made, spin, sign, card, wash, write } from './props.js';

const WOOD = '#7a4a34', DARK = '#54303a', LIGHT = '#a86c48', BRASS = '#e0a530', MOVES = ['swing', 'charge', 'leap', 'throw', 'rest'], POST = [-6, -3, 0, 3, 6], CHAIR = -4.6, any = a => a[Math.floor(Math.random() * a.length)];
const THINGS = {
  // the judge sits right over the door: whoever goes on has to pass under his nose
  pulpit() { return made((put, line) => { for (const s of [-1, 1]) { put('box', WOOD, [s * 1.95, 1.72, -.1], [.42, 3.44, .9]); put('box', LIGHT, [s * 1.95, 1.5, .36], [.24, 2.3, .06]); put('box', DARK, [s * 1.95, .14, .02], [.6, .28, 1.12]); put('box', LIGHT, [s * 1.95, 3.42, .0], [.6, .14, 1.12]); } put('box', WOOD, [0, 3.62, -.05], [4.6, .34, 1.3]); put('box', LIGHT, [0, 3.83, .02], [4.8, .1, 1.5]); put('box', WOOD, [0, 4.28, .56], [4.3, .84, .16]); for (let i = 0; i < 4; i++) { put('box', LIGHT, [-1.55 + i * 1.035, 4.27, .66], [.86, .58, .05]); put('box', DARK, [-1.55 + i * 1.035, 4.27, .69], [.62, .36, .03]); } for (const s of [-1, 1]) put('box', WOOD, [s * 2.13, 4.28, .0], [.14, .84, 1.2]); put('box', '#8a2f3c', [0, 4.74, .5], [4.5, .09, .52]); put('box', LIGHT, [0, 4.69, .5], [4.62, .06, .62]);
      put('rod', '#8a5230', [1.1, 4.84, .5], [.17, .1, .17]); line('#a8713f', [[.75, 4.86, .62], [1.15, 5.0, .52]], .025); put('rod', '#a8713f', [1.15, 5.0, .52], [.08, .22, .08], [0, .3, 1.57]); for (let i = 0; i < 4; i++) put('box', ['#c0506a', '#4a8a9c', '#d9a340', '#6a9a5c'][i], [-1.5, 4.83 + i * .1, .5], [.5 - i * .04, .09, .36], [0, i * .2, 0]);
      for (const s of [-1, 1]) { put('box', DARK, [s * .85, 5.1, -.42], [.14, 1.7, .12]); put('ball', BRASS, [s * .85, 6.02, -.42], .1); } put('box', '#8a2f3c', [0, 5.2, -.44], [1.6, 1.4, .08]); for (let i = 0; i < 9; i++) put('ball', BRASS, [-.6 + (i % 3) * .6, 4.8 + (i / 3 | 0) * .42, -.39], .035); }, .022); },
  // a great pair of scales, not quite level, however often he has them checked
  scales() { return made((put, line) => { put('rod', DARK, [0, .08, 0], [.5, .16, .5]); put('rod', WOOD, [0, .22, 0], [.36, .14, .36]); line(BRASS, [[0, .2, 0], [0, 2.3, 0]], .06); put('ball', BRASS, [0, 2.42, 0], .13); line(BRASS, [[-1.0, 2.36, 0], [0, 2.24, 0], [1.0, 2.12, 0]], .045); for (const [x, y] of [[-1, 2.34], [1, 2.1]]) { spin(3, a => line('#c8a050', [[x, y, 0], [x + Math.sin(a) * .36, y - .95, Math.cos(a) * .36]], .01)); put('half', BRASS, [x, y - .95, 0], [.4, .18, .4], [Math.PI, 0, 0]); } put('ball', '#fffaf0', [1, 1.22, 0], [.09, .14, .09]); put('ball', '#5a6a88', [-1, 1.44, 0], [.18, .1, .16]); }, .016); },
  rail({ w = 4 } = {}) { return made((put, line) => { put('box', LIGHT, [0, .94, 0], [w, .1, .26]); put('box', WOOD, [0, .1, 0], [w, .2, .2]); const n = Math.round(w / .42); for (let i = 0; i <= n; i++) { const x = -w / 2 + .08 + i * (w - .16) / n; put('rod', WOOD, [x, .5, 0], [.05, .8, .05]); put('ball', LIGHT, [x, .52, 0], [.09, .12, .09]); } }, .016); },
  pew({ w = 3.2 } = {}) { return made((put, line) => { put('box', LIGHT, [0, .46, 0], [w, .09, .5]); put('box', WOOD, [0, .84, -.26], [w, .62, .08], [-.1, 0, 0]); for (const s of [-1, 1]) { put('box', DARK, [s * w / 2, .55, -.04], [.1, 1.1, .62]); put('ball', LIGHT, [s * w / 2, 1.14, -.04], [.09, .09, .3]); } }, .016); },
  // the clerk's desk: he has written down everything that was ever said in here, and gone to lunch
  desk() { return made((put, line) => { put('box', WOOD, [0, .5, 0], [1.7, .9, .8]); put('box', LIGHT, [0, .98, 0], [1.9, .08, .98]); for (const s of [-1, 1]) put('box', LIGHT, [s * .42, .5, .41], [.66, .6, .04]); let y = 1.02; for (let i = 0; i < 9; i++) { put('box', i % 3 ? '#fff6e4' : '#e8dcc4', [-.55 + .03 * (i % 2), y, -.05], [.5, .055, .62], [0, (i % 3 - 1) * .08, 0]); y += .055; } put('box', '#fffaf0', [.3, 1.03, .1], [.52, .015, .66], [0, .12, 0]); for (let i = 0; i < 6; i++) line('#4a3a70', [[.12, 1.042, -.12 + i * .08], [.46, 1.042, -.14 + i * .08]], .006); put('rod', '#2a1d3a', [.76, 1.08, -.2], [.08, .12, .08]); line('#fffaf0', [[.76, 1.1, -.2], [.92, 1.5, -.28]], .02); put('ball', '#fffaf0', [.9, 1.42, -.27], [.05, .16, .03], [0, 0, -.35]); }, .016); },
};

export default async T => {
  const { P, st } = T, foes = T.foes, m = T.mine; let phase = T.again ? 'open' : 'before', liar = null, wronged = 0, all = {}, on = [], quiet = 0, wait = 0, met = false; const flying = [], eye = { k: 0, at: new THREE.Vector3(), to: new THREE.Vector3(), m: new THREE.Matrix4(), q: new THREE.Quaternion() };
  T.add(THINGS.pulpit(), 0, -10.6); for (const s of [-1, 1]) T.block(s * 1.95, -10.6, .6, 1.2); T.add(THINGS.scales(), -7.4, -7.0, { yaw: .5 }); T.block(-7.4, -7.0, 1, 1); T.add(THINGS.desk(), 7.2, -7.2, { yaw: -.6 }); T.block(7.2, -7.2, 1.9, 1.5);
  for (const [s, z, w] of [[-1, 1.6, 4.4], [1, 1.6, 4.4]]) { T.add(THINGS.rail({ w }), s * 8.5, z, { yaw: s * Math.PI / 2 }); T.block(s * 8.5, z, .4, w); T.add(THINGS.pew({ w: w - .6 }), s * 9.75, z, { yaw: -s * Math.PI / 2 }); T.block(s * 9.8, z, .8, w - .4); }
  const board = T.add(sign('IT’S TRUE', { w: 2.3, h: .86, back: '#f5e6c4', ink: '#a82a3a', size: 56 }), 4.4, -9.6, { y: 1.7, yaw: -.43 }); board.visible = !m.bag.includes('sign'); T.add(sign('SAY IT.\nTHEN DO IT.', { w: 1.9, h: .9, back: '#efe2c4', size: 30 }), -4.4, -9.7, { y: 1.7, yaw: .43 });
  const chairs = POST.map((x, i) => { const g = T.put('oldChair', x, CHAIR); if (T.again && FIGHTERS[i].id === m.was.liar) T.add(made(put => { put('ball', '#c0506a', [0, 0, 0], [.27, .07, .25]); put('ball', BRASS, [0, .07, 0], .03); }), x, CHAIR, { y: .54 }); return g; });
  T.person('plumb', 0, -10.75, 0);

  // ---- before and after a fight they are only bodies in a row ----
  function lineUp(state = 'idle') { for (const [i, F] of FIGHTERS.entries()) { const b = all[F.id]?.B || FIVE[F.id](); all[F.id] = { ...F, i, B: b, state, x: POST[i], z: CHAIR + 1.1, face: 0, v: 0, f: null, out: false }; b.root.position.set(POST[i], 0, CHAIR + 1.1); b.root.rotation.set(0, 0, 0); T.root.add(b.root); } }
  const height = q => q.B.tall + .25, color = q => H.colors[q.id], say = (q, text, o = {}) => T.words(text, () => { const s = q.f || q; return q.f ? [s.x, height(q), s.z] : [T.room.x + s.x, height(q), T.room.z + s.z]; }, { key: q.id, back: color(q)[0], ink: color(q)[1], ...o });
  const others = () => Object.values(all).filter(q => !q.out), resting = () => others().filter(q => !on.includes(q));

  // ---- the fight ----
  function begin() {
    if (phase === 'fight') return; phase = 'fight'; wronged = 0; liar = any(FIGHTERS).id; on = []; wait = .8; T.shut(); lineUp(); T.sfx('slam');
    for (const q of Object.values(all)) { const [x, z] = [q.x, q.z]; q.B.root.position.set(0, 0, 0); q.f = T.foe({ name: q.name, hits: H.hits[q.id], body: q.B, x, z, face: 0, size: q.id === 'keen' ? .7 : 1, firm: .25, height: q.B.tall + .1, gone: () => beaten(q), think: (f, p, dt) => think(q, f, p, dt) }); q.f.cd = .6 + Math.random(); q.turns = 0; q.last = q.f.e.hp; q.lie = q.id === liar; }
    join(any(resting())); join(any(resting())); for (const q of on) q.seen = T.clock;
  }
  function join(q) { if (!q || on.includes(q)) return; on.push(q); q.turns = 0; q.f.cd = Math.max(q.f.cd, .35); }
  // taking turns. Nobody has to wait long for the liar
  function swap(q) { const L = all[liar], next = !L.seen && !on.includes(L) && !L.out ? L : resting().sort((a, b) => (a.seen || 0) - (b.seen || 0))[0]; if (!next) { q.turns = 0; return; } on.splice(on.indexOf(q), 1); q.seen = T.clock; next.seen = T.clock; join(next); }
  function heckle(kind) { const q = any(resting()); if (!q || quiet > 0) return; quiet = 3.5; q.f.set('heckle'); say(q, kind === 'lie' ? 'I believed him.' : any(HECKLES.filter(h => h !== 'I believed him.')), { small: true, life: 1.5 }); }
  function call(q, f, d) {                               // first the words, then the move. The liar makes another one than he says
    const near = d < 3.2, list = near ? ['swing', 'swing', 'leap', 'rest'] : d < 9 ? ['charge', 'leap', 'throw', 'rest'] : ['charge', 'throw', 'leap'], can = list.filter(k => k !== q.did || k === 'swing'); f.doing = any(can); if (f.doing === 'rest' && q.rested) f.doing = near ? 'swing' : 'charge'; q.rested = f.doing === 'rest'; q.did = f.doing;
    f.said = q.lie ? any(MOVES.filter(k => k !== f.doing)) : f.doing; f.set('say'); wait = H.gap; T.tower('speak', q.i); say(q, SAYS[f.said][q.id][q.lie ? 'lie' : 'true'], { life: H.call + .75, big: true });
  }
  const hit = (q, k, from, o = {}) => { const ok = T.hurt(H.blow[k] * (1 + H.unfair * wronged), { from, push: 1.4, ...o }); if (ok) T.later(.35, () => heckle(q.lie ? 'lie' : 'true')); return ok; };
  function finish(q, f) { f.set('idle'); f.cd = H.rest[0] + Math.random() * (H.rest[1] - H.rest[0]); if (++q.turns >= H.turns) swap(q); }
  function think(q, f, p, dt) {
    const e = f.e, d = foes.far(f); e.stun = 0; if (phase !== 'fight') return false;
    if (e.hp < q.last - .5 && !on.includes(q)) { const out = on.slice().sort((a, b) => b.turns - a.turns).find(o => o.f.state === 'idle'); if (out) { on.splice(on.indexOf(out), 1); join(q); } } q.last = e.hp;
    const s = f.state;
    if (s === 'heckle') { foes.look(f, foes.aim(f), dt); if (f.t > 1.3) f.set('idle'); return false; }
    if (s === 'idle') {
      if (!on.includes(q)) { const [x, z] = T.w(POST[q.i], CHAIR + .9); if (Math.hypot(x - p.x, z - p.z) > .4) return foes.to(f, p, x, z, H.pace * 1.1, dt, .2); foes.look(f, foes.aim(f), dt); return false; }
      f.cd -= dt; if (f.cd < 0 && wait < 0 && d < 10 && T.free(p.x, p.z)) { call(q, f, d); return false; } return foes.to(f, p, P.x, P.z, d > 5.5 ? H.pace * 1.25 : d > 2.6 ? H.pace * .6 : 0, dt);
    }
    if (s === 'say') { f.k = f.t / H.call; if (f.t < H.call * .8) foes.look(f, foes.aim(f), dt, 7); if (f.t < H.call) return false; f.set(f.doing); f.hit = false; f.at = [P.x, P.z]; f.from = [p.x, p.z]; if (f.doing === 'rest') { e.exposed = H.breath; e.exposedMul = 1.5; T.tower('phew'); } else T.sfx(f.doing === 'leap' ? 'jump' : f.doing === 'charge' ? 'dodge' : 'swing'); return false; }
    if (s === 'swing') { f.k = Math.min(1, f.t / .2); if (!f.hit && f.t > .09) { f.hit = true; const a = foes.aim(f) - f.face; if (d < H.reach && Math.cos(a) > .15) hit(q, 'swing', [p.x, p.z]); T.bits.spray('dust', p.x + Math.sin(f.face) * 1.8, .15, p.z + Math.cos(f.face) * 1.8, 7, ['#d8c8b0', '#b8a890'], { speed: 2, up: .7, size: .3, life: .5, pull: .5 }); } if (f.t > .6) finish(q, f); return false; }
    if (s === 'charge') { const v = 15 * dt, x = p.x + Math.sin(f.face) * v, z = p.z + Math.cos(f.face) * v; if (!f.hit && Math.hypot(P.x - p.x, P.z - p.z) < 1.15) { f.hit = true; hit(q, 'charge', [p.x, p.z], { push: 2.4, jump: true }); } if (f.t > .62) { finish(q, f); return false; } if (!T.free(x, z)) { T.sfx('slam'); T.env.shake(.3); e.exposed = 1.6; e.exposedMul = 1.5; f.set('rest'); f.short = 1.6; return false; } p.x = x; p.z = z; if (Math.random() < dt * 30) T.bits.spray('dust', p.x, .1, p.z, 1, ['#d8c8b0'], { speed: .6, up: .5, size: .35, life: .6, pull: .4 }); return true; }
    if (s === 'leap') { const k = f.k = Math.min(1, f.t / .62), dx = f.at[0] - f.from[0], dz = f.at[1] - f.from[1], l = Math.hypot(dx, dz) || 1, r = Math.min(l, 8.5); if (k < 1) { const x = f.from[0] + dx / l * r * k, z = f.from[1] + dz / l * r * k; if (T.free(x, z)) { p.x = x; p.z = z; } e.lift = Math.sin(k * Math.PI) * 2.6; return false; } if (!f.hit) { f.hit = true; e.lift = 0; T.sfx('slam'); T.env.shake(.32); T.shocks.add(p.x, p.z, .4, H.land, .45, '#ffe6b8', .7); T.bits.spray('dust', p.x, .15, p.z, 16, ['#d8c8b0', '#b8a890'], { speed: 3, up: .9, size: .4, life: .7, pull: .5 }); if (d < H.land) hit(q, 'leap', [p.x, p.z], { jump: true }); } if (f.t > .95) finish(q, f); return false; }
    if (s === 'throw') { f.k = Math.min(1, f.t / .3); if (!f.hit && f.t > .16) { f.hit = true; const o = made(q.B.toss, .014), a = Math.atan2(P.x - p.x, P.z - p.z); f.face = a; T.env.scene.add(o); flying.push({ o, q, x: p.x, z: p.z, a, t: 0 }); } if (f.t > .6) finish(q, f); return false; }
    if (s === 'rest') { if (f.t > (f.short || H.breath)) { f.short = 0; finish(q, f); } return false; }
    return false;
  }
  function throws(dt) { for (let i = flying.length - 1; i >= 0; i--) { const s = flying[i], v = H.speed * dt; s.t += dt; s.x += Math.sin(s.a) * v; s.z += Math.cos(s.a) * v; s.o.position.set(s.x, 1.0 + Math.sin(Math.min(1, s.t * 1.4) * Math.PI) * .35, s.z); s.o.rotation.set(s.t * 9, s.a, 0); const got = Math.hypot(P.x - s.x, P.z - s.z) < .72 && !st.jump; if (got) hit(s.q, 'throw', [s.x - Math.sin(s.a), s.z - Math.cos(s.a)], { push: .6 }); if (got || s.t > 1.15 || !T.free(s.x, s.z)) { T.bits.spray('dust', s.x, .7, s.z, 6, ['#fff6e4', '#d8c8b0'], { speed: 1.4, up: 1, size: .22, life: .5 }); T.sfx('block'); s.o.removeFromParent(); flying.splice(i, 1); } } }

  // ---- somebody is beaten ----
  function settle(q, state) { const f = q.f; if (!f) return; const x = f.x - T.room.x, z = f.z - T.room.z, face = f.face; foes.drop(f); q.f = null; q.state = state; q.x = x; q.z = z; q.face = face; q.B.root.position.set(x, 0, z); q.B.root.rotation.set(0, face, 0); T.root.add(q.B.root); }
  function beaten(q) {
    q.out = true; if (on.includes(q)) on.splice(on.indexOf(q), 1); T.wordsOff(); if (q.lie || !others().length) return won(q); T.later(.01, () => settle(q, 'sit'));
    wronged++; T.sfx('soulChime'); T.later(.15, () => say(q, H.sulk[q.id], { life: 2.6 })); T.tower('gavel'); T.env.toast('That one was telling the truth. The others didn’t like that'); if (on.length < 2) join(any(resting()));
  }
  function won(q) { phase = 'won'; m.was.liar = q.id; T.sfx('victory'); T.later(.02, () => { for (const o of Object.values(all)) if (o.f) settle(o, o === q ? 'flat' : 'clap'); }); T.later(.3, () => say(q, 'That didn’t hurt at all.', { life: 2.2 })); for (const s of flying.splice(0)) s.o.removeFromParent(); T.later(1.7, () => T.say(T.again ? 'tower.honest.record' : 'tower.honest.won', () => { board.visible = false; if (T.give('sign')) T.env.toast('A sign for the stairs. It says IT’S TRUE'); T.done(); T.open(); phase = 'open'; })); }

  T.on('begin', () => T.then(begin)); lineUp(T.again ? 'clap' : 'idle'); if (T.again) { T.open(true); T.later(3, () => { for (const q of Object.values(all)) q.state = 'idle'; }); T.offer({ at: [POST[2], CHAIR + .8], r: 1.7, name: 'Another round. Somebody else is lying now', when: () => phase === 'open' && !T.talking, run: begin }); }
  const enter = () => { met = true; T.say('tower.honest', () => { if (phase === 'before') phase = 'met'; }); };
  return {
    wake: [1.6, 8.6], greet: (p, asking) => asking || phase === 'fight' || phase === 'open' || phase === 'won' ? null : 'tower.honest',
    update(dt) {
      const [x, z] = T.l(); wait -= dt; quiet -= dt; throws(dt); if (phase === 'before' && !met && !T.talking && z < 5.4) enter(); if ((phase === 'met' || (phase === 'before' && met)) && !T.talking && z < 1) begin();      // he walks up to them without a word: that counts, too
      for (const q of Object.values(all)) if (!q.f) { const r = q.B.root; q.v = 0; q.B.pose(q.state, 1, 0, T.clock); if (phase !== 'fight' && q.state === 'idle') { const a = Math.atan2(x - q.x, z - q.z); q.face += Math.atan2(Math.sin(a - q.face), Math.cos(a - q.face)) * Math.min(1, dt * 3); r.rotation.y = q.face * .6; } }
    },
    // while the judge talks one sees all of it: the five, the door, and him on top of it
    frame(cam, dt) { const on = T.talking && /^tower\.honest(\.|$)/.test(T.story.quests.talk.state?.scene || '') && phase !== 'won'; eye.k += ((on ? 1 : 0) - eye.k) * (1 - Math.exp(-dt * 3)); if (eye.k < .01) return; const [x, z] = T.l(), b = T.lift.base, k = eye.k * eye.k * (3 - 2 * eye.k); eye.at.set(T.room.x + x * .5 + 1.6, 4.1 - b, T.room.z + z + 5.6); eye.to.set(T.room.x + 3.4, 2.7 - b, T.room.z - 9); eye.m.lookAt(eye.at, eye.to, cam.up); eye.q.setFromRotationMatrix(eye.m); cam.position.lerp(eye.at, k); cam.quaternion.slerp(eye.q, k); },
    lost() { phase = 'before'; met = true; for (const q of Object.values(all)) q.f = null; for (const s of flying.splice(0)) s.o.removeFromParent(); lineUp(); },
    woke() { T.say('tower.honest.lost', () => { phase = 'met'; }); },
    leave() { for (const s of flying.splice(0)) s.o.removeFromParent(); },
  };
};
