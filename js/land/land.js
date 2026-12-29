// A land with real heights, as the game loop sees it: the same calls js/bellwake/vale.js answers (G.vale).
// The land itself is data (js/data/land/<id>.js). Rules: heights.js. Raising everything while a frame is drawn: lift.js.
import { frameTime } from '../graphics/frameTime.js';          // SPEED
import * as THREE from 'three';
import { renderer, sunDir, isTouch, sky as oldSky } from '../core.js';
import { ZONE } from '../world.js';
import { createLift } from './lift.js';
import { distances } from './heights.js';
import { buildLand, buildBridge, TILE } from './mesh.js';
import { paintGround } from './paint.js';
import { groundPaint, wallPaint, bridgePaint, grayTown, stuff, seen } from './looks.js';
import { createSky, moonRope } from './sky.js';
import { createBay } from './bay.js';
import { createViews } from './views.js';
import { createCamps } from './camps.js';
import { createWildFoes } from './foes/foes.js';
import { createDress } from './dress.js';
import { HERO_MARK } from '../data/heroMark.js';
import { WET, nightUniforms, nearLamps, openNear } from './dressPaint.js';
import { createExtras } from './extras.js';
import { createCover } from './cover.js';
import { createBrooks } from './brook.js';
import { paving, paveUniforms, LIGHT, mosaics } from './paving.js';
import { redmoonGiants } from '../boss/redmoonGiants.js';
import { createMoonState } from './moonState.js';
import { createChanges } from './changes.js';
import { blocksOf } from '../data/land/redmoonDress.js';
import { createHands } from '../dungeons/hands.js';
import { createCheckroom } from '../dungeons/checkroom.js';
import { createTower } from '../tower/tower.js';
import { createRing } from '../ring/ring.js';
import { createHouse } from '../games/house.js';
import { createSnail } from '../games/snail.js';
import { createRooms } from './rooms.js';
import { createCorner } from '../battles/corner.js';   // PET BATTLES
import { createStory } from './story.js';   // QUESTS: people, stories, the first film

const PX = 11, RIM = 4;                      // pixels per meter of a near square · extra pixels so neighbors meet without a seam
const FAR_PX = 2.4;                          // the one picture of the whole land that far squares wear
const KEEP = 14;                              // near squares kept painted

