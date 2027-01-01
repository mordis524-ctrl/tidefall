// PHOTO MODE (only with ?photo in the link, docs/PHOTO.md): a camera that flies anywhere, no hero, nobody fights, and the picture key. A tool for the owner; players never see it.
//   G.photo = createPhoto(everything)          js/game/start.js makes it, after the camera behind the hero and before the game starts
//   at(t)        the time of this picture (js/graphics/frameTime.js). Frozen = it stands still
//   step()       once at the start of a picture: moves the camera
//   seen(e)      where this enemy thinks the hero is: nowhere near, or on the spot an attack is aimed at (js/photo/acts/)
//   before()     just before the picture is drawn -> the function that puts everything back
// How: the land loads, plants and wakes its camps around the hero's place. So his place goes along on the ground in front of the camera, and he himself is never drawn.
import * as THREE from 'three';
import { CAMPS, FLY, PLACES, SHAPES, WORDS } from '../data/photo.js';
import { PICTURE_KEY } from '../data/controls.js';
import { sun, sunDir } from '../core.js';
import { HALFSTORM_GIANTS } from '../data/land/newvale/giants.js';
import { bloomGiants } from '../data/land/bloomGiants.js';
import { ORREN_PLACE } from '../data/duskGuardian.js';
import { ACT, HOME, KEYS, ORBIT } from '../data/photoActs.js';
import { tick as frameTick, frameTime } from '../graphics/frameTime.js';
import { sfx } from '../audio.js';
import { createClock } from './clock.js';
import { createActs } from './acts/index.js';
import { createActPanel } from './actPanel.js';
import { createKeep } from './keep.js';
import { campName } from './places.js';
import { pick as hitBy, size } from './pick.js';
import { uiOnly } from './ui.js';
import { status, HERO } from '../status/store.js';
import { flamesAt } from '../boss/captainDress.js';
import { clean } from './clean.js';
import { createPanel } from './panel.js';
import { createShoot } from './shoot.js';
import { findPlaces } from './places.js';

const RAD = Math.PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), soft = (rate, dt) => 1 - Math.exp(-rate * dt);

