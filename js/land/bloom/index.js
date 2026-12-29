// THE DANDLEDOWN, as the game loop sees it (G.vale). A land with real heights like Redmoon, but with its own loop: js/land/land.js loads the whole
// city, this one only what a sunny flower land needs. Data: js/data/land/bloomland.js. Shared with Redmoon: heights, lift, mesh, paint, views, camps.
import { frameTime } from '../../graphics/frameTime.js';          // SPEED
import * as THREE from 'three';
import { renderer, sunDir, sky as oldSky } from '../../core.js';
import { ZONE } from '../../world.js';
import { ENEMIES } from '../../data/enemies.js';
import { createLift } from '../lift.js';
import { buildLand, buildBridge, TILE } from '../mesh.js';
import { paintGround } from '../paint.js';
import { bridgePaint, seen } from '../looks.js';
import { createViews } from '../views.js';
import { createCamps } from '../camps.js';
import { groundPaint } from './ground.js';
import { materials } from './flora.js';
import { createPuffs } from './puffs.js';
import { createVeil } from './veil.js';
import { createButterflyView } from './butterflyView.js';
import { TILT } from '../../data/land/bloomView.js';
import { createFarWorld } from './farWorld.js';
import { createBareHill } from './bareHill.js';
import { createMood } from './mood.js';
import { createRocks } from './rocks.js';
import { softPicture } from '../softCliffs.js';          // SOFTCLIFFS
import { createCliffs } from './cliffs.js';
import { createArrival } from './arrival.js';
import { createCover } from './cover.js';
import { createSky } from './sky.js';
import { createWater } from './water.js';
import { createPlaces } from './places.js';
import { createFinds } from './finds.js';
import { createRides } from './rides.js'; import { createHouse } from './house.js';
import { createMill } from './mill.js';
import { createArrival as createComingOut } from './arrive.js';
import { NEW } from '../../data/newLooks.js';
import { createWildFoes } from '../foes/foes.js';
import { bloomGiants } from '../../boss/bloomGiants.js';
import { LOOK as BLOOMLOOK } from '../../data/land/bloomColors.js';
import { leaveNote, takeNote } from '../../data/land/bloomPass.js';

const PX = 11, RIM = 4, FAR_PX = 2.4, KEEP = 14, AO = BLOOMLOOK.ao;          // the same numbers as in js/land/land.js
const mark = (name, fn) => { const t = performance.now(), r = fn(); performance.measure('land ' + name, { start: t }); return r; };

