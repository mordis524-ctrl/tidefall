// BOSS SCENES: hands on the door, it swings open, straight into the boss doing one thing only he does, then his name. And his death.
// This file runs the time line, the camera and the skipping. What a boss does is js/boss/acts/<act>.js; the door is js/boss/door.js,
// the name js/boss/nameArt.js, every number js/data/bossEntrances.js. The rules around it (who is frozen, when the fight starts,
// co-op) are js/game/bossScene.js.
//
// An act file exports enter(S) and die(S). Both return { camera, events, update(t, dt), end() }:
//   camera  [[seconds, [x, y, z], [x, y, z] to look at, 'cut'?], ...]  from the boss's own spot (S.at), +z = toward the hero's door
//   events  [[seconds, () => ...], ...]       update(t, dt)  every frame: moves him       end()  put everything where the fight needs it
import * as THREE from 'three';
import { ACTS, DOOR, SCENE, endOf, paceAt } from '../data/bossEntrances.js';
import { glowTex } from '../core.js';
import { graphics } from '../graphics/preferences.js';
import { createNameArt } from './nameArt.js';
import * as captain from './acts/captain.js';
import * as captainTable from './acts/captainTable.js';   // NEWKEEP: he sits at his table
import * as iceGiant from './acts/iceGiant.js';
import * as forgeTyrant from './acts/forgeTyrant.js';
import * as vesperlock from './acts/vesperlock.js';
import * as tollkeeper from './acts/tollkeeper.js';
import * as hush from './acts/hush.js';
import * as lighthouseCrab from './acts/lighthouseCrab.js';

import * as unfinished from './acts/unfinished.js';
import * as orrenOld from './acts/orren.js'; import * as orrenNew from './acts/orrenNew.js'; import { NEW_ORREN } from '../data/orrenNow.js'; const orren = NEW_ORREN ? orrenNew : orrenOld;   // THE GUARDIAN, old and new

const FILES = { hush, captain, captainTable, iceGiant, forgeTyrant, tollkeeper, vesperlock };
FILES.unfinished = unfinished;
FILES.lighthouseCrab = lighthouseCrab;
FILES.orren = orren;
export const sat = x => Math.max(0, Math.min(1, x)), smooth = x => (x = sat(x)) * x * (3 - 2 * x), ease = x => 1 - (1 - sat(x)) ** 3;
const V = (...a) => new THREE.Vector3(...a);

