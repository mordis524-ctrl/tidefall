// FLOOR 7, DOWNHILL: the floor is a silver tray, and Anatole, who is enormous, carries it upstairs on one hand. It tips toward whatever is heavy, and everything that isn't
// the hero slides that way. Four flights of stairs, forty seconds each. For the rules the tray is always flat: it's the camera and the house around it that lean (frame below).
import * as THREE from 'three';
import { DOWNHILL as D, DOOR } from '../data/tower/play.js';
import { TRAY, TRAY_FOES } from '../data/tower/rooms.js';
import { floorOf, roll } from './props.js';
import { createTray } from './tray.js';
import { ON_TRAY, GUESTS, stairwell } from './trayThings.js';

const HOMES = [['saltShaker', -5, -4, 1, 3], ['pepperMill', 5, -4, 1, 3], ['sugarCubes', -4, 5, 1.1, 2], ['teapot', 5, 4.6, 1.5, 4]], HAND = [-9.6, 7.0], RAD = Math.PI / 180, any = a => a[Math.floor(Math.random() * a.length)];
const SHOUTS = { left: ['LEFT! You’re all on the LEFT!', 'It’s going LEFT! It’s GOING!'], right: ['RIGHT! It’s going RIGHT!', 'Not all on the RIGHT!'], front: ['The FRONT! Mind the FRONT!', 'It’s coming TOWARD me!'], back: ['It’s going over the BACK!', 'The BACK! Somebody get off the BACK!'] };
export default async T => {
  const { P, st, foes } = T, room = T.room, tray = createTray(TRAY), house = stairwell(); room.open_ = true; T.root.add(house); T.root.add(floorOf('tray', 11.6)); T.add(ON_TRAY.rim(), 0, 0); const hand = T.add(ON_TRAY.fingers(), 0, 0); T.add(ON_TRAY.cutlery(), 0, 0, { y: .02 }); T.add(ON_TRAY.napkin(), -1.6, -7.2, { y: .03, yaw: .4 }); if (T.again) { T.add(ON_TRAY.chair(), 1.7, 1.4, { yaw: -.5 }); T.block(1.7, 1.4, .7, .7); }
  room.shape.round = 10.9; const props = HOMES.map(([id, x, z, r, w]) => ({ id, x, z, r, w, hx: x, hz: z, o: T.add(ON_TRAY[id](), x, z, { yaw: id === 'teapot' ? -.4 : 0 }), b: T.block(x, z, r * 1.6, r * 1.6) }));
  T.person('anatole', ...HAND, 1.2, { root: new THREE.Group(), pose() {} }); T.story.quests.book.people.get('anatole').head = 2.0;
  let spills = 0, pinch = 0, phase = T.again ? 'again' : 'wait', flight = 0, t = 0, plan = [], stuff = [], climbed = 0, breath = 0, ready = 0, warn = 0, noise = 0, bob = 0, settling = 0, met = false, turning = 0, lean = 0; const guests = [], hold = { from: null, k: 0 };

  // ---- who comes along ----
  function guest(kind, i = 0) {
    const a = guest.at + i * .16, r = 9.2, body = GUESTS[kind](i), heavy = kind !== 'pea', f = T.foe({ name: TRAY_FOES[kind].name, hits: D.hits[kind], body, x: Math.sin(a) * r, z: Math.cos(a) * r, face: a + Math.PI, size: kind === 'pea' ? .5 : 1, firm: heavy ? .12 : 1.4, height: kind === 'leftover' ? 2.6 : kind === 'dumpling' ? 1.75 : 1.0, gone, think: THINK[kind] });
    Object.assign(f, { kind, w: D.weight[kind], vx: 0, vz: 0, up: 7 + i * 1.2, fall: 0, cd: 1 + Math.random(), last: f.e.hp }); guests.push(f); return f;
  }
  function bring(kind, n) { guest.at = Math.random() * Math.PI * 2; for (let i = 0; i < n; i++) guest(kind, i); T.tower('slides'); }
  const loc = f => [f.x - room.x, f.z - room.z], off = f => { const i = guests.indexOf(f); if (i >= 0) guests.splice(i, 1); };
  function landing(f, dt) { if (f.up <= 0) return true; f.fall += dt * 26; f.up = Math.max(0, f.up - f.fall * dt); if (f.up === 0) { T.tower(f.kind === 'pea' ? 'plop' : 'sit'); if (f.kind !== 'pea') T.env.shake(.25); } return false; }
  // what slides, slides; what is pushed over the rim is gone, and weighs nothing
  function drift(f, p, dt, grip = 1) { const [sx, sz] = tray.slide(); let x = p.x + (sx * grip + f.vx) * dt, z = p.z + (sz * grip + f.vz) * dt; const r = Math.hypot(x - room.x, z - room.z); if (r > D.rim) { const nx = (x - room.x) / r, nz = (z - room.z) / r, out = f.vx * nx + f.vz * nz; if (out > 5.2) { over(f, nx, nz); return false; } x = room.x + nx * D.rim; z = room.z + nz * D.rim; if (out > 0) { f.vx -= nx * out * 1.7; f.vz -= nz * out * 1.7; } } p.x = x; p.z = z; return true; }
  function over(f, nx, nz) { off(f); f.over = true; const g = f.B.root, [x, z] = loc(f); T.later(.01, () => { foes.drop(f); T.root.add(g); let y = 0, v = 4.5; g.position.set(x, 0, z); T.tween(1.1, k => { v -= .62; y += v * .033; g.position.set(x + nx * k * 9, y, z + nz * k * 9); g.rotation.x = k * 7; }, () => g.removeFromParent()); }); T.sfx('dodge'); T.words(any(['Wheee!', 'Bye!', 'Oh!']), [x + nx, 1.4, z + nz], { small: true, life: .9 }); }
  function gone(f) { off(f); const [x, z] = loc(f), g = f.B.root, X = f.x, Z = f.z; if (f.kind === 'pea') { T.later(.01, () => foes.drop(f)); T.tower('plop'); T.bits.spray('chip', X, .4, Z, 9, ['#92d05c', '#7cc24e', '#c8f08c'], { speed: 2.6, up: 2.4, size: .16, life: .7 }); return; }
    T.sfx('soulChime'); T.tower('sit'); T.later(.01, () => { const face = f.face; foes.drop(f); T.root.add(g); g.position.set(x, 0, z); g.rotation.set(0, face, 0); stuff.push({ o: g, B: f.B, x, z, w: f.w, r: 1, vx: 0, vz: 0 }); }); }      // beaten, it stays where it is, and it's heavy
  const struck = (f, push) => { if (f.e.hp < f.last - .5) { const a = Math.atan2(f.x - P.x, f.z - P.z); f.vx += Math.sin(a) * push; f.vz += Math.cos(a) * push; } f.last = f.e.hp; };
  const THINK = {
    pea(f, p, dt) { f.e.stun = 0; if (!landing(f, dt)) return false; struck(f, 8.5); const dx = P.x - p.x, dz = P.z - p.z, d = Math.hypot(dx, dz) || 1; f.cd -= dt; if (f.cd < 0 && phase === 'fly') { f.vx += dx / d * 11 * dt; f.vz += dz / d * 11 * dt; } const v = Math.hypot(f.vx, f.vz), most = f.cd < 0 ? 4.9 : 10; if (v > most) { f.vx *= most / v; f.vz *= most / v; } const q = Math.exp(-dt * .9); f.vx *= q; f.vz *= q;
      if (d < .82 && f.cd < 0 && !st.jump) { f.cd = 1.5; f.vx = -dx / d * 5; f.vz = -dz / d * 5; f.set('bonk'); T.tower('plop'); if (pinch < 0) pinch = .4, T.hurt(D.blow.pea, { from: [p.x, p.z], push: .25 }); } if (f.state === 'bonk' && f.t > .14) f.set('idle'); if (v > .4) f.face = Math.atan2(f.vx, f.vz); return drift(f, p, dt, 1.25); },
    dumpling(f, p, dt) { f.e.stun = 0; if (!landing(f, dt)) return false; struck(f, 1.6); const q = Math.exp(-dt * 4); f.vx *= q; f.vz *= q; const d = foes.far(f); f.cd -= dt; if (phase !== 'fly') { f.set('idle'); drift(f, p, dt, .6); return false; }
      if (f.state === 'idle') { drift(f, p, dt, .55); if (f.cd < 0 && d < 5.6) { f.set('wind'); f.goal = [P.x, P.z]; f.m = T.mark({ shape: 'circle', x: P.x, z: P.z, r: 2.05, wind: 1.0 }); return false; } return foes.to(f, p, P.x, P.z, d > 1.6 ? 1.7 : 0, dt); }
      if (f.state === 'wind') { f.k = Math.min(1, f.t / .55); foes.look(f, Math.atan2(f.goal[0] - p.x, f.goal[1] - p.z), dt); if (f.t > .55) { f.set('leap'); f.from = [p.x, p.z]; T.sfx('jump'); } return false; }
      if (f.state === 'leap') { const k = Math.min(1, f.t / .45), x = f.from[0] + (f.goal[0] - f.from[0]) * k, z = f.from[1] + (f.goal[1] - f.from[1]) * k; if (T.free(x, z)) { p.x = x; p.z = z; } f.up = 0; f.e.lift = Math.sin(k * Math.PI) * 2.3; if (k >= 1) { f.e.lift = 0; f.set('land'); T.tower('sit'); T.env.shake(.4); T.shocks.add(p.x, p.z, .4, 2.3, .4, '#fff6e0', .8); if (d < 2.05) T.hurt(D.blow.dumpling, { from: [p.x, p.z], push: 1.4, jump: true }); f.e.exposed = 1.5; f.e.exposedMul = 1.4; } return false; }
      if (f.state === 'land') { if (f.t > 1.5) { f.set('idle'); f.cd = 1.5 + Math.random(); } return false; } return false; },
    leftover(f, p, dt) { f.e.stun = 0; if (!landing(f, dt)) return false; struck(f, .8); const q = Math.exp(-dt * 4); f.vx *= q; f.vz *= q; const d = foes.far(f); f.cd -= dt; if (phase !== 'fly') { f.set('idle'); return false; }
      if (f.state === 'idle') { const l = Math.hypot(tray.x, tray.z), near = d < 3.6, gx = near ? P.x : room.x + (l > .4 ? tray.x / l : Math.sin(f.face)) * 9.4, gz = near ? P.z : room.z + (l > .4 ? tray.z / l : Math.cos(f.face)) * 9.4; if (f.cd < 0 && (near || Math.hypot(gx - p.x, gz - p.z) < 1.2)) { f.set('wind'); T.mark({ shape: 'circle', x: p.x, z: p.z, r: 3.1, wind: 1.2, move: () => [p.x, p.z] }); return false; } drift(f, p, dt, .4); return foes.to(f, p, gx, gz, 1.55, dt, .5); }
      if (f.state === 'wind') { f.k = f.t / 1.2; if (f.t > 1.2) { f.set('stamp'); const [x, z] = loc(f), r = Math.hypot(x, z) || 1; tray.x += x / r * 1.1; tray.z += z / r * 1.1; T.tower('sit'); T.env.shake(.55); T.shocks.add(p.x, p.z, .5, 3.4, .45, '#ffe6b0', .9); if (d < 3.1) T.hurt(D.blow.leftover, { from: [p.x, p.z], push: 1.8, jump: true }); for (const o of guests) if (o.kind === 'pea' && o.up <= 0) { o.vz += (Math.random() - .5) * 4; o.vx += (Math.random() - .5) * 4; } } return false; }
      if (f.state === 'stamp') { if (f.t > .8) { f.set('idle'); f.cd = 2.6; } return false; } return false; },
  };

  // ---- the salt, the pepper, the sugar and the teapot: they slide, and he can lean on them ----
  function slideAll(dt) {
    const [sx, sz] = tray.slide(), [hx, hz] = T.l(), list = [...props, ...stuff]; let moving = 0;
    for (const p of list) {
      if (settling > 0 && p.hx !== undefined) { p.x += (p.hx - p.x) * Math.min(1, dt * 2.6); p.z += (p.hz - p.z) * Math.min(1, dt * 2.6); } else { p.x += sx * dt * (p.hx === undefined ? .8 : 1); p.z += sz * dt * (p.hx === undefined ? .8 : 1); if (Math.hypot(sx, sz) > .35) moving++; }
      const dx = p.x - hx, dz = p.z - hz, d = Math.hypot(dx, dz) || 1, reach = p.r + (p.b ? .62 : .5); if (d < reach && T.env.game.G.moving && !st.jump) { const push = (reach - d) + 1.9 * dt * 3 / p.w; p.x += dx / d * push; p.z += dz / d * push; moving++; }
      for (const o of list) if (o !== p) { const ox = p.x - o.x, oz = p.z - o.z, l = Math.hypot(ox, oz) || .01, m = (p.r + o.r) * .86; if (l < m) { const q = (m - l) * .5; p.x += ox / l * q; p.z += oz / l * q; o.x -= ox / l * q; o.z -= oz / l * q; } }
      const r = Math.hypot(p.x, p.z), most = 10.7 - p.r * .7; if (r > most) { p.x *= most / r; p.z *= most / r; } p.o.position.x = p.x; p.o.position.z = p.z; if (p.b) { p.b[0] = p.x; p.b[1] = p.z; } p.B?.pose('over', 1, 0, T.clock);
    }
    if (moving && (noise -= dt) < 0) { noise = .5 + Math.random() * .4; T.tower('slides'); }
  }
  const weights = () => { const [x, z] = T.l(); return [{ x, z, w: st.jump ? 0 : TRAY.hero }, ...props, ...stuff, ...guests.filter(f => f.up <= 0).map(f => { const [a, b] = loc(f); return { x: a, z: b, w: f.w }; })]; };

  // ---- up the stairs ----
  const hisWords = (text, o = {}) => T.words(text, [HAND[0] + .6, 2.6, HAND[1]], { key: 'anatole', big: true, back: '#fbf8ff', ink: '#33205e', life: 1.9, ...o });
  function clear() { while (guests.length) { const f = guests.pop(); foes.drop(f); } for (const s of stuff.splice(0)) s.o.removeFromParent(); T.marks.clear(); }
  function start(n) { flight = n; st.hp = Math.min(st.maxHp, st.hp + st.maxHp * .4); tray.stiff = TRAY.stiff[n - 1]; t = 0; plan = D.guests[n - 1].map(g => [...g]); phase = 'fly'; settling = 0; tray.over = 0; hisWords(['Here we go!', 'Second flight!', 'Third! I’m doing it!', 'Last one! LAST one!'][n - 1], { life: 1.6 }); }
  function pause() {                                     // he stops, gets his breath, and wipes his forehead with something the size of a bedsheet
    phase = 'rest'; settling = 3; tray.hold(6); for (const f of [...guests]) { const [x, z] = loc(f), r = Math.hypot(x, z) || 1; over(f, x / r, z / r); } for (const s of stuff.splice(0)) { const a = Math.atan2(s.x, s.z); T.tween(.9, k => { s.o.position.set(s.x + Math.sin(a) * k * 14, Math.sin(k * 2.4) * 2 - k * 6, s.z + Math.cos(a) * k * 14); }, () => s.o.removeFromParent()); } T.tower('phew');
    if (flight >= TRAY.flights) return T.later(2.2, arrive); const next = flight; T.later(2.4, () => T.say('tower.tray.' + ['one', 'two', 'three'][next - 1], () => start(next + 1)));
  }
  function spill() {
    if (phase !== 'fly') return; phase = 'spill'; T.tower('groan'); T.env.shake(.7); hisWords('Oh no. Oh no no no', { life: 1.4 }); hold.from = T.l(); hold.k = 0; T.hush(1.2);
    T.later(1.15, () => T.rooms.change(() => { clear(); again(); T.env.travelTo(...T.w(0, 1.2)); }, { sound: 'land', hold: .7 }).then(() => { if (!T.dead) T.say('tower.tray.spilled', () => { start(flight); T.env.toast(spills++ ? 'What you beat stays where it falls. What goes over the rim weighs nothing' : 'Run to the high side. Everything that isn’t you slides'); }); }));
  }
  function again() { tray.reset(); hold.from = null; for (const p of props) { p.x = p.hx; p.z = p.hz; } phase = 'rest'; }
  function door() { T.way = { o: T.put('way', ...DOOR, { frame: '#f6e6c8', wood: '#9a4a4a' }), k: 0, on: false }; T.way.o.position.y = -5; T.block(DOOR[0], DOOR[1] - .5, 3.6, 1); const s = T.put('soon', -3.3, -11.0, { n: 8, yaw: .3 }); s.position.y = -5; T.tween(1.6, k => { const e = 1 - (1 - k) ** 3; T.way.o.position.y = s.position.y = -5 + 5 * e; }, () => T.open()); }
  function arrive() { phase = 'there'; tray.reset(); tray.hold(1e9); T.tower('clink'); T.env.shake(.12); T.words('clink', [0, 1.4, -9.5], { small: true, life: 1.6 }); T.later(1.6, () => { if (T.again) { T.done(); door(); hisWords('Table NINE! Careful, the plate’s hot!'); return; } T.say('tower.tray.won', () => { m.was.bill = 1; T.done(); door(); T.env.toast('The bill: 1 adventurer, medium. No charge'); }); }); }
  const m = T.mine, sideOf = () => Math.abs(tray.x) > Math.abs(tray.z) ? tray.x < 0 ? 'left' : 'right' : tray.z > 0 ? 'front' : 'back';
  // every twenty seconds he can shout, and Anatole holds it level for a moment
  T.offer({ at: () => T.l(), r: 99, when: () => phase === 'fly' && ready <= 0 && tray.k > .34 && !T.talking, name: () => 'Shout: “' + { left: 'LEFT!', right: 'RIGHT!', front: 'FRONT!', back: 'BACK!' }[sideOf()] + '”', run() { ready = TRAY.shout; T.words({ left: 'LEFT!', right: 'RIGHT!', front: 'FRONT!', back: 'BACK!' }[sideOf()], () => [P.x, 2.3, P.z], { big: true, life: 1.1 }); T.later(.55, () => { hisWords(any(['GOT it!', 'Got it! Got it.', 'THANK you!'])); tray.hold(TRAY.level); T.tower('phew'); }); } });
  T.on('begin', () => T.then(() => start(1)));

  const eye = { r: new THREE.Quaternion(), c: new THREE.Vector3(), e: new THREE.Euler() };
  return {
    arrive: [0, 7.2], start, tray, wake: [0, 1.2], greet: (p, asking) => asking || phase !== 'wait' ? null : (met = true, 'tower.tray'),
    enter() { if (phase === 'again') { T.later(.5, () => T.say('tower.tray.again', () => { phase = 'ride'; t = 0; })); } else T.later(1.0, () => { if (!met) { met = true; T.say('tower.tray'); } }); },
    update(dt) {
      ready -= dt; warn -= dt; pinch -= dt; settling -= dt; const riding = phase === 'fly' || phase === 'ride'; if (riding) { const was = Math.floor(climbed / D.stairs); climbed += dt; if (Math.floor(climbed / D.stairs) !== was) { bob = 1; T.tower('bigStep'); } } bob = Math.max(0, bob - dt * 2.4);
      const q = climbed / D.stairs, k = q % 1, s = Math.floor(q) + (k < .55 ? (k / .55) ** 2 * (3 - 2 * k / .55) : 1); house.userData.climb(s);
      lean += ((phase === 'fly' && flight === 4 ? D.turn * Math.sin(t / TRAY.seconds * Math.PI * 2) : 0) - lean) * Math.min(1, dt); if (phase === 'fly' || phase === 'spill') tray.update(dt, weights(), [lean, 0]); else tray.update(dt, [], [0, 0]); if (phase !== 'spill') slideAll(dt); hand.userData.hold(tray.k);
      if (phase === 'spill' && hold.from) { hold.k = Math.min(1, hold.k + dt / 1.1); const l = Math.hypot(tray.x, tray.z) || 1, g = hold.k * hold.k * 7; let [x, z] = [hold.from[0] + tray.x / l * g, hold.from[1] + tray.z / l * g]; const r = Math.hypot(x, z); if (r > 10.5) { x *= 10.5 / r; z *= 10.5 / r; } [P.x, P.z] = T.w(x, z); for (const p of [...props, ...stuff]) { p.x += tray.x / l * dt * 9; p.z += tray.z / l * dt * 9; p.o.position.x = p.x; p.o.position.z = p.z; } return; }
      if (phase === 'ride') { t += dt; if (t > 10) arrive(); return; }
      if (phase !== 'fly' || T.talking) return;
      t += dt; while (plan.length && plan[0][0] < t) { const [, kind, n] = plan.shift(); bring(kind, n); }
      if (tray.k > TRAY.warn && warn < 0) { warn = 4.2; T.tower('groan'); hisWords(any(SHOUTS[sideOf()])); } if (tray.over > TRAY.spill) return spill(); if (t > TRAY.seconds) pause();
    },
    // the tray tips: the camera leans the other way, and the whole stairwell with it, so that only the tray seems to move
    frame(cam, dt) { if (T.talking) { house.quaternion.identity(); return; } const a = tray.x * RAD * TRAY.tip, b = tray.z * RAD * TRAY.tip, B = T.lift.base, step = Math.sin(bob * Math.PI) * .10; eye.r.setFromEuler(eye.e.set(-b, 0, a, 'XYZ')); eye.c.set(room.x, -B, room.z); cam.position.sub(eye.c).applyQuaternion(eye.r).add(eye.c); cam.quaternion.premultiply(eye.r); cam.position.y -= step; house.quaternion.copy(eye.r); },
    lost() { clear(); again(); }, woke() { T.say('tower.tray.spilled', () => start(Math.max(1, flight))); },
    leave() { clear(); room.open_ = false; T.wordsOff(); },
  };
};