export function createBloomland(env) {
  const { scene, player, st, enemies, toast, banner } = env, { land, H, me, regionAt } = ZONE.land;
  const params = new URLSearchParams(location.search), [x0, z0, x1, z1] = land.bounds, clock = { value: 0 }, gray = params.has('gray'), tilt = params.has('tilt') ? (+params.get('tilt') || TILT.angle) * Math.PI / 180 : 0;          // TILT: a lower camera, only on a test link
  sunDir.set(...land.moon).normalize();
  const lift = createLift({ renderer, scene, heights: H, player, st }); me.hero = lift.hero; lift.outOfHills = true;          // with the camera inside a hill a click still lands on the ground in the picture, not on the camera
  const root = new THREE.Group(); root.name = 'land'; lift.addLand(root); let views = null;

  // ---- the ground: every square is always there in the far picture, near ones get their own ----
  const overview = mark('overview', () => paintGround(land, x0, z0, x1 - x0, z1 - z0, FAR_PX, 0, false));
  const wide = new THREE.CanvasTexture(overview); wide.colorSpace = THREE.SRGBColorSpace; wide.channel = 1; wide.anisotropy = NEW.nearBloom ? 12 : 4;
  const veil = NEW.softHills && !gray ? createVeil({ H, lift, player, camera: env.camera, root, land, soil: wide, views: () => views }) : null;          // hills in front of the hero turn to mist (veil.js)
  // how hollow (below 0) or how proud (above 0) every corner lies: hollows are painted deeper and cooler, crowns of hills sunnier
  const memo = new Map(), proud = (x, z) => { const k = Math.round(x * 2) * 4096 + Math.round(z * 2); let v = memo.get(k); if (v === undefined) { const y = H.groundAt(x, z); let s = 0, n = 0; for (const [r, w] of [[3, 1], [7, .6], [13, .3]]) for (let i = 0; i < 6; i++) { const a = i * 1.047 + r; s += w * Math.max(-6, Math.min(6, y - H.groundAt(x + Math.sin(a) * r, z + Math.cos(a) * r))); n += w; } memo.set(k, v = Math.max(-1, Math.min(1, s / n / 2.2))); } return v; };
  const form = g => { const P = g.attributes.position, F = new Float32Array(P.count); for (let i = 0; i < P.count; i++) F[i] = proud(P.getX(i), P.getZ(i)); g.setAttribute('form', new THREE.BufferAttribute(F, 1)); };
  softPicture(land, H);          // SOFTCLIFFS
  const plainPaint = groundPaint(land, clock), paint = veil ? map => veil.paint(plainPaint(map), 'hole') : plainPaint, farPaint = paint(wide), tiles = new Map();
  const shadowPaint = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); shadowPaint.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y-=.38;'); };      // hills throw shadows without thin dark cracks along their folds
  for (const t of mark('shapes', () => buildLand(land, H, true))) {
    if (!t.top) continue;
    form(t.top); const top = new THREE.Mesh(t.top, farPaint); top.receiveShadow = top.castShadow = true; top.customDepthMaterial = shadowPaint; top.userData.painted = true; top.matrixAutoUpdate = false;
    root.add(top); tiles.set(t.key, { ...t, top, near: null, asked: false });
  }
  const bridges = H.bridges.map(b => { const soft = { value: 0 }; if (!gray) return { ...b, soft, mesh: null }; const m = new THREE.Mesh(buildBridge(b, H), bridgePaint(soft)); m.castShadow = m.receiveShadow = true; m.userData.painted = true; m.name = 'bridge:' + b.id; root.add(m); return { ...b, soft, mesh: m }; });

  // ---- painting near squares, in a worker when the browser has one ----
  let worker = null, busy = 0;
  if (typeof Worker === 'function' && typeof OffscreenCanvas === 'function') try {
    worker = new Worker(new URL('../paintWorker.js', import.meta.url), { type: 'module' });
    worker.onerror = () => { worker = null; busy = 0; for (const t of tiles.values()) t.asked = !!t.near; };
    worker.onmessage = ({ data }) => { busy--; const t = tiles.get(data.key); if (!data.image) { console.warn('land painter:', data.error); worker = null; return; } if (t?.asked && !t.near) wear(t, data.image); else data.image.close(); };
  } catch { worker = null; }
  function wear(t, picture) {
    const map = new THREE.CanvasTexture(picture), n = TILE * PX, full = n + RIM * 2;
    map.colorSpace = THREE.SRGBColorSpace; map.repeat.setScalar(n / full); map.offset.setScalar(RIM / full); map.anisotropy = NEW.nearBloom ? 12 : 4;
    renderer.initTexture(map); t.near = paint(map); t.top.material = t.near; if (veil) t.mist = veil.twin(t.top, veil.paint(plainPaint(map), 'mist'), p => gap(t, p.x, p.z) < 13);
  }
  function strip(t) { if (t.mist) { veil.drop(t.mist); t.mist = null; } if (t.near) { t.top.material = farPaint; t.near.map.dispose(); t.near.map.image?.close?.(); t.near.dispose(); t.near = null; } t.asked = false; }
  const gap = (t, x, z) => Math.hypot(Math.max(t.x - x, 0, x - t.x - TILE), Math.max(t.z - z, 0, z - t.z - TILE));
  function stream() {
    const { x, z } = player.position; for (const t of tiles.values()) if (t.asked && gap(t, x, z) > 62) strip(t);
    for (const t of [...tiles.values()].filter(t => gap(t, x, z - 5) < 34).sort((a, b) => gap(a, x, z) - gap(b, x, z)).slice(0, KEEP)) {
      if (t.asked) continue;
      if (worker) { if (busy > 1) break; t.asked = true; busy++; worker.postMessage({ land: land.id, key: t.key, x: t.x, z: t.z, size: TILE, px: PX, rim: RIM }); }
      else { t.asked = true; wear(t, paintGround(land, t.x, t.z, TILE, TILE, PX, RIM)); break; }
    }
  }
  const parts = [];          // what else lives here: { update(dt, t, hero)?, frame(cam)?, ready()?, reset()?, act(id)? }
  const covered = () => { if (parts.some(p => p.ready && !p.ready())) return false; const { x, z } = player.position; for (const t of tiles.values()) if (!t.near && gap(t, x, z - 5) < 14) return false; return true; };

  // ---- the map window gets the same painting ----
  if (env.atlas) {
    const S = ZONE.size, art = document.createElement('canvas'); art.width = art.height = 960; const g = art.getContext('2d'), k = 960 / (S * 2);
    g.beginPath(); land.coast.forEach(([x, z], i) => g[i ? 'lineTo' : 'moveTo']((x + S) * k, (z + S) * k)); g.closePath(); g.save(); g.clip();
    g.drawImage(overview, (x0 + S) * k, (z0 + S) * k, (x1 - x0) * k, (z1 - z0) * k); g.restore(); env.atlas.art = art;
    env.atlas.vale = { hint: 'No bells here. Click a giant seed and let the wind carry you.', location: () => [player.position.x, player.position.z], survey: (hero, log) => land.spots.filter(s => s.map && log.seen(s.at)).map(s => ({ at: s.at, name: s.name, icon: s.map, color: '#ffda81', small: s.small })), status: () => [regionAt(player.position.x, player.position.z).name, ''], atBell: () => false };
  }

  let places = null; const own = { veil, wide, land, H, root, scene, sunDir, env: { ...env, lift }, lift };
  if (!gray) {
    oldSky.visible = false; own.M = materials(); places = mark('places', () => createPlaces({ ...own, env: { ...env, lift } }));
    parts.push(mark('sky', () => createSky(own)), createFarWorld(own), createBareHill(own), createRocks(own), createCliffs(own), createMood(own), mark('puffs', () => createPuffs({ ...own, views: () => own.views })), mark('cover', () => createCover(own)), mark('water', () => createWater(own)), places);
  }
  if (NEW.squeeze && !gray) parts.push(createComingOut(own));      // the rock of the pass and the first look over the land
  const mill = NEW.windmill && !gray ? createMill(own) : null; if (mill) parts.push(mill);      // before the views: it brings a place to look up from
  views = createViews({ player, st, enemies, scene, land: NEW.openCamera ? { ...land, overlooks: [] } : land/* OPENCAM: his own hand turns the camera */, lift, toast });
  if (NEW.openCamera) { const far = Object.getOwnPropertyDescriptor(views, 'far').get; Object.defineProperty(views, 'far', { get: () => env.game.G.open ? 1 : far() }); }   // OPENCAM: everything that waits for a wide view (js/land/bloom/puffs.js) has one all the time
  if (!gray) { own.views = views; const rides = createRides(own), finds = createFinds(own); parts.push(rides, finds, own.arrival = createArrival({ ...own, params: NEW.squeeze ? new URLSearchParams('noarrival') : params, ahead: NEW.squeeze ? 3.2 : 0 /* SQUEEZE: the hero stays in the picture */ })); }
  if (NEW.boatbuilder && !gray) parts.push(createHouse(own));      // HOUSE: the boatbuilder's house, to walk around it
  if (NEW.butterflyView && !gray) parts.push(own.sight = createButterflyView({ ...own, views: () => views }));      // B: the butterfly carries the camera up
  const foes = createWildFoes(env, { land: 'bloomland', water: () => null });      // the land's own creatures (js/land/foes/)
  parts.push({ waiting: () => foes.waiting(), warm: () => foes.warm(), plain: () => foes.plain() });      // everybody drawn once under the loading screen
  const giants = params.has('nogiants') ? null : bloomGiants(env); if (giants) parts.push({ update: dt => giants.update(dt), frameScale: z => giants.frameScale(z), lookout: () => giants.lookout(), act: id => giants.act(id), reset: () => giants.reset(), waiting: () => !!giants.waiting?.(), warm: () => giants.warm?.() || [] });
  const camps = createCamps(env, { ...land, camps: gray ? [] : land.camps.filter(c => c.foes.every(f => ENEMIES[f])) }, H, regionAt, foes.ready);
  let leaving = true, last = frameTime.now, region = null, soon = 0;
  const kept = { p: new THREE.Vector3(), q: new THREE.Quaternion() }, review = params.has('play') && land.spots.find(s => s.id === params.get('spot'));
  const live = {
    land, H, lift, root, camps, parts, foes, giants, covered, bridges, people: [], look: views.look, act: id => parts.some(p => p.act?.(id)), clickAt: (p, e) => parts.some(q => q.clickAt?.(p, e)), pace: () => parts.reduce((k, p) => k * (p.pace?.() ?? 1), foes.pace()), fall: () => false, hands: () => false,
    update(dt) {
      camps.update(dt); foes.update(dt); if (player.position.z > 144.7 && !leaving) { leaving = true; leaveNote('bloomland'); if (env.enter('bellwake') === false) leaving = false; } if (player.position.z < 143) leaving = false;      // back through the Squeeze
      for (const p of parts) p.update?.(dt, clock.value, player.position);
      const r = regionAt(player.position.x, player.position.z);
      if (r !== region) { soon += dt; if (soon > .6) { region = r; soon = 0; if (!document.body.classList.contains('led')) banner(r.name); } } else soon = 0;
      env.hud(region?.name || land.name);
    },
    vista(cam) {                                         // every drawn frame, running or paused
      const now = frameTime.now, dt = Math.min(.1, (now - last) / 1000); last = now; clock.value += dt;
      lift.update(dt); seen.value.set(player.position.x, lift.heroY - lift.base, player.position.z); views.update(dt); stream();
      env.game.G.open?.settle(cam);   // OPENCAM: the ground may have moved since the camera was placed
      kept.p.copy(cam.position); kept.q.copy(cam.quaternion); views.frame(cam); land.look.ao = AO * (1 - Math.min(1, views.far * 3)); /* the contact shade is measured for the high camera; in a wide view it would draw lines through the clear heads of the dandelions */ veil?.frame(cam, dt); for (const p of parts) p.frame?.(cam, dt, clock.value);
      for (const b of bridges) { const p = b.at(player.position.x, player.position.z), below = lift.heroY < b.height(player.position.x, player.position.z) - 2, hide = below && p.along > -3 && p.along < b.long + 3 && !views.far && player.position.z < Math.max(b.a[1], b.b[1]) + 4 && Math.abs(p.off) < 17; b.soft.value += Math.max(-dt * 3, Math.min(dt * 3, (hide ? 1 : 0) - b.soft.value)); if (places) places.soft.value = b.soft.value; }
    },
    restore(cam) { views.restore(cam); cam.position.copy(kept.p); cam.quaternion.copy(kept.q); cam.updateMatrixWorld(); }, cull() {}, pollDoors() {}, stream() {},
    plain: () => parts.flatMap(p => p.plain?.() || []), waiting: () => parts.some(p => p.waiting?.()), warm: () => parts.flatMap(p => p.warm?.() || []),
    frameScale: zoom => parts.reduce((k, p) => Math.max(k, p.frameScale?.(zoom) ?? 1), 1), lookout: () => parts.reduce((k, p) => k + (p.lookout?.() ?? 0), 0), sway(p, off) { if (tilt) { const l = off.length(), y = Math.sin(tilt) * l, z = Math.cos(tilt) * l; p.y += y - off.y; p.z += z - off.z - TILT.ahead; off.y = y; off.z = z; } mill?.sway(p, off); },      // near the windmill the camera looks up at it (mill.js)
    reset() { foes.clear(); camps.reset(); views.reset(); region = null; for (const p of parts) p.reset?.(); if (review) { lift.under = !!review.under; env.travelTo(...review.at); } },
  };
  globalThis.tfLand = { ...live, arrival: own.arrival, go: (x, z, under = false) => { lift.under = under; env.travelTo(x, z); }, player, st, renderer, tiles, views, scene, veil, sight: own.sight, painted: () => [...tiles.values()].filter(t => t.near).length };
  return live;
}
