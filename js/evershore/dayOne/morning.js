// THE MORNING OF DAY ONE (switch `threeDays`), all through his own eyes: Blue on his nose, out of the room, his head in the rain barrel. Then one sees him for the first time, turns him around and picks his look.
//   const morning = createMorning({ ... });   morning.wake()   morning.rise(done)   morning.update(dt)   morning.stop()   morning.window = the colors are open
import { renderer } from '../../core.js'; import { AT } from '../../data/dayOne/story.js'; import { colorWindow } from './barrel.js'; import { dressed } from '../../house/index.js';
const soft = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }, el = (cls, n = 0, each) => { const o = document.createElement('div'); o.className = cls; o.hidden = true; for (let i = 0; i < n; i++) { const d = document.createElement('i'); d.style.cssText = each(i); o.append(d); } document.body.append(o); return o; }, R = (a, b) => a + Math.random() * (b - a);
export function createMorning({ H, lift, root, scene, film, stage, barrel, blue, camp, put, look, player, hero, model, sfx, save, wait, hold, houses }) {
  const lids = [el('dayLid')], water = el('dayWater', 34, () => { const w = R(1, 7); return `left:${R(0, 100)}%;width:${w}vh;height:${w}vh;--x:${R(-9, 9)}vw;--s:${R(1.1, 2.1)}s;--d:${R(0, .9)}s`; }), drops = el('dayDrops', 22, () => { const w = R(.7, 2.4); return `left:${R(0, 100)}%;width:${w}vh;height:${w * R(2, 7)}vh;--s:${R(.9, 2.4)}s;--d:${R(0, .7)}s`; }), white = el('dayWhite'), canvas = renderer.domElement;
  const eyes = (how, s = .6) => { for (const l of lids) { l.hidden = how === 'gone'; l.style.setProperty('--t', s + 's'); l.classList.toggle('half', how === 'half'); l.classList.toggle('open', how === 'open'); } }, blur = (px, s) => { canvas.style.transition = `filter ${s}s`; canvas.style.filter = px ? `blur(${px}px)` : ''; }, glare = (v, s) => { white.hidden = false; white.style.transition = `opacity ${s}s`; void white.offsetWidth; white.style.opacity = v; }, veil = (o, on) => { o.hidden = false; void o.offsetWidth; o.classList.toggle('on', on); };
  const F = () => H.foot + .05, bed = AT.bed, head = () => [bed[0] - .55, F() + 1.02, bed[1] - 1.45], sees = () => [bed[0] + 2.1, F() + .85, bed[1] + 4.2], E = barrel.eye, A = barrel.aim; const whole = v => { for (const h of houses || []) { const d = dressed(h); if (d) d.whole = v; } }; let win = null, nose = 0, yaw = 0, grab = null, t = 0;
  function onNose(on) {          // he sits on the nose of somebody who lies in bed: a hand's width before the camera
    nose = on ? 1 : 0; blue.held = on; if (!on) { scene.add(blue.root); blue.root.scale.setScalar(1); return; } const h = head(), s = sees(), l = Math.hypot(s[0] - h[0], s[1] - h[1], s[2] - h[2]), d = [0, 1, 2].map(i => (s[i] - h[i]) / l); blue.go(() => blue.root.position, { snap: true }); const room = root.getObjectByName('nl:room') || root/* whoever isn't part of the room is dark */, o = room === root ? { x: 0, y: 0, z: 0 } : room.position; room.add(blue.root); blue.root.position.set(-o.x + h[0] + d[0] * 1.05, -o.y + h[1] + d[1] * 1.05 - .16, -o.z + h[2] + d[2] * 1.05); blue.root.scale.setScalar(2.5) /* nothing nearer than that is drawn, so he is bigger and farther away */; blue.root.rotation.set(.75, Math.atan2(d[0], d[2]), 0); blue.root.visible = true;
  }
  // dragging him around, and the arrow keys
  const down = e => { if (e.target.closest?.('.dayLook')) return; grab = e.clientX; document.documentElement.classList.add('dayTurning'); e.stopPropagation(); }, move = e => { if (grab === null) return; yaw += (e.clientX - grab) * .0105; grab = e.clientX; }, up_ = () => { grab = null; document.documentElement.classList.remove('dayTurning'); }, keys = e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { yaw += e.key === 'ArrowLeft' ? -.22 : .22; e.preventDefault(); e.stopPropagation(); } };
  const turnable = on => { const f = on ? 'addEventListener' : 'removeEventListener'; window[f]('pointerdown', down, true); window[f]('pointermove', move, true); window[f]('pointerup', up_, true); window[f]('keydown', keys, true); if (!on) up_(); };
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
        if (white.dataset.on) delete white.dataset.on; glare(0, .4); put(...AT.wash); player.rotation.y = Math.atan2(AT.barrel[0] - AT.wash[0], AT.barrel[1] - AT.wash[1]); if (camp?.spout) camp.spout.visible = false; const low = [E[0], barrel.y + .10, E[2] - .34], up = [E[0] + .05, f + 1.62, E[2] + .35];
        film.play([
          { s: 1.5, from: [.9, f + 1.62, -3.3], to: [E[0], E[1] + .25, E[2] + .2], at: [3, f + .6, -3.9], atTo: A },
          { s: 1.3, from: [E[0], E[1] + .25, E[2] + .2], to: E, at: A },
          { s: .42, from: E, to: low, at: A, run(u) { if (u > .26 && !water.classList.contains('on')) { veil(water, true); barrel.splash(1); sfx('wave', { volume: .8, pitch: 1.5 }); } } },
          { s: 2.1, from: low, at: A, begin() { veil(water, true); sfx('seaTake', { volume: .22, pitch: 1.5 }); } },
          // up again, water running over his eyes, and there is the sea
          { s: 2.3, from: low, to: up, at: [A[0], A[1], A[2] + .6], atTo: [E[0] + 4, f + 1.1, 40], begin() { veil(water, false); veil(drops, true); barrel.splash(1); sfx('wave', { volume: .7, pitch: 1.8 }); }, run(u) { if (u > 1.3) veil(drops, false); if (u > 1.85 && !white.dataset.on) { white.dataset.on = 1; glare(1, .4); } } },
        ], pick, { skip: false, bars: false });
      }
      // his look: he stands there himself, and turns when one drags him, with the arrow keys or the right stick
      function pick() {
        delete white.dataset.on; drops.hidden = water.hidden = true; if (camp?.spout) camp.spout.visible = true; put(...AT.look.at); yaw = AT.look.face; player.rotation.y = yaw; const p = AT.look, y = H.groundAt(...p.at); hold({ from: [p.from[0], y + p.from[1], p.from[2]], at: [p.aim[0], y + p.aim[1], p.aim[2]], bare: false }); glare(1, 0); wait(.1, () => glare(0, .9));
        document.documentElement.classList.add('dayLooking'); win = colorWindow({ hero: hero(), model: model(), sfx, done: out }); turnable(true);
      }
      function out() {          // and the camera goes behind him
        turnable(false); win = null; document.documentElement.classList.remove('dayLooking'); save(); sfx('uiOpen|turn', { volume: .4 }); glare(1, .3); wait(.35, () => { hold(null); put(...AT.look.at); player.rotation.y = AT.look.face; look(...AT.look.after); /* from the front, the lighthouse behind him. By the barrel the camera had the tower in its back: nothing to see, no room to turn (the owner, Jan 1, 2027, 7:47 pm) */ water.hidden = drops.hidden = true; eyes('gone'); done(); glare(0, .7); wait(.8, () => { white.hidden = true; }); });
      }
    },
    update(dt) { t += dt; if (nose) blue.flap(dt, { flap: .22 + .3 * Math.max(0, Math.sin(t * .9)), open: .42 }); if (win) { let x = 0; for (const p of navigator.getGamepads?.() || []) if (p && Math.abs(p.axes[2] || 0) > .2) x = p.axes[2]; yaw += x * dt * 2.6; player.rotation.y = yaw; } },
    stop() { whole(false); eyes('gone'); blur(0, 0); if (nose) onNose(false); turnable(false); water.hidden = drops.hidden = white.hidden = true; if (camp?.spout) camp.spout.visible = true; document.documentElement.classList.remove('dayLooking'); win?.close?.(); win = null; },
  };
  return me;
}
