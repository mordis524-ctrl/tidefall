// THE HOME ISLAND, as the game loop sees it (G.vale). Switch `homeIsland`, off. Notes: docs/NORTHLAND.md. Data: js/data/land/northland/.
// Built like Halfstorm (js/land/newvale/index.js) with its sky, sea, rock paint and trees, only for the camera behind the hero.
//   ground.js  the painted ground     pieces.js  the lighthouse and everything ChatGPT sculpted for it
import { frameTime } from '../../graphics/frameTime.js';          // SPEED
import * as THREE from 'three';
import { renderer, sunDir, sky as oldSky } from '../../core.js';
import { ZONE } from '../../world.js';
import { NEW } from '../../data/newLooks.js'; import { createRoofs } from '../roofs.js'; import { createLift } from '../lift.js'; import { createViews } from '../views.js';
import { createSky } from '../newvale/sky.js'; import { createWater } from '../newvale/water.js'; import { createForest } from '../newvale/forest.js'; import { createNear } from '../newvale/solid.js'; import { createCliffs } from '../newvale/cliffs.js'; import { rockColors } from '../newvale/rock.js'; import { walledBy } from '../newvale/walled.js';
import { shadeUniforms, shadeSun } from '../bloom/shade.js';
import { CLIFFS, SCREE } from '../../data/land/northland/rocks.js'; import { ROCK } from '../../data/land/northland/colors.js';
import { createNolansRoom } from './room.js';          // LIGHTROOM
import { createCover } from '../newvale/cover.js'; import { createDress } from '../newvale/dress.js'; import { createCritters } from '../newvale/critters.js'; import { createBeauty } from '../newvale/beauty.js'; import { createCamp } from './camp.js'; import { GROWS, HANGS } from '../../data/land/northland/flora.js'; import { LIES, GULLS } from '../../data/land/northland/camp.js';          // ISLANDBEAUTY
const { createHome } = NEW.homeStart ? await import('../../evershore/home.js') : {};          // HOMESTART
const [{ createDayOne } = {}, { createWildFoes } = {}] = NEW.threeDays ? await Promise.all([import('../../evershore/dayOne/index.js'), import('../foes/foes.js')]) : [];          // THREEDAYS
const { createCrabFight } = NEW.rockCrab ? await import('../../evershore/crabFight/index.js') : {}, { createWildFoes: wildForCrabs } = NEW.rockCrab ? await import('../foes/foes.js') : {};          // ROCKCRAB
const { createDayThree } = NEW.dayThree ? await import('../../evershore/dayThree/index.js') : {};          // DAYTHREE
const { createDayTwo } = NEW.dayTwo ? await import('../../evershore/dayTwo/index.js') : {}, { joinDayThree } = NEW.dayTwo && NEW.dayThree ? await import('../../evershore/dayTwo/join.js') : {};          // DAYTWO: the three days, one after the other
import { createGround } from './ground.js'; import { createPieces } from './pieces.js';

