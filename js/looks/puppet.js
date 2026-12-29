// PUPPET: a stand-alone copy of a hero class form (model + hair + dye + class weapon, idle animation) for previews:
// the Class Master's branch choices and the evolution screen. Rendering only.
//   const p = createPuppet({ model, hair, dye, weapon });   // a lookOf()-style look
//   scene.add(p.root); p.update(dt); p.dispose();
//   p.ready  false until the model file (and its dye map) has loaded; the puppet builds itself when it can
import * as THREE from 'three';
import { MODELS, needModel, spawnModel } from '../models.js';
import { idleArms } from './idleArms.js';
import { stand } from './stand.js';
import { WEAPONS, equipWeapon, fistOf } from '../weapons.js';
import { GRIPS, rad, fistFor, typeOf } from '../data/grips.js';
import { createTwoHands, twoGrip } from './twoHands.js';
import { twoFist, twoHold } from '../data/twoHands.js';
import { dyeMap, dyeReady, markHead, lookMaterial } from './dye.js';

// Casters hold the staff upright at the side (same resting pose as the hero, js/heroModel.js pose()).
function hold(body) {
  const arm = body.getObjectByName('mixamorigRightArm'), fore = body.getObjectByName('mixamorigRightForeArm');
  if (!arm || !fore) return;
  const a = GRIPS.cast.holdArm.map(rad), f = GRIPS.cast.holdFore.map(rad);
  arm.rotateX(a[0]); arm.rotateY(a[1]); arm.rotateZ(a[2]); fore.rotateX(f[0]); fore.rotateY(f[1]); fore.rotateZ(f[2]);
}

export function createPuppet(look) {
  const root = new THREE.Group(); root.name = 'puppet';
  let mdl = null, fist = null, fistL = null, two = null, gone = false;
  const key = MODELS[look.model] ? look.model : 'heroM';
  function build() {
    const def = MODELS[key]; needModel(key);
    if (gone || mdl || !def?.ready || !dyeReady(key)) return;
    markHead(def);
    mdl = spawnModel(key); if (!mdl) return;
    const map = dyeMap(key);
    mdl.body.traverse(o => {
      if (o.isMesh) o.castShadow = !o.userData.ol;   // the ink line needs no shadow of its own
      if (o.isSkinnedMesh && !o.userData.ol) o.material = lookMaterial(o.material, look, map);
    });
    if (look.weapon !== null) { // OPENWORLD: explicit null leaves a villager's hands empty
      const w = WEAPONS[look.weapon] ? look.weapon : 'oathblade';
      const hold = twoHold(w, WEAPONS[w].name, key); two = hold && createTwoHands(mdl.body, mdl.mixer, key, hold);   // TWO HANDS
      equipWeapon(mdl.body, w, 'Right', hold ? { hold, grip: twoGrip(key, 'Right') } : {});
      fist = fistOf(mdl.body, 'Right'); if (fist) fist.w = w;
      if (MODELS[key].pair && MODELS[key].pair === typeOf(w)) { equipWeapon(mdl.body, w, 'Left'); fistL = fistOf(mdl.body, 'Left'); }   // the Rogue's second dagger
    }
    stand(mdl, look.weapon, key);
    const keep = mdl.acts.idle || mdl.acts.run;   // one clip can sit under two names: never stop the one that plays
    for (const k in mdl.acts) { const a = mdl.acts[k]; if (a === keep) { a.setEffectiveWeight(1); a.play(); } else if (a !== keep) a.stop(); }   // play the idle (other clips off)
    if (!mdl.acts.idle && mdl.acts.run) mdl.acts.run.paused = true;
    root.add(mdl.body);
  }
  build();
  return {
    root,
    get ready() { return !!mdl; },
    update(dt) {
      build(); if (!mdl) return;
      const both = two?.ready; if (both) { (mdl.acts.idle || mdl.acts.run)?.setEffectiveWeight(0); two.update(dt); }
      mdl.mixer.update(dt); if (!both) idleArms(mdl.body, 1); fist?.apply(both ? twoFist(key) : fistFor(fist.w, key)); fistL?.apply(fistFor(fist.w, key, 'Left'));
      if (both) two.grab(dt); else if (look.caster && !MODELS[key].ownHold) hold(mdl.body);
    },
    dispose() { gone = true; root.parent?.remove(root); },
  };
}
