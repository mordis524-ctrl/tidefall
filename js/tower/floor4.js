// FLOOR 4, SOMEBODY'S BIRTHDAY: forty monsters, one cake, and nobody knows whose it is. Look around, talk, never ask, then put the cake down in front of the right one.
import * as THREE from 'three';
import { PARTY as R } from '../data/tower/play.js';
import { MURMURS } from '../data/tower/index.js';
import { PARTY, guest } from './partyBodies.js';
import { PROPS, roll } from './props.js';
import { createNapkin } from './napkin.js';

const NAMED = { brack: [2.0, -2.5, .1], nettle: [-4.3, 7.5, .9], crumb: [2.7, 2.7, -.5], fidget: [6.3, 5.0, 1.4], flitter: [.2, -4.6, 0], harold: [9.0, -1.8, -.75], clack: [-7.9, -4.0, .9], ledge: [3.9, -7.0, .5] };
const TABLES = [[-5.2, 1.1], [-3.2, -5.4], [4.7, .4], [-1.6, 4.9], [-6.2, 4.6]], STOOL = [-3.2, 7.9];
export default async T => {
  const { P, hands } = T, found = new Set(T.mine.was.clues || []), again = T.again, napkin = again ? null : createNapkin(found, R.candles);
  T.put('streamers', 0, 0); T.put('calendar', -5.1, -9.6, { yaw: .47 }); T.put('coatRail', -5.8, 8.6, { yaw: 2.6, block: [3.2, 1.2] }); T.put('stool', ...STOOL); T.put('floorLamp', 8.2, .5, { block: [.5, .5] }); T.put('snackTable', 7.9, 4.8, { block: [1.5, 2.6], yaw: -.1 }); T.put('presents', 6.3, -7.2, { block: [3.2, 1.9], yaw: -.5, s: 1.1 }); T.put('hookRow', -8.6, 6.6, { yaw: 2.2 }); T.put('mittens', 4.4, -4.9, { yaw: .4 }); for (const [x, z, n] of [[-9.6, 1.2, 3], [9.9, -4.6, 4], [-2.6, -9.9, 2], [3.4, -9.6, 3]]) T.put('balloons', x, z, { n });
  T.put('cakeTable', 0, -1); T.block(0, -1, 1.8, 1.8); TABLES.forEach(([x, z], i) => { T.put('tableRound', x, z, { n: i }); T.block(x, z, 1.25, 1.25); });

  // ---- who's here ----
  const all = {}; for (const [id, [x, z, f]] of Object.entries(NAMED)) { const at = again && id === 'nettle' ? [0, 1.15, .1] : again && id === 'harold' ? [-7.6, 7.0, 2.3] : [x, z, f]; all[id] = T.person(id, ...at, PARTY[id](id === 'nettle' && again ? { coat: false, load: false, mittens: T.story.quests && (T.env.hero().story.picks['tower.nettle'] === 'mittens') } : undefined)); }
  T.block(...(again ? [-7.6, 7.0] : [9.0, -1.8]), 2, 1.6);
  const spots = []; TABLES.forEach(([x, z], i) => { for (let k = 0; k < 4; k++) { const a = k * 1.571 + i * .7 + .4; spots.push([x + Math.sin(a) * 1.42, z + Math.cos(a) * 1.42, a + Math.PI]); } }); for (const [x, z] of [[-9.2, -1.2], [-8.8, -2.9], [-6.3, -7.9], [-1, -8.9], [1.6, -8.4], [2.6, -5.2], [-1.6, -3.1], [6.9, -3.6], [6.4, 2.6], [3.2, 6.2], [4.6, 7.6], [1.9, 1.1]]) spots.push([x, z, Math.atan2(-x, -1 - z)]);
  const folk = spots.slice(0, 32).map(([x, z, f], i) => { const b = guest(i), [X, Z] = T.w(x, z); b.root.position.set(X, 0, Z); b.root.rotation.y = f; b.root.scale.setScalar(.9 + .3 * roll(i, 9)); T.env.scene.add(b.root); return { b, x, z, f, dx: 0, dz: 0, i, quiet: 0 }; });
  let mood = 'idle', until = 0, music = 0, beat = 0, sung = 0, notes = 0, met = again, candles = R.candles, burn = R.seconds, lit = false, cake = null, right = false, over = again, held = null;

  // ---- the cake ----
  const onTable = () => { cake?.removeFromParent(); cake = PROPS.cake({ s: 1.15 }); T.add(cake, 0, -1, { y: .76 }); cake.scale.setScalar(1.15); cake.where = 'table'; show(); };
  function show() { cake?.userData.flames.forEach((f, i) => { f.visible = i < candles; }); if (cake) cake.userData.glow.material.opacity = .08 + .34 * candles / R.candles; napkin?.candles(candles, lit && !over, burn < 15); }
  function take() { if (hands.held || over || right) return; lit = true; T.tower('carry'); cake.removeFromParent(); cake.scale.setScalar(.95); cake.where = 'hands'; held = cake; hands.take({ name: 'cake', mesh: cake, slow: R.slow, throws: false, puts: true, keep: () => {}, onDown(x, z) { held = null; T.root.add(cake); cake.position.set(x - T.room.x, .02, z - T.room.z); cake.where = 'floor'; if (!placing) near(); } }); show(); if (!T.mine.was.carry) { T.mine.was.carry = 1; T.env.toast('Walk. Put it down in front of whoever it belongs to'); } }
  let placing = false; function drop() { placing = true; hands.drop(); placing = false; }
  function pinch(n = 1) { if (over || right) return; candles -= n; burn = R.seconds; T.tower('candleOut'); const [x, z] = cake.where === 'hands' ? T.l() : [cake.position.x, cake.position.z]; T.bits.spray('dust', ...[T.w(x, z)[0], 1.4, T.w(x, z)[1]], 5, ['#d8d0e0'], { speed: .3, up: 1, size: .3, life: 1.2, pull: -.4 }); if (candles <= 0) { candles = 0; show(); T.then(dark); } else show(); }
  function dark() { if (held) drop(); music = -9; T.room.look = { ...T.room.look, sun: { color: '#3a3a70', strength: .25 }, fill: { sky: '#3a3a6a', ground: '#1a1430', strength: .45 }, lamp: .15 }; T.rooms.redress(); T.say('tower.party.out', () => { candles = R.candles; burn = R.seconds; T.room.look = bright; T.rooms.redress(); T.tower('candleOn'); onTable(); lit = false; music = 0; show(); }); }
  const bright = T.room.look;

  // ---- in front of whom? ----
  const names = { nettle: 'Nettle', crumb: 'Crumb', fidget: 'Fidget', flitter: 'Miss Flitter', harold: 'Harold', clack: 'Granny Clack', ledge: 'Mr. Ledge', brack: 'Uncle Brack' };
  function closest(r = 1.9) { const [x, z] = T.l(); let best = null, m = r; for (const id in all) { const [a, b] = T.where(id), d = Math.hypot(x - a, z - b) - (id === 'harold' ? 1.1 : 0); if (d < m) { m = d; best = { id, x: a, z: b, d }; } } for (const g of folk) { const d = Math.hypot(x - g.x - g.dx, z - g.z - g.dz); if (d < Math.min(m, 1.5)) { m = d; best = { id: 'any', g, x: g.x + g.dx, z: g.z + g.dz, d }; } } return best; }
  function near() { /* set down in the middle of nowhere: it just stands there and burns */ }
  function serve(who) { drop(); if (who.id === 'nettle') return win(); const [x, z] = T.l(), k = .8 / Math.max(.8, Math.hypot(who.x - x, who.z - z)); cake.position.set(x + (who.x - x) * k, .02, z + (who.z - z) * k); const s = T.plan.talk.wrong.includes('tower.party.wrong.' + who.id) ? who.id : 'any'; T.say('tower.party.wrong.' + s, () => pinch()); if (who.g) who.g.sad = 3; }
  T.offer({ at: () => { const c = closest(); return held && c ? [c.x, c.z] : [99, 99]; }, r: 3.2, when: () => !!held && !T.talking && !!closest(), name: () => { const c = closest(); return 'Put the cake down in front of ' + (c?.id === 'any' ? 'this one' : names[c?.id] || 'them'); }, run: () => { const c = closest(); if (c) serve(c); } });
  T.offer({ at: () => [cake.position.x, cake.position.z], r: 2.5, when: () => !!cake && !held && met && !over && !right && !T.talking, name: () => lit ? 'Pick up the cake' : 'Take the cake', run: take });
  T.on('take', () => T.then(take)); T.on('asked', () => { mood = 'gasp'; until = 3.2; music = -4; T.tower('gaspAll'); T.then(() => pinch()); });

  // ---- the clues ----
  const clue = id => { if (found.has(id)) return; found.add(id); T.mine.was.clues = [...found]; T.save(); T.tower('clue'); napkin?.draw(); };
  for (const [id, at, name, r] of [['calendar', [-4.8, -9.0], 'Look at the calendar', 1.9], ['presents', [5.7, -6.0], 'Look at the presents', 1.9], ['mittens', [4.4, -4.9], 'Look at the open parcel', 1.5], ['hooks', [-8.1, 6.2], 'Look at the hooks', 1.9]]) T.offer({ at, r, name, when: () => !T.talking && !held && !again, run: () => T.say('tower.party.' + id, () => { if (id !== 'presents') clue(id); }) });

  // ---- and then ----
  function win() { right = true; T.root.add(cake); cake.position.set(STOOL[0], .37, STOOL[1]); T.move('nettle', -4.1, 7.5, .6); music = -99; mood = 'still'; for (const id in all) if (id !== 'nettle') T.move(id, ...T.where(id), Math.atan2(-4.1 - T.where(id)[0], 7.5 - T.where(id)[1])); T.say('tower.party.right', () => { over = true; napkin?.off(); T.mine.was.clues = []; T.give('cake'); T.done(); T.open(); mood = 'sing'; until = 14; music = 0; T.env.toast('A slice of cake, for the stairs'); }); }
  function scenes() { const s = T.talking && T.story.quests.talk.state?.scene; if (!s || s === last) return; last = s; if (s === 'tower.party.ledge') T.later(.1, () => clue('presents'));
    if (s === 'tower.party.right.coat' || s === 'tower.party.right.mittens') { const o = all.nettle, m = s.endsWith('mittens'), b = PARTY.nettle({ coat: m, mittens: m, load: false }); b.root.position.copy(o.own.position); b.root.rotation.copy(o.own.rotation); o.own.removeFromParent(); T.env.scene.add(b.root); o.own = b.root; o.body = b; T.story.quests.body('nettle', b.root, {}); T.sfx('sparkles'); }
    if (s === 'tower.party.right.sing') { mood = 'sing'; until = 99; sung = 0; T.later(2.2, () => { T.sfx('slam'); T.env.shake(.35); const [X, Z] = T.w(-1, 3.4); T.bits.spray('chip', X, 5, Z, 16, ['#f0e0c8', '#d8c0a0'], { speed: 1.4, up: 0, size: .3, life: 2 }); T.bits.spray('dust', X, .4, Z, 12, ['#efe2d0'], { speed: 2, up: .8, size: .9, life: 1.4, pull: .2 }); }); } }
  let last = null;
  if (again) { T.open(true); candles = 0; onTable(); T.put('oldChair', 1.9, -.4, { yaw: -1.7 }); }
  else onTable();

  return {
    held: true,
    greet(p, asking) { if (again) return p.id === 'nettle' && !last ? (asking ? 'tower.party.again' : (last = 'x', 'tower.party.again')) : null; if (over) return null; if (asking) return null; if (p.id === 'brack') return met ? 'tower.party.go' : (met = true, 'tower.party'); return T.story.quests.book.scenes.has('tower.party.' + p.id) ? 'tower.party.' + p.id : null; },
    update(dt) {
      const [x, z] = T.l(), t = T.clock; scenes(); if (!met && !T.talking && (z < 4.6 || Math.hypot(x, z + 1) < 5)) { met = true; T.say('tower.party'); }
      if (until > 0 && (until -= dt) <= 0) mood = 'idle';
      // the clock runs once he has had the cake in his hands
      if (lit && !over && !right && !T.talking && candles > 0) { const was = burn; burn -= dt; if (was > 15 && burn <= 15) show(); if (burn <= 0) pinch(); }
      cake?.userData.flames.forEach((f, i) => { const k = .85 + .25 * Math.sin(t * 13 + i * 2.1) + (held && T.st.dodge ? -.4 : 0), weak = i === candles - 1 && burn < 15 ? .5 : 1; f.scale.set(k, (k + .15 * Math.sin(t * 21 + i)) * weak, k); f.rotation.z = held ? Math.sin(t * 5 + i) * .22 : 0; });
      // music: six beats in two seconds, and nothing at all when somebody has asked
      music += dt; if (music > .3) { music -= .3; if (mood === 'sing') { if (++beat % 2 === 0) T.tower('choir', sung++); } else if (mood === 'idle' && !T.talking) T.tower('waltz', beat++); }
      if (mood === 'sing' && (notes -= dt) < 0) { notes = .22; const a = Math.random() * 6.28, r = 2 + Math.random() * 7; T.bits.spray('leaf', ...(([X, Z]) => [X, 4.5, Z])(T.w(Math.sin(a) * r, Math.cos(a) * r)), 3, ['#e8506a', '#ffd34a', '#4ab0c0', '#8a5ab0'], { speed: .6, up: 0, size: .16, life: 2.6, pull: 1.6, drag: .6 }); }
      for (const id in all) { const o = all[id]; o.state = mood === 'still' ? 'idle' : mood; }
      for (const g of folk) { // he comes through: they step aside, politely, and say something
        const dx = g.x + g.dx - x, dz = g.z + g.dz - z, d = Math.hypot(dx, dz) || 1, push = Math.max(0, 1.02 - d); g.dx += (dx / d * push * 8 - g.dx * 1.4) * dt; g.dz += (dz / d * push * 8 - g.dz * 1.4) * dt; g.quiet -= dt; g.sad = Math.max(0, (g.sad || 0) - dt);
        const [X, Z] = T.w(g.x + g.dx, g.z + g.dz), r = g.b.root; r.position.set(X, 0, Z); const to = mood === 'gasp' ? Math.atan2(x - g.x, z - g.z) : mood === 'still' || mood === 'sing' ? Math.atan2(-4.1 - g.x, 7.5 - g.z) : d < 2.2 ? Math.atan2(-dx, -dz) : g.f, q = to - r.rotation.y; r.rotation.y += Math.atan2(Math.sin(q), Math.cos(q)) * Math.min(1, dt * 5);
        g.b.pose(mood === 'still' ? 'idle' : mood, 1, 0, t); if (d < R.brush && g.quiet < 0 && murmur < 0 && mood === 'idle' && !T.talking) { g.quiet = 24; murmur = 2.4; T.words(MURMURS[g.i], () => [r.position.x, 1.75, r.position.z], { small: true, life: 2.6 }); } }
      murmur -= dt;
    },
    // while two of them talk, nobody stands in the picture
    frame(cam) { const on = T.talking, [x, z] = T.l(), cx = cam.position.x - T.room.x, cz = cam.position.z - T.room.z, dx = x - cx, dz = z - cz, l = Math.hypot(dx, dz) || 1, hide = (r, w) => { const a = r.position.x - T.room.x - cx, b = r.position.z - T.room.z - cz, k = (a * dx + b * dz) / l, side = Math.abs(a * dz - b * dx) / l, off = on && k > -1 && k < l - .8 && side < w; for (const c of r.children) if (!c.isSprite) c.visible = !off; };
      for (const g of folk) hide(g.b.root, 1.1); const who = closest(3)?.id; for (const id in all) hide(all[id].own, id === who ? -1 : id === 'harold' ? 2 : 1.3); },
    leave() { napkin?.off(); for (const g of folk) g.b.root.removeFromParent(); cake?.removeFromParent(); T.room.look = bright; },
  };
};
let murmur = 0;
