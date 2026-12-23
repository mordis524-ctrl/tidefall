// SPEED: under the loading screen, builds this zone's enemies and draws one of everything a fight needs (see
// js/enemyPool.js and js/graphics/warmUp.js), so nothing has to be built while you fight. Switch off with ?nowarm to compare.
import { glowTex, renderer, scene, toonOf } from '../core.js';
import * as THREE from 'three';
import { ZONE } from '../world.js';
import { ENEMIES } from '../data/enemies.js';
import { NEW, allFor } from '../data/newLooks.js';
import { NAMED_MODELS } from '../preloadFoes.js';
import { MODELS, needModel, spawnModel } from '../models.js';
import { bodyReady, buildBody, eachWaiting, store } from '../enemyPool.js';
import { SHOTS, makeShot } from '../fx/enemyShots.js';
import { keepPrograms, paintSamples, solidSamples, stage } from '../graphics/warmUp.js';
import { G, IS_TOWN, PARAMS, EDITING, bossType, bowM, dungeon, elites, fireFx, flashBody, fx, visuals } from './index.js';

// enemy type -> how many bodies to have ready: the most one wave can be expected to bring, plus one
function wanted() {
  const n = {}, more = (type, k) => { for (const t of allFor(type, ZONE.id)) if (ENEMIES[t]) n[t] = Math.max(n[t] || 0, k); };
  if (dungeon) for (const room of dungeon.rooms) for (const w of room.def?.waves || []) {
    const sum = Object.values(w.mix).reduce((a, b) => a + b, 0);
    for (const t in w.mix) more(t, Math.min(8, Math.ceil(w.count * w.mix[t] / sum) + 1));
    if (w.elites) for (const t in w.eliteMix || {}) more(t, 2);
  } else if (ZONE.openVale) Object.assign(n, NEW.livingCamps ? { sailor: 8, archer: 6, skeleton: 5, crab: 5, frostTitan: 2 } : { sailor: 5, archer: 4, skeleton: 3, crab: 3, frostTitan: 1 });   // its biggest camps (js/zones/bellwake.js)
  else for (const t of ZONE.id === 'emberDepths' ? ['lavaBeetle', 'flameSkull', 'salamander', 'basaltBrute'] : ['sailor', 'archer', 'skeleton', ...(ZONE.id === 'iceCaverns' ? ['frostTitan', 'frostColossus'] : ['crab'])]) more(t, 3);
  if (PARAMS.get('enemy')) more(PARAMS.get('enemy'), 3);
  if (!ZONE.openVale) { for (const t of ENEMIES[bossType()]?.crew || []) more(t, 3); more(bossType(), 1); }
  return n;
}

// NEW LOOKS: named foes of the open world wear models of their own: drawn once like the rest, then let go
const NAMED = ZONE.openVale ? NAMED_MODELS : [];
let state = IS_TOWN || EDITING || PARAMS.has('nowarm') ? 'done' : 'wait', clear = null, list = null, warmed = null;
const t0 = performance.now();
export const WAIT = 25000;   // give a slow connection this long to bring the models (ms); after that a missing one shows as a simple shape
// Call once per frame, before drawing. True once everything has been drawn (or there is nothing to do).
export function warmFight() {
  if (state === 'done') return true;
  if (state === 'wait') {
    // start the downloads right away, also while a hero is still being picked
    if (!list) { list = wanted(); for (const t in list) bodyReady(t, ENEMIES[t]); for (const k of NAMED) needModel(k); }
    if (!G.hero) return false;
    if ((Object.keys(list).filter(t => !bodyReady(t, ENEMIES[t])).length || NAMED.some(k => !MODELS[k].ready && !MODELS[k].failed)) && performance.now() - t0 < WAIT) return false;
    for (const t in list) for (let i = 0; i < list[t]; i++) {
      const mdl = buildBody(t, ENEMIES[t], bowM); if (!mdl) break;
      fireFx.attach({ def: ENEMIES[t], mdl, g: new THREE.Group() });   // FIRE: the lava glow picture is made here, not at the first spawn
      store(t, mdl);
    }
    const all = NAMED.map(k => spawnModel(k)?.body).filter(Boolean); let one = null; eachWaiting(m => { all.push(m.body); one ??= m.body; });
    // far under the floor: drawn, never seen
    clear = stage(scene, new THREE.Vector3(0, -60, 0), [...all, ...elites.warm(one), ...Object.keys(SHOTS).map(makeShot), ...paintSamples(glowTex), ...solidSamples(toonOf, glowTex)]);
    // the abilities and boss moves themselves, taken out again before they can play on
    const at = new THREE.Vector3(0, -60, 0), n = fx.length;
    for (const id of visuals.samples()) visuals.play(id, { origin: at });
    const looks = fx.splice(n);
    for (const f of looks) f.mesh.traverse(o => { o.visible = true; o.frustumCulled = false; });
    const tidy = clear; clear = () => { tidy(); for (const f of looks) { scene.remove(f.mesh); f.mesh.traverse(o => { o.geometry?.isBufferGeometry && !o.isSprite && !o.userData.shared && o.geometry.dispose(); if (!o.material?.isShaderMaterial) o.material?.dispose?.(); /* see keepPrograms */ if (o.isInstancedMesh) o.dispose(); }); } };
    state = 'shown'; warmed = all; return false;
  }
  // HITFEEL: one more frame with every body in its bright copy (js/game/hitReact.js puts them back by itself)
  if (warmed) { for (const b of warmed) flashBody(b, .8, .001); warmed = null; return false; }
  clear(); clear = null; state = 'done'; return true;
}
// Programs three.js would throw away with a finished effect are kept for next time.
export const keepShaders = () => keepPrograms(renderer);
