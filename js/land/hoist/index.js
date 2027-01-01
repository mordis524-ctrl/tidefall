// HOIST, as the game loop sees it (G.vale). Switch `hoist`, off. Notes: docs/HOIST.md. Data: js/data/land/hoist/.
// Built like Halfstorm (js/land/newvale/index.js) with its sky, sea, rock and trees, only for the camera behind the hero.
//   ground.js  paving, walls, stairs     rock.js  cliffs     streets.js  houses, floats, washing, forge     ropes.js  the street that is hauled up, baskets     light.js  the hours of the day
//   js/house/room.js  the tavern and the store     js/town/  its people, what they do all day and what they say about you (for any town)
import { frameTime } from '../../graphics/frameTime.js';          // SPEED
import * as THREE from 'three';
import { renderer, sunDir, sky as oldSky } from '../../core.js';
import { ZONE } from '../../world.js';
import { createLift } from '../lift.js'; import { createRoofs } from '../roofs.js'; import { createViews } from '../views.js';
import { createSky } from '../newvale/sky.js'; import { createWater } from '../newvale/water.js'; import { createForest } from '../newvale/forest.js'; import { createNear } from '../newvale/solid.js';
import { shadeUniforms, shadeSun } from '../bloom/shade.js';
import { createGround } from './ground.js'; import { createRock, soilPicture } from './rock.js'; import { createStreets } from './streets.js'; import { createRopes } from './ropes.js'; import { createLight } from './light.js';
import { NEW } from '../../data/newLooks.js'; import { createStand } from '../../evershore/stand.js'; import { createEnding } from '../../evershore/ending.js'; import { entered } from '../../evershore/quests.js';   // EVERSHORE
import { ROOMS } from '../../data/land/hoist/rooms.js'; import { createRoom } from '../../house/room.js';
import { createClock } from '../../town/clock.js'; import { createTown } from '../../town/town.js'; import { TOWN } from '../../data/town/hoist.js';
import { QUESTS, SCENES } from '../../data/quests/hoist/index.js'; import { createTales } from './tales.js'; import { settle } from '../../tessSword/rules.js';
import { createTreasures } from '../newvale/treasures.js'; import { CHESTS } from '../../data/land/hoist/chests.js';
import { createTunnel } from './tunnel.js'; import { createSigns } from './signs.js'; import { SIGNS } from '../../data/land/hoist/town.js';