const mark = (name, fn) => { const t = performance.now(), r = fn(); performance.measure('land ' + name, { start: t }); return r; };   // read with performance.getEntriesByType('measure')
export function createLand(env) {
  const { scene, player, camera, st, enemies, toast, banner } = env, { land, H, me } = ZONE.land;
  const params = new URLSearchParams(location.search), [x0, z0, x1, z1] = land.bounds, clock = { value: 0 };
  const dressed = !!land.dress && !params.has('gray');            // ?gray = the plain blocks
  if (land.moon) sunDir.set(...land.moon).normalize();
  const lift = createLift({ renderer, scene, heights: H, player, st }); me.hero = lift.hero;
  const root = new THREE.Group(); root.name = 'land'; lift.addLand(root);

  // ---- the shapes: every square of the land is always there, wearing the far picture until its own is painted ----
  const overview = mark('overview', () => paintGround(land, x0, z0, x1 - x0, z1 - z0, FAR_PX, 0, false));
  const wide = new THREE.CanvasTexture(overview); wide.colorSpace = THREE.SRGBColorSpace; wide.channel = 1; wide.anisotropy = 4;
  const paint = groundPaint(land, land.crisp ? { WET, nightUniforms, paving: paving(land), paveUniforms, LIGHT } : null), farPaint = paint(wide), walls = wallPaint(dressed ? nightUniforms : null), tiles = new Map();
  for (const t of mark('shapes', () => buildLand(land, H, dressed))) {
    const group = new THREE.Group(); let top = null;
    if (t.top) { top = new THREE.Mesh(t.top, farPaint); top.receiveShadow = true; group.add(top); }
    if (t.wall) { const w = new THREE.Mesh(t.wall, walls); w.castShadow = w.receiveShadow = true; group.add(w); }
    group.traverse(o => { o.userData.painted = true; o.matrixAutoUpdate = false; });
    root.add(group); tiles.set(t.key, { ...t, group, top, near: null, asked: false });
  }
  const dress = dressed ? createDress({ land, H, root, renderer, small: isTouch }) : null, extras = dressed ? createExtras({ land, H, root, dress }) : null, cover = dressed ? createCover({ land, H, root }) : null;
  if (dressed) { const m = createBrooks(land, H); if (m) root.add(m); }
  if (land.crisp) { const m = mosaics(land, H, paint); if (m) root.add(m); }
  const bridges = H.bridges.map(b => {
    if (dressed && b.piece) return { ...b, soft: { get value() { return dress.soft.value.x; }, set value(v) { dress.soft.value.x = v; } }, mesh: null };
    const soft = { value: 0 }, m = new THREE.Mesh(buildBridge(b, H), bridgePaint(soft)); m.castShadow = m.receiveShadow = true; m.userData.painted = true; m.name = 'bridge:' + b.id; root.add(m);
    return { ...b, soft, mesh: m };
  });
  const town = land.plots?.length && !dressed ? grayTown(land, H) : new THREE.Group(); root.add(town);
  if (land.stuff !== false && !dressed) root.add(mark('stuff', () => stuff(land, H, TILE)));
  let sky = null, bay = null, rope = null;
  if (land.sky) { sky = mark('sky', () => createSky(renderer, land.sky)); sky.root.userData.tfSky = true; scene.add(sky.root); oldSky.visible = false; if (land.bellTop) { rope = moonRope(land.sky, sky, new THREE.Vector3(...land.bellTop)); root.add(rope.root); } }
  if (land.bay) {                                                       // the bay wants to know how far out from the beach every spot is
    const b = land.bayBox; bay = mark('bay', () => createBay(land.bay, { shore: shoreDistance(H, land.sea), box: b, sky })); root.add(bay.root);
  }

  // ---- painting near squares, in a worker when the browser has one ----
  let worker = null, busy = 0;
  if (typeof Worker === 'function' && typeof OffscreenCanvas === 'function') {
    try {
      worker = new Worker(new URL('./paintWorker.js', import.meta.url), { type: 'module' });
      worker.onerror = () => { worker = null; busy = 0; for (const t of tiles.values()) t.asked = !!t.near; };
      worker.onmessage = ({ data }) => { busy--; const t = tiles.get(data.key); if (!data.image) { console.warn('land painter:', data.error); worker = null; return; } if (t?.asked && !t.near) wear(t, data.image); else data.image.close(); };
    } catch { worker = null; }
  }
  function wear(t, picture) {
    const map = new THREE.CanvasTexture(picture), n = TILE * PX, full = n + RIM * 2;
    map.colorSpace = THREE.SRGBColorSpace; map.repeat.setScalar(n / full); map.offset.setScalar(RIM / full); map.anisotropy = 4;
    renderer.initTexture(map); t.near = paint(map); t.top.material = t.near;
  }
  function strip(t) { if (t.near) { t.top.material = farPaint; t.near.map.dispose(); t.near.map.image?.close?.(); t.near.dispose(); t.near = null; } t.asked = false; }
  const gap = (t, x, z) => Math.hypot(Math.max(t.x - x, 0, x - t.x - TILE), Math.max(t.z - z, 0, z - t.z - TILE));
  function stream() {
    const { x, z } = player.position, want = [...tiles.values()].filter(t => t.top && gap(t, x, z - 5) < 34).sort((a, b) => gap(a, x, z) - gap(b, x, z)).slice(0, KEEP);
    for (const t of tiles.values()) if (t.asked && gap(t, x, z) > 62) strip(t);
    for (const t of want) {
      if (t.asked) continue;
      if (worker) { if (busy > 1) break; t.asked = true; busy++; worker.postMessage({ land: land.id, key: t.key, x: t.x, z: t.z, size: TILE, px: PX, rim: RIM }); }
      else { t.asked = true; const cv = paintGround(land, t.x, t.z, TILE, TILE, PX, RIM); wear(t, cv); break; }
    }
  }
  const covered = () => { if (rooms?.here) return true; if (dress && !dress.state.ready && !dress.state.failed) return false; const { x, z } = player.position; for (const t of tiles.values()) if (t.top && !t.near && gap(t, x, z - 5) < 14) return false; return true; };

  // ---- the map window gets the same painting ----
  if (env.atlas) {
    const S = ZONE.size, art = document.createElement('canvas'); art.width = art.height = 960; const g = art.getContext('2d'), k = 960 / (S * 2);
    g.beginPath(); (land.coast || land.outline).forEach(([x, z], i) => g[i ? 'lineTo' : 'moveTo']((x + S) * k, (z + S) * k)); g.closePath(); g.save(); g.clip();
    g.drawImage(overview, (x0 + S) * k, (z0 + S) * k, (x1 - x0) * k, (z1 - z0) * k); g.restore(); env.atlas.art = art;
    env.atlas.vale = { location: () => rooms?.here ? rooms.here.door : [player.position.x, player.position.z], survey: (hero, log) => (land.spots || []).filter(s => s.map && log.seen(s.at)).map(s => ({ at: s.at, name: s.name, icon: s.map, color: s.color || '#ffda81', small: s.small })), status: () => [regionAt(player.position.x, player.position.z).name, ''], atBell: () => false };
  }

  const regionAt = ZONE.land.regionAt, views = createViews({ player, st, enemies, scene, land, lift, toast });
  const rooms = land.rooms ? createRooms({ spaces: land.rooms, lift, player, st, G: env.game.G, env, opens: r => !r.when || !!story?.knows(r.when), outside(on) { if (on) moon?.light(); root.visible = on; if (sky) sky.root.visible = on; } }) : null;
  const house = rooms?.room('fairChance') ? createHouse({ rooms, hero: () => env.game.G.hero, save: env.save, sfx: env.sfx, toast, pause(on) { const G = env.game.G; G.paused = on; G.running = !on && !!G.hero && !st.dead; if (on) G.moving = G.held = false; } }) : null;
  const hands = createHands({ scene, player, st, sfx: env.sfx }), checkroom = rooms?.room('check.counter') ? createCheckroom({ env: { ...env, canStand: (x, z) => H.walk(x, z, null, null, true) && H.clearAt(x, z) > .3 }, rooms, hands }) : null;
  const moon = sky ? createMoonState({ land, renderer, scene, root, hero: () => env.game.G.hero, extras, dress, get: () => ({ sky, bay, rope }), set(o) { sky = o.sky; rope = o.rope; live.sky = sky; live.rope = rope; } }) : null;
  const snail = house ? createSnail({ scene, player, owns: () => !!env.game.G.hero?.fairChance?.won.snail, near(x, z) { for (let i = 0; i < 12; i++) { const a = Math.random() * 6.28, r = rooms.here ? 3 : 7, u = x + Math.sin(a) * r, v = z + Math.cos(a) * r; if (H.clearAt(u, v) > .6 && Math.abs(H.groundAt(u, v) - H.groundAt(x, z)) < 1.2) return [u, v]; } return null; } }) : null;
  if (rooms) rooms.onGo = r => { if (r?.id === 'fairChance') house.dress(); };
  const foes = createWildFoes(env, { water: nearestWater(land) });       // the coast's own creatures (js/land/foes/)
  const camps = createCamps(env, land, H, regionAt, foes.ready), story = env.told ? createStory(env, land, H, views, env.told, rooms) : null;
  const tower = story && rooms?.room('tower') ? createTower({ env, rooms, hands, story, lift }) : null;   // the Tower Nobody Finished (js/tower/)
  const petCorner = story ? createCorner({ env, story, renderer, scene, player, sky: () => sky }) : null; if (story) story.pets = petCorner;   // PET BATTLES: a mat on the quay
  const ring = story && rooms?.room('ring') ? createRing({ env, rooms, story }) : null;   // the Big Ring below the Count House (js/ring/)
  const giants = land.giants ? redmoonGiants({ ...env, asleep: id => !!story?.asleep(id) }) : null;
  const changes = story && dress && land.changes ? createChanges({ land, H, dress, rooms, knows: story.knows, blocksOf, onWalk: () => story.ways.forget() }) : null;
  let lampWait = 0; const gaze = new THREE.Vector3(); const lampSpots = dressed ? land.lights.filter(l => l.r > 1.5).map(l => ({ of: l.of, x: l.x, z: l.z, r: l.r, y: (l.of.y ?? H.groundAt(l.of.x, l.of.z)) + (l.of.up || 0) + l.y })) : [];
  let last = frameTime.now, region = null, soon = 0;
  const storyCam = { p: new THREE.Vector3(), q: new THREE.Quaternion(), save(c) { this.p.copy(c.position); this.q.copy(c.quaternion); }, restore(c) { c.position.copy(this.p); c.quaternion.copy(this.q); c.updateMatrixWorld(); } };
  const review = params.has('play') && land.spots?.find(s => s.id === params.get('spot'));
  const live = {
    sky, bay, rope, moon, dress, extras, rooms, house, giants, checkroom, tower, ring, foes, alone: () => !!ring?.busy, carry: hands, hands: (k, at) => !!ring?.blocks(k) || hands.key(k, at), pace: () => hands.pace() * foes.pace() * (ring?.pace() ?? 1), act: id => !!giants?.act(id), ropePull: 0, people: [], story, clickAt: (p, e) => !!story?.clickAt(p, e), fall: () => !!ring?.fall() || !!tower?.fall() || !!checkroom?.fall() || !!story?.fall(), lift, H, look: views.look, land, camps, covered, root, town, bridges,
    update(dt) {
      camps.update(dt); foes.update(dt); story?.update(dt); changes?.update(dt); if (!rooms?.here) giants?.update(dt); rooms?.update(dt, !!story?.busy() || !!ring?.busy); snail?.update(dt); hands.update(dt); checkroom?.update(dt); tower?.update(dt); ring?.update(dt); if (!rooms?.here) petCorner?.update(dt, camera);
      const r = rooms?.here || regionAt(player.position.x, player.position.z);                       // a new name when you have really gone in
      if (r !== region) { soon += dt; if (soon > .6) { region = r; soon = 0; banner(r.name); } } else soon = 0;
      env.hud(region?.name || land.name);
    },
    // every drawn frame, running or paused: after the walk and the usual camera, before the picture
    vista(cam) {
      const now = frameTime.now, dt = Math.min(.1, (now - last) / 1000); last = now; clock.value += dt;
      const whole = !HERO_MARK.openInTowns && !!ZONE.land.regionAt?.(player.position.x, player.position.z)?.city;   // in the city nothing opens or fades in front of the hero
      const inside = !!rooms?.here; rooms?.frame(dt); house?.frame(dt);
      lift.update(dt); seen.value.set(player.position.x, lift.heroY - lift.base, player.position.z); views.update(dt); if (!inside) stream();
      if (dress && !inside) {
        dress.update(dt, player.position); extras.update(dt, clock.value, player.position); cover.update(player.position); openNear.value = 1 - views.far;
        lampWait -= dt; if (lampWait < 0) { lampWait = .25; nearLamps(lampSpots.filter(l => !l.of.late || !dress.gone(l.of.id)), player.position.x, player.position.z); }
        const p = player.position, v = dress.soft.value; v.y += Math.max(-dt * 3, Math.min(dt * 3, (p.z < 90.5 && p.z > 74 && Math.abs(p.x - 1) < 15 && !views.far && !whole ? 1 : 0) - v.y));      // under the gate and just behind it
      }
      storyCam.save(cam); story?.lens(cam); if (whole) seen.value.y = -1e5; views.frame(cam); story?.frame(cam, dt); tower?.frame(cam, dt); ring?.frame(cam, dt);      // the talk's camera first: a look at something far away starts and ends there
      moon?.update(dt, cam, inside); if (inside) return;
      if (sky) { cam.getWorldDirection(gaze); sky.root.visible = Math.asin(gaze.y) + cam.fov * .0088 > -.16; sky.update(clock.value, cam); }      // looking down at the hero, nobody sees it
      rope?.update(clock.value, cam, live.ropePull); bay?.update(clock.value);
      for (const b of bridges) {
        const p = b.at(player.position.x, player.position.z), below = lift.heroY < b.height(player.position.x, player.position.z) - 2;
        const hide = !whole && below && p.along > -3 && p.along < b.long + 3 && !views.far && (lift.hero.bridge?.id === b.id || (player.position.z < Math.max(b.a[1], b.b[1]) && Math.abs(p.off) < 17));
        b.soft.value += Math.max(-dt * 3, Math.min(dt * 3, (hide ? 1 : 0) - b.soft.value));
      }
    },
    waiting: () => !!story?.folk?.waiting(), warm: () => story?.folk?.warm() || [],   // SPEED: js/game/warmFight.js
    restore(cam) { views.restore(cam); storyCam.restore(cam); }, cull() {}, pollDoors() {},
    frameScale: zoom => story?.duels.boss?.frameScale(zoom) ?? (rooms?.here ? 1 : giants?.frameScale(zoom) ?? 1), lookout: () => story?.duels.boss?.lookout() ?? (rooms?.here ? 0 : giants?.lookout() ?? 0), sway: (p, off) => ring?.sway(p, off) || rooms?.sway(p),
    reset() { foes.clear(); camps.reset(); views.reset(); checkroom?.reset(); tower?.reset(); ring?.reset(); hands.clear(); rooms?.reset(); giants?.reset(); region = null; story?.reset(); if (review) { lift.under = !!review.under; env.travelTo(...review.at); } },
  };
  globalThis.tfLand = { ...live, go: (x, z, under = false) => { lift.under = under; env.travelTo(x, z); }, player, st, renderer, tiles, views, painted: () => [...tiles.values()].filter(t => t.near).length };
  return live;
}

