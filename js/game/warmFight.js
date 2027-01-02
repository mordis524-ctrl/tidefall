// SPEED: under the loading screen, builds this zone's enemies and draws one of everything a fight needs (see
// js/enemyPool.js and js/graphics/warmUp.js), so nothing has to be built while you fight. Switch off with ?nowarm to compare.
import { camera, glowTex, renderer, scene, toonOf } from '../core.js';
import * as THREE from 'three';
import { ZONE } from '../world.js';
import { ENEMIES } from '../data/enemies.js';
import { NEW, allFor } from '../data/newLooks.js';
import { NAMED_MODELS } from '../preloadFoes.js';
import { MODELS, needModel, spawnModel } from '../models.js';
import { modelOf, bodyReady, buildBody, eachWaiting, store } from '../enemyPool.js';
import { SHOTS, makeShot } from '../fx/enemyShots.js';
import { warmUltimates } from '../fx/ultimates.js';
import { createWeaponLook } from '../fx/weaponFx.js';
import { WAR_GLOW } from '../data/ultimates.js';
import { keepPrograms, paintSamples, shadowSamples, solidSamples, stage } from '../graphics/warmUp.js';
import { createWarmArms } from '../graphics/warmArms.js';
import { petSample } from '../pets/meshyPets.js';
import { dragSample } from '../looks/drag.js';
import { modelFor } from '../data/gear.js';
import { stillLoading, wholeZone } from '../graphics/warmZone.js';
import { up as coverUp } from '../ui/loading.js';
import { BRAINS, bag, composer, bossScene, G, IS_TOWN, PARAMS, EDITING, st, bossType, bowM, dungeon, horde, elites, fireFx, flashBody, fx, heroModel, lens, statusSamples, tryOn, warmHeroMark, markLooks, marks, minions, rares, souls, stage as heroStage, visuals, warmSplash } from './index.js';

// enemy type -> how many bodies to have ready: the most one wave can be expected to bring, plus one
function wanted() {
  if (IS_TOWN) return {};   // nobody fights here
  const n = {}, more = (type, k) => { for (const t of allFor(type, ZONE.id)) if (ENEMIES[t] && !ENEMIES[t].puppet /* KEEPCREW: their bodies come from js/land/foes/ */) n[t] = Math.max(n[t] || 0, k); };
  if (ZONE.visitors) for (const t of ZONE.visitors) more(t, 4);   // SPEED: a land with creatures of its own (js/zones/bloomland.js)
  else if (dungeon) for (const room of dungeon.rooms) for (const w of room.def?.waves || []) {
    const sum = Object.values(w.mix).reduce((a, b) => a + b, 0);
    for (const t in w.mix) more(t, Math.min(8, Math.ceil(w.count * w.mix[t] / sum) + 1));
    if (w.elites) for (const t in w.eliteMix || {}) more(t, 2);
  } else if (ZONE.openVale) Object.assign(n, NEW.livingCamps ? { sailor: 8, archer: 6, skeleton: 5, crab: 5, frostTitan: 2 } : { sailor: 5, archer: 4, skeleton: 3, crab: 3, frostTitan: 1 });   // its biggest camps (js/zones/bellwake.js)
  else for (const t of ZONE.id === 'emberDepths' ? ['lavaBeetle', 'flameSkull', 'salamander', 'basaltBrute'] : ['sailor', 'archer', 'skeleton', ...(ZONE.id === 'iceCaverns' ? ['frostTitan', 'frostColossus'] : ['crab'])]) more(t, 3);
  if (bossScene.his) more('vesperlock', 1);   // VESPERLOCK
  if (bossScene.guard) more('orren', 1);   // THE GUARDIAN
  if (horde) { const c = horde.counts(); for (const t in c) more(t, Math.min(12, c[t] + 2)); }   // HORDES
  if (PARAMS.get('enemy')) more(PARAMS.get('enemy'), 3);
  if (!ZONE.openVale) { for (const t of ENEMIES[bossType()]?.crew || []) more(t, 3); more(bossType(), 1); if (ZONE.lastBoss) more(ZONE.lastBoss, 1); }
  return n;
}