const ROOFED = /^(nv:homes|nv:tavern|house:(kiln|boatbuilder|forge))$/, called = (o, end) => { for (let q = o; q && q !== end; q = q.parent) if (q.name) return q.name; return ''; };
const mark = (name, fn) => { const t = performance.now(), r = fn(); performance.measure('land ' + name, { start: t }); return r; };
export function createHoist(env) {
  const { scene, player, st, enemies, toast } = env, { land, H, me, regionAt } = ZONE.land, params = new URLSearchParams(location.search), clock = { value: 0 }, G = env.game.G;
  sunDir.set(...land.moon).normalize(); oldSky.visible = false; land.farFog0 ??= land.farFog; land.farFog = land.farFog0 * 1.5;
  const lift = createLift({ renderer, scene, heights: H, player, st }); me.hero = lift.hero; const root = new THREE.Group(); root.name = 'land'; lift.addLand(root);
  const wide = mark('soil', () => soilPicture(land, H)); shadeSun.value.copy(sunDir);
  const own = { land, H, root, scene, sunDir, clock, lift, player, wide, noBushes: true }, sky = mark('sky', () => createSky({ ...own, giant: 'far' })), sea = mark('water', () => createWater(own)), streets = mark('streets', () => createStreets(own)), ropes = createRopes({ ...own, sfx: env.sfx });
  const rooms = ROOMS.map(r => createRoom(own, r, land.houses.find(h => h.id === r.id))), parts = [sky, sea, mark('ground', () => createGround(own)), mark('rock', () => createRock(own)), mark('forest', () => createForest(own)), streets, ropes, createTunnel(own), createSigns(own, SIGNS), ...rooms];
  const hours = createClock({ hour: TOWN.start }), light = createLight({ scene, air: sky.air, sea: sea.sea, leaves: own.leafPaint.dim, night(k) { streets.night(k); ropes.night(k); for (const r of rooms) r.lit(k); } });
  const near = createNear({ land, H, lift }), views = createViews({ player, st, enemies, scene, land: { ...land, overlooks: [] }, lift, toast }), kept = { p: new THREE.Vector3(), q: new THREE.Quaternion() };

  if (env.atlas) { const S = ZONE.size, [x0, z0, x1, z1] = land.bounds, art = document.createElement('canvas'); art.width = art.height = 960; const g = art.getContext('2d'), k = 960 / (S * 2); drawMap(g, k, S, wide.image, x0, z0, x1, z1); env.atlas.art = art; env.atlas.vale = { hint: 'Baskets go up, stairs go everywhere.', location: () => [player.position.x, player.position.z], survey: (hero, log) => land.spots.filter(s => s.map && log.seen(s.at)).map(s => ({ at: s.at, name: s.name, icon: s.map, color: '#ffda81' })), status: () => [regionAt().name, ''], atBell: () => false }; }

  // ROOFS: the shape of all of them, once, as soon as the houses are there. Nobody plays before (behind the loading screen)
  const roofs = createRoofs(H, land); let roofed = false; parts.push({ ready: () => roofed || !(streets.ready() && rooms.every(r => r.ready())) ? roofed : (root.traverse(o => { if (o.isMesh && !o.isInstancedMesh && !o.userData.ol && ROOFED.test(called(o, root))) roofs.learn(root, o); }), roofs.close(), H.roofs = roofs, roofed = true) });
  const review = params.has('play') && land.spots.find(s => s.id === params.get('spot')), tales = createTales({ root, H, rooms, streets, ropes, player: env.player, sfx: env.sfx }), treasures = createTreasures({ env, H, lift, chests: CHESTS }), town = createTown({ env, land, H, lift, clock: hours, data: TOWN, quests: { QUESTS, SCENES }, rooms: ROOMS, tools: { meet: h => { settle(h); if (NEW.evershore) entered(h); } /* TESSSWORD */, ropes, exits: tales.exits, things: tales.things, story: tales.story } }); parts.push(town.part, treasures);
  const stand = NEW.evershore ? createStand({ env, land, H, lift, calm: () => ropes.up < .02 || !H.bridgeAt?.(player.position.x, player.position.z) }) : null; if (stand) { const end = createEnding({ G, st, save: env.save, sfx: env.sfx, quiet: () => G.running && !town.story.talking && !G.open?.busy }); parts.push({ update: stand.update }, end); }   // EVERSHORE
  if (NEW.castShow) { let show = null; import('../../looks/castShow.js').then(m => { show = globalThis.tfCast = m.createCastShow({ scene, player, free: () => G.running && !G.paused }); }); parts.push({ ready: () => !!show?.ready(), update: dt => show?.update(dt) }); }   // CAST LOOK: the row to compare
  if (NEW.minnowShow) { let show = null; import('../../looks/minnowShow.js').then(m => { show = globalThis.tfMinnow = m.createMinnowShow({ scene, player, free: () => G.running && !G.paused }); }); parts.push({ ready: () => !!show?.ready(), update: dt => show?.update(dt) }); }   // NEWMINNOW
  if (NEW.newTownsmen) { let show = null; import('../../looks/townShow.js').then(m => { show = globalThis.tfTown = m.createTownShow({ scene, player, free: () => G.running && !G.paused }); }); parts.push({ ready: () => !!show?.ready(), update: dt => show?.update(dt) }); }   // NEW TOWNSMEN
  let last = frameTime.now, hudT = 0;
  const live = {
    land, H, lift, root, near, views, parts, town, hours, light, ropes, streets, bridges: [], people: [], story: town.story, foes: { live: [], update() {}, clear() {} }, look: views.look, struck: () => [], cast() {}, act: () => false, clickAt: (p, e) => town.clickAt(p, e), pace: () => 1, fall: () => false, hands: () => false, covered: () => !parts.some(p => p.ready && !p.ready()),
    update(dt) { for (const p of parts) p.update?.(dt, clock.value, player.position); if ((hudT -= dt) < 0) { hudT = .5; env.hud(G.open?.indoors?.here?.name || land.name); } },
    vista(cam) {
      const now = frameTime.now, dt = Math.min(.1, (now - last) / 1000); last = now; clock.value += dt; lift.update(dt); views.update(dt); shadeUniforms.shY.value = lift.heroY; hours.update(G.running && !G.paused ? dt : 0); light.set(hours.hour); streets.lampsNear(player.position, dt);
      G.open?.settle(cam); kept.p.copy(cam.position); kept.q.copy(cam.quaternion); town.lens(cam); views.frame(cam); if (sky.petals) sky.petals.value = .5; for (const p of parts) p.frame?.(cam, dt, clock.value); town.frame(cam, dt);
    },
    restore(cam) { views.restore(cam); cam.position.copy(kept.p); cam.quaternion.copy(kept.q); cam.updateMatrixWorld(); }, cull() {}, pollDoors() {}, stream() {}, plain: () => town.plain(), waiting: () => parts.some(p => p.ready && !p.ready()), warm: () => parts.flatMap(p => p.warm?.() || []), frameScale: () => 1, lookout: () => 0, sway() {},
    reset() { views.reset(); for (const p of parts) p.reset?.(); if (review) env.travelTo(...review.at); else stand?.put(); town.arrive(review); },
  };
  { near.look = P => { const s = land.spots.find(s => s.look !== undefined && Math.hypot(P.x - s.at[0], P.z - s.at[1]) < 3); return s ? s.look : Math.atan2(-P.x, P.z - 38) * 180 / Math.PI; }; near.pitch = 8; }
  globalThis.tfLand = { ...live, player, st, renderer, scene, go: (x, z) => env.travelTo(x, z) };
  return live;
}
// the map: the land from above with the three steps and the roofs
import { STEPS, at, DEG, facing } from '../../data/land/hoist/shape.js'; import { HOMES_AT } from '../../data/land/hoist/town.js';
function drawMap(g, k, S, soil, x0, z0, x1, z1) {
  const X = x => (x + S) * k, Z = z => (z + S) * k; g.fillStyle = '#1f7fa8'; g.beginPath(); g.arc(480, 480, 470, 0, 7); g.fill(); g.save(); g.beginPath(); for (let d = -140; d <= 140; d += 4) { const [x, z] = at(d, 86); g.lineTo(X(x), Z(z)); } for (let d = 140; d >= -140; d -= 4) { const [x, z] = at(d, 17); g.lineTo(X(x), Z(z)); } g.closePath(); g.clip(); g.drawImage(soil, X(x0), Z(z0), (x1 - x0) * k, (z1 - z0) * k); g.restore();
  for (const [s, c] of [[STEPS.quay, '#c4a9a4'], [STEPS.market, '#d3bbae'], [STEPS.upper, '#e2cdbd']]) { g.beginPath(); for (let d = s.from; d <= s.to; d += 3) { const [x, z] = at(d, s.r1); g.lineTo(X(x), Z(z)); } for (let d = s.to; d >= s.from; d -= 3) { const [x, z] = at(d, s.r0); g.lineTo(X(x), Z(z)); } g.closePath(); g.fillStyle = c; g.fill(); g.strokeStyle = '#6d5569'; g.lineWidth = 3; g.stroke(); }
  const roof = (p, y, w, d, c) => { g.save(); g.translate(X(p[0]), Z(p[1])); g.rotate(-y); g.fillStyle = c; g.strokeStyle = '#3a2440'; g.lineWidth = 2.5; g.fillRect(-w / 2 * k, -d / 2 * k, w * k, d * k); g.strokeRect(-w / 2 * k, -d / 2 * k, w * k, d * k); g.beginPath(); g.moveTo(-w / 2 * k, 0); g.lineTo(w / 2 * k, 0); g.stroke(); g.restore(); };
  for (const h of HOMES_AT) roof(at(h.deg, h.r), facing(h.deg), 6.6, 5.6, h.colors?.roof || '#b4573c'); for (const r of ROOMS) roof(r.at, r.turn, r.x[1] * 2 + 1, r.z[1] * 2 + 1, r.roof);
}
