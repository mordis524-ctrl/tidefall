// THE NEW BELLWAKE VALE, as the game loop sees it (G.vale). Switch `newBellwake`, off. Notes and map: docs/NEWBELLWAKE.md. Data: js/data/land/newvale/.
// Built like the Dandledown (js/land/bloom/index.js), but only for the camera behind the hero, and with a floor under the ground (js/land/tunnels.js).
//   ground.js  grass, sand, rock     rock.js, cliffs.js  walls and loose rocks     cover.js  small flowers and grass     shade.js  shadows of clouds     water.js  sea, stream, falls     cave.js  the inside of the hill     forest.js  every tree
//   gloom.js  the storm over the castle and how light and air change on the way up
//   beauty.js  blossoms hanging down the cliffs, light between the trees, a rainbow at the falls
//   buildings.js  the castle, Keep, mill, village gate, bridges, pier     sky.js  sky and Orison     solid.js  what the camera must not go through
import { frameTime } from '../../graphics/frameTime.js';          // SPEED
import * as THREE from 'three';
import { sendPicture } from '../../graphics/sendSoon.js';          // SPEED
import { renderer, sunDir, sky as oldSky } from '../../core.js';
import { ZONE } from '../../world.js';
import { createLift } from '../lift.js';
import { buildLand, TILE } from '../mesh.js';
import { paintGround } from '../paint.js';
import { behindHill } from '../behind.js';
import { groundPaint } from './ground.js';
import { MOUTHS } from '../../data/land/newvale/shape.js';
import { createWater } from './water.js';
import { createCave } from './cave.js';
import { createForest } from './forest.js';
import { createBuildings } from './buildings.js';
import { createSky } from './sky.js';
import { createGloom } from './gloom.js';
import { createBeauty } from './beauty.js';
import { createNear } from './solid.js';
import { createCliffs } from './cliffs.js'; import { walled } from './walled.js';
import { createCover } from './cover.js';
import { createArrival } from './arrival.js';
const { createDock } = NEW.dayThree ? await import('../../evershore/dayThree/farDock.js') : {};          // DAYTHREE
import { createViews } from '../views.js';
import { NEW } from '../../data/newLooks.js'; import { createStand } from '../../evershore/stand.js'; import { keepDoor } from '../../evershore/keepDoor.js'; import { begin as goAshore, gateStar, neighbors, outside, scenes } from '../../evershore/quests.js'; import { TESS } from '../../data/evershore.js'; /* EVERSHORE */ import { createVillage } from './village.js'; import { createHomes } from './homes.js'; import { createOwnBoat } from './boat.js'; import { createTavernRoom } from './tavernRoom.js';
import { createWildFoes } from '../foes/foes.js'; import { createCamps } from '../camps.js'; import { halfstormGiants } from '../../boss/halfstormGiants.js'; import { createTreasures } from './treasures.js'; import { duskGate } from '../../bellwake/duskGate.js'; import { ORREN_PLACE, ORREN_WORDS } from '../../data/duskGuardian.js'; import { NEW_ORREN, ORREN_WORDS as ORREN_SAYS } from '../../data/orrenNow.js'; import { createDress } from './dress.js'; import { createCritters } from './critters.js'; import { createClaws } from '../../marks/claws.js'; import { raise } from '../lift.js'; import { bodyHere } from '../foes/bodies.js'; import { ENEMIES } from '../../data/enemies.js';   // VALELIFE
import { createMeet, quest as NELLQUEST, scene as NELLSCENE } from '../../nellCall/meet.js';          // NELLCALL
import { shadeUniforms, shadeSun } from '../bloom/shade.js';