export function createPhoto(game) {
  const { G, st, scene, camera, renderer, player, enemies, zone } = game, O = G.open, P = player.position, canvas = renderer.domElement;
  if (!O) { console.warn('photo mode needs a land with the camera behind the hero'); return null; }
  const { H, land, lift, keep } = O, L = keep?.deep ? keep.L : null, tunnels = H.tunnels, B = [...(land.bounds || (L ? L.box : [-300, -300, 300, 300]))], south = Math.min(B[3] - 2, PLACES[zone]?.south ?? 1e9);

  // ---------- the clock of this page. Everything that moves asks it, also the few things that ask the browser themselves ----------
  const clock = createClock(), real = clock.real, freeze = on => { if (on === clock.still) return; clock.freeze(on); panel.frozen(on); actPanel.show(); };

  // ---------- nobody is there, nobody fights ----------
  const nobody = { x: 1e5, y: 0, z: 1e5 }, hidden = /^(weaponLook|heroShadow|viewButterfly)$/;
  if (land.campRules) Object.assign(land.campRules, CAMPS); for (const c of land.camps || []) c.notice = 0;
  for (const s of bloomGiants) s.wake = -1;          // the two giants of the Dandledown sleep on, however close the camera comes
  { const set = status.set; status.set = (who, ...a) => who === HERO ? undefined : set(who, ...a); }          // no snowflakes and drops over a hero who isn't there
  G.steps = G.flutter = G.nell = G.stories = null; G.godMode = true;
  O.camera = d => { if (keep) { keep.before?.(d); O.place(camera); O.settle(camera); keep.frame(camera); } else O.place(camera); return true; };
  for (const part of [O.jump, O.fight]) part.step = () => {}; O.hands.keys = () => {}; O.playingOff = true;

  // ---------- the camera ----------
  const at = new THREE.Vector3(), v = new THREE.Vector3(), want = new THREE.Vector3(), ahead = new THREE.Vector3(); let yaw = 0, pitch = -6, wantYaw = 0, wantPitch = -6, fov = FLY.start, wantFov = FLY.start, under = false, last = real(), seen = 30, pad = null, was = 0;
  const down = new Set(), floorAt = (x, z, u = under) => L ? (s => s ? s.h(x, z) : -40)(L.pick(x, z, at.y, .2)) : H.heightAt(x, z, u);
  // in a cave, or on top of the hill over it
  function layer() {
    if (!tunnels) return; if (acts.who) { under = star.under; return; } const p = tunnels.at(at.x, at.z), g = H.groundAt(at.x, at.z); under = !!p && p.room > -.6 && g - p.floor > 3 && (under ? at.y < g + .5 : at.y < g - 1);
    if (under) at.y = Math.min(at.y, g - .6);
  }
  function put({ from, to, under: u = false }) { acts.free(); at.set(...from); v.set(0, 0, 0); under = u; const dx = to[0] - from[0], dy = to[1] - from[1], dz = to[2] - from[2]; yaw = wantYaw = Math.atan2(dx, -dz) / RAD; pitch = wantPitch = clamp(Math.atan2(dy, Math.hypot(dx, dz)) / RAD, -FLY.up, FLY.up); wantFov = fov = FLY.start; shift.x = shift.y = shift.wx = shift.wy = 0; follow(true); }

  // the hero's place: on the ground where the camera looks, not farther ahead than FLY.ahead
  function follow(now) {
    ahead.set(Math.sin(yaw * RAD) * Math.cos(pitch * RAD), Math.sin(pitch * RAD), -Math.cos(yaw * RAD) * Math.cos(pitch * RAD)); let far = 120;
    for (let d = 1; d < 120; d += Math.max(1, d * .12)) { const x = at.x + ahead.x * d, z = at.z + ahead.z * d; if (at.y + ahead.y * d < (L ? floorAt(x, z) : H.heightAt(x, z, under))) { far = d; break; } } seen += (far - seen) * (now ? 1 : .12);
    const go = L || under ? 0 : Math.min(FLY.ahead, seen * .6), flat = Math.cos(pitch * RAD) * go, x = clamp(at.x + Math.sin(yaw * RAD) * flat, B[0] + 2, B[2] - 2), z = clamp(at.z - Math.cos(yaw * RAD) * flat, B[1] + 2, south);
    if (acts.who) { const q = acts.spot, y = floorOf(acts.who.e, q.x, q.z); if (L) { if (Math.abs(y - L.me.y) > .05) { O.game.ZONE.deep.hint = { x: q.x, z: q.z, y }; P.set(q.x, 0, q.z); L.me.y = y; lift.hero.h = y; lift.snap = true; } } else if (tunnels && lift.hero.under !== under) { lift.under = under; lift.snap = true; } P.set(q.x, 0, q.z); player.visible = false; st.hp = st.maxHp; return; }          // where the attack goes
    if (L) { const s = L.pick(x, z, at.y, .2), y = s ? s.h(x, z) : L.me.y; if (Math.abs(y - L.me.y) > .6 || Math.hypot(x - P.x, z - P.z) > 3) { O.game.ZONE.deep.hint = { x, z, y }; P.set(x, 0, z); L.me.y = y; lift.hero.h = y; lift.snap = true; } }
    else if (tunnels && lift.hero.under !== under || Math.hypot(x - P.x, z - P.z) > 6) { lift.under = under; lift.snap = true; }
    P.set(x, 0, z); player.visible = false; st.hp = st.maxHp;
  }
  // instead of the camera behind the hero (js/openCamera/index.js `settle` asks this one in every land)
  O.place = cam => {
    const look = yaw + shift.x, tilt = clamp(pitch + tip + shift.y, -FLY.up, FLY.up);
    cam.position.set(at.x, at.y - O.base, at.z); cam.rotation.set(tilt * RAD, -look * RAD, 0, 'YXZ'); if (Math.abs(cam.fov - fov) > .001) { cam.fov = fov; cam.updateProjectionMatrix(); }
    const o = O.rig.out; o.yaw = look; o.pitch = -tilt; o.dist = 0;          // plants turn to this camera, and nothing fades in front of a hero who isn't there
  };

  // ---------- the camera on somebody: it goes around him, always looking at him ----------
  const star = { dist: 8, want: 8, high: 2, under: false, c: new THREE.Vector3() }, shift = { x: 0, y: 0, wx: 0, wy: 0 }, sizes = new WeakMap(), sizeOf = e => { let q = sizes.get(e); if (!q) { const was = e.g.scale.x; if (was < .9) return { high: 1.8, r: .8 }; sizes.set(e, q = size(e.g)); } return q; }; let tip = 0;          // shift = he stands beside the middle of the picture · tip = the ground pushed the camera up, so it looks down a little more
  const floorOf = (e, x = e.g.position.x, z = e.g.position.z) => L ? L.lowest(x, z)?.h(x, z) ?? L.me.y : H.heightAt(x, z, star.under), middle = out => { const p = acts.who.e.g.position; return out.set(p.x, floorOf(acts.who.e) + star.high * .5 + Math.max(-1, acts.who.e.lift || 0), p.z); };
  function lock(o) {
    star.under = !!o.under; acts.lock(o.e); if (!acts.who) { actPanel.show(); return false; } star.high = Math.max(.8, sizeOf(acts.who.e).high || o.high); middle(star.c); const dx = star.c.x - at.x, dy = star.c.y - at.y, dz = star.c.z - at.z, d = Math.hypot(dx, dy, dz);
    star.dist = d; star.want = clamp(d > ORBIT.most + star.high ? star.high * ORBIT.start + 3 : d, star.high * 1.4 + .8, ORBIT.far); const to = Math.atan2(dx, -dz) / RAD; yaw += shift.x; pitch += tip + shift.y; shift.x = shift.y = shift.wx = shift.wy = tip = 0; wantYaw = yaw + Math.atan2(Math.sin((to - yaw) * RAD), Math.cos((to - yaw) * RAD)) / RAD; wantPitch = clamp(Math.asin(dy / (d || 1)) / RAD, -FLY.up, FLY.up); star.ease = 0; actPanel.show(); return true;
  }
  function free() { if (!acts.who) return; yaw = wantYaw = yaw + shift.x; pitch = wantPitch = clamp(pitch + tip + shift.y, -FLY.up, FLY.up); shift.x = shift.y = shift.wx = shift.wy = tip = 0; v.set(0, 0, 0); acts.free(); }
  const aim3 = new THREE.Vector3(), c3 = new THREE.Vector3();
  function around(dt, sx, sz, sy, fast) {
    wantYaw -= sx * ORBIT.speed * fast * dt; wantPitch = clamp(wantPitch - sy * ORBIT.speed * .6 * fast * dt, -FLY.up, FLY.up); star.want = clamp(star.want * Math.exp(-sz * ORBIT.move * fast * dt), star.high * ORBIT.near + .8, ORBIT.far); star.dist += (star.want - star.dist) * soft(ORBIT.ease, dt); star.c.lerp(middle(c3), soft(ORBIT.ease, dt));
    shift.x += (shift.wx - shift.x) * soft(FLY.turnEase, dt); shift.y += (shift.wy - shift.y) * soft(FLY.turnEase, dt); star.ease = Math.min(1, (star.ease ?? 1) + dt * 1.6); const k = star.ease * star.ease * (3 - 2 * star.ease), flat = Math.cos(pitch * RAD); aim3.set(star.c.x - Math.sin(yaw * RAD) * flat * star.dist, star.c.y - Math.sin(pitch * RAD) * star.dist, star.c.z + Math.cos(yaw * RAD) * flat * star.dist);
    if (k < 1) at.lerp(aim3, soft(3 + 30 * k, dt)); else at.copy(aim3); const low = (L ? floorOf(acts.who.e, at.x, at.z) : Math.max(H.heightAt(at.x, at.z, star.under), land.water ?? -99)) + FLY.over; if (at.y < low) at.y = low;
    const d = Math.hypot(star.c.x - at.x, star.c.z - at.z); tip = Math.atan2(star.c.y - at.y, d || .01) / RAD - pitch; if (k < 1) tip *= k; follow(false);
  }

  function step() {
    const now = real(), dt = Math.min(.1, (now - last) / 1000); last = now; readPad(dt);
    const key = c => down.has(c) ? 1 : 0, sx = key('KeyD') + key('ArrowRight') - key('KeyA') - key('ArrowLeft') + (pad?.x || 0), sz = key('KeyW') + key('ArrowUp') - key('KeyS') - key('ArrowDown') - (pad?.y || 0), sy = key('KeyE') + key('Space') - key('KeyQ') + (pad?.up || 0);
    const speed = FLY.speed * (key('ShiftLeft') || key('ShiftRight') || pad?.fast ? FLY.fast : 1) * (key('KeyC') || pad?.slow ? FLY.slow : 1) * clamp(fov / FLY.start, .25, 1.2);
    keep2?.step(dt); acts.step(Math.min(frameTime.dt, .05)); mark.step(now);
    yaw += (wantYaw - yaw) * soft(FLY.turnEase, dt); pitch += (wantPitch - pitch) * soft(FLY.turnEase, dt); fov += (wantFov - fov) * soft(FLY.zoomEase, dt);
    if (acts.who) { around(dt, clamp(sx, -1, 1), clamp(sz, -1, 1), clamp(sy, -1, 1), (key('ShiftLeft') || key('ShiftRight') || pad?.fast ? 2.2 : 1) * (key('KeyC') || pad?.slow ? .25 : 1)); return; }
    const s = Math.sin(yaw * RAD), c = Math.cos(yaw * RAD), up = Math.sin(pitch * RAD), flat = Math.cos(pitch * RAD); want.set(c * sx + s * flat * sz, up * sz + sy, s * sx - c * flat * sz); const l = want.length(); if (l > 1) want.divideScalar(l); want.multiplyScalar(speed);
    v.lerp(want, soft(l > .01 ? FLY.ease : FLY.stop, dt)); at.addScaledVector(v, dt);
    at.x = clamp(at.x, B[0] - FLY.out, B[2] + FLY.out); at.z = clamp(at.z, B[1] - FLY.out, B[3] + FLY.out); layer(); at.y = clamp(at.y, Math.max(floorAt(at.x, at.z), L ? -99 : land.water ?? -99) + FLY.over, FLY.roof); follow(false);
  }

  // ---------- real shadows as far as one sees from up here ----------
  const shade = { r: 0, near: sun.shadow.camera.near, far: sun.shadow.camera.far, bias: sun.shadow.bias, normal: sun.shadow.normalBias }; if (sun.shadow.mapSize.x < 4096 && renderer.capabilities.maxTextureSize >= 8192) { sun.shadow.mapSize.set(4096, 4096); sun.shadow.map?.dispose(); sun.shadow.map = null; }
  function shadows() {
    if (L) return; const r = Math.round(clamp(seen * 1.15, ...FLY.shade) / 8) * 8; if (r === shade.r) return; shade.r = r; const c = sun.shadow.camera, k = Math.max(1, r / 30); Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: k > 1 ? -r * 2 : shade.near, far: shade.far + r * 2 }); c.updateProjectionMatrix();
    sun.shadow.bias = shade.bias * (shade.far - shade.near) / (c.far - c.near); sun.shadow.normalBias = shade.normal * (k > 1 ? 1.5 : 1);
  }

  // ---------- hands ----------
  const eat = e => { e.preventDefault(); e.stopImmediatePropagation(); }, mine = e => !!e.target?.closest?.('#photo,#load'), ready = () => document.body.classList.contains('photoMode');
  const zoom = k => { wantFov = clamp(wantFov * k, ...FLY.fov); }, shapes = Object.keys(SHAPES), pick = i => { shoot.set(shapes[i]); panel.shape(shoot.shape); };
  const listen = (t, f) => addEventListener(t, f, { capture: true, passive: false });
  const HOLD = new Set([KEYS.back, KEYS.on]), SLOW = () => { const i = ACT.slow.indexOf(clock.speed); speed(ACT.slow[(i + 1) % ACT.slow.length]); }, speed = v => { clock.speed = v; if (clock.still) freeze(false); actPanel.show(); };
  // a small step on: the world goes on for a thirtieth of a second. Back: js/photo/acts/index.js
  const onward = () => { if (!clock.still) freeze(true); clock.push(ACT.step * 1000); }, back = () => { if (!acts.who || !acts.last) { freeze(true); return; } acts.back(); panel.frozen(clock.still); actPanel.show(); };
  const DO = { [KEYS.again]: () => acts.again(), [KEYS.repeat]: () => { acts.repeat = !acts.repeat; }, [KEYS.slow]: SLOW, [KEYS.back]: back, [KEYS.on]: onward, [KEYS.free]: free, KeyF: () => freeze(!clock.still), KeyR: () => { wantFov = FLY.start; shift.wx = shift.wy = 0; }, KeyH: () => panel.hide(), Tab: () => panel.jumps(), Digit1: () => pick(0), Digit2: () => pick(1), Digit3: () => pick(2), [PICTURE_KEY]: () => shoot.ask() };
  listen('keydown', e => { if (!ready() || /^F(5|8|11|12)$/.test(e.code) || e.ctrlKey || e.metaKey) return; if (e.code === 'Escape') { e.stopImmediatePropagation(); return; } eat(e); if (e.repeat && !HOLD.has(e.code)) return; if (DO[e.code]) DO[e.code](); else down.add(e.code); });
  listen('keyup', e => { down.delete(e.code); if (ready()) e.stopImmediatePropagation(); }); addEventListener('blur', () => down.clear());
  // the mouse stays free: hold a button on the picture and drag, and the view turns the way the mouse goes
  let drag = null; const drop = () => { drag = null; canvas.style.cursor = 'grab'; };
  listen('pointerdown', e => { if (!ready() || mine(e)) return; eat(e); drag = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, far: 0, button: e.button }; canvas.style.cursor = 'grabbing'; try { canvas.setPointerCapture(e.pointerId); } catch { /* it still works inside the window */ } });
  for (const t of ['pointerup', 'pointercancel']) listen(t, e => { if (drag?.id === e.pointerId) { const q = drag; drop(); if (t === 'pointerup' && q.far < 6 && q.button === 0) click(e.clientX, e.clientY); else if (q.far >= 6) panel.looked(); } }); addEventListener('blur', drop);
  for (const t of ['pointerup', 'mousedown', 'mouseup', 'click', 'dblclick', 'contextmenu']) listen(t, e => { if (ready() && !mine(e)) eat(e); });
  listen('pointermove', e => { if (!ready() || mine(e) && !drag) return; e.stopImmediatePropagation(); if (drag?.id !== e.pointerId) return; const k = FLY.mouse * fov / FLY.start, x = e.clientX - drag.x, y = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.far = Math.max(drag.far, Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0)); if (drag.far < 6 && acts.who) return; if (drag.button === 2 && acts.who) { shift.wx = clamp(shift.wx - x * k * .6, -60, 60); shift.wy = clamp(shift.wy + y * k * .6, -45, 45); return; } wantYaw += x * k; wantPitch = clamp(wantPitch - y * k, -FLY.up, FLY.up); });
  listen('wheel', e => { if (!ready() || mine(e)) return; eat(e); zoom(e.deltaY > 0 ? FLY.zoom : 1 / FLY.zoom); });
  // the controller, read here: the game's own buttons rest while the class landFilmOn is on
  function readPad(dt) {
    const g = [...navigator.getGamepads?.() || []].find(g => g?.connected && g.mapping === 'standard'); if (!g || !ready()) { pad = null; return; } const z = a => Math.abs(a) < .14 ? 0 : (Math.abs(a) - .14) / .86 * Math.sign(a), b = g.buttons.map(b => b.value), bits = b.reduce((m, x, i) => x > .5 ? m | 1 << i : m, 0), hit = i => bits & ~was & 1 << i, k = FLY.pad * dt * fov / FLY.start;
    pad = { x: z(g.axes[0]), y: z(g.axes[1]), up: b[7] - b[6], slow: b[4] > .5, fast: b[5] > .5 }; wantYaw += z(g.axes[2]) * k; wantPitch = clamp(wantPitch - z(g.axes[3]) * k, -FLY.up, FLY.up);
    if (b[12] > .5) zoom(1 - .9 * dt); if (b[13] > .5) zoom(1 + .9 * dt); if (hit(0)) shoot.ask(); if (hit(2)) freeze(!clock.still); if (hit(14) || hit(15)) { shoot.next(hit(14) ? -1 : 1); panel.shape(shoot.shape); } was = bits;
  }

  // ---------- a click: an enemy, or the spot his attack goes to ----------
  const ray = new THREE.Raycaster(), hit3 = new THREE.Vector3(), mouse = new THREE.Vector2();
  const layers = (x, z) => L ? [[L.lowest(x, z)?.h(x, z) ?? 0, false]] : tunnels?.at(x, z) ? [[H.heightAt(x, z, true), true], [H.heightAt(x, z, false), false]] : [[H.heightAt(x, z, false), false]];
  const stands = () => { if (keep2) return keep2.stands; const s = G.vale?.dusk?.stand; return s && !G.boss ? [{ stand: s, x: s.g.position.x, z: s.g.position.z, high: 5.6, r: 1.9, come: () => { G.vale.dusk.wake(true); if (G.boss) orrenHere(G.boss); return G.boss; } }] : []; };
  function ground(r, y = null) {          // where the ray meets the ground, true height
    if (!L) { lift.outOfHills = true; const q = lift.pick(r, hit3); if (!q) return null; return new THREE.Vector3(q.x, H.heightAt(q.x, q.z, lift.hero.under), q.z); }
    const o = r.origin, d = r.direction; if (d.y > -.02) return null; const t = (y - (o.y + O.base)) / d.y; return t > 0 && t < 120 ? new THREE.Vector3(o.x + d.x * t, y, o.z + d.z * t) : null;
  }
  function under_(x, y) {
    mouse.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); ray.setFromCamera(mouse, camera); const B = O.base, list = []; for (const e of enemies) { if (e.dead || !e.g.visible || e.def?.giantPart || e.staged && !acts.who) continue; const p = e.g.position, q = sizeOf(e); for (const [h, u] of layers(p.x, p.z)) list.push({ e, x: p.x, y: h - B, z: p.z, high: q.high, r: q.r, under: u }); }
    for (const q of stands()) list.push({ ...q, y: layers(q.x, q.z)[0][0] - B }); const g = L ? null : ground(ray.ray); return hitBy({ ray: ray.ray, list, tight: !!acts.who, floor: g && hit3.set(g.x, g.y - B, g.z).clone() });
  }
  function click(x, y) {
    const o = under_(x, y); if (o?.come) { const e = o.come(); if (e) lock({ e, high: o.high, under: false }); return; } if (o && o.e !== acts.who?.e) { lock(o); return; } if (!acts.who || o) return;
    const q = ground(ray.ray, floorOf(acts.who.e)); if (!q) return; if (L) { const h = acts.who.home; for (let k = 0; k < 40 && L.clear(q.x, q.z, q.y) < .3; k++) { q.x += (h.x - q.x) * .08; q.z += (h.z - q.z) * .08; } }/* behind a wall: as far as the room goes */ acts.aim(q.x, q.z); mark.show();
  }
  const orrenHere = e => { e.calm = { step: () => false, group: [e], camp: {}, deaf: 1e9, seenHp: 1e9 }; e.cue = null; e.roar = 0; };
  // ---------- the bosses who have a room: how one comes, goes, and where he belongs ----------
  const rooms = { boss(e) {
    const q = keep2?.boss(e.type), inRoom = () => !HOME[e.type] || HOME[e.type] === zone; if (q) return { ...q, inRoom };
    if (e.type === 'orren' && G.vale?.dusk) { const S = ORREN_PLACE.spot; return { game: all, inRoom, stand: [S[0], S[1], 0], start: S, spawn: () => { G.vale.dusk.again(); G.vale.dusk.wake(true); orrenHere(G.boss); return G.boss; }, gone: x => { all.resetBoss(); const i = enemies.indexOf(x); if (i >= 0) enemies.splice(i, 1); x.g.removeFromParent(); G.vale.dusk.reset(); } }; }
    const p = [e.g.position.x, e.g.position.z]; return { game: all, inRoom, stand: [...p, e.face ?? 0], start: p, spawn: () => { all.spawnBoss(true, { type: e.type, at: p }); return G.boss; }, gone: x => { all.resetBoss(); const i = enemies.indexOf(x); if (i >= 0) enemies.splice(i, 1); x.g.removeFromParent(); } };
  } };
  const all = { ...game, sfx }, sim = h => { frameTick(0); G.filmKit.step(h); all.updateArrows(h); all.engine.update(h); };
  // everything that still flies, burns or hangs in the air is gone: an attack starts from nothing
  const clear = () => { G.filmKit.clearFx(); for (const a of all.arrows) scene.remove(a.m); all.arrows.length = 0; all.engine.clear(); G.shake = 0; };
  // the spot on the ground, only on the screen
  const mark = (() => { const m = uiOnly(new THREE.Mesh(new THREE.RingGeometry(.42, .56, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffe08a', transparent: true, opacity: .9, depthWrite: false, toneMapped: false }))); m.name = 'photoAim'; m.renderOrder = 6; m.visible = false; m.userData.painted = m.userData.noOutline = true; scene.add(m); let t = 0; return { m, show() { t = real() + 2600; }, step(now) { const q = acts.picked; m.userData.on = !!q && (acts.own ? now < t || acts.state === 'rest' : false); if (q) m.position.set(q.x, .06, q.z); } }; })();
  const keep2 = L ? createKeep({ game: all, L, at: () => [at.x, at.z, at.y] }) : null;
  const acts = createActs({ game: all, clock, sim, rooms, clear, changed: () => actPanel?.show() }); if (keep2) keep2.holds = r => { const w = acts.who; return !!w && Math.hypot(w.home.x - r.c[0], w.home.z - r.c[1]) < 22 && Math.abs(floorOf(w.e, w.home.x, w.home.z) - r.y) < 3; };
  const shoot = createShoot({ ...game, zone: (PLACES[zone]?.name || zone).toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '') });
  const list = findPlaces({ zone, land, O, enemies, region: game.ZONE.land?.regionAt, giants: zone === 'newBellwake' ? HALFSTORM_GIANTS : null, orren: zone === 'newBellwake' ? { name: 'Orren', at: ORREN_PLACE.spot } : null, rooms: L ? L.rooms.filter(r => !r.def.link && !r.secret) : null, kinds: r => campName(keep2.kinds(r)), view: r => keep2.view(r) });
  const go = p => { put(p.go()); panel.shape(shoot.shape); };
  const panel = createPanel({ words: WORDS, shapes: SHAPES, list, zone, zones: PLACES, go, shape: k => { shoot.set(k); panel.shape(k); }, shot: () => shoot.ask() }); panel.shape(shoot.shape);
  const actPanel = createActPanel({ acts, clock, root: panel.root, freeze, speed, back, onward, free });
  let begun = false, count = -1, stood = 0;
  const api = {
    seen: e => acts.seen(e) || nobody, acts, lock, free, click, clock, keep: keep2, back, onward, speed, find: (x, y) => under_(x, y), shoot, list, put, go, freeze, get frozen() { return clock.still; }, get at3() { return [at.x, at.y, at.z, yaw, pitch, fov]; }, key: c => DO[c]?.(), look(y, p, f) { yaw = wantYaw = y; pitch = wantPitch = p; if (f) fov = wantFov = f; },
    // frozen: enemies who stand too close push each other apart a little in every picture, whatever the clock says. So they are left alone, except when new ones came and need their pose
    rests() { const n = enemies.length, now = clock.still ? clock.at(0) : -1, same = clock.still && n === count && now === stood; count = clock.still ? n : -1; stood = now; return same; },
    at: t => clock.at(t),
    step() { if (!begun) { begun = true; go(list[0]); } step(); },
    // the game is there and the loading screen is gone: from now on only this is on the screen
    begin() { if (ready()) return; canvas.classList.add('photoCanvas'); document.body.classList.add('photoMode'); drop(); document.documentElement.classList.add('landFilmOn'); shoot.frame.hidden = false; },
    before() { shadows(); player.visible = false; for (const o of scene.children) if (hidden.test(o.name)) o.visible = false; if (G.boss?.type === 'captain') flamesAt(G.boss.mdl?.body, floorOf(G.boss) - O.base); mark.m.visible = false; const undo = clean(game); mark.m.visible = !!mark.m.userData.on; return undo; },          // the spot he picked is seen on the screen; the picture key cleans once more
  };
  globalThis.tfPhoto = api;          // for automated checks
  return api;
}
