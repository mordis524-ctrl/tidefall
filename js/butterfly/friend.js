// THE BLUE BUTTERFLY AT YOUR SIDE (switch `butterflyFriend`): how it flies, and what it does when it warns. Whom it warns about: warnRules.js.
// Numbers, words and the places it keeps away from: js/data/butterflyFriend.js. Made in js/game/start.js, update(dt) once a frame before the camera
// is drawn. It is only a picture and a voice: nothing can hit it, it can't be clicked, and it never stops the hero.
import * as THREE from 'three';
import { FLUTTER as F, KEEPS_AWAY, WARN } from '../data/butterflyFriend.js';
import { BOAT, boatHere } from '../data/boat.js';
import { makeButterfly } from '../fx/butterflyLook.js';
import { say } from '../ui/spoken.js';
import { graphics } from '../graphics/preferences.js';
import { lineFor, openFlutter, warned, whom } from './warnRules.js';

const S = Math.sin, C = Math.cos, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), R = (a, b) => a + Math.random() * (b - a);
export function spotsToAvoid(zone) {
  const out = [...(KEEPS_AWAY[zone] || [])], b = BOAT[zone];
  if (b && boatHere(zone)) { out.push(b.step); if (b.berth) out.push([b.berth.x, b.berth.z]); }
  return out;
}
export function createButterflyFriend({ scene, player, G, st, enemies, zone, groundY, walkable, sfx, atlas, bossScene, boat = () => null, hidden = () => false }) {
  const b = makeButterfly({ size: F.size }), halo = b.root.children.find(o => o.isSprite), P = player.position, avoid = spotsToAvoid(zone);
  const pos = new THREE.Vector3(), vel = new THREE.Vector3(), to = new THREE.Vector3(), aim = new THREE.Vector3(), d3 = new THREE.Vector3(), was = new THREE.Vector3(1e9, 0, 0);
  let t = R(0, 9), fade = 0, tuck = 0, war = 0, still = 0, sit = 0, look = 0, hero = null, act = null, placed = false, alarm = 0, drawn = 0;
  b.root.name = 'butterflyFriend'; scene.add(b.root);

  // outside every circle it keeps away from (a spot for it, or itself)
  function clear(v, pad = 0) { let moved = false; for (const [x, z] of avoid) { const dx = v.x - x, dz = v.z - z, d = Math.hypot(dx, dz), r = F.away + pad; if (d >= r) continue; const k = d > .01 ? r / d : 0; v.x = x + (k ? dx * k : r); v.z = z + (k ? dz * k : 0); moved = true; } return moved; }
  const up = e => !e.dead && !e.calm && !(e.valeThink && e.def.giant && e.brain?.state === 'asleep') && Math.hypot(e.g.position.x - P.x, e.g.position.z - P.z) < F.fight.near;
  const inFight = e => e === G.boss || e === G.barFoe || e.brain?.state === 'fight';
  function put() { pos.set(P.x + F.beside[0], 0, P.z + F.beside[2]); pos.y = groundY(pos.x, pos.z) + F.beside[1]; clear(pos, .5); vel.set(0, 0, 0); fade = 0; placed = true; }

  function warn(w) {
    const busy = war > 0, line = lineFor(hero.flutter, busy); warned(hero.flutter, w.id, line); G.saveSoon = true;
    act = { ...w, t: 0, first: line.first, seconds: WARN.seconds, over: false }; sit = still = 0; sfx('flutterDanger');
    if (atlas) atlas.blink = { at: [w.x, w.z], left: WARN.blink };
    act.line = say({ look: 'butterfly', parts: line.parts, voice: ['butterfly', line.voice], onDone() { if (act) act.over = true; } });   // (the second sentence of the first time it says right beside you)
  }
  // where it wants to be while it warns: out toward the boss and back, trembling
  function warning(dt) {
    act.t += dt; const e = act.e; if (e?.g?.parent && !e.dead) { act.x = e.g.position.x; act.z = e.g.position.z; if (atlas?.blink) atlas.blink.at = [act.x, act.z]; }
    const dx = act.x - P.x, dz = act.z - P.z, d = Math.hypot(dx, dz) || 1, down = Math.max(0, dz / d), out = act.first && act.line.part > 0 ? 1.5 : Math.min(WARN.out, d * .4) * (1 - .62 * down)/* he is south of you: not down behind the skill bar */, dart = .55 * Math.max(0, S(act.t * 3.4));
    to.set(P.x + dx / d * (out + dart), WARN.up + .25 * S(act.t * 5), P.z + dz / d * (out + dart)); to.y += groundY(to.x, to.z);
    if (act.over && act.t > act.seconds || act.t > 16) act = null;
  }
  return {
    get pos() { return pos; }, get warning() { return act?.id || null; }, get fighting() { return war > 0; }, get shown() { return fade; }, avoid,   // for checks
    update(dt) {
      if (atlas?.blink && (atlas.blink.left -= dt) <= 0) atlas.blink = null;
      if (G.hero !== hero) { hero = G.hero; placed = false; act = null; if (hero) openFlutter(hero); }
      const off = !hero || st.dead || hidden() || bossScene.active || !!boat()?.busy || G.showcase; if (!hero) { b.root.visible = true; b.root.position.set(P.x, -40, P.z); return; }
      if (Math.hypot(P.x - was.x, P.z - was.z) > F.lost) placed = false; const moved = Math.hypot(P.x - was.x, P.z - was.z) > .02; was.copy(P); if (!placed) put();
      t += dt; war = enemies.some(up) || inFight(G.boss || {}) ? F.fight.after : Math.max(0, war - dt); const ease = k => 1 - Math.exp(-dt * k); tuck += ((war > 0 && !act ? 1 : 0) - tuck) * ease(4); alarm += ((act ? 1 : 0) - alarm) * ease(7);
      if (!off && !act && (look -= dt) <= 0) { look = .2; const w = whom([...enemies, ...(G.vale?.sleepers?.() || [])], hero, st.lvl, P, { busy: war > 0, fighting: inFight }); if (w) warn(w); }
      // where to: the warning, the ground beside a hero who stands still, right over him in a fight, or beside him
      still = moved || war > 0 || act ? 0 : still + dt; if (sit > 0 && (still < .1 || (sit -= dt) <= 0)) { sit = 0; still = 0; }
      if (!sit && still > F.rest.after) { for (let i = 0; i < 8 && !sit; i++) { const a = R(-1.1, .45), x = P.x + C(a) * F.rest.out, z = P.z + S(a) * F.rest.out; if (walkable(x, z)) { aim.set(x, groundY(x, z) + .2, z); sit = R(...F.rest.seconds); } } if (!sit) still = 0; }
      if (act) warning(dt); else if (sit) to.copy(aim);
      else { const A = F.beside, B = F.fight.at, D = F.drift, E = F.fight.drift, m = (i, s) => A[i] + (B[i] - A[i]) * tuck + s * (D[i] + (E[i] - D[i]) * tuck); to.set(P.x + m(0, S(t * .9) + .4 * S(t * 2.3)), P.y + m(1, S(t * 1.7)), P.z + m(2, C(t * 1.1))); }
      const waits = clear(to, .3), far = pos.distanceTo(to);
      // steer: quick when he runs, a flutter on every beat, landing softly
      d3.copy(to).sub(pos).multiplyScalar(F.pull * (1 + tuck * 1.6 + alarm)); const top = F.speed * (1 + (st.ms || 0)) * (1 + .5 * Number(!!st.dodge || !!st.jump)); if (d3.length() > top) d3.setLength(top); vel.lerp(d3, ease(6)); pos.addScaledVector(vel, dt);
      const seated = sit > 0 && far < .12, flap = seated ? 0 : act ? 15 : 8 + Math.min(5, vel.length()); if (!seated) pos.y += S(t * flap * 6.283) * .004;
      clear(pos); const lost = Math.hypot(pos.x - P.x, pos.z - P.z) > (waits ? F.away + 5 : F.lost);
      fade += ((off || lost ? 0 : 1) - fade) * ease(off ? 9 : 3.5); if (lost && fade < .04) put();
      b.root.visible = fade > .02 || drawn < 8;/* drawn from the first pictures on, still behind the loading screen, so its wings are ready */ if (!b.root.visible) return; drawn++;
      b.root.position.copy(pos); const face = act ? Math.atan2(-(act.x - pos.x), -(act.z - pos.z)) : vel.lengthSq() > .05 ? Math.atan2(-vel.x, -vel.z) : b.root.rotation.y; let dy = face - b.root.rotation.y; dy = Math.atan2(S(dy), C(dy)); b.root.rotation.y += dy * ease(act ? 12 : 6);
      b.root.rotation.z = S(t * 2.1) * .12 * (1 - tuck); b.root.rotation.x = seated ? 0 : .25; const pulse = graphics.reduceFlash ? .5 : .5 + .5 * S(t * 12);
      b.root.scale.setScalar(Math.max(.01, fade * (1 - (1 - F.fight.size) * tuck) * (1 + alarm * (.55 + .12 * pulse))));
      b.update(dt, { flap, open: seated ? .55 + .35 * Math.max(0, S(t * 1.4)) : .3 }); halo.material.opacity = clamp(halo.material.opacity * (1 - (1 - F.fight.glow) * tuck) * (1 + alarm * pulse * .8), 0, 1);
    },
  };
}