const mark = (name, fn) => { const t = performance.now(), r = fn(); performance.measure('land ' + name, { start: t }); return r; };
export function createHomeIsland(env) {
  const { scene, player, st, enemies, toast, banner } = env, { land, H, me, regionAt } = ZONE.land, params = new URLSearchParams(location.search), clock = { value: 0 }, G = env.game.G, [x0, z0, x1, z1] = land.bounds;
  sunDir.set(...land.moon).normalize(); oldSky.visible = false; rockColors(ROCK);
  const lift = createLift({ renderer, scene, heights: H, player, st }); me.hero = lift.hero; const root = new THREE.Group(); root.name = 'land'; lift.addLand(root); shadeSun.value.copy(sunDir);
  const rock = { cliffs: CLIFFS, scree: SCREE, boulders: [], walled: walledBy(CLIFFS) }, own = { land, H, root, scene, sunDir, clock, lift, player, rock, noBushes: true }, house = NEW.lightRoom ? createNolansRoom(own) : null, ground = mark('ground', () => createGround(own)); own.wide = ground.wide;
  const sky = mark('sky', () => createSky({ ...own, giant: null })), sea = mark('water', () => createWater(own)), parts = [sky, sea, mark('cliffs', () => createCliffs(own)), mark('forest', () => createForest(own)), createPieces({ ...own, house }), ...(house ? [house] : [])];
  if (NEW.islandBeauty) parts.push(mark('cover', () => createCover({ ...own, grows: { ...GROWS, CLIFFS, walled: rock.walled } })), mark('beauty', () => createBeauty({ ...own, hangs: { CLIFFS, look: HANGS } })), mark('dress', () => createDress({ ...own, lies: LIES })), createCritters({ ...own, grows: GROWS, gullsAt: GULLS }), own.camp = createCamp(own));          // ISLANDBEAUTY: grass, flowers, blossoms on the cliffs, the camp, shells, gulls
  const views = createViews({ player, st, enemies, scene, land: { ...land, overlooks: [] }, lift, toast }), foes = createDayOne ? createWildFoes(env, { land: 'homeIsland' }) : createCrabFight ? wildForCrabs(env, { land: 'homeIsland' }) : null, day = createDayOne?.({ env, land, H, lift, root, views, air: sky.air, sea: sea.sea, foes, camp: own.camp }) || null; if (day) parts.push({ update: () => day2?.before() /* DAYTWO */ }, day, { waiting: () => foes.waiting(), warm: () => foes.warm(), plain: () => foes.plain() });          // THREEDAYS
  const crabs = createCrabFight?.({ env, land, H, lift, root, views, air: sky.air, sea: sea.sea, foes, camp: own.camp }) || null; if (crabs && !createDayTwo) parts.push(crabs, { waiting: () => foes.waiting(), warm: () => foes.warm(), plain: () => foes.plain() });          // ROCKCRAB: no boat and no quests beside it
  const day3 = createDayThree?.({ env, land, H, lift, root, views, air: sky.air, sea: sea.sea, camp: own.camp }) || null; if (day3 && !createDayTwo) parts.push(day3);          // DAYTHREE: no boat and no quests beside it
  const day2 = createDayTwo?.({ env, land, H, lift, root, views, air: sky.air, sea: sea.sea, foes, camp: own.camp, day, crabs }) || null, third = day2 && day3 ? joinDayThree({ env, root, day, day2, day3 }) : null; if (day2) parts.push(day2); if (third) parts.push(third);          // DAYTWO: it holds the crab fight, and day three waits for its end
  const home = !day2 && (crabs || day3) ? null : createHome?.({ env, land, H, lift, root, day, day2, day3: third }) || null, town = home?.town; if (home) parts.push(...home.parts);          // HOMESTART: the demo begins here, with the boat to Halfstorm
  if (NEW.cleanFalls) { const tops = createRoofs(H, land, { low: .3 }); let known = false; parts.push({ ready: () => known || !parts[4].ready() ? known : (root.traverse(o => { if (/^nl:(oldWall|fallen|arch|things)/.test(o.name)) tops.learn(root, o); }), tops.close(), H.roofs = tops, known = true) }); }          // CLEANFALLS: one can stand on the old walls as they are drawn
  const near = createNear({ land, H, lift }), kept = { p: new THREE.Vector3(), q: new THREE.Quaternion() };
  near.look = P => { if (crabs && !day2) return crabs.looks();          /* ROCKCRAB */ const s = land.spots.find(s => s.look !== undefined && Math.hypot(P.x - s.at[0], P.z - s.at[1]) < 3); return s ? s.look : Math.atan2(-P.x, P.z + 10) * 180 / Math.PI; };
  if (env.atlas) {
    const S = ZONE.size, art = document.createElement('canvas'); art.width = art.height = 960; const g = art.getContext('2d'), k = 960 / (S * 2);
    g.beginPath(); land.coast.forEach(([x, z], i) => g[i ? 'lineTo' : 'moveTo']((x + S) * k, (z + S) * k)); g.closePath(); g.clip(); g.drawImage(own.wide.image, (x0 + S) * k, (z0 + S) * k, (x1 - x0) * k, (z1 - z0) * k); env.atlas.art = art;
    env.atlas.vale = { hint: 'The stairs around the lighthouse go all the way up.', location: () => [player.position.x, player.position.z], survey: (hero, log) => land.spots.filter(s => s.map && log.seen(s.at)).map(s => ({ at: s.at, name: s.name, icon: s.map, color: '#ffda81' })), status: () => [regionAt(player.position.x, player.position.z).name, ''], atBell: () => false };
  }
  // what belongs to other islands isn't seen from here: the flower land and the whale come much later
  const away = () => root.traverse(o => { if (/^nv:(orison|flowerland)$/.test(o.name) || o.name === 'nv:isle' && o.geometry.boundingSphere.center.y > 60) o.visible = false;
    else if (o.name === 'nv:isle') { const P = o.geometry.attributes.position; for (let i = 0; i < P.count; i++) if (P.getY(i) < land.water - .4) P.setY(i, land.water - .4); P.needsUpdate = true; } });          /* their feet under the sea showed through the shallow water at the beach, as dark squares */ let hid = false, last = frameTime.now, region = null, soon = 0; const review = params.has('play') && land.spots.find(s => s.id === params.get('spot'));
  const live = {
    land, H, lift, root, near, views, parts, bridges: [], people: [], foes: foes || { live: [], update() {}, clear() {} }, look: views.look, struck: () => [], cast() {}, act: () => false, clickAt: (p, e) => !!town?.clickAt(p, e), town, story: town?.story, pace: () => foes ? foes.pace() : 1, fall: () => !!day?.fall() || !!day2?.fall() || !day2 && !!crabs?.fall(), hands: () => false, covered: () => !parts.some(p => p.ready && !p.ready()),
    update(dt) { for (const p of parts) p.update?.(dt, clock.value, player.position); foes?.update(dt); const r = regionAt(player.position.x, player.position.z); if (!region) region = r; else if (r !== region) { soon += dt; if (soon > .6) { region = r; soon = 0; banner(r.name); } } else soon = 0; env.hud(region.name); },
    vista(cam) {
      const now = frameTime.now, dt = Math.min(.1, (now - last) / 1000); last = now; clock.value += dt; lift.update(dt); views.update(dt); shadeUniforms.shY.value = lift.heroY; if (!hid && !live.waiting()) { hid = true; away(); }
      G.open?.settle(cam); kept.p.copy(cam.position); kept.q.copy(cam.quaternion); town?.lens(cam); views.frame(cam); if (sky.petals) sky.petals.value = .25; for (const p of parts) p.frame?.(cam, dt, clock.value); town?.frame(cam, dt); if (hid) sky.whale.visible = false;
    },
    restore(cam) { views.restore(cam); cam.position.copy(kept.p); cam.quaternion.copy(kept.q); cam.updateMatrixWorld(); }, cull() {}, pollDoors() {}, stream() {}, plain: () => parts.flatMap(p => p.plain?.() || []), waiting: () => parts.some(p => p.ready && !p.ready() || p.waiting?.()), warm: () => parts.flatMap(p => p.warm?.() || []), frameScale: () => 1, lookout: () => 0, sway() {},
    reset() { views.reset(); foes?.clear(); region = null; for (const p of parts) p.reset?.(); if (review) { lift.under = !!review.under; env.travelTo(...review.at); } else day2 ? third?.put() || home?.put() : crabs ? crabs.put() : day3 ? day3.put() : home?.put(); town?.arrive(); },
  };
  globalThis.tfLand = { ...live, player, st, renderer, scene, go: (x, z) => env.travelTo(x, z) };
  return live;
}