// world = { scene, camera, player, groundY, sfx, shake(v), burst, ringFx, play(id, x, z, o), cue(e, move, hitIn), pose(e, dt), gameCam() -> { pos, look } }
export function createScenes(world) {
  const { scene, camera } = world, name = createNameArt();
  const box = document.createElement('div'); box.id = 'bossScene'; box.innerHTML = '<i></i><i></i><div class="black"></div><div class="skip"><span>Hold Space to skip</span><b></b></div>'; document.body.append(box);
  const black = box.querySelector('.black'), bar = box.querySelector('.skip b'); let holding = false, held = 0; let dark = 0, darkTo = 0, darkFast = 8;
  let cur = null, back = null, door = null, shook = 0, film = null;   // film = SCENE VIEWER (js/boss/viewer.js, test links only): { before(kind, e, first), roll(), aside(f), after(), wait }
  const pos = V(), look = V(), focus = V();

  // ---------- what an act may use ----------
  function stageFor(e, first) {
    const at = { x: e.g.position.x, z: e.g.position.z }, y0 = world.groundY(at.x, at.z), mine = [], q = new THREE.Quaternion(), pq = new THREE.Quaternion(), a = V(), b = V();
    let lamps = null, sky0 = null;
    const bone = n => e.mdl?.body.getObjectByName(n);
    const S = {
      door: world.door?.(),   // VESPERLOCK: his arch
      THREE, e, at, y0, first, sat, smooth, ease, hero: world.player.position, groundY: world.groundY, low: !graphics.high, still: () => graphics.reduceFlash,
      floor: world.floor, glow: glowTex, sfx: film ? (...a) => film.aside(() => world.sfx(...a)) : world.sfx, burst: world.burst, ring: world.ringFx, bone, held: n => bone('prop_' + n),
      shake: v => { shook = Math.max(shook, v); },
      play: (id, dx, dz, o) => world.play(id, at.x + dx, at.z + dz, o),
      cue: (move, hitIn) => world.cue(e, move, hitIn),
      add(o) { scene.add(o); o.traverse?.(m => { m.userData.painted = true; }); mine.push(o); return o; },
      // where he stands: from his spot, how high, which way he faces
      put(dx, dz, lift = 0, yaw = null) { e.g.position.x = at.x + dx; e.g.position.z = at.z + dz; e.lift = lift; if (yaw !== null) e.g.rotation.y = yaw; },
      toHero: () => Math.atan2(world.player.position.x - at.x, world.player.position.z - at.z),
      // turn a limb so that it points along a direction in the world. k = how much (0 to 1). Call after the pose of this frame (in `after`).
      aim(from, to, dx, dy, dz, k = 1) {
        const f = bone(from), t = bone(to); if (!f || !t || k <= 0) return; f.updateWorldMatrix(true, true);
        f.getWorldPosition(a); t.getWorldPosition(b); b.sub(a).normalize(); a.set(dx, dy, dz).normalize(); q.setFromUnitVectors(b, a); if (k < 1) q.slerp(pq.identity(), 1 - k);
        f.parent.getWorldQuaternion(pq); f.quaternion.premultiply(pq.clone().invert().multiply(q).multiply(pq)); f.updateMatrixWorld(true);
      },
      // the light of the place for this scene: 1 = as it is. near = the lamps around him only. Put back when the scene ends
      light(k, near = k) {
        lamps ??= (() => { const l = []; scene.traverse(o => { if (o.isPointLight && o.intensity > 0) { o.getWorldPosition(a); if (Math.hypot(a.x - at.x, a.z - at.z) < 16) l.push([o, o.intensity]); } }); return l; })();
        sky0 ??= [world.hemi.intensity, world.sun.intensity]; world.hemi.intensity = sky0[0] * k; world.sun.intensity = sky0[1] * k; for (const [o, i] of lamps) o.intensity = i * near;
      },
      // cloth that swings: every second strip falls forward, the others back, and all of it breathes
      folds(names, t, deep = .2, wind = .1) { names.forEach((n, i) => { const o = bone(n); if (!o) return; o.rotateX(wind * Math.sin(t * 2.6 + i * 1.1)); o.rotateZ((i % 2 ? deep : -deep) + wind * .7 * Math.sin(t * 3.3 + i * 2.1)); o.rotateY((i % 2 ? -deep : deep) * .8); }); },
      // turn a bone around a direction in the world, by an angle
      turn(n, x, y, z, angle) { const o = bone(n); if (!o || !angle) return; q.setFromAxisAngle(a.set(x, y, z), angle); o.parent.getWorldQuaternion(pq); o.quaternion.premultiply(pq.clone().invert().multiply(q).multiply(pq)); o.updateMatrixWorld(true); },
      clean() { if (sky0) this.light(1, 1); for (const o of mine) { scene.remove(o); if (o.userData.borrowed) continue; o.traverse?.(m => { m.geometry?.dispose?.(); for (const w of [].concat(m.material || [])) w.dispose?.(); if (m.isInstancedMesh) m.dispose(); }); } mine.length = 0; },
    };
    return S;
  }

  // Under the loading screen (js/game/warmFight.js): everything this boss's scenes draw, once, on his waiting body, so nothing has to be
  // built in the middle of them. Returns { objects, done() }.
  function warm(type, mdl, def) {
    const A = ACTS[type]; if (!A || !mdl || !def?.sculpt) return { objects: [], done() {} };
    const e = { type, mdl, def, g: new THREE.Group(), stun: 0, lift: 0 }, objects = [], ends = [];
    for (const kind of ['enter', 'die']) {
      const S = stageFor(e, true); Object.assign(S, { door: null, hero: { x: 0, y: 0, z: 0 }, add(o) { o.traverse?.(m => { m.visible = true; m.frustumCulled = false; }); objects.push(o); return o; }, cue() {}, sfx() {}, burst() {}, ring() {}, shake() {}, play() {} });
      const act = FILES[A.act][kind](S); if (kind === 'enter') act.end?.(); else ends.push(() => act.end?.());
    }
    for (const o of objects) o.traverse?.(m => { m.visible = true; m.frustumCulled = false; });   // an act hides what comes later: here all of it is drawn
    return { objects, done() { for (const f of ends) f(); for (const o of objects) { o.parent?.remove(o); if (!o.userData.borrowed) o.traverse?.(m => { m.geometry?.dispose?.(); for (const w of [].concat(m.material || [])) w.dispose?.(); }); } e.g.visible = true; } };
  }

  // ---------- the time line ----------
  const on = yes => { document.body.classList.toggle('bossScene', yes); box.classList.toggle('on', yes); if (!yes) { box.classList.remove('may', 'held', 'film'); held = 0; holding = false; bar.style.transform = ''; } };
  function playDoor(d, first, then) {   // then() is called in the black: the room on the other side
    const his = d.his; const T = his ? (first ? his.first : his.later) : first ? DOOR.first : DOOR.later; door = d;   // his = VESPERLOCK: it starts like every other door, but nobody goes through
    back = null; on(true); d.show(true); d.ready(true); d.open(0);
    cur = { kind: 'door', t: 0, T, then, first, creak: false, held: false }; world.sfx('doorHands');
  }
  function hold(first) { on(true); dark = darkTo = 1; back = null; cur = { kind: 'wait', t: 0, first, skipped: !!cur?.skipped }; }
  const spec = e => ACTS[e?.type];
  const can = e => !!(spec(e) && FILES[spec(e).act] && e.mdl && e.def.sculpt);
  function start(kind, e, first, then, again = null) {   // again = SCENE VIEWER: { dark } = the same scene from its first moment
    if (!again && !cur?.skipped) film?.before(kind, e, first); film?.roll();
    const A = spec(e), S = stageFor(e, first), act = FILES[A.act][kind](S), wasDark = again ? again.dark : cur?.kind === 'wait' && !cur.open, skipped = cur?.skipped;
    const t0 = kind === 'enter' && !first ? A.from : 0; on(true); back = null; e.staged = true; if (kind === 'die') e.g.visible = true; e.spawn = 1; e.g.scale.setScalar(1); for (const c of e.g.children) if (c.isSprite) c.visible = false;
    cur = { kind, e, S, act, then, first, t: t0, t0, end: kind === 'die' ? A.die : endOf(e.type, first), name: kind === 'enter' ? A.name : 1e9, i: 0, skipped, dark: wasDark };
    if (kind === 'enter') { const last = act.camera.at(-1); last[0] = Math.max(last[0], cur.end); }   // he may stay longer than the act was made for: the camera drifts on
    while (act.events?.[cur.i]?.[0] < t0) cur.i++;
    if (wasDark) { dark = 1; darkTo = 0; darkFast = 5; } else darkTo = 0;
    act.update?.(t0, 0); cameraAt(t0);
    if (skipped) finish(true);
  }
  // SCENE VIEWER: back to the first moment of the scene that runs, without a sound or a trace. put() = everything else goes back too
  function again(put) {
    const c = cur; if (!c?.act) return; c.act.end?.(); c.S.clean(); name.clear(); back = null; shook = 0; dark = 0; put(); start(c.kind, c.e, c.first, c.then, { dark: c.dark });
  }
  function finish(cut) {
    const c = cur; if (!c) return; if (c.act) film?.after();
    if (c.kind === 'enter' || c.kind === 'die') {
      if (c.kind === 'enter') while (c.act.events?.[c.i]) { const ev = c.act.events[c.i++]; if (ev[2] === 'must') ev[1](); }
      c.act.end?.(); c.S.clean(); c.e.staged = false; if (c.kind === 'enter') c.e.g.visible = true;   // skipped while he was still behind his wall: the fight must not begin with nobody to see
      if (cut && c.kind === 'enter' && c.t < c.name) name.clear(); else name.hide();
      back = { t: 0, for: cut ? .35 : SCENE.back, pos: pos.clone(), look: look.clone() }; if (cut && c.t - c.t0 < .1) back = null;
    }
    cur = null; on(false); darkTo = 0; darkFast = 6; c.then?.(cut);
  }
  // Held long enough (update): to the black behind the door, or straight to the fight. js/game/bossScene.js says when the button is down
  function holdSkip(dt) {
    held = holding ? held + dt : Math.max(0, held - dt * 4); box.classList.toggle('held', held > .08); bar.style.transform = `scaleX(${Math.min(1, held / SCENE.hold).toFixed(3)})`;
    if (held >= SCENE.hold && skip()) { held = 0; holding = false; }
  }
  function skip(force) {
    const c = cur; if (!c || c.skipped && c.kind !== 'enter' && c.kind !== 'die') return false; if (!force && c.first && c.kind !== 'die' && (c.real || 0) < SCENE.noSkip) return false;
    if (c.kind === 'enter' || c.kind === 'die') finish(true); else { c.skipped = true; if (c.kind === 'door') through(); }
    return true;
  }
  function through() { const c = cur; if (c.T.stay) { cur = { kind: 'wait', t: 0, first: c.first, skipped: !!c.skipped, open: true }; c.then(); return; } hold(c.first); door.open(0); door.show(false); c.then(); }

  // ---------- the camera ----------
  function mix(keys, t, out) {
    let i = 0; while (i < keys.length - 1 && keys[i + 1][0] <= t) i++;
    const a = keys[i], b = keys[i + 1]; if (!b || b[3] === 'cut') { out(a, a, 0); return; } out(a, b, smooth((t - a[0]) / (b[0] - a[0])));
  }
  const lerp3 = (v, a, b, k) => v.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k);
  function cameraAt(t) {
    const c = cur, S = c.S;
    mix(c.act.camera, t, (a, b, k) => { lerp3(pos, a[1], b[1], k); lerp3(look, a[2], b[2], k); });
    for (const v of [pos, look]) { v.x += S.at.x; v.y += S.y0; v.z += S.at.z; }
    focus.copy(look);
  }
  // In place of the game's own camera (js/game/view.js). False = the game's camera runs.
  function cameraFrame(dt) {
    if (cur?.kind === 'door') {
      const k = sat(cur.t / cur.T.seconds) * (cur.T.stay || 1); mix(DOOR.camera, k, (a, b, m) => { lerp3(pos, a[1], b[1], m); lerp3(look, a[2], b[2], m); });
      for (const v of [pos, look]) { const [x, y, z] = door.spot(v.x, v.z, v.y); v.set(x, y, z); } focus.copy(look);
    } else if (cur?.act) cameraAt(cur.t); else if (cur) return true;
    if (back) { const g = world.gameCam(), k = smooth((back.t += dt) / back.for); pos.lerpVectors(back.pos, g.pos, k); look.lerpVectors(back.look, g.look, k); if (back.t >= back.for) { back = null; camera.position.copy(g.pos); camera.lookAt(g.look); return false; } }
    else if (!cur) return false;
    camera.position.copy(pos);
    if (shook > 0) { if (!graphics.reduceShake) { camera.position.x += (Math.random() * 2 - 1) * shook * .35; camera.position.y += (Math.random() * 2 - 1) * shook * .35; } shook = Math.max(0, shook - dt * 1.9); }
    camera.lookAt(look); return true;
  }

  function update(dt) {
    if (film?.wait) return; film?.roll();
    name.update(dt); (door ?? world.door?.())?.update(dt);   // before the first scene too: its lamps wake when you may come in
    dark += Math.max(-dt * darkFast, Math.min(dt * darkFast, darkTo - dark)); black.style.opacity = dark.toFixed(3);
    if (cur && !cur.skipped) holdSkip(dt);
    const c = cur; if (!c) return; c.real = (c.real || 0) + dt; const reel = c.act?.film?.(c) || null; box.classList.toggle('film', !!reel);          // a finished video lies over the scene (js/boss/captainFilm.js)
    if (reel) { if (c.real > 1) box.classList.add('may'); if (reel === 'ready') { c.act.update?.(c.t, 0); world.pose(c.e, dt); c.act.after?.(c.t, 0); } return; }
    if (c.kind === 'enter') dt *= paceAt(c.e.type, c.t); c.t += dt;   // dt from here on = his own time
    if (!box.classList.contains('may') && c.real > (c.first ? 1 : .3)) box.classList.add('may');
    if (c.kind === 'door') {
      const T = c.T; if (!c.creak && c.t >= T.push) { c.creak = true; world.sfx('doorOpen'); }
      door.open(smooth((c.t - T.push) / (T.open - T.push)) ** 1.25 * (T.stay ? .07 : 1)); darkFast = 9; darkTo = !T.stay && c.t > T.seconds - .16 ? 1 : 0;
      if (c.t >= T.seconds) through();
    } else if (c.kind === 'wait') { if (c.t > 5) finish(true); }
    else {
      while (c.act.events?.[c.i] && c.act.events[c.i][0] <= c.t) c.act.events[c.i++][1]();
      if (!c.named && c.t >= c.name) { c.named = true; name.show(c.e.type); world.sfx('bossName'); }
      c.act.update?.(c.t, dt); world.pose(c.e, dt); c.act.after?.(c.t, dt);
      if (c.t >= c.end) finish(false);
    }
  }
  return {
    playDoor, hold, warm, skip, press(on) { holding = !!on && !!cur; }, update, camera: cameraFrame, can,
    enter: (e, first, then) => start('enter', e, first, then), die: (e, then) => start('die', e, false, then),
    clear() { if (cur?.act) { film?.after(); cur.act.end?.(); cur.S.clean(); cur.e.staged = false; } cur = back = null; name.clear(); on(false); darkTo = 0; },
    fade(to, speed = 3) { darkTo = to; darkFast = speed; },
    get active() { return !!cur; }, get kind() { return cur?.kind || null; }, get focus() { return cur ? focus : null; }, get time() { return cur?.t; },
    get cur() { return cur; }, name, again, black, set film(f) { film = f; }, get film() { return film; },
  };
}
