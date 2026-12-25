// THE BUTTERFLY'S VIEW (switch `butterflyView`): press B, and the blue butterfly flies up with the camera, so one sees the land lying ahead. Drag to look
// around, scroll to go higher, B, Esc or any ability key to come down. Numbers and words: js/data/land/bloomView.js.
// The hero stands still meanwhile. It never starts in a fight, and it comes down at once when he loses health.
import * as THREE from 'three';
import { BUTTERFLY_VIEW as V } from '../../data/land/bloomView.js';
import { makeButterfly } from '../../fx/butterflyLook.js';
import { icon } from '../../ui/icons.js';
import { menuOpen } from '../../menus.js';
import { note, puff } from './sounds.js';

const S = Math.sin, C = Math.cos, RAD = Math.PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = k => k * k * (3 - 2 * k);
export function createButterflyView({ land, H, root, env, lift, views, met = () => true }) {
  const { player, st, enemies } = env, P = player.position, b = makeButterfly({ size: V.fly.size, glow: V.fly.glow }), at = new THREE.Vector3(), goal = new THREE.Vector3(), way = new THREE.Vector3(), html = document.documentElement;
  b.root.name = 'viewButterfly'; b.root.rotation.order = 'YXZ'; root.add(b.root); b.root.position.set(P.x, -60, P.z);
  let k = 0, on = false, quick = false, yaw = 0, tilt = V.tilt, high = V.height, wantYaw = 0, wantTilt = V.tilt, wantHigh = V.height, y = 0, hp = 0, t = 0, hold = null, drawn = 0, flying = false, most = V.height;
  const button = document.createElement('button'), hint = document.createElement('div'); button.id = 'lookOut'; button.type = 'button'; button.title = V.words.button; button.setAttribute('aria-label', V.words.button); button.innerHTML = icon('butterfly') + `<b>${V.label}</b>`; hint.id = 'lookOutHint'; hint.textContent = V.words.hint; document.body.append(button, hint);
  const fighting = () => enemies.some(e => !e.dead && !e.calm && !e.peace && Math.hypot(e.g.position.x - P.x, e.g.position.z - P.z) < V.near);
  const free = () => met() && !st.dead && !st.jump && !st.dodge && !(st.frozen > 0) && !views().filming() && lift.air == null && !html.classList.contains('landFilmOn') && !env.game?.G.paused && !menuOpen() && !document.querySelector('dialog[open],#inv.open');
  function open() {
    if (on || k > 0 || !free()) return; if (fighting()) { env.toast(V.words.busy); return; }
    on = flying = true; quick = false; yaw = wantYaw = 0; tilt = wantTilt = V.tilt; high = wantHigh = most = V.height; for (const p of land.plants) if (p.kind === 'clock' && p.h > 9 && Math.hypot(p.x - P.x, p.z - P.z) < V.crowns) most = Math.max(most, (p.y ?? H.groundAt(p.x, p.z)) + p.h + p.R + V.above - lift.heroY); high = wantHigh = most; y = lift.heroY + 12.5; hp = st.hp; hold = null;
    html.classList.add('landFilmOn', 'lookingOut'); for (const [n, f] of LISTEN) addEventListener(n, f, { capture: true, passive: false });
    puff({ dur: 2.2, peak: .16, from: 420, to: 1700 }); [659, 784, 988].forEach((n, i) => note(n, { delay: .1 + i * .14, dur: 1.5, peak: .05 }));
  }
  function close(fast = false) {
    if (!on) return; on = false; quick = fast; hold = null; for (const [n, f] of LISTEN) removeEventListener(n, f, { capture: true }); html.classList.remove('lookingOut'); if (fast) html.classList.remove('landFilmOn');
    puff({ dur: fast ? .4 : .9, peak: .12, from: 1200, to: 320 });
  }
  function settle() { flying = false; views().drive(null); html.classList.remove('landFilmOn', 'lookingOut'); b.root.position.set(P.x, -60, P.z); }
  const stop = e => { e.preventDefault(); e.stopImmediatePropagation(); };
  const LISTEN = [
    ['pointerdown', e => { stop(e); if (e.button === 0 || e.pointerType !== 'mouse') hold = [e.clientX, e.clientY]; }],
    ['pointermove', e => { if (hold) { stop(e); wantYaw -= (e.clientX - hold[0]) * V.turn; wantTilt = clamp(wantTilt + (e.clientY - hold[1]) * V.turn * .7, V.tiltMin, V.tiltMax); hold = [e.clientX, e.clientY]; } }],
    ['pointerup', e => { stop(e); hold = null; }], ['pointercancel', () => { hold = null; }], ['click', stop],
    ['wheel', e => { stop(e); wantHigh = clamp(wantHigh + e.deltaY * .012, V.lowest, Math.max(V.highest, most + 12)); }],
    ['keydown', e => { if (/^F\d+$/.test(e.key) || e.ctrlKey || e.metaKey || e.altKey) return; const turn = { ArrowLeft: -9, ArrowRight: 9 }[e.key]; stop(e); if (turn) wantYaw += turn; else if (!e.repeat) close(); }],
  ];
  addEventListener('keydown', e => { if (e.code !== V.key || e.repeat || on || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName)) return; open(); });
  button.addEventListener('pointerdown', e => e.stopPropagation()); button.addEventListener('click', e => { e.stopPropagation(); button.blur(); open(); });
  return {
    get up() { return k; }, open, close,
    update(dt) {
      t += dt; button.hidden = !met(); if (!flying) return;
      if (on && (st.dead || st.hp < hp - .5)) close(true); hp = st.hp;
      if (on || k > .35) { st.frozen = Math.max(st.frozen || 0, .12); st.target = null; }
      k = clamp(k + (on ? dt / V.up : -dt / (quick ? V.hurry : V.down)), 0, 1); if (!on && k <= 0) return settle();
      const q = 1 - Math.exp(-dt * V.ease); yaw += (wantYaw - yaw) * q; tilt += (wantTilt - tilt) * q; high += (wantHigh - high) * q * .5;
      const s = S(yaw * RAD), c = -C(yaw * RAD), x = P.x - s * V.back, z = P.z - c * V.back;          // where it looks: s to the east, c to the south
      let top = lift.heroY + high; for (const d of [0, 6, 14]) top = Math.max(top, H.groundAt(x + s * d, z + c * d) + V.over - d * .12); y += (top - y) * (1 - Math.exp(-dt * 3.2));
      goal.set(x, y + .25 * S(t * .9), z); views().drive({ x: goal.x, y: goal.y, z: goal.z, yaw, up: tilt + .35 * S(t * .7) }, 1 - ease(k));
    },
    // the butterfly is put in front of the camera of this very picture, in the land's own heights
    frame(cam, dt) {
      if (++drawn < 12) { b.root.position.set(P.x, H.groundAt(P.x, P.z) + 1, P.z); b.root.scale.setScalar(.01); return; }          // drawn behind the loading screen, so its wings are ready
      if (!flying) { b.root.visible = false; return; } b.root.visible = true; const F = V.fly, e = ease(k);
      cam.getWorldDirection(way); const h = Math.atan2(way.x, -way.z), sx = C(h), sz = S(h);
      at.copy(cam.position).addScaledVector(way, F.ahead); at.x += sx * (F.side + .28 * S(t * .8)); at.z += sz * (F.side + .28 * S(t * .8)); at.y += lift.base - F.low + .16 * S(t * 1.7);
      goal.set(P.x + .6, lift.heroY + 2.1, P.z); b.root.position.lerpVectors(goal, at, ease(Math.min(1, e * 1.35))); b.root.scale.setScalar(clamp(k * 5, .01, 1));
      b.root.rotation.set(.62, -h + .25 * S(t * .6), .14 * S(t * 1.3)); b.update(dt, { flap: on && k < 1 ? 11 : 4.5 + 2 * S(t * .5), open: .3 });
    },
    reset() { if (flying) { on = false; for (const [n, f] of LISTEN) removeEventListener(n, f, { capture: true }); k = 0; settle(); } },
  };
}
