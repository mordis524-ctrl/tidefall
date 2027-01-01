// PHOTO MODE (only with ?photo in the link, docs/PHOTO.md): a camera that flies anywhere, no hero, nobody fights, and the picture key. A tool for the owner; players never see it.
//   G.photo = createPhoto(everything)          js/game/start.js makes it, after the camera behind the hero and before the game starts
//   at(t)        the time of this picture (js/graphics/frameTime.js). Frozen = it stands still
//   step()       once at the start of a picture: moves the camera
//   nobody       where enemies think the hero is: nowhere near
//   before()     just before the picture is drawn -> the function that puts everything back
// How: the land loads, plants and wakes its camps around the hero's place. So his place goes along on the ground in front of the camera, and he himself is never drawn.
import * as THREE from 'three';
import { CAMPS, FLY, PLACES, SHAPES, WORDS } from '../data/photo.js';
import { PICTURE_KEY } from '../data/controls.js';
import { sun, sunDir } from '../core.js';
import { HALFSTORM_GIANTS } from '../data/land/newvale/giants.js';
import { bloomGiants } from '../data/land/bloomGiants.js';
import { ORREN_PLACE } from '../data/duskGuardian.js';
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
  const real = performance.now.bind(performance); let lag = 0, still = null;
  performance.now = () => still ?? real() - lag;
  const freeze = on => { if (on === (still !== null)) return; if (on) still = real() - lag; else { lag = real() - still; still = null; } panel.frozen(on); };

  // ---------- nobody is there, nobody fights ----------
  const nobody = { x: 1e5, y: 0, z: 1e5 }, hidden = /^(weaponLook|heroShadow|viewButterfly)$/;
  if (land.campRules) Object.assign(land.campRules, CAMPS); for (const c of land.camps || []) c.notice = 0;
  for (const s of bloomGiants) s.wake = -1;          // the two giants of the Dandledown sleep on, however close the camera comes
  G.steps = G.flutter = G.nell = G.stories = null; G.godMode = true;
  O.camera = d => { if (keep) { keep.before?.(d); O.place(camera); O.settle(camera); keep.frame(camera); } else O.place(camera); return true; };
  for (const part of [O.jump, O.fight]) part.step = () => {}; O.hands.keys = () => {}; O.playingOff = true;

  // ---------- the camera ----------
  const at = new THREE.Vector3(), v = new THREE.Vector3(), want = new THREE.Vector3(), ahead = new THREE.Vector3(); let yaw = 0, pitch = -6, wantYaw = 0, wantPitch = -6, fov = FLY.start, wantFov = FLY.start, under = false, last = real(), seen = 30, pad = null, was = 0;
  const down = new Set(), floorAt = (x, z, u = under) => L ? (s => s ? s.h(x, z) : -40)(L.pick(x, z, at.y, .2)) : H.heightAt(x, z, u);
  // in a cave, or on top of the hill over it
  function layer() {
    if (!tunnels) return; const p = tunnels.at(at.x, at.z), g = H.groundAt(at.x, at.z); under = !!p && p.room > -.6 && g - p.floor > 3 && (under ? at.y < g + .5 : at.y < g - 1);
    if (under) at.y = Math.min(at.y, g - .6);
  }
  function put({ from, to, under: u = false }) { at.set(...from); v.set(0, 0, 0); under = u; const dx = to[0] - from[0], dy = to[1] - from[1], dz = to[2] - from[2]; yaw = wantYaw = Math.atan2(dx, -dz) / RAD; pitch = wantPitch = clamp(Math.atan2(dy, Math.hypot(dx, dz)) / RAD, -FLY.up, FLY.up); wantFov = fov = FLY.start; follow(true); }

  // the hero's place: on the ground where the camera looks, not farther ahead than FLY.ahead
  function follow(now) {
    ahead.set(Math.sin(yaw * RAD) * Math.cos(pitch * RAD), Math.sin(pitch * RAD), -Math.cos(yaw * RAD) * Math.cos(pitch * RAD)); let far = 120;
    for (let d = 1; d < 120; d += Math.max(1, d * .12)) { const x = at.x + ahead.x * d, z = at.z + ahead.z * d; if (at.y + ahead.y * d < (L ? floorAt(x, z) : H.heightAt(x, z, under))) { far = d; break; } } seen += (far - seen) * (now ? 1 : .12);
    const go = L || under ? 0 : Math.min(FLY.ahead, seen * .6), flat = Math.cos(pitch * RAD) * go, x = clamp(at.x + Math.sin(yaw * RAD) * flat, B[0] + 2, B[2] - 2), z = clamp(at.z - Math.cos(yaw * RAD) * flat, B[1] + 2, south);
    if (L) { const s = L.pick(x, z, at.y, .2), y = s ? s.h(x, z) : L.me.y; if (Math.abs(y - L.me.y) > .6 || Math.hypot(x - P.x, z - P.z) > 3) { O.game.ZONE.deep.hint = { x, z, y }; P.set(x, 0, z); L.me.y = y; lift.hero.h = y; lift.snap = true; } }
    else if (tunnels && lift.hero.under !== under || Math.hypot(x - P.x, z - P.z) > 6) { lift.under = under; lift.snap = true; }
    P.set(x, 0, z); player.visible = false; st.hp = st.maxHp;
  }
  // instead of the camera behind the hero (js/openCamera/index.js `settle` asks this one in every land)
  O.place = cam => {
    cam.position.set(at.x, at.y - O.base, at.z); cam.rotation.set(pitch * RAD, -yaw * RAD, 0, 'YXZ'); if (Math.abs(cam.fov - fov) > .001) { cam.fov = fov; cam.updateProjectionMatrix(); }
    const o = O.rig.out; o.yaw = yaw; o.pitch = -pitch; o.dist = 0;          // plants turn to this camera, and nothing fades in front of a hero who isn't there
  };

  function step() {
    const now = real(), dt = Math.min(.1, (now - last) / 1000); last = now; readPad(dt);
    const key = c => down.has(c) ? 1 : 0, sx = key('KeyD') + key('ArrowRight') - key('KeyA') - key('ArrowLeft') + (pad?.x || 0), sz = key('KeyW') + key('ArrowUp') - key('KeyS') - key('ArrowDown') - (pad?.y || 0), sy = key('KeyE') + key('Space') - key('KeyQ') + (pad?.up || 0);
    const speed = FLY.speed * (key('ShiftLeft') || key('ShiftRight') || pad?.fast ? FLY.fast : 1) * (key('KeyC') || pad?.slow ? FLY.slow : 1) * clamp(fov / FLY.start, .25, 1.2);
    yaw += (wantYaw - yaw) * soft(FLY.turnEase, dt); pitch += (wantPitch - pitch) * soft(FLY.turnEase, dt); fov += (wantFov - fov) * soft(FLY.zoomEase, dt);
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
  const DO = { KeyF: () => freeze(still === null), KeyR: () => { wantFov = FLY.start; }, KeyH: () => panel.hide(), Tab: () => panel.jumps(), Digit1: () => pick(0), Digit2: () => pick(1), Digit3: () => pick(2), [PICTURE_KEY]: () => shoot.ask() };
  listen('keydown', e => { if (!ready() || /^F(5|8|11|12)$/.test(e.code) || e.ctrlKey || e.metaKey) return; if (e.code === 'Escape') { e.stopImmediatePropagation(); return; } eat(e); if (e.repeat) return; if (DO[e.code]) DO[e.code](); else down.add(e.code); });
  listen('keyup', e => { down.delete(e.code); if (ready()) e.stopImmediatePropagation(); }); addEventListener('blur', () => down.clear());
  // the mouse stays free: hold a button on the picture and drag, and the view turns the way the mouse goes
  let drag = null; const drop = () => { drag = null; canvas.style.cursor = 'grab'; };
  listen('pointerdown', e => { if (!ready() || mine(e)) return; eat(e); drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; canvas.style.cursor = 'grabbing'; try { canvas.setPointerCapture(e.pointerId); } catch { /* it still works inside the window */ } });
  for (const t of ['pointerup', 'pointercancel']) listen(t, e => { if (drag?.id === e.pointerId) { drop(); panel.looked(); } }); addEventListener('blur', drop);
  for (const t of ['pointerup', 'mousedown', 'mouseup', 'click', 'dblclick', 'contextmenu']) listen(t, e => { if (ready() && !mine(e)) eat(e); });
  listen('pointermove', e => { if (!ready() || mine(e) && !drag) return; e.stopImmediatePropagation(); if (drag?.id !== e.pointerId) return; const k = FLY.mouse * fov / FLY.start, x = e.clientX - drag.x, y = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; wantYaw += x * k; wantPitch = clamp(wantPitch - y * k, -FLY.up, FLY.up); });
  listen('wheel', e => { if (!ready() || mine(e)) return; eat(e); zoom(e.deltaY > 0 ? FLY.zoom : 1 / FLY.zoom); });
  // the controller, read here: the game's own buttons rest while the class landFilmOn is on
  function readPad(dt) {
    const g = [...navigator.getGamepads?.() || []].find(g => g?.connected && g.mapping === 'standard'); if (!g || !ready()) { pad = null; return; } const z = a => Math.abs(a) < .14 ? 0 : (Math.abs(a) - .14) / .86 * Math.sign(a), b = g.buttons.map(b => b.value), bits = b.reduce((m, x, i) => x > .5 ? m | 1 << i : m, 0), hit = i => bits & ~was & 1 << i, k = FLY.pad * dt * fov / FLY.start;
    pad = { x: z(g.axes[0]), y: z(g.axes[1]), up: b[7] - b[6], slow: b[4] > .5, fast: b[5] > .5 }; wantYaw += z(g.axes[2]) * k; wantPitch = clamp(wantPitch - z(g.axes[3]) * k, -FLY.up, FLY.up);
    if (b[12] > .5) zoom(1 - .9 * dt); if (b[13] > .5) zoom(1 + .9 * dt); if (hit(0)) shoot.ask(); if (hit(2)) freeze(still === null); if (hit(14) || hit(15)) { shoot.next(hit(14) ? -1 : 1); panel.shape(shoot.shape); } was = bits;
  }

  const shoot = createShoot({ ...game, zone: (PLACES[zone]?.name || zone).toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '') });
  const list = findPlaces({ zone, land, O, enemies, region: game.ZONE.land?.regionAt, giants: zone === 'newBellwake' ? HALFSTORM_GIANTS : null, orren: zone === 'newBellwake' ? { name: 'Orren', at: ORREN_PLACE.spot } : null, rooms: L ? L.rooms.filter(r => !r.def.link && !r.secret) : null });
  const go = p => { put(p.go()); panel.shape(shoot.shape); };
  const panel = createPanel({ words: WORDS, shapes: SHAPES, list, zone, zones: PLACES, go, shape: k => { shoot.set(k); panel.shape(k); }, shot: () => shoot.ask() }); panel.shape(shoot.shape);
  let begun = false, count = -1;
  const api = {
    nobody, shoot, list, put, go, freeze, get frozen() { return still !== null; }, get at3() { return [at.x, at.y, at.z, yaw, pitch, fov]; }, key: c => DO[c]?.(), look(y, p, f) { yaw = wantYaw = y; pitch = wantPitch = p; if (f) fov = wantFov = f; },
    // frozen: enemies who stand too close push each other apart a little in every picture, whatever the clock says. So they are left alone, except when new ones came and need their pose
    rests() { const n = enemies.length, same = still !== null && n === count; count = still !== null ? n : -1; return same; },
    at: t => still !== null ? still : t ? t - lag : t,
    step() { if (!begun) { begun = true; go(list[0]); } step(); },
    // the game is there and the loading screen is gone: from now on only this is on the screen
    begin() { if (ready()) return; document.body.classList.add('photoMode'); drop(); document.documentElement.classList.add('landFilmOn'); shoot.frame.hidden = false; },
    before() { shadows(); player.visible = false; for (const o of scene.children) if (hidden.test(o.name)) o.visible = false; return clean(game); },
  };
  globalThis.tfPhoto = api;          // for automated checks
  return api;
}