// Looks that can turn up in any land, whoever plays: stones, marks, combos, souls, rares. In a land with creatures of its own (`visitors`) only these and the hero's
// abilities are drawn under the loading screen: the other 100 belong to bosses and classes who are not there, and every one of them took its time
const ANYWHERE = ['impact', 'bolt', 'fire', 'ice', 'smoke', 'heal', 'wave', 'tideWave', 'potion', 'dodge', 'comboGlint', 'comboFinisher', 'riseWave', 'flyCrescent', 'boneCage', 'boneBurst'];
// NEW LOOKS: named foes of the open world wear models of their own: drawn once like the rest, then let go
const NAMED = ZONE.visitors ? [] : ZONE.openVale ? NAMED_MODELS : ZONE.boss === 'hush' ? ['bossTroll'] /* THE HUSH: the Ice Giant falls in her entrance */ : [];
let acts = null, room = null, left = null, state = EDITING || PARAMS.has('nowarm') ? 'done' : 'wait', clear = null, list = null, warmed = null, tried = null;
const t0 = performance.now(); let calm = 0, both = null, zone = null, dressed = null;
export const WAIT = 25000;   // give a slow connection this long to bring the models (ms); after that a missing one shows as a simple shape
// The glow of a weapon (rarity, stoneword, War Cry), drawn once on a small stand-in far under the floor. Its paints stay alive,
// so the browser keeps the programs for the real one.
let blade = null;
// SPEED: the weapons in his Bag and in his hands (js/graphics/warmArms.js)
const arms = createWarmArms(), armsOf = () => [st.eq?.weapon, st.eq?.left, ...(st.inv || [])].filter(i => i?.slot === 'weapon').map(i => modelFor(i.name, i.shape)).filter(Boolean);
function warmWeapon() {
  const pivot = new THREE.Group(); pivot.position.set(0, -60, 0); pivot.scale.setScalar(.05); pivot.add(new THREE.Mesh(new THREE.BoxGeometry(.1, 1, .1).translate(0, .5, 0), toonOf(new THREE.MeshStandardMaterial()))); scene.add(pivot);
  const fx = createWeaponLook({ pivot, look: WAR_GLOW.weapon, scene }); for (let i = 0; i < 3; i++) { pivot.rotation.z = i; fx.update(.033, {}); } fx.flash(); fx.update(.033, {});
  const drag = dragSample(); drag.mesh.position.set(0, -60, 0); const pet = petSample(glowTex); pet.position.set(0, -60, 0); scene.add(drag.mesh, pet);          // the dust of a sword that drags, and a pet out of an egg
  for (const root of [pivot, fx.world, drag.mesh, pet]) root.traverse(o => { o.visible = true; o.frustumCulled = false; });
  pivot.userData.stageKeep = pet.userData.stageKeep = true;          // also in the light of the Bag's stage: a weapon he found built three effects when he put it on there
  blade = () => { pivot.visible = fx.world.visible = false; drag.done(); pet.removeFromParent(); };
  blade.anew = () => { for (const root of [pivot, fx.world, drag.mesh, pet]) root.traverse(o => { if (o.material) o.material.needsUpdate = true; }); };          // a hand-written paint only asks for its program again when it is told to
}
// How far it is (0 to 1), for the bar of the loading screen (js/ui/loading.js)
export const warmShare = () => state === 'done' ? 1 : state === 'wait' ? 0 : !tried ? .45 : tried.length ? .7 : .9;
// one waiting body per model: all of them wear the same paints. No bosses: they are never elite or rare
const oneOfEach = () => { const by = new Map(); eachWaiting((m, type) => { if (ENEMIES[type]?.boss) return; const k = m.body.userData.modelKey || m.body.uuid; if (!by.has(k)) by.set(k, m.body); }); return [...by.values()]; };
// The last pictures behind the loading screen: things that wear other paints only in one special moment, and used to be built in that moment.
//   every kind of shadow (shadowSamples)
//   the hero in the middle of a pile (his paints count as see-through then, js/fx/heroMark.js), in his own colors: with a status on he was drawn above
//   the Bag: its pond and the hero in the light of that stage. The first look into the Bag built 11 programs in every land (close to a second on the owner's PC, Dec 25)
let bagSince = 0, step = 0, kept = null, shades = null; const again = () => heroModel.body?.traverse(o => { if (o.isMesh && o.material && !Array.isArray(o.material) && !o.material.isShaderMaterial) o.material.needsUpdate = true; });
// what he wears and holds is drawn in these pictures wherever the camera looks: a weapon just outside the picture used to be built in his first fight with a status on
const whole = () => { heroModel.body?.traverse(o => { if (o.isMesh && o.frustumCulled) { o.frustumCulled = false; (kept ||= { far: [] }).far.push(o); } }); };
const after = () => { for (const o of kept?.far || []) o.frustumCulled = true; if (kept) kept.far = []; blade?.(); blade = null; arms.done(); };
function last(may) {
  if (step === 0) { step = may() ? 1 : 9; if (step === 9) after(); if (step === 1) { warmHeroMark(true); composer.warm?.(true); return false; } }
  if (step === 1) { again(); shades = shadowSamples(scene, camera, glowTex); step = 2; return false; }                      // dressed for the pile, every paint asked for anew
  if (step === 2) { shades(); tryOn([heroModel.body], true); again(); composer.warm?.(false); step = 2.4; return false; }                                       // in the pile with a status on
  if (step === 2.4) { warmHeroMark('spin'); step = 2.5; return false; }          // and in the pile while he spins (js/fx/heroMark.js, `late`)
  if (step === 2.5) { again(); tryOn([heroModel.body], false); warmHeroMark(false); step = 3; return false; }
  if (step === 3) { again(); blade?.anew(); whole(); (kept ||= { far: [] }).p = camera.position.clone(); kept.q = camera.quaternion.clone(); /* the stage's camera is still on its way: what he holds must be drawn anyway */ heroStage.show({ isolate: true }); step = 4; return false; }
  if (step < 6) { step++; return false; }
  if (step === 6) { heroStage.hide(); after();          // in this order: hiding the stage shows again whatever stood there before
    camera.position.copy(kept.p); camera.quaternion.copy(kept.q); step = 7; return false; }
  if (step < 9) { step++; return false; }
  return true;
}
// Call once per frame, before drawing. True once everything has been drawn (or there is nothing to do).
export function warmFight() {
  if (state === 'done') return true;
  if (state === 'wait') {
    // start the downloads right away, also while a hero is still being picked
    if (!list) { list = wanted(); for (const t in list) bodyReady(t, ENEMIES[t]); for (const k of NAMED) needModel(k); }
    if (!G.hero) return false;
    if (IS_TOWN && !coverUp()) { state = 'done'; return true; }   // picked on the title screen: nothing hides these pictures, so they are not drawn
    if ((Object.keys(list).filter(t => !bodyReady(t, ENEMIES[t])).length || NAMED.some(k => !MODELS[k].ready && !MODELS[k].failed) || bossScene.waiting || souls.waiting() || !heroModel.ready || minions.waiting() || G.vale?.waiting?.() || G.crew?.waiting()) && performance.now() - t0 < WAIT) return false;
    if (!arms.asked) { arms.asked = true; if (st.eq?.weapon) bag.view.prepare(st.eq.weapon); } arms.load(armsOf()); if (arms.waiting()) return false;
    // the last pictures and people of the zone: a little patience (4 s at most), so they are drawn now and not when you meet them
    calm ||= performance.now(); if (stillLoading() && performance.now() - calm < 4000) return false;
    arms.dress(heroModel.body);
    for (const t in list) for (let i = 0; i < list[t]; i++) {
      const mdl = buildBody(t, ENEMIES[t], bowM); if (!mdl) break;
      fireFx.attach({ def: ENEMIES[t], mdl, g: new THREE.Group() });   // FIRE: the lava glow picture is made here, not at the first spawn
      store(t, mdl);
    }
    const all = NAMED.map(k => spawnModel(k)?.body).filter(Boolean); let one = null; eachWaiting(m => { all.push(m.body); one ??= m.body; });
    // far under the floor: drawn, never seen
    const his = bossScene.his ? 'vesperlock' : bossType(), none = { objects: [], done() {} }; let bossMdl = null; eachWaiting(m => { if (m.body.userData.modelKey === modelOf(his, ENEMIES[his])) bossMdl ??= m; }); acts = IS_TOWN ? none : bossScene.warm(his, bossMdl, ENEMIES[his]);
    if (ZONE.lastBoss && ZONE.lastBoss !== his) { let m2 = null; const id = ZONE.lastBoss; eachWaiting(m => { if (m.body.userData.modelKey === modelOf(id, ENEMIES[id])) m2 ??= m; }); const a = acts, b = bossScene.warm(id, m2, ENEMIES[id]); acts = { objects: [...a.objects, ...b.objects], done() { a.done(); b.done(); } }; }   // DUNGEON MAPS: the one behind the last door too
    if (bossScene.guard) { let m2 = null; eachWaiting(m => { if (m.body.userData.modelKey === modelOf('orren', ENEMIES.orren)) m2 ??= m; }); const a = acts, b = bossScene.warm('orren', m2, ENEMIES.orren); acts = { objects: [...a.objects, ...b.objects], done() { a.done(); b.done(); } }; }   // THE GUARDIAN
    left = bossScene.his ? BRAINS.vesperlock.props.warm() : { objects: [], done() {} };   // BOSS SCENES
    if (bossScene.guard) { const a = left, b = BRAINS.orren.props.warm(); left = { objects: [...a.objects, ...b.objects], done() { a.done(); b.done(); } }; }
    clear = stage(scene, new THREE.Vector3(0, -60, 0), [...all, ...acts.objects, ...left.objects, ...(IS_TOWN ? [] : [...elites.warm(oneOfEach()), ...rares.warm(), ...souls.warm()]), ...minions.warm(), ...(G.vale?.warm?.() || G.crew?.warm() || []), ...warmUltimates(one), ...(IS_TOWN ? [] : Object.keys(SHOTS).map(makeShot)), ...markLooks.samples(marks.has('leftBehind') || NEW.evershore && !IS_TOWN /* SPEED: any sword he finds may have it */), ...statusSamples(), ...(IS_TOWN ? [] : [...paintSamples(glowTex), ...solidSamples(toonOf, glowTex)])]);
    // the abilities and boss moves themselves, taken out again before they can play on
    const at = new THREE.Vector3(0, -60, 0), n = fx.length;
    for (const id of visuals.samples(IS_TOWN ? G.kit : ZONE.visitors && [G.kit, ANYWHERE, G.vale?.looks || 0 /* what the land's own bosses bring up (js/boss/halfstormGiants.js) */])) visuals.play(id, { origin: at });
    const looks = fx.splice(n); lens.forget();
    for (const f of looks) f.mesh.traverse(o => { o.visible = true; o.frustumCulled = false; });
    const tidy = clear; clear = () => { tidy(); for (const f of looks) { scene.remove(f.mesh); f.mesh.traverse(o => { o.geometry?.isBufferGeometry && !o.isSprite && !o.userData.shared && o.geometry.dispose(); if (!o.material?.isShaderMaterial) o.material?.dispose?.(); /* see keepPrograms */ if (o.isInstancedMesh) o.dispose(); }); } };
    warmWeapon(); warmSplash(); zone = wholeZone(scene); { const r = ZONE.openVale || IS_TOWN ? [] : [...new Set([bossType(), ZONE.lastBoss])].map(id => BRAINS[id]?.warm?.()).filter(Boolean); room = () => { for (const f of r) f(); }; }   // a boss whose room has pieces of its own builds and draws them now (js/boss/tollkeeper.js)
    state = 'shown'; warmed = all; return false;
  }
  zone?.(); zone = null;
  // STATUS: one frame with every body in the paint of a status (js/status/bodies.js), then off again
  if (warmed && !tried) { tried = [...warmed, heroModel.body]; whole(); tryOn(tried, true); warmHeroMark(true); if (acts) { acts.done(); acts = null; } return false; }
  if (tried?.length) { tryOn(tried, false); warmHeroMark(false); tried = []; }
  // RARES: and one frame in the pink of a rare
  if (warmed && !dressed) { dressed = rares.tryOn([...oneOfEach(), ...(G.vale?.plain?.() || G.crew?.plain() || [])]);   // BLOOM: a land with creatures of its own hands them over too
    return false; }
  if (warmed && !both) { both = [...oneOfEach(), ...(G.vale?.plain?.() || G.crew?.plain() || [])]; tryOn(both, true); return false; }   // and a rare that is chilled or burning
  if (both?.length) { tryOn(both, false); both = []; }
  dressed?.(); dressed = () => {};
  // HITFEEL: one more frame with every body in its bright copy (js/game/hitReact.js puts them back by itself)
  if (acts) { acts.done(); acts = null; }
  if (warmed) { for (const b of [...warmed, ...(G.vale?.plain?.() || G.crew?.plain() || [])]) flashBody(b, .8, .001); warmed = null; return false; }
  if (clear) { clear(); clear = null; room?.(); room = null; left.done(); left = null; }   // (the glow of a weapon stays until the Bag has been drawn: after())
  if (!last(() => coverUp() && !heroStage.on)) return false;
  if (bag.view.preparing && coverUp() && (bagSince ||= performance.now()) > performance.now() - 1500) return false;          // the Bag's own small stage (js/items3d/bagStage.js), usually long done
  state = 'done'; return true;
}
// Programs three.js would throw away with a finished effect are kept for next time.
export const keepShaders = () => keepPrograms(renderer);