const RAID = NEW.villageRaid ? await import('./raid/index.js') : null;          // RAID: the attack on the village (docs/NEWBELLWAKE.md "The attack"), loaded only with its switch
const HOISTERS = NEW.hoist ? await Promise.all([import('../../town/town.js'), import('./hoistTales.js'), Promise.all([import('../../data/town/halfstorm.js'), import('../../data/quests/hoist/index.js'), import('../../data/town/hoist.js'), import('../../data/land/newvale/raid.js')]).then(([a, b, c, d]) => ({ ...a, ...b, tess: c.PEOPLE.find(p => p.id === 'tess'), fromGate: d.fromGate, yaw: d.GATE_YAW }))]) : null;          // HOIST: loaded only with its switch
const PX = 11, RIM = 4, FAR_PX = 2, KEEP = 14;
const mark = (name, fn) => { const t = performance.now(), r = fn(); performance.measure('land ' + name, { start: t }); return r; };

export function createNewVale(env) {
  const { scene, player, st, banner, enemies, toast } = env, { land, H, me, regionAt } = ZONE.land, params = new URLSearchParams(location.search), [x0, z0, x1, z1] = land.bounds, clock = { value: 0 };
  sunDir.set(...land.moon).normalize(); oldSky.visible = false;
  const lift = createLift({ renderer, scene, heights: H, player, st }); me.hero = lift.hero; lift.outOfHills = true;
  const root = new THREE.Group(); root.name = 'land'; lift.addLand(root);

  // ---- the ground: every square is always there in the far picture, near ones get their own ----
  const overview = mark('overview', () => paintGround(land, x0, z0, x1 - x0, z1 - z0, FAR_PX, 0, false)), wide = new THREE.CanvasTexture(overview); wide.colorSpace = THREE.SRGBColorSpace; wide.channel = 1; wide.anisotropy = 12;
  const memo = new Map(), proud = (x, z) => { const k = Math.round(x * 2) * 4096 + Math.round(z * 2); let v = memo.get(k); if (v === undefined) { const y = H.groundAt(x, z); let s = 0, n = 0; for (const [r, w] of [[3, 1], [8, .6]]) for (let i = 0; i < 5; i++) { const a = i * 1.257 + r; s += w * Math.max(-6, Math.min(6, y - H.groundAt(x + Math.sin(a) * r, z + Math.cos(a) * r))); n += w; } memo.set(k, v = Math.max(-1, Math.min(1, s / n / 2.2))); } return v; };
  // how much of a cliff every corner is: the rise within a step around it. Soft from corner to corner, so grass and rock meet in a line and not in teeth
  const steepness = (x, z) => { const k = -1 - (Math.round(x * 2 + 2000) * 4096 + Math.round(z * 2 + 2000)); let v = memo.get(k); if (v === undefined) { let lo = 1e9, hi = -1e9; for (const r of [.7, 1.5]) for (let i = 0; i < 8; i++) { const y = H.groundAt(x + Math.sin(i * .785) * r, z + Math.cos(i * .785) * r); if (y < lo) lo = y; if (y > hi) hi = y; } memo.set(k, v = (hi - lo) / 3); } return v; };
  const skin = groundPaint(land, H, clock), farPaint = skin.paint(wide), tiles = new Map();
  for (const t of mark('shapes', () => buildLand(land, H, true))) {
    if (!t.top) continue; const P = t.top.attributes.position, F = new Float32Array(P.count * 2); let high = -99; for (let i = 0; i < P.count; i++) { F[i * 2] = proud(P.getX(i), P.getZ(i)); F[i * 2 + 1] = steepness(P.getX(i), P.getZ(i)); high = Math.max(high, P.getY(i)); } t.top.setAttribute('form', new THREE.BufferAttribute(F, 2)); { const W = new Float32Array(P.count); for (let i = 0; i < P.count; i++) W[i] = walled(P.getX(i), P.getZ(i), P.getY(i), H.rocks); t.top.setAttribute('walled', new THREE.BufferAttribute(W, 1)); }
    const top = new THREE.Mesh(t.top, farPaint); top.receiveShadow = top.castShadow = true; top.customDepthMaterial = skin.shadow; top.userData.painted = true; top.matrixAutoUpdate = false; top.name = 'nv:ground'; root.add(top); tiles.set(t.key, { ...t, top, high, near: null, asked: false, off: false }); sill(tiles.get(t.key));
  }
  // At the mouth of a cave the round hole in the hill begins a little before the floor of the cave does, and through that crack on the ground one saw the sky (his picture of the grotto, Dec 27).
  // A flat strip of the same ground lies under it. It wears whatever its square wears
  function sill(t) {
    for (const m of MOUTHS) { if (m.at[0] < t.x || m.at[0] >= t.x + TILE || m.at[1] < t.z || m.at[1] >= t.z + TILE) continue; const P = t.top.geometry.attributes.position, U = t.top.geometry.attributes.uv, line = (p, u) => { let a = 0, b = 0; for (let i = 0; i < P.count; i++) { if (p(i) < p(a)) a = i; if (p(i) > p(b)) b = i; } return v => u(a) + (v - p(a)) / (p(b) - p(a)) * (u(b) - u(a)); }, u = line(i => P.getX(i), i => U.getX(i)), v = line(i => P.getZ(i), i => U.getY(i));
      const pos = [], nor = [], uv = [], idx = [], N = 6, L = 5, wide = m.half + .9; for (let j = 0; j <= L; j++) for (let i = 0; i <= N; i++) { const s = -1.5 + 2.4 * j / L, o = (i / N * 2 - 1) * wide, x = m.at[0] + m.way[0] * s - m.way[1] * o, z = m.at[1] + m.way[1] * s + m.way[0] * o; pos.push(x, m.floor - .04, z); nor.push(0, 1, 0); uv.push(u(x), v(z)); if (i < N && j < L) { const k = j * (N + 1) + i, q = k + N + 1; idx.push(k, k + 1, q, k + 1, q + 1, q); } }
      { const [a, b, c] = idx.map(i => [pos[i * 3], pos[i * 3 + 2]]); if ((b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]) < 0) for (let i = 0; i < idx.length; i += 3) [idx[i], idx[i + 1]] = [idx[i + 1], idx[i]]; }          // seen from above
      const g = new THREE.BufferGeometry(); for (const [n, a, k] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['form', new Array(pos.length / 3 * 2).fill(0), 2], ['walled', new Array(pos.length / 3).fill(0), 1]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); g.setIndex(idx);
      const o = new THREE.Mesh(g, farPaint); Object.defineProperty(o, 'material', { get: () => t.top.material, set() {} }); o.receiveShadow = true; o.userData.painted = true; o.matrixAutoUpdate = false; o.name = 'nv:sill'; root.add(o); }
  }
  memo.clear();
  // ---- painting near squares, in a worker when the browser has one ----
  let worker = null, busy = 0;
  if (typeof Worker === 'function' && typeof OffscreenCanvas === 'function') try {
    worker = new Worker(new URL('./paintWorker.js', import.meta.url), { type: 'module' });
    worker.onerror = () => { worker = null; busy = 0; for (const t of tiles.values()) t.asked = !!t.near; };
    worker.onmessage = ({ data }) => { busy--; const t = tiles.get(data.key); if (!data.image) { console.warn('land painter:', data.error); worker = null; return; } if (t?.asked && !t.near && !t.coming) wear(t, data.image); else data.image.close(); };
  } catch { worker = null; }
  function wear(t, picture) { const map = new THREE.CanvasTexture(picture), n = TILE * PX, full = n + RIM * 2; map.colorSpace = THREE.SRGBColorSpace; map.repeat.setScalar(n / full); map.offset.setScalar(RIM / full); map.anisotropy = 12; t.coming = { map, job: null }; t.coming.job = sendPicture(map, () => { t.coming = null; t.near = skin.paint(map); t.top.material = t.near; }); }          // SPEED: in strips, js/graphics/sendSoon.js
  function strip(t) { if (t.coming) { const { map, job } = t.coming; job?.stop(); map.dispose(); map.image?.close?.(); t.coming = null; } if (t.near) { t.top.material = farPaint; t.near.map.dispose(); t.near.map.image?.close?.(); t.near.dispose(); t.near = null; } t.asked = false; }
  const gap = (t, x, z) => Math.hypot(Math.max(t.x - x, 0, x - t.x - TILE), Math.max(t.z - z, 0, z - t.z - TILE));
  let arrival = null, dock = null; const focus = () => arrival?.playing ? arrival.at : player.position;          // what is painted and planted finely: around the hero, and around the camera while the first look flies
  function stream() {
    const { x, z } = focus(); for (const t of tiles.values()) if (t.asked && gap(t, x, z) > 62) strip(t);
    for (const t of [...tiles.values()].filter(t => gap(t, x, z) < 34).sort((a, b) => gap(a, x, z) - gap(b, x, z)).slice(0, KEEP)) { if (t.asked) continue; if (worker) { if (busy > 1) break; t.asked = true; busy++; worker.postMessage({ key: t.key, x: t.x, z: t.z, size: TILE, px: PX, rim: RIM }); } else { t.asked = true; wear(t, paintGround(land, t.x, t.z, TILE, TILE, PX, RIM)); break; } }
  }
  const covered = () => { const { x, z } = player.position; for (const t of tiles.values()) if (!t.near && gap(t, x, z) < 14) return false; return true; };

  // ---- the map window gets the same painting ----
  const goalPin = () => { const g = live?.story?.quests?.goal?.(); return g ? [{ at: g.at, name: 'Your next step', icon: 'star', color: '#fff2a8' }] : []; };          // EVERSHORE
  if (env.atlas) {
    const S = ZONE.size, art = document.createElement('canvas'); art.width = art.height = 960; const g = art.getContext('2d'), k = 960 / (S * 2);
    g.beginPath(); land.coast.forEach(([x, z], i) => g[i ? 'lineTo' : 'moveTo']((x + S) * k, (z + S) * k)); g.closePath(); g.clip(); g.drawImage(overview, (x0 + S) * k, (z0 + S) * k, (x1 - x0) * k, (z1 - z0) * k); env.atlas.art = art;
    env.atlas.vale = { hint: 'The road leads up to the castle. There are other ways.', location: () => [player.position.x, player.position.z], survey: (hero, log) => land.spots.filter(s => s.map && log.seen(s.at)).map(s => ({ at: s.at, name: s.name, icon: s.map, color: '#ffda81', small: s.small })).concat(NEW.evershore ? goalPin() : []), status: () => [regionAt(player.position.x, player.position.z).name, ''], atBell: () => false };
  }

  shadeSun.value.copy(sunDir); const own = { land, H, root, scene, sunDir, clock, lift, player, wide }, parts = [mark('cliffs', () => createCliffs(own)), mark('cover', () => createCover(own)), mark('sky', () => createSky(own)), mark('water', () => createWater(own)), mark('cave', () => createCave(own)), mark('forest', () => createForest(own)), mark('beauty', () => createBeauty(own)), mark('dress', () => createDress(own)), createCritters(own), mark('buildings', () => createBuildings(own)), createVillage({ ...own, homes: NEW.villageHomes }), ...(NEW.villageHomes ? [createHomes(own)] : []), ...(NEW.playerBoat ? [createOwnBoat(own)] : []), ...(NEW.tavernRoom ? [createTavernRoom(own)] : [])]; const gloom = mark('gloom', () => createGloom({ ...own, land, air: parts.find(p => p.air).air })); parts.push(gloom);
  // SPEED: what a hill hides isn't drawn. A few pieces per picture, looked at from above and from both sides (js/land/behind.js)
  const pieces = [...tiles.values()].map(t => ({ o: t.top, x: t.x + TILE / 2, z: t.z + TILE / 2, r: 32, top: t.high + .8, off: false })), hidden = behindHill(H); let turn = 0;
  let more = 0; const learn = () => { more = 1; for (const p of parts) for (const o of p.big?.() || []) { const s = o.boundingSphere || o.geometry.boundingSphere || (o.geometry.computeBoundingSphere(), o.geometry.boundingSphere), c = s.center; o.updateMatrix(); const v = o.isInstancedMesh ? c : c.clone().applyMatrix4(o.matrix), r = s.radius * (o.isInstancedMesh ? 1 : o.scale.x); let top = c.y + r; if (o.geometry.boundingBox || !o.isInstancedMesh) { o.geometry.computeBoundingBox(); if (!o.isInstancedMesh) top = o.geometry.boundingBox.max.y * o.scale.y + o.position.y; } pieces.push({ o, x: v.x, z: v.z, r: Math.min(r, 42), top: top + .5, off: false, own: true }); } };          // walls, rocks and pools of flowers know for themselves when they are near: they only hear that a hill hides them (userData.behind)
  function hide(cam) {
    if (!more && !live.waiting()) learn();
    const ex = cam.position.x, ey = cam.position.y + lift.base, ez = cam.position.z; turn = (turn + 1) % 8;
    for (let i = turn; i < pieces.length; i += 8) { const q = pieces[i], dx = q.x - ex, dz = q.z - ez, L = Math.hypot(dx, dz) || 1, sx = -dz / L * q.r, sz = dx / L * q.r; q.off = L - q.r > 45 && hidden(ex, ey, ez, q.x, q.top, q.z, q.r) && hidden(ex, ey, ez, q.x + sx, q.top, q.z + sz, q.r) && hidden(ex, ey, ez, q.x - sx, q.top, q.z - sz, q.r); if (q.own) q.o.userData.behind = q.off; else q.o.visible = !q.off; }
  }

  const INSIDE = { cave: { name: 'The cave' }, grotto: { name: 'The grotto' }, hollow: { name: 'Behind the waterfall' } }, BEACH = land.regions.at(-1), near = createNear({ land, H, lift });
  const views = createViews({ player, st, enemies, scene, land: { ...land, overlooks: [] }, lift, toast }), kept = { p: new THREE.Vector3(), q: new THREE.Quaternion() }, petals = parts.find(p => p.petals)?.petals; arrival = createArrival({ land, env, views, params, root, strike: () => gloom.strike(), hold: () => dock?.holds() });          // the first look over the land
  // VALELIFE: who lives here (js/data/land/newvale/camps.js), the bosses, the chests
  const LIFE = NEW.valeLife, none = { live: [], update() {}, clear() {}, pace: () => 1, waiting: () => false, warm: () => [], plain: () => [], ready: () => true }, foes = LIFE ? createWildFoes(env, { land: 'newBellwake', water: () => null }) : none, camps = LIFE ? createCamps(env, { ...land, camps: land.camps.filter(c => c.foes.every(f => ENEMIES[f])), hasBody: bodyHere }, H, regionAt, foes.ready) : { update() {}, reset() {} };
  const claws = LIFE ? createClaws({ G: env.game.G, scene, camera: env.camera, player, enemies, raise }) : null;
  const giants = LIFE && !params.has('nogiants') ? halfstormGiants(env, H) : null; if (giants) parts.push({ waiting: () => giants.waiting(), warm: () => giants.warm() }); if (LIFE) parts.push(createTreasures({ env, H, lift, giants }));
  if (NEW.chestShow) { let show = null; import('../../looks/chestShow.js').then(m => { show = globalThis.tfChests = m.createChestShow({ root, H, player, sfx: env.sfx }); }); parts.push({ waiting: () => !show, update: dt => show?.update(dt), *things() { if (show) yield* show.things(); } }); }          // NEWCHESTS, the test
  // Orren in front of the castle gate: his scenes and his fight are the game's own (js/game/bossScene.js). He only ever wakes if you want it
  const duskState = {}, orrenTold = new Set(), dusk = LIFE && NEW.duskGuardian && env.bossScene?.guard ? duskGate(env, duskState, { bare: true }) : null; if (dusk) parts.push({ *things() { const s = dusk.stand; if (s) yield { x: ORREN_PLACE.spot[0], z: ORREN_PLACE.spot[1], up: 3, far: 4.1, first: true, text: NEW_ORREN && dusk.beaten ? ORREN_SAYS.again.text : ORREN_WORDS.wake.text, run: () => dusk.rouse() }; }, reset: () => dusk.reset() });
  const raid = RAID && LIFE ? RAID.createRaid({ env, H, root, scene, foes, views, air: parts.find(p => p.air).air, sea: parts.find(p => p.sea)?.sea, params }) : null; if (raid) parts.push(raid);
  if (LIFE) parts.push({ waiting: () => foes.waiting(), warm: () => foes.warm(), plain: () => foes.plain() });
  // HOIST: the few people out here who belong to the village, and what the land shows of their stories (js/town/, js/data/town/halfstorm.js)
  const [folk, tales, told] = HOISTERS || []; const own2 = folk ? tales.createHoistTales({ root, H, toast, sfx: env.sfx }) : null, clockHere = { hour: 11, day: 1, held: true, night: () => false, hold() {}, skip() {} }, nell = NEW.nellCall && NEW.soulBoard && folk ? env.game.G.nellMeet = createMeet({ land, H, root, env }) : null /* NELLCALL */, town = folk ? folk.createTown({ env, land, H, lift, clock: clockHere, data: { ...neighbors(told.OUTPOST, told.tess, told.fromGate(...TESS.at), told.yaw), ...(nell ? { guests: [nell.person], bigTalk: [NELLSCENE.id], bigCast: { nell: 1 } } : {}) }, quests: { QUESTS: [...outside(told.QUESTS), ...(nell ? [NELLQUEST] : [])], SCENES: [...scenes(told.SCENES), ...(nell ? [NELLSCENE] : [])] }, tools: own2, ...(nell ? { guests: new Map([['nell', nell.guest]]) } : {}) }) : null; if (nell) parts.push(nell.part); if (town) parts.push(town.part); if (raid && own2) for (const e of own2.exits) { e.when = () => raid.phase === 'done'; e.at = raid.door; raid.elsewhere = () => !!town?.bodies?.get('tess')?.root.visible; }          // RAID: one gets in when the street has come down, at the door on its far end
  if (createDock) parts.push(dock = createDock({ env, land, H, lift, root, soil: own.wide, views, arrival: () => arrival }));          // DAYTHREE: who brought him here
  const stand = NEW.evershore ? createStand({ env, land, H, lift, spots: { village: () => raid?.phase === 'done' || env.hero()?.halfstorm?.raid ? raid.step : null }, calm: () => !arrival.playing && (!raid || raid.phase === 'idle' || raid.phase === 'done') }) : null; if (stand && raid) land.spots.push({ id: 'street', at: raid.step, look: raid.stepLook });          // out of the village he looks down the street, at the beach
  if (stand) parts.push({ update: stand.update }, keepDoor({ env, H, root }), gateStar({ scene, player, lift, hero: env.hero, quiet: () => !!town?.story?.talking || !!raid && raid.phase !== 'done' }));          // EVERSHORE: where a saved hero stands, and the door on top of the cliff
  var live; let last = frameTime.now, region = null, soon = 0; const review = params.has('play') && [...land.spots, { id: 'shelfRoad', at: [99, 13] }, { id: 'chests', at: [30, 184.5] }/* only for test links: not in land.spots, or trees would keep away from it */].find(s => s.id === params.get('spot'));
  live = {
    dusk, struck: () => dusk?.struck() || [], cast(slot) { dusk?.cast(slot); }, land, H, lift, root, near, views, parts, foes, camps, giants, covered, bridges: [], people: [], looks: [giants?.looks || 0, dusk ? ['arenaTint', 'vesperShards'] : 0] /* SPEED: what the bosses and Orren's scenes bring up */, look: views.look, act: id => parts.some(p => p.act?.(id)), clickAt: (p, e) => !!dusk?.clickAt(e) || !!town?.clickAt(p, e), town, story: town?.story, pace: () => foes.pace(), fall: () => raid?.fall() || false, raid, hands: () => false,
    update(dt) {
      const eyes = focus(); for (const p of parts) p.update?.(dt, clock.value, eyes); arrival.update(dt, clock.value, player.position); if (!arrival.playing) { camps.update(dt); foes.update(dt); giants?.update(dt); if (dusk) { duskState.reading = null; dusk.update(clock.value, dt, false); const line = NEW_ORREN && duskState.reading?.[1]; if (line && !orrenTold.has(line) && (line === ORREN_SAYS.asleep || line === ORREN_SAYS.sleeps)) { orrenTold.add(line); toast(line); env.game.G.toastT = 5; } }          /* the new Orren's two lines while he sleeps: once each, when you come up to him */ claws?.update(dt, st.lvl); }
      const { x, z } = player.position, r = lift.hero.under && H.groundAt(x, z) > lift.heroY + 2 ? INSIDE[H.tunnels.at(x, z)?.cave?.id] || INSIDE.cave : lift.heroY < 6 && regionAt(x, z).id !== 'keep' ? BEACH : regionAt(x, z); if (!region) region = r; /* no words over the first look at the castle */ else if (r !== region) { soon += dt; if (soon > .6) { region = r; soon = 0; if (!document.body.classList.contains('led')) banner(r.name); } } else soon = 0; env.hud(region?.name || land.name);
    },
    vista(cam) {                                         // every drawn frame, running or paused
      const now = frameTime.now, dt = Math.min(.1, (now - last) / 1000); last = now; clock.value += dt; lift.update(dt); views.update(dt); shadeUniforms.shY.value = lift.heroY; stream(); env.game.G.open?.settle(cam); kept.p.copy(cam.position); kept.q.copy(cam.quaternion); if (town && !arrival.playing) town.lens(cam); views.frame(cam); gloom.film = arrival.playing; const under = lift.hero.under && H.groundAt(player.position.x, player.position.z) > lift.heroY + 2; if (petals) petals.value += ((under ? 0 : player.position.x > 124 && lift.heroY < 58 ? .35 : 1) - petals.value) * Math.min(1, dt * 2); hide(cam); for (const p of parts) p.frame?.(cam, dt, clock.value); if (town && !arrival.playing) town.frame(cam, dt);
    },
    restore(cam) { views.restore(cam); cam.position.copy(kept.p); cam.quaternion.copy(kept.q); cam.updateMatrixWorld(); }, cull() {}, pollDoors() {}, stream() {}, plain: () => parts.flatMap(p => p.plain?.() || []), waiting: () => parts.some(p => p.ready && !p.ready() || p.waiting?.()), warm: () => parts.flatMap(p => p.warm?.() || []), frameScale: () => 1, lookout: () => 0, sway() {},
    reset() { giants?.reset(); foes.clear(); camps.reset(); arrival.reset(); views.reset(); region = null; for (const p of parts) p.reset?.(); if (review) { lift.under = !!review.under; env.travelTo(...review.at); } else stand?.put(); if (stand && env.hero() && !env.game.G.quickHero) goAshore(env.hero()); },
  };
  globalThis.tfLand = { ...live, arrival, tiles, player, st, renderer, scene, go: (x, z, under = false) => { lift.under = under; env.travelTo(x, z); }, painted: () => [...tiles.values()].filter(t => t.near).length };
  return live;
}
