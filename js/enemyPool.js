// SPEED: enemy bodies are built while the loading screen is up and used again after a kill, instead of being copied from
// the model in the middle of a fight. A body = the animated model with its outline, sparkles, bow or hammer.
//   take(type, def)  a ready body (or a new one if none is waiting)
//   give(e)          a dead enemy's body comes back, reset; the next one of that type wears it
// Elites, rares, bosses and named foes change their body's size or colors, so theirs is never used again.
import * as THREE from 'three';
import { MODELS, needModel, spawnModel } from './models.js';
import { addBow } from './enemyMotion.js';
import { equipWeapon } from './weapons.js';
import { NEW } from './data/newLooks.js';
import { lightBody } from './kit/lightBody.js';

// SPEED (switch `lightFoes`): these have a list for a lighter body in assets/models/light/foes/. m.light(true) = the lighter one (js/game/foeBodies.js)
const LIGHT = new Set(['drownedSailor', 'drownedGunner', 'barrelCrab', 'rattlingSkeleton', 'snowglobeImp', 'icicleLobber', 'frostTitan2', 'frostColossus', 'lavaBeetle', 'flameSkull', 'salamander', 'basaltBrute2', 'cinderSnail', 'lacquerGuard', 'giltRattler', 'roseglassBow']);
const lighten = mdl => { const key = mdl.body.userData.modelKey; if (NEW.lightFoes && LIGHT.has(key)) { mdl.light = lightBody(mdl.body, 'foes/' + key, true); mdl.light(true); } return mdl; };

const MOST = 12;                 // bodies waiting per type
const waiting = new Map();       // type -> [body]
const list = type => { if (!waiting.has(type)) waiting.set(type, []); return waiting.get(type); };
export const poolStats = { built: 0, reused: 0 };

export const modelOf = (type, def) => def.model || (type === 'crab' ? 'crimsonCrab' : 'sailor');
export const bodyReady = (type, def) => { needModel(modelOf(type, def)); const m = MODELS[modelOf(type, def)]; return !m || !!(m.ready || m.failed); };

export function buildBody(type, def, bowMaterial) {
  const mdl = type === 'crab' ? spawnModel(modelOf(type, def)) : spawnModel(def.model || 'sailor', def.tint);
  if (!mdl) return null;
  poolStats.built++; lighten(mdl);   // before the bow and the hammer: the lists count the body's own parts
  if (type === 'crab') return mdl;
  mdl.arm = mdl.body.getObjectByName('mixamorigRightArm');
  mdl.rest = mdl.arm?.quaternion.clone(); mdl.arm0 = mdl.rest?.clone();
  if (def.ranged && !def.noBow) mdl.bow = addBow(mdl.body, bowMaterial);   // FIRE: noBow = throws instead (salamander)
  if (def.weapon) equipWeapon(mdl.body, def.weapon, 'Right');               // FIRE: the forge hammer
  return mdl;
}
export function takeBody(type, def, bowMaterial) {
  const mdl = list(type).pop();
  if (mdl) { poolStats.reused++; return mdl; }
  return buildBody(type, def, bowMaterial);
}
export function store(type, mdl) { if (mdl && list(type).length < MOST) list(type).push(mdl); }
export function eachWaiting(fn) { for (const [type, L] of waiting) for (const m of L) fn(m, type); }

export function giveBody(e) {
  const mdl = e.mdl || e.crabMdl;
  if (!mdl || !e.pooled || e.elite || e.rare || e.def?.boss || e.lab) return;
  e.pooled = false;
  const b = mdl.body; b.removeFromParent();
  b.position.set(0, 0, 0); b.rotation.set(0, 0, 0); b.scale.set(1, 1, 1);
  // back to the resting pose, then running from a random step, exactly like a new copy
  mdl.mixer.stopAllAction();
  if (mdl.arm) { mdl.arm.quaternion.copy(mdl.arm0); mdl.rest.copy(mdl.arm0); }
  for (const k in mdl.acts) mdl.acts[k].setEffectiveTimeScale(1).setEffectiveWeight(1).setLoop(THREE.LoopRepeat, Infinity).clampWhenFinished = false;
  mdl.now = undefined; mdl.taunted = false; mdl.atkN = 0;
  if (mdl.run) { mdl.run.play(); mdl.run.time = Math.random() * mdl.run.getClip().duration; }
  store(e.type, mdl);
}
