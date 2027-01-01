// THE MORNING OF DAY ONE (switch `threeDays`), all through his own eyes: Blue on his nose, out of the room, his head in the rain barrel, and his face in the water. No control until he has picked his look.
//   const morning = createMorning({ ... });   morning.wake()   morning.rise(done)   morning.update(dt)   morning.stop()   morning.window = the colors are open
import { renderer } from '../../core.js'; import { AT } from '../../data/dayOne/story.js'; import { colorWindow } from './barrel.js'; import { dressed } from '../../house/index.js';
const soft = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }, el = (cls, n = 0, each) => { const o = document.createElement('div'); o.className = cls; o.hidden = true; for (let i = 0; i < n; i++) { const d = document.createElement('i'); d.style.cssText = each(i); o.append(d); } document.body.append(o); return o; }, R = (a, b) => a + Math.random() * (b - a);
export function createMorning({ H, lift, root, scene, film, stage, barrel, blue, camp, put, look, player, hero, model, sfx, save, wait, hold, houses }) {
  const lids = [el('dayLid')], water = el('dayWater', 34, () => { const w = R(1, 7); return `left:${R(0, 100)}%;width:${w}vh;height:${w}vh;--x:${R(-9, 9)}vw;--s:${R(1.1, 2.1)}s;--d:${R(0, .9)}s`; }), drops = el('dayDrops', 22, () => { const w = R(.7, 2.4); return `left:${R(0, 100)}%;width:${w}vh;height:${w * R(2, 7)}vh;--s:${R(.9, 2.4)}s;--d:${R(0, .7)}s`; }), white = el('dayWhite'), canvas = renderer.domElement;
  const eyes = (how, s = .6) => { for (const l of lids) { l.hidden = how === 'gone'; l.style.setProperty('--t', s + 's'); l.classList.toggle('half', how === 'half'); l.classList.toggle('open', how === 'open'); } }, blur = (px, s) => { canvas.style.transition = `filter ${s}s`; canvas.style.filter = px ? `blur(${px}px)` : ''; }, glare = (v, s) => { white.hidden = false; white.style.transition = `opacity ${s}s`; void white.offsetWidth; white.style.opacity = v; }, veil = (o, on) => { o.hidden = false; void o.offsetWidth; o.classList.toggle('on', on); };
  const F = () => H.foot + .05, bed = AT.bed, head = () => [bed[0] - .55, F() + 1.02, bed[1] - 1.45], sees = () => [bed[0] + 2.1, F() + .85, bed[1] + 4.2], E = barrel.eye, A = barrel.aim, side = [A[0] + .27, A[1], A[2]], eSide = [E[0] + .27, E[1], E[2]]; const whole = v => { for (const h of houses || []) { const d = dressed(h); if (d) d.whole = v; } }; let win = null, drip = 0, nose = 0, t = 0;
  function onNose(on) {          // he sits on the nose of somebody who lies in bed: a hand's width before the camera
    nose = on ? 1 : 0; blue.held = on; if (!on) { scene.add(blue.root); blue.root.scale.setScalar(1); return; } const h = head(), s = sees(), l = Math.hypot(s[0] - h[0], s[1] - h[1], s[2] - h[2]), d = [0, 1, 2].map(i => (s[i] - h[i]) / l); blue.go(() => blue.root.position, { snap: true }); const room = root.getObjectByName('nl:room') || root/* whoever isn't part of the room is dark */, o = room === root ? { x: 0, y: 0, z: 0 } : room.position; room.add(blue.root); blue.root.position.set(-o.x + h[0] + d[0] * 1.05, -o.y + h[1] + d[1] * 1.05 - .16, -o.z + h[2] + d[2] * 1.05); blue.root.scale.setScalar(2.5) /* nothing nearer than that is drawn, so he is bigger and farther away */; blue.root.rotation.set(.75, Math.atan2(d[0], d[2]), 0); blue.root.visible = true;
  }
  const me = {
    eyes, get window() { return win; }, get first() { return { from: head(), at: sees() }; },
    wake() { whole(true); eyes('shut', 0); blur(18, 0); onNose(true); wait(.9, () => { eyes('half', 1.1); sfx('wave', { volume: .3 }); }); wait(2.6, () => { eyes('shut', .16); blur(0, .3); }); wait(2.95, () => eyes('open', .5)); },
    // he looks around, gets up and goes out. Then the barrel
    rise(done) {
      const f = F(), h = head(), s = sees(); let fly = 0;
      film.play([
        { s: 2.9, from: h, at: s, atTo: [bed[0] - 1.9, f + .75, bed[1] + 3.6], run(u, k, dt) { fly += dt; const p = blue.root.position; if (fly < 1.9) { blue.flap(dt, { flap: 5, open: .3 }); p.x += dt * .5 * soft(fly); p.y += dt * (.25 + .3 * Math.sin(fly * 9)); p.z += dt * 2.1 * soft(fly); blue.root.rotation.x = .1; } else blue.root.visible = false; } },
        { s: 1.7, from: h, to: [bed[0] - .05, f + 1.62, bed[1] + .55], at: [bed[0] - 1.9, f + .75, bed[1] + 3.6], atTo: [bed[0] + .1, f + 1.15, -5.6], begin() { onNose(false); blue.go(null); } },
        { s: 1.9, from: [bed[0] - .05, f + 1.62, bed[1] + .55], to: [0, f + 1.62, -6.9], at: [bed[0] + .1, f + 1.15, -5.6], atTo: [.05, f + 1.45, -4.2], run(u) { if (u > 1.25 && !white.dataset.on) { white.dataset.on = 1; glare(1, .5); sfx('doorWood|cardTick', { volume: .5 }); } } },
        { s: 3.0, from: [-.02, f + 1.62, -3.9], to: [.2, f + 1.62, -3.5], at: [-3, f - 2.2, 50], atTo: [3, f - 2.6, 50], begin() { whole(false); delete white.dataset.on; put(...AT.wash); player.rotation.y = Math.atan2(AT.barrel[0] - AT.wash[0], AT.barrel[1] - AT.wash[1]); glare(1, 0); wait(.15, () => glare(0, 1.5)); sfx('wave', { volume: .5 }); } },
      ], dunk, { bars: false });
      function dunk() {
        if (white.dataset.on) delete white.dataset.on; glare(0, .4); put(...AT.wash); player.rotation.y = Math.atan2(AT.barrel[0] - AT.wash[0], AT.barrel[1] - AT.wash[1]); if (camp?.spout) camp.spout.visible = false; barrel.clear = 0; barrel.on = true; drip = .01; const low = [E[0], barrel.y + .10, E[2] - .34];
        film.play([
          { s: 1.5, from: [.9, f + 1.62, -3.3], to: [E[0], E[1] + .25, E[2] + .2], at: [3, f + .6, -3.9], atTo: A },
          { s: 2.5, from: [E[0], E[1] + .25, E[2] + .2], to: E, at: A },
          { s: .42, from: E, to: low, at: A, begin() { drip = 0; }, run(u) { if (u > .26 && !water.classList.contains('on')) { veil(water, true); barrel.splash(1); sfx('wave', { volume: .8, pitch: 1.5 }); } } },
          { s: 2.1, from: low, at: A, begin() { veil(water, true); sfx('seaTake', { volume: .22, pitch: 1.5 }); } },
          { s: .5, from: low, to: E, at: A, begin() { veil(water, false); veil(drops, true); barrel.splash(1); sfx('wave', { volume: .7, pitch: 1.8 }); } },
          { s: 2.5, from: E, at: A, run(u) { if (u > .5 && barrel.clear < 1) barrel.clear = 1; if (u > 1.5) veil(drops, false); } },
          { s: .9, from: E, to: eSide, at: A, atTo: side },
        ], pick, { skip: false, bars: false });
      }
      function pick() { hold({ from: eSide, at: side }); document.documentElement.classList.add('dayLooking'); win = colorWindow({ hero: hero(), model: model(), sfx, done: out }); }
      function out() {          // and the camera goes out behind him
        win = null; document.documentElement.classList.remove('dayLooking'); save(); hold(null); look(180, 8); water.hidden = drops.hidden = white.hidden = true;
        film.play([{ s: 1.7, from: eSide, at: side, atTo: [A[0], A[1] + .3, A[2] - .6], blend: k => soft(k) }], () => { barrel.on = false; if (camp?.spout) camp.spout.visible = true; player.rotation.y = 0; eyes('gone'); done(); }, { skip: false, bars: false });
      }
    },
    update(dt) { t += dt; if (nose) blue.flap(dt, { flap: .22 + .3 * Math.max(0, Math.sin(t * .9)), open: .42 }); if (drip > 0 && (drip -= dt) <= 0) { drip = .75 + .3 * Math.random(); barrel.splash(.30); sfx('cardTick', { volume: .12, pitch: 2.1 }); } },
    stop() { whole(false); eyes('gone'); blur(0, 0); if (nose) onNose(false); drip = 0; barrel.on = false; water.hidden = drops.hidden = white.hidden = true; if (camp?.spout) camp.spout.visible = true; document.documentElement.classList.remove('dayLooking'); win?.close?.(); win = null; },
  };
  return me;
}