// The nearest spot of a brook or the beach: where a dry waterspout goes to drink.
function nearestWater(land) {
  const spots = (land.brooks || []).flatMap(b => b.pts); for (const [x, z] of land.coast || []) if (z > 90) spots.push([x, z]); for (let x = -190; x < -60; x += 3) spots.push([x, 97]);
  return (x, z) => { let best = null, m = 1e9; for (const s of spots) { const d = Math.hypot(s[0] - x, s[1] - z); if (d < m) { m = d; best = s; } } return best; };
}
// Meters out from the beach (below 0 = on land), read by the bay for its rolling lines.
function shoreDistance(H, sea) {
  const wet = new Uint8Array(H.nx * H.nz), dry = new Uint8Array(wet.length); for (let k = 0; k < wet.length; k++) H.ground[k] < sea ? wet[k] = 1 : dry[k] = 1;
  const toLand = distances(dry, H.nx, H.nz), toSea = distances(wet, H.nx, H.nz);
  return (x, z) => { const i = Math.max(0, Math.min(H.nx - 1, Math.round((x - H.x0) / H.step))), j = Math.max(0, Math.min(H.nz - 1, Math.round((z - H.z0) / H.step))), k = j * H.nx + i; return (Math.sqrt(toLand[k]) - Math.sqrt(toSea[k])) * H.step; };
}
